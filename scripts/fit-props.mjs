// fit-props.mjs: offline fitter for the place of things (gift, banner, stocking, ...).
// For every key frame with a measured box it searches the ground position [x, z] (and [y] when
// asked) of the prop so that the CLIPPED projected box (tools/film.mjs clips to the picture like
// it clips the measured boxes) lands on the measured box of reference/keys.json.
// Prints the fitted place keys to type into the `place` track of src/shots/s0X.js.
// Offline only: reads reference/, never shipped.
// Node has no DOM: stub the canvas the label texts draw on (widths only approximate, the label
// planes stay inside the silhouette of every prop so the measured box does not change).
const ctx2d = {
  font: "", fillStyle: "", textAlign: "", textBaseline: "",
  measureText: t => ({ width: String(t).length * 55 }),
  fillText: () => {},
  fillRect: () => {}, beginPath: () => {}, moveTo: () => {}, lineTo: () => {}, stroke: () => {},
  closePath: () => {}, fill: () => {}, quadraticCurveTo: () => {}, arc: () => {},
  save: () => {}, restore: () => {}, translate: () => {}, rotate: () => {},
  createRadialGradient: () => ({ addColorStop: () => {} }),
  createLinearGradient: () => ({ addColorStop: () => {} }),
};
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

import * as THREE from "three";
import { makeBanner } from "../src/models/banner.js";
import { makeGift } from "../src/models/gift.js";
import { makeSnowman } from "../src/models/snowman.js";
import { makeStocking } from "../src/models/stocking.js";
import { makeBell } from "../src/models/bell.js";
import { makeWreath } from "../src/models/wreath.js";
import { makeBeanie } from "../src/models/beanie.js";
import { makeHouse } from "../src/models/house.js";
import { makeBauble } from "../src/models/bauble.js";
import { W, H } from "../src/solve.js";
import { readFileSync } from "node:fs";

const KEYS = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const FACT = {
  gift: makeGift,
  snowman: makeSnowman,
  stocking: makeStocking,
  banner2026: () => makeBanner(2026),
  banner2027: () => makeBanner(2027),
  bell: makeBell,
  wreath: makeWreath,
  beanie: makeBeanie,
  house: makeHouse,
  bauble: makeBauble,
};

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

// the clipped box, exactly as tools/film.mjs clips it to the picture; null when degenerate
const clipBox = m => {
  if (!m) return null;
  const [x1, y1, x2, y2] = [Math.max(0, m[0]), Math.max(0, m[1]), Math.min(W, m[2]), Math.min(H, m[3])];
  return x2 - x1 > 1 && y2 - y1 > 1 ? [x1, y1, x2, y2] : null;
};

function makeCam(fov, pos, look, roll) {
  const c = new THREE.PerspectiveCamera(fov, W / H, 0.1, 600);
  c.position.set(...pos);
  c.up.set(0, 1, 0);
  c.lookAt(...look);
  if (roll) c.rotateZ(roll);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return c;
}

// specs: shot module id, prop name, key frames, whether y (height above snow) is free
// session 76 (T15i): starts for frames where the descent from the typed track stalls - the
// clipped entry box at 264 wants the bell FAR (the original's is a small sliver at the edge)
// and 272 wants it closer still
const SEEDS = {
  "s09:bell": {
    264: [[3.05, 0.3, -3], [3.05, 0.3, -6], [4.5, 0.3, -4], [2.0, 0.3, -8], [5, 0.3, -3], [3.05, 0.3, 3.86]],
    272: [[2.16, 0.3, 0.5], [2.16, 0.3, 1], [1.6, 0.3, 0.7], [2.16, 0.3, -0.11]],
  },
};
// session 76 (T15i): with CLI specs the hardcoded list above is skipped - refitting the old
// props is not the point and their canvases need stubs the bell does not
const ARGS = process.argv.slice(2);
const SPECS = [
  ...(ARGS.length ? [] : [
    { id: "s03", prop: "gift", keys: [51, 54], freeY: true, seeds: { 51: [[0.8, 0, -4.6], [0.4, 0, -4.4], [1.2, 0, -4.2], [0.8, 0, -5.0], [1.6, 0, -3.9]] } },
    { id: "s03", prop: "banner2026", keys: [51, 54, 57, 60, 66, 72, 77] },
    { id: "s04", prop: "banner2026", keys: [90, 102, 108] },
    { id: "s07", prop: "stocking", keys: [186], freeY: true },
  ]),
  ...ARGS.map(s => { const [id, prop, fy] = s.split(":"); return { id, prop, freeY: !!fy, seeds: SEEDS[`${id}:${prop}`], keys: KEYS.shots.find(x => x.id === id.toUpperCase()).keys.filter(k => KEYS.keys[String(k)].boxes[prop] && !(KEYS.keys[String(k)].covered || {})[prop]) }; }),
];


