// T92: the furniture of the two opening scenes that the backdrop file (src/s0102bg.js) does not
// own: the 2026 gate re-placed anew in every frame of scene 1, the powder fan and the pink cloud
// of scene 1, and the sun's veil and core of scene 2. Everything is a pure function of (tf,
// camera): the tables come from src/t92data.js (generated from reference/start.json), the gates
// are the named banner objects of main.js, the powder/cloud/sun pictures are planes hung on the
// camera's rays at a fixed distance, drawn once into a canvas each.
//   gate: the ray through (x, y of the feet) meets the snow there and the gate stands on it,
//   parallel to the picture and tilted by the table's degrees; the cloth is scaled so its width is
//   the table's and stretched (about its own height only - the posts carry the stretch) so its
//   middle comes to its y and its height is the table's clothHeight; then the nearness moves the
//   whole gate towards the camera to that fraction of the distance and makes it smaller by the
//   same factor, which leaves the picture alone but puts the gate in front of him as he comes
//   through under it. After scene 1 the banner keeps its usual place, size and direction.
import * as THREE from "three";
import { T92 } from "./t92data.js";

const W = 720, H = 1280, CX = W / 2, CY = H / 2;
const D2R = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const ss = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// linear between the rows, held outside (the rows carry their frame in column 0)
function keysAt(k, tf) {
  let i = 0;
  while (i + 1 < k.length && k[i + 1][0] <= tf) i++;
  const a = k[i], b = k[Math.min(i + 1, k.length - 1)];
  const t = b[0] === a[0] ? 0 : clamp01((tf - a[0]) / (b[0] - a[0]));
  const out = [];
  for (let j = 1; j < a.length; j++) out.push(lerp(a[j], b[j], t));
  return out;
}

