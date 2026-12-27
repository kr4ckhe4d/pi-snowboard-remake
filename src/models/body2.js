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
uniform float uSideX;
uniform float uOpacity;
uniform float uHasEdge;
uniform float uHasOutline;
uniform float uSideW;
uniform float uTopW;
uniform vec3 uEdge2;
uniform float uEdgeStrength2;
uniform vec3 uRim;
uniform float uRimW;
uniform vec3 uRimFrom;
uniform float uRimStrength;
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
    float sright = smoothstep(-0.35, 0.75, uSideW * abs(n.x) + uSideX * n.x);
    float stop = uTopW * smoothstep(0.55, 0.9, n.y);
    col = mix(col, uEdge, stop * uEdgeStrength);
    col = mix(col, uEdge2, ramp * sright * uEdgeStrength2);
  }
  if (uHasOutline > 0.5) {
    float o = 1.0 - smoothstep(0.6 * uOutlineWidth, uOutlineWidth, n.z);
    float sun = smoothstep(-0.3, 0.3, dot(n, uLightFrom));
    col = mix(col, uOutline, o * uOutlineStrength * mix(uOutlineLeast, 1.0, sun) * vMask);
  }
  if (uRimStrength > 0.0) {
    float al = smoothstep(0.3, 0.8, dot(n, uRimFrom));
    float gr = 1.0 - smoothstep(0.0, uRimW, n.z);
    col = mix(col, uRim, al * gr * uRimStrength);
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
    uSideX: { value: spec.sideX ?? 0 },
    uTopW: { value: spec.topW ?? 0 },
    uEdge2: { value: new THREE.Vector3(...invert(spec.edge2 || spec.edge || spec.dark)) },
    uEdgeStrength2: { value: spec.edgeStrength2 ?? 0 },
    uRim: { value: new THREE.Vector3(...invert(spec.rim || spec.dark)) },
    uRimW: { value: spec.rimW ?? 0.2 },
    uRimFrom: { value: new THREE.Vector3(...(spec.rimFrom || [0.7, 0.6, 0.3])).normalize() },
    uRimStrength: { value: spec.rimStrength ?? 0 },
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
  // s418: the table's x puts the row ~5 px LOW on the f24 deck (the deck foreshortens more
  // than the table assumed); pulled toward the middle the row lands at the original's rows
flowersScene1: [[0.295, -0.052, 0.024], [0.29, 0.05, 0.026], [0.327, 0.074, 0.013], [0.317, 0.002, 0.009], [0.322, -0.08, 0.01]],
};
const DECK2 = {
  toRight: [[0.27, [226, 172, 168]], [0.4, [160, 84, 122]]],
  toLeft: [[0.27, [104, 16, 48]], [0.43, [160, 88, 112]]],
  under: [[0.32, [66, 0, 27]], [0.44, [128, 30, 62]]],
  // T99k: the rim's cream is light tan all round, not white at the nose:
  // (190,128,98) up to .36 and (222,172,140) from .43 on
  stripes: { dark: [114, 6, 38], cream: [[0.36, [190, 128, 98]], [0.43, [222, 172, 140]]], darkest: [84, 0, 33] },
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
      // of 2); in the middle the darkest is 1.5x as thick and takes the extra from the other two.
      // s418: in scene 1 the board slopes towards us and the original f24 shows a TALL tan arc on
      // the nose roll (~10 px) where the spec breaks read ~4 px; the scene-1 tip cream is widened
      // to ~51 % of the roll (scene 2 keeps the spec breaks, verified at f40 in s413)
      const cD = mid ? 0.498 : (scene1 ? 0.5 : 0.38), cL = mid ? 0.05 : (scene1 ? -0.52 : -0.3);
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
    // s419: the table's bars read a shade bright/thick against the original's fine ladder; the
    // bars are finer (the task lists barHalf as the lever) and wear their own darker metal
    barsFrom: 0.187, barsTo: 0.388, every: 0.0063, barHalf: [0.0047, 0.0016],
    seam: 0.0305,
    endBlock: { y: 0.1775, half: [0.0078, 0.0062] },
    // s415: the slider does NOT follow the ladder's linear y map - raising slider.y buries it
    // in the neck curve instead (two renders tried: +0.02 and +0.028 both moved the visible
    // body DOWN). That curve was the neck tube's front bulge; s420 drew the tube in for 0-49
    // (slimNeck), so the slider can sit at the original's place again and stand off the cloth
    // (sunk in z it showed half its height): f36 original slider 424-444, tab 446-468,
    // slot 460-467 at ~643 px per world unit
    slider: { y: 0.4435, half: [0.0098, 0.0155] },
    puller: { y: 0.410, halfHeight: 0.020, halfWidthTop: 0.008, halfWidthBottom: 0.0095, hole: [0.0076, 0.0052, -0.0155] },
  },
  pockets: [
    { pullerFrom: [-0.0875, 0.3515], pullerTo: [-0.1056, 0.3143], barsTo: [-0.1337, 0.2512] },
    { pullerFrom: [0.0525, 0.3372], pullerTo: [0.0683, 0.3021], barsTo: [0.1009, 0.2409] },
  ],
  // s419: the pocket bar rows read as dashes - denser and finer, on the bar metal
  pocketEvery: 0.0036, pocketBarHalf: [0.0032, 0.0013],
  furrow: 0.0016, furrowSigma: 0.0075,
};
const ARM = {
  // s415: radii x1.25 - on f36 the original's sleeve reads ~77 px thick across where mine
  // read ~53 (top silhouette 12-14 px too low, band tops 17 px too low); the mittens stay
  // (the build gate's mittHw is measured at f12 and is zero-tolerance)
  // s419: the reach went 0.145 -> 0.19 with the egg and the cuff roll out along the arm: in scene
  // 2 the camera ray through the hand pixel passed 0.25-0.29 from the shoulder while the arm
  // sphere only reached 0.20-0.23, so the aim fell to its nearest-point branch and the egg sat
  // 20-40 px towards the shoulder (original f36 ridge 435-460 + egg 465-495, mine 410-442 +
  // 442-475). At reach .19 the ray meets the sphere in every scene-2 frame and the egg lands on
  // the pixel; the cuff roll moved out with it (the task: "move the cuff bulge along the arm").
  // The taper between the cuff and the egg stays inside the egg (s415: a fatter end shows a hard
  // rim): egg centre -0.19, half .037, so the sleeve tip at -0.19 (r .030) hides inside it.
  profile: [
    // s419: the cuff roll's hand-side edge reaches the egg top (-0.153) so sleeve, roll and egg
    // join with no neck and no sky gap (two earlier tries left a waist between roll and egg);
    // inside the egg span the radius stays under the egg's own (0.019 at -0.16, .0325 at -0.19)
    [0.03, -0.19], [0.02, -0.168], [0.016, -0.158], [0.03, -0.15], [0.05, -0.142],
    [0.046, -0.132], [0.05, -0.118], [0.052, -0.072], [0.055, -0.045],
    [0.058, -0.012], [0.0594, 0.02], [0.0588, 0.05], [0.0475, 0.075], [0.001, 0.085],
  ],
  // s419: the egg sits 0.006 back towards the shoulder so its left silhouette overlaps the cuff
  // roll (on the axis alone the two left a 2-12 px sky slit at the junction)
  mitten: { y: -0.184, half: [0.0325, 0.037, 0.0325] },
  // s414: the table's y [0.001, -0.0125] puts the rings INSIDE the jacket at the sheet frames
  // (measured on the original f36: the bands cross the visible sleeve 43 px and 31 px out along
  // the arm from the shoulder, 13-14 px apart); the rings sit that far out along the arm here
  // s415: width 0.0062 - the original's bands are 6-7 px fine at 1x, mine read 10
  // s419: tops read 8 px low at f36 - the pair moved 0.009 towards the shoulder
  stripes: { y: [-0.026, -0.0435], width: 0.0062, out: 0.0009 },
  shoulderShift: { left: [0.004, 0.026], right: [-0.01, 0.002] },
  reach: 0.19,
};
export { ARM };

