// T75 PART 0: the shared modelling kit - the four helpers the close-up things are built from.
// TURNED: a smooth turned body (a centripetal curve through an outline of (r, y) points, revolved
// with 72 sides, one normal across the seam, ribs as a factor on the radius by angle and height).
// Every closed shape winds counter-clockwise seen from outside - the check `rightside` reads the
// signed volume of every drawn mesh and fails an inside-out one - so TURNED measures its own
// volume and flips the winding and the normals when the outline was listed the wrong way round.
// A rib needs at least 8 sides of its own, else 56 ribs turn into a few broad folds: give every
// ribbed body 8 sides per rib (brim 448, crown 320, the bell's and other ribbed parts the same).
// RIBBON: a band of a given width along a path, both sides visible; the width points along
// (0, -sin tilt, cos tilt) made square to the path; bulged .10 of the width; three soft
// lengthwise folds .10 of the width deep near the knot, gone after a third of the way; a loop
// narrows at both ends (.38 + .62 x sin(pi t)^.55), a tail starts at .42 and is full after two
// thirds, with a notch .55 of the width deep in its last fifth.
// KNIT: a height picture for `bumpMap` - soft rounded ribs across and small V stitches down
// along every rib. MOTTLES: a height picture of soft light and dark spots.
import * as THREE from "three";
import { makeRng } from "../rng.js";
import { makeCanvas } from "./canvas.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// the signed volume of a triangle soup about its centroid, over its area (the check's own sum)
function signedVolume(p, ix) {
  let cx = 0, cy = 0, cz = 0;
  for (let i = 0; i < p.count; i++) { cx += p.getX(i); cy += p.getY(i); cz += p.getZ(i); }
  cx /= p.count; cy /= p.count; cz /= p.count;
  const n = ix ? ix.count : p.count;
  let vol = 0;
  for (let i = 0; i + 2 < n; i += 3) {
    const a = ix ? ix.getX(i) : i, b = ix ? ix.getX(i + 1) : i + 1, c = ix ? ix.getX(i + 2) : i + 2;
    const ax = p.getX(a) - cx, ay = p.getY(a) - cy, az = p.getZ(a) - cz;
    const bx = p.getX(b) - cx - ax, by = p.getY(b) - cy - ay, bz = p.getZ(b) - cz - az;
    const dx = p.getX(c) - cx - ax, dy = p.getY(c) - cy - ay, dz = p.getZ(c) - cz - az;
    vol += (ax * (by * dz - bz * dy) + ay * (bz * dx - bx * dz) + az * (bx * dy - by * dx)) / 6;
  }
  return vol;
}

// flip the winding of every triangle and every normal (a closed shape listed the wrong way round)
function flip(g) {
  const ix = g.getIndex();
  if (ix) {
    const a = ix.array;
    for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; }
    ix.needsUpdate = true;
  }
  const n = g.getAttribute("normal");
  if (n) { for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); n.needsUpdate = true; }
  return g;
}

