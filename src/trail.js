// T16: the closing map's carved trail and its fairy lights. The 181 measured pixels of the
// groove (src/trailPath.js, read off reference/map.json) are unprojected once onto the snow
// plane with the resting S17 camera; from there the groove is ordinary world geometry (a
// ribbon with two ruts, raised berms and crumbly edges) that S15 516-525, S16 and S17 all see.
// On top of it: an additive lit ribbon that runs down the path on the measured trailLight
// schedule, warm bulbs and glitter as points, and the eight map names at their measured
// pixel boxes. Everything is a pure function of time: the randomness is seeded at build time,
// the animation is uniforms (uShare/uTime) written from t every frame.
import * as THREE from "three";
import { TRAIL_PX } from "./trailPath.js";
import { makeRng } from "./rng.js";
import { FONT_NAME } from "./text.js";

const W = 720, H = 1280;
// the resting map camera (S17, and where S16 ends): pos/look/fov from src/shots/s17.js
const CAM_POS = [0, 22.15, 26.5], CAM_LOOK = [0, 12.83, 22.88], CAM_FOV = 40.85;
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
function buildPath() {
  const cam = new THREE.PerspectiveCamera(CAM_FOV, W / H, 0.1, 600);
  cam.position.set(...CAM_POS);
  cam.up.set(0, 1, 0);
  cam.lookAt(...CAM_LOOK);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3();
  const pts = TRAIL_PX.map(([px, py]) => {
    v.set((px / W) * 2 - 1, 1 - (py / H) * 2, 0.5).unproject(cam).sub(cam.position).normalize();
    const t = -cam.position.y / v.y;
    return new THREE.Vector3(cam.position.x + v.x * t, 0, cam.position.z + v.z * t);
  });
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
  // resample at ~0.1 m with the arc fraction kept per sample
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
  const total = out.reduce((s, p, i) => s + (i ? p.distanceTo(out[i - 1]) : 0), 0);
  return { pts: out, total };
}

// ---- cross-section of the groove (T15r1): the original's furrow at the low S16 cameras is a
// dark shadowed wall on the picture-left and a bright sunlit wall on the right with crumbly
// berms outside (reference 526); the sun stands at -x (screen-left at these cameras), so the
// wall whose normal faces +x (the -x side, lateral a > 0) is the unlit dark one. ~0.3 m wide
// (0.5 read as a fat pipe at 2 m; the old 0.115 m berms with +-0.05 crest noise read as white
// fins at f526). All heights >= 0 so nothing sinks under the opaque snow plane
const HALF_PROF = [
  [0.0, 0.012], [0.02, 0.008], [0.04, 0.01], [0.06, 0.02], [0.08, 0.034],
  [0.1, 0.045], [0.12, 0.04], [0.14, 0.028], [0.16, 0.012],
];
const PROF = [];
for (let i = HALF_PROF.length - 1; i > 0; i--) PROF.push([-HALF_PROF[i][0], HALF_PROF[i][1]]);
for (const [a, h] of HALF_PROF) PROF.push([a, h]);
// vertex colour per column: the ruts read a touch darker and bluer, the berms white snow
// vertex colors are MULTIPLIERS on the groove base, which is the field snow albedo (#ded5d7):
// the first pass used a white base at 1.08-1.3 and the groove read as a 48%-brighter white
// tube instead of a carved line. The ruts go blue-dark so the low sun shades them
function profColor(a) {
  // T15r1: asymmetric like the section - the unlit left wall (a > 0) a touch blue-dark, the
  // sunlit right shoulder (a < 0) a hair brighter than the field, berms at the field albedo.
  // The old symmetric blue-dark ruts read 22 L below the snow at map distance (the map gate
  // wants <= 12, the original's line is 6); the far mix in onBeforeCompile washes to field.
  if (a > 0.035) return [0.8, 0.83, 0.95]; // left wall: unlit, blue-dark
  if (a > -0.03) return [0.93, 0.94, 1.0]; // floor: in its own shade
  if (a > -0.11) return [1.04, 1.03, 1.0]; // right shoulder: sunlit
  return [1.0, 1.0, 1.02]; // berms: field snow
}

