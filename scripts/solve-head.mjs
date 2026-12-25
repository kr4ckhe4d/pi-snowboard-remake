#!/usr/bin/env node
// T15b head solve: for each of the 84 face key frames, solve the head's (nod, turn, tilt) so the
// face marker (the T crossbar) lands where the original's T sits in the head box, carries the
// original's screen tilt, and faces the camera - or, on the two "away" frames (198, 351), shows
// the back of the head. Writes out/solve-head.json for type-head.mjs to key into src/shots.
//
// The solve runs INSIDE the real page through tools/film.mjs eval (one page session per chunk),
// so the camera, the ground trick, the head box and the marker are exactly what `check` measures
// (the head-box walk below is a replica of the tool's MEASURE, verified pixel-identical on
// frames 31/60/102/198/282/351/444/510). Per frame:
//   1. measure the head box (current pose) and the marker's sphere: centre = head origin,
//      radius r = |marker - head origin| (rigid, so pose-invariant);
//   2. the camera ray through the target point (box + keys face[x,y]) must carry the marker:
//      intersect it with the sphere. The near hit always has front = +sqrt(disc)/r >= 0, so it
//      always passes the facing check; the face direction in the body frame gives
//      (nod, turn) EXACTLY under the head's YXZ order (verified against the page, diff 0):
//      nod = asin(-out.y), turn = atan2(out.x, out.z). A ray that misses the sphere (target at
//      the very edge of the box) is walked back toward the head's own projection to the closest
//      reachable point (the clamp distance is reported);
//   3. tilt: scan the head's own z for the screen tilt the gate reads (the marker position does
//      not depend on tilt - Rz fixes the local z axis - so tilt only steers the +y axis);
//   4. re-measure the box at the solved pose (the box moves when the head turns) and repeat
//      until the target stops moving; verify at the final pose with the gate's own numbers.
// Away frames only need front <= 0: nod/tilt stay at the previous face frame's, turn scans for
// front <= -0.4 and takes the branch nearest the previous turn (the sweep through the back).
//
// Usage: node scripts/solve-head.mjs [--chunk 28]
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const KEYS = JSON.parse(readFileSync(join(ROOT, "reference/keys.json"), "utf8"));
const faceFrames = Object.keys(KEYS.keys).map(Number).filter(f => KEYS.keys[f].face).sort((a, b) => a - b);
const ci = process.argv.indexOf("--chunk");
const chunkSize = ci >= 0 ? +process.argv[ci + 1] : 28;
if (faceFrames.length !== 84) console.error(`note: ${faceFrames.length} face frames in keys.json, expected 84`);

