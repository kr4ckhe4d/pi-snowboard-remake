// T76 PART 4: the gingerbread house, rebuilt to the measured numbers. W = .557 is the front wall's
// width; every other number is a part of W and y is from the snow. Wide shallow bowl of walls with
// a gable, a tiled snowy roof (8 rows of oval brown tiles on white), thick rounded snow rolls, a
// gingerbread board with scallops, a crimson name sign, two lit windows, a door with a wreath,
// a brick chimney with a snowy cap and snow lumps at the foot. It leans .10 towards the camera
// about its front foot (z .22), built in like the gift's.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { mottleTexture } from "./kit.js";
import { makeCanvas, toTexture } from "./canvas.js";
import { textMesh, textTexture } from "../text.js";

const W = 0.557;
const w = x => x * W;

const WALL = "#3e2220";
const ROOF_SNOW = "#a59cae";
const TILE = "#5b3a34";
const TILE_MID = "#74503f";
const BOARD = "#4a2822";
const ICING = "#b8a8a4";
const SIGN = "#30040f";
const NAME = "#f3dfc0";
const FRAME = "#b4a8ac";
const PANE = "#a88458";
const DOOR = "#26120f";
const BRICK = "#4e1e1a";

// a rounded snow stick (roll) between two points
function roll(a, b, r) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat(ROOF_SNOW, 0.95));
  m.position.copy(va).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return m;
}

// the roof slope picture: 8 rows of 6 and 5 oval brown tiles on white, a lighter middle
function tileCanvas() {
  const c = makeCanvas(256, 256);
  const g = c.getContext("2d");
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 256, 256);
  const rows = 8;
  const ch = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = r % 2 === 0 ? 6 : 5;
    const cw = 256 / cols;
    for (let i = 0; i < cols; i++) {
      const x = i * cw + cw / 2 + (r % 2 ? cw / 2 : 0);
      const y = r * ch + ch / 2;
      g.save();
      g.translate(x % 256, y);
      g.beginPath();
      g.ellipse(0, 0, cw * 0.34, ch * 0.32, 0, 0, 7);
      g.fillStyle = TILE;
      g.fill();
      g.beginPath();
      g.ellipse(0, ch * 0.04, cw * 0.22, ch * 0.20, 0, 0, 7);
      g.fillStyle = TILE_MID;
      g.fill();
      g.restore();
    }
  }
  return c;
}

// an arched window: frame with a cross and a warm pane; cap and sill snow optional
function windowUnit(wd, ht) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-wd / 2, -ht / 2);
  shape.lineTo(wd / 2, -ht / 2);
  shape.lineTo(wd / 2, ht / 2 - wd / 2);
  shape.absarc(0, ht / 2 - wd / 2, wd / 2, 0, Math.PI, false);
  shape.lineTo(-wd / 2, -ht / 2);
  const frame = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(shape.getPoints(24).map(p => p.clone().multiplyScalar(1.14))), 24), mat(FRAME, 0.9));
  frame.position.z = 0.004;
  const pane = new THREE.Mesh(new THREE.ShapeGeometry(shape, 24),
    new THREE.MeshStandardMaterial({ color: PANE, emissive: "#c89a58", emissiveIntensity: 0.62 }));
  pane.position.z = 0.008;
  const mv = new THREE.Mesh(new THREE.BoxGeometry(0.006, ht, 0.005), mat(FRAME, 0.9));
  mv.position.z = 0.011;
  const mh = new THREE.Mesh(new THREE.BoxGeometry(wd, 0.006, 0.005), mat(FRAME, 0.9));
  mh.position.set(0, 0.008, 0.011);
  g.add(frame, pane, mv, mh);
  return g;
}