// the groove path continues past the last trail pixel straight along +z (T15r1): the original's
// furrow below the 2027 banner (f526-540) is a straight line parallel to the banner face, at a
// constant world x; the measured end tangent of the unprojected trail is diagonal at grazing
// angles and sent the extension curving off to the right (furrow miss at f530/f534)
function extendPath(path, len) {
  const pts = path.pts.map(p => p.clone());
  const b = pts[pts.length - 1];
  for (let d = 0.1; d <= len; d += 0.1) pts.push(new THREE.Vector3(b.x, 0, b.z + d));
  return { pts, total: path.total + len };
}

function buildGroove(path) {
  const { pts } = path;
  const N = pts.length, C = PROF.length;
  const rng = makeRng(1616);
  // crumbly edges as CORRELATED noise (T15f session 105): control points every CTRL samples
  // (0.8 m), smoothstep-interpolated. The old per-sample independent jitter made the berm
  // crests a 10 cm sawtooth; at the S15 point-blank views (511-525) the crests read as a row
  // of white fins in the snow. Correlated noise keeps the crumbly banks at map distance and a
  // soft edge up close.
  const CTRL = 8;
  const tabL = [], tabB = [];
  for (let i = 0; i <= Math.ceil(N / CTRL) + 1; i++) {
    tabL.push((rng.next() - 0.5) * 0.022);
    tabB.push((rng.next() - 0.5) * 0.016);
  }
  const noiseAt = (tab, i) => {
    const x = i / CTRL, i0 = Math.floor(x), f = x - i0, s = f * f * (3 - 2 * f);
    return tab[i0] * (1 - s) + tab[i0 + 1] * s;
  };
  const pos = new Float32Array(N * C * 3), col = new Float32Array(N * C * 3);
  const idx = [];
  for (let i = 0; i < N; i++) {
    const a0 = pts[Math.max(0, i - 1)], a1 = pts[Math.min(N - 1, i + 1)];
    let tx = a1.x - a0.x, tz = a1.z - a0.z;
    const tl = Math.hypot(tx, tz) || 1e-6;
    tx /= tl; tz /= tl;
    const px = -tz, pz = tx; // lateral
    // crumbly edges: smooth lateral shift (wavy banks) and smooth noise on the berm crests
    const lj = noiseAt(tabL, i);
    const bj = noiseAt(tabB, i);
    for (let c = 0; c < C; c++) {
      const [a0f, h0] = PROF[c];
      const wE = Math.min(1, Math.max(0, (Math.abs(a0f) - 0.08) / 0.08));
      const a = a0f + lj * wE;
      const h = h0 + (Math.abs(a0f) >= 0.12 ? bj : 0);
      const o = (i * C + c) * 3;
      pos[o] = pts[i].x + px * a;
      pos[o + 1] = h;
      pos[o + 2] = pts[i].z + pz * a;
      const [r, g, b] = profColor(a0f);
      col[o] = r; col[o + 1] = g; col[o + 2] = b;
    }
    // wound counter-clockwise seen from ABOVE (the map cameras look down on it): the other
    // winding made the whole groove a backface and culled it out of the picture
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
  // the groove is snow: no shade fill (T15d)
  const m = new THREE.MeshStandardMaterial({ color: "#ded5d7", vertexColors: true, roughness: 0.95, userData: { nofill: true } });
  // T15f: at map distance (vD 22-27 m) the rut/berm vertex colours read as the original's
  // carved line; at the S15 close views (518-525, vD < 8 m) the same colours read as a deep
  // blue wave, where the original's furrow is a smooth channel with a soft shade side. Mix
  // towards a soft grey-blue by view depth: surgical, the map look is untouched.
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vD;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvD = -mvPosition.z;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vD;")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.871, 0.835, 0.843), smoothstep(13.0, 20.0, vD) * 0.85);");
  };
  const mesh = new THREE.Mesh(g, m);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.frustumCulled = false;
  return mesh;
}

