#!/usr/bin/env node
// T15w size/height probe (session 136): measures, in ONE page session, for every key frame of
// the shots the rider gate fails on, the remake's head and board boxes (tool's own walk), the
// current build/headLift values, and (for the failing frames) the headLift sensitivity in pixels
// per unit, so the build/headLift corrections can be computed. Prints compact JSON to stdout.
//
//   node scripts/size-probe.mjs            -> all key frames of the 7 affected shots
//   node scripts/size-probe.mjs --fail     -> only the 14 rider-gate failing frames (+ sensitivity)
//   node scripts/size-probe.mjs --r2       -> round-2 set: non-spin frames with |dy| > 10 px (+ sensitivity)
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const KEYS = JSON.parse(readFileSync(join(ROOT, "reference/keys.json"), "utf8"));
const shotOf = f => { const s = KEYS.shots.find(s => f >= s.from && f <= s.to); return s ? s.id : null; };
const FAIL = [77, 90, 114, 120, 204, 231, 239, 291, 339, 342, 348, 354, 357, 393];
// round 2 (session 137): the non-spin frames whose head centre sat >10 px off after round 1
const R2 = [120, 273, 282, 315, 454];
// round 3 (session 138): the rider-gate frames re-nudged with build after the T15w2 rig change
const R3 = [84, 120, 126, 134, 231, 342];
const SHOTS = ["S03", "S04", "S05", "S07", "S08", "S10", "S12"];
const failOnly = process.argv.includes("--fail");
const r2Only = process.argv.includes("--r2");
const r3Only = process.argv.includes("--r3");
let frames;
if (r3Only) frames = R3;
else if (r2Only) frames = R2;
else if (failOnly) frames = FAIL;
else frames = SHOTS.flatMap(id => KEYS.shots.find(s => s.id === id).keys).filter(f => KEYS.keys[f]?.boxes?.head && !KEYS.keys[f].covered?.head);
frames = [...new Set(frames)].sort((a, b) => a - b);

const js = `(async () => {
  const F = window.__film, W = 720, H = 1280;
  const cam = F.camera;
  const root = F.objects.head.parent.parent, ud = root.userData;
  const RIG = window.__rig;
  const box = (name) => {
    const top = F.objects[name]; if (!top || !top.isObject3D) return null;
    let seen = true; for (let p = top; p; p = p.parent) if (!p.visible) seen = false; if (!seen) return null;
    cam.updateMatrixWorld(true);
    const inv = cam.matrixWorld.clone().invert();
    let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
    const v = top.position.clone(), im = top.matrixWorld.clone();
    const boots = [F.objects.bootL, F.objects.bootR].filter(o => o && o.isObject3D);
    const drawn = o => [].concat(o.material).some(m => m && m.visible && m.colorWrite && !(m.transparent && m.opacity < .1));
    top.updateWorldMatrix(true, true);
    const walk = o => {
      if (!o.visible || (name === "board" && boots.includes(o))) return;
      if (o.isMesh && drawn(o) && o.geometry?.attributes.position) {
        const n = o.geometry.attributes.position.count, inst = o.isInstancedMesh ? o.count : 1;
        const step = Math.max(1, Math.floor(n * inst / 4000)), is = Math.max(1, Math.floor(inst / 400));
        for (let k = 0; k < inst; k += is) {
          if (o.isInstancedMesh) o.getMatrixAt(k, im);
          for (let i = 0; i < n; i += Math.min(step, Math.max(1, Math.floor(n / 24)))) {
            if (o.getVertexPosition) o.getVertexPosition(i, v); else v.fromBufferAttribute(o.geometry.attributes.position, i);
            if (o.isInstancedMesh) v.applyMatrix4(im);
            v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);
            if (v.z > -cam.near) continue;
            v.applyMatrix4(cam.projectionMatrix);
            const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
            if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y;
          }
        }
      }
      for (const c of o.children) walk(c);
    };
    walk(top);
    if (name === "body") for (const o of boots) { o.updateWorldMatrix(true, true); walk(o); }
    x1 = Math.max(0, x1); y1 = Math.max(0, y1); x2 = Math.min(W, x2); y2 = Math.min(H, y2);
    return x2 - x1 > 1 && y2 - y1 > 1 ? [x1, y1, x2, y2].map(Math.round) : null;
  };
  const headCy = () => { const b = box("head"); return b ? (b[1] + b[3]) / 2 : null; };
  const FR = ${JSON.stringify(frames)}, FAIL = ${JSON.stringify(r2Only ? R2 : r3Only ? R3 : FAIL)};
  const SB = ${JSON.stringify(KEYS.shots.map(s => [s.id, s.from, s.to]))};
  const sidOf = f => { const s = SB.find(s => f >= s[1] && f <= s[2]); return s ? s[0] : null; };
  const out = [];
  for (const f of FR) {
    await F.seek(f / 30, { samples: 1 });
    const sid = sidOf(f);
    const mod = RIG.modules.get(sid);
    const rd = mod && mod.rider || {};
    const build = rd.build ? +rd.build(f).toFixed(4) : 1;
    const headLift = rd.headLift ? +rd.headLift(f).toFixed(4) : 0;
    const hb = box("head"), bb = box("board");
    const rec = { f, sid, build, headLift, head: hb, board: bb };
    if (FAIL.includes(f)) {
      // headLift sensitivity: raise headLift by 0.04 (head lower) and read the centre move
      const oldHL = rd.headLift;
      const c0 = headCy();
      rd.headLift = () => headLift + 0.04;
      await F.seek(f / 30, { samples: 1 });
      const c1 = headCy();
      rd.headLift = oldHL;
      await F.seek(f / 30, { samples: 1 });
      rec.cy0 = c0 === null ? null : +c0.toFixed(1);
      rec.sens = c0 === null || c1 === null ? null : +((c1 - c0) / 0.04).toFixed(1); // px per unit headLift
    }
    out.push(rec);
  }
  return out;
})()`;

