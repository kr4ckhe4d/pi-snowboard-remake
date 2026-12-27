// T41: shot 12 is the map's hill. The original looks down on the SAME hill as the closing map:
// the same presents at the same places, the same trees, the same shade of the forest. The hill
// has the coordinates of the closing map (x z on the snow) and a camera of its own that exists
// only as numbers (the HILL_CAM track below: frame, x h z pitch yaw, smooth in between). The
// RULE puts a spot of the hill into this scene, anew in every frame: project the spot with the
// hill's camera (a point of the 720x1280 picture and its depth there), send the ray of the
// shot's OWN camera through the same point of the picture until it meets the snow (y 0); there
// it stands. Size in this scene = size on the hill x (F1 / depth in the hill's camera) x (depth
// of the new place in the shot's camera / F2). If the ray needs more than 160 m of depth or
// never meets the snow, take the point of the ray at depth 160 m and set its y to 0 (trees and
// hills only; a present waits outside). A present whose picture point is more than 170 px left
// or right, 20 above or 120 below the picture waits at (0 -60 900), far behind the camera.
// The math was verified offline against the task's eight test rows (out/t41-rule.mjs, session
// 259) and ported here; the shade homography (scene snow -> hill, one 3x3 matrix per frame) is
// the inverse map of the rule and rides the ground material's uniforms (src/scene.js uForestH).
import * as THREE from "three";
import { track, trackLinear } from "./timeline.js";
import { mapTreeSource } from "./shots/map-trees.js";
import { treeYaw } from "./models/tree.js";

const DEG = Math.PI / 180;
// the hill camera's opening angle 62.16 degrees: its focal length in pixels of the 720x1280
// picture is 640 / tan(half the opening) = 1062
export const F1 = 640 / Math.tan(31.08 * DEG);

// frame: x h z pitch yaw (degrees; at yaw 0 it looks along -z, positive turns towards +x).
// The times are already evened out (the original repeats every fifth picture)
const HILL_CAM = track([
  [393, [1.915, 0.629, 20.635, 18.49, -9.99]], [396, [1.815, 0.573, 20.566, 19.27, -7.89]],
  [399, [1.557, 0.789, 20.645, 27.8, 1.17]], [402, [1.271, 1.18, 21.024, 34.32, 8]],
  [405, [1.045, 1.501, 21.408, 35.9, 10.4]], [408, [0.778, 1.814, 21.808, 36.5, 10.84]],
  [411, [0.484, 2.085, 22.286, 37.57, 8.51]], [414, [0.259, 2.17, 22.476, 38.07, 5.5]],
  [417, [-0.045, 2.182, 22.606, 38.3, 0.02]], [420, [-0.216, 2.114, 22.553, 37.98, -5.34]],
  [423, [-0.463, 2.07, 22.604, 37.35, -10.97]], [426, [-0.713, 2.009, 22.61, 36.91, -14.76]],
  [429, [-0.797, 1.983, 22.637, 36.53, -16.68]], [432, [-0.936, 1.93, 22.636, 36.35, -17.76]],
  [435, [-1.065, 1.798, 22.537, 36.04, -17.73]], [438, [-1.231, 1.567, 22.315, 35.61, -17.42]],
  [441, [-1.39, 1.357, 22.122, 34.82, -16.46]], [444, [-1.582, 1.16, 21.916, 34.15, -14.98]],
  [447, [-1.721, 0.95, 21.738, 32.3, -13.12]], [450, [-1.845, 0.816, 21.658, 30.31, -10.44]],
  [453, [-1.935, 0.714, 21.606, 27.84, -7.73]], [454, [-1.953, 0.679, 21.585, 26.81, -6.92]],
]);

