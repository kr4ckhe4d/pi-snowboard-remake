// The world every shot stands in: a plain snow field, a pale sky, a soft low sun.
// T02 adds hills and trees behind, T04/T05 the real light and shadow.
import * as THREE from "three";

export function buildScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#a2b8c9");

  const hemi = new THREE.HemisphereLight("#dfe6f0", "#8f9bb7", 0.9);
  const sun = new THREE.DirectionalLight("#ffe2c0", 2.4);
  sun.position.set(-6, 2.2, 3.5); // low, from the left
  // T04: the sky light. Bluish, from above, and it casts shadows too (film.js): things block
  // it, so the snow under and beside them darkens softly. T05 gives it per-shot values.
  const sky = new THREE.DirectionalLight("#9fb6d9", 0.75);
  sky.position.set(2.5, 9, -2);
  const fill = new THREE.DirectionalLight("#bcd0e8", 0.5);
  fill.position.set(5, 3, -2);
  scene.add(hemi, sun, sky, fill, new THREE.AmbientLight("#ffffff", 0.22));

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(400, 64),
    new THREE.MeshStandardMaterial({ color: "#ded5d7", roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  return { scene, sun, hemi, sky, ground };
}