const COLS2 = {
  // s419: the jacket cloth read flat against the original's warm lit side and soft right rim -
  // lightFrom swung left-and-front, edgeStrength up, and a signed side term (uSideX) so the rim
  // lands on the picture-right edge (the scene-2 sun sits behind right)
  // s421: scene-2 sun is right-behind: the cloth's warm side is the RIGHT (lightFrom swung right,
  // left silhouette darkens to the original's 28,27,84), the top edge carries the mauve sheen
  // (uSideY lifts the edge term onto n.y), and a narrow cream rim sits on the grazing silhouette
  jacket: { dark: [28, 25, 80], light: [43, 44, 112], edge: [95, 62, 113], edge2: [105, 60, 95], outline: [226, 203, 224], from: -0.6, to: 0.95, lightFrom: [0.35, 0.8, 0.45], edgeWidth: 0.75, edgeStrength: 0.95, edgeStrength2: 0.9, outlineWidth: 0.16, outlineStrength: 1, outlineLeast: 0.4, sideX: 0.9, topW: 1, rim: [255, 236, 232], rimW: 0.5, rimFrom: [0.7, 0.6, 0.3], rimStrength: 1 },
  mitten: { dark: [42, 32, 88], light: [92, 64, 110], edge: [92, 64, 110], outline: [226, 203, 224], from: 0, to: 0.95, lightFrom: [0.5, 0.75, 0.35], edgeWidth: 0.4, edgeStrength: 0.7, outlineWidth: 0.16, outlineStrength: 1, outlineLeast: 0.4, rim: [250, 232, 240], rimW: 0.22, rimFrom: [0.6, 0.7, 0.35], rimStrength: 0.8 },
  stripes: { dark: [150, 140, 172], light: [228, 220, 234], edge: [246, 236, 242], from: -0.7, to: 0.6, lightFrom: [0.2, 0.6, 0.5], edgeWidth: 0.45, edgeStrength: 0.5 },
  metal: { dark: [104, 86, 100], light: [206, 196, 200], edge: [236, 226, 228], from: -0.6, to: 0.9, lightFrom: [-0.3, 0.8, 0.5], edgeWidth: 0.45, edgeStrength: 0.3 },
  // s419: the ladder and pocket bars wear a shade darker metal (the white dashes read a shade
  // bright against the original's silver chain) and the puller its own bright metal
  // s420: the teeth read pale against the original's bright silver chain at 4x - light lifted
  bar: { dark: [86, 72, 92], light: [206, 197, 204], edge: [232, 222, 228], from: -0.6, to: 0.9, lightFrom: [-0.3, 0.8, 0.5], edgeWidth: 0.45, edgeStrength: 0.3 },
  pull: { dark: [120, 108, 124], light: [242, 234, 240], edge: [250, 244, 248], from: -0.5, to: 0.8, lightFrom: [-0.3, 0.75, 0.6], edgeWidth: 0.45, edgeStrength: 0.35 },
  metalBack: { dark: [66, 50, 74], light: [82, 64, 88] },
  // T91c: the cream trousers, the blue boot, its dark sole, the light straps and the snow crumbs
  trousers: { dark: [138, 110, 108], light: [188, 167, 164], edge: [240, 220, 218], outline: [250, 236, 230], from: -0.45, to: 0.75, lightFrom: [0.0, 0.62, 0.78], edgeWidth: 0.32, edgeStrength: 0.75, outlineWidth: 0.2, outlineStrength: 1, outlineLeast: 0.7 },
  boot: { dark: [28, 23, 76], light: [41, 49, 114], edge: [112, 84, 122], outline: [216, 194, 214], from: -0.35, to: 0.85, lightFrom: [-0.35, 0.75, 0.5], edgeWidth: 0.4, edgeStrength: 0.6, outlineWidth: 0.15, outlineStrength: 1, outlineLeast: 0.25 },
  sole: { dark: [36, 29, 38], light: [70, 59, 65], edge: [140, 112, 122], outline: [214, 190, 190], from: -0.5, to: 0.8, lightFrom: [-0.3, 0.5, 0.7], edgeWidth: 0.3, edgeStrength: 0.7, outlineWidth: 0.12, outlineStrength: 1, outlineLeast: 0.2 },
  strap: { dark: [108, 94, 110], light: [166, 158, 170], edge: [214, 200, 208], from: -0.5, to: 0.8, lightFrom: [-0.1, 0.7, 0.6], edgeWidth: 0.45, edgeStrength: 0.4 },
  crumbs: { dark: [176, 150, 182], light: [228, 206, 220], from: -0.8, to: 0.5 },
};
const COLS1 = {
  jacket: { dark: [16, 29, 84], light: [50, 46, 106], from: 0.45, to: 1.05, lightFrom: [-0.9, 0.15, 0.42], edgeStrength: 0.15, outlineStrength: 0.12, edgeStrength2: 0, topW: 0, rimStrength: 0 },
  mitten: { dark: [18, 29, 100], light: [44, 44, 134], from: 0.1, to: 1.0, lightFrom: [-0.5, 0.6, 0.62], edgeStrength: 0.15, outlineStrength: 0.12, rimStrength: 0 },
  metal: { dark: [92, 78, 100], light: [226, 206, 214], from: 0.3, to: 1.05, lightFrom: [-0.9, 0.08, 0.42] },
  bar: { dark: [80, 68, 88], light: [200, 184, 192], from: 0.3, to: 1.05, lightFrom: [-0.9, 0.08, 0.42] },
  pull: { dark: [110, 96, 116], light: [238, 224, 232], from: 0.2, to: 1.0, lightFrom: [-0.9, 0.08, 0.42] },
  trousers: { dark: [146, 136, 143], light: [226, 204, 196], from: 0.4, to: 1.08, lightFrom: [-0.9, 0.08, 0.42], edgeStrength: 0.25, outlineStrength: 0.35 },
  boot: { dark: [17, 33, 84], light: [64, 58, 108], from: 0.4, to: 1.08, lightFrom: [-0.9, 0.08, 0.42], edgeStrength: 0.12, outlineStrength: 0.12 },
  sole: { dark: [30, 26, 34], light: [52, 38, 48], from: 0.4, to: 1.08, lightFrom: [-0.9, 0.08, 0.42], edgeStrength: 0.15, outlineStrength: 0.1 },
  strap: { dark: [100, 86, 108], light: [240, 214, 222], from: 0.35, to: 1.05, lightFrom: [-0.9, 0.08, 0.42], edgeStrength: 0.1 },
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
  const matBar = paintMat(colFor("bar", scene1), { side: THREE.DoubleSide });
  const matPull = paintMat(colFor("pull", scene1), { side: THREE.DoubleSide });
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
      // s420: the gaps between the bars read as bare cloth and the chain lost the original's
      // dense silver band - the furrow shade deepens so the gaps read as the chain's shadow
      mul.push(1 - 0.40 * fac);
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
  // the lining cap closes the turned shape's open bottom (the trousers come out below it);
  // s417: it must stay BEHIND the new baggy tubes - at the old size its front (z 0.1075) poked
  // through the crotch as a dark wedge under the hem
  const cap = new THREE.SphereGeometry(1, 24, 12);
  cap.scale(0.1, 0.042, 0.062);
  cap.translate(0, 0.182, -0.005);
  add(paintFrom(cap, 0.45), matJ);

  const Z = JACKET.zip;
  // the ladder of light metal bars, one every `every`, flush with the cloth in the furrow
  const barGeo = paintFrom(new THREE.BoxGeometry(2 * Z.barHalf[0], 2 * Z.barHalf[1], 2 * 0.0012));
  for (let y = Z.barsFrom; y <= Z.barsTo + 1e-9; y += Z.every) {
    const m = new THREE.Mesh(barGeo, matBar);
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
  sl.position.set(zipX(Z.slider.y), Z.slider.y, surf(zipX(Z.slider.y), Z.slider.y) + 0.0035);
  group.add(sl);
  // the puller hanging from the slider: wider at the bottom, a dark slot near its lower end.
  // s419: the tab rendered dark (a flat face facing the camera reads mid-tone and the slot sat
  // coplanar with it): the tab and its slot now hang in a subgroup tilted 0.30 rad about x so the
  // face turns up into the light, on its own bright metal, and the slot stands proud of it
  const P = Z.puller;
  const cx = zipX(P.y), yT = P.y + P.halfHeight;
  const zs = surf(cx, P.y);
  const pgrp = new THREE.Group();
  pgrp.position.set(cx, yT, zs);
  pgrp.rotation.x = -0.3;
  const yB = P.y - P.halfHeight;
  const pull = new THREE.Mesh(flatPrism([
    [cx - P.halfWidthTop - cx, yT - yT], [cx + P.halfWidthTop - cx, yT - yT],
    [cx + P.halfWidthBottom - cx, yB - yT], [cx - P.halfWidthBottom - cx, yB - yT],
  ], 0.0006, 0.0022), matPull);
  pgrp.add(pull);
  const hole = new THREE.Mesh(paintFrom(new THREE.BoxGeometry(2 * P.hole[0], 2 * P.hole[1], 2 * 0.0015)), matB);
  hole.position.set(0, P.hole[2] - P.halfHeight, 0.0035);
  pgrp.add(hole);
  group.add(pgrp);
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
      const m = new THREE.Mesh(pBar, matBar);
      m.position.set(x, y, surf(x, y) + 0.0012);
      m.rotation.z = ang;
      group.add(m);
    }
    // the puller tab from pullerFrom to pullerTo with its dark slot
    const tx = (pk.pullerFrom[0] + pk.pullerTo[0]) / 2, ty = (pk.pullerFrom[1] + pk.pullerTo[1]) / 2;
    const tl = Math.hypot(pk.pullerTo[0] - pk.pullerFrom[0], pk.pullerTo[1] - pk.pullerFrom[1]);
    const tAng = Math.atan2(uy, ux) - Math.PI / 2;
    const tab = new THREE.Mesh(paintFrom(new THREE.BoxGeometry(0.008, tl, 2 * 0.0012)), matPull);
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

// ---------------------------------------------------------------- the trousers and the boots (T91c)
// The measured table (reference/start.json parts body.leg / body.boot, transcribed) and the paint
// colours (colours.scene2 with the colours.scene1 overrides). The leg is ONE tube per side: 0 at
// the boot's bootPoint, 1 under the hem's hemPoint, the profile's heights in leg units and its
// radii in model units; the tube's front looks at the camera and in scene 1 it is turned by 32
// degrees so the knee pad looks to the left of the picture. The boot is lofted over the shaft
// rows, with the padded collar roll, the notched sole, two buckled straps and (scene 2 only) the
// snow crumbs where sole and deck meet.
const LEG = {
  // s417: the original's trousers are baggy - the radii carry the measured shape at 1.22x
  profileLeft: [[0.061, -0.1], [0.078, -0.02], [0.086, 0.07], [0.09, 0.25], [0.0885, 0.42], [0.0854, 0.5], [0.088, 0.6], [0.0872, 0.8], [0.082, 1.0], [0.078, 1.5]],
  profileRight: [[0.061, -0.1], [0.0769, -0.02], [0.0872, 0.07], [0.0946, 0.24], [0.0937, 0.42], [0.0878, 0.52], [0.0913, 0.62], [0.09, 0.74], [0.086, 0.8], [0.0885, 0.9], [0.082, 1.02], [0.076, 1.5]],
  pads: {
    left: { around: -27, height: 0.5, half: [0.043, 0.04], tilt: 5.7 },
    right: { around: -12, height: 0.42, half: [0.0435, 0.044], tilt: -13.8 },
  },
  padCorner: 0.031, ridgesEvery: 0.02,
  scene2: {
    bootPoint: { left: [-0.004, 0.112, 0.036], right: [-0.012, 0.112, 0.036] },
    hemPoint: { left: [-0.065, -0.05, -0.03], right: [0.065, -0.05, -0.03] },
  },
  scene1: {
    bootPoint: { left: [-0.004, 0.13, -0.008], right: [-0.012, 0.13, -0.008] },
    hemPoint: { left: [-0.045, -0.05, 0], right: [0.045, -0.05, 0] },
    turnAboutItsOwnAxis: -32,
  },
};
const BOOT = {
  // height, half width, half length, how far the middle lies towards the toe
  // s417: the shaft stays full to its top (the old inward curl made the collar read as a cap
  // on a neck); the collar roll now hugs the top row
  shaft: [[0.029, 0.083, 0.0805, 0.056], [0.038, 0.085, 0.083, 0.0565], [0.052, 0.0838, 0.0815, 0.056], [0.064, 0.0808, 0.0775, 0.054], [0.076, 0.0755, 0.0715, 0.049], [0.086, 0.07, 0.0655, 0.0425], [0.0945, 0.0672, 0.0625, 0.039], [0.097, 0.069, 0.0645, 0.0395], [0.102, 0.072, 0.0675, 0.0415], [0.109, 0.0732, 0.0688, 0.042], [0.116, 0.0725, 0.068, 0.042], [0.123, 0.071, 0.0665, 0.0415], [0.128, 0.0685, 0.064, 0.041], [0.131, 0.064, 0.06, 0.04]],
  sole: { half: [0.09, 0.0875], middleForward: 0.056, height: 0.034, notches: 19, notchHeight: 0.017 },
  straps: {
    halfLength: 0.0474, halfHeight: 0.009, heights: [0.0985, 0.0685], secondFalls: 6,
    around: { left: 12, right: 30 }, thick: 0.0036, buckleHalf: [0.0125, 0.0105],
  },
  scene1: { scale: [1.12, 1.22, 1.1], back: 0.05 },
};

// the cross-section of the boot at a height: between an ellipse and a rounded box
const se = v => Math.sign(v) * Math.abs(v) ** 0.8;
function bootCS(y) {
  const R = BOOT.shaft;
  if (y <= R[0][0]) return [R[0][1], R[0][2], R[0][3]];
  for (let i = 1; i < R.length; i++) {
    if (y <= R[i][0]) {
      const t = (y - R[i - 1][0]) / (R[i][0] - R[i - 1][0]);
      return [1, 2, 3].map(k => R[i - 1][k] + (R[i][k] - R[i - 1][k]) * t);
    }
  }
  const l = R[R.length - 1];
  return [l[1], l[2], l[3]];
}
// the cross-section point at the angle t away from the toe (+z)
const csPt = (hw, hl, zc, t) => [hw * se(Math.sin(t)), zc + hl * se(Math.cos(t))];

// the soft irregular folds of the trouser cloth, .0009 deep
function fold(θ, s) {
  return 0.55 * Math.sin(3 * θ + 1.9 * Math.sin(2.3 * s) + 0.7) * Math.sin(6.1 * s + 1.1 * Math.sin(1.9 * θ))
    + 0.45 * Math.sin(7.3 * s - 2.2 * θ + 1.1) * Math.sin(2.7 * s + 0.6);
}
// the trouser cloth darker at the boot (.84) and under the hem (.78)
const legMul = s => (s < 0.5 ? 0.84 + 0.16 * ss(0.0, 0.35, s) : 1 - 0.22 * ss(0.72, 1.0, s));

// the knee pad: a rounded square warped ONTO the tube (the surface falls away as x leaves the
// pad's middle, so the plate hugs the cloth instead of floating off it), a pressed-in stitched
// outline and cross ridges as bumps of the same mesh; the tilt turns the whole quilt in its plane
function makePad(P, side, mat) {
  const pad = LEG.pads[side];
  // T99k: the original's pad is a square pulled into a circle's direction. Every grid point lies
  // on the round shape: with u and v from -1 to 1, m the larger of |u| and |v| and p the 2.6th
  // root of |u|^2.6 + |v|^2.6, the point sits at u m/p and v m/p times 1.08 of the half sizes
  const [hw0, hh0] = pad.half;
  const hw = hw0 * 1.08, hh = hh0 * 1.08;
  const g = new THREE.Group();
  const N = 56, pos = [], mul = [], idx = [];
  const r0 = profR(P, pad.height);
  const tilt = pad.tilt * D2R, ct = Math.cos(tilt), st = Math.sin(tilt);
  const nR = Math.floor((2 * hh - 0.012) / LEG.ridgesEvery) + 1;
  const rows = [];
  for (let k = 0; k < nR; k++) rows.push(-((nR - 1) / 2) * LEG.ridgesEvery + k * LEG.ridgesEvery);
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= N; j++) {
      const u = (i / N) * 2 - 1, v = (j / N) * 2 - 1;
      const m = Math.max(Math.abs(u), Math.abs(v));
      const p = (Math.abs(u) ** 2.6 + Math.abs(v) ** 2.6) ** (1 / 2.6);
      const s = p > 0 ? m / p : 0; // the centre grid point is 0/0 without this guard
      const px = hw * u * s, py = hh * v * s;
      // T99k: the seam is a thin line near the edge - in from .86 to .92 of m and out from
      // .95 to 1, 22 % darker; the cross ridges run over the whole width but fade out from
      // .72 to .88 of m
      const seam = ss(0.86, 0.92, m) * (1 - ss(0.95, 1.0, m));
      const rf = 1 - ss(0.72, 0.88, m);
      // the pad's own frame turned by the tilt, then back to the leg frame for the warp
      const xf = px * ct - py * st, yf = px * st + py * ct;
      // the base sits above the cloth's fold peaks (0.0026) so the panel never sinks in
      let z = Math.sqrt(Math.max(r0 * r0 - xf * xf, 1e-6)) + 0.0036
        + 0.0012 * Math.sqrt(Math.max(0, 1 - u * u * 0.8 - v * v * 0.8));
      // the cross ridges: bumps across the pad (py), fading at the rim (rf)
      let crest = 0;
      for (const ry of rows) {
        const dy = (py - ry) / 0.0045;
        if (dy * dy < 9) z += 0.0018 * Math.exp(-dy * dy) * rf;
        crest = Math.max(crest, Math.exp(-dy * dy));
      }
      pos.push(xf, yf, z);
      // s418: the original's quilt reads as a LIT pad - bright crests, dark valleys between the
      // ridges, a darker stitched border. Unlit paint has no AO, so the contrast lives in aMul:
      // the brightness is .94 plus .09 on a crest minus .05 in a valley, the seam 22 % darker
      const crestF = crest * rf;
      const quilt = 0.94 + 0.09 * crestF - 0.05 * (1 - crestF);
      const mm0 = quilt * (1 - 0.22 * seam);
      mul.push(mm0 * 1.04, mm0, mm0 * 0.96);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const a = i * (N + 1) + j, b = a + 1, c = a + N + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const nV = pos.length / 3;
  g.add(new THREE.Mesh(bakedGeo(pos, idx, mul, new Array(nV).fill(1)), mat));
  return g;
}

// one new trouser leg: the tube plus the knee pad, hung so the frame can place it
export function makeLeg2(side, scene1) {
  const P = side === "left" ? LEG.profileLeft : LEG.profileRight;
  const pts = (scene1 ? LEG.scene1 : LEG.scene2);
  const mat = paintMat(colFor("trousers", scene1), { side: THREE.DoubleSide });
  const group = new THREE.Group();
  const yaw = new THREE.Group();
  const scaleN = new THREE.Group();
  group.add(yaw); yaw.add(scaleN);
  // the tube in leg units (the height the frame scales by the boot-to-hem distance)
  const hs = [];
  for (let i = 0; i < P.length - 1; i++) {
    const y0 = P[i][1], y1 = P[i + 1][1];
    for (let k = 0; k < 3; k++) hs.push(y0 + ((y1 - y0) * k) / 3);
  }
  hs.push(P[P.length - 1][1]);
  const M = 36, R = hs.length;
  const pos = [], mul = [], idx = [];
  for (let i = 0; i < R; i++) {
    const s = hs[i];
    const r0 = profR(P, s), m0 = legMul(s);
    for (let j = 0; j < M; j++) {
      const th = (j / M) * Math.PI * 2;
      const r = r0 + 0.0026 * fold(th, s);
      pos.push(r * Math.sin(th), s, r * Math.cos(th));
      mul.push(m0, m0, m0);
    }
  }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < M; j++) {
    const j2 = (j + 1) % M;
    const a = i * M + j, b = i * M + j2, c = (i + 1) * M + j, d = (i + 1) * M + j2;
    idx.push(a, c, b, b, c, d);
  }
  // the cap closes the tube's bottom inside the boot's collar
  const capZ = pos.length / 3;
  pos.push(0, P[0][1], 0); mul.push(0.84, 0.84, 0.84);
  for (let j = 0; j < M; j++) idx.push(capZ, ((j + 1) % M) * 1, j * 1);
  const g = bakedGeo(pos, idx, mul, new Array(pos.length / 3).fill(1));
  const tube = new THREE.Mesh(g, mat);
  scaleN.add(tube);
  // the knee pad on its own holder, so the frame can put it at its height on the tube
  const padH = new THREE.Group();
  yaw.add(padH);
  const pad = makePad(P, side, mat);
  padH.add(pad);
  // the crease where the two baggy thighs press together: a feathered dark ribbon just above the
  // cloth, aimed at the other leg every frame by placeLegs2 (userData.crease)
  const cRows = [];
  for (let s = 0.12; s <= 1.45 + 1e-9; s += 0.055) cRows.push(s);
  const cCols = [-0.2, -0.1, 0, 0.1, 0.2];
  const cMul = [1, 0.88, 0.78, 0.88, 1];
  const cp = [], cm2 = [], ci = [];
  for (const s of cRows) {
    const r0 = profR(P, s);
    for (let k = 0; k < cCols.length; k++) {
      const th = cCols[k];
      const r = r0 + 0.0026 * fold(th, s) + 0.0004;
      cp.push(r * Math.sin(th), s, r * Math.cos(th));
      const mm = legMul(s) * cMul[k];
      cm2.push(mm, mm, mm);
    }
  }
  const cW = cCols.length;
  for (let i = 0; i < cRows.length - 1; i++) for (let k = 0; k < cW - 1; k++) {
    const a = i * cW + k, b = a + 1, c = a + cW, d = c + 1;
    ci.push(a, c, b, b, c, d);
  }
  const crease = new THREE.Mesh(
    bakedGeo(cp, ci, cm2, new Array(cp.length / 3).fill(1)),
    paintMat(colFor("trousers", scene1), { side: THREE.DoubleSide }));
  scaleN.add(crease);
  group.userData = { side, pts, yaw, scaleN, padH, padS: LEG.pads[side].height, padAround: LEG.pads[side].around, crease };
  return group;
}

