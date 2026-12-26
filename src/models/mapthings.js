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
  const yrText = flatText(String(yr), `600 96px Montserrat, sans-serif`, [238, 156, 164], 30, 9.6);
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
  paint(bg2, (nx, ny, nz, x, y) => {
    const side = grad([225, 168, 124], [216, 162, 108], y, 0, 30.5);
    const front = grad([148, 98, 60], [184, 134, 84], y, 0, 30.5);
    const c = Math.abs(nz) > Math.abs(nx) ? front : side;
    return topUp(c, [196, 146, 118], ny);
  });
  box.add(mesh(bg2, mat));
  // the crimson ribbon: 7 wide, .4 proud, over both sides and crossing on the lid
  const rib = (w, h, d, x, y, z, col) => {
    const rg = new THREE.BoxGeometry(w, h, d);
    paint(rg, () => col);
    const m = mesh(rg, mat); m.position.set(x, y, z); box.add(m);
  };
  rib(7, 30.9, 0.8, 0, 15.25, 13.35, [108, 0, 4]);       // front
  rib(0.8, 30.9, 7, -14.3, 15.25, 0, [128, 2, 20]);      // left
  rib(0.8, 30.9, 7, 14.3, 15.25, 0, [128, 2, 20]);       // right
  rib(29, 0.8, 7, 0, 30.7, 0, [104, 0, 14]);             // lid across x
  rib(7, 0.8, 27, 0, 30.7, 0, [104, 0, 14]);             // lid across z
  // a thin golden edge along the lid's left and front edge
  rib(29, 0.7, 0.7, 0, 30.9, 13.2, [242, 218, 158]);
  rib(0.7, 0.7, 27, -14.2, 30.9, 0, [242, 218, 158]);
  // the bow: four flattened balls about the upright, each with a dark inner fold in front
  const loops = [[118, 9, 5.2], [44, 9.4, 5.4], [172, 7.6, 4.6], [-6, 6.6, 3.6]];
  const loopCol = nx => side3([178, 16, 52], [150, 4, 34], [118, 0, 26], nx * 0.5);
  for (const [deg, hl, hw] of loops) {
    const a = deg * Math.PI / 180;
    const dx = Math.cos(a), dz = -Math.sin(a);
    const lg = new THREE.SphereGeometry(1, 14, 10);
    paint(lg, loopCol);
    const lm = mesh(lg, mat);
    lm.scale.set(hl, hl * 0.42, hw);
    lm.rotation.y = a;
    lm.position.set(dx * hl * 0.8, 34, dz * hl * 0.8);
    box.add(lm);
    const fg = new THREE.SphereGeometry(1, 10, 8);
    paint(fg, () => [58, 0, 6]);
    const fm = mesh(fg, mat);
    fm.scale.set(hl * 0.5, hl * 0.24, hw * 0.42);
    fm.rotation.y = a;
    fm.position.set(dx * hl * 0.55, 33.6, dz * hl * 0.55 + 1.2);
    box.add(fm);
  }
  const kg = new THREE.SphereGeometry(3.5, 12, 10);
  paint(kg, loopCol);
  const km = mesh(kg, mat); km.position.set(0, 34.2, 0); box.add(km);
  box.rotation.y = 39.8 * Math.PI / 180;
  g.add(box);
  // two pale ribbon ends hang in front of the right side (picture coords of the resting frame)
  for (const [x0, y0, x1, y1] of [[9, 0, 4, 10], [16.5, 3, 9, 13.5]]) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const tg = new THREE.CylinderGeometry(1.4, 1.9, len, 8);
    paint(tg, (nx, ny, nz) => side3([255, 236, 190], [246, 208, 150], [246, 208, 150], nx));
    const tm = mesh(tg, mat);
    tm.position.set((x0 + x1) / 2, (y0 + y1) / 2, 12.5);
    tm.rotation.z = Math.atan2(x1 - x0, y1 - y0);
    g.add(tm);
  }
  return { group: g, posts: null };
}

