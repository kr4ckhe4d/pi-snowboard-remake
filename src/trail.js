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
const LABELS = [
  { text: "Qwen3.5", box: [210, 203, 310, 228], from: 558, to: 562 },
  { text: "Qwen3.6", box: [414, 288, 514, 313], from: 566, to: 570 },
  { text: "Qwen3.7", box: [179, 368, 279, 393], from: 574, to: 579 },
  { text: "Qwen3.8-Max", box: [414, 450, 570, 474], from: 580, to: 585 },
  { text: "Qwen3.8-27B", box: [127, 540, 280, 565], from: 587, to: 591 },
  { text: "Qwen3.8-Flash", box: [411, 634, 580, 660], from: 595, to: 600 },
  { text: "Qwen4-Max", box: [130, 725, 268, 748], from: 602, to: 606 },
  { text: "Qwen4-35B-A3B", box: [410, 810, 587, 834], from: 608, to: 612 },
];
const FADE_OUT = [628, 634];
// T18e: the ten soft stars - x y in the resting picture and the frame they appear (over 4 frames)
const STARS = [
  [262, 247, 562], [469, 340, 570], [190, 420, 578], [469, 501, 584], [162, 584, 590],
  [232, 583, 592], [504, 676, 599], [163, 710, 605], [247, 763, 607], [470, 860, 612],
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
const SECT_WIND = [
  [-1.9, 1, 1, 1], [-1.45, 0.94, 0.93, 0.95], [-0.95, 0.82, 0.83, 0.86], [-0.48, 0.74, 0.74, 0.77],
  [0, 0.74, 0.74, 0.77], [0.48, 0.79, 0.80, 0.83], [0.95, 0.90, 0.91, 0.95], [1.45, 0.98, 0.97, 1],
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
      pos[o + 1] = 0.012;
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

// ---- T18e: the rough rim - small lumps of snow at 0.93-1.17 of the half width on both sides of
// the straight piece, evenly spread along it, and crumbs further out (up to 3 half widths, most
// of them near). Shown from f519 to f539 only. They are REAL instanced lumps (flat-shaded
// squashed icosahedra, #e6dddb), not point sprites: at the spread's spacing the lumps overlap in
// 3D and read as one crumbly continuous snow lip with the sun shaping each facet, where sprites
// of this size read as two beaded dotted rows (and a sprite's faded edge blended to black).
function buildRim(path) {
  const { pts, straight } = path;
  const sub = pts.slice(Math.max(0, straight - 3));
  // arc length along the straight piece for the even spread
  const cum = [0];
  for (let i = 1; i < sub.length; i++) cum.push(cum[i - 1] + sub[i].distanceTo(sub[i - 1]));
  const at = u => {
    const d = u * cum[cum.length - 1];
    let i = 1;
    while (i < cum.length - 1 && cum[i] < d) i++;
    const t = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
    return [sub[i - 1].x + (sub[i].x - sub[i - 1].x) * t, sub[i - 1].z + (sub[i].z - sub[i - 1].z) * t,
      sub[i].x - sub[i - 1].x, sub[i].z - sub[i - 1].z];
  };
  const rng = makeRng(5600);
  // #e6dddb is the spec's lump colour, but on the ridge only the side facets show at map
  // distance and they render a shade under the field snow; a whiter albedo (#f5f1ee, the
  // original's lip reads whiter than the snow around it) keeps the lip bright
  const mkMat = () => {
    const m = new THREE.MeshStandardMaterial({
      color: 0xf5f1ee, roughness: 1, metalness: 0, flatShading: true,
      transparent: true, opacity: 0,
    });
    m.userData.nofill = true; // the sun and the sky shape the lumps, like the furrow band
    return m;
  };
  const mat = mkMat();
  const base = new THREE.IcosahedronGeometry(1, 0);
  const mk = (n, lo, hi, sizeLo, sizeHi, nearBias, m) => {
    const mesh = new THREE.InstancedMesh(base, m, n);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    const P = new THREE.Vector3(), S = new THREE.Vector3();
    for (let j = 0; j < n; j++) {
      const u = nearBias ? Math.pow(rng.next(), 1.6) : rng.next();
      const side = rng.next() < 0.5 ? -1 : 1;
      const lat = side * (lo + (hi - lo) * rng.next()) * HW_STRAIGHT;
      const [x, z, dx, dz] = at(u);
      const tl = Math.hypot(dx, dz) || 1e-6;
      const r = sizeLo + (sizeHi - sizeLo) * rng.next() * rng.next();
      // the rim lumps sit ABOVE the furrow band (y 0.012): at r*0.3 the small ones hid under
      // the band and only the big lumps showed = a beaded row; the crumbs lie on the snow
      P.set(x - (dz / tl) * lat, nearBias ? r * 0.25 : 0.012 + r * 0.55, z + (dx / tl) * lat);
      // yaw only: every lump keeps its top facet up, so the sun lights them alike and the row
      // reads as one rope (free 3D rotation alternated lit and shaded facets = beaded row)
      E.set(0, rng.next() * Math.PI * 2, 0);
      Q.setFromEuler(E);
      S.set(r, r * (0.7 + 0.35 * rng.next()), r);
      M.compose(P, Q, S);
      mesh.setMatrixAt(j, M);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    return mesh;
  };
  // 5600 lumps at 0.93-1.17 of the half width, most of them small; 900 crumbs further out.
  // The crumbs are a shade smaller and flatter than the spec's 0.004-0.014: at f522 the camera
  // is ~2 m from the near ones and the spec size reads as scattered white balls on open snow
  const rim = mk(5600, 0.93, 1.17, 0.007, 0.023, false, mat);
  const crumbs = mk(900, 1.25, 3.0, 0.003, 0.010, true, mkMat());
  return { rim, crumbs };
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
  float lit = 1.0 - smoothstep(uShare - 0.03, uShare + 0.03, vS);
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
    const a0 = pts[Math.max(0, i - 1)], a1 = pts[Math.min(N - 1, i + 1)];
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

// ---- points (sparks): size in metres through the live focal, alpha from aS/uShare
const PT_VERT = (alphaExpr) => `
attribute float aS; attribute float aPhase; attribute float aSize;
uniform float uShare; uniform float uTime; uniform float uFocal; uniform float uEndZ;
varying float vA; varying vec3 vWPos;
void main() {
  vWPos = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float lit = 1.0 - smoothstep(uShare - 0.03, uShare + 0.03, aS);
  vA = lit * (${alphaExpr});
  gl_PointSize = uFocal * aSize / max(0.1, -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;
const PT_FRAG = `
uniform vec3 uColor; uniform float uEndZ; varying float vA; varying vec3 vWPos;
void main() {
  if (vWPos.z > uEndZ) discard;
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = (1.0 - smoothstep(0.25, 1.0, r)) * vA;
  if (a < 0.004) discard;
  gl_FragColor = vec4(uColor * a, 1.0);
}
`;

function pointCloud(positions, aS, aPhase, aSize, color, alphaExpr, order) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("aS", new THREE.Float32BufferAttribute(aS, 1));
  g.setAttribute("aPhase", new THREE.Float32BufferAttribute(aPhase, 1));
  g.setAttribute("aSize", new THREE.Float32BufferAttribute(aSize, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: PT_VERT(alphaExpr), fragmentShader: PT_FRAG,
    uniforms: {
      uShare: { value: 0 }, uTime: { value: 0 }, uFocal: { value: 1719 },
      uEndZ: { value: 28.4 },
      uColor: { value: new THREE.Color(...color) },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  pts.renderOrder = order;
  return pts;
}

// T18e: 2100 sparks close to the light. 78 of 100 at 0.02 + 0.20 r^1.3 from its middle, the
// others at 0.2 + 0.55 r^1.5, left and right, y 0.04; 12 of 100 of them bigger
function buildSparks(path) {
  const { pts } = path;
  const P = [], S = [], PH = [], SZ = [];
  const rng = makeRng(2100);
  for (let i = 0; i < 2100; i++) {
    const s = rng.next();
    const idx = Math.min(pts.length - 1, Math.round(s * (pts.length - 1)));
    const near = rng.next() < 0.78;
    const r = rng.next();
    const d = near ? 0.02 + 0.20 * Math.pow(r, 1.3) : 0.2 + 0.55 * Math.pow(r, 1.5);
    const a0 = pts[Math.max(0, idx - 1)], a1 = pts[Math.min(pts.length - 1, idx + 1)];
    let tx = a1.x - a0.x, tz = a1.z - a0.z;
    const tl = Math.hypot(tx, tz) || 1e-6;
    tx /= tl; tz /= tl;
    const side = rng.next() < 0.5 ? -1 : 1;
    const lat = side * d;
    P.push(pts[idx].x - tz * lat, 0.04, pts[idx].z + tx * lat);
    S.push(s);
    PH.push(rng.next() * Math.PI * 2);
    const big = rng.next() < 0.12;
    SZ.push(big ? 0.075 + 0.03 * rng.next() : 0.028 + 0.035 * rng.next());
  }
  return pointCloud(P, S, PH, SZ, [2.7, 1.9, 1.25],
    "0.45 + 0.55 * pow(max(0.0, sin(3.0 * uTime + aPhase)), 2.0)", 4);
}

// ---- T18e: the ten stars. Eight thin rays, four long and four short (0.65), over a round glow
// of 0.7 of the length; rgb(255 255 205) in the middle to rgb(240 225 130), added x (1.9 1.75
// 1.0); size and strength breathe 0.72 + 0.28 sin(0.45 f + phase)
const STAR_VERT = `
attribute float aFrom; attribute float aPhase; attribute float aSize;
uniform float uFrame; uniform float uFocal;
varying float vA;
void main() {
  float appear = smoothstep(0.0, 4.0, uFrame - aFrom);
  float fade = 1.0 - smoothstep(628.0, 634.0, uFrame);
  float breath = 0.72 + 0.28 * sin(0.45 * uFrame + aPhase);
  vA = appear * fade * breath;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = uFocal * aSize * breath / max(0.1, -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;
const STAR_FRAG = `
uniform vec3 uColor; varying float vA;
void main() {
  vec2 p = (gl_PointCoord - 0.5) * 2.0;
  float r = length(p);
  if (r > 1.0 || vA < 0.004) discard;
  float glow = exp(-r * 5.0);
  float rays = 0.0;
  for (int i = 0; i < 8; i++) {
    float ang = float(i) * 0.7853981634;
    float len = mod(float(i), 2.0) < 0.5 ? 1.0 : 0.65;
    vec2 d = vec2(cos(ang), sin(ang));
    float al = abs(dot(p, d)), pe = abs(dot(p, vec2(-d.y, d.x)));
    rays += exp(-pe * pe * 120.0) * exp(-al / len * 4.5);
  }
  vec3 c = mix(vec3(1.0, 1.0, 0.80), vec3(0.94, 0.88, 0.51), smoothstep(0.0, 0.9, r));
  float a = (glow * 0.4 + exp(-r * 9.0) * 0.5 + rays * 0.8) * vA;
  if (a < 0.004) discard;
  gl_FragColor = vec4(uColor * c * a, 1.0);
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
    uniforms: { uFrame: { value: 0 }, uFocal: { value: 1719 }, uColor: { value: new THREE.Color(1.9, 1.75, 1.0) } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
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
        color: new THREE.Color(1.55, 1.38, 0.84),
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
  // T18e: the light in the furrow, three ribbons: core half width 0.045 (1 0.78 0.50) x1.6,
  // glow 0.12 (1 0.62 0.22) x1.3, wide glow 0.28 (1 0.50 0.17) x0.42; falling off as before
  const core = litRibbon(gpath, 0.045, 0.05, [1, 0.78, 0.50].map(c => c * 1.6), 0.7, 3);
  const glow = litRibbon(gpath, 0.12, 0.06, [1, 0.62, 0.22].map(c => c * 1.3), 3.2, 3);
  const wide = litRibbon(gpath, 0.28, 0.055, [1, 0.50, 0.17].map(c => c * 0.42), 1.7, 2);
  const sparks = buildSparks(gpath);
  const stars = buildStars();
  const { rim, crumbs } = buildRim(gpath);
  group.add(furrow, core, glow, wide, sparks, stars, rim, crumbs);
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
    // the rough rim: f519 to f539 only
    const win = smooth01((tf - 518.5) / 1.0) * (1 - smooth01((tf - 538.5) / 1.0));
    // the crumbs fade while the S15 hop passes close over them (f519-525: the original shows
    // smooth snow there, the crumbs only read from the map distance of S16 on)
    const cgain = 0.25 + 0.75 * smooth01((tf - 524) / 3);
    const rgain = 0.65 + 0.35 * smooth01((tf - 524) / 3);
    rim.material.opacity = win * rgain;
    rim.visible = win * rgain > 0.01;
    crumbs.material.opacity = win * cgain;
    crumbs.visible = win * cgain > 0.01;
    const share = trailShare(tf);
    const focal = (H / 2) / Math.tan((camera.fov * Math.PI) / 360);
    for (const m of [core, glow, wide]) {
      m.material.uniforms.uShare.value = share;
      m.material.uniforms.uEndZ.value = endZ;
    }
    sparks.material.uniforms.uShare.value = share;
    sparks.material.uniforms.uTime.value = tf / 30;
    sparks.material.uniforms.uFocal.value = focal;
    sparks.material.uniforms.uEndZ.value = endZ;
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