// the new boot: the lofted shaft over the rows, the padded collar roll, the notched sole, the two
// buckled straps; scene 2 adds the snow crumbs where sole and deck meet, scene 1 scales it and
// moves it back. The group's origin stays at the sole bottom, hung on the board like the old boots.
export function makeBoot2(scene1, side) {
  const group = new THREE.Group();
  const bi = new THREE.Group();
  group.add(bi);
  if (scene1) { bi.scale.set(...BOOT.scene1.scale); bi.position.z -= BOOT.scene1.back; }
  const matB = paintMat(colFor("boot", scene1), { side: THREE.DoubleSide });
  const matS = paintMat(colFor("sole", scene1), { side: THREE.DoubleSide });
  const matP = paintMat(colFor("strap", scene1), { side: THREE.DoubleSide });
  const matC = paintMat(COLS2.crumbs, { side: THREE.DoubleSide });
  // the shaft: the rows lofted, the top curling in and down over the opening
  const ys = [];
  for (let i = 0; i < BOOT.shaft.length - 1; i++) {
    const y0 = BOOT.shaft[i][0], y1 = BOOT.shaft[i + 1][0];
    for (let k = 0; k < 2; k++) ys.push(y0 + ((y1 - y0) * k) / 2);
  }
  ys.push(BOOT.shaft[BOOT.shaft.length - 1][0]);
  const M = 28, pos = [], mul = [], idx = [];
  for (const y of ys) {
    const [hw, hl, zc] = bootCS(y);
    for (let j = 0; j < M; j++) {
      const t = (j / M) * Math.PI * 2;
      const [x, z] = csPt(hw, hl, zc, t);
      pos.push(x, y, z);
      mul.push(1, 1, 1);
    }
  }
  for (let i = 0; i < ys.length - 1; i++) for (let j = 0; j < M; j++) {
    const j2 = (j + 1) % M;
    const a = i * M + j, b = i * M + j2, c = (i + 1) * M + j, d = (i + 1) * M + j2;
    idx.push(a, c, b, b, c, d);
  }
  const nV = pos.length / 3;
  const gShaft = bakedGeo(pos, idx, mul, new Array(nV).fill(1));
  bi.add(new THREE.Mesh(gShaft, matB));
  // the padded collar: the roll at the top, a shade proud of the shaft
  // s417: the roll follows the shaft's own cross-section (its middle lies forward of the sole's
  // centre); a ring at z 0 stuck out behind the shaft as a tab
  const collar = new THREE.TorusGeometry(0.064, 0.01, 12, 28);
  collar.rotateX(Math.PI / 2);
  const cm = new THREE.Mesh(paintFrom(collar, 1.04), matB);
  cm.position.set(0, 0.1245, 0.0415);
  cm.scale.set(1.06, 1, 1);
  bi.add(cm);
  // the sole: dark and thick, about 19 notches in its lower half
  const S = BOOT.sole;
  const sp = [], sm = [], si = [];
  const NR = 38, rowsY = [0, 0.0085, 0.017, 0.0255, S.height];
  for (let i = 0; i < rowsY.length; i++) {
    const y = rowsY[i];
    for (let j = 0; j < NR; j++) {
      const th = (j / NR) * Math.PI * 2;
      const isNotch = y <= S.notchHeight && (Math.floor((j / NR) * S.notches * 2) % 2 === 0);
      const notch = isNotch ? -0.0035 : 0;
      const [x, z] = csPt(S.half[0] + notch, S.half[1] + notch, S.middleForward, th);
      sp.push(x, y, z);
      // T99k: the notches are cut AND dark - .45 of the sole's brightness, so the grooves read
      // as dark upright bars in the lower half
      const mv = isNotch ? 0.45 : (y < 0.004 ? 0.8 : 1);
      sm.push(mv, mv, mv);
    }
  }
  for (let i = 0; i < rowsY.length - 1; i++) for (let j = 0; j < NR; j++) {
    const j2 = (j + 1) % NR;
    const a = i * NR + j, b = i * NR + j2, c = (i + 1) * NR + j, d = (i + 1) * NR + j2;
    si.push(a, c, b, b, c, d);
  }
  // the sole's top and bottom caps
  const cT = sp.length / 3; sp.push(0, S.height, S.middleForward); sm.push(1, 1, 1);
  const cB = sp.length / 3; sp.push(0, 0, S.middleForward); sm.push(0.8, 0.8, 0.8);
  for (let j = 0; j < NR; j++) {
    const j2 = (j + 1) % NR;
    si.push(cT, (rowsY.length - 1) * NR + j, (rowsY.length - 1) * NR + j2);
    si.push(cB, j2, j);
  }
  const gSole = bakedGeo(sp, si, sm, new Array(sp.length / 3).fill(1));
  bi.add(new THREE.Mesh(gSole, matS));
  // the two straps lying flat on the boot, each with its square buckle
  const ST = BOOT.straps;
  for (let k = 0; k < 2; k++) {
    const h = ST.heights[k];
    const [hw, hl, zc] = bootCS(h);
    const t0 = ST.halfLength / ((hw + hl) / 2);
    const fall = k === 1 ? Math.tan(ST.secondFalls * D2R) : 0;
    const ring = [];
    const N = 14;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const t = -t0 + 2 * t0 * u;
      const taper = Math.min(1, Math.min(u, 1 - u) / 0.16);
      const [px, pz] = csPt(hw, hl, zc, t);
      const [qx, qz] = csPt(hw + 0.01, hl + 0.01, zc, t);
      const [rx, rz] = csPt(hw - 0.01, hl - 0.01, zc, t);
      let nx = qx - rx, nz = qz - rz;
      const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
      const y = h - fall * (pz - zc);
      const hh = ST.halfHeight * (0.35 + 0.65 * taper);
      const th = ST.thick * (0.35 + 0.65 * taper);
      ring.push([
        [px - nx * th, y - hh, pz - nz * th], [px - nx * th, y + hh, pz - nz * th],
        [px + nx * th, y + hh, pz + nz * th], [px + nx * th, y - hh, pz + nz * th],
        [px - nx * th, y - hh, pz - nz * th],
      ]);
    }
    const rp = [], ri = [];
    ring.forEach(r => r.forEach(p => rp.push(...p)));
    for (let i = 0; i < ring.length - 1; i++) for (let j = 0; j < 4; j++) {
      const a = i * 5 + j, b = i * 5 + ((j + 1) % 4), c = (i + 1) * 5 + j, d = (i + 1) * 5 + ((j + 1) % 4);
      ri.push(a, c, b, b, c, d);
    }
    const gStrap = bakedGeo(rp, ri, flatMul(rp.length / 3), flatMask(rp.length / 3));
    const mStrap = new THREE.Mesh(gStrap, matP);
    // the strap and its buckle turn together about the boot's own upright axis
    const wrap = new THREE.Group();
    wrap.rotation.y = ST.around[side] * D2R;
    wrap.add(mStrap);
    bi.add(wrap);
    // the buckle: frame, dark hole, three bars, on the strap's front
    const [bx, bz] = csPt(hw, hl, zc, 0);
    const buck = new THREE.Group();
    const [fh, ff] = ST.buckleHalf;
    const bar = (w, hgt, x, y, m, z) => {
      const b = new THREE.Mesh(paintFrom(new THREE.BoxGeometry(w, hgt, 0.0035), 1), m);
      b.position.set(x, y, z);
      buck.add(b);
    };
    const zm = 0.0028;
    bar(2 * fh, 0.0032, 0, ff, matP, zm); bar(2 * fh, 0.0032, 0, -ff, matP, zm);
    bar(0.0032, 2 * ff, -fh, 0, matP, zm); bar(0.0032, 2 * ff, fh, 0, matP, zm);
    const hole = new THREE.Mesh(paintFrom(new THREE.BoxGeometry(2 * fh - 0.004, 2 * ff - 0.004, 0.002), 1), matS);
    hole.position.z = zm - 0.0012;
    buck.add(hole);
    for (const by of [0]) bar(2 * fh - 0.005, 0.0022, 0, by, matP, zm + 0.0008);
    buck.position.set(bx, h, bz + 0.004);
    wrap.add(buck);
  }
  // scene 2: crumbs of snow where sole and deck meet
  if (!scene1) {
    const cr = new THREE.SphereGeometry(1, 8, 6);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2 + 0.35 * Math.sin(k * 2.7);
      const [hw, hl] = [S.half[0], S.half[1]];
      const [px, pz] = csPt(hw * 0.98, hl * 0.98, S.middleForward, a);
      const r = 0.004 + 0.004 * Math.abs(Math.sin(k * 3.1));
      const m = new THREE.Mesh(paintFrom(cr.clone(), 1), matC);
      m.scale.set(r * 1.5, r * 0.8, r * 1.2);
      m.position.set(px * (0.97 + 0.06 * Math.abs(Math.sin(k * 1.9))), r * 0.4, pz);
      bi.add(m);
    }
  }
  group.userData.bootPoint = (scene1 ? LEG.scene1 : LEG.scene2).bootPoint[side];
  return group;
}

