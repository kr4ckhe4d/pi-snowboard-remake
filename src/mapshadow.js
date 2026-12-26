// T53: the closing map's shadows. The map's trees and the ten things lean on the map (the
// diorama lean of T15h1), so their own shadows fall wrong. From S16's first frame they cast
// NONE (main.js switches their castShadow off); invisible upright stand-ins cast instead:
// a cone and a flat disc per map tree, one simple solid per thing and per gate. The material
// writes neither colour nor depth, so the stand-ins are never seen; every mesh carries
// thingPart so the `stay` rule leaves them out. three.js draws only a caster's BACK faces into
// the shadow map, so a closed cone alone leaves lit snow under itself: the disc casts with both
// sides (shadowSide), the cone does not, or it would shade the tree inside it.
// In S16 the things' stand-ins are scaled from the ground by min(1, .58 + .024 x (frame - 526));
// the gates' stand-ins stand up from f543 on.
import * as THREE from "three";
import { mapShadowFeet } from "./shots/map-trees.js";

// the ten things' stand-in solids, metres: x z of the middle, standing on the snow
const THINGS = [
  // gift: box .56 wide, .60 high, .50 deep, turned -.5
  { x: 0.113, z: 11.049, g: () => { const b = new THREE.BoxGeometry(0.56, 0.60, 0.50); b.rotateY(-0.5); b.translate(0, 0.30, 0); return b; } },
  // snowman: cone, radius .26 below and .10 above, .87 high
  { x: -0.970, z: 12.534, g: () => { const c = new THREE.CylinderGeometry(0.10, 0.26, 0.87, 12); c.translate(0, 0.435, 0); return c; } },
  // bauble: ball, radius .31
  { x: 0.616, z: 13.999, g: () => { const s = new THREE.SphereGeometry(0.31, 12, 9); s.translate(0, 0.31, 0); return s; } },
  // stocking: box .34 wide, .84 high, .22 deep
  { x: -1.386, z: 15.423, g: () => { const b = new THREE.BoxGeometry(0.34, 0.84, 0.22); b.translate(0, 0.42, 0); return b; } },
  // bell: cone .35 to .12, .87 high
  { x: 1.122, z: 16.785, g: () => { const c = new THREE.CylinderGeometry(0.12, 0.35, 0.87, 12); c.translate(0, 0.435, 0); return c; } },
  // wreath: ring, radius .36, tube .13, middle .49 high
  { x: -1.852, z: 18.199, g: () => { const t = new THREE.TorusGeometry(0.36, 0.13, 10, 20); t.translate(0, 0.49, 0); return t; } },
  // hat: cone .36 to .16, .85 high
  { x: 1.617, z: 19.356, g: () => { const c = new THREE.CylinderGeometry(0.16, 0.36, 0.85, 12); c.translate(0, 0.425, 0); return c; } },
  // house: box .92 wide, .62 high, .80 deep, turned .6, on it a four-sided roof of radius .68,
  // .53 high
  { x: -2.085, z: 20.449, g: () => {
    const b = new THREE.BoxGeometry(0.92, 0.62, 0.80); b.rotateY(0.6); b.translate(0, 0.31, 0);
    const r = new THREE.ConeGeometry(0.68, 0.53, 4); r.rotateY(Math.PI / 4); r.translate(0, 0.62 + 0.265, 0);
    return mergeTwo(b, r);
  } },
];

// the two gates' posts and cloth strips, from f543 on: posts of radius .024, .80 high at
// x -.747 and .226 z 24.03 (2027) and .92 high at x -.959 and .294 z 10.10 (2026); the cloth's
// shadow is light and soft, so it lies as strips .036 high with gaps between
const GATES = [
  { x: -0.2605, z: 24.03, posts: [[-0.747, 0.80], [0.226, 0.80]], strips: [[0.54, 0.973], [0.60, 0.973], [0.66, 0.973], [0.72, 0.973], [0.78, 0.973]] },
  { x: -0.3325, z: 10.10, posts: [[-0.959, 0.92], [0.294, 0.92]], strips: [[0.80, 1.253]] },
];

// merge two non-indexed-ready geometries by hand (no addon import): position + normal only
function mergeTwo(a, b) {
  const pa = a.toNonIndexed(), pb = b.toNonIndexed();
  const na = pa.getAttribute("position").count, nb = pb.getAttribute("position").count;
  const pos = new Float32Array((na + nb) * 3), nor = new Float32Array((na + nb) * 3);
  pos.set(pa.getAttribute("position").array, 0);
  pos.set(pb.getAttribute("position").array, na * 3);
  nor.set(pa.getAttribute("normal").array, 0);
  nor.set(pb.getAttribute("normal").array, na * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  return g;
}

export function makeMapShadows() {
  const group = new THREE.Group();
  // neither colour nor depth is written: the stand-ins are seen only in the shadow map
  const matCone = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const matDisc = matCone.clone();
  matDisc.shadowSide = THREE.DoubleSide;
  const add = (parent, geo, mat) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = false;
    m.frustumCulled = false;
    m.userData.thingPart = true;
    parent.add(m);
    return m;
  };

  // the trees: a cone on its foot, radius .55 W height 2.3 W, and a flat disc of the same
  // radius .15 above the snow (upright, however the tree leans)
  const treeG = new THREE.Group();
  for (const f of mapShadowFeet()) {
    const R = 0.55 * f.W, H = 2.3 * f.W;
    const cone = new THREE.ConeGeometry(R, H, 12);
    cone.translate(0, H / 2, 0);
    const mc = add(treeG, cone, matCone);
    mc.position.set(f.x, 0, f.z);
    const disc = new THREE.CircleGeometry(R, 16);
    disc.rotateX(-Math.PI / 2);
    const md = add(treeG, disc, matDisc);
    md.position.set(f.x, 0.15, f.z);
  }
  group.add(treeG);

  // the things: one sub-group per thing at its foot, so the flight factor scales it from the
  // ground about its own foot
  const thingG = new THREE.Group();
  const thingSubs = [];
  for (const t of THINGS) {
    const sub = new THREE.Group();
    sub.position.set(t.x, 0, t.z);
    add(sub, t.g(), matCone);
    thingG.add(sub);
    thingSubs.push(sub);
  }
  group.add(thingG);

  // the gates, from f543 on
  const gateG = new THREE.Group();
  const gateSubs = [];
  for (const gt of GATES) {
    const sub = new THREE.Group();
    sub.position.set(gt.x, 0, gt.z);
    for (const [dx, h] of gt.posts) {
      const p = new THREE.CylinderGeometry(0.024, 0.024, h, 8);
      p.translate(dx, h / 2, 0);
      add(sub, p, matCone);
    }
    for (const [y, w] of gt.strips) {
      const s = new THREE.BoxGeometry(w, 0.036, 0.02);
      s.translate(0, y, 0);
      add(sub, s, matCone);
    }
    gateG.add(sub);
    gateSubs.push(sub);
  }
  group.add(gateG);
  group.visible = false;

  function update(id, tf0) {
    const map = id === "S16" || id === "S17";
    group.visible = map;
    if (!map) return;
    const s = id === "S16" ? Math.min(1, 0.58 + 0.024 * (tf0 - 526)) : 1;
    for (const sub of thingSubs) sub.scale.setScalar(s);
    const gates = tf0 >= 543;
    gateG.visible = gates;
    if (gates) for (const sub of gateSubs) sub.scale.setScalar(s);
  }

  return { group, update };
}