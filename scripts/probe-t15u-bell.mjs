// T15u probe: for each close-bell key of S09/S10, solve where the bell's rim must sit ON the
// snow plane (y = 0) so that its screen position is UNCHANGED from the current typed track, and
// the scale that keeps the screen size: s' = D'/D (screen size ~ s / distance). The bell is then
// seated on flat snow with no mound; the measured box does not move.
// Run: node scripts/probe-t15u-bell.mjs
import s09 from "../src/shots/s09.js";
import s10 from "../src/shots/s10.js";

const W = 720, H = 1280;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };

function camBasis(mod, f) {
  const E = mod.cam.pos(f), L = mod.cam.look(f);
  const fw = norm(sub(L, E));
  const r = norm(cross(fw, [0, 1, 0]));
  const u = cross(r, fw);
  const t = Math.tan(mod.fov * Math.PI / 360);
  return { E, fw, r, u, t, aspect: W / H };
}
function project(b, P) {
  const v = sub(P, b.E);
  const z = dot(v, b.fw), x = dot(v, b.r), y = dot(v, b.u);
  const nx = x / (z * b.t * b.aspect), ny = y / (z * b.t);
  return [(nx + 1) / 2 * W, (1 - ny) / 2 * H];
}
function snowHit(b, px, py) {
  const nx = (px / W) * 2 - 1, ny = 1 - (py / H) * 2;
  const d = [
    b.fw[0] + nx * b.t * b.aspect * b.r[0] + ny * b.t * b.u[0],
    b.fw[1] + nx * b.t * b.aspect * b.r[1] + ny * b.t * b.u[1],
    b.fw[2] + nx * b.t * b.aspect * b.r[2] + ny * b.t * b.u[2],
  ];
  const s = -b.E[1] / d[1];
  return [b.E[0] + s * d[0], 0, b.E[2] + s * d[2]];
}

// sanity: the earlier in-page eval said snow@(0.23,0,1.71) at 282 projects to [163,866]
{
  const b = camBasis(s10, 282);
  console.log("sanity snow@282:", project(b, [0.23, 0, 1.71]).map(Math.round), "(in-page said 163,866)");
}

const JOBS = [
  ["S09", s09, [[240, [2.18, 0.12, -0.33]], [258, [2.4, 0.1, -0.2]], [264, [3.33, 0.05, 2.25]], [272, [2.13, 0.1, 0.45]]]],
  ["S10", s10, [[273, [0.25, 0.31, 1.84]], [282, [0.23, 0.32, 1.71]], [291, [0.17, 0.31, 1.78]],
    [293, [-0.2, 0.27, -0.55]], [294, [-0.25, 0.25, -0.6]], [298, [-0.2, 0.15, -0.7]], [300, [0.24, 0.1, 0.96]]]],
];
for (const [id, mod, keys] of JOBS) {
  console.log(`\n${id}:`);
  for (const [f, P0] of keys) {
    const b = camBasis(mod, f);
    const rim = project(b, P0);
    const P1 = snowHit(b, rim[0], rim[1]);
    const D0 = Math.hypot(...sub(P0, b.E)), D1 = Math.hypot(...sub(P1, b.E));
    console.log(
      f,
      "rim screen", rim.map(Math.round).join(","),
      "-> snow point", P1.map(q => +q.toFixed(2)).join(","),
      "D0", D0.toFixed(2), "D1", D1.toFixed(2), "scale", (D1 / D0).toFixed(3),
    );
  }
}