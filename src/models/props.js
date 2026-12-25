// Colour stand-ins for the things that do not have a model file yet (T13: beanie, house,
// banners) and the shared helpers (mat, withLabel) the model files use. The stocking, bell and
// wreath models live in stocking.js / bell.js / wreath.js (T12).
import * as THREE from "three";
import { textMesh } from "../text.js";
import { TEXTS } from "../labels.js";

export const mat = (color, rough = 0.8, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
const LIT = "#fff6dc";

export function withLabel(group, mesh, unlit) {
  group.add(mesh);
  mesh.material.color.set(unlit); // the stage never runs applyGlow: start at the unlit look
  group.userData.label = { mat: mesh.material, unlit: new THREE.Color(unlit), lit: new THREE.Color(LIT) };
  return group;
}

export function makeBeanie() {
  const g = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), mat("#b31237", 0.95));
  crown.scale.set(1, 0.85, 1); crown.position.y = 0.34;
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 10, 24), mat("#f4f2ee", 0.95));
  brim.rotation.x = Math.PI / 2; brim.position.y = 0.13;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mat("#f4f2ee", 0.95));
  pom.position.y = 0.68;
  g.add(crown, brim, pom);
  const tag = textMesh(TEXTS.beanie, { color: "#4a2c1a", size: 0.12 });
  tag.position.set(0, 0.34, 0.3);
  return withLabel(g, tag, "#4a2c1a");
}

export function makeHouse() {
  const g = new THREE.Group();
  const walls = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.5), mat("#8a5a3a", 0.9));
  walls.position.y = 0.21;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.47, 0.34, 4), mat("#f4f2ee", 0.95));
  roof.rotation.y = Math.PI / 4; roof.position.y = 0.58;
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.1), mat("#7a4632", 0.9));
  chimney.position.set(0.17, 0.68, 0);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.12), new THREE.MeshStandardMaterial({ color: "#ffd27a", emissive: "#ffb340", emissiveIntensity: 1.2, toneMapped: false }));
  win.position.set(-0.1, 0.2, 0.225);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.03), mat("#a5123c", 0.6));
  sign.position.set(0.02, 0.32, 0.23);
  g.add(walls, roof, chimney, win, sign);
  const tag = textMesh(TEXTS.house, { color: "#ffe9c4", size: 0.07 });
  tag.position.set(0.02, 0.32, 0.25);
  return withLabel(g, tag, "#ffe9c4");
}

// The measured object is the cloth alone (contract); the posts are a separate group the shots
// place with it (see main.js extras), so they never enter the measured box.
export function makeBanner(year) {
  const g = new THREE.Group();
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.81, 0.42, 0.04), mat("#a5123c", 0.7));
  cloth.position.y = 1.36;
  g.add(cloth);
  const digits = textMesh(String(year), { color: "#e4b62c", size: 0.3 });
  digits.position.set(0, 1.36, 0.03);
  // T03d2: per-shot scale of the cloth alone, about its own centre, so the measured box centre
  // (the cloth) does not move when a shot reads the banner big or small
  g.userData.clothParts = [cloth, digits];
  return withLabel(g, digits, "#e4b62c");
}

export function makeBannerPosts() {
  const g = new THREE.Group();
  const wood = mat("#7a5a3a", 0.9);
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.75, 10), wood);
    post.position.set(s * 0.95, 0.875, 0);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat("#d8a018", 0.35, 0.7));
    ball.position.set(s * 0.95, 1.8, 0);
    g.add(post, ball);
  }
  return g;
}

// T06: the tree moved to src/models/tree.js (snow-laden spruce, instanced).