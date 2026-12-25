const ctx2d = { font:"", fillStyle:"", textAlign:"", textBaseline:"",
  measureText: t => ({ width: String(t).length*55 }), fillText: ()=>{},
  fillRect: ()=>{}, beginPath: ()=>{}, moveTo: ()=>{}, lineTo: ()=>{}, stroke: ()=>{},
  save: ()=>{}, restore: ()=>{}, translate: ()=>{}, rotate: ()=>{},
  createRadialGradient: () => ({ addColorStop: ()=>{} }), createLinearGradient: () => ({ addColorStop: ()=>{} }),
  quadraticCurveTo: ()=>{}, arc: ()=>{}, closePath: ()=>{}, fill: ()=>{}, stroke: ()=>{} };
globalThis.document = { createElement: () => ({ width:0, height:0, getContext: () => ctx2d }) };
import * as THREE from "three";
import { makeBell } from "../src/models/bell.js";
const g = makeBell();
g.updateMatrixWorld(true);
const b = new THREE.Box3().setFromObject(g);
console.log("envelope", b.min.toArray().map(v=>v.toFixed(3)), b.max.toArray().map(v=>v.toFixed(3)),
  "size", b.max.clone().sub(b.min).toArray().map(v=>v.toFixed(3)));
// per-part extents: traverse and print each mesh's box
g.traverse(o => { if (o.isMesh) { const bb = new THREE.Box3().setFromObject(o);
  console.log(o.type, o.geometry?.type, bb.min.toArray().map(v=>v.toFixed(2)).join(","), "->", bb.max.toArray().map(v=>v.toFixed(2)).join(",")); } });
