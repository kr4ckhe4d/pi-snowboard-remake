// dump-t10d.mjs: print the key frames of every board channel of every shot, next to the
// key frames keys.json measures. Helper for the T10d retype. node scripts/dump-t10d.mjs
import { readFileSync } from "node:fs";
const K = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const chans = ["yaw", "boardYaw", "boardRoll", "boardPitch", "boardOff", "boardScale", "riderScale", "lean"];
for (const s of K.shots) {
  const id = s.id.toLowerCase();
  if (id === "s16" || id === "s17") continue;
  const src = readFileSync(new URL(`../src/shots/${id}.js`, import.meta.url), "utf8");
  console.log(`== ${s.id}  keys.json: ${s.keys.join(",")}`);
  for (const ch of chans) {
    const re = new RegExp(ch + ":\\s*track\\(\\[([\\s\\S]*?)\\]\\)");
    const m = src.match(re);
    if (!m) { console.log(`   ${ch}: (none)`); continue; }
    const ks = [...m[1].matchAll(/\[(\d+),/g)].map(x => +x[1]);
    const missing = s.keys.filter(f => !ks.includes(f));
    console.log(`   ${ch}: ${ks.join(",")}${missing.length ? `   MISSING ${missing.join(",")}` : ""}`);
  }
}