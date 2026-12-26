// mapthings.js (T54): the closing map's own small models - the ten presents and the two gates
// drawn the way the ORIGINAL draws them from above, not the close-up models seen from the top.
// One unit = one pixel of the resting picture (720 x 1280): x to the right, y up the thing,
// z to the viewer, origin at its foot. Every model is a CHILD of its named thing and is visible
// only in S16 and S17 (the two small gates only from f543 on); the close-up parts hide while it
// shows and come back in every other shot.
//
// The colours below are the ones SEEN in the picture (0-255). They are sent backwards through
// the bloom-free grading chain of film.js (sRGB, saturation 1.05, contrast 1.02 about .5, the
// ACES curve inverted by bisection, exposure 1.1) so that what the compose pass writes out is
// exactly those numbers. The material is a plain basic one: vertex colours, no lights, no fog,
// both sides.
import * as THREE from "three";

// ---- the resting camera and the feet (pixel coords of the resting picture, and the tilt e)
const REST_POS = [0, 22.15, 26.5], REST_LOOK = [0, 12.83, 22.88], FOV = 40.85;
const PW = 720, PH = 1280, FOCAL = 1718.6;
export const MAP_NAMES = [
  "gift", "snowman", "bauble", "stocking", "bell", "wreath", "beanie", "house",
  "banner2026", "banner2027",
];
const FEET = {
  banner2026: [338.5, 171, 5], banner2027: [339, 1097, 5],
  gift: [367.5, 229, 33], snowman: [296.5, 320, 15], bauble: [402.7, 404, 22],
  stocking: [262, 490, 12], bell: [441, 579, 25], wreath: [223.5, 679, 8],
  beanie: [480, 756, 33], house: [202, 834, 34.1],
};
// S16's flight: the presents grow with ONE factor while the camera climbs (s16.js carries the
// same table for the close-up models; the small models carry it too so both grow together)
const FLIGHT = [[526, 0.58], [527, 0.60], [528, 0.62], [530, 0.66], [532, 0.70], [534, 0.74],
  [537, 0.80], [540, 0.88], [543, 0.95], [546, 0.99], [550, 0.985], [554, 1]];
function flight(tf) {
  if (tf <= FLIGHT[0][0]) return FLIGHT[0][1];
  for (let i = 0; i < FLIGHT.length - 1; i++) {
    const [a, va] = FLIGHT[i], [b, vb] = FLIGHT[i + 1];
    if (tf <= b) return va + (vb - va) * (tf - a) / (b - a);
  }
  return 1;
}

// T66a: the small overhead gates' foot sink (y 0 at f537, -.30 at f543, -.42 at f554) is NOT
// applied here: our small gate model is only ~0.44 m tall at rest and the sink buries it.
// T66b re-speccs the gate models and owns the sink together with them
function gateSink(tf) {
  if (tf <= 537) return 0;
  if (tf <= 543) return -0.30 * (tf - 537) / 6;
  if (tf <= 554) return -0.30 - 0.12 * (tf - 543) / 11;
  return -0.42;
}

function restCamera() {
  const cam = new THREE.PerspectiveCamera(FOV, PW / PH, 0.1, 600);
  cam.position.set(...REST_POS);
  cam.up.set(0, 1, 0);
  cam.lookAt(...REST_LOOK);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  return cam;
}
function unprojectSnow(cam, px, py) {
  const v = new THREE.Vector3();
  v.set((px / PW) * 2 - 1, 1 - (py / PH) * 2, 0.5).unproject(cam).sub(cam.position).normalize();
  const t = -cam.position.y / v.y;
  return new THREE.Vector3(cam.position.x + v.x * t, 0, cam.position.z + v.z * t);
}