// the hill camera's basis at frame f: fwd = (sin yaw cos pitch, -sin pitch, -cos yaw cos pitch),
// right = (cos yaw, 0, sin yaw), up = cross(right, fwd)
export function hillBasis(f) {
  const v = HILL_CAM(f);
  const Y = v[4] * DEG, P = v[3] * DEG;
  const pos = new THREE.Vector3(v[0], v[1], v[2]);
  const fwd = new THREE.Vector3(Math.sin(Y) * Math.cos(P), -Math.sin(P), -Math.cos(Y) * Math.cos(P));
  const right = new THREE.Vector3(Math.cos(Y), 0, Math.sin(Y));
  const up = new THREE.Vector3().crossVectors(right, fwd);
  return { pos, fwd, right, up };
}

// a spot of the hill in the hill camera's picture: u v in the 720x1280 frame and the depth
// along the direction of view
export function projectHill(f, hx, hz) {
  const c = hillBasis(f);
  const rel = new THREE.Vector3(hx - c.pos.x, -c.pos.y, hz - c.pos.z);
  const depth = rel.dot(c.fwd);
  return { u: 360 + F1 * rel.dot(c.right) / depth, v: 640 - F1 * rel.dot(c.up) / depth, depth };
}

// the shot's own camera, read from its world matrix (applyShot has just written it): the rule
// needs its position, its three axes and its focal length F2 = 640 / tan(fov / 2)
export function sceneCam(camera) {
  const e = camera.matrixWorld.elements;
  return {
    pos: new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld),
    right: new THREE.Vector3(e[0], e[1], e[2]),
    up: new THREE.Vector3(e[4], e[5], e[6]),
    fwd: new THREE.Vector3(-e[8], -e[9], -e[10]),
    F2: 640 / Math.tan((camera.fov / 2) * DEG),
  };
}

// THE RULE: a spot of the hill (hx hz) and its size on the hill (S, in hill metres) -> the place
// and the size in this scene. mode "present": a picture point outside [-170, 890] x [-20, 1400]
// or a ray that caps or misses waits at (0 -60 900) in its normal size; mode "tree": the ray is
// capped at 160 m with y 0 and the point is always placed (the caller culls by u). Returns
// { p: [x, y, z], s, on, u, v }.
export function rulePlace(f, camera, hx, hz, S, mode) {
  const pr = projectHill(f, hx, hz);
  const c = sceneCam(camera);
  const du = (pr.u - 360) / c.F2, dv = (640 - pr.v) / c.F2;
  const dir = new THREE.Vector3(
    c.fwd.x + c.right.x * du + c.up.x * dv,
    c.fwd.y + c.right.y * du + c.up.y * dv,
    c.fwd.z + c.right.z * du + c.up.z * dv,
  ).normalize();
  let t = dir.y < -1e-4 ? -c.pos.y / dir.y : Infinity;
  if (mode === "present") {
    const off = pr.u < -170 || pr.u > 890 || pr.v < -20 || pr.v > 1400;
    if (off) return { p: [0, -60, 900], s: 1, on: false, u: pr.u, v: pr.v };
    // s262: a present whose ray misses the flat snow (its picture point above the shot camera's
    // horizon) does not wait: the 160 m cap puts it at the horizon line, which is exactly where
    // the original shows the far 2026 gate at 393-426 (a tiny band against the trees, ~50 px).
    // Waiting lost it and the `behind` gate read it missing at 393/399. Off-picture points still
    // wait, so a present under the place or a dot on the snow never appears.
    if (!isFinite(t) || t > 160) t = 160;
  }
  if (!isFinite(t) || t > 160) t = 160; // trees and hills: the ray's point at 160 m, y 0
  const p = [c.pos.x + dir.x * t, 0, c.pos.z + dir.z * t];
  const ds = (p[0] - c.pos.x) * c.fwd.x + (p[1] - c.pos.y) * c.fwd.y + (p[2] - c.pos.z) * c.fwd.z;
  return { p, s: S * (F1 / pr.depth) * (ds / c.F2), on: true, u: pr.u, v: pr.v };
}

