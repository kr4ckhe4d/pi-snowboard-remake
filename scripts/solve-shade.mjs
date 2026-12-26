// scripts/solve-shade.mjs - T15n: fit the soft violet shade blobs of src/shades.js.
//
// The shade gate compares, per shot, the lightness of the open snow (cells of 40 px, both
// pictures of every key frame, "shade" in out/check.json). The original's snow lies a tenth to
// a half in soft violet shade; ours is flat. This script
//   1. takes every cell where the original is darker than the baseline render (no blobs) by
//      >= 3 L, unprojects its centre through that key frame's camera onto the snow (one in-page
//      eval, cached in out/shade-pts.json - the camera never changes between rounds),
//   2. fits, per shot, up to 16 soft ellipses (weighted k-means + PCA axes, radii never narrower
//      than 0.22 of the camera distance) whose strengths multiply the snow by the violet factor
//      (src/scene.js uShadeCol) so the rendered L ratio matches ((o+16)/(yBase+16))^3,
//   3. from round 2 on, calibrates the tone-mapping gain gamma = median(ln M_measured /
//      ln M_model) against the last check and re-fits the strengths (target M* = m^(1/gamma)),
//      adding blobs where the residual is still uncovered.
// Writes src/shades.js and out/shade-fit.json. Run after a full `check`:
//   node tools/film.mjs check > out/check-....log 2>&1   (round 1: no blobs yet -> baseline)
//   node scripts/solve-shade.mjs                          (writes the blobs)
//   node tools/film.mjs check ...                         (round 2, re-fit, ...)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

// T18c s229: D tracks uShadeCol in scene.js - D = 1 - Y(colour), Y = 0.2126R+0.7152G+0.0722B.
// T18c took the red out of the shade colour (0.36,0.41,0.66 -> 0.345,0.46,0.69): Y 0.452, D 0.548
const D = 0.548;
const CAP = 1.0;         // T15n s157: was 0.85 ("no shade darker than half"). r3 showed the cap
                         // floor binding S01 (60% of deficit cells want an albedo below it) and
                         // S12 (38%); the rendered shade at full strength is still ~0.6 of the lit
                         // snow after the tone mapper, so the visual rule holds. One lever at a time.
const GRID = 0.025;
const DEFICIT = 3;       // L of baseline deficit a cell must have to want shade
// T18c s229: the original's shade is ONE to THREE very large soft areas per shot, never small
// round spots: at most 4 ellipses, none smaller than 0.36 of the camera distance, radii 2.6 sigma
const KMIN = 1, KMAX = 4, MASS_DIV = 280;

// T33: S02's shade list is HAND-TYPED from the task text (the two long blue leg shadows to the
// lower left plus the darker snow in front). The solver's fit chased the gate's violet cells and
// never produced the leg shadows, so S02 is skipped here and written back unchanged.
const HAND = {
  S02: [
    [-0.135, -3.3, 95, 1.0, 0.105, 1],
    [-0.21, -2.5, 95, 1.0, 0.1, 1],
    [-0.285, -1.7, 95, 0.9, 0.09, 1],
    [-0.48, -3.9, 89, 0.9, 0.1, 1],
    [-0.46, -3.1, 89, 0.9, 0.09, 1],
    [-0.44, -2.4, 89, 0.7, 0.08, 1],
    [0, -0.6, 0, 4.0, 1.75, 0.6],
  ],
};

const cj = JSON.parse(readFileSync("out/check.json", "utf8"));
const K = JSON.parse(readFileSync("reference/keys.json", "utf8"));
const shotOf = f => (K.shots.find(s => f >= s.from && f <= s.to) || {}).id;
const cellVal = (row, c) => { const s = row.substr(c * 3, 2).trim(); return s === "." ? null : +s; };

