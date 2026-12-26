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
// T32: the original's posts are thin red-brown wood behind the cloth, not tan timber
const WOOD = "#4a2b27";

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
  // T40: the cloth's model height, so a scenery-placed banner can scale the cloth TOWARD the
  // root with the posts instead of leaving it at 1.36 above it (main.js reads userData.baseY)
  cloth.userData.baseY = cloth.position.y;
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
    // T39: on the closing map the gates are PLAIN - no gold lines, no studs (main.js hides
    // every userData.plainHide mesh in S16/S17 and shows it again everywhere else)
    // T51: the studs stay where the lines go (S15), so the lines carry their own tag
    line.userData.plainHide = true;
    line.userData.edgeLine = true;
    cloth.add(line);
  }
  // a few gold studs near the ends, clear of the digits
  const studGeo = new THREE.SphereGeometry(0.013, 8, 6);
  for (const x of [-0.85, -0.62, 0.62, 0.85]) {
    for (const dy of [0.17, -0.17]) {
      const s = new THREE.Mesh(studGeo, mat(GOLD, 0.35, 0.4));
      s.position.set(x, dy, 0.024);
      s.userData.plainHide = true;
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
  // T39: the digit plane, so the map can grow it (x1.29 at f526) without touching the cloth
  g.userData.digits = digits;
  return g;
}

export function makeBannerPosts() {
  const g = new THREE.Group();
  const wood = mat(WOOD, 0.9);
  // T37: the heap at the foot of a post is a MOUND, not a flat plate: a ball of radius 0.15
  // scaled 1.25 x 0.78 x 1.15, flat below, uneven by folded waves of three sizes (0.16, 0.10
  // and 0.05 of the radius, about 4, 10 and 21 radians per radius). main.js swaps its material
  // for a clone of the ground's (userData.mound tags it), so the field colours it too
  const moundGeo = (() => {
    const geo = new THREE.SphereGeometry(0.15, 28, 18);
    const p = geo.attributes.position;
    const v = new THREE.Vector3();
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const theta = Math.atan2(v.z, v.x);
      let sum = 0;
      // T68: the old waves (10 and 21 radians per radius) cut radial fins - the heap read as a
      // scalloped shell around the post; three broad swells (3, 7, 13) leave a soft drift, and
      // the scale is wider and lower so the post enters a low mound like the original's
      // the swells fade to nothing at the pole, so no ridges converge into a point where the
      // post enters (r1 still had a spike there), and the cap leans a little to -x like the
      // original's off-centre mound
      const up = clamp(v.y / 0.15, -1, 1);
      for (const [a, k, ph] of [[0.10, 3, 0.7], [0.05, 7, 2.1], [0.025, 13, 4.0]])
        sum += a * clamp((0.5 - (0.5 + 0.5 * Math.sin(k * theta + ph))) * 14, -1, 1) * (1 - up * up);
      const r = 1 + sum;
      p.setXYZ(i, v.x * r * 1.3 - 0.05 * Math.max(0, up), v.y * r * 0.7, v.z * r * 1.1);
    }
    for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, 0); // flat below
    geo.computeVertexNormals();
    const n = geo.attributes.normal; // 0.58 straight up + 0.42 their own
    const nv = new THREE.Vector3();
    for (let i = 0; i < n.count; i++) {
      nv.fromBufferAttribute(n, i);
      nv.set(0.42 * nv.x, 0.58 + 0.42 * nv.y, 0.42 * nv.z).normalize();
      n.setXYZ(i, nv.x, nv.y, nv.z);
    }
    p.needsUpdate = true;
    n.needsUpdate = true;
    return geo;
  })();
  for (const s of [-1, 1]) {
    // T32: the cloth hangs IN FRONT of two thin red-brown posts (x +-0.80, z -0.056) whose ends
    // reach a little beyond them; the posts rise to just above the cloth's upper edge and the
    // golden balls sit right on it (ball middle 1.625, cloth top 1.57)
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.034, 1.58, 10), wood);
    post.position.set(s * 0.80, 0.79, -0.056);
    // T62: the posts throw no shadow of their own (their baseCast stays false in main.js) - an
    // unseen cylinder on each post casts the soft band the original shows on the snow; its
    // material writes neither colour nor depth, so only its shadow reaches the picture
    const shadeCast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.06, 1.62, 12),
      new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
    );
    shadeCast.position.set(s * 0.80, 0.81, -0.056);
    shadeCast.castShadow = true;
    shadeCast.userData.nocastDraw = true;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), mat(GOLD, 0.4, 0.35));
    ball.position.set(s * 0.80, 1.625, -0.03);
    // T39: which side of the gate; on the map the balls ride the cloth's upper corners
    ball.userData.ball = s;
    const heap = new THREE.Mesh(moundGeo, mat("#f4f1ea", 0.96));
    // T68: sunk a little so only the soft cap shows above the field
    heap.position.set(s * 0.80, -0.015, -0.056);
    heap.userData.mound = true;
    g.add(post, ball, heap, shadeCast);
  }
  return g;
}