// ---- 3x3 helpers, row-major flat arrays (the offline recon's, out/t41-rule.mjs)
function m3mul(A, B) {
  const C = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
  return C;
}
export function m3inv(A) {
  const [a, b, c, d, e, f, g, h, i] = A;
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  const s = 1 / det;
  return [(e * i - f * h) * s, (c * h - b * i) * s, (b * f - c * e) * s,
    (f * g - d * i) * s, (a * i - c * g) * s, (c * d - a * f) * s,
    (d * h - e * g) * s, (b * g - a * h) * s, (a * e - b * d) * s];
}

// The shade homography: the snow point (X, 0, Z) of this scene -> the hill point (hx, hz). One
// 3x3 matrix per frame: rows = the camera axes (right, up, -fwd) with the plane-Z column and
// -R C; Ps = K A with K = [F 0 360; 0 -F 640; 0 0 1]; scene -> hill = Ah^-1 Kh^-1 Ps. The
// shader multiplies it as uForestH * vec3(x, z, 1); Matrix3.set takes row-major arguments, so
// the GLSL mat3 * vec3 gives the same numbers as the offline applyM (verified in out/t41-rule.mjs)
export function forestMatrix(f, camera) {
  const c = sceneCam(camera);
  const rows = [c.right, c.up, c.fwd.clone().negate()];
  const RC = rows.map(r => r.dot(c.pos));
  const A = [rows[0].x, rows[0].z, -RC[0], rows[1].x, rows[1].z, -RC[1], rows[2].x, rows[2].z, -RC[2]];
  const Ps = m3mul([c.F2, 0, 360, 0, -c.F2, 640, 0, 0, 1], A);
  const hb = hillBasis(f);
  const hrows = [hb.right, hb.up, hb.fwd.clone().negate()];
  const hRC = hrows.map(r => r.dot(hb.pos));
  const Ah = [hrows[0].x, hrows[0].z, -hRC[0], hrows[1].x, hrows[1].z, -hRC[1], hrows[2].x, hrows[2].z, -hRC[2]];
  // scene -> hill = Ah^-1 * Kh^-1 * Ps
  const R = m3mul(m3inv([F1, 0, 360, 0, -F1, 640, 0, 0, 1]), Ps);
  const H = m3mul(m3inv(Ah), R);
  return new THREE.Matrix3().set(H[0], H[1], H[2], H[3], H[4], H[5], H[6], H[7], H[8]);
}

// THE PRESENTS: foot on the hill x z and size on the hill (model scale). The beanie grows from
// 1.36 at f393 to 1 by f405 (the original's own scale window). snowman's own 1.3 (BASE_SCALE in
// main.js) comes on top of its 0.2154
const beanieGrow = trackLinear([[393, 1.36], [396, 1.22], [399, 1.1], [405, 1]]);
export const HILL_PRESENTS = {
  banner2026: { hx: -0.34, hz: 10.1, S: 0.27 },
  gift: { hx: 0.04, hz: 11.02, S: 0.27 },
  snowman: { hx: -0.9, hz: 12.51, S: 0.2154 },
  bauble: { hx: 0.6, hz: 14.03, S: 0.28 },
  stocking: { hx: -1.38, hz: 15.43, S: 0.26 },
  bell: { hx: 1.11, hz: 16.83, S: 0.25 },
  wreath: { hx: -1.74, hz: 18.08, S: 0.26 },
  beanie: { hx: 1.55, hz: 19.4, S: 0.28, grow: beanieGrow },
  house: { hx: -2.09, hz: 20.44, S: 0.30 },
};

