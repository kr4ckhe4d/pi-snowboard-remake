// T16/T18e: the closing map's trail. The 181 measured pixels of the groove (src/trailPath.js,
// read off reference/map.json) are unprojected once onto the snow plane with the resting S17
// camera; from there the trail is ordinary world geometry that S15 516-525, S16 and S17 all see.
// T18e replaced the old two-humped rut with what the original shows: a PAINTED flat band on the
// snow (y 0.012) whose vertex colours follow the light - the section lies across the band, its
// negative side always the side the sun comes from (horizontal direction to the sun
// (-0.953, 0.304)), dark on the sun side (the rut's sun-facing wall looks into the shade), bright
// on the far shoulder. On top of it: three additive light ribbons down the path on the measured
// trailLight schedule, 2100 sparks, the ten soft stars under the names, and the eight map names
// in thin Montserrat with a blurred glow. Everything is a pure function of time: the randomness
// is seeded at build time, the animation is uniforms (uShare/uTime/uFrame/uEndZ) written from t
// every frame.
import * as THREE from "three";
import { TRAIL_PX } from "./trailPath.js";
import { makeRng } from "./rng.js";
import { FONT_SANS } from "./text.js";
import { T94_LIGHTS } from "./lightsdata.js";

const W = 720, H = 1280;
// the resting map camera (S17, and where S16 ends): pos/look/fov from src/shots/s17.js
const CAM_POS = [0, 22.15, 26.5], CAM_LOOK = [0, 12.83, 22.88], CAM_FOV = 40.85;
// horizontal direction TOWARDS the sun (x, z), from S16/S17's sunPos (-9.4, 6.4, 3.0)
const SUN_H = [-0.953, 0.304];
// T69: how far the light's front has come, measured in the original, in METRES of the 44.9 m
// path (the trail 40.34 m plus its 4.6 m straight extension = 44.94 m); share = metres / 44.9.
// The old map.json trailLight table (shares of the trail, applied over the extended path) ran
// the front ~2 m ahead at f582-594; linear between keys as before
const TRAIL_LIGHT = [
  [557, 0], [558, 0.3 / 44.9], [560, 1.4 / 44.9], [562, 2.2 / 44.9], [564, 3.6 / 44.9],
  [566, 4.6 / 44.9], [568, 6.4 / 44.9], [570, 7.6 / 44.9], [572, 8.9 / 44.9],
  [574, 11.0 / 44.9], [576, 12.2 / 44.9], [578, 14.1 / 44.9], [580, 15.6 / 44.9],
  [582, 18.0 / 44.9], [584, 20.0 / 44.9], [586, 21.6 / 44.9], [588, 23.9 / 44.9],
  [590, 25.7 / 44.9], [592, 28.9 / 44.9], [594, 31.7 / 44.9], [596, 33.7 / 44.9],
  [598, 36.3 / 44.9], [600, 40.3 / 44.9], [602, 1],
];
// the eight names: box in pixels of the resting camera, first/last frame of the ramp in
// T55: the boxes are the LETTERS alone (the glow grows past them on the plane)
const LABELS = [
  { text: "Qwen3.5", box: [211, 205, 308, 224], from: 558, to: 562 },
  { text: "Qwen3.6", box: [416, 290, 512, 309], from: 566, to: 570 },
  { text: "Qwen3.7", box: [181, 370, 276, 388], from: 574, to: 579 },
  { text: "Qwen3.8-Max", box: [416, 452, 567, 470], from: 580, to: 585 },
  { text: "Qwen3.8-27B", box: [129, 542, 278, 561], from: 587, to: 591 },
  { text: "Qwen3.8-Flash", box: [413, 636, 578, 654], from: 595, to: 600 },
  { text: "Qwen4-Max", box: [131, 727, 267, 745], from: 602, to: 606 },
  { text: "Qwen4-35B-A3B", box: [412, 813, 585, 831], from: 608, to: 612 },
];
const FADE_OUT = [628, 634];
// T65: the eleven soft stars - x y in the resting picture and the frame at which each is HALF
// there (they come up over four frames round it); all go out between f626 and f631
const STARS = [
  [261, 250, 565], [471, 338, 571], [190, 420, 578], [468, 500, 586], [164, 585, 593],
  [234, 583, 593], [506, 674, 600], [246, 761, 606], [164, 709, 607], [449, 867, 613],
  [524, 855, 613],
];
// T18e: the soft bumps of the map snow - x y radius in pixels of the resting picture and k
const BUMPS_PX = [
  [500, 212, 22, 0.22], [516, 365, 24, 0.24], [404, 478, 28, 0.14], [203, 956, 26, 0.75],
  [232, 962, 20, 0.45], [256, 958, 22, 0.35], [214, 1002, 20, 0.25], [470, 165, 26, 0.10],
  [570, 1040, 40, 0.10], [330, 1180, 46, 0.08], [150, 1190, 40, 0.10], [450, 1130, 40, 0.09],
];
// T67: the light in the furrow ends at z 23.72 from f550 on
const LIGHT_END = 23.72;

export function trailShare(tf) {
  if (tf <= TRAIL_LIGHT[0][0]) return 0;
  const L = TRAIL_LIGHT[TRAIL_LIGHT.length - 1];
  if (tf >= L[0]) return 1;
  for (let i = 1; i < TRAIL_LIGHT.length; i++) {
    if (tf <= TRAIL_LIGHT[i][0]) {
      const [f0, s0] = TRAIL_LIGHT[i - 1], [f1, s1] = TRAIL_LIGHT[i];
      return s0 + ((tf - f0) / (f1 - f0)) * (s1 - s0);
    }
  }
  return 1;
}

const smooth01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// ---- the path: unproject the 181 pixels onto y = 0, Catmull-Rom smooth, resample at 0.1 m
function restCamera() {
  const cam = new THREE.PerspectiveCamera(CAM_FOV, W / H, 0.1, 600);
  cam.position.set(...CAM_POS);
  cam.up.set(0, 1, 0);
  cam.lookAt(...CAM_LOOK);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  return cam;
}
function unprojectSnow(cam, px, py) {
  const v = new THREE.Vector3();
  v.set((px / W) * 2 - 1, 1 - (py / H) * 2, 0.5).unproject(cam).sub(cam.position).normalize();
  const t = -cam.position.y / v.y;
  return new THREE.Vector3(cam.position.x + v.x * t, 0, cam.position.z + v.z * t);
}

function buildPath() {
  const cam = restCamera();
  const pts = TRAIL_PX.map(([px, py]) => unprojectSnow(cam, px, py));
  // Catmull-Rom through the points, 12 sub-steps per segment
  const dense = [];
  const at = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    for (let k = 0; k < 12; k++) {
      const u = k / 12, u2 = u * u, u3 = u2 * u;
      dense.push(new THREE.Vector3(
        0.5 * (2 * p1.x + (-p0.x + p2.x) * u + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u3),
        0,
        0.5 * (2 * p1.z + (-p0.z + p2.z) * u + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * u2 + (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * u3),
      ));
    }
  }
  dense.push(pts[pts.length - 1].clone());
  // resample at ~0.1 m
  const out = [dense[0].clone()];
  let carry = 0;
  const STEP = 0.1;
  for (let i = 1; i < dense.length; i++) {
    let a = dense[i - 1], b = dense[i];
    let seg = b.distanceTo(a);
    while (carry + seg >= STEP) {
      const need = STEP - carry, f = need / seg;
      const nx = a.x + (b.x - a.x) * f, nz = a.z + (b.z - a.z) * f;
      out.push(new THREE.Vector3(nx, 0, nz));
      a = new THREE.Vector3(nx, 0, nz);
      seg = b.distanceTo(a);
      carry = 0;
    }
    carry += seg;
  }
  // T18e: the straight piece in front of the bend by the 2027 gate - walk back from the end
  // while the direction keeps the end's; the first real turn is the bend
  const dirEnd = Math.atan2(out[out.length - 1].z - out[out.length - 2].z, out[out.length - 1].x - out[out.length - 2].x);
  let straight = out.length - 1;
  for (let i = out.length - 1; i > 1; i--) {
    const a = Math.atan2(out[i].z - out[i - 1].z, out[i].x - out[i - 1].x);
    let d = Math.abs(a - dirEnd) % (Math.PI * 2);
    if (d > Math.PI) d = Math.PI * 2 - d;
    if (d > 0.3) { straight = i + 1; break; }
  }
  const total = out.reduce((s, p, i) => s + (i ? p.distanceTo(out[i - 1]) : 0), 0);
  return { pts: out, total, straight };
}

