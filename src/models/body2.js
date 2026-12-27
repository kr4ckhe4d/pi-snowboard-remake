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
  // s413: the table's .0125 reads an 8 px rim at f40's scale, half the original's stack (the old
  // board's measured full thickness is .019 and the f40 rim measures 18-25 px); .019 it is, the
  // deck top staying at .047 so the boots do not move
  top: 0.047, thick: 0.019, lowerStripeThicker: 1.5,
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
// The colours in the tables are the SEEN picture colours, so every one goes through the T88
// inversion and back to sRGB for the canvas: the film round (exposure, ACES, contrast, sat,
// sRGB) then reproduces the table colour on the unlit material (s413: the raw picture colours
// read a shade bright and saturated).
const encSrgb = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
const pc = pix => invert(pix).map(v => Math.round(clamp(encSrgb(v), 0, 1) * 255));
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
    const dc = pc(deck(x));
    cx.fillStyle = `rgb(${dc[0]},${dc[1]},${dc[2]})`;
    cx.fillRect(i, topY, 1, topH);
    const uc = pc(scene1 ? deck(x) : lerpStops(DECK2.under, Math.abs(x)));
    cx.fillStyle = `rgb(${uc[0]},${uc[1]},${uc[2]})`;
    cx.fillRect(i, 0, 1, botH);
  }
  // the rim stripes. The spec's coordinate runs 1 at the deck junction to -1 at the underside
  // junction over the whole rounded side (j 7..11 on +z, j 18..22 on -z): dark on the top roll,
  // cream on the side wall, darkest on the bottom roll; the bottom roll 1.5x as thick in the
  // middle part (s413: measured on the original f40 tip - dark 3 px, cream 8 px, dark 2 px).
  const dark = pc(DECK2.stripes.dark), dk = pc(DECK2.stripes.darkest);
  const creamStops = DECK2.stripes.cream;
  const rimBand = (vTop, vBot, flip) => {
    // vTop = deck junction (c = 1), vBot = underside junction (c = -1); flip mirrors the -z side
    const y0 = vTop * 256, h = (vBot - vTop) * 256;
    // +z side: canvas y grows from the underside junction (v 7/22) up to the deck junction
    // (v 11/22), so c = 1 lands at y0 + h; -z side runs the other way round (v 18/22 deck to 1)
    const yC = c => (flip ? y0 + (1 - c) / 2 * h : y0 + (c + 1) / 2 * h);
    for (let i = 0; i < 512; i++) {
      const ax = Math.abs((i / 512) * 0.88 - 0.44);
      const mid = ax < 0.25;
      // the spec's breaks are the tip partition (dark .62, cream .68, darkest .70 of the c span
      // of 2); in the middle the darkest is 1.5x as thick and takes the extra from the other two
      const cD = mid ? 0.498 : 0.38, cL = mid ? 0.05 : -0.3;
      const band = (ca, cb, col) => {
        const y1 = yC(cb), y2 = yC(ca);
        cx.fillStyle = col;
        cx.fillRect(i, Math.min(y1, y2), 1, Math.abs(y1 - y2) + 0.5);
      };
      const cc = pc(lerpStops(creamStops, ax));
      band(cD, 1, `rgb(${dark[0]},${dark[1]},${dark[2]})`);
      band(cL, cD, `rgb(${cc[0]},${cc[1]},${cc[2]})`);
      band(-1, cL, `rgb(${dk[0]},${dk[1]},${dk[2]})`);
    }
  };
  rimBand(7 / 22, 11 / 22, false);
  rimBand(18 / 22, 22 / 22, true);
  // the flowers: six white petals each; the top band spans z +-0.86 w(x), so a flower's v place
  // and its radius in v follow the local half width (s413: the constant 0.1161 put the outer
  // flowers half a band off)
  const petal = (X, Z, r) => {
    const w = halfWidth(X);
    const yC = topY + (0.86 * w - Z) / (1.72 * w) * topH;
    cx.save(); cx.translate(px(X), yC);
    cx.scale((512 / 0.88) * r, (topH / (1.72 * w)) * r);
    const fc = pc(DECK2.flower);
    cx.fillStyle = `rgb(${fc[0]},${fc[1]},${fc[2]})`;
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

// ---------------------------------------------------------------- the jacket and the arms (T91b)
// The measured table (reference/start.json parts body.jacket / body.arm, transcribed) and the
// paint colours (colours.scene2 with the colours.scene1 overrides). Every surface point is painted
// by the scaffold above: the seen picture colours go through invert() and the film round puts them
// back on the unlit material (s413: the raw picture colours read a shade bright).
const JACKET = {
  profile: [
    [0.12, 0.172], [0.14, 0.1735], [0.151, 0.177], [0.1562, 0.183], [0.158, 0.19], [0.157, 0.199],
    [0.1545, 0.2045], [0.1518, 0.2075], [0.1516, 0.21], [0.1536, 0.2135], [0.156, 0.224],
    [0.159, 0.26], [0.157, 0.32], [0.151, 0.375], [0.137, 0.425], [0.114, 0.462], [0.088, 0.487],
    [0.06, 0.5],
  ],
  depth: 0.86,
  zip: {
    xAtY: [-0.0174, 0.177, 0.0947],
    barsFrom: 0.187, barsTo: 0.388, every: 0.0063, barHalf: [0.0056, 0.0021],
    seam: 0.0305,
    endBlock: { y: 0.1775, half: [0.0078, 0.0062] },
    // s415: the slider does NOT follow the ladder's linear y map - raising slider.y buries it
    // in the neck curve instead (two renders tried: +0.02 and +0.028 both moved the visible
    // body DOWN). s414's y puts the body top 5 px from the original on f36; keep it. Only the
    // ladder top was mine to fix: barsTo 0.404 put it 8 px high (4x crops, original 467)
    slider: { y: 0.458, half: [0.0098, 0.013] },
    puller: { y: 0.4215, halfHeight: 0.023, halfWidthTop: 0.007, halfWidthBottom: 0.0112, hole: [0.0076, 0.0052, -0.0135] },
  },
  pockets: [
    { pullerFrom: [-0.0875, 0.3515], pullerTo: [-0.1056, 0.3143], barsTo: [-0.1337, 0.2512] },
    { pullerFrom: [0.0525, 0.3372], pullerTo: [0.0683, 0.3021], barsTo: [0.1009, 0.2409] },
  ],
  pocketEvery: 0.0052, pocketBarHalf: [0.0034, 0.0016],
  furrow: 0.0016, furrowSigma: 0.0075,
};
const ARM = {
  // s415: radii x1.25 - on f36 the original's sleeve reads ~77 px thick across where mine
  // read ~53 (top silhouette 12-14 px too low, band tops 17 px too low); the mittens stay
  // (the build gate's mittHw is measured at f12 and is zero-tolerance)
  profile: [
    // s415: the sleeve end must end INSIDE the mitten egg (the old -0.128 end was fatter than
    // the egg and showed a hard rim 25 px before the cuff); the taper now sinks into the egg
    [0.02, -0.15], [0.03, -0.14], [0.042, -0.125], [0.0458, -0.11], [0.0438, -0.1025],
    [0.0423, -0.099], [0.0465, -0.0995], [0.049, -0.096], [0.0503, -0.089], [0.0495, -0.082],
    [0.052, -0.072], [0.055, -0.045], [0.058, -0.012], [0.0594, 0.02], [0.0588, 0.05],
    [0.0475, 0.075], [0.001, 0.085],
  ],
  mitten: { y: -0.145, half: [0.0325, 0.037, 0.0325] },
  // s414: the table's y [0.001, -0.0125] puts the rings INSIDE the jacket at the sheet frames
  // (measured on the original f36: the bands cross the visible sleeve 43 px and 31 px out along
  // the arm from the shoulder, 13-14 px apart); the rings sit that far out along the arm here
  // s415: width 0.0062 - the original's bands are 6-7 px fine at 1x, mine read 10
  stripes: { y: [-0.035, -0.0525], width: 0.0062, out: 0.0009 },
  shoulderShift: { left: [0.004, 0.026], right: [-0.01, 0.002] },
  reach: 0.145,
};
export { ARM };

const COLS2 = {
  jacket: { dark: [28, 25, 80], light: [43, 44, 112], edge: [97, 72, 104], outline: [226, 203, 224], from: -0.6, to: 0.95, lightFrom: [-0.35, 0.9, -0.05], edgeWidth: 0.4, edgeStrength: 0.7, outlineWidth: 0.16, outlineStrength: 1, outlineLeast: 0.4 },
  mitten: { dark: [32, 28, 92], light: [47, 47, 122], edge: [97, 72, 104], outline: [226, 203, 224], from: -0.6, to: 0.95, lightFrom: [-0.35, 0.9, -0.05], edgeWidth: 0.4, edgeStrength: 0.7, outlineWidth: 0.16, outlineStrength: 1, outlineLeast: 0.4 },
  stripes: { dark: [150, 140, 172], light: [228, 220, 234], edge: [246, 236, 242], from: -0.7, to: 0.6, lightFrom: [0.2, 0.6, 0.5], edgeWidth: 0.45, edgeStrength: 0.5 },
  metal: { dark: [104, 86, 100], light: [206, 196, 200], edge: [236, 226, 228], from: -0.6, to: 0.9, lightFrom: [-0.3, 0.8, 0.5], edgeWidth: 0.45, edgeStrength: 0.3 },
  metalBack: { dark: [66, 50, 74], light: [82, 64, 88] },
};
const COLS1 = {
  jacket: { dark: [16, 29, 84], light: [50, 46, 106], from: 0.45, to: 1.05, lightFrom: [-0.9, 0.15, 0.42], edgeStrength: 0.15, outlineStrength: 0.12 },
  mitten: { dark: [18, 29, 100], light: [44, 44, 134], from: 0.1, to: 1.0, lightFrom: [-0.5, 0.6, 0.62], edgeStrength: 0.15, outlineStrength: 0.12 },
  metal: { dark: [92, 78, 100], light: [226, 206, 214], from: 0.3, to: 1.05, lightFrom: [-0.9, 0.08, 0.42] },
};
// scene 1 replaces what it names, the rest stays (the task's colours.scene1 rule)
const colFor = (name, scene1) => (scene1 ? { ...COLS2[name], ...COLS1[name] } : COLS2[name]);

// linear interpolation over the profile table (radius, height)
function profR(P, y) {
  if (y <= P[0][1]) return P[0][0];
  for (let i = 1; i < P.length; i++) {
    if (y <= P[i][1]) {
      const t = (y - P[i - 1][1]) / (P[i][1] - P[i - 1][1]);
      return P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t;
    }
  }
  return P[P.length - 1][0];
}
const zipX = y => JACKET.zip.xAtY[0] + (y - JACKET.zip.xAtY[1]) * JACKET.zip.xAtY[2];
// the cloth surface in front: depth times the lathe's half width at x, y
const surf = (x, y) => JACKET.depth * Math.sqrt(Math.max(0, profR(JACKET.profile, y) ** 2 - x * x));

// a THREE geometry into the baked aMul/aMask form (mul per vertex is one number here)
function paintFrom(geo, mulV = 1) {
  const n = geo.attributes.position.count;
  const g = bakedGeo(Array.from(geo.attributes.position.array), Array.from(geo.index.array),
    new Array(n * 3).fill(mulV), new Array(n).fill(1));
  return g;
}
// a flat prism from a convex quad in xy (counter-clockwise not required), z0..z1
function flatPrism(poly, z0, z1, mulV = 1) {
  const pos = [];
  const push = (x, y, z) => pos.push(x, y, z);
  const quad = (a, b, c, d) => { push(...a); push(...b); push(...c); push(...a); push(...c); push(...d); };
  const [p0, p1, p2, p3] = poly;
  quad([p0[0], p0[1], z1], [p1[0], p1[1], z1], [p2[0], p2[1], z1], [p3[0], p3[1], z1]);
  quad([p3[0], p3[1], z0], [p2[0], p2[1], z0], [p1[0], p1[1], z0], [p0[0], p0[1], z0]);
  for (let i = 0; i < 4; i++) {
    const a = poly[i], b = poly[(i + 1) % 4];
    quad([a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]);
  }
  const n = pos.length / 3;
  return bakedGeo(pos, Array.from({ length: n }, (_, i) => i), new Array(n * 3).fill(mulV), new Array(n).fill(1));
}
// a ribbon of width w following a polyline (x, y) on the lathe surface, `off` proud of it
function ribbon(pts, w, off, mulV) {
  const pos = [], idx = [];
  pts.forEach(([x, y], i) => {
    const [px, py] = pts[Math.max(0, i - 1)], [nx, ny] = pts[Math.min(pts.length - 1, i + 1)];
    let tx = nx - px, ty = ny - py;
    const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    for (const s of [-1, 1]) {
      const qx = x + ty * s * w / 2, qy = y - tx * s * w / 2;
      pos.push(qx, qy, surf(qx, qy) + off);
    }
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  });
  const n = pos.length / 3;
  return bakedGeo(pos, idx, new Array(n * 3).fill(mulV), new Array(n).fill(1));
}

// the new jacket: ONE turned shape (the profile carries the hem roll and the groove after it),
// depth 0.86 front to back, the slanted zip as a furrow with a ladder of metal bars, two sewn
// seams beside it, the end block, the slider and the slotted puller, two slanted zip pockets.
export function makeJacket2(scene1) {
  const group = new THREE.Group();
  const matJ = paintMat(colFor("jacket", scene1), { side: THREE.DoubleSide });
  const matM = paintMat(colFor("metal", scene1), { side: THREE.DoubleSide });
  const matB = paintMat(COLS2.metalBack, { side: THREE.DoubleSide });
  const add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); group.add(m); return m; };

  // the turned shape: rows over the profile (3 between each table point), 72 around; the zip's
  // furrow is a shallow groove in the front with the cloth a shade darker in it (the dark gaps
  // between the bars read in it)
  const ys = [];
  for (let i = 0; i < JACKET.profile.length - 1; i++) {
    const y0 = JACKET.profile[i][1], y1 = JACKET.profile[i + 1][1];
    for (let k = 0; k < 3; k++) ys.push(y0 + ((y1 - y0) * k) / 3);
  }
  ys.push(JACKET.profile[JACKET.profile.length - 1][1]);
  const M = 72, R = ys.length;
  const pos = [], mul = [], idx = [];
  for (let i = 0; i < R; i++) {
    const y = ys[i];
    const r0 = profR(JACKET.profile, y), zx = zipX(y);
    for (let j = 0; j < M; j++) {
      const th = (j / M) * Math.PI * 2;
      const sn = Math.sin(th), cs = Math.cos(th);
      let fac = 0;
      if (cs > 0.05) {
        const d = r0 * sn - zx;
        fac = Math.exp(-((d / JACKET.furrowSigma) ** 2));
      }
      const r = r0 - JACKET.furrow * fac;
      pos.push(r * sn, y, r * cs * JACKET.depth);
      mul.push(1 - 0.28 * fac);
    }
  }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < M; j++) {
    const j2 = (j + 1) % M;
    const a = i * M + j, b = i * M + j2, c = (i + 1) * M + j, d = (i + 1) * M + j2;
    idx.push(a, c, b, b, c, d);
  }
  const nV = pos.length / 3;
  const gLathe = new THREE.BufferGeometry();
  gLathe.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  gLathe.setIndex(idx);
  gLathe.computeVertexNormals();
  gLathe.setAttribute("aMul", new THREE.Float32BufferAttribute(
    mul.flatMap(v => [v, v, v]), 3));
  gLathe.setAttribute("aMask", new THREE.Float32BufferAttribute(new Array(nV).fill(1), 1));
  add(gLathe, matJ);
  // the lining cap closes the turned shape's open bottom (the trousers come out below it)
  const cap = new THREE.SphereGeometry(1, 24, 12);
  cap.scale(0.125, 0.045, 0.125 * JACKET.depth);
  cap.translate(0, 0.176, 0);
  add(paintFrom(cap, 0.45), matJ);

  const Z = JACKET.zip;
  // the ladder of light metal bars, one every `every`, flush with the cloth in the furrow
  const barGeo = paintFrom(new THREE.BoxGeometry(2 * Z.barHalf[0], 2 * Z.barHalf[1], 2 * 0.0012));
  for (let y = Z.barsFrom; y <= Z.barsTo + 1e-9; y += Z.every) {
    const m = new THREE.Mesh(barGeo, matM);
    m.position.set(zipX(y), y, surf(zipX(y), y) - 0.0012);
    group.add(m);
  }
  // the fine sewn seam on both sides of the zip, a shade darker than the cloth
  for (const s of [-1, 1]) {
    const pts = Array.from({ length: 26 }, (_, i) => {
      const y = 0.19 + (0.452 - 0.19) * i / 25;
      return [zipX(y) + s * Z.seam, y];
    });
    add(ribbon(pts, 0.0018, 0.0005, 0.72), matJ);
  }
  // the end block at the bottom, the slider at the top
  const eb = new THREE.Mesh(paintFrom(new THREE.BoxGeometry(2 * Z.endBlock.half[0], 2 * Z.endBlock.half[1], 2 * 0.0014)), matM);
  eb.position.set(zipX(Z.endBlock.y), Z.endBlock.y, surf(zipX(Z.endBlock.y), Z.endBlock.y) - 0.0006);
  group.add(eb);
  const sl = new THREE.Mesh(paintFrom(new THREE.BoxGeometry(2 * Z.slider.half[0], 2 * Z.slider.half[1], 2 * 0.0016)), matM);
  sl.position.set(zipX(Z.slider.y), Z.slider.y, surf(zipX(Z.slider.y), Z.slider.y) - 0.0008);
  group.add(sl);
  // the puller hanging from the slider: wider at the bottom, a dark slot near its lower end
  const P = Z.puller;
  const cx = zipX(P.y), yT = P.y + P.halfHeight, yB = P.y - P.halfHeight;
  const zs = surf(cx, P.y);
  const pull = new THREE.Mesh(flatPrism([
    [cx - P.halfWidthTop, yT], [cx + P.halfWidthTop, yT],
    [cx + P.halfWidthBottom, yB], [cx - P.halfWidthBottom, yB],
  ], zs + 0.0006, zs + 0.0022), matM);
  group.add(pull);
  const hole = new THREE.Mesh(paintFrom(new THREE.BoxGeometry(2 * P.hole[0], 2 * P.hole[1], 2 * 0.0008)), matB);
  hole.position.set(cx, P.y + P.hole[2], zs + 0.0016);
  group.add(hole);
  // the two slanted zip pockets: a puller tab, then bars on a dark strip
  for (const pk of JACKET.pockets) {
    const dx = pk.barsTo[0] - pk.pullerTo[0], dy = pk.barsTo[1] - pk.pullerTo[1];
    const len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    const tapePts = Array.from({ length: 10 }, (_, i) => [
      pk.pullerTo[0] + ux * len * i / 9, pk.pullerTo[1] + uy * len * i / 9,
    ]);
    add(ribbon(tapePts, 0.009, 0.0004, 0.55), matJ);
    const pBar = paintFrom(new THREE.BoxGeometry(2 * JACKET.pocketBarHalf[0], 2 * JACKET.pocketBarHalf[1], 2 * 0.001));
    const ang = Math.atan2(uy, ux) - Math.PI / 2;
    for (let t = 0; t <= len; t += JACKET.pocketEvery) {
      const x = pk.pullerTo[0] + ux * t, y = pk.pullerTo[1] + uy * t;
      const m = new THREE.Mesh(pBar, matM);
      m.position.set(x, y, surf(x, y) + 0.0012);
      m.rotation.z = ang;
      group.add(m);
    }
    // the puller tab from pullerFrom to pullerTo with its dark slot
    const tx = (pk.pullerFrom[0] + pk.pullerTo[0]) / 2, ty = (pk.pullerFrom[1] + pk.pullerTo[1]) / 2;
    const tl = Math.hypot(pk.pullerTo[0] - pk.pullerFrom[0], pk.pullerTo[1] - pk.pullerFrom[1]);
    const tAng = Math.atan2(uy, ux) - Math.PI / 2;
    const tab = new THREE.Mesh(paintFrom(new THREE.BoxGeometry(0.008, tl, 2 * 0.0012)), matM);
    tab.position.set(tx, ty, surf(tx, ty) + 0.0018);
    tab.rotation.z = tAng;
    group.add(tab);
    const slot = new THREE.Mesh(paintFrom(new THREE.BoxGeometry(0.0052, tl * 0.42, 2 * 0.0008)), matB);
    slot.position.set(tx, ty, surf(tx, ty) + 0.0026);
    slot.rotation.z = tAng;
    group.add(slot);
  }
  return group;
}

