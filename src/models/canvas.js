// Canvas texture helpers shared by the thing models (T11-T13): every pattern is drawn in code
// with a fixed seed, never loaded from reference/.
import * as THREE from "three";
import { makeRng } from "../rng.js";
import { FONT_NAME } from "../text.js";

export function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export function toTexture(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// A six-armed snowflake with V branches, like the printed ones on the gift and the bauble.
// T18f s218: `lw` overrides the arm width - the stocking's flakes read as THIN arms in the
// original (white coverage 6.9% of the foot zone vs 24.8% at the default 0.15 r)
export function drawSnowflake(g, x, y, r, color, rot = 0, lw = r * 0.15) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.strokeStyle = color;
  g.lineCap = "round";
  g.lineWidth = Math.max(1.5, lw);
  for (let k = 0; k < 6; k++) {
    g.rotate(Math.PI / 3);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -r);
    g.stroke();
    for (const [t, l] of [[0.45, 0.30], [0.72, 0.22]]) {
      g.beginPath();
      g.moveTo(0, -r * t);
      g.lineTo(-r * l, -r * (t + 0.16));
      g.stroke();
      g.beginPath();
      g.moveTo(0, -r * t);
      g.lineTo(r * l, -r * (t + 0.16));
      g.stroke();
    }
  }
  g.restore();
}

// Fir-sprig motif (the gold arrows around the bauble): a stem with three pairs of up-slanted
// branches and an arrow point.
export function drawSprig(g, x, y, s, color) {
  g.save();
  g.translate(x, y);
  g.strokeStyle = color;
  g.lineCap = "round";
  g.lineWidth = Math.max(1.5, s * 0.13);
  g.beginPath();
  g.moveTo(0, s * 0.5);
  g.lineTo(0, -s * 0.42);
  g.stroke();
  for (const [t, l] of [[0.30, 0.34], [0.04, 0.42], [-0.20, 0.34]]) {
    g.beginPath();
    g.moveTo(0, s * t);
    g.lineTo(-s * l, s * (t - 0.26));
    g.stroke();
    g.beginPath();
    g.moveTo(0, s * t);
    g.lineTo(s * l, s * (t - 0.26));
    g.stroke();
  }
  g.restore();
}

// Scatter snowflakes without much overlap; `bigLow` grows them towards the bottom like the
// gift's printing.
export function scatterFlakes(g, w, h, n, seed, color, { rmin = 8, rmax = 26, y0 = 0, y1 = 1, bigLow = true } = {}) {
  const rng = makeRng(seed);
  const placed = [];
  let tries = 0;
  while (placed.length < n && tries++ < 500) {
    const x = rng.range(rmax, w - rmax);
    const y = rng.range(h * y0, h * y1);
    const t = bigLow ? y / h : rng.next();
    const r = rng.range(rmin, rmax) * (0.55 + 0.75 * t);
    if (placed.some(p => Math.hypot(p[0] - x, p[1] - y) < (p[2] + r) * 0.95)) continue;
    placed.push([x, y, r]);
    drawSnowflake(g, x, y, r, color, rng.range(0, Math.PI));
  }
  return placed;
}

// Knit look: vertical ribs plus optional horizontal stripes (the snowman's hat and scarf)
// and optional vertical cable braids (the stocking's front: T12).
// T15j: `hi` is the rib-HIGHLIGHT rgb triple (default white). On a dark crimson knit a white
// highlight lifts the map's mean colour - and with it the shade fill's hue - so the crown reads
// pink instead of the original's G~0 crimson; crimson knits pass a red highlight instead.
// `stripe` is the stripe colour (the snowman's hat bands read white in the original, not mauve).
export function knitCanvas(seed, { base = "#2e0215", stripes = [], cables = [], ribs = 1, hi = "255,255,255", stripe = "#b78ba4" } = {}) {
  const c = makeCanvas(256, 256);
  const g = c.getContext("2d");
  const rng = makeRng(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 8) {
    g.strokeStyle = `rgba(0,0,0,${0.16 * ribs})`;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x + 1, 0);
    g.lineTo(x + 1, 256);
    g.stroke();
    g.strokeStyle = `rgba(${hi},${0.10 * ribs})`;
    g.beginPath();
    g.moveTo(x + 5, 0);
    g.lineTo(x + 5, 256);
    g.stroke();
  }
  // knit rows: short slanted dashes
  g.strokeStyle = `rgba(0,0,0,${0.10 * ribs})`;
  g.lineWidth = 2;
  for (let y = 4; y < 256; y += 10) {
    for (let x = 0; x < 256; x += 8) {
      g.beginPath();
      g.moveTo(x, y + rng.range(-1, 1));
      g.lineTo(x + 4, y + 3 + rng.range(-1, 1));
      g.stroke();
    }
  }
  // cable braids: two interleaved slanted strokes with rungs between, like a knitted rope
  for (const u of cables) {
    const x0 = u * 256;
    g.strokeStyle = "rgba(0,0,0,0.20)";
    g.lineWidth = 26;
    g.beginPath();
    g.moveTo(x0, 0);
    g.lineTo(x0, 256);
    g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.14)";
    g.lineWidth = 7;
    for (const ph of [0, Math.PI]) {
      g.beginPath();
      for (let y = 0; y <= 256; y += 4) {
        const x = x0 + Math.sin(y / 16 + ph) * 7;
        y === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }
    g.strokeStyle = "rgba(0,0,0,0.16)";
    g.lineWidth = 2;
    for (let y = 6; y < 256; y += 12) {
      g.beginPath();
      g.moveTo(x0 - 8, y);
      g.lineTo(x0 + 8, y + 5);
      g.stroke();
    }
  }
  for (const [y0, y1] of stripes) {
    g.fillStyle = stripe;
    g.fillRect(0, y0, 256, y1 - y0);
    g.strokeStyle = "rgba(0,0,0,0.10)";
    g.lineWidth = 2;
    for (let x = 0; x < 256; x += 8) {
      g.beginPath();
      g.moveTo(x, y0);
      g.lineTo(x + 4, y1);
      g.stroke();
    }
  }
  return c;
}

// A text on a canvas whose aspect is chosen by the caller (for text that wraps around a curved
// surface, where a PlaneGeometry from text.js would stretch it). The font size follows the
// aspect so the text fills ~88% of the width.
export function textCanvas(text, { aspect = 3, color = "#ffffff", weight = 800, height = 176, fill = 0.62, widthShare = 0.88 } = {}) {
  const c = makeCanvas(Math.round(height * aspect), height);
  const g = c.getContext("2d");
  g.font = `${weight} 96px ${FONT_NAME}`;
  const w96 = g.measureText(text).width;
  // T15h4: fill = the glyph's share of the canvas height (the banner digits need ~0.75 to fill
  // their taller cloth like the reference; the other labels keep the old 0.62)
  // T76: widthShare = the glyph span's share of the canvas width (the wreath's name fills its
  // strip edge to edge like the original's, which 0.88 left short)
  const px = Math.min((96 * c.width * widthShare) / w96, height * fill);
  g.font = `${weight} ${px}px ${FONT_NAME}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = color;
  g.fillText(text, c.width / 2, c.height / 2 + px * 0.06);
  return c;
}