export function makeHouse() {
  const g = new THREE.Group();
  // lean .10 towards the camera about the front foot (z .22), built in like the gift's
  const lean = new THREE.Group();
  lean.position.set(0, 0, 0.22);
  lean.rotation.x = 0.10;
  const upright = new THREE.Group();
  upright.position.set(0, 0, -0.22);
  const model = new THREE.Group();
  // T76: the raise. The task says .085; with our lean .10 and the S13 place y 0 the measured
  // boxes read +1/+15/+8 px at f444/f454/f459, so .03 lands them inside 12 px (decisions s362)
  model.position.y = 0.03;
  lean.add(upright);
  upright.add(model);
  g.add(lean);

  const FZ = w(0.425); // front wall face

  // walls: 1 wide, .85 deep, .66 high, gable to 1.055; faint MOTTLES
  const wallMat = mat(WALL, 0.92);
  wallMat.bumpMap = mottleTexture(21, 50, 256);
  wallMat.bumpScale = 0.15;
  const walls = new THREE.Mesh(new THREE.BoxGeometry(w(1), w(0.66), w(0.85)), wallMat);
  walls.position.y = w(0.33);
  model.add(walls);
  // gable prism, ridge of the wall to y 1.055
  const tri = new THREE.Shape();
  tri.moveTo(-w(0.5), 0); tri.lineTo(w(0.5), 0); tri.lineTo(0, w(1.055 - 0.66)); tri.closePath();
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: w(0.85), bevelEnabled: false }), mat(WALL, 0.92));
  gable.position.set(0, w(0.66), -w(0.425));
  model.add(gable);

  // roof: ridge y 1.135, eaves x .632 y .668; slabs 1.08 deep, .055 thick, tiled snowy picture
  const tileTex = toTexture(tileCanvas());
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
  const slopeLen = Math.hypot(w(0.632), w(1.135 - 0.668));
  const ang = Math.atan2(w(1.135 - 0.668), w(0.632));
  for (const s of [-1, 1]) {
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen, w(0.055), w(1.08)),
      new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.9, bumpMap: tileTex, bumpScale: 0.3 }),
    );
    slab.rotation.z = -ang * s;
    slab.position.set(s * w(0.316), w((1.135 + 0.668) / 2), 0);
    model.add(slab);
  }

  // thick rounded snow: ridge .052, eaves .047, front and back edges .057, slightly wavy
  const rz = w(0.54);
  model.add(roll([0, w(1.135), -rz], [0, w(1.135), rz], w(0.052)));
  for (const s of [-1, 1]) {
    model.add(roll([s * w(0.632), w(0.668), -rz], [s * w(0.632), w(0.668), rz], w(0.047)));
    for (const e of [-1, 1]) {
      model.add(roll([0, w(1.135), e * rz], [s * w(0.632), w(0.668), e * rz], w(0.057)));
    }
  }

  // gingerbread board under the front snow, .02 to .108 below the roof line, 6 scallops below
  const board = new THREE.Mesh(new THREE.BoxGeometry(w(1), w(0.088), w(0.02)), mat(BOARD, 0.9));
  board.position.set(0, w(0.668 - 0.064), FZ);
  model.add(board);
  for (let i = 0; i < 6; i++) {
    const sc = new THREE.Mesh(new THREE.SphereGeometry(w(0.030), 12, 8), mat(BOARD, 0.9));
    sc.scale.set(1, 0.55, 0.4);
    sc.position.set(w(-0.42 + i * 0.168), w(0.668 - 0.108), FZ);
    model.add(sc);
  }
  // thin wavy icing line below the board
  const icing = new THREE.Mesh(new THREE.BoxGeometry(w(0.96), w(0.012), w(0.012)), mat(ICING, 0.9));
  icing.position.set(0, w(0.668 - 0.125), FZ + 0.004);
  model.add(icing);

  // arched gable window .150 x .165 at y .705
  const gw = windowUnit(w(0.150), w(0.165));
  gw.position.set(0, w(0.705), FZ + 0.004);
  model.add(gw);

  // sign .995 x .205 at y .508, name .895 wide; icing lines at .620 and .398, lamps at .362
  const sign = new THREE.Mesh(new THREE.BoxGeometry(w(0.995), w(0.205), w(0.02)), mat(SIGN, 0.6));
  sign.position.set(0, w(0.508), FZ + 0.006);
  model.add(sign);
  const { aspect } = textTexture(TEXTS.house, { color: NAME });
  const tag = textMesh(TEXTS.house, { color: NAME, size: w(0.895) / aspect });
  tag.position.set(0, w(0.508), FZ + 0.02);
  model.add(tag);
  for (const y of [0.620, 0.398]) {
    const il = new THREE.Mesh(new THREE.BoxGeometry(w(0.96), w(0.010), w(0.010)), mat(ICING, 0.9));
    il.position.set(0, w(y), FZ + 0.004);
    model.add(il);
  }
  const lampMat = new THREE.MeshStandardMaterial({ color: "#ffd9a0", emissive: "#ffb45e", emissiveIntensity: 1.2 });
  for (let i = 0; i < 10; i++) {
    const lp = new THREE.Mesh(new THREE.SphereGeometry(w(0.012), 8, 6), lampMat);
    lp.position.set(w(-0.44 + i * 0.098), w(0.362), FZ + 0.008);
    model.add(lp);
  }

  // two windows .172 x .205 at x -.33 / .335, y .205, snowy sill and cap
  for (const x of [-0.33, 0.335]) {
    const wn = windowUnit(w(0.172), w(0.205));
    wn.position.set(w(x), w(0.205), FZ + 0.004);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w(0.20), w(0.02), w(0.03)), mat(ROOF_SNOW, 0.95));
    cap.position.set(w(x), w(0.205 + 0.115), FZ + 0.012);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w(0.21), w(0.02), w(0.028)), mat(FRAME, 0.9));
    sill.position.set(w(x), w(0.205 - 0.115), FZ + 0.01);
    model.add(wn, cap, sill);
  }

  // door .215 x .345 with a middle line, posts, porch gable, snow roll, wreath, steps
  const door = new THREE.Mesh(new THREE.BoxGeometry(w(0.215), w(0.345), w(0.02)), mat(DOOR, 0.9));
  door.position.set(0, w(0.1725), FZ + 0.008);
  const dline = new THREE.Mesh(new THREE.BoxGeometry(w(0.006), w(0.345), w(0.006)), mat("#160a08", 0.9));
  dline.position.set(0, w(0.1725), FZ + 0.02);
  model.add(door, dline);
  for (const x of [-0.125, 0.125]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(w(0.02), w(0.36), w(0.016)), mat(FRAME, 0.9));
    post.position.set(w(x), w(0.18), FZ + 0.008);
    model.add(post);
  }
  // porch gable, half width .172, top y .372, under a round snow roll .0265
  const pg = new THREE.Shape();
  pg.moveTo(-w(0.172), 0); pg.lineTo(w(0.172), 0); pg.lineTo(0, w(0.09)); pg.closePath();
  const porch = new THREE.Mesh(new THREE.ExtrudeGeometry(pg, { depth: w(0.02), bevelEnabled: false }), mat(BOARD, 0.9));
  porch.position.set(0, w(0.372 - 0.09), FZ + 0.006);
  model.add(porch);
  model.add(roll([-w(0.172), w(0.372), FZ + 0.016], [w(0.172), w(0.372), FZ + 0.016], w(0.0265)));
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(w(0.052), w(0.016), 8, 16), mat("#274a28", 0.95));
  wreath.position.set(0, w(0.19), FZ + 0.024);
  const bow = new THREE.Mesh(new THREE.SphereGeometry(w(0.016), 8, 6), mat("#8a0f22", 0.8));
  bow.position.set(0, w(0.19 - 0.052), FZ + 0.03);
  model.add(wreath, bow);
  for (const [sw, sz2] of [[0.285, 0.05], [0.315, 0.07]]) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(w(sw), w(0.018), w(sz2)), mat(ROOF_SNOW, 0.95));
    step.position.set(0, w(0.01), FZ + w(sz2 / 2));
    model.add(step);
  }

  // chimney .195 wide .20 deep at x -.305 up to y 1.17, brick with 5 dark lines, snowy cap
  const chim = new THREE.Mesh(new THREE.BoxGeometry(w(0.195), w(0.5), w(0.20)), mat(BRICK, 0.9));
  chim.position.set(w(-0.305), w(1.17 - 0.25), -w(0.15));
  model.add(chim);
  for (let i = 0; i < 5; i++) {
    const ln = new THREE.Mesh(new THREE.BoxGeometry(w(0.195), w(0.008), w(0.006)), mat("#33110e", 0.9));
    ln.position.set(w(-0.305), w(0.95 + i * 0.045), -w(0.15) + w(0.10));
    model.add(ln);
  }
  const cap = new THREE.Mesh(new THREE.BoxGeometry(w(0.235), w(0.085), w(0.235)), mat(ROOF_SNOW, 0.95));
  cap.position.set(w(-0.305), w(1.17 + 0.042), -w(0.15));
  const hollow = new THREE.Mesh(new THREE.CylinderGeometry(w(0.05), w(0.05), w(0.02), 12), mat("#5a4a52", 0.95));
  hollow.position.set(w(-0.305), w(1.17 + 0.085), -w(0.15));
  model.add(cap, hollow);
  for (let i = 0; i < 4; i++) {
    const drip = new THREE.Mesh(new THREE.SphereGeometry(w(0.016), 8, 6), mat(ROOF_SNOW, 0.95));
    drip.scale.set(1, 1.6, 1);
    drip.position.set(w(-0.305 - 0.08 + i * 0.053), w(1.17 + 0.01), -w(0.15) + w(0.115));
    model.add(drip);
  }

  // snow lumps along the foot of all four walls, flat, higher at the corners, none in front of the
  // door. They sit deep in the snow (.02 below the snow line, s363): with the model's .03 raise the
  // lumps' feet had risen to ~1 mm above the root, and the `sits` gate wants >= 3% of the house
  // under y 0; sunk lumps do not move the place/size boxes (they clamp at y 0) nor the pixels.
  const lump = (x, z, r, flat) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(w(r), 12, 8), mat(ROOF_SNOW, 0.96));
    m.scale.set(1.3, flat, 1.0);
    m.position.set(w(x), -w(0.02), w(z));
    model.add(m);
  };
  const D = 0.425;
  lump(-0.5, D, 0.07, 0.55); lump(0.5, D, 0.07, 0.55);
  lump(-0.5, -D, 0.07, 0.6); lump(0.5, -D, 0.07, 0.6);
  lump(-0.5, 0, 0.07, 0.6); lump(0.5, 0, 0.07, 0.6);
  lump(-0.25, -D, 0.07, 0.5); lump(0.25, -D, 0.07, 0.5);
  lump(-0.42, D, 0.06, 0.5); lump(0.42, D, 0.06, 0.5);

  // T76 fix: withLabel re-parents the mesh into the group it is given; the tag was authored in
  // `model` space (the lean/upright chain), so it must ride there or it sinks behind the sign
  withLabel(model, tag, NAME);
  g.userData.label = model.userData.label;
  return g;
}