// the groove path continues past the last trail pixel straight along +z (T15r1, T18e: +4.6)
function extendPath(path, len) {
  const pts = path.pts.map(p => p.clone());
  const b = pts[pts.length - 1];
  // T67 s321: the original's groove keeps bending a little to +x past the last trail pixel - at
  // the climbing frames the furrow gate's windows sit 3 to 10 cm to the right of a straight +z
  // extension; the extension ramps +0.09 m over its first 1.2 m so the near groove lands under
  // them (measured at f526-537: the remake's wall read 8 to 100 px left of the original's channel)
  for (let d = 0.1; d <= len; d += 0.1) pts.push(new THREE.Vector3(b.x + 0.09 * smooth01(d / 1.2), 0, b.z + d));
  return { pts, total: path.total + len, straight: path.straight };
}

// ---- T67: ONE crisp crumbly groove from end to end (the wide painted band, its straight piece
// and its two banks are gone). One strip: a row every .012 m along the path, 69 columns from
// d -.30 to +.38, d = metres to the RIGHT of the middle of the dark wall as he rides from 2026
// towards us. The centre line is the box average of the path over +-0.18 m; RIGHT is
// R = (T.z, 0, -T.x) of the tangent T, so on the straight piece (T = +z) the light edge sits on
// the picture's right and no bend ever changes the sides. Colours: the windings carry a dark
// dent (a bell of D levels, half width at half depth 2.7 + 2.6 px px of the resting picture)
// with a light edge at its right (28 px^5 levels centred +10.5 px, bell 2.6 px), k =
// ((207 + levels)/207) to the powers 3.7 / 3.05 / 2.6 per channel; the straight piece carries
// the task's 13-point table AS IS as linear multipliers (decision s318: the "^2.7" reading
// fails the map gate's groove cell); the two mix by the geometric share, and fine lines of 4%
// run along the groove. Loose-snow heaps grow from d -.034 left and .110 right; 7000 crumbs sit
// on both sides. TWO builds as uniforms, not geometry (uWidth / uHeapK / uEndZ): until f541 the
// strip ends at z 24.32, from f542 at z 24.04, 1.3 times as wide and its heaps .8 as high. The
// strip casts no shadow of its own; an unseen copy .03 lower does - its customDepthMaterial
// carries the uEndZ discard, because the derived depth material does not run onBeforeCompile.
const G_ROW = 0.012, G_COLS = 69, G_D0 = -0.30, G_DD = 0.01;
const FOCAL_REST = 1718.6;
const LN2 = Math.LN2;
// the task's 13-point straight table, used AS IS (linear multipliers)
// T67 s320: the task's table with the dark band widened x1.5 in d and the dark values x0.88 -
// the furrow gate (a line that passed at the session's start) measures max-min L* over a 180 px
// window at f526-537 and needs the wall as wide and deep as the original's ~12 px recess; the
// typed 4-5 px band plus the near-end fade read 10-16 there once the tree-shadow wedges were
// lowered by the task's shade factors
const STRAIGHT_TAB = [
  [-0.069, 1, 1, 1], [-0.057, 0.757, 0.766, 0.801], [-0.045, 0.651, 0.686, 0.748],
  [-0.0225, 0.576, 0.616, 0.695], [0, 0.51, 0.572, 0.625], [0.03, 0.515, 0.576, 0.642],
  [0.0675, 0.528, 0.585, 0.664], [0.09, 0.739, 0.739, 0.779], [0.1125, 1.05, 1.03, 0.98],
  [0.135, 1.11, 1.10, 1.03], [0.1575, 1.17, 1.16, 1.07], [0.18, 1.12, 1.11, 1.05],
  [0.2025, 1, 1, 1],
];
const WIND_POW = [3.7, 3.05, 2.6];

// value noise on one seeded lattice: 1-D and 2-D, every call a pure function of the input
function latticeNoise(seed) {
  const rng = makeRng(seed);
  const T = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) T[i] = rng.next();
  const at = (a, b) => T[(((a * 197 + b * 313) % 1024) + 1024) % 1024];
  return {
    n1(x) {
      const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f);
      return at(i, 0) * (1 - t) + at(i + 1, 0) * t;
    },
    n2(x, y) {
      const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
      const tx = fx * fx * (3 - 2 * fx), ty = fy * fy * (3 - 2 * fy);
      const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), e = at(i + 1, j + 1);
      return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + e * tx) * ty;
    },
  };
}
const nzHeap = latticeNoise(6701);  // f = .55 n(11,14) + .30 n(29,33) + .15 n(75,75)
const nzFallL = latticeNoise(6702); // left falloff length, a noise of 2.6 to the metre
const nzFallR = latticeNoise(6703); // right falloff length
const nzLine = latticeNoise(6704);  // the fine lines across d

function straightAt(d) {
  const T = STRAIGHT_TAB;
  if (d <= T[0][0]) return [1, 1, 1];
  for (let i = 1; i < T.length; i++) {
    if (d <= T[i][0]) {
      const [p0, r0, g0, b0] = T[i - 1], [p1, r1, g1, b1] = T[i];
      const t = (d - p0) / (p1 - p0);
      return [r0 + (r1 - r0) * t, g0 + (g1 - g0) * t, b0 + (b1 - b0) * t];
    }
  }
  return [1, 1, 1];
}
// the geometric share of the straight piece at arc length s
const grooveShare = (s, sStraight) => smooth01((s - (sStraight - 0.75)) / 0.75);
// lateral offset of column d: the straight piece lies .05 m to the LEFT of the path
const lateral = (d, share) => (d - 0.038 * (1 - share)) * (0.46 + 0.54 * share) - 0.05 * share;
// the heap noise f at (s along, d across), each term 0..1 to the metre
const heapF = (s, d) =>
  0.55 * nzHeap.n2(s * 11, d * 14) +
  0.30 * nzHeap.n2(s * 29 + 41.7, d * 33 + 7.9) +
  0.15 * nzHeap.n2(s * 75 + 13.3, d * 75 + 55.1);

