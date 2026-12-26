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
import { shadeFill } from "./shadefill.js";

const W = 720, H = 1280, CX = W / 2, CY = H / 2;

// ---- the tables (picture pixels; [frame, ...])
// TREES: frame: x of the foot, y of the top, width of the skirt (the model is 0.96 wide, 2 high)
const TREES = {
  S01: [
    { d: 29, k: [[0, 300, -125, 285], [9, 322, -104, 262], [21, 305, -55, 245], [31, 278, 50, 205]] },
    { d: 27, k: [[0, -13, -268, 400], [9, 20, -226, 370], [21, 21, -182, 350], [31, 45, -50, 300]] },
    { d: 31, k: [[0, 812, -270, 420], [9, 785, -250, 390], [21, 752, -200, 370], [31, 735, -110, 330]] },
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
// farther away than it is shaded; (b) his broad shadow to the right, an oval laid on TWICE
const SHADE_LINE = { k: [[0, -13, 0.9, 0.98], [9, -17.4, 2.2, 0.97], [21, -26, 6, 0.85], [31, -16.2, 2.2, 0.85]] };
const SHADE_OVAL = { k: [[0, 1.75, -11.2, 5, 2.4, 1.25, 0.8], [9, 1.75, -8.75, 6, 2.0, 1.15, 0.85], [21, 1.35, -5.95, 6, 1.6, 0.62, 0.85], [31, 1.3, -3.85, 8, 1.5, 0.5, 0.85]] };
// (c) under each tree: 1.25 half skirts long, 0.95 wide, middle a quarter half skirt in front
const TREE_OVAL_S = 0.85;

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

// one shot's backdrop; built once, placed every frame
function build(id, scene) {
  const g = new THREE.Group();
  g.name = `s0102-${id}`;
  const s01 = id === "S01";
  // the trees' materials: S01 a copy of the dark look with colours of its own, S02 the snowy
  let mats;
  if (s01) {
    const base = lookMaterials("dark");
    mats = {};
    for (const p of PARTS) mats[p] = base[p].clone();
    mats.fir.color.set("#58665d");
    mats.fir.userData.fillCol = "#55645b";
    mats.firIn.color.set("#87958d");
    mats.snow.color.set("#767a8e");
  } else {
    mats = lookMaterials("snowy");
  }
  const capGeo = new THREE.LatheGeometry(CAP.map(([r, y]) => new THREE.Vector2(r, y)), 28);
  const ballGeo = new THREE.SphereGeometry(1, 14, 10);
  const capBallGeo = new THREE.CylinderGeometry(0.24, 0.32, 0.34, 10);
  const gold = new THREE.MeshStandardMaterial({ color: "#c9a243", metalness: 0.85, roughness: 0.35 });
  // the opening's balls read as saturated crimson discs in the original even on the shaded side
  // of their tree (the dark wine albedo alone sinks to a smear there): their own material with
  // an emissive of the same hue keeps them there
  const ballMat = new THREE.MeshStandardMaterial({
    color: "#5e0020", roughness: 0.35, emissive: new THREE.Color("#c00038"), emissiveIntensity: 0.5,
  });
  const trees = TREES[id].map((e, i) => {
    const grp = new THREE.Group();
    const geos = treeGeometry(i % 2);
    for (const p of PARTS) {
      const m = new THREE.Mesh(geos[p], mats[p]);
      m.castShadow = false; // no cast shadows in the opening
      m.receiveShadow = true;
      if (p === "bauble" || p === "light") m.visible = false; // the table's balls replace the model's
      if (!s01 && p === "fir") m.layers.enable(2);
      grp.add(m);
    }
    const cap = new THREE.Mesh(capGeo, mats.snow);
    cap.castShadow = false;
    cap.receiveShadow = true;
    grp.add(cap);
    grp.rotation.y = treeYaw(i);
    g.add(grp);
    return { e, grp, foot: new THREE.Vector3(), sx: 1 };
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
  shadeFill(g); // the S01 copies carry their own fill; the basic hills are left alone
  scene.add(g);
  return { id, g, trees, balls, hills, mats };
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
    const a = (t.foot.x - cam.x) * up[0] + (t.foot.y - cam.y) * up[1] + (t.foot.z - cam.z) * up[2];
    const b = dc;
    const hgt = heightFor(t.foot, pyTop, a, b);
    t.sx = pw * Math.max(dc, 1) / (f * 0.96);
    t.grp.position.copy(t.foot);
    t.grp.scale.set(t.sx, hgt / 2, t.sx);
  }
  // the balls hang one metre in front of their tree, at their picture place
  for (const bl of S.balls) {
    const [px, py, pr] = keysAt(bl.b.k, tf);
    const d = TREES[S.id][bl.b.t].d - 1;
    dirOf(px, py, tmp);
    bl.cg.position.set(cam.x + tmp[0] * d, cam.y + tmp[1] * d, cam.z + tmp[2] * d);
    const r = pr * d / f;
    bl.cg.scale.setScalar(1);
    bl.cg.children[0].scale.setScalar(r);
    bl.cg.children[1].position.set(0, r * 0.98, 0);
    bl.cg.children[1].scale.setScalar(r);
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
    const [ox, oz, oa, ra, rb, os] = keysAt(SHADE_OVAL.k, tf);
    ovals.push([ox, oz, oa, ra, rb, os], [ox, oz, oa, ra, rb, os]);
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