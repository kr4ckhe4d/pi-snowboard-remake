// T18a s210: the spruce rebuilt to the outside recipe (tasks.md T18a, tried in a copy: every
// tree check passes). The tree is a 2.0-high cone of needles: outline rad(y) = 0.47 (1 - y/2)^0.82
// + 0.012; 12 layers of boughs whose RIDGE is a roof of needle strips (dark at the trunk, pale
// at the rim, nothing above the ridge) with a steeper pair below and a curtain across at 0.82;
// round pillows of snow lie ON the boughs (never stacked, never hanging eggs); the top is one
// smooth cone y 2.02-1.66 with 13 small pillows winding down under it - no bare spike; a closed
// UNLIT needle body at 0.70 rad keeps nobody seeing through. The old model (T28) hung the snow
// in upright white candles and spikes (the `streaks` gate) and left bare cones on top.
// Built as merged geometries in six parts (wood, fir, firIn, snow, bauble, light) so a whole
// shot's trees become a handful of InstancedMesh draws (main.js decorGroup), and in a plain
// Group (makeTreeModel) for the stage. Everything is seeded: the film is a pure function of time.
import * as THREE from "three";
import { makeRng, hash1 } from "../rng.js";

// ---- merging: concatenation of non-indexed position/normal/uv/color, no addon needed
function pushParts(list, geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (!g.getAttribute("uv")) {
    const n = g.getAttribute("position").count;
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  }
  list.push(g);
}
function mergeParts(list) {
  let n = 0, hasCol = false;
  for (const g of list) {
    n += g.getAttribute("position").count;
    if (g.getAttribute("color")) hasCol = true;
  }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  const col = hasCol ? new Float32Array(n * 3) : null;
  let o = 0;
  for (const g of list) {
    const c = g.getAttribute("position").count;
    pos.set(g.getAttribute("position").array, o * 3);
    nor.set(g.getAttribute("normal").array, o * 3);
    uv.set(g.getAttribute("uv").array, o * 2);
    if (col) {
      const gc = g.getAttribute("color");
      for (let i = 0; i < c; i++) {
        if (gc) { col[(o + i) * 3] = gc.getX(i); col[(o + i) * 3 + 1] = gc.getY(i); col[(o + i) * 3 + 2] = gc.getZ(i); }
        else { col[(o + i) * 3] = col[(o + i) * 3 + 1] = col[(o + i) * 3 + 2] = 1; }
      }
    }
    o += c;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  if (col) out.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return out;
}

// the outline of the whole tree: radius at height y, tree 2.0 high
const rad = y => 0.47 * Math.pow(Math.max(0, 1 - y / 2), 0.82) + 0.012;
const lerp = (a, b, t) => a + (b - a) * t;
const mix3 = (A, B, t) => [lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)];
const sstep = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };

