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
  const c = textCanvas(String(year), { aspect: 3.4, color: "#ffffff", weight: 800, height: 160, fill: 0.75 });
  const tex = toTexture(c);
  const m = new THREE.MeshStandardMaterial({
    map: tex, transparent: true, depthWrite: false,
    color: "#d6a793", metalness: 0.2, roughness: 0.45,
    bumpMap: tex, bumpScale: 0.7,
  });
  // T15h4: the plane is the cloth's own height (0.42) so the measured box is the cloth, not the
  // transparent digit plane; the glyph fills ~64% of it, like the reference's ~70%
  const size = 0.42;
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

  // T15h4: the trim, studs and digits are CHILDREN of the cloth (local positions about the cloth
  // centre), so the clothParts scale on the map - which the map needs to be able to grow the cloth
  // vertically (mod.clothY fy) for the leaning diorama - carries them with it: the gold lines stay
  // at the cloth edges and the digits keep filling the cloth at every fy. Before, the trim sat at
  // fixed positions and pinned the measured box below fy ~1 while the cloth shrank away from it.
  const lineGeo = new THREE.BoxGeometry(1.81, 0.014, 0.046);
  for (const dy of [0.203, -0.203]) {
    const line = new THREE.Mesh(lineGeo, mat(GOLD, 0.4, 0.35));
    line.position.set(0, dy, 0);
    cloth.add(line);
  }
  // a few gold studs near the ends, clear of the digits
  const studGeo = new THREE.SphereGeometry(0.013, 8, 6);
  for (const x of [-0.85, -0.62, 0.62, 0.85]) {
    for (const dy of [0.17, -0.17]) {
      const s = new THREE.Mesh(studGeo, mat(GOLD, 0.35, 0.4));
      s.position.set(x, dy, 0.024);
      cloth.add(s);
    }
  }

  const digits = digitMesh(year);
  // T15j batch 2: withLabel sets the material colour to this unlit value at every unlit frame,
  // so the digit gold is lifted here as well as in digitMesh; it re-parents the mesh into the
  // group, so the digits go back under the cloth afterwards (their local place rides its scale)
  withLabel(g, digits, "#d6a793");
  digits.position.set(0, 0, 0.026);
  cloth.add(digits);
  // the cloth alone is the measured part; its children ride its scale
  g.userData.clothParts = [cloth];
  return g;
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
