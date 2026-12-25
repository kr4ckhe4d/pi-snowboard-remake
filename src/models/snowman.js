// T11: the snowman - three snow balls (stubby, the base wider than the hat), a knitted crimson
// hat with white stripes and a white pompom, carrot nose, coal eyes/smile/buttons (four of them),
// twig arms, and a knitted crimson scarf with a fringed end: "Qwen3.6" in gold curving round the
// wrap. Local envelope about 0.84 wide (arms out), 1.04 tall; main.js multiplies the whole thing
// by BASE_SCALE 1.3 as before.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { makeCanvas, toTexture, knitCanvas, drawSnowflake, textCanvas } from "./canvas.js";

const COAL = "#191512";
const WOOD = "#6b4a30";

function coalBall(r) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat(COAL, 0.45));
}

function twig(side) {
  const a = new THREE.Group();
  const wood = mat(WOOD, 0.9);
  const main = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.22, 6), wood);
  main.position.y = 0.11;
  a.add(main);
  for (const s of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, 0.09, 6), wood);
    f.position.set(s * 0.026, 0.24, 0);
    f.rotation.z = s * 0.8;
    a.add(f);
  }
  a.position.set(side * 0.17, 0.5, 0.01);
  a.rotation.z = -side * 1.25; // up and out to the side
  a.rotation.x = -0.12;
  return a;
}

export function makeSnowman() {
  const g = new THREE.Group();
  // T11: the whole body sits in an inner group at 0.72: the old stand-in's envelope under
  // main.js's BASE_SCALE 1.3 rendered 1.34x the measured box at S04 f96 (564 px tall against the
  // original's 391); 0.72 brings the world height to ~0.94 and the projected box back onto keys.
  const p = new THREE.Group();
  p.scale.setScalar(0.72);
  g.add(p);
  // T15d: the albedo retune (things gate): the balls were too light; tempered rho toward a
  // neutral scale so the white does not go lavender - the hat/scarf knit carries the mauve
  const snow = mat("#a79aa2", 0.93);
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.32, 26, 20), snow);
  base.position.y = 0.27;
  base.scale.set(1, 0.92, 1);
  const mid = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 18), snow);
  mid.position.y = 0.52;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 22, 16), snow);
  head.position.y = 0.76;
  p.add(base, mid, head, twig(1), twig(-1));

  // hat: ribbed crimson crown with two white knit stripes, a wide brim band, white pompom
  // T15j batch 2: the white stripe band lifted the knit map's mean colour, and the shade fill
  // (uniform, = the map's mean) then washed the whole hat/scarf light (#901d2e vs the original's
  // #60051f). A thinner stripe keeps the look but drops the mean; the rib highlight drops its green.
  // T15j: the knit gets a lowered fill floor + kept albedo so the hat/scarf show a dark shaded
  // side (#60051f) and a lit side instead of one bright fill cluster.
  const snowKnit = (map, extra) => {
    const m = new THREE.MeshStandardMaterial(Object.assign({ map, roughness: 0.92 }, extra));
    m.userData.noCut = true;
    m.userData.fillT = 0.012;
    return m;
  };
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 24, 16),
    snowKnit(toTexture(knitCanvas(31, { stripes: [[104, 118]], hi: "255,30,50", stripe: "#e8e0d6" }))),
  );
  crown.scale.set(1.05, 0.72, 1.05);
  crown.position.y = 0.9;
  const brim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.192, 0.09, 24, 1, true),
    snowKnit(toTexture(knitCanvas(37, { hi: "255,30,50" })), { side: THREE.DoubleSide }),
  );
  brim.position.y = 0.875;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), mat("#e0d7cf", 1));
  pom.position.y = 0.985;
  p.add(crown, brim, pom);

  // scarf: a thick knitted wrap plus a fringed end hanging to the picture-right with a snowflake
  const knit = snowKnit(toTexture(knitCanvas(41, { hi: "255,30,50" })));
  // T14b: the original's scarf is a THICK band about 1.5x as high as the word so the whole name
  // sits on crimson, not half on the white belly (a pale lower half reads as no contrast).
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.12, 12, 28), knit);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.6;
  p.add(scarf);
  const tc = makeCanvas(128, 256);
  const tg = tc.getContext("2d");
  tg.drawImage(knitCanvas(41, { hi: "255,30,50" }), 0, 0);
  drawSnowflake(tg, 64, 84, 32, "rgba(255,255,255,0.9)");
  const tail = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.3, 0.018),
    snowKnit(toTexture(tc)),
  );
  tail.position.set(0.14, 0.38, 0.26);
  tail.rotation.set(-0.25, 0, 0.1);
  p.add(tail);
  for (let i = 0; i < 5; i++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.055, 0.012), knit);
    f.position.set(-0.04 + i * 0.02, -0.17, 0);
    tail.add(f);
  }

  // face: coal bead eyes, a coal-dot smile, carrot nose; four coal buttons down the front
  for (const s of [-1, 1]) {
    const e = coalBall(0.026);
    e.position.set(s * 0.06, 0.8, 0.154);
    p.add(e);
  }
  const smile = [
    [-0.098, 0.716, 0.135], [-0.062, 0.694, 0.147], [-0.022, 0.684, 0.153],
    [0, 0.682, 0.154], [0.022, 0.684, 0.153], [0.062, 0.694, 0.147], [0.098, 0.716, 0.135],
  ];
  for (const [x, y, z] of smile) {
    const d = coalBall(0.013);
    d.position.set(x, y, z);
    p.add(d);
  }
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.15, 10), mat("#e07020", 0.7));
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.75, 0.16);
  p.add(nose);
  const buttons = [[0, 0.5, 0.224, 0.028], [0, 0.4, 0.289, 0.028], [0, 0.3, 0.32, 0.028], [0, 0.21, 0.315, 0.028]];
  for (const [x, y, z, r] of buttons) {
    const b = coalBall(r);
    b.position.set(x, y, z);
    p.add(b);
  }

  // the name curves round the wrap on a cylinder section just outside it
  const tagMat = new THREE.MeshBasicMaterial({
    map: toTexture(textCanvas(TEXTS.snowman, { aspect: (0.225 * 2) / 0.14, color: "#ffffff" })),
    transparent: true, toneMapped: false, depthWrite: false, side: THREE.FrontSide,
  });
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.13, 24, 1, true, -1, 2), tagMat);
  tag.position.y = 0.6;
  // T03d: the 1.3 map scale lives in main.js BASE_SCALE, so a per-shot scale field can
  // multiply it without overwriting it.
  withLabel(p, tag, "#eac57e");
  g.userData.label = p.userData.label;
  return g;
}