// T99s: the near bell of scenes 9 and 10, made again from the measured table
// (reference/bell.json typed into src/models/belldata.js by scripts/make-belldata.mjs).
// Everything is PAINTED: no light, no fog - the colours of the finished picture go through the
// invert of body2.js and in as vertex colours on unlit materials (MeshBasicMaterial / raw
// ShaderMaterial, both never touched by the shade fill). One group (`turn`) is turned 5.8 degrees
// about y towards the camera, the camera standing 5.8 degrees to the right of the bell's front.
// The body is turned from "profile" with 144 steps round and its brass table blended between the
// points (smoothstep over the angle, nearest value outside); a dark lid closes it below; the rim
// and the five fine raised rings are thin tori; the engraved row is thin dark lines with a light
// line beside each, .002 in front of the body. The bow is cushions (the outline the edge, the
// middle line standing thick in front, quarter-circle round between), the knot behind the loops'
// inner ends, the tails hanging darker just below the knot; two holly leaves behind the bow and
// two berries in front of the knot. The ribbon round the bell carries two light border lines, a
// short darker strip below and notched tails behind; every ribbon point carries an unlit and a
// lit colour and one number (the name's glow, set by main.js from applyGlow) blends them. The
// clapper shows a little under the rim. The foot's hollow is a mesh of the SCENE (makeBellHollow,
// a disc multiplying the snow like the furrows' strips, no depth test, after the ground and before
// the things) - not a part of the bell - and the snow ring (lips.bell) shrinks under the bell in
// these two scenes.
// FAR OFF (S10 from f338, S11) the original's bell is another, rounder bronze one with a knob,
// no bow, leaves, band or name: both live in ONE inner group each and main.js switches the two
// direct children of the returned group anew for every picture.
import * as THREE from "three";
import { TURNED } from "./kit.js";
import { TEXTS } from "../labels.js";
import { withLabel } from "./props.js";
import { makeCanvas, toTexture, textCanvas } from "./canvas.js";
import { invert } from "./body2.js";
import { BELLDATA as BD } from "./belldata.js";

const D2R = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lin = (a, b, t) => a + (b - a) * t;
const IC = p => invert(p);
const mix3 = (a, b, t) => [lin(a[0], b[0], t), lin(a[1], b[1], t), lin(a[2], b[2], t)];
const nrm3 = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

// ---- the brass table: colour at (height, angle), smoothstep over the angle, nearest outside ----
function brassAt(y, ang) {
  const H = BD.brass.heights, A = BD.brass.angles, C = BD.brass.colours;
  const yc = clamp(y, H[0], H[H.length - 1]);
  const ac = clamp(ang, A[0], A[A.length - 1]);
  let i = 0;
  while (i < H.length - 2 && yc > H[i + 1]) i++;
  let k = 0;
  while (k < A.length - 2 && ac > A[k + 1]) k++;
  const tv = ss(H[i], H[i + 1], yc), ta = ss(A[k], A[k + 1], ac);
  const c00 = C[i][k], c01 = C[i][k + 1], c10 = C[i + 1][k], c11 = C[i + 1][k + 1];
  const out = [0, 0, 0];
  for (let q = 0; q < 3; q++) out[q] = lin(lin(c00[q], c01[q], ta), lin(c10[q], c11[q], ta), tv);
  return out;
}

// the profile radius at a height (linear between the table's rows)
function profileR(y) {
  const R = BD.profile.rows;
  if (y <= R[0][0]) return R[0][1];
  for (let i = 1; i < R.length; i++) {
    if (y <= R[i][0]) {
      const [y0, r0] = R[i - 1], [y1, r1] = R[i];
      return lin(r0, r1, (y - y0) / (y1 - y0));
    }
  }
  return R[R.length - 1][1];
}

// a small [angle, rgb] table (ribbon border lines), linear between the entries
function angTable(list, ang) {
  if (ang <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) {
    if (ang <= list[i][0]) {
      const t = (ang - list[i - 1][0]) / (list[i][0] - list[i - 1][0]);
      return mix3(list[i - 1][1], list[i][1], t);
    }
  }
  return list[list.length - 1][1];
}

// ---- painting helpers ----
const paintMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
const paintDS = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide });

function paint(geo, fn) {
  const p = geo.getAttribute("position");
  const n = geo.getAttribute("normal");
  const col = new Float32Array(p.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const c = fn(v.x, v.y, v.z, n ? n.getX(i) : 0, n ? n.getY(i) : 1, n ? n.getZ(i) : 0, i);
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return geo;
}

// ---- the cushion: a closed pillow over an outline polygon ----
// The outline is the edge (z at the base plane), the middle line stands `thick` in front of it
// and the cross section is a quarter circle between (full at the ridge, zero at the edge).
// `zOf(x, y)` gives the front plane (the leaves tilt with their height). aux[i] = [tt, tr]:
// tt 0 at the ridge to 1 at the edge, tr 0..1 along the ridge.
function resamplePoly(pts, M) {
  const P = pts.map(p => [p[0], p[1]]);
  const seg = [];
  let per = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    seg.push(L);
    per += L;
  }
  const out = [];
  for (let k = 0; k < M; k++) {
    let s = (k / M) * per, i = 0;
    while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
    const a = P[i], b = P[(i + 1) % P.length];
    const t = seg[i] > 0 ? s / seg[i] : 0;
    out.push([lin(a[0], b[0], t), lin(a[1], b[1], t)]);
  }
  return out;
}
const signedArea = pts => {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    a += x0 * y1 - x1 * y0;
  }
  return a / 2;
};

function cushion(outline, mid, thick, zOf) {
  const th = typeof thick === "function" ? thick : () => thick;
  let pts = resamplePoly(outline, 72);
  if (signedArea(pts) < 0) pts = pts.slice().reverse();
  const M = pts.length, K = 8;
  const a = mid[0], b = mid[1];
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L2 = dx * dx + dy * dy || 1e-9;
  const pos = [], aux = [], idx = [];
  const info = [];
  for (let i = 0; i < M; i++) {
    const p = pts[i];
    const t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1);
    info.push({ p, q: [a[0] + dx * t, a[1] + dy * t], t });
  }
  for (let k = 0; k <= K; k++) {
    const tt = k / K;
    const shape = Math.sqrt(Math.max(0, 1 - tt * tt));
    for (let i = 0; i < M; i++) {
      const { p, q, t } = info[i];
      const x = lin(q[0], p[0], tt), y = lin(q[1], p[1], tt);
      pos.push(x, y, zOf(x, y) - th(x, y) * (1 - shape));
      aux.push(tt, t);
    }
  }
  for (let k = 0; k < K; k++) {
    for (let i = 0; i < M; i++) {
      const i2 = (i + 1) % M;
      const r0 = k * M + i, r1 = k * M + i2, r2 = (k + 1) * M + i2, r3 = (k + 1) * M + i;
      idx.push(r0, r2, r1, r0, r3, r2);
    }
  }
  // the back fan closes the cushion on the edge ring, its normals away from the front
  let cx = 0, cy = 0;
  for (const p of pts) { cx += p[0] / M; cy += p[1] / M; }
  const cIdx = pos.length / 3;
  pos.push(cx, cy, zOf(cx, cy) - th(cx, cy));
  aux.push(1, 0.5);
  for (let i = 0; i < M; i++) idx.push(cIdx, K * M + ((i + 1) % M), K * M + i);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.userData.aux = aux;
  return g;
}

function paintCushion(geo, fn) {
  const p = geo.getAttribute("position");
  const n = geo.getAttribute("normal");
  const aux = geo.userData.aux;
  const col = new Float32Array(p.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const c = fn(v.x, v.y, v.z, n.getX(i), n.getY(i), n.getZ(i), aux[i * 2], aux[i * 2 + 1]);
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return geo;
}

// ---- the far (bronze) bell: rounder, a knob, no dress ----
function bronzeStrip() {
  const c = makeCanvas(16, 256);
  const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, 256);
  const stops = [[-.02, "#8a5a48"], [.045, "#a07560"], [.085, "#96806e"], [.15, "#6e5e56"],
    [.21, "#8d7a6c"], [.29, "#b3a08e"], [.38, "#b3a18e"], [.45, "#827a6c"], [.56, "#786f60"],
    [.63, "#a88a6e"], [.812, "#c0a27c"]];
  for (const [y, col] of stops) gr.addColorStop(Math.min(1, Math.max(0, 1 - (y + 0.02) / 0.832)), col);
  g.fillStyle = gr;
  g.fillRect(0, 0, 16, 256);
  return toTexture(c);
}

// TURNED maps v along the curve, not by height; rewrite it so the strip lands by y
function uvByHeight(g, y0, y1) {
  const p = g.getAttribute("position"), uv = g.getAttribute("uv");
  for (let i = 0; i < p.count; i++) uv.setY(i, Math.min(1, Math.max(0, (p.getY(i) - y0) / (y1 - y0))));
  uv.needsUpdate = true;
  return g;
}