function buildGroove(path) {
  const pts = path.pts;
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const sStraight = cum[path.straight];
  // rows every .012 m
  const rows = [pts[0].clone()];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    let a = pts[i - 1], b = pts[i];
    let seg = b.distanceTo(a);
    while (carry + seg >= G_ROW) {
      const need = G_ROW - carry, f = need / seg;
      const nx = a.x + (b.x - a.x) * f, nz = a.z + (b.z - a.z) * f;
      rows.push(new THREE.Vector3(nx, 0, nz));
      a = new THREE.Vector3(nx, 0, nz);
      seg = b.distanceTo(a);
      carry = 0;
    }
    carry += seg;
  }
  const N = rows.length;
  // the centre: the box average of the path over +-0.18 m (15 rows each side)
  const Cx = new Float32Array(N), Cz = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    let x = 0, z = 0, n = 0;
    for (let j = Math.max(0, i - 15); j <= Math.min(N - 1, i + 15); j++) { x += rows[j].x; z += rows[j].z; n++; }
    Cx[i] = x / n; Cz[i] = z / n;
  }
  // tangent, the picture-right R = (T.z, 0, -T.x), turn over a +-0.3 m window
  const Tx = new Float32Array(N), Tz = new Float32Array(N), TH = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1);
    let tx = Cx[b] - Cx[a], tz = Cz[b] - Cz[a];
    const tl = Math.hypot(tx, tz) || 1e-6;
    Tx[i] = tx / tl; Tz[i] = tz / tl;
    TH[i] = Math.atan2(tz, tx);
  }
  const turnAt = i => {
    const i0 = Math.max(0, i - 25), i1 = Math.min(N - 1, i + 25);
    let d = TH[i1] - TH[i0];
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return Math.max(-1, Math.min(1, d / Math.max(1e-6, (i1 - i0) * G_ROW)));
  };
  // per-row constants
  const share = new Float32Array(N), mpp = new Float32Array(N);
  const px = new Float32Array(N), pz = new Float32Array(N), D = new Float32Array(N);
  const hw = new Float32Array(N), edgeC = new Float32Array(N), edgeW = new Float32Array(N);
  const floorY = new Float32Array(N), sinkW = new Float32Array(N);
  const fLenL = new Float32Array(N), fLenR = new Float32Array(N), edge = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const s = i * G_ROW;
    share[i] = grooveShare(s, sStraight);
    mpp[i] = Math.hypot(Cx[i] - CAM_POS[0], CAM_POS[1], Cz[i] - CAM_POS[2]) / FOCAL_REST;
    px[i] = Tz[i]; pz[i] = -Tx[i];
    const tn = turnAt(i);
    D[i] = 1.35 * (16 + 6.5 * pz[i] + 20 * px[i] * px[i] + 14 * tn * px[i] * px[i]);
    // T67 s320: the winding bell widened (2.7 -> 4.0 px) for the same furrow gate
    hw[i] = (4.0 + 2.6 * px[i] * px[i]) * mpp[i];
    edgeC[i] = 10.5 * mpp[i];
    edgeW[i] = 2.6 * mpp[i];
    edge[i] = px[i] > 0 ? 28 * Math.pow(px[i], 5) : 0;
    floorY[i] = 0.0025 + 0.0095 * share[i];
    sinkW[i] = 0.08 - 0.05 * share[i];
    fLenL[i] = 0.035 + 0.075 * nzFallL.n1(s * 2.6);
    fLenR[i] = 0.04 + 0.10 * nzFallR.n1(s * 2.6);
  }
  // the surface at one (row, column): floor + the soft sink at both edges + the heap
  const sp = { base: 0, heap: 0, fall: 0 };
  const surfParts = (i, d) => {
    const w = sinkW[i];
    const t = Math.max(smooth01((-0.075 - d) / w), smooth01((d - 0.160) / w));
    sp.base = floorY[i] + (-0.012 - floorY[i]) * t;
    let fall = 0;
    if (d <= -0.034) { const u = (-0.034 - d) / fLenL[i]; fall = Math.max(0, 1 - u * u); }
    else if (d >= 0.110) { const u = (d - 0.110) / fLenR[i]; fall = Math.max(0, 1 - u * u); }
    sp.fall = fall;
    const sh = share[i];
    sp.heap = (0.005 + (0.030 + 0.034 * sh) * Math.max(0, heapF(i * G_ROW, d) - 0.32 + 0.10 * sh))
      * (0.62 + 0.38 * sh) * fall;
    return sp.base + sp.heap;
  };
  const surfY = (i, d) => surfParts(i, d);
  // the strip
  const NV = N * G_COLS;
  const nor = new Float32Array(NV * 3);
  const col = new Float32Array(NV * 3), aBase = new Float32Array(NV * 3), aOff = new Float32Array(NV * 3);
  const S = new Float32Array(NV * 3), fallW = new Float32Array(NV);
  for (let i = 0; i < N; i++) {
    const sh = share[i];
    for (let c = 0; c < G_COLS; c++) {
      const d = G_D0 + c * G_DD;
      const L = lateral(d, sh);
      const o = (i * G_COLS + c) * 3;
      surfParts(i, d);
      S[o] = Cx[i] + Tz[i] * L;
      S[o + 1] = sp.base + sp.heap;
      S[o + 2] = Cz[i] - Tx[i] * L;
      fallW[i * G_COLS + c] = sp.fall;
      aBase[o] = Cx[i]; aBase[o + 1] = sp.base; aBase[o + 2] = Cz[i];
      aOff[o] = Tz[i] * L; aOff[o + 1] = sp.heap; aOff[o + 2] = -Tx[i] * L;
      // colour: windings (dent + light edge) mixed with the straight table by share
      const q1 = d / hw[i], q2 = (d - edgeC[i]) / edgeW[i];
      const lv = -D[i] * Math.exp(-LN2 * q1 * q1) + edge[i] * Math.exp(-LN2 * q2 * q2);
      const kk = (207 + lv) / 207;
      const sw = straightAt(d);
      const fl = 1 + 0.08 * (nzLine.n1(d * 70) - 0.5);
      for (let c3 = 0; c3 < 3; c3++) {
        const kw = Math.pow(kk, WIND_POW[c3]);
        col[o + c3] = (kw + (sw[c3] - kw) * sh) * fl;
      }
    }
  }
  // normals: the full tilt inside the heap zone, 15% of it on the floor
  for (let i = 0; i < N; i++) {
    const i0 = Math.max(0, i - 1) * G_COLS, i1 = Math.min(N - 1, i + 1) * G_COLS;
    const ic = i * G_COLS;
    for (let c = 0; c < G_COLS; c++) {
      const c0 = Math.max(0, c - 1), c1 = Math.min(G_COLS - 1, c + 1);
      const o = (ic + c) * 3;
      const ax = S[(i1 + c) * 3] - S[(i0 + c) * 3];
      const ay = S[(i1 + c) * 3 + 1] - S[(i0 + c) * 3 + 1];
      const az = S[(i1 + c) * 3 + 2] - S[(i0 + c) * 3 + 2];
      const bx = S[(ic + c1) * 3] - S[(ic + c0) * 3];
      const by = S[(ic + c1) * 3 + 1] - S[(ic + c0) * 3 + 1];
      const bz = S[(ic + c1) * 3 + 2] - S[(ic + c0) * 3 + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const nl = Math.hypot(nx, ny, nz) || 1e-6;
      nx /= nl; ny /= nl; nz /= nl;
      const tilt = 0.15 + 0.85 * fallW[ic + c];
      const vx = nx * tilt, vy = ny * tilt + (1 - tilt), vz = nz * tilt;
      const vl = Math.hypot(vx, vy, vz) || 1e-6;
      nor[o] = vx / vl; nor[o + 1] = vy / vl; nor[o + 2] = vz / vl;
    }
  }
  // T67 s321: the lateral coordinate of every vertex (the shade channel in the strip's
  // fragment shader paints by it)
  const lat = new Float32Array(NV);
  for (let i = 0; i < N; i++) for (let c = 0; c < G_COLS; c++) lat[i * G_COLS + c] = lateral(G_D0 + c * G_DD, share[i]);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(S, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setAttribute("aLat", new THREE.BufferAttribute(lat, 1));
  g.setAttribute("aBase", new THREE.BufferAttribute(aBase, 3));
  g.setAttribute("aOff", new THREE.BufferAttribute(aOff, 3));
  const idx = [];
  for (let i = 0; i < N - 1; i++) for (let c = 0; c < G_COLS - 1; c++) {
    const r0 = i * G_COLS + c, r1 = (i + 1) * G_COLS + c;
    // wound counter-clockwise seen from ABOVE (the map cameras look down on it): the other
    // winding made the whole strip back-facing - culled under FrontSide and, under DoubleSide,
    // lit with the normal flipped, which read as a near-black blue band
    idx.push(r0, r1, r0 + 1, r1, r1 + 1, r0 + 1);
  }
  g.setIndex(idx);
  g.computeBoundingSphere();
  // the three shared uniform objects: one write in update() reaches strip, copy and depth
  const uEndZ = { value: 24.32 }, uWidth = { value: 1 }, uHeapK = { value: 1 };
  const inject = sh => {
    sh.uniforms.uEndZ = uEndZ;
    sh.uniforms.uWidth = uWidth;
    sh.uniforms.uHeapK = uHeapK;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 aBase;\nattribute vec3 aOff;\nattribute float aLat;\nuniform float uWidth;\nuniform float uHeapK;\nvarying vec3 vWPos;\nvarying float vLat;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed = aBase + vec3(aOff.x * uWidth, aOff.y * uHeapK, aOff.z * uWidth);\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvLat = aLat * uWidth;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;\nvarying float vLat;\nuniform float uEndZ;")
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vWPos.z > uEndZ) discard;");
  };
  const stripMat = new THREE.MeshStandardMaterial({
    color: "#cfc3c1", vertexColors: true, roughness: 1, metalness: 0,
    side: THREE.DoubleSide, userData: { nofill: true },
  });
  stripMat.onBeforeCompile = sh => {
    inject(sh);
    // the near end's last .26 m fade out - the factors go back to 1 over that span
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <color_fragment>", "#include <color_fragment>\nfloat ffade = smoothstep(uEndZ - 0.12, uEndZ, vWPos.z);\ndiffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb / max(vec3(vColor), vec3(0.05)), ffade);\n"
        // T67 s321: the shaded channel. At the climbing frames (f526-540, 1 to 7 m from the camera)
        // the original shows the groove as a blue shaded channel some 12 px wide on its shaded
        // (left) side - linear colour about (132,142,166) over snow (207,205,210) - while the typed
        // wall renders pale (184,181,191). Where the vertex colour is dark (the dent and the wall,
        // never the light edge or the snow columns) a blue shade multiplier is mixed in; the
        // distance gate keeps the resting map (f554 on, 20 m and more) at its calibrated look: the
        // map gate's groove cell caps at 12 and the original reads 6.40 there, so the shade fades
        // to 15% by 14 m
        + "{\n"
        + "  float scLum = (vColor.r + vColor.g + vColor.b) / 3.0;\n"
        + "  float scDk = smoothstep(0.70, 0.58, scLum);\n"
        + "  float scDist = length(cameraPosition - vWPos);\n"
        + "  float scNear = smoothstep(14.0, 6.0, scDist);\n"
        + "  float scK = 1.0 - 0.85 * (1.0 - scNear);\n"
        + "  diffuseColor.rgb *= mix(vec3(1.0), vec3(0.52, 0.61, 0.79), scDk * scK);\n"
        + "}\n")
  };
  const strip = new THREE.Mesh(g, stripMat);
  strip.receiveShadow = true;
  strip.castShadow = false;
  strip.frustumCulled = false;
  // the unseen copy: colour and depth unwritten, .03 lower, and it casts the groove's shadow
  const copyMat = new THREE.MeshStandardMaterial({
    color: "#cfc3c1", roughness: 1, metalness: 0,
    side: THREE.DoubleSide, colorWrite: false, depthWrite: false, userData: { nofill: true },
  });
  copyMat.onBeforeCompile = inject;
  const copy = new THREE.Mesh(g, copyMat);
  copy.position.y = -0.03;
  copy.castShadow = true;
  copy.receiveShadow = false;
  copy.frustumCulled = false;
  copy.userData.thingPart = true;
  const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depthMat.onBeforeCompile = inject;
  copy.customDepthMaterial = depthMat;
  // the crumbs: one InstancedMesh over an icosahedron, matrices rebuilt when the build switches
  const CR = 7000;
  const crumbMat = new THREE.MeshStandardMaterial({
    color: "#cfc3c1", roughness: 1, metalness: 0, userData: { nofill: true },
  });
  crumbMat.onBeforeCompile = sh => {
    sh.uniforms.uEndZ = uEndZ;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;\nuniform float uEndZ;")
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vWPos.z > uEndZ) discard;");
  };
  const crumbs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), crumbMat, CR);
  crumbs.frustumCulled = false;
  crumbs.castShadow = false;
  crumbs.receiveShadow = true;
  const rng = makeRng(6705);
  const windRows = [], straightRows = [];
  for (let i = 0; i < N; i++) (share[i] < 0.5 ? windRows : straightRows).push(i);
  const crumb = [];
  for (let j = 0; j < CR; j++) {
    // in clumps by the same noise: rejection on f - a candidate is redrawn until f takes it
    let i = 0, d = 0;
    for (;;) {
      const pool = rng.next() < 0.8 ? windRows : straightRows;
      i = pool.length ? pool[(rng.next() * pool.length) | 0] : (N - 1) >> 1;
      const side = rng.next() < 0.5 ? -1 : 1;
      const u = rng.next();
      d = side < 0 ? -0.045 - 0.035 * Math.pow(u, 1.6) : 0.120 + 0.04 * Math.pow(u, 1.6);
      if (rng.next() <= heapF(i * G_ROW, d)) break;
    }
    const r = rng.next();
    const rad = 0.0036 + 0.019 * Math.pow(r, 3.2);
    crumb.push({
      i, d, rad,
      a: 0.55 + 0.9 * rng.next(), b: 0.55 + 0.9 * rng.next(), c: 0.55 + 0.9 * rng.next(),
      yaw: rng.next() * Math.PI * 2,
      y: surfY(i, d),
    });
  }
  const M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), PV = new THREE.Vector3(),
    SV = new THREE.Vector3(), EU = new THREE.Euler();
  function rebuildCrumbs(wf) {
    for (let j = 0; j < CR; j++) {
      const k = crumb[j];
      const L = lateral(k.d, share[k.i]) * wf;
      PV.set(Cx[k.i] + Tz[k.i] * L, k.y + (2 / 3) * k.rad * k.b, Cz[k.i] - Tx[k.i] * L);
      QT.setFromEuler(EU.set(0, k.yaw, 0));
      SV.set(k.rad * k.a, k.rad * k.b, k.rad * k.c);
      M4.compose(PV, QT, SV);
      crumbs.setMatrixAt(j, M4);
    }
    crumbs.instanceMatrix.needsUpdate = true;
  }
  rebuildCrumbs(1);
  return {
    strip, copy, crumbs, stripMat, crumbMat, rebuildCrumbs,
    uniforms: { uEndZ, uWidth, uHeapK }, N, share, lateral, surfY,
  };
}

