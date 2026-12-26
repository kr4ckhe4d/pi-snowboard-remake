// T11: the bauble - a glass ball with crimson and green bands, gold pinstripes, gold snowflakes,
// dots, diamonds and fir sprigs, a faceted gold cap and ring: "Qwen3.7" in gold round the middle
// band. The bands live in the sphere's canvas (rotationally symmetric, no seam worry); the name
// is a cylinder section hugging the ball at +z, the side the shots' cameras look from.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { mat, withLabel } from "./props.js";
import { makeCanvas, toTexture, drawSnowflake, drawSprig, textCanvas } from "./canvas.js";

// T15t s201: the render read salmon #cd7772 against the original's crimson #7e0e2c-#a55356 -
// the albedo was ~2x too light; the original's mid green is #4f7644, the motifs pale gold
const CRIMSON = "#5c0a1e";
// T18f: the bands are a DEEP CLEAR GREEN (#496d44 in the picture); the old #4f7644 rendered the
// olive #9ea462 cluster the things gate flags as "not in the original"
const GREEN = "#285835";
const GOLD = "#a8845c";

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
    const n = 20;
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * w;
      const y = ((v0 + v1) / 2) * h;
      // T15t s202: the original's motifs are half as big (7% of the box, not 14%)
      const s = h * 0.024;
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
  // T15t s201: measured on the original's green mask - the bands sat ~4% of the box too high
  // T15t s201 round 3: the lower band and the name measured ~12% of the box above the
  // original's (name y45-60 vs y60-75, lower band y62-76 vs y80-90)
  band(0.31, 0.45);
  // T15t s202: the lower band measured ~1.5 box rows too low (olive at rows 20-22 where the
  // original's is 19-21) - lift it and its pinstripes with it
  band(0.65, 0.745);
  line(0.29, 0.31);
  line(0.45, 0.47);
  line(0.63, 0.65);
  line(0.745, 0.765);
  // rows of upright fir sprigs above and below the bands, with dots between. T15t s202: at
  // h*0.09 the 16 sprigs merged into a near-continuous gold ring at high latitude (salmon rows
  // 5-8, grey row 23); the original's sprig rows are one thin row hugging cap and base
  for (const v of [0.17, 0.875]) {
    const n = 16;
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * w;
      drawSprig(g, x, v * h, h * 0.055, GOLD);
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
  // T15t s201: 0.83 measured x0.875 the original's box at f144 - the margins flooded the alike
  // cells; 0.92 puts the projected box at ~x0.98 (place/size still inside their bands)
  const p = new THREE.Group();
  p.scale.setScalar(0.92);
  g.add(p);
  // T15t s201: clearcoat 0.12 frosted the whole ball (salmon + pale bands); the original's
  // glass is deep with a tight highlight
  const ballMat = new THREE.MeshPhysicalMaterial({ map: ballTexture(), roughness: 0.5, clearcoat: 0.05, clearcoatRoughness: 0.5 });
  // T15j: keep the band albedo (noCut) with a low fill floor so the crimson/olive bands read under
  // sun and shade instead of being lifted to one bright cluster by the fill + clearcoat.
  ballMat.userData.noCut = true;
  // T15t s202 round 2: a red fill floor (#7a2030) turned the GREEN bands gold (the fill is a
  // bigger share of the band albedo than of the crimson) - the mauve floor stays
  ballMat.userData.fillT = 0.03;
  ballMat.userData.fillCol = "#8a5a66";
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.38, 40, 28), ballMat);
  ball.position.y = 0.38;
  p.add(ball);

  // T15t s201: metal without an envMap read as a dark shade side and a yellow lit side; the
  // original's cap is tan gold (#a87d63 lit, #9b7269 shade) - cut the metal, tan-er base
  const gold = mat("#9b7a5c", 0.5, 0.2);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.086, 0.09, 12), gold.clone());
  cap.material.flatShading = true;
  cap.position.y = 0.79;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.010, 8, 20), gold);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.75;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.009, 8, 22), gold);
  ring.position.y = 0.885;
  p.add(cap, collar, ring);

  // the name on a cylinder section just outside the ball, centred on +z
  const tagMat = new THREE.MeshBasicMaterial({
    map: toTexture(textCanvas(TEXTS.bauble, { aspect: (0.385 * 2.6) / 0.3, color: "#ffffff" })),
    transparent: true, toneMapped: false, depthWrite: false, side: THREE.FrontSide,
  });
  // T15t s201: the name measured at y45-70 of the box, the original's at y60-75 (and the
  // label's glyph box at 150 is y56-71) - drop it below the ball's equator and shorten it
  // T15t s202: the name measured 1.5 rows low and ~4 columns narrow (the original's glow warms
  // rows 14-16 out to x93%); raise it and open the arc so the glyphs reach the original's width
  // T18f look batch: the measured word is squeezed flat - letters 1.5x high, word 0.9x wide
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.385, 0.225, 32, 1, true, -1.17, 2.34), tagMat);
  tag.position.y = 0.32;
  p.add(tag);

  withLabel(p, tag, "#ecc9a0");
  // T15t s201: the 1.7x halo flooded the cells above and below the name with cream (#d4d093
  // against the original's crimson); the original's glow hugs the glyphs
  p.userData.label.halo.scale.multiply(new THREE.Vector3(0.62, 0.4, 1));
  g.userData.label = p.userData.label;
  return g;
}