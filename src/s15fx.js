// T51: shot 15's snow the rider leaves at the 2027 gate - the furrow he cut before the jump
// (f503-525), the loose-snow ridges on its sides, the take-off heap with its crumbs and the
// clumps thrown up at the landing. All world-space geometry on the flat snow, built once at
// init; every animated value (the furrow's grow-in, the heap's rise, the clumps' flight) is a
// pure function of the frame. The map's own furrow (src/trail.js) only shows from f526 on.
import * as THREE from "three";

// the furrow's centre line (x, z), near end first
const P = [
  [-0.33, 23.45], [-0.36, 22.4], [-0.42, 20.6], [-0.50, 18.6], [-0.55, 16.9],
  [-0.50, 15.9], [-0.25, 15.25], [0.25, 14.75], [1.9, 13.2], [3.6, 11.6], [7.4, 8.2],
];

const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const smooth01 = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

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

// the band's cross section: (offset to the right of the travel direction, height). The left of
// the line is the cut's dark wall, the right the lit bank; the edges sit under the snow plane
const PROF = [
  [-0.30, -0.006], [-0.20, 0.006], [-0.135, 0.016], [-0.09, 0.004], [0.0, 0.002],
  [0.09, 0.010], [0.135, 0.022], [0.22, 0.012], [0.30, -0.006],
];
// the tint of each column: dark wall left, groove core, lit warm bank right
const COL = [
  [0.90, 0.92, 0.97], [0.86, 0.88, 0.94], [0.40, 0.43, 0.54], [0.34, 0.37, 0.48],
  [0.36, 0.39, 0.50], [0.62, 0.65, 0.74], [0.95, 0.94, 0.92], [1.10, 1.06, 1.00], [1.06, 1.02, 0.97],
];
const profY = d => {
  for (let i = 1; i < PROF.length; i++) {
    if (d <= PROF[i][0]) {
      const f = (d - PROF[i - 1][0]) / (PROF[i][0] - PROF[i - 1][0]);
      return PROF[i - 1][1] + (PROF[i][1] - PROF[i - 1][1]) * f;
    }
  }
  return PROF[PROF.length - 1][1];
};
// the bank rises 0.0035 for every metre away from the camera
const rise = z => 0.0035 * Math.max(0, 24 - z);

