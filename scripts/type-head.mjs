#!/usr/bin/env node
// T15b head typing: writes the solved head tracks from out/solve-head.json into src/shots.
// Per shot (s01..s15) the three channels headNod / headTurn / headTilt are keyed AT THE FACE
// FRAMES ONLY (the track interpolates between them; frames outside the key span clamp, which is
// what the shots without a face key at their start/end want). Existing headTurn/headTilt lines
// are replaced; shots without them get the block after their lean line. A trailing comma is
// always fine (object literal), so s01's comma-less last line needs no special case.
//
// Usage: node scripts/type-head.mjs [--dry]
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const dry = process.argv.includes("--dry");
const SOL = JSON.parse(readFileSync(join(ROOT, "out/solve-head.json"), "utf8"));
const SHOTS = JSON.parse(readFileSync(join(ROOT, "reference/keys.json"), "utf8")).shots;
const r4 = v => +v.toFixed(4);
// string building, no nested template literals: V8's parser chokes on the `[[${ ... `x${y}` ... }]]` shape
const pair = (f, v) => "[" + f + ", " + r4(v) + "]";
const trk = rows => "track([" + rows.map(r => pair(r[0], r[1])).join(", ") + "])";

for (const s of SHOTS) {
  if (s.id === "S16" || s.id === "S17") continue;
  const fs = SOL.filter(r => r.f >= s.from && r.f <= s.to && !r.skip);
  if (!fs.length) { console.log(s.id + ": no face frames, untouched"); continue; }
  const block = [
    "    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the",
    "    // face frames of keys.json, so the face marker sits where the original's T sits in the",
    "    // head box, level (the tilt the gate reads) and looking where the original's looks",
    "    headNod: " + trk(fs.map(r => [r.f, r.nod])) + ",",
    "    headTurn: " + trk(fs.map(r => [r.f, r.turn])) + ",",
    "    headTilt: " + trk(fs.map(r => [r.f, r.tilt])) + ",",
  ].join("\n");
  const file = join(ROOT, "src/shots/" + s.id.toLowerCase() + ".js");
  let src = readFileSync(file, "utf8");
  // session 64: a re-run used to replace only the headTurn/headTilt lines and leave the old
  // headNod line behind, so every shot ended up with TWO headNod keys (the dead one first).
  // Strip the whole previously typed block (its comment lines + the three track lines) first.
  // session 83: the old strip matched only the comment's FIRST line, so every re-run left the two
  // continuation lines behind (8 orphan lines per shot file); strip all three lines of the block.
  src = src.replace(/^[ \t]*\/\/ T15b head solve \(scripts\/solve-head\.mjs\)[^\n]*\n/gm, "");
  src = src.replace(/^[ \t]*\/\/ face frames of keys\.json, so the face marker sits[^\n]*\n/gm, "");
  src = src.replace(/^[ \t]*\/\/ head box, level \(the tilt the gate reads\)[^\n]*\n/gm, "");
  src = src.replace(/^[ \t]*head(Nod|Turn|Tilt): track\([^\n]*\n/gm, "");
  // anchor: the first of lean / armR / armL / yaw / pos present (s01 has no lean line)
  let m = null;
  for (const anchor of ["lean", "armR", "armL", "yaw", "pos"]) {
    m = src.match(new RegExp("^([ \\t]*)" + anchor + ": track\\([\\s\\S]*?\\)(,?)\\n", "m"));
    if (m) break;
  }
  if (!m) { console.log(s.id + ": no anchor line - SKIPPED"); continue; }
  src = src.replace(m[0], m[0] + block + "\n");
  if (dry) { console.log("--- " + s.id + " (" + fs.length + " face frames)"); console.log(block); }
  else { writeFileSync(file, src); console.log(s.id + ": typed " + fs.length + " face frames (" + fs[0].f + "-" + fs[fs.length - 1].f + ")"); }
}