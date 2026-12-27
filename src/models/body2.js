// body2.js (T91): the finer body of frames 0 to 49, rebuilt from the task's measured table
// (reference/start.json parts `body`, `colours`, transcribed below - the page never loads
// reference/). This first part (T91a) owns the unlit paint scaffold (the T88 colour round
// inverted, copied from head2.js so every later part reuses it) and the new board.
//
// The paint recipe (T90 point 3): every part is UNLIT and painted; one two-tone ShaderMaterial
// per part; the seen picture colours turned into unlit LINEAR colours with the T88 inversion
// (srgb decode, saturation undo /1.05, contrast undo /1.02, ACES undo, /1.1). Per surface point:
//   t = dot(n_view, lightFrom); col = mix(dark, light, S-curve of t between from..to); * aMul
//   edge / outline as in head2.js (aMul and aMask baked at build time).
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
export function invert(pix) {
  let c = pix.map(v => invSrgb(v / 255));
  const l = lum(c);
  c = c.map(v => l + (v - l) / 1.05);
  c = c.map(v => (v - 0.5) / 1.02 + 0.5);
  c = c.map(invAces);
  return c.map(v => v / 1.1);
}

// ---- the paint shader (copied from head2.js so the body parts paint identically) ----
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

export function paintMat(spec, opt = {}) {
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
export function bakedGeo(pos, idx, mul, msk) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aMul", new THREE.Float32BufferAttribute(mul, 3));
  g.setAttribute("aMask", new THREE.Float32BufferAttribute(msk, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
export const flatMul = n => new Array(n * 3).fill(1);
export const flatMask = n => new Array(n).fill(1);

// ---------------------------------------------------------------- the board (T91 part 5)
const BOARD = {
  halfLength: 0.44, tipRise: 0.082, flatTo: 0.25, power: 1.6, scene1FrontTipRise: 0.018,
  top: 0.047, thick: 0.0125, lowerStripeThicker: 1.5,
  edgeStripes: [[1, 0.38, "dark"], [0.38, -0.3, "cream"], [-0.3, -1, "darkest"]],
  flowerScene2: [[0.268, -0.012, 0.026]],
  flowersScene1: [[0.335, -0.052, 0.024], [0.33, 0.05, 0.026], [0.372, 0.074, 0.013], [0.36, 0.002, 0.009], [0.366, -0.08, 0.01]],
};
const DECK2 = {
  toRight: [[0.27, [226, 172, 168]], [0.4, [160, 84, 122]]],
  toLeft: [[0.27, [104, 16, 48]], [0.43, [160, 88, 112]]],
  under: [[0.32, [66, 0, 27]], [0.44, [128, 30, 62]]],
  stripes: { dark: [114, 6, 38], cream: [[0.36, [176, 112, 94]], [0.43, [240, 212, 206]]], darkest: [84, 0, 33] },
  flower: [250, 232, 228],
};
const DECK1 = {
  across: [[0.8, [97, 0, 27]], [1, [112, 24, 58]]],
  middleStripe: [150, 84, 92],
  flower: [250, 232, 228],
};

// the outline from above stays the old board's
function halfWidth(x) {
  const ax = Math.abs(x);
  if (ax <= 0.312) return 0.114 + 0.019 * (ax / 0.312) ** 2;
  const u = Math.min(1, (ax - 0.312) / 0.128);
  return 0.133 * Math.max(0, 1 - u ** 2.9) ** 0.66;
}
// flat to flatTo, then the tips rise; in scene 1 the FRONT (+x) tip rises only scene1FrontTipRise
function boardRise(x, frontRise) {
  const ax = Math.abs(x);
  if (ax <= BOARD.flatTo) return 0;
  const u = (ax - BOARD.flatTo) / (BOARD.halfLength - BOARD.flatTo);
  const rise = x > 0 && frontRise !== undefined ? frontRise : BOARD.tipRise;
  return rise * u ** BOARD.power;
}
// the cross-section: a rounded slab, 23 points (as the old board) so the rim strips land in groups
function sectionHalf(w, ht) {
  const pts = [];
  for (let i = 0; i < 8; i++) pts.push([-w * 0.86 + (1.72 * w * i) / 7, -ht]);
  pts.push([w * 0.97, -ht * 0.55], [w, 0], [w * 0.97, ht * 0.55]);
  for (let i = 0; i < 8; i++) pts.push([w * 0.86 - (1.72 * w * i) / 7, ht]);
  pts.push([-w * 0.97, ht * 0.55], [-w, 0], [-w * 0.97, -ht * 0.55]);
  pts.push(pts[0]);
  return pts;
}

// the board's canvas: deck gradient + flowers on top, underside below, the three stripes on the
// rim bands. u runs along the board (-0.44..0.44 -> 0..512), v around the section (j/22 -> 0..256).
function boardTex(scene1) {
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 256;
  const cx = cv.getContext("2d");
  const px = x => (x + 0.44) / 0.88 * 512;
  const lerpStops = (stops, t) => {
    if (t <= stops[0][0]) return stops[0][1];
    for (let i = 1; i < stops.length; i++) {
      if (t <= stops[i][0]) {
        const f = (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]);
        return stops[i - 1][1].map((v, k) => v + (stops[i][1][k] - v) * f);
      }
    }
    return stops[stops.length - 1][1];
  };
  const deck = x => {
    const ax = Math.abs(x);
    if (scene1) {
      // dark crimson across the board
      const c = lerpStops(DECK1.across, ax / 0.44 * 0.2 + 0.8);
      return c;
    }
    return x >= 0 ? lerpStops(DECK2.toRight, ax) : lerpStops(DECK2.toLeft, ax);
  };
  // top (deck) band v 11/22..18/22 and bottom (under) band v 0..7/22, drawn column by column
  const topY = (11 / 22) * 256, topH = (7 / 22) * 256;
  const botH = (7 / 22) * 256;
  for (let i = 0; i < 512; i++) {
    const x = (i / 512) * 0.88 - 0.44;
    const dc = deck(x);
    cx.fillStyle = `rgb(${dc[0] | 0},${dc[1] | 0},${dc[2] | 0})`;
    cx.fillRect(i, topY, 1, topH);
    const uc = scene1 ? deck(x) : lerpStops(DECK2.under, Math.abs(x));
    cx.fillStyle = `rgb(${uc[0] | 0},${uc[1] | 0},${uc[2] | 0})`;
    cx.fillRect(i, 0, 1, botH);
  }
  // the rim bands (right v 8/22..10/22, left v 19/22..21/22): three stripes stacked in v, the
  // lower (darkest) 1.5x as thick in the middle part of the board
  const rimBand = (v0, v1) => {
    const y0 = v0 * 256, h = (v1 - v0) * 256;
    // within the band, the rim's own position runs bottom(v0)..top(v1); stripes by fraction
    const dark = DECK2.stripes.dark, dk = DECK2.stripes.darkest;
    const creamStops = DECK2.stripes.cream;
    for (let i = 0; i < 512; i++) {
      const mid = Math.abs((i / 512) * 0.88 - 0.44) < 0.25;
      const lowK = mid ? BOARD.lowerStripeThicker : 1;
      // fractions of the band height: darkest (bottom) then cream then dark (top)
      const fLow = 0.3 * lowK / (1 + 0.3 * (lowK - 1));
      const fCream = 0.68 / (1 + 0.3 * (lowK - 1));
      const yLow = y0 + h * (1 - fLow);
      cx.fillStyle = `rgb(${dk[0]},${dk[1]},${dk[2]})`;
      cx.fillRect(i, yLow, 1, y0 + h - yLow);
      const cc = lerpStops(creamStops, Math.abs((i / 512) * 0.88 - 0.44));
      cx.fillStyle = `rgb(${cc[0] | 0},${cc[1] | 0},${cc[2] | 0})`;
      const yCr = yLow - h * fCream;
      cx.fillRect(i, yCr, 1, yLow - yCr);
      cx.fillStyle = `rgb(${dark[0]},${dark[1]},${dark[2]})`;
      cx.fillRect(i, y0, 1, yCr - y0);
    }
  };
  rimBand(8 / 22, 10 / 22);
  rimBand(19 / 22, 21 / 22);
  // the flowers: six white petals each
  const petal = (X, Z, r) => {
    cx.save(); cx.translate(px(X), topY + (0.1161 - Z) * (topH / (1.72 * 0.1161)));
    cx.scale((512 / 0.88) * r, (topH / (1.72 * 0.1161)) * r);
    cx.fillStyle = `rgb(${DECK2.flower[0]},${DECK2.flower[1]},${DECK2.flower[2]})`;
    for (let k = 0; k < 6; k++) {
      cx.save(); cx.rotate((k / 6) * Math.PI * 2);
      cx.beginPath(); cx.moveTo(0, 0);
      cx.bezierCurveTo(0.32, -0.32, 0.82, -0.26, 1.0, 0);
      cx.bezierCurveTo(0.82, 0.26, 0.32, 0.32, 0, 0);
      cx.closePath(); cx.fill(); cx.restore();
    }
    cx.restore();
  };
  for (const [X, Z, r] of (scene1 ? BOARD.flowersScene1 : BOARD.flowerScene2)) petal(X, Z, r);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.flipY = false;
  return tex;
}

// the new board: one lofted slab (as the old) with the new rise and thickness, a single canvas
// material. Returns a group with .mesh; the deck's top sits at BOARD.top so the boots stay put.
export function makeBoard2(scene1) {
  const group = new THREE.Group();
  const N = 110, M = 23;
  const frontRise = scene1 ? BOARD.scene1FrontTipRise : undefined;
  const pos = [], uv = [], idx = [];
  const ht = BOARD.thick / 2;
  for (let i = 0; i <= N; i++) {
    const th = -Math.PI / 2 + (Math.PI * i) / N;
    const x = BOARD.halfLength * Math.sin(th);
    const w = halfWidth(x);
    const h = ht * (w < 0.03 ? 0.25 + 0.75 * (w / 0.03) : 1);
    const sec = sectionHalf(w, h);
    const y0 = boardRise(x, frontRise);
    for (let j = 0; j < M; j++) {
      pos.push(x, y0 + sec[j][1], sec[j][0]);
      uv.push((x + 0.44) / 0.88, j / 22);
    }
  }
  for (let j = 0; j < 22; j++) for (let i = 0; i < N; i++) {
    const p = i * M + j, q = i * M + j + 1, r = (i + 1) * M + j, t = (i + 1) * M + j + 1;
    idx.push(p, r, q, q, r, t);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const nrm = g.getAttribute("normal");
  for (let i = 0; i <= N; i++) {
    const a = i * M, b = a + 22;
    const nx = (nrm.getX(a) + nrm.getX(b)) / 2, ny = (nrm.getY(a) + nrm.getY(b)) / 2, nz = (nrm.getZ(a) + nrm.getZ(b)) / 2;
    nrm.setXYZ(a, nx, ny, nz); nrm.setXYZ(b, nx, ny, nz);
  }
  // the deck's top must sit at BOARD.top: the slab's centreline (y0 at the flat part is 0, +h) so
  // shift so that top = y0 + h = BOARD.top -> mesh y = BOARD.top - ht
  const mat = new THREE.MeshBasicMaterial({ map: boardTex(scene1) });
  const m = new THREE.Mesh(g, mat);
  m.position.y = BOARD.top - ht;
  group.add(m);
  group.userData.mesh = m;
  return group;
}
