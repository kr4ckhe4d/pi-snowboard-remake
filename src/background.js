// T18b/T89: where the trees and hills stand - they turn with the camera. The original has ONE set
// of trees and hills per shot, far away, and its camera TURNS; the remake's camera does not, so
// the shot's group of trees and hills hangs on the camera and turns as one piece.
//
// T89: for scenes 3 to 11 and 13 to 15 the placement is the new one (src/background-data2.js,
// reference/background2.json): the band of trees and hills is ONE RIGID piece whose feet stand
// at the far edge of the snow (the `foot` track, degrees below the horizontal through the camera)
// and which slides up and down with that edge; `tops` stretches it ONLY upwards (never sideways:
// `stay` measures that) so that the tallest tree's top stands `tops` pixels lower than its
// listed height. Behind the trees stands a low round wall (radius 1.09 D, the unlit `farSnow`)
// whose upper edge is exactly that foot line; the hills are domes or balls (48 x 32 fields) with
// the task's unlit vertex shading (`hillLight`/`hillShade`); every tree wears a soft dark shade
// ellipse on the snow. S12 keeps its hill path; S01/S02/S16/S17 keep s0102bg.js; the old
// src/background-data.js path stays as the fallback for any shot BG2 does not cover.
import * as THREE from "three";
import { BG } from "./background-data.js";
import { BG2 } from "./background-data2.js";
import { HILL_TREES, HILL_DOMES, updateHillDecor, hillTreeQuats } from "./hillview.js";
import { PARTS, treeGeometry, ladenTreeGeometry, lookMaterials, treeYaw } from "./models/tree.js";
import { shadeFill } from "./shadefill.js";
import { SHOTS, track } from "./timeline.js";
import { hash1 } from "./rng.js";

const DEG = Math.PI / 180;
export const bgCache = new Map();

const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
const tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3();

// T89: the small variant's part table (the task's numbers): 8 bough layers instead of 12, snow
// lumps 0.124 wide at the foot and 0.068 at the top, balls 0.080, no hanging lamps
const SMALL_OPT = { rings: 8, lumpW: [0.124, 0.068], ballR: 0.080, noLamps: true };