// THE TREES: the list of T38 (src/shots/map-trees.js), all of it, also the ten outside the
// picture. Each stands at the spot of the hill where its foot is on the map, UPRIGHT, the
// ordinary model of the other shots, as wide on the hill as on the map: s = width / 1.02 (the
// map tree's own width). Hill x below 1.5, and the tree 582 6, wear the dark look; all others
// stand on the right in the sun. Balls, lamps and trunks only on the four behind the start
const FULL_TREES = new Set(["258,26", "325,22", "413,20", "582,6"]);
export const HILL_TREES = mapTreeSource().map(e => ({
  key: e.key, hx: e.hx, hz: e.hz, s: e.width / 1.02,
  look: e.hx < 1.5 || e.key === "582,6" ? "dark" : "sun",
  full: FULL_TREES.has(e.key),
}));

// THE DOMES behind the trees: five smooth white hills, x z radius height. The same rule, then
// 1.35 times as far from the camera and as large, and only 0.4 as deep as wide
export const HILL_DOMES = [
  [-8.5, -4, 3, 1.7], [-4.1, -3.3, 3, 1.73], [-0.2, -4.2, 3, 1.73], [4, -4, 3, 1.73], [9, -4, 3.2, 1.7],
];


// every frame: the hill trees and the domes of the background group move by the rule. The trees
// are cast into their instanced meshes (upright, one yaw each, uniform scale s); a tree more
// than 500 px beside the picture (u < -500 or u > 1220) is left out. The domes stand 1.35 times
// as far from the camera and as large, only 0.4 as deep as wide, their tops H above the snow
export function updateHillDecor(g, tf, camera) {
  const H = g.userData.hill;
  if (!H) return;
  const touched = new Set();
  for (const t of H.trees) {
    const at = rulePlace(tf, camera, t.e.hx, t.e.hz, t.e.s, "tree");
    for (const im of t.ims) {
      if (at.u < -500 || at.u > 1220) im.setMatrixAt(t.k, H.zero);
      else {
        _m.compose(_v.set(at.p[0], at.p[1], at.p[2]), t.q, _s.set(at.s, at.s, at.s));
        im.setMatrixAt(t.k, _m);
      }
      touched.add(im);
    }
  }
  for (const d of H.domes) {
    const at = rulePlace(tf, camera, d.e[0], d.e[1], 1, "tree");
    const dx = at.p[0] - camera.position.x, dz = at.p[2] - camera.position.z;
    const R = 1.35 * d.e[2] * at.s, sy = 1.35 * d.e[3] * at.s / 0.7;
    d.m.scale.set(R, sy, 0.4 * R);
    d.m.position.set(camera.position.x + dx * 1.35, -0.3 * sy, camera.position.z + dz * 1.35);
  }
  for (const im of touched) im.instanceMatrix.needsUpdate = true;
}

const _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _s = new THREE.Vector3();