const page = (FR, PREV) => `(async () => {
  const F = window.__film, W = 720, H = 1280;
  const cam = F.camera, head = F.objects.head, body = F.objects.body, q = head.userData.face;
  const V = cam.position.constructor, Q = head.quaternion.constructor;
  const FR = ${JSON.stringify(FR)}, PREV = ${JSON.stringify(PREV)};
  const res = [];
  const wrap = a => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;

  // the tool's MEASURE walk, head only (verified identical)
  const boxHead = () => {
    cam.updateMatrixWorld(true);
    const inv = cam.matrixWorld.clone().invert();
    let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
    const v = head.position.clone(), im = head.matrixWorld.clone();
    const drawn = o => [].concat(o.material).some(m => m && m.visible && m.colorWrite && !(m.transparent && m.opacity < .1));
    head.updateWorldMatrix(true, true);
    const walk = o => {
      if (!o.visible) return;
      if (o.isMesh && drawn(o) && o.geometry?.attributes.position) {
        const n = o.geometry.attributes.position.count, inst = o.isInstancedMesh ? o.count : 1;
        const step = Math.max(1, Math.floor(n * inst / 4000)), is = Math.max(1, Math.floor(inst / 400));
        for (let k = 0; k < inst; k += is) {
          if (o.isInstancedMesh) o.getMatrixAt(k, im);
          for (let i = 0; i < n; i += Math.min(step, Math.max(1, Math.floor(n / 24)))) {
            if (o.getVertexPosition) o.getVertexPosition(i, v); else v.fromBufferAttribute(o.geometry.attributes.position, i);
            if (o.isInstancedMesh) v.applyMatrix4(im);
            v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);
            if (v.z > -cam.near) continue;
            v.applyMatrix4(cam.projectionMatrix);
            const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
            if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y;
          }
        }
      }
      for (const c of o.children) walk(c);
    };
    walk(head);
    x1 = Math.max(0, x1); y1 = Math.max(0, y1); x2 = Math.min(W, x2); y2 = Math.min(H, y2);
    return x2 - x1 > 1 && y2 - y1 > 1 ? [x1, y1, x2, y2].map(Math.round) : null;
  };

  // the marker's sphere: centre = head origin, radius = |marker - head origin| (pose-invariant)
  const sphere = () => {
    head.updateWorldMatrix(true, false);
    q.updateWorldMatrix(true, false);
    const h = head.matrixWorld.elements, m = q.matrixWorld.elements;
    const O = new V(h[12], h[13], h[14]);
    return { O, r: Math.hypot(m[12] - h[12], m[13] - h[13], m[14] - h[14]) };
  };

  // the tool's FACE read at the current head pose
  const evalPose = () => {
    q.updateWorldMatrix(true, false);
    const e = q.matrixWorld.elements;
    const c = new V(e[12], e[13], e[14]);
    const up = new V(e[4], e[5], e[6]).normalize();
    const o = new V(e[8], e[9], e[10]).normalize();
    const px = p => { const s = p.clone().project(cam); return [(s.x + 1) * W / 2, (1 - s.y) * H / 2]; };
    const a = px(c), b = px(c.clone().addScaledVector(up, .1));
    return { at: a, tilt: Math.atan2(b[0] - a[0], a[1] - b[1]) * 57.29577951308232, front: o.dot(cam.position.clone().sub(c).normalize()) };
  };

  const rayAt = (tx, ty) => new V((tx / W) * 2 - 1, 1 - (ty / H) * 2, .5).unproject(cam).sub(cam.position).normalize();

  // ray-sphere intersections, near first; front of a hit = -(g + s)/r (near >= 0, far <= 0)
  const hits = (O, r, u) => {
    const d = cam.position.clone().sub(O), g = d.dot(u), D2 = d.lengthSq();
    const disc = g * g - D2 + r * r;
    if (disc < 0) return [];
    const sq = Math.sqrt(disc), out = [];
    for (const s of [-g - sq, -g + sq]) if (s > 1e-4) out.push({ s, M: cam.position.clone().addScaledVector(u, s), front: -(g + s) / r });
    return out.sort((a, b) => a.s - b.s);
  };

  const projO = O => { const s = O.clone().project(cam); return [(s.x + 1) * W / 2, (1 - s.y) * H / 2]; };

  const solveOne = async (f, w, prev) => {
    // every frame has its own camera and body pose: seek to it before measuring anything
    await F.seek(f / 30, { samples: 1 });
    if (w === "away") {
      // the gate wants the back of the head: scan turn for front <= -0.4, nod/tilt from the
      // previous face frame, branch nearest the previous turn (the sweep through the back)
      let best = null, worst = null;
      for (let turn = -Math.PI; turn <= Math.PI + 1e-9; turn += .04) {
        head.rotation.set(prev.nod, turn, prev.tilt);
        const fr = evalPose().front;
        if (!worst || fr < worst.fr) worst = { turn, fr };
        if (fr <= -.4) {
          const d = prev.turn === null ? 0 : Math.abs(wrap(turn - prev.turn));
          if (!best || d < best.d) best = { turn, fr, d };
        }
      }
      const pick = best || worst;
      head.rotation.set(prev.nod, pick.turn, prev.tilt);
      const fin = evalPose();
      return { f, away: true, nod: prev.nod, turn: pick.turn, tilt: prev.tilt, front: +fin.front.toFixed(2), pass: fin.front <= 0, note: best ? "away" : "away-weakest" };
    }
    // a frame with a target: fixed-point on the box (the box moves when the head turns)
    let box = boxHead();
    if (!box) return { f, skip: "no head box" };
    let sol = null;
    for (let it = 0; it < 3; it++) {
      const bw = box[2] - box[0], bh = box[3] - box[1];
      const tx0 = box[0] + w[0] * bw, ty0 = box[1] + w[1] * bh;
      let tx = tx0, ty = ty0, clamped = 0;
      const { O, r } = sphere();
      let h = hits(O, r, rayAt(tx, ty));
      if (!h.length) {
        // the ray misses the marker's sphere: walk the target back toward the head's own
        // projection until it hits - the closest reachable point to the target
        const po = projO(O);
        let lo = 0, hi = 1;
        for (let i = 0; i < 22; i++) {
          const mid = (lo + hi) / 2;
          const px = po[0] + (tx0 - po[0]) * mid, py = po[1] + (ty0 - po[1]) * mid;
          if (hits(O, r, rayAt(px, py)).length) lo = mid; else hi = mid;
        }
        tx = po[0] + (tx0 - po[0]) * lo; ty = po[1] + (ty0 - po[1]) * lo;
        clamped = Math.hypot(tx - tx0, ty - ty0);
        h = hits(O, r, rayAt(tx, ty));
        if (!h.length) { sol = { skip: "ray misses the sphere" }; break; }
      }
      const hit = h[0]; // near intersection: front >= 0, so the facing check always passes
      const ow = hit.M.clone().sub(O).normalize();
      const bq = new Q(); body.getWorldQuaternion(bq);
      const op = ow.clone().applyQuaternion(bq.clone().invert());
      const nod = Math.asin(Math.max(-1, Math.min(1, -op.y)));
      const turn = Math.atan2(op.x, op.z);
      // tilt: scan the head's own z for the screen tilt the gate reads
      const hasT = w[2] !== null;
      let tilt = prev.tilt, tiltErr = hasT ? 999 : 0;
      if (hasT) {
        const cands = [];
        for (let z = -.7; z <= .7001; z += .02) {
          head.rotation.set(nod, turn, z);
          const e = Math.abs(((evalPose().tilt - w[2] + 540) % 360) - 180);
          cands.push({ z, e });
        }
        const minE = Math.min(...cands.map(c => c.e));
        const near = cands.filter(c => c.e <= minE + 3).sort((a, b) => Math.abs(a.z - prev.tilt) - Math.abs(b.z - prev.tilt));
        tilt = near[0].z; tiltErr = near[0].e;
      }
      head.rotation.set(nod, turn, tilt);
      sol = { nod, turn, tilt, clamped, tiltErr };
      const box2 = boxHead();
      if (!box2) break;
      const moved = Math.hypot(box2[0] + w[0] * (box2[2] - box2[0]) - tx, box2[1] + w[1] * (box2[3] - box2[1]) - ty);
      box = box2;
      if (moved < .4) break;
    }
    if (!sol || sol.skip) return { f, skip: sol ? sol.skip : "no solution" };
    // verify at the final pose with the gate's own numbers (it rounds at and tilt)
    const boxV = boxHead();
    const fin = evalPose();
    let verdict = "", pass = true;
    if (!boxV) { pass = false; verdict = "no head box at the final pose"; }
    else {
      const ax = Math.round(fin.at[0]), ay = Math.round(fin.at[1]);
      const side = w[0] < .03 || w[0] > .97;
      const x = (ax - boxV[0]) / (boxV[2] - boxV[0]), y = (ay - boxV[1]) / (boxV[3] - boxV[1]);
      const dT = w[2] === null ? 0 : Math.abs(((Math.round(fin.tilt) - w[2] + 540) % 360) - 180);
      if (fin.front < (side ? -.8 : -.25)) { pass = false; verdict += "turned away front " + fin.front.toFixed(2) + "; "; }
      if (Math.abs(x - w[0]) > .2 || (!side && Math.abs(y - w[1]) > .2)) { pass = false; verdict += "T at x" + x.toFixed(2) + " y" + y.toFixed(2) + " instead of x" + w[0] + " y" + w[1] + "; "; }
      if (dT > 20) { pass = false; verdict += "tilted " + Math.round(fin.tilt) + " instead of " + w[2] + "; "; }
    }
    return { f, w, nod: sol.nod, turn: sol.turn, tilt: sol.tilt, clamped: +sol.clamped.toFixed(1), tiltErr: +sol.tiltErr.toFixed(1), box: boxV, at: [Math.round(fin.at[0]), Math.round(fin.at[1])], tiltS: +fin.tilt.toFixed(1), front: +fin.front.toFixed(2), pass, verdict };
  };

  let prev = PREV;
  for (const [f, w] of FR) {
    const r = await solveOne(f, w, prev);
    res.push(r);
    if (!r.skip && r.turn !== undefined && r.nod !== undefined) prev = { nod: r.nod, turn: r.turn, tilt: r.tilt };
  }
  return res;
})()`;

