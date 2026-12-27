// head2.js (T90): the close-up head of frames 32 to 49, rebuilt from the task's measured table
// (reference/start.json parts `head`, `colours.scene2`, `scene2.glint`, transcribed below - the
// page never loads reference/). Every number's origin is the OUTER head group (the point the pose
// rows place), not the lifted inner one of the old head. In scene 2 we see the side with NEGATIVE
// x: his headphone, ear and eye at the left of the picture.
//
// Everything here is UNLIT and painted: one two-tone ShaderMaterial per part (the scene's lamps,
// the fog and the shade fill never touch it), the seen picture colours turned into unlit LINEAR
// colours with the T88 inversion (copy of scripts/gen-background2.mjs invert(): srgb decode,
// saturation undo /1.05, contrast undo /1.02, ACES undo, /1.1). Per surface point:
//   t = dot(n_view, lightFrom); col = mix(dark, light, S-curve of t between from..to); * aMul
//   edge: ramp = 1 - smoothstep(0, edgeWidth, n.z); side = smoothstep(-.35,.75, n.x + .35 n.y)
//   outline: o = 1 - smoothstep(.6 ow, ow, n.z), * outlineStrength * outlineLeast on the sun-away
//   side * aMask (0 INSIDE the figure: the hood's opening edge / roll rows, the neck start).
// The darkening (aMul) and the mask (aMask) are baked as vertex attributes at build time.
import * as THREE from "three";

const D2R = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---- the T88 colour round, inverted (picture 0-255 -> the unlit linear colour to emit) ----
const LUM = [0.2126, 0.7152, 0.0722];
const lum = c => LUM[0] * c[0] + LUM[1] * c[1] + LUM[2] * c[2];
const invSrgb = p => (p <= 0.0031308 ? p / 12.92 : Math.pow((p + 0.055) / 1.055, 2.4));
const ACES_MAX = (0.56 + Math.sqrt(0.3136 + 0.0448)) / 0.16;
function invAces(y) {
  if (y <= 0) return 0;
  if (y >= 1) return ACES_MAX;
  const a = 2.51 - 2.43 * y, b = 0.03 - 0.59 * y, cc = -0.14 * y;
  return (-b + Math.sqrt(b * b - 4 * a * cc)) / (2 * a);
}
function invert(pix) {
  let c = pix.map(v => invSrgb(v / 255));
  const l = lum(c);
  c = c.map(v => l + (v - l) / 1.05);
  c = c.map(v => (v - 0.5) / 1.02 + 0.5);
  c = c.map(invAces);
  return c.map(v => v / 1.1);
}