// ---- the grading chain, backwards
function invAces(y) {
  const f = x => (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
  let lo = 0, hi = 60;
  for (let i = 0; i < 52; i++) { const m = (lo + hi) / 2; if (f(m) < y) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
// display 0-255 -> linear scene colour of the half-float target
export function backgrade(rgb) {
  const s = 1.05, con = 1.02, ex = 1.1;
  const lin = rgb.map(v => {
    const d = Math.min(1, Math.max(0, v / 255));
    return d <= 0.0031308 ? d / 12.92 : Math.pow((d + 0.055) / 1.055, 2.4);
  });
  const l = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  return lin.map(v => {
    const c = (v - (1 - s) * l) / s;            // saturation
    const k = (c - 0.5) / con + 0.5;             // contrast
    return invAces(Math.min(1, Math.max(0, k))) / ex;
  });
}
const _bg = {};
function bg(rgb) {
  const key = rgb.join(",");
  if (!_bg[key]) _bg[key] = backgrade(rgb);
  return _bg[key];
}

// ---- the seen-colour material and the painting helpers
export function seenMat(extra = {}) {
  return new THREE.MeshBasicMaterial({
    vertexColors: true, fog: false, side: THREE.DoubleSide, ...extra,
  });
}
const lerp = (a, b, t) => a + (b - a) * t;
const cl = (v, a, b) => Math.min(b, Math.max(a, v));
// T69c: the dark-red fix - a dark red comes out too orange; the task's pull (red down 12% of w,
// blue up 25% of w) is applied to the seen colours before bg()
function redFix(rgb) {
  const w = cl((rgb[0] - 2.2 * Math.max(rgb[1], 8)) / 30, 0, 1) * cl((60 - rgb[1]) / 25, 0, 1);
  return [rgb[0] * (1 - 0.12 * w), rgb[1], rgb[2] * (1 + 0.25 * w)];
}
const rf = redFix;
// a = looks left, b = looks at the viewer, c = looks right, mixed by the normal's x * 1.15
function side3(a, b, c, nx) {
  const t = cl(nx * 1.15, -1, 1);
  return t <= 0 ? [lerp(b[0], a[0], -t), lerp(b[1], a[1], -t), lerp(b[2], a[2], -t)]
    : [lerp(b[0], c[0], t), lerp(b[1], c[1], t), lerp(b[2], c[2], t)];
}
// paint every vertex of a geometry: fn(nx, ny, nz, x, y, z) -> display rgb
function paint(geo, fn) {
  const p = geo.attributes.position, n = geo.attributes.normal;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const c = bg(fn(n ? n.getX(i) : 0, n ? n.getY(i) : 0, n ? n.getZ(i) : 0, p.getX(i), p.getY(i), p.getZ(i)));
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return geo;
}
// a gradient between two display colours by height inside [y0, y1]
function grad(c0, c1, y, y0, y1) {
  const t = cl((y - y0) / (y1 - y0), 0, 1);
  return [lerp(c0[0], c1[0], t), lerp(c0[1], c1[1], t), lerp(c0[2], c1[2], t)];
}
// the fourth colour where the surface looks up
function topUp(c, top, ny) {
  const t = cl((ny - 0.4) / 0.5, 0, 1);
  return t <= 0 ? c : [lerp(c[0], top[0], t), lerp(c[1], top[1], t), lerp(c[2], top[2], t)];
}
function mesh(geo, mat) { const m = new THREE.Mesh(geo, mat); return m; }

// ---- text: a mask drawn on a canvas, carried as a float texture so the backwards-graded colour
// (which runs above 1 for the pale ones) survives; bent or flat
function maskCanvas(text, font, px) {
  const c = document.createElement("canvas");
  let g = c.getContext("2d");
  const F = font.replace(/\d+px/, px + "px");
  g.font = F;
  const m = g.measureText(text);
  const l = m.actualBoundingBoxLeft ?? 0, r = m.actualBoundingBoxRight ?? m.width;
  const a = m.actualBoundingBoxAscent ?? px * 0.7, d = m.actualBoundingBoxDescent ?? 0;
  const w = Math.max(2, Math.ceil(l + r)), h = Math.max(2, Math.ceil(a + d));
  c.width = w; c.height = h;
  g = c.getContext("2d");
  g.font = F;
  g.textAlign = "left"; g.textBaseline = "alphabetic";
  g.fillStyle = "#fff";
  g.fillText(text, l, a);
  return c;
}
function textTexture(text, font, color, px) {
  const c = maskCanvas(text, font, px);
  const g = c.getContext("2d");
  const d = g.getImageData(0, 0, c.width, c.height).data;
  const col = bg(color);
  const out = new Float32Array(c.width * c.height * 4);
  // the canvas rows run top-down but the texture's first row is sampled at v 0 (the BOTTOM of a
  // plane), so the rows are written backwards
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const i = ((c.height - 1 - y) * c.width + x) * 4;
    const a = d[(y * c.width + x) * 4 + 3] / 255;
    out[i] = col[0]; out[i + 1] = col[1]; out[i + 2] = col[2]; out[i + 3] = a;
  }
  // half float: WebGL2 filters half-float textures linearly without an extension, and the
  // backwards-graded colours run above 1 where an 8-bit texture would clip them
  const half = new Uint16Array(out.length);
  for (let i = 0; i < out.length; i++) half[i] = THREE.DataUtils.toHalfFloat(out[i]);
  const tex = new THREE.DataTexture(half, c.width, c.height, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false; tex.needsUpdate = true;
  return { tex, aspect: c.width / c.height };
}
function textMat(tex) {
  return new THREE.MeshBasicMaterial({
    map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
}
// a flat text plane, `height` units high, `width` units wide
function flatText(text, font, color, width, height) {
  const px = Math.max(8, Math.round(height * 8));
  const { tex } = textTexture(text, font, color, px);
  const m = mesh(new THREE.PlaneGeometry(width, height), textMat(tex));
  return m;
}
// text bent round a cylinder of radius R (the ball, the scarf, the cuff): the geometry is a
// section of that cylinder, so the letters curve the way the thing does
function bentText(text, font, color, width, height, R, nu = 96) {
  const px = Math.max(8, Math.round(height * 8));
  const { tex } = textTexture(text, font, color, px);
  const span = width / R;
  const pos = [], uvs = [], idx = [];
  for (let j = 0; j <= 1; j++) for (let i = 0; i <= nu; i++) {
    const th = (i / nu - 0.5) * span;
    pos.push(R * Math.sin(th), (j - 0.5) * height, R * Math.cos(th));
    uvs.push(i / nu, j);
  }
  for (let i = 0; i < nu; i++) { idx.push(i, i + 1, nu + 1 + i, i + 1, nu + 2 + i, nu + 1 + i); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return mesh(geo, textMat(tex));
}

// ================= the models, in pixel units, origin at the foot =================

function gateModel(yr, c) {
  const g = new THREE.Group();
  const mat = seenMat();
  // the cloth: a shallow cylinder section (the original's cloth bows a little towards the
  // viewer), half width hw0 at y0 growing to hw1 at y1; the curvature gives the left/right
  // tints their normal spread
  const R = 400;
  const cg = new THREE.CylinderGeometry(R, R, 1, 24, 1, true, -0.1128, 0.2256);
  {
    const p = cg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + 0.5;
      p.setX(i, p.getX(i) * lerp(c.hw0, c.hw1, y) / 45);
      p.setY(i, lerp(c.y0, c.y1, y));
    }
    cg.computeVertexNormals();
  }
  paint(cg, nx => side3(c.cloth[0], c.cloth[1], c.cloth[2], nx * 2.5));
  const cloth = mesh(cg, mat);
  cloth.position.z = -R + 1.0;
  g.add(cloth);
  // T66b: the small gates' year in weight 500 (was 600) and the task's too-red-free colour
  const yrText = flatText(String(yr), `500 96px Montserrat, sans-serif`, c.digit, 30, 9.6);
  yrText.position.set(0, (c.y0 + c.y1) / 2, 2.2);
  g.add(yrText);
  // the posts and the balls stand in the scene, not under the named gate (the shape gate
  // measures the named object only)
  const posts = new THREE.Group();
  for (const sx of [-1, 1]) {
    const dx = sx * (c.postX1 - c.postX0), dy = c.y1;
    const len = Math.hypot(dx, dy);
    const pg = new THREE.CylinderGeometry(c.postR, c.postR, len, 10);
    paint(pg, (nx, ny, nz) => side3(c.post[0], c.post[1], c.post[2], nx));
    const pm = mesh(pg, mat);
    pm.position.set(sx * (c.postX0 + c.postX1) / 2, dy / 2, 0);
    pm.rotation.z = -Math.atan2(dx, dy);
    posts.add(pm);
    const bg2 = new THREE.SphereGeometry(c.ballR, 12, 10);
    paint(bg2, (nx, ny, nz) => side3(c.ball[0], c.ball[1], c.ball[2], nx));
    const bm = mesh(bg2, mat);
    bm.position.set(sx * c.ballX, c.y1 + c.ballR * 0.55, 0);
    posts.add(bm);
  }
  return { group: g, posts };
}

function giftModel() {
  const g = new THREE.Group();
  const mat = seenMat();
  const box = new THREE.Group();
  const bg2 = new THREE.BoxGeometry(28.6, 30.5, 26.7, 1, 4, 1);
  bg2.translate(0, 15.25, 0);          // the foot at y 0, like every other model
  // T69c: the task's seen colours - pale tan left side lightening upward, dark warm front
  paint(bg2, (nx, ny, nz, x, y) => {
    const side = grad(rf([220, 184, 146]), rf([228, 198, 168]), y, 0, 30.5);
    const front = grad(rf([124, 80, 58]), rf([172, 126, 88]), y, 0, 30.5);
    const c = Math.abs(nz) > Math.abs(nx) ? front : side;
    return topUp(c, rf([206, 166, 144]), ny);
  });
  box.add(mesh(bg2, mat));
  // the crimson ribbon over the left side and across the lid (the picture shows the left face)
  const rib = (w, h, d, x, y, z, col) => {
    const rg = new THREE.BoxGeometry(w, h, d);
    paint(rg, () => col);
    const m = mesh(rg, mat); m.position.set(x, y, z); box.add(m);
  };
  rib(0.8, 30.9, 7, -14.3, 15.25, 0, rf([128, 2, 20]));      // left
  // T69c: no bright golden edges - the lid's edge is a .4-thick muted line
  rib(29, 0.4, 0.4, 0, 30.9, 13.2, rf([214, 176, 130]));
  rib(0.4, 0.4, 27, -14.2, 30.9, 0, rf([214, 176, 130]));
  box.rotation.y = 39.8 * Math.PI / 180;
  g.add(box);
  // T69c: the bow stands in the PICTURE plane, not turned with the box: two loops whose middles
  // are .85 of their length from the knot at y 34, .8 as deep as wide, a dark fold in each,
  // the knot radius 3.4 six in front
  const loopCol = nx => side3(rf([176, 6, 40]), rf([118, 0, 18]), rf([98, 0, 18]), nx);
  for (const deg of [150, 30]) {
    const a = deg * Math.PI / 180;
    const dx = Math.cos(a), dy = Math.sin(a);
    const L = 13, Wd = 9;
    const lg = new THREE.SphereGeometry(1, 14, 10);
    paint(lg, loopCol);
    const lm = mesh(lg, mat);
    lm.scale.set(L / 2, Wd / 2, Wd * 0.8 / 2);
    lm.rotation.z = a;
    const d = 0.5 * L;
    lm.position.set(dx * d, 34.6 + dy * d, 1.5);
    g.add(lm);
    const fg = new THREE.SphereGeometry(1, 10, 8);
    paint(fg, () => rf([76, 0, 10]));
    const fm = mesh(fg, mat);
    fm.scale.set(L * 0.34, Wd * 0.3, Wd * 0.22);
    fm.rotation.z = a;
    fm.position.set(dx * d * 1.2, 34.6 + dy * d * 1.2, 1.5 + Wd * 0.3);
    g.add(fm);
  }
  const kg = new THREE.SphereGeometry(3.4, 12, 10);
  paint(kg, nx => side3(rf([120, 0, 24]), rf([84, 0, 12]), rf([70, 0, 12]), nx));
  const km = mesh(kg, mat);
  km.position.set(0, 34.6, 7);
  g.add(km);
  // T69c: instead of the two pale ribbon ends, one pink-tan name card in front of the right
  // side, middle 11, 11.5, leaning 27 degrees to the left, with a dark stripe and a light line
  const card = new THREE.Group();
  const cg = new THREE.BoxGeometry(11, 16, 0.7);
  paint(cg, () => rf([204, 156, 138]));
  card.add(mesh(cg, mat));
  const sg = new THREE.BoxGeometry(1.6, 16, 0.4);
  paint(sg, () => rf([150, 84, 80]));
  const sm = mesh(sg, mat); sm.position.set(-2.6, 0, 0.45); card.add(sm);
  const lg2 = new THREE.BoxGeometry(1, 16, 0.4);
  paint(lg2, () => rf([226, 190, 172]));
  const lm2 = mesh(lg2, mat); lm2.position.set(2.4, 0, 0.45); card.add(lm2);
  card.position.set(11, 11.5, 19);
  card.rotation.z = 27 * Math.PI / 180;
  g.add(card);
  return { group: g, posts: null };
}

function snowmanModel() {
  const g = new THREE.Group();
  const mat = seenMat();
  // T69c: the task's snow triple, the head at y 31, the pink hat and the crimson scarf
  const SNOW = [rf([244, 232, 228]), rf([226, 210, 212]), rf([174, 150, 166])];
  const ball = (rx, ry, rz, x, y, z, cols) => {
    const sg = new THREE.SphereGeometry(1, 20, 16);
    paint(sg, (nx, ny, nz) => side3(cols[0], cols[1], cols[2], nx));
    const m = mesh(sg, mat);
    m.scale.set(rx, ry, rz); m.position.set(x, y, z); g.add(m);
    return m;
  };
  ball(16.5, 15, 15.5, 0, 11.5, 0, SNOW);
  ball(12, 11.2, 11.5, -1.6, 31, 0, SNOW);
  // the hat: a 9-high brim at 39.8 and the task's profile above it, in the pink-magenta triple
  const HAT = [rf([198, 86, 126]), rf([166, 82, 114]), rf([132, 64, 98])];
  const brim = new THREE.CylinderGeometry(12, 12.6, 9, 24);
  paint(brim, (nx) => side3(HAT[0], HAT[1], HAT[2], nx));
  const bm = mesh(brim, mat); bm.position.set(-1.2, 39.8, 0); g.add(bm);
  const prof = [[10.6, 43.6], [9.9, 45.8], [8.2, 48.8], [5.8, 51.8], [3.5, 54.2], [1.6, 55.8], [0.001, 56.2]];
  const cap = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), 24);
  paint(cap, (nx) => side3(HAT[0], HAT[1], HAT[2], nx));
  g.add(mesh(cap, mat));
  const pg = new THREE.SphereGeometry(2.4, 12, 10);
  paint(pg, (nx) => side3(rf([226, 176, 192]), rf([204, 150, 170]), rf([176, 124, 148]), nx));
  const pm = mesh(pg, mat); pm.position.set(0, 57, 0); g.add(pm);
  // the scarf: a ring tilted only .14 towards the viewer, a lighter band in its middle, the name
  // on the band; its end is a crooked cloth hanging in front on the right (the task's outline,
  // round the point 9, 12.5), not a board
  const scarf = new THREE.Group();
  const ring = new THREE.CylinderGeometry(13.2, 14.2, 11, 24, 1, true);
  paint(ring, (nx) => side3(rf([146, 0, 40]), rf([112, 4, 38]), rf([78, 0, 32]), nx));
  scarf.add(mesh(ring, mat));
  const band = new THREE.CylinderGeometry(13.9, 14.3, 3, 24, 1, true);
  paint(band, (nx) => side3(rf([184, 40, 76]), rf([164, 46, 82]), rf([96, 8, 44]), nx));
  scarf.add(mesh(band, mat));
  const st = bentText("Qwen3.6", `700 96px Montserrat, sans-serif`, rf([206, 96, 124]), 18, 3.4, 14.4);
  st.position.set(0, 0, 0);
  scarf.add(st);
  scarf.position.set(-1.2, 24.6, 0);
  scarf.rotation.x = 0.14;
  g.add(scarf);
  const cloth = [[-3.2, 10], [-2, 5], [0.6, -1], [1.6, -9.4], [5.4, -7], [7, -2], [6.6, 4], [3.6, 11]];
  const sh = new THREE.Shape();
  sh.moveTo(cloth[0][0], cloth[0][1]);
  for (const [x, y] of cloth.slice(1)) sh.lineTo(x, y);
  sh.closePath();
  const eg = new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false });
  paint(eg, (nx) => side3(rf([146, 0, 40]), rf([112, 4, 38]), rf([78, 0, 32]), nx));
  const em = mesh(eg, mat);
  em.position.set(9, 12.5, 13.6);
  em.rotation.x = 0.06;
  g.add(em);
  // buttons, eyes, nose, smile, twig arms with fingers
  const dot = (r, x, y, z, col) => {
    const dg = new THREE.SphereGeometry(r, 8, 6);
    paint(dg, () => col);
    const m = mesh(dg, mat); m.position.set(x, y, z); g.add(m);
  };
  for (const [y, z] of [[14.6, 15.0], [9.4, 15.2], [4.2, 13.6]]) dot(1.5, 0, y, z, [40, 36, 40]);
  dot(1.7, -4.7, 33.2, 10.4, [40, 36, 40]);
  dot(1.7, 3.4, 33.2, 10.4, [40, 36, 40]);
  dot(1.3, -0.5, 30.2, 11.2, [92, 48, 40]);
  for (const [x, y] of [[-3.5, 29.2], [-1.8, 28.2], [0, 28.0], [1.8, 28.2], [3.5, 29.2]]) dot(0.7, x, y, 10.8, [40, 36, 40]);
  const TWIG = rf([62, 40, 46]);
  const arm = (x0, y0, x1, y1, r0, r1) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const ag = new THREE.CylinderGeometry(r0, r1, len, 6);
    paint(ag, () => TWIG);
    const m = mesh(ag, mat);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 2);
    m.rotation.z = -Math.atan2(x1 - x0, y1 - y0);
    g.add(m);
  };
  arm(-13, 18.5, -20.6, 23.4, 0.8, 0.6);
  arm(-17.6, 21.4, -21.4, 21.6, 0.5, 0.4);
  arm(-18.4, 22, -20, 25.6, 0.5, 0.4);
  arm(10.5, 20, 16.6, 27, 0.8, 0.6);
  arm(15, 25.2, 19.4, 26.2, 0.5, 0.4);
  arm(16, 26.5, 15, 29.6, 0.5, 0.4);
  return { group: g, posts: null };
}

