// fountain.js: T96 - the big jump's fountain, f349 to f360, as ONE sheet in the picture.
// The sheet stands .35 m behind the middle of the board (so the rider covers it) on the rays
// of its picture points, x 0..400 / y 40..960 of the 720x1280 picture. The share C of each
// place that is white comes from src/fountaindata.js (the measured 10 x 23 grid of 40 px cells
// at f350, 352, 353, 355, 357, 358, 360): smoothstep-weighted bilinear over the cell centres,
// clamped at the edges, straight lines between the frames; it fades in from f349 to f350 and
// ends with f360. Under the grains lies a white veil of .60 x C^1.7 on a 13 px lattice of soft
// discs; over it six layers of fine round grains, one per cell of lattices of 5.5, 6.5, 8.5,
// 11, 19 and 34 px turned against each other (theta = l x 1.44 rad) so no grid shows; a cell's
// radius is rmin + (rmax - rmin) x u^2 (small ones far more often, u a fixed hash), its share
// of filled cells f = min(1, .62 x -ln(max(.05, 1 - C))) times .8 on layers 4 and 5 and 1.1 on
// layer 6, and a cell is there with a = smooth01((f - u2) / .12 + .5); the grains drift 20 px
// right and 1.5 down per frame. Colour in linear light: white (2.5, 2.45, 2.9); of the three
// finest layers 22, 22 and 18 % of the grains are shaded at x.95 / .92 / 1.15. ONE THREE.Points
// (the stay gate counts visible MESHES, and Points never entered it - the clouds precedent),
// its own shader, depth test on and depth write off so the snow in front hides a grain by depth
// alone (NO snow clamp), renderOrder 2 between the furrows (1) and the clouds (6). A pure
// function of tf: the lattices, hashes and radii are computed once at init.
// T96c: every grain stands off its cell corner by its own random step of up to .4 of the cell
// (the corners read as a woven grid at 2.5x), the veil's discs by up to .4 of their step, and
// the cap is 36000 - the six layers together need ~31000 in the dense frames; at 9000 the
// finest layer used the whole budget and the five coarser ones were missing there.
import * as THREE from "three";
import { hash1 } from "./rng.js";
import { FOUNTAIN_FRAMES, FOUNTAIN_GRID } from "./fountaindata.js";

const MAX = 36000;
const NG = FOUNTAIN_GRID.length;         // the seven measured frames
const NR = FOUNTAIN_GRID[0].length;      // 23 rows
const NC = FOUNTAIN_GRID[0][0].length;   // 10 columns
const WHITE = new THREE.Vector3(2.5, 2.45, 2.9);
// the sheet in the picture, with the margin the veil lattice and the grains' drift need
const RX0 = -13, RX1 = 403, RY0 = 27, RY1 = 962;
// the veil: 13 px lattice of soft discs. The design's ~15 px sprites on a 13 px lattice leave
// the field at 0..1 (a dot grid, out/t96/veilcalc.mjs); 44 px discs sum to .60 x C^1.7 within
// +-25 %, which reads as the original's soft wash - the per-point alpha carries the 1/1.584
const VEIL_STEP = 13, VEIL_SIZE = 44, VEIL_GAIN = 1 / 1.584;
// the grain layers: cell px, radius px, share of the fill, shaded share and shade factor
const L_CELL = [5.5, 6.5, 8.5, 11, 19, 34];
const L_RMIN = [0.8, 1.0, 1.3, 1.6, 2.4, 3.0];
const L_RMAX = [1.7, 2.0, 2.5, 3.0, 4.2, 5.0];
const L_FILL = [1, 1, 1, 0.8, 0.8, 1.1];
const L_SHADEP = [0.22, 0.22, 0.18, 0, 0, 0];
const L_SHADEM = [0.95, 0.92, 1.15, 1, 1, 1];
const DEPTH_BEHIND = 0.35;   // the sheet stands this far behind the board's middle
const DRIFT_X = 20, DRIFT_Y = 1.5;
const smooth01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// the share C of a place that is white: smoothstep-weighted bilinear over the cell centres
// (x = 20 + 40 i, y = 60 + 40 j), clamped at the edges, straight lines between the frames
function gridSample(fi, x, y) {
  const g = FOUNTAIN_GRID[fi];
  let fx = (x - 20) / 40; fx = fx < 0 ? 0 : fx > NC - 1 ? NC - 1 : fx;
  let fy = (y - 60) / 40; fy = fy < 0 ? 0 : fy > NR - 1 ? NR - 1 : fy;
  const i0 = Math.floor(fx), j0 = Math.floor(fy);
  const i1 = Math.min(i0 + 1, NC - 1), j1 = Math.min(j0 + 1, NR - 1);
  let tx = fx - i0, ty = fy - j0;
  tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
  const a = g[j0][i0], b = g[j0][i1], c = g[j1][i0], d = g[j1][i1];
  const top = a + (b - a) * tx, bot = c + (d - c) * tx;
  return top + (bot - top) * ty;
}
function fieldC(x, y, tf) {
  let k = 0;
  while (k < NG - 2 && tf > FOUNTAIN_FRAMES[k + 1]) k++;
  const t0 = FOUNTAIN_FRAMES[k], t1 = FOUNTAIN_FRAMES[k + 1];
  const t = Math.max(0, Math.min(1, (tf - t0) / (t1 - t0)));
  const ca = gridSample(k, x, y), cb = gridSample(k + 1, x, y);
  return ca + (cb - ca) * t;
}
// the fade: 0 outside [349, 360], (tf - 349) from 349 to 350, 1 from 350 on
const envAt = tf => (tf < 349 || tf > 360 ? 0 : tf < 350 ? tf - 349 : 1);