// ---- the sprig: one 256 canvas of a single fir sprig (recipe step 2): a stem from (128,2) to
// (128,238) with 460 needles of 30 px at 0.3-1 rad on both sides, ten pairs of side twigs with
// 110 needles of 24 px each; root to end #383e36 #545b50 #747a6d #979c8e, a few #bdc0b6.
// Repeat 1 x 1: every bough strip carries the whole sprig, so the needles run along the bough.
// T18a s211 (outside a-d): one step darker - mostly #383e36/#545b50 at the root, mostly
// #747a6d at the end, #979c8e only here and there (no near-white tips).
// T35 note: a greener albedo was tried (SPRIG_COLS one step toward green) and REVERTED - it
// moved the backdrop gate 73 -> 74; the red-brown read is left to the shade/fill side.
const SPRIG_COLS = ["#383e36", "#545b50", "#747a6d"];
function sprigCanvas() {
  const S = 256, cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, S, S);
  const rng = makeRng(913);
  ctx.lineCap = "round";
  const colAt = t => (rng.next() < 0.06 ? "#979c8e" : SPRIG_COLS[Math.min(2, Math.floor(t * 3 + rng.next() * 0.999))]);
  const stroke = (x0, y0, ang, len, w, t) => {
    ctx.strokeStyle = colAt(t);
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + Math.cos(ang) * len, y0 + Math.sin(ang) * len);
    ctx.stroke();
  };
  // the stem: (128,2) tip to (128,238) root; needles at 0.3-1 rad from it on both sides
  for (let i = 0; i < 460; i++) {
    const y = 2 + 236 * rng.next();
    const t = y / 238;
    const s = rng.next() < 0.5 ? 1 : -1;
    stroke(128, y, (s > 0 ? 0 : Math.PI) + s * rng.range(0.3, 1) * 0.9, 30, rng.range(1.8, 3.2), t);
  }
  // ten pairs of side twigs from y = 4 + 20 i
  for (let i = 0; i < 10; i++) {
    const y = 4 + 20 * i;
    const t = y / 238;
    const L = (46 + 66 * Math.sin(Math.PI * (0.2 + 0.7 * i / 9))) * rng.range(0.8, 1.1);
    for (const s of [1, -1]) {
      const ang = (s > 0 ? 0 : Math.PI) - s * rng.range(0.5, 0.8);
      const x1 = 128 + Math.cos(ang) * L, y1 = y + Math.sin(ang) * L;
      ctx.strokeStyle = colAt(t);
      ctx.lineWidth = rng.range(2.2, 3.2);
      ctx.beginPath(); ctx.moveTo(128, y); ctx.lineTo(x1, y1); ctx.stroke();
      for (let j = 0; j < 110; j++) {
        const q = rng.next();
        const nx = lerp(128, x1, q), ny = lerp(y, y1, q);
        const s2 = rng.next() < 0.5 ? 1 : -1;
        stroke(nx, ny, ang + s2 * rng.range(0.3, 0.9), 24, rng.range(1.8, 2.8), t + 0.1);
      }
    }
  }
  return cv;
}
// ---- the closed interior body's texture (recipe step 1; T35: the inner body's picture is the
// original's dark needle mass): base #1a1f18 with 1500 short strokes of 10-22 px in #12160f
// #3a4136 #5f665a, repeated 4 x 4
function baseCanvas() {
  const S = 256, cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#1a1f18";
  ctx.fillRect(0, 0, S, S);
  const rng = makeRng(555);
  ctx.lineCap = "round";
  const C = ["#12160f", "#3a4136", "#5f665a"];
  for (let i = 0; i < 1500; i++) {
    const x = rng.next() * S, y = rng.next() * S;
    const a = rng.range(0, Math.PI * 2);
    const l = rng.range(10, 22);
    ctx.strokeStyle = C[rng.int(0, 2)];
    ctx.lineWidth = rng.range(1.4, 2.4);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  return cv;
}
// reverse the winding of every triangle (swap vertices t and t+1) so a strip shows its BACK
// to an outside viewer; every attribute is swapped in step
function flipWinding(geo) {
  const attrs = Object.values(geo.attributes);
  const count = geo.getAttribute("position").count;
  for (let t = 0; t < count; t += 3) {
    const i0 = t, i1 = t + 1;
    for (const at of attrs) {
      const c = at.itemSize;
      for (let k = 0; k < c; k++) {
        const va = at.getComponent(i0, k), vb = at.getComponent(i1, k);
        at.setComponent(i0, k, vb); at.setComponent(i1, k, va);
      }
    }
  }
  for (const at of attrs) at.needsUpdate = true;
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

// one variant of the spruce, merged into its six parts.
// T18i s222: the `far` variant is OUT (its zigzag-lit rims made the far trees pale); near and
// far trees are the same geometry now.
export function treeGeometry(variant, lightsOut = false) {
  const key = `${variant}|${lightsOut ? 1 : 0}`;
  if (GEO_CACHE.has(key)) return GEO_CACHE.get(key);
  const rng = makeRng(variant ? 41 : 17);
  // T18i: a second stream for the needles and pillows so their draws stay put when the bough
  // loop's own draws change
  const trng = makeRng(variant ? 73 : 29);
  // T35 (s240): a THIRD stream for the cushion skirts. The skirts were the only new draws inside
  // pillow(); on trng they shifted every cushion and tuft after the first one on each tree, and
  // four sky-low backdrop points (S01 f31, S04 f90, S09 f240 249) fell under moved cushions and
  // tufts. On their own stream the trng layout stays the one every gate was calibrated against.
  const srng = makeRng(variant ? 401 : 397);
  const parts = { wood: [], fir: [], firIn: [], snow: [], bauble: [], light: [] };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
  const put = (part, geo, x, y, z, sx, sy, sz, rot) => {
    E.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0);
    Q.setFromEuler(E);
    M.compose(V.set(x, y, z), Q, S.set(sx, sy, sz));
    geo.applyMatrix4(M);
    pushParts(parts[part], geo);
  };

  // trunk (the closed body covers it from y 0.1 up)
  put("wood", new THREE.CylinderGeometry(0.05, 0.09, 0.5, 8), 0, 0.24, 0, 1, 1, 1);

  // step 1: the closed interior body - a lathe of 0.70 rad(y) from y 0.1 to 1.72, drawn in to
  // half below y 0.3, slightly lumpy; no ring of humps at the foot
  {
    const pts = [];
    const N = 22;
    for (let i = 0; i <= N; i++) {
      const y = 0.1 + 1.62 * i / N;
      let r = 0.70 * rad(y);
      if (y < 0.3) r *= 0.5 + 0.5 * (y / 0.3);
      pts.push(new THREE.Vector2(Math.max(0.004, r), y));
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

  // step 5 helper: a pillow - a ball of 14 x 9 pieces, tilted outwards; widths per height
  // (0.5 below: 1.10 x 0.76, 1.1 above: 0.9 x 1.0).
  // T18i step 6: painted shade - vertex colour 0.46 0.46 0.54 underneath to 0.92 0.90 0.92 on
  // top, smooth between -0.55 and +0.70 of the unit ball BEFORE it is squeezed and drooped.
  // T35: the cushion - its upper half 1.25 times as high and its lower half 0.5 times (a dome
  // lying on the bough), the rim drooping by 0.40 d^2, the surface uneven by 0.06; the rows from
  // height 1.0 to 1.4 blend back to the old round form. Under every cushion below y 1.55 a
  // skirt of 44 single-triangle needles looks out and down (the green under the white).
  const pillow = (x, y, z, r, y0, tilt, a, seed) => {
    const g = new THREE.SphereGeometry(1, 14, 9);
    const p = g.getAttribute("position");
    const v = new THREE.Vector3();
    const col = new Float32Array(p.count * 3);
    const tb = sstep(1.0, 1.4, y0);
    const upS = lerp(1.25, 1.0, tb), dnS = lerp(0.5, 1.0, tb);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const c = mix3([0.50, 0.50, 0.56], [0.97, 0.95, 0.96], sstep(-0.55, 0.70, v.y));
      col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
      const d = Math.min(1, Math.hypot(v.x, v.z));
      const j = 1 + 0.035 * Math.sin(v.x * 4.7 + seed * 13.7) + 0.025 * Math.sin(v.y * 6.3 + seed * 29.1);
      const yy = v.y * j;
      p.setXYZ(i, v.x * j, yy * (yy > 0 ? upS : dnS) - 0.40 * d * d, v.z * j);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    if (y < 1.55) {
      // T35 (s240): the fringe hangs UNDER the cushion instead of reaching sideways: the drop
      // range is biased down (0.7-1.4 instead of 0.15-1.3 - a documented deviation, decisions
      // s240) and the azimuth and root ring are narrower, so the needles look out and
      // down from below the rim (the done-when's "green needles looking out below") and the
      // mid-height silhouette stays inside the calibrated width of the tree.
      for (let j = 0; j < 44; j++) {
        const az = a + srng.range(-1.0, 1.0);
        const rr = r * srng.range(0.3, 0.55);
        const below = r * srng.range(0.05, 0.38);
        const drop = srng.range(0.7, 1.4);
        const L = r * srng.range(0.4, 0.75);
        const kk = srng.range(0.7, 1.25);
        const hx = Math.cos(az), hz = Math.sin(az);
        const rx = x + hx * rr, ry = y - below, rz = z + hz * rr;
        const dl = Math.hypot(1, drop);
        const dx = hx / dl, dy = -drop / dl, dz = hz / dl;
        const wx = -hz * 0.011, wz = hx * 0.011;
        const ng = new THREE.BufferGeometry();
        ng.setAttribute("position", new THREE.BufferAttribute(new Float32Array([
          rx - wx, ry, rz - wz,
          rx + wx, ry, rz + wz,
          rx + dx * L, ry + dy * L, rz + dz * L,
        ]), 3));
        ng.setAttribute("normal", new THREE.BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0]), 3));
        ng.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0.5, 0.5, 0.5, 0.5, 0.5, 0.5]), 2));
        ng.setAttribute("color", new THREE.BufferAttribute(new Float32Array([
          0.6 * kk, 0.65 * kk, 0.55 * kk,
          0.6 * kk, 0.65 * kk, 0.55 * kk,
          2.0 * kk, 2.3 * kk, 1.75 * kk,
        ]), 3));
        pushParts(parts.fir, ng);
      }
    }
    let sx = 1.05, sy = 0.72;
    if (y0 >= 1.1) { sx = 0.9; sy = 1.0; }
    else if (y0 > 0.5) { const t = (y0 - 0.5) / 0.6; sx = lerp(1.05, 0.9, t); sy = lerp(0.72, 1.0, t); }
    E.set(0, 0, 0);
    Q.setFromAxisAngle(new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), tilt);
    M.compose(V.set(x, y, z), Q, S.set(r * sx, r * sy, r * sx));
    g.applyMatrix4(M);
    pushParts(parts.snow, g);
  };

  // steps 3-4: the boughs. 12 layers; every bough a ridge from r 0.03 to R with a ROOF of two
  // needle strips sloping 0.55 rad down (nothing rises above the ridge), a steeper pair (1.15,
  // 0.8 w) hanging from the roof edge and a curtain across at 0.82. Vertex colours: the roof is
  // dark at the trunk (0.42) and pale at the rim (2.9), growing brighter to the bough end.
  const tips = [];
  // recipe step 4 (kept per the outside note: do NOT darken instead of fixing the geometry)
  const ROOF_R0 = [0.42, 0.42, 0.42], ROOF_R1 = [1.9, 1.95, 1.72];
  const ROOF_M0 = [0.75, 0.77, 0.70], ROOF_M1 = [2.9, 2.95, 2.55];
  const CURT_0 = [0.75, 0.77, 0.70], CURT_1 = [2.9, 2.95, 2.55];
  // uvMode: "roofP"/"roofN" put the sprig stem ALONG the bough (root at the trunk, end at the
  // bough tip) and show one half of the picture (stem at the ridge -> side at the rim); "pair"
  // like roofP; "curtain" shows the whole picture hanging down. `flip` reverses the winding so
  // the strip shows its BACK to an outside viewer (the sun then leaves the green dark).
  const strip = (root, dir, side, len, wHalf, ang, cRoot, cEnd, cRim0, cRim1, curtain, uvMode, flip) => {
    const g = new THREE.PlaneGeometry(len, wHalf * 2, 6, 2);
    const p = g.getAttribute("position");
    const uvA = g.getAttribute("uv");
    const n = p.count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = p.getX(i) / len + 0.5;
      const q = p.getY(i) / (wHalf * 2) + 0.5;
      const along = mix3(cRoot, cEnd, u);
      const c = curtain ? mix3(cRim0, cRim1, q) : mix3(along, mix3(cRim0, cRim1, u), q);
      col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
      let tx, ty;
      if (uvMode === "curtain") { tx = u; ty = q; }
      else if (uvMode === "roofN") { tx = 0.5 - 0.5 * q; ty = u; }
      else { tx = 0.5 + 0.5 * q; ty = u; }
      uvA.setXY(i, tx, ty);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const X = dir.clone();
    const Y = side.clone().multiplyScalar(Math.cos(ang)).add(new THREE.Vector3(0, -Math.sin(ang), 0));
    const Z = new THREE.Vector3().crossVectors(X, Y).normalize();
    Y.crossVectors(Z, X).normalize();
    const bq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
    const mid = root.clone().add(dir.clone().multiplyScalar(len / 2))
      .add(side.clone().multiplyScalar(Math.cos(ang) * wHalf))
      .add(new THREE.Vector3(0, -Math.sin(ang) * wHalf, 0));
    if (curtain) mid.copy(root).add(new THREE.Vector3(0, -wHalf, 0));
    g.applyMatrix4(new THREE.Matrix4().compose(mid, bq, S.set(1, 1, 1)));
    const geo = g.toNonIndexed();
    if (flip) flipWinding(geo);
    pushParts(parts.fir, geo);
  };

  const T = 12;
  // T35: every bough's direction and tip, per row, so the ten baubles can hang at the branch
  // whose direction is nearest their target angle
  const rowsB = [];
  for (let i = 0; i < T; i++) {
    const y = 0.17 + 1.45 * Math.pow(i / 11, 0.94);
    const R0 = rad(y);
    const nb = Math.max(4, Math.round(4 + 7.5 * R0 / 0.45));
    const off = i * 2.4 + rng.range(-0.12, 0.12);
    for (let k = 0; k < nb; k++) {
      const a = (k / nb) * Math.PI * 2 + off + rng.range(-0.12, 0.12);
      const ca = Math.cos(a), sa = Math.sin(a);
      const R = R0 * rng.range(0.9, 1.1);
      const root = new THREE.Vector3(ca * 0.03, y + 0.06, sa * 0.03);
      const tip = new THREE.Vector3(ca * R, y + 0.06 - (0.42 * R + 0.03), sa * R);
      tips.push(tip);
      (rowsB[i] = rowsB[i] || []).push({ a, tip });
      const dir = tip.clone().sub(root);
      const len = dir.length();
      dir.normalize();
      const side = new THREE.Vector3(-sa, 0, ca);
      // T18a s211: wider needle roofs so the dark fir green reads as the tree's body (the
      // `trees` gate needs fir-green over half the original's cells); the white stays on pillows.
      const w = 0.20 + 0.46 * R;
      for (const s of [1, -1]) {
        // the roof: one strip each side, sloping down 0.55 rad, together w wide; the stem lies
        // on the ridge; one half of each roof shows its BACK (flip) so the green stays dark
        const sd = side.clone().multiplyScalar(s);
        // T18i step 1: the winding is reversed for s < 0 (was s > 0), so BOTH halves of the
        // roof show their back and the sun leaves them dark - the zigzag steps are gone
        strip(root, dir, sd, len, w / 4, 0.55, ROOF_R0, ROOF_R1, ROOF_M0, ROOF_M1, false, s > 0 ? "roofP" : "roofN", s < 0);
        // the steeper pair (outside c): starts at the SAME ridge as the roof and runs the whole
        // bough at 1.15 rad, it does not hang at the roof's rim
        const e0 = root.clone().add(dir.clone().multiplyScalar(len * 0.06));
        const e1 = root.clone().add(dir.clone().multiplyScalar(len));
        const d2 = e1.clone().sub(e0);
        const l2 = d2.length();
        d2.normalize();
        strip(e0, d2, sd, l2, w * 0.2, 1.15, mix3(ROOF_R0, ROOF_R1, 0.6), ROOF_R1, ROOF_M0, ROOF_M1, false, s > 0 ? "roofP" : "roofN", s < 0);
      }
      // the curtain across at 0.82 of the bough, hanging 0.1 + 0.3 R; whole picture, back out
      const croot = root.clone().lerp(tip, 0.82);
      strip(croot, side, new THREE.Vector3(0, -1, 0), 0.9 * w, (0.1 + 0.3 * R) / 2, 0, CURT_0, CURT_0, CURT_0, CURT_1, true, "curtain", true);
      // T18i step 4: needle tufts - on the lower eight layers, two fans of 17 one-triangle
      // needles, one rooted at 0.97 of the bough and one at 0.74 of it (0.85 as long); the
      // front side looks UP so they catch the light. None on the four top layers.
      if (i < 8) {
        for (const [fq, lf] of [[0.97, 1], [0.74, 0.85]]) {
          const c = root.clone().lerp(tip, fq);
          for (let j = 0; j < 17; j++) {
            const spread = -1.3 + 2.6 * (j / 16) + trng.range(-0.12, 0.12);
            const drop = trng.range(0.10, 0.75);
            const L = (0.15 + 0.10 * R) * trng.range(0.7, 1.15) * lf;
            const ha = a + spread;
            const hx = Math.cos(ha), hz = Math.sin(ha);
            const dl = Math.hypot(1, drop);
            const dx = hx / dl, dy = -drop / dl, dz = hz / dl;
            const wx = -hz * 0.0065, wz = hx * 0.0065;
            const g = new THREE.BufferGeometry();
            g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([
              c.x - wx, c.y, c.z - wz,
              c.x + wx, c.y, c.z + wz,
              c.x + dx * L, c.y + dy * L, c.z + dz * L,
            ]), 3));
            g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0]), 3));
            g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0.5, 0.5, 0.5, 0.5, 0.5, 0.5]), 2));
            g.setAttribute("color", new THREE.BufferAttribute(new Float32Array([
              0.70, 0.74, 0.66, 0.70, 0.74, 0.66, 2.3, 2.55, 2.1,
            ]), 3));
            pushParts(parts.fir, g);
          }
        }
      }
      // T18i step 5: pillows evenly spread instead of by chance, q = k + 2i: lowest three
      // layers where q % 3 is not 0, layers 3 to 7 every second bough, layers 8 and 9 where
      // q % 4 is not 0, above that all; a second small pillow beside only 10% of them
      const q = k + 2 * i;
      const hasPillow = i < 3 ? q % 3 !== 0 : i <= 7 ? q % 2 === 0 : i <= 9 ? q % 4 !== 0 : true;
      if (hasPillow) {
        const r = (0.16 * R + 0.043) * trng.range(0.72, 1.2);
        const c = root.clone().lerp(tip, (i >= 10 ? 0.68 + trng.range(-0.10, 0.10) : Math.min(0.95, Math.max(0.45, 0.78 + trng.range(-0.35, 0.35)))));
        const a1 = a + trng.range(-0.5, 0.5), rr1 = Math.hypot(c.x, c.z);
        pillow(Math.cos(a1) * rr1, c.y + r * trng.range(0.25, 0.75), Math.sin(a1) * rr1, r, y, 0.38, a1, trng.next() * 10);
        if (trng.next() < 0.28) {
          const r2 = r * trng.range(0.42, 0.65);
          const a2 = a + trng.range(0.4, 0.9);
          const rr2 = Math.hypot(c.x, c.z) * 0.82;
          const c2 = root.clone().lerp(tip, 0.55);
          pillow(Math.cos(a2) * rr2, c2.y + r2 * 0.45, Math.sin(a2) * rr2, r2, y, 0.38, a2, trng.next() * 10);
        }
      }
    }
  }

  // step 6: the top - a smooth cone ONLY from y 2.02 to 1.66, uneven by 10%, and under it 13
  // small pillows winding down. No bare spike is left.
  {
    const pts = [];
    const N = 12;
    for (let i = 0; i <= N; i++) {
      const u = 1 - i / N;              // 0 at the tip (y 2.02), 1 at the foot (y 1.66)
      const y = 2.02 - 0.36 * u;
      const r = Math.max(0.002, rad(1.68) * Math.pow(u, 0.95) * (1 + 0.10 * Math.sin(u * 7 + (variant ? 2.1 : 0))));
      pts.push(new THREE.Vector2(r, y));
    }
    const g = new THREE.LatheGeometry(pts, 26);
    g.computeVertexNormals();
    // T18i step 6: the rest of the tree's snow is plain 0.9
    {
      const p = g.getAttribute("position");
      const col = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0.9; }
      g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    }
    pushParts(parts.snow, g);
    for (let j = 0; j < 13; j++) {
      const y = 1.83 - 0.033 * j;
      const a = j * 2.4;
      const r = 0.025 + 0.0030 * j;
      const rr = rad(y) - 0.55 * r;
      pillow(Math.cos(a) * rr, y, Math.sin(a) * rr, r, y, 0.2, a, j * 3.1);
    }
  }

  // step 4: every strip's normal 0.34 outwards and 0.94 up - the low sun must not paint an
  // upright bright stripe on every bough (the `streaks` gate). After the top block so the
  // cushions' needle skirts (T35) get the same normals as the bough strips.
  {
    const v = new THREE.Vector3();
    for (const g of parts.fir) {
      const p = g.getAttribute("position"), n = g.getAttribute("normal");
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const r = Math.hypot(v.x, v.z) || 1;
        const nx = 0.34 * v.x / r, nz = 0.34 * v.z / r;
        const l = Math.hypot(nx, 0.94, nz);
        n.setXYZ(i, nx / l, 0.94 / l, nz / l);
      }
    }
  }

  // step 7 (T35): ten dark wine baubles hang free at the tips - one on each of the rows
  // 9 8 7 6 5 4 3 2 1 5 (0 = the lowest of the 12), at the branch whose direction is nearest
  // 0.4 + 2.4 b (+1.1 on the second variant); the ball's middle 0.045 further out than the tip
  // and 0.035 below it, radius 0.060 in 18 x 12 faces, a brown cap on top.
  const BROWS = [9, 8, 7, 6, 5, 4, 3, 2, 1, 5];
  const TAU = Math.PI * 2;
  for (let b = 0; b < 10; b++) {
    const list = rowsB[BROWS[b]] || [];
    const target = 0.4 + 2.4 * b + (variant ? 1.1 : 0);
    let best = null, bd = 1e9;
    for (const br of list) {
      let d = (br.a - target) % TAU;
      if (d > Math.PI) d -= TAU;
      if (d < -Math.PI) d += TAU;
      if (Math.abs(d) < bd) { bd = Math.abs(d); best = br; }
    }
    if (!best) continue;
    const t = best.tip;
    const rl = Math.hypot(t.x, t.z) || 1;
    const cx = t.x + (t.x / rl) * 0.045, cy = t.y - 0.035, cz = t.z + (t.z / rl) * 0.045;
    put("bauble", new THREE.SphereGeometry(1, 18, 12), cx, cy, cz, 0.060, 0.060, 0.060);
    put("wood", new THREE.CylinderGeometry(0.014, 0.017, 0.02, 8), cx, cy + 0.060, cz, 1, 1, 1);
  }

  // tiny warm lights on the boughs (the closing map hangs a garland along every row)
  if (lightsOut) {
    for (let i = 0; i < T; i++) {
      const y = 0.17 + 1.45 * Math.pow(i / 11, 0.94);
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
// glow (backlit in the S02 sunset), lit (the closing map). The fir carries the sprig texture
// with alphaTest 0.4 and the vertex colours of step 4; the interior body is UNLIT (the recipe):
// a MeshBasicMaterial of #cfd4ca over its own dark needle texture, so its shade side stays a
// dark needle mass and the sun cannot stripe it.
const MAT_CACHE = new Map();
let sprigTex = null, baseTex = null;
export function lookMaterials(look) {
  if (MAT_CACHE.has(look)) return MAT_CACHE.get(look);
  if (!sprigTex) sprigTex = tex(sprigCanvas(), 1, 1);
  if (!baseTex) baseTex = tex(baseCanvas(), 4, 4);
  const std = (color, rough, map, alpha) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: rough, map: map || null });
    // T18a s211: the alpha value is the cut threshold; 0.30 keeps more needle pixels at distance
    // (the dark interior body blocks any sky show-through) so the fir-green coverage holds up.
    if (alpha) { m.alphaTest = alpha; m.side = THREE.DoubleSide; }
    return m;
  };
  let mats;
  if (look === "dark") {
    mats = {
      wood: std("#2a2018", 0.95), fir: std("#566058", 0.95, sprigTex, 0.30),
      firIn: new THREE.MeshBasicMaterial({ color: "#8f9690", map: baseTex }),
      snow: std("#8b899c", 0.9), bauble: std("#46001e", 0.30), light: std("#1f352c", 0.9),
    };
    mats.fir.userData.fillT = 0.035; mats.fir.userData.noCut = true; mats.fir.userData.fillCol = "#5c625a";
  } else if (look === "glow") {
    mats = {
      wood: std("#6b5a66", 0.95), fir: std("#a89e94", 0.95, sprigTex, 0.45),
      firIn: new THREE.MeshBasicMaterial({ color: "#cfd4ca", map: baseTex }),
      snow: std("#ffffff", 0.9), bauble: std("#46001e", 0.30), light: std("#c0b0b6", 0.9),
    };
    mats.fir.emissive = new THREE.Color("#4d4438"); mats.fir.emissiveIntensity = 0.5;
    mats.snow.emissive = new THREE.Color("#5a5058"); mats.snow.emissiveIntensity = 1.5;
    mats.wood.emissive = new THREE.Color("#3a3138"); mats.wood.emissiveIntensity = 0.5;
  } else if (look === "lit") {
    mats = {
      wood: std("#6a4630", 0.95), fir: std("#66716b", 0.95, sprigTex, 0.45),
      firIn: new THREE.MeshBasicMaterial({ color: "#cfd4ca", map: baseTex }),
      snow: std("#d4d2d6", 0.85),
      bauble: std("#46001e", 0.30), light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.4, 0.8), transparent: true }),
    };
  } else if (look === "sun") {
    // T41: the trees on the right of the hill, standing in the sun: olive-green needles under
    // thick snow, a grey-green body, warm grey snow and an olive shade fill (the task's table)
    mats = {
      wood: std("#6a4630", 0.95), fir: std("#808462", 0.95, sprigTex, 0.30),
      firIn: new THREE.MeshBasicMaterial({ color: "#979c73", map: baseTex }),
      snow: std("#cbcbca", 0.85), bauble: std("#46001e", 0.30),
      light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.95) }),
    };
    mats.fir.userData.fillT = 0.035; mats.fir.userData.noCut = true; mats.fir.userData.fillCol = "#545940";
  } else if (look === "map") {
    // T38/T43: the closing map's own look - round white cushions seen from above with nearly
    // black gaps. The fir carries NO sprig texture (the fringe needles are plain triangles), the
    // snow is the map's warm white, the inner body a near-black #24272a that fills the gaps,
    // the baubles a dark wine, the lamps warm.
    mats = {
      wood: std("#4a3527", 0.95), fir: std("#3c4038", 0.95),
      firIn: new THREE.MeshBasicMaterial({ color: "#24272a" }),
      snow: std("#d9cdc8", 0.85),
      bauble: std("#5a0820", 0.30), light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, 0.85), transparent: true }),
    };
    // T43: the needles carry NO lifted shade fill - the gaps between the cushions must stay dark
    mats.fir.userData.fillT = 0;
  } else {
    mats = {
      wood: std("#6a4630", 0.95), fir: std("#8d918a", 0.95, sprigTex, 0.30),
      firIn: new THREE.MeshBasicMaterial({ color: "#a6aba2", map: baseTex }),
      snow: std("#c6cace", 0.85), bauble: std("#46001e", 0.30),
      light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.95) }),
    };
    mats.fir.userData.fillT = 0.035; mats.fir.userData.noCut = true; mats.fir.userData.fillCol = "#5c625a";
  }
  // T35: the baubles keep their own dark wine in every look, and a shade fill of only 0.006 -
  // the usual 0.035 lifts every dark red to a bright one. The fir/firIn bases and the fir's
  // emissive intensity are the handles the per-shot needle factor (applyTreeShot) scales.
  mats.bauble.userData.fillT = 0.006;
  mats.fir.userData.baseCol = mats.fir.color.clone();
  mats.firIn.userData.baseCol = mats.firIn.color.clone();
  mats.fir.userData.baseEmInt = mats.fir.emissiveIntensity;
  // the vertex colours of step 4 ride on the fir strips (dark at the trunk, pale at the rim)
  mats.fir.vertexColors = true;
  // T18i step 6: the pillows carry a painted shade (dark underneath, pale on top)
  mats.snow.vertexColors = true;
  // T18a step 7: the haze (scene.fog 25..900) is for the trees and the hills only
  for (const p of PARTS) mats[p].userData.fogKeep = true;
  mats.snow.userData.fillT = look === "dark" ? 0.02 : 0.05; mats.snow.userData.fillCol = "#9a9793";
  MAT_CACHE.set(look, mats);
  return mats;
}

