const ctx2d = { font:"", fillStyle:"", textAlign:"", textBaseline:"", measureText: t => ({ width: String(t).length*55 }), fillText: () => {} };
globalThis.document = { createElement: () => ({ width:0, height:0, getContext: () => ctx2d }) };
import * as THREE from "three";
import { makeBanner, makeGift } from "../src/models/props.js";
import { W, H } from "../src/solve.js";
function pixelBox(group, cam) {
  const inv = new THREE.Matrix4().copy(cam.matrixWorld).invert();
  const v = new THREE.Vector3();
  let x1=1e9,y1=1e9,x2=-1e9,y2=-1e9,any=false;
  group.traverse(o => { if (!o.isMesh || !o.geometry?.attributes?.position) return;
    const p = o.geometry.attributes.position;
    for (let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
      if (v.z > -cam.near) continue; v.applyMatrix4(cam.projectionMatrix);
      const x=((v.x+1)/2)*W, y=((1-v.y)/2)*H; any=true;
      if(x<x1)x1=x; if(x>x2)x2=x; if(y<y1)y1=y; if(y>y2)y2=y; } });
  return any ? [x1,y1,x2,y2] : null;
}
const clipBox = m => { if(!m) return null; const [x1,y1,x2,y2]=[Math.max(0,m[0]),Math.max(0,m[1]),Math.min(W,m[2]),Math.min(H,m[3])]; return x2-x1>1&&y2-y1>1?[x1,y1,x2,y2]:null; };
function makeCam(fov,pos,look){ const c=new THREE.PerspectiveCamera(fov,W/H,0.1,600); c.position.set(...pos); c.up.set(0,1,0); c.lookAt(...look); c.updateMatrixWorld(true); c.updateProjectionMatrix(); return c; }
const s04 = (await import("../src/shots/s04.js")).default;
const g = makeBanner(2026);
for (const x of [-1.2,-0.38,0,0.5,1,1.5,2,2.5,2.8,3.2]) {
  g.position.set(x,0,-15.82); g.updateMatrixWorld(true);
  const cam = makeCam(s04.fov, s04.cam.pos(90), s04.cam.look(90));
  const m = clipBox(pixelBox(g,cam));
  console.log("x",x, m? m.map(Math.round).join(",") : "null");
}

// replicate the fit descent for S04 banner f90 with verbose steps
const r = [576,461,720,520];
const err2 = p => {
  g.position.set(p[0],p[1],p[2]); g.updateMatrixWorld(true);
  const cam = makeCam(s04.fov, s04.cam.pos(90), s04.cam.look(90));
  const m = pixelBox(g, cam);
  if (!m) return 1e6;
  const cl = clipBox(m);
  const rx=(r[0]+r[2])/2, ry=(r[1]+r[3])/2;
  if (!cl) { const cx=(m[0]+m[2])/2, cy=(m[1]+m[3])/2; return 50+((cx-rx)**2+(cy-ry)**2)/100; }
  const cx=(cl[0]+cl[2])/2, cy=(cl[1]+cl[3])/2;
  const ar=(cl[2]-cl[0])*(cl[3]-cl[1])/((r[2]-r[0])*(r[3]-r[1]));
  return ((cx-rx)**2+(cy-ry)**2)/100 + (ar<0.25||ar>4?30*Math.log(Math.sqrt(ar))**2:0);
};
let best=[-1.2,0,-15], be=err2(best);
console.log("start", be);
for (const st of [0.5,0.2,0.08,0.03,0.012])
  for (const i of [0,2])
    for (const d of [st,-st]) {
      const p=best.slice(); p[i]+=d;
      const e2=err2(p);
      if (e2<be) { be=e2; best=p; console.log("  step", i, d, "->", be.toFixed(1), best.map(v=>v.toFixed(2)).join(",")); }
    }
console.log("final", best, be);

for (const p of [[-1.2,0,-15],[-0.7,0,-15.5],[-0.2,0,-15.5],[0.5,0,-15.5],[1,0,-15.5],[2,0,-15.82],[3.2,0,-15.82]])
  console.log("err", p.join(","), err2(p).toFixed(1), JSON.stringify(clipBox((g.position.set(...p), g.updateMatrixWorld(true), pixelBox(g, makeCam(s04.fov, s04.cam.pos(90), s04.cam.look(90)))))));