function snowmanModel() {
  const g = new THREE.Group();
  const mat = seenMat();
  const SNOW = [[246, 232, 222], [226, 211, 206], [172, 144, 158]];
  const ball = (rx, ry, rz, x, y, z, cols) => {
    const sg = new THREE.SphereGeometry(1, 20, 16);
    paint(sg, (nx, ny, nz) => side3(cols[0], cols[1], cols[2], nx));
    const m = mesh(sg, mat);
    m.scale.set(rx, ry, rz); m.position.set(x, y, z); g.add(m);
    return m;
  };
  ball(16.5, 15, 15.5, 0, 11.5, 0, SNOW);
  ball(12, 11.8, 11.5, -1.6, 34.6, 0, SNOW);
  // the hat: a brim and a pointed cap
  const brim = new THREE.CylinderGeometry(12, 12.6, 8.6, 24);
  paint(brim, (nx) => side3([160, 0, 30], [118, 0, 26], [74, 0, 26], nx));
  const bm = mesh(brim, mat); bm.position.set(-1.2, 44.7, 0); g.add(bm);
  const prof = [[10.7, 48.6], [9.9, 50.6], [8.0, 53.0], [5.2, 55.2], [2.6, 56.8], [0.6, 57.8], [0, 58.1]];
  const cap = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), 24);
  paint(cap, (nx) => side3([206, 94, 122], [156, 74, 96], [128, 64, 88], nx));
  g.add(mesh(cap, mat));
  const pg = new THREE.SphereGeometry(1.9, 10, 8);
  paint(pg, (nx) => side3([206, 94, 122], [156, 74, 96], [128, 64, 88], nx));
  const pm = mesh(pg, mat); pm.position.set(0, 58.6, 0); g.add(pm);
  // the scarf: a ring tilted to the viewer, with its end hanging in front on the right
  const scarf = new THREE.Group();
  const ring = new THREE.CylinderGeometry(13.6, 13.9, 7.6, 24, 1, true);
  paint(ring, (nx) => side3([160, 6, 44], [132, 4, 38], [80, 0, 30], nx));
  scarf.add(mesh(ring, mat));
  const end = new THREE.BoxGeometry(9, 20.5, 1.6);
  paint(end, (nx) => side3([108, 0, 32], [84, 0, 28], [84, 0, 28], nx));
  const em = mesh(end, mat); em.position.set(5, 12.2, 12.6); em.rotation.x = 0.06; scarf.add(em);
  const st = bentText("Qwen3.6", `700 96px Montserrat, sans-serif`, [226, 116, 136], 18, 3.6, 14.1);
  st.position.set(0, 0.4, 14.1);
  scarf.add(st);
  scarf.position.set(-1.2, 24.4, 0);
  scarf.rotation.x = 0.30;
  g.add(scarf);
  // buttons, eyes, nose, smile, twig arms
  const dot = (r, x, y, z, col) => {
    const dg = new THREE.SphereGeometry(r, 8, 6);
    paint(dg, () => col);
    const m = mesh(dg, mat); m.position.set(x, y, z); g.add(m);
  };
  for (const y of [15.3, 10.2, 5.1]) dot(1.25, 0, y, 15.2, [40, 36, 40]);
  dot(1.35, -4.7, 35.4, 10.6, [40, 36, 40]);
  dot(1.35, 3.4, 35.4, 10.6, [40, 36, 40]);
  dot(1.1, -0.5, 31.6, 11.4, [92, 48, 40]);
  for (const [x, y] of [[-4.2, 30.4], [-2.6, 29.3], [-0.7, 28.9], [1.2, 29.3], [2.8, 30.4]]) dot(0.5, x, y, 11.2, [40, 36, 40]);
  const arm = (x0, y0, x1, y1) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const ag = new THREE.CylinderGeometry(0.8, 0.6, len, 6);
    paint(ag, () => [96, 54, 52]);
    const m = mesh(ag, mat);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 2);
    m.rotation.z = -Math.atan2(x1 - x0, y1 - y0);
    g.add(m);
  };
  arm(-14.5, 17.5, -21, 23.5);
  arm(10.5, 21.5, 16.8, 28.6);
  return { group: g, posts: null };
}

