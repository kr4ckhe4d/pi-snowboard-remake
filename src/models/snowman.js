// T11: the snowman - three snow balls (stubby, the base wider than the hat), a knitted crimson
// hat with white stripes and a white pompom, carrot nose, coal eyes/smile/buttons (four of them),
// twig arms, and a knitted crimson scarf with a fringed end: "Qwen3.6" in gold curving round the
// wrap. Local envelope about 0.84 wide (arms out), 1.04 tall; main.js multiplies the whole thing
// by BASE_SCALE 1.3 as before.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { makeCanvas, toTexture, knitCanvas, drawSnowflake, textCanvas } from "./canvas.js";
import { makeRng } from "../rng.js";

const COAL = "#191512";
// T18f: the original's arms are thin DARK twigs (mine rendered as golden arrows)
const WOOD = "#2e2018";

function coalBall(r) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat(COAL, 0.45));
}

function twig(side) {
  const a = new THREE.Group();
  const wood = mat(WOOD, 0.9);
  const main = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.26, 6), wood);
  main.position.y = 0.13;
  a.add(main);
  // T18f: two short UNEVEN forks branching below the tip - the old long symmetric spikes read
  // as arrowheads; the original's twigs are irregular
  const forks = [[0.012, 0.24, 0.62, 0.05], [-0.014, 0.255, -0.5, 0.065]];
  for (const [x, y, rz, len] of forks) {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, len, 6), wood);
    f.position.set(x, y + len * 0.4, 0);
    f.rotation.z = rz;
    a.add(f);
  }
  // T15t s202: the original's twigs rise ~45 deg, mine stood horizontal (the box read wide)
  a.position.set(side * 0.20, 0.40, 0.01);
  a.rotation.z = -side * 0.85; // up and out, rising from the body
  a.rotation.x = -0.12;
  return a;
}

