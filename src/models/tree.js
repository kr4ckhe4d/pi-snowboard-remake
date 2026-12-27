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
// T56: `skirt` scales every cushion pillow (the eow look of the closing map's end row: the
// original's band trees are plump white with thin olive tier bands, the snowy look at map
// distance shows too much fir; a heavier skirt on the end row only is the task's lever)
// T89: the fourth argument `opt` is the SMALL variant's part table (the task's numbers): fewer
// and bigger parts - `rings` bough layers instead of 12, snow lumps `lumpW` wide at the foot
// and at the top, balls `ballR`, and `noLamps` drops the hanging lights (they read as glitter
// when the small trees move). Everything else stays the snowy tree.
export function treeGeometry(variant, lightsOut = false, skirt = 1, opt = null) {
  const key = `${variant}|${lightsOut ? 1 : 0}|${skirt}|${opt ? `${opt.rings}/${opt.lumpW[0]}/${opt.lumpW[1]}/${opt.ballR}/${opt.noLamps ? 1 : 0}` : ""}`;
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
  // half below y 0.3, slightly lumpy; no ring of humps at the foot. T56: with a skirt (the eow
  // look) the body becomes the tree's coat: 1.02 rad(y), OUTSIDE the fir roofs, white, with an
  // olive garland ring at every second bough layer - the original's band trees are a smooth
  // white cone with garland bands, pillows on top and a few dots, not fir between pillows
  {
    const coat = skirt > 1;
    const rmul = coat ? 1.02 : 0.70;
    const pts = [];
    const N = 22;
    for (let i = 0; i <= N; i++) {
      const y = 0.1 + 1.62 * i / N;
      let r = rmul * rad(y);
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
    if (coat) {
      const rings = [0, 2, 4, 6, 8, 10].map(i => 0.17 + 1.45 * Math.pow(i / 11, 0.94) - 0.06);
      const col = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i);
        let c = 0.95;
        for (const ly of rings) if (Math.abs(y - ly) < 0.062) c = 0.34;
        col[i * 3] = c; col[i * 3 + 1] = c * (c < 0.5 ? 1.05 : 1); col[i * 3 + 2] = c * (c < 0.5 ? 0.85 : 1);
      }
      g.setAttribute("color", new THREE.BufferAttribute(col, 3));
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

  const T = opt ? opt.rings : 12;
  // T35: every bough's direction and tip, per row, so the ten baubles can hang at the branch
  // whose direction is nearest their target angle
  const rowsB = [];
  for (let i = 0; i < T; i++) {
    const y = 0.17 + 1.45 * Math.pow(i / (T - 1), 0.94);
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
        // T89: the small variant's lumps take the task's numbers as the pillow radius (0.124 at
        // the foot to 0.068 at the top): FEWER AND BIGGER parts than the near tree's (its bottom
        // lumps 0.23 wide) - read as full widths they came out sparse streaks (out/t89)
        const r = opt ? lerp(opt.lumpW[0], opt.lumpW[1], y / 2.02) * trng.range(0.85, 1.15) * skirt
          : (0.16 * R + 0.043) * trng.range(0.72, 1.2) * skirt;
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
    // T89: the small variant winds seven bigger pillows down under the cone instead of 13 tiny
    // ones (they would read as popcorn at its size)
    const NW = opt ? 7 : 13;
    for (let j = 0; j < NW; j++) {
      const y = 1.83 - (opt ? 0.058 : 0.033) * j;
      const a = j * 2.4;
      const r = opt ? lerp(opt.lumpW[0], opt.lumpW[1], y / 2.02) * 0.95 : 0.025 + 0.0030 * j;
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
  // T89: the small variant wears six bigger balls on its eight rows
  const BROWS_S = [7, 6, 5, 4, 3, 2];
  const brows = opt ? BROWS_S : BROWS;
  const BR = opt ? opt.ballR : 0.060;
  const TAU = Math.PI * 2;
  for (let b = 0; b < brows.length; b++) {
    // T56: the end row (skirt > 1) carries four balls, not ten: the original's band trees wear
    // a few sparse dots where ten read as a string of blobs
    if (skirt > 1 && b >= 4) continue;
    const list = rowsB[brows[b]] || [];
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
    put("bauble", new THREE.SphereGeometry(1, 18, 12), cx, cy, cz, BR, BR, BR);
    put("wood", new THREE.CylinderGeometry(0.014, 0.017, 0.02, 8), cx, cy + BR, cz, 1, 1, 1);
  }

  // tiny warm lights on the boughs (the closing map hangs a garland along every row).
  // T89: the small variant wears none - a lamp bigger than a pixel reads as glitter when the
  // small trees move
  if (opt && opt.noLamps) {
    // no lamps
  } else if (lightsOut) {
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

// ---- T99c: the tree under heavy snow (the task's measured numbers, the right of scenes 14 and
// 15): six tiers (heights h and radii r kept) of GREEN fir - 7000 r needle triangles a tier,
// rooted over the whole disc and aimed out and down, dark inside and light at the rim - with
// five lumpy snow cushions lying on each tier (an ellipsoid plus 1-3 smaller lumps beside it)
// and 3000 needles at the foot so no sky shows under the lowest branches. The top (height 1.0
// to 2.02, T99h) is ONE lumpy cone - white .93 down to u .30, dark green-grey (.16, .20, .13)
// within 1.0 rad of the middle from u .42 on - with six rows of snow lumps on it and 2600
// needles within 1.35 rad of the middle. ONE red ball at the full radius of the second tier. Parts: fir = the needles (vertex colours),
// firIn = the dark inside (skirt to -0.06 at radius .40), snow = the cushions and the top cone,
// bauble = one ball, wood = the stub and the ball's cap, light = EMPTY (instancing skips it).
// Seeded.
const LADEN_TIERS = [[0.17, 0.50], [0.36, 0.46], [0.54, 0.405], [0.71, 0.34], [0.86, 0.275], [1.00, 0.215]];
export function ladenTreeGeometry(variant = 0) {
  const key = `laden|${variant}`;
  if (GEO_CACHE.has(key)) return GEO_CACHE.get(key);
  const rng = makeRng(variant ? 557 : 553);
  const parts = { wood: [], fir: [], firIn: [], snow: [], bauble: [], light: [] };
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
  const put = (part, geo, x, y, z, sx, sy, sz) => {
    M.compose(V.set(x, y, z), Q.identity(), S.set(sx, sy, sz));
    geo.applyMatrix4(M);
    pushParts(parts[part], geo);
  };
  // a snow ellipsoid with the painted shade (dark underneath, pale on top), long axis on x
  const cushion = (hl, hh, hw, rot) => {
    const g = new THREE.SphereGeometry(1, 12, 8);
    const p = g.getAttribute("position");
    const v = new THREE.Vector3();
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const c = mix3([0.55, 0.53, 0.58], [0.98, 0.95, 0.95], sstep(-0.5, 0.65, v.y));
      col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    E.set(0, rot, 0);
    Q.setFromEuler(E);
    M.compose(V.set(0, 0, 0), Q, S.set(hl, hh, hw));
    g.applyMatrix4(M);
    return g;
  };
  // one needle triangle: root edge 2*hw wide across the aim, tip along the aim; the normal is
  // .83 up and .55 outward
  const NP = [], NC = [], NN = [];
  const addNeedle = (px, py, pz, aa, el, len, hw, c0, c1) => {
    const ca = Math.cos(aa), sa = Math.sin(aa);
    const wx = -sa * hw, wz = ca * hw;
    const dx = ca * Math.cos(el), dy = Math.sin(el), dz = sa * Math.cos(el);
    NP.push(px - wx, py, pz - wz, px + wx, py, pz + wz, px + dx * len, py + dy * len, pz + dz * len);
    NC.push(c0, c0, c0, c0, c0, c0, c1, c1, c1);
    const nx = ca * 0.55, nz = sa * 0.55;
    const nl = Math.hypot(nx, 0.83, nz);
    for (let q = 0; q < 3; q++) NN.push(nx / nl, 0.83 / nl, nz / nl);
  };
  const flushFir = () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NP), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(NC), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(NN), 3));
    pushParts(parts.fir, g);
    NP.length = 0; NC.length = 0; NN.length = 0;
  };

  // the wood stub
  put("wood", new THREE.CylinderGeometry(0.05, 0.09, 0.42, 8), 0, 0.2, 0, 1, 1, 1);
  // a base pillow over the stub - the original's laden trees reach the snow with no bare
  // trunk showing at the foot (the stub read as three orange stumps at f484)
  {
    const g = new THREE.SphereGeometry(1, 12, 8);
    const p = g.getAttribute("position");
    const v = new THREE.Vector3();
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const c = mix3([0.55, 0.55, 0.6], [0.97, 0.95, 0.96], sstep(-0.5, 0.65, v.y));
      col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    put("snow", g, 0, 0.07, 0, 0.30, 0.14, 0.30);
  }

  // the dark inside: a closed cone whose skirt starts at height -0.06 with radius 0.40 (no sky
  // under the lowest branches) and follows its old line only from 0.25 up
  {
    const oldR = (y) => {
      const t = (y - 0.05) / 1.03;
      return Math.max(0.004, lerp(0.24, 0.02, Math.pow(Math.max(0, t), 0.9)) * (1 + 0.08 * Math.sin(t * 9 + variant * 2)));
    };
    const pts = [new THREE.Vector2(0.40, -0.06), new THREE.Vector2(oldR(0.25), 0.25)];
    for (let i = 1; i <= 10; i++) {
      const y = 0.25 + (1.08 - 0.25) * i / 10;
      pts.push(new THREE.Vector2(oldR(y), y));
    }
    const g = new THREE.LatheGeometry(pts, 18);
    g.computeVertexNormals();
    pushParts(parts.firIn, g);
  }

  // the six tiers: five cushions lying on each, uneven round the tree, and 7000 r needles
  for (const [h, r] of LADEN_TIERS) {
    const NCU = 5;
    const sp = TAU / NCU;
    const ph = rng.next() * TAU;
    for (let k = 0; k < NCU; k++) {
      const a = ph + k * sp + rng.range(-0.3 * sp, 0.3 * sp);
      const b = rng.range(0.62, 1.1);
      const hl = 0.25 * r * b + 0.015, hw = 0.27 * r * b + 0.015, hh = 0.16 * r * b + 0.014;
      const rc = rng.range(0.66, 0.78) * r;
      const cy = h + 0.06 + rng.range(-0.025, 0.025);
      const ca = Math.cos(a), sa = Math.sin(a);
      put("snow", cushion(hl, hh, hw, -a), ca * rc, cy, sa * rc, 1, 1, 1);
      // 1-3 smaller lumps beside it, by turns left and right, a little lower
      const nl = 1 + rng.int(0, 2);
      for (let j = 0; j < nl; j++) {
        const f = rng.range(0.5, 0.8);
        const off = rng.range(0.75, 1.05) * hw * (j % 2 === 0 ? 1 : -1);
        put("snow", cushion(hl * f, hh * f, hw * f, -a),
          ca * rc - sa * off, cy - rng.range(0.012, 0.032), sa * rc + ca * off, 1, 1, 1);
      }
    }
    const nn = Math.round(7000 * r);
    for (let j = 0; j < nn; j++) {
      const u = rng.range(0.05, 0.92);
      const d = r * Math.sqrt(u);
      const aa = rng.next() * TAU;
      // s451: rooted at the task's h+.055 the near-flat needles run out through the cushion's
      // own face and strand it (the cushions read small); rooted at the cushion's LOWER edge
      // (h-.02) the fringe hangs below the ring, the faces stay white and the skirt reads as
      // the original's (frame 90, f488)
      const ry = h + 0.005 - 0.10 * u + rng.range(-0.035, 0.035);
      const az = aa + rng.range(-0.5, 0.5);
      const el = -(8 + 50 * Math.pow(rng.next(), 1.3)) * DEG;
      const len = rng.range(0.09, 0.16) * (0.55 + r);
      const kk = rng.range(0.75, 1.25);
      const sh = 0.30 + 0.70 * u;
      addNeedle(Math.cos(aa) * d, ry, Math.sin(aa) * d, az, el, len, 0.009, 0.16 * kk * sh, kk * sh);
    }
    flushFir();
  }

  // the foot: 3000 more needles so no sky shows under the lowest branches
  for (let j = 0; j < 3000; j++) {
    const d = 0.46 * Math.sqrt(rng.range(0.3, 1));
    const aa = rng.next() * TAU;
    const ry = rng.range(0.05, 0.13);
    const az = aa + rng.range(-0.3, 0.3);
    const el = -(25 + 50 * rng.next()) * DEG;
    const br = rng.range(0.35, 0.8);
    addNeedle(Math.cos(aa) * d, ry, Math.sin(aa) * d, az, el, rng.range(0.10, 0.17), 0.010, br, br);
  }
  flushFir();

  // ---- T99h: the top, from height 1.0 to 2.02; u = 2.02 - y is the distance below the tip in
  // the tree's own units, and the needle side is the tree's own +x (the "middle", turned towards
  // the camera's right by background.js). The cone: radius .012 + .225 u^.95, lightly lumpy
  // (5 % along its height, 7 % round it). White .93 down to u .30; from u .42 on it is dark
  // green-grey (.16, .20, .13) within 1.0 radians of the middle, back to white at 1.45, smooth
  // in between. Six rows of snow lumps on it, then 2600 needles instead of the old 420.
  const topR = (u) => 0.012 + 0.225 * Math.pow(u, 0.95);
  {
    const pts = [];
    const N = 20;
    for (let i = 0; i <= N; i++) {
      const u = 1.02 * i / N;
      pts.push(new THREE.Vector2(Math.max(0.003, topR(u)), 2.02 - u));
    }
    const g = new THREE.LatheGeometry(pts, 24);
    const p = g.getAttribute("position");
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const r = Math.hypot(v.x, v.z);
      if (r > 1e-5) {
        const ang = Math.atan2(v.z, v.x);
        const rr = r * (1 + 0.05 * Math.sin(v.y * 9.0 + variant * 2.3) + 0.07 * Math.sin(ang * 5 + v.y * 3.1 + variant));
        v.x *= rr / r; v.z *= rr / r;
        p.setXYZ(i, v.x, v.y, v.z);
      }
    }
    g.computeVertexNormals();
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const u = 2.02 - v.y;
      const ad = Math.abs(Math.atan2(v.z, v.x)); // the middle is +x
      const t = sstep(0.30, 0.42, u) * (1 - sstep(1.0, 1.45, ad));
      col[i * 3] = 0.93 + (0.16 - 0.93) * t;
      col[i * 3 + 1] = 0.93 + (0.20 - 0.93) * t;
      col[i * 3 + 2] = 0.93 + (0.13 - 0.93) * t;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    pushParts(parts.snow, g);
  }

  // T99h: six rows of snow lumps on the top cone (the same shaded ellipsoids as the cushions):
  // u .40, .515, .63, .745, .86, .975; one lump for every .19 of the girth, at least 3, each up
  // to .3 of the spacing off its place; within 1.2 radians of the middle every second one is
  // left out at random. Half sizes outward .050, height .056, round the tree .092, all times
  // (.55 + .6 u) times a random .7 to 1.3; the middle lies at .98 of the cone's radius, up to
  // .03 higher or lower.
  for (const u of [0.40, 0.515, 0.63, 0.745, 0.86, 0.975]) {
    const r = topR(u);
    const n = Math.max(3, Math.round((TAU * r) / 0.19));
    const sp = TAU / n;
    const ph = rng.next() * TAU;
    const drop = rng.next() < 0.5;
    let mid = 0;
    for (let k = 0; k < n; k++) {
      const a = ph + k * sp + rng.range(-0.3 * sp, 0.3 * sp);
      const ad = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
      if (ad < 1.2) {
        const skip = mid % 2 === 0 ? drop : !drop;
        mid++;
        if (skip) continue;
      }
      const s = (0.55 + 0.6 * u) * rng.range(0.7, 1.3);
      const rc = 0.98 * r;
      const cy = 2.02 - u + rng.range(-0.03, 0.03);
      put("snow", cushion(0.050 * s, 0.056 * s, 0.092 * s, -a), Math.cos(a) * rc, cy, Math.sin(a) * rc, 1, 1, 1);
    }
  }

  // T99h: 2600 needles instead of the 420, within 1.35 radians of the middle, at
  // u = .33 + .69 sqrt(random), roots at .90 to 1.04 of the radius, pointing outward (up to
  // .6 radians off) and down by 20 to 65 degrees, .05 to .09 long, .014 wide at the root;
  // brightness .18 at the root, .85 at the tip, times a random .7 to 1.25
  {
    for (let j = 0; j < 2600; j++) {
      const u = 0.33 + 0.69 * Math.sqrt(rng.next());
      const a = rng.range(-1.35, 1.35);
      const rr = rng.range(0.90, 1.04) * topR(u);
      const aa = a + rng.range(-0.6, 0.6);
      const el = -(20 + 45 * rng.next()) * DEG;
      const kk = rng.range(0.7, 1.25);
      addNeedle(Math.cos(a) * rr, 2.02 - u, Math.sin(a) * rr, aa, el, rng.range(0.05, 0.09), 0.007, 0.18 * kk, 0.85 * kk);
    }
    flushFir();
  }

  // ONE red ball at the full radius of the second tier, hanging in front of the needles
  {
    const a = 0.9 + variant * 1.7;
    const r = LADEN_TIERS[1][1];
    const bx = Math.cos(a) * r, bz = Math.sin(a) * r, by = LADEN_TIERS[1][0] + 0.03;
    put("bauble", new THREE.SphereGeometry(1, 14, 10), bx, by, bz, 0.046, 0.046, 0.046);
    put("wood", new THREE.CylinderGeometry(0.011, 0.014, 0.018, 8), bx, by + 0.046, bz, 1, 1, 1);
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
// T99p item 1: the feet of the background trees. In the original every tree stands on a dark
// uneven foot: the needles and the snow end in a ragged edge instead of one straight cut, the
// closed inner body reaches the snow so no light shows under the tree, the balls and lamps lie
// in the snow, and the whole foot is darker than the crown - a factor D at height 0 rising
// smoothly to 1 at height .30, the height shifted by .08 (n(5 angle) - .5). Heights are the
// tree's own (0 at the foot, 2.02 at the tip), taken from the vertex BEFORE the instance
// matrix; the angle is that of z and x round the trunk. The patch lives in the materials'
// shaders (onBeforeCompile, every part its own customProgramCacheKey); n(v) is a smooth value
// noise from 0 to 1 along the angle, cells of length 1. One shared uniform uT99K blends the
// dark foot in (0 none, 1 full); applyTreeShot writes it per shot.
export const TREE_FOOT_K = { value: 1 };
const TREE_FOOT_LOOKS = new Set(["snowy", "shade", "dark", "laden"]);
// the value noise, shared by the fragment tail and the vertex rim (s471)
const T99N_FN = "float t99n(float v) {\n"
  + "  float i = floor(v);\n"
  + "  float f = v - i;\n"
  + "  float a = fract(sin(i * 127.1) * 43758.5453);\n"
  + "  float b = fract(sin((i + 1.0) * 127.1) * 43758.5453);\n"
  + "  float u = f * f * (3.0 - 2.0 * f);\n"
  + "  return mix(a, b, u);\n"
  + "}\n";
const TREE_FOOT_D = {
  fir: [0.46, 0.43, 0.47], snow: [0.46, 0.43, 0.47],
  firIn: [0.34, 0.28, 0.31], wood: [0.26, 0.26, 0.32],
};
function patchTreeFeet(look, mats) {
  for (const p of ["fir", "firIn", "snow", "wood", "bauble", "light"]) {
    const m = mats[p];
    if (!m) continue;
    m.customProgramCacheKey = () => "t99p|" + look + "|" + p;
    const D = TREE_FOOT_D[p];
    const ragged = p === "fir" || p === "snow";
    const sunk = p === "bauble" || p === "light";
    m.onBeforeCompile = sh => {
      sh.uniforms.uT99K = TREE_FOOT_K;
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vT99H;\nvarying float vT99A;\n" + T99N_FN)
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvT99H = position.y;\nvT99A = atan(position.z, position.x);"
          // s471: the dropped corners get a wavy rim (0.02..0.09 above the snow) instead of one
          // flat y=0 disc: the flat disc read as a straight black cut edge under the tree.
          + (p === "firIn" ? "\ntransformed.y = position.y < 0.13 ? 0.02 + 0.07 * t99n(5.0 * vT99A + 2.3) : position.y;" : ""));
      let tail = "";
      if (ragged) {
        tail += "if (vT99H < -0.01 + 0.055 * t99n(2.2 * vT99A + 7.0) + 0.05 * t99n(9.0 * vT99A + 3.0)) discard;\n";
      }
      if (sunk) {
        tail += "if (vT99H < 0.11) discard;\n";
      }
      if (D) {
        tail += "float t99s = clamp((vT99H - 0.08 * (t99n(5.0 * vT99A) - 0.5)) / 0.30, 0.0, 1.0);\n"
          + "t99s = t99s * t99s * (3.0 - 2.0 * t99s);\n"
          + "gl_FragColor.rgb *= mix(vec3(1.0), vec3(" + D[0] + ", " + D[1] + ", " + D[2] + "), uT99K * (1.0 - t99s));\n";
        // s471: the firIn albedo is near black, so D alone left the rim at L 1-9 where the
        // original's foot rim reads L 30-49; a floor keeps the foot dark but not a hole.
        if (p === "firIn") {
          tail += "gl_FragColor.rgb = max(gl_FragColor.rgb, vec3(0.0018, 0.0016, 0.0019) * (uT99K * (1.0 - t99s)));\n";
        }
      }
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vT99H;\nvarying float vT99A;\nuniform float uT99K;\n"
          + "float t99n(float v) {\n"
          + "  float i = floor(v);\n"
          + "  float f = v - i;\n"
          + "  float a = fract(sin(i * 127.1) * 43758.5453);\n"
          + "  float b = fract(sin((i + 1.0) * 127.1) * 43758.5453);\n"
          + "  float u = f * f * (3.0 - 2.0 * f);\n"
          + "  return mix(a, b, u);\n"
          + "}\n")
        .replace("#include <tonemapping_fragment>", tail + "#include <tonemapping_fragment>");
    };
  }
}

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
  } else if (look === "eow") {
    // T56: the end row of the closing map (f526-536), seen from the SIDE in the climb. The
    // original's band is plump WHITE trees with thin horizontal olive tier bands and sparse small
    // red dots; the snowy look rendered grey-green fir over half the tree with big glossy balls.
    // Same geometry family as snowy (the skirt comes in through treeGeometry's third argument),
    // but the fir is lifted to the original's band tone (probed: original band (117,117,100),
    // snowy fir there (82,92,80)) so what peeks between the pillows reads as an olive band, and
    // the balls are one step darker so they read as dots, not blobs.
    mats = {
      wood: std("#6a4630", 0.95), fir: std("#bfb8aa", 0.95, sprigTex, 0.30),
      // T56: the closed interior body becomes a lit white coat under the pillows, so the gaps
      // between them read as the original's smooth white cone instead of fir green
      firIn: std("#c6cace", 0.9),
      snow: std("#c6cace", 0.85), bauble: std("#38041a", 0.30),
      light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.95) }),
    };
    mats.fir.userData.fillT = 0.035; mats.fir.userData.noCut = true; mats.fir.userData.fillCol = "#5c625a";
    mats.firIn.userData.fillT = 0.05; mats.firIn.userData.fillCol = "#9a9793";
    mats.firIn.vertexColors = true; // the garland rings ride the coat's vertex colours
  } else if (look === "row") {
    // T66: the closing map's end row (S16 f526-536), seen from the SIDE in the climb: seven
    // smooth skirts of snow with a band of needles hanging out under each rim (the task's model,
    // rowTreeGeometry). The task's colours: snow #dcd2cc, needles #66664e, inner cone #3c3f33,
    // dark crimson balls #5a0820. The needles are single triangles (no sprig texture) so the
    // band reads as one olive fringe per rim; DoubleSide so no triangle is ever culled.
    mats = {
      wood: std("#4a3527", 0.95), fir: std("#66664e", 0.95),
      firIn: std("#3c3f33", 1.0), snow: std("#dcd2cc", 0.85),
      bauble: std("#5a0820", 0.30), light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.95) }),
    };
    mats.fir.userData.fillT = 0.006; mats.fir.userData.fillCol = "#8a9078";
    mats.fir.side = THREE.DoubleSide;
  } else if (look === "map") {
    // T53: the closing map's own look - loose round snow cushions seen from above with dark
    // gaps and olive needles. The fir carries NO sprig texture (the needles are plain triangles,
    // both sides), the snow is the map's warm white, the inner body #262b26 that fills the gaps,
    // the baubles a dark wine, the lamps warm. The task's table: needles #474b3f fillT .014
    // fillCol #8a9078, snow #d8d1cb fillT .016 fillCol #8c93ac, balls #4c0820 roughness .4.
    mats = {
      // T71: the needles #475038 and a dark cone #2c3128 inside so nothing shines through
      wood: std("#4a3527", 0.95), fir: std("#475038", 0.95),
      firIn: new THREE.MeshBasicMaterial({ color: "#2c3128" }),
      // T71: the task's snow white again - with the half-ball shade the f594 percentiles land on
      // the original's without T69b's step down (which greyed the tops)
      snow: std("#d8d1cb", 0.85),
      // T69b: the balls read matte and dark at map distance (the f594 left column), not glossy
      bauble: std("#4c0820", 0.60), light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, 0.85), transparent: true }),
    };
    // T53: the needles carry a whisper of shade fill (the task's .014) - the gaps between the
    // cushions stay dark; DoubleSide so a needle triangle can never be culled from above
    mats.fir.userData.fillT = 0.014; mats.fir.userData.fillCol = "#8a9078";
    mats.fir.side = THREE.DoubleSide;
  } else if (look === "shade") {
    // T89: the same tree in the shadow of the wood (the task's factors: needles x 0.52, its
    // snow x 0.78 a little bluer); the fill handles stay the snowy look's
    mats = {
      wood: std("#6a4630", 0.95), fir: std("#494b48", 0.95, sprigTex, 0.30),
      firIn: new THREE.MeshBasicMaterial({ color: "#565a55", map: baseTex }),
      snow: std("#9a9eaa", 0.85), bauble: std("#46001e", 0.30),
      light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.95) }),
    };
    mats.fir.userData.fillT = 0.035; mats.fir.userData.noCut = true; mats.fir.userData.fillCol = "#5c625a";
  } else if (look === "laden") {
    // T99c: the tree under heavy snow (ladenTreeGeometry): the green needles, the dark inside,
    // the white cushions and top; the task's fir #5b6a44 with only a whisper of shade fill
    mats = {
      wood: std("#6a4630", 0.95), fir: std("#5b6a44", 0.95),
      firIn: new THREE.MeshBasicMaterial({ color: "#2c3320" }),
      snow: std("#c6cace", 0.85), bauble: std("#46001e", 0.30),
      light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.95) }),
    };
    mats.fir.userData.fillT = 0.012; mats.fir.userData.noCut = true; mats.fir.userData.fillCol = "#5c625a";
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
  // T53 s292: the map snow carries a little more of the blue-gray fill (0.04): the creases
  // between the cushions read lavender-gray like the original's instead of neutral gray
  // T69b2 s326: the fill color is lavender, not the task's warm #b4a294 - the f594 shade bands
  // read warm (B-R +12 where the original's read +20..+27) because the warm fillEm is the floor
  // of the deep creases; the same fillT luminance with a cool color cools the shade without
  // moving the lit side (the albedo cut cancels the fill there by design). s326 r3: the creases
  // then read B +29 over the original's, and the crease IS the fillEm (its albedo path is ~20
  // units), so fillT 0.028 -> 0.020 scales the floor onto the original's (54,55,68); the mid
  // bands lose only the emissive share (~4) and the albedo cut lifts the lit side back
  // T71: the map's warm fill and its .028 back (T69b2's cool lavender was chasing percentiles
  // the half-ball shade now lands on its own)
  mats.snow.userData.fillT = look === "dark" ? 0.02 : look === "map" ? 0.028 : 0.05;
  mats.snow.userData.fillCol = look === "map" ? "#b4a294" : "#9a9793";
  // T99p item 1: the dark uneven feet, on the looks the task lists
  if (TREE_FOOT_LOOKS.has(look)) patchTreeFeet(look, mats);
  MAT_CACHE.set(look, mats);
  return mats;
}

