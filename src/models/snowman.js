// T11: the snowman - ONE turned body (no middle ball), a knitted crimson hat with two wavy snow
// stripes and a white pompom, carrot nose, coal eyes/smile/buttons, twig arms, and a knitted
// crimson scarf with a fringed end: "Qwen3.6" in gold curving round the wrap. T30: the body is a
// single smooth turned shape and the whole thing is slimmer (a quarter narrower than before).
// Local envelope about 0.66 wide (arms out), 1.05 tall; main.js multiplies by BASE_SCALE 1.3.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { makeCanvas, toTexture, knitCanvas, textCanvas } from "./canvas.js";

const COAL = "#191512";
// T18f: the original's arms are thin DARK twigs
const WOOD = "#2e2018";
// T30: the knit is a darker crimson than before, highlight 190,20,50
const KNIT = "#5e2036";

function coalBall(r) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat(COAL, 0.45));
}

function twig(side) {
  const a = new THREE.Group();
  const wood = mat(WOOD, 0.9);
  const main = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.26, 6), wood);
  main.position.y = 0.13;
  a.add(main);
  // three short fingers
  const forks = [[0.012, 0.24, 0.62, 0.05], [-0.014, 0.255, -0.5, 0.065], [0.0, 0.26, 0.1, 0.045]];
  for (const [x, y, rz, len] of forks) {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, len, 6), wood);
    f.position.set(x, y + len * 0.4, 0);
    f.rotation.z = rz;
    a.add(f);
  }
  a.position.set(side * 0.25, 0.41, 0.04);
  a.rotation.z = -side * 0.85;
  a.rotation.x = -0.12;
  return a;
}

// a wavy ring of snow on the hat: radius r0 at height y, seven waves of amplitude 0.010
function snowStripe(r0, y, tube) {
  const pts = [];
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(t) * r0, y + 0.010 * Math.sin(7 * t), Math.sin(t) * r0));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 96, tube, 6, true), mat("#f0ece8", 1));
}

export function makeSnowman() {
  const g = new THREE.Group();
  const p = new THREE.Group();
  p.scale.setScalar(0.80);
  g.add(p);
  const snow = mat("#aca0ae", 0.93);

  // T30: ONE turned body through a smooth curve, radius at height, closed at 0.56; no middle ball
  const prof = [
    [0.222, -0.033], [0.261, 0], [0.305, 0.089], [0.322, 0.20], [0.316, 0.289], [0.291, 0.377],
    [0.255, 0.45], [0.18, 0.515], [0, 0.56],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 26), snow);
  p.add(body);

  // head: half axes 0.216 0.183 0.212 at y 0.69
  const head = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), snow);
  head.scale.set(0.216, 0.183, 0.212);
  head.position.y = 0.69;
  p.add(head, twig(1), twig(-1));

  // hat: rolled rim (a lathe through the radius table), a dome, two wavy snow stripes, a pompom
  const snowKnit = (map, extra) => {
    const m = new THREE.MeshStandardMaterial(Object.assign({ map, roughness: 0.92 }, extra));
    m.userData.noCut = true;
    m.userData.fillT = 0.012;
    return m;
  };
  const knitMat = () => snowKnit(toTexture(knitCanvas(31, { base: KNIT, hi: "190,20,50" })));
  const rimProf = [
    [0.196, 0.765], [0.222, 0.772], [0.233, 0.795], [0.234, 0.83], [0.226, 0.86], [0.205, 0.875],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const rim = new THREE.Mesh(new THREE.LatheGeometry(rimProf, 26), knitMat());
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), knitMat());
  dome.scale.set(0.208, 0.184, 0.208);
  dome.position.y = 0.868;
  p.add(rim, dome);
  // T30: two wavy stripes of snow, no flecks
  p.add(snowStripe(0.204, 0.918, 0.0125), snowStripe(0.170, 0.981, 0.0125));
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.074, 14, 12), mat("#e0d7cf", 1));
  pom.position.y = 1.066;
  pom.scale.set(1, 0.9, 1);
  p.add(pom);

  // scarf: ring 0.182, tube 0.083, at y 0.508
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.182, 0.083, 12, 28), knitMat());
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.508;
  p.add(scarf);

  // the word on a cylinder of radius 0.270, 0.147 high over 1.75 rad (was stretched 1.6x wide)
  const tagMat = new THREE.MeshBasicMaterial({
    map: toTexture(textCanvas(TEXTS.snowman, { aspect: 3.21, color: "#ffffff" })),
    transparent: true, toneMapped: false, depthWrite: false, side: THREE.FrontSide,
  });
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.270, 0.270, 0.147, 24, 1, true, -0.875, 1.75), tagMat);
  tag.position.y = 0.508;
  p.add(tag);

  // the end hangs UNDER the scarf on his left, turned 0.5 rad about y, seven fringes
  const tc = makeCanvas(128, 256);
  const tg = tc.getContext("2d");
  tg.drawImage(knitCanvas(31, { base: KNIT, hi: "190,20,50" }), 0, 0);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.30, 0.03), snowKnit(toTexture(tc)));
  tail.position.set(0.168, 0.292, 0.297);
  tail.rotation.set(-0.1, 0.5, 0.06);
  p.add(tail);
  for (let i = 0; i < 7; i++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.06, 0.012), knitMat());
    f.position.set(-0.075 + i * 0.025, -0.17, 0);
    tail.add(f);
  }

  // face: coal eyes, carrot nose, six-dot smile, three buttons
  for (const s of [-1, 1]) {
    const e = coalBall(0.023);
    e.position.set(s * 0.078, 0.722, 0.193);
    p.add(e);
  }
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.030, 0.10, 10), mat("#b8401c", 0.7));
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.684, 0.235);
  p.add(nose);
  const smile = [
    [-0.098, 0.676, 0.186], [-0.066, 0.652, 0.196], [-0.024, 0.637, 0.203],
    [0.024, 0.637, 0.203], [0.066, 0.652, 0.196], [0.098, 0.676, 0.186],
  ];
  for (const [x, y, z] of smile) {
    const d = coalBall(0.0125);
    d.position.set(x, y, z);
    p.add(d);
  }
  const buttons = [[0, 0.372], [0, 0.255], [0, 0.133]];
  for (const [x, y] of buttons) {
    const b = coalBall(0.026);
    b.position.set(x, y, 0.30 - (y - 0.2) * 0.1);
    p.add(b);
  }

  withLabel(p, tag, "#eac57e");
  g.userData.label = p.userData.label;
  return g;
}