export function makeS15Snow() {
  const group = new THREE.Group();
  const N = 130;
  const curve = sampleCurve(N);

  const snowMat = (color) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0 });
    m.userData.nofill = true; // loose snow wears no emissive fill (the task's "without fill")
    return m;
  };

  // ---- the furrow band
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
      const r = rise(z);
      for (let j = 0; j < PROF.length; j++) {
        const d = PROF[j][0];
        pos.push(x + rx * d, PROF[j][1] + r, z + rz * d);
        col.push(COL[j][0], COL[j][1], COL[j][2]);
      }
    }
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < PROF.length - 1; j++) {
        const a = i * PROF.length + j, b = a + 1, c = (i + 1) * PROF.length + j, e = c + 1;
        idx.push(a, b, c, b, e, c);
      }
    }
    bandGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    bandGeo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    bandGeo.setIndex(idx);
    bandGeo.computeVertexNormals();
  }
  const bandMat = snowMat("#ffffff");
  bandMat.vertexColors = true;
  const band = new THREE.Mesh(bandGeo, bandMat);
  band.castShadow = true;
  band.receiveShadow = true;
  group.add(band);

  // ---- the loose-snow ridges, one per side: a soft lumpy ridge, no beads
  const ridge = (side) => {
    const geo = new THREE.BufferGeometry();
    const pos = [], idx = [];
    const A = 9; // points across
    for (let i = 0; i <= N; i++) {
      const [x, z, sA] = curve[i];
      const [px, pz] = curve[Math.min(N, i + 1)];
      const [qx, qz] = curve[Math.max(0, i - 1)];
      let tx = px - qx, tz = pz - qz;
      const tl = Math.hypot(tx, tz) || 1e-6;
      tx /= tl; tz /= tl;
      const rx = -tz, rz = tx;
      const u = sA * 16; // arc length in metres, for the lumps
      // height: 0.030, half as high again at the near end, 45% of it far away; lumps of three
      // sizes over a high floor so the ridge stays one soft line, no beads
      const h = 0.030 * (1.5 - 1.05 * sA) *
        Math.max(0.55, Math.min(1.25, 0.75 + 0.15 * Math.sin(u * 7 + 1.3) + 0.09 * Math.sin(u * 19 + 4.1) + 0.06 * Math.sin(u * 41 + 2.2)));
      const w = 0.10 + 0.10 * (0.5 + 0.5 * Math.sin(u * 3.1 + 0.7));
      const d0 = side * 0.9 * 0.135; // starts at 0.9 of the half width, grows outward
      const r = rise(z);
      for (let j = 0; j < A; j++) {
        const v = j / (A - 1);
        const d = d0 + v * w * side;
        const y = Math.max(-0.006, h * Math.pow(Math.sin(Math.PI * v), 1.15) - 0.006) + r + profY(d) * 0.5;
        pos.push(x + rx * d, y, z + rz * d);
      }
    }
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < A - 1; j++) {
        const a = i * A + j, b = a + 1, c = (i + 1) * A + j, e = c + 1;
        idx.push(a, b, c, b, e, c);
      }
    }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, snowMat("#d8cccc"));
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  const ridgeL = ridge(-1), ridgeR = ridge(1);
  group.add(ridgeL, ridgeR);

  // ---- the take-off heap: one patch 1.3 x 0.62, round (-0.22, 23.52), soft ripples
  const heap = new THREE.Group();
  heap.position.set(-0.22, 0, 23.52);
  {
    const geo = new THREE.BufferGeometry();
    const R = 7, S = 28, pos = [], idx = [];
    for (let i = 0; i <= R; i++) {
      const r = i / R;
      for (let j = 0; j < S; j++) {
        const th = (j / S) * Math.PI * 2;
        const rip = 1 + 0.22 * Math.sin(3 * th + 0.5) * r + 0.13 * Math.sin(7 * th + 2.0) * r;
        // the rim melts into the field and sinks under the snow plane instead of ending in a cliff
        const y = 0.07 * Math.pow(Math.max(0, 1 - r * r), 1.4) * rip * (1 - smooth01((r - 0.80) / 0.20)) - 0.014 * smooth01((r - 0.80) / 0.20);
        pos.push(Math.cos(th) * 0.65 * r, y, Math.sin(th) * 0.31 * r);
      }
    }
    for (let i = 0; i < R; i++) {
      for (let j = 0; j < S; j++) {
        const j2 = (j + 1) % S;
        const a = i * S + j, b = i * S + j2, c = (i + 1) * S + j, e = (i + 1) * S + j2;
        idx.push(a, b, c, b, e, c);
      }
    }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const hm = new THREE.Mesh(geo, snowMat("#e6e2e0"));
    hm.castShadow = true;
    hm.receiveShadow = true;
    heap.add(hm);
    // 60 crumbs on it, radius 0.003 to 0.010
    const crumbGeo = new THREE.SphereGeometry(1, 6, 5);
    const crumbs = new THREE.InstancedMesh(crumbGeo, snowMat("#dcd8d6"), 60);
    const M = new THREE.Matrix4();
    for (let i = 0; i < 60; i++) {
      const r = Math.sqrt(hash(i * 3 + 1)) * 0.55, th = hash(i * 3 + 2) * Math.PI * 2;
      const x = Math.cos(th) * 0.65 * r, z = Math.sin(th) * 0.31 * r;
      const rip = 1 + 0.22 * Math.sin(3 * th + 0.5) * r + 0.13 * Math.sin(7 * th + 2.0) * r;
      const y = 0.07 * Math.pow(Math.max(0, 1 - r * r), 1.4) * rip;
      const s = 0.003 + 0.007 * hash(i * 3 + 3);
      M.makeScale(s, s * 0.7, s);
      M.setPosition(x, y + s * 0.3, z);
      crumbs.setMatrixAt(i, M);
    }
    crumbs.castShadow = true;
    heap.add(crumbs);
  }
  group.add(heap);

  // ---- 46 clumps thrown up f504.5-506.5: 9-15 frames in the air, 0.06-0.30 high, they land
  // 0.10-1.05 to the right of the heap and stay
  const clumpGeo = new THREE.SphereGeometry(1, 7, 6);
  const clumps = new THREE.InstancedMesh(clumpGeo, snowMat("#d9d2d8"), 46);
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

  function update(tf) {
    const on = tf >= 502.4 && tf <= 525.6;
    group.visible = on;
    if (!on) return;
    const g = smooth01((tf - 502.5) / 1.5);
    band.scale.y = Math.max(0.001, g);
    ridgeL.scale.y = Math.max(0.001, g);
    ridgeR.scale.y = Math.max(0.001, g);
    const hg = smooth01((tf - 502.5) / 2.5);
    heap.scale.set(0.55 + 0.45 * hg, Math.max(0.001, hg), 0.55 + 0.45 * hg);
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