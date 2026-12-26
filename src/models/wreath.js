// T12: the wreath - a bushy upright fir ring standing in the snow, gold balls on it, two
// dark-red bows (top and bottom), a crimson ribbon with folded ends across the middle carrying
// "Qwen3.8-Flash" in cream. The loose gold balls on the snow live in makeWreathLoose: they are
// NOT part of the measured wreath box.
import * as THREE from "three";
import { textMesh } from "../text.js";
import { TEXTS } from "../labels.js";
import { mat, matShaded, withLabel } from "./props.js";
import { makeRibbonBow } from "./bows.js";
import { makeRng } from "../rng.js";

const R = 0.285, TUBE = 0.115, CY = 0.40;
// T14b: the original's wreath ribbon is a deep crimson (#6a001d); #a01828 read orange-red in the
// sun and when the label lit, so drop it to the original's depth. T15j: deeper still - the lit
// render read #a32a2b against the original's #781635. T18f look batch: the measured picture colour
// of band and flags is #3f0014..#5a001a, the recipe's albedo #1d000a.
const RIBBON = "#1d000a";
// T18f look batch: pale gold, glossy - the same gold on the ring and on the snow
const GOLD = "#8d8064";

// T18f look batch: the original's wreath is fresh fir, not a hedgehog of dark cones. 1900 tufts of
// nine one-triangle needles: a fan spread over 1.1 rad to either side, 0.088 long in the middle of
// the fan and a quarter shorter at its edge, 0.010 wide at the root and a point at the end. The
// tuft sits at 0.70 of the tube's radius all round the tube except the back, points outwards and
// leans along the ring by up to 0.7 either way; size 0.75..1.2, brightness 0.75..1.35 by chance.
// Vertex colours: root 0.42 0.50 0.36, point 1.55 1.62 1.45 (the material albedo multiplies them).
function needleTufts(rng) {
  const NT = 1900, FAN = 9, SPREAD = 1.1, LEN = 0.088, ROOTW = 0.01;
  const pos = [], col = [];
  const radial = new THREE.Vector3(), tang = new THREE.Vector3(), n = new THREE.Vector3();
  const C = new THREE.Vector3(), d = new THREE.Vector3(), dir = new THREE.Vector3();
  const w = new THREE.Vector3(), root = new THREE.Vector3(), tip = new THREE.Vector3();
  const Z = new THREE.Vector3(0, 0, 1);
  const rootC = [0.42, 0.5, 0.36], tipC = [1.55, 1.62, 1.45];
  for (let i = 0; i < NT; i++) {
    const ang = rng.range(0, Math.PI * 2);
    const phi = rng.range(-2.35, 2.35); // round the tube, back (-z) left bare
    radial.set(Math.cos(ang), Math.sin(ang), 0);
    tang.set(-Math.sin(ang), Math.cos(ang), 0);
    n.copy(radial).multiplyScalar(Math.cos(phi)).addScaledVector(Z, Math.sin(phi));
    C.set(Math.cos(ang) * R, CY + Math.sin(ang) * R, 0).addScaledVector(n, 0.7 * TUBE);
    const lean = rng.range(-0.7, 0.7);
    d.copy(n).multiplyScalar(Math.cos(lean)).addScaledVector(tang, Math.sin(lean)).normalize();
    const size = rng.range(0.75, 1.2), bright = rng.range(0.75, 1.35);
    for (let k = 0; k < FAN; k++) {
      const th = (-1 + (2 * k) / (FAN - 1)) * SPREAD + rng.range(-0.07, 0.07);
      const len = LEN * size * (1 - 0.25 * Math.abs(th) / SPREAD);
      dir.copy(d).multiplyScalar(Math.cos(th)).addScaledVector(tang, Math.sin(th)).normalize();
      w.crossVectors(dir, n);
      if (w.lengthSq() < 1e-6) w.crossVectors(dir, Z);
      w.normalize().multiplyScalar(ROOTW * size * 0.5);
      root.copy(C);
      tip.copy(C).addScaledVector(dir, len);
      pos.push(root.x + w.x, root.y + w.y, root.z + w.z, root.x - w.x, root.y - w.y, root.z - w.z, tip.x, tip.y, tip.z);
      for (const c of [rootC, rootC, tipC]) {
        col.push(c[0] * bright, c[1] * bright, c[2] * bright);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color: "#32502d", vertexColors: true, side: THREE.DoubleSide, roughness: 0.9, metalness: 0,
  }));
  return m;
}