// the jacket's cloth as a paint material (the neck tube wears it in frames 0 to 49)
export const jacketPaint = (scene1, opt) => paintMat(colFor("jacket", scene1), opt);

// the new arm: a turned sleeve (0 = shoulder, minus towards the hand) with the bulging cuff and
// the groove, two white stripe rings, and the mitten as an egg at y -0.145. userData.mitten is the
// egg's mesh (its origin is the mitten's middle, what the hands gate projects).
export function makeArm2(scene1) {
  const group = new THREE.Group();
  const matJ = paintMat(colFor("jacket", scene1), { side: THREE.DoubleSide });
  const matM = paintMat(colFor("mitten", scene1), { side: THREE.DoubleSide });
  const matS = paintMat(COLS2.stripes, { side: THREE.DoubleSide });
  const ys = [];
  for (let i = 0; i < ARM.profile.length - 1; i++) {
    const y0 = ARM.profile[i][1], y1 = ARM.profile[i + 1][1];
    for (let k = 0; k < 3; k++) ys.push(y0 + ((y1 - y0) * k) / 3);
  }
  ys.push(ARM.profile[ARM.profile.length - 1][1]);
  const M = 28, R = ys.length;
  const pos = [], idx = [];
  for (let i = 0; i < R; i++) for (let j = 0; j < M; j++) {
    const th = (j / M) * Math.PI * 2;
    const r = profR(ARM.profile, ys[i]);
    pos.push(r * Math.sin(th), ys[i], r * Math.cos(th));
  }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < M; j++) {
    const j2 = (j + 1) % M;
    const a = i * M + j, b = i * M + j2, c = (i + 1) * M + j, d = (i + 1) * M + j2;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const nV = pos.length / 3;
  g.setAttribute("aMul", new THREE.Float32BufferAttribute(new Array(nV * 3).fill(1), 3));
  g.setAttribute("aMask", new THREE.Float32BufferAttribute(new Array(nV).fill(1), 1));
  group.add(new THREE.Mesh(g, matJ));
  // the two white stripes as rings standing `out` proud of the sleeve
  for (const y of ARM.stripes.y) {
    const w = ARM.stripes.width;
    const bg = new THREE.CylinderGeometry(
      profR(ARM.profile, y + w / 2) + ARM.stripes.out,
      profR(ARM.profile, y - w / 2) + ARM.stripes.out,
      w, 28, 1, true);
    const m = new THREE.Mesh(paintFrom(bg), matS);
    m.position.y = y;
    group.add(m);
  }
  // the mitten: the egg at y -0.145
  const egg = new THREE.SphereGeometry(1, 24, 16);
  egg.scale(...ARM.mitten.half);
  const mitten = new THREE.Mesh(paintFrom(egg), matM);
  mitten.position.y = ARM.mitten.y;
  group.add(mitten);
  group.userData.mitten = mitten;
  return group;
}
