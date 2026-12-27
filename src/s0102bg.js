// T52: the opening's own backdrop - shots 1 and 2 only. The original's trees and hills shrink
// and sink while the camera goes back, so no standing world fits them: every thing hangs at a
// FIXED distance from the camera in the direction of its foot's picture x, standing upright on
// y 0, its height solved so its top lands on the given picture y and its width on the given
// picture width (the table is in picture pixels of 720 x 1280, straight lines between the
// frames). The shot's old decor (src/shots/s01.js, s02.js) is gone; this file replaces it.
// Trees: the model's spruce WITHOUT its own balls and lamps and WITHOUT cast shadows, plus a
// smooth cap of snow on top (a surface of revolution in the model's units) and the table's red
// balls on the near side. Hills: ellipsoids with their middle on y 0, 60% as deep as wide,
// PAINTED with a basic material (no lights, no fog) from the unit-ball point and the given
// light direction. Shade: one line mask on the snow, his broad shadow laid on twice and an
// oval under each tree, written every frame through the scene's shade handles.
import * as THREE from "three";
import { treeGeometry, lookMaterials, treeYaw, PARTS } from "./models/tree.js";
import { openingTreeGeometry, openingTreeMaterial, OPENING, OPENING_BALLS } from "./models/openingtree.js";
import { shadeFill } from "./shadefill.js";
import { paintMat } from "./models/body2.js";
import { T92 } from "./t92data.js";

const W = 720, H = 1280, CX = W / 2, CY = H / 2;

// ---- the tables (picture pixels; [frame, ...])
// TREES: frame: x of the foot, y of the top, width of the skirt (the model is 0.96 wide, 2 high).
// T99m: scene 1's three trees are the opening's own firs (src/models/openingtree.js): the track
// rows are the measured table of reference/opening-trees.json, upright in the picture, no lean
const TREES = {
  S01: [
    { d: 29, name: "middle", k: OPENING.trees.middle.track },
    { d: 27, name: "left", k: OPENING.trees.left.track },
    { d: 31, name: "right", k: OPENING.trees.right.track },
  ],
  S02: [
    { d: 38, k: [[32, 88, 27, 235], [39, 100, 46, 235], [49, 125, 40, 245]] },
    { d: 41, k: [[32, -25, 85, 165], [39, -28, 75, 165], [49, -38, 60, 170]] },
    { d: 40, k: [[32, 592, 259, 258], [39, 614, 248, 264], [49, 691, 246, 300]] },
    { d: 44, k: [[32, 692, 365, 130], [39, 724, 360, 132], [49, 830, 355, 140]] },
  ],
};
// RED BALLS: frame: x y radius; the tree they hang on (index into TREES) and a fixed step in
// front of it
const BALLS = {
  S01: [
    { t: 0, k: [[0, 278, 60, 23], [9, 291, 66, 21.5], [21, 275, 101, 19.5], [31, 268, 184, 17.5]] },
    { t: 0, k: [[0, 302, 347, 18], [9, 313, 330, 17], [21, 300, 341, 15], [31, 292, 392, 13.5]] },
    { t: 0, k: [[0, 380, 350, 15], [9, 382, 335, 14], [21, 366, 345, 12.5], [31, 349, 396, 11]] },
    { t: 0, k: [[0, 330, 505, 15], [9, 338, 470, 14], [21, 325, 471, 14], [31, 310, 500, 12]] },
    { t: 1, k: [[0, 12, 55, 32], [9, 42, 62, 28], [21, 42, 90, 26], [31, 62, 173, 21.5]] },
    { t: 1, k: [[0, -30, 385, 20], [9, 0, 383, 19], [21, 0, 385, 20], [31, 10, 428, 21]] },
  ],
  S02: [
    { t: 0, k: [[32, 129, 170, 14], [39, 138, 185, 14], [49, 150, 185, 14]] },
    { t: 0, k: [[32, 77, 659, 21], [39, 86, 667, 21], [49, 134, 679, 21]] },
    { t: 2, k: [[32, 614, 373, 11], [39, 644, 378, 11], [49, 711, 380, 12]] },
    { t: 2, k: [[32, 640, 537, 12], [39, 671, 544, 12], [49, 746, 548, 13]] },
    { t: 2, k: [[32, 670, 619, 13], [39, 700, 623, 13], [49, 790, 628, 14]] },
  ],
};
// HILLS: frame: x of the middle, y of the top, half width at the foot
const HILLS = {
  S01: [
    { d: 60, k: [[0, 480, 117, 312], [9, 475, 135, 280], [21, 440, 218, 212], [31, 405, 308, 186]] },
    { d: 64, k: [[0, 185, 163, 250], [9, 200, 178, 230], [21, 180, 250, 190], [31, 185, 330, 170]] },
  ],
  S02: [
    { d: 60, k: [[32, 310, 545, 161], [39, 335, 540, 165], [49, 380, 538, 172]] },
    { d: 64, k: [[32, 480, 592, 130], [39, 505, 590, 135], [49, 560, 588, 145]] },
  ],
};
// SHADE on the snow of S01, colour (.155 .30 .46): (a) a line across the picture - everything
// farther away than it is shaded; (b) his shadow, attached to the board (T92 hisShadow, placed
// from the snow point N under the board's nose and squeezed in z as he comes nearer)
const SHADE_LINE = { k: [[0, -13, 0.9, 0.98], [9, -17.4, 2.2, 0.97], [21, -26, 6, 0.85], [31, -16.2, 2.2, 0.85]] };
// (c) under each tree: 1.25 half skirts long, 0.95 wide, middle a quarter half skirt in front
const TREE_OVAL_S = 0.85;

