// T53: the closing map's shadows. The map's trees and the ten things lean on the map (the
// diorama lean of T15h1), so their own shadows fall wrong. From S16's first frame they cast
// NONE (main.js switches their castShadow off); invisible upright stand-ins cast instead:
// a cone and a flat disc per map tree, one simple solid per thing and per gate. The material
// writes neither colour nor depth, so the stand-ins are never seen; every mesh carries
// thingPart so the `stay` rule leaves them out. three.js draws only a caster's BACK faces into
// the shadow map, so a closed cone alone leaves lit snow under itself: the disc casts with both
// sides (shadowSide), the cone does not, or it would shade the tree inside it.
// In S16 the things' stand-ins grow with the task's T66a factor (.66 at f526 to 1 at f546,
// .985 at f550); the gates' shadows are the upright stand-ins until f542 and the small gate
// stand-ins from f543 on.
import * as THREE from "three";
import { track } from "./timeline.js";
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
// T94: the old task's post places were places IN THE WORLD and the code added them to the
// gate's place once more (20 px too far left); measured from the gate's middle (x -.2605 and
// -.3325) the posts are at -.545 and .428 (2027) and -.700 and .553 (2026), radius .034
const GATES = [
  { x: -0.2605, z: 24.03, posts: [[-0.545, 0.80], [0.428, 0.80]], strips: [[0.54, 0.973], [0.60, 0.973], [0.66, 0.973], [0.72, 0.973], [0.78, 0.973]] },
  { x: -0.3325, z: 10.10, posts: [[-0.700, 0.92], [0.553, 0.92]], strips: [[0.80, 1.253]] },
];

// T66a: the upright stand-ins that cast the gates' shadows UNTIL f542, at the standing gates'
// places and sizes (2027 at x -.305 z 23.84: posts +- .55, 1.02 high, seven cloth strips 1.12
// wide at the heights .75 .79 .83 .87 .91 .95 .99; 2026 at x -.333 z 10.115: posts +- .53, .98
// high, strips 1.08 wide at .76 .84 .92). They do not grow with the climb.
const GATES_EARLY = [
  { x: -0.305, z: 23.84, posts: [[-0.55, 1.02], [0.55, 1.02]], strips: [[0.75, 1.12], [0.79, 1.12], [0.83, 1.12], [0.87, 1.12], [0.91, 1.12], [0.95, 1.12], [0.99, 1.12]] },
  { x: -0.333, z: 10.115, posts: [[-0.53, 0.98], [0.53, 0.98]], strips: [[0.76, 1.08], [0.84, 1.08], [0.92, 1.08]] },
];

// T66a: the common factor of the things' stand-ins during the climb (the task's table)
const SHADOW_S = track([
  [526, 0.66], [528, 0.70], [530, 0.73], [532, 0.74], [534, 0.77], [537, 0.82],
  [540, 0.89], [543, 0.96], [546, 1], [550, 0.985], [554, 1],
]);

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
  // radius .15 above the snow (upright, however the tree leans). T67: the eight trees whose
  // stand-ins were too high carry the task's factor - H = 2.3 W f, R = .55 W (.75 + .25 f),
  // and the second and third of them stand as blunt cylinders (top .55 of the lower one's,
  // lower one x 1.1); the outside cone at (-70,1035) is .48 as high with its radius unchanged
  const treeG = new THREE.Group();
  for (const f of mapShadowFeet()) {
    const R = 0.55 * f.W * (f.rKeep ? 1 : 0.75 + 0.25 * f.f), H = 2.3 * f.W * f.f;
    const cone = f.blunt
      ? new THREE.CylinderGeometry(R * 1.1 * 0.55, R * 1.1, H, 12)
      : new THREE.ConeGeometry(R, H, 12);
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
  const buildGate = (gt, pr) => {
    const sub = new THREE.Group();
    sub.position.set(gt.x, 0, gt.z);
    for (const [dx, h] of gt.posts) {
      const p = new THREE.CylinderGeometry(pr, pr, h, 8);
      p.translate(dx, h / 2, 0);
      add(sub, p, matCone);
    }
    for (const [y, w] of gt.strips) {
      const s = new THREE.BoxGeometry(w, 0.036, 0.02);
      s.translate(0, y, 0);
      add(sub, s, matCone);
    }
    return sub;
  };
  for (const gt of GATES) {
    const sub = buildGate(gt, 0.034);
    gateG.add(sub);
    gateSubs.push(sub);
  }
  group.add(gateG);
  // T66a: the upright stand-ins of f526-542 (they do not grow with the climb)
  const earlyG = new THREE.Group();
  for (const gt of GATES_EARLY) earlyG.add(buildGate(gt, 0.027));
  group.add(earlyG);
  group.visible = false;

  function update(id, tf0) {
    const map = id === "S16" || id === "S17";
    group.visible = map;
    if (!map) return;
    const s = id === "S16" ? SHADOW_S(tf0) : 1;
    for (const sub of thingSubs) sub.scale.setScalar(s);
    // T66a: until f542 the upright stand-ins cast, from f543 on the old small ones
    earlyG.visible = id === "S16" && tf0 < 543;
    const gates = tf0 >= 543;
    gateG.visible = gates;
    if (gates) for (const sub of gateSubs) sub.scale.setScalar(s);
  }

  return { group, update };
}