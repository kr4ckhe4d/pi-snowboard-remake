// search-goggles.mjs - emit an in-page parametric search over rigid goggle-rim geometry.
// Replicates the goggles gate (tools/film.mjs gogglesSay) exactly: rim box projected from the
// rim curve, head box + face anchor measured live (fixed per frame), scored against keys.json.
// Params: SY height scale about RIM_CY | Y0 vertical shift | WRAP extra depth recession at the
// sides | Z0 standoff | SB scale of the lower lobes | TL tilt of the rim plane about x.
//
// s116: the scored rim box now carries the TUBE MARGIN the real mesh has but the control-point
// box lacked: TubeGeometry radius 0.004 head-local units -> t = 0.004 * (rimw_px / 0.31) px
// inflated on every side of the projected box before it is unioned into the head box and scored
// (the gate rounds both boxes, so the search rounds them too). Calibrated against the real-mesh
// probe of combo C1 (per-side diffs 0..+2 px, under-prediction ~0.5*t from curve overshoot and
// the tube's near-side perspective): the inflation is 1.6*t, so the scored box is conservative
// (bigger than the real one) - a combo predicted to pass has real margin to spare.
//
// Usage:
//   node scripts/search-goggles.mjs > /tmp/p-search.js
//   node tools/film.mjs eval "$(cat /tmp/p-search.js)" > /tmp/p-search.json
//   node scripts/search-goggles.mjs --top 60            (grid, top N by misses then margin)
//   node scripts/search-goggles.mjs --combo 0.70,-0.02,0,0.011,1.15,0.15
//                                                        (one combo, full per-frame detail + boxes)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const keys = JSON.parse(readFileSync(join(ROOT, "reference/keys.json"), "utf8"));
const frames = Object.keys(keys.keys).map(Number).filter(f => keys.keys[f].goggles).sort((a, b) => a - b);
const data = frames.map(f => {
  const k = keys.keys[f];
  return { f, g: k.goggles, b: k.boxes.head, face: k.face };
});
// the rim outline + surface function, verbatim from src/models/capybara.js
const outline = [[-0.155, 0.055], [-0.14, 0.098], [-0.08, 0.126], [-0.035, 0.116], [0, 0.11],
  [0.035, 0.116], [0.08, 0.126], [0.14, 0.098], [0.155, 0.055],
  [0.145, 0.02], [0.105, -0.002], [0.06, 0.008], [0.03, 0.03], [0, 0.038],
  [-0.03, 0.03], [-0.06, 0.008], [-0.105, -0.002], [-0.145, 0.02]];
const surfZ = `(x, y) => {
  const bulge = (bx, by, rx, ry, bz, rz) => {
    const q = 1 - ((x - bx) / rx) ** 2 - ((y - by) / ry) ** 2;
    return q <= 0 ? 0 : bz + rz * Math.sqrt(q);
  };
  const rho = Math.hypot(x, y + 0.005);
  const ring = rho >= 0.106 && rho <= 0.158
    ? 0.075 + Math.sqrt(Math.max(0, 0.026 ** 2 - (rho - 0.132) ** 2)) : 0;
  return Math.max(
    bulge(0, -0.005, 0.1305, 0.15, 0.055, 0.1275),
    bulge(0, -0.05, 0.085, 0.095, 0.15, 0.057),
    bulge(0, 0.005, 0.175, 0.1785, -0.03, 0.1715),
    ring);
}`;

// argument parsing
const argv = process.argv.slice(2);
const argOf = name => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : null; };
const comboArg = argOf("--combo");
const topN = +(argOf("--top") ?? 25);
const syArg = argOf("--sy");   // optional "lo,hi,step" filter for timing calibration
let COMBO = null;
if (comboArg) {
  const [SY, Y0, WR, Z0, SB, TL] = comboArg.split(",").map(Number);
  if ([SY, Y0, WR, Z0, SB, TL].some(v => !Number.isFinite(v))) { console.error("--combo needs SY,Y0,WR,Z0,SB,TL numbers"); process.exit(2); }
  COMBO = { SY, Y0, WR, Z0, SB, TL };
}