function baubleModel() {
  const g = new THREE.Group();
  const mat = seenMat();
  const HW = 19.7, HH = 22.7, CY = 21;
  const band = off => {
    if (off > 13) return [[160, 16, 58], [114, 0, 32], [92, 22, 48]];
    if (off > 4) return [[170, 172, 98], [108, 124, 74], [122, 120, 90]];
    if (off > -7.8) return [[168, 10, 46], [112, 0, 18], [96, 4, 24]];
    return [[150, 96, 88], [108, 62, 58], [92, 50, 60]];
  };
  // the ball as a lathe so the crimson band can stand .5 proud, with the gold lines at 13 and 4.2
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
    if (Math.abs(off - 13) < 0.28 || Math.abs(off - 4.2) < 0.28) return [180, 128, 100];
    return side3(...band(off), nx);
  });
  g.add(mesh(bg2, mat));
  // pale dots on the green band, red strokes above, one glint
  for (let i = 0; i < 11; i++) {
    const a = (i - 5) * 0.3;
    const dg = new THREE.SphereGeometry(0.6, 8, 6);
    paint(dg, () => [212, 208, 160]);
    const m = mesh(dg, mat);
    m.position.set(Math.sin(a) * 19.9, CY + 8.5, Math.cos(a) * 19.9);
    g.add(m);
  }
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.34;
    const sg2 = new THREE.BoxGeometry(0.7, 2.2, 0.7);
    paint(sg2, () => [150, 0, 30]);
    const m = mesh(sg2, mat);
    m.position.set(Math.sin(a) * 19.2, CY + 15, Math.cos(a) * 19.2);
    g.add(m);
  }
  const gl = new THREE.SphereGeometry(1, 10, 8);
  paint(gl, () => [236, 236, 172]);
  const glm = mesh(gl, mat);
  glm.scale.set(1.7, 2.3, 0.8);
  glm.position.set(-9, CY + 10.8, 17.6);
  g.add(glm);
  // the metal cap on top
  const cap = new THREE.CylinderGeometry(3.6, 4.8, 4.6, 16);
  paint(cap, (nx) => side3([206, 148, 130], [164, 98, 86], [138, 82, 76], nx));
  const cm = mesh(cap, mat); cm.position.set(0, CY + 22.6, 0); g.add(cm);
  const st = bentText("Qwen3.7", `700 96px Montserrat, sans-serif`, [240, 176, 178], 34, 6.6, 20.1);
  st.position.set(0, CY - 4.6 + 3.3, 0);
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
    let c = [lerp(150, 98, t), lerp(0, 0, t), lerp(28, 24, t)];
    if (y < 3) c = [lerp(c[0], 78, 0.7), 0, lerp(c[2], 20, 0.7)];
    return c;
  });
  g.add(mesh(eg, mat));
  // the cuff: an open tube, nearly as deep as wide, with a rolled edge and a dark inside
  const cuff = new THREE.Group();
  const og = new THREE.CylinderGeometry(20.6, 19.4, 19, 28, 1, true);
  paint(og, (nx) => side3([236, 212, 200], [206, 184, 172], [214, 192, 178], nx));
  cuff.add(mesh(og, mat));
  const ig = new THREE.CylinderGeometry(19.2, 18.2, 18.6, 28, 1, true);
  paint(ig, (nx, ny, nz, x) => {
    const t = cl((x + 19) / 38, 0, 1);
    return [lerp(84, 208, t), lerp(64, 182, t), lerp(54, 164, t)];
  });
  cuff.add(mesh(ig, mat));
  const roll = new THREE.TorusGeometry(20.2, 1.7, 10, 28);
  paint(roll, (nx) => side3([236, 212, 200], [206, 184, 172], [214, 192, 178], nx));
  const rm = mesh(roll, mat); rm.rotation.x = Math.PI / 2; rm.position.y = 9.5; cuff.add(rm);
  const st = bentText("Qwen3.8-Max", `700 96px Montserrat, sans-serif`, [92, 68, 62], 39, 6.2, 21.0);
  st.position.set(0, 40.5 - 43.6 + 3.1, 0);
  cuff.add(st);
  cuff.position.set(3.6, 43.6, 0);
  cuff.rotation.x = 0.04;
  g.add(cuff);
  // the ring at the cuff's upper right
  const rg = new THREE.TorusGeometry(2.4, 1.0, 8, 18);
  paint(rg, () => [130, 56, 50]);
  const rm2 = mesh(rg, mat); rm2.position.set(20.5, 55.5, 0); rm2.rotation.y = 0.5; g.add(rm2);
  // three six-armed stars on the front
  for (const [x, y] of [[5, 24], [5, 10.5], [-6.7, 5]]) {
    for (let k = 0; k < 3; k++) {
      const sg = new THREE.BoxGeometry(6, 0.9, 0.8);
      paint(sg, () => [232, 140, 160]);
      const m = mesh(sg, mat);
      m.position.set(x, y, 5.6);
      m.rotation.z = k * Math.PI / 3;
      g.add(m);
    }
  }
  return { group: g, posts: null };
}

