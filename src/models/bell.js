// T12: the bell - a polished gold bell with an engraved ornament band and a crown ornament, a
// clapper peeking below the rim, a dark-red bow with holly leaves and berries on top, and a
// crimson ribbon with folded notched ends around the skirt carrying "Qwen3.8-27B" in cream.
// T15i (session 76): reshaped to the original's silhouette (reference/objects/bell.jpg, frames
// 273/276/288): a SLENDER dome over a WIDE FLARED rim (the rim is the widest thing and the box
// width is rim-driven, aspect w/h 0.78 like the measured boxes), a flat wide bow whose wings are
// ~0.78 of the rim width with notched tails hanging over the shoulders, a small three-leaf holly
// (~2/3 of the old fan), and the name band at ~69% of the box height with its ends near full width.
// The envelope is ~0.68 x 0.88 world (the bow and holly are part of the measured box).
import * as THREE from "three";
import { textMesh } from "../text.js";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { makeCanvas, toTexture } from "./canvas.js";

// T15j batch 2: the bow/ribbon albedos were near-black (#25040c/#330407, almost no blue) so the
// render read #881533 against the original's #711629; lifting them toward a true crimson (more
// blue) lands the ribbon cluster on the original's.
const BOW = "#360a16";
// T14b: deepen the ribbon crimson so it does not read orange-red when the label lights.
const RIBBON = "#450a1a";
const HOLLY = "#276e2f";

// Gold with the engraved bands: a row of little engraved bells and leaves low on the flare and
// a scroll ornament on the dome (frame 273 of the close-ups). LatheGeometry spreads v evenly over
// the PROFILE POINTS; with the 13 points below the flare sits at v 0.25-0.33 (canvas y 343-384)
// and the dome top at v 0.67-1.0 (canvas y 0-170).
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
  // T15j: pale bronze, not yellow brass - the gate's original body clusters are the gray-tan
  // #9f846c (shade) and #e1d4c6 (highlight); the old stops rendered #d8c591/#d6bf61 (extra)
  grad.addColorStop(0, "#dcc9b0");
  grad.addColorStop(0.45, "#c0a488");
  grad.addColorStop(0.8, "#a89078");
  grad.addColorStop(1, "#8f7663");
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(110,74,10,0.85)";
  g.lineWidth = 3;
  // engraved band on the flare, just above the rim (the close-up reads it at ~70-75% of the
  // body height): v 0.25-0.33 of the profile below -> canvas y 343-384
  for (const y of [512 * 0.68, 512 * 0.75]) {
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
    const y = 512 * 0.715;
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
  // scroll ornament on the dome (the close-up shows it just under the bow)
  g.strokeStyle = "rgba(122,84,14,0.45)";
  g.lineWidth = 4;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(256, 512 * 0.24);
    g.quadraticCurveTo(256 + s * 60, 512 * 0.18, 256 + s * 90, 512 * 0.25);
    g.stroke();
    g.beginPath();
    g.arc(256 + s * 96, 512 * 0.265, 7, 0, 7);
    g.stroke();
  }
  g.beginPath();
  g.arc(256, 512 * 0.22, 9, 0, 7);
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

// a flat ribbon wing / tail with a notched outer end, in XY, growing along +x from the origin
function wingShape(len, hgt, notch) {
  const s = new THREE.Shape();
  s.moveTo(0, -hgt * 0.5);
  s.lineTo(len * 0.72, -hgt * 0.5);
  s.lineTo(len, -hgt * 0.5 + notch);
  s.lineTo(len * 0.8, 0);
  s.lineTo(len, hgt * 0.5 - notch);
  s.lineTo(len * 0.72, hgt * 0.5);
  s.lineTo(0, hgt * 0.5);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: false });
}