export function makeSnowman() {
  const g = new THREE.Group();
  // T11: the whole body sits in an inner group at 0.72: the old stand-in's envelope under
  // main.js's BASE_SCALE 1.3 rendered 1.34x the measured box at S04 f96 (564 px tall against the
  // original's 391); 0.72 brings the world height to ~0.94 and the projected box back onto keys.
  // T15t s202: the box measured x0.84 the original's height and the centre ~25 px low (the
  // hat/head/scarf block sat a fifth of the box too high); 0.80 lifts the world height back
  const p = new THREE.Group();
  p.scale.setScalar(0.80);
  g.add(p);
  // T15d: the albedo retune (things gate): the balls were too light; tempered rho toward a
  // neutral scale so the white does not go lavender - the hat/scarf knit carries the mauve
  // T18f s216: the colour gate's f126 (S05, where the original's snowman is absent from our
  // frame) pins the snow at the s214 #aca0ae - brighter albedos pushed f126 to 17.1
  const snow = mat("#aca0ae", 0.93);
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.32, 26, 20), snow);
  base.position.y = 0.27;
  base.scale.set(1, 0.92, 1);
  const mid = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 18), snow);
  mid.position.y = 0.52;
  // T15t s202: the original's head is ~0.7 of the body's width (x26-76 vs x15-88), mine 0.53
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 22, 16), snow);
  head.position.y = 0.70;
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
  // T18f: the hat is a round knitted DOME (the old flat-scaled crown read as a drum)
  // T18f s217: the alike gate's snowman top cell at 114 (#794f48 vs the original's #886075) was
  // the near-black crown/brim: the original's hat is ONE crimson mass as red-bright as its
  // scarf, with no white band. Crown and brim take the scarf's #7c364f base and the stripe is
  // gone (the original's hat shows snow flecks, not a knit band)
  // T18f s217: the original's crown carries white SNOW FLECKS over the knit; they lift the
  // alike top cell's G/B (remake #8c474f vs the original's #885e74) without touching the albedo
  const crownCv = knitCanvas(31, { base: "#7c364f", hi: "255,30,50" });
  {
    const cg = crownCv.getContext("2d");
    const rng = makeRng(3107);
    for (let i = 0; i < 340; i++) {
      const x = rng.range(0, 256), y = rng.range(0, 256), r = rng.range(2, 6);
      cg.fillStyle = `rgba(240,236,232,${rng.range(0.35, 0.8)})`;
      cg.beginPath();
      cg.ellipse(x, y, r * 1.4, r, 0, 0, 7);
      cg.fill();
    }
  }
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 24, 16),
    snowKnit(toTexture(crownCv)),
  );
  crown.scale.set(1.02, 0.88, 1.02);
  crown.position.y = 0.86;
  const brim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.208, 0.10, 24, 1, true),
    snowKnit(toTexture(knitCanvas(37, { base: "#7c364f", hi: "255,30,50" })), { side: THREE.DoubleSide }),
  );
  brim.position.y = 0.845;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), mat("#e0d7cf", 1));
  pom.position.y = 1.05;
  p.add(crown, brim, pom);

  // scarf: a thick knitted wrap plus a fringed end hanging to the picture-right with a snowflake
  // T18f s216: the alike gate's snowman cells (at 114, shaded) are mauve #976068/#886075 - the
  // deeper #6e1228 rendered #a84649; back to the T15t crimson the gate was tuned on
  const knit = snowKnit(toTexture(knitCanvas(41, { base: "#7c364f", hi: "255,30,50" })));
  // T14b: the original's scarf is a THICK band about 1.5x as high as the word so the whole name
  // sits on crimson, not half on the white belly (a pale lower half reads as no contrast).
  // T15t s202: the scarf was a 23%-of-box band at 30-53% where the original's is 17% at 46-63%:
  // thinner tube, wider ring, dropped to the neck between head and body
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.115, 12, 28), knit);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.50;
  p.add(scarf);
  const tc = makeCanvas(128, 256);
  const tg = tc.getContext("2d");
  tg.drawImage(knitCanvas(41, { base: "#7c364f", hi: "255,30,50" }), 0, 0);
  drawSnowflake(tg, 64, 84, 32, "rgba(255,255,255,0.9)");
  const tail = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.17, 0.018),
    snowKnit(toTexture(tc)),
  );
  // T18f: the end hangs IN FRONT of the body on his left (picture right), clear of the belly
  // sphere instead of buried in it (the old z 0.24 was inside the body)
  tail.position.set(0.21, 0.435, 0.22);
  tail.rotation.set(-0.14, 0.6, 0.08);
  p.add(tail);
  for (let i = 0; i < 5; i++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.055, 0.012), knit);
    f.position.set(-0.04 + i * 0.02, -0.1, 0);
    tail.add(f);
  }

  // face: coal bead eyes, a coal-dot smile, carrot nose; four coal buttons down the front
  // T18f: eyes half as large; a smile of FIVE small dots riding on the head's surface
  for (const s of [-1, 1]) {
    const e = coalBall(0.015);
    e.position.set(s * 0.075, 0.74, 0.196);
    p.add(e);
  }
  // T18f look batch: the smile rode behind the scarf torus (its front reaches z 0.237 at the
  // smile's height); the five dots move up onto the head's own surface, clear of the scarf top
  const smile = [
    [-0.085, 0.64, 0.183], [-0.045, 0.628, 0.196], [0, 0.622, 0.201],
    [0.045, 0.628, 0.196], [0.085, 0.64, 0.183],
  ];
  for (const [x, y, z] of smile) {
    const d = coalBall(0.011);
    d.position.set(x, y, z);
    p.add(d);
  }
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.15, 10), mat("#e07020", 0.7));
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.675, 0.20);
  p.add(nose);
  const buttons = [[0, 0.317, 0.318, 0.024], [0, 0.21, 0.313, 0.024], [0, 0.093, 0.256, 0.024]];
  for (const [x, y, z, r] of buttons) {
    const b = coalBall(r);
    b.position.set(x, y, z);
    p.add(b);
  }

  // the name curves round the wrap on a cylinder section just outside it
  // T15t s202: the gate crops at the tag's projected box; at aspect 4.83 the glyphs covered only
  // 55% of the canvas (the height cap binds) and the dark scarf margins flooded the crop - the
  // old 3.21 keeps them at ~83% like the original's tight name box
  const tagMat = new THREE.MeshBasicMaterial({
    map: toTexture(textCanvas(TEXTS.snowman, { aspect: 3.21, color: "#ffffff" })),
    transparent: true, toneMapped: false, depthWrite: false, side: THREE.FrontSide,
  });
  // T18f s217: r 0.29 sat INSIDE the scarf torus (its front bulges to z 0.295 at the centre
  // line): the depth test ate the glyph band and only the halo sprite showed, so the lit name
  // read as a dim wash at 108/114 (the alike median frames). 0.305 clears the scarf by 1 cm
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.12, 24, 1, true, -1, 2), tagMat);
  tag.position.y = 0.50;
  // T03d: the 1.3 map scale lives in main.js BASE_SCALE, so a per-shot scale field can
  // multiply it without overwriting it.
  withLabel(p, tag, "#eac57e");
  g.userData.label = p.userData.label;
  return g;
}