const expr = `(async () => {
  const F = window.__film, cam = F.camera, V = cam.position.constructor;
  const surfZ = ${surfZ};
  const OUTLINE = ${JSON.stringify(outline)};
  const DATA = ${JSON.stringify(data)};
  const W = 720, H = 1280;
  const HW = 1.2, HH = 1.3, CT = 0.12;      // gogglesWide, gogglesHigh, centre limit
  const RIM_CY = 0.062, TUBE = 0.004, OUTW = 0.31, TUBE_K = 1.6;   // tube radius, outline width, s116 calibration
  // per-frame capture: head matrix, head box, face anchor (live, as the gates measure them)
  const M4 = F.objects.head.matrixWorld.constructor;
  const mul4 = (a, b) => { const o = new Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { let s = 0; for (let k = 0; k < 4; k++) s += a[r + 4 * k] * b[k + 4 * c]; o[r + 4 * c] = s; } return o; };
  const cap = [];
  for (const d of DATA) {
    await F.seek(d.f / 30, { samples: 1 });
    const head = F.objects.head; head.updateWorldMatrix(true, false);
    const m = head.matrixWorld.elements.slice();
    // per-frame view-projection: the combos are scored long after this seek, with the camera
    // parked on the last frame; V = vp * m folds the head matrix into the projection
    const vp = new M4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const vpm = mul4(vp.elements, m);
    // head box exactly like the probe/rider gate, MINUS the rim mesh (the gate includes it, so the
    // search re-unions the rim box per param combo); stubs share the rim material and stay static
    const rimMesh = head.userData.goggles;
    let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9; const v = new V();
    const drawn = o => [].concat(o.material).some(mm => mm && mm.visible && mm.colorWrite && !(mm.transparent && mm.opacity < .1));
    const walk = o => { if (!o.visible) return;
      if (o !== rimMesh && o.isMesh && drawn(o) && o.geometry?.attributes.position) { const n = o.geometry.attributes.position.count;
        const step = Math.max(1, Math.floor(n / 4000));
        for (let i = 0; i < n; i += Math.min(step, Math.max(1, Math.floor(n / 24)))) {
          v.fromBufferAttribute(o.geometry.attributes.position, i).applyMatrix4(o.matrixWorld);
          if (v.clone().applyMatrix4(cam.matrixWorldInverse).z <= -cam.near) { const s = v.clone().project(cam);
            const x = (s.x + 1) / 2 * W, y = (1 - s.y) / 2 * H;
            if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; } } }
      for (const c of o.children) walk(c); };
    walk(head);
    const hb = [Math.max(0, x1), Math.max(0, y1), Math.min(W, x2), Math.min(H, y2)];
    const q = head.userData.face; q.updateWorldMatrix(true, false);
    const e = q.matrixWorld.elements, s = cam.position.clone().set(e[12], e[13], e[14]).project(cam);
    // the original's part() of the gate, fixed per frame
    const bw = d.b[2] - d.b[0], bh = d.b[3] - d.b[1];
    const o = [(((d.g[0] + d.g[2]) / 2 - (d.b[0] + d.face[0] * bw)) / bw),
      (((d.g[1] + d.g[3]) / 2 - (d.b[1] + d.face[1] * bh)) / bw), (d.g[2] - d.g[0]) / bw, (d.g[3] - d.g[1]) / bw];
    cap.push({ f: d.f, m, vpm, hb, o, at: [Math.round((s.x + 1) * W / 2), Math.round((1 - s.y) * H / 2)] });
  }
  // one combo -> the rim box per frame, with the tube margin inflated on every side and both
  // boxes rounded the way the gate rounds them
  const rimBoxes = P => cap.map(c => {
    const b = [1e9, 1e9, -1e9, -1e9];
    for (const [x0, y0] of OUTLINE) {
      let y = RIM_CY + (y0 - RIM_CY) * P.SY;
      if (y < RIM_CY) y = RIM_CY + (y - RIM_CY) * P.SB;
      y += P.Y0;
      const z = surfZ(x0, y) + P.Z0 - P.WR * (x0 / 0.155) ** 2 - P.TL * (y - RIM_CY);
      const e = c.vpm;
      const cx = e[0] * x0 + e[4] * y + e[8] * z + e[12],
        cy = e[1] * x0 + e[5] * y + e[9] * z + e[13],
        cw = e[3] * x0 + e[7] * y + e[11] * z + e[15];
      const px = (cx / cw + 1) * W / 2, py = (1 - cy / cw) * H / 2;
      if (px < b[0]) b[0] = px; if (py < b[1]) b[1] = py; if (px > b[2]) b[2] = px; if (py > b[3]) b[3] = py;
    }
    const t = TUBE_K * TUBE * ((b[2] - b[0]) / OUTW);  // tube radius in px x calibration (conservative)
    return [b[0] - t, b[1] - t, b[2] + t, b[3] + t].map(Math.round);
  });
  const score = (P, rb) => {
    const per = cap.map((c, i) => {
      const g = rb[i];
      // the gate's head box includes the rim mesh: union the static head box with the rim box
      const h = [Math.min(c.hb[0], g[0]), Math.min(c.hb[1], g[1]), Math.max(c.hb[2], g[2]), Math.max(c.hb[3], g[3])].map(Math.round);
      const w = h[2] - h[0];
      const m = [(((g[0] + g[2]) / 2 - c.at[0]) / w), (((g[1] + g[3]) / 2 - c.at[1]) / w), (g[2] - g[0]) / w, (g[3] - g[1]) / w];
      const rw = m[2] / c.o[2], rh = m[3] / c.o[3], off = Math.hypot(m[0] - c.o[0], m[1] - c.o[1]);
      const say = [];
      if (!(1 / HW <= rw && rw <= HW)) say.push("w" + rw.toFixed(2));
      if (!(1 / HH <= rh && rh <= HH)) say.push("h" + rh.toFixed(2));
      if (off > CT) say.push("o" + off.toFixed(2));
      // normalised margins: 1.0 = exactly on the limit, >1 inside
      const mg = Math.min(HW / rw, rw * HW, HH / rh, rh * HH, off > 0 ? CT / off : 9);
      return { f: c.f, rw: +rw.toFixed(3), rh: +rh.toFixed(3), off: +off.toFixed(3), dy: +(m[1] - c.o[1]).toFixed(3), say: say.join(","), mg: +mg.toFixed(3), rim: g, head: h };
    });
    const misses = per.filter(p => p.say);
    const passes = per.filter(p => !p.say);
    return { per, n: misses.length, worst: passes.length ? +Math.min(...passes.map(p => p.mg)).toFixed(3) : -1,
      misses: misses.map(p => p.f + ":" + p.say) };
  };
  if (${COMBO ? "true" : "false"}) {
    const P = ${JSON.stringify(COMBO)};
    const r = score(P, rimBoxes(P));
    return { P, n: r.n, worst: r.worst, misses: r.misses, per: r.per };
  }
  // param grid (s116, wider): ranked by misses then by the worst margin among the passing frames
  const SYs = [], Y0s = [], WRs = [], Z0s = [], SBs = [], TLs = [];
  const syr = ${syArg ? JSON.stringify(syArg.split(",").map(Number)) : "null"};
  const syLo = syr ? syr[0] : 0.60, syHi = syr ? syr[1] : 0.78, sySt = syr ? syr[2] : 0.02;
  for (let v = syLo; v <= syHi + 1e-9; v += sySt) SYs.push(+v.toFixed(3));
  for (let v = -0.03; v <= 0.0301; v += 0.005) Y0s.push(+v.toFixed(4));
  for (let v = 0; v <= 0.061; v += 0.015) WRs.push(+v.toFixed(4));
  for (let v = 0.004; v <= 0.0161; v += 0.003) Z0s.push(+v.toFixed(4));
  for (let v = 1.0; v <= 1.301; v += 0.05) SBs.push(+v.toFixed(3));
  for (let v = -0.2; v <= 0.301; v += 0.05) TLs.push(+v.toFixed(3));
  const out = [];
  for (const SY of SYs) for (const Y0 of Y0s) for (const WR of WRs) for (const Z0 of Z0s) for (const SB of SBs) for (const TL of TLs) {
    const P = { SY, Y0, WR, Z0, SB, TL };
    const r = score(P, rimBoxes(P));
    out.push({ P, n: r.n, worst: r.worst, misses: r.misses });
  }
  out.sort((a, b) => a.n - b.n || b.worst - a.worst);
  return out.slice(0, ${topN});
})()`;
console.log(expr);