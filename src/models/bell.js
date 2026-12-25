// T12: the bell - a polished gold bell with an engraved ornament band and a crown ornament, a
// clapper peeking below the rim, a dark-red bow with holly leaves and berries on top, and a
// crimson ribbon with folded notched ends around the skirt carrying "Qwen3.8-27B" in cream.
// The envelope is ~0.63 x 0.80 (the bow and holly are part of the measured box; the original
// bell boxes read aspect w/h 0.77-0.79).
import * as THREE from "three";
import { textMesh } from "../text.js";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { makeCanvas, toTexture } from "./canvas.js";

const BOW = "#25040c";
// T14b: deepen the ribbon crimson so it does not read orange-red when the label lights.
const RIBBON = "#330407";
const HOLLY = "#276e2f";

// Gold with the engraved bands: a row of little engraved bells and leaves low on the skirt and
// a scroll ornament on the dome (frame 273 of the close-ups).
function goldTexture() {
  const c = makeCanvas(512, 512);
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, 512);
  // T05b: the original's brass reads #b99d76 in sun AND stays warm in shade; the old stops
  // rendered #d09d17 sunlit and #8a5f0e in shade (metal too high), so desaturate + metal down
  // T15d round 2: the brass goes back to champagne (round 1's rho turned it green) with a slight
  // lift; the reds that dominated the box median are darkened to the original's deep crimson
  // T15d round 6: the brass was a touch too dark at the gate (#a2705c vs #ae907e); the four
  // stops lifted x1.12 in linear (uniform, so G stays <= R); the reds are NOT touched
  grad.addColorStop(0, "#e8ddb8");
  grad.addColorStop(0.45, "#d1c573");
  grad.addColorStop(0.8, "#bbac5a");
  grad.addColorStop(1, "#ac9b4c");
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(110,74,10,0.85)";
  g.lineWidth = 3;
  // engraved band low on the skirt, just above the rim flare (frame 276 of the close-up reads it
  // at ~20-30% of the body height). LatheGeometry spreads v evenly over the PROFILE POINTS and the
  // rim curve eats the first quarter, so the band lives at v 0.29-0.38 (canvas y = 512*(1-v)).
  for (const y of [512 * 0.71, 512 * 0.62]) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(512, y);
    g.stroke();
    g.strokeStyle = "rgba(255,236,170,0.5)";
    g.beginPath();
    g.moveTo(0, y + 3);
    g.lineTo(512, y + 3);
    g.stroke();
    g.strokeStyle = "rgba(110,74,10,0.85)";
  }
  g.fillStyle = "rgba(110,74,10,0.8)";
  for (let x = 16; x < 512; x += 42) {
    const y = 512 * 0.665;
    // a little engraved bell: body + rim + clapper dot
    g.beginPath();
    g.moveTo(x - 12, y + 8);
    g.quadraticCurveTo(x - 10, y - 10, x, y - 12);
    g.quadraticCurveTo(x + 10, y - 10, x + 12, y + 8);
    g.closePath();
    g.fill();
    g.fillRect(x - 14, y + 8, 28, 4);
    g.beginPath();
    g.arc(x, y + 16, 3.2, 0, 7);
    g.fill();
  }
  // scroll ornament on the dome
  g.strokeStyle = "rgba(122,84,14,0.45)";
  g.lineWidth = 4;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(256, 512 * 0.16);
    g.quadraticCurveTo(256 + s * 60, 512 * 0.10, 256 + s * 90, 512 * 0.17);
    g.stroke();
    g.beginPath();
    g.arc(256 + s * 96, 512 * 0.185, 7, 0, 7);
    g.stroke();
  }
  g.beginPath();
  g.arc(256, 512 * 0.14, 9, 0, 7);
  g.stroke();
  return toTexture(c);
}

function hollyLeaf(len, wid) {
  // a spiky holly leaf: a lobed triangle pointing up +y
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(wid * 0.52, len * 0.22);
  s.lineTo(wid * 0.34, len * 0.40);
  s.lineTo(wid * 0.62, len * 0.58);
  s.lineTo(wid * 0.30, len * 0.72);
  s.lineTo(0, len);
  s.lineTo(-wid * 0.30, len * 0.72);
  s.lineTo(-wid * 0.62, len * 0.58);
  s.lineTo(-wid * 0.34, len * 0.40);
  s.lineTo(-wid * 0.52, len * 0.22);
  s.lineTo(0, 0);
  return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false });
}