// a soft round puff into a canvas context at (x, y) with radius r (the cloud still uses it)
function puff(g, x, y, r, col, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`);
  gr.addColorStop(0.55, `rgba(${col[0]},${col[1]},${col[2]},${a * 0.55})`);
  gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

// smooth value noise from an integer hash: cells cu wide in u, cv in v
const vhash = (i, j) => { const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return h - Math.floor(h); };
function vnoise(u, v, cu, cv) {
  const x = u / cu, y = v / cv;
  const i = Math.floor(x), j = Math.floor(y);
  const fx = x - i, fy = y - j;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = vhash(i, j), b = vhash(i + 1, j), c = vhash(i, j + 1), d = vhash(i + 1, j + 1);
  return lerp(lerp(a, b, sx), lerp(c, d, sx), sy);
}

// T99m: the powder of scene 1 is ONE soft veil, painted pixel by pixel (u -1 to 1 across, v 0 at
// the bottom to 1 at the top): a value-noise edge, an opacity that fades at the top and at the
// sides, a shade weaker on the left. Drawn ONCE into one picture (the table's half width/height
// scale the plane per frame)
function powderCanvas() {
  const S = 256, c = document.createElement("canvas");
  c.width = S; c.height = S;
  const g = c.getContext("2d");
  const col = T92.powder.colour;
  const img = g.createImageData(S, S);
  for (let py = 0; py < S; py++) {
    const v = 1 - (py + 0.5) / S;
    for (let px = 0; px < S; px++) {
      const u = (px + 0.5) / S * 2 - 1;
      const b = 0.30 + 0.60 * ss(0, 0.65, v);
      const n = 0.6 * vnoise(u, v, 0.25, 0.2) + 0.4 * vnoise(u, v, 0.11, 0.1) - 0.5;
      let op = 0.9 * ss(0, 0.15, v)
        * (1 - ss(0.58, 0.88, v + 0.10 * n))
        * (1 - ss(0.45, 1, Math.abs(u) / b + 0.25 * n));
      if (u < 0) op *= 1 - 0.15 * ss(0, -0.3, u);
      const o = (py * S + px) * 4;
      img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2];
      img.data[o + 3] = Math.round(clamp01(op) * 255);
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

// the cloud of scene 1: seven soft puffs in the three colours, the lightest on top, twice as
// wide as high
function cloudCanvas() {
  const Wc = 256, Hc = 128, c = document.createElement("canvas");
  c.width = Wc; c.height = Hc;
  const g = c.getContext("2d");
  const cols = T92.cloudColour;             // [dark, mid, light] as seen
  let s = 47;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // seven puffs along the width, a few stacked: the top one of every stack lightest
  const spots = [
    [0.14, 0.62, 0.30], [0.32, 0.44, 0.36], [0.50, 0.34, 0.40],
    [0.68, 0.42, 0.36], [0.86, 0.60, 0.30], [0.42, 0.66, 0.30], [0.60, 0.68, 0.28],
  ];
  for (const [fx, fy, fr] of spots) {
    const x = fx * Wc + (rnd() * 2 - 1) * 6;
    const y = fy * Hc + (rnd() * 2 - 1) * 4;
    // the lightest colour on top of the cloud, the darkest at the foot
    const ci = y < Hc * 0.45 ? 2 : y < Hc * 0.62 ? 1 : 0;
    puff(g, x, y, fr * Wc * 0.5, cols[ci], 0.75);
  }
  return c;
}

// a radial picture from the table's rows: [distance in pixels from the middle, opacity, colour]
function radialCanvas(rows, maxPx, S) {
  const c = document.createElement("canvas");
  c.width = S; c.height = S;
  const g = c.getContext("2d");
  const img = g.createImageData(S, S);
  const at = d => {
    let i = 0;
    while (i + 1 < rows.length && rows[i + 1][0] <= d) i++;
    const a = rows[i], b = rows[Math.min(i + 1, rows.length - 1)];
    const t = b[0] === a[0] ? 0 : clamp01((d - a[0]) / (b[0] - a[0]));
    return [lerp(a[1], b[1], t), lerp(a[2][0], b[2][0], t), lerp(a[2][1], b[2][1], t), lerp(a[2][2], b[2][2], t)];
  };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.hypot(x - S / 2 + 0.5, y - S / 2 + 0.5) / (S / 2) * maxPx;
    const [o, r, gg, b] = at(d);
    const i = (y * S + x) * 4;
    img.data[i] = r; img.data[i + 1] = gg; img.data[i + 2] = b;
    img.data[i + 3] = Math.round(clamp01(o) * 255);
  }
  g.putImageData(img, 0, 0);
  return c;
}

let st = null;
function build(scene) {
  const mk = (canvas, blending, order) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: tex, transparent: true, depthWrite: false, fog: false,
        blending: blending ?? THREE.NormalBlending, opacity: 1,
      }),
    );
    m.frustumCulled = false;
    m.renderOrder = order ?? 0;
    m.visible = false;
    scene.add(m);
    return m;
  };
  st = {
    powder: mk(powderCanvas()),
    cloud: mk(cloudCanvas()),
    veil: mk(radialCanvas(T92.sunVeil, 900, 256)),
    core: mk(radialCanvas(T92.sunCore, 150, 128), THREE.AdditiveBlending, 1),
  };
  // the core is ADDED to what is behind, times sunCoreTimes; s423: the table's 1.7 on top of the
  // sky's own disc lobe and the veil read ~35/255 too bright and ~40 px too wide at 40-140 px
  // (measured radial profile vs reference f42), so the additive and the veil are calibrated down
  st.core.material.color.setScalar(T92.sunCoreTimes * 0.35);
  st.veil.material.opacity = 0.6;
}

// the scene's own basis of the exact-moment camera
function basis(camera) {
  const e = camera.matrixWorld.elements;
  return {
    rx: [e[0], e[1], e[2]], up: [e[4], e[5], e[6]], fw: [-e[8], -e[9], -e[10]],
    cam: new THREE.Vector3(e[12], e[13], e[14]),
  };
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function dirOf(B, f, x, y, out) {
  out[0] = B.rx[0] * (x - CX) / f + B.up[0] * (CY - y) / f + B.fw[0];
  out[1] = B.rx[1] * (x - CX) / f + B.up[1] * (CY - y) / f + B.fw[1];
  out[2] = B.rx[2] * (x - CX) / f + B.up[2] * (CY - y) / f + B.fw[2];
  const l = Math.hypot(out[0], out[1], out[2]) || 1;
  out[0] /= l; out[1] /= l; out[2] /= l;
  return out;
}

// ---- the gate of scene 1 (frames 0 to 31)
const _q = new THREE.Quaternion(), _qt = new THREE.Quaternion(), _zAxis = new THREE.Vector3(0, 0, 1);
const _v = new THREE.Vector3();
function placeGate(tf, camera, g, ex) {
  const fov = 34;
  const f = CY / Math.tan(fov * Math.PI / 360);
  const B = basis(camera);
  const [x0, yc, wpx, tilt, yFeet, near] = keysAt(T92.gate, tf);
  const ch = keysAt(T92.clothHeight, tf)[0];
  const cloth = g.userData.clothParts[0];
  // the cloth's real size in model units (its geometry, hem and all - the comments' 0.42/1.81
  // are a lie: the divided surface measures 1.826 x 0.456), read once
  if (!cloth.geometry.boundingBox) cloth.geometry.computeBoundingBox();
  const gb = cloth.geometry.boundingBox;
  const WG = gb.max.x - gb.min.x, HG = gb.max.y - gb.min.y;
  // the feet on the snow under (x, y of the feet), then the cloth's place and size about them
  const d = [0, 0, 0];
  dirOf(B, f, x0, yFeet, d);
  const t = B.cam.y / Math.max(1e-4, -d[1]);
  const P = new THREE.Vector3(B.cam.x + d[0] * t, 0, B.cam.z + d[2] * t);
  let hc = 0, s = 1, fy = 1, xImg = x0;
  for (let it = 0; it < 3; it++) {
    const A = dot([P.x - B.cam.x, -B.cam.y, P.z - B.cam.z], B.up);
    const Bz = dot([P.x - B.cam.x, -B.cam.y, P.z - B.cam.z], B.fw);
    const g0 = dot(B.up, B.fw);
    const k = (CY - yc) / f;
    hc = (k * Bz - A) / (1 - k * g0);
    const dc = Bz + hc * g0;                 // the cloth's own depth
    s = wpx * dc / (WG * f);
    fy = ch * dc / (HG * s * f);
    // the tilt walks the cloth's middle sideways: put the feet back by that much in picture x
    xImg = x0 - hc * Math.sin(tilt * D2R) * f / dc;
    dirOf(B, f, xImg, yFeet, d);
    const t2 = B.cam.y / Math.max(1e-4, -d[1]);
    P.set(B.cam.x + d[0] * t2, 0, B.cam.z + d[2] * t2);
  }
  const hh = 0.5 * HG * s * fy;              // the cloth's half height in world metres
  // parallel to the picture, tilted to fall to the right
  _q.copy(camera.quaternion);
  _qt.setFromAxisAngle(_zAxis, -tilt * D2R);
  _q.multiply(_qt);
  g.position.copy(P);
  g.quaternion.copy(_q);
  g.scale.setScalar(s);
  cloth.position.y = hc / s;
  cloth.scale.set(1, fy, 1);
  // the posts: the stretch of the gate lives in them, the cloth keeps its own proportions
  const postTop = hc + hh + 0.02 * s;
  ex.position.copy(P);
  ex.quaternion.copy(_q);
  ex.scale.set(s, postTop / 1.58, s);
  ex.traverse(o => { if (o.userData.mound) o.scale.y = 1.58 / postTop; });
  // the nearness: towards the camera to that fraction of the distance, smaller by the same
  // factor - the picture does not move, the gate stands in front of him all the same
  if (near !== 1) {
    _v.copy(P).sub(B.cam).multiplyScalar(near).add(B.cam);
    g.position.copy(_v); g.scale.multiplyScalar(near);
    ex.position.copy(_v); ex.scale.multiplyScalar(near);
  }
}

// ---- the powder fan and the cloud of scene 1
function placeScene1Extras(tf, camera, rider) {
  const fov = 34;
  const f = CY / Math.tan(fov * Math.PI / 360);
  const B = basis(camera);
  // the powder: a plane parallel to the picture above the board's middle and behind him
  const [hw, hh2, op] = keysAt(T92.powder.rows, tf);
  const bm = rider.board.getWorldPosition(_v.set(0, 0, 0));
  const fh = [B.fw[0], 0, B.fw[2]];
  const fl = Math.hypot(fh[0], fh[2]) || 1;
  fh[0] /= fl; fh[2] /= fl;
  const m = st.powder;
  m.position.set(bm.x + fh[0] * T92.powder.behind, bm.y + T92.powder.above, bm.z + fh[2] * T92.powder.behind);
  m.quaternion.copy(camera.quaternion);
  m.scale.set(hw * 2, hh2 * 2, 1);
  m.material.opacity = op;
  m.visible = true;
  // the cloud: one small pink cloud right above, twice as wide as high, on its own ray
  const [cx, cy, cw] = keysAt(T92.cloud, tf);
  const d = [0, 0, 0];
  dirOf(B, f, cx, cy, d);
  const dist = 100;
  const c = st.cloud;
  c.position.set(B.cam.x + d[0] * dist, B.cam.y + d[1] * dist, B.cam.z + d[2] * dist);
  c.quaternion.copy(camera.quaternion);
  const wWorld = cw * dist / f;
  c.scale.set(wWorld, wWorld / 2, 1);
  c.visible = true;
}

// ---- the sun's veil and core of scene 2: round pictures at 30 m, in front of the trees
function placeSun2(camera) {
  const f = CY / Math.tan(30 * Math.PI / 360);
  const B = basis(camera);
  const [sx, sy] = keysAt(T92.sunPlace, 0);
  const d = [0, 0, 0];
  dirOf(B, f, sx, sy, d);
  const dist = 30;
  for (const [mesh, maxPx] of [[st.veil, 900], [st.core, 150]]) {
    mesh.position.set(B.cam.x + d[0] * dist, B.cam.y + d[1] * dist, B.cam.z + d[2] * dist);
    mesh.quaternion.copy(camera.quaternion);
    const rWorld = maxPx * dist / f;
    mesh.scale.set(rWorld * 2, rWorld * 2, 1);
    mesh.visible = true;
  }
}

// one frame; api carries the named banner and its posts
export function updateOpening(id, tf, camera, api) {
  if (!st) build(api.scene);
  const g = api.objects.banner2026, ex = api.extras.banner2026;
  st.powder.visible = false;
  st.cloud.visible = false;
  st.veil.visible = false;
  st.core.visible = false;
  if (id === "S01") {
    placeGate(tf, camera, g, ex);
    placeScene1Extras(tf, camera, api.rider);
  } else if (id === "S02") {
    placeSun2(camera);
  } else {
    // after scene 1 the gate has its usual place, size and direction again (the generic loops of
    // main.js put the banner back; the gate's own levers are reset here). s423: main.js's map-lean
    // block writes the banner's rotation.x/y ABSOLUTELY every frame (the lean ramps in over
    // S16/S17), and this runs after it - wiping the whole quaternion here erased that lean (89 px
    // at f540). The gate's tilt can only leak through the in-plane z component, so that is all
    // that is reset; the mounds keep their unsquash reset.
    if (ex) {
      g.rotation.z = 0;
      ex.rotation.z = 0;
      ex.traverse(o => { if (o.userData.mound) o.scale.y = 1; });
    }
  }
}