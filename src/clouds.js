// clouds.js: T79 PART 1 - the powder he throws up, as the original's sits in the PICTURE.
// A cloud is an ellipse in the 720 x 1280 picture, frame by frame (middle x y, half widths
// RX RY, strength S, and in S09 a slope: the ellipse lies along a line of dy/dx = slope
// through its middle); straight lines between the table's frames, nothing before the first
// and after the last. It is drawn by points of its own - ONE object, at most 9000, own small
// shader: each point carries a place, a size in pixels, an opacity, a turn, a colour and is
// either a puff or a grain. A point meant for the pixel (X, Y) stands on that pixel's ray at
// the depth of the board's middle less `front` metres (front above 0 nearer to us, below 0
// behind his legs); where the ray runs down into the snow it stops .015 above it, so the
// cloud lies where the original's lies and legs and board still cover it.
// Filling, with chance numbers from fixed seeds (every frame drawn alone): `clumps` clumps,
// each with `puffs` puffs; R = root of RX x RY. A clump lives `life` frames, born at a chance
// moment, again and again at new places; u = its age 0 to 1; its place r = .82 x root of
// chance, any angle, times RX and RY, moving out from .85 to 1.15 of that while it lives;
// its radius size x R x (.7 to 1.3) x (.75 + .5 u); its fade sin(pi u)^.8. A puff sits round
// the clump's middle bell-shaped, .55 x root of (-2 ln(1 - .95 chance)) of the clump's radius,
// any angle; its size the clump's radius x (1 to 2); its picture (1 - r)^1.15 times a cloudy
// noise of three sizes, turned by chance. Light or shade: with (gx, gy) the puff's offset to
// the right and up in clump radii and h the clump's height below the cloud's middle in RY
// (above: negative), light if -.55 gx + .83 gy + bright - low x h is above 0, else shade;
// all shade puffs first, then all light ones, then the grains. Opacity a puff:
// a = -ln(1 - S) x pi x RX x RY x .8 / (N x s0^2 x .105), N = clumps x puffs,
// s0 = 1.5 x size x R, at most .8, times the clump's fade; shade 1.2 times that.
// `grains` sharp little dots of 1.5 to 4.1 px (1.5 + 2.6 x chance^3, all times `grainsize`),
// in the ellipse, one in four outside it up to 1.3 times; they live 9 to 14 frames, spread
// from .8 to 1.2, rise a little (.3 RY x 4u(1-u)) and fall; opacity .5 S (outside .75 S);
// the share `spots` of them dark #7d7488, the rest the light colour. `spatter`: grains above
// the middle fly that many times higher. A pure function of tf.
import * as THREE from "three";
import { hash1 } from "./rng.js";