function baubleModel() {
  const g = new THREE.Group();
  const mat = seenMat();
  const HW = 19.7, HH = 22.7, CY = 21;
  // T69c: the bands by the height above the middle - crimson over 13, green 4 to 13, the red
  // with the name, pinkish brown down to -13, crimson below
  const band = off => {
    if (off > 13) return [rf([150, 10, 54]), rf([106, 0, 34]), rf([86, 16, 46])];
    if (off > 4) return [rf([160, 178, 110]), rf([100, 130, 76]), rf([100, 116, 82])];
    if (off > -7.8) return [rf([168, 10, 46]), rf([112, 0, 18]), rf([96, 4, 24])];
    if (off > -13) return [rf([186, 110, 96]), rf([148, 78, 72]), rf([128, 72, 74])];
    return [rf([150, 10, 44]), rf([104, 0, 20]), rf([90, 4, 26])];
  };
  // the ball as a lathe so the crimson band can stand .5 proud, with the gold lines at 13, 4.2
  // and -13
  const prof = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;                       // 0 at the bottom, 1 at the top
    const off = -HH + t * 2 * HH;
    let r = HW * Math.sqrt(Math.max(0, 1 - (off / HH) * (off / HH)));
    if (off > -7.8 && off <= 4) r += 0.5;
    prof.push(new THREE.Vector2(Math.max(0.001, r), CY + off));
  }
  const bg2 = new THREE.LatheGeometry(prof, 36);
  paint(bg2, (nx, ny, nz, x, y) => {
    const off = y - CY;
    if (Math.abs(off - 13) < 0.28 || Math.abs(off - 4.2) < 0.28 || Math.abs(off + 13) < 0.28) return rf([196, 158, 104]);
    return side3(...band(off), nx);
  });
  g.add(mesh(bg2, mat));
  // pale dots on the green band, red strokes above, one slimmer glint
  for (let i = 0; i < 11; i++) {
    const a = (i - 5) * 0.3;
    const dg = new THREE.SphereGeometry(0.6, 8, 6);
    paint(dg, () => rf([196, 206, 150]));
    const m = mesh(dg, mat);
    m.position.set(Math.sin(a) * 19.9, CY + 8.5, Math.cos(a) * 19.9);
    g.add(m);
  }
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.34;
    const sg2 = new THREE.BoxGeometry(0.7, 2.2, 0.7);
    paint(sg2, () => rf([150, 0, 30]));
    const m = mesh(sg2, mat);
    m.position.set(Math.sin(a) * 19.2, CY + 15, Math.cos(a) * 19.2);
    g.add(m);
  }
  const gl = new THREE.SphereGeometry(1, 10, 8);
  paint(gl, () => rf([206, 222, 164]));
  const glm = mesh(gl, mat);
  glm.scale.set(1.5, 2.6, 0.8);
  glm.position.set(-9, CY + 10.8, 17.6);
  g.add(glm);
  // T69c: a bigger cap - 4.7 above, 5.5 below, 6.4 high, 23.6 over the middle - with a loop
  const cap = new THREE.CylinderGeometry(4.7, 5.5, 6.4, 16);
  paint(cap, (nx) => side3(rf([222, 180, 136]), rf([186, 142, 104]), rf([146, 104, 84]), nx));
  const cm = mesh(cap, mat); cm.position.set(0, CY + 23.6, 0); g.add(cm);
  const lpg = new THREE.TorusGeometry(2.1, 0.5, 8, 16);
  paint(lpg, (nx) => side3(rf([222, 180, 136]), rf([186, 142, 104]), rf([146, 104, 84]), nx));
  const lpm = mesh(lpg, mat);
  lpm.position.set(0, CY + 27.5, 0);
  g.add(lpm);
  const st = bentText("Qwen3.7", `600 96px Montserrat, sans-serif`, rf([226, 146, 156]), 34, 6.6, 20.1);
  st.position.set(0, CY - 5.6 + 3.3, 0);
  g.add(st);
  return { group: g, posts: null };
}

function stockingModel() {
  const g = new THREE.Group();
  const mat = seenMat();
  // the outline of the picture, model coords (foot at 0,0), smooth from the third point on
  const pts = [[-7, 33], [19.5, 34], [20.4, 12], [20, 4], [16, -1.5], [8, -3.5], [-12, -3.3],
    [-20, 0], [-24.6, 7], [-24.2, 15], [-20, 20], [-14, 21.7], [-7, 22.5]];
  const sh = new THREE.Shape();
  sh.moveTo(pts[0][0], pts[0][1]);
  sh.lineTo(pts[1][0], pts[1][1]);
  sh.splineThru(pts.slice(2).map(p => new THREE.Vector2(p[0], p[1])));
  sh.closePath();
  const eg = new THREE.ExtrudeGeometry(sh, { depth: 8, bevelEnabled: true, bevelSize: 1.4, bevelThickness: 1.4, bevelSegments: 3, curveSegments: 12 });
  eg.translate(0, 0, -4);
  paint(eg, (nx, ny, nz, x, y) => {
    const t = cl((x + 24.6) / 45, 0, 1);
    let c = [lerp(150, 98, t), 0, lerp(28, 24, t)];
    if (y < 3) c = [lerp(c[0], 78, 0.7), 0, lerp(c[2], 20, 0.7)];
    return rf(c);
  });
  g.add(mesh(eg, mat));
  // T69c: the cuff is 14.4 high at 43.7, with thin rolls at its top (1.3) and foot (1.2, a
  // little darker), and the name in weight 800 drawn twice .35 apart so it stays legible
  const cuff = new THREE.Group();
  const og = new THREE.CylinderGeometry(20.6, 19.4, 14.4, 28, 1, true);
  paint(og, (nx) => side3(rf([224, 204, 198]), rf([194, 174, 168]), rf([190, 170, 162]), nx));
  cuff.add(mesh(og, mat));
  const ig = new THREE.CylinderGeometry(19.2, 18.2, 14, 28, 1, true);
  paint(ig, (nx, ny, nz, x) => {
    const t = cl((x + 19) / 38, 0, 1);
    return [lerp(84, 208, t), lerp(64, 182, t), lerp(54, 164, t)];
  });
  cuff.add(mesh(ig, mat));
  const roll = new THREE.TorusGeometry(20.2, 1.3, 10, 28);
  paint(roll, (nx) => side3(rf([224, 204, 198]), rf([194, 174, 168]), rf([190, 170, 162]), nx));
  const rm = mesh(roll, mat); rm.rotation.x = Math.PI / 2; rm.position.y = 7.2; cuff.add(rm);
  const roll2 = new THREE.TorusGeometry(19.6, 1.2, 10, 28);
  paint(roll2, (nx) => side3(rf([206, 186, 180]), rf([178, 158, 152]), rf([172, 152, 146]), nx));
  const rm3 = mesh(roll2, mat); rm3.rotation.x = Math.PI / 2; rm3.position.y = -7.2; cuff.add(rm3);
  for (const dz of [0, 0.35]) {
    const st = bentText("Qwen3.8-Max", `800 96px Montserrat, sans-serif`, rf([40, 18, 26]), 41.5, 6.8, 21.0);
    st.position.set(0, 0, dz);
    cuff.add(st);
  }
  cuff.position.set(3.6, 43.7, 0);
  cuff.rotation.x = 0.04;
  g.add(cuff);
  // the ring at the cuff's upper right
  const rg = new THREE.TorusGeometry(2.4, 1.0, 8, 18);
  paint(rg, () => rf([74, 52, 58]));
  const rm2 = mesh(rg, mat); rm2.position.set(22, 53, 0); rm2.rotation.y = 0.5; g.add(rm2);
  // T69c: three real snowflakes - six thin arms 4.1 long and .6 wide with two short barbs near
  // each tip
  const flake = (x, y) => {
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      const dx = Math.cos(a), dy = Math.sin(a);
      const sg = new THREE.BoxGeometry(4.1, 0.6, 0.6);
      paint(sg, () => rf([224, 118, 150]));
      const m = mesh(sg, mat);
      m.position.set(x + dx * 2.05, y + dy * 2.05, 5.6);
      m.rotation.z = a;
      g.add(m);
      for (const s of [-1, 1]) {
        const b = a + s * 0.8;
        const bx = x + dx * 3.1, by = y + dy * 3.1;
        const bg3 = new THREE.BoxGeometry(1.4, 0.5, 0.5);
        paint(bg3, () => rf([224, 118, 150]));
        const m2 = mesh(bg3, mat);
        m2.position.set(bx + Math.cos(b) * 0.7, by + Math.sin(b) * 0.7, 5.6);
        m2.rotation.z = b;
        g.add(m2);
      }
    }
  };
  flake(5.4, 25.4);
  flake(5, 11.6);
  flake(-6.6, 6.4);
  return { group: g, posts: null };
}

