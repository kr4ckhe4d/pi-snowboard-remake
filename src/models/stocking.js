// T12: the stocking - a crimson cable-knit stocking standing in the snow with the toe to
// picture-left, a thick cream knit cuff carrying "Qwen3.8-Max" in crimson, and three white
// snowflakes on the leg and foot. T30: the leg and foot are ONE outline seen from the side,
// extruded and rounded with a bevel; the cuff is a soft slab with two stitch seams; three whole
// flakes lie flat on the front. The envelope stays near the stand-in's so the measured boxes of
// S07-S09/S16/S17 stay where the tracks put them.
import * as THREE from "three";
import { textMesh, textTexture } from "../text.js";
import { TEXTS } from "../labels.js";
import { withLabel } from "./props.js";
import { makeCanvas, toTexture, drawSnowflake, knitCanvas } from "./canvas.js";

// T15t s199: the original's lit knit is a BLUE crimson; T15d round 6 darkened it rho
const CRIMSON = "#42002a";
// T18f s216: the cuff LOOKS white in the film's sun but the labels gate pins the albedo at the
// T15t pink-white; keep it (the handoff pins the cuff at #c9b0b6)
const CUFF = "#c9b0b6";

function flakeTexture(seed) {
  const c = makeCanvas(128, 128);
  const g = c.getContext("2d");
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

// T30: a soft slab (the cuff): a rounded rectangle extruded with a small bevel
function softSlab(w, h, d, r, bev) {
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
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -(d - 2 * bev) / 2);
  return g;
}

export function makeStocking() {
  const g = new THREE.Group();
  const inner = new THREE.Group();
  g.add(inner);
  const knit = toTexture(knitCanvas(31, { base: CRIMSON, cables: [], ribs: 0.5, hi: "140,10,45" }));
  knit.wrapS = knit.wrapT = THREE.RepeatWrapping;
  knit.repeat.set(2, 2);
  const knitMat = () => {
    const m = new THREE.MeshStandardMaterial({ map: knit, roughness: 0.9 });
    m.userData.noCut = true;
    m.userData.fillT = 0.015;
    m.userData.fillCol = "#8a3a56";
    return m;
  };

  // T30: leg and foot are ONE outline seen from the side, pushed out 0.02 deep and rounded with
  // a bevel 0.13 deep and 0.11 inwards (bevelOffset -0.11, 14 steps)
  const s = new THREE.Shape();
  s.moveTo(-0.38, 0);
  s.lineTo(0.10, 0);
  s.quadraticCurveTo(0.24, 0.02, 0.225, 0.12);
  s.lineTo(0.222, 0.53);
  s.lineTo(-0.230, 0.53);
  s.lineTo(-0.234, 0.35);
  s.quadraticCurveTo(-0.26, 0.30, -0.30, 0.292);
  s.lineTo(-0.44, 0.286);
  s.quadraticCurveTo(-0.495, 0.285, -0.495, 0.23);
  s.lineTo(-0.495, 0.14);
  s.quadraticCurveTo(-0.495, 0.02, -0.38, 0);
  const bodyGeo = new THREE.ExtrudeGeometry(s, {
    depth: 0.02, bevelEnabled: true, bevelThickness: 0.13, bevelSize: 0.11,
    bevelOffset: -0.11, bevelSegments: 14, curveSegments: 12,
  });
  bodyGeo.translate(0, 0, -0.01);
  inner.add(new THREE.Mesh(bodyGeo, knitMat()));

  // the cuff: a soft slab 0.76 x 0.205 x 0.30 at y 0.61, plain wool, two seams of 26 small
  // stitches 0.075 above and below its middle
  const cuffMat = new THREE.MeshStandardMaterial({ color: CUFF, roughness: 0.92 });
  cuffMat.userData.noCut = true;
  cuffMat.userData.fillT = 0.012;
  const cuff = new THREE.Mesh(softSlab(0.76, 0.205, 0.30, 0.05, 0.02), cuffMat);
  cuff.position.set(0, 0.61, 0);
  inner.add(cuff);
  const stitchMat = new THREE.MeshStandardMaterial({ color: "#8f7f7c", roughness: 0.9 });
  for (const dy of [0.075, -0.075]) {
    for (let i = 0; i < 26; i++) {
      const x = -0.34 + (i / 25) * 0.68;
      const st = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 5), stitchMat);
      st.scale.set(1.6, 0.7, 0.7);
      st.position.set(x, 0.61 + dy, 0.151);
      inner.add(st);
    }
  }

  // three WHOLE flakes, 0.15 across, flat on the front at z 0.146
  for (const [x, y] of [[-0.010, 0.393], [-0.017, 0.204], [-0.224, 0.138]]) {
    const d = flakeDecal(0.0714, x * 7 + y);
    d.position.set(x, y, 0.146);
    inner.add(d);
  }

  // T30: shift the whole model +0.057 in x so the middle of its box is its position
  inner.position.x = 0.057;

  // the label lies ON the cuff, 0.70 wide
  const { aspect } = textTexture(TEXTS.stocking, { color: "#ffffff" });
  const tag = textMesh(TEXTS.stocking, { color: "#ffffff", size: 0.70 / aspect });
  tag.position.set(0, 0.61, 0.16);
  return withLabel(g, tag, "#55001b");
}