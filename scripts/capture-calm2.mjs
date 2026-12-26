// T26 s172: the calm anchors at the keys.json key frames that are NOT head-channel keys
// (the 85 face frames of scripts/capture-calm.mjs already cover the rest). The calm gate
// anchors on keys.json keys and the place/size gates measure the head there too, so the
// head write must reproduce the CURRENT orientation at every one of them: capturing here
// and slerping between all 99 keeps place/size bit-identical at every key and makes the
// calm gate's between4 match exactly (d = 0). Offline only - the page never reads this.
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const FPS = 30;
const keys = JSON.parse(readFileSync("reference/keys.json", "utf8"));
const all = [];
for (const s of keys.shots) {
  const id = s.id ?? s.name;
  if (/^S(0[1-9]|1[0-5])$/.test(id)) all.push(...s.keys);
}
const have = new Set(Object.keys(JSON.parse(readFileSync("scripts/solve-calm.json", "utf8"))).map(Number));
const todo = all.filter(f => !have.has(f)).sort((a, b) => a - b);
console.log("keys S01-S15:", all.length, "already captured:", all.length - todo.length, "to capture:", todo.join(" "));
const qexpr = `
  const F = window.__film;
  const V = F.camera.position.constructor;
  const Q = F.objects.head.quaternion.constructor;
  const p = new V(), s = new V();
  const hq = new Q(), cq = new Q();
  F.camera.updateWorldMatrix(true,false);
  F.objects.head.updateWorldMatrix(true,false);
  F.objects.head.matrixWorld.decompose(p,hq,s);
  F.camera.matrixWorld.decompose(p,cq,s);
  const hrel = hq.clone().premultiply(cq.clone().invert());
  return [hrel.x,hrel.y,hrel.z,hrel.w];
`;
const out = {};
for (const f of todo) {
  const js = `(async()=>{await window.__film.seek(${f}/${FPS},{samples:1});${qexpr}})()`;
  const o = execFileSync("node", ["tools/film.mjs", "eval", js, "--t", "0"], { encoding: "utf8", maxBuffer: 1 << 24 });
  const m = o.match(/\[[\d.eE+-,\s-]+\]/);
  if (!m) { console.error("no result for f" + f + ": " + o.slice(-200)); process.exit(1); }
  out[f] = JSON.parse(m[0]);
  console.log("captured", f);
}
writeFileSync("out/solve-calm2.json", JSON.stringify(out, null, 1));
console.log("captured", Object.keys(out).length, "more anchors");