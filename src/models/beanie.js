// T13: the beanie - a red rib-knit hat the size of the rider's chest: a thick white ribbed
// brim carrying "Qwen4-Max" in dark brown, a ribbed crimson crown and a fluffy white pompom.
// Envelope kept at the old stand-in (~0.70 wide, ~0.78 tall) so the place/size gates do not move.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { knitCanvas, textCanvas, toTexture } from "./canvas.js";

// T15d: albedo retune (things gate + labels contrast): the crown/brim were too light and the
// glyphs need a clearly darker background; tempered rho (beanie G=0.407 was very strong)
// T15d round 6: beanie still reads a touch too light at the gate (#81484f vs #812c40); all four
// knit colours darkened rho (0.95,0.85,0.95) in linear (G channel does most of the work)
// T15j batch 2: the crown rendered one bright cluster #9f0411 against the original's dark
// #560017 + lit #880021; a darker base + deeper rib shadows (ribs 1.3 -> 1.6) give the tonal
// spread the gate reads as two crimson clusters.
// T15j: a medium crimson so the sunlit side reaches the original's #890023 while noCut+low fill
// keeps the shaded side dark (#570017); the old #2a0006 was too dark for either cluster.
const RED = "#480016";
// T15j: the brim and the pompom are CREAM in the original (#e4d4cb rendered) - they were crimson
// here, so the gate never saw the cream cluster; the crown knit gets a red rib highlight so the
// shade fill stays crimson (a white highlight lifts the map mean and reads pink).
const CREAM = "#cfc4b8";
const BROWN = "#4a2a18";

export function makeBeanie() {
  const g = new THREE.Group();

  // the thick white ribbed brim, sitting on the snow. T14b: the brim is a shade warmer/darker
  // than pure white and the ribs deeper, so the glowing letters read against it (the original's
  // brim sits in soft shadow); a blinding white brim swallows the glow.
  // T18f s216: the brim stays at the s214 #c2b2a8 - the lighter #cfc8bd pushed alike (6.6 vs
  // 6.5, the #eae4d9 cell) and the labels (beanie 392 x0.49) over the line
  const brimTex = toTexture(knitCanvas(11, { base: "#c2b2a8", ribs: 1.4 }));
  const brimMat = new THREE.MeshStandardMaterial({
    map: brimTex, roughness: 0.96, bumpMap: brimTex, bumpScale: 0.6,
  });
  // the original's cuff stays pale cream on its shaded side too: a higher fill floor
  brimMat.userData.fillT = 0.17;
  brimMat.userData.fillCol = "#d8c8bc";
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.35, 0.26, 30, 1, false), brimMat);
  brim.position.y = 0.13;
  g.add(brim);
  // rounded rims top and bottom so the brim reads as a soft rolled band

  // the ribbed crimson crown: a soft dome rising out of the brim
  const crownTex = toTexture(knitCanvas(12, { base: RED, ribs: 1.6, hi: "220,40,70" }));
  // T15j: lowered fill floor + kept albedo so the crown shows a dark shaded side and a lit side
  // (the original's #560017 + #880021) instead of one bright fill cluster.
  const crownMat = new THREE.MeshStandardMaterial({ map: crownTex, roughness: 0.95, bumpMap: crownTex, bumpScale: 0.6 });
  crownMat.userData.noCut = true;
  crownMat.userData.fillT = 0.012;
  // the original's shaded crown is a blue-red (#570018); a warm fill left mine red-black
  crownMat.userData.fillCol = "#401828";
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.325, 30, 18, 0, Math.PI * 2, 0, Math.PI / 2),
    crownMat,
  );
  crown.scale.set(1, 1.32, 1);
  crown.position.y = 0.24;
  g.add(crown);

  // fluffy white pompom on top (a slightly squashed, rough ball)
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), mat("#e0d7cf", 1.0));
  pom.scale.set(1.05, 0.92, 1.05);
  pom.position.y = 0.68;
  g.add(pom);

  // "Qwen4-Max" wrapped round the front of the brim. T14b: the glyph texture must be WHITE so
  // applyGlow's lit colour (multiplied by the material colour) can actually make it glow; the
  // dark-brown unlit look comes from withLabel's unlit colour, not from the texture.
  const tagMat = new THREE.MeshBasicMaterial({
    map: toTexture(textCanvas(TEXTS.beanie, { aspect: (0.35 * 1.7) / 0.15, color: "#ffffff", weight: 800 })),
    transparent: true, toneMapped: false, depthWrite: false, side: THREE.FrontSide,
  });
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.352, 0.362, 0.20, 28, 1, true, -0.85, 1.7), tagMat);
  tag.position.y = 0.13;
  g.add(tag);

  return withLabel(g, tag, BROWN);
}
