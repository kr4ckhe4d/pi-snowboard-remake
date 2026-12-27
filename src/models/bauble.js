// T75 PART 3: the bauble - a crimson glass ball with two thin green bands edged in gold, a row of
// gold motifs on each band (a snowflake and a dot in turn, a snowflake exactly in front), rows of
// small gold fir twigs above and below the bands, a fluted brass cap with a scalloped lower edge
// and a hung ring, and "Qwen3.7" in cream on a cylinder section hugging the ball at +z.
// R = .349 is the ball's radius and the ball's centre sits at y = R so its bottom rests on the
// snow; every other number is a part of R above the CENTRE, latitudes in degrees. The motifs are
// drawn on the ball's own map, each wider by 1/cos(latitude) or the ball squeezes it.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { withLabel } from "./props.js";
import { TURNED } from "./kit.js";
import { makeCanvas, toTexture, textCanvas, drawSnowflake, drawSprig } from "./canvas.js";

const R = 0.349;
const D2R = Math.PI / 180;
const GOLD = "#8b7a58";

// the ball's map: the sphere's own uv (v = 1 - theta/pi, u = 0.25 at +z) becomes canvas rows and
// columns; a motif of surface radius s*R is s/pi of the height and s/(2*pi*cos lat) of the width
function ballTexture() {
  const w = 1024, h = 512;
  const c = makeCanvas(w, h);
  const g = c.getContext("2d");
  g.fillStyle = "#4c0526";
  g.fillRect(0, 0, w, h);
  const yOf = lat => (0.5 - (lat * D2R) / Math.PI) * h;
  // two green bands, each with a gold line .025 thick at both edges
  for (const [a, b] of [[31.7, 14], [-23, -40.2]]) {
    // the band's own green: desaturated so the warm sun + fill land it in the original's
    // rendered cluster #577549 (the task's #10683c rendered (58,135,60), too saturated)
    g.fillStyle = "#255b44";
    g.fillRect(0, yOf(a), w, yOf(b) - yOf(a));
    g.fillStyle = GOLD;
    const t = (0.025 / Math.PI) * h;
    g.fillRect(0, yOf(a) - t / 2, w, t);
    g.fillRect(0, yOf(b) - t / 2, w, t);
  }
  // one motif at (lon, lat): drawn at the seam copies too so a motif straddling u = 0/1 wraps
  const at = (lon, lat, rv, draw) => {
    const rh = rv / Math.cos(lat * D2R);
    for (const dx of [-w, 0, w]) {
      const x = (0.25 + lon / 360) * w + dx;
      if (x < -rh - 6 || x > w + rh + 6) continue;
      g.save();
      g.translate(x, yOf(lat));
      g.scale(rh / rv, 1);
      draw(rv);
      g.restore();
    }
  };
  const flake = (lon, lat, rR) => at(lon, lat, (rR * h) / Math.PI, rv => drawSnowflake(g, 0, 0, rv, GOLD));
  const dot = (lon, lat, rR) => at(lon, lat, (rR * h) / Math.PI, rv => {
    g.fillStyle = GOLD;
    g.beginPath();
    g.arc(0, 0, rv, 0, 7);
    g.fill();
  });
  const twig = (lon, lat, hh) => at(lon, lat, (hh * h) / Math.PI, rv => drawSprig(g, 0, 0, rv * 1.09, GOLD));
  // 20 motifs on each band, one every 18 deg, snowflake and dot in turn, the first exactly in front
  for (const lat of [22.85, -31.6]) {
    for (let i = 0; i < 20; i++) {
      if (i % 2 === 0) flake(i * 18, lat, 0.112);
      else dot(i * 18, lat, 0.045);
    }
  }
  // 20 small twigs above the upper band (.185 and .115 high in turn at 42 and 40.5 deg) and
  // below the lower band (.11 and .08 high at -48.5 deg)
  for (let i = 0; i < 20; i++) {
    if (i % 2 === 0) twig(i * 18, 42, 0.185);
    else twig(i * 18, 40.5, 0.115);
  }
  for (let i = 0; i < 20; i++) {
    if (i % 2 === 0) twig(i * 18, -48.5, 0.11);
    else twig(i * 18, -48.5, 0.08);
  }
  // the name's band: a snowflake of .17 each side of the front and one of .10 past the side
  flake(74, -4.87, 0.17);
  flake(-74, -4.87, 0.17);
  flake(96, -4.87, 0.1);
  return toTexture(c);
}

export function makeBauble() {
  const g = new THREE.Group();
  // every number below is a part of R above the ball's centre
  const p = new THREE.Group();
  p.position.y = R;
  g.add(p);
  // everything below is in parts of R above the ball's centre
  const u = new THREE.Group();
  u.scale.setScalar(R);
  p.add(u);

  // the surface: matt like painted glass
  const ballMat = new THREE.MeshPhysicalMaterial({ map: ballTexture(), roughness: 0.5, clearcoat: 0.1, clearcoatRoughness: 0.45 });
  ballMat.userData.noCut = true;
  ballMat.userData.fillT = 0.012;
  ballMat.userData.fillCol = "#4a2c34";
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 48), ballMat);
  p.add(ball);

  // the cap: twelve flutes of 4.5 %, the lower edge scalloped by .095; its open bottom lies
  // inside the ball, and the ring hangs above it, turned .2
  const brass = new THREE.MeshStandardMaterial({ color: "#a5936c", roughness: 0.34, metalness: 0.3 });
  const cap = new THREE.Mesh(TURNED(
    [[.262, .93], [.268, .98], [.262, 1.06], [.258, 1.14], [.262, 1.19], [.245, 1.212], [.12, 1.222], [0, 1.225]],
    {
      sides: 72, rows: 64,
      rib: th => 1 - 0.045 * (0.5 + 0.5 * Math.cos(12 * th)),
      // T77c PART 0: the scallop lifts EVERY wall point below y 1.0 in proportion - the whole
      // .095 x (1 - |cos 6 theta|) at y .93, nothing at 1.0 (lifting only the first row folded
      // the scallops inside)
      edge: (th, y) => (y < 1.0 ? 0.095 * (1 - Math.abs(Math.cos(6 * th))) * Math.min(1, Math.max(0, (1.0 - y) / 0.07)) : 0),
    },
  ), brass);
  u.add(cap);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.0145, 10, 40), brass);
  ring.position.y = 1.352;
  ring.rotation.y = 0.2;
  u.add(ring);

  // the name on a cylinder of 1.012, .745 high, 1.94 wide, at -.085, rising .055 to the right
  const tagMat = new THREE.MeshBasicMaterial({
    map: toTexture(textCanvas(TEXTS.bauble, { aspect: (1.012 * 1.94) / 0.745, color: "#ffffff" })),
    transparent: true, toneMapped: false, depthWrite: false, side: THREE.FrontSide,
  });
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(1.012, 1.012, 0.745, 48, 1, true, -0.97, 1.94), tagMat);
  tag.position.y = -0.085;
  tag.rotation.z = Math.atan(0.055 / (2 * 1.012 * Math.sin(0.97)));
  u.add(tag);
  // T99d: the lit name is (1.12 .77 .26) in linear light handed to withLabel, before applyGlow's
  // factor 1 + 1.4 g
  withLabel(u, tag, "#ecc9a0", new THREE.Color().setRGB(1.12, 0.77, 0.26));
  u.userData.label.halo.scale.multiply(new THREE.Vector3(0.62, 0.4, 1));
  g.userData.label = u.userData.label;
  return g;
}