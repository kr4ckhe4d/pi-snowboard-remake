// T13: the year banners - a crimson cloth between two wooden posts with gold balls, a thin gold
// line and studs top and bottom, bevelled gold digits (2026 / 2027) and small heaps of snow at
// the posts. The measured object is the cloth alone (userData.clothParts); the posts, balls and
// snow heaps live in makeBannerPosts (extras) so they never enter the measured box.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { mat, matShaded, withLabel } from "./props.js";
import { textCanvas, toTexture } from "./canvas.js";
import { FONT_NAME } from "../text.js";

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

// T87: the cloth is a finely divided bendable surface (160 across, 16 high), not a flat board.
// A soft round bulge sits where each post is under it, a crease just inside it, flat folds
// between the posts that slant the other way on the two halves, and the last .033 at each end
// bends back round the post. Brightness is painted in as vertex colours on the crimson.
const bump = (d, w) => (Math.abs(d) < w ? 0.5 * (1 + Math.cos(Math.PI * d / w)) : 0);
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function clothZ(x, y) {
  const ax = Math.abs(x);
  let z = 0.020;
  z += 0.018 * bump(ax - 0.838, 0.042);          // post bulge
  z -= 0.005 * bump(ax - 0.768, 0.016);          // crease beside the post
  const fade = 1 - sstep(0.52, 0.72, ax);        // folds fade out toward the ends
  const ph1 = 8 * x + 7 * y * Math.tanh(6 * x);  // slant flips softly at the middle
  z += 0.0045 * Math.sin(ph1) * fade;
  z += 0.002 * Math.sin(21 * x + 9 * y) * fade;
  if (ax > 0.872) {                              // last .033 bends back (quarter circle)
    const th = ((ax - 0.872) / 0.033) * Math.PI / 2;
    z = z * Math.cos(th) - 0.030 * Math.sin(th);
  }
  return z;
}

function clothShade(x, y) {
  const ax = Math.abs(x);
  let b = 1;
  b -= 0.55 * bump(ax - 0.775, 0.020);
  b += 0.50 * bump(ax - 0.852, 0.020);
  if (Math.abs(y) > 0.176) b += 0.30;            // hem
  const fade = 1 - sstep(0.52, 0.72, ax);
  const ph1 = 8 * x + 7 * y * Math.tanh(6 * x);
  b += 0.24 * Math.sin(ph1) * fade + 0.09 * Math.sin(21 * x + 9 * y) * fade;
  return b;
}