// T18f look batch: the two bows use the shared ribbon recipe (bows.js): loops seen from the
// front, grooved knot, two short tails; they LIE ON the needles, 1.45 of the tube's radius front
const BOW_SPEC = {
  loop: [[.02, 0, .1], [.34, .1, .75], [.72, .2, 1], [1, .26, .1], [.74, .2, -.8], [.34, .1, -.6], [.02, 0, -.1]]
    .map(([x, y, z]) => [x * 0.135, y * 0.1, z * 0.035]),
  W: 0.125, b: 1.45,
  knot: [0.026, 0.034, 0.03],
  tails: { pts: [[.01, -.01, .02], [.035, -.05, .035], [.06, -.11, .03], [.085, -.16, .02]], W: 0.085, b: 1.5 },
  color: "#120105", rough: 0.8,
};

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
  // T18f look batch: fresh fir needles as tufts (see needleTufts)
  g.add(needleTufts(rng));

  // T18f look batch: nine pale-gold balls IN FRONT of the needles (1.12 of the tube's radius
  // towards the viewer), at the measured degrees of the ring (0 = right, 90 = top) and radii
  const gold = mat(GOLD, 0.22, 0.5);
  const balls = [[127, 0.036], [57, 0.036], [37, 0.025], [145, 0.025], [196, 0.038], [343, 0.038], [220, 0.034], [234, 0.025], [304, 0.034]];
  for (const [deg, r] of balls) {
    const a = (deg * Math.PI) / 180;
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), gold);
    b.position.set(Math.cos(a) * R, CY + Math.sin(a) * R, TUBE * 1.12);
    g.add(b);
  }

  // T18f look batch: upper bow at the top of the ring, lower one 0.10 above its lowest point
  const top = makeRibbonBow(BOW_SPEC);
  top.position.set(0, CY + R, TUBE * 1.45);
  const bottom = makeRibbonBow(BOW_SPEC);
  bottom.position.set(0, CY - R + 0.10, TUBE * 1.45);
  g.add(top, bottom);

  // the ribbon across the middle: a wide shallow arc with notched flags at the ends
  // T15t s200: measured on the original's key frames - the band spans ~1.0x the box height
  // (was 1.28), sits centred at ~43.6% from the top and is ~16% of the height tall
  // T18f look batch: the band 0.075 farther to the front than before, so no needle covers a letter
  const ribbon = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 0.15, 32, 1, true, -0.31, 0.62),
    new THREE.MeshStandardMaterial({ color: RIBBON, roughness: 0.85, side: THREE.DoubleSide }),
  );
  ribbon.position.set(0, CY + 0.06, -1.15 + 0.14 + 0.075);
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
    flag.position.set(s * 0.35, CY + 0.06, 0.02 + 0.075);
    flag.rotation.set(0, -s * 0.42, 0);
    if (s < 0) flag.scale.x = -1;
    g.add(flag);
  }
  const tag = textMesh(TEXTS.wreath, { color: "#ffffff", size: 0.12 });
  tag.position.set(0.004, CY + 0.065, 0.155 + 0.075);
  tag.rotation.z = 0.05;
  return withLabel(g, tag, "#ffffff");
}

// The loose gold balls on the snow around the wreath: not part of the measured box.
export function makeWreathLoose() {
  const g = new THREE.Group();
  // T18f look batch: the same pale gold as the balls on the ring
  const gold = mat(GOLD, 0.22, 0.5);
  // T15t s200: half size and lying WITHIN a tenth of the wreath's height of its edge
  const spots = [[-0.46, 0.10, 0.026], [-0.42, -0.08, 0.022], [0.45, 0.08, 0.025], [0.40, -0.12, 0.021], [0.14, 0.30, 0.023], [-0.16, 0.32, 0.021]];
  for (const [x, z, r] of spots) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), gold);
    b.position.set(x, r, z);
    g.add(b);
  }
  return g;
}