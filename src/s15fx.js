// T62: shot 15's snow the rider leaves at the 2027 gate - ONE flat furrow band just above the
// snow (the T51 loft, its two loose-snow ridges and the white cake at its end are gone). All
// world-space geometry on the flat snow, built once at init; every animated value (the furrow's
// grow-in, the clumps' flight) is a pure function of the frame. The map's own furrow
// (src/trail.js) only shows from f526 on.
//
// T63: the loose snow instead of the white cake - ONE patch of round domes that melt into each
// other (x -1.25 to .65, z 20.8 to 24.7, 150 x 300 cells), the ground's own material as the
// furrow's, receiving shadows and casting none; between the lumps the patch lies .012 under
// the snow and it rises from f502.5 to f505.5. The clumps: nine hang beside the cloud on the
// left, nearly still, from f507 to f517 and then fall; forty fly off to the right in low arcs.
// Dented balls, the ground's material.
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

  // ---- T63: the loose snow - one patch of round domes. The big ones are the task's; the small
  // ones are seeded: about 90 along the furrow's left edge from z 20.9 on (.27 to .57 left of
  // the border, more of them towards its near end) and about 70 round (-.18, 23.92) up to .5
  // away. Nothing stands in the furrow or on its right side: a dome is refused where the band
  // still lies (z up to 23.62) at d -0.27 and to the right of it.
  const BIG = [
    [-0.42, 23.84, 0.085, 0.045], [-0.29, 24.02, 0.08, 0.05], [-0.05, 24.26, 0.085, 0.04],
    [-0.13, 23.74, 0.11, 0.045], [0.06, 23.92, 0.11, 0.034], [-0.55, 23.58, 0.09, 0.04],
    [-0.24, 23.62, 0.075, 0.03], [-0.68, 23.40, 0.095, 0.045], [-0.80, 23.18, 0.085, 0.042],
    [-0.74, 22.86, 0.08, 0.04], [-0.92, 23.42, 0.06, 0.026], [-0.86, 22.62, 0.06, 0.028],
    [-0.70, 22.40, 0.06, 0.026], [0.24, 24.08, 0.08, 0.018],
  ];
  // the furrow's border x at a z of the patch (the band's own table, piecewise linear)
  const borderX = z => {
    if (z >= P[0][1]) return P[0][0];
    for (let i = 0; i < P.length - 1; i++) {
      if (z <= P[i][1] && z >= P[i + 1][1]) {
        const f = (P[i][1] - z) / (P[i][1] - P[i + 1][1]);
        return P[i][0] + (P[i + 1][0] - P[i][0]) * f;
      }
    }
    return P[P.length - 1][0];
  };
  const inFurrow = (x, z) => z <= 23.62 && x - borderX(z) >= -0.27;
  const DOME = (() => {
    const out = BIG.slice();
    // T63 visual round: the left edge row seeded one by one left isolated hemispheres (spacing
    // over the falloff, each dome its own cotton ball). The 90 now run in 15 chains of 6 at
    // .06 spacing - inside 1.6r1+1.6r2 - and the chain centres are stratified along the typed
    // distribution (z from 20.9, more towards the end) ~.18 apart, less than a chain's .30:
    // consecutive chains overlap too, so the whole row melts into one low undulating bank like
    // the original's left edge, with the typed BIG domes reading as its higher lumps
    for (let c = 0; c < 15; c++) {
      const zc = 20.9 + 2.7 * Math.pow((c + 0.5) / 15, 0.7);
      const d0 = 0.28 + 0.29 * hash(c * 7 + 2);
      for (let j = 0; j < 6; j++) {
        const z = zc + (j - 2.5) * 0.06 + 0.02 * (hash(c * 7 + j * 2 + 3) - 0.5);
        const x = borderX(z) - (d0 + 0.03 * hash(c * 9 + j * 2 + 4));
        out.push([x, z, 0.024 + 0.022 * hash(c * 5 + j * 3 + 5), 0.006 + 0.016 * hash(c * 11 + j * 2 + 6)]);
      }
    }
    let made = 0, tries = 0;
    while (made < 70 && tries < 300) {
      tries++;
      const a = hash(tries * 5 + 11) * Math.PI * 2;
      const rr = 0.42 * Math.sqrt(hash(tries * 5 + 12));
      const x = -0.18 + rr * Math.cos(a), z = 23.92 + rr * Math.sin(a);
      if (inFurrow(x, z)) continue;
      made++;
      out.push([x, z, 0.014 + 0.028 * hash(tries * 5 + 13), 0.005 + 0.013 * hash(tries * 5 + 14)]);
    }
    return out;
  })();

  const NX = 150, NZ = 300;
  const patchGeo = new THREE.BufferGeometry();
  {
    const pos = [], idx = [];
    const h1 = new Float32Array((NX + 1) * (NZ + 1));
    const h2 = new Float32Array((NX + 1) * (NZ + 1));
    // every dome stamps its two highest heights onto the cells it covers: where two meet, the
    // higher one plus .35 of the lower
    for (let k = 0; k < DOME.length; k++) {
      const [cx, cz, r, H] = DOME[k];
      const R = 1.6 * r + 0.026;
      const i0 = Math.max(0, Math.ceil((cx - R + 1.25) / 1.9 * NX)), i1 = Math.min(NX, Math.floor((cx + R + 1.25) / 1.9 * NX));
      const ja = Math.max(0, Math.ceil((cz - R - 20.8) / 3.9 * NZ)), jb = Math.min(NZ, Math.floor((cz + R - 20.8) / 3.9 * NZ));
      for (let j = ja; j <= jb; j++) {
        const z = 20.8 + (3.9 * j) / NZ;
        for (let i = i0; i <= i1; i++) {
          const x = -1.25 + (1.9 * i) / NX;
          const dx = x - cx, dz = z - cz;
          const d0 = Math.hypot(dx, dz);
          if (d0 >= R) continue;
          // d measured with a wobble of .025 so that no dome is a perfect circle
          const th = Math.atan2(dz, dx);
          const wob = 0.025 * (0.6 * Math.sin(3 * th + k * 1.7) + 0.4 * Math.sin(5 * th + k * 2.9));
          const d = Math.max(0, d0 + wob);
          if (d >= 1.6 * r) continue;
          const q = 1 - (d / (1.6 * r)) * (d / (1.6 * r));
          const h = H * 1.15 * q * Math.sqrt(q);
          const o = j * (NX + 1) + i;
          if (h > h1[o]) { h2[o] = h1[o]; h1[o] = h; } else if (h > h2[o]) h2[o] = h;
        }
      }
    }
    for (let j = 0; j <= NZ; j++) {
      for (let i = 0; i <= NX; i++) {
        const o = j * (NX + 1) + i;
        pos.push(-1.25 + (1.9 * i) / NX, -0.012 + h1[o] + 0.35 * h2[o], 20.8 + (3.9 * j) / NZ);
      }
    }
    for (let j = 0; j < NZ; j++) {
      for (let i = 0; i < NX; i++) {
        const a = j * (NX + 1) + i, b = a + NX + 1, c = a + 1, d = b + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
    patchGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    patchGeo.setIndex(idx);
    patchGeo.computeVertexNormals();
    // its normals .8 their own and .2 straight up
    const n = patchGeo.attributes.normal;
    for (let i = 0; i < n.count; i++) {
      let x = n.getX(i) * 0.8, y = n.getY(i) * 0.8 + 0.2, z = n.getZ(i) * 0.8;
      const l = Math.hypot(x, y, z) || 1;
      n.setXYZ(i, x / l, y / l, z / l);
    }
    n.needsUpdate = true;
  }
  const patchMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, metalness: 0 });
  if (ground) {
    patchMat.color.copy(ground.color);
    patchMat.roughness = ground.roughness;
    patchMat.map = null;
    patchMat.normalMap = null;
    patchMat.onBeforeCompile = ground.onBeforeCompile;
  }
  patchMat.userData.nofill = true;
  const patch = new THREE.Mesh(patchGeo, patchMat);
  patch.castShadow = false;
  patch.receiveShadow = true;
  group.add(patch);

  // ---- T68: the hop's apron at f503-506. The powder discs are all young at those frames (the
  // typed windows open at 501-505.5), so their spread cannot reach the original's ~394 px wide
  // soft skirt around the board in time; a wide low mound of the ground's own snow under the
  // board does it with a settled character, rises with the hop and sinks back by f509.5 when
  // the burst is over. Ellipse rx .55 / rz .26 round (-.28, 23.35) - under the board, the first
  // centre (-.35) read ~50 px left of it - lumpy by three broad swells, .10 high, normals
  // mostly up like the patch's
  const apronGeo = (() => {
    const NI = 64, NJ = 12;
    const pos = [], idx = [];
    for (let j = 0; j <= NJ; j++) {
      const r = j / NJ;
      for (let i = 0; i <= NI; i++) {
        const th = (i / NI) * Math.PI * 2;
        const wob = 1 + 0.07 * Math.sin(3 * th + 1.2) + 0.045 * Math.sin(5 * th + 2.6) + 0.03 * Math.sin(2 * th - 0.7);
        const rr = r * wob;
        const x = -0.28 + 0.55 * rr * Math.cos(th);
        const z = 23.35 + 0.26 * rr * Math.sin(th);
        const q = Math.max(0, 1 - rr * rr);
        const y = -0.012 + 0.112 * Math.pow(q, 1.2) * (1 + 0.10 * Math.sin(4 * th + 0.9));
        pos.push(x, y, z);
      }
    }
    for (let j = 0; j < NJ; j++) {
      for (let i = 0; i < NI; i++) {
        // wound (a, c, b): r x theta points -y, so the order that faces UP is this one
        const a = j * (NI + 1) + i, b = a + NI + 1, c = a + 1, d = b + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const n = g.attributes.normal;
    for (let i = 0; i < n.count; i++) {
      let x = n.getX(i) * 0.75, y = n.getY(i) * 0.75 + 0.25, z = n.getZ(i) * 0.75;
      const l = Math.hypot(x, y, z) || 1;
      n.setXYZ(i, x / l, y / l, z / l);
    }
    n.needsUpdate = true;
    return g;
  })();
  const apronMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, metalness: 0 });
  if (ground) {
    apronMat.color.copy(ground.color);
    apronMat.roughness = ground.roughness;
    apronMat.map = null;
    apronMat.normalMap = null;
    apronMat.onBeforeCompile = ground.onBeforeCompile;
  }
  apronMat.userData.nofill = true;
  const apron = new THREE.Mesh(apronGeo, apronMat);
  apron.castShadow = false;
  apron.receiveShadow = true;
  apron.visible = false;
  group.add(apron);

  // ---- the clumps (T63): nine hang beside the cloud on the left at z 23.8, nearly still from
  // f507 to f517, then they fall; forty fly off to the right between f503.5 and f518 in low
  // arcs (.06 to .34 high, up to .9 far), most of them small
  const dentBall = () => {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const l = Math.hypot(x, y, z) || 1;
      const ux = x / l, uy = y / l, uz = z / l;
      const th = Math.atan2(uz, ux), ph = Math.acos(Math.max(-1, Math.min(1, uy)));
      const s = 1 - 0.20 * Math.max(0, Math.sin(3 * th + 0.7) * Math.sin(2.7 * ph + 1.3))
        - 0.09 * Math.max(0, Math.sin(5 * th + 2 * ph + 0.4));
      p.setXYZ(i, ux * s, uy * s, uz * s);
    }
    g.computeVertexNormals();
    return g;
  };
  const clumpMat = new THREE.MeshStandardMaterial({ color: "#d9d2d8", roughness: 0.95, metalness: 0 });
  clumpMat.userData.nofill = true;
  const clumps = new THREE.InstancedMesh(dentBall(), clumpMat, 49);
  clumps.castShadow = true;
  group.add(clumps);
  const CM = new THREE.Matrix4();
  const HANG = [
    [-0.47, 0.80, 0.020], [-0.555, 0.68, 0.009], [-0.71, 0.725, 0.014], [-0.775, 0.67, 0.012],
    [-0.74, 0.595, 0.008], [-0.40, 0.70, 0.007], [-0.62, 0.79, 0.006], [-0.86, 0.60, 0.009],
    [-0.30, 0.76, 0.007],
  ];
  const G_FALL = 9.8 / 900;
  const clumpState = (i, tf) => {
    if (i < 9) {
      const [x, y, rad] = HANG[i];
      const g = smooth01((tf - 506.8) / 0.7);
      if (g <= 0) return [x, y, 23.8, 0.0001];
      let yy = y + 0.006 * Math.sin(tf * 0.9 + i * 2.1);
      if (tf > 517) yy = y + 0.006 * Math.sin(517 * 0.9 + i * 2.1) - 0.5 * G_FALL * (tf - 517) * (tf - 517);
      return [x + 0.004 * Math.sin(tf * 0.7 + i), yy, 23.8, rad * g];
    }
    const k = i - 9;
    const te = 503.5 + 14.5 * hash(k * 7 + 1);
    const life = 9 + 5 * hash(k * 7 + 2);
    const h = 0.06 + 0.28 * Math.pow(hash(k * 7 + 3), 1.6);
    const far = 0.25 + 0.65 * hash(k * 7 + 4);
    const rad = 0.004 + 0.019 * Math.pow(hash(k * 7 + 5), 1.8);
    const sx = -0.24 + (hash(k * 7 + 6) - 0.5) * 0.24;
    const sz = 23.76 + (hash(k * 7 + 7) - 0.5) * 0.2;
    const a = (hash(k * 7 + 8) - 0.5) * 0.9;
    const ux = Math.cos(a), uz = Math.sin(a) * 0.6;
    if (tf <= te) return [sx, 0.03, sz, 0.0001];
    const u = Math.min(1, (tf - te) / life);
    if (u >= 1) return [sx + far * ux, 0.02, sz + far * uz, rad];
    return [sx + far * ux * u, 0.03 + 4 * h * u * (1 - u), sz + far * uz * u, rad];
  };

  function update(tf, groundColor) {
    const on = tf >= 502.4 && tf <= 525.6;
    group.visible = on;
    if (groundColor) {
      furrowMat.color.copy(groundColor);
      patchMat.color.copy(groundColor);
      clumpMat.color.copy(groundColor);
    }
    if (!on) return;
    const g = smooth01((tf - 502.5) / 1.5);
    band.scale.y = Math.max(0.001, g);
    patch.scale.y = Math.max(0.001, smooth01((tf - 502.5) / 3));
    // T68: the apron rises with the hop and sinks back once the burst is over
    const ar = smooth01((tf - 502.6) / 1.6);
    const as = 1 - smooth01((tf - 506.8) / 2.6);
    apron.visible = ar > 0.001 && as > 0.001;
    apron.scale.y = Math.max(0.001, ar * as);
    for (let i = 0; i < 49; i++) {
      const [x, y, z, rad] = clumpState(i, tf);
      CM.makeScale(rad, rad * 0.85, rad);
      CM.setPosition(x, y, z);
      clumps.setMatrixAt(i, CM);
    }
    clumps.instanceMatrix.needsUpdate = true;
  }

  group.traverse(m => { m.userData.thingPart = true; m.frustumCulled = false; });
  return { group, update };
}