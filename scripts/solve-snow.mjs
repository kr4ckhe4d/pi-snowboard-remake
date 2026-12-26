#!/usr/bin/env node
// scripts/solve-snow.mjs: T37 step 2 - the picture-space colour field of the snow.
//
// Three rounds. Each round:
//   1. render every field frame of S01-S15 (samples 4) with the CURRENT field, in-page,
//      through `node tools/film.mjs eval`; average both pictures in LINEAR light over cells
//      of 20 x 20 pixels (36 x 64 over 720 x 1280);
//   2. the ground mask comes from one pass that renders every frame twice - once with the
//      field off (factor 1) and once with the mask field (0.15, 1, 0.15) everywhere - and
//      tests per pixel: maskR < 0.55 baseR, maskB < 0.55 baseB, maskG > 0.85 baseG (linear);
//      a cell counts when >= 97% of its pixels are ground AND the original there has
//      L > 45 and chroma sqrt(a^2 + b^2) < 36 (out/t37-orig.py, read from disk, never from
//      the page: reference/ is not served);
//   3. the goal of a cell, per channel: log(currentFactorAtCell) + 1.35 x log(orig / yours),
//      the original multiplied by 0.98;
//   4. one least-squares system per shot over all its keys: the cells (16 unknowns each via
//      the 4 x 4 B-spline weights of the two keys around the frame); second differences of
//      neighbouring control points across (4 x 15) and down (6 x 13) per key, weight 1.0;
//      the same control point at neighbouring keys, weight 1.5; a pull of 0.02 towards the
//      shot's median. Solved exactly per channel by banded Cholesky; the cells weighted
//      1 / (1 + (err / 0.12)^2) per SNOW_IRLS (see below); clip to [-1.6, 0.9];
//   5. write src/snow-field.js, re-render.
//
// SNOW_IRLS selects how the four solves of a round weight the cells (s245). The default and
// the task's recipe is `irls`: iteration 0 unweighted, then three solves whose weights are
// recomputed from the LAST solution, one error per cell over the three channels together.
// (s244/s245 found and fixed the real bug: build() handed the two keys' B-spline shares the
// wrong way round, so every key was fitted to its neighbour's picture - the rounds stalled at
// half the goal, S11 diverged and the IRLS ran to flatness; cellLogs/wFrom already had it
// right.) `none`/`fixed` are kept only as references.
// After three rounds a last render prints the mean Lab distance of the cells per shot.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { spawnSync } from "node:child_process";
import { SNOW_FIELD } from "../src/snow-field.js";
import { SHOTS } from "../src/timeline.js";

const FPS = 30;
const ROOT = new URL("..", import.meta.url).pathname;
const ALL_IDS = SHOTS.map(s => s.id).filter(id => /^S(0[1-9]|1[0-5])$/.test(id));
// T51: SNOW_ONLY=S15 re-solves one shot and keeps the others' entries as they are
const ONLY = process.env.SNOW_ONLY ? process.env.SNOW_ONLY.split(",").map(s => s.trim()) : null;
const IDS = ALL_IDS.filter(id => !ONLY || ONLY.includes(id));
const framesOf = id => {
  const s = SHOTS.find(q => q.id === id);
  const fr = [];
  for (let f = s.from; f <= s.to; f += 6) fr.push(f);
  if (fr[fr.length - 1] !== s.to) fr.push(s.to);
  return fr;
};
const ALL = [];
for (const id of IDS) for (const f of framesOf(id)) ALL.push(f);

// ---- the current field data, in memory (what the solver reads and writes)
let FIELD = {};
for (const id of IDS) {
  const e = SNOW_FIELD[id];
  FIELD[id] = { frames: e.frames.slice(), data: Float64Array.from(e.data) };
}

