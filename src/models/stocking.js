// T12: the stocking - a crimson cable-knit stocking standing in the snow with the toe to
// picture-left, a thick cream knit cuff carrying "Qwen3.8-Max" in crimson, and three white
// snowflakes on the leg and foot. The envelope is ~0.79 x 0.72 (w x h) so the measured boxes of
// S07-S09/S16/S17 stay where the tracks put them.
import * as THREE from "three";
import { textMesh } from "../text.js";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { makeCanvas, toTexture, drawSnowflake, knitCanvas } from "./canvas.js";

// T15d round 6: stocking reads a touch too light at the gate (#905e64 vs #854256); CRIMSON
// darkened rho (0.9,0.8,0.9) in linear. The cuff was PINK - the original's cuff is the warm
// cream the T15j note measured on the sunlit part (#cdb5ac), with the dark-crimson name on it
// T15j batch 2 round 2: the stocking is FULLY LIT in S07/S08 (no shaded part at the fill floor),
// so a lighter albedo only brightens the single cluster; back to the batch-1 value.
// T15t s199: the original's lit knit is a BLUE crimson (#7f0731, G 1-16 B 39-65) - the warm
// film sun rendered the old #40001c orange-lit (#84172e); albedo gains blue. The original's
// cuff is a pink-white (#dccccf lit, #bb9fac shade), not the tan #d6c0b3 the old #cdb5ac
// rendered under the same sun.
const CRIMSON = "#42002a";
// T18f s216: the cuff LOOKS white in the film's sun but the labels gate (stocking 222/231 fell
// to x0.39 at #d9d2c8) pins the albedo at the T15t pink-white; keep it
const CUFF = "#c9b0b6";

function flakeTexture(seed) {
  const c = makeCanvas(128, 128);
  const g = c.getContext("2d");
  // T18f: the original's flakes are WHITE on the knit, not pink; T18f s218: thin arms (lw 3.2)
  drawSnowflake(g, 64, 64, 56, "rgba(250,246,244,0.85)", seed, 3.2);
  return toTexture(c);
}

function flakeDecal(r, seed) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(r * 2.1, r * 2.1),
    new THREE.MeshBasicMaterial({ map: flakeTexture(seed), transparent: true, toneMapped: false, depthWrite: false }),
  );
  return m;
}

// A flake that hugs the foot: a patch of the foot ellipsoid, a hair above its surface, with the
// flake texture mapped across the patch (a flat plane would float off the rounded toe).
// FOOT holds the foot ellipsoid's scale/centre so the patch and the flake stay on its skin.
// T18f: ONE foot - a single wide mass (the old heel + fillet spheres left a cleft at the heel)
// T18f s217: the toe grew 0.04 left in round 1 and the f240 alike cell (x0-25 y75-100) went mauve
// against the original's dark crimson - the toe is back at its s214 extent; the LEG and ankle
// keep the leftward growth (the 192/222 cells were leg-zone)
const FOOT = { s: [0.38, 0.2, 0.165], p: [-0.045, 0.2, 0] };
// T18f s218: the alike left column (x0-25%) was white-flooded by this patch sitting on the TOE
// TIP at every gated frame (the original's foot flake sits at the middle of the foot mass,
// frames 189/192/198/212/225); phi centre moved from PI/4 to 1.16 rad so the patch lands at
// world x ~ -0.20..-0.05 (box x ~28-48%) and the toe tip reads plain crimson like the original's
function flakePatch(seed) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(1, 16, 12, 1.16 - 0.22, 0.44, Math.PI / 2 - 0.36, 0.72),
    new THREE.MeshBasicMaterial({ map: flakeTexture(seed), transparent: true, toneMapped: false, depthWrite: false }),
  );
  m.scale.set(FOOT.s[0] * 1.004, FOOT.s[1] * 1.004, FOOT.s[2] * 1.004);
  m.position.set(...FOOT.p);
  return m;
}