// ---- T42: THE TRACK - a band painted on the hill snow. Its middle runs smoothly through the
// task's 66 spots (gate to house); rows every 0.015 along it, twelve columns across (+ is to the
// left of the way down). Built ONCE in hill space; every frame the rule's homography (the
// inverse of forestMatrix) brings every point into the scene at y 0.012, rows past the band end
// or out of the hill camera's picture go to y -50. The band ends under his board: the length
// along the curve is main.js's TRACK_END track minus 0.05
export const TRACK_SPOTS = [
  [-0.27, 10.12], [0.02, 10.34], [0.28, 10.52], [0.37, 10.72], [0.33, 10.95], [0.24, 11.23],
  [0.03, 11.47], [-0.31, 11.7], [-0.72, 11.9], [-0.96, 12.05], [-1.1, 12.25], [-1.15, 12.49],
  [-1.06, 12.74], [-0.86, 12.96], [-0.51, 13.14], [0.04, 13.36], [0.4, 13.49], [0.72, 13.62],
  [0.9, 13.8], [0.83, 14.12], [0.64, 14.34], [0.22, 14.53], [-0.32, 14.7], [-0.86, 14.84],
  [-1.18, 14.96], [-1.45, 15.13], [-1.58, 15.37], [-1.55, 15.55], [-1.4, 15.73], [-1.05, 15.93],
  [-0.51, 16.05], [0.03, 16.18], [0.5, 16.27], [0.86, 16.37], [1.2, 16.5], [1.38, 16.68],
  [1.33, 16.86], [1.12, 17.06], [0.67, 17.24], [0.03, 17.37], [-0.6, 17.48], [-1.24, 17.62],
  [-1.6, 17.75], [-1.85, 17.87], [-1.96, 18.01], [-1.95, 18.17], [-1.78, 18.33], [-1.41, 18.46],
  [-0.87, 18.59], [0.04, 18.75], [0.77, 18.87], [1.35, 18.98], [1.62, 19.07], [1.77, 19.17],
  [1.82, 19.29], [1.76, 19.42], [1.6, 19.53], [1.31, 19.65], [0.77, 19.8], [0.04, 19.88],
  [-0.6, 19.96], [-1.34, 20.05],
  // T99i item 2b: the last leg re-measured on the original's ground plan - the furrow reaches
  // the rider instead of stopping 22 px short beside the house
  [-1.57, 20.045], [-1.69, 20.065], [-1.78, 20.1], [-1.865, 20.138], [-1.95, 20.168],
  [-2.02, 20.195], [-2.12, 20.24], [-2.22, 20.3], [-2.285, 20.38], [-2.35, 20.49],
  [-2.42, 20.64], [-2.52, 20.92],
];
// T99e: the twelve columns are no longer symmetric about 0 - the cross-section sits a little to
// one side of the middle and the sideways shift table below moves the whole of it
export const TRACK_COLS = [-0.15, -0.075, -0.055, -0.04, -0.022, -0.005, 0.012, 0.027, 0.042, 0.06, 0.1, 0.15];
const TRACK_ROW = 0.015;
// the kind of piece by length along the curve, mixed evenly in between; F to the end
// T99e: the stops re-measured on the original's ground plan
const TRACK_KIND_AT = [
  [0, "E"], [0.36, "B"], [1.14, "B"], [1.44, "A"], [2.7, "A"], [3, "C"], [3.4, "C"], [3.68, "D"],
  [4, "D"], [4.7, "E"], [5.5, "E"], [5.94, "B"], [6.6, "B"], [7, "A"], [8.3, "A"], [8.5, "C"],
  [9.15, "C"], [9.3, "D"], [9.8, "D"], [10.4, "E"], [11.9, "E"], [12.3, "B"], [12.8, "B"],
  [13.1, "A"], [15.55, "A"], [15.75, "C"], [16.3, "C"], [16.45, "D"], [17, "D"], [17.6, "E"],
  [19.98, "E"], [20.34, "B"], [20.82, "B"], [21.23, "F"],
  // T99i item 2d: F to the end of the re-measured leg, then the new kind G under the board
  [23.85, "F"], [24.15, "G"],
];
// the factor on the snow across the twelve columns, per kind. T99i item 2a: the .965 the whole
// table was multiplied by in T99e is gone - the strip's colour follows the ground's in every
// frame now, which was the real cause of the pale band; the vertex colour cap in main.js's band
// shader went from 1.2 to 1.3 in T99e and stays
const TRACK_FAC = {
  A: [1, 0.985, 0.88, 0.72, 0.56, 0.47, 0.46, 0.56, 0.85, 1.02, 1, 1],
  B: [1, 1, 0.93, 0.82, 0.67, 0.58, 0.54, 0.65, 0.9, 1, 1, 1],
  C: [1.02, 0.95, 0.78, 0.56, 0.42, 0.4, 0.64, 1.1, 1.3, 1.28, 1.12, 1],
  D: [1, 1.02, 1.04, 1.04, 1.04, 1.08, 1.2, 1.3, 1.3, 1.25, 1.08, 1],
  E: [1, 1, 1, 1, 1, 0.97, 0.97, 1, 1, 1, 1, 1],
  F: [1, 1, 0.97, 0.8, 0.6, 0.5, 0.52, 0.74, 1.08, 1.12, 1.04, 1],
  // T99i item 2d: the new kind G under the board
  G: [1, 1.02, 1.06, 0.9, 0.72, 0.64, 0.57, 0.48, 1.02, 1.1, 1.03, 1],
};
// T99e: F's crumbs are the mildest of the six; T99i: G carries F's
const TRACK_CRUMB = { A: 0.1, B: 0.06, C: 0.05, D: 0.1, E: 0.16, F: 0.08, G: 0.1 };
// T99e: the whole cross-section moves sideways - the same amount added to every column - by the
// length along the curve, linear in between; the last value and on
const TRACK_SHIFT_AT = [
  [0, 0], [5.9, 0.05], [6.6, 0.02], [7.5, 0.012], [8.3, 0.005], [8.8, -0.02], [9.4, 0],
  [11.9, 0.05], [12.3, 0.06], [12.8, 0.045], [13.3, 0.005], [14.5, 0], [15.3, -0.015],
  [15.8, -0.03], [16.3, -0.02], [16.7, 0], [20.9, 0], [21.5, 0.02], [22, -0.02], [22.4, -0.02],
  // T99i item 2c: the sideways table from 23 on, re-measured; 0 from 24.05 on
  [23, -0.06], [23.6, -0.052], [23.82, -0.045], [24.05, 0],
];
function trackShiftAt(L) {
  const last = TRACK_SHIFT_AT[TRACK_SHIFT_AT.length - 1];
  if (L <= TRACK_SHIFT_AT[0][0]) return TRACK_SHIFT_AT[0][1];
  if (L >= last[0]) return last[1];
  for (let i = 0; i < TRACK_SHIFT_AT.length - 1; i++) {
    const [la, va] = TRACK_SHIFT_AT[i], [lb, vb] = TRACK_SHIFT_AT[i + 1];
    if (L >= la && L <= lb) return va + (vb - va) * (L - la) / (lb - la);
  }
  return last[1];
}