// ---- the B-spline, mirrored from the shader in src/scene.js
const basis = t => [
  (1 - t) ** 3 / 6,
  (3 * t ** 3 - 6 * t * t + 4) / 6,
  (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6,
  t ** 3 / 6,
];
// the field's log at picture position (u, v) of one key
function keyLogs(data, key, u, v) {
  const iu = Math.min(Math.floor(u), 2), iv = Math.min(Math.floor(v), 11);
  const wu = basis(u - iu), wv = basis(v - iv);
  const out = [0, 0, 0];
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
    const w = wu[a] * wv[b];
    if (!w) continue;
    const o = ((key * 6 + iu + a) * 15 + iv + b) * 3;
    out[0] += w * data[o]; out[1] += w * data[o + 1]; out[2] += w * data[o + 2];
  }
  return out;
}
// the segment of the shot around a frame, as applyLight writes it
function segment(fr, f) {
  let k = 0;
  while (k < fr.length - 2 && f >= fr[k + 1]) k++;
  const span = fr[k + 1] - fr[k];
  return [k, k + 1, span > 0 ? Math.max(0, Math.min(1, (f - fr[k]) / span)) : 0];
}
// the field's log at a cell's picture position of a frame
function cellLogs(data, fr, f, u, v) {
  const [ka, kb, w] = segment(fr, f);
  const a = keyLogs(data, ka, u, v), b = keyLogs(data, kb, u, v);
  return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w];
}
// a cell's picture position: its centre pixel through the projected point
const cellUV = (cx, cy) => {
  const px = cx * 20 + 10, py = cy * 20 + 10;
  const ndcX = 2 * px / 720 - 1, ndcY = 1 - 2 * py / 1280;
  return [(ndcX + 1) * 1.5, (1 - ndcY) * 6];
};