// ---- the additive lit ribbon (core + wide glow), lit where aS < uShare
const LIT_VERT = `
attribute float aS; attribute float aSide;
varying float vS; varying float vSide;
void main() { vS = aS; vSide = aSide; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const LIT_FRAG = `
uniform float uShare; uniform vec3 uColor; uniform float uFall;
varying float vS; varying float vSide;
void main() {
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
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return mesh;
}

// ---- points (bulbs, glitter): size in metres through the live focal, alpha from aS/uShare
const PT_VERT = (alphaExpr) => `
attribute float aS; attribute float aPhase; attribute float aSize;
uniform float uShare; uniform float uTime; uniform float uFocal;
varying float vA;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float lit = 1.0 - smoothstep(uShare - 0.03, uShare + 0.03, aS);
  vA = lit * (${alphaExpr});
  gl_PointSize = uFocal * aSize / max(0.1, -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;
const PT_FRAG = `
uniform vec3 uColor; varying float vA;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = (1.0 - smoothstep(0.25, 1.0, r)) * vA;
  if (a < 0.004) discard;
  gl_FragColor = vec4(uColor * a, 1.0);
}
`;
// the original's lit trail carries four-point star flares (reference 576-618): a round
// sprite cannot read as a star, so the star cloud uses its own cross-flare fragment
const STAR_FRAG = `
uniform vec3 uColor; varying float vA;
void main() {
  vec2 p = (gl_PointCoord - 0.5) * 2.0;
  float r = length(p);
  float core = exp(-r * 5.0);
  float flare = exp(-abs(p.x) * 9.0) * exp(-abs(p.y) * 2.2)
              + exp(-abs(p.y) * 9.0) * exp(-abs(p.x) * 2.2);
  float a = (core + 0.8 * flare) * vA;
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
      uColor: { value: new THREE.Color(...color) },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  pts.renderOrder = order;
  return pts;
}

function buildBulbs(path) {
  const { pts } = path;
  const P = [], S = [], PH = [], SZ = [];
  const rng = makeRng(4545);
  for (let i = 0; i < pts.length; i += 3) { // every ~0.3 m
    P.push(pts[i].x, 0.1, pts[i].z);
    S.push(i / (pts.length - 1));
    PH.push(rng.next() * Math.PI * 2);
    SZ.push(0.1 * (0.9 + 0.2 * rng.next()));
  }
  return pointCloud(P, S, PH, SZ, [2.8, 2.2, 1.5], "0.7 + 0.3 * sin(uTime * 6.0 + aPhase)", 4);
}