// T92: the point N of the snow that lies on the camera's ray through the board's nose (the middle
// of the front tip): the nearest visible board vertex to the camera, its ray met with the snow
const _bv = new THREE.Vector3();
function boardNose(api, cam) {
  const b = api.rider && api.rider.board;
  if (!b || !b.visible) return null;
  let best = Infinity;
  const bp = new THREE.Vector3();
  let found = false;
  b.traverse(o => {
    if (!o.isMesh || !o.visible || !o.geometry) return;
    const pos = o.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      _bv.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      const d2 = _bv.distanceToSquared(cam);
      if (d2 < best) { best = d2; bp.copy(_bv); found = true; }
    }
  });
  if (!found) return null;
  const dir = bp.sub(cam);
  const l = dir.length() || 1e-6;
  dir.multiplyScalar(1 / l);
  if (dir.y > -1e-4) return null;
  const t = cam.y / -dir.y;
  return new THREE.Vector3(cam.x + dir.x * t, 0, cam.z + dir.z * t);
}

// the cap of snow on top of each tree (model units): radius at height. T60: listed from the
// BOTTOM to the TOP - a LatheGeometry's profile runs bottom to top, and the old top-to-bottom
// order wound the cap inside out (the rightside rule named it in S01 and S02)
const CAP = [[0, 1.49], [0.09, 1.5], [0.138, 1.53], [0.14, 1.57], [0.12, 1.63], [0.094, 1.7],
  [0.066, 1.78], [0.04, 1.86], [0.018, 1.94], [0, 2.0]];

// the hills' paint: L from 10 degrees left and 60 degrees up (S01) / 130 right and 30 up (S02)
const HILL_PAINT = {
  S01: { L: [-Math.sin(10 * Math.PI / 180) * 0.5, Math.sin(60 * Math.PI / 180), Math.cos(10 * Math.PI / 180) * 0.5], a: [0.205, 0.225, 0.325], b: [1.12, 0.98, 0.9], e0: 0.7, e1: 1.2, div: 0.648 },
  S02: { L: [Math.sin(130 * Math.PI / 180) * Math.cos(30 * Math.PI / 180), Math.sin(30 * Math.PI / 180), Math.cos(130 * Math.PI / 180) * Math.cos(30 * Math.PI / 180)], a: [0.235, 0.195, 0.3], b: [0.95, 0.72, 0.74], e0: 0.45, e1: 0.85, div: 1 },
};

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
function keysAt(k, tf) {
  let i = 0;
  while (i + 1 < k.length && k[i + 1][0] <= tf) i++;
  const a = k[i], b = k[Math.min(i + 1, k.length - 1)];
  const t = b[0] === a[0] ? 0 : clamp01((tf - a[0]) / (b[0] - a[0]));
  const out = [];
  for (let j = 1; j < a.length; j++) out.push(lerp(a[j], b[j], t));
  return out;
}

