// fit-t02.mjs: offline fitter for the rider stand-in of S01..S17 (shot ids as arguments).
// For every key frame with measured rider boxes it searches the pose channels the shot declares
// (root x/y/z, yaw, lean, boardYaw, boardPitch, boardRoll, board offset) so that the projected
// vertex boxes (the same measurement tools/film.mjs makes) land on the boxes of
// reference/keys.json. A channel listed in the shot's `fitLock` stays at the locked value.
// Prints fitted keys to type into src/shots/s0X.js. Offline only: reads reference/, never shipped.
import * as THREE from "three";
import { makeCapybara, HIP_Y, LEG_LEN, BODY_CEN, CROUCH_DROP, CROUCH_FOLD, bridgeLegs } from "../src/models/capybara.js";
import { W, H } from "../src/solve.js";
import { readFileSync } from "node:fs";

// T10b: the board texture draws on a canvas; Node has none, so a no-op 2d context stands in
// (the fitter only needs the geometry, never the pixels)
if (typeof document === "undefined") {
  const ctx = new Proxy({}, {
    get: (t, k) => (k === "measureText" ? () => ({ width: 10 }) : () => undefined),
    set: () => true,
  });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
}
const KEYS = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const rider = makeCapybara();
// T10b recenter: the shot and frame the scales/bridge are read from (set per key frame)
const FOCUS = { mod: null, t: 0 };
const RECENTER = process.argv.includes("--recenter");
// T15g1 freepose: refit the PLACE channels (root x/y/z, lean, boardOff) against the new build,
// with every other channel exactly where the shot file has it - the board chain from fit-t10c/t10d
// stays locked (plain mode refits it per key and would break `steady`). Unlike the other modes,
// freepose ignores fitLock: the locks are offline-only hints and some hold values the typed tracks
// have moved past (s04 114/119); the page draws the typed tracks, so the fitter must too.
const FREEPOSE = process.argv.includes("--freepose");

// the projected pixel box of one group, exactly like the film tool: vertices -> world -> camera -> ndc
// T10b: skipBoots leaves the boot subtrees out (the tool measures the board without its boots)
function pixelBox(group, cam, skipBoots) {
  const inv = new THREE.Matrix4().copy(cam.matrixWorld).invert();
  const v = new THREE.Vector3();
  let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9, any = false;
  const underBoot = o => {
    for (let p = o; p; p = p.parent) if (p === rider.boots.bootL || p === rider.boots.bootR) return true;
    return false;
  };
  group.traverse(o => {
    if (skipBoots && underBoot(o)) return;
    if (!o.isMesh || !o.geometry?.attributes?.position) return;
    const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
      if (v.z > -cam.near) continue;
      v.applyMatrix4(cam.projectionMatrix);
      const x = ((v.x + 1) / 2) * W, y = ((1 - v.y) / 2) * H;
      any = true;
      if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y;
    }
  });
  return any ? [x1, y1, x2, y2] : null;
}

function makeCam(fov, pos, look, roll) {
  const c = new THREE.PerspectiveCamera(fov, W / H, 0.1, 600);
  c.position.set(...pos);
  c.up.set(0, 1, 0);
  c.lookAt(...look);
  if (roll) c.rotateZ(roll);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return c;
}

// parameter vector: [x, y, z, yaw, lean, boardYaw, boardPitch, boardRoll, headTilt, box, boy, boz]
// y goes to 2.6 for the air spins of S10 (the rider stands ~1.5-2 m above the snow in the air)
const LIM = { 1: [-0.1, 2.6], 8: [-0.8, 0.8], 9: [-0.45, 0.45], 10: [-0.15, 0.45], 11: [-0.45, 0.45] };