// the grid once, in hill space: position (x z), lateral offset, arc length, tangent, crumb
// strength and the vertex colour of the factor (a q below 1 -> q, q^1.04, q^0.86)
export function buildTrackData() {
  const P = TRACK_SPOTS.map(([x, z]) => new THREE.Vector3(x, 0, z));
  const curve = new THREE.CatmullRomCurve3(P, false, "catmullrom", 0.5);
  const dense = [];
  for (let i = 0; i <= 900; i++) dense.push(curve.getPoint(i / 900));
  const cum = [0];
  for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + dense[i].distanceTo(dense[i - 1]));
  const L = cum[cum.length - 1];
  const at = len => {
    let lo = 0, hi = cum.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < len) lo = m + 1; else hi = m; }
    const i1 = lo, i0 = Math.max(0, lo - 1);
    const f = (len - cum[i0]) / Math.max(1e-9, cum[i1] - cum[i0]);
    const p = new THREE.Vector3().lerpVectors(dense[i0], dense[i1], f);
    const t = new THREE.Vector3().subVectors(dense[Math.min(dense.length - 1, i1 + 1)], dense[Math.max(0, i0 - 1)]).normalize();
    return { p, t };
  };
  const rows = Math.floor(L / TRACK_ROW);
  const cols = TRACK_COLS.length;
  const n = (rows + 1) * cols;
  const hill = new Float32Array(n * 2), lat = new Float32Array(n), lenA = new Float32Array(n);
  const tan = new Float32Array(n * 2), str = new Float32Array(n), fac = new Float32Array(n * 3);
  const cen = new Float32Array(n * 2);
  const endF = new Float32Array(n); // per-frame end fade, written by updateTrackBand
  let vi = 0;
  for (let r = 0; r <= rows; r++) {
    const Lr = Math.min(L, r * TRACK_ROW);
    const { p, t } = at(Lr);
    // left of the way down: up x dir = (dz, -dx); T99e: the sideways shift rides every column
    const px = t.z, pz = -t.x;
    const shf = trackShiftAt(Lr);
    let k1 = TRACK_KIND_AT[0][1], k2 = k1, ft = 0;
    for (let i = 0; i < TRACK_KIND_AT.length - 1; i++) {
      const [la, ka] = TRACK_KIND_AT[i], [lb, kb] = TRACK_KIND_AT[i + 1];
      if (Lr >= la && Lr <= lb) { k1 = ka; k2 = kb; ft = lb > la ? (Lr - la) / (lb - la) : 0; break; }
    }
    if (Lr >= TRACK_KIND_AT[TRACK_KIND_AT.length - 1][0]) { k1 = k2 = TRACK_KIND_AT[TRACK_KIND_AT.length - 1][1]; ft = 0; }
    const FA = TRACK_FAC[k1], FB = TRACK_FAC[k2];
    const s1 = TRACK_CRUMB[k1], s2 = TRACK_CRUMB[k2];
    for (let c = 0; c < cols; c++) {
      const off = TRACK_COLS[c] + shf;
      hill[vi * 2] = p.x + px * off; hill[vi * 2 + 1] = p.z + pz * off;
      cen[vi * 2] = p.x; cen[vi * 2 + 1] = p.z;
      lat[vi] = off; lenA[vi] = Lr;
      tan[vi * 2] = t.x; tan[vi * 2 + 1] = t.z;
      const q = FA[c] + (FB[c] - FA[c]) * ft;
      fac[vi * 3] = q; fac[vi * 3 + 1] = Math.pow(q, 1.04); fac[vi * 3 + 2] = Math.pow(q, 0.86);
      str[vi] = s1 + (s2 - s1) * ft;
      vi++;
    }
  }
  const index = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols - 1; c++) {
    const a = r * cols + c, b = a + 1, d = a + cols, e = d + 1;
    index.push(a, d, b, b, d, e);
  }
  return { n, rows, cols, hill, lat, len: lenA, tan, str, fac, cen, end: endF, index, L };
}