// A turned body through an outline of (r, y) points, bottom pole to top pole (a closed cross
// section may also be given as a loop - first point repeated at the end). `sides` around,
// `rows` samples along the outline, `rib(theta, y, r)` multiplies the radius (ribs and unevenness),
// `edge(theta)` lifts the first row (a scalloped lower edge). Poles close at r = 0; the seam is
// one column of shared normals.
// `edge(theta, y)` lifts the wall: T77c - the bauble cap's scallop lifts EVERY point below y 1.0
// in proportion (the whole at y .93, nothing at 1.0), not only the first row (which folded the
// scallops inside). `edge(theta)` alone still lifts the first row only.
export function TURNED(points, { sides = 72, rows = 96, rib = null, edge = null, closed = null } = {}) {
  const loop = closed ?? (points.length > 1 && Math.abs(points[0][0] - points[points.length - 1][0]) < 1e-9 && Math.abs(points[0][1] - points[points.length - 1][1]) < 1e-9);
  const pts = points.map(([r, y]) => V(r, y, 0));
  if (loop && pts.length > 1 && pts[0].distanceTo(pts[pts.length - 1]) < 1e-9) pts.pop();
  const curve = new THREE.CatmullRomCurve3(pts, !!loop, "centripetal", 0.5);
  const P = curve.getPoints(rows);
  const cols = sides + 1;
  const pos = new Float32Array(P.length * cols * 3);
  const nor = new Float32Array(P.length * cols * 3);
  const uv = new Float32Array(P.length * cols * 2);
  // tangent along the outline at every row (central difference, the poles one-sided)
  const T = P.map((q, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
    return V(b.x - a.x, b.y - a.y, 0);
  });
  for (let i = 0; i < P.length; i++) {
    const t = T[i], r0 = P[i].x, y0 = P[i].y;
    const pole = r0 < 1e-7;
    for (let j = 0; j < cols; j++) {
      const th = (j / sides) * Math.PI * 2;
      const f = rib ? rib(th, y0, r0) : 1;
      const r = r0 * f + (pole ? 0 : 0);
      const k = (i * cols + j) * 3;
      pos[k] = r * Math.cos(th); pos[k + 1] = y0 + (edge ? (edge.length > 1 ? edge(th, y0) : i === 0 ? edge(th) : 0) : 0); pos[k + 2] = r * Math.sin(th);
      // the outward normal of a surface of revolution: (y' cos t, -r', y' sin t); at a pole it is
      // straight down at the bottom and up at the top. s359: with ribs the normal tilts along the
      // rib gradient (dS/du x dS/dth of r = R(u) f(th), which equals r times the plain normal at
      // f = 1), so geometric ribs shade like the original's knit and flutes instead of reading
      // smooth (the beanie's crown and the bauble's cap looked like plain cones without it).
      let nx, ny, nz;
      if (pole) { ny = i === 0 ? (t.y >= 0 ? -1 : 1) : (t.y >= 0 ? 1 : -1); nx = 0; nz = 0; }
      else {
        const fp = rib ? (rib(th + 1e-3, y0, r0) - rib(th - 1e-3, y0, r0)) / 2e-3 : 0;
        const Rf = r0 * fp;
        nx = t.y * (Rf * Math.sin(th) + r * Math.cos(th));
        ny = -t.x * r * f;
        nz = t.y * (r * Math.sin(th) - Rf * Math.cos(th));
      }
      const L = Math.hypot(nx, ny, nz) || 1;
      nor[k] = nx / L; nor[k + 1] = ny / L; nor[k + 2] = nz / L;
      const u = (i * cols + j) * 2;
      uv[u] = j / sides; uv[u + 1] = i / (P.length - 1);
    }
  }
  const ix = [];
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < sides; j++) {
    const a = i * cols + j, b = a + cols, c = b + 1, d = a + 1;
    ix.push(a, b, c, a, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(ix);
  // a closed shell must show its outside: when the signed volume came out negative the outline
  // was listed the wrong way - swap two corners of every triangle and the normals with it
  if (signedVolume(g.getAttribute("position"), g.getIndex()) < 0) flip(g);
  return g;
}

// A band of `width` along a path of (x, y, z) points. `tilt` sets the direction the width points
// in, (0, -sin tilt, cos tilt), made square to the path; `kind` "loop" narrows both ends,
// "tail" starts narrow and notches its last fifth. Both sides are drawn (the material is
// DoubleSide): a ribbon is a film, not a shell.
export function RIBBON(path, width, tilt, { kind = "loop", steps = 72, across = 8 } = {}) {
  const curve = new THREE.CatmullRomCurve3(path.map(([x, y, z]) => V(x, y, z)), false, "centripetal", 0.5);
  const w0 = V(0, -Math.sin(tilt), Math.cos(tilt));
  const pos = [], uv = [], ix = [];
  const P = new THREE.Vector3(), T = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    curve.getPoint(t, P);
    curve.getTangent(t, T);
    // the width direction, square to the path
    W.copy(w0).addScaledVector(T, -w0.dot(T)).normalize();
    N.crossVectors(T, W).normalize();
    // the share of the width at t
    let share;
    if (kind === "loop") share = 0.38 + 0.62 * Math.pow(Math.sin(Math.PI * t), 0.55);
    else share = t < 2 / 3 ? 0.42 + 0.58 * (t / (2 / 3)) : 1;
    const half = (width * share) / 2;
    // three soft lengthwise folds .10 of the width deep: near BOTH ends of a loop (both ends are
    // the knot), near the start of a tail; gone after a third of the way
    const e = Math.min(t, 1 - t);
    const fold = 0.10 * width * (kind === "loop" ? Math.max(0, 1 - e * 3) : Math.max(0, 1 - t * 3));
    for (let j = 0; j <= across; j++) {
      const s = (j / across) * 2 - 1;
      // the arch across the width (.10 of the width at the middle), the folds rippling it, the
      // tail's notch pulling the middle of its last fifth back along the path
      const bulge = 0.10 * width * (1 - s * s) + fold * Math.sin(3 * Math.PI * ((s + 1) / 2));
      let back = 0;
      if (kind === "tail" && t > 0.8) back = 0.55 * width * ((t - 0.8) / 0.2) * (1 - Math.abs(s));
      // the bulge stands proud along N (Claude s360: it was computed and never used - every ribbon
      // was a flat strip of paper), so the ribbon is a soft band
      pos.push(
        P.x + W.x * s * half + N.x * bulge - T.x * back,
        P.y + W.y * s * half + N.y * bulge - T.y * back,
        P.z + W.z * s * half + N.z * bulge - T.z * back,
      );
      uv.push(t, j / across);
    }
  }
  const row = across + 1;
  for (let i = 0; i < steps; i++) for (let j = 0; j < across; j++) {
    const a = i * row + j, b = a + row, c = b + 1, d = a + 1;
    ix.push(a, b, c, a, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  // the normals come from the finished surface (arch and folds included), not from the flat N
  g.computeVertexNormals();
  return g;
}

// A knit height picture for `bumpMap`: soft rounded ribs across and small V stitches down along
// every rib. `ribs` is the number of ribs across the picture.
export function knitTexture(seed = 7, ribs = 14, size = 256) {
  const c = makeCanvas(size, size);
  const g = c.getContext("2d");
  const rng = makeRng(seed);
  g.fillStyle = "#808080";
  g.fillRect(0, 0, size, size);
  const rw = size / ribs;
  for (let i = 0; i < ribs; i++) {
    const x0 = i * rw;
    // the rounded rib: a soft column of light with dark valleys at its sides
    const gr = g.createLinearGradient(x0, 0, x0 + rw, 0);
    gr.addColorStop(0, "#4a4a4a");
    gr.addColorStop(0.28, "#b4b4b4");
    gr.addColorStop(0.5, "#c8c8c8");
    gr.addColorStop(0.72, "#b4b4b4");
    gr.addColorStop(1, "#4a4a4a");
    g.fillStyle = gr;
    g.fillRect(x0, 0, rw, size);
    // the V stitches down the rib: small dark chevrons, a little uneven from rib to rib
    const step = rw * 0.62;
    g.strokeStyle = "rgba(70,70,70,0.75)";
    g.lineWidth = Math.max(1.4, rw * 0.10);
    for (let y = -step; y < size + step; y += step) {
      const jx = (rng.next() - 0.5) * rw * 0.16;
      g.beginPath();
      g.moveTo(x0 + rw * 0.24 + jx, y);
      g.lineTo(x0 + rw * 0.5 + jx, y + step * 0.52);
      g.lineTo(x0 + rw * 0.76 + jx, y);
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// T77c PART 0: the pompoms' fluff - a height picture of about 900 soft light and dark spots of 4
// to 14 pixels on 512 x 512, repeated 3 x 2, for `bumpMap` on the smooth ball
export function fluffyTexture(seed = 77, spots = 900, size = 512, rLo = 4, rHi = 14) {
  const c = makeCanvas(size, size);
  const g = c.getContext("2d");
  const rng = makeRng(seed);
  g.fillStyle = "#808080";
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < spots; i++) {
    const x = rng.range(0, size), y = rng.range(0, size), r = rng.range(rLo, rHi);
    const light = rng.next() > 0.5;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const edge = light ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)";
    gr.addColorStop(0, edge);
    gr.addColorStop(1, "rgba(128,128,128,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

// A mottle height picture for `bumpMap`: soft light and dark spots, no structure.
export function mottleTexture(seed = 13, spots = 60, size = 256) {
  const c = makeCanvas(size, size);
  const g = c.getContext("2d");
  const rng = makeRng(seed);
  g.fillStyle = "#808080";
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < spots; i++) {
    const x = rng.range(0, size), y = rng.range(0, size), r = rng.range(size * 0.05, size * 0.16);
    const light = rng.next() > 0.5;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const edge = light ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)";
    gr.addColorStop(0, edge);
    gr.addColorStop(1, "rgba(128,128,128,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}