function makeClothGeo() {
  const NX = 160, NY = 16;
  const pos = [], col = [], idx = [];
  const base = new THREE.Color("#ffffff");
  for (let j = 0; j <= NY; j++) {
    const y = -0.21 + (0.42 * j) / NY;
    for (let i = 0; i <= NX; i++) {
      const x = -0.905 + (1.81 * i) / NX;
      pos.push(x, y, clothZ(x, y));
      let b = clothShade(x, y);
      let r = b, gg = b, bl = b;
      const ax = Math.abs(x);
      if (ax > 0.880) { const t = sstep(0.880, 0.905, ax); r = r * (1 + t * 1.1); gg = gg * (1 + t * 0.6); bl = bl * (1 + t * 2.6); }
      col.push(r, gg, bl);
    }
  }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const a = j * (NX + 1) + i, b2 = a + 1, c = a + NX + 1, d = c + 1;
    idx.push(a, c, b2, b2, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// T87: the S15 digits are flat painted, not bevelled gold: white glyphs, then the same glyphs
// offset 3.2 px right+lower in a top->foot gradient, softened; multiplied by #cda584.
function paintedDigit(year) {
  const H = 320, c = document.createElement("canvas");
  const w = Math.round(H * 3.4);
  c.width = w; c.height = H;
  const g = c.getContext("2d");
  const draw = (dx, dy, style) => {
    g.save(); g.translate(dx, dy);
    g.font = `800 ${Math.min((96 * w * 0.88) / g.measureText(year).width || 200, H * 0.75)}px ${FONT_NAME}`;
    g.restore();
    return g;
  };
  // font sized like textCanvas: fit width*0.88 and height*0.75
  const px = Math.min((96 * w * 0.88) / (g.measureText(year).width || 1), H * 0.75);
  g.font = `800 ${px}px ${FONT_NAME}`;
  g.textAlign = "center"; g.textBaseline = "middle";
  const cx = w / 2, cy = H / 2 + px * 0.06;
  // white first, then the same glyphs 3.2 px right+lower in a top->foot gradient on top, so a
  // thin light edge of the white stays at the upper left of every digit
  g.fillStyle = "#ffffff";
  g.fillText(year, cx, cy);
  const grad = g.createLinearGradient(0, cy - px / 2, 0, cy + px / 2);
  grad.addColorStop(0, "#969ea0"); grad.addColorStop(1, "#b0a3a1");
  g.filter = "blur(1.2px)";
  g.fillStyle = grad;
  g.fillText(year, cx + 3.2, cy + 3.2);
  g.filter = "none";
  // tint by #cda584, but ONLY on the glyph pixels (source-atop keeps the background transparent)
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "#cda584";
  g.fillRect(0, 0, w, H);
  g.globalCompositeOperation = "source-over";
  return c;
}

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
  // T87: the flat painted look for S15, kept alongside the bevelled one; main.js swaps the map
  mesh.userData.paint = toTexture(paintedDigit(String(year)));
  mesh.userData.bevel = tex;
  return mesh;
}

export function makeBanner(year) {
  const g = new THREE.Group();
  // T15j: the cloth is fill-floored (unmapped dark albedo -> cut=1 -> reads as the fill). A lowered
  // fill floor + kept albedo lets the sun shape it toward the original's #5d0115/#760123.
  // T87: the cloth is a bendable divided surface with painted brightness, not a flat board
  const clothMat = matShaded(year === 2026 ? CRIMSON26 : CRIMSON27, 0.85);
  clothMat.vertexColors = true;
  clothMat.side = THREE.DoubleSide;
  const cloth = new THREE.Mesh(makeClothGeo(), clothMat);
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
  // T87: two thin gold cords sewn on along the whole width at y +-0.174, following the cloth's
  // bends, replacing the old straight gold lines; and only FOUR small rivets (the eight studs go)
  const cordMat = new THREE.MeshBasicMaterial({ color: "#79504f" });
  for (const dy of [0.174, -0.174]) {
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const x = -0.905 + (1.81 * i) / 48;
      pts.push(new THREE.Vector3(x, dy, clothZ(x, dy) + 0.0025));
    }
    const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.0048, 6), cordMat);
    cord.userData.plainHide = true;
    cord.userData.edgeLine = true;
    cloth.add(cord);
  }
  const rivetGeo = new THREE.SphereGeometry(0.0125, 10, 8);
  rivetGeo.scale(1, 1, 0.5);
  const rivetMat = mat("#8f6c66", 0.5, 0.2);
  for (const x of [-0.752, 0.752]) {
    for (const dy of [0.143, -0.143]) {
      const s = new THREE.Mesh(rivetGeo, rivetMat);
      s.position.set(x, dy, clothZ(x, dy) + 0.002);
      s.userData.plainHide = true;
      cloth.add(s);
    }
  }

  const digits = digitMesh(year);
  // T15j batch 2: withLabel sets the material colour to this unlit value at every unlit frame,
  // so the digit gold is lifted here as well as in digitMesh; it re-parents the mesh into the
  // group, so the digits go back under the cloth afterwards (their local place rides its scale)
  withLabel(g, digits, "#d6a793");
  // T87: the digits stand .031 in front of the middle plane so no fold cuts through them
  digits.position.set(0, 0, 0.031);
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
    // T87: a small crimson foot under each ball (scene 15 only; hidden elsewhere)
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.034, 0.045, 10), mat("#3a0018", 0.6));
    foot.position.set(s * 0.80, 1.583, -0.03);
    foot.userData.foot = s;
    foot.visible = false;
    const heap = new THREE.Mesh(moundGeo, mat("#f4f1ea", 0.96));
    // T68: sunk a little so only the soft cap shows above the field
    heap.position.set(s * 0.80, -0.015, -0.056);
    heap.userData.mound = true;
    g.add(post, ball, foot, heap, shadeCast);
  }
  return g;
}