// T69b: the closing map's tree the way the original draws it from above, in its own units
// (width 1.02, height 1.78): six snow rings, each ONE closed surface that runs round the tree
// (11 rows from the rim to the inner end, 2 more underneath), uneven half-ball lobes on the
// ring and a second inner row of them, a fringe of needle triangles under every rim with tufts
// in the creases, a blunt lumpy cap on top and a closed dark cone inside so nothing shines
// through. b trees carry one dark red ball per ring and a chain of eight tiny warm lamps.
// Everything is seeded: the film is a function of time.
const MAP_RINGS = [
  [0.12, 0.50, 12],
  [0.36, 0.465, 11],
  [0.60, 0.405, 10],
  [0.83, 0.335, 9],
  [1.05, 0.262, 7],
  [1.25, 0.19, 5],
];
// T72 (Claude): the top cap's lathe table is gone - the top is one heap of seven balls taken
// together as one closed surface (see mapTreeGeometry's top block)

export function mapTreeGeometry(bFlag = 0) {
  const key = `map|${bFlag ? 1 : 0}`;
  if (GEO_CACHE.has(key)) return GEO_CACHE.get(key);
  const rng = makeRng(bFlag ? 811 : 809);
  const parts = { wood: [], fir: [], firIn: [], snow: [], bauble: [], light: [] };
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  const SEG = 108;
  const wrapPi = d => { d = (d + Math.PI) % TAU; if (d < 0) d += TAU; return d - Math.PI; };

  // the six rings: lower edge, radius, lobe count; every lobe uneven in width, height and reach
  // (a 1.10 widening of the radii was tried and reverted: it moved the f594 right-window p30 the
  // wrong way, out/t69b-pct.py)
  const rings = MAP_RINGS.map(([h, R, L], i) => {
    const ph = rng.next() * TAU;
    const lobes = [];
    // T71: the lobes share the round unevenly (.70 to 1.35 of the even part, together exactly
    // one round) and each reaches 1.04 to 1.22 of ITS half part - T69b2's 1.20-2.20 made the
    // scallops melt together into one smooth mass
    const ws = [];
    let wsum = 0;
    for (let j = 0; j < L; j++) { const w = rng.range(0.70, 1.35); ws.push(w); wsum += w; }
    for (let j = 0; j < L; j++) {
      lobes.push({
        c: ph + (j / L) * TAU,
        hw: ((TAU * ws[j]) / wsum / 2) * rng.range(1.04, 1.22),
        hf: rng.range(0.65, 1.2),
        rf: rng.range(0.88, 1.08),
      });
    }
    const L2 = Math.max(3, L - 3);
    const lobes2 = [];
    for (let j = 0; j < L2; j++) {
      // T71: inner lobes at any angle, half width .30 to .52 rad, height share .5 to 1
      lobes2.push({ c: rng.next() * TAU, rr0: rng.range(0.52, 0.68), hw: rng.range(0.30, 0.52), hf: rng.range(0.5, 1) });
    }
    return { h, R, L, i, lobes, lobes2 };
  });

  // a lobe's profile round the ring is a half circle: reach x sqrt(1 - d d), d -1 to 1 over it
  const lobeAt = (T, a) => {
    let v = 0;
    for (const lb of T.lobes) {
      const d = wrapPi(a - lb.c) / lb.hw;
      if (Math.abs(d) < 1) v = Math.max(v, lb.rf * lb.hf * Math.sqrt(1 - d * d));
    }
    return v;
  };

  // T71: the roughness is smooth random noise in SPACE - random values on an integer lattice,
  // blended, three octaves of 15/34/70 to the unit (.55 .30 .15). The old sum of sines of the
  // angle made every lobe one smooth petal. A seeded hash lattice: deterministic, no wrap seams
  const SEED = bFlag ? 811 : 809;
  const ihash = (X, Y, Z) => {
    let n = (Math.imul(X, 374761393) + Math.imul(Y, 668265263) + Math.imul(Z, 1274126177) + Math.imul(SEED, 144665)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    n ^= n >>> 16;
    return ((n >>> 0) / 2147483647.5) - 1;
  };
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  const latt = (x, y, z) => {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
    const u = fade(x - X), v = fade(y - Y), w = fade(z - Z);
    const l = (a, b, t) => a + (b - a) * t;
    return l(
      l(l(ihash(X, Y, Z), ihash(X + 1, Y, Z), u), l(ihash(X, Y + 1, Z), ihash(X + 1, Y + 1, Z), u), v),
      l(l(ihash(X, Y, Z + 1), ihash(X + 1, Y, Z + 1), u), l(ihash(X, Y + 1, Z + 1), ihash(X + 1, Y + 1, Z + 1), u), v),
      w);
  };
  const noise = (x, y, z) => 0.55 * latt(x * 15, y * 15, z * 15)
    + 0.30 * latt(x * 34 + 11.3, y * 34 + 7.1, z * 34 + 3.7)
    + 0.15 * latt(x * 70 + 23.9, y * 70 + 17.7, z * 70 + 29.3);

  // the rim's radius: ring radius x (.74 + .27 lobe) x (1 + .04 sin(2 angle + ring number)),
  // trees with balls (.80 + .21 lobe), flatter
  const rimR = (T, a) => {
    const lv = Math.min(1, lobeAt(T, a));
    return T.R * (bFlag ? 0.80 + 0.21 * lv : 0.74 + 0.27 * lv) * (1 + 0.04 * Math.sin(2 * a + T.i));
  };

  // T71: the painted shade follows the half balls: between the lobes dark c + (1 - c) x
  // min(1, up / .85)^1.1, the row's factor, noise 10%, all to the power 2.1; red, green and blue
  // get the same value (the T69b2 TINT table goes - its hue was chasing percentiles the
  // half-ball shade now lands on its own)
  const shade = (up, mul, nz, t = 0) => {
    // T72 (Claude): c is not one value but rises from the rim inward, so a dark line shows only
    // between the rings: .16 at the rim to .62 within the outer .30 (trees with balls),
    // .05 at the rim to .25 within .45 (without)
    const c = bFlag ? lerp(0.16, 0.62, Math.min(1, t / 0.30)) : lerp(0.05, 0.25, Math.min(1, t / 0.45));
    const s = Math.pow(Math.max(0.02, (c + (1 - c) * Math.pow(Math.min(1, up / 0.85), 1.1)) * mul * (1 + 0.10 * nz)), 2.1);
    return [s, s, s];
  };

  for (const T of rings) {
    const nx = rings[T.i + 1];
    const rNext = nx ? nx.R * 0.72 : 0.02;
    const hNext = nx ? nx.h + 0.03 : 1.50;
    // T71: the surface rises by the half balls' own height, without the x 1.5
    const hh = (bFlag ? 0.045 : 0.072) * Math.sqrt(T.R / 0.5) + 0.02;
    // the rows: 11 from the rim (q 0) to the inner end (q 1), then 2 underneath
    const rows = [];
    for (let q = 0; q <= 10; q++) {
      // T71: rim row x .36, the next x .78, EVERY other row 1 (the T69b dip greys the whole
      // top), from q .75 on falling to .6 at the inner end
      const mul = q === 0 ? 0.36 : q === 1 ? 0.78 : q <= 7 ? 1 : lerp(1, 0.6, (q - 7.5) / 2.5);
      rows.push({ t: q / 10, mul });
    }
    rows.push({ u: 0, mul: 0.18 });
    rows.push({ u: 1, mul: 0.34 });
    const grid = [];
    for (const rw of rows) {
      const row = [];
      for (let s = 0; s < SEG; s++) {
        const a = (s / SEG) * TAU;
        const lv = Math.min(1, lobeAt(T, a));
        let r, y, up = 0;
        if (rw.u === undefined) {
          const t = rw.t;
          r = lerp(rimR(T, a), rNext, Math.pow(t, 1.15));
          y = lerp(T.h + 0.06 * lv, hNext, Math.pow(t, 1.25));
          // T71: `up` is the height of the half balls AT THIS PLACE (angle and distance from the
          // middle), 0 where no half ball stands; the surface rises by the same `up` x hh
          const ball = (lb, rr0, fw, mul) => {
            const d = wrapPi(a - lb.c) / lb.hw;
            const f = (r / T.R - rr0) / fw;
            const q2 = 1 - d * d - f * f;
            return q2 > 0 ? lb.hf * mul * Math.sqrt(q2) : 0;
          };
          // T72 (Claude): with balls the outer half balls are flatter - middle .72 of the ring
          // radius, .36 deep - so the tree reads as a snow blanket, not as corn
          for (const lb of T.lobes) up = Math.max(up, ball(lb, bFlag ? 0.72 : 0.80, bFlag ? 0.36 : 0.27, 1));
          for (const lb of T.lobes2) up = Math.max(up, ball(lb, lb.rr0, 0.17, 0.8));
          y += up * hh;
        } else if (rw.u === 0) {
          r = rimR(T, a) * 0.97; y = T.h - 0.05;
        } else {
          r = rimR(T, a) * 0.74; y = T.h - 0.11;
        }
        const nz = noise(Math.cos(a) * r, y, Math.sin(a) * r);
        r *= 1 + 0.03 * nz;
        y += 0.016 * nz;
        row.push([Math.cos(a) * r, y, Math.sin(a) * r, shade(up, rw.mul, nz, rw.u === undefined ? rw.t : 1)]);
      }
      grid.push(row);
    }
    // the closed surface: consecutive rows joined, the last wrapping back to the first
    const pos = [], col = [];
    const NR = grid.length;
    for (let j = 0; j < NR; j++) {
      const r0 = grid[j], r1 = grid[(j + 1) % NR];
      for (let s = 0; s < SEG; s++) {
        const s2 = (s + 1) % SEG;
        const A = r0[s], B = r0[s2], C = r1[s2], D = r1[s];
        pos.push(A[0], A[1], A[2], D[0], D[1], D[2], B[0], B[1], B[2]);
        pos.push(B[0], B[1], B[2], D[0], D[1], D[2], C[0], C[1], C[2]);
        for (const V of [A, D, B, B, D, C]) col.push(V[3][0], V[3][1], V[3][2]);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(col), 3));
    g.computeVertexNormals();
    // the winding must face up and out on the top surface
    {
      const n = g.getAttribute("normal"), p = g.getAttribute("position");
      let ok = 0, bad = 0;
      for (let j = 2; j < 8; j += 2) {
        for (let s = 0; s < SEG; s += 7) {
          const i = j * SEG + s;
          const r = Math.hypot(p.getX(i), p.getZ(i)) || 1;
          const d = (n.getX(i) * p.getX(i) + n.getZ(i) * p.getZ(i)) / r + n.getY(i);
          if (d > 0) ok++; else bad++;
        }
      }
      if (bad > ok) flipWinding(g);
    }
    pushParts(parts.snow, g);

    // the needles: a fringe under every rim, rooted .86 to .97 of the rim and .015 below its
    // edge, pointing out within .7 rad, +14 deg up to 30 down; above the lowest ring 7 of 10
    // are left out where a lobe is full; tufts of 9 in three of four creases
    const nn = T.i === 0 ? 1000 : Math.round((900 * T.R) / 0.5);
    const npos = [], ncol = [], nnor = [];
    const needle = (aa, rootR, ry, az, el, len, w = 0.0085, bright = null) => {
      const px = Math.cos(aa) * rootR, pz = Math.sin(aa) * rootR;
      const wx = -Math.sin(az) * w, wz = Math.cos(az) * w;
      const dx = Math.cos(az) * Math.cos(el), dy = Math.sin(el), dz = Math.sin(az) * Math.cos(el);
      const tip = bright === null ? rng.range(0.9, 2.2) : bright;
      npos.push(px - wx, ry, pz - wz, px + wx, ry, pz + wz, px + dx * len, ry + dy * len, pz + dz * len);
      if (bright === null) ncol.push(0.35, 0.36, 0.33, 0.35, 0.36, 0.33, tip, tip * 1.04, tip * 0.88);
      else ncol.push(0.30, 0.30, 0.30, 0.30, 0.30, 0.30, bright, bright, bright);
      const nx2 = 0.34 * Math.cos(az), nz2 = 0.34 * Math.sin(az);
      const nl = Math.hypot(nx2, 0.94, nz2);
      for (let v = 0; v < 3; v++) nnor.push(nx2 / nl, 0.94 / nl, nz2 / nl);
    };
    for (let k = 0; k < nn; k++) {
      const aa = rng.next() * TAU;
      const lv = lobeAt(T, aa);
      if (T.i > 0 && lv > 0.72 && rng.next() > 0.3) continue;
      // T72 (Claude's tried numbers): .06 to .12 under the lowest ring and .035 to .075 under
      // the others (T71 had .07 to .16 and .04 to .09), tips .6 to 1.5 (T71 had .9 to 2.2);
      // the lean and the root stay T71's
      const el = (14 - 44 * Math.pow(rng.next(), 1.2)) * DEG;
      const len = T.i === 0 ? rng.range(0.06, 0.12) : rng.range(0.035, 0.075);
      needle(aa, rimR(T, aa) * rng.range(0.86, 0.97), T.h + 0.06 * Math.min(1, lv) - 0.015, aa + rng.range(-0.7, 0.7), el, len, 0.0085, rng.range(0.6, 1.5));
    }
    // T71: EVERY crease gets a tuft of 18 needles .05 to .10 long, half width .007, brightness
    // .30 at the root to .75 at the tip, rooted at .70 to .90 of the ring's radius and .035 +
    // .25 x (1 - that share) above the ring's lower edge, spread 1.2 rad to either side, standing
    // up 10 to 60 degrees
    for (let j = 0; j < T.L; j++) {
      const va = (T.lobes[j].c + T.lobes[(j + 1) % T.L].c) / 2;
      for (let q = 0; q < 18; q++) {
        const share = rng.range(0.70, 0.90);
        const ra = va + rng.range(-1.2, 1.2);
        needle(ra, T.R * share, T.h + 0.035 + 0.25 * (1 - share), ra + rng.range(-0.25, 0.25), rng.range(10, 60) * DEG, rng.range(0.05, 0.10), 0.007, 0.75);
      }
    }
    const ng = new THREE.BufferGeometry();
    ng.setAttribute("position", new THREE.BufferAttribute(new Float32Array(npos), 3));
    ng.setAttribute("color", new THREE.BufferAttribute(new Float32Array(ncol), 3));
    ng.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nnor), 3));
    pushParts(parts.fir, ng);
  }

  // the top: T72 (Claude's tried numbers) - instead of the lathe, ONE heap of seven balls taken
  // together as one closed surface seen from (0, 1.45, 0): in every direction the farthest ball
  // surface, then x (1 + .10 noise). The shade darkens where a second ball surface lies just
  // under the first (the crease between two lumps) and below y 1.37
  {
    const C = new THREE.Vector3(0, 1.45, 0);
    const balls = [
      [0, 1.40, 0, 0.150], [0.07, 1.36, 0.075, 0.110], [-0.095, 1.37, 0.02, 0.105],
      [0.035, 1.37, -0.095, 0.105], [0.01, 1.53, -0.01, 0.105], [-0.012, 1.63, 0.008, 0.070],
      [0.004, 1.70, 0, 0.042],
    ].map(([x, y, z, r]) => ({ m: new THREE.Vector3(x - C.x, y - C.y, z - C.z), r }));
    const NA = 48, NR = 26;
    const grid2 = [];
    for (let j = 0; j <= NR; j++) {
      const th = -Math.PI / 2 + (Math.PI * j) / NR;
      const row = [];
      for (let s = 0; s < NA; s++) {
        const ph = (s / NA) * TAU;
        const dx = Math.cos(th) * Math.cos(ph), dy = Math.sin(th), dz = Math.cos(th) * Math.sin(ph);
        let f1 = 0, f2 = 0;
        for (const b of balls) {
          const dm = dx * b.m.x + dy * b.m.y + dz * b.m.z;
          const disc = dm * dm - (b.m.lengthSq() - b.r * b.r);
          if (disc < 0) continue;
          const t = dm + Math.sqrt(disc);
          if (t > f1) { f2 = f1; f1 = t; } else if (t > f2) { f2 = t; }
        }
        const nz2 = noise(dx, dy, dz);
        const rr = f1 * (1 + 0.10 * nz2);
        const vy = C.y + dy * rr;
        const g1 = 0.62 + 0.38 * Math.min(1, (f1 - f2) / 0.022);
        const g2 = 0.45 + 0.55 * Math.min(1, Math.max(0, (vy - 1.27) / 0.10));
        const sh = Math.pow(g1 * g2 * (1 + 0.12 * nz2), 1.6);
        row.push([C.x + dx * rr, vy, C.z + dz * rr, sh]);
      }
      grid2.push(row);
    }
    const pos = [], col = [];
    for (let j = 0; j < NR; j++) {
      for (let s = 0; s < NA; s++) {
        const s2 = (s + 1) % NA;
        const A = grid2[j][s], B = grid2[j][s2], D = grid2[j + 1][s], E = grid2[j + 1][s2];
        pos.push(A[0], A[1], A[2], D[0], D[1], D[2], B[0], B[1], B[2]);
        pos.push(B[0], B[1], B[2], D[0], D[1], D[2], E[0], E[1], E[2]);
        for (const V of [A, D, B, B, D, E]) col.push(V[3], V[3], V[3]);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(col), 3));
    g.computeVertexNormals();
    // the winding must face away from the heap's middle
    {
      const n = g.getAttribute("normal"), p = g.getAttribute("position");
      let ok = 0, bad = 0;
      for (let i = 0; i < p.count; i += 7) {
        const vx = p.getX(i) - C.x, vy = p.getY(i) - C.y, vz = p.getZ(i) - C.z;
        const d = n.getX(i) * vx + n.getY(i) * vy + n.getZ(i) * vz;
        if (d > 0) ok++; else bad++;
      }
      if (bad > ok) flipWinding(g);
    }
    pushParts(parts.snow, g);
  }

  // the closed dark cone inside, so nothing shines through
  {
    // T71: inside ONLY the one dark cone, radius .42, height 1.5, its middle .25 above the ground
    const g = new THREE.ConeGeometry(0.42, 1.5, 20);
    g.translate(0, 0.25, 0);
    pushParts(parts.firIn, g);
  }

  if (bFlag) {
    // T72 (Claude): smaller and more - radius .052, .040 above the edge, two on each of the
    // lower four rings, the second 2.9 rad further round (T71 had one .072 ball per ring)
    const a0 = rng.next() * TAU;
    rings.forEach((T, k) => {
      for (let q = 0; q < (k < 4 ? 2 : 1); q++) {
        const aa = a0 + k * 2.4 + q * 2.9;
        const rr = rimR(T, aa) * 0.98;
        const lv = Math.min(1, lobeAt(T, aa));
        putBall(parts.bauble, Math.cos(aa) * rr, T.h + 0.06 * lv + 0.040, Math.sin(aa) * rr, 0.052);
      }
    });
    // a chain of eight tiny warm lamps winding down the tree
    const radiusAtY = y => {
      let i = 0;
      while (i < rings.length - 2 && y > rings[i + 1].h) i++;
      const A = rings[i], B = rings[i + 1];
      const t = Math.min(1, Math.max(0, (y - A.h) / (B.h - A.h)));
      return (A.R + (B.R - A.R) * t) * 0.94;
    };
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const y = 1.30 - 1.05 * t;
      const th = t * 5.5 + 0.9;
      const rr = radiusAtY(y) * 0.97;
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

// ---- T66: the closing map's END ROW (S16 f526-536) - the task's model of the band trees:
// seven smooth skirts of snow with a band of needles hanging out under each rim. Skirt table
// (lower edge, radius, height of a skirt) for a tree 2 high; the rim is wavy (about 22 x radius
// lobes, at least 5, the radius .90 to 1.00 of the full one, between two lobes the edge lies
// .055 lower); from the rim the skirt rises softly to the next one on the profile below (radius
// share, height share, painted brightness along it); needles 3600 x radius to a skirt rooted at
// .70 to .93 of the rim, .025 below to .06 above the edge, .07 to .13 long, .011 half as wide at
// the root, pointing out and 10 to 58 degrees down; a dark cone inside; dark crimson balls on
// the b trees. Everything seeded: the film is a function of time.
const ROW_SKIRTS = [
  [0.10, 0.47, 0.40], [0.38, 0.415, 0.38], [0.65, 0.355, 0.35], [0.90, 0.295, 0.32],
  [1.13, 0.235, 0.30], [1.34, 0.18, 0.27], [1.53, 0.125, 0.47],
];
// radius share, height share, painted brightness of the nine profile points from the inner
// underside up over the rim and back in to the next skirt
const ROW_PROFILE = [
  [0.62, 0.05, 0.22], [0.90, -0.02, 0.42], [1.00, 0.05, 0.80], [0.985, 0.15, 1],
  [0.92, 0.27, 1], [0.80, 0.42, 1], [0.66, 0.62, 0.92], [0.54, 0.86, 0.70], [0.46, 1.00, 0.50],
];
// how strongly each profile ring follows the wavy rim (0: static, 1: rides the lobes and the dip)
const ROW_RIMW = [0, 1, 1, 0.65, 0.25, 0, 0, 0, 0];
let rowNativeW = 0;
export function rowNativeWidth() {
  if (rowNativeW > 0) return rowNativeW;
  rowTreeGeometry(0);
  return rowNativeW;
}
export function rowTreeGeometry(bFlag = 0) {
  const key = `row|${bFlag ? 1 : 0}`;
  if (GEO_CACHE.has(key)) return GEO_CACHE.get(key);
  const rng = makeRng(bFlag ? 917 : 913);
  const parts = { wood: [], fir: [], firIn: [], snow: [], bauble: [], light: [] };
  const TAU = Math.PI * 2;
  const SEG = 56; // azimuth segments of a skirt ring
  let maxR = 0;
  for (const [y0, R, H] of ROW_SKIRTS) {
    const lobes = Math.max(5, Math.round(22 * R));
    const ph = rng.next() * TAU;
    // the wavy rim at an azimuth: radius .90-1.00 of the full one, edge .055 lower between lobes
    const wave = a => 0.95 + 0.05 * Math.cos(lobes * a + ph);
    const dip = a => 0.055 * (0.5 - 0.5 * Math.cos(lobes * a + ph));
    // the skirt: a ring grid over the nine profile points, the rim wave carried by ROW_RIMW
    const rings = ROW_PROFILE.map(([rs, hs], j) => {
      const rw = ROW_RIMW[j];
      const row = [];
      for (let i = 0; i < SEG; i++) {
        const a = (i / SEG) * TAU;
        row.push([R * rs * (1 + (wave(a) - 1) * rw), y0 + H * hs - dip(a) * rw]);
      }
      return row;
    });
    const pos = [], col = [];
    const br = ROW_PROFILE.map(p => p[2]);
    const P = (ring, ang) => [ring[0] * Math.cos(ang), ring[1], ring[0] * Math.sin(ang)];
    for (let j = 0; j < rings.length - 1; j++) {
      for (let i = 0; i < SEG; i++) {
        const i2 = (i + 1) % SEG;
        const a0 = (i / SEG) * TAU, a1 = (i2 / SEG) * TAU;
        const A = P(rings[j][i], a0), B = P(rings[j][i2], a1), C = P(rings[j + 1][i2], a1), D = P(rings[j + 1][i], a0);
        // wound so the normal points out and up on the rising surface, out and down on the lip
        const tri = (V, w) => { pos.push(V[0], V[1], V[2]); col.push(w, w, w); };
        tri(A, br[j]); tri(D, br[j + 1]); tri(B, br[j]);
        tri(B, br[j]); tri(D, br[j + 1]); tri(C, br[j + 1]);
      }
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
    sg.setAttribute("color", new THREE.BufferAttribute(new Float32Array(col), 3));
    sg.computeVertexNormals();
    pushParts(parts.snow, sg);
    // the needle band under this rim: 3600 x radius single triangles looking out and down
    const nn = Math.round(3600 * R);
    const npos = [], ncol = [], nnor = [];
    for (let k = 0; k < nn; k++) {
      const aa = rng.next() * TAU;
      const rr = R * wave(aa) * rng.range(0.70, 0.93);
      const ry = y0 + H * 0.05 - dip(aa) + rng.range(-0.025, 0.06);
      const az = aa + rng.range(-0.4, 0.4);
      // 10 to 58 degrees down, biased to the steep end: the original's fringe hangs under the
      // rim as a dark band where needles held near-horizontal read as a spiky starburst
      const el = (58 - 48 * Math.pow(rng.next(), 1.6)) * Math.PI / 180;
      const len = rng.range(0.07, 0.13);
      const kk = rng.range(0.9, 1.1);
      const px = Math.cos(aa) * rr, pz = Math.sin(aa) * rr;
      const wx = -Math.sin(az) * 0.011, wz = Math.cos(az) * 0.011;
      const dx = Math.cos(az) * Math.cos(el), dy = -Math.sin(el), dz = Math.sin(az) * Math.cos(el);
      npos.push(px - wx, ry, pz - wz, px + wx, ry, pz + wz, px + dx * len, ry + dy * len, pz + dz * len);
      // the band hangs in the rim's shadow: the vertex colours keep it near the task's olive
      ncol.push(0.55 * kk, 0.55 * kk, 0.55 * kk, 0.55 * kk, 0.55 * kk, 0.55 * kk, 0.8 * kk, 0.8 * kk, 0.8 * kk);
      // the needles catch the sky from above and out: the bough strips' normal rule
      const nx = 0.34 * Math.cos(az), nz = 0.34 * Math.sin(az);
      const nl = Math.hypot(nx, 0.94, nz);
      for (let v = 0; v < 3; v++) nnor.push(nx / nl, 0.94 / nl, nz / nl);
      const tipR = Math.hypot(px + dx * len, pz + dz * len);
      if (tipR > maxR) maxR = tipR;
    }
    const ng = new THREE.BufferGeometry();
    ng.setAttribute("position", new THREE.BufferAttribute(new Float32Array(npos), 3));
    ng.setAttribute("color", new THREE.BufferAttribute(new Float32Array(ncol), 3));
    ng.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nnor), 3));
    pushParts(parts.fir, ng);
    // the balls: 7 x radius to a skirt, hung at the rim (only on the b trees)
    if (bFlag) {
      const nb = Math.max(1, Math.round(7 * R));
      for (let b = 0; b < nb; b++) {
        const aa = rng.next() * TAU;
        const rr = R * wave(aa) * 0.95;
        putBall(parts.bauble, Math.cos(aa) * rr, y0 + H * 0.05 - dip(aa) + 0.03, Math.sin(aa) * rr, 0.034);
      }
    }
  }
  // a small cap closes the top skirt's ring; the dark cone inside fills every gap
  putBall(parts.snow, 0, 1.96, 0, 0.07);
  {
    const g = new THREE.ConeGeometry(0.40, 1.95, 20);
    g.translate(0, 0.995, 0);
    pushParts(parts.firIn, g);
    const w = new THREE.CylinderGeometry(0.05, 0.08, 0.3, 8);
    w.translate(0, 0.13, 0);
    pushParts(parts.wood, w);
  }
  const out = {};
  for (const p of PARTS) out[p] = mergeParts(parts[p]);
  // the native silhouette width (needle tips included): the decor scales it to the task's width
  {
    let m = maxR;
    const p = out.fir.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getZ(i));
      if (r > m) m = r;
    }
    rowNativeW = Math.max(m, 0.47) * 2;
  }
  GEO_CACHE.set(key, out);
  return out;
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
// other shot keeps 25 900 1. T99f: the third numbers re-measured in all key frames (S03 .84,
// S04 1.1, S05 1.0, S06 1.25, S09 .85, S11 1.12; S07/S10 stay), and S08/S12/S13/S14 get rows.
export const TREE_SHOT = {
  S03: [25, 900, 0.84], S04: [25, 900, 1.1], S05: [12, 420, 1.0],
  S06: [25, 900, 1.25], S07: [14, 560, 1.1], S08: [25, 900, 1.3],
  S09: [25, 900, 0.85], S10: [12, 480, 0.8], S11: [18, 700, 1.12],
  S12: [25, 900, 0.7], S13: [25, 900, 0.8], S14: [25, 900, 0.8],
};
// T99p: how dark the trees' feet are, per shot (the task's table); the scenes it does not list
// (S01, S02, S12, S16, S17 and the stage) keep 1
const TREE_FOOT = {
  S03: 1, S04: 1, S05: 0.9, S06: 0.35, S07: 0.1, S08: 0.1,
  S09: 0.9, S10: 0.8, S11: 0.6, S13: 0.9, S14: 0.9, S15: 0.8,
};
// idempotent: the fir colour moves by the ratio of the new factor to the last one applied, so a
// shadefill albedo cut in between is not undone; stage() resets with id null to keep the spruce
// gate on the filled base colours whatever shot was last on screen.
export function applyTreeShot(scene, id) {
  const [nf, ff, k] = TREE_SHOT[id] || [25, 900, 1];
  if (scene && scene.fog) { scene.fog.near = nf; scene.fog.far = ff; }
  // T99p: the shared foot-darkening uniform (id null = the stage, an unlisted scene: 1)
  TREE_FOOT_K.value = TREE_FOOT[id] !== undefined ? TREE_FOOT[id] : 1;
  for (const look of ["snowy", "dark", "glow", "lit", "shade", "laden"]) {
    const m = lookMaterials(look);
    const last = m.fir.userData.treeK === undefined ? 1 : m.fir.userData.treeK;
    m.fir.color.multiplyScalar(k / last);
    m.fir.userData.treeK = k;
    m.fir.emissiveIntensity = m.fir.userData.baseEmInt * k;
    m.firIn.color.copy(m.firIn.userData.baseCol).multiplyScalar(k);
  }
}