// ---- the tool: one expression per pass, its stdout parsed from the first [ to the last ]
function evalPage(expr, what) {
  const t0 = Date.now();
  const r = spawnSync("node", ["tools/film.mjs", "eval", expr], { cwd: ROOT, encoding: "utf8", maxBuffer: 512 * 1024 * 1024, timeout: 290000 });
  const out = r.stdout || "";
  const a = out.indexOf("["), b = out.lastIndexOf("]");
  if (a < 0 || b < 0) throw new Error(`${what}: no JSON in the tool's answer: ${out.slice(0, 300)} ${r.stderr?.slice(0, 300)}`);
  const v = JSON.parse(out.slice(a, b + 1));
  console.log(`  ${what}: ${v.length} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  return v;
}
const READ_CELLS = `
  const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const cv = new OffscreenCanvas(720, 1280);
  const g = cv.getContext("2d", { willReadFrequently: true });
  const read = () => { g.drawImage(document.getElementById("film"), 0, 0, 720, 1280); return g.getImageData(0, 0, 720, 1280).data; };
  const cellsOf = d => {
    const c = new Array(2304 * 3);
    for (let cy = 0; cy < 64; cy++) for (let cx = 0; cx < 36; cx++) {
      let r = 0, gg = 0, b = 0;
      for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) {
        const i = ((cy * 20 + y) * 720 + cx * 20 + x) * 4;
        r += lin(d[i]); gg += lin(d[i + 1]); b += lin(d[i + 2]);
      }
      const o = (cy * 36 + cx) * 3;
      c[o] = r / 400; c[o + 1] = gg / 400; c[o + 2] = b / 400;
    }
    return c;
  };`;
const renderPass = frames => evalPage(`(async () => {${READ_CELLS}
  const out = [];
  for (const f of ${JSON.stringify(frames)}) {
    await window.__film.seek(f / 30, { samples: 4 });
    out.push(cellsOf(read()).map(v => +v.toFixed(4)));
  }
  return JSON.stringify(out);
})()`, "render");
// the mask pass: per frame one drawing with the field off and one with the mask field,
// the per-pixel ground test in linear light, the share of ground pixels per cell
const maskPass = () => evalPage(`(async () => {${READ_CELLS}
  const L = Math.log(0.15);
  // applyLight rewrites fx.fieldAmt to 1 on EVERY seek, so the off/on switch cannot go
  // through the uniform - it goes through the texture: zero logs = factor 1 = field off
  const fill = v => {
    for (const tex of window.__snow.fieldTex.values()) {
      const d = tex.image.data;
      for (let i = 0; i < d.length; i += 4) { d[i] = v; d[i + 1] = 0; d[i + 2] = v; d[i + 3] = 1; }
      tex.needsUpdate = true;
    }
  };
  const out = [];
  for (const f of ${JSON.stringify(ALL)}) {
    fill(0);
    await window.__film.seek(f / 30, { samples: 4 });
    const B = read();
    fill(L);
    await window.__film.seek(f / 30, { samples: 4 });
    const M = read();
    const fr = new Array(2304);
    for (let cy = 0; cy < 64; cy++) for (let cx = 0; cx < 36; cx++) {
      let n = 0;
      for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) {
        const i = ((cy * 20 + y) * 720 + cx * 20 + x) * 4;
        const br = lin(B[i]), bg = lin(B[i + 1]), bb = lin(B[i + 2]);
        const mr = lin(M[i]), mg = lin(M[i + 1]), mb = lin(M[i + 2]);
        if (mr < 0.55 * br && mb < 0.55 * bb && mg > 0.85 * bg) n++;
      }
      fr[cy * 36 + cx] = +(n / 400).toFixed(3);
    }
    out.push(fr);
  }
  return JSON.stringify(out);
})()`, "mask");

// ---- the original's cells, from disk (python + numpy; reference/ is never served to the page)
function origCells() {
  if (!existsSync(ROOT + "out/t37-orig.json")) {
    const r = spawnSync("python3", ["out/t37-orig.py", JSON.stringify(ALL)], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
    if (r.status !== 0) throw new Error("t37-orig.py failed: " + r.stderr?.slice(0, 400));
  }
  return JSON.parse(readFileSync(ROOT + "out/t37-orig.json", "utf8"));
}

// ---- the least squares: sparse rows, normal equations. The 3 channels decouple (every row's
// indices are congruent mod 3), so each channel is a banded SPD system (bandwidth ~140,
// n = U/3 <= 1440) solved EXACTLY by banded Cholesky - the old Map + Jacobi-CG never converged
// in 500 iterations (residual 1e-2..1e-1) and even 20000 barely moved it
function solveShot(rows, U) {
  // rows: { idx: Int32Array, co: Float64Array, t: number, w: number }
  const x = new Float64Array(U);
  const byCh = [[], [], []];
  for (const row of rows) {
    if (row.w === 0) continue;
    const ch = row.idx[0] % 3;
    const li = new Int32Array(row.idx.length);
    for (let i = 0; i < row.idx.length; i++) li[i] = (row.idx[i] - ch) / 3;
    byCh[ch].push({ li, co: row.co, t: row.t, w: row.w });
  }
  for (let ch = 0; ch < 3; ch++) {
    const rs = byCh[ch];
    if (!rs.length) continue;
    const n = U / 3;
    let b = 0;
    for (const row of rs) {
      let lo = Infinity, hi = -Infinity;
      for (const v of row.li) { if (v < lo) lo = v; if (v > hi) hi = v; }
      if (hi - lo > b) b = hi - lo;
    }
    const W = b + 1;
    const L = new Float64Array(n * W); // row i holds columns i-b..i: L[i*W + (i-k)]
    const rhs = new Float64Array(n);
    for (const row of rs) {
      const { li, co, t, w } = row;
      for (let i = 0; i < li.length; i++) rhs[li[i]] += w * co[i] * t;
      for (let i = 0; i < li.length; i++) {
        for (let j = 0; j <= i; j++) {
          const a = li[i], c = li[j];
          const r = a < c ? c : a, off = a < c ? c - a : a - c; // row = the LARGER index
          if (off <= b) L[r * W + off] += w * co[i] * co[j];
        }
      }
    }
    // Cholesky A = L L^T (general diagonal), row by row, columns upward:
    // L[i,j] = (M[i,j] - sum_{k=i-b}^{j-1} L[i,k] L[j,k]) / L[j,j]
    for (let i = 0; i < n; i++) {
      const bi = i * W;
      const j0 = Math.max(0, i - b);
      for (let j = j0; j <= i; j++) {
        const bj = j * W;
        let s = L[bi + (i - j)];
        for (let k = j0; k < j; k++) s -= L[bi + (i - k)] * L[bj + (j - k)];
        if (j === i) L[bi] = s > 1e-12 ? Math.sqrt(s) : 1e-6;
        else L[bi + (i - j)] = s / L[bj];
      }
    }
    const y = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      let s = rhs[i];
      for (let k = Math.max(0, i - b); k < i; k++) s -= L[i * W + (i - k)] * y[k];
      y[i] = s / L[i * W];
    }
    const xc = new Float64Array(n);
    for (let i = n - 1; i >= 0; i--) {
      let s = y[i];
      for (let k = i + 1; k <= Math.min(n - 1, i + b); k++) s -= L[k * W + (k - i)] * xc[k];
      xc[i] = s / L[i * W];
    }
    for (let i = 0; i < n; i++) x[i * 3 + ch] = xc[i];
  }
  return x;
}

// ---- one round: the target, the four IRLS solves, the write
function round(yours, orig, mask, roundNo) {
  const labOf = (r, g, b) => {
    const h = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const x = h((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
    const y = h(0.2126 * r + 0.7152 * g + 0.0722 * b);
    const z = h((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  };
  for (const id of IDS) {
    const fr = FIELD[id].frames, data = FIELD[id].data;
    const frames = framesOf(id);
    const U = fr.length * 270;
    // the shot's median of the current field, per channel (the pull's centre)
    const med = [0, 1, 2].map(ch => {
      const v = [];
      for (let i = ch; i < data.length; i += 3) v.push(data[i]);
      v.sort((a, b) => a - b);
      return v[v.length >> 1];
    });
    // the cells of this shot
    const cells = [];
    frames.forEach((f, fi) => {
      const row = mask[ALL.indexOf(f)];
      const y = yours[ALL.indexOf(f)], o = orig[f];
      for (let cy = 0; cy < 64; cy++) for (let cx = 0; cx < 36; cx++) {
        const ci = cy * 36 + cx;
        if (row[ci] < 0.97 || !o.ok[ci]) continue;
        const [u, v] = cellUV(cx, cy);
        const cl = cellLogs(data, fr, f, u, v);
        const t = [0, 1, 2].map(ch => {
          const og = o.lin[ci * 3 + ch] * 0.98;
          const yo = Math.max(1e-4, y[ci * 3 + ch]);
          return Math.max(-2.5, Math.min(1.5, cl[ch] + 1.35 * Math.log(og / yo)));
        });
        cells.push({ ci, u, v, f, t });
      }
    });
    // the rows: cells (IRLS), second differences across and down, keys, pull
    const build = weights => {
      const rows = [];
      for (const c of cells) {
        const [ka, kb, w] = segment(fr, c.f);
        for (let ch = 0; ch < 3; ch++) {
          const idx = [], co = [];
          for (const key of [ka, kb]) {
            const iu = Math.min(Math.floor(c.u), 2), iv = Math.min(Math.floor(c.v), 11);
            const wu = basis(c.u - iu), wv = basis(c.v - iv);
            const mixw = key === ka ? 1 - w : w; // segment()'s w is the SECOND key's share
            for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
              const ww = mixw * wu[a] * wv[b];
              if (!ww) continue;
              idx.push(((key * 6 + iu + a) * 15 + iv + b) * 3 + ch);
              co.push(ww);
            }
          }
          rows.push({ idx: Int32Array.from(idx), co: Float64Array.from(co), t: c.t[ch], w: weights(c, ch) });
        }
      }
      for (let key = 0; key < fr.length; key++) for (let ch = 0; ch < 3; ch++) {
        for (let r0 = 0; r0 < 15; r0++) for (let c0 = 0; c0 < 4; c0++) {
          const i0 = (key * 6 + c0) * 15 + r0, i1 = (key * 6 + c0 + 1) * 15 + r0, i2 = (key * 6 + c0 + 2) * 15 + r0;
          rows.push({ idx: Int32Array.from([i0 * 3 + ch, i1 * 3 + ch, i2 * 3 + ch]), co: Float64Array.from([1, -2, 1]), t: 0, w: 1 });
        }
        for (let c0 = 0; c0 < 6; c0++) for (let r0 = 0; r0 < 13; r0++) {
          const i0 = (key * 6 + c0) * 15 + r0, i1 = (key * 6 + c0) * 15 + r0 + 1, i2 = (key * 6 + c0) * 15 + r0 + 2;
          rows.push({ idx: Int32Array.from([i0 * 3 + ch, i1 * 3 + ch, i2 * 3 + ch]), co: Float64Array.from([1, -2, 1]), t: 0, w: 1 });
        }
      }
      for (let key = 0; key < fr.length - 1; key++) for (let i = 0; i < 90; i++) for (let ch = 0; ch < 3; ch++) {
        rows.push({ idx: Int32Array.from([(key * 6 * 15 + i) * 3 + ch, ((key + 1) * 6 * 15 + i) * 3 + ch]), co: Float64Array.from([1, -1]), t: 0, w: 1.5 });
      }
      for (let i = 0; i < U; i++) for (let ch = 0; ch < 3; ch++)
        rows.push({ idx: Int32Array.from([i * 3 + ch]), co: Float64Array.from([1]), t: med[ch], w: 0.02 });
      return rows;
    };
    const MODE = process.env.SNOW_IRLS || "irls";
    const ITERS = MODE === "none" ? 1 : 4;
    // the IRLS weight of a cell from a given prediction (logs err -> 1/(1+(err/0.12)^2))
    // the IRLS weight of a cell: ONE error over the three channels together (root of the sum
    // of squares), not one per channel, so a cell off in any one channel is downweighted whole
    const wFrom = pred => (c, ch) => {
      const [ka, kb, w] = segment(fr, c.f);
      const a = keyLogs(pred, ka, c.u, c.v), b = keyLogs(pred, kb, c.u, c.v);
      let se = 0;
      for (let q = 0; q < 3; q++) { const e = a[q] + (b[q] - a[q]) * w - c.t[q]; se += e * e; }
      return 1 / (1 + (Math.sqrt(se) / 0.12) ** 2);
    };
    let x = new Float64Array(U);
    let x0 = null; // fixed mode: the iteration-0 solution the weights come from
    for (let it = 0; it < ITERS; it++) {
      const wts = it === 0 ? () => 1 : MODE === "fixed" ? wFrom(x0) : wFrom(x);
      const sol = solveShot(build(wts), U);
      x = sol;
      for (let i = 0; i < U; i++) x[i] = Math.max(-1.6, Math.min(0.9, x[i]));
      if (it === 0 && MODE === "fixed") x0 = Float64Array.from(x);
      if (it === ITERS - 1) {
        // how close is the solution to the cells' targets, in logs?
        const errs = [];
        for (const c of cells) {
          const [ka, kb, w] = segment(fr, c.f);
          for (let ch = 0; ch < 3; ch++) {
            const a = keyLogs(x, ka, c.u, c.v)[ch], b = keyLogs(x, kb, c.u, c.v)[ch];
            errs.push(Math.abs(a + (b - a) * w - c.t[ch]));
          }
        }
        errs.sort((a, b) => a - b);
        const srt = Array.from(x).sort((p, q) => p - q);
        console.log(`  ${id} round ${roundNo}: ${cells.length} cells, ${U} unknowns, medErr ${errs[errs.length >> 1].toFixed(3)}, field med ${srt[srt.length >> 1].toFixed(3)}`);
      }
    }
    FIELD[id].data = x;
  }
}
function writeFile() {
  const lines = [];
  lines.push("// T37: the picture-space colour field of the snow - GENERATED by scripts/solve-snow.mjs,");
  lines.push("// do not edit by hand. One entry per shot S01-S15 (S16 and S17 have no field):");
  lines.push("//   frames: the field's key frames - every 6 frames from the shot's first frame, plus");
  lines.push("//     the shot's last frame (timeline.js SHOTS)");
  lines.push("//   data:   flat floats, key -> col(6) -> row(15) -> channel(3): the LOGARITHM of the");
  lines.push("//     multiplicative colour factor (the factor is e to that power) of a 6 x 15 grid of");
  lines.push("//     control points over the whole picture (3 equal parts across, 12 down), interpolated");
  lines.push("//     with a uniform cubic B-spline; between keys the field runs linear in time.");
  lines.push("// The ground shader (src/scene.js) reads it through a DataTexture of width 6 and");
  lines.push("// height 15 * frames.length (row = key * 15 + row, RGBA float, nearest).");
  lines.push("export const SNOW_FIELD = {");
  for (const id of ALL_IDS) {
    const fr = (FIELD[id] ?? SNOW_FIELD[id]).frames, d = (FIELD[id] ?? SNOW_FIELD[id]).data;
    const nums = Array.from(d, v => +v.toFixed(4));
    lines.push(`  ${id}: { frames: [${fr.join(", ")}], data: [${nums.join(",")}] },`);
  }
  lines.push("};");
  lines.push("");
  writeFileSync(ROOT + "src/snow-field.js", lines.join("\n"));
}
// the mean Lab distance of the ground cells, per shot, of a rendered pass
function metric(yours, orig, mask) {
  const labOf = (r, g, b) => {
    const h = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const x = h((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
    const y = h(0.2126 * r + 0.7152 * g + 0.0722 * b);
    const z = h((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  };
  for (const id of IDS) {
    const frames = framesOf(id);
    let s = 0, n = 0;
    for (const f of frames) {
      const y = yours[ALL.indexOf(f)], o = orig[f], row = mask[ALL.indexOf(f)];
      for (let ci = 0; ci < 2304; ci++) {
        if (!o.ok[ci] || row[ci] < 0.97) continue;
        const a = labOf(y[ci * 3], y[ci * 3 + 1], y[ci * 3 + 2]), b = labOf(o.lin[ci * 3] * 0.98, o.lin[ci * 3 + 1] * 0.98, o.lin[ci * 3 + 2] * 0.98);
        s += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); n++;
      }
    }
    console.log(`  ${id} mean Lab distance of the cells: ${(s / Math.max(1, n)).toFixed(2)} (${n} cells)`);
  }
}

const t0 = Date.now();
const orig = origCells();
console.log("mask pass...");
const mask = maskPass();
for (let r = 1; r <= 3; r++) {
  console.log(`round ${r}: render...`);
  const yours = renderPass(ALL);
  round(yours, orig, mask, r);
  writeFile();
  console.log(`after round ${r}:`);
  metric(renderPass(ALL), orig, mask);
}
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);