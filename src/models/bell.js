// T12: the bell - a polished brass bell (a mirror, not matt clay) with a word band, a deep-crimson
// bow and two big holly leaves on top. T30: the body is turned through a smooth curve (not a
// cone), the brass is metalness 1 with a painted equirectangular envMap so it reads as polished
// metal, and the orange folds are gone. Envelope ~0.68 x 0.88 world.
import * as THREE from "three";
import { textMesh, textTexture } from "../text.js";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { makeRibbonBow } from "./bows.js";
import { makeCanvas, toTexture } from "./canvas.js";

const HOLLY = "#3a6a34";

// T30: the brass mirrors the world: a painted equirectangular envMap (sky above, a dark belt of
// trees, snow below) is what makes the light/dark stripes of polished metal
function brassEnv() {
  const c = makeCanvas(256, 128);
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, "#d8dcea");
  grad.addColorStop(0.30, "#f6efe2");
  grad.addColorStop(0.40, "#fff6e0");
  grad.addColorStop(0.44, "#3a3328");
  grad.addColorStop(0.53, "#2a241c");
  grad.addColorStop(0.57, "#e8dfda");
  grad.addColorStop(0.75, "#cfc4c8");
  grad.addColorStop(1, "#8f8690");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 128);
  // four dark triangles rising from the tree belt
  g.fillStyle = "#2a241c";
  for (const x of [40, 100, 160, 220]) {
    g.beginPath();
    g.moveTo(x - 12, 56);
    g.lineTo(x, 22);
    g.lineTo(x + 12, 56);
    g.closePath();
    g.fill();
  }
  const t = toTexture(c);
  t.mapping = THREE.EquirectangularReflectionMapping;
  return t;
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

function hollyLeaf(len) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(len * 0.26, len * 0.22);
  s.lineTo(len * 0.17, len * 0.40);
  s.lineTo(len * 0.31, len * 0.58);
  s.lineTo(len * 0.15, len * 0.72);
  s.lineTo(0, len);
  s.lineTo(-len * 0.15, len * 0.72);
  s.lineTo(-len * 0.31, len * 0.58);
  s.lineTo(-len * 0.17, len * 0.40);
  s.lineTo(-len * 0.26, len * 0.22);
  s.lineTo(0, 0);
  return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false });
}

export function makeBell() {
  const g = new THREE.Group();
  const inner = new THREE.Group();
  inner.scale.setScalar(0.95);
  g.add(inner);
  // T44: the dress - bow, holly, word band and tag. S11's background bell is plain gold (the
  // original shows no bow or ribbon there, reference frame 372), so main.js hides these there
  const dress = [];

  // T30: polished brass - metalness 1, roughness 0.30, no picture, painted envMap
  const gold = new THREE.MeshStandardMaterial({
    color: "#a5936c", roughness: 0.30, metalness: 1,
    envMap: brassEnv(), envMapIntensity: 0.9,
  });

  // the body turned through a smooth curve, radius at height, closed at 0.645; no clapper
  const prof = [
    [0.29, 0], [0.325, 0.012], [0.348, 0.045], [0.358, 0.085], [0.352, 0.125], [0.335, 0.165],
    [0.308, 0.205], [0.275, 0.24], [0.250, 0.31], [0.228, 0.40], [0.210, 0.47], [0.192, 0.53],
    [0.160, 0.585], [0.095, 0.63], [0, 0.645],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  inner.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 32), gold));

  // thin rings round the body
  for (const [y, r] of [[0.186, 0.322], [0.222, 0.293], [0.545, 0.184]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.005, 6, 32), gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    inner.add(ring);
  }

  // the bow: W 0.165, deep crimson, on top
  const bow = makeRibbonBow({
    loop: [[.02, 0, .10], [.34, .10, .75], [.72, .20, 1], [1, .26, .10], [.74, .20, -.8], [.34, .10, -.6], [.02, 0, -.10]]
      .map(([x, y, z]) => [x * 0.235, y * 0.1, z * 0.06]),
    W: 0.165, b: 1.4,
    knot: [0.045, 0.055, 0.05],
    tails: { pts: [[.02, -.02, .03], [.07, -.07, .08], [.12, -.14, .11], [.17, -.21, .12]], W: 0.13, b: 1.35 },
    color: "#1c0208", rough: 0.75,
  });
  bow.position.set(0, 0.70, 0.10);
  inner.add(bow);
  dress.push(bow);

  // holly: two big leaves up and out, spiny edge, lighter vein; three berries above the knot
  const hollyMat = mat(HOLLY, 0.7);
  const veinMat = mat("#5a8a4a", 0.7);
  for (const s of [-1, 1]) {
    const leaf = new THREE.Mesh(hollyLeaf(0.235), hollyMat);
    leaf.position.set(s * 0.015, 0.735, 0.05);
    leaf.rotation.set(-0.5, 0, -s * 0.62);
    inner.add(leaf);
    const vein = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.20, 0.006), veinMat);
    vein.position.set(s * 0.05, 0.83, 0.062);
    vein.rotation.z = -s * 0.62;
    inner.add(vein);
    dress.push(leaf, vein);
  }
  const berry = mat("#22020a", 0.4);
  for (const [x, y] of [[-0.03, 0.71], [0.03, 0.71], [0.0, 0.735]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), berry);
    b.position.set(x, y, 0.10);
    inner.add(b);
    dress.push(b);
  }

  // the word band: a cylinder standing off the bell, #2a0410, thin dark rims; the word 0.56 wide
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.312, 0.320, 0.165, 28, 1, true),
    new THREE.MeshStandardMaterial({ color: "#2a0410", roughness: 0.6, side: THREE.DoubleSide }),
  );
  band.position.y = 0.33;
  inner.add(band);
  dress.push(band);
  for (const dy of [0.0825, -0.0825]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(dy > 0 ? 0.313 : 0.319, 0.006, 6, 32), mat("#1c0209", 0.6));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.33 + dy;
    inner.add(rim);
    dress.push(rim);
  }
  const { aspect } = textTexture(TEXTS.bell, { color: "#ffffff" });
  const tag = textMesh(TEXTS.bell, { color: "#ffffff", size: 0.56 / aspect });
  tag.position.set(0, 0.33, 0.328);
  dress.push(tag);
  // the ends are flat swallowtails, darker
  const endGeo = wingShape(0.15, 0.14, 0.04);
  for (const s of [-1, 1]) {
    const end = new THREE.Mesh(endGeo, mat("#1c0209", 0.66));
    end.position.set(s * 0.235, 0.355, 0.12);
    end.rotation.set(0, s > 0 ? 0.55 : Math.PI - 0.55, 0);
    inner.add(end);
    dress.push(end);
  }
  const grp = withLabel(g, tag, "#f3e2c0");
  inner.add(tag);
  grp.userData.dress = dress;
  return grp;
}