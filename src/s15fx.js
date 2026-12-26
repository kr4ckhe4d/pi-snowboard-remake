// T62: shot 15's snow the rider leaves at the 2027 gate - ONE flat furrow band just above the
// snow (the T51 loft, its two loose-snow ridges and the white cake at its end are gone), the
// clumps thrown up at the landing. All world-space geometry on the flat snow, built once at
// init; every animated value (the furrow's grow-in, the clumps' flight) is a pure function of
// the frame. The map's own furrow (src/trail.js) only shows from f526 on.
//
// The band follows the task's border (the line between its dark wall and its light flank)
// through 19 measured (x, z); across it, metres to the RIGHT of the border as he rides away from
// us, the vertex colours multiply the ground's own colour by the task's factor table; the light
// side fades with t (how far the track runs straight away from us) while the dark one keeps
// .38 + .62 t, and with 1 - t the far wall stands up so its dark front reads as a line. The
// material is a clone of the ground's without its maps, with vertex colours, its colour copied
// from the ground every frame as the mounds' is.
import * as THREE from "three";

// the furrow's border (dark wall | light flank), near end first
const P = [
  [-0.335, 23.62], [-0.355, 23.0], [-0.39, 22.0], [-0.432, 21.0], [-0.475, 20.0],
  [-0.516, 19.0], [-0.55, 18.0], [-0.56, 17.45], [-0.533, 16.95], [-0.45, 16.55],
  [-0.31, 16.25], [-0.115, 15.95], [0.115, 15.7], [0.6, 15.45], [1.12, 15.1],
  [1.7, 14.8], [2.54, 14.45], [4.08, 13.75], [6.7, 12.6],
];

// metres to the right of the border -> factor for red green blue
const FACT = [
  [-0.62, 1, 1, 1], [-0.45, 1.24, 1.29, 1.14], [-0.35, 1.35, 1.39, 1.23], [-0.31, 1.34, 1.36, 1.2],
  [-0.27, 0.98, 0.98, 1], [-0.23, 0.53, 0.53, 0.62], [-0.19, 0.36, 0.38, 0.53], [-0.15, 0.32, 0.38, 0.53],
  [-0.11, 0.25, 0.31, 0.46], [-0.07, 0.25, 0.31, 0.46], [-0.03, 0.31, 0.37, 0.52], [0, 0.69, 0.67, 0.74],
  [0.04, 1.52, 1.55, 1.21], [0.08, 2.05, 2.05, 1.62], [0.12, 1.9, 1.98, 1.56], [0.16, 1.55, 1.54, 1.33],
  [0.2, 1.13, 1.15, 1.05], [0.24, 1, 1, 0.98], [0.28, 1, 1, 1],
];

// the far wall's stand-up across d: 0 at the border, .25 at -.07, .65 at -.15, 1 from -.23 to
// -.35, .6 at -.45, 0 at -.62.  ASCENDING by d - lookup() walks the table from the first row up
const WALL = [
  [-0.62, 0], [-0.45, 0.6], [-0.35, 1], [-0.23, 1], [-0.15, 0.65], [-0.07, 0.25], [0, 0],
];

// the band's columns across (the factor table's knots, denser where the left edge is ragged)
const D = [
  -0.62, -0.55, -0.48, -0.45, -0.42, -0.39, -0.35, -0.31, -0.27, -0.23, -0.19, -0.15,
  -0.11, -0.07, -0.03, 0, 0.04, 0.08, 0.12, 0.16, 0.2, 0.24, 0.28,
];

const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const smooth01 = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
// piecewise-linear lookup over a sorted-by-x table
const lookup = (tab, x) => {
  if (x <= tab[0][0]) return tab[0].slice(1);
  for (let i = 1; i < tab.length; i++) {
    if (x <= tab[i][0]) {
      const f = (x - tab[i - 1][0]) / (tab[i][0] - tab[i - 1][0]);
      return tab[i - 1].slice(1).map((v, k) => v + (tab[i][1 + k] - v) * f);
    }
  }
  return tab[tab.length - 1].slice(1);
};
const wallAt = d => {
  const v = lookup(WALL, d);
  return v[0];
};
// the ragged left edge: up to .025 to and fro between -.2 and -.4, nearer than z 19
const ragged = (d, z) => {
  const winD = Math.max(0, 1 - Math.abs(d + 0.3) / 0.1);
  const winZ = Math.max(0, Math.min(1, (z - 18.6) / 0.8));
  const w = 0.6 * Math.sin(z * 2.9 + 0.7) + 0.4 * Math.sin(z * 5.3 + 2.2);
  return 0.025 * winD * winZ * w;
};

// Catmull-Rom through P, resampled evenly by arc length
function sampleCurve(n) {
  const at = i => P[Math.max(0, Math.min(P.length - 1, i))];
  const dense = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    for (let k = 0; k < 16; k++) {
      const u = k / 16, u2 = u * u, u3 = u2 * u;
      dense.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3),
      ]);
    }
  }
  dense.push(P[P.length - 1].slice());
  const cum = [0];
  for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const total = cum[cum.length - 1] || 1e-6;
  const out = [];
  let j = 0;
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * total;
    while (j < cum.length - 2 && cum[j + 1] < s) j++;
    const f = (s - cum[j]) / Math.max(1e-9, cum[j + 1] - cum[j]);
    out.push([dense[j][0] + (dense[j + 1][0] - dense[j][0]) * f, dense[j][1] + (dense[j + 1][1] - dense[j][1]) * f, s / total]);
  }
  return out;
}