// ---- round 1: the unprojection eval (cached; the cameras do not change between rounds)
let pts;
if (!existsSync("out/shade-pts.json")) {
  const src = `(async () => {
    const F = window.__film, cam = F.camera;
    const V = cam.position.constructor;
    const cj = await (await fetch("/out/check.json")).json();
    const lm = cj.shade, out = [];
    const cellVal = (row, c) => { const s = row.substr(c * 3, 2).trim(); return s === "." ? null : +s; };
    for (const fs of Object.keys(lm)) {
      const f = +fs;
      if (f >= 510) continue;
      const cells = [];
      for (let r = 0; r < 32; r++) for (let c = 0; c < 18; c++) {
        const o = cellVal(lm[fs].original[r], c), y = cellVal(lm[fs].yours[r], c);
        if (o === null || y === null) continue;
        if (y - o >= ${DEFICIT}) cells.push([c, r, o, y]);
      }
      if (!cells.length) continue;
      await F.seek(f / 30, { samples: 1 });
      cam.updateMatrixWorld(true);
      for (const [c, r, o, y] of cells) {
        const nx = (c * 40 + 20) / 720 * 2 - 1, ny = 1 - (r * 40 + 20) / 1280 * 2;
        const p = new V(nx, ny, 0.5).unproject(cam);
        const dx = p.x - cam.position.x, dy = p.y - cam.position.y, dz = p.z - cam.position.z;
        if (dy >= -1e-4) continue;
        const t = -cam.position.y / dy;
        if (t <= 0 || t > 400) continue;
        out.push([f, r, c, Math.round((cam.position.x + dx * t) * 20) / 20,
          Math.round((cam.position.z + dz * t) * 20) / 20, o, y,
          Math.round(t * Math.hypot(dx, dy, dz) * 4) / 4]);
      }
    }
    return JSON.stringify(out);
  })()`;
  console.log("unprojecting cells through the key-frame cameras ...");
  const stdout = execFileSync("node", ["tools/film.mjs", "eval", src], { encoding: "utf8", timeout: 400000, maxBuffer: 64e6 });
  pts = JSON.parse(stdout.trim());
  writeFileSync("out/shade-pts.json", JSON.stringify(pts));
  console.log(`  ${pts.length} deficit cells cached in out/shade-pts.json`);
} else {
  pts = JSON.parse(readFileSync("out/shade-pts.json", "utf8"));
}

// ---- the current render's L per cell (guard cells + gamma measurement)
const yCur = {};
for (const fs of Object.keys(cj.shade)) for (let r = 0; r < 32; r++) for (let c = 0; c < 18; c++) {
  const v = cellVal(cj.shade[fs].yours[r], c);
  if (v !== null) yCur[`${fs}:${r}:${c}`] = v;
}

// ---- the previous fit (geometry + strengths) for rounds >= 2
const prev = existsSync("out/shade-fit.json") ? JSON.parse(readFileSync("out/shade-fit.json", "utf8")) : null;
const prevBlobs = prev ? prev.blobs : {};

