// T13/T15t: the gingerbread house. T15t rebuilt it against reference/objects/house.jpg and the
// recipe in tasks.md: the chimney at the LEFT (x13-31%) with snow on top; a thick snow layer over
// fish-scale tiles with the ridge at ~y3% and the eaves at ~y40-50%; white scalloped icing along
// the gable barge and under the sign; a round-arched gable window (x42-55 y29-45); the crimson
// sign over the whole front (x8-90 y46-61) with the name x17-86; two arched windows y68-87 with
// snow on their tops; the door x38-62 y64-100 with its own snowy gable and a wreath; white snow
// at the base only. Envelope kept near the stand-in's (~0.70 wide, ~0.76 tall) so place/size hold.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";

import { makeCanvas, toTexture } from "./canvas.js";
import { textMesh, textTexture } from "../text.js";

// T15t tones from the recipe and the reference. The film's light is strong: albedos here render
// ~2x lighter, so the walls are a deep red-brown (the original's wall reads #845548 lit and
// #52302c in the shade, the bottom band darker still), the sign a dark crimson, the windows a
// muted warm light (the original's panes read #a5756f at f444, not white).
const WALL = "#40282a";
const GABLE = "#3d2527";
const WALLD = "#281511"; // the shaded base band, y75-100% of the box
const SNOW = "#8f8498"; // T18f s216: the original's in-box snow reads warm shadow mauve
const BRICK = "#5a2c22";
const CRIMSON = "#3c1a16";
const LITW = "#b07850";
const TRIM = "#cfc4cc";

// fish-scale shingles in warm tan with a snow dusting, for the roof slopes
function tileCanvas() {
  const c = makeCanvas(256, 256);
  const g = c.getContext("2d");
  // T18f s216: the roof tiles stay mostly brown (the alike house cells at 444 are warm mauve
  // #86717d, the old pale #c6bfcc base rendered a lit white slope #dacfd2)
  g.fillStyle = "#8f7f7b";
  g.fillRect(0, 0, 256, 256);
  const row = 32, col = 42;
  for (let r = 0; r < 9; r++) {
    const y = r * row;
    for (let i = -1; i < 7; i++) {
      const x = i * col + (r % 2 ? col / 2 : 0);
      g.beginPath();
      g.arc(x + col / 2, y + row, col / 2, Math.PI, 0);
      g.closePath();
      g.fillStyle = r % 2 ? "#9a7a72" : "#8a6a62";
      g.fill();
      g.strokeStyle = "rgba(200,192,204,0.55)";
      g.lineWidth = 4;
      g.stroke();
      g.beginPath();
      g.arc(x + col / 2, y + row, col / 2 - 5, Math.PI * 1.15, Math.PI * 1.85);
      g.strokeStyle = "rgba(226,220,230,0.5)";
      g.lineWidth = 3;
      g.stroke();
    }
  }
  // snow dusting: a few soft patches, the original's tiles stay mostly brown
  for (const [x, y, r] of [[40, 30, 26], [150, 16, 30], [220, 60, 22]]) {
    const rg = g.createRadialGradient(x, y, 2, x, y, r);
    rg.addColorStop(0, "rgba(226,220,230,0.5)");
    rg.addColorStop(0.7, "rgba(226,220,230,0.25)");
    rg.addColorStop(1, "rgba(236,231,239,0)");
    g.fillStyle = rg;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

// a strip of white scallops (the gingerbread icing): a thin band at the top with half-circle
// bumps hanging from it, transparent below - the reference's icing hangs off every edge
function scallopCanvas(n = 8) {
  const c = makeCanvas(256, 40);
  const g = c.getContext("2d");
  g.clearRect(0, 0, 256, 40);
  g.fillStyle = "#d9d0da";
  const w = 256 / n;
  g.fillRect(0, 0, 256, 6);
  for (let i = 0; i < n; i++) {
    g.beginPath();
    g.arc(i * w + w / 2, 5, w / 2 - 1, 0, Math.PI);
    g.closePath();
    g.fill();
  }
  return c;
}

function scallopStrip(n, len, hgt) {
  const t = toTexture(scallopCanvas(n));
  t.wrapS = THREE.RepeatWrapping;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(len, hgt),
    new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.45, color: "#b6abb6", roughness: 0.9, side: THREE.DoubleSide }),
  );
  return m;
}

