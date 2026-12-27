// scripts/solve-sky.mjs - T34: the sky's four picture-space corner colours.
//
// SUPERSEDED by T88 (session 398): src/sky-corners.js now carries SKY_GRID (nine cube-root
// colours per key frame), written by scripts/make-sky-grid.mjs from reference/sky.json, and
// src/sky.js no longer reads SKY_CORNERS. DO NOT run this script any more - it would overwrite
// the new file in the old format. Kept for the record of how the four-corner sky was solved.
//
// The original's sky runs from left to right as much as from top to bottom (pale and warm at
// the left, blue at the right); ours only ran top to bottom. src/sky.js now paints, in the
// shots listed below, a field of four colours that belong to the PICTURE: top left, top right,
// left at y 512 (0.4 of the height) and right at y 512, linear in x and y between them and the
// lower two below y 512. The film's exposure and grading change the colours, so the INPUT of
// the dome is solved here: start from the original's measured free-sky colours in linear light,
// render each key frame, measure the free sky near the four corners, multiply each input
// channel by (original / rendered) in linear light, at most 0.6-1.7 per round, four rounds.
//
// The measurement render has the dome's clouds and sun zeroed (they sit on top of the field in
// the film but not in the original's free sky) and a second render with the dome hidden gives
// the sky mask (the scene clears to black, so any pixel below the threshold is free sky).
// A corner whose nearest free-sky point is too far from it (a tree or hill of OUR framing sits
// on the corner) is skipped for that frame; keys left unfitted take the shot's median ratio at
// the end. Writes src/sky-corners.js and out/sky-corner-solve.json. Run:
//   node scripts/solve-sky.mjs            (four rounds, ~6 min)
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

// The original's free-sky colours, measured by hand in the reference frames (task T34):
// top left, top right, left at y 512, right at y 512
const TARGETS = {
  // T52: the opening's sky solved at four frames in S01 and two in S02 (only these two shots'
  // entries of src/sky-corners.js may change)
  S01: [[0, ["#c5d6d9", "#84a3be", "#ffe8e0", "#ddb6c5"]], [9, ["#b5d0d9", "#80a5c0", "#ffe2d9", "#ecb7c0"]],
    [21, ["#a2becd", "#629dbc", "#ebd3d0", "#abb2bf"]], [31, ["#93b6c8", "#4a8aad", "#e8e6e8", "#9fbbcc"]]],
  S02: [[32, ["#667ba6", "#9995b6", "#aba3b6", "#c9b8c2"]], [49, ["#5d76a2", "#9692b4", "#9f9cb6", "#c6b6c1"]]],
  S03: [[60, ["#d9d6dd", "#8ba5c3", "#fff6e7", "#d0cfcf"]]],
  S04: [[84, ["#bfcfd8", "#8cafc2", "#f7f1e8", "#d8d9d4"]], [110, ["#c5d2d8", "#8fb4c6", "#fff3e7", "#e3dbd7"]]],
  S05: [[126, ["#ccd3da", "#88a5bc", "#f5f1e9", "#c7cfd1"]]],
  S06: [[144, ["#bccad5", "#6d9db9", "#f1f4f1", "#c3d5db"]]],
  S07: [[180, ["#7999ac", "#3c7795", "#91b0bf", "#6b99ae"]], [200, ["#809eaf", "#487b98", "#94b3c2", "#6c99b0"]]],
  S08: [[220, ["#849eb9", "#4e7ba3", "#b5c1d2", "#97a9c0"]]],
  S09: [[246, ["#8dafbd", "#769fb3", "#a9bec8", "#98b1bf"]], [262, ["#7ba1b2", "#729db3", "#99b1bc", "#94aebc"]]],
  S10: [[276, ["#b9c4ce", "#4a95b6", "#fffae9", "#d1d7d4"]], [300, ["#cfd2d7", "#69a1bb", "#ffffed", "#d9ded5"]],
    [315, ["#d7d7dc", "#79a6bb", "#f9f1f0", "#b8c9d4"]], [330, ["#b5c3cc", "#5e98af", "#e0e2e4", "#a9c0cc"]],
    [339, ["#98b4c2", "#689bb0", "#d2d9df", "#b6c7d1"]], [345, ["#7292b2", "#407da9", "#b2c3d1", "#9bb5c9"]],
    [358, ["#738dad", "#27699a", "#90a8c2", "#6991b5"]]],
  S11: [[370, ["#abb3c4", "#2773a4", "#dfe1e3", "#99b6ca"]]],
  S15: [[495, ["#839eb1", "#27608d", "#aec8d2", "#73a1b7"]], [510, ["#859eb3", "#275f89", "#a5c2d0", "#6a99b1"]]],
};
const CORNERS = [["TL", 3, 3], ["TR", 716, 3], ["ML", 3, 512], ["MR", 716, 512]];
const ROUNDS = +(process.env.ROUNDS || 4), CLAMP = [0.6, 1.7], PATCH = 8, MASK_MAX = 30;
const ONLY = process.env.ONLY || null; // smoke test: ONE=S07 ROUNDS=1
const SHOTS = ONLY ? { [ONLY]: TARGETS[ONLY] } : TARGETS;