mkdirSync(join(ROOT, "out"), { recursive: true });
let prev = { nod: 0, turn: null, tilt: 0 };
const all = [];
for (let i = 0; i < faceFrames.length; i += chunkSize) {
  const chunk = faceFrames.slice(i, i + chunkSize).map(f => [f, KEYS.keys[f].face]);
  const js = page(chunk, prev);
  writeFileSync(join(ROOT, "out/solve-chunk.js"), js);
  let txt;
  try {
    txt = execFileSync("node", [join(ROOT, "tools/film.mjs"), "eval", js], { cwd: ROOT, encoding: "utf8", maxBuffer: 128e6, stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    txt = e.stdout || "";
    if (!txt.trim()) { console.error(e.stderr || e.message); process.exit(1); }
  }
  let r;
  try { r = JSON.parse(txt); } catch { console.error("chunk did not answer JSON:\n" + txt.slice(0, 2000)); process.exit(1); }
  all.push(...r);
  const last = r[r.length - 1];
  if (last && !last.skip && last.turn !== undefined) prev = { nod: last.nod, turn: last.turn, tilt: last.tilt };
  console.error(`chunk ${i / chunkSize + 1}: frames ${chunk[0][0]}-${chunk[chunk.length - 1][0]} solved`);
}
writeFileSync(join(ROOT, "out/solve-head.json"), JSON.stringify(all, null, 1));
const fails = all.filter(r => !r.pass);
const clamped = all.filter(r => r.clamped > 0);
console.log(`solved ${all.length} frames -> out/solve-head.json; predicted gate fails: ${fails.length} of ${all.length} (limit 12)`);
if (clamped.length) console.log(`clamped to the marker sphere: ${clamped.map(r => `f${r.f} ${r.clamped}px`).join(", ")}`);
for (const r of fails) console.log(`  f${r.f} ${r.verdict || r.skip || r.note || "?"}`);