export function makeBell() {
  const g = new THREE.Group();
  // T15i: the measured boxes want the envelope ~0.68 x 0.88 world (aspect 0.78 like the
  // original's); 0.95 puts the slender body + small holly inside it
  const inner = new THREE.Group();
  inner.scale.setScalar(0.95);
  g.add(inner);
  // T18f: polished brass - the original's bell is a mirror (bright highlight, dark reflection),
  // the old metalness 0.3 / roughness 0.4 read matt beige clay
  const gold = new THREE.MeshStandardMaterial({ map: goldTexture(), roughness: 0.3, metalness: 0.5 });

  // the body: a slender lathed bell - narrow rounded dome, a waist, then a wide flare that ends
  // in a thin flat lip (the original's mouth). Local y 0 (rim) to 0.68 (dome top); the rim is the
  // widest point at 0.36, the dome only ~0.21 where the band sits (half the rim, like frame 273)
  const prof = [
    [0.0, 0.33], [0.018, 0.36], [0.044, 0.352], [0.088, 0.32], [0.141, 0.275], [0.194, 0.245],
    [0.229, 0.235], [0.3, 0.215], [0.406, 0.185], [0.494, 0.15], [0.547, 0.115], [0.582, 0.07],
    [0.6, 0.0],
  ].map(([y, r]) => new THREE.Vector2(r, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), gold);
  inner.add(body);

  // the clapper: a gold ball peeking in front of the rim, on the snow
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), gold);
  clapper.position.set(0, 0.05, 0.3);
  inner.add(clapper);

  // T18f: the bow is two PLUMP satin loops (flattened tori, the gift bow's trick) plus two wide
  // notched tails hanging over the shoulders of the dome (frame 276); the old flat extruded wings
  // read as paper cut-outs
  const bowMat = mat(BOW, 0.5);
  for (const s of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.058, 10, 24), bowMat);
    loop.scale.set(1.35, 0.9, 0.6);
    loop.position.set(s * 0.115, 0.645, 0.06);
    loop.rotation.set(-0.12, s * 0.16, -s * 0.12);
    inner.add(loop);
    const tail = new THREE.Mesh(wingShape(0.22, 0.12, 0.045), bowMat);
    tail.position.set(s * 0.06, 0.585, 0.11);
    // grows +x from the knot, turned to hang down-and-out over the shoulder of the dome
    tail.rotation.set(0.3, 0, s > 0 ? -1.3 : Math.PI + 1.3);
    inner.add(tail);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), bowMat);
  knot.scale.set(1.15, 0.95, 0.9);
  knot.position.set(0, 0.62, 0.08);
  inner.add(knot);

  // holly: a small three-leaf fan above the bow, berries at their base (frame 276)
  const hollyMat = mat(HOLLY, 0.7);
  // T18f s216: the fan is taller than the bow (the alike bell cells want green at the top of the
  // box, the bow was covering it)
  const leaves = [[-0.85, 0.21], [0, 0.24], [0.85, 0.21]];
  for (const [ang, len] of leaves) {
    const leaf = new THREE.Mesh(hollyLeaf(len, len * 0.55), hollyMat);
    // T18f: the fan rises ABOVE the knot behind the bow like frame 276 (the old low base hid
    // the leaves behind the plump loops)
    leaf.position.set(Math.sin(ang) * 0.05, 0.625, -0.03 - Math.abs(ang) * 0.015);
    leaf.rotation.set(-0.55, 0, -ang);
    inner.add(leaf);
  }
  const berry = mat("#860722", 0.4);
  for (const [x, y] of [[-0.03, 0.61], [0.035, 0.605], [0.0, 0.65]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), berry);
    b.position.set(x, y, 0.1);
    inner.add(b);
  }

  // the ribbon: a band across the flare at ~69% of the box height with notched, folded ends near
  // full width and the label across the front
  // T15i: the name ribbon WRAPS the bell (frame 560 shows it round the sides), so a full cone
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.3, 0.13, 24, 1, true),
    new THREE.MeshStandardMaterial({ color: RIBBON, roughness: 0.66, side: THREE.DoubleSide }),
  );
  band.position.y = 0.31;
  inner.add(band);
  const endGeo = wingShape(0.18, 0.13, 0.045);
  for (const s of [-1, 1]) {
    const end = new THREE.Mesh(endGeo, mat(RIBBON, 0.66));
    end.position.set(s * 0.2, 0.31, 0.22);
    end.rotation.set(0, s > 0 ? 0.55 : Math.PI - 0.55, 0);
    inner.add(end);
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, 0.016), mat("#6d0f1c", 0.7));
    fold.position.set(s * 0.21, 0.31, 0.23);
    fold.rotation.set(0, s * 0.95, 0);
    inner.add(fold);
  }
  const tag = textMesh(TEXTS.bell, { color: "#ffffff", size: 0.11 });
  // T14b: hang the tag clear in front of the band cone so the middle letters stay whole
  tag.position.set(0, 0.31, 0.32);
  const grp = withLabel(g, tag, "#f3e2c0");
  inner.add(tag); // the label rides with the ribbon, inside the inner group
  return grp;
}
