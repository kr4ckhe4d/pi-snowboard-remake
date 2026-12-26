// T18b: where the trees and hills stand - they turn with the camera. The original has ONE set
// of trees and hills per shot, far away, and its camera TURNS; the remake's camera does not, so
// the shot's group of trees and hills hangs on the camera: it stands on the ground right under
// it (its x and z, y 0) in every frame and turns as one piece, group rotation = turn(frame) -
// the camera's own heading atan2(-e[8], e[10]). A tree in direction b at distance D has its foot
// at (D sin b, 0, -D cos b) of the group, its top at the camera's height + D tan(top), its half
// width D tan(half); D is the shot's distance (hills 1.35 times as far, trees 0 to 5% apart so
// that they do not cut each other). The shot's own decor trees and hills are thrown away
// (src/background-data.js holds the measured lists); S01, S02, S16 and S17 stay as they were.
// No cast shadows from these far ones - the shade on the snow comes from the shade spots.
import * as THREE from "three";
import { BG } from "./background-data.js";
import { HILL_TREES, HILL_DOMES, updateHillDecor, hillTreeQuats } from "./hillview.js";
import { PARTS, treeGeometry, lookMaterials, treeYaw } from "./models/tree.js";
import { shadeFill } from "./shadefill.js";
import { SHOTS, track } from "./timeline.js";
import { hash1 } from "./rng.js";

const DEG = Math.PI / 180;
export const bgCache = new Map();

const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
const tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3();

// one instanced tree per (look, variant); the far ones cast no shadow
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

function build(mod, scene, snowColor) {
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
  shadeFill(g); // the shot's trees get the shade fill too (hills are snow: nofill)
  g.userData.win = [];
  scene.add(g);
  return g;
}

export function backgroundGroup(mod, scene, snowColor) {
  if (!BG[mod.id] && mod.id !== "S12") return null;
  if (bgCache.has(mod.id)) return bgCache.get(mod.id);
  const g = build(mod, scene, snowColor);
  bgCache.set(mod.id, g);
  return g;
}

// every frame: the group stands under the camera and turns as one piece. The camera heading is
// read from its matrix (e = camera.matrixWorld.elements): heading = atan2(-e[8], e[10]), the
// azimuth of the view direction; turn runs smoothly through its points and stands still before
// the first and after the last (track() clamps). S12's list is placed in the world: no turn.
export function updateBackground(mod, camera, tf) {
  const g = bgCache.get(mod.id);
  if (!g) return;
  // T41: S12's hill trees and domes move by the rule every frame; the group itself never turns
  if (g.userData.hill) { updateHillDecor(g, tf, camera); return; }
  const e = camera.matrixWorld.elements;
  g.rotation.y = g.userData.turn(tf) * DEG - Math.atan2(-e[8], e[10]);
  g.position.set(camera.position.x, 0, camera.position.z);
}