// a digit plane whose bevel shading is baked in: a dark copy offset down-right behind a glyph
// filled with a bright-to-mid vertical gradient, in a half-float texture like the other texts
function bevelText(text, font, bright, mid, dark, width, height, spacingEm = 0) {
  const px = 96;
  const F = font.replace(/\d+px/, px + "px");
  const c0 = document.createElement("canvas");
  let g0 = c0.getContext("2d");
  g0.font = F;
  if (spacingEm) g0.letterSpacing = spacingEm + "em";
  const m = g0.measureText(text);
  const l = m.actualBoundingBoxLeft ?? 0, r = m.actualBoundingBoxRight ?? m.width;
  const a = m.actualBoundingBoxAscent ?? px * 0.7, d = m.actualBoundingBoxDescent ?? 0;
  const pad = 4;
  const w = Math.ceil(l + r) + pad * 2, h = Math.ceil(a + d) + pad * 2;
  const masks = [];
  for (const [dx, dy] of [[0, 0], [1.5, 2]]) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const g2 = c.getContext("2d");
    g2.font = F;
    if (spacingEm) g2.letterSpacing = spacingEm + "em";
    g2.textAlign = "left"; g2.textBaseline = "alphabetic";
    g2.fillStyle = "#fff";
    g2.fillText(text, l + pad + dx, a + pad + dy);
    masks.push(g2.getImageData(0, 0, w, h).data);
  }
  const cb = bg(bright), cm = bg(mid), cd = bg(dark);
  const out = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const af = masks[0][i + 3] / 255, ad = masks[1][i + 3] / 255;
    if (af <= 0.02 && ad <= 0.02) continue;
    // the row fraction inside the glyph box gives the bright-to-mid gradient
    const t = cl((y - pad) / Math.max(1, a), 0, 1);
    const c = af > 0.5 ? [lerp(cb[0], cm[0], t), lerp(cb[1], cm[1], t), lerp(cb[2], cm[2], t)] : cd;
    const o = ((h - 1 - y) * w + x) * 4;      // rows backwards, like textTexture
    out[o] = c[0]; out[o + 1] = c[1]; out[o + 2] = c[2];
    out[o + 3] = Math.max(af, ad);
  }
  const half = new Uint16Array(out.length);
  for (let i = 0; i < out.length; i++) half[i] = THREE.DataUtils.toHalfFloat(out[i]);
  const tex = new THREE.DataTexture(half, w, h, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false; tex.needsUpdate = true;
  // width 0 = derive it from the texture aspect, so the glyphs are never stretched
  const pw = width || height * (w / h);
  const mm = mesh(new THREE.PlaneGeometry(pw, height), textMat(tex));
  return mm;
}

// T66b: the flat year of the standing gates - ONE Liberation Sans 800 plane over the cloth:
// a soft dark shadow (o.shadow) at o.shadowAlpha to the lower right, a thin light edge (o.edge)
// along the upper left of every stroke, and the face a vertical gradient o.faceTop -> o.faceBot.
// The layers are composited on a canvas and carried as a half-float texture (the pale ones run
// above 1 through the backwards grading), so what the compose pass writes is the seen colour.
function digitPlane(text, o) {
  const px = 120;
  const font = `800 ${px}px "Liberation Sans", sans-serif`;
  const c0 = document.createElement("canvas");
  const g0 = c0.getContext("2d");
  g0.font = font;
  const m = g0.measureText(text);
  const l = m.actualBoundingBoxLeft ?? 0, r = m.actualBoundingBoxRight ?? m.width;
  const a = m.actualBoundingBoxAscent ?? px * 0.7, d = m.actualBoundingBoxDescent ?? 0;
  const pad = Math.round(px * 0.14);
  const w = Math.ceil(l + r) + pad * 2, h = Math.ceil(a + d) + pad * 2;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  g.font = font;
  g.textAlign = "left"; g.textBaseline = "alphabetic";
  const css = v => `rgb(${v[0]},${v[1]},${v[2]})`;
  const so = px * 0.045, eo = px * 0.022;
  // the soft shadow, offset to the lower right, at its alpha
  g.save();
  g.filter = `blur(${(px * 0.035).toFixed(1)}px)`;
  g.globalAlpha = o.shadowAlpha;
  g.fillStyle = css(o.shadow);
  g.fillText(text, l + pad + so, a + pad + so);
  g.restore();
  // the light edge: the word offset to the upper left; the face drawn over it leaves a thin rim
  g.fillStyle = css(o.edge);
  g.fillText(text, l + pad - eo, a + pad - eo);
  // the face, bright above and mid below
  const grad = g.createLinearGradient(0, pad, 0, pad + a);
  grad.addColorStop(0, css(o.faceTop));
  grad.addColorStop(1, css(o.faceBot));
  g.fillStyle = grad;
  g.fillText(text, l + pad, a + pad);
  const data = g.getImageData(0, 0, w, h).data;
  const out = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const al = data[i + 3] / 255;
    if (al <= 0.01) continue;
    const col = bg([data[i], data[i + 1], data[i + 2]]);
    const j = ((h - 1 - y) * w + x) * 4;
    out[j] = col[0]; out[j + 1] = col[1]; out[j + 2] = col[2]; out[j + 3] = al;
  }
  const half = new Uint16Array(out.length);
  for (let i = 0; i < out.length; i++) half[i] = THREE.DataUtils.toHalfFloat(out[i]);
  const tex = new THREE.DataTexture(half, w, h, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false; tex.needsUpdate = true;
  // the plane is enlarged so the INK bbox (l+r wide, a+d high) lands exactly on o.width x o.height
  const planeW = o.width * (w / (l + r));
  const planeH = o.height * (h / (a + d));
  return mesh(new THREE.PlaneGeometry(planeW, planeH), textMat(tex));
}

// THE STANDING GATES of f526-542 (T66b), the task's model in world metres of the named gate's
// space: cloth from 1.125 to 1.595 high and HW to each side, .03 sag in the middle, almost flat
// (waves of .006), light and dark folds of .95 +- .14; posts at postX radius .041 above and .043
// below; the cloth's sleeves round them radius .052; balls radius .052 at 1.66; the year FLAT
// over the cloth (o.year and the digit colours). 2027: HW .886 postX .846; 2026: HW 1.04 postX 1.0.
function bigGateModel(o) {
  const HW = o.HW, POSTX = o.postX, Y0 = 1.125, Y1 = 1.595, SAG = 0.03;
  const g = new THREE.Group();
  const mat = seenMat();
  const yTop = x => Y1 - SAG * (1 - (x / HW) * (x / HW));
  const NX = 48, NY = 6;
  const pos = [], idx = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    const x = -HW + 2 * HW * i / NX;
    const t = j / NY;
    pos.push(x, lerp(Y0, yTop(x), t), 0.006 * Math.sin(x * 9.1) * t);
  }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const a = j * (NX + 1) + i;
    idx.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1);
  }
  const cg = new THREE.BufferGeometry();
  cg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  cg.setIndex(idx);
  cg.computeVertexNormals();
  paint(cg, (nx, ny, nz, x) => {
    // folds of .95 +- .14 (display values: paint() applies the backwards grading itself)
    const fold = 0.95 + 0.14 * (0.6 * Math.sin(x * 7.3 + 1.2) + 0.4 * Math.sin(x * 13.7 + 4.0));
    return [o.cloth[0] * fold, o.cloth[1] * fold, o.cloth[2] * fold];
  });
  g.add(mesh(cg, mat));
  const digits = digitPlane(o.year, {
    faceTop: o.faceTop, faceBot: o.faceBot, edge: o.edge, shadow: o.shadow,
    shadowAlpha: o.shadowAlpha, width: o.digitW, height: o.digitH,
  });
  digits.position.set(0, o.digitMid, 0.045);
  g.add(digits);
  // the posts, the sleeves and the balls stand in the scene (thingPart), in the gate's space
  const posts = new THREE.Group();
  for (const s of [-1, 1]) {
    // the cloth's sleeve round the post, radius .052
    const sg = new THREE.CylinderGeometry(0.052, 0.052, Y1 - Y0, 12);
    paint(sg, nx => side3([o.cloth[0] + 30, o.cloth[1] + 6, o.cloth[2] + 12],
      [o.cloth[0], o.cloth[1], o.cloth[2]], [o.cloth[0] - 24, o.cloth[1], o.cloth[2] - 8], nx));
    const sm = mesh(sg, mat);
    sm.position.set(s * POSTX, (Y0 + Y1) / 2, -0.02);
    posts.add(sm);
    // the post, tapered .043 below to .041 above
    const pg = new THREE.CylinderGeometry(0.041, 0.043, 1.62, 10);
    paint(pg, nx => side3(o.post[0], o.post[1], o.post[2], nx));
    const pm = mesh(pg, mat);
    pm.position.set(s * POSTX, 0.81, -0.056);
    posts.add(pm);
    const bg3 = new THREE.SphereGeometry(0.052, 12, 10);
    paint(bg3, nx => side3(o.ball[0], o.ball[1], o.ball[2], nx));
    const bm = mesh(bg3, mat);
    bm.position.set(s * POSTX, 1.66, -0.05);
    posts.add(bm);
  }
  return { group: g, posts };
}

// the two standing gates' parameter sets (T66b)
const BIG2027 = {
  HW: 0.886, postX: 0.846, year: "2027",
  cloth: [97, 0, 30],
  post: [[142, 82, 80], [114, 60, 62], [98, 50, 54]],
  ball: [[214, 190, 146], [146, 114, 82], [108, 80, 62]],
  faceTop: [180, 147, 96], faceBot: [160, 129, 84], edge: [226, 198, 134],
  shadow: [48, 0, 12], shadowAlpha: 0.55,
  digitW: 0.883, digitH: 0.345, digitMid: 1.360,
};
const BIG2026 = {
  ...BIG2027, year: "2026", HW: 1.04, postX: 1.0,
  faceTop: [222, 178, 170], faceBot: [206, 158, 152], edge: [240, 208, 196],
  digitW: 0.666, digitH: 0.26, digitMid: 1.360,
};

