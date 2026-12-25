// T13: the gingerbread house - brown walls with white icing scallops, a snowy tiled roof, a
// brick chimney with snow, warm lit windows, a door with a small wreath and a crimson sign
// carrying "Qwen4-35B-A3B" in glowing warm white. Envelope ~0.56 wide, ~0.78 tall like the
// stand-in so the place/size gates do not move.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { makeCanvas, toTexture } from "./canvas.js";
import { textMesh } from "../text.js";

// T15d: albedo retune (things gate): the house read too light
const WALL = "#5a3a36";
const GABLE = "#523430";
const ROOF = "#6b4a3c";
const SNOW = "#a396a0";
const BRICK = "#572925";
const CRIMSON = "#3f0a25";
const LITW = "#ffd27a";

function litWindow(w, h) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.012), mat("#c3bec7", 0.9));
  const pane = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ color: LITW, emissive: "#ffb340", emissiveIntensity: 1.4, toneMapped: false }),
  );
  pane.position.z = 0.008;
  const mv = new THREE.Mesh(new THREE.BoxGeometry(0.008, h, 0.006), mat("#c3bec7", 0.9));
  mv.position.z = 0.012;
  const mh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.008, 0.006), mat("#c3bec7", 0.9));
  mh.position.z = 0.012;
  g.add(frame, pane, mv, mh);
  return g;
}

// a row of small white spheres used for the icing scallops along an edge
function scallopRow(n, len, r, color = SNOW) {
  const g = new THREE.Group();
  const m = mat(color, 0.9);
  const geo = new THREE.SphereGeometry(r, 8, 6);
  for (let i = 0; i < n; i++) {
    const s = new THREE.Mesh(geo, m);
    s.position.x = -len / 2 + (i + 0.5) * (len / n);
    s.scale.set(1, 0.7, 1);
    g.add(s);
  }
  return g;
}

export function makeHouse() {
  const g = new THREE.Group();
  const FZ = 0.22; // front wall z

  // walls
  const walls = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.44), mat(WALL, 0.92));
  walls.position.y = 0.18;
  g.add(walls);

  // gable prism (attic wall) front and back, ridge at y 0.60
  const tri = new THREE.Shape();
  tri.moveTo(-0.25, 0); tri.lineTo(0.25, 0); tri.lineTo(0, 0.22); tri.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(tri, { depth: 0.44, bevelEnabled: false });
  const gable = new THREE.Mesh(gableGeo, mat(GABLE, 0.92));
  gable.position.set(0, 0.36, -0.22);
  g.add(gable);

  // roof: two sloped slabs with a snow layer and a tile bump, ridge along z
  const tileC = makeCanvas(128, 128);
  {
    const c = tileC.getContext("2d");
    c.fillStyle = ROOF; c.fillRect(0, 0, 128, 128);
    c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 2;
    for (let y = 0; y < 128; y += 16) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(128, y); c.stroke();
      for (let x = (y / 16) % 2 ? 8 : 0; x < 128; x += 16) {
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke();
      }
    }
  }
  const tileTex = toTexture(tileC);
  const slopeLen = 0.36;
  const ang0 = Math.atan2(0.18, 0.29);
  for (const s of [-1, 1]) {
    const ang = ang0 * s;
    // the tiled slope itself (brown shingles showing, thin)
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen, 0.022, 0.52),
      new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.9, bumpMap: tileTex, bumpScale: 0.5 }),
    );
    slab.rotation.z = -ang;
    slab.position.set(s * 0.145, 0.49, 0);
    g.add(slab);
    // snow lying on the upper slope towards the ridge (tiles stay visible below)
    const snow = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.024, 0.52), mat(SNOW, 0.95));
    snow.rotation.z = -ang;
    snow.position.set(s * 0.075, 0.545, 0);
    g.add(snow);
    // a white lip along the eave and icing scallops below it
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.022, 0.52), mat(SNOW, 0.95));
    lip.rotation.z = -ang;
    lip.position.set(s * 0.29, 0.405, 0);
    g.add(lip);
    const sc = scallopRow(9, 0.5, 0.02);
    sc.rotation.y = Math.PI / 2;
    sc.position.set(s * 0.30, 0.385, 0);
    g.add(sc);
  }
  // ridge cap
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.54), mat(SNOW, 0.95));
  ridge.position.set(0, 0.585, 0);
  g.add(ridge);

  // front gable barge scallops (the two sloped icing edges of the front triangle)
  for (const s of [-1, 1]) {
    const row = scallopRow(7, 0.30, 0.02);
    row.position.set(s * 0.13, 0.475, FZ + 0.005);
    row.rotation.z = s * -0.60;
    g.add(row);
  }

  // brick chimney with a snow cap, on the right slope towards the back
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.20, 0.09), mat(BRICK, 0.9));
  chim.position.set(0.13, 0.60, -0.10);
  const chimSnow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.11), mat(SNOW, 0.95));
  chimSnow.position.set(0.13, 0.71, -0.10);
  g.add(chim, chimSnow);

  // gable arched window
  const gw = litWindow(0.08, 0.10);
  gw.position.set(0, 0.45, FZ + 0.005);
  const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.012, 12, 1, false, 0, Math.PI), mat("#c3bec7", 0.9));
  arch.rotation.x = Math.PI / 2; arch.rotation.z = Math.PI / 2;
  arch.position.set(0, 0.50, FZ + 0.005);
  g.add(gw, arch);

  // two front windows flanking the door, with sills
  for (const s of [-1, 1]) {
    const w = litWindow(0.09, 0.11);
    w.position.set(s * 0.155, 0.16, FZ + 0.005);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.02, 0.03), mat("#c3bec7", 0.9));
    sill.position.set(s * 0.155, 0.095, FZ + 0.01);
    g.add(w, sill);
  }

  // door with white trim, a small wreath and a scalloped canopy
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.21, 0.012), mat("#c3bec7", 0.9));
  trim.position.set(0, 0.115, FZ + 0.004);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.02), mat("#573020", 0.9));
  door.position.set(0, 0.10, FZ + 0.01);
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.012, 8, 16), mat("#316032", 0.95));
  wreath.position.set(0, 0.12, FZ + 0.024);
  const canopy = scallopRow(6, 0.16, 0.018);
  canopy.position.set(0, 0.225, FZ + 0.012);
  g.add(trim, door, wreath, canopy);

  // crimson sign with the lit name
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.10, 0.02), mat(CRIMSON, 0.6));
  sign.position.set(0, 0.28, FZ + 0.01);
  g.add(sign);
  const tag = textMesh(TEXTS.house, { color: "#ffe9c4", size: 0.062 });
  tag.position.set(0, 0.28, FZ + 0.025);

  // snow mounds at the base
  const mound = (x, z, r) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), mat(SNOW, 0.96));
    m.scale.set(1.3, 0.4, 1.1);
    m.position.set(x, 0.01, z);
    g.add(m);
  };
  mound(-0.20, 0.20, 0.09); mound(0.20, 0.18, 0.08); mound(0.0, 0.24, 0.10); mound(-0.1, -0.2, 0.08);

  return withLabel(g, tag, "#ffe9c4");
}