// every frame: every grid point through the rule's homography (the inverse of forestMatrix),
// the hill camera's picture window and the 160 m cap of the rule; rows out of sight at y -50
export function updateTrackBand(mesh, data, f, camera, bandEnd) {
  const M = forestMatrix(f, camera);
  const e = M.elements; // stored column-major, set() took row-major: row r = [e[r], e[3+r], e[6+r]]
  const Hi = m3inv([e[0], e[3], e[6], e[1], e[4], e[7], e[2], e[5], e[8]]);
  const hb = hillBasis(f);
  const sc = sceneCam(camera);
  const pos = mesh.geometry.attributes.position.array;
  const aEnd = mesh.geometry.attributes.aEnd;
  for (let i = 0; i < data.n; i++) {
    let X = 0, Z = 0, Y = -50;
    if (data.len[i] <= bandEnd) {
      const hx = data.hill[i * 2], hz = data.hill[i * 2 + 1];
      const rx = hx - hb.pos.x, ry = -hb.pos.y, rz = hz - hb.pos.z;
      const depth = rx * hb.fwd.x + ry * hb.fwd.y + rz * hb.fwd.z;
      if (depth > 0.05) {
        const u = 360 + F1 * (rx * hb.right.x + ry * hb.right.y + rz * hb.right.z) / depth;
        const v = 640 - F1 * (rx * hb.up.x + ry * hb.up.y + rz * hb.up.z) / depth;
        if (u >= -170 && u <= 890 && v >= -20 && v <= 1400) {
          const w0 = Hi[0] * hx + Hi[1] * hz + Hi[2];
          const w1 = Hi[3] * hx + Hi[4] * hz + Hi[5];
          const w2 = Hi[6] * hx + Hi[7] * hz + Hi[8];
          if (Math.abs(w2) > 1e-6) {
            const sx = w0 / w2, sz = w1 / w2;
            const ds = (sx - sc.pos.x) * sc.fwd.x - sc.pos.y * sc.fwd.y + (sz - sc.pos.z) * sc.fwd.z;
            // T42: the shot camera's own near plane - rows behind it project mirrored into the
            // picture as a stray bright stick (the hill camera's window does not cull them)
            if (ds <= 160 && ds >= 0.25) { X = sx; Z = sz; Y = 0.012; }
          }
        }
      }
    }
    pos[i * 3] = X; pos[i * 3 + 1] = Y; pos[i * 3 + 2] = Z;
    // T42: the band's moving end fades into plain snow; T99i item 2e: the fade is 0.25 long
    // before f434 and 0.08 long from f434 on (vEnd from updateTrackBand)
    const fadeLen = f < 434 ? 0.25 : 0.08;
    aEnd.array[i] = data.len[i] <= bandEnd ? Math.max(0, Math.min(1, (bandEnd - data.len[i]) / fadeLen)) : 0;
  }
  // second pass: a quad between a visible row and a (0, -50, 0) row is a sliver that shoots
  // across the picture as a stray bright line; collapse every hidden row onto the NEXT visible
  // row's place (only vertical fins remain at the boundaries, and the ground hides those)
  // continuity safety: a row more than 20 m from the previous visible row in vertex order is
  // hidden (s266 saw a stray stick this way; s267 found the real wedge was the tail collapse
  // below, but the kill stays as a guard)
  let pX = 0, pZ = 0, hasP = false;
  for (let i = 0; i < data.n; i++) {
    if (pos[i * 3 + 1] > -1) {
      if (hasP && (pos[i * 3] - pX) * (pos[i * 3] - pX) + (pos[i * 3 + 2] - pZ) * (pos[i * 3 + 2] - pZ) > 400) {
        pos[i * 3] = 0; pos[i * 3 + 1] = -50; pos[i * 3 + 2] = 0;
      } else { pX = pos[i * 3]; pZ = pos[i * 3 + 2]; hasP = true; }
    }
  }
  // T42 s267: the tail (the rows after the band's end) must collapse onto the HIGHEST visible
  // row - the band's end under the board. This loop meets the visible rows from the top, so the
  // FIRST one it meets is the end; overwriting nxt at every visible vertex instead left the tail
  // on the LOWEST visible row, and the quad from the board to a row 130 m away was the wedge
  let nxtX = 0, nxtZ = 0, nxtY = 0.012, hasNxt = false;
  let hiX = 0, hiZ = 0, hiY = 0.012, hasHi = false;
  const tail = [];
  for (let i = data.n - 1; i >= 0; i--) {
    if (pos[i * 3 + 1] > -1) {
      if (!hasHi) { hiX = pos[i * 3]; hiZ = pos[i * 3 + 2]; hiY = pos[i * 3 + 1]; hasHi = true; }
      nxtX = pos[i * 3]; nxtZ = pos[i * 3 + 2]; nxtY = pos[i * 3 + 1]; hasNxt = true;
    }
    else if (hasNxt) { pos[i * 3] = nxtX; pos[i * 3 + 2] = nxtZ; pos[i * 3 + 1] = nxtY; }
    else tail.push(i);
  }
  // rows after the band's end have no next: collapse them onto the band's end
  if (hasHi) for (const i of tail) { pos[i * 3] = hiX; pos[i * 3 + 2] = hiZ; pos[i * 3 + 1] = hiY; }
  mesh.geometry.attributes.position.needsUpdate = true;
  aEnd.needsUpdate = true;
}

// the quaternions of the hill trees (one yaw each, deterministic), built once with the group
export function hillTreeQuats() {
  return HILL_TREES.map((e, i) => new THREE.Quaternion().setFromEuler(new THREE.Euler(0, treeYaw(i), 0)));
}