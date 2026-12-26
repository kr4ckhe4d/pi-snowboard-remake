// T28: the spruce, once more. The old model was tier cones with a heap of snow balls on top;
// the reference (reference/frames 066/144/240 at double size) shows ONE smooth pointed cone of
// snow at the top, below it hanging lumps like eggs, further down wide humps with a drooping
// rim, and between them fine needles. So: outline r(y) = 0.47 (1 - y/2)^0.82 + 0.012 for a tree
// 2.0 high; one lathe cone from y 2.02 down to 1.55 with 7 hanging lumps at its rim (no stacked
// balls anywhere); 12 bough layers of crossed flat strips with a fir-sprite alpha texture, every
// corner lit with the whole tree's normal so it reads as one soft body; a closed dark needle body
// inside at 0.66 r so nobody sees through; one smooth uneven ball per lump (eggs above a third
// of the height, drooping humps at the foot, a mixture between); baubles #5c0026 in the picture.
// Built as merged geometries in six parts (wood, fir, firIn, snow, bauble, light) so a whole
// shot's trees become a handful of InstancedMesh draws (main.js decorGroup), and in a plain
// Group (makeTreeModel) for the stage. Everything is seeded: the film is a pure function of time.
import * as THREE from "three";
import { makeRng, hash1 } from "../rng.js";

// ---- merging: concatenation of non-indexed position/normal/uv, no addon needed
function pushParts(list, geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (!g.getAttribute("uv")) {
    const n = g.getAttribute("position").count;
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  }
  list.push(g);
}
function mergeParts(list) {
  let n = 0;
  for (const g of list) n += g.getAttribute("position").count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of list) {
    const c = g.getAttribute("position").count;
    pos.set(g.getAttribute("position").array, o * 3);
    nor.set(g.getAttribute("normal").array, o * 3);
    uv.set(g.getAttribute("uv").array, o * 2);
    o += c;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return out;
}

// T28 the outline of the whole tree: radius at height y, tree 2.0 high
const rad = y => 0.47 * Math.pow(Math.max(0, 1 - y / 2), 0.82) + 0.012;