// the trouser cloth as a paint material (the seat under the hem wears it in frames 0 to 49)
export const trouserPaint = (scene1, opt) => paintMat(colFor("trousers", scene1), opt);

const _pv1 = new THREE.Vector3(), _pv2 = new THREE.Vector3(), _pv3 = new THREE.Vector3(), _pv4 = new THREE.Vector3(), _pv5 = new THREE.Vector3(), _pq1 = new THREE.Quaternion(), _pq2 = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);
// capybara.js's HIP_Y (the hips above the body's zero); body2 cannot import it, capybara imports
// this file
const HIP_Y2 = 0.225;
// Place the new legs of frames 0 to 49: each tube stands on its boot's bootPoint and ends at its
// hemPoint (body space), stretched to the frame's distance; its front looks at the camera (scene
// 1 turned by 32 degrees) and the knee pad rides at its height on the tube
export function placeLegs2(rider, camera, tf) {
  const s1 = tf < 32 - 1e-6;
  for (const [name, side] of [["L", "left"], ["R", "right"]]) {
    const holder = rider.legs2[name];
    const v = s1 ? holder.userData.v1 : holder.userData.v2;
    const w = s1 ? holder.userData.v2 : holder.userData.v1;
    v.visible = true; w.visible = false;
    const boot = rider.boots2[name === "L" ? "bootL" : "bootR"];
    boot.updateWorldMatrix(true, false);
    const Bw = _pv1.set(...v.userData.pts.bootPoint[side]).applyMatrix4(boot.matrixWorld);
    const Hb = _pv2.set(v.userData.pts.hemPoint[side][0], v.userData.pts.hemPoint[side][1] + HIP_Y2, v.userData.pts.hemPoint[side][2]);
    // the boot point in body space, and the direction boot -> hem
    const Bb = _pv4.copy(Bw);
    rider.body.worldToLocal(Bb);
    const d = _pv3.copy(Hb).sub(Bb);
    const L = d.length() || 1e-6;
    // the tube's s=0 is the BOOT point: the group stands there and aims up at the hem
    v.position.copy(Bb);
    _pq1.setFromUnitVectors(UP, d.multiplyScalar(1 / L));
    v.quaternion.copy(_pq1);
    // the front looks at the camera: the direction to the camera in body space, turned into the
    // leg's own frame, made square to the leg's axis by the yaw
    const cw = _pv3.copy(camera.position);
    rider.body.worldToLocal(cw);
    cw.sub(Bb);
    cw.applyQuaternion(_pq1.clone().invert());
    // s418: the turn must send the knee pad to the LEFT of the picture (the original f24/f31 show
    // the pad on the front leg facing left); the old -turnAboutItsOwnAxis sign swung it to the
    // camera/right (probe f24: pad facing dot 0.88 at screen x right of the boot)
    v.userData.yaw.rotation.y = Math.atan2(cw.x, cw.z) + (s1 ? LEG.scene1.turnAboutItsOwnAxis * D2R : 0);
    v.userData.scaleN.scale.set(1, L, 1);
    v.userData.padH.position.y = v.userData.padS * L;
    v.userData.padH.rotation.y = v.userData.padAround * D2R;
    // the thigh crease aims at the other leg: its direction in body space, turned into the leg's
    // own frame by the leg's quaternion (the yaw rides on top of it)
    const on = side === "left" ? "R" : "L";
    const oh = rider.legs2[on];
    const ov = s1 ? oh.userData.v1 : oh.userData.v2;
    const ob = rider.boots2[on === "L" ? "bootL" : "bootR"];
    ob.updateWorldMatrix(true, false);
    _pv5.set(...ov.userData.pts.bootPoint[side === "left" ? "right" : "left"]).applyMatrix4(ob.matrixWorld);
    rider.body.worldToLocal(_pv5);
    _pv5.sub(Bb);
    const oH = _pv1.set(ov.userData.pts.hemPoint[side === "left" ? "right" : "left"][0], ov.userData.pts.hemPoint[side === "left" ? "right" : "left"][1] + HIP_Y2, ov.userData.pts.hemPoint[side === "left" ? "right" : "left"][2]);
    oH.sub(Bb);
    _pv5.add(oH).multiplyScalar(0.5);
    _pv5.applyQuaternion(_pq2.copy(v.quaternion).invert());
    v.userData.crease.rotation.y = Math.atan2(_pv5.x, _pv5.z);
  }
}