function setPose(p) {
  // T15g1: mirror src/main.js applyShot exactly - the page's channel->axis mapping (boardRoll ->
  // rotation.x, boardPitch -> rotation.z, head order YXZ), bodyTurn (root gains it, the board
  // loses it), the crouch drop, the head's own nod/turn and the arms, so the boxes the fitter
  // measures are the boxes `check` measures
  const r = FOCUS.mod?.rider || {}, t = FOCUS.t;
  const bt = r.bodyTurn ? r.bodyTurn(t) : 0;
  const cr = r.crouch ? r.crouch(t) : 0;
  rider.root.position.set(p[0], p[1], p[2]);
  rider.root.rotation.y = p[3] + bt;
  rider.body.rotation.z = p[4];
  // T15g1 session 73: mirror the crouch fold (pivot at the hips) of src/main.js applyShot
  const fold = CROUCH_FOLD * cr;
  rider.body.rotation.x = fold;
  rider.board.rotation.y = p[5] - bt;
  rider.board.rotation.z = p[6];
  rider.board.rotation.x = p[7];
  rider.head.rotation.z = p[8];
  rider.head.rotation.x = r.headNod ? r.headNod(t) : 0;
  rider.head.rotation.y = r.headTurn ? r.headTurn(t) : 0;
  for (const [name, s] of [["armL", -1], ["armR", 1]]) {
    const a = r[name] ? r[name](t) : [0.16, 0, 0];
    const arm = rider.arms[name];
    arm.rotation.set(a[1] ?? 0, a[2] ?? 0, s * (a[0] ?? 0.16));
  }
  rider.board.position.set(p[9], p[10], p[11]);
  // T10b: the per-shot scale channels and the leg bridge that main.js applyShot writes every
  // frame have to be part of the pose or the boxes the fitter measures are not the drawn ones
  const rk = r.riderScale ? r.riderScale(t) : 1;
  rider.body.scale.setScalar(rk);
  rider.body.position.y = 0.07 + BODY_CEN * (1 - rk) - CROUCH_DROP * cr + HIP_Y * (1 - Math.cos(fold));
  rider.body.position.z = -HIP_Y * Math.sin(fold);
  rider.head.scale.setScalar(r.headScale ? r.headScale(t) : 1);
  rider.board.scale.setScalar(r.boardScale ? r.boardScale(t) : 1);
  rider.root.updateMatrixWorld(true);
  bridgeLegs(rider);
  rider.root.updateMatrixWorld(true);
}

// T10b: the tool measures the body WITH its boots and the board WITHOUT them
function bodyBox(cam) {
  let b = pixelBox(rider.body, cam);
  for (const n of ["bootL", "bootR"]) {
    const q = pixelBox(rider.boots[n], cam);
    if (!q) continue;
    if (!b) { b = q; continue; }
    b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]);
    b[2] = Math.max(b[2], q[2]); b[3] = Math.max(b[3], q[3]);
  }
  return b;
}

// error of one pose: centre distance of every measured box, plus a guard against absurd sizes
function err(p, ref, mod, f) {
  setPose(p);
  const cam = makeCam(mod.fov, mod.cam.pos(f), mod.cam.look(f), mod.cam.roll ? mod.cam.roll(f) : 0);
  let e = 0;
  for (const name of ["head", "body", "board"]) {
    const r = ref[name];
    if (!r) continue;
    const m = name === "head" ? pixelBox(rider.head, cam)
      : name === "body" ? bodyBox(cam)
      : pixelBox(rider.board, cam, true);
    if (!m) { e += 1e6; continue; }
    const cx = (m[0] + m[2]) / 2, cy = (m[1] + m[3]) / 2;
    const rx = (r[0] + r[2]) / 2, ry = (r[1] + r[3]) / 2;
    e += ((cx - rx) ** 2 + (cy - ry) ** 2) / 100; // px / 10; T02 cares about places, shapes come with T08/T09
    const s = Math.sqrt((m[2] - m[0]) * (m[3] - m[1]) / ((r[2] - r[0]) * (r[3] - r[1])));
    if (s < 0.5 || s > 2) e += 30 * (Math.log(s) ** 2);
  }
  return e;
}

