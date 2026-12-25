// Scratch (T16): re-solve the S16 middle cameras (531/534/540/546).
// The old solve-t03c Part E fit the banner2027 box with a "pitch >= 38 deg" penalty; the result
// framed the banner but left the course above the top of the frame (the original shows the whole
// course above the cloth at 531-546). Our course is compressed (~13.5 m vs the original's ~30 m),
// so the original's exact object spread is not reproducible; what must match is the banner box
// (the gated one) and the composition: banner low, course in frame above it.
// Unknowns [h, dz, pitch, lx]: camera (BX, h, BZ+dz) looking down `pitch` degrees at the banner
// line; look = (BX+lx, h - dz*tan(pitch), BZ).
import * as THREE from "three";
const grad = { addColorStop: () => {} };
const ctx2d = {
  font: "", fillStyle: "", strokeStyle: "", textAlign: "", textBaseline: "", lineCap: "", lineWidth: 1,
  measureText: t => ({ width: String(t).length * 55 }),
  fillText: () => {}, fillRect: () => {}, beginPath: () => {}, moveTo: () => {}, lineTo: () => {},
  stroke: () => {}, save: () => {}, restore: () => {}, translate: () => {}, rotate: () => {},
  createRadialGradient: () => grad, createLinearGradient: () => grad,
};
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

import { makeBanner } from "../src/models/props.js";
import { W, H } from "../src/solve.js";
import { readFileSync } from "node:fs";

const K = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const FOV = 40.85;
const BX = -0.29, BZ = 23.6;
const OBJ = {
  gift: [0.12, 11.24, 0.25], snowman: [-0.97, 12.74, 0.35], bauble: [0.63, 14.16, 0.25],
  stocking: [-1.4, 15.57, 0.25], bell: [1.15, 17.05, 0.4], wreath: [-1.88, 18.42, 0.35],
  beanie: [1.61, 19.68, 0.3], house: [-2.05, 20.86, 0.45], banner2026: [-0.31, 10.13, 0.5],
};
const EYE = {
  531: { bell: [560, 300], wreath: [137, 345], house: [80, 495], beanie: [602, 442], banner2026: [341, 147] },
  534: { snowman: [283, 92], gift: [378, 62], bauble: [440, 132], stocking: [207, 192], bell: [532, 250], wreath: [92, 312], house: [45, 472], beanie: [672, 420] },
  540: { snowman: [285, 70], bauble: [432, 122], stocking: [225, 181], bell: [517, 261], wreath: [137, 345], house: [80, 495], beanie: [602, 442] },
  546: { gift: [378, 93], snowman: [290, 180], bauble: [422, 263], stocking: [250, 357], bell: [468, 457], wreath: [191, 557], beanie: [526, 672], house: [155, 756], banner2026: [341, 33] },
};

function makeCam(fov, pos, look) {
  const c = new THREE.PerspectiveCamera(fov, W / H, 0.1, 600);
  c.position.set(...pos);
  c.up.set(0, 1, 0);
  c.lookAt(...look);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return c;
}
function project(cam, p) {
  const v = new THREE.Vector3(...p).project(cam);
  return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H];
}
function pixelBox(group, cam) {
  const inv = new THREE.Matrix4().copy(cam.matrixWorld).invert();
  const v = new THREE.Vector3();
  let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9, any = false;
  group.traverse(o => {
    if (!o.isMesh || !o.geometry?.attributes?.position) return;
    const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
      if (v.z > -cam.near) continue;
      v.applyMatrix4(cam.projectionMatrix);
      const x = ((v.x + 1) / 2) * W, y = ((1 - v.y) / 2) * H;
      any = true;
      if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y;
    }
  });
  return any ? [x1, y1, x2, y2] : null;
}
const banner = makeBanner(2027);
banner.position.set(BX, 0, BZ);
banner.updateMatrixWorld(true);
const BWORLD = new THREE.Box3().setFromObject(banner);
const B_W = BWORLD.max.x - BWORLD.min.x; // cloth+digit width in world

// the camera for one parameter triple
function camOf([h, dz, pitch, lx]) {
  const t = Math.tan(pitch * Math.PI / 180);
  return makeCam(FOV, [BX, h, BZ + dz], [BX + lx, h - dz * t, BZ]);
}
function bannerErr(box, cam) {
  const m = pixelBox(banner, cam);
  if (!m) return 1e6;
  const cx = (m[0] + m[2]) / 2, cy = (m[1] + m[3]) / 2;
  const rx = (box[0] + box[2]) / 2, ry = (box[1] + box[3]) / 2;
  let e = ((cx - rx) ** 2 + (cy - ry) ** 2) / 100;
  // a box clipped to the picture width constrains the height and the centre, not the width
  if (box[2] - box[0] < 719) {
    const s = Math.sqrt((m[2] - m[0]) * (m[3] - m[1]) / ((box[2] - box[0]) * (box[3] - box[1])));
    e += 6 * Math.log(Math.max(s, 0.2)) ** 2;
  } else {
    e += 6 * Math.log(Math.max((m[2] - m[0]) / 720, 0.2)) ** 2;
  }
  return e;
}
function descend(f, x0, steps) {
  let best = x0.slice(), be = f(best);
  for (const st of steps)
    for (let i = 0; i < best.length; i++)
      for (const d of [st, -st]) {
        const p = best.slice(); p[i] += d;
        const e = f(p);
        if (e < be) { be = e; best = p; }
      }
  return [best, be];
}

