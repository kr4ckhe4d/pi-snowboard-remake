// T12: the wreath - a bushy upright fir ring standing in the snow, gold balls on it, two
// dark-red bows (top and bottom), a crimson ribbon with folded ends across the middle carrying
// "Qwen3.8-Flash" in cream. The loose gold balls on the snow live in makeWreathLoose: they are
// NOT part of the measured wreath box.
import * as THREE from "three";
import { textMesh } from "../text.js";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { makeRng } from "../rng.js";

const R = 0.285, TUBE = 0.115, CY = 0.40;
const BOW = "#55082b";
// T14b: the original's wreath ribbon is a deep crimson (#6a001d); #a01828 read orange-red in the
// sun and when the label lit, so drop it to the original's depth. T15j: deeper still - the lit
// render read #a32a2b against the original's #781635.
const RIBBON = "#4a0624";

function bow(scale, tailLen = 0.15) {
  const g = new THREE.Group();
  const m = mat(BOW, 0.62);
  for (const s of [-1, 1]) {
    // a flat wing: wider than tall, tilted a little up at the outer end
    const loop = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), m);
    loop.scale.set(0.12, 0.065, 0.05);
    loop.position.set(s * 0.1, 0.02, 0);
    loop.rotation.set(0, 0, s * 0.3);
    g.add(loop);
    // a strap with a V notch at the end, hanging from the knot
    const tailShape = new THREE.Shape();
    tailShape.moveTo(-0.035, 0);
    tailShape.lineTo(0.035, 0);
    tailShape.lineTo(0.035, -tailLen);
    tailShape.lineTo(0, -tailLen * 0.7);
    tailShape.lineTo(-0.035, -tailLen);
    tailShape.closePath();
    const tail = new THREE.Mesh(new THREE.ExtrudeGeometry(tailShape, { depth: 0.012, bevelEnabled: false }), m);
    tail.position.set(s * 0.05, -0.02, 0.005);
    tail.rotation.set(0, 0, s * 0.25);
    g.add(tail);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), m);
  knot.scale.set(1.0, 1.1, 0.8);
  g.add(knot);
  g.scale.setScalar(scale);
  return g;
}

export function makeWreath() {
  const g = new THREE.Group();
  const rng = makeRng(77);

  // the base ring: a dark green torus, then a fringe of needle sprigs so the silhouette reads
  // bushy from front and side
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, TUBE * 0.82, 10, 36), mat("#2e382a", 0.95));
  ring.position.y = CY;
  g.add(ring);
  const N = 1200;
  const sprigs = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.015, 0.075, 5),
    // T15j batch 2: the fir read #51553a at only 10-12% vs the original's #5b543b at 30% - the
    // sprigs were lifting into the snow cluster; a darker neutral fir keeps its own dark cluster.
    mat("#333b2e", 0.9),
    N,
  );
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), pos = new THREE.Vector3(), sc = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const a = rng.range(0, Math.PI * 2);
    const tilt = rng.range(-0.9, 1.1); // mostly towards the viewer, some away
    const rr = R + rng.range(-TUBE * 0.85, TUBE * 0.85);
    dir.set(Math.cos(a) * Math.cos(tilt), Math.sin(a) * Math.cos(tilt), Math.sin(tilt)).normalize();
    Q.setFromUnitVectors(up, dir);
    pos.set(Math.cos(a) * rr, CY + Math.sin(a) * rr, rng.range(-TUBE * 0.7, TUBE * 1.0));
    sc.setScalar(rng.range(0.75, 1.3));
    E.set(0, 0, rng.range(-0.4, 0.4));
    Q.multiply(new THREE.Quaternion().setFromEuler(E));
    M.compose(pos, Q, sc);
    sprigs.setMatrixAt(i, M);
  }
  sprigs.instanceMatrix.needsUpdate = true;
  g.add(sprigs);

  // gold balls on the ring: matte champagne, small enough to sit in the needles
  // T15j: the old #938177 metal 0.3 rendered a tan #9c6b58 the original does not have
  const gold = mat("#c2ab84", 0.55, 0.05);
  const balls = [[0.55, 0.05], [1.35, -0.02], [2.35, 0.06], [3.05, 0.0], [4.05, 0.05], [4.85, -0.03], [5.65, 0.04], [1.85, 0.08]];
  for (const [a, dz] of balls) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), gold);
    b.position.set(Math.cos(a) * R, CY + Math.sin(a) * R, TUBE * 0.75 + dz);
    g.add(b);
  }

  // two bows: top and bottom of the ring, both tails hanging down and out
  const top = bow(1.0, 0.05);
  top.position.set(0, CY + R - 0.05, TUBE * 0.8);
  const bottom = bow(0.92, 0.15);
  bottom.position.set(0, CY - R + 0.05, TUBE * 0.8);
  g.add(top, bottom);

  // the ribbon across the middle: a wide shallow arc with notched flags at the ends
  const ribbon = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 0.19, 32, 1, true, -0.42, 0.84),
    new THREE.MeshStandardMaterial({ color: RIBBON, roughness: 0.66, side: THREE.DoubleSide }),
  );
  ribbon.position.set(0, CY + 0.03, -1.15 + 0.14);
  ribbon.rotation.z = -0.05;
  g.add(ribbon);
  const flagShape = new THREE.Shape();
  flagShape.moveTo(0, -0.095);
  flagShape.lineTo(0.14, -0.088);
  flagShape.lineTo(0.085, 0);
  flagShape.lineTo(0.14, 0.088);
  flagShape.lineTo(0, 0.095);
  flagShape.lineTo(0, -0.095);
  const flagGeo = new THREE.ExtrudeGeometry(flagShape, { depth: 0.012, bevelEnabled: false });
  for (const s of [-1, 1]) {
    const flag = new THREE.Mesh(flagGeo, mat(RIBBON, 0.66));
    flag.position.set(s * 0.47, CY + 0.03, 0.02);
    flag.rotation.set(0, -s * 0.42, 0);
    if (s < 0) flag.scale.x = -1;
    g.add(flag);
  }
  const tag = textMesh(TEXTS.wreath, { color: "#ffffff", size: 0.18 });
  tag.position.set(0.004, CY + 0.035, 0.155);
  tag.rotation.z = -0.05;
  return withLabel(g, tag, "#ffffff");
}

// The loose gold balls on the snow around the wreath: not part of the measured box.
export function makeWreathLoose() {
  const g = new THREE.Group();
  const gold = mat("#c2ab84", 0.55, 0.05);
  const spots = [[-0.60, 0.15, 0.048], [-0.52, -0.10, 0.042], [0.58, 0.12, 0.046], [0.50, -0.16, 0.040], [0.16, 0.34, 0.044], [-0.20, 0.36, 0.040]];
  for (const [x, z, r] of spots) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), gold);
    b.position.set(x, r, z);
    g.add(b);
  }
  return g;
}