export function makeFountain() {
  const group = new THREE.Group();
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(MAX * 3);
  const size = new Float32Array(MAX);
  const alpha = new Float32Array(MAX);
  const kind = new Float32Array(MAX);
  const gain = new Float32Array(MAX);
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("aAlpha", new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("aKind", new THREE.BufferAttribute(kind, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("aGain", new THREE.BufferAttribute(gain, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setDrawRange(0, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    uniforms: { uWhite: { value: WHITE } },
    vertexShader: `
      attribute float aSize;
      attribute float aAlpha;
      attribute float aKind;
      attribute float aGain;
      varying float vA;
      varying float vK;
      varying float vG;
      void main() {
        vA = aAlpha; vK = aKind; vG = aGain;
        gl_PointSize = aSize;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uWhite;
      varying float vA;
      varying float vK;
      varying float vG;
      void main() {
        vec2 pc = gl_PointCoord - 0.5;
        float rr = length(pc) * 2.0;
        if (rr > 1.0) discard;
        float a = vK < 0.5 ? (1.0 - rr) * (1.0 - rr) : 1.0 - smoothstep(0.45, 1.0, rr);
        a *= vA;
        if (a < 0.004) discard;
        gl_FragColor = vec4(uWhite * vG, a);
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 2;
  group.add(pts);

  // ---- the lattices, once: per layer the cell places of a rotated grid over the region the
  // grains can ever stand on (the sheet plus the whole drift), each with its fixed hashes
  const layers = [];
  {
    const driftMax = 11; // f349 to f360
    const lx0 = RX0 - DRIFT_X * driftMax - 6, lx1 = RX1 + 6;
    const ly0 = RY0 - 6, ly1 = RY1 + DRIFT_Y * driftMax + 6;
    for (let l = 0; l < 6; l++) {
      const cell = L_CELL[l], th = l * 0.61 + l * 0.83;
      const exx = Math.cos(th) * cell, exy = Math.sin(th) * cell;
      const eyx = -Math.sin(th) * cell, eyy = Math.cos(th) * cell;
      // the region's corners in lattice coordinates (ex, ey are orthogonal, |ex| = |ey| = cell)
      const inv = 1 / (cell * cell);
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (const [px, py] of [[lx0, ly0], [lx1, ly0], [lx0, ly1], [lx1, ly1]]) {
        const u = (px * exx + py * exy) * inv, v = (px * eyx + py * eyy) * inv;
        u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
      }
      const i0 = Math.floor(u0) - 1, i1 = Math.ceil(u1) + 1;
      const j0 = Math.floor(v0) - 1, j1 = Math.ceil(v1) + 1;
      const cells = [];
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const qx = i * exx + j * eyx, qy = i * exy + j * eyy;
        if (qx < lx0 || qx > lx1 || qy < ly0 || qy > ly1) continue;
        const seed = 9001 + l * 7919 + (i + 4096) * 131 + (j + 4096) * 7907;
        const u = hash1(seed + 1), u2 = hash1(seed + 2), u3 = hash1(seed + 3);
        const r = L_RMIN[l] + (L_RMAX[l] - L_RMIN[l]) * u * u;
        // T96c: the grain's own random step off the corner, up to .4 of the cell each way
        const jx = (hash1(seed + 4) - 0.5) * 0.8 * cell, jy = (hash1(seed + 5) - 0.5) * 0.8 * cell;
        cells.push(qx + jx, qy + jy, r, u2, u3);
      }
      layers.push(new Float32Array(cells));
    }
  }

  const _v = new THREE.Vector3();
  function update({ tf, mod, camera, boardDepth }) {
    let n = 0;
    const E = envAt(tf);
    if (mod.id === "S10" && E > 0 && boardDepth > 0) {
      // ---- the veil: the 13 px lattice, C at its own place, no drift
      for (let y = RY0, iy = 0; y <= RY1; y += VEIL_STEP, iy++) {
        for (let x = RX0, ix = 0; x <= RX1; x += VEIL_STEP, ix++) {
          // T96c: the disc's own random step off its lattice point, up to .4 of the step
          const seed = 5001 + ix * 131 + iy * 7907;
          const xx = x + (hash1(seed + 1) - 0.5) * 0.8 * VEIL_STEP;
          const yy = y + (hash1(seed + 2) - 0.5) * 0.8 * VEIL_STEP;
          const C = fieldC(xx, yy, tf);
          const a = 0.6 * Math.pow(C, 1.7) * E * VEIL_GAIN;
          if (a < 0.004 || n >= MAX) continue;
          const o = n * 3;
          pos[o] = xx; pos[o + 1] = yy; pos[o + 2] = 0; // replaced below by the unproject
          size[n] = VEIL_SIZE; alpha[n] = a; kind[n] = 0; gain[n] = 1;
          n++;
        }
      }
      // ---- the grains: six rotated lattices, one grain per filled cell, drifting
      const dx = DRIFT_X * (tf - 349), dy = DRIFT_Y * (tf - 349);
      for (let l = 0; l < 6 && n < MAX; l++) {
        const cells = layers[l], cnt = cells.length / 5;
        for (let c = 0; c < cnt; c++) {
          const px = cells[c * 5] + dx, py = cells[c * 5 + 1] + dy;
          if (px < RX0 || px > RX1 || py < RY0 || py > RY1) continue;
          const C = fieldC(px, py, tf);
          const f = Math.min(1, 0.62 * -Math.log(Math.max(0.05, 1 - C))) * L_FILL[l];
          // the presence formula alone gives a grain at u2 ~ 0 even where C = 0 (f = 0 ->
          // smooth01(.5) = .5): stray dots over the clean sky at f350. The C gate kills them
          // and keeps the design's density curve wherever C is meaningful
          const a = smooth01((f - cells[c * 5 + 3]) / 0.12 + 0.5) * smooth01(C / 0.05) * E;
          if (a <= 0.004) continue;
          const g = cells[c * 5 + 4] < L_SHADEP[l] ? L_SHADEM[l] : 1;
          const o = n * 3;
          pos[o] = px; pos[o + 1] = py; pos[o + 2] = 0;
          size[n] = 2 * cells[c * 5 + 2]; alpha[n] = a; kind[n] = 1; gain[n] = g;
          n++;
          if (n >= MAX) break;
        }
      }
    }
    // ---- stand every point on its pixel's ray at the board's depth plus DEPTH_BEHIND
    // (the clouds' unproject WITHOUT its snow clamp: the snow in front hides by depth alone)
    const dist = boardDepth > 0 ? boardDepth + DEPTH_BEHIND : 0;
    if (dist > 0) {
      for (let i = 0; i < n; i++) {
        _v.set(pos[i * 3] / 360 - 1, 1 - pos[i * 3 + 1] / 640, 0.5).unproject(camera);
        _v.sub(camera.position);
        const dl = _v.length() || 1e-6;
        const o = i * 3;
        pos[o] = camera.position.x + (_v.x / dl) * dist;
        pos[o + 1] = camera.position.y + (_v.y / dl) * dist;
        pos[o + 2] = camera.position.z + (_v.z / dl) * dist;
      }
    }
    geo.setDrawRange(0, n);
    if (n) {
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aSize.needsUpdate = true;
      geo.attributes.aAlpha.needsUpdate = true;
      geo.attributes.aKind.needsUpdate = true;
      geo.attributes.aGain.needsUpdate = true;
    }
  }
  return { group, update, pts };
}