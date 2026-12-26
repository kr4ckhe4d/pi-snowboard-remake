// T11: the gift - a beige-gold box with an overhanging lid, white printed snowflakes, a crimson
// satin ribbon with a big bow, and a cream tag on a cord: "Qwen3.5" in crimson. The bounding
// envelope keeps the old stand-in's footprint (x +-0.36, y 0..0.74, z +-0.34) so the measured
// boxes of S03/S04/S17 do not move.
import * as THREE from "three";
import { makeRng } from "../rng.js";
import { textMesh } from "../text.js";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { makeCanvas, toTexture, scatterFlakes } from "./canvas.js";

// T15t s199: the original's paper is kraft tan (#ad8b6c #c3a47d #dcc3b0, no pink) and the
// ribbon a crimson (#60001a #820028, no purple); the old mauve-brown paper and near-black
// ribbon read pink-lit and maroon against those
const RIBBON = "#46001c";

function paperTexture(seed, base, flakes, rmin, rmax) {
  const c = makeCanvas(512, 512);
  const g = c.getContext("2d");
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 512);
  const rng = makeRng(seed);
  g.globalAlpha = 0.05;
  for (let i = 0; i < 240; i++) {
    g.fillStyle = rng.next() > 0.5 ? "#ffffff" : "#8a6f42";
    g.beginPath();
    g.arc(rng.range(0, 512), rng.range(0, 512), rng.range(2, 9), 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
  scatterFlakes(g, 512, 512, flakes, seed + 1, "rgba(255,255,255,0.88)", { rmin, rmax, y0: 0.04, y1: 0.96 });
  return toTexture(c);
}

export function makeGift() {
  const g = new THREE.Group();
  // T15t s199: the paper's shaded side read #c8987e against the original's #b07f75 - the
  // default fill floor (0.035) lifts it; a lower floor darkens the shade without moving the lit side
  const paper = (map) => {
    const m = new THREE.MeshStandardMaterial({ map, roughness: 0.62 });
    m.userData.fillT = 0.035;
    return m;
  };
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.48, 0.6),
    // T15t s199: flakes 12-15% of the box wide, scattered (the old band of small ones read
    // as a diagonal stripe)
    paper(paperTexture(11, "#776052", 22, 24, 44)),
  );
  body.position.y = 0.24;
  const lid = new THREE.Mesh(
    // T15t s199: the lid is a shallow slab, hardly wider than the box (the old 0.11-deep
    // 0.72 slab overhung like a hat)
    new THREE.BoxGeometry(0.70, 0.085, 0.64),
    paper(paperTexture(23, "#856a52", 9, 6, 15)),
  );
  lid.position.y = 0.522;
  g.add(body, lid);

  const rib = mat(RIBBON, 0.7);
  const band = (w, h, d, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), rib);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  band(0.105, 0.48, 0.014, 0, 0.24, 0.303);  // front of the body
  band(0.105, 0.48, 0.014, 0, 0.24, -0.303); // back
  band(0.105, 0.085, 0.014, 0, 0.522, 0.323); // lid front edge
  band(0.105, 0.085, 0.014, 0, 0.522, -0.323);
  band(0.105, 0.014, 0.64, 0, 0.568, 0);      // over the lid top

  // the bow: two OPEN satin loops (you see through them, the original's) rising from the
  // knot, plus two short tails
  for (const s of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.026, 10, 24), rib);
    loop.scale.set(1, 0.62, 0.55);
    loop.position.set(s * 0.088, 0.652, 0);
    loop.rotation.set(-0.2, s * 0.25, s * 0.5);
    g.add(loop);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.016, 0.15), rib);
    tail.position.set(s * 0.065, 0.585, 0.1);
    tail.rotation.set(0.5, 0, -s * 0.5);
    g.add(tail);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), rib);
  knot.scale.set(1.25, 0.95, 0.95);
  knot.position.set(0, 0.632, 0.005);
  g.add(knot);

  // the tag: cream card with a thin border and a hole, hung on a cord from the knot
  const c = makeCanvas(256, 140);
  const tg = c.getContext("2d");
  // T14b: the card is a DULL TAN like the original's (#dbc3af rendered), not a near-white cream -
  // the glowing white letters only read against a card that is clearly darker than they are.
  // T15t s199: the original's tag is a cream card with a PALE border and leans 5 deg
  // right-side-up; the dull tan read gray against it
  tg.fillStyle = "#c9b69e";
  tg.fillRect(0, 0, 256, 140);
  tg.strokeStyle = "#e2d4bf";
  tg.lineWidth = 3;
  tg.strokeRect(9, 9, 238, 122);
  tg.fillStyle = "#6b5233";
  tg.beginPath();
  tg.arc(128, 24, 6, 0, 7);
  tg.fill();
  const card = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.27, 0.012),
    new THREE.MeshStandardMaterial({ map: toTexture(c), roughness: 0.7 }),
  );
  card.position.set(0.012, 0.29, 0.312);
  card.rotation.set(-0.05, 0, 0.087);
  g.add(card);
  const tag = textMesh(TEXTS.gift, { color: "#ffffff", size: 0.185 });
  tag.position.set(0.012, 0.283, 0.321);
  tag.rotation.set(-0.05, 0, 0.087);
  g.add(tag);

  const from = new THREE.Vector3(0.005, 0.63, 0.03);
  const to = new THREE.Vector3(0.012, 0.379, 0.315);
  const dir = to.clone().sub(from);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, dir.length(), 6), mat("#967857", 0.6));
  cord.position.copy(from).addScaledVector(dir, 0.5);
  cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  g.add(cord);

  return withLabel(g, tag, "#9b1b3a");
}