export function makeStocking() {
  const g = new THREE.Group();
  // T15t s199: the cable braids at u 0.3/0.7 landed on the foot's front as dark "8" smudges
  // the original does not have there; the knit reads as rib rows + slanted stitches alone
  // T18f s216: the alike stocking cells read best at the s214 knit pair (the 222 cell went the
  // wrong way with the deeper highlight)
  const knit = toTexture(knitCanvas(31, { base: CRIMSON, cables: [], ribs: 0.5, hi: "140,10,45" }));
  knit.wrapS = knit.wrapT = THREE.RepeatWrapping;
  // T18f: finer knit ribs (the old single wrap read as wide soft stripes)
  knit.repeat.set(2, 2);
  const cuffKnit = toTexture(knitCanvas(37, { base: CUFF }));
  cuffKnit.wrapS = cuffKnit.wrapT = THREE.RepeatWrapping;
  cuffKnit.repeat.set(3, 1.5);

  // the cuff: a rounded slab, wider than the leg, with the label across its front
  const shape = new THREE.Shape();
  const w = 0.74, h = 0.15, r = 0.065;
  shape.moveTo(-w / 2 + r, -h / 2);
  shape.lineTo(w / 2 - r, -h / 2);
  shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  shape.lineTo(w / 2, h / 2 - r);
  shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  shape.lineTo(-w / 2 + r, h / 2);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  shape.lineTo(-w / 2, -h / 2 + r);
  shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  // T15j: the cuff's shaded side reads as the original's mauve #873857 - keep its albedo (noCut)
  // with a low fill floor so the sky light tints the shade mauve instead of the bright fill.
  const cuffMat = new THREE.MeshStandardMaterial({ map: cuffKnit, roughness: 0.92 });
  cuffMat.userData.noCut = true;
  // T15t s199: a mauve fill floor (0.06 #b58ba0) lifted the cuff shade into the original's
  // pink-mauve but brightened the cuff behind the lit name at 222/231 and labels fell to x0.40
  // (floor 0.5) - the label gate wins, the floor stays at the T15j value
  cuffMat.userData.fillT = 0.012;
  const cuff = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.20, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.016, bevelSegments: 3, curveSegments: 10 }),
    cuffMat,
  );
  cuff.position.set(0, 0.62, -0.02);
  g.add(cuff);

  // the leg: a wide rounded column from the cuff into the foot, shallow enough to stay behind
  // the cuff's front face so the label is never cut by red
  // T15j: the crimson knit gets a lowered fill floor + kept albedo (noCut) so the sun and sky
  // shape a lit side and the self-shadow stays dark - the things gate reads that spread as the
  // original's dark #4e0015 + mauve #873857 instead of one uniform fill cluster.
  const knitMat = () => {
    const m = new THREE.MeshStandardMaterial({ map: knit, roughness: 0.9 });
    m.userData.noCut = true;
    // T15y s151: the original's shaded side of the knit is a lifted pink-mauve (B 18-26), mine fell
    // to near-black (B 0-9): a mauve emissive floor at the T15j level lifts the shade into the
    // original's dark/mauve pair without touching the lit side
    m.userData.fillT = 0.015;
    // T18f s217: fillCol #8a2a5e (less green, more blue) was tried for the 198 shade cells and
    // the gate went the wrong way (8.5 -> 9.2, the 192 toe cell pinked up): back to the s216
    // #8a3a56, which is also inside the things gate's #883a59 shade cluster
    m.userData.fillCol = "#8a3a56";
    return m;
  };
  // T18f s217: the alike cells at 192/222 read mauve because the remake's crimson mass sat
  // ~0.07-0.13 world right of the original's (the cells caught pale background): the leg and the
  // toe grow LEFT into the original's extent, the right edges stay under the cuff
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.38, 22), knitMat());
  leg.scale.set(1, 1, 0.62);
  leg.position.set(0.02, 0.45, 0);
  g.add(leg);

  // the foot: one tall toe-to-heel mass, an ankle blend filling the L and a heel bulge
  const foot = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), knitMat());
  foot.scale.set(...FOOT.s);
  foot.position.set(...FOOT.p);
  const ankle = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 12), knitMat());
  ankle.scale.set(1.15, 1.25, 1.0);
  ankle.position.set(0.05, 0.3, 0);
  g.add(foot, ankle);

  // three white snowflakes: two down the leg, one on the toe
  // T15t s199: the original's flakes are ~17% of the box wide; mine read ~13% - 1.3x bigger
  // T18f s218: the leg flakes sat ~0.12 right of the original's (box x 44-88% vs 55-75%);
  // left so they sit on the leg like frames 189/192/198
  const spots = [
    [-0.02, 0.52, 0.098, 1.1, 0.168],
    [-0.04, 0.3, 0.088, 2.2, 0.168],
  ];
  for (const [x, y, r, rot, z] of spots) {
    const d = flakeDecal(r, rot * 7);
    d.position.set(x, y, z);
    d.rotation.z = rot;
    g.add(d);
  }
  g.add(flakePatch(0.4 * 7));

  // the label: "Qwen3.8-Max" in crimson across the cuff front
  const tag = textMesh(TEXTS.stocking, { color: "#ffffff", size: 0.14 });
  tag.position.set(0, 0.62, 0.202);
  return withLabel(g, tag, "#55001b");
}