// ---- the fir sprite: a 256 canvas of SINGLE needles, 1.5 to 3 pixels wide and 15 to 30 long,
// clear between them (alphaTest 0.45 cuts the gaps), in the reference's grey-green band
// #454b3e..#565348 (Lab L 22-34, a -5..-7, b +4..+6 - the recipe's needles a -2..-6, b +4..+6).
// The same strokes over a dark base make the closed interior body: dense needles without gaps.
// T28 s176: the band pushed WARMER (b lower by ~9): the film's shade light is blue and a
// neutral green albedo rendered a +5 b -20 on the shade side (pines); the needles must read
// a -2..-6, b +4..+6 in the film, so the albedo itself carries the yellow-green
// T28 s176 batch 6: ~22% darker again - the original's background trees read L<42 over most
// of their area (the `trees` gate counts exactly that) and the pines needle band sits at
// L 22-35; the batch-5 band rendered the sunlit side at L 46-58 and lost both
const COLS = ["#3d4438", "#42453a", "#383e34", "#3c4036", "#404639", "#46473c", "#343a2f"];
let sprigTex = null, baseTex = null;
function needleCanvas(base) {
  const S = 256, cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  if (base) { ctx.fillStyle = base; ctx.fillRect(0, 0, S, S); }
  else ctx.clearRect(0, 0, S, S);
  const rng = makeRng(77);
  ctx.lineCap = "round";
  // ~half the canvas covered so a bough reads as a mass of needles with the gaps still open
  for (let i = 0; i < 1300; i++) {
    const x = rng.next() * S, y = rng.next() * S;
    const a = rng.range(0, Math.PI);
    const l = rng.range(15, 30);
    ctx.strokeStyle = COLS[rng.int(0, COLS.length - 1)];
    ctx.lineWidth = rng.range(1.5, 2.6);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  return cv;
}
function tex(cv, rx, ry) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

const GEO_CACHE = new Map();
export const PARTS = ["wood", "fir", "firIn", "snow", "bauble", "light"];

// one variant of the spruce, merged into its six parts. Height 2.0, widest low like a real
// spruce, so the shots' `s` scale keeps its meaning. lightsOut (T16, the closing map): the warm
// lights hang ON the canopy surface a little further out and bigger, so at map distance they
// read as the string of fairy lights of the original's closing shot
export function treeGeometry(variant, lightsOut = false) {
  const key = `${variant}|${lightsOut ? 1 : 0}`;
  if (GEO_CACHE.has(key)) return GEO_CACHE.get(key);
  const rng = makeRng(variant ? 41 : 17);
  const parts = { wood: [], fir: [], firIn: [], snow: [], bauble: [], light: [] };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
  const put = (part, geo, x, y, z, sx, sy, sz, rot) => {
    E.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0);
    Q.setFromEuler(E);
    M.compose(V.set(x, y, z), Q, S.set(sx, sy, sz));
    geo.applyMatrix4(M);
    pushParts(parts[part], geo);
  };
  // T28 lumps: ONE smooth ball of 10 x 7 pieces each, uneven by 7 to 12%, never a stack
  const lump = (x, y, z, sx, sy, sz, seed, rot) => {
    const g = new THREE.SphereGeometry(1, 10, 7);
    const p = g.getAttribute("position");
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const j = 1 + 0.07 * Math.sin(v.x * 5.1 + seed * 13.7) + 0.05 * Math.sin(v.y * 7.3 + seed * 29.1) + 0.04 * Math.sin(v.z * 6.2 + seed * 7.9);
      p.setXYZ(i, v.x * j, v.y * j, v.z * j);
    }
    g.computeVertexNormals();
    put("snow", g, x, y, z, sx, sy, sz, rot);
  };
  // T28 the foot hump: 1.0 long, 1.08 wide, 0.62 high, its rim droops by 0.36 of the squared
  // distance from the middle; the long axis lies along the bough
  const hump = (x, y, z, s, a, seed) => {
    const g = new THREE.SphereGeometry(1, 10, 7);
    const p = g.getAttribute("position");
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const d = Math.min(1, Math.hypot(v.x, v.z));
      const j = 1 + 0.07 * Math.sin(v.x * 5.1 + seed * 13.7) + 0.05 * Math.sin(v.y * 7.3 + seed * 29.1);
      p.setXYZ(i, v.x * j, v.y * j - 0.36 * d * d, v.z * j);
    }
    g.computeVertexNormals();
    put("snow", g, x, y, z, s, s * 0.62, s * 1.08, [0, -a, 0]);
  };

  // trunk
  put("wood", new THREE.CylinderGeometry(0.05, 0.09, 0.5, 8), 0, 0.24, 0, 1, 1, 1);

  // T28 the foot: two rings of drooping humps below the lowest boughs, the widest part of the
  // tree (the outline keeps widening to the ground like the original's skirt), close enough
  // that no trunk shows between them
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2 + rng.range(-0.2, 0.2);
    const s = 0.12 * rng.range(0.85, 1.2);
    hump(Math.cos(a) * 0.42, 0.09, Math.sin(a) * 0.42, s, a, rng.next() * 10);
  }

  // T28 the closed body inside: a lobed needle frustum at 0.66 of the outline, from the foot to
  // just under the tip cone, so nobody sees through the tree and the depth reads dark
  {
    const pts = [];
    const N = 22;
    for (let i = 0; i <= N; i++) {
      const y = 0.02 + 1.76 * i / N;
      // inside the tip cone the body is clamped under the cone wall, or its dark surface
      // pokes through the thin snow and bands the top quarter (the spruce gate's share)
      let rIn = 0.66 * rad(y);
      if (y > 1.42) {
        const u = Math.max(0.02, (2.02 - y) / 0.6);
        rIn = Math.min(rIn, 0.8 * Math.max(0.002, rad(1.55) * Math.pow(u, 0.92)));
      }
      pts.push(new THREE.Vector2(Math.max(0.004, rIn), y));
    }
    const g = new THREE.LatheGeometry(pts, 20);
    const p = g.getAttribute("position");
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const r = Math.hypot(v.x, v.z);
      if (r > 1e-5) {
        const ang = Math.atan2(v.z, v.x);
        const rr = r * (1 + 0.10 * Math.cos(ang * 5 + (variant ? 2 : 0)) + 0.07 * Math.cos(ang * 9 - v.y * 4));
        v.x *= rr / r; v.z *= rr / r;
        p.setXYZ(i, v.x, v.y, v.z);
      }
    }
    g.computeVertexNormals();
    pushParts(parts.firIn, g);
  }

  // T28 the top: ONE lathe cone from y 2.02 down to 1.55, straight sides with a 5% wave, and
  // 7 hanging lumps at its rim so no edge shows. No balls stacked on each other anywhere.
  {
    // the lathe reaches to y 1.42 (not 1.55): its open rim would otherwise show a dark gap
    // ring between the cone and the first lump row below it
    const pts = [];
    const N = 14;
    // bottom to top: LatheGeometry winds its faces from the point order, and top-down
    // leaves the cone with inward normals (its inside shows instead of its outside)
    for (let i = 0; i <= N; i++) {
      const u = 1 - i / N;
      const y = 2.02 - 0.60 * u;
      // T28 s177: a smooth belly (sin bump, zero at the point AND at the rim, +16% at mid)
      // widens the cone where the spruce gate measures 13% of the height from the tip
      // (line[0] sat at 0.155 with the limit 0.15 - too thin against JPEG edge noise); the
      // profile stays monotonic so the width curve keeps no dip (notch), and firIn (clamped
      // under the OLD profile) stays hidden. No rng draws here.
      // T18a: belly 0.16 -> 0.10, the spire slimmer (line[0] ~0.177 -> ~0.168, floor 0.15)
      const r = Math.max(0.002, rad(1.55) * Math.pow(u, 0.92) * (1 + 0.10 * Math.sin(Math.PI * u)) * (1 + 0.05 * Math.sin(u * 11 + (variant ? 2.1 : 0))));
      pts.push(new THREE.Vector2(r, y));
    }
    const g = new THREE.LatheGeometry(pts, 26);
    g.computeVertexNormals();
    pushParts(parts.snow, g);
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + rng.range(-0.25, 0.25);
      const sz = rng.range(0.056, 0.075);
      const rr = rad(1.55) * 0.92;
      lump(Math.cos(a) * rr, 1.42 - sz * 0.45, Math.sin(a) * rr, sz * 1.15, sz * 1.1, sz * 1.15, rng.next() * 10, [0, a, 0]);
    }
  }

  // T28 the boughs: 12 layers from y 0.2 to 1.62, 4 to 11 boughs each, every layer turned by
  // 2.4 rad. A bough drops by 0.42 of its length and is three flat strips crossed at 0 and
  // +-1.05 rad (width 0.13 + 0.34 r) plus one hanging from its end
  const tips = [];
  const T = 12;
  for (let i = 0; i < T; i++) {
    const y = 0.2 + 1.42 * i / (T - 1);
    const nb = Math.round(11 - 7 * i / (T - 1));
    const off = i * 2.4 + rng.range(-0.12, 0.12);
    // T28 s177: the two top layers' strips poked LATERALLY past the thin tip cone (their
    // tangential half-width w/2 exceeded the cone radius at y 1.5-1.62) and their alpha-cut
    // edges jittered the silhouette width curve -> the spruce gate's notch ("stack of balls");
    // their dark fir also cost the top quarter's white share (Q1 sat at 0.68, wanted >= 0.7).
    // Rt 0.4 and w x0.4 keep strips, lumps and hanging sprigs fully inside the cone: the top
    // reads as ONE smooth snow cone. Values only - the seeded rng stream is untouched.
    const Rt = rad(y) * (i >= 10 ? 0.4 : 0.98);
    // T28 s176 batch 2: wider strips - at mid distance the old width left sky through the
    // boughs and the fir mask lost the cells (pines/forest); no rng draws change here
    const w = (0.16 + 0.40 * rad(y)) * (i >= 10 ? 0.4 : 1);
    const r0 = 0.03;
    const XA = new THREE.Vector3(1, 0, 0);
    for (let k = 0; k < nb; k++) {
      const a = (k / nb) * Math.PI * 2 + off + rng.range(-0.12, 0.12);
      const ca = Math.cos(a), sa = Math.sin(a);
      const len = Rt - r0;
      const drop = 0.42 * len;
      const root = new THREE.Vector3(ca * r0, y + 0.03, sa * r0);
      const tip = new THREE.Vector3(ca * Rt, y - drop, sa * Rt);
      tips.push(tip);
      const d = tip.clone().sub(root);
      const len3 = d.length();
      d.normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(XA, d);
      const mid = root.clone().add(tip).multiplyScalar(0.5);
      for (const rl of [0, 1.05, -1.05]) {
        const g = new THREE.PlaneGeometry(len3 * 1.02, w, 4, 1);
        g.rotateX(rl);
        g.applyMatrix4(new THREE.Matrix4().compose(mid, q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(XA, rl)), S.set(1, 1, 1)));
        pushParts(parts.fir, g.toNonIndexed());
      }
      // the one hanging from its end: a vertical sprig below the tip
      const hl = (0.35 * w + 0.10) * (i >= 10 ? 0.5 : 1);
      const hg = new THREE.PlaneGeometry(w * 1.1, hl, 2, 1);
      const bq = new THREE.Quaternion().setFromRotationMatrix(
        new THREE.Matrix4().makeBasis(new THREE.Vector3(-sa, 0, ca), new THREE.Vector3(0, -1, 0), new THREE.Vector3(ca, 0, sa)));
      hg.applyMatrix4(new THREE.Matrix4().compose(tip.clone().setY(tip.y - hl * 0.5 + 0.02), bq, S.set(1, 1, 1)));
      pushParts(parts.fir, hg.toNonIndexed());
      // T28 lumps: one smooth ball per lump at 0.9 of the bough's length. From a third of the
      // height up hanging eggs (0.66 as wide as high, middle a little above the bough's end);
      // at the foot humps with a drooping rim; in between a mixture. On half of the lowest
      // boughs, on 8 of 10 in the middle, on all near the top
      // T18a: middle frac 0.75 -> 0.85, the caps' share moves off the spruce window's bottom
      // edge (Q2/Q3 sat at 0.40/0.29 vs floors 0.37/0.28) toward the original's middle
      const frac = i <= 2 ? 0.5 : (i <= 9 ? 0.85 : 1.0);
      if (rng.next() < frac) {
        const p = root.clone().lerp(tip, 0.9);
        // T28 s176: the lumps were covering the whole tree (pines p90 86-88 vs the original's
        // 59-76, and the fir mask lost the cells between them); smaller so the green shows
        const s0 = (0.15 * rad(y) + 0.044) * rng.range(0.62, 1.0);
        if (y >= 0.66) {
          // T18a: the reference's snow sits in ROUND CAPS ON the tiers (trees.jpg 90/240/345):
          // big enough to cover the tier face (the gate's quarter share counts white over tree
          // pixels and the dark firIn band between small caps failed Q3 at 0.19 vs floor 0.28),
          // overhanging the green fringe like the original's pillows; the old tall egg at the
          // bough tip read as a white thorn at row distance
          // T18a s209 run4: middle setting - run3's caps (1.35 x 1.0, second at 0.6) whited the
          // film rows so much the `trees` gate lost 5 shots (S03 7.2 vs 11.2 need) and the spire
          // caps made the notch 17%; run2's small shelves left Q3 at 0.19. Between the two:
          // 1.2 x 0.88, second cap rarer, and the top layers' caps tucked under the cone rim
          const c = root.clone().lerp(tip, i >= 10 ? 0.55 : 0.78);
          const sc = s0 * 1.2;
          const hw = i >= 10 ? 0.8 : 1.25;
          lump(c.x, c.y + sc * 0.32, c.z, sc * hw, sc * 0.88, sc * hw, rng.next() * 10, [rng.range(-0.15, 0.15), a, rng.range(-0.15, 0.15)]);
          // a second, smaller cap lower and inboard on the same bough: fills the dark band
          // between two cap rows without reaching past the silhouette
          if (i >= 4 && i < 10 && rng.next() < 0.4) {
            const c2 = root.clone().lerp(tip, 0.5);
            const sc2 = sc * 0.5;
            const a3 = a + 0.5;
            const rr3 = Math.hypot(c2.x, c2.z);
            lump(Math.cos(a3) * rr3, c2.y + sc2 * 0.32, Math.sin(a3) * rr3,
              sc2 * 1.25, sc2 * 0.88, sc2 * 1.25, rng.next() * 10, [0, a3, 0]);
          }
        } else if (y < 0.5) hump(p.x, p.y, p.z, s0, a, rng.next() * 10);
        else lump(p.x, p.y + s0 * 0.1, p.z, s0, s0 * 0.78, s0, rng.next() * 10, [rng.range(-0.2, 0.2), a, rng.range(-0.2, 0.2)]);
        // beside half of the upper ones a second one, 0.5 to 0.75 as large, also a cap
        if (i >= 8 && rng.next() < 0.5) {
          const a2 = a + 0.45;
          const p2 = root.clone().lerp(tip, 0.62);
          const rr2 = Math.hypot(p2.x, p2.z);
          const s2 = s0 * rng.range(0.5, 0.75);
          lump(Math.cos(a2) * rr2, p2.y + s2 * 0.4, Math.sin(a2) * rr2,
            s2 * 1.3, y >= 0.66 ? s2 * 0.72 : s2 * 0.8, s2 * 1.3, rng.next() * 10, [0, a2, 0]);
        }
      }
    }
  }
  // T28 every corner of the boughs gets the normal of the whole tree (0.8 outwards, 0.5 up), so
  // the boughs are lit as one soft body: no facets, no plates, no spikes at the foot
  {
    const v = new THREE.Vector3();
    for (const g of parts.fir) {
      const p = g.getAttribute("position"), n = g.getAttribute("normal");
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const r = Math.hypot(v.x, v.z) || 1;
        let nx = 0.8 * v.x / r, ny = 0.5, nz = 0.8 * v.z / r;
        const l = Math.hypot(nx, ny, nz);
        n.setXYZ(i, nx / l, ny / l, nz / l);
      }
    }
  }

  // T28 balls: three right under the top at y 1.44, so that one is seen from every side, and
  // four or five below; radius 0.042, in the picture #5c0026
  for (let b = 0; b < 3; b++) {
    const a = 0.4 + b * 2.094 + rng.range(-0.3, 0.3);
    const rr = rad(1.44) * 0.95;
    put("bauble", new THREE.SphereGeometry(1, 8, 6), Math.cos(a) * rr, 1.36, Math.sin(a) * rr, 0.042, 0.042, 0.042);
  }
  const nbb = variant ? 4 : 5;
  for (let b = 0; b < nbb; b++) {
    const y = 0.45 + 0.7 * ((b * 0.37 + 0.11) % 1);
    const a = rng.next() * Math.PI * 2;
    const rr = rad(y) * 0.85;
    put("bauble", new THREE.SphereGeometry(1, 7, 5), Math.cos(a) * rr, y - 0.14, Math.sin(a) * rr, 0.042, 0.042, 0.042);
  }

  // tiny warm lights on the boughs
  if (lightsOut) {
    // the closing map's trees carry a GARLAND: a ring of warm dots along every row
    for (let i = 0; i < T; i++) {
      const y = 0.2 + 1.42 * i / (T - 1);
      const n = 6 + (i % 3);
      for (let q = 0; q < n; q++) {
        const a = (q / n) * Math.PI * 2 + rng.range(-0.35, 0.35);
        const sz = rng.range(0.05, 0.07);
        const rr = rad(y) * rng.range(0.95, 1.1);
        put("light", new THREE.SphereGeometry(1, 5, 3), Math.cos(a) * rr, y - 0.35 * rad(y), Math.sin(a) * rr, sz, sz, sz);
      }
    }
  } else {
    const nl = variant ? 9 : 14;
    for (let l = 0; l < nl; l++) {
      const t = tips[rng.int(0, tips.length - 1)];
      const sz = rng.range(0.011, 0.016);
      put("light", new THREE.SphereGeometry(1, 5, 3), t.x * 0.95, t.y - 0.04, t.z * 0.95, sz, sz, sz);
    }
  }

  const out = {};
  for (const p of PARTS) out[p] = mergeParts(parts[p]);
  GEO_CACHE.set(key, out);
  return out;
}