// T38: the map tree's own geometry, in its own units (width 1.02, height 1.78): six thick snow
// cushions, each a ring of round lobes with notches between them (from above), each a cushion
// from the side (q, h) profile; a fringe of single-triangle needles under every rim; a blunt
// cone on top; a closed inner cone under all of it. b trees carry six dark red balls on the rims
// and a chain of eight tiny warm lamps. Everything is seeded: the film is a function of time.
const MAP_LAYERS = [
  [0.20, 0.52, 11], [0.45, 0.50, 10], [0.70, 0.455, 9],
  [0.94, 0.39, 8], [1.16, 0.31, 6], [1.35, 0.22, 5],
];
const MAP_PROF = [
  [0.10, 0.30], [0.35, 0.285], [0.58, 0.235], [0.78, 0.165], [0.92, 0.085],
  [1.0, 0], [0.97, -0.055], [0.80, -0.075], [0.45, -0.02],
];
// reverse the winding of every triangle if the signed volume came out negative, so a closed
// cushion shows its OUTSIDE to the world (computeVertexNormals then face the right way)
function ensureOutward(geo) {
  const p = geo.getAttribute("position");
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3();
  let vol = 0;
  for (let t = 0; t < p.count; t += 3) {
    a.fromBufferAttribute(p, t); b.fromBufferAttribute(p, t + 1); c.fromBufferAttribute(p, t + 2);
    vol += a.dot(d.crossVectors(b, c));
  }
  if (vol >= 0) return geo;
  const attrs = Object.values(geo.attributes);
  for (let t = 0; t < p.count; t += 3) {
    for (const at of attrs) {
      const n = at.itemSize;
      for (let k = 0; k < n; k++) {
        const va = at.getComponent(t, k), vb = at.getComponent(t + 1, k);
        at.setComponent(t, k, vb); at.setComponent(t + 1, k, va);
      }
    }
  }
  for (const at of attrs) at.needsUpdate = true;
  return geo;
}