const ARGS = process.argv.slice(2).filter(a => !a.startsWith("--"));
const SHOTS = (ARGS.length ? ARGS : ["s01", "s02", "s03", "s04", "s05", "s06", "s07", "s08"]);
for (const id of SHOTS) {
  const mod = (await import(`../src/shots/${id}.js`)).default;
  const keys = KEYS.shots.find(s => s.id === mod.id.toUpperCase()).keys;
  const has = ch => !!mod.rider?.[ch];
  const CH = ["yaw", "lean", "boardYaw", "boardPitch", "boardRoll", "headTilt"];
  const out = [];
  for (const f of keys) {
    const e = KEYS.keys[f];
    const ref = {};
    for (const n of ["head", "body", "board"]) if (e.boxes[n] && !((e.covered || {})[n])) ref[n] = e.boxes[n];
    if (!Object.keys(ref).length) continue;
    const t = f;
    FOCUS.mod = mod; FOCUS.t = t;
    const lockOf = ch => (typeof mod.fitLock === "function" ? mod.fitLock(ch, f) : mod.fitLock?.[ch]);
    const cur = [
      mod.rider.pos(t)[0], mod.rider.pos(t)[1], mod.rider.pos(t)[2],
      mod.rider.yaw ? mod.rider.yaw(t) : 0,
      mod.rider.lean ? mod.rider.lean(t) : 0,
      mod.rider.boardYaw ? mod.rider.boardYaw(t) : 0,
      mod.rider.boardPitch ? mod.rider.boardPitch(t) : 0,
      mod.rider.boardRoll ? mod.rider.boardRoll(t) : 0,
      mod.rider.headTilt ? mod.rider.headTilt(t) : 0,
      ...(mod.rider.boardOff ? mod.rider.boardOff(t) : [0, 0, 0]),
    ];
    ["x", "y", "z"].forEach((ch, i) => { if (FREEPOSE) return; const lv = lockOf(ch); if (lv !== undefined) cur[i] = lv; });
    if (!FREEPOSE) CH.forEach((ch, i) => { const lv = lockOf(ch); if (lv !== undefined) cur[3 + i] = lv; });
    const free = [];
    const NAME = ["x", "y", "z", "yaw", "lean", "boardYaw", "boardPitch", "boardRoll", "headTilt", "box", "boy", "boz"];
    for (let i = 0; i < 12; i++) {
      // T15g1 freepose: the place channels refit against the new build, everything else (the
      // board chain, yaw, headTilt) stays at the typed value; fitLock does not apply (see above).
      // A channel the shot does not declare cannot be typed back, so it is never freed (s01 has
      // no lean)
      if (FREEPOSE) {
        if (i === 4) { if (has("lean")) free.push(i); }
        else if ([0, 1, 2, 9, 10, 11].includes(i)) free.push(i);
        continue;
      }
      // T10b recenter: only the root and the board offset move, every sheet-verified pose
      // channel stays where the shot file has it
      if (RECENTER) { if (![0, 1, 2, 9, 10, 11].includes(i)) continue; } else if (i >= 3 && i <= 8 && !has(NAME[i])) continue; // pose channels only when the shot declares them
      if (lockOf(NAME[i]) === undefined) free.push(i);
    }
    const steps = [0.8, 0.4, 0.15, 0.05, 0.015, 0.005];
    const descend = start => {
      let best = start.slice(), be = err(best, ref, mod, f);
      // two passes: the coarse pass stalls on coupled channels (lean x boardOff), the fine
      // pass slides out of those valleys
      for (let pass = 0; pass < 2; pass++)
        for (const st of steps)
          for (const i of free) {
            for (const d of [st, -st]) {
              const p = best.slice();
              p[i] += d;
              if (LIM[i]) p[i] = Math.min(LIM[i][1], Math.max(LIM[i][0], p[i]));
              const e2 = err(p, ref, mod, f);
              if (e2 < be) { be = e2; best = p; }
            }
          }
      return [best, be];
    };
    // yaw has a periodic, multi-peak landscape: try seeds and keep the best descent
    let best = null, be = 1e18;
    for (const seed of !RECENTER && !FREEPOSE && has("yaw") && lockOf("yaw") === undefined ? [-2.6, -1.6, -0.8, 0, 0.8, 1.6, 2.6] : [cur[3]]) {
      const start = cur.slice();
      start[3] = seed;
      const [b2, e2] = descend(start);
      if (e2 < be) { be = e2; best = b2; }
    }
    setPose(best);
    const cam = makeCam(mod.fov, mod.cam.pos(f), mod.cam.look(f), mod.cam.roll ? mod.cam.roll(f) : 0);
    const diag = [];
    for (const name of ["head", "body", "board"]) {
      const r = ref[name];
      if (!r) continue;
      const m = name === "head" ? pixelBox(rider.head, cam)
        : name === "body" ? bodyBox(cam)
        : pixelBox(rider.board, cam, true);
      if (!m) { diag.push(`${name} behind camera`); continue; }
      const dx = Math.round((m[0] + m[2]) / 2 - (r[0] + r[2]) / 2), dy = Math.round((m[1] + m[3]) / 2 - (r[1] + r[3]) / 2);
      const s = +Math.sqrt((m[2] - m[0]) * (m[3] - m[1]) / ((r[2] - r[0]) * (r[3] - r[1]))).toFixed(2);
      diag.push(`${name} ${dx >= 0 ? "+" : ""}${dx},${dy >= 0 ? "+" : ""}${dy} x${s}`);
    }
    out.push(`f${f}: pos [${best.slice(0, 3).map(v => v.toFixed(2)).join(", ")}]` +
      CH.map((ch, i) => (has(ch) ? ` ${ch} ${best[3 + i].toFixed(2)}` : "")).join("") +
      (mod.rider.boardOff || true ? ` boardOff [${best.slice(9, 12).map(v => v.toFixed(2)).join(", ")}]` : "") +
      `   (err ${be.toFixed(1)}) | ${diag.join(" | ")}`);
  }
  console.log(`// ===== ${mod.id.toUpperCase()} fov ${mod.fov}`);
  for (const l of out) console.log(l);
}