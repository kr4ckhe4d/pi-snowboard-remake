// T11: the gift - a beige-gold box with an overhanging lid, white printed snowflakes, a crimson
// satin ribbon with a big bow, and a cream tag on a cord: "Qwen3.5" in crimson. The bounding
// envelope keeps the old stand-in's footprint (x +-0.36, y 0..0.74, z +-0.34) so the measured
// boxes of S03/S04/S17 do not move.
import * as THREE from "three";
import { makeRng } from "../rng.js";
import { textMesh } from "../text.js";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { makeRibbonBow } from "./bows.js";
import { makeCanvas, toTexture, scatterFlakes, drawSnowflake } from "./canvas.js";

// T15t s199: the original's paper is kraft tan (#ad8b6c #c3a47d #dcc3b0, no pink) and the
// ribbon a crimson (#60001a #820028, no purple); the old mauve-brown paper and near-black
// ribbon read pink-lit and maroon against those
// T18f s216: the alike gate's gift cells pin the ribbon near the T15t crimson (the brighter
// #5c0a22 rendered #b7454d against the original's #812542); ratio-corrected from the cells
const RIBBON = "#40051d";

// T18f: a soft rounded box - an extruded rounded rectangle with a bevel, so the edges and
// corners are soft like the original's (a bare BoxGeometry reads as a cardboard cube)
function roundedBox(w, h, d, r, bev) {
  const s = new THREE.Shape();
  const x = -w / 2 + r, y = -h / 2 + r, W = w - 2 * r, H = h - 2 * r;
  s.moveTo(x, -h / 2);
  s.lineTo(x + W, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, y);
  s.lineTo(w / 2, y + H);
  s.quadraticCurveTo(w / 2, h / 2, x + W, h / 2);
  s.lineTo(x, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y + H);
  s.lineTo(-w / 2, y);
  s.quadraticCurveTo(-w / 2, -h / 2, x, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(d - 2 * bev) / 2);
  return g;
}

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
  // T18f: the original's flakes are PALE CREAM and large, not bright white
  scatterFlakes(g, 512, 512, flakes, seed + 1, "rgba(238,228,203,0.92)", { rmin, rmax, y0: 0.04, y1: 0.96 });
  return toTexture(c);
}

// T18f look batch: a WHOLE cream snowflake decal (the printed ones were cut off at the face
// edges): 0.15 of the box's width across, a thin plane a hair in front of the paper
function flakeDecal(size, seed) {
  const c = makeCanvas(128, 128);
  const g = c.getContext("2d");
  drawSnowflake(g, 64, 64, 56, "#efe6cf", makeRng(seed).range(0, Math.PI));
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshStandardMaterial({ map: toTexture(c), transparent: true, roughness: 0.6, depthWrite: false }),
  );
  return m;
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
  const bodyTex = paperTexture(11, "#877a67", 14, 26, 46);
  // T18f: the extruded face's UVs are world x/y (-0.33..0.33); map the whole canvas onto the face
  // so the printed flakes are whole instead of a cropped middle band
  bodyTex.repeat.set(1 / 0.66, 1 / 0.48);
  bodyTex.offset.set(0.5, 0.5);
  const body = new THREE.Mesh(
    roundedBox(0.66, 0.48, 0.6, 0.05, 0.025),
    paper(bodyTex),
  );
  body.position.y = 0.24;
  // T18f look batch: the lid's paper is a shade darker and greener (linear x 0.65 0.75 0.73)
  const lid = new THREE.Mesh(
    // T15t s199: the lid is a shallow slab, hardly wider than the box (the old 0.11-deep
    // 0.72 slab overhung like a hat)
    roundedBox(0.70, 0.085, 0.64, 0.03, 0.02),
    paper(paperTexture(23, "#7b675b", 9, 6, 15)),
  );
  lid.position.y = 0.522;
  g.add(body, lid);

  // T18f look batch: five whole flakes on the front at the measured face fractions (x, y from the
  // upper left) and four along the lid, 0.15 of the box width across
  const FS = 0.099;
  const front = [[0.05, 0.3], [0.16, 0.71], [0.3, 0.93], [0.82, 0.64], [0.94, 0.8]];
  front.forEach(([fx, fy], i) => {
    const f = flakeDecal(FS, 40 + i);
    f.position.set((fx - 0.5) * 0.66, 0.48 - fy * 0.48, 0.304);
    g.add(f);
  });
  [[-0.26, 0.26], [-0.09, 0.27], [0.09, 0.26], [0.26, 0.27]].forEach(([x, z], i) => {
    const f = flakeDecal(FS, 50 + i);
    f.rotation.x = -Math.PI / 2;
    f.position.set(x, 0.5665, z);
    g.add(f);
  });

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

  // T18f look batch: the bow is the shared ribbon recipe (bows.js) - two broad standing loops,
  // a grooved knot and two tails that LIE ON the lid (the old flattened tori read as rings)
  const bow = makeRibbonBow({
    loop: [[.02, 0, 0], [.30, .42, 0], [.66, .92, 0], [.92, .92, .01], [1, .56, .02], [.84, .22, .02], [.45, .06, .01], [.02, -.02, 0]]
      .map(([x, y, z]) => [x * 0.225, y * 0.125, z]),
    W: 0.135, b: 0.78,
    knot: [0.048, 0.04, 0.044],
    tails: { pts: [[.02, 0, .02], [.08, -.018, .08], [.15, -.03, .15], [.24, -.034, .21]], W: 0.085, b: 1.35 },
    color: "#36041a", rough: 0.6,
  });
  bow.position.set(0, 0.612, 0.03);
  g.add(bow);

  // the tag: cream card with a thin border and a hole, hung on a cord from the knot
  const c = makeCanvas(256, 140);
  const tg = c.getContext("2d");
  // T14b: the card is a DULL TAN like the original's (#dbc3af rendered), not a near-white cream -
  // the glowing white letters only read against a card that is clearly darker than they are.
  // T15t s199: the original's tag is a cream card with a PALE border and leans 5 deg
  // right-side-up; the dull tan read gray against it
  tg.fillStyle = "#b3a396";
  tg.fillRect(0, 0, 256, 140);
  tg.strokeStyle = "#cfc4b4";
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

  const from = new THREE.Vector3(0.005, 0.615, 0.035);
  const to = new THREE.Vector3(0.012, 0.379, 0.315);
  const dir = to.clone().sub(from);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, dir.length(), 6), mat("#967857", 0.6));
  cord.position.copy(from).addScaledVector(dir, 0.5);
  cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  g.add(cord);

  // T18f: the letters are DARK crimson on the cream tag (the old #9b1b3a rendered bright red)
  return withLabel(g, tag, "#6d0d24");
}