function buildStars(path) {
  const { pts } = path;
  const P = [], S = [], PH = [], SZ = [];
  const rng = makeRng(3131);
  for (let i = 0; i < 64; i++) {
    const s = rng.next();
    const idx = Math.min(pts.length - 1, Math.round(s * (pts.length - 1)));
    const a0 = pts[Math.max(0, idx - 1)], a1 = pts[Math.min(pts.length - 1, idx + 1)];
    let tx = a1.x - a0.x, tz = a1.z - a0.z;
    const tl = Math.hypot(tx, tz) || 1e-6;
    tx /= tl; tz /= tl;
    const lat = (rng.next() - 0.5) * 0.9;
    P.push(pts[idx].x - tz * lat, 0.12 + rng.next() * 0.1, pts[idx].z + tx * lat);
    S.push(s);
    PH.push(rng.next() * Math.PI * 2);
    SZ.push(0.22 + rng.next() * 0.1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("aS", new THREE.Float32BufferAttribute(S, 1));
  g.setAttribute("aPhase", new THREE.Float32BufferAttribute(PH, 1));
  g.setAttribute("aSize", new THREE.Float32BufferAttribute(SZ, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: PT_VERT("pow(max(0.0, sin(uTime * 2.2 + aPhase)), 6.0)"), fragmentShader: STAR_FRAG,
    uniforms: {
      uShare: { value: 0 }, uTime: { value: 0 }, uFocal: { value: 1719 },
      uColor: { value: new THREE.Color(3.2, 2.6, 1.8) },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const pts2 = new THREE.Points(g, mat);
  pts2.frustumCulled = false;
  pts2.renderOrder = 4;
  return pts2;
}

function buildGlitter(path) {
  const { pts } = path;
  const P = [], S = [], PH = [], SZ = [];
  const rng = makeRng(9090);
  for (let i = 0; i < 700; i++) {
    const s = rng.next();
    const idx = Math.min(pts.length - 1, Math.round(s * (pts.length - 1)));
    const a0 = pts[Math.max(0, idx - 1)], a1 = pts[Math.min(pts.length - 1, idx + 1)];
    let tx = a1.x - a0.x, tz = a1.z - a0.z;
    const tl = Math.hypot(tx, tz) || 1e-6;
    tx /= tl; tz /= tl;
    // lateral gaussian (sum of two uniforms), clamped to the berm width
    let lat = (rng.next() + rng.next() - 1) * 0.6;
    lat = Math.max(-0.8, Math.min(0.8, lat));
    const y = 0.03 + rng.next() * 0.15;
    P.push(pts[idx].x - tz * lat, y, pts[idx].z + tx * lat);
    S.push(s);
    PH.push(rng.next() * Math.PI * 2);
    const big = rng.next() < 0.08;
    SZ.push(big ? 0.09 : 0.02 + rng.next() * 0.03);
  }
  return pointCloud(P, S, PH, SZ, [2.0, 1.7, 1.35],
    "0.35 + 0.65 * pow(max(0.0, sin(uTime * 3.0 + aPhase)), 3.0)", 4);
}

// ---- the eight map names: a camera-facing plane standing 0.3 m above the snow on the ray
// through the measured box centre, sized so the ink lands exactly on the box
function labelTexture(text) {
  const cv = document.createElement("canvas");
  const g = cv.getContext("2d");
  g.font = `600 96px ${FONT_NAME}`;
  const w = Math.ceil(g.measureText(text).width) + 24;
  cv.width = w; cv.height = 160;
  const g2 = cv.getContext("2d");
  g2.font = `600 96px ${FONT_NAME}`;
  g2.textAlign = "center"; g2.textBaseline = "middle";
  g2.fillStyle = "#ffeed2";
  g2.fillText(text, cv.width / 2, cv.height / 2 + 4);
  // crop to the ink so the plane's ink fills the box
  const d = g2.getImageData(0, 0, cv.width, cv.height).data;
  let x1 = cv.width, y1 = cv.height, x2 = 0, y2 = 0;
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
    if (d[(y * cv.width + x) * 4 + 3] > 8) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
  }
  x1 = Math.max(0, x1 - 3); y1 = Math.max(0, y1 - 3);
  x2 = Math.min(cv.width, x2 + 4); y2 = Math.min(cv.height, y2 + 4);
  const out = document.createElement("canvas");
  out.width = x2 - x1; out.height = y2 - y1;
  out.getContext("2d").drawImage(cv, x1, y1, out.width, out.height, 0, 0, out.width, out.height);
  const tex = new THREE.CanvasTexture(out);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildLabels() {
  const cam = new THREE.PerspectiveCamera(CAM_FOV, W / H, 0.1, 600);
  cam.position.set(...CAM_POS);
  cam.up.set(0, 1, 0);
  cam.lookAt(...CAM_LOOK);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const focal = (H / 2) / Math.tan((CAM_FOV * Math.PI) / 360);
  const fwd = new THREE.Vector3(...CAM_LOOK).sub(new THREE.Vector3(...CAM_POS)).normalize();
  const v = new THREE.Vector3();
  const meshes = [];
  for (const L of LABELS) {
    const [bx1, by1, bx2, by2] = L.box;
    v.set(((bx1 + bx2) / 2 / W) * 2 - 1, 1 - ((by1 + by2) / 2 / H) * 2, 0.5).unproject(cam).sub(cam.position).normalize();
    const t = (0.3 - CAM_POS[1]) / v.y;
    const anchor = new THREE.Vector3(CAM_POS[0] + v.x * t, 0.3, CAM_POS[2] + v.z * t);
    const depth = anchor.distanceTo(cam.position);
    const worldH = ((by2 - by1) * depth) / focal, worldW = ((bx2 - bx1) * depth) / focal;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(worldW, worldH),
      new THREE.MeshBasicMaterial({
        map: labelTexture(L.text), transparent: true, opacity: 0,
        // warm over-drive: the original's names are pale gold (232,214,190), clearly warmer
        // and brighter than the snow they sit on; a neutral #ffeed2 washed out to grey
        // T15r1: warmer gold - the map gate reads the names' b at 618 (original 14, mine 9)
        color: new THREE.Color(2.1, 1.6, 0.72),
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

export function makeTrail() {
  const path = buildPath();
  const group = new THREE.Group();
  // T15r1: the furrow gate wants the groove to run on past the last measured trail pixel (the
  // 2027 banner) down to the lower edge of the picture at the low S16 cameras (f526-540, the
  // ground between the banner and the camera); at the resting map camera that stretch hides
  // behind the banner cloth and falls below the frame, so the original's rest view is unchanged.
  const gpath = extendPath(path, 3.4);
  const groove = buildGroove(gpath);
  // the original's lit trail is a thin bright core (~5 px at map depth) inside a warm halo,
  // not a fat white tube: narrow warm core, wide warm-yellow glow. T15r1: the old core was
  // over-driven to white (the map gate's glow reads it as b ~ 0) - core stays warm white, the
  // glow goes yellow-orange so rings beside the line are yellower than the snow (>= 3 b).
  const core = litRibbon(path, 0.045, 0.05, [1, 0.8, 0.52].map(c => c * 1.6), 0.7, 3);
  // T15r2: the glow at x1.7 additive over the bright snow clipped to a flat white rope;
  // the original's halo is a warm yellow that keeps its colour. x1.05 with a steeper fall
  // T29 s205: the gate's `wide` read 22 px at half brightness (original 8, cap 14) - the flat
  // fall 0.8 kept the halo bright out to 11 px. A steep fall keeps the thin bright half-max
  // (4-5 px) while rings 2-12 stay yellower than the snow (the glow floor is 3).
  // T29 s206: fall 3.4 left glow 1.9 (floor 3) at wide 14 (cap). `wide` is the L half-max width,
  // `glow` the b* of rings 2-12 over ring 32, so the lever that raises glow without widening L is
  // hue, not gain: a more yellow, slightly brighter glow (less blue, more green) keeps the same
  // thin bright core but makes rings 2-12 clearly yellower than the snow.
  const glow = litRibbon(path, 0.12, 0.06, [0.66, 0.66, 0.01].map(c => c * 2.1), 3.2, 3);
  // T29 s206: narrow bright glow keeps `wide` (the L half-max) thin but leaves rings 8-12 too
  // pale for the b* glow floor. A second, WIDE but DIM saturated-yellow ribbon adds b* out at
  // rings 8-12 (glow) without adding L at the peak, so `wide` stays narrow.
  const glow2 = litRibbon(path, 0.28, 0.055, [0.66, 0.66, 0.01].map(c => c * 0.3), 1.7, 2);
  const bulbs = buildBulbs(path);
  const glitter = buildGlitter(path);
  const stars = buildStars(path);
  group.add(groove, core, glow, glow2, bulbs, glitter, stars);
  group.visible = false;
  let labels = null;
  const labelGroup = new THREE.Group();
  group.add(labelGroup);

  function update(tf, camera) {
    // T15f: the original's S15 snow is smooth until the camera turns back along the course
    // (reference 511/516 are smooth snow with the hop spray, the furrow reads clearly at
    // 520-525); with the group on from 496 the berms stood at point-blank range in front of
    // the rider as white spikes (f498-502). The groove fades in over 517-521 so the smooth
    // stretch matches the original and the turn does not pop (session 105).
    group.visible = tf >= 507;
    if (!group.visible) return;
    groove.material.transparent = true;
    groove.material.opacity = smooth01((tf - 517) / 4);
    const share = trailShare(tf);
    const focal = (H / 2) / Math.tan((camera.fov * Math.PI) / 360);
    for (const m of [core, glow, glow2]) m.material.uniforms.uShare.value = share;
    for (const p of [bulbs, glitter, stars]) {
      p.material.uniforms.uShare.value = share;
      p.material.uniforms.uTime.value = tf / 30;
      p.material.uniforms.uFocal.value = focal;
    }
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