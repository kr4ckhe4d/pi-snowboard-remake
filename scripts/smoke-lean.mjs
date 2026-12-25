#!/usr/bin/env node
// T15v smoke test: after typing, re-read the rendered see/edge/flip at all 60 see frames.
// Compares against keys.json targets and the baseline flip scan (out/solve-lean-flips.json).
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const KEYS = JSON.parse(readFileSync(join(ROOT, "reference/keys.json"), "utf8"));
const flips = new Map(JSON.parse(readFileSync(join(ROOT, "out/solve-lean-flips.json"), "utf8")));
const seeFrames = Object.keys(KEYS.keys).map(Number).filter(f => KEYS.keys[f].see !== undefined).sort((a, b) => a - b);
const page = `(async () => {
  const F = window.__film, board = F.objects.board, root = board.parent, out = [];
  for (const f of ${JSON.stringify(seeFrames)}) {
    await F.seek(f / 30, { samples: 1 });
    board.updateWorldMatrix(true, false);
    const m = board.matrixWorld.elements, c = F.camera.position;
    const cx = c.x - m[12], cy = c.y - m[13], cz = c.z - m[14], cl = Math.hypot(cx, cy, cz) || 1e-9;
    const ul = Math.hypot(m[4], m[5], m[6]) || 1e-9, wl = Math.hypot(m[8], m[9], m[10]) || 1e-9;
    const see = Math.asin(Math.max(-1, Math.min(1, (m[4] * cx + m[5] * cy + m[6] * cz) / (ul * cl)))) * 180 / Math.PI;
    const edge = Math.asin(Math.min(1, Math.abs(m[9]) / wl)) * 180 / Math.PI;
    out.push({ f, see: +see.toFixed(2), edge: +edge.toFixed(2), flip: !!root.userData.flip });
  }
  return out;
})()`;
writeFileSync(join(ROOT, "out/smoke-lean-page.js"), page);
let txt;
try { txt = execFileSync("node", [join(ROOT, "tools/film.mjs"), "eval", page], { cwd: ROOT, encoding: "utf8", maxBuffer: 64e6, stdio: ["ignore", "pipe", "pipe"] }); }
catch (e) { txt = e.stdout || ""; if (!txt.trim()) { console.error(e.stderr || e.message); process.exit(1); } }
let got;
try { got = JSON.parse(txt); } catch { console.error("eval did not answer JSON:\n" + txt.slice(0, 2000)); process.exit(1); }
let leanMiss = 0, edgeBad = 0, flipMoved = 0;
for (const r of got) {
  const target = KEYS.keys[r.f].see, err = Math.abs(r.see - target);
  const baseFlip = flips.get(r.f);
  const lean = err > 15, edge = Math.abs(r.edge) > 35.5, flip = baseFlip !== undefined && baseFlip !== (r.flip ? 1 : 0);
  if (lean) leanMiss++;
  if (edge) edgeBad++;
  if (flip) flipMoved++;
  console.log(`f${String(r.f).padStart(3)} see ${String(r.see).padStart(7)} (target ${String(target).padStart(3)}, err ${err.toFixed(1)}${lean ? "  LEAN MISS" : ""})  edge ${String(r.edge).padStart(5)}${edge ? "  EDGE>35" : ""}  flip ${r.flip ? "Y" : "n"}${flip ? `  MOVED (base ${baseFlip ? "Y" : "n"})` : ""}`);
}
console.log(`smoke: ${got.length} frames, lean misses ${leanMiss}/60 (limit 8), edge>35 ${edgeBad}, flip moved ${flipMoved}`);
process.exit(leanMiss > 8 || flipMoved > 0 ? 1 : 0);