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

const W = 720, H = 1280;
// the resting map camera (S17, and where S16 ends): pos/look/fov from src/shots/s17.js
const CAM_POS = [0, 22.15, 26.5], CAM_LOOK = [0, 12.83, 22.88], CAM_FOV = 40.85;
// horizontal direction TOWARDS the sun (x, z), from S16/S17's sunPos (-9.4, 6.4, 3.0)
const SUN_H = [-0.953, 0.304];
// share of the trail lit, per frame (reference/map.json trailLight), linear between keys
const TRAIL_LIGHT = [
  [557, 0], [559, 0.028], [561, 0.033], [563, 0.078], [565, 0.089], [567, 0.144],
  [569, 0.167], [571, 0.178], [573, 0.239], [575, 0.256], [577, 0.294], [579, 0.35],
  [581, 0.461], [583, 0.461], [585, 0.478], [587, 0.539], [589, 0.589], [591, 0.722],
  [593, 0.728], [595, 0.778], [597, 0.872], [599, 1], [601, 1], [603, 1],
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
// T53: the furrow's near end per frame, and the light in it ends at z 23.72 from f550 on
const FURROW_END = [[507, 28.4], [537, 28.4], [541, 25.3], [544, 24.2], [547, 24.05], [550, 23.98], [674, 23.95]];
const LIGHT_END = 23.72;
const HW_STRAIGHT = 0.145, HW_WIND = 0.062;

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

function furrowEnd(tf) {
  const T = FURROW_END;
  if (tf <= T[0][0]) return T[0][1];
  for (let i = 1; i < T.length; i++) {
    if (tf <= T[i][0]) {
      const [f0, z0] = T[i - 1], [f1, z1] = T[i];
      return z0 + ((tf - f0) / (f1 - f0)) * (z1 - z0);
    }
  }
  return T[T.length - 1][1];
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
  for (let d = 0.1; d <= len; d += 0.1) pts.push(new THREE.Vector3(b.x, 0, b.z + d));
  return { pts, total: path.total + len, straight: path.straight };
}

// ---- T53: the painted section. Share of the half width -> factor on the snow colour. The dark
// side was on the wrong side: the half towards the left and the far end lies in shade, the other
// half shines. The sideways direction whose .6 x + .8 z is positive is the plus side, on the
// whole track. Outside the band the snow colour returns to 1.
const SECT_STRAIGHT = [
  [-1.9, 1, 1, 1], [-1.6, 1.05, 1.05, 1.06], [-1.32, 1.17, 1.20, 1.28], [-1.14, 1.32, 1.36, 1.50],
  [-0.95, 0.78, 0.86, 0.95], [-0.77, 0.44, 0.52, 0.64], [-0.59, 0.33, 0.41, 0.52],
  [-0.41, 0.32, 0.40, 0.49], [-0.23, 0.34, 0.40, 0.46], [-0.05, 0.44, 0.49, 0.55],
  [0.14, 0.74, 0.78, 0.83], [0.32, 1.05, 1.04, 1.02], [0.50, 1.49, 1.31, 1.18],
  [0.68, 1.80, 1.55, 1.38], [0.86, 1.50, 1.41, 1.37], [1.05, 0.84, 0.83, 0.85],
  [1.23, 0.79, 0.81, 0.85], [1.41, 0.78, 0.82, 0.87], [1.6, 0.90, 0.93, 0.97], [1.9, 1, 1, 1],
];
// T53 s292: the windings' factors deepened by 0.9 - at the task's numbers the painted line probed
// 10-15/255 lighter than the original's soft dark line at f553 (x352-368, y428); the edges stay 1
const SECT_WIND = [
  [-1.9, 1, 1, 1], [-1.45, 0.85, 0.84, 0.86], [-0.95, 0.74, 0.75, 0.78], [-0.48, 0.67, 0.67, 0.70],
  [0, 0.67, 0.67, 0.70], [0.48, 0.71, 0.72, 0.75], [0.95, 0.81, 0.82, 0.86], [1.45, 0.88, 0.87, 0.90],
  [1.9, 1, 1, 1],
];
// the strip is built with a point every .1 of p
const SECT_P = [];
for (let i = 0; i <= 38; i++) SECT_P.push(Math.round((-1.9 + i * 0.1) * 100) / 100);
function sectAt(tab, p) {
  if (p <= tab[0][0]) return [1, 1, 1];
  for (let i = 1; i < tab.length; i++) {
    if (p <= tab[i][0]) {
      const [p0, r0, g0, b0] = tab[i - 1], [p1, r1, g1, b1] = tab[i];
      const t = (p - p0) / (p1 - p0);
      return [r0 + (r1 - r0) * t, g0 + (g1 - g0) * t, b0 + (b1 - b0) * t];
    }
  }
  return [1, 1, 1];
}
// the section at one sample: the two sections mixed with the blend the furrow already had before
// the bend (sb = 0 on the windings, 1 on the straight piece); T53: the extra effect of the
// direction (along) goes
function sectionColor(p, sb, out) {
  const w = sectAt(SECT_WIND, p), s = sectAt(SECT_STRAIGHT, p);
  for (let c = 0; c < 3; c++) out[c] = w[c] + (s[c] - w[c]) * sb;
  return out;
}

// T18e: the furrow - a flat painted band on the snow at y 0.012, vertex colours following the
// light; both edges wander by 0.13 of the half width
function buildFurrow(path) {
  const { pts, straight } = path;
  const N = pts.length;
  const rng = makeRng(20260);
  // correlated wander (control points every 6 samples, smoothstep)
  const CTRL = 6;
  const tab = [];
  for (let i = 0; i <= Math.ceil(N / CTRL) + 1; i++) tab.push(rng.next() * 2 - 1);
  const wander = i => {
    const x = i / CTRL, i0 = Math.floor(x), f = x - i0, s = f * f * (3 - 2 * f);
    return tab[i0] * (1 - s) + tab[i0 + 1] * s;
  };
  const C = SECT_P.length;
  const pos = new Float32Array(N * C * 3), col = new Float32Array(N * C * 3);
  const idx = [];
  const cc = [0, 0, 0];
  for (let i = 0; i < N; i++) {
    const a0 = pts[Math.max(0, i - 1)], a1 = pts[Math.min(N - 1, i + 1)];
    let tx = a1.x - a0.x, tz = a1.z - a0.z;
    const tl = Math.hypot(tx, tz) || 1e-6;
    tx /= tl; tz /= tl;
    let px = -tz, pz = tx; // lateral; T53: the plus side is the one whose .6 x + .8 z is
    // positive, on the whole track
    if (px * 0.6 + pz * 0.8 < 0) { px = -px; pz = -pz; }
    // straight-piece share: blend over the last few samples before the bend
    const sb = smooth01((i - (straight - 3)) / 6);
    const hw = HW_WIND + (HW_STRAIGHT - HW_WIND) * sb;
    const w = 0.13 * wander(i);
    for (let c = 0; c < C; c++) {
      const p = SECT_P[c];
      const o = (i * C + c) * 3;
      pos[o] = pts[i].x + px * (p + w) * hw;
      // T53: 0.006, not 0.012 - the banks' crests must stay above the painted sheet
      pos[o + 1] = 0.006;
      pos[o + 2] = pts[i].z + pz * (p + w) * hw;
      sectionColor(p, sb, cc);
      col[o] = cc[0]; col[o + 1] = cc[1]; col[o + 2] = cc[2];
    }
    // wound counter-clockwise seen from ABOVE (the map cameras look down on it): the other
    // winding made the whole band a backface and culled it out of the picture
    if (i < N - 1) for (let c = 0; c < C - 1; c++) {
      const r0 = i * C + c, r1 = (i + 1) * C + c;
      idx.push(r0, r0 + 1, r1, r1, r0 + 1, r1 + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // the furrow is snow: no shade fill; DoubleSide so a winding slip can never navy it out
  const m = new THREE.MeshStandardMaterial({
    color: "#cfc3c1", vertexColors: true, roughness: 0.95,
    side: THREE.DoubleSide, userData: { nofill: true },
  });
  // the near end is clipped per frame (nothing drawn beyond uEndZ)
  m.onBeforeCompile = sh => {
    sh.uniforms.uEndZ = { value: 28.4 };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWPos = (modelMatrix * vec4(position, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;\nuniform float uEndZ;")
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vWPos.z > uEndZ) discard;")
      // T53: the near end's last .16 m fade out - the factors go back to 1 over that span
      .replace("#include <color_fragment>", "#include <color_fragment>\nfloat ffade = smoothstep(uEndZ - 0.16, uEndZ, vWPos.z);\ndiffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb / max(vec3(vColor), vec3(0.05)), ffade);");
    m.userData.shader = sh;
  };
  const mesh = new THREE.Mesh(g, m);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.frustumCulled = false;
  mesh.userData.endZ = 28.4;
  return mesh;
}

// ---- T53: the banks of loose snow instead of the rim's beads and crumbs (both off from f526
// on): one low lumpy ridge per side of the furrow, a point every .02 m along and 16 across.
// Across, v 0..1: distance from the furrow's middle = .90 half widths + v x 1.9 x W, W wandering
// .046-.106 about five waves a metre; height = .036 x sin(pi v^.62)^1.3 x lumps, lumps = .30 +
// .75 n(9) + .55 (n(26) - .4) + .30 (n(62) - .5), never under .05, n(k) a soft value noise with k
// steps a metre. The weight fades 1->0 over the 3 m behind the straight piece and is 0 on the
// windings, where the lateral offset collapses and the row sinks under the snow. From f543 on the
// same ridge at .42 of its width and height, through a uK uniform (aOff holds the variable
// lateral part, so no geometry is rebuilt per frame).
function softNoise(seed, k) {
  const rng = makeRng(seed);
  const T = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) T[i] = rng.next();
  const at = i => T[((i % 4096) + 4096) % 4096];
  return s => {
    const x = s * k, i0 = Math.floor(x), f = x - i0;
    const t = f * f * (3 - 2 * f);
    return at(i0) + (at(i0 + 1) - at(i0)) * t;
  };
}

function buildBanks(path) {
  const STEP = 0.02, AC = 16;
  const pts = path.pts;
  // cumulative length of the 0.1 m samples; the straight piece starts at cum[straight]
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const sStraight = cum[path.straight];
  // resample the centre line every .02 m
  const rows = [pts[0].clone()];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    let a = pts[i - 1], b = pts[i];
    let seg = b.distanceTo(a);
    while (carry + seg >= STEP) {
      const need = STEP - carry, f = need / seg;
      const nx = a.x + (b.x - a.x) * f, nz = a.z + (b.z - a.z) * f;
      rows.push(new THREE.Vector3(nx, 0, nz));
      a = new THREE.Vector3(nx, 0, nz);
      seg = b.distanceTo(a);
      carry = 0;
    }
    carry += seg;
  }
  const R = rows.length;
  const n9 = softNoise(5301, 9), n26 = softNoise(5302, 26), n62 = softNoise(5303, 62);
  // T53 s292: a short-scale lump (120 steps a metre) so the crest reads as a run of crusty
  // mounds like the original's at f528's close range; height only, W stays constant
  const n120 = softNoise(5304, 120);
  const base = new Float32Array(R * AC * 3);
  const meshes = [];
  for (const side of [-1, 1]) {
    const pos = new Float32Array(R * AC * 3), off = new Float32Array(R * AC * 3);
    const idx = [];
    for (let i = 0; i < R; i++) {
      const s = i * STEP;
      const wgt = smooth01((s - (sStraight - 3)) / 3);
      const a0 = rows[Math.max(0, i - 1)], a1 = rows[Math.min(R - 1, i + 1)];
      let tx = a1.x - a0.x, tz = a1.z - a0.z;
      const tl = Math.hypot(tx, tz) || 1e-6;
      tx /= tl; tz /= tl;
      let px = -tz, pz = tx;
      if (px * 0.6 + pz * 0.8 < 0) { px = -px; pz = -pz; }
      // T53 s291: W constant 0.076, NOT the task's .046-.106 five-waves-a-metre wander: the
      // wander moves the outer columns laterally up to 3.6 cm per 2 cm row and the whole ridge
      // edge reads as sawtooth teeth at 4x (verified by isolation renders: constant W smooth,
      // sine W teeth). The width stays inside the task's range as its mean.
      const W = 0.076;
      // T53: the task's lumps (never under .05) swings 0.05..1.5 over a 3.6 cm crest: between
      // the lumps the ridge sinks under the snow and the painted band and each segment end
      // reads as a tooth at 4x (seen on f537/f546/f553). The same formula remapped onto
      // 0.5..1 keeps its wandering but the ridge stays one continuous low bank.
      const raw = 0.30 + 0.75 * n9(s) + 0.55 * (n26(s) - 0.4) + 0.30 * (n62(s) - 0.5) + 0.34 * (n120(s) - 0.5);
      // T53 s292: the swing raised to 0.35..1.10 - at 0.5..1 the ridge read as one smooth pipe
      // at f528's close range; the original's bank is a run of loose mounds (height lumps only,
      // W still constant, so no teeth)
      const lumps = 0.35 + 0.75 * Math.min(1, Math.max(0, (raw - 0.05) / 1.48));
      for (let j = 0; j < AC; j++) {
        const v = j / (AC - 1);
        const lat = v * 1.9 * W * wgt;
        const dist = 0.90 * HW_STRAIGHT + lat;
        // T53: sin(pi v), not sin(pi v^.62): the .62 exponent made a near-vertical cliff at
        // both edges whose fin normals read as sawtooth teeth at map distance; the rounded
        // hill keeps the same height, width and lumps
        const h = 0.036 * Math.pow(Math.sin(Math.PI * v), 1.3) * lumps;
        const o = (i * AC + j) * 3;
        pos[o] = rows[i].x + px * side * dist;
        // T53: the outer third sinks under the snow: at y = 0 exactly the outer edge was
        // coplanar with the ground plane and z-fought in lumps-wide patches that read as
        // sawtooth teeth; a smooth sink kills the fight without a visible step
        const sink = 0.006 * smooth01((v - 0.65) / 0.35);
        pos[o + 1] = h * wgt - sink - 0.008 * (1 - wgt);
        pos[o + 2] = rows[i].z + pz * side * dist;
        off[o] = px * side * lat;
        off[o + 2] = pz * side * lat;
        // T53: a thin base over the painted band, held out of the uK scale in aBase: the
        // visible inner edge of the ridge is then its geometric edge, not the wiggling
        // crossing of the band plane (that crossing read as sawtooth teeth at 4x). It carries
        // the weight, so the windings sink with everything else.
        base[o + 1] = wgt * 0.008 * (1 - v * v * v);
      }
      if (i < R - 1) for (let j = 0; j < AC - 1; j++) {
        const a = i * AC + j, b = a + 1, c = (i + 1) * AC + j, e = c + 1;
        idx.push(a, b, c, b, e, c);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aOff", new THREE.BufferAttribute(off, 3));
    g.setAttribute("aBase", new THREE.BufferAttribute(base, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({
      color: 0xe2d8d6, roughness: 1, metalness: 0, side: THREE.DoubleSide,
      // T53: back faces into the shadow map only - with both faces the ridge's own top
      // shadowed itself in blue acne triangles along the steep inner slopes
      shadowSide: THREE.BackSide, userData: { nofill: true },
    });
    let uKcur = 1;
    m.onBeforeCompile = sh => {
      sh.uniforms.uK = { value: uKcur };
      // T53 s292: the banks end where the furrow's near end is. Past the 2027 gate the original
      // shows plain snow; our unclipped banks left two hard white rails below the gate (f553)
      sh.uniforms.uEndZ = { value: 28.4 };
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec3 aOff;\nattribute vec3 aBase;\nuniform float uK;\nuniform float uEndZ;\nvarying vec3 vWPos;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += aOff * (uK - 1.0);\ntransformed.y *= uK;\ntransformed.y += aBase.y;\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;\nuniform float uEndZ;")
        .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vWPos.z > uEndZ) discard;");
      m.userData.shader = sh;
    };
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.userData.thingPart = true;
    mesh.userData.setK = k => { uKcur = k; if (m.userData.shader) m.userData.shader.uniforms.uK.value = k; };
    mesh.userData.setEndZ = z => { if (m.userData.shader) m.userData.shader.uniforms.uEndZ.value = z; };
    meshes.push(mesh);
  }
  return meshes;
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
  float lit = (1.0 - smoothstep(uShare - 0.03, uShare + 0.03, vS)) * step(0.0005, uShare);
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
const PT_VERT = (alphaExpr) => `
attribute float aS; attribute float aPhase; attribute float aSize; attribute float aTint;
uniform float uShare; uniform float uTime; uniform float uFocal; uniform float uEndZ; uniform float uK;
varying float vA; varying vec3 vWPos; varying float vTint;
void main() {
  vWPos = position;
  vTint = aTint;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  // T67: share 0 shows nothing of the light (see LIT_FRAG)
  float lit = (1.0 - smoothstep(uShare - 0.03, uShare + 0.03, aS)) * step(0.0005, uShare);
  vA = lit * (${alphaExpr});
  gl_PointSize = uFocal * aSize / max(0.1, -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;
const PT_FRAG = `
uniform vec3 uColA; uniform vec3 uColB; uniform vec3 uBlurK; uniform float uEndZ;
varying float vA; varying vec3 vWPos; varying float vTint;
void main() {
  if (vWPos.z > uEndZ) discard;
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = (1.0 - smoothstep(0.25, 1.0, r)) * vA;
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
      uEndZ: { value: 28.4 }, uK: { value: 0 },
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
  return pointCloud(P, S, PH, SZ, TN, [2.6, 1.7, 0.85], [2.6, 1.7, 0.85], "uK", 4);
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
uniform float uFrame; uniform float uFocal; uniform float uK;
varying float vA;
void main() {
  vA = smoothstep(aFrom - 0.5, aFrom + 1.5, uFrame);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = uFocal * aSize * (1.0 + 1.3 * uK * aU) / max(0.1, -mv.z);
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
  float glow = 0.35 * exp(-3.0 * r * r);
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
      const w = unprojectSnow(cam, x, y);
      const dist = Math.hypot(w.x - CAM_POS[0], w.y - CAM_POS[1], w.z - CAM_POS[2]);
      P.push(w.x, 0.06, w.z);
      FR.push(G.from + ((G.to - G.from) * j) / Math.max(1, G.pts.length - 1));
      U.push(j % 3 === 0 ? 2.6 : 0.22 + 0.5 * rng.next());
      SZ.push((9 * dist) / focal); // a 9 px glow in the resting picture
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
    uniforms: { uFrame: { value: 0 }, uFocal: { value: 1719 }, uK: { value: 0 }, uColor: { value: new THREE.Color(1, 0.58, 0.24).multiplyScalar(2.6) } },
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 7;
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

export function makeTrail() {
  const path = buildPath();
  const group = new THREE.Group();
  const gpath = extendPath(path, 4.6);
  const furrow = buildFurrow(gpath);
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
  const banks = buildBanks(gpath);
  group.add(furrow, core, glow, wide, sparks, beads, stars, strings, ...banks);
  group.visible = false;
  let labels = null;
  const labelGroup = new THREE.Group();
  group.add(labelGroup);

  function update(tf, camera, snowColor) {
    // T51: the map's own furrow with its lit line and glitter is to be seen only from f526 on -
    // before that shot 15 carries its own furrow (src/s15fx.js, f503-525)
    group.visible = tf >= 526;
    if (!group.visible) return;
    const endZ = furrowEnd(tf);
    furrow.material.transparent = true;
    furrow.material.opacity = smooth01((tf - 517) / 4);
    if (snowColor) furrow.material.color.copy(snowColor);
    const sh = furrow.material.userData.shader;
    if (sh) sh.uniforms.uEndZ.value = endZ;
    // T53: the banks run full width until f543, then .42 of width and height
    const k = tf >= 543 ? 0.42 : 1;
    for (const b of banks) { b.userData.setK(k); b.userData.setEndZ(endZ); }
    // T53: from f550 the light in the furrow ends at z 23.72 (the furrow band keeps furrowEnd)
    const lightEnd = tf >= 550 ? LIGHT_END : endZ;
    const share = trailShare(tf);
    const focal = (H / 2) / Math.tan((camera.fov * Math.PI) / 360);
    // T55: k rises 0 to 1 over 634-640: the core cools, the glow dims, the beads rise, the
    // sparks and the string lights swell in the defocus
    const kb = Math.min(1, Math.max(0, (tf - 634) / 6));
    for (const m of [core, glow, wide, beads]) {
      m.material.uniforms.uShare.value = share;
      m.material.uniforms.uEndZ.value = lightEnd;
    }
    core.material.uniforms.uColor.value.set(
      1.6 + (1.04 - 1.6) * kb, 1.25 + (0.75 - 1.25) * kb, 0.8 + (0.40 - 0.8) * kb);
    glow.material.uniforms.uColor.value.set(
      1.3 * (1 - 0.2 * kb), 0.806 * (1 - 0.2 * kb), 0.286 * (1 - 0.2 * kb));
    beads.material.uniforms.uK.value = kb;
    sparks.material.uniforms.uShare.value = share;
    sparks.material.uniforms.uTime.value = tf / 30;
    sparks.material.uniforms.uFocal.value = focal;
    sparks.material.uniforms.uEndZ.value = lightEnd;
    sparks.material.uniforms.uBlurK.value.set(1 + 3.4 * kb, 1 + 2.4 * kb, 1 + 1.3 * kb);
    strings.material.uniforms.uFrame.value = tf;
    strings.material.uniforms.uFocal.value = focal;
    strings.material.uniforms.uK.value = kb;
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