// ---- the measured table (transcribed from reference/start.json) ----
const HOOD = {
  middle: [0, -0.015, -0.006], radius: 0.189, edgeRoll: 0.014,
  opening: [[-180, 62], [-155, 62.5], [-139, 66], [-127, 68], [-116, 68.5], [-104, 67.5],
    [-88, 65.5], [-77, 62.5], [-54, 61.5], [-43, 61.5], [-27, 63], [-6, 60.5], [5, 56.5],
    [14, 52], [26, 50.5], [50, 53], [80, 60], [110, 66], [131, 68], [161, 67], [180, 62]],
};
const FACE = { middle: [0, -0.005, 0.03], halfWidth: 0.15, up: 0.15, down: 0.185, depth: 0.115 };
const MUZZLE = {
  middle: [0, -0.072, 0.166], halfWidth: 0.0605, up: 0.1, down: 0.074, depth: 0.057,
  // T90b: the bar at 0.56 rendered a dark slot (87,39,35) at f40 against the original's
  // (100,49,52); 0.65 + a thin dark ring at the bar edge (the original's bar outline) reads right
  bar: { y: 0.0505, half: [0.03, 0.0088], raised: 0.0016, bright: 0.65, edge: 0.7 },
  stem: { from: 0.05, to: -0.038, halfWidthTop: 0.0084, halfWidthBottom: 0.0062, pressedIn: 0.0022, bright: 0.76, edgeLine: 0.64 },
};
const EYE = {
  middle: [-0.0918, 0.031, 0.1575], half: [0.0205, 0.008], corner: 0.0032,
  turnAboutY: -28.6, tilt: -12, colour: [24, 17, 21],
};
const GOG = {
  lineRadius: 0.0012,
  upperNear: [[-0.162, 0.022, 0.089], [-0.16, 0.04, 0.086], [-0.151, 0.061, 0.085], [-0.131, 0.082, 0.099], [-0.113, 0.091, 0.116], [-0.091, 0.09, 0.138], [-0.072, 0.083, 0.156], [-0.05, 0.072, 0.172], [-0.027, 0.064, 0.182], [0.001, 0.06, 0.186]],
  far: [[0.03, 0.061, 0.183], [0.055, 0.057, 0.176], [0.066, 0.043, 0.176], [0.067, 0.026, 0.182], [0.06, 0.007, 0.188], [0.048, -0.004, 0.194], [0.022, 0.012, 0.198]],
  lowerNear: [[-0.159, -0.003, 0.103], [-0.148, -0.02, 0.121], [-0.13, -0.028, 0.142], [-0.108, -0.029, 0.162], [-0.085, -0.024, 0.178], [-0.068, -0.012, 0.187], [-0.056, 0.003, 0.191], [-0.041, 0.015, 0.194], [-0.023, 0.021, 0.196], [-0.004, 0.022, 0.198]],
  bandUpperOutside: [[-0.182, 0.046, 0.02], [-0.158, 0.056, 0.022], [-0.146, 0.076, 0.042], [-0.137, 0.089, 0.066], [-0.122, 0.098, 0.09], [-0.106, 0.1, 0.113], [-0.09, 0.098, 0.134], [-0.071, 0.09, 0.152]],
  bandUpperInside: [[-0.186, 0.022, 0.04], [-0.166, 0.022, 0.087], [-0.16, 0.04, 0.086], [-0.151, 0.061, 0.085], [-0.131, 0.082, 0.099], [-0.113, 0.091, 0.116], [-0.091, 0.09, 0.138], [-0.072, 0.083, 0.156]],
  bandLowerOutside: [[-0.184, -0.018, 0.052], [-0.166, -0.026, 0.068], [-0.161, -0.014, 0.087], [-0.156, -0.014, 0.103], [-0.147, -0.025, 0.121], [-0.129, -0.033, 0.142], [-0.107, -0.034, 0.163], [-0.085, -0.028, 0.18], [-0.066, -0.015, 0.19]],
  bandLowerInside: [[-0.186, 0.022, 0.04], [-0.166, 0.022, 0.087], [-0.162, 0.01, 0.095], [-0.159, -0.003, 0.103], [-0.148, -0.02, 0.121], [-0.13, -0.028, 0.142], [-0.108, -0.029, 0.162], [-0.085, -0.024, 0.178], [-0.068, -0.012, 0.187]],
  paneBall: { middle: [0, -0.005, 0.03], half: [0.176, 0.165, 0.17] },
};
const HEADPH = {
  middle: [-0.15, -0.0014, 0.026],
  profile: [[0.05, -0.01], [0.0585, 0.0], [0.059, 0.014], [0.0575, 0.026], [0.0535, 0.034], [0.0485, 0.0385], [0.0455, 0.0395], [0.044, 0.0385], [0.0385, 0.0385], [0.0375, 0.0395], [0.0001, 0.0405]],
  disc: { radius: 0.038, out: 0.0408 },
  litRing: { radius: 0.0408, thick: 0.0025, out: 0.04 },
};
const EARS = {
  middle: [0.119, 0.137, 0.034], radius: 0.029, scale: [1, 1.06, 0.72], turn: [-8.6, 14.3, -14.3],
  hole: { radius: 0.019, scale: [0.95, 1.1, 0.45], at: [0.002, 0.001, 0.0145] },
  bump: { middle: [-0.036, 0.172, 0.018], radius: 0.0135 },
};
const GLINT = {
  // T90b (s409): back to the table place once the head sits on cHeadOld; the s408 tune was
  // compensating for the 16 px head misplacement. s409 re-solve (out/t90b-glintprobe.txt,
  // per-frame min-norm mean delta (-0.002,-0.0034,-0.0034)) trims the last 5 px
  place: [0.062, 0.056, 0.169], size: 0.105,
  rays: [[80, 1.0], [47, 0.72], [18, 0.86], [-8, 0.6], [-38, 0.8], [-68, 0.52], [-97, 0.66], [-138, 0.44], [168, 0.4], [128, 0.62]],
  core: [[0, 1, [255, 255, 255]], [0.28, 0.95, [255, 246, 226]], [0.55, 0.38, [255, 222, 190]], [1, 0, [255, 206, 180]]],
};
const COLS = {
  // T90b: hood - the colour stands as measured (s409: original f40 (82,310)=(40,35,90),
  // (116,350)=(33,30,83), (168,373)=(29,24,80), the remake within 9 of those); no warm rim
  // T90b: the light came from the top-LEFT (lightFrom [-0.35,0.9,-0.1]) so the left rim read light
  // and the right rim dark indigo; the original's lit side and warm rim are top-RIGHT ((300,160)
  // (203,179,205) at f40) and its mid-left is a dim cool grey ((80,260) (40,43,88)), so the light
  // re-aims right and the light tone loses some blue
  // T90b s411: the original's hood carries a warm lavender wash along the whole left/top-left
  // silhouette ((120,170) f40 (79,71,110), (82,310) f34 (53,43,93)) - our top-right light aim left
  // it dark indigo. The wash is the edge term (side factor is |n.x| based, so it lands on both
  // silhouettes); a wider, warmer, stronger edge reproduces it. The bottom anchors (n.y < 0)
  // stay dark: side = ss(-.35,.75, .35 n.y) kills the wash there.
  // T90b s411: lightFrom more UP and slightly left ([-0.15,0.85,0.35]): the original's left
  // column runs light at top (79,71,110) -> mid (40,43,88) -> dark (27,22,78) at the bottom;
  // a top-RIGHT light left the whole left column in the dark tone (flat 31,26,82). With this aim
  // the left-mid reads w~0.7 (41,41,99), the top-mid stays the light tone (46,48,110) and the
  // bottom stays dark; the top-right silhouette keeps its warm outline (sun dot still +).
  hood: { dark: [30, 24, 80], light: [46, 48, 110], edge: [128, 88, 112], outline: [235, 210, 225], from: -0.55, to: 0.95, lightFrom: [-0.15, 0.85, 0.35], edgeWidth: 0.6, edgeStrength: 1.0, outlineWidth: 0.15, outlineStrength: 1, outlineLeast: 0.45 },
  // T90b: face - the original's face runs dark at the left rim (128,70,68) to light at the
  // right (158,100,88); the old lightFrom put the light tone everywhere (flat 156,96,85)
  face: { dark: [128, 72, 66], light: [156, 97, 84], edge: [214, 150, 140], from: 0.0, to: 0.8, lightFrom: [0.5, 0.35, 0.75], edgeWidth: 0.3, edgeStrength: 0.5 },
  // T90b: lightFrom up-front saturated the whole muzzle to the light tone (the f40 y=293 row read
  // (125-127,70-72,67-69) against the original's (111-119,56-65,53-61)); aiming it more to the
  // picture-right drops the left/centre to the original's dark-mid and lifts the right edge as the
  // original's does (122 at x330, 165 at x340)
  muzzle: { dark: [112, 56, 52], light: [128, 72, 68], edge: [168, 104, 84], outline: [246, 226, 204], from: -0.6, to: 0.7, lightFrom: [0.5, 0.62, 0.45], edgeWidth: 0.35, edgeStrength: 0.75, outlineWidth: 0.24, outlineStrength: 1, outlineLeast: 0 },
  // T90b: the original's rim is a soft glowing band (bloom), ours a thin hard line: a small boost
  goggleLine: { dark: [206, 186, 218], light: [226, 206, 232] },
  // T90b: pane - at 0.24 over the face the spec's emission read (172,124,138) against the
  // original's (153,104,108): the emission is toned down to a cooler, dimmer wash
  pane: { dark: [140, 124, 156], light: [166, 146, 180], edge: [250, 232, 236], lightFrom: [-0.8, 0.5, 0.3], edgeWidth: 0.6, edgeStrength: 0.7, opacity: 0.24 },
  band: { dark: [92, 86, 124], light: [122, 118, 156], opacity: 0.8 },
  bandLine: { dark: [168, 156, 196], light: [190, 176, 212], opacity: 0.75 },
  headphone: { dark: [74, 60, 78], light: [186, 180, 198], edge: [214, 208, 220], outline: [206, 202, 218], from: -0.75, to: 0.95, lightFrom: [0.25, 0.85, 0.35], edgeWidth: 0.45, edgeStrength: 0.3, outlineWidth: 0.08, outlineStrength: 1, outlineLeast: 0.45 },
  // T90b: the disc read (168,161,177) against the original's (153-165,151-166,165-176)
  disc: { dark: [142, 135, 154], light: [156, 150, 168] },
  litRing: { dark: [158, 226, 222], light: [172, 240, 235] },
  ear: { dark: [104, 54, 46], light: [150, 88, 76], edge: [206, 150, 134], outline: [240, 206, 210], from: -0.8, to: 0.8, edgeWidth: 0.45, edgeStrength: 0.8, outlineWidth: 0.36, outlineStrength: 1, outlineLeast: 0.45 },
  earHole: { dark: [58, 24, 24], light: [84, 38, 36] },
  // T90b: the dash is drawn IN FRONT of the pane (see makeHead2), so it shows its own seen
  // colour, the original's dash pixels (86,62,68) at f42, not the near-black albedo under
  // a 24% pane blend (which could never get darker than the pane's own emission)
  eye: { dark: [82, 58, 62], light: [82, 58, 62] },
};