// ================= the four that join in session 294: bell, wreath, hat, house =============
function bellModel() {
  const g = new THREE.Group();
  const mat = seenMat();
  const prof = [[21, 0.4], [24, 0], [24.4, 1.4], [23.4, 4.2], [21, 6.4], [19.4, 9],
    [16.6, 14], [13.8, 19.5], [11, 25], [9, 30], [6.5, 34], [0.001, 36.5]];
  const lg = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), 28);
  // T69c2: the task's seen colours by height - a bright rim, a darker band above it, gold above
  // s331: the spec's gold triples render ivory/cream against the original's amber cone at 6x
  // (probe f560/594: original cone (132-170,98-122,53-99) vs ours (191-232,157-208,132-172));
  // the done-when is the side-by-side read, so the triples sit at the original's rendered amber
  paint(lg, (nx, ny, nz, x, y) => (y < 1.6
    ? side3([214, 182, 132], [176, 140, 96], [140, 108, 78], nx)
    : y < 5 ? side3([162, 124, 84], [120, 90, 62], [104, 76, 56], nx)
      : side3([196, 142, 92], [152, 102, 62], [140, 98, 72], nx)));
  g.add(mesh(lg, mat));
  // the task's edge line at the rim
  const rim = new THREE.TorusGeometry(23.6, 0.7, 8, 28);
  paint(rim, () => [206, 172, 128]);
  const rm = mesh(rim, mat);
  rm.rotation.x = Math.PI / 2; rm.position.y = 1.1;
  g.add(rm);
  // the crimson ribbon round it, with its forked ends sticking out at band height
  const bandCol = nx => side3(rf([138, 12, 34]), rf([122, 6, 24]), rf([104, 0, 22]), nx);
  const rb = new THREE.CylinderGeometry(20, 22.4, 10, 24, 1, true);
  paint(rb, bandCol);
  const rm2 = mesh(rb, mat);
  rm2.position.y = 14.2;
  g.add(rm2);
  const flag = (x0, x1, y0, y1) => {
    const sh = new THREE.Shape();
    const s = Math.sign(x1 - x0);
    sh.moveTo(x0, y0);
    sh.lineTo(x1, y0 + (y1 - y0) * 0.25);
    sh.lineTo(x1, y1);
    sh.lineTo(x0 + s * 3.5, (y0 + y1) / 2);      // the fork
    sh.lineTo(x0, y1 - (y1 - y0) * 0.2);
    sh.closePath();
    const fg = new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false });
    paint(fg, bandCol);
    const m = mesh(fg, mat);
    m.position.z = -0.6;
    g.add(m);
  };
  flag(-24, -16.5, 12, 20);
  flag(16.5, 24, 11, 19);
  // T69c2: the bow sits 7 higher and is flat shapes facing us: two loops 14 wide and 13 high
  // from y 34 to 48, two pointed ends below them down to 23, an egg-shaped knot 3 x 5 at 42.4
  const bowCol = nx => side3(rf([116, 0, 20]), rf([98, 0, 10]), rf([84, 0, 14]), nx);
  for (const s of [-1, 1]) {
    // a flat rounded plate, facing us, 14 wide and 13 high
    // s331: the original's bow is two rounded lobes - a deeper dip at the top centre
    // s332: the bottom-centre notch of s331 read as two white holes (snow behind the plate,
    // above the cone tip at 36.5): the original's lobes have a solid bottom edge
    const lw = 7, lh = 6.5, rr = 2;
    const sh = new THREE.Shape();
    sh.moveTo(-lw + rr, -lh);
    sh.lineTo(lw - rr, -lh); sh.quadraticCurveTo(lw, -lh, lw, -lh + rr);
    sh.lineTo(lw, lh - rr); sh.quadraticCurveTo(lw, lh, lw - rr, lh);
    sh.quadraticCurveTo(lw * 0.45, lh - 2.6, 0, lh - 2.2);
    sh.quadraticCurveTo(-lw * 0.45, lh - 2.6, -lw + rr, lh);
    sh.quadraticCurveTo(-lw, lh, -lw, lh - rr);
    sh.lineTo(-lw, -lh + rr); sh.quadraticCurveTo(-lw, -lh, -lw + rr, -lh);
    const lg = new THREE.ExtrudeGeometry(sh, { depth: 2.5, bevelEnabled: false });
    paint(lg, bowCol);
    const lm = mesh(lg, mat);
    lm.position.set(s * 7, 41, 5);
    g.add(lm);
    // s331: the tails hang at the SIDES of the cone down to the name ribbon (at +-3.4 they read
    // as two detached triangles in the middle of the cone), notched like the original's
    // s332: the tails reach the name ribbon's forked ends (they stopped at y 24, above the
    // band top at 19.2, leaving a snow gap at the cone sides)
    const th = new THREE.Shape();
    th.moveTo(-4.0, 0); th.lineTo(4.0, 0); th.lineTo(2.3, -9.5);
    th.lineTo(0.5, -15); th.lineTo(-2.3, -9.5);
    th.closePath();
    const tg = new THREE.ExtrudeGeometry(th, { depth: 1.2, bevelEnabled: false });
    paint(tg, bowCol);
    const tm = mesh(tg, mat);
    tm.position.set(s * 9.2, 34, 7.5);
    tm.rotation.z = s * 0.10;
    g.add(tm);
  }
  const kg = new THREE.SphereGeometry(1, 10, 8);
  paint(kg, bowCol);
  const km = mesh(kg, mat);
  km.scale.set(3, 5, 3);
  km.position.set(0, 42.4, 8.5);
  g.add(km);
  // T69c2: the two holly leaves are darker, four teeth each, 13.4 long from y 46.6, flat to us,
  // with a small light streak
  const leaf = s => {
    const P = [[0, 0], [1.2, 2.6], [2.3, 1.5], [3.5, 4.4], [4.7, 2.7], [6.1, 5.9],
      [7.1, 4.1], [8.6, 7.5], [9.4, 5.6], [10.2, 8.6], [7.3, 1.5], [3.5, -1.4], [1.2, -0.9]];
    const sh = new THREE.Shape();
    sh.moveTo(P[0][0] * s, P[0][1]);
    for (const [x, y] of P.slice(1)) sh.lineTo(x * s, y);
    sh.closePath();
    const fg = new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false });
    paint(fg, nx => side3([72, 104, 66], [40, 74, 44], [28, 52, 32], nx));
    const m = mesh(fg, mat);
    // s331: fatter and splayed like the original's two broad leaves (thin spikes read as thorns)
    // s332: the bases meet at the centre (at +-1.2 splayed they left a white V of snow between
    // them above the bow peak, the original's leaves overlap there)
    m.position.set(s * 0.5, 46.4, 8);
    m.scale.set(1.25, 1.5, 1);
    m.rotation.z = -s * 0.18;
    g.add(m);
    const sg = new THREE.BoxGeometry(7.5, 1.1, 0.5);
    paint(sg, () => [92, 128, 84]);
    const sm = mesh(sg, mat);
    sm.position.set(s * 5.6, 46.4 + 4.4, 9.4);
    sm.rotation.z = s * 0.30;
    g.add(sm);
  };
  leaf(-1); leaf(1);
  const st = bentText("Qwen3.8-27B", `700 96px Montserrat, sans-serif`, [226, 140, 140], 36, 5, 21.5);
  st.position.set(0, 11.4 + 2.5, 0);
  g.add(st);
  return { group: g, posts: null };
}

// text bent like the wreath's sagging ribbon: a plane whose columns ride the sag
function sagText(text, font, color, width, height, sag, z) {
  const px = Math.max(8, Math.round(height * 8));
  const { tex } = textTexture(text, font, color, px);
  const geo = new THREE.PlaneGeometry(width, height, 48, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + sag(p.getX(i)));
  p.needsUpdate = true;
  const m = mesh(geo, textMat(tex));
  m.position.z = z;
  return m;
}

