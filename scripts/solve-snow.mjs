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
//      shot's median. Solved with conjugate gradients on the normal equations (sparse CSR,
//      Jacobi preconditioner); four IRLS solves, the cells weighted 1 / (1 + (err / 0.12)^2)
//      with err the previous prediction's error in logs; clip to [-1.6, 0.9];
//   5. write src/snow-field.js, re-render.
// After three rounds a last render prints the mean Lab distance of the cells per shot.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { spawnSync } from "node:child_process";
import { SNOW_FIELD } from "../src/snow-field.js";
import { SHOTS } from "../src/timeline.js";

const FPS = 30;
const ROOT = new URL("..", import.meta.url).pathname;
const IDS = SHOTS.map(s => s.id).filter(id => /^S(0[1-9]|1[0-5])$/.test(id));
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
  const fx = window.__snow.fx;
  const L = Math.log(0.15);
  for (const tex of window.__snow.fieldTex.values()) {
    const d = tex.image.data;
    for (let i = 0; i < d.length; i += 4) { d[i] = L; d[i + 1] = 0; d[i + 2] = L; d[i + 3] = 1; }
    tex.needsUpdate = true;
  }
  const out = [];
  for (const f of ${JSON.stringify(ALL)}) {
    fx.fieldAmt.value = 0;
    await window.__film.seek(f / 30, { samples: 4 });
    const B = read();
    fx.fieldAmt.value = 1;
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

// ---- the least squares: sparse rows, normal equations, conjugate gradients, Jacobi
function solveShot(rows, U) {
  // rows: { idx: Int32Array, co: Float64Array, t: number, w: number }
  const map = new Map();
  const rhs = new Float64Array(U);
  for (const row of rows) {
    const { idx, co, t, w } = row;
    if (w === 0) continue;
    for (let i = 0; i < idx.length; i++) {
      rhs[idx[i]] += w * co[i] * t;
      for (let j = 0; j < idx.length; j++) {
        const k = idx[i] * U + idx[j];
        map.set(k, (map.get(k) || 0) + w * co[i] * co[j]);
      }
    }
  }
  // CSR
  const keys = Array.from(map.keys()).sort((a, b) => a - b);
  const n = U;
  const start = new Int32Array(n + 1);
  const col = new Int32Array(keys.length);
  const val = new Float64Array(keys.length);
  let ci = 0;
  for (let i = 0; i < n; i++) {
    start[i] = ci;
    while (ci < keys.length && (keys[ci] / n | 0) === i) { col[ci] = keys[ci] % n; val[ci] = map.get(keys[ci]); ci++; }
  }
  start[n] = ci;
  const diag = new Float64Array(n);
  for (let i = 0; i < n; i++) for (let k = start[i]; k < start[i + 1]; k++) if (col[k] === i) diag[i] = val[k];
  const mv = (x, y) => {
    y.fill(0);
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let k = start[i]; k < start[i + 1]; k++) s += val[k] * x[col[k]];
      y[i] = s;
    }
  };
  const x = new Float64Array(n);
  const r = new Float64Array(n), z = new Float64Array(n), p = new Float64Array(n), ap = new Float64Array(n);
  r.set(rhs); // b - M x with x = 0
  z.fill(0);
  for (let i = 0; i < n; i++) z[i] = diag[i] > 0 ? r[i] / diag[i] : r[i];
  p.set(z);
  let rz = r.reduce((s, v, i) => s + v * z[i], 0);
  const b0 = rz;
  for (let it = 0; it < 500 && rz > 1e-10 * (b0 || 1); it++) {
    mv(p, ap);
    const pa = p.reduce((s, v, i) => s + v * ap[i], 0);
    if (!(pa > 0)) break;
    const al = rz / pa;
    for (let i = 0; i < n; i++) { x[i] += al * p[i]; r[i] -= al * ap[i]; }
    for (let i = 0; i < n; i++) z[i] = diag[i] > 0 ? r[i] / diag[i] : r[i];
    const rz2 = r.reduce((s, v, i) => s + v * z[i], 0);
    const be = rz / (rz2 || 1);
    if (Math.abs(be) < 1e-12) break;
    for (let i = 0; i < n; i++) p[i] = z[i] + be * p[i];
    rz = rz2;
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
            const mixw = key === ka ? w : 1 - w;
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
    let x = new Float64Array(U);
    for (let it = 0; it < 4; it++) {
      const wts = it === 0 ? () => 1 : (c, ch) => {
        const [ka, kb, w] = segment(fr, c.f);
        const p = [0, 1, 2].map(q => {
          const a = keyLogs(x, ka, c.u, c.v)[q], b = keyLogs(x, kb, c.u, c.v)[q];
          return a + (b - a) * w;
        });
        const err = Math.abs(p[ch] - c.t[ch]);
        return 1 / (1 + (err / 0.12) ** 2);
      };
      x = solveShot(build(wts), U);
      for (let i = 0; i < U; i++) x[i] = Math.max(-1.6, Math.min(0.9, x[i]));
    }
    FIELD[id].data = x;
    console.log(`  ${id} round ${roundNo}: ${cells.length} cells, ${U} unknowns`);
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
  for (const id of IDS) {
    const fr = FIELD[id].frames, d = FIELD[id].data;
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
}
console.log("final render...");
metric(renderPass(ALL), orig, mask);
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);