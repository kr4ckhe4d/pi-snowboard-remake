// T99m: the three firs of scene 1 (frames 0 to 31), the first picture of the film. One geometry
// per tree, painted with vertex colours on an unlit two-sided material without fog; every colour
// goes through invert() of body2.js and is mixed AFTER the inversion. The tree's own frame: the
// camera's side is +z, the picture's right is +x, the foot at y 0, the tip at y 2. The tables are
// the measured numbers of reference/opening-trees.json (read-only), typed in here.
import * as THREE from "three";
import { invert } from "./body2.js";

const D2R = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

// ---- the measured tables (reference/opening-trees.json) ----
export const OPENING = {
  inside: [25, 38, 29],
  colourPairs: [
    { light: [174, 171, 185], dark: [92, 95, 112] },
    { light: [124, 125, 142], dark: [82, 88, 106] },
    { light: [243, 234, 226], dark: [196, 184, 186] },
    { light: [204, 192, 197], dark: [138, 131, 138] },
    { light: [166, 161, 172], dark: [98, 105, 126] },
  ],
  body: [[0.0, 0.44], [0.07, 0.46], [0.24, 0.43], [0.44, 0.385], [0.64, 0.33], [0.81, 0.285],
    [0.98, 0.24], [1.1, 0.205], [1.38, 0.155], [1.55, 0.13], [1.66, 0.105], [1.76, 0.07],
    [1.9, 0.025], [2.0, 0.0]],
  tip: [[1.5, 0.02], [1.53, 0.12], [1.57, 0.142], [1.62, 0.13], [1.69, 0.105], [1.76, 0.08],
    [1.86, 0.052], [1.94, 0.03], [1.985, 0.014], [2.0, 0]],
  trees: {
    middle: {
      track: [[0, 286, -125, 325], [6, 295, -111, 308], [9, 298, -104, 300], [12, 297, -92, 295],
        [18, 286, -67, 285], [21, 278, -55, 280], [24, 271, -24, 266], [31, 271, 50, 232]],
      wide: 1, lightFrom: [0.5, 0.8, 0.2],
      needles: { dark: [28, 42, 32], pale: [76, 96, 78] },
      tip: { light: [226, 214, 222], dark: [150, 148, 165] },
      pads: [[-0.136, 1.621, 0.038, 0.096, 0, 0, 0, 0], [-0.148, 1.462, 0.036, 0.105, 0, 0, 1, 0],
        [-0.139, 1.338, 0.036, 0.068, 0, 0.1, 1, 0], [-0.053, 1.655, 0.044, 0.091, 0, 0.1, 0, 0],
        [-0.101, 1.406, 0.033, 0.062, 0, 0.2, 0, 0], [0.027, 1.389, 0.05, 0.042, 0, 0.4, 0, 0],
        [0.121, 1.626, 0.044, 0.085, 0, 0, 0, 0], [0.142, 1.485, 0.03, 0.102, 0, 0, 0, 0],
        [0.157, 1.335, 0.036, 0.082, -8, 0, 0, 0], [0.071, 1.536, 0.03, 0.042, 0, 0.2, 0, 0],
        [-0.213, 1.205, 0.047, 0.085, 0, 0.1, 1, 1], [-0.154, 1.202, 0.053, 0.071, 0, 0.3, 0, 0],
        [-0.038, 1.131, 0.059, 0.088, 0, 0.35, 0, 0], [0.104, 1.205, 0.065, 0.076, 0, 0.45, 0, 0],
        [0.213, 1.207, 0.041, 0.082, 0, 0.1, 0, 1], [0.222, 1.077, 0.024, 0.065, 0, 0, 0, 1],
        [-0.269, 0.845, 0.056, 0.096, 0, 0.1, 1, 1], [-0.192, 0.788, 0.065, 0.085, 12, 0.4, 0, 0],
        [-0.027, 0.876, 0.074, 0.076, 0, 0.4, 0, 0], [0.151, 0.899, 0.071, 0.071, 0, 0.45, 0, 0],
        [0.251, 0.919, 0.038, 0.085, -20, 0, 1, 1], [0.284, 0.794, 0.053, 0.088, -10, 0.2, 0, 0],
        [-0.249, 0.519, 0.109, 0.088, 8, 0.5, 0, 0], [-0.027, 0.514, 0.086, 0.082, 0, 0.45, 0, 0],
        [0.142, 0.483, 0.047, 0.079, -38, 0.1, 0, 0], [0.243, 0.452, 0.083, 0.068, -10, 0.35, 0, 0],
        [0.349, 0.562, 0.059, 0.068, -40, 0.1, 1, 1], [0.154, 0.389, 0.059, 0.028, 0, 0.2, 0, 0],
        [-0.192, 0.271, 0.097, 0.07, 0, 0.5, 0, 0], [0.094, 0.259, 0.091, 0.07, 0, 0.5, 0, 0],
        [0.328, 0.235, 0.071, 0.058, -20, 0.3, 1, 1], [-0.38, 0.25, 0.078, 0.064, 15, 0.3, 1, 1]],
    },
    left: {
      track: [[0, -13, -500, 400], [9, 20, -409, 370], [21, 21, -348, 350], [31, 45, -235, 300]],
      wide: 1.14, lightFrom: [0.55, -0.3, 0.45],
      needles: { dark: [25, 39, 29], pale: [66, 88, 67] },
      tip: { light: [166, 161, 172], dark: [98, 105, 126] },
      pads: [[-0.017, 0.637, 0.173, 0.094, 0, 0.5, 4, 0], [0.199, 1.033, 0.046, 0.096, -14, 0.1, 4, 0],
        [0.213, 0.767, 0.11, 0.063, -30, 0.35, 4, 0], [0.309, 0.711, 0.082, 0.093, -38, 0.3, 4, 0],
        [0.369, 0.644, 0.043, 0.078, -10, 0.1, 4, 0], [0.161, 0.326, 0.163, 0.093, -8, 0.25, 4, 0],
        [0.175, 0.259, 0.072, 0.07, 6, 0.15, 4, 0], [0.271, 0.237, 0.055, 0.089, -14, 0.1, 4, 0],
        [0.065, 0.304, 0.077, 0.059, 6, 0.15, 4, 0], [0.391, 0.344, 0.091, 0.074, -20, 0.1, 1, 1],
        [0.213, 0.513, 0.036, 0.019, -10, 0.2, 0, 0], [0.261, 0.485, 0.022, 0.015, 0, 0.2, 0, 0],
        [-0.054, 1.175, 0.144, 0.101, -8, 0.45, 4, 0], [0.054, 1.385, 0.029, 0.084, -6, 0, 4, 0],
        [-0.087, 1.568, 0.128, 0.089, 0, 0.4, 4, 0], [0.042, 0.057, 0.096, 0.022, 0, 0.3, 1, 0],
        [0.17, 0.111, 0.058, 0.02, 0, 0.3, 1, 0]],
    },
    right: {
      track: [[0, 871, -270, 500], [6, 888, -257, 480], [12, 862, -238, 470], [18, 802, -213, 470],
        [26, 784, -155, 450], [31, 760, -110, 430]],
      wide: 1, lightFrom: [-0.55, 0.6, 0.58],
      needles: { dark: [30, 40, 28], pale: [104, 108, 74] },
      tip: { light: [243, 234, 226], dark: [196, 184, 186] },
      pads: [[-0.107, 1.648, 0.031, 0.118, 0, 0.05, 2, 0], [-0.145, 1.515, 0.031, 0.062, 20, 0.05, 2, 0],
        [-0.176, 1.42, 0.033, 0.07, 12, 0.05, 2, 0], [-0.114, 1.408, 0.04, 0.068, 0, 0.1, 2, 0],
        [-0.194, 1.318, 0.025, 0.051, 10, 0.05, 2, 0], [-0.152, 1.318, 0.031, 0.051, 0, 0.1, 2, 0],
        [-0.109, 1.287, 0.029, 0.051, 0, 0.1, 2, 0], [-0.234, 1.169, 0.031, 0.082, 8, 0.1, 2, 0],
        [-0.174, 1.172, 0.042, 0.073, 0, 0.25, 3, 0], [-0.116, 1.206, 0.031, 0.051, 0, 0.2, 3, 0],
        [-0.25, 1.062, 0.022, 0.056, 10, 0.05, 2, 0], [-0.223, 0.949, 0.054, 0.042, 10, 0.2, 3, 0],
        [-0.129, 0.958, 0.049, 0.048, 0, 0.2, 3, 0], [-0.326, 0.839, 0.027, 0.096, 14, 0, 2, 1],
        [-0.268, 0.856, 0.067, 0.076, 10, 0.3, 3, 0], [-0.116, 0.856, 0.045, 0.096, 0, 0.2, 3, 0],
        [-0.299, 0.586, 0.076, 0.118, 20, 0.1, 1, 1], [-0.121, 0.569, 0.06, 0.101, 0, 0.35, 0, 0],
        [-0.33, 0.304, 0.058, 0.107, 0, 0.1, 1, 1], [-0.174, 0.239, 0.087, 0.096, 0, 0.55, 0, 0],
        [-0.281, 0.18, 0.036, 0.045, 0, 0.2, 1, 0]],
    },
  },
};