function wreathModel() {
  const g = new THREE.Group();
  const mat = seenMat();
  // s302 (T59): the original's ring is a PLUMP FILLED donut, not a thin spiky hoop: the tube is
  // much fatter and the band thickened INWARD (outer radius R + T/2 kept at 27.9 so the screen
  // silhouette and the place/size boxes do not move), hole radius ~16 instead of ~19
  // T69c2: the task's ring - centreline with a tube inside the foliage; the leaves carry the
  // mass and the knobbly silhouette.
  // s332 (three rounds tried): the task's R 23.6 + thin 8.6 tube + 3.2-6.2 leaves caps the band
  // at 10.5 units (8.6 px) per side and an inner leaf shell cannot close the hole from the high
  // camera (the tube occludes it), while the original reads 16-18 px per side, outer 67 px, hole
  // 35 px (probes: original band runs 13-22 px on rows 624/660). No leaf length inside the task's
  // range builds that band, so the band is the PLUMP DONUT again (s302's read): a 15-thick green
  // tube (R 28.5 -> hole 21, tube outer 36) with the 520 leaves as a surface shell of fluff
  // (3.2-5.5 long) over it: outer 40.5 = 66 px, hole 21 = 34 px, band 19.5 per side.
  const CY = 34.5, R = 28.5, T = 15;
  const tg = new THREE.TorusGeometry(R, T * 0.5, 12, 108);
  // the tube wears the foliage's three greens in angular clumps, lighter upper left, darker lower
  // right, .55 to 1.2 - the same k the leaf shell uses
  // display triples: paint() applies bg() itself - pre-backgrading them here squared the
  // chain and rendered the tube near-black (s332 probe: colour attribute flat at 0.017)
  const BASE0 = [[70, 108, 56], [110, 152, 92], [168, 198, 150]];
  paint(tg, (nx, ny, nz, x, y, z) => {
    const a = Math.atan2(y, x);
    // s332: per-vertex noise - 16 uniform clumps read as flat beach-ball facets
    const h2 = (((Math.floor(x * 3.7) * 73856093) ^ (Math.floor(y * 3.7) * 19349663)
      ^ (Math.floor(z * 5.3) * 83492791)) >>> 0) % 1000 / 1000;
    // s332: 16 wide clumps - at 34 clumps the tube read as fine speckle; the original's band is
    // clumpy mid green with a few pale/dark patches
    const clu = Math.floor((a + Math.PI) / (Math.PI * 2) * 16);
    const h = ((clu * 2654435761) >>> 0) % 100 / 100;
    const bc = BASE0[h < 0.35 ? 1 : h < 0.78 ? 0 : 2];
    const t = cl(0.5 + (-Math.cos(a) + Math.sin(a)) * 0.35, 0, 1);
    // s332: the spec's k floor .55 renders the dark triple near-black against the original's
    // band (original green median (77,97,62)); as with the bell (s331) the triples are read as
    // RENDERED colours, so the gradient runs .85-1.2 instead of .55-1.2
    // s332: the original's band median is (77,97,62) - the mid triple at 0.55-0.9, not 0.85+
    const k = (0.5 + 0.35 * t) * (0.78 + 0.44 * h2);
    return [bc[0] * k, bc[1] * k, bc[2] * k];
  });
  const tm0 = mesh(tg, mat);
  // s331: the torus is centred on the local origin but the foliage ring is centred at CY - left
  // unshifted its top arc hung below the ring as two dark leaves (the s330 "hanging arcs")
  tm0.position.y = CY;
  g.add(tm0);
  // leaves as ONE merged cone mesh (s296: an InstancedMesh drew its lower half nowhere at
  // map view - three probe sessions exhausted; merged cones carry their own bounds and draw).
  // T69c2: 520 cones 1.35 thick and 3.2 to 6.2 long that stand off the tube in ALL directions
  // (round its cross-section and along it), not only outwards; two of five dark green, two of
  // five mid, one of five pale; lighter at the upper left, darker at the lower right, .55 to 1.2
  const cone = new THREE.ConeGeometry(0.675, 1, 7);
  cone.translate(0, 0.5, 0);
  const cn = cone.toNonIndexed();
  const cp = cn.attributes.position.array, cnn = cn.attributes.normal.array;
  // r187 has no geometry.count getter - read it off the attribute
  const NV = cn.attributes.position.count;
  const POS = new Float32Array(520 * NV * 3);
  const NOR = new Float32Array(520 * NV * 3);
  const COL = new Float32Array(520 * NV * 3);
  const BASE = [[70, 108, 56], [110, 152, 92], [168, 198, 150]].map(bg);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
  const P = new THREE.Vector3(), D = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const NM = new THREE.Matrix3(), V = new THREE.Vector3();
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 520; i++) {
    // s332: 26 clusters of 20 leaves at golden-angle centres - 520 uniform leaves read as an
    // even spiky brush, the original's band is clumpy with pale/dark patches
    const a = Math.floor(i / 20) * 2.39996 + (rnd() - 0.5) * 0.5;
    const ca = Math.cos(a), sa = Math.sin(a);
    // s332: one shell over the plump tube (s331's method): rooted ON the surface, pointing out
    // of it round the cross-section, so the fluff breaks the tube's smooth edge
    const b = (rnd() - 0.5) * Math.PI * 2;
    const cb = Math.cos(b), sb = Math.sin(b);
    const tw = (rnd() - 0.5) * 0.9;
    const rr2 = R + T * 0.46 * cb;
    P.set(ca * rr2, CY + sa * rr2, T * 0.46 * sb);
    D.set(ca * cb - sa * tw * 0.3, sa * cb + ca * tw * 0.3 + 0.1, sb * 0.8 + 0.15).normalize();
    S.set(1, 4.2 + rnd() * 2.0, 1);
    Q.setFromUnitVectors(UP, D);
    M.compose(P, Q, S);
    NM.getNormalMatrix(M);
    const u = rnd();
    const bc = BASE[u < 0.4 ? 0 : u < 0.8 ? 1 : 2];
    const t = cl(0.5 + (-ca + sa) * 0.35, 0, 1);
    // s332: the leaf shell sits ON the tube, so its k runs a touch above the tube's
    const k = (0.62 + 0.3 * t) * (0.92 + 0.16 * rnd());
    for (let v = 0; v < NV; v++) {
      const o = (i * NV + v) * 3;
      V.set(cp[v * 3], cp[v * 3 + 1], cp[v * 3 + 2]).applyMatrix4(M);
      POS[o] = V.x; POS[o + 1] = V.y; POS[o + 2] = V.z;
      V.set(cnn[v * 3], cnn[v * 3 + 1], cnn[v * 3 + 2]).applyMatrix3(NM).normalize();
      NOR[o] = V.x; NOR[o + 1] = V.y; NOR[o + 2] = V.z;
      COL[o] = bc[0] * k; COL[o + 1] = bc[1] * k; COL[o + 2] = bc[2] * k;
    }
  }
  const lgg2 = new THREE.BufferGeometry();
  lgg2.setAttribute("position", new THREE.BufferAttribute(POS, 3));
  lgg2.setAttribute("normal", new THREE.BufferAttribute(NOR, 3));
  lgg2.setAttribute("color", new THREE.BufferAttribute(COL, 3));
  g.add(mesh(lgg2, mat));
  // T69c2: tiny near-white lights, .75 to 1.15, on the front
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 + 0.35;
    // s332: at 250,246,206 the dots bloomed into 3 px yellow-green squares (probe: (211,215,149));
    // the original's are small dim cream points
    const dg = new THREE.SphereGeometry(0.75 + (i % 3) * 0.1, 8, 6);
    paint(dg, () => [238, 234, 206]);
    const m = mesh(dg, mat);
    m.position.set(Math.cos(a) * (R - 1 + (i % 3)), CY + Math.sin(a) * (R - 1 + (i % 3)), 9);
    g.add(m);
  }
  // the ribbon across, sagging, forked ends to +-39
  const sag = x => 33.5 + 10 * Math.pow((x + 1) / 38, 2);
  const pos = [], idx = [];
  const NX = 40;
  for (let i = 0; i <= NX; i++) {
    const x = -34 + 68 * i / NX;
    const ym = sag(x);
    pos.push(x, ym - 6.3, 11.5, x, ym + 6.3, 11.5);
  }
  for (let i = 0; i < NX; i++) { const a = 2 * i; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  rg.setIndex(idx);
  rg.computeVertexNormals();
  paint(rg, nx => side3(rf([96, 0, 16]), rf([106, 0, 18]), rf([88, 0, 14]), nx * 0.5));
  g.add(mesh(rg, mat));
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape();
    const ym = sag(s * 34);
    sh.moveTo(s * 34, ym - 6.3);
    sh.lineTo(s * 39, ym - 3.5);
    sh.lineTo(s * 36.5, ym);
    sh.lineTo(s * 39, ym + 3.5);
    sh.lineTo(s * 34, ym + 6.3);
    sh.closePath();
    const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: false });
    paint(fg, () => rf([106, 0, 18]));
    const m = mesh(fg, mat);
    m.position.z = 11.5;
    g.add(m);
  }
  const st = sagText("Qwen3.8-Flash", `500 96px Roboto, sans-serif`, [226, 158, 164], 61, 7, sag, 12.4);
  g.add(st);
  // the two bows: one on top without tails, one at 1.15 with two tails. s302: the bows sit ON
  // the ring edge (y on the band centreline) and close to the tube surface (z ~3.6-4.4): at the
  // old z 7.5-9 the perspective pushed them radially outward and they floated detached off the
  // ring; the tails are shorter so they end at the ring's outer edge like the original's
  const bow = (x, y, k, tails) => {
    const bc = nx => side3(rf([138, 0, 28]), rf([96, 0, 14]), rf([70, 0, 12]), nx);
    for (const s of [-1, 1]) {
      const lgg = new THREE.SphereGeometry(1, 10, 8);
      paint(lgg, bc);
      const lm = mesh(lgg, mat);
      lm.scale.set(5.6 * k, 6.6 * k, 1.8 * k);
      lm.position.set(x + s * 5.6 * k, y, 9.5);
      lm.rotation.z = s * 0.35;
      g.add(lm);
    }
    const kg = new THREE.SphereGeometry(2.4 * k, 8, 6);
    paint(kg, bc);
    const km = mesh(kg, mat);
    km.position.set(x, y, 10.1);
    g.add(km);
    if (tails) for (const s of [-1, 1]) {
      const tg2 = new THREE.BoxGeometry(3.8 * k, 7 * k, 1.2);
      paint(tg2, bc);
      const tm = mesh(tg2, mat);
      tm.position.set(x + s * 4.0 * k, y - 4.4 * k, 9.7);
      tm.rotation.z = s * 0.18;
      g.add(tm);
    }
  };
  // s332: the bows sit ON the band's inner edge (hole radius 21 -> inner top y 55.5, inner
  // bottom y 13.5), in front of the fluff but not so far that the high camera floats them
  bow(-2.5, 57.5, 1, false);
  bow(1.5, 11.5, 1.15, true);
  return { group: g, posts: null };
}

function hatModel() {
  const g = new THREE.Group();
  const mat = seenMat();
  // T69c2: the rounder crown of the task, the whiter cuff, the big pompom and the double-drawn
  // weight-900 name one higher
  const prof = [[25.2, 15], [25.7, 18], [25.6, 24], [24.2, 31], [21.2, 38], [16.8, 43.6],
    [11, 47.8], [5.2, 49.8], [0.001, 50.2]];
  const dg = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), 28);
  paint(dg, nx => side3(rf([164, 0, 34]), rf([116, 0, 20]), rf([84, 0, 24]), nx));
  g.add(mesh(dg, mat));
  const rp = [[25.6, 0], [28.6, 1], [29.4, 6], [29.2, 12], [27.8, 16.4], [25, 17.4]];
  const rg = new THREE.LatheGeometry(rp.map(p => new THREE.Vector2(p[0], p[1])), 28);
  paint(rg, nx => side3([236, 220, 220], [214, 198, 198], [188, 170, 176], nx));
  g.add(mesh(rg, mat));
  const pg = new THREE.SphereGeometry(1, 14, 10);
  paint(pg, nx => side3([240, 226, 220], [224, 209, 206], [172, 148, 158], nx));
  const pm = mesh(pg, mat);
  pm.scale.set(8.6, 8.2, 4.4);
  pm.position.set(1.8, 50.6, 5);
  g.add(pm);
  for (const dz of [0, 0.5]) {
    const st = bentText("Qwen4-Max", `900 96px Roboto, sans-serif`, rf([32, 8, 16]), 60, 8.2, 29.6);
    st.position.set(0, 10.6, dz);
    g.add(st);
  }
  return { group: g, posts: null };
}

