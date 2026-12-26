// T12: the wreath - a bushy upright fir ring standing in the snow, gold balls on it, two
// dark-red bows (top and bottom), a crimson ribbon with folded ends across the middle carrying
// "Qwen3.8-Flash" in cream. The loose gold balls on the snow live in makeWreathLoose: they are
// NOT part of the measured wreath box.
import * as THREE from "three";
import { textMesh } from "../text.js";
import { TEXTS } from "../labels.js";
import { mat, matShaded, withLabel } from "./props.js";
import { makeRng } from "../rng.js";

const R = 0.285, TUBE = 0.115, CY = 0.40;
// T15t s200: the original's bows are dark crimson velvet (#49000f/#620018/#7b122e), not plum
const BOW = "#150007";
// T14b: the original's wreath ribbon is a deep crimson (#6a001d); #a01828 read orange-red in the
// sun and when the label lit, so drop it to the original's depth. T15j: deeper still - the lit
// render read #a32a2b against the original's #781635.
const RIBBON = "#2e0010";

function bow(scale, tailLen = 0.15) {
  const g = new THREE.Group();
  const m = mat(BOW, 0.85);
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
  // T15t s201: low fill floor so the ring's own shade stays dark (the original's bottom sits in
  // shadow); the global fill lifted it to a lit olive the alike gate reads as too bright
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, TUBE * 0.82, 10, 36), matShaded("#2a3524", 0.95, 0, 0.012));
  ring.position.y = CY;
  g.add(ring);
  // T15t s200: the original is a fresh-grown wreath - long thin needles radiating in ALL
  // directions (the old short dark sprigs read as a thorny grey ring)
  // T15t s201: the olive #3a4632 (G/R 1.21) renders red-brown under the warm sun and the thin
  // fringe let the snow through into the alike cells: darker, G/R ~2 green, denser and longer
  const N = 3200;
  const sprigs = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.011, 0.11, 5),
    matShaded("#2f4228", 0.9, 0, 0.012),
    N,
  );
  // per-instance tint: the original's ring is lit tips over dark gaps; one flat albedo read mowed
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  const col = new THREE.Color();
  const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), pos = new THREE.Vector3(), sc = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const a = rng.range(0, Math.PI * 2);
    // T15t s201: tilt clamped - long straight-down needles buried under the snow stretched the
    // measured box ~20 px below the ring, leaving an empty margin the alike cells read as snow
    const tilt = rng.range(-1.15, 1.25); // viewer, away, up, but not straight down
    const rr = R + rng.range(-TUBE * 0.8, TUBE * 0.8);
    dir.set(Math.cos(a) * Math.cos(tilt), Math.sin(a) * Math.cos(tilt), Math.sin(tilt)).normalize();
    Q.setFromUnitVectors(up, dir);
    pos.set(Math.cos(a) * rr, CY + Math.sin(a) * rr, rng.range(-TUBE * 0.7, TUBE * 1.0));
    sc.setScalar(rng.range(0.75, 1.3));
    E.set(rng.range(-0.5, 0.5), rng.range(-0.5, 0.5), rng.range(-0.6, 0.6));
    Q.multiply(new THREE.Quaternion().setFromEuler(E));
    M.compose(pos, Q, sc);
    sprigs.setMatrixAt(i, M);
    const t = rng.range(0, 1);
    // T15t s201: per-instance tint (lit tips over dark gaps). A brighter range (0.85..2.1) was
    // tried and scored WORSE (11.33 vs 10.80): the lifted shade side flooded the mid rows
    // T18f s217: a blue-weighted tint lift was tried for the 327 alike cells and moved them
    // ~nothing (mid cell B stayed 62 vs the original's 92): those cells are ribbon/text
    // dominated, not needle dominated; the s201 tint stays
    col.setRGB(0.55 + 0.95 * t, 0.60 + 1.15 * t, 0.50 + 0.85 * t);
    sprigs.setColorAt(i, col);
  }
  sprigs.instanceMatrix.needsUpdate = true;
  sprigs.instanceColor.needsUpdate = true;
  g.add(sprigs);

  // gold balls on the ring: shiny gold with a dark reflection side, half the old size
  // (the old #c2ab84 matte read as pale beige beads the original does not have)
  // T15t s201: the original's balls are glossy spheres with a bright highlight and a dark
  // reflection side; the flat matte read as yellow dots
  const gold = mat("#a08040", 0.28, 0.3);
  const balls = [[0.55, 0.05], [1.35, -0.02], [2.35, 0.06], [3.05, 0.0], [4.05, 0.05], [4.85, -0.03], [5.65, 0.04], [1.85, 0.08]];
  for (const [a, dz] of balls) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), gold);
    b.position.set(Math.cos(a) * R, CY + Math.sin(a) * R, TUBE * 0.75 + dz);
    g.add(b);
  }

  // two bows: top and bottom of the ring, both tails hanging down and out
  // T15t s201: the top bow sits a touch higher (the original's reaches the box top); the bottom
  // bow's tails were 0.15 long and dragged the measured box 21 px below the original's
  const top = bow(0.95, 0.04);
  top.position.set(0, CY + R - 0.03, TUBE * 0.8);
  const bottom = bow(0.95, 0.07);
  bottom.position.set(0, CY - R + 0.05, TUBE * 0.8);
  g.add(top, bottom);

  // the ribbon across the middle: a wide shallow arc with notched flags at the ends
  // T15t s200: measured on the original's key frames - the band spans ~1.0x the box height
  // (was 1.28), sits centred at ~43.6% from the top and is ~16% of the height tall
  const ribbon = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 0.15, 32, 1, true, -0.31, 0.62),
    new THREE.MeshStandardMaterial({ color: RIBBON, roughness: 0.85, side: THREE.DoubleSide }),
  );
  ribbon.position.set(0, CY + 0.06, -1.15 + 0.14);
  ribbon.rotation.z = 0.05;
  g.add(ribbon);
  const flagShape = new THREE.Shape();
  flagShape.moveTo(0, -0.075);
  flagShape.lineTo(0.12, -0.07);
  flagShape.lineTo(0.075, 0);
  flagShape.lineTo(0.12, 0.07);
  flagShape.lineTo(0, 0.075);
  flagShape.lineTo(0, -0.075);
  const flagGeo = new THREE.ExtrudeGeometry(flagShape, { depth: 0.012, bevelEnabled: false });
  // T15t s200: the notched ends come in to +-0.47 so the whole ribbon spans ~1.0x the height
  for (const s of [-1, 1]) {
    const flag = new THREE.Mesh(flagGeo, mat(RIBBON, 0.85));
    flag.position.set(s * 0.35, CY + 0.06, 0.02);
    flag.rotation.set(0, -s * 0.42, 0);
    if (s < 0) flag.scale.x = -1;
    g.add(flag);
  }
  const tag = textMesh(TEXTS.wreath, { color: "#ffffff", size: 0.12 });
  tag.position.set(0.004, CY + 0.065, 0.155);
  tag.rotation.z = 0.05;
  return withLabel(g, tag, "#ffffff");
}

// The loose gold balls on the snow around the wreath: not part of the measured box.
export function makeWreathLoose() {
  const g = new THREE.Group();
  const gold = mat("#a08040", 0.45, 0.15);
  // T15t s200: half size and lying WITHIN a tenth of the wreath's height of its edge
  const spots = [[-0.46, 0.10, 0.026], [-0.42, -0.08, 0.022], [0.45, 0.08, 0.025], [0.40, -0.12, 0.021], [0.14, 0.30, 0.023], [-0.16, 0.32, 0.021]];
  for (const [x, z, r] of spots) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), gold);
    b.position.set(x, r, z);
    g.add(b);
  }
  return g;
}