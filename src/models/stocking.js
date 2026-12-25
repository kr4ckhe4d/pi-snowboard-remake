// T12: the stocking - a crimson cable-knit stocking standing in the snow with the toe to
// picture-left, a thick cream knit cuff carrying "Qwen3.8-Max" in crimson, and three white
// snowflakes on the leg and foot. The envelope is ~0.78 x 0.70 (w x h) so the measured boxes of
// S07-S09/S16/S17 stay where the tracks put them.
import * as THREE from "three";
import { textMesh } from "../text.js";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { makeCanvas, toTexture, drawSnowflake, knitCanvas } from "./canvas.js";

const CRIMSON = "#96122a";
const CUFF = "#efe8da";

function flakeTexture(seed) {
  const c = makeCanvas(128, 128);
  const g = c.getContext("2d");
  drawSnowflake(g, 64, 64, 56, "rgba(250,247,238,0.95)", seed);
  return toTexture(c);
}

function flakeDecal(r, seed) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(r * 2.1, r * 2.1),
    new THREE.MeshBasicMaterial({ map: flakeTexture(seed), transparent: true, toneMapped: false, depthWrite: false }),
  );
  return m;
}

// A flake that hugs the foot: a patch of the foot ellipsoid, a hair above its surface, with the
// flake texture mapped across the patch (a flat plane would float off the rounded toe).
function flakePatch(seed) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(1, 16, 12, Math.PI / 4 - 0.24, 0.48, Math.PI / 2 - 0.42, 0.84),
    new THREE.MeshBasicMaterial({ map: flakeTexture(seed), transparent: true, toneMapped: false, depthWrite: false }),
  );
  m.scale.set(0.36 * 1.004, 0.15 * 1.004, 0.155 * 1.004);
  m.position.set(-0.06, 0.14, 0);
  return m;
}

export function makeStocking() {
  const g = new THREE.Group();
  const knit = toTexture(knitCanvas(31, { base: CRIMSON, cables: [0.30, 0.70] }));
  knit.wrapS = knit.wrapT = THREE.RepeatWrapping;
  knit.repeat.set(3, 1);
  const cuffKnit = toTexture(knitCanvas(37, { base: CUFF }));
  cuffKnit.wrapS = cuffKnit.wrapT = THREE.RepeatWrapping;
  cuffKnit.repeat.set(3, 1.5);

  // the cuff: a rounded slab, wider than the leg, with the label across its front
  const shape = new THREE.Shape();
  const w = 0.74, h = 0.15, r = 0.065;
  shape.moveTo(-w / 2 + r, -h / 2);
  shape.lineTo(w / 2 - r, -h / 2);
  shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  shape.lineTo(w / 2, h / 2 - r);
  shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  shape.lineTo(-w / 2 + r, h / 2);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  shape.lineTo(-w / 2, -h / 2 + r);
  shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const cuff = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.20, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.016, bevelSegments: 3, curveSegments: 10 }),
    new THREE.MeshStandardMaterial({ map: cuffKnit, roughness: 0.92 }),
  );
  cuff.position.set(0, 0.63, -0.10);
  g.add(cuff);

  // the leg: a slightly tapered tube from the cuff into the foot
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.20, 0.34, 18), new THREE.MeshStandardMaterial({ map: knit, roughness: 0.9 }));
  leg.scale.set(1.04, 1, 0.8);
  leg.position.set(0.10, 0.47, 0);
  g.add(leg);

  // the foot: a flat ellipsoid toe-to-heel with a blend ball at the ankle and a fillet in the L
  const foot = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ map: knit, roughness: 0.9 }));
  foot.scale.set(0.36, 0.15, 0.155);
  foot.position.set(-0.06, 0.14, 0);
  const ankle = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshStandardMaterial({ map: knit, roughness: 0.9 }));
  ankle.scale.set(1, 1.1, 0.95);
  ankle.position.set(0.08, 0.24, 0);
  const fillet = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), new THREE.MeshStandardMaterial({ map: knit, roughness: 0.9 }));
  fillet.scale.set(1.3, 0.9, 0.95);
  fillet.position.set(-0.02, 0.30, 0);
  g.add(foot, ankle, fillet);

  // three white snowflakes: two down the leg's right side, one on the toe
  const spots = [
    [0.135, 0.475, 0.062, 1.1, 0.168],
    [0.105, 0.315, 0.070, 2.2, 0.142],
  ];
  for (const [x, y, r, rot, z] of spots) {
    const d = flakeDecal(r, rot * 7);
    d.position.set(x, y, z);
    d.rotation.z = rot;
    g.add(d);
  }
  g.add(flakePatch(0.4 * 7));

  // the label: "Qwen3.8-Max" in crimson across the cuff front
  const tag = textMesh(TEXTS.stocking, { color: "#ffffff", size: 0.14 });
  tag.position.set(0, 0.63, 0.122);
  return withLabel(g, tag, "#8a1030");
}