export function makeS15Snow(ground) {
  const group = new THREE.Group();
  const N = 150;
  const curve = sampleCurve(N);

  // ---- the furrow band: one flat strip, normals up, the ground's own material without its
  // maps and with vertex colours; its colour is copied from the ground every frame
  const furrowMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, metalness: 0 });
  if (ground) {
    furrowMat.color.copy(ground.color);
    furrowMat.roughness = ground.roughness;
    furrowMat.map = null;
    furrowMat.normalMap = null;
    furrowMat.onBeforeCompile = ground.onBeforeCompile;
  }
  furrowMat.userData.nofill = true;
  furrowMat.vertexColors = true;

  const bandGeo = new THREE.BufferGeometry();
  {
    const pos = [], col = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const [x, z] = curve[i];
      const [px, pz] = curve[Math.min(N, i + 1)];
      const [qx, qz] = curve[Math.max(0, i - 1)];
      let tx = px - qx, tz = pz - qz;
      const tl = Math.hypot(tx, tz) || 1e-6;
      tx /= tl; tz /= tl;
      const rx = -tz, rz = tx; // right of the travel direction (towards +x when heading -z)
      // t: how far the track runs straight away from us (1 on the first part, 0 where it runs
      // across); the last segment of the table already runs across at -tz ~ 0.4
      const t = Math.max(0, Math.min(1, (Math.max(0, -tz) - 0.4) / 0.6));
      // the band fades out over its last .16 m at z 23.6
      const f = Math.max(0, Math.min(1, (23.62 - z) / 0.16));
      const base = 0.012 + 0.0035 * Math.max(0, 23.4 - z);
      for (let j = 0; j < D.length; j++) {
        const d0 = D[j];
        const d = d0 + ragged(d0, z);
        const fac = lookup(FACT, d0);
        const c = fac.map(v => (v >= 1 ? 1 + (v - 1) * t : 1 + (v - 1) * (0.38 + 0.62 * t)));
        const y = f * (base + 0.062 * (1 - t) * wallAt(d)) + (1 - f) * 0.004;
        pos.push(x + rx * d, y, z + rz * d);
        col.push(c[0], c[1], c[2]);
      }
    }
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < D.length - 1; j++) {
        const a = i * D.length + j, b = a + 1, c = (i + 1) * D.length + j, e = c + 1;
        idx.push(a, b, c, b, e, c);
      }
    }
    bandGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    bandGeo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    bandGeo.setIndex(idx);
    bandGeo.computeVertexNormals();
  }
  const band = new THREE.Mesh(bandGeo, furrowMat);
  band.castShadow = true;
  band.receiveShadow = true;
  group.add(band);

  // ---- 46 clumps thrown up f504.5-506.5: 9-15 frames in the air, 0.06-0.30 high, they land
  // 0.10-1.05 to the right of the take-off spot and stay (T63 rebuilds them with the powder)
  const clumpGeo = new THREE.SphereGeometry(1, 7, 6);
  const clumpMat = new THREE.MeshStandardMaterial({ color: "#d9d2d8", roughness: 0.95, metalness: 0 });
  clumpMat.userData.nofill = true;
  const clumps = new THREE.InstancedMesh(clumpGeo, clumpMat, 46);
  clumps.castShadow = true;
  group.add(clumps);
  const CM = new THREE.Matrix4();
  const clumpState = (i, tf) => {
    const tb = 504.5 + 2.0 * hash(i * 5 + 1);
    const life = 9 + 6 * hash(i * 5 + 2);
    const h = 0.06 + 0.24 * hash(i * 5 + 3);
    const rad = 0.004 + 0.019 * hash(i * 5 + 4);
    const lr = 0.10 + 0.95 * hash(i * 5 + 5);
    const jx = (hash(i * 5 + 6) - 0.5) * 0.2, jz = (hash(i * 5 + 7) - 0.5) * 0.12;
    const sx = -0.22 + jx, sz = 23.52 + jz, sy = 0.05;
    const lx = -0.22 + 0.35 + lr, lz = 23.52 + jz * 1.5 - 0.15 * hash(i * 5 + 8);
    if (tf <= tb) return [sx, sy, sz, rad];
    const u = Math.min(1, (tf - tb) / life);
    if (u < 1) {
      const x = sx + (lx - sx) * u, z = sz + (lz - sz) * u;
      const y = sy + (0.012 - sy) * u + 4 * h * u * (1 - u);
      return [x, y, z, rad];
    }
    return [lx, 0.012, lz, rad];
  };

  function update(tf, groundColor) {
    const on = tf >= 502.4 && tf <= 525.6;
    group.visible = on;
    if (groundColor) furrowMat.color.copy(groundColor);
    if (!on) return;
    const g = smooth01((tf - 502.5) / 1.5);
    band.scale.y = Math.max(0.001, g);
    for (let i = 0; i < 46; i++) {
      const [x, y, z, rad] = clumpState(i, tf);
      CM.makeScale(rad, rad * 0.8, rad);
      CM.setPosition(x, y, z);
      clumps.setMatrixAt(i, CM);
    }
    clumps.instanceMatrix.needsUpdate = true;
  }

  group.traverse(m => { m.userData.thingPart = true; m.frustumCulled = false; });
  return { group, update };
}