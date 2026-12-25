// Shared helpers for the thing models (mat, withLabel) and the T13 models re-exported from
// their own files so every consumer (main.js, the offline fitters) reads one source of truth.
// The stocking, bell and wreath models live in stocking.js / bell.js / wreath.js (T12); the
// beanie, house and banners in beanie.js / house.js / banner.js (T13).
export { makeBeanie } from "./beanie.js";
export { makeHouse } from "./house.js";
export { makeBanner, makeBannerPosts } from "./banner.js";
import * as THREE from "three";
const LIT = "#fff6dc";

export const mat = (color, rough = 0.8, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });

export function withLabel(group, mesh, unlit) {
  group.add(mesh);
  mesh.material.color.set(unlit); // the stage never runs applyGlow: start at the unlit look
  group.userData.label = { mat: mesh.material, unlit: new THREE.Color(unlit), lit: new THREE.Color(LIT) };
  return group;
}