export function mapTreeGeometry(bFlag = 0) {
  const key = `map|${bFlag ? 1 : 0}`;
  if (GEO_CACHE.has(key)) return GEO_CACHE.get(key);
  const rng = makeRng(bFlag ? 811 : 809);
  const parts = { wood: [], fir: [], firIn: [], snow: [], bauble: [], light: [] };
  const TAU = Math.PI * 2;
  // per layer: the lobe lengths (0.82-1.08), seeded per lobe; T43: radius(theta) =
  // r * len * (0.74 + 0.30 c^0.7) with c = sqrt(1 - (2 phi - 1)^2), phi the phase inside a
  // lobe (the notch at phi 0/1 is the narrow cut at 0.74 * len * r)
  const layers = MAP_LAYERS.map(([h, r, lobes]) => {
    const lens = [];
    for (let l = 0; l < lobes; l++) lens.push(rng.range(0.82, 1.08));
    const phase = th => {
      const u = (th / TAU) * lobes;
      const i = Math.floor(u) % lobes;
      return [u - Math.floor(u), lens[(i + lobes) % lobes]];
    };
    // T43: a lobe is a HALF CIRCLE, not a sine squared: with p across the lobe,
    // c = sqrt(1 - (2p - 1)^2) and radius = R * len * (0.74 + 0.30 c^0.7) - wide round lobes
    // with narrow cuts. The notch depth is (1 - c) * 1.3 * the lobe's share of the radius,
    // at most 1.
    const shareAt = phi => 0.74 + 0.30 * Math.pow(Math.sqrt(Math.max(0, 1 - (2 * phi - 1) ** 2)), 0.7);
    const radiusAt = th => {
      const [phi, len] = phase(th);
      return r * len * shareAt(phi);
    };
    const notchAt = th => {
      const [phi] = phase(th);
      const c = Math.sqrt(Math.max(0, 1 - (2 * phi - 1) ** 2));
      return Math.min(1, (1 - c) * 1.3 * shareAt(phi));
    };
    return { h, r, lobes, radiusAt, notchAt, u: 0.62 + 0.62 * r };
  });
  // the radius of the whole tree at a height y and angle th (for the lamp chain)
  const radiusAtY = (y, th) => {
    let i = 0;
    while (i < layers.length - 2 && y > layers[i + 1].h) i++;
    const A = layers[i], B = layers[i + 1];
    const t = Math.min(1, Math.max(0, (y - A.h) / (B.h - A.h)));
    return lerp(A.radiusAt(th), B.radiusAt(th), t);
  };

  // the six snow cushions
  for (const L of layers) {
    const prof = [[0, 0.30], ...MAP_PROF, [0, -0.02]];
    const NB = L.lobes * 12;
    const pos = [], col = [], idx = [];
    for (let i = 0; i < prof.length; i++) {
      const [q, v] = prof[i];
      for (let j = 0; j < NB; j++) {
        const th = (j / NB) * TAU;
        const R = q * L.radiusAt(th);
        const not = L.notchAt(th);
        let y = L.h + v * L.u;
        // T43: the notch sinks by 0.085 x its depth (weighted by v/0.30 so the scalloped rim
        // edge stays) and is darker by 0.28 x its square
        if (v > 0) y -= 0.085 * not * Math.min(1, v / 0.30);
        pos.push(Math.cos(th) * R, y, Math.sin(th) * R);
        // T43 painted shade: 0.97 up to 0.78 of the radius, then 0.90 at 0.92, 0.72 at the rim,
        // 0.46 below - not a slope over the whole cushion
        let sh = v >= 0
          ? (q <= 0.78 ? 0.97 : q <= 0.92 ? lerp(0.97, 0.90, (q - 0.78) / 0.14) : lerp(0.90, 0.72, (q - 0.92) / 0.08))
          : 0.46;
        sh *= 1 - 0.28 * not * not;
        col.push(sh, sh, sh);
      }
    }
    for (let i = 0; i < prof.length - 1; i++) {
      for (let j = 0; j < NB; j++) {
        const j2 = (j + 1) % NB;
        const a = i * NB + j, b = i * NB + j2, c = (i + 1) * NB + j2, dd = (i + 1) * NB + j;
        idx.push(a, b, c, a, c, dd);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(col), 3));
    g.setIndex(idx);
    ensureOutward(g);
    g.computeVertexNormals();
    pushParts(parts.snow, g);

    // the fringe under this layer's rim: single triangles looking out and down
    const nf = L.r === 0.52 ? 900 : Math.round(520 * L.r / 0.5);
    for (let n = 0; n < nf; n++) {
      const th = rng.next() * TAU;
      const rr = L.radiusAt(th) * rng.range(0.80, 1.0);
      const rx = Math.cos(th) * rr, rz = Math.sin(th) * rr;
      const ry = L.h - 0.04 * L.u;
      const az = th + rng.range(-0.8, 0.8);
      // T43: the droop runs from -6 to 48 degrees - steep enough that from the map's 68.8 deg
      // viewpoint the needles hide under the snow rim and only show at the silhouette edge
      const dep = rng.range(-6 * Math.PI / 180, 48 * Math.PI / 180);
      const len = rng.range(0.07, 0.13);
      const dx = Math.cos(az) * Math.cos(dep), dy = -Math.sin(dep), dz = Math.sin(az) * Math.cos(dep);
      const wx = -Math.sin(az) * 0.010, wz = Math.cos(az) * 0.010;
      const k = rng.range(0.7, 1.35);
      const ng = new THREE.BufferGeometry();
      ng.setAttribute("position", new THREE.BufferAttribute(new Float32Array([
        rx - wx, ry, rz - wz,
        rx + wx, ry, rz + wz,
        rx + dx * len, ry + dy * len, rz + dz * len,
      ]), 3));
      ng.setAttribute("normal", new THREE.BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0]), 3));
      ng.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0.5, 0.5, 0.5, 0.5, 0.5, 0.5]), 2));
      ng.setAttribute("color", new THREE.BufferAttribute(new Float32Array([
        0.75, 0.80, 0.62, 0.75, 0.80, 0.62, 1.6 * k, 1.68 * k, 1.25 * k,
      ]), 3));
      pushParts(parts.fir, ng);
    }
  }

  // the blunt cone on top: y 1.40-1.78, radius 0.17 * (1 - u)^0.68, vertex colour ~0.95
  {
    const pts = [];
    const N = 12;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      pts.push(new THREE.Vector2(Math.max(0.002, 0.17 * Math.pow(1 - u, 0.68)), 1.40 + 0.38 * u));
    }
    const g = new THREE.LatheGeometry(pts, 24);
    const p = g.getAttribute("position");
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0.95; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    pushParts(parts.snow, g);
  }

  // T43: the closed inner body fills the gaps between the cushions: a cone of RADIUS 0.42 (the
  // T38 text's "0.42 wide" meant the radius), 1.5 high, middle at 0.8, in #24272a
  {
    const g = new THREE.ConeGeometry(0.42, 1.5, 20);
    g.translate(0, 0.05, 0);
    pushParts(parts.firIn, g);
    // the hidden stub under it
    const w = new THREE.CylinderGeometry(0.05, 0.08, 0.3, 8);
    w.translate(0, 0.12, 0);
    pushParts(parts.wood, w);
  }

  if (bFlag) {
    // six dark red balls on the layer rims
    for (const L of layers) {
      const th = rng.next() * TAU;
      const rr = L.radiusAt(th) * 0.96;
      putBall(parts.bauble, Math.cos(th) * rr, L.h - 0.01, Math.sin(th) * rr, 0.042);
    }
    // a short chain of eight tiny warm lamps winding down the tree
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const y = 1.30 - 1.05 * t;
      const th = t * 5.5 + 0.9;
      const rr = radiusAtY(y, th) * 0.97;
      putBall(parts.light, Math.cos(th) * rr, y, Math.sin(th) * rr, 0.014);
    }
  }

  const out = {};
  for (const p of PARTS) out[p] = mergeParts(parts[p]);
  GEO_CACHE.set(key, out);
  return out;
}
function putBall(list, x, y, z, r) {
  const g = new THREE.SphereGeometry(1, 10, 7);
  g.scale(r, r, r);
  g.translate(x, y, z);
  pushParts(list, g);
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

// T35: how dark the needles are differs from shot to shot in the original. Per shot: haze near,
// haze far, factor on the colours of `fir` and `firIn` and on fir's emissiveIntensity; every
// other shot keeps 25 900 1.
export const TREE_SHOT = {
  S03: [25, 900, 0.76], S04: [25, 900, 0.58], S05: [12, 420, 1.15],
  S06: [25, 900, 0.95], S07: [14, 560, 1.1], S09: [25, 900, 0.9],
  S10: [12, 480, 0.8], S11: [18, 700, 1.05],
};
// idempotent: the fir colour moves by the ratio of the new factor to the last one applied, so a
// shadefill albedo cut in between is not undone; stage() resets with id null to keep the spruce
// gate on the filled base colours whatever shot was last on screen.
export function applyTreeShot(scene, id) {
  const [nf, ff, k] = TREE_SHOT[id] || [25, 900, 1];
  if (scene && scene.fog) { scene.fog.near = nf; scene.fog.far = ff; }
  for (const look of ["snowy", "dark", "glow", "lit"]) {
    const m = lookMaterials(look);
    const last = m.fir.userData.treeK === undefined ? 1 : m.fir.userData.treeK;
    m.fir.color.multiplyScalar(k / last);
    m.fir.userData.treeK = k;
    m.fir.emissiveIntensity = m.fir.userData.baseEmInt * k;
    m.firIn.color.copy(m.firIn.userData.baseCol).multiplyScalar(k);
  }
}