// ---- helpers
const Y = l => ((l + 16) / 116) ** 3;
const mulberry = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function kmeans(points, k, rng) {
  // points: [x, z, w]; weighted k-means++ with restarts
  let best = null, bestIn = Infinity;
  for (let restart = 0; restart < 6; restart++) {
    const cen = [];
    // weighted k-means++ init
    let tot = points.reduce((s, p) => s + p[2], 0);
    cen.push(points[Math.floor(rng() * points.length)].slice(0, 2));
    while (cen.length < k) {
      const d2 = points.map(p => { let m = Infinity; for (const c of cen) m = Math.min(m, (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2); return m * p[2]; });
      let x = rng() * d2.reduce((a, b) => a + b, 0), i = 0;
      while (i < d2.length - 1 && x > d2[i]) x -= d2[i++];
      cen.push(points[i].slice(0, 2));
    }
    for (let it = 0; it < 30; it++) {
      const sum = cen.map(() => [0, 0, 0]);
      for (const p of points) {
        let bi = 0, bd = Infinity;
        for (let i = 0; i < k; i++) { const d = (p[0] - cen[i][0]) ** 2 + (p[1] - cen[i][1]) ** 2; if (d < bd) { bd = d; bi = i; } }
        sum[bi][0] += p[0] * p[2]; sum[bi][1] += p[1] * p[2]; sum[bi][2] += p[2];
      }
      let moved = 0;
      for (let i = 0; i < k; i++) if (sum[i][2] > 0) { const nx = sum[i][0] / sum[i][2], ny = sum[i][1] / sum[i][2]; moved += Math.hypot(nx - cen[i][0], ny - cen[i][1]); cen[i] = [nx, ny]; }
      if (moved < 1e-3) break;
    }
    let inertia = 0;
    for (const p of points) { let bd = Infinity; for (const c of cen) bd = Math.min(bd, (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2); inertia += p[2] * bd; }
    if (inertia < bestIn) { bestIn = inertia; best = cen; }
  }
  return best;
}

function pca(points) {
  // weighted principal axes of [x, z, w] around the weighted centroid
  let W = 0, cx = 0, cz = 0;
  for (const p of points) { W += p[2]; cx += p[0] * p[2]; cz += p[1] * p[2]; }
  cx /= W; cz /= W;
  let xx = 0, xz = 0, zz = 0;
  for (const p of points) { const a = p[0] - cx, b = p[1] - cz; xx += a * a * p[2]; xz += a * b * p[2]; zz += b * b * p[2]; }
  xx /= W; xz /= W; zz /= W;
  const tr = xx + zz, det = xx * zz - xz * xz;
  const l1 = tr / 2 + Math.sqrt(Math.max(0, tr * tr / 4 - det)), l2 = tr / 2 - Math.sqrt(Math.max(0, tr * tr / 4 - det));
  let vx, vz;
  if (Math.abs(xz) > 1e-9) { vx = l1 - zz; vz = xz; } else if (xx >= zz) { vx = 1; vz = 0; } else { vx = 0; vz = 1; }
  const n = Math.hypot(vx, vz);
  return { cx, cz, l1, l2, dirX: vx / n, dirZ: vz / n };
}

// falloff of one blob at a point (must match the shader: 1 - smoothstep(0,1,q))
const falloff = (b, p) => {
  const rx = p.x - b.x, rz = p.z - b.z;
  const u = rx * b.dirX + rz * b.dirZ, v = -rx * b.dirZ + rz * b.dirX;
  const q = (u * u) / (b.rA * b.rA) + (v * v) / (b.rB * b.rB);
  if (q >= 1) return 0;
  return 1 - q * q * (3 - 2 * q);
};

function descend(blobs, targets, sweeps = 3) {
  // targets: [p, m, w]; blobs carry .s; coordinate descent on the strengths
  const s = blobs.map(b => b.s ?? 0.3);
  for (let sw = 0; sw < sweeps; sw++) {
    for (let bi = 0; bi < blobs.length; bi++) {
      const old = s[bi];
      let bestS = old, bestC = Infinity;
      for (let g = 0; g <= CAP / GRID; g++) {
        const cand = g * GRID;
        let cost = 0;
        for (const [p, m, w] of targets) {
          // T18c: overlapping blobs melt (1 - product of (1 - s f)), as the shader does
          let keep = 1;
          for (let j = 0; j < blobs.length; j++) keep *= 1 - falloff(blobs[j], p) * (j === bi ? cand : s[j]);
          const M = 1 - (1 - keep) * D;
          cost += w * (M - m) ** 2;
        }
        if (cost < bestC) { bestC = cost; bestS = cand; }
      }
      s[bi] = bestS;
    }
  }
  blobs.forEach((b, i) => { b.s = Math.round(s[i] * 1000) / 1000; });
}

// ---- per shot
const byShot = {};
for (const [f, r, c, x, z, o, yBase, dist] of pts) (byShot[shotOf(f)] ??= []).push({ f, r, c, x, z, o, yBase, dist });

const rng = mulberry(20261227);
const outBlobs = {}, fitInfo = {};
for (const shot of Object.keys(byShot).sort()) {
  // T33: leave S02 alone - its list is hand-typed and must survive every re-fit
  if (HAND[shot]) { outBlobs[shot] = HAND[shot]; fitInfo[shot] = { hand: true }; continue; }
  const all = byShot[shot];
  // Every target is the albedo multiplier the FINAL render needs relative to the baseline:
  // m = Y(o)/Y(yBase) (both from the cached baseline), later raised to 1/gamma for the tone
  // mapper. Cells with a baseline deficit want shade; cells the last render made too dark get
  // the same formula (m ~ 1 there), which pulls the strengths down where a blob spills over.
  const targets = [], shadePts = [];
  for (const p of all) {
    const dBase = p.yBase - p.o;
    const yC = yCur[`${p.f}:${p.r}:${p.c}`];
    let w = 0;
    if (dBase >= DEFICIT) { w = Math.max(1, dBase); shadePts.push(p); }
    if (yC !== undefined && p.o - yC >= 6) w = Math.max(w, p.o - yC);
    if (!w) continue;
    targets.push([{ x: p.x, z: p.z }, Math.min(1.4, Y(p.o) / Y(p.yBase)), w]);
  }
  if (!shadePts.length) { outBlobs[shot] = []; continue; }
  const mass = shadePts.reduce((s, p) => s + (p.yBase - p.o), 0);
  const k = Math.max(KMIN, Math.min(KMAX, Math.round(mass / MASS_DIV)));

  // geometry: the previous round's blobs for this shot, else fresh clusters
  // (a blob with non-finite geometry from a broken earlier round is dropped)
  let blobs = (prevBlobs[shot] || []).filter(b => Number.isFinite(b.x) && Number.isFinite(b.z) && Number.isFinite(b.rA) && Number.isFinite(b.rB)).map(b => ({ ...b }));
  if (!blobs.length) {
    const cen = kmeans(shadePts.map(p => [p.x, p.z, p.yBase - p.o]), k, rng);
    const groups = cen.map(() => []);
    for (const p of shadePts) {
      let bi = 0, bd = Infinity;
      for (let i = 0; i < cen.length; i++) { const d = (p.x - cen[i][0]) ** 2 + (p.z - cen[i][1]) ** 2; if (d < bd) { bd = d; bi = i; } }
      groups[bi].push(p);
    }
    blobs = groups.filter(g => g.length >= 5).map(g => {
      const { cx, cz, l1, l2, dirX, dirZ } = pca(g.map(p => [p.x, p.z, p.yBase - p.o]));
      const dists = g.map(p => p.dist).sort((a, b) => a - b);
      const minR = Math.max(0.8, 0.36 * dists[dists.length >> 1]);
      return { x: +cx.toFixed(2), z: +cz.toFixed(2), dirX: +dirX.toFixed(4), dirZ: +dirZ.toFixed(4),
        rA: +Math.min(32, Math.max(2.6 * Math.sqrt(l1), minR)).toFixed(2),
        rB: +Math.min(32, Math.max(2.6 * Math.sqrt(l2), minR)).toFixed(2), s: 0.3 };
    });
  }

  // gamma: the tone-mapping gain of the last round's fit (measured vs model)
  let gamma = 1;
  if (prev && prevBlobs[shot]?.length) {
    const rs = [];
    for (const p of shadePts) {
      const yC = yCur[`${p.f}:${p.r}:${p.c}`];
      if (yC === undefined) continue;
      let keep = 1;
      for (const b of prevBlobs[shot]) keep *= 1 - falloff(b, { x: p.x, z: p.z }) * (b.s ?? 0);
      const Mm = 1 - (1 - keep) * D;
      if (Mm > 0.93 || Mm < 0.3) continue;
      const Meas = Y(yC) / Y(p.yBase);
      if (Meas < 0.2 || Meas >= 1) continue;
      rs.push(Math.log(Meas) / Math.log(Mm));
    }
    // T18c s229: floor 0.55 - with 4 melting ellipses at CAP the measured gain collapses
    // towards 0.4 and the fit overshoots (round B: shade 6/15, backdrop 92, colour 10.0)
    if (rs.length > 12) { rs.sort((a, b) => a - b); gamma = Math.min(1.2, Math.max(0.55, rs[rs.length >> 1])); }
  }
  // the albedo multiplier that renders as the target ratio m through gamma
  for (const t of targets) t[1] = Math.max(0.25, t[1] ** (1 / gamma));
  if (targets.length > 2600) { // stride-sample so the descent stays quick
    const keep = targets.filter((_, i) => i % Math.ceil(targets.length / 2600) === 0);
    targets.length = 0; targets.push(...keep);
  }
  // strengths: seed from the previous fit where the geometry survived, else 0.3
  descend(blobs, targets, 3);
  blobs.sort((a, b) => b.s - a.s);
  if (blobs.length > KMAX) blobs.length = KMAX;
  outBlobs[shot] = blobs;
  fitInfo[shot] = { pts: shadePts.length, mass: Math.round(mass), k, gamma: +gamma.toFixed(2),
    strengths: blobs.map(b => b.s), radii: blobs.map(b => [b.rA, b.rB]) };
}

// ---- write the code file and the fit record
const lines = ["// T15n: the soft violet shade patches on the snow, per shot (src/scene.js setShade).",
  "// GENERATED by scripts/solve-shade.mjs from out/check.json - do not edit by hand;",
  "// run the solver and commit what it writes. Each entry:",
  "//   [x, z, angleDeg, radiusAlong, radiusAcross, strength]",
  "// an ellipse on the snow plane (metres), angle from +x towards +z, radii in metres,",
  "// strength 0..1 (the snow is multiplied by the shade colour at that share; the",
  "// edge fades over the whole radius, overlapping patches melt: 1 - product of (1 - s f)).",
  "export const SHADE_BLOBS = {"];
for (const shot of Object.keys(outBlobs).sort()) {
  const arr = outBlobs[shot];
  if (!arr.length) { lines.push(`  ${shot}: [],`); continue; }
  if (fitInfo[shot] && fitInfo[shot].hand)
    lines.push(`  ${shot}: [ // T33 HAND-TYPED (the leg shadows); the solver leaves this list alone`);
  else
    lines.push(`  ${shot}: [ // gamma ${fitInfo[shot].gamma}, ${fitInfo[shot].mass} L of deficit, ${fitInfo[shot].k} clusters`);
  for (const b of arr) {
    const ang = (Math.atan2(b.dirZ, b.dirX) * 180 / Math.PI + 360) % 360;
    lines.push(`    [${b.x}, ${b.z}, ${ang.toFixed(1)}, ${b.rA}, ${b.rB}, ${b.s}],`);
  }
  lines.push("  ],");
}
lines.push("};", "");
writeFileSync("src/shades.js", lines.join("\n"));
writeFileSync("out/shade-fit.json", JSON.stringify({ when: new Date().toISOString(), blobs: outBlobs, info: fitInfo }, null, 1));
for (const [shot, i] of Object.entries(fitInfo))
  console.log(`${shot}: ${i.pts} pts, mass ${i.mass}, k ${i.k}, gamma ${i.gamma}, strengths ${i.strengths.join(" ")}`);
console.log("wrote src/shades.js and out/shade-fit.json");