// T99p item 2: the shade on the snow at the trees' feet. The old flat discs lay so flat that
// nobody saw them - they are out. Instead one upright strip per tree, facing the camera, at the
// tree's own distance, 1.2 times as wide as the tree, reaching from 26 px below the foot line to
// 9 px above it (px of the 1280-high picture: distance divided by the `fpx` of updateBackground),
// placed again in every frame. It MULTIPLIES what is behind it (CustomBlending, source factor
// zero, destination factor source colour), no depth test, no depth write, no tone mapping.
// Its colour is white blended towards (.50,.49,.55) by e times k, with k per scene below; the
// ground (src/scene.js) and everything in the background group draw at renderOrder -1 and the
// strips at -0.5, so rider, presents and spray draw over them.
const STRIP_K = {
  S03: 0.9, S04: 0.8, S05: 0.6, S06: 0.2, S07: 0, S08: 0,
  S09: 0.8, S10: 0.45, S11: 0.35, S13: 0.7, S14: 0.6, S15: 0.45,
};
const STRIP_GEO = new THREE.PlaneGeometry(1, 1);
const STRIP_VS = `varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const STRIP_FS = `uniform float uK;
varying vec2 vUv;
void main() {
  // the foot line sits 26/35 of the way up the strip (26 px below it, 9 px above)
  float ypx = (0.7428571 - vUv.y) * 35.0;
  float e;
  if (ypx >= 0.0) {
    e = exp(-ypx * ypx / 98.0) * (1.0 - smoothstep(15.6, 26.0, ypx));
  } else {
    e = 1.0 - smoothstep(0.0, 9.0, -ypx);
  }
  float u = abs(vUv.x * 2.0 - 1.0);
  e *= 1.0 - smoothstep(0.45, 1.0, u);
  vec3 col = mix(vec3(1.0), vec3(0.50, 0.49, 0.55), e * uK);
  gl_FragColor = vec4(col, 1.0);
}`;

// one instanced tree per (look, variant); the far ones cast no shadow (the old BG fallback path)
function instanceTrees(g, entries) {
  const byKey = new Map();
  entries.forEach((e, k) => {
    e.i = k;
    const key = `${e.look}|${k % 2}`;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(e);
  });
  for (const [key, list] of byKey) {
    const [look, v] = key.split("|");
    const geos = treeGeometry(+v, false); // T18i: near and far trees are the same geometry
    const mats = lookMaterials(look);
    for (const p of PARTS) {
      const im = new THREE.InstancedMesh(geos[p], mats[p], list.length);
      im.castShadow = false; // T18b: no cast shadows from the far ones
      im.receiveShadow = true;
      // T15s4: only the snowy-look fir sees the canopy bounce light (layer 2, scene.js)
      if ((p === "fir" && look === "snowy") || look === "glow") im.layers.enable(2);
      im.frustumCulled = false;
      list.forEach((e, k) => {
        tmpE.set(0, treeYaw(e.i), 0);
        tmpQ.setFromEuler(tmpE);
        tmpM.compose(tmpV.set(e.x, 0, e.z), tmpQ, tmpS.set(e.s * e.sx, e.s, e.s * e.sx));
        im.setMatrixAt(k, tmpM);
      });
      im.instanceMatrix.needsUpdate = true;
      g.add(im);
    }
  }
}

// T89: the BG2 build - the rigid band (trees + hills + wall + shade ellipses) hung on the camera
function build2(mod, scene, spec) {
  const g = new THREE.Group();
  const D = spec.distance;
  const footRefT = Math.tan(spec.footRef * DEG);
  g.userData.turn = track(spec.turn);
  g.userData.foot = track(spec.foot);
  g.userData.tops = track(spec.tops);
  // s401: the typed foot bumps (generator FOOT_FIX): a narrow correction where the measured
  // foot line of the original sat more than 12 px off the json track
  g.userData.footFix = spec.footFix ? track(spec.footFix) : null;
  g.userData.bg2 = { D, footRefT, topMaxT: Math.tan(spec.topMax * DEG), farSnowLin: spec.farSnowLin };

  // ---- the trees: one instanced set per (look, small, variant); every matrix is recomposed
  // every frame (the band stretches vertically with `tops`, never sideways)
  const trees = [];
  spec.trees.forEach((t, i) => {
    const [b, top, half] = t;
    const kind = typeof t[3] === "string" ? t[3] : "";
    const laden = kind === "laden";
    // trees 0 to 5% apart so that they do not cut each other
    const d = D * (1 + 0.05 * hash1(i * 13 + 7));
    const x = d * Math.sin(b * DEG), z = -d * Math.cos(b * DEG);
    trees.push({
      i, x, z, d,
      // T99h: a laden tree's needle side (+x, the middle) points to the camera's right and a
      // little towards it: turned by -b - .45 + .35 sin(2.7 i), b the bearing in the group's
      // frame (atan2 of x and -z); all other trees keep treeYaw
      ly: laden ? (-Math.atan2(x, -z) - 0.45 + 0.35 * Math.sin(2.7 * i)) : null,
      wx: (d * Math.tan(half * DEG)) / (laden ? 0.5 : 0.48),
      // T99p: the tree's own native half width (the laden tree's crown is wider than the
      // spruce's) - the shade strip is 1.2 times the tree's width
      hw: laden ? 0.5 : 0.48,
      h0: d * (Math.tan(top * DEG) - footRefT),
      small: !laden && top - spec.footRef < spec.small,
      look: laden ? "laden" : kind === "shade" ? "shade" : kind === "dark" ? "dark" : "snowy",
    });
  });
  const byKey = new Map();
  for (const e of trees) {
    const key = `${e.look}|${e.small ? 1 : 0}|${e.i % 2}`;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(e);
  }
  const ims = [];
  for (const [key, list] of byKey) {
    const [look, sm, v] = key.split("|");
    const geos = look === "laden" ? ladenTreeGeometry(+v)
      : sm === "1" ? treeGeometry(+v, false, 1, SMALL_OPT)
      : treeGeometry(+v);
    const mats = lookMaterials(look);
    for (const p of PARTS) {
      const geo = geos[p];
      if (!geo || geo.getAttribute("position").count === 0) continue; // the laden tree has no lamps
      const im = new THREE.InstancedMesh(geo, mats[p], list.length);
      im.castShadow = false; // the far ones cast no shadow
      im.receiveShadow = true;
      // T15s4: only the snowy-look fir sees the canopy bounce light (layer 2, scene.js)
      if (p === "fir" && look === "snowy") im.layers.enable(2);
      im.frustumCulled = false;
      g.add(im);
      ims.push({ im, list });
    }
  }
  g.userData.ims = ims;

  // ---- the hills: unlit vertex-coloured spheres (the task's shading), placed every frame.
  // The light value of every corner is worked out ONCE at build: the group only turns, and the
  // value is read in the group's own frame (x right, y up, z towards the camera)
  const hills = [];
  for (const h of spec.hills) {
    const [b, top, half] = h;
    const d = 1.35 * D;
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(1, 48, 32),
      new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })
    );
    m.material.userData.nofill = true;
    const pos = m.geometry.getAttribute("position");
    const col = new Float32Array(pos.count * 3);
    const [lo, hi] = spec.hillFromTo;
    const sh = spec.hillShadeLin, li = spec.hillLightLin;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); // the unit sphere: the normal
      const val = -0.62 * v.x + 0.78 * v.y + 0.08 * v.z;
      let t = (val - lo) / (hi - lo);
      t = t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t); // the soft S-curve
      col[i * 3] = sh[0] + (li[0] - sh[0]) * t;
      col[i * 3 + 1] = sh[1] + (li[1] - sh[1]) * t;
      col[i * 3 + 2] = sh[2] + (li[2] - sh[2]) * t;
    }
    m.geometry.setAttribute("color", new THREE.BufferAttribute(col, 3));
    m.frustumCulled = false;
    g.add(m);
    hills.push({
      m, ball: half < top,
      x: d * Math.sin(b * DEG), z: -d * Math.cos(b * DEG),
      r: d * Math.tan(half * DEG),          // the ball's radius
      s: d * Math.tan(half * DEG),          // the dome's half width
      hh: d * (Math.tan(top * DEG) - footRefT), // the top above the foot line at footRef
    });
  }
  g.userData.hills2 = hills;

  // ---- the far snow wall: an open-ended cylinder, radius 1.09 D, its upper edge exactly the
  // foot line at every frame (top local y = 0.09 D tan foot); it hides the hills' and the
  // trimmed ground's lower parts
  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 1, 64, 1, true),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color().setRGB(spec.farSnowLin[0], spec.farSnowLin[1], spec.farSnowLin[2]),
      side: THREE.BackSide, fog: false,
    })
  );
  wall.material.userData.nofill = true;
  wall.frustumCulled = false;
  g.add(wall);
  g.userData.wall = wall;

  // T99p item 2: the ground and everything in the background group draw first (renderOrder -1)
  // so the shade strips (-0.5, added below) multiply over them; S12 keeps its hill path with no
  // strips
  g.traverse(o => { o.renderOrder = -1; });
  const stripK = STRIP_K[mod.id] ?? 0;
  if (trees.length && stripK > 0) {
    const stripMat = new THREE.ShaderMaterial({
      uniforms: { uK: { value: stripK } },
      vertexShader: STRIP_VS,
      fragmentShader: STRIP_FS,
      transparent: false,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.ZeroFactor,
      blendDst: THREE.SrcColorFactor,
      toneMapped: false,
    });
    stripMat.userData.nofill = true;
    const strips = [];
    for (const e of trees) {
      const m = new THREE.Mesh(STRIP_GEO, stripMat);
      m.renderOrder = -0.5;
      m.frustumCulled = false;
      // upright, facing the camera: the group stands over the camera's own x/z, so the strip's
      // normal points from the tree towards the group's origin
      m.rotation.y = Math.atan2(-e.x, -e.z);
      g.add(m);
      strips.push({ m, e });
    }
    g.userData.strips = strips;
  }

  shadeFill(g); // the trees get the shade fill too; the wall, the hills and the strips are nofill
  g.userData.win = [];
  scene.add(g);
  return g;
}

function build(mod, scene, snowColor) {
  if (BG2[mod.id]) return build2(mod, scene, BG2[mod.id]);
  const g = new THREE.Group();
  const entries = [];
  if (mod.id === "S12") {
    // T41: S12's background IS the map's hill - the same trees and domes as the closing map,
    // stood upright on the hill and moved every frame by the rule (updateHillDecor). One
    // InstancedMesh per (look, full, variant) group per part; the four trees behind the start
    // carry balls, lamps and trunks (all PARTS), the rest only fir/firIn/snow
    const quats = hillTreeQuats();
    const groups = new Map();
    HILL_TREES.forEach((e, k) => {
      const key = `${e.look}|${e.full}|${k % 2}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ e, k });
    });
    const trees = [];
    for (const [key, members] of groups) {
      const [look, full, v] = key.split("|");
      const geos = treeGeometry(+v, false);
      const mats = lookMaterials(look);
      const partList = full === "true" ? PARTS : ["fir", "firIn", "snow"];
      const ims = [];
      for (const p of partList) {
        const im = new THREE.InstancedMesh(geos[p], mats[p], members.length);
        im.castShadow = false; // the hill trees cast no shadow - the shade is the forest's own
        im.receiveShadow = true;
        if (p === "fir" && look === "sun") im.layers.enable(2); // canopy bounce on the sunlit needles
        im.frustumCulled = false;
        g.add(im);
        ims.push(im);
      }
      members.forEach((m, localK) => trees.push({ ims, k: localK, e: m.e, q: quats[m.k] }));
    }
    // the five smooth white domes behind the trees (updateHillDecor pushes them 1.35x out)
    const domes = HILL_DOMES.map(e => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(1, 24, 16),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(snowColor).multiplyScalar(mod.snow ?? 1), roughness: 1, userData: { nofill: true, fogKeep: true } })
      );
      m.receiveShadow = true;
      g.add(m);
      return { m, e };
    });
    g.userData.hill = { trees, domes, zero: new THREE.Matrix4().makeScale(0, 0, 0) };
  } else {
    const spec = BG[mod.id];
    const from = SHOTS.find(s => s.id === mod.id).from;
    // the camera's height the tops are measured from: the shot's first frame (the film is a
    // pure function of time, so this may not depend on when the group is first built)
    const camY = mod.cam.pos(from)[1];
    const D = spec.distance;
    g.userData.turn = track(spec.turn);
    spec.trees.forEach((t, i) => {
      const [b, top, half] = t;
      // trees 0 to 5% apart so that they do not cut each other
      const d = D * (1 + 0.05 * hash1(i * 13 + 7));
      const s = (camY + d * Math.tan(top * DEG)) / 2;
      const sx = (d * Math.tan(half * DEG)) / (0.48 * s);
      entries.push({ x: d * Math.sin(b * DEG), z: -d * Math.cos(b * DEG), s, sx, look: t[3] === "dark" ? "dark" : "snowy" });
    });
    for (const h of spec.hills) {
      const [b, top, half] = h;
      const d = 1.35 * D;
      const topY = camY + d * Math.tan(top * DEG);
      const s = d * Math.tan(half * DEG);
      const sy = topY / (0.7 * s);
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(1, 24, 16),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(snowColor).multiplyScalar(mod.snow ?? 1), roughness: 1, userData: { nofill: true, fogKeep: true } })
      );
      m.scale.set(s, s * sy, s * 0.8);
      m.position.set(d * Math.sin(b * DEG), -s * sy * 0.3, -d * Math.cos(b * DEG));
      m.receiveShadow = true;
      g.add(m);
    }
  }
  instanceTrees(g, entries);
  // T99p item 2: the ground and the background group draw first (renderOrder -1) so the strips
  // of build2 multiply over them; this path (S12's hill and the old fallback) carries no strips
  g.traverse(o => { o.renderOrder = -1; });
  shadeFill(g); // the shot's trees get the shade fill too (hills are snow: nofill)
  g.userData.win = [];
  scene.add(g);
  return g;
}