for (const spec of SPECS) {
  const mod = (await import(`../src/shots/${spec.id}.js`)).default;
  const group = FACT[spec.prop]();
  const keys = KEYS.shots.find(s => s.id === mod.id.toUpperCase()).keys;
  const out = [];
  for (const f of spec.keys) {
    const e = KEYS.keys[f];
    const r = e.boxes[spec.prop];
    if (!r || (e.covered || {})[spec.prop]) continue;
    const free = spec.freeY ? [0, 1, 2] : [0, 2];
    const cur = spec.prop in (mod.place || {})
      ? (() => { const t = mod.place[spec.prop]; return [t(f)[0], t(f)[1], t(f)[2]]; })()
      : [0, 0, -5];
    const set = p => { group.position.set(p[0], p[1], p[2]); group.updateMatrixWorld(true); };
    const err = p => {
      set(p);
      const cam = makeCam(mod.fov, mod.cam.pos(f), mod.cam.look(f), mod.cam.roll ? mod.cam.roll(f) : 0);
      const m = pixelBox(group, cam);
      if (!m) return 1e6;
      const rx = (r[0] + r[2]) / 2, ry = (r[1] + r[3]) / 2;
      const c = (b) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
      const cl = clipBox(m);
      // fully outside the picture: steer by the unclipped centre so the descent has a gradient
      if (!cl) { const [cx, cy] = c(m); return 50 + ((cx - rx) ** 2 + (cy - ry) ** 2) / 100; }
      const [cx, cy] = c(cl);
      const ar = (cl[2] - cl[0]) * (cl[3] - cl[1]) / ((r[2] - r[0]) * (r[3] - r[1]));
      // session 76 (T15i): the band is TIGHTER than the check's (x0.75..x1.33 in area =>
      // 0.56..1.78): at the check's own limits a bell 20% small still scores err ~0 and the
      // descent stops at a centre match. 0.62..1.62 in area keeps every gated frame inside
      // the check with margin and gives the descent a gradient all the way to size ~1
      return ((cx - rx) ** 2 + (cy - ry) ** 2) / 100 + (ar < 0.62 || ar > 1.62 ? 30 * Math.log(Math.sqrt(ar)) ** 2 : 0);
    };
    // coordinate descent with repeated passes and extra seeds: one shrinking pass alone
    // cannot travel far, and a clipped box far outside the picture has a flat error
    const descend = start => {
      let b = start.slice(), e = err(b);
      for (let pass = 0; pass < 12; pass++) {
        let moved = false;
        for (const st of [1, 0.4, 0.16, 0.06, 0.025, 0.01])
          for (const i of free)
            for (const d of [st, -st]) {
              const p = b.slice();
              p[i] += d;
              if (i === 1) p[1] = Math.max(0, p[1]);
              const e2 = err(p);
              if (e2 < e) { e = e2; b = p; moved = true; }
            }
        if (!moved) break;
      }
      return [b, e];
    };
    let best = null, be = 1e18;
    for (const start of [cur.slice(), ...(spec.seeds?.[f] || [])]) {
      const [b, e] = descend(start);
      if (e < be) { be = e; best = b; }
    }
    set(best);
    const cam = makeCam(mod.fov, mod.cam.pos(f), mod.cam.look(f), mod.cam.roll ? mod.cam.roll(f) : 0);
    const m = clipBox(pixelBox(group, cam)) || [0, 0, 0, 0];
    const dx = Math.round((m[0] + m[2]) / 2 - (r[0] + r[2]) / 2), dy = Math.round((m[1] + m[3]) / 2 - (r[1] + r[3]) / 2);
    out.push(`f${f}: [${best.map(v => v.toFixed(2)).join(", ")}]  err ${be.toFixed(2)}  box [${m.map(Math.round)}] vs [${r}]  dx${dx} dy${dy}`);
  }
  console.log(`// ${mod.id.toUpperCase()} ${spec.prop}${spec.freeY ? " (free y)" : ""}`);
  for (const l of out) console.log(l);
}