let txt;
try {
  txt = execFileSync("node", [join(ROOT, "tools/film.mjs"), "eval", js], { cwd: ROOT, encoding: "utf8", maxBuffer: 128e6, stdio: ["ignore", "pipe", "pipe"] });
} catch (e) { txt = e.stdout || ""; if (!txt.trim()) { console.error(e.stderr || e.message); process.exit(1); } }
let rows;
try { rows = JSON.parse(txt); } catch { console.error("probe did not answer JSON:\n" + txt.slice(0, 3000)); process.exit(1); }

const area = b => b ? (b[2] - b[0]) * (b[3] - b[1]) : 0;
const cx = b => b ? (b[0] + b[2]) / 2 : null, cy = b => b ? (b[1] + b[3]) / 2 : null;
console.log("f shot  k_head build headLift | origHead -> remakeHead | boardK | headC(dy) sens");
for (const r of rows) {
  const o = KEYS.keys[r.f]?.boxes;
  const kh = o?.head && r.head ? Math.sqrt(area(r.head) / area(o.head)) : null;
  const kb = o?.board && r.board ? Math.sqrt(area(r.board) / area(o.board)) : null;
  const dyc = o?.head && r.head ? +(cy(r.head) - cy(o.head)).toFixed(0) : null;
  const dxc = o?.head && r.head ? +(cx(r.head) - cx(o.head)).toFixed(0) : null;
  console.log(
    String(r.f).padStart(3), r.sid,
    kh === null ? "  -- " : "x" + kh.toFixed(2),
    String(r.build).padStart(6), String(r.headLift).padStart(7),
    "|", o?.head ? o.head.join(",") : "-", "->", r.head ? r.head.join(",") : "-",
    "|", kb === null ? "--" : "x" + kb.toFixed(2),
    "| dy" + (dyc === null ? "?" : (dyc > 0 ? "+" : "") + dyc), "dx" + (dxc === null ? "?" : (dxc > 0 ? "+" : "") + dxc),
    r.sens === undefined ? "" : "sens " + r.sens
  );
}