// T11: the bauble - a glass ball with crimson and green bands, gold pinstripes, gold snowflakes,
// dots, diamonds and fir sprigs, a faceted gold cap and ring: "Qwen3.7" in gold round the middle
// band. The bands live in the sphere's canvas (rotationally symmetric, no seam worry); the name
// is a cylinder section hugging the ball at +z, the side the shots' cameras look from.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { makeCanvas, toTexture, drawSnowflake, drawSprig, textCanvas } from "./canvas.js";

// T15d: albedo retune (things gate): the bands were too light
const CRIMSON = "#480328";
// T15j batch 2 round 2: the bauble is glass (clearcoat) - reflections lift the whole ball, so a
// darker olive only widened the extra (#8f8a50); back to the batch-1 green.
const GREEN = "#4a7a48";
const GOLD = "#985a52";

function ballTexture() {
  const w = 1024, h = 512;
  const c = makeCanvas(w, h);
  const g = c.getContext("2d");
  g.fillStyle = CRIMSON;
  g.fillRect(0, 0, w, h);
  const line = (y0, y1) => {
    g.fillStyle = GOLD;
    g.fillRect(0, y0 * h, w, (y1 - y0) * h);
  };
  // green bands with gold motifs, pinstripes at their edges
  const band = (v0, v1) => {
    g.fillStyle = GREEN;
    g.fillRect(0, v0 * h, w, (v1 - v0) * h);
    const n = 16;
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * w;
      const y = ((v0 + v1) / 2) * h;
      const s = h * 0.05;
      const k = i % 4;
      if (k === 0) drawSnowflake(g, x, y, s * 1.5, GOLD);
      else if (k === 1 || k === 3) {
        g.fillStyle = GOLD;
        g.beginPath();
        g.arc(x, y, s * 0.28, 0, 7);
        g.fill();
      } else {
        g.save();
        g.translate(x, y);
        g.rotate(Math.PI / 4);
        g.fillStyle = GOLD;
        g.fillRect(-s * 0.28, -s * 0.28, s * 0.56, s * 0.56);
        g.restore();
      }
    }
  };
  band(0.205, 0.345);
  band(0.655, 0.795);
  line(0.185, 0.205);
  line(0.345, 0.365);
  line(0.635, 0.655);
  line(0.795, 0.815);
  // rows of upright fir sprigs above and below the bands, with dots between
  for (const v of [0.13, 0.87]) {
    const n = 16;
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * w;
      drawSprig(g, x, v * h, h * 0.09, GOLD);
      if (i % 2 === 0) {
        g.fillStyle = GOLD;
        g.beginPath();
        g.arc(x + w / n / 2, v * h, h * 0.011, 0, 7);
        g.fill();
      }
    }
  }
  return toTexture(c);
}

export function makeBauble() {
  const g = new THREE.Group();
  // T11: inner group at 0.83: the stand-in's r 0.4 ball read x1.23-1.30 against the S06 boxes;
  // 0.83 puts the projected box back on keys (w x1.02, h x0.99 at f138).
  const p = new THREE.Group();
  p.scale.setScalar(0.83);
  g.add(p);
  const ballMat = new THREE.MeshPhysicalMaterial({ map: ballTexture(), roughness: 0.4, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  // T15j: keep the band albedo (noCut) with a low fill floor so the crimson/olive bands read under
  // sun and shade instead of being lifted to one bright cluster by the fill + clearcoat.
  ballMat.userData.noCut = true;
  ballMat.userData.fillT = 0.012;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.38, 40, 28), ballMat);
  ball.position.y = 0.38;
  p.add(ball);

  const gold = mat("#c29f33", 0.4, 0.4);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.11, 12), gold.clone());
  cap.material.flatShading = true;
  cap.position.y = 0.8;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.012, 8, 20), gold);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.75;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 22), gold);
  ring.position.y = 0.885;
  p.add(cap, collar, ring);

  // the name on a cylinder section just outside the ball, centred on +z
  const tagMat = new THREE.MeshBasicMaterial({
    map: toTexture(textCanvas(TEXTS.bauble, { aspect: (0.385 * 2.2) / 0.3, color: "#ffffff" })),
    transparent: true, toneMapped: false, depthWrite: false, side: THREE.FrontSide,
  });
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.385, 0.3, 32, 1, true, -1.1, 2.2), tagMat);
  tag.position.y = 0.38;
  p.add(tag);

  withLabel(p, tag, "#ecc9a0");
  g.userData.label = p.userData.label;
  return g;
}