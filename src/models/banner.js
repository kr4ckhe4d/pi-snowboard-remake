// T13: the year banners - a crimson cloth between two wooden posts with gold balls, a thin gold
// line and studs top and bottom, bevelled gold digits (2026 / 2027) and small heaps of snow at
// the posts. The measured object is the cloth alone (userData.clothParts); the posts, balls and
// snow heaps live in makeBannerPosts (extras) so they never enter the measured box.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { mat, matShaded, withLabel } from "./props.js";
import { textCanvas, toTexture } from "./canvas.js";

// T05b: deep crimson like the original's cloth (#680020 rendered, not #bd0708) and brass-gold
// lines/balls (#cb9f78 rendered, not #d7a004); metalness down so shade stays warm
// T15d: albedo retune (things gate): the cloth read too light (banner2027 Lab 20.4). The two
// banners render under different light (2026 far and hazy in S01, 2027 close and lit in S15),
// so each year carries its own crimson to land on its own measured median
const CRIMSON26 = "#300011";
const CRIMSON27 = "#200008";
// T15j batch 2 round 2: the original's digits/line blurred over the cloth read a DESATURATED
// tan-rose (#b1665f / #a16d53), not saturated yellow-gold; the gold is desaturated toward that.
const GOLD = "#c99b7e";
const WOOD = "#6b4a2c";

function digitMesh(year) {
  // white-on-transparent canvas used as map + bump so the glyphs read as raised (bevelled) gold
  const c = textCanvas(String(year), { aspect: 3.4, color: "#ffffff", weight: 800, height: 160 });
  const tex = toTexture(c);
  const m = new THREE.MeshStandardMaterial({
    map: tex, transparent: true, depthWrite: false,
    color: "#d6a793", metalness: 0.2, roughness: 0.45,
    bumpMap: tex, bumpScale: 0.7,
  });
  // plane height is the canvas height; the glyph fills ~62% of it, so use 0.44 for a glyph
  // ~0.27 tall (most of the 0.42 cloth) like the reference
  const size = 0.44;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size * (c.width / c.height), size), m);
  return mesh;
}

export function makeBanner(year) {
  const g = new THREE.Group();
  // T15j: the cloth is fill-floored (unmapped dark albedo -> cut=1 -> reads as the fill). A lowered
  // fill floor + kept albedo lets the sun shape it toward the original's #5d0115/#760123.
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.81, 0.42, 0.04), matShaded(year === 2026 ? CRIMSON26 : CRIMSON27, 0.85));
  cloth.position.y = 1.36;
  g.add(cloth);

  // thin gold lines top and bottom, and a row of small gold studs
  const lineGeo = new THREE.BoxGeometry(1.81, 0.014, 0.046);
  const trimParts = [];
  for (const dy of [0.203, -0.203]) {
    const line = new THREE.Mesh(lineGeo, mat(GOLD, 0.4, 0.35));
    line.position.set(0, 1.36 + dy, 0);
    g.add(line);
    // T15h1: the lines and studs scale with the cloth on the map (they span its full width);
    // each scales about its own centre, so the measured box centre does not move
    trimParts.push(line);
  }
  // a few gold studs near the ends, clear of the digits
  const studGeo = new THREE.SphereGeometry(0.013, 8, 6);
  for (const x of [-0.85, -0.62, 0.62, 0.85]) {
    for (const dy of [0.17, -0.17]) {
      const s = new THREE.Mesh(studGeo, mat(GOLD, 0.35, 0.4));
      s.position.set(x, 1.36 + dy, 0.024);
      g.add(s);
      trimParts.push(s);
    }
  }

  const digits = digitMesh(year);
  digits.position.set(0, 1.36, 0.026);
  g.add(digits);
  g.userData.clothParts = [cloth, digits, ...trimParts];
  // T15j batch 2: withLabel sets the material colour to this unlit value at every unlit frame,
  // so the digit gold is lifted here as well as in digitMesh.
  return withLabel(g, digits, "#d6a793");
}

export function makeBannerPosts() {
  const g = new THREE.Group();
  const wood = mat(WOOD, 0.9);
  for (const s of [-1, 1]) {
    // T15d: the original's posts are thin brown wood, not thick gold-class timber
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.040, 1.78, 10), wood);
    post.position.set(s * 0.95, 0.89, 0);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), mat(GOLD, 0.4, 0.35));
    ball.position.set(s * 0.95, 1.82, 0);
    // a little heap of snow at the foot of each post
    const heap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), mat("#f4f1ea", 0.96));
    heap.scale.set(1.4, 0.42, 1.2);
    heap.position.set(s * 0.95, 0.02, 0.02);
    g.add(post, ball, heap);
  }
  return g;
}
