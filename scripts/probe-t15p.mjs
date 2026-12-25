// probe-t15p.mjs - emit in-page probes that replicate the T15p gates (build, rider, lens, cloth)
// so a gate round takes seconds instead of a 3-min check. Usage:
//   node scripts/probe-t15p.mjs build > /tmp/p-build.js
//   node tools/film.mjs eval "$(cat /tmp/p-build.js)" > /tmp/p-build.json
// The REACH/BUILD/OUT/CLOTH probe strings are extracted verbatim from tools/film.mjs (read-only).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(ROOT, "tools/film.mjs"), "utf8");
const W = 720, H = 1280, FPS = 30;

const one = name => {
  const m = src.match(new RegExp(`const ${name} = "([^"]*)";`));
  if (!m) throw new Error(`could not extract const ${name}`);
  return m[1];
};
const REACH = one("REACH");
const BUILD = one("BUILD");

const outM = src.match(/const OUT = fs => `([\s\S]*?)`;/);
if (!outM) throw new Error("could not extract OUT");
const clothM = src.match(/const CLOTH = `([\s\S]*?)` \+ REACH \+ BUILD \+ `([\s\S]*?)`;/);
if (!clothM) throw new Error("could not extract CLOTH");

const sub = (s, fs) => s
  .replaceAll("${W / 2}", String(W / 2))
  .replaceAll("${H / 2}", String(H / 2))
  .replaceAll("${FPS}", String(FPS))
  .replaceAll("${JSON.stringify(fs)}", JSON.stringify(fs));

const OUT_EXPR = sub(outM[1], [39, 49, 84, 90, 162, 204, 309, 345, 348, 351, 492, 504, 507, 510]);
const CLOTH_EXPR = clothM[1] + REACH + BUILD + clothM[2]; // part2 still has ${W/2} ${H/2}
const CLOTH_SUB = sub(CLOTH_EXPR, []);

const keys = JSON.parse(readFileSync(join(ROOT, "reference/keys.json"), "utf8"));
const headFrames = Object.keys(keys.keys).map(Number).filter(f => keys.keys[f].boxes?.head).sort((a, b) => a - b);
const clothFrames = Object.keys(keys.keys).map(Number).filter(f => keys.keys[f].cloth).sort((a, b) => a - b);
// head box measured exactly like the rider probe does for "head" (shared by rider/goggles/skin)
const HEADBOX = `const headBox = () => { cam.updateMatrixWorld(true); const inv = cam.matrixWorld.clone().invert();
  const root = F.objects.head; if (!root) return null; root.updateWorldMatrix(true, true);
  let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9; const v = root.position.clone();
  const walk = o => { if (!o.visible) return;
    if (o.isMesh && [].concat(o.material).some(m => m && m.visible && m.colorWrite && !(m.transparent && m.opacity < .1)) && o.geometry?.attributes.position) {
      const n = o.geometry.attributes.position.count, step = Math.max(1, Math.floor(n / 4000));
      for (let i = 0; i < n; i += Math.min(step, Math.max(1, Math.floor(n / 24)))) {
        v.fromBufferAttribute(o.geometry.attributes.position, i); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);
        if (v.z > -cam.near) continue; v.applyMatrix4(cam.projectionMatrix);
        const x = (v.x + 1) / 2 * ${W}, y = (1 - v.y) / 2 * ${H};
        if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; } }
    for (const c of o.children) walk(c); };
  walk(root); x1 = Math.max(0, x1); y1 = Math.max(0, y1); x2 = Math.min(${W}, x2); y2 = Math.min(${H}, y2);
  return (x2 - x1 > 1 && y2 - y1 > 1) ? [x1, y1, x2, y2].map(Math.round) : null; };`;