function litWindow(w, h) {
  const g = new THREE.Group();
  // arched pane: rectangle with a half circle on top
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, -h / 2);
  shape.lineTo(w / 2, -h / 2);
  shape.lineTo(w / 2, h / 2 - w / 2);
  shape.absarc(0, h / 2 - w / 2, w / 2, 0, Math.PI, false);
  shape.lineTo(-w / 2, -h / 2);
  const frame = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(shape.getPoints(24).map(p => p.clone().multiplyScalar(1.16))), 24), mat(TRIM, 0.9));
  frame.position.z = 0.004;
  const pane = new THREE.Mesh(new THREE.ShapeGeometry(shape, 24),
    new THREE.MeshStandardMaterial({ color: LITW, emissive: "#a05820", emissiveIntensity: 0.3 }));
  pane.position.z = 0.008;
  const mv = new THREE.Mesh(new THREE.BoxGeometry(0.007, h, 0.006), mat(TRIM, 0.9));
  mv.position.z = 0.012;
  const mh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.007, 0.006), mat(TRIM, 0.9));
  mh.position.z = 0.012;
  mh.position.y = 0.01;
  g.add(frame, pane, mv, mh);
  return g;
}

function FZ0() { return 0.235; }

export function makeHouse() {
  const g = new THREE.Group();
  const FZ = 0.22; // front wall z

  // walls: a little wider than before (the original reads wider against its height); the lower
  // band (y75-100% of the box) is a darker box, the original's shaded wall base
  const walls = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.40, 0.44), mat(WALL, 0.92));
  walls.position.y = 0.20;
  g.add(walls);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.545, 0.16, 0.445), mat(WALLD, 0.92));
  base.position.y = 0.08;
  g.add(base);
  // T15t s200: a dark foundation apron in front of the base - the original's box bottom is a
  // dark brown band, my sunlit ground in front of the wall read as a bright tan stripe
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.13, 0.02), mat("#241412", 0.92));
  apron.position.set(0, 0.065, FZ0());
  g.add(apron);

  // gable prism, ridge at y 0.70
  const tri = new THREE.Shape();
  tri.moveTo(-0.27, 0); tri.lineTo(0.27, 0); tri.lineTo(0, 0.30); tri.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(tri, { depth: 0.44, bevelEnabled: false });
  const gable = new THREE.Mesh(gableGeo, mat(GABLE, 0.92));
  gable.position.set(0, 0.40, -0.22);
  g.add(gable);

  // roof: fish-scale tiles with snow bands near the ridge and along the eaves
  const tileTex = toTexture(tileCanvas());
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
  tileTex.repeat.set(1.6, 1);
  const slopeLen = 0.42;
  const ang0 = Math.atan2(0.26, 0.30);
  for (const s of [-1, 1]) {
    const ang = ang0 * s;
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen, 0.024, 0.56),
      new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.9, bumpMap: tileTex, bumpScale: 0.4 }),
    );
    slab.rotation.z = -ang;
    slab.position.set(s * 0.15, 0.575, 0);
    g.add(slab);
    // the white lip along the eave, narrower than before (the original's eave snow is a thin line)
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.022, 0.56), mat(SNOW, 0.95));
    lip.rotation.z = -ang;
    lip.position.set(s * 0.315, 0.425, 0);
    g.add(lip);
  }
  // ridge cap
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.58), mat(SNOW, 0.95));
  ridge.position.set(0, 0.70, 0);
  g.add(ridge);

  // front gable barge: scalloped icing along the two sloped edges, lying ON the slope
  // (ridge (0,0.70) to eave (+-0.27,0.40): length 0.40, angle 0.84 rad)
  for (const s of [-1, 1]) {
    const row = scallopStrip(7, 0.40, 0.06);
    row.position.set(s * 0.135, 0.55, FZ + 0.006);
    row.rotation.z = s * -0.84;
    g.add(row);
  }

  // brick chimney with a snow cap, on the LEFT slope towards the back
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.18, 0.10), mat(BRICK, 0.9));
  chim.position.set(-0.15, 0.61, -0.08);
  const chimSnow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.12), mat(SNOW, 0.95));
  chimSnow.position.set(-0.15, 0.715, -0.08);
  g.add(chim, chimSnow);

  // gable arched window (x42-55 y29-45 of the box)
  const gw = litWindow(0.07, 0.09);
  gw.position.set(0, 0.475, FZ + 0.005);
  g.add(gw);

  // two front windows flanking the door (y68-87), arched, with snow on their tops
  for (const s of [-1, 1]) {
    const w = litWindow(0.10, 0.13);
    w.position.set(s * 0.17, 0.17, FZ + 0.005);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.03), mat(SNOW, 0.95));
    cap.position.set(s * 0.17, 0.245, FZ + 0.012);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.018, 0.028), mat(TRIM, 0.9));
    sill.position.set(s * 0.17, 0.098, FZ + 0.01);
    g.add(w, cap, sill);
  }

  // door (x38-62 y64-100): dark brown, white posts, its own snowy gable, a wreath
  const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.26, 0.014), mat(TRIM, 0.9));
  trimL.position.set(-0.075, 0.13, FZ + 0.006);
  const trimR = trimL.clone();
  trimR.position.x = 0.075;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.25, 0.02), mat("#38201a", 0.9));
  door.position.set(0, 0.125, FZ + 0.01);
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.013, 8, 16), mat("#274a28", 0.95));
  wreath.position.set(0, 0.15, FZ + 0.026);
  const canopy = scallopStrip(5, 0.20, 0.07);
  canopy.position.set(0, 0.27, FZ + 0.014);
  const canopySnow = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.022, 0.05), mat(SNOW, 0.95));
  canopySnow.position.set(0, 0.30, FZ + 0.014);
  const step = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.016, 0.04), mat(SNOW, 0.95));
  step.position.set(0, 0.008, FZ + 0.028);
  g.add(trimL, trimR, door, wreath, canopy, canopySnow, step);

  // crimson sign over the whole front (x8-90 y46-61) with scalloped icing above and below
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.115, 0.02), mat(CRIMSON, 0.6));
  sign.position.set(0, 0.35, FZ + 0.01);
  g.add(sign);
  const icingTop = scallopStrip(10, 0.46, 0.05);
  icingTop.position.set(0, 0.415, FZ + 0.016);
  icingTop.rotation.z = Math.PI;
  const icingBot = scallopStrip(10, 0.46, 0.05);
  icingBot.position.set(0, 0.288, FZ + 0.016);
  g.add(icingTop, icingBot);
  // the name: width fitted to x17-86 of the box (~0.37 world), height from the font
  const { aspect } = textTexture(TEXTS.house, { color: "#ffe9c4" });
  const tag = textMesh(TEXTS.house, { color: "#ffe9c4", size: 0.37 / aspect });
  tag.position.set(0, 0.35, FZ + 0.026);

  // white snow at the base: a thin skirt at the corners only - the original's box bottom is the
  // brown wall/door, the snow sits at the extreme edges and low (the centre of the bottom band
  // stays brown for the alike gate)
  const mound = (x, z, r) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), mat(SNOW, 0.96));
    m.scale.set(1.5, 0.20, 1.0);
    m.position.set(x, -0.014, z);
    g.add(m);
  };
  mound(-0.28, 0.16, 0.06); mound(0.28, 0.16, 0.06); mound(-0.28, -0.18, 0.05); mound(0.28, -0.18, 0.05);

  return withLabel(g, tag, "#ffe9c4");
}