// the baubles of scene 1: dark at the rim, a red glow in the middle (T99m item 3)
export const OPENING_BALLS = {
  dark: [58, 0, 14], light: [158, 0, 36], edge: [96, 8, 34],
  lightFrom: [0.14, -0.05, 1], from: 0.55, to: 1, edgeStrength: 0.2,
};

// the body's radius at a height, the line held outside its ends
function radiusAt(line, y) {
  if (y <= line[0][0]) return line[0][1];
  for (let i = 0; i + 1 < line.length; i++) {
    if (line[i + 1][0] >= y) {
      const t = (y - line[i][0]) / (line[i + 1][0] - line[i][0]);
      return lerp(line[i][1], line[i + 1][1], t);
    }
  }
  return line[line.length - 1][1];
}

function rngOf(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

// a pile of positions/colours/indices
class Bld {
  constructor() { this.pos = []; this.col = []; this.idx = []; }
  get n() { return this.pos.length / 3; }
  vert(x, y, z, c) { this.pos.push(x, y, z); this.col.push(c[0], c[1], c[2]); return this.n - 1; }
  tri(a, b, c) { this.idx.push(a, b, c); }
  quad(a, b, c, d) { this.idx.push(a, b, c, a, c, d); }
}

function geoOf(b) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(b.col, 3));
  g.setIndex(b.idx);
  return g;
}

