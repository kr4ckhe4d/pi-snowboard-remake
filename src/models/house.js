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
const TILE = "#5f3d31";
const TILE_MID = "#77523e";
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

// the roof slope picture: 8 rows of 6 and 5 oval brown tiles on white, a lighter middle.
// s365 round 2: the original's slope is BROWN-DOMINANT - scalloped shingles nearly touching with
// only thin white seams between them - and isolated ovals on white (however big) read as dots on
// snow. So brown is the base and the white is drawn as the seams: a wavy line between the rows
// and a dash between the columns of each row (staggered), plus a lighter middle per tile. The
// rows STACK ALONG THE SLOPE: the slab's u runs ridge-to-eave, so rows vary in the canvas x and
// the shingles run along the eave (canvas y).
function tileCanvas() {
  const c = makeCanvas(256, 256);
  const g = c.getContext("2d");
  g.fillStyle = TILE;
  g.fillRect(0, 0, 256, 256);
  const rows = 8;
  const cr = 256 / rows;
  g.strokeStyle = "#ffffff";
  g.lineCap = "round";
  // seams between the rows: wavy lines at x = r * cr
  g.lineWidth = cr * 0.13;
  for (let r = 1; r < rows; r++) {
    g.beginPath();
    for (let y = 0; y <= 256; y += 8) {
      const x = r * cr + Math.sin(y * 0.11 + r * 1.7) * cr * 0.09;
      if (y === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
  for (let r = 0; r < rows; r++) {
    const cols = r % 2 === 0 ? 6 : 5;
    const cc = 256 / cols;
    // seams between the columns of this row: staggered dashes
    g.lineWidth = cc * 0.11;
    for (let i = 1; i < cols; i++) {
      const y = (i * cc + (r % 2 ? cc / 2 : 0)) % 256;
      g.beginPath();
      g.moveTo(r * cr + cr * 0.10, y);
      g.lineTo((r + 1) * cr - cr * 0.10, y);
      g.stroke();
    }
    // a lighter middle per tile
    for (let i = 0; i < cols; i++) {
      const y = i * cc + cc / 2 + (r % 2 ? cc / 2 : 0);
      g.save();
      g.translate(r * cr + cr / 2, y % 256);
      g.beginPath();
      g.ellipse(0, 0, cr * 0.28, cc * 0.26, 0, 0, 7);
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
    new THREE.MeshStandardMaterial({ color: PANE, emissive: "#c89a58", emissiveIntensity: 0.30 }));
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
      new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.9, bumpMap: tileTex, bumpScale: 0.10 }),
    );
    slab.rotation.z = -ang * s;
    slab.position.set(s * w(0.316), w((1.135 + 0.668) / 2), 0);
    model.add(slab);
  }

  // thick rounded snow: ridge .052, eaves .047, front and back edges .057, slightly wavy
  // s365: the original's rolls read fatter than the task's radii at 3x (a plump tube with drips,
  // not a slim band), so they are a third over
  const rz = w(0.54);
  model.add(roll([0, w(1.135), -rz], [0, w(1.135), rz], w(0.068)));
  for (const s of [-1, 1]) {
    model.add(roll([s * w(0.632), w(0.668), -rz], [s * w(0.632), w(0.668), rz], w(0.060)));
    for (const e of [-1, 1]) {
      model.add(roll([0, w(1.135), e * rz], [s * w(0.632), w(0.668), e * rz], w(0.072)));
    }
  }

  // gingerbread board on the wall under the front snow: a band .02 to .108 BELOW THE ROOF LINE
  // (the gable slope, both sides - s365: the original's trim runs down the slope under each barge
  // roll, it is not a horizontal board), its lower edge in 6 scallops of .030 a side, and a thin
  // icing line below. The old horizontal board sat behind the sign and the gable window and read
  // as nothing.
  const angR = Math.atan2(w(1.135 - 0.668), w(0.632));
  for (const s of [-1, 1]) {
    const dx = s * 0.632, dy = 0.668 - 1.135;
    const L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;            // along the slope, ridge to eave
    const nx = -s * 0.467 / L, ny = -0.632 / L; // into the wall, square to the slope
    const mx = dx / 2, my = (1.135 + 0.668) / 2;
    const off = 0.064;
    const band = new THREE.Mesh(new THREE.BoxGeometry(w(L), w(0.088), w(0.02)), mat(BOARD, 0.9));
    band.rotation.z = s === 1 ? -angR : angR;
    band.position.set(w(mx + nx * off), w(my + ny * off), FZ);
    model.add(band);
    for (let i = 0; i < 6; i++) {
      const t = (-0.5 + (i + 0.5) / 6) * L * 0.96;
      const sc = new THREE.Mesh(new THREE.SphereGeometry(w(0.030), 12, 8), mat(BOARD, 0.9));
      sc.scale.set(1, 1, 0.4);
      sc.position.set(w(mx + ux * t + nx * (off + 0.044)), w(my + uy * t + ny * (off + 0.044)), FZ);
      model.add(sc);
    }
    const ic = new THREE.Mesh(new THREE.BoxGeometry(w(L * 0.96), w(0.012), w(0.012)), mat(ICING, 0.9));
    ic.rotation.z = s === 1 ? -angR : angR;
    ic.position.set(w(mx + nx * (off + 0.058)), w(my + ny * (off + 0.058)), FZ + 0.004);
    model.add(ic);
  }

  // arched gable window .150 x .165 at y .705
  const gw = windowUnit(w(0.150), w(0.165));
  gw.position.set(0, w(0.705), FZ + 0.004);
  model.add(gw);

  // sign .995 x .205 at y .508, name .895 wide; icing lines at .620 and .398, lamps at .362
  const sign = new THREE.Mesh(new THREE.BoxGeometry(w(0.995), w(0.205), w(0.02)), mat(SIGN, 0.6));
  // s365: the sign's own luminance is ~0.006, so shadeFill's k = .035/lum clamps the albedo cut
  // to 1 and the plate rendered as a flat bright crimson emissive; a small fillT keeps it the
  // original's dark maroon in shade and lit
  sign.material.userData.fillT = 0.012;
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
  door.material.userData.fillT = 0.010; // s365: same albedo-zero fill as the sign, the door read mid-brown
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
  bow.position.set(0, w(0.19 + 0.052), FZ + 0.03); // s362/s365: the bow rides the wreath's TOP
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
  // T84: ONE continuous soft skirt round the foot. The nine discrete lumps read as cotton
  // balls at 3x (out/t79 c79-0444): gaps of dark wall between them and a separate round
  // silhouette each. The s384 overlapping chain removed the balls but its 0.42 caps cut the
  // sits share to ~2.9% (the gate wants >= 3% at 450/454/455/459). So: a dense chain of
  // overlapping spheres along each wall (spacing under half a diameter, so the union has no
  // gaps and reads as one mass with a soft wavy top like the reference's) plus higher, rounder
  // corner mounds that also carry the vertex share under y 0 with room to spare (measured ~6%,
  // gate 3%); the front chain stops at the door posts as before. Sinks stay at the s363 .02
  // except the mounds' .028 - sunk geometry moves neither the place/size boxes (clamped at
  // y 0) nor the ring's foot outline (the quarter cut stays on the walls).
  const lump = (x, z, r, flat, sx, sz, sink = 0.02) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(w(r), 16, 10), mat(ROOF_SNOW, 0.96));
    m.scale.set(sx, flat, sz);
    m.position.set(w(x), -w(sink), w(z));
    model.add(m);
  };
  const D = 0.425;
  // fewer and wider spheres than the first s388 pass: at 0.075/spacing .06 the chain still read
  // as a row of little feet at f435; bigger caps overlap into one soft mass with long waves
  const chainX = (z, x0, x1, n) => {
    for (let i = 0; i < n; i++) lump(x0 + (x1 - x0) * i / (n - 1), z, 0.095, 0.65, 1.25, 0.65);
  };
  const chainZ = (x, z0, z1, n) => {
    for (let i = 0; i < n; i++) lump(x, z0 + (z1 - z0) * i / (n - 1), 0.095, 0.65, 0.65, 1.25);
  };
  // the front chain reaches the door posts: the steps cover the joint, and the original's skirt
  // runs unbroken to the door (s388 4x crop: a gap there left the door-step wedge bare)
  chainX(D, -0.5, -0.14, 3); chainX(D, 0.14, 0.5, 3);
  chainX(-D, -0.5, 0.5, 7);
  chainZ(-0.5, -0.425, 0.425, 7); chainZ(0.5, -0.425, 0.425, 7);
  // corner mounds: a modest bulge a touch above the band (s388 first pass at r .09/flat .85 read
  // as two white wings at the sides at 4x); still carries the sits share (bottom ~-0.045)
  for (const cx of [-0.5, 0.5]) for (const cz of [-D, D]) lump(cx, cz, 0.085, 0.9, 1.05, 1.05, 0.028);

  // T76 fix: withLabel re-parents the mesh into the group it is given; the tag was authored in
  // `model` space (the lean/upright chain), so it must ride there or it sinks behind the sign
  // T99d: the lit sign is (1.33 .98 .45) in linear light handed to withLabel, before applyGlow's
  // factor 1 + 1.4 g
  withLabel(model, tag, NAME, new THREE.Color().setRGB(1.33, 0.98, 0.45));
  g.userData.label = model.userData.label;
  return g;
}