function houseModel() {
  const g = new THREE.Group();
  const mat = seenMat();
  const turn = new THREE.Group();
  turn.rotation.y = 35.3 * Math.PI / 180;
  g.add(turn);
  const panes = [];
  const paneMat = (lit) => new THREE.MeshBasicMaterial({
    fog: false, side: THREE.DoubleSide,
    color: new THREE.Color().setRGB(...bg(lit ? [248, 208, 136] : [116, 76, 64])),
  });
  const paneDark = paneMat(false), paneLit = paneMat(true);
  // the walls and the gable on the front
  const wallGeo = new THREE.BoxGeometry(61.8, 38, 47.4);
  // T69c2: the task's wall colours - left wall, front, and the gable below
  paint(wallGeo, (nx, ny, nz) => {
    if (ny > 0.7) return [116, 92, 108];
    if (nz > 0.7) return [86, 36, 40];
    if (nx < -0.7) return [112, 50, 46];
    return [86, 40, 36];
  });
  const walls = mesh(wallGeo, mat);
  walls.position.y = 19;
  turn.add(walls);
  const gs = new THREE.Shape();
  gs.moveTo(-30.9, 38); gs.lineTo(30.9, 38); gs.lineTo(0, 71); gs.closePath();
  const gg = new THREE.ExtrudeGeometry(gs, { depth: 2, bevelEnabled: false });
  gg.translate(0, 0, 22.2);
  paint(gg, () => [88, 40, 44]);
  turn.add(mesh(gg, mat));
  // light edges on the three visible corners
  for (const [x, z] of [[-30.9, 23.7], [30.9, 23.7], [-30.9, -23.7]]) {
    const eg = new THREE.BoxGeometry(1.3, 38, 1.3);
    paint(eg, (nx) => side3([188, 120, 102], [188, 120, 102], [156, 96, 88], nx));
    const m = mesh(eg, mat);
    m.position.set(x, 19, z);
    turn.add(m);
  }
  // the two roof slopes with their lattice, the snow rolls, the ridge
  const slopeA = Math.atan2(33.4, 35.7);
  const roll = (x0, y0, z0, x1, y1, z1, r, sd) => {
    // T69c2: smooth thick rolls - the balls stand .6 of their radius apart and differ by 10%
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0, z1 - z0) / (r * 0.6)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const j = 1 + 0.10 * Math.sin(i * 2.7 + sd);
      const sg = new THREE.SphereGeometry(r * j, 10, 8);
      paint(sg, (nx, ny) => topUp(side3([222, 202, 206], [192, 176, 190], [160, 148, 176], nx), [216, 200, 210], ny));
      const m = mesh(sg, mat);
      m.position.set(lerp(x0, x1, t), lerp(y0, y1, t), lerp(z0, z1, t));
      turn.add(m);
    }
  };
  for (const s of [-1, 1]) {
    const sl = new THREE.Group();
    sl.position.set(s * 17.85, 55.3, -2.9);
    sl.rotation.z = -s * slopeA;
    const sg = new THREE.BoxGeometry(49.5, 1.2, 55.6);
    paint(sg, () => (s < 0 ? [178, 130, 104] : [128, 104, 110]));
    sl.add(mesh(sg, mat));
    // the lattice: lines .8 wide at +-45 in the slope's plane, 8.2 apart along z,
    // each clipped to the chord of the slab rectangle (W along the slope, D along z)
    for (const d of [1, -1]) for (let k = -7; k <= 7; k++) {
      const c = k * 8.2, W2 = 24.75, D2 = 27.8;
      const sLo = d > 0 ? Math.max(-W2, -D2 - c) : Math.max(-W2, c - D2);
      const sHi = d > 0 ? Math.min(W2, D2 - c) : Math.min(W2, c + D2);
      if (sHi - sLo < 0.8) continue;
      const mid = (sLo + sHi) / 2;
      const lgg = new THREE.BoxGeometry(0.8, 0.5, (sHi - sLo) * Math.SQRT2);
      paint(lgg, () => (s < 0 ? [230, 196, 172] : [168, 154, 170]));
      const m = mesh(lgg, mat);
      m.position.set(mid, 0.85, d > 0 ? c + mid : c - mid);
      m.rotation.y = d * Math.PI / 4;
      sl.add(m);
    }
    turn.add(sl);
    roll(s * 35.7, 38.6, -30.7, s * 35.7, 38.6, 24.9, 2.7, s + 3);          // eaves
    roll(0, 72, 24.9, s * 35.7, 38.6, 24.9, 3.0, s + 5);                      // front edge
    roll(0, 72, -30.7, s * 35.7, 38.6, -30.7, 2.6, s + 7);                    // back edge
  }
  roll(0, 72, -30.7, 0, 72, 24.9, 3.4, 11);                                   // the ridge roll
  // the dark red board under the front roll
  const fb = new THREE.BoxGeometry(66, 2.4, 1.2);
  paint(fb, () => [104, 34, 42]);
  const fbm = mesh(fb, mat);
  fbm.position.set(0, 37.6, 24.6);
  turn.add(fbm);
  // the chimney with its ring of snow and a black hole
  // s332: the 26-long box showed a symmetric V skirt below the roof ridge (the ridge plane cut
  // it from both sides); 16 long leaves a clean column between the snow ring and the ridge
  const ch = new THREE.BoxGeometry(12.6, 16, 12.6);
  paint(ch, nx => (nx < -0.7 ? [160, 82, 66] : nx > 0.7 ? [102, 40, 44] : [120, 62, 52]));
  const chm = mesh(ch, mat);
  chm.position.set(-14.6, 68, -9.6);
  turn.add(chm);
  const ring = new THREE.TorusGeometry(5.9, 2.9, 10, 20);
  paint(ring, (nx, ny) => topUp(side3([222, 202, 206], [192, 176, 190], [160, 148, 176], nx), [216, 200, 210], ny));
  const rm = mesh(ring, mat);
  rm.rotation.x = Math.PI / 2;
  rm.position.set(-14.6, 75, -9.6);
  turn.add(rm);
  const hole = new THREE.CylinderGeometry(3.2, 3.2, 0.6, 12);
  paint(hole, () => [26, 20, 22]);
  const hm = mesh(hole, mat);
  hm.position.set(-14.6, 75.4, -9.6);
  turn.add(hm);
  // s332: the box's bottom is cut by the roof ridge in a symmetric V; the original's chimney
  // emerges from a snow roll - a squat snow heap at its foot covers the cut
  const hb = new THREE.SphereGeometry(1, 12, 8);
  paint(hb, (nx, ny) => topUp(side3([222, 202, 206], [192, 176, 190], [160, 148, 176], nx), [216, 200, 210], ny));
  const hbm = mesh(hb, mat);
  hbm.scale.set(9, 4.5, 9);
  hbm.position.set(-14.6, 58, -9.6);
  turn.add(hbm);
  // the arched windows: light frame, a round arch on top, upright bar, two crossbars, snowy sill
  const win = (w, h, x, y, z, rotY) => {
    const wg = new THREE.Group();
    // T69c2: the task's frame colours
    const fc = (nx) => side3([206, 148, 128], [206, 148, 128], [176, 122, 110], nx);
    for (const [bw, bh, bx, by] of [[w + 2.4, 1.2, 0, -h / 2 - 0.6],
      [1.2, h, -w / 2 - 0.6, 0], [1.2, h, w / 2 + 0.6, 0]]) {
      const fg = new THREE.BoxGeometry(bw, bh, 1.4);
      paint(fg, fc);
      const m = mesh(fg, mat);
      m.position.set(bx, by, 0);
      wg.add(m);
    }
    const ag2 = new THREE.TorusGeometry(w / 2 + 0.6, 0.6, 8, 18, Math.PI);
    paint(ag2, fc);
    const am2 = mesh(ag2, mat);
    am2.position.set(0, h / 2, 0);
    wg.add(am2);
    // T69c2: every window has a round arch on top - the pane is a rect with a half-circle above
    const sh = new THREE.Shape();
    sh.moveTo(-w / 2, -h / 2); sh.lineTo(-w / 2, h / 2);
    sh.absarc(0, h / 2, w / 2, Math.PI, 0, true);
    sh.lineTo(w / 2, -h / 2);
    sh.closePath();
    const pg = new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false });
    const pm = mesh(pg, paneDark);
    panes.push(pm);
    wg.add(pm);
    const bar = (bw, bh, bx, by) => {
      const bg2 = new THREE.BoxGeometry(bw, bh, 0.9);
      paint(bg2, fc);
      const m = mesh(bg2, mat);
      m.position.set(bx, by, 0.5);
      wg.add(m);
    };
    bar(0.9, h, 0, 0);
    bar(w, 0.9, 0, h / 6);
    bar(w, 0.9, 0, -h / 6);
    const sg = new THREE.BoxGeometry(w + 3.4, 1.4, 2.4);
    paint(sg, (nx, ny) => topUp(side3([222, 202, 206], [192, 176, 190], [160, 148, 176], nx), [216, 200, 210], ny));
    const sm = mesh(sg, mat);
    sm.position.set(0, -h / 2 - 1.6, 0.8);
    wg.add(sm);
    wg.position.set(x, y, z);
    wg.rotation.y = rotY || 0;
    turn.add(wg);
  };
  win(7.4, 9.4, -17.4, 6.8 + 4.7, 24.2, 0);
  win(7.4, 9.4, 19.4, 6.8 + 4.7, 24.2, 0);
  win(7.6, 11.4, 0, 43.5 + 5.7, 24.2, 0);
  win(9.2, 15, -31.4, 8.4 + 7.5, 10, Math.PI / 2);
  win(9.2, 15, -31.4, 8.4 + 7.5, -8, Math.PI / 2);
  // the porch in front of the wall: the door dark, light posts, a round roof of snow
  // T69c2: the porch 12.6 x 23, posts 19 high, the snow roof ring radius 7 and 2.1 thick at
  // 17.5, and the door 8.4 x 15.5 with a round top
  const pg2 = new THREE.BoxGeometry(12.6, 23, 7);
  paint(pg2, (nx, ny, nz) => (nz > 0.7 ? [86, 36, 40] : nx < -0.7 ? [112, 50, 46] : [86, 40, 36]));
  const pgm = mesh(pg2, mat);
  pgm.position.set(-3.6, 11.5, 27.2);
  turn.add(pgm);
  const dsh = new THREE.Shape();
  dsh.moveTo(-4.2, -7.75); dsh.lineTo(-4.2, 3.55);
  dsh.absarc(0, 3.55, 4.2, Math.PI, 0, true);
  dsh.lineTo(4.2, -7.75);
  dsh.closePath();
  const dg = new THREE.ExtrudeGeometry(dsh, { depth: 0.8, bevelEnabled: false });
  paint(dg, () => [74, 34, 36]);
  const dm = mesh(dg, mat);
  dm.position.set(-3.6, 7.75, 30.9);
  turn.add(dm);
  for (const s of [-1, 1]) {
    const lg = new THREE.BoxGeometry(1.2, 19, 1.2);
    paint(lg, (nx) => side3([188, 120, 102], [188, 120, 102], [156, 96, 88], nx));
    const m = mesh(lg, mat);
    m.position.set(-3.6 + s * 6.9, 9.5, 31.6);
    turn.add(m);
  }
  const roof = new THREE.TorusGeometry(7, 2.1, 10, 24, Math.PI);
  paint(roof, (nx, ny) => topUp(side3([222, 202, 206], [192, 176, 190], [160, 148, 176], nx), [216, 200, 210], ny));
  const rm2 = mesh(roof, mat);
  rm2.position.set(-3.6, 17.5, 31.2);
  turn.add(rm2);
  // the board above the porch with its name and snow along the upper edge
  const sb = new THREE.BoxGeometry(54.6, 8.6, 1.2);
  paint(sb, () => [190, 164, 170]);
  const sbm = mesh(sb, mat);
  sbm.position.set(0, 33.8, 24.3);
  turn.add(sbm);
  roll(-27, 38.1, 24.6, 27, 38.1, 24.6, 1.3, 21);
  const st = flatText("Qwen4-35B-A3B", `800 96px Roboto, sans-serif`, [44, 22, 30], 51, 6.2);
  st.position.set(0, 33.8, 25.1);
  turn.add(st);
  // the sign lights with the windows at f594, in one step: crimson board, glowing name
  const sb2g = new THREE.BoxGeometry(54.6, 8.6, 1.2);
  paint(sb2g, () => [104, 34, 42]);
  const sb2 = mesh(sb2g, mat);
  sb2.position.set(0, 33.8, 24.32);
  sb2.visible = false;
  turn.add(sb2);
  const st2 = flatText("Qwen4-35B-A3B", `800 96px Roboto, sans-serif`, [255, 214, 150], 51, 6.2);
  st2.position.set(0, 33.8, 25.12);
  st2.visible = false;
  turn.add(st2);
  // the thin uneven strip of snow at the foot, open at the door, a dark line under it
  const strip = (x0, z0, x1, z1, sd) => {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 2.6));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      // T69c2: at the foot larger, uneven heaps, 2.1 to 3.6
      const r = 2.1 + 1.5 * (0.5 + 0.5 * Math.sin(i * 3.1 + sd));
      const sg = new THREE.SphereGeometry(r, 10, 8);
      paint(sg, (nx, ny) => topUp(side3([222, 202, 206], [192, 176, 190], [160, 148, 176], nx), [216, 200, 210], ny));
      const m = mesh(sg, mat);
      m.position.set(lerp(x0, x1, t), r * 0.5, lerp(z0, z1, t));
      m.scale.y = 0.6;
      turn.add(m);
    }
  };
  strip(-30.9, 26.2, -10, 26.2, 1);
  strip(2.8, 26.2, 30.9, 26.2, 4);
  strip(-33.4, -23.7, -33.4, 23.7, 7);
  const dl = new THREE.BoxGeometry(62, 0.9, 1.0);
  paint(dl, () => [64, 44, 48]);
  const dlm = mesh(dl, mat);
  dlm.position.set(0, 0.45, 25.4);
  turn.add(dlm);
  g.userData.panes = { dark: paneDark, lit: paneLit, meshes: panes };
  g.userData.sign = { dark: [sbm, st], lit: [sb2, st2] };
  return { group: g, posts: null };
}