const gate = process.argv[2];
let expr;
if (gate === "build") {
  // build() for every frame 0..516 -> array of [hem->head, soles->hem, bootHw, headSc/bodySc, headPx]
  expr = `(async () => { const F = window.__film; ${REACH} ${BUILD}
    const out = []; for (let f = 0; f <= 516; f++) { await F.seek(f / ${FPS}, { samples: 1 }); out.push(build()); }
    return out; })()`;
} else if (gate === "rider") {
  // head-box area ratio at the key frames; head box measured exactly like MEASURE does for "head"
  const orig = JSON.stringify(Object.fromEntries(headFrames.map(f => [f, keys.keys[f].boxes.head])));
  expr = `(async () => { const F = window.__film, cam = F.camera, orig = ${orig};
    const drawn = o => [].concat(o.material).some(m => m && m.visible && m.colorWrite && !(m.transparent && m.opacity < .1));
    const headBox = () => { cam.updateMatrixWorld(true); const inv = cam.matrixWorld.clone().invert();
      const root = F.objects.head; if (!root) return null; root.updateWorldMatrix(true, true);
      let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9; const v = root.position.clone();
      const walk = o => { if (!o.visible) return;
        if (o.isMesh && drawn(o) && o.geometry?.attributes.position) { const n = o.geometry.attributes.position.count;
          const step = Math.max(1, Math.floor(n / 4000));
          for (let i = 0; i < n; i += Math.min(step, Math.max(1, Math.floor(n / 24)))) {
            v.fromBufferAttribute(o.geometry.attributes.position, i); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);
            if (v.z > -cam.near) continue; v.applyMatrix4(cam.projectionMatrix);
            const x = (v.x + 1) / 2 * ${W}, y = (1 - v.y) / 2 * ${H};
            if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; } }
        for (const c of o.children) walk(c); };
      walk(root); x1 = Math.max(0, x1); y1 = Math.max(0, y1); x2 = Math.min(${W}, x2); y2 = Math.min(${H}, y2);
      return (x2 - x1 > 1 && y2 - y1 > 1) ? [x1, y1, x2, y2].map(Math.round) : null; };
    const out = [];
    for (const f of Object.keys(orig).map(Number)) { await F.seek(f / ${FPS}, { samples: 1 });
      const b = headBox(), a = orig[f]; out.push({ f, a, b }); }
    return out; })()`;
} else if (gate === "reach") {
  // reach() for every frame - the legs/stance/neck gates read reach()[0..3]
  expr = `(async () => { const F = window.__film; ${REACH}
    const out = []; for (let f = 0; f <= 516; f++) { await F.seek(f / ${FPS}, { samples: 1 }); out.push(reach()); }
    return out; })()`;
} else if (gate === "diag") {
  // per-frame rig numbers (needs the TEMP __DIAG stash in unifyRider) + reach() + build()
  expr = `(async () => { const F = window.__film; window.__DIAG = true; ${REACH} ${BUILD}
    const out = []; for (let f = 0; f <= 516; f++) { await F.seek(f / ${FPS}, { samples: 1 });
      const g = window.__diag;
      out.push({ f, r: reach(), b: build(), g: g && { D: +g.D.toFixed(4), Lmin: +g.Lmin.toFixed(4), Lmax: +g.Lmax.toFixed(4), leg: +g.leg.toFixed(4), torsoW: +g.torsoW.toFixed(4), sW: +g.sW.toFixed(3), tuck: +g.tuck.toFixed(4), branch: g.D < g.Lmin ? 0 : g.D < g.Lmax ? 1 : 2 } }); }
    return out; })()`;
} else if (gate === "goggles") {
  // rim box + head box + face anchor at the 14 goggle frames; scored against keys.json offline
  const gogFrames = Object.keys(keys.keys).map(Number).filter(f => keys.keys[f].goggles).sort((a, b) => a - b);
  const faceOf = Object.fromEntries(Object.keys(keys.keys).map(Number).filter(f => Array.isArray(keys.keys[f].face))
    .map(f => [f, keys.keys[f].face]));
  expr = `(async () => { const F = window.__film, cam = F.camera; ${HEADBOX}
    const out = [];
    for (const f of ${JSON.stringify(gogFrames)}) { await F.seek(f / ${FPS}, { samples: 1 });
      const G = F.objects.head.userData.goggles, v = cam.position.clone(), b = [1e9, 1e9, -1e9, -1e9];
      G.traverse(o => { const p = o.isMesh && o.geometry?.attributes.position; if (!p) return; o.updateWorldMatrix(true, false);
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).project(cam);
          const x = (v.x + 1) * ${W / 2}, y = (1 - v.y) * ${H / 2}; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } });
      const h = headBox(), q = F.objects.head.userData.face; q.updateWorldMatrix(true, false);
      const e = q.matrixWorld.elements, s = cam.position.clone().set(e[12], e[13], e[14]).project(cam);
      out.push({ f, rim: b.map(Math.round), head: h, at: [Math.round((s.x + 1) * ${W / 2}), Math.round((1 - s.y) * ${H / 2})] }); }
    return out; })()`;
} else if (gate === "skin") {
  // the remake side of the skin gate: SPOTS sampled off the live canvas at the 35 face-near frames
  const skinFrames = Object.keys(keys.keys).map(Number)
    .filter(f => Array.isArray(keys.keys[f].face) && Math.abs(keys.keys[f].face[0] - .5) < .15 && (keys.keys[f].face[2] ?? 99) < 10)
    .sort((a, b) => a - b);
  const SPOTS = { hood: [.04, -.53], "face behind the lens": [.04, -.27], cheek: [-.2, 0], muzzle: [-.09, .1], "the T of the nose": [0, .13] };
  const spotList = Object.values(SPOTS);
  expr = `(async () => { const F = window.__film, cam = F.camera; ${HEADBOX}
    const sample = (cv, x, y, r) => { const g = document.createElement("canvas"); g.width = 8; g.height = 8;
      const cx = g.getContext("2d", { willReadFrequently: true }); cx.imageSmoothingQuality = "high";
      cx.drawImage(cv, (x - r), (y - r), 2 * r, 2 * r, 0, 0, 8, 8);
      const d = cx.getImageData(0, 0, 8, 8).data, m = [0, 0, 0];
      for (let i = 0; i < 256; i += 4) for (let k = 0; k < 3; k++) m[k] += d[i + k] / 64; return m; };
    const out = [];
    for (const f of ${JSON.stringify(skinFrames)}) { await F.seek(f / ${FPS}, { samples: 1 });
      const h = headBox(); if (!h) { out.push({ f, spots: null }); continue; }
      const q = F.objects.head.userData.face; q.updateWorldMatrix(true, false);
      const e = q.matrixWorld.elements, s = cam.position.clone().set(e[12], e[13], e[14]).project(cam);
      const at = [Math.round((s.x + 1) * ${W / 2}), Math.round((1 - s.y) * ${H / 2})];
      const w = h[2] - h[0], hh = h[3] - h[1], cv = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0];
      out.push({ f, spots: ${JSON.stringify(spotList)}.map(([x, y]) => sample(cv, at[0] + x * w, at[1] + y * hh, Math.max(3, .03 * w)).map(v => +v.toFixed(1))) }); }
    return out; })()`;
} else if (gate === "face") {
  // raw face-gate data at every frame with a face key: original target w, our head box, our T
  // projection/tilt/front. Scored offline by scripts/score-face.mjs (replicates faceSays verbatim).
  const faceFrames = Object.keys(keys.keys).map(Number).filter(f => keys.keys[f].face).sort((a, b) => a - b);
  const faceOf = Object.fromEntries(faceFrames.map(f => [f, keys.keys[f].face]));
  expr = `(async () => { const F = window.__film, cam = F.camera; ${HEADBOX}
    const faceOf = ${JSON.stringify(faceOf)};
    const out = [];
    for (const f of ${JSON.stringify(faceFrames)}) { await F.seek(f / ${FPS}, { samples: 1 });
      const h = headBox(), q = F.objects.head.userData.face;
      if (!q?.isObject3D) { out.push({ f, w: faceOf[f], box: h, q: "missing" }); continue; }
      q.updateWorldMatrix(true, false);
      const v = cam.position.clone(), e = q.matrixWorld.elements,
        c = v.clone().set(e[12], e[13], e[14]),
        up = v.clone().set(e[4], e[5], e[6]).normalize(),
        outv = v.clone().set(e[8], e[9], e[10]).normalize(),
        px = p => { const s = p.project(cam); return [(s.x + 1) * ${W / 2}, (1 - s.y) * ${H / 2}]; },
        front = outv.dot(v.clone().sub(c).normalize()),
        bp = px(c.clone().addScaledVector(up, .1)), ap = px(c.clone());
      out.push({ f, w: faceOf[f], box: h, at: ap.map(Math.round), tilt: Math.round(Math.atan2(bp[0] - ap[0], ap[1] - bp[1]) * 57.29578), front: +front.toFixed(2) }); }
    return out; })()`;
} else if (gate === "lens") {
  expr = OUT_EXPR;
} else if (gate === "cloth") {
  // sample the live canvas at the remake's cloth dots (8x8 median per channel), like bench dots()
  expr = `(async () => { const F = window.__film, frames = ${JSON.stringify(clothFrames)};
    const sample = (cv, list) => { const g = document.createElement("canvas"); g.width = 8; g.height = 8;
      const cx = g.getContext("2d", { willReadFrequently: true });
      return list.filter(([x, y]) => x > 5 && y > 5 && x < 715 && y < 1275).map(([x, y]) => {
        cx.drawImage(cv, x - 4, y - 4, 8, 8, 0, 0, 8, 8); const d = cx.getImageData(0, 0, 8, 8).data;
        return [0, 1, 2].map(j => { const v = []; for (let i = j; i < d.length; i += 4) v.push(d[i]); return v.sort((a, b) => a - b)[32]; }); }); };
    const out = [];
    for (const f of frames) { await F.seek(f / ${FPS}, { samples: 1 });
      const dots = ${CLOTH_SUB};
      const cv = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0];
      out.push({ f, dots: dots && { jacket: sample(cv, dots.jacket), trousers: sample(cv, dots.trousers), boots: sample(cv, dots.boots) } }); }
    return out; })()`;
} else {
  console.error("usage: probe-t15p.mjs <build|rider|lens|cloth|reach|diag|goggles|skin|face>"); process.exit(2);
}
console.log(expr);