// ================= the frame: place and turn the models the way the camera sees them ========
const BUILD = {
  banner2026: () => gateModel(2026, {
    y0: 18, hw0: 43, y1: 33.5, hw1: 45.5, postX0: 40.5, postX1: 44.3, postR: 1.5, ballR: 2.2, ballX: 43.7,
    cloth: [[112, 0, 32], [114, 0, 24], [110, 0, 18]],
    post: [[100, 44, 52], [80, 36, 44], [70, 28, 38]],
    ball: [[196, 164, 146], [160, 122, 112], [120, 74, 80]],
  }),
  banner2027: () => gateModel(2027, {
    y0: 17, hw0: 41, y1: 34.2, hw1: 45.6, postX0: 39.2, postX1: 44.4, postR: 1.9, ballR: 2.7, ballX: 43.8,
    cloth: [[112, 0, 32], [114, 0, 24], [110, 0, 18]],
    post: [[100, 44, 52], [80, 36, 44], [70, 28, 38]],
    ball: [[196, 164, 146], [160, 122, 112], [120, 74, 80]],
  }),
  gift: giftModel,
  snowman: snowmanModel,
  bauble: baubleModel,
  stocking: stockingModel,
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
    const { group, posts } = BUILD[name]();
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
  }
  return things;
}

const _w = new THREE.Vector3(), _cu = new THREE.Vector3(), _cr = new THREE.Vector3();
const _c = new THREE.Vector3(), _up = new THREE.Vector3(), _rt = new THREE.Vector3(), _z = new THREE.Vector3();
const _M = new THREE.Matrix4(), _S = new THREE.Vector3(), _inv = new THREE.Matrix4();

// Every frame of S16/S17, after all the placing: the model stands on its foot point P, turned
// so its up leans e degrees from the camera's up towards the camera, at the flight size. In S16
// the camera climbs, so e is the smaller of the given tilt and the angle at which P is really
// seen; P and the size are always the resting camera's.
export function placeMapThings(things, tf, camera, objects) {
  camera.updateMatrixWorld(true);
  _cu.set(0, 1, 0).applyQuaternion(camera.quaternion);
  _cr.set(1, 0, 0).applyQuaternion(camera.quaternion);
  for (const [name, th] of Object.entries(things)) {
    const show = name === "banner2026" || name === "banner2027" ? tf >= 543 : true;
    th.group.visible = show;
    if (th.posts) th.posts.visible = show;
    if (!show) continue;
    _w.copy(camera.position).sub(th.P).normalize();
    const e = Math.min(th.e * Math.PI / 180, Math.asin(cl(_w.y, -1, 1)));
    _c.copy(_cu).addScaledVector(_w, -_cu.dot(_w)).normalize();
    _up.copy(_c).multiplyScalar(Math.cos(e)).addScaledVector(_w, Math.sin(e)).normalize();
    _rt.copy(_cr).addScaledVector(_up, -_cr.dot(_up)).normalize();
    _z.crossVectors(_rt, _up);
    const s = th.u * flight(tf);
    _M.makeBasis(_rt, _up, _z).scale(_S.set(s, s, s)).setPosition(th.P);
    const g = objects[name];
    g.updateWorldMatrix(true, false);
    _inv.copy(g.matrixWorld).invert();
    th.group.matrix.multiplyMatrices(_inv, _M);
    if (th.posts) th.posts.matrix.copy(_M);
  }
}