// ================= the frame: place and turn the models the way the camera sees them ========
// T66b: the small overhead gates' colours - the task's (the old ones read too red)
const SMALL_COLS = {
  cloth: [[104, 0, 32], [104, 0, 27], [98, 0, 22]],
  post: [[130, 64, 66], [106, 50, 54], [86, 40, 46]],
  ball: [[216, 186, 140], [170, 134, 98], [120, 84, 70]],
};
const BUILD = {
  banner2026: () => {
    const m = gateModel(2026, {
      y0: 18, hw0: 43, y1: 33.5, hw1: 45.5, postX0: 40.5, postX1: 44.3, postR: 1.5, ballR: 2.2, ballX: 43.7,
      ...SMALL_COLS, digit: [232, 160, 158],
    });
    m.big = bigGateModel(BIG2026);
    return m;
  },
  banner2027: () => {
    const m = gateModel(2027, {
      y0: 17, hw0: 41, y1: 34.2, hw1: 45.6, postX0: 39.2, postX1: 44.4, postR: 1.9, ballR: 2.7, ballX: 43.8,
      ...SMALL_COLS, digit: [226, 168, 118],
    });
    m.big = bigGateModel(BIG2027);
    return m;
  },
  gift: giftModel,
  snowman: snowmanModel,
  bauble: baubleModel,
  stocking: stockingModel,
  bell: bellModel,
  wreath: wreathModel,
  beanie: hatModel,
  house: houseModel,
};

export function makeMapThings(scene, objects) {
  const cam = restCamera();
  const inv = new THREE.Matrix4().copy(cam.matrixWorld).invert();
  const things = {};
  for (const name of Object.keys(BUILD)) {
    const [px, py, e] = FEET[name];
    const P = unprojectSnow(cam, px, py);
    const v = P.clone().applyMatrix4(inv);
    const depth = -v.z;
    const built = BUILD[name]();
    const { group, posts } = built;
    group.userData.mapThing = true;
    group.matrixAutoUpdate = false;
    const parent = objects[name];
    parent.add(group);
    let postsMesh = null;
    if (posts) {
      posts.userData.mapThing = true;
      posts.matrixAutoUpdate = false;
      posts.traverse(o => { o.userData.thingPart = true; });
      scene.add(posts);
      postsMesh = posts;
    }
    things[name] = { P, depth, e, group, posts: postsMesh, u: depth / FOCAL };
    if (built.big) {
      built.big.group.userData.mapThing = true;
      built.big.group.matrixAutoUpdate = false;
      parent.add(built.big.group);
      built.big.posts.userData.thingPart = true;
      built.big.posts.matrixAutoUpdate = false;
      scene.add(built.big.posts);
      things[name].big = built.big;
    }
  }
  return things;
}

const _w = new THREE.Vector3(), _cu = new THREE.Vector3(), _cr = new THREE.Vector3();
const _c = new THREE.Vector3(), _up = new THREE.Vector3(), _rt = new THREE.Vector3(), _z = new THREE.Vector3();
const _M = new THREE.Matrix4(), _S = new THREE.Vector3(), _inv = new THREE.Matrix4();

// s298: the sits gate walks the meshes of a HIDDEN group and checks only each mesh's own
// .visible, so a hidden map model's meshes must carry visible=false themselves or they are
// measured at their stale map placement in every other shot (s297: wreath sits 24% at
// 315-477). show restores every mesh; the house sign keeps its own dark/lit state and is
// rewritten right after the loop below.
export function setShown(root, show) {
  root.visible = show;
  root.traverse(o => { if (o.isMesh) o.visible = show; });
  return root;
}

// Every frame of S16/S17, after all the placing: the model stands on its foot point P, turned
// so its up leans e degrees from the camera's up towards the camera, at the flight size. In S16
// the camera climbs, so e is the smaller of the given tilt and the angle at which P is really
// seen; P and the size are always the resting camera's.
export function placeMapThings(things, tf, camera, objects, msz) {
  camera.updateMatrixWorld(true);
  _cu.set(0, 1, 0).applyQuaternion(camera.quaternion);
  _cr.set(1, 0, 0).applyQuaternion(camera.quaternion);
  for (const [name, th] of Object.entries(things)) {
    const show = name === "banner2026" || name === "banner2027" ? tf >= 543 : true;
    setShown(th.group, show);
    if (th.posts) setShown(th.posts, show);
    if (!show) continue;
    _w.copy(camera.position).sub(th.P).normalize();
    const e = Math.min(th.e * Math.PI / 180, Math.asin(cl(_w.y, -1, 1)));
    _c.copy(_cu).addScaledVector(_w, -_cu.dot(_w)).normalize();
    _up.copy(_c).multiplyScalar(Math.cos(e)).addScaledVector(_w, Math.sin(e)).normalize();
    _rt.copy(_cr).addScaledVector(_up, -_cr.dot(_up)).normalize();
    _z.crossVectors(_rt, _up);
    const s = th.u * (msz && msz[name] ? msz[name](tf) : flight(tf));
    _M.makeBasis(_rt, _up, _z).scale(_S.set(s, s, s)).setPosition(th.P);
    const g = objects[name];
    g.updateWorldMatrix(true, false);
    _inv.copy(g.matrixWorld).invert();
    th.group.matrix.multiplyMatrices(_inv, _M);
    if (th.posts) th.posts.matrix.copy(_M);
  }
  // the house's windows light up in one step at f594 - after the mesh toggle above, so the
  // sign keeps its own dark/lit state
  const hs = things.house && things.house.group.userData.panes;
  if (hs) for (const m of hs.meshes) m.material = tf >= 594 ? hs.lit : hs.dark;
  // s331: the original's map sign stays the pale snow-dusted band at f560 AND f594 (probed: the
  // band does not change between the two frames); only the windows light at f594. The glowing
  // lit sign belonged to the standing house, not to the map.
  const sg2 = things.house && things.house.group.userData.sign;
  if (sg2) {
    for (const m of sg2.dark) m.visible = true;
    for (const m of sg2.lit) m.visible = false;
  }
}