const TAU = Math.PI * 2;
const MAX = 9000;
const smooth01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// the cloudy picture of a puff, 128 px: three sizes of value noise in the alpha channel
function puffTex() {
  const s = 128;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d");
  const img = g.createImageData(s, s);
  const h2 = (x, y) => {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const vn = (x, y, f) => {
    const px = x * f, py = y * f;
    const ix = Math.floor(px), iy = Math.floor(py);
    let fx = px - ix, fy = py - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = h2(ix, iy), b = h2(ix + 1, iy), d = h2(ix, iy + 1), e = h2(ix + 1, iy + 1);
    return a + (b - a) * fx + (d - a) * fy + (a - b - d + e) * fx * fy;
  };
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const u = x / s, v = y / s;
    let a = 0, amp = 0.6, f = 4;
    for (let o = 0; o < 3; o++) { a += amp * vn(u, v, f); amp *= 0.55; f *= 2.3; }
    const i = (y * s + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
    img.data[i + 3] = Math.round(Math.max(0, Math.min(1, 0.26 + 0.95 * a)) * 255);
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  return t;
}

// name; front; colours (hex sRGB, or [r g b] in linear light); what differs from the
// defaults in brackets; frame x y RX RY S (and slope as a sixth number in S09)
const TABLE = [
  { id: "S03", name: "behind the legs", front: -0.22, light: "#fad9d4", shade: "#847d8e", bright: 0,
    frames: [[57, 487, 723, 23, 23, 0], [62, 524, 697, 46, 40, 0.35], [66, 516, 673, 53, 56, 0.6], [72, 515, 661, 60, 79, 0.65], [77, 516, 682, 68, 95, 0.65]] },
  { id: "S04", name: "behind the tail", front: -0.18, light: "#fff0dd", shade: "#847d8e", bright: 0.4, clumps: 24, size: 0.3, grains: 420, spots: 0.3,
    frames: [[98, 196, 691, 24, 19, 0], [100, 175, 673, 44, 30, 0.4], [102, 174, 668, 70, 68, 0.8], [104, 152, 668, 91, 76, 0.85], [106, 135, 658, 86, 93, 0.85], [110, 111, 657, 113, 89, 0.55], [114, 131, 623, 104, 74, 0.3], [119, 71, 632, 77, 63, 0.15]] },
  { id: "S04", name: "at the hand", front: -0.05, light: "#fff0dd", shade: "#847d8e", bright: -0.25, spots: 0.6,
    frames: [[100, 360, 727, 25, 15, 0], [102, 400, 680, 50, 43, 0.45], [104, 388, 708, 43, 35, 0.5], [106, 387, 721, 33, 30, 0.5], [110, 382, 726, 25, 12, 0.2], [113, 387, 725, 20, 10, 0]] },
  { id: "S04", name: "low streak", front: 0.1, light: "#fff0dd", shade: "#847d8e", bright: 0.25, clumps: 22, size: 0.4,
    frames: [[106, 168, 736, 40, 13, 0], [110, 180, 724, 49, 17, 0.7], [114, 185, 707, 74, 22, 0.9], [119, 108, 701, 103, 31, 0.85]] },
  { id: "S06", name: "behind the legs", front: -0.22, light: "#fad9d4", shade: "#847d8e", bright: -0.1, grains: 320,
    frames: [[137, 509, 681, 27, 30, 0], [140, 523, 670, 37, 44, 0.35], [146, 530, 676, 43, 66, 0.6], [150, 545, 691, 60, 84, 0.65], [154, 563, 717, 74, 74, 0.65], [158, 629, 761, 95, 51, 0.7], [162, 637, 749, 49, 31, 0.3], [165, 588, 809, 42, 26, 0]] },
  { id: "S06", name: "high veil", front: -0.25, light: "#fad9d4", shade: "#fad9d4", size: 0.55, grains: 80, bright: 1,
    frames: [[142, 522, 608, 20, 40, 0], [146, 523, 578, 29, 72, 0.25], [150, 518, 543, 37, 87, 0.3], [154, 533, 569, 37, 74, 0.25], [158, 544, 608, 41, 61, 0]] },
  { id: "S07", name: "thrown to us", front: 0.12, light: "#ead0d0", shade: "#8d7d87", bright: 0.1, clumps: 26, size: 0.36, grains: 420, spots: 0.35,
    frames: [[195, 292, 770, 23, 17, 0], [198, 263, 757, 55, 36, 0.8], [202, 215, 757, 97, 29, 0.7], [206, 172, 738, 102, 39, 0.75], [211, 140, 715, 91, 49, 0.65]] },
  { id: "S08", name: "over the front boot", front: 0.22, light: "#d8bfc6", shade: "#d8bfc6", size: 0.45, grains: 260, spots: 0.1, bright: 0.6,
    frames: [[212, 119, 826, 50, 37, 0.55], [214, 97, 826, 71, 50, 0.55], [218, 110, 805, 74, 52, 0.55], [224, 57, 843, 53, 44, 0.15], [228, 58, 841, 51, 43, 0]] },
  { id: "S08", name: "right of the board", front: -0.16, light: "#d8bfc6", shade: "#776c7c", grains: 360, spots: 0.6,
    frames: [[212, 297, 715, 50, 83, 0.25], [218, 271, 787, 61, 96, 0.35], [224, 228, 825, 57, 66, 0.6], [228, 224, 811, 51, 77, 0.6], [233, 260, 808, 50, 62, 0.5], [239, 351, 810, 41, 33, 0]] },
  { id: "S08", name: "left of the board", front: -0.1, light: "#d8bfc6", shade: "#776c7c", bright: -0.05, grains: 300, spots: 0.2,
    frames: [[224, 40, 834, 35, 44, 0], [230, 43, 831, 46, 59, 0.4], [236, 64, 803, 70, 87, 0.6], [240, 99, 802, 95, 70, 0.5]] },
  { id: "S09", name: "wide trail", front: -0.1, light: "#e4cdcb", shade: "#9d9099", bright: 0, size: 0.42, grains: 160,
    frames: [[240, 190, 646, 51, 40, 0.45], [243, 171, 642, 65, 47, 0.5], [246, 157, 644, 62, 45, 0.55], [249, 159, 647, 61, 39, 0.5], [252, 159, 666, 61, 24, 0.3], [256, 194, 679, 48, 22, 0]] },
  { id: "S09", name: "bank, shaded", front: -0.02, light: "#d2c6ca", shade: "#8f8794", size: 0.36, clumps: 70, puffs: 8, bright: 0, low: 0.5, grains: 420, spots: 0.45, life: 20,
    frames: [[247, 0, 640, 205, 18, 0, 0.17], [249, 0, 650, 215, 18, 0.3, 0.19], [252, 0, 650, 236, 17, 0.4, 0.19], [255, 0, 664, 252, 23, 0.42, 0.145], [258, 0, 677, 285, 23, 0.4, 0.09], [261, 0, 684, 320, 26, 0.25, 0.06], [264, 0, 690, 370, 24, 0, 0.03]] },
  { id: "S09", name: "bank, lit", front: -0.02, light: "#dccfd1", shade: "#a2969f", size: 0.34, clumps: 80, puffs: 8, bright: 0.15, low: 0.5, grains: 460, spots: 0.4, life: 20,
    frames: [[254, 0, 658, 252, 23, 0, 0.145], [258, 0, 676, 285, 23, 0.4, 0.09], [261, 0, 684, 320, 27, 0.65, 0.06], [264, 0, 690, 370, 24, 0.65, 0.03], [267, 0, 695, 395, 18, 0.55, 0.02], [270, 0, 696, 370, 11, 0.35, 0.02], [272, 0, 694, 370, 8, 0.25, 0.02]] },
  { id: "S10", name: "left turn", front: -0.2, light: "#fad9d4", shade: "#847d8e", bright: -0.22, clumps: 24, size: 0.28, grains: 360, spots: 0.55,
    frames: [[275, 531, 667, 20, 30, 0], [279, 562, 662, 45, 55, 0.3], [282, 591, 670, 63, 73, 0.65], [285, 609, 678, 83, 66, 0.7], [288, 635, 677, 72, 58, 0.7], [294, 644, 691, 78, 49, 0.6], [296, 669, 704, 65, 38, 0.45], [300, 686, 690, 58, 29, 0]] },
  { id: "S10", name: "right turn, left", front: -0.06, light: "#fad9d4", shade: "#847d8e", bright: -0.1, clumps: 22, grains: 320, spots: 0.2,
    frames: [[321, 115, 740, 31, 25, 0], [324, 79, 726, 61, 58, 0.5], [326, 108, 727, 86, 70, 0.75], [328, 126, 726, 70, 73, 0.8], [332, 95, 728, 87, 84, 0.8], [334, 90, 768, 94, 38, 0.5], [337, 38, 786, 67, 39, 0]] },
  { id: "S10", name: "right turn, behind", front: -0.24, light: "#fad9d4", shade: "#847d8e", bright: 0.1,
    frames: [[322, 283, 728, 31, 31, 0], [324, 311, 726, 39, 45, 0.45], [326, 330, 717, 36, 60, 0.6], [328, 333, 736, 50, 43, 0.5], [332, 371, 755, 34, 27, 0.15], [334, 375, 761, 35, 28, 0]] },
  { id: "S10", name: "burst", front: 0.34, light: [2.2, 1.95, 2], shade: [1.05, 0.9, 0.95], clumps: 30, size: 0.42, grains: 1100, spatter: 2.6, grainsize: 1.1, spots: 0, bright: 0.35,
    frames: [[338, 179, 832, 49, 10, 0], [340, 185, 832, 84, 18, 0.7], [342, 168, 812, 82, 34, 0.6], [345, 160, 820, 62, 32, 0.62], [346, 150, 824, 80, 22, 0.5], [348, 150, 832, 60, 16, 0]] },
  { id: "S10", name: "drift left", front: -0.02, light: [1.9, 1.65, 1.7], shade: [0.9, 0.76, 0.8], clumps: 24, size: 0.5, grains: 500, spots: 0, bright: 0.35,
    frames: [[341, 30, 810, 40, 30, 0], [342, 40, 822, 50, 30, 0.4], [345, 46, 778, 58, 64, 0.6], [346, 56, 722, 84, 118, 0.8], [348, 34, 745, 62, 165, 0.75], [349, 28, 690, 56, 185, 0.6], [351, 16, 640, 52, 215, 0.35], [354, 0, 560, 48, 250, 0.12], [357, -10, 520, 40, 250, 0]] },
  { id: "S11", name: "over the tail", front: 0.14, light: "#fad9d4", shade: "#fad9d4", size: 0.5, grains: 120, spots: 0, bright: 0.6,
    frames: [[361, 380, 787, 77, 39, 0.15], [363, 446, 780, 83, 44, 0.5], [364, 430, 763, 87, 50, 0.5], [368, 380, 730, 79, 44, 0]] },
  { id: "S11", name: "behind the legs", front: -0.24, light: "#e9d3cc", shade: "#998fa0", bright: -0.02, clumps: 26, size: 0.27, grains: 420, spots: 0.6,
    frames: [[367, 580, 717, 32, 32, 0], [370, 579, 687, 55, 61, 0.65], [374, 577, 679, 58, 58, 0.7], [382, 569, 667, 68, 75, 0.8], [393, 578, 651, 78, 85, 0.85]] },
  { id: "S13", name: "left", front: -0.05, light: "#cbbcc0", shade: "#7f7888", bright: 0, size: 0.45, grains: 160, spots: 0.1,
    frames: [[455, 46, 649, 56, 79, 0.5], [458, 19, 687, 61, 61, 0.35], [461, 18, 714, 63, 42, 0.2], [464, 27, 719, 66, 37, 0.1]] },
  { id: "S13", name: "under the board", front: 0.12, light: "#a293a4", shade: "#5b4e5c", grains: 260, spots: 0.2,
    frames: [[455, 145, 748, 49, 33, 0.6], [458, 113, 744, 84, 50, 0.7], [461, 88, 749, 74, 46, 0.6], [464, 86, 744, 77, 44, 0.5]] },
];
// the colours as linear-light THREE.Colors once, at init
for (const w of TABLE) {
  const col = v => (Array.isArray(v) ? new THREE.Color().setRGB(v[0], v[1], v[2], THREE.LinearSRGBColorSpace) : new THREE.Color(v));
  w.lightC = col(w.light);
  // s377: a hex light colour at 1.0 adds nothing on sunlit snow (the red-debug at f230 showed
  // the puffs cover the right pixels but read white-on-white); the original's plume cores sit
  // BRIGHTER than the snow, as the burst/drift triples (>1 linear) already do - gain x1.7 the
  // hex-derived lights only
  if (!Array.isArray(w.light)) w.lightC.multiplyScalar(1.3);
  w.shadeC = col(w.shade);
  w.seed = 7911 + TABLE.indexOf(w) * 104729;
}
const DARK = new THREE.Color("#7d7488");

export function makeClouds() {
  const group = new THREE.Group();
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(MAX * 3);
  const size = new Float32Array(MAX);
  const alpha = new Float32Array(MAX);
  const rot = new Float32Array(MAX);
  const col = new Float32Array(MAX * 3);
  const kind = new Float32Array(MAX);
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("aAlpha", new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("aRot", new THREE.BufferAttribute(rot, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("aKind", new THREE.BufferAttribute(kind, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setDrawRange(0, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uMap: { value: puffTex() } },
    vertexShader: `
      attribute float aSize;
      attribute float aAlpha;
      attribute float aRot;
      attribute vec3 aColor;
      attribute float aKind;
      varying float vA;
      varying float vRot;
      varying vec3 vC;
      varying float vK;
      void main() {
        vA = aAlpha; vRot = aRot; vC = aColor; vK = aKind;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform sampler2D uMap;
      varying float vA;
      varying float vRot;
      varying vec3 vC;
      varying float vK;
      void main() {
        vec2 pc = gl_PointCoord - 0.5;
        float r = length(pc) * 2.0;
        if (r > 1.0) discard;
        float a;
        if (vK > 1.5) {
          a = 1.0 - smoothstep(0.30, 0.95, r);
        } else {
          float c = cos(vRot), s = sin(vRot);
          vec2 q = vec2(pc.x * c - pc.y * s, pc.x * s + pc.y * c) + 0.5;
          a = pow(1.0 - r, 1.15) * texture2D(uMap, q).a;
        }
        a *= vA;
        if (a < 0.004) discard;
        gl_FragColor = vec4(vC, a);
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 6;
  group.add(pts);

  // scratch, reused every frame: the three classes in draw order (shade, light, grains)
  const sc = {
    px: new Float32Array(MAX), py: new Float32Array(MAX), sz: new Float32Array(MAX),
    op: new Float32Array(MAX), ro: new Float32Array(MAX), cr: new Float32Array(MAX * 3),
    dep: new Float32Array(MAX),
    nShade: 0, nLight: 0, nGrain: 0,
  };
  // dep = the depth this point stands at: the board's middle less the window's front.
  // Each class has its own region of the scratch (shade 0, light 3000, grains 6000) - one
  // shared run per class index let the later class overwrite the earlier one's points
  const BASE = [0, 3000, 6000];
  const put = (cls, X, Y, s, o, r, c, dep) => {
    const cnt = cls === 0 ? ++sc.nShade : cls === 1 ? ++sc.nLight : ++sc.nGrain;
    const i = BASE[cls] + cnt - 1;
    if (cnt > 2999) { if (cls === 0) sc.nShade--; else if (cls === 1) sc.nLight--; else sc.nGrain--; return; }
    sc.px[i] = X; sc.py[i] = Y; sc.sz[i] = s; sc.op[i] = o; sc.ro[i] = r; sc.dep[i] = dep;
    sc.cr[i * 3] = c.r; sc.cr[i * 3 + 1] = c.g; sc.cr[i * 3 + 2] = c.b;
  };

  const _v = new THREE.Vector3();
  function update({ tf, mod, camera, riderOn, boardDepth }) {
    sc.nShade = sc.nLight = sc.nGrain = 0;
    if (riderOn && boardDepth > 0) {
      for (const w of TABLE) {
        if (w.id !== mod.id) continue;
        const fr = w.frames;
        if (tf < fr[0][0] || tf > fr[fr.length - 1][0]) continue;
        let i = 0;
        while (i < fr.length - 2 && tf > fr[i + 1][0]) i++;
        const A = fr[i], B = fr[i + 1];
        const t = Math.max(0, Math.min(1, (tf - A[0]) / (B[0] - A[0] || 1)));
        const cx = A[1] + (B[1] - A[1]) * t, cy = A[2] + (B[2] - A[2]) * t;
        const RX = Math.max(0.5, A[3] + (B[3] - A[3]) * t);
        const RY = Math.max(0.5, A[4] + (B[4] - A[4]) * t);
        const S = A[5] + (B[5] - A[5]) * t;
        if (S <= 0.004) continue;
        const slope = (A.length > 6 || B.length > 6) ? (A[6] || 0) + ((B[6] || 0) - (A[6] || 0)) * t : 0;
        const nl = Math.hypot(1, slope);
        const dx = 1 / nl, dy = slope / nl;   // along the slope line
        const px = -dy, py = dx;               // across it
        const R = Math.sqrt(RX * RY);
        const clumps = w.clumps ?? 18, puffs = w.puffs ?? 16;
        const N = clumps * puffs;
        const sizeP = w.size ?? 0.34, life = w.life ?? 11;
        const bright = w.bright ?? 0.15, low = w.low ?? 0.35;
        const s0 = 1.5 * sizeP * R;
        // coverage gain 1.5 (s377, after looking at the 11 frames): the typed aBase left the
        // clouds a thin wash at S .5-.85 where the original's plumes read dense
        const aBase = Math.min(0.8, 1.3 * (-Math.log(1 - S) * Math.PI * RX * RY * 0.8 / (N * s0 * s0 * 0.105)));
        const f0 = fr[0][0];
        // ---- the puffs, clump by clump
        for (let c = 0; c < clumps; c++) {
          const phase = (tf - f0) / life + hash1(w.seed + c * 7 + 1);
          const k = Math.floor(phase), u = phase - k;
          const sb = w.seed + c * 131 + k * 7919;
          // s377: clump places spread 1.28x the typed radius - at 3x the original's plumes
          // reach 1.2-1.9x the table's ellipse (f66 f285 f328), the typed .82 left a small patch
          const rr = 0.95 * Math.sqrt(hash1(sb + 1));
          const ang = TAU * hash1(sb + 2);
          const m = 0.85 + 0.3 * u;
          const lx = Math.cos(ang) * rr * m * RX, ly = Math.sin(ang) * rr * m * RY;
          const ox = lx * dx + ly * px, oy = lx * dy + ly * py;
          const clx = cx + ox, cly = cy + oy;
          const cr = sizeP * R * (0.7 + 0.6 * hash1(sb + 3)) * (0.75 + 0.5 * u);
          if (cr <= 0.2) continue;
          const fade = Math.pow(Math.sin(Math.PI * u), 0.8);
          const h = (cly - cy) / RY;
          for (let p = 0; p < puffs; p++) {
            const s2 = sb + p * 17;
            const d = 0.55 * Math.sqrt(-2 * Math.log(1 - 0.95 * hash1(s2 + 1))) * cr;
            const a2 = TAU * hash1(s2 + 2);
            const X = clx + Math.cos(a2) * d, Y = cly + Math.sin(a2) * d;
            const sz = cr * (1.15 + 0.85 * hash1(s2 + 3));
            const gx = (X - clx) / cr, gy = (cly - Y) / cr;
            const lit = -0.55 * gx + 0.83 * gy + bright - low * h > 0;
            const a = (lit ? aBase : Math.min(0.96, aBase * 1.3)) * fade;
            if (a < 0.004) continue;
            put(lit ? 1 : 0, X, Y, sz, a, TAU * hash1(s2 + 4), lit ? w.lightC : w.shadeC, boardDepth - w.front);
          }
        }
        // ---- the grains
        const grains = w.grains ?? 260, gs = w.grainsize ?? 1;
        const spots = w.spots ?? 0.45, spatter = w.spatter ?? 1;
        for (let g = 0; g < grains; g++) {
          const s3 = w.seed + 50000 + g * 13;
          const gl = 9 + 5 * hash1(s3 + 1);
          const ph = (tf - f0) / gl + hash1(s3 + 2);
          const k = Math.floor(ph), u = ph - k;
          const sb = s3 + k * 104729;
          const inside = hash1(sb + 3) < 0.75;
          // s377: grains spread with the clumps (1.0 vs .82), the original's specks run wide
          const rr = 0.95 * Math.sqrt(hash1(sb + 4)) * (inside ? 1 : 1 + 0.3 * hash1(sb + 5));
          const spread = 0.8 + 0.4 * u;
          const ang = TAU * hash1(sb + 6);
          const lx = Math.cos(ang) * rr * spread * RX, ly = Math.sin(ang) * rr * spread * RY;
          const X = cx + lx * dx + ly * px;
          const Y0 = cy + lx * dy + ly * py;
          let rise = 0.3 * RY * 4 * u * (1 - u);
          if (Y0 < cy) rise *= spatter;
          const sz = (1.5 + 2.6 * Math.pow(hash1(sb + 7), 3)) * gs;
          const o = Math.min(1, (inside ? 0.85 : 1.15) * S) * smooth01(u / 0.12) * (1 - smooth01((u - 0.72) / 0.28));
          if (o < 0.004) continue;
          put(2, X, Y0 - rise, sz, o, 0, hash1(sb + 8) < spots ? DARK : w.lightC, boardDepth - w.front);
        }
      }
    }
    // ---- write the buffer in draw order and stand every point on its pixel's ray
    let n = 0;
    const camY = camera.position.y;
    for (let i = 0; i < sc.nShade; i++) placeDepth(i, 0);
    for (let i = 0; i < sc.nLight; i++) placeDepth(i, 1);
    for (let i = 0; i < sc.nGrain; i++) placeDepth(i, 2);
    function placeDepth(i, cls) {
      i += BASE[cls];
      const X = sc.px[i], Y = sc.py[i];
      _v.set(X / 360 - 1, 1 - Y / 640, 0.5).unproject(camera);
      _v.sub(camera.position);
      const dl = _v.length() || 1e-6;
      _v.multiplyScalar(1 / dl);
      const dist = sc.dep[i] !== undefined ? sc.dep[i] : boardDepth;
      if (_v.y < -1e-6) {
        const tg = -camY / _v.y;
        // the ray's snow hit always wins (s377: the typed "stop .015 above it" with no
        // near-limit - a point whose ray runs into the snow behind the board used to float
        // at its depth and a stray dot landed on the jacket at f66)
        if (tg > 0) {
          const o = n * 3;
          pos[o] = camera.position.x + _v.x * tg;
          pos[o + 1] = 0.015;
          pos[o + 2] = camera.position.z + _v.z * tg;
          size[n] = sc.sz[i]; alpha[n] = sc.op[i]; rot[n] = sc.ro[i];
          col[o] = sc.cr[i * 3]; col[o + 1] = sc.cr[i * 3 + 1]; col[o + 2] = sc.cr[i * 3 + 2];
          kind[n] = cls;
          n++;
          return;
        }
      }
      const o = n * 3;
      pos[o] = camera.position.x + _v.x * dist;
      pos[o + 1] = camera.position.y + _v.y * dist;
      pos[o + 2] = camera.position.z + _v.z * dist;
      size[n] = sc.sz[i]; alpha[n] = sc.op[i]; rot[n] = sc.ro[i];
      col[o] = sc.cr[i * 3]; col[o + 1] = sc.cr[i * 3 + 1]; col[o + 2] = sc.cr[i * 3 + 2];
      kind[n] = cls;
      n++;
    }
    geo.setDrawRange(0, n);
    if (n) {
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aSize.needsUpdate = true;
      geo.attributes.aAlpha.needsUpdate = true;
      geo.attributes.aRot.needsUpdate = true;
      geo.attributes.aColor.needsUpdate = true;
      geo.attributes.aKind.needsUpdate = true;
    }
  }
  return { group, update, pts };
}