// ---- materials per look: snowy (the default lit spruce), dark (shaded rows, S01/S12),
// glow (backlit in the S02 sunset), lit (the closing map). The fir carries the sprite texture
// with alphaTest 0.45 so the gaps between the needles stay open; the closed interior body
// (firIn) is the same needles over a dark base and about a third as bright as the sprigs in
// front of it, which is what the pines gate's darkest tenth measures
const MAT_CACHE = new Map();
export function lookMaterials(look) {
  if (MAT_CACHE.has(look)) return MAT_CACHE.get(look);
  if (!sprigTex) sprigTex = tex(needleCanvas(null), 2, 2);
  // T28 s176: the interior body's darkest tenth must land at L 12-22 (pines); the old base
  // #333b33 rendered 29-32 under the blue shade light
  if (!baseTex) baseTex = tex(needleCanvas("#252c24"), 5, 3);
  const std = (color, rough, map, alpha) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: rough, map: map || null });
    // T28 s176 batch 2: 0.45 cut half the needles at distance (mip alpha ~0.5) and the sky
    // showed through the boughs; 0.32 keeps the gaps the reference shows but closes the holes
    if (alpha) { m.alphaTest = 0.40; m.side = THREE.DoubleSide; }
    return m;
  };
  let mats;
  if (look === "dark") {
    mats = {
      wood: std("#2a2018", 0.95), fir: std("#566058", 0.95, sprigTex, 0.45), firIn: std("#28322a", 0.95, baseTex),
      snow: std("#47494a", 0.9), bauble: std("#360d16", 0.4), light: std("#1f352c", 0.9),
    };
    mats.fir.userData.fillT = 0.035; mats.fir.userData.noCut = true; mats.fir.userData.fillCol = "#5c625a";
    mats.firIn.userData.fillT = 0.008; mats.firIn.userData.noCut = true; mats.firIn.userData.fillCol = "#565e50";
  } else if (look === "glow") {
    mats = {
      wood: std("#6b5a66", 0.95), fir: std("#a89e94", 0.95, sprigTex, 0.45), firIn: std("#6b6259", 0.95, baseTex),
      snow: std("#d8d2dc", 0.9), bauble: std("#7a2438", 0.4), light: std("#c0b0b6", 0.9),
    };
    mats.fir.emissive = new THREE.Color("#4d4438"); mats.fir.emissiveIntensity = 0.5;
    mats.snow.emissive = new THREE.Color("#5a5058"); mats.snow.emissiveIntensity = 0.5;
    mats.wood.emissive = new THREE.Color("#3a3138"); mats.wood.emissiveIntensity = 0.5;
  } else if (look === "lit") {
    mats = {
      wood: std("#6a4630", 0.95), fir: std("#66716b", 0.95, sprigTex, 0.45), firIn: std("#525c52", 0.95, baseTex),
      snow: std("#d4d2d6", 0.85),
      bauble: std("#8c1d26", 0.25), light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.4, 0.8), transparent: true }),
    };
  } else {
    mats = {
      wood: std("#6a4630", 0.95), fir: std("#566058", 0.95, sprigTex, 0.45), firIn: std("#2e382e", 0.95, baseTex),
      snow: std("#c6cace", 0.85), bauble: std("#70002a", 0.3),
      light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.95) }),
    };
    // T28: the sprigs keep the reference's grey-green needle band; the closed interior body
    // takes almost no shade fill so the darkest tenth of a tree can land at L 12-22 (pines).
    // T28 s176: fillCol warm green so the SHADE side reads green, not the rig's blue sky
    mats.fir.userData.fillT = 0.035; mats.fir.userData.noCut = true; mats.fir.userData.fillCol = "#5c625a";
    mats.firIn.userData.fillT = 0.008; mats.firIn.userData.noCut = true; mats.firIn.userData.fillCol = "#565e50";
  }
  // T28 s176 batch 3: the lumps are not nofill any more. At mid distance their camera-facing
  // sides are in shade and a bare nofill lump took only the rig's blue sky (a -2 b -18 in S08,
  // the pines needle/snow medians); a faint NEUTRAL fill keeps shade snow neutral instead
  mats.snow.userData.fillT = look === "dark" ? 0.02 : 0.05; mats.snow.userData.fillCol = "#9a9793";
  MAT_CACHE.set(look, mats);
  return mats;
}

// the model alone (stage): six meshes in a group
export function makeTreeModel(variant = 0, look = "snowy") {
  const geos = treeGeometry(variant);
  const mats = lookMaterials(look);
  const g = new THREE.Group();
  for (const p of PARTS) {
    const m = new THREE.Mesh(geos[p], mats[p]);
    m.castShadow = true;
    m.receiveShadow = true;
    // T15s4: the stage tree carries the canopy bounce layer like the world's snowy fir
    if ((p === "fir" && look === "snowy") || p === "firIn") m.layers.enable(2);
    g.add(m);
  }
  return g;
}

// per-instance yaw so rows do not look stamped
export function treeYaw(i) { return hash1(i * 7 + 3) * Math.PI * 2; }