const cache = new Map();
const _m4 = new THREE.Matrix4();

// one shot's backdrop; built once, placed every frame
function build(id, scene) {
  const g = new THREE.Group();
  g.name = `s0102-${id}`;
  const s01 = id === "S01";
  // T99m: scene 1's trees are the opening firs with their own vertex colours; scene 2 keeps the
  // model's spruce under the snowy look with its snow cap
  const mats = s01 ? null : lookMaterials("snowy");
  const capGeo = s01 ? null : new THREE.LatheGeometry(CAP.map(([r, y]) => new THREE.Vector2(r, y)), 28);
  const ballGeo = new THREE.SphereGeometry(1, 14, 10);
  // T92: the paint shader reads baked aMul/aMask; a raw primitive would read them as 0 (s417)
  {
    const n = ballGeo.attributes.position.count;
    ballGeo.setAttribute("aMul", new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    ballGeo.setAttribute("aMask", new THREE.Float32BufferAttribute(new Float32Array(n).fill(1), 1));
  }
  const capBallGeo = new THREE.CylinderGeometry(0.24, 0.32, 0.34, 10);
  const gold = new THREE.MeshStandardMaterial({ color: "#c9a243", metalness: 0.85, roughness: 0.35 });
  // T92: the balls are PAINTED, dark crimson, no glow (T90 point 3): the two tones by the table's
  // light direction, the edge colour on the right and the top of the silhouette
  const bspec = s01 ? OPENING_BALLS : T92.balls2;
  const ballMat = paintMat({
    dark: bspec.dark, light: bspec.light, edge: bspec.edge, lightFrom: bspec.lightFrom,
    from: bspec.from, to: bspec.to,
    edgeStrength: bspec.edgeStrength, edgeStrength2: bspec.edgeStrength,
    topW: 1, sideX: 1,
  });
  const trees = TREES[id].map((e, i) => {
    const grp = new THREE.Group();
    if (s01) {
      const m = new THREE.Mesh(openingTreeGeometry(OPENING.trees[e.name], i), openingTreeMaterial());
      m.castShadow = false;
      m.receiveShadow = false;
      grp.add(m);
    } else {
      const geos = treeGeometry(i % 2);
      for (const p of PARTS) {
        const m = new THREE.Mesh(geos[p], mats[p]);
        m.castShadow = false; // no cast shadows in the opening
        m.receiveShadow = true;
        if (p === "bauble" || p === "light") m.visible = false; // the table's balls replace the model's
        if (p === "fir") m.layers.enable(2);
        grp.add(m);
      }
      const cap = new THREE.Mesh(capGeo, mats.snow);
      cap.castShadow = false;
      cap.receiveShadow = true;
      grp.add(cap);
      grp.rotation.y = treeYaw(i);
    }
    g.add(grp);
    return { e, grp, foot: new THREE.Vector3(), sx: 1, yaw: treeYaw(i) };
  });
  const balls = BALLS[id].map(b => {
    const m = new THREE.Mesh(ballGeo, ballMat);
    const c = new THREE.Mesh(capBallGeo, gold);
    m.castShadow = false;
    const cg = new THREE.Group();
    cg.add(m, c);
    g.add(cg);
    return { b, cg, c };
  });
  const hills = HILLS[id].map(() => {
    const geo = new THREE.SphereGeometry(1, 28, 18);
    geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3));
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
    m.castShadow = false;
    m.receiveShadow = false;
    m.frustumCulled = false;
    g.add(m);
    return { m, geo };
  });
  // T92b: the soft bleed under the tree line of scene 2 - a picture-space MULTIPLY band hung on
  // the camera's ray at 26 m, in front of the trees (38-42 m) and the snow behind them but
  // behind the foreground snow and the rider. MULTIPLY, not a normal blend: the s431 raycast
  // stack at the field x 560-700 y 738-750 at f44 is the defocused white tree skirt with the
  // fir above it and the sun veil's tail over both, so a snow-plane shade oval cannot reach it
  // and a normal-blend tint lighter than the dark fir would ADD light there. Multiply only
  // ever darkens: row value M = 1 - a (1 - C) is the share of the light let through.
  let band = null;
  if (id === "S02") {
    const cv = document.createElement("canvas");
    cv.width = 4; cv.height = 128;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.NoColorSpace; // the rows are multiply factors, not colours
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: tex, transparent: true, blending: THREE.MultiplyBlending, premultipliedAlpha: true,
        depthWrite: false, fog: false,
      }),
    );
    m.frustumCulled = false;
    g.add(m);
    const ctx = cv.getContext("2d");
    const img = ctx.createImageData(4, 128);
    for (let o = 0; o < img.data.length; o += 4) { img.data[o] = 255; img.data[o + 1] = 255; img.data[o + 2] = 255; img.data[o + 3] = 255; }
    ctx.putImageData(img, 0, 0);
    band = { cv, ctx, tex, m, img };
  }
  shadeFill(g); // the S01 copies carry their own fill; the basic hills are left alone
  scene.add(g);
  return { id, g, trees, balls, hills, mats, band };
}