// the unlit/lit blend material of the ribbon: every point carries two colours and the name's
// glow (uGlow, set by main.js from applyGlow) blends all of them between unlit and lit
function glowMat() {
  return new THREE.ShaderMaterial({
    uniforms: { uGlow: { value: 0 } },
    vertexShader:
      "attribute vec3 aUnlit;\nattribute vec3 aLit;\nvarying vec3 vU;\nvarying vec3 vL;\n" +
      "void main() {\n  vU = aUnlit; vL = aLit;\n" +
      "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n}",
    fragmentShader:
      "uniform float uGlow;\nvarying vec3 vU;\nvarying vec3 vL;\n" +
      "void main() { gl_FragColor = vec4(mix(vU, vL, uGlow), 1.0); }",
    side: THREE.DoubleSide,
  });
}

export function makeBell() {
  const g = new THREE.Group();
  // one inner group each; main.js switches the two direct children (near / far) every picture
  const near = new THREE.Group();
  const far = new THREE.Group();
  for (const part of [near, far]) {
    part.scale.setScalar(0.874);
    part.position.y = 0.036;
    // T76: the map-things reset in main.js re-shows every direct child from its init visibility;
    // the near/far switch owns these two, so the reset skips them
    part.userData.nearFar = true;
    g.add(part);
  }
  // T82: the task's 1.06 width was measured on the old silhouette; the bell stays at .874

  // ---- the near (painted) bell ----
  const turn = new THREE.Group();
  turn.rotation.y = BD.turn * D2R; // towards the camera, standing 5.8 degrees to the right
  near.add(turn);

  // the body, turned from the profile, 144 steps round
  const body = new THREE.Mesh(TURNED(BD.profile.rows.map(([h, r]) => [r, h]),
    { sides: 144, rows: 120 }), paintMat);
  paint(body.geometry, (x, y, z) => IC(brassAt(y, Math.atan2(x, z) / D2R)));
  turn.add(body);

  // the dark lid closing the body below
  const lid = new THREE.Mesh(new THREE.CircleGeometry(0.366, 72), paintDS);
  lid.rotation.x = Math.PI / 2;
  lid.position.y = 0.002;
  paint(lid.geometry, () => IC([60, 38, 32]));
  turn.add(lid);

  // T99u: the rim and the five raised rings are turned flat by their GEOMETRY before they are
  // painted - painted while they still stood upright, angle and upper side were mixed up and the
  // rings glittered with white broken lines; nothing above 250 may go into invert (the rings'
  // top shade is brass x 1.13 and the table reaches 255)
  const IC250 = p => IC(p.map(v => Math.min(250, v)));
  // the rim: a thin torus, bright on the left, falling to .72 from 5 to 40 degrees on the right,
  // its underside .55 of it; the upper side counts where the normal's y is above -.15
  const rimGeo = new THREE.TorusGeometry(BD.rim.radius, BD.rim.thickness, 10, 144);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, paintMat);
  rim.position.y = BD.rim.height;
  paint(rim.geometry, (x, y, z, nx, ny) => {
    const ang = Math.atan2(x, z) / D2R;
    const f = ang < BD.rim.rightFall[0] ? 1 : lin(1, BD.rim.rightFall[2], ss(BD.rim.rightFall[0], BD.rim.rightFall[1], ang));
    const u = ny < -0.15 ? BD.rim.underShade : 1;
    return IC250(BD.rim.colour.map(v => v * f * u));
  });
  turn.add(rim);

  // the five fine raised rings: brass colour x 1.13 on top (normal y above -.15), x .56 below
  for (const [h, t] of BD.raised_rings.rows) {
    const ringGeo = new THREE.TorusGeometry(profileR(h) + 0.0005, t, 8, 144);
    ringGeo.rotateX(Math.PI / 2);
    const ring = new THREE.Mesh(ringGeo, paintMat);
    ring.position.y = h;
    paint(ring.geometry, (x, y, z, nx, ny) => {
      const ang = Math.atan2(x, z) / D2R;
      const c = brassAt(h, ang);
      const f = ny > -0.15 ? BD.raised_rings.topShade : BD.raised_rings.underShade;
      return IC250([c[0] * f, c[1] * f, c[2] * f]);
    });
    turn.add(ring);
  }

  // ---- the engraved row: thin dark lines .002 in front of the body, a light line beside each ----
  {
    const L = BD.engraved.line;
    const surf = (ang, y, lift) => {
      const r = profileR(y) + lift;
      const a = ang * D2R;
      return [r * Math.sin(a), y, r * Math.cos(a)];
    };
    const dark = [], dcol = [], light = [], lcol = [];
    const addLine = (poly, col) => {
      // subdivide every segment, then lay a strip of half width L.halfWidth on the surface
      const pts = [];
      for (let i = 0; i < poly.length - 1; i++) {
        const [a0, y0] = poly[i], [a1, y1] = poly[i + 1];
        for (let k = 0; k < 3; k++) {
          const t = k / 3;
          pts.push([lin(a0, a1, t), lin(y0, y1, t)]);
        }
      }
      pts.push(poly[poly.length - 1]);
      const P = pts.map(([a, y]) => surf(a, y, 0.002));
      const start = (col === 0 ? dark : light).length / 3;
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        const p0 = P[Math.max(0, i - 1)], p1 = P[Math.min(P.length - 1, i + 1)];
        const T = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
        const tl = Math.hypot(T[0], T[1], T[2]) || 1;
        const rad = nrm3([p[0], 0, p[2]]);
        let N = [T[1] * rad[2] - T[2] * rad[1], T[2] * rad[0] - T[0] * rad[2], T[0] * rad[1] - T[1] * rad[0]];
        const nl = Math.hypot(N[0], N[1], N[2]) || 1;
        N = [N[0] / nl, N[1] / nl, N[2] / nl];
        const c = IC(brassAt(pts[i][1], pts[i][0]).map(v => v * (col === 0 ? L.dark : L.light)));
        for (const s of [-1, 1]) {
          (col === 0 ? dark : light).push(p[0] + N[0] * L.halfWidth * s, p[1] + N[1] * L.halfWidth * s, p[2] + N[2] * L.halfWidth * s);
          (col === 0 ? dcol : lcol).push(c[0], c[1], c[2]);
        }
      }
      for (let i = 0; i < P.length - 1; i++) {
        const a = start + i * 2, b = a + 1, c2 = a + 2, d = a + 3;
        (col === 0 ? dIdx : lIdx).push(a, b, c2, a, c2, d);
      }
    };
    const dIdx = [], lIdx = [];
    const starPoly = ang => {
      const r = profileR(BD.engraved.star.height);
      const out = [];
      for (let k = 0; k <= 10; k++) {
        const ph = (k / 10) * Math.PI * 2;
        const rad = k % 2 === 0 ? BD.engraved.star.outer : BD.engraved.star.inner;
        const s = Math.sin(ph) * rad, yy = BD.engraved.star.height + Math.cos(ph) * rad;
        out.push([ang + (s / r) / D2R, yy]);
      }
      return out;
    };
    for (const [ang] of BD.engraved.small_bell_at.map(a => [a])) {
      for (const poly of BD.engraved.shapes.small_bell) addLine(poly.map(([a, y]) => [a + ang, y]), 0);
    }
    for (const ang of BD.engraved.garland_at) {
      for (const poly of BD.engraved.shapes.garland) addLine(poly.map(([a, y]) => [a + ang, y]), 0);
    }
    for (const ang of BD.engraved.leaf_on_the_crown_at) {
      for (const poly of BD.engraved.shapes.leaf_on_the_crown) addLine(poly.map(([a, y]) => [a + ang, y]), 0);
    }
    for (const ang of BD.engraved.star_at) addLine(starPoly(ang), 0);
    // the light line beside every dark one: .55 degrees to the right and .0036 lower
    const shift = poly => poly.map(([a, y]) => [a + 0.55, y - 0.0036]);
    for (const [ang] of BD.engraved.small_bell_at.map(a => [a])) {
      for (const poly of BD.engraved.shapes.small_bell) addLine(shift(poly.map(([a, y]) => [a + ang, y])), 1);
    }
    for (const ang of BD.engraved.garland_at) {
      for (const poly of BD.engraved.shapes.garland) addLine(shift(poly.map(([a, y]) => [a + ang, y])), 1);
    }
    for (const ang of BD.engraved.leaf_on_the_crown_at) {
      for (const poly of BD.engraved.shapes.leaf_on_the_crown) addLine(shift(poly.map(([a, y]) => [a + ang, y])), 1);
    }
    for (const ang of BD.engraved.star_at) addLine(shift(starPoly(ang)), 1);
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.Float32BufferAttribute(dark, 3));
    dg.setAttribute("color", new THREE.Float32BufferAttribute(dcol, 3));
    dg.setIndex(dIdx);
    dg.computeVertexNormals();
    const lg = new THREE.BufferGeometry();
    lg.setAttribute("position", new THREE.Float32BufferAttribute(light, 3));
    lg.setAttribute("color", new THREE.Float32BufferAttribute(lcol, 3));
    lg.setIndex(lIdx);
    lg.computeVertexNormals();
    turn.add(new THREE.Mesh(dg, paintDS));
    turn.add(new THREE.Mesh(lg, paintDS));
  }

  // ---- the bow: two velvet cushions, the knot behind their inner ends, the tails below ----
  const B = BD.bow;
  const LF = nrm3(B.colours.light_from);
  const velvetLit = (x, y, z, nx, ny, nz) => {
    const g = ss(-0.3, 0.7, nx * LF[0] + ny * LF[1] + nz * LF[2]);
    return mix3(B.colours.velvet_dark, B.colours.velvet_light, g);
  };
  const folds = (x, y, base) => {
    const a = Math.atan2(x, y - 0.62);
    const dK = Math.hypot(x, y - 0.62);
    const w = ss(0.03, 0.09, dK) * ss(0.30, 0.16, dK);
    const f = 1 + 0.2 * Math.sin(a * 6 + 1.3) * w;
    return [base[0] * f, base[1] * f, base[2] * f];
  };
  for (const side of [-1, 1]) {
    const outline = side < 0 ? B.outlines.loopL : B.outlines.loopR;
    const mid = side < 0 ? B.loop_middle_lines.left : B.loop_middle_lines.right;
    const geo = cushion(outline, mid,
      x => B.thick.loops * (B.thinAt + (1 - B.thinAt) * ss(B.thinAtX, B.thinFull, Math.abs(x))),
      () => B.z.loops);
    paintCushion(geo, (x, y, z, nx, ny, nz) => {
      const dk = B.darkAt + (1 - B.darkAt) * ss(B.darkAtX, B.darkFull, Math.abs(x));
      return folds(x, y, IC(velvetLit(x, y, z, nx, ny, nz).map(v => v * dk)));
    });
    turn.add(new THREE.Mesh(geo, paintDS));
  }
  // the knot: the middle outline, wider in x, behind the loops' inner ends
  {
    const mid = B.knot.middle_line;
    const outline = B.outlines.middle.map(([x, y]) => [x * B.knot.widerInX, y]);
    const geo = cushion(outline, mid, B.thick.middle, () => B.z.middle);
    paintCushion(geo, (x, y, z, nx, ny, nz) => {
      const sh = lin(B.knot.shadeLow, B.knot.shadeHigh, ss(B.knot.shadeLowAt, B.knot.shadeHighAt, y));
      return IC(velvetLit(x, y, z, nx, ny, nz).map(v => v * sh));
    });
    turn.add(new THREE.Mesh(geo, paintDS));
  }
  // the tails hanging down, darker just below the knot
  for (const side of [-1, 1]) {
    const outline = side < 0 ? B.outlines.tailL : B.outlines.tailR;
    const mid = side < 0 ? B.tails_middle_lines.left : B.tails_middle_lines.right;
    const geo = cushion(outline, mid, B.thick.tails, () => B.z.tails);
    const base = side < 0 ? B.colours.tail_left : B.colours.tail_right;
    paintCushion(geo, (x, y, z, nx, ny, nz) => {
      const dk = 0.55 + 0.45 * ss(0.572, 0.49, y);
      const g = ss(-0.3, 0.7, nx * LF[0] + ny * LF[1] + nz * LF[2]);
      const c = mix3(base.map(v => v * 0.85), base.map(v => Math.min(255, v * 1.25)), g);
      return IC(c.map(v => v * dk));
    });
    turn.add(new THREE.Mesh(geo, paintDS));
  }

  // ---- two holly leaves behind the bow, two berries in front of the knot ----
  const LV = BD.leaves;
  const zLeaf = y => LV.z.at_height_0_70 + (LV.z.at_height_0_85 - LV.z.at_height_0_70) * ((y - 0.70) / 0.15);
  for (const side of [-1, 1]) {
    const geo = cushion(side < 0 ? LV.outlines.leafL : LV.outlines.leafR,
      side < 0 ? LV.middle_lines.left : LV.middle_lines.right, LV.thick, zLeaf);
    paintCushion(geo, (x, y, z, nx, ny, nz, tt) => {
      let c = mix3(LV.colours.low, LV.colours.high, ss(0.68, 0.86, y));
      const g = ss(-0.2, 0.8, nx * -0.3 + ny * 0.7 + nz * 0.6);
      c = c.map(v => v * (0.9 + 0.25 * g));
      c = mix3(c, LV.colours.side_veins, 0.5 * Math.max(0, 1 - Math.abs(tt - 0.52) / 0.10));
      c = mix3(c, LV.colours.vein, ss(0.20, 0.06, tt));
      c = mix3(c, LV.colours.edge, ss(0.80, 0.97, tt));
      return IC(c);
    });
    turn.add(new THREE.Mesh(geo, paintDS));
  }
  for (const [bx, by, bz, br] of BD.berries.rows) {
    const geo = new THREE.SphereGeometry(br, 16, 12);
    paint(geo, (x, y, z, nx, ny, nz) => {
      const g = ss(-0.2, 0.9, nx * -0.35 + ny * 0.75 + nz * 0.55);
      let c = mix3(BD.berries.colours.dark, BD.berries.colours.light, g);
      if (nx * -0.35 + ny * 0.75 + nz * 0.55 > 0.955) c = BD.berries.colours.dot;
      return IC(c);
    });
    const m = new THREE.Mesh(geo, paintMat);
    m.position.set(bx, by, bz);
    turn.add(m);
  }

  // ---- the ribbon round the bell: unlit and lit colours at every point, blended by the glow ----
  const R = BD.ribbon;
  const glowU = { value: 0 };
  near.userData.glowU = glowU;
  // T99u: the band carries rows of points at the border lines' heights - with points only at its
  // two edges the outside colour covered the whole middle and the two light lines never showed.
  // The rows: 0, .040, .046, .090, .098, .3, .888, .896, .950, .958 and 1 of its height; the
  // outside colour only above .043 and below .953, the line colours in the two lines, the table's
  // "middle" everywhere between them
  const ROWS = [0, 0.040, 0.046, 0.090, 0.098, 0.3, 0.888, 0.896, 0.950, 0.958, 1];
  const BH = R.to_height - R.from_height;
  const bandGeo = new THREE.CylinderGeometry(R.radius_top, R.radius_bottom, BH,
    72, ROWS.length - 1, true, -R.angle * D2R, 2 * R.angle * D2R);
  {
    // the cylinder's rings are evenly spaced; move each to its row's height
    const p = bandGeo.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const k = clamp(Math.round((BH / 2 - p.getY(i)) / BH * (ROWS.length - 1)), 0, ROWS.length - 1);
      p.setY(i, BH / 2 - ROWS[k] * BH);
    }
  }
  // the cylinder is built about its own middle; move it to the ribbon's span so the vertex
  // colours' ft (from to_height down) and the picture agree
  bandGeo.translate(0, (R.from_height + R.to_height) / 2, 0);
  {
    const p = bandGeo.getAttribute("position");
    const un = new Float32Array(p.count * 3), li = new Float32Array(p.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const ang = Math.atan2(v.x, v.z) / D2R;
      const ft = (R.to_height - v.y) / BH;
      const mid = angTable(R.unlit.middle, ang);
      const up = angTable(R.unlit.upper_line, ang), lo = angTable(R.unlit.lower_line, ang);
      const lmid = angTable(R.lit.middle, ang);
      let un2, liC;
      if (ft <= 0.043) { un2 = R.unlit.outside_the_lines; liC = R.lit.outside_the_lines; }
      else if (ft <= 0.094) { un2 = up; liC = R.lit.lines; }
      else if (ft <= 0.892) { un2 = mid; liC = lmid; }
      else if (ft <= 0.953) { un2 = lo; liC = R.lit.lines; }
      else { un2 = R.unlit.outside_the_lines; liC = R.lit.outside_the_lines; }
      const a = IC(un2), b = IC(liC);
      un[i * 3] = a[0]; un[i * 3 + 1] = a[1]; un[i * 3 + 2] = a[2];
      li[i * 3] = b[0]; li[i * 3 + 1] = b[1]; li[i * 3 + 2] = b[2];
    }
    bandGeo.setAttribute("aUnlit", new THREE.BufferAttribute(un, 3));
    bandGeo.setAttribute("aLit", new THREE.BufferAttribute(li, 3));
  }
  const bandMat = glowMat();
  bandMat.uniforms.uGlow = glowU;
  const band = new THREE.Mesh(bandGeo, bandMat);
  turn.add(band);

  // the short darker strip below the band
  {
    const S = R.strip_below;
    const geo = new THREE.CylinderGeometry(S.radius[0], S.radius[1], S.heights[0] - S.heights[1],
      32, 1, true, -S.angle * D2R, 2 * S.angle * D2R);
    geo.translate(0, (S.heights[0] + S.heights[1]) / 2, 0);
    const p = geo.getAttribute("position");
    const un = new Float32Array(p.count * 3), li = new Float32Array(p.count * 3);
    const a = IC(S.unlit), b = IC(S.lit);
    for (let i = 0; i < p.count; i++) {
      un[i * 3] = a[0]; un[i * 3 + 1] = a[1]; un[i * 3 + 2] = a[2];
      li[i * 3] = b[0]; li[i * 3 + 1] = b[1]; li[i * 3 + 2] = b[2];
    }
    geo.setAttribute("aUnlit", new THREE.BufferAttribute(un, 3));
    geo.setAttribute("aLit", new THREE.BufferAttribute(li, 3));
    const m = new THREE.Mesh(geo, glowMat());
    m.material.uniforms.uGlow = glowU;
    turn.add(m);
  }

  // the notched tails behind the bell
  for (const side of [-1, 1]) {
    const outline = R.tail_outline.map(([x, y]) => [side * x, y]);
    // T99u: the middle line of these two cushions ran out past the notch and filled it; it ends
    // at x .335, height .280 so the notch shows
    const geo = cushion(outline, [[side * 0.25, 0.276], [side * 0.335, 0.280]], 0.006, () => R.tail_z);
    const base = side < 0 ? R.tail_unlit_left : R.tail_unlit_right;
    paintCushion(geo, (x, y, z, nx, ny, nz, tt) => {
      let c = base;
      c = mix3(c, R.tail_lines.unlit, ss(0.80, 0.97, tt));
      return IC(c);
    });
    // the lit colour lives in the same blend: store per-vertex pairs
    const p = geo.getAttribute("position");
    const n = geo.getAttribute("normal");
    const aux = geo.userData.aux;
    const un = new Float32Array(p.count * 3), li = new Float32Array(p.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const tt = aux[i * 2];
      const cu = mix3(base, R.tail_lines.unlit, ss(0.80, 0.97, tt));
      const cl = mix3(R.tail_lit, R.tail_lines.lit, ss(0.80, 0.97, tt));
      const a = IC(cu), b = IC(cl);
      un[i * 3] = a[0]; un[i * 3 + 1] = a[1]; un[i * 3 + 2] = a[2];
      li[i * 3] = b[0]; li[i * 3 + 1] = b[1]; li[i * 3 + 2] = b[2];
    }
    geo.setAttribute("aUnlit", new THREE.BufferAttribute(un, 3));
    geo.setAttribute("aLit", new THREE.BufferAttribute(li, 3));
    geo.deleteAttribute("color");
    const m = new THREE.Mesh(geo, glowMat());
    m.material.uniforms.uGlow = glowU;
    turn.add(m);
  }

  // the name on the band, .001 outside it; applyGlow drives its colour and the ribbon's glow
  {
    const N = BD.name;
    // T99u: .174 is how tall the label is, not where it begins; its middle lies at height .2645
    const hgt = N.height;
    const tagMat = new THREE.MeshBasicMaterial({
      map: toTexture(textCanvas(TEXTS.bell, { aspect: (N.radius_top * 2.24) / hgt, color: "#ffffff" })),
      transparent: true, toneMapped: false, depthWrite: false, side: THREE.FrontSide,
    });
    const tag = new THREE.Mesh(
      new THREE.CylinderGeometry(N.radius_top, N.radius_bottom, hgt, 48, 1, true, -1.12, 2.24), tagMat);
    tag.position.y = 0.2645;
    // T99u: the name glows like the other names again - with its halo, factor 1.4, no drive of
    // its own; the orange band that made s480 quiet it was the ribbon's missing border rows
    withLabel(turn, tag, "#ebaaac", new THREE.Color().setRGB(1.12, 0.77, 0.26));
    near.userData.label = turn.userData.label;
  }

  // the clapper, a little under the rim in front
  {
    const C = BD.clapper;
    const geo = new THREE.SphereGeometry(C.radius, 20, 14);
    paint(geo, (x, y, z, nx, ny, nz) => {
      const g = ss(-0.2, 0.9, nx * -0.2 + ny * 0.9 + nz * 0.35);
      return IC(mix3(C.dark, C.light, g));
    });
    const m = new THREE.Mesh(geo, paintMat);
    m.scale.set(C.wide, C.flat, 1);
    m.position.set(C.place[0], C.place[1], C.place[2]);
    turn.add(m);
  }

  // ---- the far (bronze) bell: rounder, a knob, no dress ----
  const strip = bronzeStrip();
  const bronze = new THREE.MeshStandardMaterial({
    color: "#ffffff", map: strip, emissive: "#ffffff", emissiveMap: strip, emissiveIntensity: 0.35,
    metalness: 0.60, roughness: 0.30,
  });
  bronze.userData.noCut = true;
  bronze.userData.fillT = 0.30;
  bronze.userData.fillCol = "#ffffff";
  far.add(new THREE.Mesh(uvByHeight(TURNED([
    [0, -.040], [.330, -.020], [.388, .010], [.396, .045], [.372, .085], [.318, .130],
    [.290, .185], [.282, .260], [.280, .360], [.272, .450], [.246, .540], [.196, .610],
    [.120, .655], [0, .672],
  ], { sides: 80, rows: 100 }), -.020, .812), bronze));
  far.add(new THREE.Mesh(uvByHeight(TURNED([
    [0, .640], [.085, .650], [.066, .690], [.060, .730], [.066, .765], [.050, .800], [0, .812],
  ], { sides: 32, rows: 24 }), -.020, .812), bronze));

  g.userData.near = near;
  g.userData.far = far;
  g.userData.label = near.userData.label;
  return g;
}