// one tree: the dark inside, the needle tufts on the camera half, the snow pads, the white top
export function openingTreeGeometry(spec, treeNo) {
  const b = new Bld();
  const wide = spec.wide;
  const invInside = invert(OPENING.inside);
  const invNd = invert(spec.needles.dark), invNp = invert(spec.needles.pale);
  const invTipD = invert(spec.tip.dark), invTipL = invert(spec.tip.light);
  const pairs = OPENING.colourPairs.map(p => [invert(p.light), invert(p.dark)]);
  const LF = new THREE.Vector3(...spec.lightFrom).normalize();

  // a. the dark inside: the body line at .84 of its radius, from .02 to 1.72
  const inner = [[0.02, radiusAt(OPENING.body, 0.02)]];
  for (const [y, r] of OPENING.body) if (y > 0.02 && y < 1.72) inner.push([y, r]);
  inner.push([1.72, radiusAt(OPENING.body, 1.72)]);
  {
    const rings = [];
    for (const [y, r] of inner) {
      const ring = [];
      for (let i = 0; i < 24; i++) {
        const th = (i / 24) * Math.PI * 2;
        ring.push(b.vert(Math.sin(th) * r * 0.84 * wide, y, Math.cos(th) * r * 0.84 * wide, invInside));
      }
      rings.push(ring);
    }
    for (let j = 0; j + 1 < rings.length; j++) {
      for (let i = 0; i < 24; i++) {
        const i2 = (i + 1) % 24;
        b.quad(rings[j][i], rings[j][i2], rings[j + 1][i2], rings[j + 1][i]);
      }
    }
  }

  // b. needle tufts, only on the camera's half
  const rnd = rngOf(1234 + treeNo * 7777);
  for (let y = 0.05; y <= 1.661; y += 0.062) {
    const R = 0.95 * radiusAt(OPENING.body, y) * wide;
    const tufts = Math.max(4, Math.round(R * 3.46 / 0.062));
    const part = 3.5 / tufts;
    for (let k = 0; k < tufts; k++) {
      const ang = -1.75 + part * (k + 0.1 + 0.8 * rnd());
      const yr = y + (rnd() * 2 - 1) * 0.03;
      const rootR = R * (0.82 + 0.14 * rnd());
      const rad = [Math.sin(ang), 0, Math.cos(ang)];
      const tan = [Math.cos(ang), 0, -Math.sin(ang)];
      const o1 = (rnd() * 2 - 1) * 0.25, o2 = (rnd() * 2 - 1) * 0.25;
      const down = 0.5 + 0.65 * rnd();
      const d = [rad[0] + tan[0] * o1, o2 - down, rad[2] + tan[2] * o1];
      const dl = Math.hypot(d[0], d[1], d[2]) || 1;
      d[0] /= dl; d[1] /= dl; d[2] /= dl;
      const L = (0.10 + 0.05 * rnd()) * (0.6 + R);
      const bright = 0.45 + 0.8 * rnd();
      const fr = rnd();
      const frost = Math.max(0, fr - 0.6) * (0.4 + Math.abs(Math.sin(ang)));
      const p0 = [rad[0] * rootR, yr, rad[2] * rootR];
      for (let q = 0; q < 60; q++) {
        const start = rnd() * 0.75;
        const p = [p0[0] + d[0] * start * L, p0[1] + d[1] * start * L, p0[2] + d[2] * start * L];
        const lat = (rnd() * 2 - 1) * 0.55, upv = -0.55 + 0.9 * rnd(), outv = -0.4 + 0.95 * rnd();
        const nd = [d[0] + tan[0] * lat + rad[0] * outv, d[1] + upv, d[2] + tan[2] * lat + rad[2] * outv];
        const nl = Math.hypot(nd[0], nd[1], nd[2]) || 1;
        nd[0] /= nl; nd[1] /= nl; nd[2] /= nl;
        const len = (0.38 + 0.24 * rnd()) * L;
        const nm = 0.7 + 0.6 * rnd();
        const sR = (0.15 + 0.6 * start) * bright * nm;
        const sT = (0.6 + (0.5 / 0.75) * start) * bright * nm;
        // the root edge lies square to the needle as seen in the picture (the tree faces +z):
        // cross(needle, z) = (ny, -nx, 0)
        let ex = nd[1], ey = -nd[0];
        let el = Math.hypot(ex, ey);
        if (el < 1e-4) { ex = 1; ey = 0; el = 1; }
        ex = ex / el * 0.0036; ey = ey / el * 0.0036;
        const fr10 = frost * 0.10, fr16 = frost * 0.16;
        const cr = clamp(sR, 0, 1), ct = clamp(sT, 0, 1);
        const cR = [lerp(invNd[0], invNp[0], cr) + fr10, lerp(invNd[1], invNp[1], cr) + fr10, lerp(invNd[2], invNp[2], cr) + fr10];
        const cT = [lerp(invNd[0], invNp[0], ct) + fr16, lerp(invNd[1], invNp[1], ct) + fr16, lerp(invNd[2], invNp[2], ct) + fr16];
        const v1 = b.vert(p[0] + ex, p[1] + ey, p[2], cR);
        const v2 = b.vert(p[0] - ex, p[1] - ey, p[2], cR);
        const v3 = b.vert(p[0] + nd[0] * len, p[1] + nd[1] * len, p[2] + nd[2] * len, cT);
        b.tri(v1, v2, v3);
      }
    }
  }

  // c. the pads: one closed 30 x 20 surface per row
  const NA = 30, NH = 20;
  spec.pads.forEach((row, ri) => {
    const [across, py, hw, hh, tilt, arch, cp, behind] = row;
    const s = 3.7 * ri + treeNo;
    const Rb = radiusAt(OPENING.body, py) * wide;
    const phi = Math.asin(clamp(across / (Rb + 0.012), -1, 1));
    const centre = behind
      ? [across, py, -0.06]
      : [Math.sin(phi) * (Rb + 0.024), py, Math.cos(phi) * (Rb + 0.024)];
    const rot = behind ? 0 : 0.75 * phi;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const tau = tilt * D2R, ct = Math.cos(tau), st = Math.sin(tau);
    const oz = Math.min(hw, hh) / 2 + 0.02;
    // the grid: theta round, polar down; smooth normals accumulated from the faces
    const P = [], N = [], grid = [];
    for (let j = 0; j <= NH; j++) {
      const rowIdx = [];
      const ph = (j / NH) * Math.PI;
      for (let i = 0; i < NA; i++) {
        const th = (i / NA) * Math.PI * 2;
        const a = Math.sin(ph) * Math.sin(th), h = Math.cos(ph), o = Math.sin(ph) * Math.cos(th);
        const e = 1 + 0.05 * Math.sin(4 * a + s) * Math.cos(3 * h + 2 * s) + 0.03 * Math.sin(9 * a + 3 * s) * Math.sin(8 * h + s);
        const w = ss(0.15, -0.8, h);
        const pull = w * hh * (0.9 * arch * Math.pow(Math.cos(Math.PI / 2 * a), 1.5)
          + 0.07 * Math.sin(7 * a + 5 * s) + 0.05 * Math.sin(15 * a + 3 * s));
        const x = a * hw * (1 - 0.1 * clamp(h, 0, 1)) * e;
        const y = h * hh * e + pull;
        const z = o * oz;
        // the tilt in the picture's plane, then the turn round the upright axis, then the place
        const xt = x * ct + y * st, yt = -x * st + y * ct;
        const xr = xt * cr + z * sr, zr = -xt * sr + z * cr;
        P.push([centre[0] + xr, centre[1] + yt, centre[2] + zr]);
        N.push([0, 0, 0]);
        rowIdx.push(P.length - 1);
      }
      grid.push(rowIdx);
    }
    const face = (a1, a2, a3) => {
      const ux = P[a2][0] - P[a1][0], uy = P[a2][1] - P[a1][1], uz = P[a2][2] - P[a1][2];
      const vx = P[a3][0] - P[a1][0], vy = P[a3][1] - P[a1][1], vz = P[a3][2] - P[a1][2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      N[a1][0] += nx; N[a1][1] += ny; N[a1][2] += nz;
      N[a2][0] += nx; N[a2][1] += ny; N[a2][2] += nz;
      N[a3][0] += nx; N[a3][1] += ny; N[a3][2] += nz;
    };
    for (let j = 0; j < NH; j++) {
      for (let i = 0; i < NA; i++) {
        const i2 = (i + 1) % NA;
        face(grid[j][i], grid[j][i2], grid[j + 1][i2]);
        face(grid[j][i], grid[j + 1][i2], grid[j + 1][i]);
      }
    }
    const pair = pairs[cp];
    const base = b.n;
    for (let j = 0; j <= NH; j++) {
      for (let i = 0; i < NA; i++) {
        const vi = grid[j][i];
        const n = N[vi];
        const nl = Math.hypot(n[0], n[1], n[2]) || 1;
        // the grid winds inward, so the outward normal is -n
        const c = -(n[0] * LF.x + n[1] * LF.y + n[2] * LF.z) / nl;
        const share = Math.pow(ss(-0.5, 1, c), 1.25);
        b.vert(P[vi][0], P[vi][1], P[vi][2], [
          lerp(pair[1][0], pair[0][0], share),
          lerp(pair[1][1], pair[0][1], share),
          lerp(pair[1][2], pair[0][2], share)]);
      }
    }
    for (let j = 0; j < NH; j++) {
      for (let i = 0; i < NA; i++) {
        const i2 = (i + 1) % NA;
        b.quad(base + j * NA + i, base + j * NA + i2, base + (j + 1) * NA + i2, base + (j + 1) * NA + i);
      }
    }
  });

  // d. the white top: the tip line, 24 faces, 6 percent uneven (sine of 5 times the angle)
  {
    const segs = 24;
    const rings = [];
    for (const [y, r] of OPENING.tip) {
      const ring = [];
      for (let i = 0; i < segs; i++) {
        const th = (i / segs) * Math.PI * 2;
        const ac = Math.sin(th), out = Math.cos(th);
        const v = 0.25 - 0.75 * ac + 0.3 * out;
        const share = ss(-0.1, 0.9, v) * ss(1.55, 1.8, y);
        const rr = r * (1 + 0.06 * Math.sin(5 * th));
        ring.push(b.vert(ac * rr, y, out * rr, [
          lerp(invTipD[0], invTipL[0], share),
          lerp(invTipD[1], invTipL[1], share),
          lerp(invTipD[2], invTipL[2], share)]));
      }
      rings.push(ring);
    }
    for (let j = 0; j + 1 < rings.length; j++) {
      for (let i = 0; i < segs; i++) {
        const i2 = (i + 1) % segs;
        b.quad(rings[j][i], rings[j][i2], rings[j + 1][i2], rings[j + 1][i]);
      }
    }
  }

  return geoOf(b);
}

// the unlit two-sided material without fog that the vertex colours sit on
export function openingTreeMaterial() {
  return new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
}