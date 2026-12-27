// T75 PART 1: the gift - a beige-gold box with a pillow lid, pale printed snowflakes, a crimson
// ribbon flat on all four sides and crossing on the lid, a big bow of two loops and two notched
// tails, and a cream card on a thin cord: "Qwen3.5" in crimson. Built to the measured numbers:
// box .66 x .455 x .60 (middle y .2075), lid .712 x .116 x .652 (middle y .492), whole model
// x .955, and in S03 the whole thing leans .09 towards the camera about its front lower edge.
import * as THREE from "three";
import { makeRng } from "../rng.js";
import { textMesh } from "../text.js";
import { TEXTS } from "../labels.js";
import { withLabel } from "./props.js";
import { RIBBON } from "./kit.js";
import { makeCanvas, toTexture, drawSnowflake } from "./canvas.js";

// a soft rounded box - an extruded rounded rectangle with a bevel, so the edges and corners are
// rounded by `r` and the faces stay flat between them
function roundedBox(w, h, d, r, bev) {
  const s = new THREE.Shape();
  const x = -w / 2 + r, y = -h / 2 + r, W = w - 2 * r, H = h - 2 * r;
  s.moveTo(x, -h / 2);
  s.lineTo(x + W, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, y);
  s.lineTo(w / 2, y + H);
  s.quadraticCurveTo(w / 2, h / 2, x + W, h / 2);
  s.lineTo(x, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y + H);
  s.lineTo(-w / 2, y);
  s.quadraticCurveTo(-w / 2, -h / 2, x, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: 4 });
  g.translate(0, 0, -(d - 2 * bev) / 2);
  return g;
}

// the lid is a pillow: every face bulges a little along its normal, nothing at the edges
function pillow(g, w, h, d, amp) {
  const p = g.getAttribute("position"), n = g.getAttribute("normal");
  for (let i = 0; i < p.count; i++) {
    const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
    const ax = Math.abs(nx) >= Math.abs(ny) && Math.abs(nx) >= Math.abs(nz) ? 0 : Math.abs(ny) >= Math.abs(nz) ? 1 : 2;
    const u = ax === 0 ? p.getZ(i) / (d / 2) : p.getX(i) / (w / 2);
    const v = ax === 1 ? p.getZ(i) / (d / 2) : ax === 2 ? p.getX(i) / (w / 2) : p.getY(i) / (h / 2);
    const bulge = amp * (1 - u * u) * (1 - v * v);
    const q = ax === 0 ? p.getX(i) : ax === 1 ? p.getY(i) : p.getZ(i);
    const dir = Math.sign(ax === 0 ? nx : ax === 1 ? ny : nz) || 1;
    if (ax === 0) p.setX(i, q + bulge * dir); else if (ax === 1) p.setY(i, q + bulge * dir); else p.setZ(i, q + bulge * dir);
  }
  p.needsUpdate = true;
  return g;
}

// a printed snowflake decal: a thin plane a hair in front of the face, #c9b8a6 at 55 %
function flakeDecal(radius, seed) {
  const c = makeCanvas(128, 128);
  const g = c.getContext("2d");
  g.globalAlpha = 0.55;
  drawSnowflake(g, 64, 64, 56, "#c9b8a6", makeRng(seed).range(0, Math.PI));
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * (128 / 56), radius * (128 / 56)),
    new THREE.MeshStandardMaterial({ map: toTexture(c), transparent: true, roughness: 0.62, depthWrite: false }),
  );
  m.castShadow = false;
  return m;
}

