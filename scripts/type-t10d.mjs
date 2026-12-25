// type-t10d.mjs - types the dense board tracks from out/t10d-typed2.txt into src/shots/*.js.
// Replaces the boardYaw / boardRoll / boardPitch / boardOff track(...) of each retyped shot with
// the dense (every-frame) chain from the fitter. Comment/string-aware bracket balancing locates
// each track so multi-line blocks (s15) and trailing comments survive. Everything after the old
// track's closing paren (comma, comment, newline) is preserved.
// Usage: node scripts/type-t10d.mjs [--dry]
import { readFileSync, writeFileSync } from "node:fs";

const DRY = process.argv.includes("--dry");
const fileArg = process.argv.find(a => a.endsWith(".txt"));
const TYPED = fileArg || "out/t10d-typed2.txt";
const typed = readFileSync(TYPED, "utf8").split("\n");

// --- parse the typed file: shot -> channel -> "track(...)" value
const byShot = new Map();
let cur = null;
for (const line of typed) {
  const h = line.match(/^\/\/ ===== (S\d+)/);
  if (h) { cur = h[1].toLowerCase(); byShot.set(cur, {}); continue; }
  const m = line.match(/^\s*(boardYaw|boardRoll|boardPitch|boardOff): (track\(.*\)),?\s*$/);
  if (m && cur) {
    // balance the track(...) inside this single line to be safe
    const val = m[2];
    byShot.get(cur)[m[1]] = val;
  }
}

// --- comment/string-aware scan: given the index of the '(' of a call, return the index of its ')'
function findClose(src, openIdx) {
  let depth = 0, i = openIdx;
  while (i < src.length) {
    const c = src[i];
    if (c === "/" && src[i + 1] === "/") { while (i < src.length && src[i] !== "\n") i++; continue; }
    if (c === "/" && src[i + 1] === "*") { i += 2; while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) i++; i += 2; continue; }
    if (c === "'" || c === '"' || c === "`") { const q = c; i++; while (i < src.length && src[i] !== q) { if (src[i] === "\\") i++; i++; } i++; continue; }
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") { depth--; if (depth === 0) return i; }
    i++;
  }
  return -1;
}

function replaceChannel(src, name, newVal) {
  const key = name + ":";
  // find the PROPERTY occurrence (boardYaw: track(...)), not a fitLock reference (boardYaw: O[2])
  let ki = -1;
  for (let s = src.indexOf(key); s >= 0; s = src.indexOf(key, s + 1)) {
    if (/^\s*track\(/.test(src.slice(s + key.length, s + key.length + 12))) { ki = s; break; }
  }
  if (ki < 0) throw new Error(`${name}: property track( not found`);
  const ti = src.indexOf("track(", ki);
  const pi = ti + "track".length; // index of '('
  const close = findClose(src, pi);
  if (close < 0) throw new Error(`${name}: unbalanced`);
  return src.slice(0, ki) + name + ": " + newVal + src.slice(close + 1);
}

let totalRepl = 0;
for (const [id, chans] of byShot) {
  const path = `src/shots/${id}.js`;
  let src = readFileSync(path, "utf8");
  const did = [];
  for (const ch of ["boardYaw", "boardRoll", "boardPitch", "boardOff"]) {
    if (!chans[ch]) { did.push(`${ch}:MISSING-IN-TYPED`); continue; }
    const before = src;
    src = replaceChannel(src, ch, chans[ch]);
    if (src === before) { did.push(`${ch}:NOCHANGE`); continue; }
    did.push(ch);
    totalRepl++;
  }
  if (!DRY) writeFileSync(path, src);
  console.log(`${id}: ${did.join(", ")}`);
}
console.log(DRY ? `DRY RUN - ${totalRepl} channels would be replaced` : `${totalRepl} channels replaced`);