// T99s item 7: the hollow in the snow at the bell's foot, a mesh of the SCENE (main.js adds it,
// gives it the bell's place, turn and scale every frame at height 0, and shows it only in scenes
// 9 and 10). A disc multiplying the snow like the furrows' strips: no depth test, drawn after the
// ground (renderOrder -1) and before the things (0), at -0.5.
export function makeBellHollow() {
  const H = BD.hollow;
  // T99u: 192 steps round, 12 rings of points, the innermost at radius .12. The outer edge lies
  // at .355 + .45 c^1.3 + (.008 + .06 c) x wave, c the cosine of the angle (0 at the sides and
  // behind) and wave .5 x a sine with 9 periods round the circle + .3 x one with 21 + .2 x one
  // with 37 - a ragged edge, not a plate
  const NA = 192, NR = 11;
  const wave = th => 0.5 * Math.sin(9 * th) + 0.3 * Math.sin(21 * th) + 0.2 * Math.sin(37 * th);
  const outerR = th => {
    const c = Math.max(0, Math.cos(th));
    return H.outer_base + H.outer_front * Math.pow(c, H.outer_pow) +
      (H.wave[0] + (H.wave[1] - H.wave[0]) * c) * wave(th);
  };
  // t: the share of the way from radius .30 to the outer edge; the factor goes with a smoothstep
  // from (.117 .082 .078) at t .1 to (.175 .138 .138) at t .7, laid over with a smoothstep to 1
  // between t .6 and t 1 - a soft shadow that fades out, not a brown plate with a hard edge
  const facAt = (r, th) => {
    const R = outerR(th);
    const t = (r - H.starts) / (R - H.starts);
    const base = mix3(H.factor_at_the_rim, H.factor_at_seven_tenths, ss(0.1, 0.7, t));
    return mix3(base, [1, 1, 1], ss(H.clear_from, H.clear_at, t));
  };
  const pos = [], fac = [], idx = [];
  for (let k = 0; k <= NR; k++) {
    const tf = k / NR;
    for (let i = 0; i <= NA; i++) {
      const th = (i / NA) * Math.PI * 2;
      const r = lin(H.inner_radius, outerR(th), tf);
      pos.push(r * Math.sin(th), 0, r * Math.cos(th));
      const f = facAt(r, th);
      fac.push(f[0], f[1], f[2]);
    }
  }
  for (let k = 0; k < NR; k++) {
    for (let i = 0; i < NA; i++) {
      const a = k * (NA + 1) + i, b = a + 1, c = a + NA + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aFac", new THREE.Float32BufferAttribute(fac, 3));
  geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    uniforms: {},
    vertexShader:
      "attribute vec3 aFac;\nvarying vec3 vF;\n" +
      "void main() {\n  vF = aFac;\n" +
      "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n}",
    fragmentShader:
      "varying vec3 vF;\nvoid main() { gl_FragColor = vec4(vF, 1.0); }",
    side: THREE.DoubleSide,
    blending: THREE.MultiplyBlending,
    premultipliedAlpha: true,
    transparent: false,
    depthTest: false,
    depthWrite: false,
  });
  const m = new THREE.Mesh(geo, mat);
  m.renderOrder = -0.5;
  m.frustumCulled = false;
  m.visible = false;
  return m;
}