// ---- colour maths
const s2l = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const l2s = c => { c = Math.min(1, Math.max(0, c)); const v = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055; return Math.round(v * 255); };
const hex2lin = h => [1, 3, 5].map(i => s2l(parseInt(h.substr(i, 2), 16)));
const lab = (r, g, b) => {
  const f = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
const labDist = (a, b) => { const p = lab(...a), q = lab(...b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };

// ---- the target colours in linear light (never changes) and the inputs (round 0 = targets)
const TLIN = {};
for (const [shot, keys] of Object.entries(TARGETS)) TLIN[shot] = keys.map(([f, cols]) => cols.map(hex2lin));
let inputs = {};
for (const [shot, keys] of Object.entries(TARGETS)) inputs[shot] = keys.map(([f, cols]) => [f, cols.map(hex2lin)]);

// ---- candidate offsets around a corner, nearest first (Chebyshev rings of 6 px to 150 px)
const OFFS = (() => {
  const out = [];
  for (let r = 0; r <= 150; r += 6) {
    for (let dy = -r; dy <= r; dy += 6) for (let dx = -r; dx <= r; dx += 6)
      if (Math.max(Math.abs(dx), Math.abs(dy)) === r) out.push([dx, dy]);
  }
  return out;
})();

const frameEval = f => `(async () => {
  const F = window.__film, THREE = window.__dbg.THREE, scene = window.__dbg.scene;
  let dome = null;
  scene.traverse(o => { if (o.isMesh && o.geometry?.type === "SphereGeometry" && o.geometry.parameters?.radius === 480) dome = o; });
  if (!dome) return "no dome";
  const U = dome.material.uniforms;
  const W = 720, H = 1280;
  const gl = document.querySelector("canvas").getContext("webgl2");
  // 1) the sky mask: the dome hidden and every mesh painted flat white (an override material,
  // so shade never reads dark and a tree can never look like sky); the scene clears to black,
  // so a dark pixel is free sky. The mask is then eroded so bloom bleed near white edges and
  // the soft edge of a branch can never be chosen as sky.
  dome.visible = false;
  scene.overrideMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  await F.seek(${f} / 30, { samples: 1 });
  scene.overrideMaterial = null;
  dome.visible = true;
  let mask = new Uint8Array(W * H);
  for (let y0 = 0; y0 < H; y0 += 256) {
    const h = Math.min(256, H - y0), b = new Uint8Array(W * h * 4);
    gl.readPixels(0, H - y0 - h, W, h, gl.RGBA, gl.UNSIGNED_BYTE, b);
    // readPixels rows run bottom-up inside the chunk: chunk row r is picture row y0 + h - 1 - r
    for (let i = 0; i < W * h; i++) if (b[4 * i] < ${MASK_MAX} && b[4 * i + 1] < ${MASK_MAX} && b[4 * i + 2] < ${MASK_MAX}) mask[(y0 + h - 1 - Math.floor(i / W)) * W + (i % W)] = 1;
  }
  const ER = 6;
  for (let pass = 0; pass < 2; pass++) {
    const src = mask; mask = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let ok = 1;
      for (let k = -ER; k <= ER && ok; k++) {
        const v = pass ? src[(y + k < 0 || y + k >= H ? 0 : y + k) * W + x] : src[y * W + (x + k < 0 || x + k >= W ? 0 : x + k)];
        if (!v) ok = 0;
      }
      mask[y * W + x] = ok;
    }
  }
  // 2) the measurement render: clouds and sun zeroed, they sit on top of the field in the film
  const ca = U.uCloudAmt.value, sa = U.uSunAmt.value;
  U.uCloudAmt.value = 0; U.uSunAmt.value = 0;
  await F.seek(${f} / 30, { samples: 6 });
  U.uCloudAmt.value = ca; U.uSunAmt.value = sa;
  const corners = ${JSON.stringify(CORNERS)};
  const px = (x, y) => { const b = new Uint8Array(4); gl.readPixels(x, H - y - 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return [b[0], b[1], b[2]]; };
  const out = [];
  for (const [name, cx, cy] of corners) {
    const top = cy < 256;
    let best = null;
    for (const [dx, dy] of ${JSON.stringify(OFFS)}) {
      const x = cx + dx, y = cy + dy;
      if (x < 5 || x >= W - 5 - ${PATCH} || y < 5 || y >= H - 5 - ${PATCH}) continue;
      if (top ? y > 128 : y < 460 || y > 768) continue;
      let ok = 1;
      for (let j = 0; j < ${PATCH} && ok; j++) for (let i = 0; i < ${PATCH}; i++) if (!mask[(y + j - (${PATCH} >> 1)) * W + x + i - (${PATCH} >> 1)]) { ok = 0; break; }
      if (ok) { best = [x - (${PATCH} >> 1), y - (${PATCH} >> 1), Math.max(Math.abs(dx), Math.abs(dy))]; break; }
    }
    if (!best) { out.push(null); continue; }
    const s = [];
    for (let j = 0; j < ${PATCH}; j++) for (let i = 0; i < ${PATCH}; i++) s.push(px(best[0] + i, best[1] + j));
    const m = [0, 0, 0];
    for (const q of s) for (let k = 0; k < 3; k++) m[k] += q[k] / s.length;
    out.push({ at: [best[0], best[1]], d: best[2], rgb: m.map(Math.round), uni: [U.uCTL.value.toArray(), U.uCTR.value.toArray(), U.uCML.value.toArray(), U.uCMR.value.toArray()].map(q => q.map(v => +v.toFixed(4))) });
  }
  return JSON.stringify(out);
})()`;

// the field value at a picture point for the current inputs (src/sky.js): the bilinear of the
// four corners, the middle row at v 0.4 - used to undo the blend bias of a sample that sits a
// little inside the corner (the corner itself can carry a tree of our framing)
const fieldAt = (cols, x, y) => {
  const u = (x + 4) / 720, v = (y + 4) / 1280, vy = Math.min(1, Math.max(0, v / 0.4));
  const mix = (a, b, t) => a.map((q, k) => q + (b[k] - q) * t);
  return mix(mix(cols[0], cols[1], u), mix(cols[2], cols[3], u), vy);
};

const evalFrame = f => {
  const stdout = execFileSync("node", ["tools/film.mjs", "eval", frameEval(f)], { encoding: "utf8", timeout: 400000, maxBuffer: 64e6 });
  const t = stdout.trim();
  if (t.startsWith("ERROR") || t === "no dome") throw new Error(t);
  return JSON.parse(t);
};

// ---- the rounds
const fitted = {};   // "shot/keyIdx/corner" -> list of Lab distances per round
const ratios = {};   // "shot/corner" -> list of per-round per-channel ratios
writeData(); // round 0 on disk first: every round's page must render THIS script's inputs
for (let round = 1; round <= ROUNDS; round++) {
  let sum = 0, n = 0;
  const perShot = {};
  for (const [shot, keys] of Object.entries(SHOTS)) {
    for (let ki = 0; ki < keys.length; ki++) {
      const f = keys[ki][0];
      const meas = evalFrame(f);
      for (let ci = 0; ci < 4; ci++) {
        const m = meas[ci];
        if (!m) continue;
        const tgt = TLIN[shot][ki][ci];
        const lin = m.rgb.map(s2l);
        const d = labDist(lin, tgt);
        (fitted[`${shot}/${ki}/${ci}`] ??= []).push(d);
        sum += d; n++;
        (perShot[shot] ??= []).push(d);
        const cur = inputs[shot][ki][1][ci];
        // the pipeline is near multiplicative over the sky's range, so the corner colour that
        // renders as the original is current * (original / rendered at the sample); the sample
        // sits a little inside the corner, where the field also carries the neighbours, so the
        // blend at the sample is undone as well (F / C per channel)
        const F = fieldAt(inputs[shot][ki][1], m.at[0], m.at[1]);
        const r = tgt.map((t, k) => Math.min(CLAMP[1], Math.max(CLAMP[0], t / Math.max(1e-4, lin[k]))));
        (ratios[`${shot}/${ci}`] ??= []).push(r);
        for (let k = 0; k < 3; k++) inputs[shot][ki][1][ci][k] = Math.min(4, Math.max(0.0005, cur[k] * r[k] * (F[k] / Math.max(1e-4, cur[k]))));
        if (process.env.VERBOSE) console.log(`    ${shot} f${f} ${CORNERS[ci][0]} at ${m.at} d${m.d} meas ${m.rgb} cur ${cur.map(v => +v.toFixed(3))} uni ${JSON.stringify(m.uni[ci])} field ${F.map(v => +v.toFixed(3))}`);
      }
    }
  }
  console.log(`round ${round}: mean corner Lab ${ (sum / n).toFixed(2) } over ${n} fitted corners  ` +
    Object.entries(perShot).map(([s, l]) => `${s} ${(l.reduce((a, b) => a + b, 0) / l.length).toFixed(2)}`).join(" "));
  writeData();
}

// ---- keys no frame could measure (our framing has a tree or hill on the corner): the shot's
// median ratio for that corner, else the whole film's
const med = l => { const v = l.slice().sort((a, b) => a - b); return v[v.length >> 1]; };
for (const [shot, keys] of Object.entries(SHOTS)) {
  for (let ki = 0; ki < keys.length; ki++) {
    for (let ci = 0; ci < 4; ci++) {
      if (fitted[`${shot}/${ki}/${ci}`]) continue;
      const rs = ratios[`${shot}/${ci}`] || [];
      const all = Object.entries(ratios).filter(([k]) => k.endsWith(`/${ci}`)).flatMap(([, v]) => v);
      const per = [0, 1, 2].map(k => {
        const use = rs.length ? rs.map(q => q[k]) : all.map(q => q[k]);
        return use.length ? med(use) : 1;
      });
      for (let k = 0; k < 3; k++) inputs[shot][ki][1][ci][k] = Math.min(4, Math.max(0.0005, inputs[shot][ki][1][ci][k] * per[k]));
      console.log(`  ${shot} f${keys[ki][0]} corner ${CORNERS[ci][0]} unfitted, median ratio ${per.map(v => v.toFixed(2)).join(" ")}`);
    }
  }
}
writeData();
const unfitted = Object.keys(fitted).length;
const allKeys = Object.values(SHOTS).reduce((s, k) => s + k.length * 4, 0);
console.log(`fitted ${unfitted} of ${allKeys} shot-corner keys; mean Lab of the last round ${ (Object.values(fitted).flat().reduce((a, b) => a + b, 0) / Object.values(fitted).flat().length).toFixed(2) }`);
console.log("wrote src/sky-corners.js and out/sky-corner-solve.json");

function writeData() {
  const lines = ["// T34: the sky's four picture-space corner colours per shot (src/sky.js), in LINEAR light,",
    "// [top left, top right, left at y 512, right at y 512] as [r, g, b], keyed by frame and run",
    "// linear in time between the keys. GENERATED by scripts/solve-sky.mjs from the original's",
    "// measured free-sky colours - do not edit by hand; run the solver and commit what it writes.",
    "export const SKY_CORNERS = {"];
  // T52: a run over some shots keeps every other shot's block as it stands on disk
  const have = existsSync("src/sky-corners.js") ? readFileSync("src/sky-corners.js", "utf8") : "";
  const blockOf = shot => {
    const m = have.match(new RegExp(`^  ${shot}: \\[[\\s\\S]*?^  \\],$`, "m"));
    return m ? m[0] : null;
  };
  for (const [shot, keys] of Object.entries(SHOTS)) {
    lines.push(`  ${shot}: [`);
    keys.forEach(([f, cols], ki) => {
      const c = inputs[shot][ki][1].map(q => "[" + q.map(v => v.toFixed(5)).join(", ") + "]").join(", ");
      lines.push(`    [${f}, [${c}]], // ${cols.join(" ")}`);
    });
    lines.push("  ],");
  }
  for (const m of have.matchAll(/^  (S\d+): \[[\s\S]*?^  \],$/gm)) {
    if (!(m[1] in SHOTS) && !lines.some(l => l.startsWith(`  ${m[1]}: [`))) lines.push(m[0]);
  }
  lines.push("};", "");
  writeFileSync("src/sky-corners.js", lines.join("\n"));
  writeFileSync("out/sky-corner-solve.json", JSON.stringify({ when: new Date().toISOString(), inputs, fitted, ratios }, null, 1));
}