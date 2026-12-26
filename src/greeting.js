// T16: the greeting over the blurred map. Two planes in an orthographic pixel camera
// (left 0, right 720, top 0, bottom 1280) rendered AFTER film.compose() with autoClear off, so
// the words stay sharp while the map under them defocuses. The textures are drawn white and
// tinted by the material colour: line 1 "Happy Holidays!" in the brush script goes from the
// first purple to crimson between 639 and 648, line 2 "New year. New peaks." in bold green
// sans. Both fade in 636-639 and stay to the end. Each plane is sized from the cropped ink of
// its canvas so the ink lands on the measured box of reference/map.json.
import * as THREE from "three";
import { FONT_SCRIPT, FONT_SANS } from "./text.js";

// T29 s205: the gate measures the ink stroke width (n / 0.395 edges); the 7-wide round
// strokeText halo made line 1 12.1 px (orig 9.1) and line 2 9.5 (orig 4.7, cap x1.25).
// The halo width is per line now: line 1 keeps a wide halo (the bounds stretch shrinks the
// glyphs on screen), line 2 goes plain at a lighter weight.
const LINE1 = { text: "Happy Holidays!", box: [42, 552, 672, 670], font: `400 150px ${FONT_SCRIPT}`, stroke: 3 };
const LINE2 = { text: "New year. New peaks.", box: [170, 676, 548, 716], font: `500 76px ${FONT_SANS}`, stroke: 0 };
// session 61: the fade finishes by 639, not 642 - the original's line 1 is already at full
// purple (137,51,98) at 639; a smoothstep over 636-642 left it at half opacity there (pale pink).
// The colour ramp purple->crimson 639-648 is unchanged.
const FROM = 636, TO = 639;
const CRIMSON = new THREE.Color("#980d46"), PURPLE = new THREE.Color("#893362");
const GREEN = new THREE.Color("#2e7d64");

function inkTexture(line) {
  const cv = document.createElement("canvas");
  const g = cv.getContext("2d");
  g.font = line.font;
  const w = Math.ceil(g.measureText(line.text).width) + 40;
  cv.width = w; cv.height = 240;
  const g2 = cv.getContext("2d");
  g2.font = line.font;
  g2.textAlign = "center"; g2.textBaseline = "middle";
  g2.fillStyle = "#ffffff";
  g2.fillText(line.text, cv.width / 2, cv.height / 2);
  // T15r2 s169: the original's line 1 carries ~1.35x the ink of a plain fill in the same box
  // (thicker brush strokes); a round stroke pass adds the weight before the ink crop sizes it
  if (line.stroke) {
    g2.lineWidth = line.stroke;
    g2.lineJoin = "round";
    g2.lineCap = "round";
    g2.strokeStyle = "#ffffff";
    g2.strokeText(line.text, cv.width / 2, cv.height / 2);
  }
  const d = g2.getImageData(0, 0, cv.width, cv.height).data;
  let x1 = cv.width, y1 = cv.height, x2 = 0, y2 = 0;
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
    if (d[(y * cv.width + x) * 4 + 3] > 8) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
  }
  x1 = Math.max(0, x1 - 4); y1 = Math.max(0, y1 - 4);
  x2 = Math.min(cv.width, x2 + 5); y2 = Math.min(cv.height, y2 + 5);
  const out = document.createElement("canvas");
  out.width = x2 - x1; out.height = y2 - y1;
  out.getContext("2d").drawImage(cv, x1, y1, out.width, out.height, 0, 0, out.width, out.height);
  const tex = new THREE.CanvasTexture(out);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function makeGreeting() {
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, 720, 0, 1280, -100, 100);
  const group = new THREE.Group();
  scene.add(group);
  let built = false;
  let m1 = null, m2 = null;

  function build() {
    for (const [line, matOpts] of [[LINE1, {}], [LINE2, {}]]) {
      const [bx1, by1, bx2, by2] = line.box;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(bx2 - bx1, by2 - by1),
        new THREE.MeshBasicMaterial({
          map: inkTexture(line), transparent: true, opacity: 0,
          toneMapped: false, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
        }),
      );
      mesh.position.set((bx1 + bx2) / 2, (by1 + by2) / 2, 0);
      // the ortho camera's +y runs DOWN the picture; flipping about x keeps the glyphs upright
      mesh.rotation.x = Math.PI;
      mesh.renderOrder = 10;
      group.add(mesh);
      void matOpts;
      if (!m1) m1 = mesh; else m2 = mesh;
    }
    m1.material.color.copy(PURPLE);
    m2.material.color.copy(GREEN);
  }

  function update(tf) {
    if (!built) { build(); built = true; }
    const vis = tf >= FROM;
    group.visible = vis;
    if (!vis) return;
    const o = (tf - FROM) / (TO - FROM);
    const fade = o <= 0 ? 0 : o >= 1 ? 1 : o * o * (3 - 2 * o);
    m1.material.opacity = fade;
    m2.material.opacity = fade;
    // line 1 starts purple and turns crimson by ~648
    m1.material.color.copy(PURPLE).lerp(CRIMSON, Math.min(1, Math.max(0, (tf - 639) / 9)));
  }

  return { scene, cam, group, update };
}