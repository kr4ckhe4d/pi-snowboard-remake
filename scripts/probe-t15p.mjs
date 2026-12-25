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
  console.error("usage: probe-t15p.mjs <build|rider|lens|cloth>"); process.exit(2);
}
console.log(expr);