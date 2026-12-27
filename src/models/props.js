// Shared helpers for the thing models (mat, withLabel) and the T13 models re-exported from
// their own files so every consumer (main.js, the offline fitters) reads one source of truth.
// The stocking, bell and wreath models live in stocking.js / bell.js / wreath.js (T12); the
// beanie, house and banners in beanie.js / house.js / banner.js (T13).
export { makeBeanie } from "./beanie.js";
export { makeHouse } from "./house.js";
export { makeBanner, makeBannerPosts } from "./banner.js";
import * as THREE from "three";
// T14: the lit glyph colour is warm on purpose - at the >1 intensities applyGlow multiplies it
// to, ACES pulls highlights toward white, and the original's glow stays cream-yellow
const LIT = "#ffcf80";

export const mat = (color, rough = 0.8, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });

// T15j: a shaded material - lowered fill floor + kept albedo (noCut) so the sun and sky shape a
// lit side and the self-shadow stays dark, instead of the uniform bright fill cluster the things
// gate reads as one missing-colour. fillT defaults low so the shade does not sink to black.
export const matShaded = (color, rough = 0.8, metal = 0, fillT = 0.012) => {
  const m = mat(color, rough, metal);
  m.userData.noCut = true;
  m.userData.fillT = fillT;
  return m;
};

// T14: the soft warm halo of the original, a radial gradient on an additive sprite that hangs
// in front of the tag and fades in with the glow (bloom alone cannot carry it: the threshold)
let _haloTex = null;
function haloTexture() {
  if (_haloTex) return _haloTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,240,205,0.4)");
  gr.addColorStop(0.3, "rgba(255,220,150,0.15)");
  gr.addColorStop(1, "rgba(255,210,130,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  _haloTex = new THREE.CanvasTexture(c);
  _haloTex.colorSpace = THREE.SRGBColorSpace;
  return _haloTex;
}

// T99d: `quiet` marks a label whose halo sprite and point light stay at 0 (gift and stocking:
// they only lightened the card/tag they sit on); the lit colours of all names are the linear
// values handed to withLabel, before applyGlow's factor 1 + 1.4 g.
export function withLabel(group, mesh, unlit, lit, quiet = false) {
  group.add(mesh);
  mesh.material.color.set(unlit); // the stage never runs applyGlow: start at the unlit look
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: haloTexture(), color: "#ffd9a0", transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  halo.position.z = 0.02; // in front of the glyph plane, so it is never z-fought away
  // T14b: size the halo from the geometry's bounding box, not parameters.width/height - the
  // snowman/beanie/bell tags are cylinder sections whose parameters have no width/height, so the
  // old code gave them a NaN (invisible) halo and they never glowed.
  mesh.geometry.computeBoundingBox();
  const bb = mesh.geometry.boundingBox;
  halo.scale.set((bb.max.x - bb.min.x) * 1.25, (bb.max.y - bb.min.y) * 1.7, 1);
  mesh.add(halo);
  // T14: the mesh rides along so applyGlow can stand the label's light at its world position
  group.userData.label = { mat: mesh.material, unlit: new THREE.Color(unlit), lit: new THREE.Color(lit || LIT), mesh, halo, quiet };
  return group;
}
