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
import { BG, S12_TREES, S12_HILLS } from "./background-data.js";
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
    // S12 has its own list: places in the world as the shot has them, static, no turn
    for (const t of S12_TREES) entries.push({ x: t.x, z: t.z, s: t.s, sx: 1, look: t.dark ? "dark" : "snowy" });
    g.userData.static = true;
    // T18h: the near right hill (the dome of f393-413), pushed like the BG hills: sphere, y
    // -s*sy*0.3, fogKeep, nofill; windowed by frame (updateBackground) because the original's
    // dome slides with its pan and mine has to leave before the far row reads at the right
    // again (f405+) and keep the f426/444 open slope - a static hill cannot do both with this
    // camera (decisions s225)
    g.userData.hills = S12_HILLS.map(h => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(1, 24, 16),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(snowColor).multiplyScalar(mod.snow ?? 1), roughness: 1, userData: { nofill: true, fogKeep: true } })
      );
      m.receiveShadow = true;
      g.add(m);
      return { m, ...h, turn: track(h.turn) };
    });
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
  // T18h: the S12 dome's frame window: full until four frames before f1, then sunk to 0
  if (g.userData.hills) for (const hl of g.userData.hills) {
    const t = Math.max(0, Math.min(1, (hl.f1 - tf) / 4));
    const w = t * t * (3 - 2 * t);
    const s = hl.s * w;
    hl.m.visible = w > 0.002;
    hl.m.scale.set(s, s * hl.sy, s * 0.8);
    // T18h: the dome hangs on the camera and turns by hl.turn (the stay allowance for hills),
    // so it lands on the original's dome/gap u-ranges although my camera never yaws
    const dx = hl.x - camera.position.x, dz = hl.z - camera.position.z;
    const d = Math.hypot(dx, dz), b = Math.atan2(dx, -dz) + hl.turn(tf) * DEG;
    hl.m.position.set(camera.position.x + d * Math.sin(b), -s * hl.sy * 0.3, camera.position.z - d * Math.cos(b));
  }
  if (g.userData.static) return;
  const e = camera.matrixWorld.elements;
  g.rotation.y = g.userData.turn(tf) * DEG - Math.atan2(-e[8], e[10]);
  g.position.set(camera.position.x, 0, camera.position.z);
}