export function makeGift() {
  const g = new THREE.Group();
  // in S03 the whole gift leans .09 towards the camera, turned about its front lower edge (z .30),
  // so that one sees the top of the lid
  const lean = new THREE.Group();
  lean.position.set(0, 0, 0.30);
  lean.rotation.x = 0.09;
  const upright = new THREE.Group();
  upright.position.set(0, 0, -0.30);
  const model = new THREE.Group();
  model.scale.setScalar(0.955);
  lean.add(upright);
  upright.add(model);
  g.add(lean);

  const paper = (color) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.62 });
    m.userData.fillT = 0.05;
    return m;
  };
  const box = new THREE.Mesh(roundedBox(0.66, 0.455, 0.60, 0.012, 0.012), paper("#94836e"));
  box.position.y = 0.2075;
  // T77c PART 0: the lid's faces are FLAT - the .009 pillow swallowed the two ribbon bands that
  // cross the lid's top, and they must be seen crossing there
  const lid = new THREE.Mesh(roundedBox(0.712, 0.116, 0.652, 0.012, 0.012), paper("#80705e"));
  lid.position.y = 0.492;
  model.add(box, lid);

  // the printed flakes: x and y in shares of the face from its upper left corner, radius in
  // shares of its width, .0015 before the faces
  const front = [[.164, .735, .082], [.826, .624, .078], [.051, .254, .050], [.412, .696, .053], [.653, .934, .050], [.936, .90, .042], [.278, .97, .042], [.955, .204, .060]];
  front.forEach(([fx, fy, fr], i) => {
    const f = flakeDecal(fr * 0.66, 60 + i);
    f.position.set((fx - 0.5) * 0.66, 0.435 - fy * 0.455, 0.3015);
    model.add(f);
  });
  const lidFront = [[.095, .62, .046], [.30, .45, .050], [.70, .42, .043], [.90, .50, .043]];
  lidFront.forEach(([fx, fy, fr], i) => {
    const f = flakeDecal(fr * 0.712, 70 + i);
    f.position.set((fx - 0.5) * 0.712, 0.55 - fy * 0.116, 0.3275);
    model.add(f);
  });
  const lidTop = [[.17, .62, .055], [.17, .25, .040], [.82, .72, .055], [.80, .22, .050], [.36, .85, .045]];
  lidTop.forEach(([fx, fy, fr], i) => {
    const f = flakeDecal(fr * 0.712, 80 + i);
    f.rotation.x = -Math.PI / 2;
    // T77c: roundedBox's bevel grows the shape plane by bev, so the lid's top face is at
    // 0.492 + 0.058 + 0.012 = 0.562, not 0.55 - the flakes sat buried in the lid
    f.position.set((fx - 0.5) * 0.712, 0.5635, -0.326 + fy * 0.652);
    model.add(f);
  });

  // the ribbon: #460530, .094 wide, flat on box and lid (.003 proud) on all four sides, crossing
  // on the lid
  // T77c PART 0: the ribbon's .25 is the specularIntensity of a physical material, metalness 0
  // (the metalness made the right tail glare pink)
  const rib = new THREE.MeshPhysicalMaterial({ color: "#460530", roughness: 0.6, metalness: 0, specularIntensity: 0.25 });
  rib.userData.fillT = 0.016;
  rib.userData.fillCol = "#7a0034";
  const band = (w, h, d, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), rib);
    m.position.set(x, y, z);
    model.add(m);
    return m;
  };
  band(0.094, 0.455, 0.006, 0, 0.2075, 0.30);   // box front
  band(0.094, 0.455, 0.006, 0, 0.2075, -0.30);  // box back
  // T77c: the bevel grows the box/lid by bev in x and y (their faces are at 0.342/0.368 and the
  // lid top at 0.562) but not in z, so the side and lid-top bands sat buried inside the paper
  band(0.006, 0.455, 0.094, 0.342, 0.2075, 0);   // box sides
  band(0.006, 0.455, 0.094, -0.342, 0.2075, 0);
  band(0.094, 0.116, 0.006, 0, 0.492, 0.326);   // lid front
  band(0.094, 0.116, 0.006, 0, 0.492, -0.326);  // lid back
  band(0.006, 0.116, 0.094, 0.368, 0.492, 0);   // lid sides
  band(0.006, 0.116, 0.094, -0.368, 0.492, 0);
  band(0.742, 0.006, 0.094, 0, 0.562, 0);       // over the lid top, crossing
  band(0.094, 0.006, 0.658, 0, 0.562, 0);

  // the bow: two loops and two tails of RIBBON, a knotted ball between them
  const bow = new THREE.Group();
  bow.position.set(0.004, 0.586, 0.020);
  model.add(bow);
  const silk = new THREE.MeshPhysicalMaterial({ color: "#460530", roughness: 0.44, metalness: 0, specularIntensity: 0.30, side: THREE.DoubleSide });
  silk.userData.fillT = 0.016;
  silk.userData.fillCol = "#7a0034";
  const loopPath = [[.012, .010, 0], [.055, .034, .004], [.112, .076, .006], [.164, .094, .006], [.200, .076, .006], [.200, .040, .006], [.160, .016, .006], [.095, .008, .004], [.012, .004, .002]];
  const mir = ps => ps.map(([x, y, z]) => [-x, y, z]);
  for (const ps of [loopPath, mir(loopPath)]) {
    bow.add(new THREE.Mesh(RIBBON(ps, 0.098, 0.60, { kind: "loop" }), silk));
  }
  const tailPath = [[.010, -.006, .030], [.080, -.024, .100], [.150, -.030, .150], [.232, -.031, .185]];
  for (const ps of [tailPath, mir(tailPath)]) {
    bow.add(new THREE.Mesh(RIBBON(ps, 0.105, 1.15, { kind: "tail" }), silk));
  }
  // T77c PART 0: the knot is .072 wide and .068 high (the .036/.034 were half sizes)
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 20, 14), silk);
  knot.scale.set(1, 0.944, 0.888);
  {
    const p = knot.geometry.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const th = Math.atan2(p.getZ(i), p.getX(i));
      const f = 1 + 0.07 * Math.sin(6 * th + 1.3);
      p.setX(i, p.getX(i) * f);
      p.setZ(i, p.getZ(i) * f);
    }
    p.needsUpdate = true;
  }
  knot.position.set(0, 0.002, 0.030);
  bow.add(knot);

  // the card: cream, a thin line just inside its edge, a dark hole .031 under the upper edge,
  // its right side .073 up, leaning back .05
  const c = makeCanvas(256, 122);
  const tg = c.getContext("2d");
  tg.fillStyle = "#c0aa9b";
  tg.fillRect(0, 0, 256, 122);
  tg.strokeStyle = "#a98f7c";
  tg.lineWidth = 2;
  tg.strokeRect(7, 7, 242, 108);
  tg.fillStyle = "#3a2a20";
  tg.beginPath();
  tg.arc(128, 16, 8, 0, 7);
  tg.fill();
  const card = new THREE.Mesh(
    new THREE.BoxGeometry(0.498, 0.237, 0.010),
    new THREE.MeshStandardMaterial({ map: toTexture(c), roughness: 0.7 }),
  );
  card.position.set(0.0075, 0.344, 0.340);
  card.rotation.set(-0.05, 0, 0.1468);
  model.add(card);

  // the name on the card, and the ONE thin cord from the hole up to the knot
  const name = textMesh(TEXTS.gift, { size: 0.172, color: "#ffffff" });
  name.position.set(0, -0.012, 0.008);
  card.add(name);
  // T99d: the lit letters are (.92 .74 .31) in linear light handed to withLabel, before
  // applyGlow's factor 1 + 1.4 g; quiet = no halo sprite and no label point light, they only
  // lightened the card
  withLabel(card, name, "#5e0634", new THREE.Color().setRGB(0.92, 0.74, 0.31), true);
  g.userData.label = card.userData.label;

  card.updateMatrix();
  const hole = new THREE.Vector3(0, 0.0875, 0.005).applyMatrix4(card.matrix);
  const cordPts = [hole, new THREE.Vector3(0.040, 0.505, 0.340), new THREE.Vector3(0.074, 0.561, 0.325), new THREE.Vector3(0.050, 0.578, 0.200), new THREE.Vector3(0.004, 0.588, 0.050)];
  const cord = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordPts, false, "centripetal", 0.5), 40, 0.0036, 6, false),
    new THREE.MeshStandardMaterial({ color: "#a88870", roughness: 0.6 }),
  );
  cord.castShadow = false;
  model.add(cord);

  return g;
}