// ---- the additive lit ribbon (core + wide glow), lit where aS < uShare
const LIT_VERT = `
attribute float aS; attribute float aSide;
varying float vS; varying float vSide; varying vec3 vWPos;
void main() {
  vS = aS; vSide = aSide; vWPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
const LIT_FRAG = `
uniform float uShare; uniform vec3 uColor; uniform float uFall; uniform float uEndZ;
varying float vS; varying float vSide; varying vec3 vWPos;
void main() {
  if (vWPos.z > uEndZ) discard;
  // T67: before the light starts to run (share 0) NOTHING of it shows - no ribbon, no bead,
  // no spark (the smoothstep alone left a half-lit stub at s = 0 from f526 on)
  // T69: the front is SHARP - the ribbon fades within .006 before and .002 behind it, not .03
  float lit = (1.0 - smoothstep(uShare - 0.002, uShare + 0.006, vS)) * step(0.0005, uShare);
  float fall = max(0.0, 1.0 - abs(vSide));
  float a = lit * pow(fall, uFall);
  if (a < 0.004) discard;
  gl_FragColor = vec4(uColor * a, 1.0);
}
`;

function litRibbon(path, halfW, y, color, fall, order) {
  const { pts } = path;
  const N = pts.length;
  const pos = new Float32Array(N * 2 * 3), aS = new Float32Array(N * 2), aSide = new Float32Array(N * 2);
  const idx = [];
  for (let i = 0; i < N; i++) {
    // T55: the direction from four steps before and after, so the bends stay smooth
    const a0 = pts[Math.max(0, i - 4)], a1 = pts[Math.min(N - 1, i + 4)];
    let tx = a1.x - a0.x, tz = a1.z - a0.z;
    const tl = Math.hypot(tx, tz) || 1e-6;
    tx /= tl; tz /= tl;
    const px = -tz, pz = tx;
    const s = i / (N - 1);
    for (let k = 0; k < 2; k++) {
      const side = k ? 1 : -1;
      const o = (i * 2 + k) * 3;
      pos[o] = pts[i].x + px * halfW * side;
      pos[o + 1] = y;
      pos[o + 2] = pts[i].z + pz * halfW * side;
      aS[i * 2 + k] = s;
      aSide[i * 2 + k] = side;
    }
    if (i < N - 1) {
      const r0 = i * 2;
      idx.push(r0, r0 + 2, r0 + 1, r0 + 1, r0 + 2, r0 + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aS", new THREE.BufferAttribute(aS, 1));
  g.setAttribute("aSide", new THREE.BufferAttribute(aSide, 1));
  g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    vertexShader: LIT_VERT, fragmentShader: LIT_FRAG,
    uniforms: {
      uShare: { value: 0 },
      uColor: { value: new THREE.Color(...color) },
      uFall: { value: fall },
      uEndZ: { value: 28.4 },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return mesh;
}

// ---- points (sparks, beads): size in metres through the live focal, alpha from aS/uShare
// T55: the tint runs from aTint (0 warm near the line to 1 white far off it), the blur lifts
// the whole cloud by uBlurK, and uK is the bead's own rise (the sparks carry their strength
// in aPhase instead)
// T64: under the defocus (kb, from f634) the grain must read like the original's at f645-674:
// small (8-12 px), dimmer and WARMER than the band, hugging the line. uOffK dims the far group
// (vTint 1, the grains a metre off the line the original does not have), uSizeK shrinks the
// points, uSoftK swaps the flat disc for a soft gaussian fall so no grain is a flat white disc.
// All three are 1/1/0 before f634, so every frame up to 633 is bit-identical.
const PT_VERT = (alphaExpr) => `
attribute float aS; attribute float aPhase; attribute float aSize; attribute float aTint;
uniform float uShare; uniform float uTime; uniform float uFocal; uniform float uEndZ; uniform float uK;
uniform float uOffK; uniform float uSizeK; uniform float uGain;
varying float vA; varying vec3 vWPos; varying float vTint;
void main() {
  vWPos = position;
  vTint = aTint;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  // T67: share 0 shows nothing of the light (see LIT_FRAG); T69: the sharp front
  float lit = (1.0 - smoothstep(uShare - 0.002, uShare + 0.006, aS)) * step(0.0005, uShare);
  vA = lit * (${alphaExpr}) * uGain * mix(1.0, uOffK, vTint);
  gl_PointSize = uFocal * aSize * uSizeK / max(0.1, -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;
const PT_FRAG = `
uniform vec3 uColA; uniform vec3 uColB; uniform vec3 uBlurK; uniform float uEndZ; uniform float uSoftK;
varying float vA; varying vec3 vWPos; varying float vTint;
void main() {
  if (vWPos.z > uEndZ) discard;
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float disc = 1.0 - smoothstep(0.25, 1.0, r);
  float a = vA * mix(disc, exp(-3.0 * r * r), uSoftK);
  if (a < 0.004) discard;
  gl_FragColor = vec4(mix(uColA, uColB, vTint) * uBlurK * a, 1.0);
}
`;

function pointCloud(positions, aS, aPhase, aSize, aTint, colA, colB, alphaExpr, order) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("aS", new THREE.Float32BufferAttribute(aS, 1));
  g.setAttribute("aPhase", new THREE.Float32BufferAttribute(aPhase, 1));
  g.setAttribute("aSize", new THREE.Float32BufferAttribute(aSize, 1));
  g.setAttribute("aTint", new THREE.Float32BufferAttribute(aTint, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: PT_VERT(alphaExpr), fragmentShader: PT_FRAG,
    uniforms: {
      uShare: { value: 0 }, uTime: { value: 0 }, uFocal: { value: 1719 },
      uEndZ: { value: 28.4 }, uK: { value: 0 }, uOffK: { value: 1 }, uSizeK: { value: 1 },
      uSoftK: { value: 0 }, uGain: { value: 1 },
      uColA: { value: new THREE.Color(...colA) }, uColB: { value: new THREE.Color(...colB) },
      uBlurK: { value: new THREE.Vector3(1, 1, 1) },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  pts.renderOrder = order;
  return pts;
}

// T65: 1950 sparks. 64 of 100 lie .05 to .25 m from the line evenly, wide and faint (.038 to
// .072 m large, strength .18 + .50 r^1.6), the rest .25 + .95 r^1.1 m out, small and brighter
// (.036 to .066 m, .16 + .70 r^2.2), r evenly spread 0 to 1; warm (1 .88 .68) under .35 m from the
// line, none bluish from there: (1 1.02 1.06). The original counts 17 13 8.6 4 2.8 per 1000 px^2
// at 5-8 8-12 12-18 18-26 26-40 px from the line at f618
function buildSparks(path) {
  const { pts } = path;
  const P = [], S = [], PH = [], SZ = [], TN = [];
  const rng = makeRng(1950);
  for (let i = 0; i < 1950; i++) {
    const s = rng.next();
    const idx = Math.min(pts.length - 1, Math.round(s * (pts.length - 1)));
    const near = rng.next() < 0.64;
    const r = rng.next();
    const d = near ? 0.05 + 0.20 * r : 0.25 + 0.95 * Math.pow(r, 1.1);
    const a0 = pts[Math.max(0, idx - 1)], a1 = pts[Math.min(pts.length - 1, idx + 1)];
    let tx = a1.x - a0.x, tz = a1.z - a0.z;
    const tl = Math.hypot(tx, tz) || 1e-6;
    tx /= tl; tz /= tl;
    const side = rng.next() < 0.5 ? -1 : 1;
    const lat = side * d;
    P.push(pts[idx].x - tz * lat, 0.04, pts[idx].z + tx * lat);
    S.push(s);
    PH.push(near ? 0.18 + 0.50 * Math.pow(rng.next(), 1.6) : 0.16 + 0.70 * Math.pow(rng.next(), 2.2));
    SZ.push(near ? 0.038 + 0.034 * rng.next() : 0.036 + 0.030 * rng.next());
    TN.push(d < 0.35 ? 0 : 1);
  }
  return pointCloud(P, S, PH, SZ, TN,
    [2.7, 1.9, 1.25].map(c => c * 1.0).map((c, i) => c * [1, 0.88, 0.68][i]),
    [2.7, 1.9, 1.25].map((c, i) => c * [1, 1.02, 1.06][i]),
    "aPhase", 4);
}

// T55: 150 beads of light on the line from its beginning to the gate (z <= LIGHT_END), at even
// distances a little shaken, .035 to .08 m mostly small, (2.6 1.7 .85) x k
function buildBeads(path) {
  const { pts } = path;
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
  let end = pts.length - 1;
  for (let i = 1; i < pts.length; i++) if (pts[i].z > LIGHT_END) { end = i - 1; break; }
  const P = [], S = [], PH = [], SZ = [], TN = [];
  const rng = makeRng(150);
  const N = 150;
  for (let j = 0; j < N; j++) {
    const target = (cum[end] * (j + 0.5)) / N + (rng.next() - 0.5) * 0.05;
    let i = 1;
    while (i < end && cum[i] < target) i++;
    const f = (target - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
    const x = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f;
    const z = pts[i - 1].z + (pts[i].z - pts[i - 1].z) * f;
    const a0 = pts[Math.max(0, i - 1)], a1 = pts[Math.min(pts.length - 1, i + 1)];
    let tx = a1.x - a0.x, tz = a1.z - a0.z;
    const tl = Math.hypot(tx, tz) || 1e-6;
    tx /= tl; tz /= tl;
    const lat = (rng.next() - 0.5) * 0.05;
    P.push(x - tz * lat, 0.05, z + tx * lat);
    S.push(i / (pts.length - 1));
    PH.push(0);
    const r = rng.next();
    SZ.push(0.035 + 0.045 * Math.pow(r, 2.5));
    TN.push(0);
  }
  // T64 r7: at rest size (2.5-5.7 px) the 15 px defocus disc spreads the bead peak to (d/15)^2
  // and the bulges vanish; under kb they grow 3.2x (uSizeK in update) and carry 1.1 alpha so the
  // bulges read as the original's warm gold clumps on a continuous band (the between-bulge band
  // is dimmed in update instead, for the contrast)
  return pointCloud(P, S, PH, SZ, TN, [2.6, 1.7, 0.85], [2.6, 1.7, 0.85], "uK * 1.1", 4);
}

// T55: the strings of small lights in the trees, added to the picture over everything: a bright
// core about 5 px with a faint glow of 9 px, (1 .58 .24) x 2.6; four groups come up in order
// across their ramp; from 634 they grow (1 + 1.3 k u_i), u_i 2.6 about every third
const STRING_GROUPS = [
  { from: 558, to: 565, pts: [[75, 51], [82, 56], [89, 63], [94, 71], [97, 80], [99, 89], [45, 127], [54, 130], [61, 132], [71, 129], [78, 126], [86, 120], [336, 7], [342, 16], [343, 24], [336, 34], [290, 63], [299, 66], [307, 66], [315, 64], [324, 61], [332, 56], [574, 82], [583, 87], [613, 73], [620, 79], [632, 80], [659, 190], [666, 196], [673, 202], [679, 210], [686, 215], [687, 226]] },
  { from: 566, to: 572, pts: [[53, 306], [60, 310], [66, 317], [71, 325], [74, 334], [76, 343], [22, 379], [31, 383], [39, 384], [48, 382], [56, 378], [63, 373]] },
  { from: 574, to: 581, pts: [[659, 434], [669, 467], [660, 472], [651, 476], [652, 555], [650, 562], [644, 566], [638, 568], [647, 600], [22, 605], [12, 601]] },
  { from: 587, to: 594, pts: [[25, 697], [20, 705], [15, 711], [12, 721], [5, 726], [65, 690], [73, 695], [79, 702], [85, 710], [88, 719], [89, 729], [35, 766], [42, 770], [50, 771], [59, 770], [68, 766], [76, 761], [624, 988], [619, 992], [611, 996], [602, 998], [593, 997], [584, 994]] },
];
const STR_VERT = `
attribute float aFrom; attribute float aU; attribute float aSize;
uniform float uFrame; uniform float uFocal; uniform float uOut;
varying float vA;
void main() {
  // T94: the strings go out with 1 - k and no longer swell; the lens's points take over
  vA = smoothstep(aFrom - 0.5, aFrom + 1.5, uFrame) * uOut;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = uFocal * aSize / max(0.1, -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;
const STR_FRAG = `
uniform vec3 uColor; varying float vA;
void main() {
  if (vA < 0.004) discard;
  float r = length(gl_PointCoord - 0.5) * 2.0;
  if (r > 1.0) discard;
  float core = exp(-9.0 * pow(r * 1.8, 2.0));
  float glow = 0.16 * exp(-3.0 * r * r); // T69: the glow was .35, too wide
  float a = (core + glow) * vA;
  if (a < 0.004) discard;
  gl_FragColor = vec4(uColor * a, 1.0);
}
`;

function buildStringLights() {
  const cam = restCamera();
  const focal = (H / 2) / Math.tan((CAM_FOV * Math.PI) / 360);
  const P = [], FR = [], U = [], SZ = [];
  const rng = makeRng(5580);
  STRING_GROUPS.forEach((G, gi) => {
    G.pts.forEach(([x, y], j) => {
      // T69: every light moved .5 px to the right and 2.4 px down in the resting picture
      const w = unprojectSnow(cam, x + 0.5, y + 2.4);
      const dist = Math.hypot(w.x - CAM_POS[0], w.y - CAM_POS[1], w.z - CAM_POS[2]);
      P.push(w.x, 0.06, w.z);
      FR.push(G.from + ((G.to - G.from) * j) / Math.max(1, G.pts.length - 1));
      U.push(j % 3 === 0 ? 2.6 : 0.22 + 0.5 * rng.next());
      SZ.push((7.2 * dist) / focal); // T69: a 7.2 px glow in the resting picture
      void gi;
    });
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("aFrom", new THREE.Float32BufferAttribute(FR, 1));
  g.setAttribute("aU", new THREE.Float32BufferAttribute(U, 1));
  g.setAttribute("aSize", new THREE.Float32BufferAttribute(SZ, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: STR_VERT, fragmentShader: STR_FRAG,
    uniforms: { uFrame: { value: 0 }, uFocal: { value: 1719 }, uOut: { value: 1 }, // T94: (1 .84 .80) x 3 sat the ACES shoulder and read white; the original's dots are warm
// gold (R-B +19 measured at f634), so the hue is deeper and the gain lower
uColor: { value: new THREE.Color(1, 0.68, 0.46).multiplyScalar(2.4) } },
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 7;
  return pts;
}

// T94: the lights of the trees at the end. Every light of the table is a point only 3 pixels
// wide in the resting picture, standing on the snow under its pixel (x + .5, y + .5), drawn
// over everything and added to what is behind; its light is the table's times 25 (the area of
// the disc of radius 7.5 over the area of the point), so the defocus disc already in the film
// spreads each into the original's golden disc of about 15 px. The points do NOT grow: the
// strings and the sparks go out with 1 - k while the points come in with k; the ones the table
// marks 1 (they only show in the blur) also carry a second factor from f636 to f640
const TL_VERT = `
attribute vec3 aCol; attribute float aFlag; attribute float aSize;
uniform float uK; uniform float uK2; uniform float uFocal;
varying vec3 vC; varying float vA;
void main() {
  vC = aCol;
  vA = uK * mix(1.0, uK2, aFlag);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = uFocal * aSize / max(0.1, -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;
const TL_FRAG = `
varying vec3 vC; varying float vA;
void main() {
  if (vA < 0.004) discard;
  float r = length(gl_PointCoord - 0.5) * 2.0;
  if (r > 1.0) discard;
  gl_FragColor = vec4(vC * vA, 1.0);
}
`;

function buildTreeLights() {
  const cam = restCamera();
  const focal = (H / 2) / Math.tan((CAM_FOV * Math.PI) / 360);
  const P = [], C = [], F = [], SZ = [];
  for (const [x, y, r, g, b, f] of T94_LIGHTS) {
    const w = unprojectSnow(cam, x + 0.5, y + 0.5);
    const dist = Math.hypot(w.x - CAM_POS[0], w.y - CAM_POS[1], w.z - CAM_POS[2]);
    P.push(w.x, 0.06, w.z);
    C.push(r * 25, g * 25, b * 25);
    F.push(f);
    SZ.push((3 * dist) / focal);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("aCol", new THREE.Float32BufferAttribute(C, 3));
  g.setAttribute("aFlag", new THREE.Float32BufferAttribute(F, 1));
  g.setAttribute("aSize", new THREE.Float32BufferAttribute(SZ, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: TL_VERT, fragmentShader: TL_FRAG,
    uniforms: { uK: { value: 0 }, uK2: { value: 0 }, uFocal: { value: 1719 } },
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 8;
  return pts;
}

// ---- T18e: the ten stars. Eight thin rays, four long and four short (0.65), over a round glow
// of 0.7 of the length; rgb(255 255 205) in the middle to rgb(240 225 130), added x (1.9 1.75
// 1.0); size and strength breathe 0.72 + 0.28 sin(0.45 f + phase)
const STAR_VERT = `
attribute float aFrom; attribute float aPhase; attribute float aSize;
uniform float uFrame; uniform float uFocal;
varying float vA;
void main() {
  float appear = smoothstep(aFrom - 2.0, aFrom + 2.0, uFrame);
  float fade = 1.0 - smoothstep(626.0, 631.0, uFrame);
  float breath = 0.95 + 0.05 * sin(0.45 * uFrame + aPhase);
  vA = appear * fade * breath;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = uFocal * aSize * breath / max(0.1, -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;
// T65: one flat colour (1.9 1.75 .10, so little blue they do not turn white); r runs 0 in the
// middle to 1 at 32 px; the strength is .34 x exp(-9.5 r r) + .30 x exp(-14 r) + .30 x rays, each
// ray .85 exp(-560 q^2) exp(-4.2 a / l), l 1 for the upright and level rays, .5 for the slanting
// (the rays thin and strengthened until the eight short spikes read as in the original's f618).
// The original's yellow (min(R,G) - B - 8) reads 32 30 28 25 23 18 13 6 at 0 1.5 3 4.5 6 8 10 12
// pixels from the middle
const STAR_FRAG = `
uniform vec3 uColor; varying float vA;
void main() {
  vec2 p = (gl_PointCoord - 0.5) * 2.0;
  float r = length(p);
  if (r > 1.0 || vA < 0.004) discard;
  float rays = 0.0;
  for (int i = 0; i < 8; i++) {
    float ang = float(i) * 0.7853981634;
    float l = mod(float(i), 2.0) < 0.5 ? 1.0 : 0.5;
    vec2 d = vec2(cos(ang), sin(ang));
    float a = abs(dot(p, d)), q = dot(p, vec2(-d.y, d.x));
    rays += 0.85 * exp(-560.0 * q * q) * exp(-4.2 * a / l);
  }
  float st = 0.34 * exp(-9.5 * r * r) + 0.30 * exp(-14.0 * r) + 0.30 * rays;
  float a = st * vA;
  if (a < 0.004) discard;
  gl_FragColor = vec4(uColor * a, 1.0);
}
`;

function buildStars() {
  const cam = restCamera();
  const focal = (H / 2) / Math.tan((CAM_FOV * Math.PI) / 360);
  const P = [], FR = [], PH = [], SZ = [];
  const rng = makeRng(6120);
  for (const [x, y, f] of STARS) {
    const w = unprojectSnow(cam, x, y);
    const dist = Math.hypot(w.x - CAM_POS[0], w.y - CAM_POS[1], w.z - CAM_POS[2]);
    P.push(w.x, 0.06, w.z);
    FR.push(f);
    PH.push(rng.next() * Math.PI * 2);
    SZ.push(64 * dist / focal); // 64 pixels tip to tip in the resting picture
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("aFrom", new THREE.Float32BufferAttribute(FR, 1));
  g.setAttribute("aPhase", new THREE.Float32BufferAttribute(PH, 1));
  g.setAttribute("aSize", new THREE.Float32BufferAttribute(SZ, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: STAR_VERT, fragmentShader: STAR_FRAG,
    uniforms: { uFrame: { value: 0 }, uFocal: { value: 1719 }, uColor: { value: new THREE.Color(1.9, 1.75, 0.10) } },
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 5;
  return pts;
}

// ---- T18e: the eight map names in thin Montserrat (weight 500) with the same letters blurred
// as a glow; the letters without the glow fill the box, the plane grows by the glow's margin
function labelTexture(text) {
  const font = `500 96px ${FONT_SANS}`;
  const m = document.createElement("canvas").getContext("2d");
  m.font = font;
  const tw = Math.ceil(m.measureText(text).width);
  const N = 17;          // blur radius: a quarter of the letter height (cap ~0.7 of 96 px)
  const pad = 40;        // the glow's margin
  const cw = tw + pad * 2, ch = 150 + pad * 2;
  const cx = cw / 2, cy = ch / 2 + 4;
  const draw = (g, fill, alpha) => {
    g.font = font; g.textAlign = "center"; g.textBaseline = "middle";
    g.globalAlpha = alpha; g.fillStyle = fill;
    g.fillText(text, cx, cy);
  };
  // the ink box of the sharp letters, measured first
  const probe = document.createElement("canvas");
  probe.width = cw; probe.height = ch;
  const pg = probe.getContext("2d");
  draw(pg, "#fff", 1);
  const d = pg.getImageData(0, 0, cw, ch).data;
  let x1 = cw, y1 = ch, x2 = 0, y2 = 0;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    if (d[(y * cw + x) * 4 + 3] > 8) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
  }
  // the glow: the same letters blurred, #ffcf78 at half strength, twice
  const cv = document.createElement("canvas");
  cv.width = cw; cv.height = ch;
  const g2 = cv.getContext("2d");
  g2.filter = `blur(${N}px)`;
  draw(g2, "#ffcf78", 0.5);
  draw(g2, "#ffcf78", 0.5);
  g2.filter = "none";
  g2.globalAlpha = 1;
  draw(g2, "#fff2d0", 1);
  // crop to the ink box grown by the glow's margin
  const rx = Math.max(0, x1 - pad), ry = Math.max(0, y1 - pad);
  const rw = Math.min(cw, x2 + pad) - rx, rh = Math.min(ch, y2 + pad) - ry;
  const out = document.createElement("canvas");
  out.width = rw; out.height = rh;
  out.getContext("2d").drawImage(cv, rx, ry, rw, rh, 0, 0, rw, rh);
  const tex = new THREE.CanvasTexture(out);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, inkW: x2 - x1, inkH: y2 - y1, rw, rh };
}

function buildLabels() {
  const cam = restCamera();
  const focal = (H / 2) / Math.tan((CAM_FOV * Math.PI) / 360);
  const v = new THREE.Vector3();
  const meshes = [];
  for (const L of LABELS) {
    const [bx1, by1, bx2, by2] = L.box;
    v.set(((bx1 + bx2) / 2 / W) * 2 - 1, 1 - ((by1 + by2) / 2 / H) * 2, 0.5).unproject(cam).sub(cam.position).normalize();
    const t = (0.3 - CAM_POS[1]) / v.y;
    const anchor = new THREE.Vector3(CAM_POS[0] + v.x * t, 0.3, CAM_POS[2] + v.z * t);
    const depth = anchor.distanceTo(cam.position);
    const { tex, inkW, inkH, rw, rh } = labelTexture(L.text);
    // the ink fills the measured box; the plane grows by the glow's margin
    const worldW = ((bx2 - bx1) * rw / inkW) * depth / focal;
    const worldH = ((by2 - by1) * rh / inkH) * depth / focal;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(worldW, worldH),
      new THREE.MeshBasicMaterial({
        map: tex, transparent: true, opacity: 0,
        color: new THREE.Color(1.62, 1.36, 0.86),
        toneMapped: false, depthWrite: false, side: THREE.DoubleSide,
      }),
    );
    mesh.position.copy(anchor);
    mesh.quaternion.copy(cam.quaternion);
    mesh.renderOrder = 6;
    mesh.castShadow = false;
    meshes.push({ mesh, from: L.from, to: L.to });
  }
  return meshes;
}

// T18e: the map snow's soft bumps, unprojected onto the snow with the resting camera; x, z,
// world radius, k (read off by scene.js's ground shader from the shared handles)
export const MAP_BUMPS = BUMPS_PX.map(([x, y, r, k]) => {
  const cam = restCamera();
  const focal = (H / 2) / Math.tan((CAM_FOV * Math.PI) / 360);
  const w = unprojectSnow(cam, x, y);
  const dist = Math.hypot(w.x - CAM_POS[0], CAM_POS[1], w.z - CAM_POS[2]);
  return [w.x, w.z, r * dist / focal, k];
});

// T67: the dug-up snow of the map's snow - x, y in the resting picture (pixels), half width and
// half height in pixels, the turn in degrees against the clock and the strength (negative = a
// pale patch); unprojected onto the snow with the resting camera, the halves in metres over the
// same focal as MAP_BUMPS (read by scene.js's ground shader through shared handles)
const PATCH_PX = [
  [224, 932, 13, 11, 0, .8], [207, 946, 14, 6, 45, .5], [202, 963, 11, 13, 0, .85],
  [220, 985, 10, 9, 0, 1], [210, 975, 10, 6, -45, .6], [206, 1003, 18, 5, 40, .7],
  [234, 985, 6, 17, -12, .75], [247, 962, 17, 6.5, 50, .6], [266, 948, 16, 6, 10, .4],
  [288, 966, 5, 11, 24, .3], [177, 975, 8, 30, -5, -.8], [227, 962, 10, 11, 0, -.35],
  [222, 1000, 7, 6, 0, -.25], [529, 352, 3, 9, 30, .65], [538, 368, 5, 8, 20, .5],
  [525, 398, 4, 12, -8, .45], [516, 361, 7, 7, 0, -.2],
];
export const MAP_PATCHES = PATCH_PX.map(([x, y, hw, hh, deg, k]) => {
  const cam = restCamera();
  const focal = (H / 2) / Math.tan((CAM_FOV * Math.PI) / 360);
  const w = unprojectSnow(cam, x, y);
  const dist = Math.hypot(w.x - CAM_POS[0], CAM_POS[1], w.z - CAM_POS[2]);
  const mpp = dist / focal;
  return [w.x, w.z, hw * mpp, hh * mpp, deg * Math.PI / 180, k];
});

export function makeTrail() {
  const path = buildPath();
  const group = new THREE.Group();
  const gpath = extendPath(path, 4.6);
  // T67: one crisp crumbly groove from end to end (strip + unseen shadow copy + crumbs)
  const groove = buildGroove(gpath);
  // T55: the light in the furrow, three ribbons: core half width 0.045 (1.6 1.25 .8) falling
  // .7, glow 0.12 (1.3 .806 .286) falling 3.2, wide 0.36 (1 .52 .17) x .55 falling 1.4; from
  // 634 the core cools to (1.04 .75 .40) and the glow to .8 of itself
  const core = litRibbon(gpath, 0.045, 0.05, [1.6, 1.25, 0.8], 0.7, 3);
  const glow = litRibbon(gpath, 0.12, 0.06, [1.3, 0.806, 0.286], 3.2, 3);
  const wide = litRibbon(gpath, 0.36, 0.055, [1, 0.52, 0.17].map(c => c * 0.55), 1.4, 2);
  const sparks = buildSparks(gpath);
  const beads = buildBeads(gpath);
  const stars = buildStars();
  const strings = buildStringLights();
  const treeLights = buildTreeLights();
  group.add(groove.strip, groove.copy, groove.crumbs, core, glow, wide, sparks, beads, stars, strings, treeLights);
  group.visible = false;
  let labels = null;
  let crumbBuild = -1;
  const labelGroup = new THREE.Group();
  group.add(labelGroup);

  function update(tf, camera, snowColor) {
    // T51: the map's own furrow with its lit line and glitter is to be seen only from f526 on -
    // before that shot 15 carries its own furrow (src/s15fx.js, f503-525)
    group.visible = tf >= 526;
    if (!group.visible) return;
    // T67: TWO builds as uniforms, not geometry - until f541 the strip ends at z 24.32, from
    // f542 on at z 24.04, 1.3 times as wide and its heaps .8 as high; the crumbs follow the
    // width (their matrices are rebuilt when the build switches)
    const build = tf >= 542 ? 1 : 0;
    groove.uniforms.uEndZ.value = build ? 24.04 : 24.32;
    groove.uniforms.uWidth.value = build ? 1.3 : 1;
    groove.uniforms.uHeapK.value = build ? 0.8 : 1;
    if (build !== crumbBuild) { crumbBuild = build; groove.rebuildCrumbs(build ? 1.3 : 1); }
    if (snowColor) { groove.stripMat.color.copy(snowColor); groove.crumbMat.color.copy(snowColor); }
    const endZ = groove.uniforms.uEndZ.value;
    // from f550 the light in the furrow ends at z 23.72 (the groove strip keeps uEndZ)
    const lightEnd = tf >= 550 ? LIGHT_END : endZ;
    const share = trailShare(tf);
    const focal = (H / 2) / Math.tan((camera.fov * Math.PI) / 360);
    // T55: k rises 0 to 1 over 634-640: the core cools, the glow dims, the beads rise, the
    // sparks and the string lights swell in the defocus
    const kb = Math.min(1, Math.max(0, (tf - 634) / 6));
    // T94: k rises 0 at f634 to 1 at f638; the strings and the sparks go out with 1 - k and no
    // longer swell, the lens's points come in with k (the flag-1 ones with a second factor to 640)
    const k = Math.min(1, Math.max(0, (tf - 634) / 4));
    const k2 = Math.min(1, Math.max(0, (tf - 636) / 4));
    for (const m of [core, glow, wide, beads]) {
      m.material.uniforms.uShare.value = share;
      m.material.uniforms.uEndZ.value = lightEnd;
    }
    // T64 r3: the ribbon base drops under the defocus so the bead bulges and the grains stand
    // out on it (the original's between-bulge band is a dim warm cream, the bulges bright clumps)
    core.material.uniforms.uColor.value.set(
      1.6 + (1.00 - 1.6) * kb, 1.25 + (0.66 - 1.25) * kb, 0.8 + (0.30 - 0.8) * kb);
    glow.material.uniforms.uColor.value.set(
      1.3 * (1 - 0.3 * kb), 0.806 * (1 - 0.3 * kb), 0.286 * (1 - 0.3 * kb));
    // T64: the wide ribbon's broad pale aura washes the bulges out in the defocus; pull it in
    wide.material.uniforms.uColor.value.set(
      0.55 * (1 - 0.5 * kb), 0.286 * (1 - 0.5 * kb), 0.0935 * (1 - 0.5 * kb));
    beads.material.uniforms.uK.value = kb;
    beads.material.uniforms.uSoftK.value = 0.5 * kb;
    beads.material.uniforms.uSizeK.value = 1 + 2.2 * kb;
    sparks.material.uniforms.uShare.value = share;
    sparks.material.uniforms.uTime.value = tf / 30;
    sparks.material.uniforms.uFocal.value = focal;
    sparks.material.uniforms.uEndZ.value = lightEnd;
    // T64: the blur lift was 3.4/2.4/1.3 and read 1.5-2x too bright; the far grains (vTint 1,
    // .25-1.2 m off the line) were 5x the original's bright-pixel share at f645
    // T64 r6: the original's grains at f618 are sharp 2-4 px dots; the 8-12 px blobs at f645 are
    // those dots through the defocus disc, whose peak is (d/15)^2 of the sprite - so the sprite
    // keeps most of its strength (uGain .75), shrinks a little (uSizeK .75 -> eq ~10 px), and the
    // far group (vTint 1) dims - the original's far grains are sparse and warm, not discs
    // T64 r9 (tried, reverted): lifting uOffK to .5 (1-.5k) brightened the far group by only
    // ~0.4/255 mean - the original's sparse mid-distance grains (probe4 W1/W2 far comps n=7/3,
    // peak 235-236) stay under the base+18 probe threshold because they are limited by base
    // alpha/density, not this scalar; the far grains are accepted as a residual (handoff option)
    // T94: the sparks go out with 1 - k and no longer swell or lift; their blur levers stay at
    // the resting values (the points carry the look from f638 on)
    sparks.material.uniforms.uBlurK.value.set(1, 1, 1);
    sparks.material.uniforms.uOffK.value = 1;
    sparks.material.uniforms.uSizeK.value = 1;
    sparks.material.uniforms.uGain.value = 1 - k;
    sparks.material.uniforms.uSoftK.value = 0;
    strings.material.uniforms.uFrame.value = tf;
    strings.material.uniforms.uFocal.value = focal;
    strings.material.uniforms.uOut.value = 1 - k;
    treeLights.material.uniforms.uK.value = k;
    treeLights.material.uniforms.uK2.value = k2;
    treeLights.material.uniforms.uFocal.value = focal;
    stars.material.uniforms.uFrame.value = tf;
    stars.material.uniforms.uFocal.value = focal;
    if (!labels) {
      labels = buildLabels();
      for (const L of labels) labelGroup.add(L.mesh);
    }
    for (const L of labels) {
      let o = 0;
      if (tf >= L.from) o = smooth01((tf - L.from) / Math.max(1, L.to - L.from));
      if (tf > FADE_OUT[0]) o *= 1 - smooth01((tf - FADE_OUT[0]) / (FADE_OUT[1] - FADE_OUT[0]));
      L.mesh.material.opacity = o;
      L.mesh.visible = o > 0.01;
    }
  }

  return { group, update, path, get labels() { return labels; } };
}