export function makeBell() {
  const g = new THREE.Group();
  // the measured envelope is ~0.69 x 0.94 (bow and holly included); the shots lift the bell to
  // y 0.25 where it stands sunk into a snow heap (decor), and set it on the flat snow far away
  const inner = new THREE.Group();
  // 0.88: the measured boxes want the envelope ~0.72 x 0.92 world (aspect 0.78 like the
  // original's); the stubby body alone is too small against them
  inner.scale.setScalar(0.88);
  g.add(inner);
  const gold = new THREE.MeshStandardMaterial({ map: goldTexture(), roughness: 0.4, metalness: 0.3 });

  // the body: a lathed bell - wide flared skirt, rounded lip, short dome (the original is
  // wider than it is tall below the bow: gold w/h ~1.2)
  const prof = [
    [0.0, 0.3], [0.02, 0.345], [0.06, 0.375], [0.1, 0.38], [0.16, 0.365], [0.24, 0.33],
    [0.32, 0.29], [0.4, 0.245], [0.48, 0.2], [0.55, 0.155], [0.6, 0.11], [0.63, 0.06], [0.645, 0.0],
  ].map(([y, r]) => new THREE.Vector2(r, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), gold);
  inner.add(body);

  // the clapper: a gold ball peeking in front of the rim, on the snow
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 10), gold);
  clapper.position.set(0, 0.062, 0.335);
  inner.add(clapper);

  // the bow on top: two wide flat wings, a knot, two tails hanging over the shoulders
  const bowMat = mat(BOW, 0.62);
  for (const s of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), bowMat);
    loop.scale.set(0.24, 0.12, 0.075);
    loop.position.set(s * 0.19, 0.60, 0.02);
    loop.rotation.set(-0.12, 0, s * 0.5);
    inner.add(loop);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.018), bowMat);
    tail.position.set(s * 0.14, 0.48, 0.19);
    tail.rotation.set(0.25, s * 0.45, s * 0.12);
    inner.add(tail);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), bowMat);
  knot.scale.set(1.15, 0.95, 0.9);
  knot.position.set(0, 0.585, 0.06);
  inner.add(knot);

  // holly: five broad leaves fanning above the bow, berries at their base
  const hollyMat = mat(HOLLY, 0.7);
  const leaves = [[-1.25, 0.26], [-0.6, 0.29], [0, 0.32], [0.6, 0.29], [1.25, 0.26]];
  for (const [ang, len] of leaves) {
    const leaf = new THREE.Mesh(hollyLeaf(len, len * 0.45), hollyMat);
    leaf.position.set(Math.sin(ang) * 0.07, 0.72, -0.06 - Math.abs(ang) * 0.02);
    leaf.rotation.set(-0.55, 0, -ang);
    inner.add(leaf);
  }
  const berry = mat("#860722", 0.4);
  for (const [x, y] of [[-0.035, 0.68], [0.04, 0.675], [0.0, 0.73]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), berry);
    b.position.set(x, y, 0.07);
    inner.add(b);
  }

  // the ribbon: a band of the skirt with notched, folded ends and the label across the front
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.35, 0.22, 24, 1, true, -0.72, 1.44),
    new THREE.MeshStandardMaterial({ color: RIBBON, roughness: 0.66, side: THREE.DoubleSide }),
  );
  band.position.y = 0.38;
  inner.add(band);
  // the ribbon ends: horizontal swallowtail flags at band height, angled out and back (the
  // original's ends lie flat at the band, they do not stand up above it)
  const endShape = new THREE.Shape();
  endShape.moveTo(0, -0.09);
  endShape.lineTo(0.16, -0.09);
  endShape.lineTo(0.26, -0.055);
  endShape.lineTo(0.21, 0);
  endShape.lineTo(0.26, 0.055);
  endShape.lineTo(0.16, 0.09);
  endShape.lineTo(0, 0.09);
  endShape.closePath();
  const endGeo = new THREE.ExtrudeGeometry(endShape, { depth: 0.016, bevelEnabled: false });
  for (const s of [-1, 1]) {
    const end = new THREE.Mesh(endGeo, mat(RIBBON, 0.66));
    end.position.set(s * 0.2, 0.37, 0.24);
    end.rotation.set(0, s > 0 ? 0.55 : Math.PI - 0.55, 0);
    inner.add(end);
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.016), mat("#6d0f1c", 0.7));
    fold.position.set(s * 0.21, 0.37, 0.25);
    fold.rotation.set(0, s * 0.95, 0);
    inner.add(fold);
  }
  const tag = textMesh(TEXTS.bell, { color: "#ffffff", size: 0.12 });
  // T14b: the band is a cone widening downward (front z up to ~0.35 at its bottom) and used to
  // poke through the tag near the middle, cutting the word; hang the tag clear in front of it.
  tag.position.set(0, 0.38, 0.36);
  const grp = withLabel(g, tag, "#f3e2c0");
  inner.add(tag); // the label rides with the ribbon, inside the inner group
  return grp;
}