for (const f of [534, 540, 546]) {
  const box = K.keys[String(f)].boxes.banner2027;
  const eye = EYE[f] || {};
  // banner box exact + a weak pull of the object centres towards the original (weight 1/40000,
  // ~2 px at 100 px off): enough to keep the composition, not enough to fight the box
  const err = p => {
    const [h, dz, pitch, lx] = p;
    if (!(h > 0.4 && dz > 0.5 && pitch > 5 && pitch < 70 && Math.abs(lx) < 3)) return 1e9;
    const c = camOf(p);
    return bannerErr(box, c) + objCost(p);
  };
  // the banner box alone leaves a one-parameter family (h vs dz vs pitch). For each pitch,
  // descend (h, dz) onto the box, then keep the pitch whose course framing is closest to the
  // original (weak object pull); the compressed course cannot match the original spread exactly.
  // the compressed course cannot put every object on the original's pixel (the original course
  // is ~30 m, ours 13.5 m): the cost keeps the objects IN FRAME (outside costs the distance to
  // the edge plus a flat 50) and, inside, pulls weakly towards the original place
  const objCost = p => {
    const c = camOf(p);
    let e = 0;
    for (const [n, [ex, ey]] of Object.entries(eye)) {
      const o = OBJ[n];
      const [px, py] = project(c, [o[0], o[2], o[1]]);
      const inX = px > 0 && px < W, inY = py > 10 && py < 1270;
      if (inX && inY) e += Math.min(((px - ex) ** 2 + (py - ey) ** 2) / 900, 40);
      else e += 100;
    }
    return e;
  };
  let best = null, be = 1e18;
  const Rfix = B_W * (H / (2 * Math.tan(FOV * Math.PI / 360))) / (box[2] - box[0]);
  for (let pitch = 8; pitch <= 45; pitch += 1) {
    // for this pitch, descend (h, dz, ly) onto the banner box; the look height is free so the
    // banner centre can sit exactly where the box puts it
    const fe = ([h, dz, ly]) => bannerErr(box, camOf([h, dz, Math.atan2(h - ly, dz) * 180 / Math.PI, 0]));
    // constructed seed: camera centre-line at `pitch + offset` below horizontal at the cloth
    // distance puts the banner centre exactly on the box centre; ly follows from the pitch
    const off = Math.atan((box[3] + box[1]) / 2 - H / 2) * 0 + Math.atan(((box[1] + box[3]) / 2 - H / 2) / (H / (2 * Math.tan(FOV * Math.PI / 360))));
    const a = (pitch + off * 180 / Math.PI) * Math.PI / 180;
    const h0 = 1.36 + Rfix * Math.sin(a), dz0 = Rfix * Math.cos(a);
    for (const s of [[h0, dz0, h0 - dz0 * Math.tan(pitch * Math.PI / 180)], [h0 * 0.8, dz0, h0 * 0.8 - dz0 * Math.tan(pitch * Math.PI / 180)], [h0, dz0 * 1.2, h0 - dz0 * 1.2 * Math.tan(pitch * Math.PI / 180)]]) {
      const [b, e] = descend(fe, s, [1.5, 1, 0.8, 0.4, 0.2, 0.1]);
      if (e > 3) continue;
      const p = [b[0], b[1], Math.atan2(b[0] - b[2], b[1]) * 180 / Math.PI, 0];
      const oc = objCost(p) + e;
      if (oc < be) { be = oc; best = p; }
    }
  }
  // one fine descent over all four parameters at the same weights
  {
    const [b, e] = descend(err, best, [0.4, 0.2, 0.5, 0.1, 0.05]);
    if (e < be) { be = e; best = b; }
  }
  void 0;
  const c = camOf(best);
  console.log(`f${f}  h=${best[0].toFixed(2)} dz=${best[1].toFixed(2)} pitch=${best[2].toFixed(2)} lx=${best[3].toFixed(2)}  err=${be.toFixed(2)}`);
  for (const [n, [ex, ey]] of Object.entries(eye)) {
    const o = OBJ[n];
    const [px, py] = project(c, [o[0], o[2], o[1]]);
    console.log(`   ${n}: eye [${ex},${ey}] -> [${px.toFixed(0)},${py.toFixed(0)}]`);
  }
}