export function backgroundGroup(mod, scene, snowColor) {
  if (!BG[mod.id] && !BG2[mod.id] && mod.id !== "S12") return null;
  if (bgCache.has(mod.id)) return bgCache.get(mod.id);
  const g = build(mod, scene, snowColor);
  bgCache.set(mod.id, g);
  return g;
}

// every frame: the group stands under the camera and turns as one piece. The camera heading is
// read from its matrix (e = camera.matrixWorld.elements): heading = atan2(-e[8], e[10]), the
// azimuth of the view direction; turn runs smoothly through its points and stands still before
// the first and after the last (track() clamps). S12's list is placed in the world: no turn.
//
// T89: the BG2 band additionally SLIDES vertically with the foot edge and stretches upwards by
// k so that the tallest tree's top stands `tops` pixels below its listed height:
//   tan(topActual) = tan(foot) + k (tan topMax - tan footRef)
//   tops = fpx (tan topMax - tan(topActual))   =>   k = 1 - (tops/fpx + tan foot - tan footRef)
//     / (tan topMax - tan footRef)
// fpx is 640/tan(fov/2) - pixels of the 1280-wide picture (the compare sheets are that wide).
export function updateBackground(mod, camera, tf) {
  const g = bgCache.get(mod.id);
  if (!g) return;
  // T41: S12's hill trees and domes move by the rule every frame; the group itself never turns
  if (g.userData.hill) { updateHillDecor(g, tf, camera); return; }
  const e = camera.matrixWorld.elements;
  g.rotation.y = g.userData.turn(tf) * DEG - Math.atan2(-e[8], e[10]);
  if (!g.userData.bg2) { g.position.set(camera.position.x, 0, camera.position.z); return; }
  const { D, footRefT, topMaxT } = g.userData.bg2;
  const foot = g.userData.foot(tf) + (g.userData.footFix ? g.userData.footFix(tf) : 0);
  const tops = g.userData.tops(tf);
  const camY = camera.position.y;
  const fpx = 640 / Math.tan(camera.fov * Math.PI / 360);
  const k = 1 - (tops / fpx + Math.tan(foot * DEG) - footRefT) / (topMaxT - footRefT);
  g.position.set(camera.position.x, camY + D * Math.tan(foot * DEG), camera.position.z);
  // the trees: vertical stretch only, never sideways
  for (const { im, list } of g.userData.ims) {
    list.forEach((t, j) => {
      tmpE.set(0, t.ly === null || t.ly === undefined ? treeYaw(t.i) : t.ly, 0);
      tmpQ.setFromEuler(tmpE);
      tmpM.compose(tmpV.set(t.x, 0, t.z), tmpQ, tmpS.set(t.wx, (k * t.h0) / 2.02, t.wx));
      im.setMatrixAt(j, tmpM);
    });
    im.instanceMatrix.needsUpdate = true;
  }
  // the hills: the foot line at their distance is 0.35 D tan foot above the group origin
  const base = 0.35 * D * Math.tan(foot * DEG);
  for (const h of g.userData.hills2) {
    if (h.ball) {
      h.m.scale.set(h.r, h.r * k, h.r * 0.8);
      h.m.position.set(h.x, base + k * h.hh - h.r * k, h.z);
    } else {
      const sy = (base + k * h.hh) / (0.7 * h.s);
      h.m.scale.set(h.s, h.s * sy, h.s * 0.8);
      h.m.position.set(h.x, -0.3 * h.s * sy, h.z);
    }
  }
  // the wall: its upper edge is exactly the foot line at every frame
  const top = 0.09 * D * Math.tan(foot * DEG);
  const bottom = -0.15 * D;
  g.userData.wall.scale.set(1.09 * D, top - bottom, 1.09 * D);
  g.userData.wall.position.y = (top + bottom) / 2;
  // T99p item 2: the shade strips stand at the trees' feet again every frame. The foot line is
  // the trees' own local y 0; the strip reaches 26 px below it and 9 px above (px of the 1280-high
  // picture: one pixel at the tree's own distance is d / fpx world units), 1.2 times as wide as
  // the tree
  if (g.userData.strips) {
    for (const { m, e } of g.userData.strips) {
      const upx = e.d / fpx;
      m.scale.set(1.2 * 2 * e.hw * Math.abs(e.wx), 35 * upx, 1);
      m.position.set(e.x, -8.5 * upx, e.z);
    }
  }
}