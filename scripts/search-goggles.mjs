// search-goggles.mjs - emit an in-page parametric search over rigid goggle-rim geometry.
// Replicates the goggles gate (tools/film.mjs gogglesSay) exactly: rim box projected from the
// rim curve, head box + face anchor measured live (fixed per frame), scored against keys.json.
// Params: SY height scale about RIM_CY | Y0 vertical shift | WRAP extra depth recession at the
// sides | Z0 standoff | SB scale of the lower lobes | TL tilt of the rim plane about x.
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
const expr = `(async () => {
  const F = window.__film, cam = F.camera, V = cam.position.constructor;
  const surfZ = ${surfZ};
  const OUTLINE = ${JSON.stringify(outline)};
  const DATA = ${JSON.stringify(data)};
  const W = 720, H = 1280;
  // per-frame capture: head matrix, head box, face anchor (live, as the gates measure them)
  const M4 = F.objects.head.matrixWorld.constructor;
  const cap = [];
  for (const d of DATA) {
    await F.seek(d.f / 30, { samples: 1 });
    const head = F.objects.head; head.updateWorldMatrix(true, false);
    const m = head.matrixWorld.elements.slice();
    // per-frame view-projection: the combos are scored long after this seek, with the camera
    // parked on the last frame
    const vp = new M4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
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
    const h = [Math.max(0, x1), Math.max(0, y1), Math.min(W, x2), Math.min(H, y2)].map(Math.round);
    const q = head.userData.face; q.updateWorldMatrix(true, false);
    const e = q.matrixWorld.elements, s = cam.position.clone().set(e[12], e[13], e[14]).project(cam);
    cap.push({ f: d.f, m, vp: vp.elements, h, hb: [x1, y1, x2, y2], at: [Math.round((s.x + 1) * W / 2), Math.round((1 - s.y) * H / 2)] });
  }
  // param grid
  const SYs = [0.64, 0.67, 0.70, 0.73], Y0s = [-0.025, -0.02, -0.015, -0.01],
    WRs = [0, 0.02], Z0s = [0.008, 0.011, 0.014], SBs = [1.05, 1.15, 1.25], TLs = [0.05, 0.15, 0.25];
  const RIM_CY = 0.062, HW = 1.2, HH = 1.3, CT = 0.12;
  const score = (P, c) => {
    const pts = OUTLINE.map(([x0, y0]) => {
      let y = RIM_CY + (y0 - RIM_CY) * P.SY;
      if (y < RIM_CY) y = RIM_CY + (y - RIM_CY) * P.SB;
      y += P.Y0;
      const z = surfZ(x0, y) + P.Z0 - P.WR * (x0 / 0.155) ** 2 - P.TL * (y - RIM_CY);
      return [x0, y, z];
    });
    const b = [1e9, 1e9, -1e9, -1e9];
    for (const [x, y, z] of pts) {
      const wx = c.m[0] * x + c.m[4] * y + c.m[8] * z + c.m[12],
        wy = c.m[1] * x + c.m[5] * y + c.m[9] * z + c.m[13],
        wz = c.m[2] * x + c.m[6] * y + c.m[10] * z + c.m[14];
      const e = c.vp;
      const cx2 = e[0] * wx + e[4] * wy + e[8] * wz + e[12],
        cy2 = e[1] * wx + e[5] * wy + e[9] * wz + e[13],
        cw = e[3] * wx + e[7] * wy + e[11] * wz + e[15];
      const px = (cx2 / cw + 1) * W / 2, py = (1 - cy2 / cw) * H / 2;
      if (px < b[0]) b[0] = px; if (py < b[1]) b[1] = py; if (px > b[2]) b[2] = px; if (py > b[3]) b[3] = py;
    }
    // the gate's head box includes the rim mesh: union the static head box with the rim box
    const h = [Math.min(c.hb[0], b[0]), Math.min(c.hb[1], b[1]), Math.max(c.hb[2], b[2]), Math.max(c.hb[3], b[3])];
    const w = h[2] - h[0];
    const m = [(((b[0] + b[2]) / 2 - c.at[0]) / w), (((b[1] + b[3]) / 2 - c.at[1]) / w), (b[2] - b[0]) / w, (b[3] - b[1]) / w];
    // (head box only enters via w and the gate's h; centre/size use the rim box as the gate does)
    const d = DATA.find(q => q.f === c.f);
    const bw = d.b[2] - d.b[0], bh = d.b[3] - d.b[1];
    const o = [(((d.g[0] + d.g[2]) / 2 - (d.b[0] + d.face[0] * bw)) / bw),
      (((d.g[1] + d.g[3]) / 2 - (d.b[1] + d.face[1] * bh)) / bw), (d.g[2] - d.g[0]) / bw, (d.g[3] - d.g[1]) / bw];
    const say = [];
    const rw = m[2] / o[2], rh = m[3] / o[3], off = Math.hypot(m[0] - o[0], m[1] - o[1]);
    if (!(1 / HW <= rw && rw <= HW)) say.push("w" + rw.toFixed(2));
    if (!(1 / HH <= rh && rh <= HH)) say.push("h" + rh.toFixed(2));
    if (off > CT) say.push("o" + off.toFixed(2));
    // normalised margins: 1.0 = exactly on the limit, >1 inside
    const mg = [Math.min(HW / rw, rw * HW, HH / rh, rh * HH, off > 0 ? CT / off : 9)];
    return { say: say.join(","), mg: mg[0] };
  };
  const out = [];
  for (const SY of SYs) for (const Y0 of Y0s) for (const WR of WRs) for (const Z0 of Z0s) for (const SB of SBs) for (const TL of TLs) {
    const P = { SY, Y0, WR, Z0, SB, TL };
    const per = cap.map(c => [c.f, score(P, c)]);
    const misses = per.filter(([, s]) => s.say);
    // worst margin among the passing frames (rounding robustness)
    const worst = Math.min(...per.filter(([, s]) => !s.say).map(([, s]) => s.mg));
    out.push({ P, n: misses.length, worst: +worst.toFixed(3), misses: misses.map(([f, s]) => f + ":" + s.say) });
  }
  out.sort((a, b) => a.n - b.n || b.worst - a.worst);
  return out.slice(0, 25);
})()`;
console.log(expr);