// Colour stand-ins for the eight things, the two banners and a tree: right rough sizes
// (the rider is 1.0), right base colours, a text plane whose material the glow schedule drives.
// T11 to T13 replace these with the real models, one file per thing.
import * as THREE from "three";
import { textMesh } from "../text.js";
import { TEXTS } from "../labels.js";

const mat = (color, rough = 0.8, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
const LIT = "#fff6dc";

function withLabel(group, mesh, unlit) {
  group.add(mesh);
  group.userData.label = { mat: mesh.material, unlit: new THREE.Color(unlit), lit: new THREE.Color(LIT) };
  return group;
}

export function makeGift() {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.5), mat("#d9c49a", 0.7));
  box.position.y = 0.2;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 0.54), mat("#e2cfa6", 0.7));
  lid.position.y = 0.45;
  const ribbon = mat("#a5123c", 0.5);
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.52, 0.56), ribbon);
  r1.position.y = 0.26;
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.09), ribbon);
  r2.position.y = 0.26;
  const bow = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), ribbon);
  bow.position.y = 0.55;
  g.add(box, lid, r1, r2, bow);
  const tag = textMesh(TEXTS.gift, { color: "#8a1030", size: 0.13 });
  tag.position.set(0, 0.24, 0.29);
  return withLabel(g, tag, "#8a1030");
}

export function makeSnowman() {
  const g = new THREE.Group();
  const snow = mat("#f4f2ee", 0.95);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), snow); b.position.y = 0.22;
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), snow); m.position.y = 0.55;
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), snow); h.position.y = 0.82;
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.22, 16), mat("#a5123c", 0.9)); hat.position.y = 1.02;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.14, 10), mat("#e07020", 0.7));
  nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.82, 0.16);
  g.add(b, m, h, hat, nose);
  const tag = textMesh(TEXTS.snowman, { color: "#d8a018", size: 0.11 });
  tag.position.set(0, 0.55, 0.19);
  return withLabel(g, tag, "#d8a018");
}

export function makeBauble() {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 18), mat("#a5123c", 0.25));
  ball.position.y = 0.45;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.05, 10, 32), mat("#2e6b3f", 0.4));
  band.rotation.x = Math.PI / 2; band.position.y = 0.45;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.1, 12), mat("#d8a018", 0.35, 0.7));
  cap.position.y = 0.92;
  g.add(ball, band, cap);
  const tag = textMesh(TEXTS.bauble, { color: "#d8a018", size: 0.14 });
  tag.position.set(0, 0.45, 0.46);
  return withLabel(g, tag, "#d8a018");
}

export function makeStocking() {
  const g = new THREE.Group();
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.5, 16), mat("#a5123c", 0.9));
  leg.position.y = 0.3;
  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), mat("#a5123c", 0.9));
  foot.scale.set(1, 0.8, 1.4); foot.position.set(0, 0.1, 0.1);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.16, 16), mat("#f4f2ee", 0.95));
  cuff.position.y = 0.62;
  g.add(leg, foot, cuff);
  const tag = textMesh(TEXTS.stocking, { color: "#8a1030", size: 0.1 });
  tag.position.set(0, 0.62, 0.2);
  return withLabel(g, tag, "#8a1030");
}

export function makeBell() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.42, 20), mat("#d8a018", 0.35, 0.7));
  body.position.y = 0.5;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.05, 10, 24), mat("#e4b62c", 0.35, 0.7));
  lip.rotation.x = Math.PI / 2; lip.position.y = 0.3;
  const bow = mat("#7a1024", 0.6);
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), bow); b1.position.set(-0.1, 0.78, 0);
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), bow); b2.position.set(0.1, 0.78, 0);
  g.add(body, lip, b1, b2);
  const tag = textMesh(TEXTS.bell, { color: "#8a1030", size: 0.1 });
  tag.position.set(0, 0.42, 0.3);
  return withLabel(g, tag, "#8a1030");
}

export function makeWreath() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 12, 28), mat("#2e6b3f", 0.95));
  ring.position.y = 0.42;
  g.add(ring);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.6;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), mat("#d8a018", 0.35, 0.7));
    ball.position.set(Math.cos(a) * 0.3, 0.42 + Math.sin(a) * 0.3, 0.08);
    g.add(ball);
  }
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.04), mat("#a5123c", 0.7));
  ribbon.position.set(0, 0.42, 0.1);
  g.add(ribbon);
  const tag = textMesh(TEXTS.wreath, { color: "#d8a018", size: 0.09 });
  tag.position.set(0, 0.42, 0.14);
  return withLabel(g, tag, "#d8a018");
}

export function makeBeanie() {
  const g = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 14), mat("#b31237", 0.95));
  crown.scale.set(1, 0.85, 1); crown.position.y = 0.3;
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.07, 10, 24), mat("#f4f2ee", 0.95));
  brim.rotation.x = Math.PI / 2; brim.position.y = 0.12;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), mat("#f4f2ee", 0.95));
  pom.position.y = 0.62;
  g.add(crown, brim, pom);
  const tag = textMesh(TEXTS.beanie, { color: "#4a2c1a", size: 0.11 });
  tag.position.set(0, 0.3, 0.28);
  return withLabel(g, tag, "#4a2c1a");
}

export function makeHouse() {
  const g = new THREE.Group();
  const walls = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.38, 0.44), mat("#8a5a3a", 0.9));
  walls.position.y = 0.19;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.3, 4), mat("#f4f2ee", 0.95));
  roof.rotation.y = Math.PI / 4; roof.position.y = 0.52;
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.18, 0.09), mat("#7a4632", 0.9));
  chimney.position.set(0.15, 0.6, 0);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.12), new THREE.MeshStandardMaterial({ color: "#ffd27a", emissive: "#ffb340", emissiveIntensity: 1.2, toneMapped: false }));
  win.position.set(-0.1, 0.2, 0.225);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.03), mat("#a5123c", 0.6));
  sign.position.set(0.02, 0.32, 0.23);
  g.add(walls, roof, chimney, win, sign);
  const tag = textMesh(TEXTS.house, { color: "#ffe9c4", size: 0.07 });
  tag.position.set(0.02, 0.32, 0.25);
  return withLabel(g, tag, "#ffe9c4");
}

export function makeBanner(year) {
  const g = new THREE.Group();
  const wood = mat("#7a5a3a", 0.9);
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.5, 10), wood);
    post.position.set(s * 0.95, 0.75, 0);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat("#d8a018", 0.35, 0.7));
    ball.position.set(s * 0.95, 1.55, 0);
    g.add(post, ball);
  }
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.5, 0.04), mat("#a5123c", 0.7));
  cloth.position.y = 1.05;
  g.add(cloth);
  const digits = textMesh(String(year), { color: "#e4b62c", size: 0.34 });
  digits.position.set(0, 1.05, 0.03);
  return withLabel(g, digits, "#e4b62c");
}

export function makeTree() {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.5, 8), mat("#6a4630", 0.95));
  trunk.position.y = 0.25;
  g.add(trunk);
  const fir = mat("#2e5b3f", 0.95);
  for (const [r, h, y] of [[0.55, 0.8, 0.7], [0.42, 0.7, 1.2], [0.28, 0.6, 1.65]]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 12), fir);
    cone.position.y = y;
    g.add(cone);
  }
  return g;
}