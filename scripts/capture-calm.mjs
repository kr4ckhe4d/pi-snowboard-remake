import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const FPS = 30;
const face = [0,9,21,31, 32,39,49, 51,54,60,66,72,77, 78,84,90,102,108,114,119, 120,126,134,
  135,138,144,150,156,162,169, 170,174,180,192,198,204,211, 212,222,231,239, 240,249,258,264,
  273,282,291,300,309,315,321,327,333,339,342,345,348,351,354,357,360, 361,372,384,392,
  393,399,405,414,444,450,454, 455,459,463, 471,477,483,487, 488,492,498,501,504,507,510];
const out = {};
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
for (const f of face) {
  const js = `(async()=>{await window.__film.seek(${f}/${FPS},{samples:1});${qexpr}})()`;
  const o = execFileSync("node", ["tools/film.mjs","eval",js,"--t","0"], {encoding:"utf8", maxBuffer:1<<24});
  const m = o.match(/\[[\d.eE+-,\s-]+\]/);
  if (!m) { console.error("no result for f"+f+": "+o.slice(-200)); process.exit(1); }
  out[f] = JSON.parse(m[0]);
}
writeFileSync("out/solve-calm.json", JSON.stringify(out, null, 1));
console.log("captured", Object.keys(out).length, "face frames");