// T92b: the band's vertical profile (share of the tint at full ramp), 0 at both edges, strongest
// a third down from the top - the bleed lies under the fir and over the skirt, fading below it
const BAND_STOPS = [[0, 0], [0.16, 0.55], [0.34, 1], [0.6, 0.75], [0.85, 0.2], [1, 0]];
const BAND_C = [0.78, 0.86, 1.0];
function bandProfile(t) {
  let i = 0;
  while (i + 1 < BAND_STOPS.length && BAND_STOPS[i + 1][0] <= t) i++;
  const a = BAND_STOPS[i], b = BAND_STOPS[Math.min(i + 1, BAND_STOPS.length - 1)];
  const u = b[0] === a[0] ? 0 : (t - a[0]) / (b[0] - a[0]);
  return a[1] + (b[1] - a[1]) * u;
}

// place one frame. camera: the exact-moment camera; api: the scene's shade handles
function place(S, camera, tf, api) {
  const e = camera.matrixWorld.elements;
  const rx = [e[0], e[1], e[2]], up = [e[4], e[5], e[6]], fw = [-e[8], -e[9], -e[10]];
  const cam = new THREE.Vector3(e[12], e[13], e[14]);
  const fov = S.id === "S01" ? 34 : 30;
  const f = CY / Math.tan(fov * Math.PI / 360);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // the direction of a picture point, and the picture y of a world point
  const dirOf = (x, y, out) => {
    out[0] = rx[0] * (x - CX) / f + up[0] * (CY - y) / f + fw[0];
    out[1] = rx[1] * (x - CX) / f + up[1] * (CY - y) / f + fw[1];
    out[2] = rx[2] * (x - CX) / f + up[2] * (CY - y) / f + fw[2];
    const l = Math.hypot(out[0], out[1], out[2]) || 1;
    out[0] /= l; out[1] /= l; out[2] /= l;
    return out;
  };
  const yOf = (p) => {
    const dx = p[0] - cam.x, dy = p[1] - cam.y, dz = p[2] - cam.z;
    const dc = dx * fw[0] + dy * fw[1] + dz * fw[2];
    if (dc <= 0.01) return -1e5;
    return CY - f * (dx * up[0] + dy * up[1] + dz * up[2]) / dc;
  };
  // the height above the foot whose top lands on picture y: y = CY - f (a + h uy)/(b + h fy)
  const heightFor = (q, yTop, a, b) => {
    const k = (CY - yTop) / f;
    return (k * b - a) / (up[1] - k * fw[1]);
  };
  const tmp = [0, 0, 0];
  // trees first (the shade ovals under them need their feet)
  for (const t of S.trees) {
    const [px, pyTop, pw] = keysAt(t.e.k, tf);
    dirOf(px, CY, tmp);
    let hx = tmp[0], hz = tmp[2];
    const hl = Math.hypot(hx, hz) || 1;
    hx /= hl; hz /= hl;
    const L = Math.sqrt(Math.max(0.01, t.e.d * t.e.d - cam.y * cam.y));
    t.foot.set(cam.x + hx * L, 0, cam.z + hz * L);
    const dc = (t.foot.x - cam.x) * fw[0] + (t.foot.y - cam.y) * fw[1] + (t.foot.z - cam.z) * fw[2];
    t.sx = pw * Math.max(dc, 1) / (f * 0.96);
    if (S.id === "S01") {
      // T99m: upright in the picture - the lower end is the point at the track's x at the foot's
      // picture height, the upper end the point at the same x at the track's top y, both at the
      // foot's depth along the view; the tree's up runs from one to the other
      const yFoot = yOf([t.foot.x, 0, t.foot.z]);
      const at = (yy) => {
        const dd = [0, 0, 0];
        dirOf(px, yy, dd);
        const dl = dd[0] * fw[0] + dd[1] * fw[1] + dd[2] * fw[2] || 1e-6;
        const t2 = dc / dl;
        return [cam.x + dd[0] * t2, cam.y + dd[1] * t2, cam.z + dd[2] * t2];
      };
      const P0 = at(yFoot), P1 = at(pyTop);
      const ux = P1[0] - P0[0], uy = P1[1] - P0[1], uz = P1[2] - P0[2];
      const D = Math.hypot(ux, uy, uz) || 1e-6;
      const u0 = ux / D, u1 = uy / D, u2 = uz / D;
      // across: the camera's right made square to the tree's up
      let rxr = rx[0] - u0 * (rx[0] * u0 + rx[1] * u0 + rx[2] * u0);
      let ryr = rx[1] - u1 * (rx[0] * u0 + rx[1] * u0 + rx[2] * u0);
      let rzr = rx[2] - u2 * (rx[0] * u0 + rx[1] * u0 + rx[2] * u0);
      const rl = Math.hypot(rxr, ryr, rzr) || 1;
      rxr /= rl; ryr /= rl; rzr /= rl;
      const ox = ryr * u2 - rzr * u1, oy = rzr * u0 - rxr * u2, oz = rxr * u1 - ryr * u0;
      _m4.makeBasis(
        new THREE.Vector3(rxr * t.sx, ryr * t.sx, rzr * t.sx),
        new THREE.Vector3(u0 * D / 2, u1 * D / 2, u2 * D / 2),
        new THREE.Vector3(ox * t.sx, oy * t.sx, oz * t.sx));
      _m4.setPosition(P0[0], P0[1], P0[2]);
      _m4.decompose(t.grp.position, t.grp.quaternion, t.grp.scale);
    } else {
      const a = (t.foot.x - cam.x) * up[0] + (t.foot.y - cam.y) * up[1] + (t.foot.z - cam.z) * up[2];
      const b = dc;
      const hgt = heightFor(t.foot, pyTop, a, b);
      t.grp.position.copy(t.foot);
      t.grp.scale.set(t.sx, hgt / 2, t.sx);
    }
  }
  // the balls hang in front of their tree, at their picture place: T99m 1.3 m in front, and
  // 2.1 m for those below picture y 300 (at 1.3 they stuck in the branches)
  for (const bl of S.balls) {
    const [px, py, pr] = keysAt(bl.b.k, tf);
    const d = TREES[S.id][bl.b.t].d - (S.id === "S01" ? (py > 300 ? 2.1 : 1.3) : 1);
    dirOf(px, py, tmp);
    bl.cg.position.set(cam.x + tmp[0] * d, cam.y + tmp[1] * d, cam.z + tmp[2] * d);
    const r = pr * d / f;
    bl.cg.scale.setScalar(1);
    bl.cg.children[0].scale.setScalar(r);
    bl.cg.children[1].position.set(0, r * 0.98, 0);
    bl.cg.children[1].scale.setScalar(r);
  }
  // T92: the tree behind him leans to the right by the table's degrees - about the axis across
  // the view, so the top walks to picture-right whatever way the camera looks. T99m: scene 1's
  // trees are upright in the picture now (their matrix is set above), so only scene 2 leans
  const _qy = new THREE.Quaternion(), _qy2 = new THREE.Quaternion();
  const _yl = new THREE.Vector3(0, 1, 0), _axis = new THREE.Vector3();
  for (const t of (S.id === "S01" ? [] : S.trees)) {
    const out = keysAt(t.e.k, tf);
    const lean = out[3] || 0;
    _qy.setFromAxisAngle(_yl, t.yaw);
    if (lean) {
      _axis.crossVectors(_yl, new THREE.Vector3(rx[0], rx[1], rx[2])).normalize();
      _qy2.setFromAxisAngle(_axis, lean * Math.PI / 180);
      _qy2.multiply(_qy);
      t.grp.quaternion.copy(_qy2);
    } else {
      t.grp.quaternion.copy(_qy);
    }
  }
  // the hills: middle on y 0, half width at the foot, top on the given y, painted in view space
  const paint = HILL_PAINT[S.id];
  const nL = paint.L;
  S.hills.forEach((h, hi) => {
    const he = HILLS[S.id][hi];
    const [px, pyTop, phw] = keysAt(he.k, tf);
    dirOf(px, CY, tmp);
    let hx = tmp[0], hz = tmp[2];
    const hl = Math.hypot(hx, hz) || 1;
    hx /= hl; hz /= hl;
    const L = Math.sqrt(Math.max(0.01, he.d * he.d - cam.y * cam.y));
    const cx = cam.x + hx * L, cz = cam.z + hz * L;
    const dc = (cx - cam.x) * fw[0] + (0 - cam.y) * fw[1] + (cz - cam.z) * fw[2];
    const a = (cx - cam.x) * up[0] + (0 - cam.y) * up[1] + (cz - cam.z) * up[2];
    const ry = heightFor([cx, 0, cz], pyTop, a, dc);
    const rxw = phw * Math.max(dc, 1) / f;
    h.m.position.set(cx, 0, cz);
    h.m.scale.set(rxw, ry, rxw * 0.6);
    // the paint: n the point on the unit ball (the geometry's own vertex, the mesh unturned) in
    // view space - x to the right, y up, z towards the camera - and k its share of the light
    const pos = h.geo.attributes.position, col = h.geo.attributes.color;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const vx = x * rx[0] + y * rx[1] + z * rx[2];
      const vy = x * up[0] + y * up[1] + z * up[2];
      const vz = -(x * fw[0] + y * fw[1] + z * fw[2]);
      const ndl = vx * nL[0] + vy * nL[1] + vz * nL[2];
      const t = clamp01((ndl - paint.e0) / (paint.e1 - paint.e0));
      const k = clamp01(t * t * (3 - 2 * t) / paint.div);
      col.setXYZ(i, lerp(paint.a[0], paint.b[0], k), lerp(paint.a[1], paint.b[1], k), lerp(paint.a[2], paint.b[2], k));
    }
    col.needsUpdate = true;
  });
  // the shade: the line, his broad shadow laid on twice, and an oval under each tree
  if (S.id === "S01") {
    const [zl, soft, str] = keysAt(SHADE_LINE.k, tf);
    api.setShadeLine(zl, soft, str, -1);
    const ovals = [];
    // T92: his shadow attached to the board; the first oval stands twice on purpose (a flat middle
    // and a clear edge) and the negative strength lifts the light patch between his legs back
    const N = boardNose(api, cam);
    if (N) {
      const depth = keysAt(T92.hisShadowDepth, tf)[0];
      T92.hisShadow.forEach((r, i) => {
        ovals.push([N.x + r[0], N.z + r[1] * depth, r[2], r[3], r[4], r[5]]);
        if (i === 0) ovals.push([N.x + r[0], N.z + r[1] * depth, r[2], r[3], r[4], r[5]]);
      });
    }
    for (const t of S.trees) {
      const hs = 0.48 * t.sx;
      let tx = cam.x - t.foot.x, tz = cam.z - t.foot.z;
      const tl = Math.hypot(tx, tz) || 1;
      tx /= tl; tz /= tl;
      ovals.push([t.foot.x + tx * 0.25 * hs, t.foot.z + tz * 0.25 * hs, 0, 1.25 * hs, 0.95 * hs, TREE_OVAL_S]);
    }
    api.setShadeOvals(ovals);
  } else {
    api.setShadeLine(0, 1, 0, 1);
    // T92b: the bleed band of scene 2. Present from the shot's first frame (a neutral M = 1
    // canvas changes no pixel), ramped in over f37-f42 like the original's field, which goes
    // 214/211/198/183/180 over f32-f49 while ours stays bright without it. Centred a little
    // below the trees' feet (the average foot row), 760 x 110 px of the picture at 26 m
    if (S.band) {
      let fr = 0;
      for (const t of S.trees) fr += yOf([t.foot.x, 0, t.foot.z]);
      fr /= S.trees.length;
      const ramp = tf <= 36 ? 0 : tf >= 42 ? 1 : ((tf - 36) / 6) ** 2 * (3 - 2 * ((tf - 36) / 6));
      // the plane keeps its place and size from the shot's first frame (a neutral M = 1 canvas
      // changes no pixel) - degenerating it and growing it at f37 made `stay` count the band as
      // an appearance mid-shot (s432); placed at the origin meanwhile it is outside the lens'
      // view and stays untracked either way
      if (ramp > 0) {
        const d = [0, 0, 0];
        dirOf(CX, fr + 16, d);
        const m = S.band.m;
        m.position.set(cam.x + d[0] * 26, cam.y + d[1] * 26, cam.z + d[2] * 26);
        m.quaternion.copy(camera.quaternion);
        m.scale.set(760 * 26 / f, 110 * 26 / f, 1);
        const img = S.band.img;
        for (let r = 0; r < 128; r++) {
          const a = bandProfile(r / 127) * ramp;
          const R = Math.round((1 - a * (1 - BAND_C[0])) * 255);
          const G = Math.round((1 - a * (1 - BAND_C[1])) * 255);
          const B = Math.round((1 - a * (1 - BAND_C[2])) * 255);
          for (let c = 0; c < 4; c++) {
            const o = (r * 4 + c) * 4;
            img.data[o] = R; img.data[o + 1] = G; img.data[o + 2] = B; img.data[o + 3] = 255;
          }
        }
        S.band.ctx.putImageData(img, 0, 0);
        S.band.tex.needsUpdate = true;
      }
    }
  }
}

export function updateS0102(id, camera, tf, scene, api) {
  // only the current shot's backdrop is up: the other one hides (and every shot outside the
  // opening resets the line mask, setShade having just written the shot's own ovals)
  for (const [cid, S] of cache) S.g.visible = cid === id;
  if (id !== "S01" && id !== "S02") {
    api.setShadeLine(0, 1, 0, 1);
    return;
  }
  let S = cache.get(id);
  if (!S) { S = build(id, scene); cache.set(id, S); S.g.visible = true; }
  place(S, camera, tf, api);
}