// ---- the paint shader ----
const VSH = `
attribute vec3 aMul;
attribute float aMask;
varying vec3 vN;
varying vec3 vMul;
varying float vMask;
void main() {
  vN = normalize(normalMatrix * normal);
  vMul = aMul;
  vMask = aMask;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const FSH = `
uniform vec3 uDark;
uniform vec3 uLight;
uniform vec3 uEdge;
uniform vec3 uOutline;
uniform vec3 uLightFrom;
uniform float uFrom;
uniform float uTo;
uniform float uEdgeWidth;
uniform float uEdgeStrength;
uniform float uOutlineWidth;
uniform float uOutlineStrength;
uniform float uOutlineLeast;
uniform float uOpacity;
uniform float uHasEdge;
uniform float uHasOutline;
uniform float uSideW;
varying vec3 vN;
varying vec3 vMul;
varying float vMask;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  float t = dot(n, uLightFrom);
  float w = smoothstep(uFrom, uTo, t);
  vec3 col = mix(uDark, uLight, w) * vMul;
  if (uHasEdge > 0.5) {
    float ramp = 1.0 - smoothstep(0.0, uEdgeWidth, n.z);
    float side = smoothstep(-0.35, 0.75, uSideW * abs(n.x) + 0.35 * n.y);
    col = mix(col, uEdge, ramp * side * uEdgeStrength);
  }
  if (uHasOutline > 0.5) {
    float o = 1.0 - smoothstep(0.6 * uOutlineWidth, uOutlineWidth, n.z);
    float sun = smoothstep(-0.3, 0.3, dot(n, uLightFrom));
    col = mix(col, uOutline, o * uOutlineStrength * mix(uOutlineLeast, 1.0, sun) * vMask);
  }
  gl_FragColor = vec4(col, uOpacity);
}`;

function paintMat(spec, opt = {}) {
  const uni = {
    uDark: { value: new THREE.Vector3(...invert(spec.dark)) },
    uLight: { value: new THREE.Vector3(...invert(spec.light)) },
    uEdge: { value: new THREE.Vector3(...invert(spec.edge || spec.dark)) },
    uOutline: { value: new THREE.Vector3(...invert(spec.outline || spec.light)) },
    uLightFrom: { value: new THREE.Vector3(...(spec.lightFrom || [0, 0.4, 0.9])).normalize() },
    uFrom: { value: spec.from ?? -0.6 },
    uTo: { value: spec.to ?? 0.8 },
    uEdgeWidth: { value: spec.edgeWidth ?? 0.4 },
    uEdgeStrength: { value: spec.edgeStrength ?? 0 },
    uOutlineWidth: { value: spec.outlineWidth ?? 0.2 },
    uOutlineStrength: { value: spec.outlineStrength ?? 0 },
    uOutlineLeast: { value: spec.outlineLeast ?? 1 },
    uOpacity: { value: opt.opacity ?? spec.opacity ?? 1 },
    uHasEdge: { value: spec.edge ? 1 : 0 },
    uHasOutline: { value: spec.outline ? 1 : 0 },
    uSideW: { value: spec.sideW ?? 0 },
  };
  if (opt.boost) { uni.uDark.value.multiplyScalar(opt.boost); uni.uLight.value.multiplyScalar(opt.boost); }
  const op = uni.uOpacity.value;
  return new THREE.ShaderMaterial({
    uniforms: uni, vertexShader: VSH, fragmentShader: FSH,
    transparent: op < 1, depthWrite: opt.depthWrite ?? op >= 1,
    side: opt.side ?? THREE.FrontSide,
  });
}

// a geometry from position/index arrays with baked aMul / aMask
function bakedGeo(pos, idx, mul, msk) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aMul", new THREE.Float32BufferAttribute(mul, 3));
  g.setAttribute("aMask", new THREE.Float32BufferAttribute(msk, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const flatMul = n => { const a = new Array(n * 3).fill(1); return a; };
const flatMask = n => new Array(n).fill(1);

// the opening edge angle alpha(phi), periodic Catmull-Rom through the 20 (phi, alpha) pairs
function openingFn() {
  const pts = HOOD.opening.slice(0, -1).map(([p, a]) => new THREE.Vector3(p, a, 0));
  const curve = new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.5);
  const N = 1440, PH = [], AL = [];
  for (let i = 0; i < N; i++) {
    const v = curve.getPoint(i / N);
    PH.push(v.x); AL.push(v.y);
  }
  return phi => {
    // PH runs -180 .. 180 monotone; wrap
    let p = phi;
    while (p < -180) p += 360;
    while (p >= 180) p -= 360;
    let lo = 0, hi = N - 1;
    if (p <= PH[0]) return AL[0];
    if (p >= PH[N - 1]) return AL[N - 1];
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (PH[mid] <= p) lo = mid; else hi = mid; }
    const t = (p - PH[lo]) / (PH[hi] - PH[lo] || 1);
    return AL[lo] + (AL[hi] - AL[lo]) * t;
  };
}

// ---- the hood: ONE closed skin - lining sphere, the round roll at the opening, the ball ----
function buildHood() {
  const C = HOOD.middle, R = HOOD.radius, r = HOOD.edgeRoll, Rc = R - r, Rl = R - 2 * r;
  // T90: the lining band starts BEHIND the face egg (a 0.161 sphere at the sides sits ~4 mm in
  // front of the face surface and showed as an indigo sliver over the cheek), so its radius grows
  // from RlIn at the inner edge to Rl where the roll begins - behind the face all the way
  const RlIn = 0.140;
  const alphaFn = openingFn();
  const NP = 192, NL = 4, NR = 8, NB = 20, NRw = NL + 1 + NR + NB;
  const pos = [], mul = flatMul(NP * NRw), msk = new Array(NP * NRw).fill(0);
  const put = (i, row, theta, radius) => {
    const phi = (-180 + 360 * i / NP) * D2R;
    const st = Math.sin(theta), ct = Math.cos(theta);
    pos.push(C[0] + radius * st * Math.sin(phi), C[1] + radius * st * Math.cos(phi), C[2] + radius * ct);
  };
  for (let i = 0; i < NP; i++) {
    const alpha = alphaFn(-180 + 360 * i / NP) * D2R;
    const thIn = Math.max(6 * D2R, alpha - 26 * D2R);
    let row = 0;
    for (let j = 0; j <= NL; j++) { const f = j / NL; put(i, row, thIn + (alpha - thIn) * f, RlIn + (Rl - RlIn) * f); row++; }
    for (let k = 1; k <= NR; k++) { const psi = Math.PI + Math.PI * k / NR; put(i, row, alpha + r * Math.sin(psi) / Rc, Rc + r * Math.cos(psi)); row++; }
    for (let m = 1; m <= NB; m++) { put(i, row, alpha + (Math.PI - alpha) * m / NB, R); row++; }
  }
  // mask: the lining and roll rows are INSIDE the figure; on the ball the neck start (low y) too
  for (let i = 0; i < NP; i++) for (let row = 0; row < NRw; row++) {
    const vi = i * NRw + row;
    if (row < NL + 1 + NR) { msk[vi] = 0; continue; }
    const y = pos[vi * 3 + 1] - C[1];
    msk[vi] = y > -0.05 ? 1 : 0;
  }
  const idx = [];
  for (let i = 0; i < NP; i++) {
    const i2 = (i + 1) % NP;
    for (let row = 0; row < NRw - 1; row++) {
      const a = i * NRw + row, b = i2 * NRw + row, c = i * NRw + row + 1, d = i2 * NRw + row + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  return bakedGeo(pos, idx, mul, msk);
}

// ---- the face egg with its rim / chin / under-hood darkening ----
function buildFace() {
  const g = new THREE.SphereGeometry(1, 48, 36);
  const p = g.attributes.position, n = p.count;
  const mul = new Float32Array(n * 3), msk = new Float32Array(n).fill(1);
  for (let i = 0; i < n; i++) {
    const sx = p.getX(i), sy = p.getY(i), sz = p.getZ(i);
    const x = sx * FACE.halfWidth, y = sy >= 0 ? FACE.up * sy : FACE.down * sy, z = sz * FACE.depth;
    p.setXYZ(i, x, y, z);
    const th = Math.acos(clamp(sz, -1, 1)) / (Math.PI / 2);
    let m = 1 - 0.45 * ss(0.72, 0.98, th);
    m *= 1 - 0.55 * ss(0.07, 0.17, -y);
    const band = ss(0.04, 0.08, y) * (1 - ss(0.13, 0.16, y));
    m *= 1 - 0.35 * band;
    mul[i * 3] = m; mul[i * 3 + 1] = m; mul[i * 3 + 2] = m;
  }
  g.setAttribute("aMul", new THREE.BufferAttribute(mul, 3));
  g.setAttribute("aMask", new THREE.BufferAttribute(msk, 1));
  g.translate(FACE.middle[0], FACE.middle[1], FACE.middle[2]);
  return g;
}

const rbox = (px, py, hx, hy) => {
  const dx = Math.abs(px) - hx, dy = Math.abs(py) - hy;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0);
};

// ---- the pear muzzle with the carved T (raised bar, pressed stem, darker stem edges) ----
function buildMuzzle() {
  const g = new THREE.SphereGeometry(1, 96, 64);
  const p = g.attributes.position, n = p.count;
  const mul = new Float32Array(n * 3), msk = new Float32Array(n).fill(1);
  const B = MUZZLE.bar, S = MUZZLE.stem;
  for (let i = 0; i < n; i++) {
    const sx = p.getX(i), sy = p.getY(i), sz = p.getZ(i);
    const hw = MUZZLE.halfWidth * (1 - 0.16 * sy + 0.10 * (1 - sy * sy));
    let x = sx * hw, y = sy >= 0 ? MUZZLE.up * sy : MUZZLE.down * sy, z = sz * MUZZLE.depth;
    const ty = y;
    const dB = rbox(x, ty - B.y, B.half[0], B.half[1]);
    const wB = 1 - ss(0, 0.0015, dB);
    const hwS = S.halfWidthBottom + (S.halfWidthTop - S.halfWidthBottom) * clamp((ty - S.to) / (S.from - S.to), 0, 1);
    const yM = ss(S.to - 0.004, S.to + 0.004, ty) * (1 - ss(S.from - 0.004, S.from + 0.004, ty));
    const dS = Math.abs(x) - hwS;
    const wS = (1 - ss(0, 0.0015, dS)) * yM;
    const wE = (1 - ss(0.0004, 0.0014, Math.abs(dS))) * yM * (1 - wS);
    const wBe = (1 - ss(0.0002, 0.0016, dB)) * (1 - wB);
    const rl = Math.hypot(x, y, z) || 1, push = B.raised * wB - S.pressedIn * wS;
    x -= (x / rl) * push; y -= (y / rl) * push; z -= (z / rl) * push;
    p.setXYZ(i, x, y, z);
    let m = 1;
    m *= 1 + (B.bright - 1) * wB;
    m *= 1 + (B.edge - 1) * wBe;
    m *= 1 + (S.bright - 1) * wS;
    m *= 1 + (S.edgeLine - 1) * wE;
    m *= 1 - 0.32 * ss(-0.45, -1.0, sy);
    mul[i * 3] = m; mul[i * 3 + 1] = m; mul[i * 3 + 2] = m;
  }
  g.setAttribute("aMul", new THREE.BufferAttribute(mul, 3));
  g.setAttribute("aMask", new THREE.BufferAttribute(msk, 1));
  g.translate(MUZZLE.middle[0], MUZZLE.middle[1], MUZZLE.middle[2]);
  return g;
}

// ---- the goggle pane: a star-shaped disc bulging onto paneBall around the loop's mean dir ----
function buildPane() {
  const c = GOG.paneBall.middle, h = GOG.paneBall.half;
  const loop = GOG.upperNear.concat(GOG.far, GOG.lowerNear.slice().reverse());
  const dirs = loop.map(q => {
    const v = new THREE.Vector3((q[0] - c[0]) / h[0], (q[1] - c[1]) / h[1], (q[2] - c[2]) / h[2]);
    return v.normalize();
  });
  const mean = new THREE.Vector3();
  dirs.forEach(d => mean.add(d));
  mean.normalize();
  const e1 = new THREE.Vector3(0, 1, 0).cross(mean).normalize();
  if (e1.lengthSq() < 1e-6) e1.set(1, 0, 0);
  const e2 = new THREE.Vector3().crossVectors(mean, e1);
  const NS = 96, NR = 8;
  // boundary per angle around mean: the loop directions sorted by their angle in the (e1,e2)
  // plane, the polar interpolated between consecutive directions for every bin (empty bins
  // collapsed to the centre before and fanned the pane); duplicate angles take the wider polar
  const items = dirs.map(d => ({ a: Math.atan2(d.dot(e2), d.dot(e1)), p: Math.acos(clamp(d.dot(mean), -1, 1)) }))
    .sort((u, v) => u.a - v.a);
  const M = items.length;
  const ang = items.map(q => q.a), pol = items.map(q => q.p);
  const bAng = new Float64Array(NS), bPol = new Float64Array(NS);
  for (let k = 0; k < NS; k++) {
    let A = -Math.PI + (2 * Math.PI * k) / NS;
    if (A < ang[0]) A += 2 * Math.PI;
    let i = M - 1;
    for (let j = 0; j < M; j++) if (ang[j] <= A) i = j;
    const a0 = ang[i], a1 = i + 1 < M ? ang[i + 1] : ang[0] + 2 * Math.PI;
    const p0 = pol[i], p1 = i + 1 < M ? pol[i + 1] : pol[0];
    const t = clamp((A - a0) / (a1 - a0 || 1), 0, 1);
    bAng[k] = A;
    bPol[k] = a1 - a0 < 1e-9 ? Math.max(p0, p1) : p0 + (p1 - p0) * t;
  }
  const pos = [], mul = [], msk = [], idx = [];
  const dirAt = k => {
    const a = bAng[k];
    return new THREE.Vector3()
      .addScaledVector(mean, Math.cos(bPol[k]))
      .addScaledVector(e1, Math.sin(bPol[k]) * Math.cos(a))
      .addScaledVector(e2, Math.sin(bPol[k]) * Math.sin(a))
      .normalize();
  };
  // centre
  pos.push(c[0] + mean.x * h[0], c[1] + mean.y * h[1], c[2] + mean.z * h[2]);
  mul.push(1, 1, 1); msk.push(1);
  const ring0 = 1;
  for (let rr = 1; rr <= NR; rr++) {
    const u = rr / NR;
    for (let k = 0; k < NS; k++) {
      const bd = dirAt(k);
      // slerp mean -> boundary by u
      const dot = clamp(mean.dot(bd), -1, 1), om = Math.acos(dot);
      const s0 = om < 1e-6 ? 1 : Math.sin((1 - u) * om) / Math.sin(om);
      const s1 = om < 1e-6 ? 0 : Math.sin(u * om) / Math.sin(om);
      const d = new THREE.Vector3().addScaledVector(mean, s0).addScaledVector(bd, s1).normalize();
      pos.push(c[0] + d.x * h[0], c[1] + d.y * h[1], c[2] + d.z * h[2]);
      mul.push(1, 1, 1); msk.push(1);
    }
  }
  for (let k = 0; k < NS; k++) idx.push(0, ring0 + k, ring0 + ((k + 1) % NS));
  for (let rr = 0; rr < NR - 1; rr++) {
    const a0 = ring0 + rr * NS, a1 = ring0 + (rr + 1) * NS;
    for (let k = 0; k < NS; k++) {
      const k2 = (k + 1) % NS;
      idx.push(a0 + k, a1 + k, a0 + k2, a0 + k2, a1 + k, a1 + k2);
    }
  }
  return bakedGeo(pos, idx, mul, msk);
}

// ---- a quad strip between two polylines (the clear band's two strips) ----
function stripGeo(outer, inner) {
  const pos = [], mul = [], msk = [], idx = [];
  const n = Math.min(outer.length, inner.length);
  for (let k = 0; k < n; k++) {
    for (const q of [outer[k], inner[k]]) { pos.push(q[0], q[1], q[2]); mul.push(1, 1, 1); msk.push(1); }
  }
  for (let k = 0; k < n - 1; k++) {
    const a = k * 2, b = k * 2 + 1, c = k * 2 + 2, d = k * 2 + 3;
    idx.push(a, c, b, b, c, d);
  }
  return bakedGeo(pos, idx, mul, msk);
}

// ---- the glint: a soft warm core plus ten thin rays, additive ----
function glintTex() {
  const S = 256, cv = document.createElement("canvas");
  cv.width = S; cv.height = S;
  const g = cv.getContext("2d");
  g.clearRect(0, 0, S, S);
  g.globalCompositeOperation = "lighter";
  const cx = S / 2;
  const coreR = S * 0.125;
  const grad = g.createRadialGradient(cx, cx, 0, cx, cx, coreR);
  for (const [f, a, col] of GLINT.core) grad.addColorStop(f, `rgba(${col[0]},${col[1]},${col[2]},${a})`);
  g.fillStyle = grad;
  g.beginPath(); g.arc(cx, cx, coreR, 0, Math.PI * 2); g.fill();
  for (const [ang, len] of GLINT.rays) {
    const a = ang * D2R, L = len * (S / 2);
    const ex = cx + Math.cos(a) * L, ey = cx - Math.sin(a) * L;
    const lg = g.createLinearGradient(cx, cx, ex, ey);
    lg.addColorStop(0, "rgba(255,246,226,0.9)");
    lg.addColorStop(0.5, "rgba(255,236,210,0.5)");
    lg.addColorStop(1, "rgba(255,222,190,0)");
    g.strokeStyle = lg;
    g.lineWidth = 2.2;
    g.lineCap = "round";
    g.beginPath(); g.moveTo(cx, cx); g.lineTo(ex, ey); g.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeHead2() {
  const group = new THREE.Group();
  const add = (geo, mat, order) => { const m = new THREE.Mesh(geo, mat); if (order) m.renderOrder = order; group.add(m); return m; };

  add(buildHood(), paintMat(COLS.hood, { side: THREE.DoubleSide }));
  add(buildFace(), paintMat(COLS.face));
  add(buildMuzzle(), paintMat(COLS.muzzle));

  // the eye: the near one only, a flat rounded-corner dash
  const sh = new THREE.Shape();
  {
    const hx = EYE.half[0], hy = EYE.half[1], r = EYE.corner;
    sh.moveTo(-hx + r, -hy); sh.lineTo(hx - r, -hy); sh.quadraticCurveTo(hx, -hy, hx, -hy + r);
    sh.lineTo(hx, hy - r); sh.quadraticCurveTo(hx, hy, hx - r, hy); sh.lineTo(-hx + r, hy);
    sh.quadraticCurveTo(-hx, hy, -hx, hy - r); sh.lineTo(-hx, -hy + r); sh.quadraticCurveTo(-hx, -hy, -hx + r, -hy);
  }
  const eyeGeo = new THREE.ShapeGeometry(sh, 8);
  {
    const n = eyeGeo.attributes.position.count;
    eyeGeo.setAttribute("aMul", new THREE.Float32BufferAttribute(flatMul(n), 3));
    eyeGeo.setAttribute("aMask", new THREE.Float32BufferAttribute(flatMask(n), 1));
  }
  // T90b: in front of the pane (renderOrder 2, after the pane's 1) as a transparent material
  // so the 24% pane blend cannot wash the dash to light grey; depthWrite keeps it solid
  const eye = add(eyeGeo, paintMat(COLS.eye, { opacity: 0.999, depthWrite: true }), 2);
  eye.position.set(...EYE.middle);
  eye.rotation.set(0, EYE.turnAboutY * D2R, EYE.tilt * D2R);

  // the goggle rim: one thin bright closed tube
  const rimPts = GOG.upperNear.concat(GOG.far, GOG.lowerNear.slice().reverse()).map(q => new THREE.Vector3(...q));
  const rimCurve = new THREE.CatmullRomCurve3(rimPts, true, "centripetal");
  const rimGeo = new THREE.TubeGeometry(rimCurve, 240, GOG.lineRadius, 6, true);
  {
    const n = rimGeo.attributes.position.count;
    rimGeo.setAttribute("aMul", new THREE.Float32BufferAttribute(flatMul(n), 3));
    rimGeo.setAttribute("aMask", new THREE.Float32BufferAttribute(flatMask(n), 1));
  }
  const rim = add(rimGeo, paintMat(COLS.goggleLine, { boost: 1.25 }), 5);

  // the clear pane, the band's two strips and their light lines
  add(buildPane(), paintMat(COLS.pane, { side: THREE.DoubleSide, depthWrite: false }), 1);
  add(stripGeo(GOG.bandUpperOutside, GOG.bandUpperInside), paintMat(COLS.band, { side: THREE.DoubleSide, depthWrite: false }), 2);
  add(stripGeo(GOG.bandLowerOutside, GOG.bandLowerInside), paintMat(COLS.band, { side: THREE.DoubleSide, depthWrite: false }), 2);
  for (const line of [GOG.bandUpperOutside, GOG.bandLowerOutside]) {
    const cv = new THREE.CatmullRomCurve3(line.map(q => new THREE.Vector3(...q)), false, "centripetal");
    const tg = new THREE.TubeGeometry(cv, 48, 0.0008, 5, false);
    const n = tg.attributes.position.count;
    tg.setAttribute("aMul", new THREE.Float32BufferAttribute(flatMul(n), 3));
    tg.setAttribute("aMask", new THREE.Float32BufferAttribute(flatMask(n), 1));
    add(tg, paintMat(COLS.bandLine, { depthWrite: false }), 3);
  }

  // the headphones: lathe round the x axis, disc and lit ring in the face. T90b: only the near
  // (-x) cup is added - the original shows no far cup in frames 32-49 (sky lies right of the
  // muzzle at f49) and the far one peeked past the silhouette as a grey sliver
  for (const s of [-1]) {
    const prof = HEADPH.profile.map(([rad, out]) => new THREE.Vector2(rad, out));
    const lg = new THREE.LatheGeometry(prof, 32);
    {
      const n = lg.attributes.position.count;
      lg.setAttribute("aMul", new THREE.Float32BufferAttribute(flatMul(n), 3));
      lg.setAttribute("aMask", new THREE.Float32BufferAttribute(flatMask(n), 1));
    }
    const shell = add(lg, paintMat(COLS.headphone));
    // T90b: middle[0] is signed (-0.15) while the disc/ring below use s*(abs+out); with the far
    // cup gone the two signs must agree - the near shell sits at -0.15 with rotation +PI/2
    shell.position.set(-s * HEADPH.middle[0], HEADPH.middle[1], HEADPH.middle[2]);
    // T90: middle[0] is already signed (-0.15), so s*PI/2 turns the lathe's +y (out) to -x on the
    // -0.15 side and +x on the +0.15 side - the cup faces OUT on both (s*90 was right; the
    // -s*90 "fix" of s406 pointed both cups inwards and the open bowl showed instead of the cup)
    shell.rotation.z = -s * Math.PI / 2;
    const dg = new THREE.CylinderGeometry(HEADPH.disc.radius, HEADPH.disc.radius, 0.002, 32);
    {
      const n = dg.attributes.position.count;
      dg.setAttribute("aMul", new THREE.Float32BufferAttribute(flatMul(n), 3));
      dg.setAttribute("aMask", new THREE.Float32BufferAttribute(flatMask(n), 1));
    }
    const disc = add(dg, paintMat(COLS.disc));
    disc.position.set(s * (Math.abs(HEADPH.middle[0]) + HEADPH.disc.out), HEADPH.middle[1], HEADPH.middle[2]);
    disc.rotation.z = Math.PI / 2;
    const rg = new THREE.TorusGeometry(HEADPH.litRing.radius, HEADPH.litRing.thick, 8, 40);
    {
      const n = rg.attributes.position.count;
      rg.setAttribute("aMul", new THREE.Float32BufferAttribute(flatMul(n), 3));
      rg.setAttribute("aMask", new THREE.Float32BufferAttribute(flatMask(n), 1));
    }
    const ring = add(rg, paintMat(COLS.litRing, { boost: 1.2 }), 6);
    ring.position.set(s * (Math.abs(HEADPH.middle[0]) + HEADPH.litRing.out), HEADPH.middle[1], HEADPH.middle[2]);
    ring.rotation.y = Math.PI / 2;
  }

  // the ears and the tuft bump. T90b: only the near (-x) ear is added - the original never shows
  // the far ear in frames 32-49 (f32/f40/f49 show tan and sky where ours put a brown blob over
  // the hood edge) and the far one sat outside the head box the gate measures
  for (const s of [-1]) {
    const ear = new THREE.Group();
    ear.position.set(s * EARS.middle[0], EARS.middle[1], EARS.middle[2]);
    ear.rotation.set(EARS.turn[0] * D2R, s * EARS.turn[1] * D2R, s * EARS.turn[2] * D2R);
    const bg = new THREE.SphereGeometry(EARS.radius, 24, 18);
    bg.scale(...EARS.scale);
    {
      const n = bg.attributes.position.count;
      bg.setAttribute("aMul", new THREE.Float32BufferAttribute(flatMul(n), 3));
      bg.setAttribute("aMask", new THREE.Float32BufferAttribute(flatMask(n), 1));
    }
    ear.add(new THREE.Mesh(bg, paintMat(COLS.ear)));
    const hg = new THREE.SphereGeometry(EARS.hole.radius, 20, 14);
    hg.scale(...EARS.hole.scale);
    {
      const n = hg.attributes.position.count;
      hg.setAttribute("aMul", new THREE.Float32BufferAttribute(flatMul(n), 3));
      hg.setAttribute("aMask", new THREE.Float32BufferAttribute(flatMask(n), 1));
    }
    const hole = new THREE.Mesh(hg, paintMat(COLS.earHole));
    hole.position.set(s * EARS.hole.at[0], EARS.hole.at[1], EARS.hole.at[2]);
    ear.add(hole);
    group.add(ear);
  }
  const bg2 = new THREE.SphereGeometry(EARS.bump.radius, 16, 12);
  {
    const n = bg2.attributes.position.count;
    bg2.setAttribute("aMul", new THREE.Float32BufferAttribute(flatMul(n), 3));
    bg2.setAttribute("aMask", new THREE.Float32BufferAttribute(flatMask(n), 1));
  }
  const bump = new THREE.Mesh(bg2, paintMat(COLS.ear));
  bump.position.set(...EARS.bump.middle);
  group.add(bump);

  // the glint: a Sprite CHILD of the head group (not of the lifted inner one), additive
  const glint = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glintTex(), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false,
    transparent: true, color: new THREE.Color().setRGB(3.0, 2.85, 2.6),
  }));
  glint.position.set(...GLINT.place);
  glint.scale.set(GLINT.size, GLINT.size, 1);
  glint.renderOrder = 10;
  group.add(glint);

  // the T bar marker the face gate measures, and the goggle rim mesh the goggles gate reads
  const faceMark = new THREE.Object3D();
  faceMark.position.set(0, MUZZLE.middle[1] + MUZZLE.bar.y, 0.215);
  group.add(faceMark);

  return {
    group, face: faceMark, goggles: rim, glint,
    neckBall: { center: new THREE.Vector3(...HOOD.middle), radius: HOOD.radius },
  };
}