// main.js: the renderer, the test contract (window.__film) and the browser player.
// With ?film=1 the page is only a 720x1280 canvas that never draws by itself; the tool calls
// seek(t, {samples}) and measures window.__film. Without it the page is the player.
import * as THREE from "three";
import { FPS, DURATION, shotAt, clamp, trackLinear } from "./timeline.js";
import { buildScene, SNOW_COLOR } from "./scene.js";
import { makeSky } from "./sky.js";
import { makeSnow } from "./snow.js";
import { makeEffects } from "./effects.js";
import { makeClouds } from "./clouds.js";
import { makeFountain } from "./fountain.js";
import { makeFurrows } from "./furrows.js";
import { makeS15Snow } from "./s15fx.js";
import { makeTrail, trailShare, MAP_BUMPS, MAP_PATCHES } from "./trail.js";
import { makeMapShadows } from "./mapshadow.js";
import { makeMapThings, placeMapThings, setShown, MAP_NAMES } from "./models/mapthings.js";
import { makeGreeting } from "./greeting.js";
import { makeCapybara, HIP_Y, LEG_LEN, BODY_CEN, CROUCH_DROP, CROUCH_FOLD, HEAD_Y, bridgeLegs, bridgeLegs3, unifyRider, aimHands, riderCentres, TROUSER_MG, trouserClipPlane, setBootStyle, setBoardStyle } from "./models/capybara.js";
import { placeLegs2 } from "./models/body2.js";
import { poseAt } from "./pose.js";
import { chestAt, handsAt, hiddenShare } from "./riderdata.js";
import { calmAt } from "./headcalm.js";
import { hemAt } from "./hemtrack.js";
import { makeTreeModel, lookMaterials, treeGeometry, mapTreeGeometry, rowTreeGeometry, treeYaw, applyTreeShot, PARTS as TREE_PARTS } from "./models/tree.js";
import { mapTreeDecor } from "./shots/map-trees.js";
import { makeGift } from "./models/gift.js";
import { makeSnowman } from "./models/snowman.js";
import { makeBauble } from "./models/bauble.js";
import { makeStocking } from "./models/stocking.js";
import { makeBell, makeBellHollow } from "./models/bell.js";
import { BELLDATA } from "./models/belldata.js";
import { makeWreath, makeWreathLoose } from "./models/wreath.js";
import { makeBeanie, HAT_TONE } from "./models/beanie.js";
import { makeHouse } from "./models/house.js";
import { makeBanner, makeBannerPosts } from "./models/banner.js";
import { makeRng } from "./rng.js";
import { loadFonts } from "./text.js";
import { TEXTS, GLOW_NAMES, glowAt } from "./labels.js";
import { makeFilm } from "./film.js";
import { shadeFill } from "./shadefill.js";
import { SNOW_FIELD } from "./snow-field.js";
import { backgroundGroup, updateBackground, bgCache } from "./background.js";
import { updateS0102 } from "./s0102bg.js";
import { updateOpening } from "./opening.js";
import { sceneryAt, makeSceneryBall } from "./scenery.js";
import { HILL_PRESENTS, rulePlace, forestMatrix, projectHill, buildTrackData, updateTrackBand } from "./hillview.js";
import SHOT_MODULES from "./shots/index.js";

const W = 720, H = 1280;
const params = new URLSearchParams(location.search);
const filmMode = params.has("film");
window.__dbg = [];
addEventListener("error", e => { const s = "err: " + (e.error?.stack || e.message); window.__dbg.push(s); console.error(s); });
addEventListener("unhandledrejection", e => { const s = "rej: " + (e.reason?.stack || String(e.reason)); window.__dbg.push(s); console.error(s); });

const canvas = document.getElementById("film");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
// T50: the trousers' clipping plane is local to the trouser materials
renderer.localClippingEnabled = true;
if (filmMode) document.body.classList.add("film");

const { scene, sun, sky, hemi, fill, amb, ground, rim, contact, groundCut, uTrim, uTrimCol, setShade, setShadeOvals, setShadeLine, snowFx, forest, thingShade } = buildScene();
// T37: the per-shot strength of the snow's lumps and the density of its glints (the task's
// tables); S16/S17 carry no field and no lumps until T38 gives the map its own light
const LUMP = { S01: 1, S02: 0.8, S03: 1.1, S04: 0.8, S05: 0.5, S06: 1.1, S07: 0.7, S08: 1.1, S09: 0.3, S10: 1.2, S11: 1.6, S12: 0.6, S13: 0, S14: 0.5, S15: 1.3, S16: 0, S17: 0 };
// T99k: S02's snow carries fine grains only, no round glint dots on it
const GLINT = { S01: 0.05, S02: 0, S03: 0.06, S04: 0.03, S06: 0.12, S07: 0.06, S08: 0.10, S10: 0.03, S11: 0.2, S14: 0.02, S15: 0.15 };
// T99r item 1: the snow's brightness lift - `low` for the shaded snow, `high` for the sunlit one
// (factors of the linear colour, the ground shader blends them with the pixel's luminance);
// reference/last-round.json "snow" (read-only; the numbers typed here): S02, S16 and S17 carry
// their own pair, all others share `other`
const SNOW_BRIGHT = {
  other: { low: [0.99, 1, 1.055], high: [1.14, 1.09, 1.113] },
  S02: { low: [0.96, 0.96, 1.0], high: [1.065, 1.02, 1.05] },
  S16: { low: [0.99, 0.98, 1.03], high: [1.1, 1.07, 1.1] },
  S17: { low: [0.9, 0.91, 0.93], high: [1.13, 1.075, 1.06] },
};
// T78 PART 1: the snow's skin - K squeezes the mottles back in depth (Q = (x, K z)) and the six
// A are the strengths of the six sizes j = 0..5, coarse to fine (src/scene.js draws them).
// S02, S16 and S17 keep the old grain, lumps and normal map; S10 swaps its strengths
// at f301; T99i item 4: S12 gets its own calm row - the original's snow there is calm and ours
// had 2 to 5 times its grain (the normal-map lumps and the bandSlope went with the skin);
// T99j item 4: S01's snow is four to five times as rough as the original's, same calm row
const SKIN = {
  S01: { K: 0.45, A: [0.10, 0.08, 0.06, 0.06, 0.06, 0.05], comb: 0.5, clump: 0.09 },
  S03: { K: 0.29, A: [0.16, 0.12, 0.17, 0.17, 0.16, 0.17] },
  S04: { K: 0.29, A: [0.12, 0.15, 0.10, 0.19, 0.26, 0.16] },
  S05: { K: 0.21, A: [0.40, 0.31, 0.25, 0.07, 0.08, 0.17] },
  S06: { K: 0.31, A: [0.17, 0.14, 0.20, 0.21, 0.30, 0.22] },
  S07: { K: 0.30, A: [0.05, 0.07, 0.10, 0.12, 0.13, 0.08] },
  S08: { K: 0.27, A: [0.05, 0.12, 0.19, 0.28, 0.35, 0.25] },
  S09: { K: 0.40, A: [0.13, 0.10, 0.07, 0.14, 0.17, 0.06] },
  S10: { K: 0.32, A: [0.35, 0.27, 0.25, 0.50, 0.49, 0.15], A2: [0.06, 0.05, 0.07, 0.21, 0.31, 0.13], swap: 301 },
  S11: { K: 0.29, A: [0.46, 0.40, 0.36, 0.39, 0.38, 0.18], comb: 0.45, clump: 0.75 },
  S12: { K: 0.55, A: [0.10, 0.08, 0.06, 0.06, 0.06, 0.05], comb: 0.5, clump: 0.11 },
  S13: { K: 0.36, A: [0.15, 0.16, 0.14, 0.12, 0.12, 0.16] },
  S14: { K: 0.36, A: [0.02, 0.02, 0.03, 0.02, 0.01, 0.01] },
  S15: { K: 0.33, A: [0.00, 0.00, 0.11, 0.19, 0.10, 0.08] },
};
// T37: one DataTexture per shot's colour field: width 6 (the control points across), height
// 15 * keys (the rows down, one block of 15 per key), RGBA float, nearest. The data of
// snow-field.js is key -> col(6) -> row(15) -> ch(3); the texture is row-major over (row, col)
const fieldTex = new Map();
for (const [id, entry] of Object.entries(SNOW_FIELD)) {
  const n = entry.frames.length;
  const buf = new Float32Array(6 * 15 * n * 4);
  for (let k = 0; k < n; k++)
    for (let col = 0; col < 6; col++)
      for (let row = 0; row < 15; row++)
        for (let ch = 0; ch < 3; ch++)
          buf[((k * 15 + row) * 6 + col) * 4 + ch] = entry.data[((k * 6 + col) * 15 + row) * 3 + ch];
  const tex = new THREE.DataTexture(buf, 6, 15 * n, THREE.RGBAFormat, THREE.FloatType);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  fieldTex.set(id, tex);
}
const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 600);
// T05: the sky dome and the air/surface snow live in the main scene; the stage has its own light
const skyDome = makeSky();
scene.add(skyDome.mesh);
const snowAir = makeSnow();
scene.add(snowAir.group);
// T15: groove, spray, bursts, glitter, crumbs, mist, glint and label sparkles
const effects = makeEffects();
scene.add(effects.group);
// T96b: the powder clouds - one shaded sheet per plume row of src/plumesdata.js
const clouds = makeClouds();
scene.add(clouds.group);
window.__clouds = clouds; // debug handle
// T96: the big jump's fountain - the picture-space sheet of src/fountain.js (f349 to f360)
const fountain = makeFountain();
scene.add(fountain.group);
window.__fountain = fountain; // debug handle
// T79 PART 2: the furrows - picture-space strips on the snow that multiply it (src/furrows.js)
const furrows = makeFurrows();
scene.add(furrows.group);
window.__furrows = furrows; // debug handle
window.__fx = effects; // debug handle for the tool's eval
// T16: the closing map's carved trail with its fairy lights and names, and the greeting that
// is drawn sharp over the defocused map (its own ortho pixel scene, rendered after compose)
const trail = makeTrail();
scene.add(trail.group);
// T53: the closing map's shadow stand-ins - invisible upright solids that cast for the leaning
// map trees and the ten things (src/mapshadow.js); visible only in S16 and S17
const mapShadows = makeMapShadows();
scene.add(mapShadows.group);
// T51: shot 15's furrow and clumps (src/s15fx.js); T62 rebuilt the furrow as one flat band
const s15snow = makeS15Snow(ground.material);
scene.add(s15snow.group);
// T18e: the map snow's soft bumps, unprojected with the resting camera in src/trail.js
MAP_BUMPS.forEach(([x, z, r, k], i) => snowFx.bumps.value[i].set(x, z, r, k));
// T67: the dug-up snow ovals (centre, halves in metres, turn, strength) the same way
MAP_PATCHES.forEach(([x, z, hw, hh, rot, k], i) => {
  snowFx.patchA.value[i].set(x, z, hw, hh);
  snowFx.patchB.value[i].set(rot, k, 0, 0);
});
const greet = makeGreeting();
window.__trail = trail; // debug handle for the tool's eval

// ---- T73: the rider's per-shot cloth factors and per-frame tables. Every table interpolates
// LINEARLY between its keys and clamps at the ends (decisions s347); the bases they multiply are
// saved once at init (userData.t73 / rider.earT73) so seek() stays a pure function of time.
const T73_F = {
  S01: [0.53, 0.63, 0.64], S04: [1.17, 1.28, 1.10], S05: [0.64, 0.67, 0.74],
  S07: [1.55, 1.45, 1.30], S09: [1.30, 1.23, 1.07], S10: [1.38, 1.32, 1.15],
  S11: [0.92, 1, 1], S12: [1.05, 1.06, 0.78], S13: [0.95, 1.30, 1.05],
  S14: [1.07, 1.15, 1.04], S15: [1.18, 1.17, 1.08],
};
const T73_ONE = [1, 1, 1];
// ---- T74 PART 1: the boots' per-shot factors on colour AND fill of upper, shaft and soleDark,
// and the sole's light line. The shade-filled bases are saved once at init (userData.t74), the
// same pattern as the t73 bases; S12 and S15 carry a step inside the shot (the white toe's window)
const T74_ONE3 = [1, 1, 1];
// T74 PART 1 / T77c PART 0: the per-shot numbers are RED/GREEN/BLUE factors on the boot UPPER's
// colour AND fill only (the shaft keeps #1f2445, the dark sole #1b1c22, both factor-free). The
// upper's base is linear (.0110 .0180 .058), fillT .030, fillCol #3a4170, no cut (capybara.js).
// The shade-filled bases are saved once at init (userData.t74), the same pattern as the t73 bases;
// S12 and S15 carry a step inside the shot. out/t74/measure.py replays the gate's dots()/pct()/lab()
// on the 19 cloth frames for fast iteration; the upper medians to reach: S07 97 109 148,
// S08 76 80 130, S10 61 63 109, S15 55 68 111.
const T74_BOOT_F = {
  S04: [0.88, 0.90, 0.80], S05: [0.55, 0.45, 0.65], S06: [0.68, 0.92, 0.86],
  S07: [2.4, 1.9, 1.25], S08: [2.1, 1.85, 1.15], S09: [2.1, 1.6, 0.85],
  S10: [1.52, 1.35, 0.95], S11: [0.85, 1.05, 0.85],
  S13: [1.15, 1.10, 0.70], S14: [1.55, 1.65, 1.10],
};
// T95c: the thin pale line round the sole - scenes 3, 8 and 9, scene 10 except f330 to f345,
// scene 12 before f418, scenes 14 and 15 up to f508; not in scene 13 (elsewhere its colour and
// fill go x 0.06 as before)
function t74LineOn(id, tf) {
  if (id === "S03" || id === "S08" || id === "S09" || id === "S14") return true;
  if (id === "S10") return !(tf >= 330 && tf <= 345);
  if (id === "S12") return tf < 418;
  if (id === "S15") return tf <= 508;
  return false;
}
// T95c: the white toe's windows and the white ankle pad's (the pad also in f393 to f417)
function t95cCapOn(tf) {
  return (tf >= 340 && tf <= 343) || (tf >= 346 && tf <= 348) || (tf >= 418 && tf <= 454) || (tf >= 464 && tf <= 508);
}
function t95cAnkleOn(tf) {
  return t95cCapOn(tf) || (tf >= 393 && tf <= 417);
}
function t74BootF(id, tf) {
  // T77c: the two in-shot steps are part of the table again
  if (id === "S12") return tf >= 418 ? [1.70, 1.38, 0.95] : [0.70, 0.76, 0.58];
  if (id === "S15") return tf > 508 ? [0.60, 0.42, 0.62] : [1.45, 1.40, 0.90];
  return T74_BOOT_F[id] || T74_ONE3;
}
// T74 PART 1 / T95c: the shaft's height by frame - .55 in the big jump and from far away
// (346-360, 418-454), 1 in 361-413, .78 in all other frames from f50 on
function t74ShaftK(tf) {
  if (tf >= 346 && tf <= 360) return 0.55;
  if (tf >= 361 && tf <= 413) return 1;
  if (tf >= 418 && tf <= 454) return 0.55;
  return 0.78;
}
// PART 5: the painted brow shade's strength, indexed by shot (a single value holds across the
// shot, interior keys ramp within it)
const T73_BROW = {
  S01: [[0, 0.93]], S02: [[0, 1]], S03: [[0, 0.50]], S04: [[0, 0.48]], S05: [[0, 1]],
  S06: [[135, 0.62], [162, 0.50]],
  S07: [[170, 0.45], [204, 0.65]],
  S08: [[0, 0.68]],
  S09: [[240, 0.70], [249, 0.62], [262, 0.97]],
  S10: [[273, 0.50], [291, 0.36], [309, 0.62], [330, 0.68], [345, 0.42]],
  S11: [[0, 0.30]],
  S12: [[393, 0.35], [450, 0.93]],
  S13: [[0, 0.83]], S14: [[0, 0.93]],
  S15: [[488, 0.30], [495, 0.32], [501, 0.82], [507, 0.95], [510, 0.80]],
};
// PART 6: the goggle glow tube's [frame, k, c, g] - k the strength, c the share of cyan, g the
// share of green
const T73_GOG = [
  [0, 0.015, 0, 0], [60, 0.03, 0, 0], [90, 0.02, 0, 0], [145, 0.04, 0, 0], [162, 0.03, 0, 0],
  [205, 0.03, 0, 0], [222, 0.14, 0.35, 0], [239, 0.12, 0.25, 0], [262, 0.07, 0.10, 0],
  [330, 0.10, 0.20, 0], [342, 0.14, 0.40, 0], [348, 0.20, 0.60, 0], [354, 0.45, 0.90, 0],
  [360, 0.60, 1, 0], [361, 0.10, 0.30, 0], [392, 0.10, 0.30, 0], [440, 0.08, 0.20, 0],
  [446, 0.25, 0.80, 0.7], [450, 0.55, 1, 1], [463, 0.62, 1, 1], [471, 0.55, 1, 0.6],
  [477, 0.35, 0.90, 0.2], [483, 0.22, 0.60, 0], [488, 0.22, 0.60, 0], [495, 0.30, 0.70, 0],
  [498, 0.55, 0.95, 0], [506, 0.70, 0.90, 0], [525, 0.70, 0.90, 0],
];
// PART 6: the goggle light's share on the hood's roll. T95b item 12: the scene-14 teal is too
// strong - it falls away faster: f463 1, f464 .45, f470 .30, f476 0, f488 0
const T73_ROLL = [[440, 0], [446, 0.35], [450, 0.70], [454, 1], [463, 1], [464, 0.45], [470, 0.30], [476, 0], [488, 0]];
// PART 7: the ears' and tuft's darkening share (red x k^.8, green and blue x k, linear light)
const T73_EAR = [
  [0, 0.8], [211, 0.8], [212, 0.45], [239, 0.45], [240, 0.32], [272, 0.32], [273, 0.80],
  [300, 0.80], [315, 0.60], [330, 0.52], [342, 0.90], [360, 0.90], [361, 0.75], [399, 0.75],
  [414, 0.45], [444, 0.38], [450, 0.24], [463, 0.24], [464, 0.32], [471, 0.32], [477, 0.48],
  [487, 0.62], [488, 0.70], [498, 0.36], [504, 0.26], [525, 0.26],
];
const _t73o = [0, 0, 0, 0];
// the interpolated row of a key table at frame f (values of every column but the frame), clamped
function t73Row(keys, f) {
  const n = keys.length;
  if (f <= keys[0][0] || n === 1) { const K = keys[0]; for (let j = 1; j < K.length; j++) _t73o[j] = K[j]; return _t73o; }
  if (f >= keys[n - 1][0]) { const K = keys[n - 1]; for (let j = 1; j < K.length; j++) _t73o[j] = K[j]; return _t73o; }
  let i = 0;
  while (i < n - 2 && f > keys[i + 1][0]) i++;
  const A = keys[i], B = keys[i + 1];
  const w = (f - A[0]) / (B[0] - A[0]);
  for (let j = 1; j < A.length; j++) _t73o[j] = A[j] + (B[j] - A[j]) * w;
  return _t73o;
}

// T05: per-shot light. Every frame the rig is written from mod.light (or the defaults in
// scene.js), so nothing leaks from one shot to the next; mod.sky feeds the dome (src/sky.js).
function applyLight(mod, tf0 = 0) {
  const L = mod.light || {};
  // T15r2: sunPos/sunInt may be tracks (the S16 climb raises the sun only past the furrow
  // gate's last frame, so the 554->555 join carries no shadow pop)
  const sp = L.sunPos, si = L.sunInt;
  // T15r2 s169: the shade-rig levels take tracks like the sun's (the S16 climb ramps them down
  // with the sun past the furrow window; S17 holds the map's darker shade)
  const tr = (v, d) => (v === undefined ? d : typeof v === "function" ? v(tf0) : v);
  sun.color.set(L.sunColor || "#ffe2c0");
  sun.intensity = tr(si, 6.7);
  sun.position.set(...(sp === undefined ? [-6, 2.2, 3.5] : typeof sp === "function" ? sp(tf0) : sp));
  sky.color.set(L.skyColor || "#8fb0e0");
  sky.intensity = tr(L.skyInt, 0.8);
  // film.js re-derives the sky-light wobble base from sky.position on every drawing, so the
  // base direction has to be reset here like the sun's or it drifts with the previous shot
  sky.position.set(...(L.skyPos || [2.5, 9, -2]));
  hemi.color.set(L.hemiColor || "#9fb4d4");
  hemi.groundColor.set(L.hemiGround || "#8f9bb7");
  hemi.intensity = tr(L.hemiInt, 0.95);
  fill.color.set(L.fillColor || "#b0c4e0");
  fill.intensity = tr(L.fillInt, 0.5);
  // T15n2 s159: the fill direction per shot too - S02 needs it front-left (the jacket's
  // camera-facing side had no light with the default behind-right position)
  fill.position.set(...(L.fillPos || [5, 3, -2]));
  amb.color.set(L.ambColor || "#cfd8e8");
  amb.intensity = tr(L.ambInt, 0.18);
  // T15d: the warm rim light of a shot (S02's sunset): on its own layer, so it touches the
  // rider and nothing else - the snow keeps its own light
  rim.color.set(L.rimColor || "#ff8a5e");
  rim.intensity = L.rimInt ?? 0;
  if (L.rimPos) rim.position.set(...L.rimPos);
  // T15n2 s159: S02's jacket camera face is albedo-limited (#242955 carries almost no red, the
  // fill cannot lift it; the original reads #1a1953-#4c4561 there). A small emissive on
  // the jacket only in S02 adds the missing light without touching the cloth gate's other 17 frames.
  // T29: it was #4a3644 (warm mauve) and rendered the jacket #2b0f3f vs the original's #23215b
  // (12 apart, limit 7): the warm emissive pushed R over G. The original is ONE navy for hood,
  // sleeves and jacket; the fix is an emissive that lands the render on that navy. Pure #23215b
  // @0.42 was too dark/blue (#06015d, 24.7 apart); five measured render points fitted per-channel
  // gains, and #34394e @ 0.45 (a desaturated navy, R~G, moderate B) renders f39 #15164b (6.1)
  // and f49 #1a1b54 (1.2) - both inside the 7, and the 19-frame jacket median 7.5 -> 6.8.
  if (mod.id === "S02") {
    // T73 PART 8: S02 stays as it was before the cloth rebuild - the jacket's base moved to
    // #1c2156, so the special case sets its colour explicitly (decisions s347) and keeps the
    // reflections at 1; the hood, the neck tube and the roll (one cloth, the roll a clone of the
    // hood's) take the tone the jacket already has in this shot
    rider.jacketMat.color.set("#242955");
    rider.jacketMat.emissive.set("#34394e");
    rider.jacketMat.emissiveIntensity = 0.45;
    rider.jacketMat.specularIntensity = 1;
    for (const m of [rider.hoodMat, rider.neckMat, rider.hoodRollMat]) {
      if (!m.userData.t33Base) m.userData.t33Base = { color: m.color.clone(), emissive: m.emissive.clone() };
      m.color.set("#242955");
      m.emissive.set("#34394e");
      m.emissiveIntensity = 0.45;
      m.specularIntensity = 1;
    }
  } else {
    // T73 PART 8: the per-shot factor on colour AND fill of the jacket, the hood, the roll (with
    // the hood) and the neck tube, from the shade-filled bases saved at init; the factor-1 shots
    // reproduce the t15n2 s161 / T33 restore exactly (fillEm at intensity 1)
    const f = T73_F[mod.id] || T73_ONE;
    const cloth = (m, fac) => {
      const b = m.userData.t73;
      if (!b) return;
      m.color.copy(b.color).multiplyScalar(fac);
      if (b.fillEm) m.emissive.copy(b.fillEm).multiplyScalar(fac);
      m.emissiveIntensity = 1;
      m.specularIntensity = 0.3;
    };
    cloth(rider.jacketMat, f[0]);
    cloth(rider.hoodMat, f[1]);
    cloth(rider.hoodRollMat, f[1]);
    cloth(rider.neckMat, f[2]);
  }
  // T95b item 7: the cloth of jacket and hood shines softly at its edges like fleece - sheen 1,
  // sheen roughness .38, sheen colour .050 .038 .058 (linear light). Gated at frame 50: the hood
  // of frames 0-49 (visible in f10/f20) must not change
  for (const m of [rider.jacketMat, rider.hoodMat, rider.hoodRollMat]) {
    m.sheen = tf0 >= 50 - 1e-6 ? 1 : 0;
    m.sheenRoughness = 0.38;
    m.sheenColor.setRGB(0.050, 0.038, 0.058);
  }
  // T05: the original's snow reads different bright in different shots (keys.json snowLit runs
  // from 185 in S13 to 229 in S16), so each shot may scale the snow albedo
  // T15r2 s169: the map's snow reads rose where the world's reads neutral (the original's own
  // map snow is #d8cccc); mod.snowTint tints the field per shot, mod.snow still scales it
  // T39: the map snow tint may be a track (S16 ramps rgb(217 213 211) to #d8cccc over 16 frames)
  const st = mod.snowTint;
  ground.material.color.set(typeof st === "function" ? st(tf0) : (st || SNOW_COLOR)).multiplyScalar(mod.snow ?? 1);
  // T39: the end of the world of S16 - until f536 the snow stops at z 6.0 and the sky begins
  // right behind the trees; everywhere else the whole disc is drawn
  groundCut.value = mod.id === "S16" && tf0 <= 536 ? 6.0 : -1e9;
  // T30: the rings' clone follows the ground's colour every shot
  if (ringMat) ringMat.color.copy(ground.material.color);
  // T37: the gate-post mounds wear a clone of the ground's material too
  if (moundMat) moundMat.color.copy(ground.material.color);
  // T99i item 2a: the track strip's clone followed the snow's colour once, when it was built,
  // while the ground's colour is set anew for every scene - 7 percent too light in scene 12 while
  // the ring and the mound follow it here. It follows in every frame now, and keeps the ground's
  // map (the large warm/cool patches) with it
  if (trackBand) {
    trackBand.mesh.material.color.copy(ground.material.color);
    trackBand.mesh.material.map = ground.material.map;
  }
  // T37: the shadow strengths per shot - the brown stain of the jumps (f169, f512) is the sky
  // light's shadow where its blue is missing, so S01-S15 keep it at 0; S16/S17 keep 1 until T38
  // T78 PART 2: S09's ground takes no shadow from the sun at all (the original's shade falls
  // flat to the right there, ours would fall away from us); the shot's shade ovals replace it
  sun.shadow.intensity = mod.id === "S09" ? 0 : tr(L.sunShadow, 0.5);
  sky.shadow.intensity = L.skyShadow ?? 1;
  // T37: the lumps and the glints of this shot
  snowFx.lump.value = LUMP[mod.id] ?? 0;
  snowFx.glint.value = GLINT[mod.id] ?? 0;
  // T99r item 1: the snow's brightness lift - this shot's pair
  snowFx.snowLow.value.set(...(SNOW_BRIGHT[mod.id] ?? SNOW_BRIGHT.other).low);
  snowFx.snowHigh.value.set(...(SNOW_BRIGHT[mod.id] ?? SNOW_BRIGHT.other).high);
  // T78 PART 1: the skin - the shot's K and six strengths go to the ground shader, and the
  // normal map's lumps go off with the grain and the lumps (S01, S02, S16, S17 keep them)
  {
    const sk = SKIN[mod.id];
    if (sk) {
      snowFx.skinOn.value = 1;
      snowFx.skinK.value = sk.K;
      const A = sk.A2 && tf0 >= sk.swap ? sk.A2 : sk.A;
      for (let i = 0; i < 6; i++) snowFx.skinA.value[i] = A[i];
      // T96b: S11's skin is clumpy, not combed
      snowFx.skinComb.value = sk.comb ?? 1;
      snowFx.skinClump.value = sk.clump ?? 0;
      ground.material.normalScale.set(0, 0);
    } else {
      snowFx.skinOn.value = 0;
      snowFx.skinComb.value = 1;
      snowFx.skinClump.value = 0;
      ground.material.normalScale.set(0.55, 0.55);
    }
  }
  // T18e: the map snow's bumps and faint wave only in S16 and S17
  snowFx.bumpAmt.value = mod.id === "S16" || mod.id === "S17" ? 1 : 0;
  // T67: the dug-up snow and the mottling only in S16 and S17
  snowFx.mapSnow.value = mod.id === "S16" || mod.id === "S17" ? 1 : 0;
  // T37: the picture-space colour field: this shot's texture and the two keys around tf0
  const fld = SNOW_FIELD[mod.id];
  if (fld) {
    snowFx.fieldTex.value = fieldTex.get(mod.id);
    snowFx.fieldAmt.value = 1;
    snowFx.fieldH.value = 15 * fld.frames.length;
    const fr = fld.frames;
    let k = 0;
    while (k < fr.length - 2 && tf0 >= fr[k + 1]) k++;
    const span = fr[k + 1] - fr[k];
    snowFx.keyA.value = k;
    snowFx.keyB.value = k + 1;
    snowFx.keyW.value = span > 0 ? clamp((tf0 - fr[k]) / span, 0, 1) : 0;
  } else {
    snowFx.fieldAmt.value = 0;
  }
  skyDome.setShot(mod, tf0); // T18c: the sky may track its warm horizon glow over the shot
  // T15n: the shot's soft shade patches; T33: per-shot colour; T51: mod.shadeFrame is one oval
  // written every frame (S15's shadow turns and moves with the jump)
  setShade(mod.id, mod.shadeCol, typeof mod.shadeFrame === "function" ? mod.shadeFrame(tf0) : null);
  s15snow.update(tf0, ground.material.color);
}

// T05: the blue shadow bands of trees outside the picture. mod.shade lists low stand-in firs
// placed just outside the frame of the shot; they are never seen, but their shadows cross the
// snow as the soft blue bands of the original (the sun wobble in film.js gives them soft edges).
const shadeCache = new Map();
function shadeGroup(mod) {
  if (shadeCache.has(mod.id)) return shadeCache.get(mod.id);
  const g = new THREE.Group();
  for (const s of mod.shade || []) {
    const h = s.h ?? 2.6, r = s.r ?? 1.5;
    // s.box: a long low wall of firs outside the picture (scale it along its own x): its shadow
    // is a clean wide band across the snow, the blue band of the original
    const m = new THREE.Mesh(
      s.box ? new THREE.BoxGeometry(1, 1, 1) : new THREE.ConeGeometry(r, h, 8),
      new THREE.MeshStandardMaterial({ color: "#2c4a3e", roughness: 1, userData: { nofill: true } })
    );
    if (s.box) {
      m.scale.set(s.w ?? 20, h, 0.6);
      m.position.set(s.p[0], h / 2 - 0.2, s.p[1]);
    } else {
      m.position.set(s.p[0], h / 2 - 0.2, s.p[1]);
      if (s.w) m.scale.x = (s.w / 2) / r; // a wall of firs: the band it casts is as wide as w
    }
    if (s.yaw) m.rotation.y = s.yaw;
    m.castShadow = true;
    m.receiveShadow = false;
    m.userData.f = s.f; // frame window: outside it the caster is hidden and casts no shadow
    g.add(m);
  }
  scene.add(g);
  shadeCache.set(mod.id, g);
  return g;
}

// T05: shade casters with a frame window are switched off outside it (a hidden mesh casts no
// shadow, which is what the window wants: the band appears when the camera dives into it)
function shadeWindow(mod, tf0) {
  const g = shadeGroup(mod);
  for (const m of g.children) {
    const f = m.userData.f;
    m.visible = !f || (tf0 >= f[0] && tf0 <= f[1]);
  }
}

// ---- the cast: one rider rig and one group per thing; shots switch visibility and places
const rider = makeCapybara();
scene.add(rider.root);
// T10b: the rider's rest scale (the rig is built at 1.15); the ground trick multiplies it
const RIDER_BASE = rider.root.scale.x;
const DOWN = new THREE.Vector3(0, -1, 0);
const _v = new THREE.Vector3(), _d = new THREE.Vector3();
// T15g1: CROUCH_DROP comes from capybara.js (shared with the offline fitters)
// T10b ground: the three jumps of the clip (tools/film.mjs); outside them the board lies on the
// snow, inside them it keeps the height its own track gives it
const JUMP_FRAMES = [[167, 184], [346, 360], [503, 516]];
// T77b (PART 2 of T77): the board's shade that ties it to the snow - per shot a table of
// [frame, strength and reach (px) of the dark one, strength and reach of the pink one]; straight
// lines between the entries of a shot, nothing outside them. The dark shade multiplies the snow
// by (.15 .07 .18), the pink one (light coming through and off the board) by (1 .72 .76); both
// x (1 - height/.10), at least 0, while the board is in the air (src/scene.js draws them)
// T77b: the touch gate anchors on the lowest lab-red pixel and measures the snow 7-10% of the
// board's box below it (tcDark) and beside its ends (tcMat). The task table's single reach per
// component could not fit the original, whose shade is a dark core of ~4-6 px plus a MAUVE BAND
// whose depth swings per frame with the pose (measured under the edge: 2 px at f501, 34 at f158,
// 76 at f374, 90 at f354 - out/t77/band.py medians L below the lowest lab-red pixel of the
// ORIGINAL). So the dark reach stays tight (4 + 3% of the board's own pixel size, the gate's n) and
// the pink reach reads BAND_REACH, interpolated like the strengths and capped at 30% of n. The
// shader (src/scene.js) fades each over its last 65% (a plateau, not a gradient).
const BAND_REACH = {
  // T99j item 2: S01 gets its rows from -1 to 32 so no half frame at the scene's ends is
  // left without shade; S02's old rows go (the pale band with the white dots was the gap)
  S01: [[-1, 18, 0.6], [9, 16, 0.6], [21, 26, 0.9], [32, 38, 1]],
  S02: [[32, 30, 0], [49, 30, 0]],
  S03: [[51, 5, 1], [60, 82, 1], [62, 52, 1], [66, 6, 1], [72, 4, 1], [76, 7, 1], [77, 7, 1]],
  S04: [[78, 18, .7], [84, 12, .7], [90, 8, .5], [102, 4, .86], [104, 4, .8], [108, 8, .86], [114, 3, .52], [118, 2, 0], [119, 2, 0]],
  S06: [[144, 47, 1], [150, 38, 1], [156, 41, 1], [158, 34, 1], [162, 29, 1], [169, 7, .85]],
  S07: [[170, 64, 1], [174, 2, 0], [180, 2, 0], [192, 2, 0], [198, 2, 0], [204, 17, 1], [206, 24, .7], [211, 26, .7]],
  S08: [[212, 18, 1], [222, 3, .52], [231, 5, .84], [236, 10, .81], [239, 2, 0]],
  S09: [[240, 2, 0], [249, 5, .99], [258, 2, 0], [264, 3, .09]],
  S10: [[273, 51, 1], [282, 9, 1], [291, 18, 1], [300, 20, 1], [306, 6, 1], [309, 8, 1], [315, 29, 1], [321, 20, 1], [327, 13, 1], [332, 7, 1], [333, 6, .6], [339, 20, .8], [342, 12, .9], [345, 13, 1], [348, 3, .3], [351, 5, 1], [354, 90, 1], [357, 53, 1], [360, 3, .33]],
  S11: [[361, 9, 1], [372, 78, 1], [374, 76, 1], [384, 56, 1], [392, 34, 1]],
  S12: [[393, 6, 1], [399, 31, 1], [405, 9, 1], [414, 6, 1], [426, 6, 0.5], [436, 16, 0.5], [444, 30, 0.45], [450, 38, 0.45], [454, 42, 0.45]],
  S13: [[455, 24, 0.9], [459, 24, 0.9], [462, 24, 1], [463, 27, 1]],
  S14: [[464, 21, 1], [471, 4, .85], [477, 2, 0], [480, 4, .77], [483, 3, .45], [487, 2, 0]],
  S15: [[488, 3, .67], [492, 15, 1], [498, 7, 1], [501, 7, 1], [504, 67, 1], [507, 2, 0], [510, 2, 0], [513, 2, 0], [516, 3, .41]],
};
const BOARD_SHADE = {
  // T99j item 2: S01's shade from -1 to 32, S02's rows replaced (the dark line starts at the
  // board's edge with no light gap), S04's first four rows re-measured
  S01: [[-1, 0.90, 8, 0.60, 18], [9, 0.95, 8, 0.60, 16], [21, 1, 8, 0.90, 26], [32, 1, 8, 1, 38]],
  S02: [[32, 0.90, 8, 0, 30], [49, 0.90, 8, 0, 30]],
  S03: [[51, .38, 23, .44, 20], [54, .30, 31, .54, 20], [60, .24, 46, .13, 27], [66, .57, 43, .40, 45], [72, .87, 62, .53, 45], [77, 1, 62, .93, 45]],
  S04: [[78, 0.75, 48, 0.60, 43], [81, 0.80, 41, 0.60, 39], [87, 0.75, 11, 0.40, 32], [93, 0.65, 9, 0.30, 46], [99, .69, 14, .26, 52], [105, .46, 17, .83, 38], [111, .36, 33, .80, 40], [117, .46, 20, .80, 37], [119, .68, 12, .80, 41]],
  S05: [[120, 0, 20, 0, 30], [123, 0, 20, 0, 30], [129, 0, 20, .34, 32], [134, 0, 20, .75, 32]],
  S06: [[135, .01, 20, .09, 59], [138, .06, 62, .38, 54], [144, .38, 56, .95, 25], [150, .89, 61, .81, 54], [156, .98, 62, .98, 59], [162, .89, 48, .89, 39], [166.9, .96, 37, .96, 34]],
  S07: [[186, .03, 26, .12, 60], [189, .13, 27, .45, 60], [195, .16, 30, .82, 48], [201, .76, 14, .81, 23], [207, .91, 31, .91, 42], [211, .82, 38, .82, 56]],
  S08: [[212, .67, 37, .39, 60], [215, .64, 49, .31, 60], [221, .50, 48, .56, 60], [227, .28, 13, .99, 60], [233, .20, 40, 1, 60], [239, .13, 56, 1, 60]],
  S09: [[240, .06, 8, .82, 23], [243, .22, 10, .89, 31], [249, .45, 35, .99, 23], [255, .35, 52, .51, 21], [261, .40, 10, .19, 54], [267, .42, 8, .36, 58]],
  S10: [[273, .50, 59, .60, 20], [276, .51, 51, .60, 21], [282, .80, 45, .76, 51], [288, .99, 62, .70, 58], [294, .91, 62, .81, 32], [300, .94, 51, .61, 23], [306, .81, 16, .20, 32], [312, .64, 17, 0, 30], [318, .61, 36, 0, 30], [324, .59, 47, .26, 60], [330, .51, 29, .95, 60], [336, .92, 29, .86, 60], [342, .98, 22, .95, 54], [344, 1, 20, .99, 50], [360, 1, 20, .99, 50]],
  S11: [[361, .32, 30, .81, 60], [364, .40, 23, .83, 60], [370, .72, 40, .40, 60], [376, .63, 62, 0, 30], [382, .44, 56, .10, 20], [388, .34, 56, .48, 20], [392, .30, 62, .78, 20]],
  S12: [[393, .60, 14, .40, 20], [399, .60, 9, .40, 14], [411, .60, 6, .40, 10], [429, .60, 6, .40, 10], [438, .50, 10, .45, 16], [447, .40, 41, .8, 60], [450, .40, 44, .8, 60], [454, .40, 49, .8, 60]],
  S13: [[455, .34, 62, 1, 60], [458, .27, 62, 1, 60], [463, .29, 62, 1, 60]],
  S14: [[464, .40, 44, 1, 59], [467, .44, 29, 1, 53], [473, .45, 13, .75, 27], [479, .48, 8, .25, 53], [485, .57, 8, .06, 60], [487, .59, 8, .02, 60]],
  S15: [[488, .93, 47, 1, 56], [491, .97, 29, .98, 49], [497, .92, 50, .31, 59], [503, .58, 44, .56, 60], [504, .52, 49, .51, 60]],
};
// the four numbers of this frame, straight between the entries of its shot, nothing outside
function boardShadeAt(id, tf) {
  const T = BOARD_SHADE[id];
  if (!T || tf < T[0][0] || tf > T[T.length - 1][0]) return null;
  if (T.length === 1) return T[0].slice(1);
  let k = 0;
  while (k + 1 < T.length - 1 && tf > T[k + 1][0]) k++;
  const a = T[k], b = T[k + 1];
  if (a[0] === b[0]) return a.slice(1);
  const w = (tf - a[0]) / (b[0] - a[0]);
  return [1, 2, 3, 4].map(i => a[i] + (b[i] - a[i]) * w);
}
// [depth, strength] of the measured mauve band of this frame, straight between the entries of
// its shot, null outside them (S05's board is too far away to measure and to draw)
function bandAt(id, tf) {
  const T = BAND_REACH[id];
  if (!T || tf < T[0][0] || tf > T[T.length - 1][0]) return null;
  if (T.length === 1) return [T[0][1], T[0][2]];
  let k = 0;
  while (k + 1 < T.length - 1 && tf > T[k + 1][0]) k++;
  const a = T[k], b = T[k + 1];
  if (a[0] === b[0]) return [a[1], a[2]];
  const w = (tf - a[0]) / (b[0] - a[0]);
  return [a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w];
}
// T78 PART 2: the shot's soft shade ovals - the wide soft patches of the original's snow, where
// ours had thin blue stripes. Each window covers frames f0-f1 and holds its ovals; an oval
// marked w lies fixed in the world (x z angle length width strength, metres and degrees on the
// snow plane); one marked b goes with the board (dx dz ... and the dx dz at the window's last
// frame, straight between the two, added to the board's own place). Where two windows of a shot
// overlap, one fades out while the other fades in. Shots without a window here keep the shade
// they have (S01/S02 s0102bg.js, S15 its shadeFrame, S12 its powder). S09's ground takes no
// shadow from the sun (applyLight); its stocking's and the bell's ovals are added below while
// the thing is seen (all its numbers x the thing's size).
const T78_OVALS = {
  S03: [
    { f0: 50, f1: 60, o: [["w", 0.39, -6.15, -77, 1.27, 0.56, 0.7], ["w", -1.04, -12.57, 1, 0.25, 3, 0.65], ["w", 0.43, -5.83, -42, 0.63, 0.24, 0.8], ["w", -0.33, -9.13, 55, 1.97, 0.84, 0.51], ["b", 1.34, -0.8, -59, 2.27, 0.67, 0.68, 0.28, -0.06]] },
    { f0: 58, f1: 77, o: [["w", -1.81, 0.95, -55, 4.2, 1.19, 0.8], ["w", 0.49, -6.97, -53, 2.34, 1.16, 0.56], ["w", 0.22, -6.05, 25, 0.92, 0.65, 0.64], ["b", 0.4, 0.2, 1, 0.26, 1.04, 0.8, 0.21, -0.2], ["b", 0.37, -0.55, -56, 1.59, 0.7, 0.8, 0.81, -1.91], ["b", -1.95, 5.79, -31, 2.06, 0.46, 0.8, -1.68, 3.76]] },
  ],
  S04: [
    { f0: 78, f1: 94, o: [["b", 3.85, 0.71, 17, 4.23, 0.59, 0.77, 2.7, 0.82], ["b", 10.46, 1.84, 2, 5.67, 0.14, 0.31, 0.69, 2.69], ["b", -4.81, 2.1, 15, 1.11, 0.55, 0.8, 0.7, 2.33], ["b", 0.42, -0.17, -53, 1.31, 0.52, 0.44, -0.13, -2.04], ["b", 3.48, -3.02, -8, 2.46, 0.34, 0.78, 0.21, -2.61], ["b", 0.77, -0.63, -12, 0.39, 0.23, 0.51, 1.23, -0.39]] },
    { f0: 92, f1: 106, o: [["w", -4.46, -0.76, -34, 6.27, 0.8, 0.3], ["w", 1.36, -8.61, -76, 2.27, 0.78, 0.4], ["b", -7.37, -2.08, 47, 5.05, 0.63, 0.8, 1.25, 7.1], ["b", -2.02, 4.05, 25, 1.64, 0.55, 0.79, -0.16, 4.44], ["b", -1, 2.12, 12, 5.58, 0.55, 0.56, -7.89, 0.58], ["b", -0.92, 6.61, -7, 0.7, 0.38, 0.36, 1.39, 4.37]] },
    { f0: 102, f1: 119, o: [["w", -1.05, -1.25, 18, 1.55, 0.62, 0.74], ["w", -1.54, -2.69, -9, 1.33, 0.77, 0.73], ["b", -0.48, 4.61, 14, 2.07, 0.69, 0.6, -0.66, 3.75], ["b", 0.42, 6.08, 12, 0.55, 0.5, 0.66, 0.4, 5.97], ["b", 2.81, -0.33, 10, 3.54, 1.11, 0.63, 3.15, -0.51], ["b", -0.02, 5.74, 0, 0.61, 0.26, 0.59, 0.3, 5.25]] },
  ],
  S05: [
    { f0: 120, f1: 134, o: [["w", -1.13, -10.15, -2, 1.11, 0.14, 0.39], ["b", 0.54, -0.02, -26, 0.27, 0.57, 0.72, 0.34, 1.5], ["b", -0.54, -0.36, 52, 1.16, 0.14, 0.13, -0.44, -0.33], ["b", 0.29, -3.56, 44, 1.36, 0.81, 0.63, 4.55, -4.93]] },
  ],
  S06: [
    { f0: 135, f1: 158, o: [["w", 0.65, -5.17, -30, 1.27, 0.95, 0.65], ["w", 0.45, -4.66, -1, 0.68, 0.57, 0.8], ["b", 0.3, -0.26, -57, 1.35, 0.52, 0.75, 0.6, -0.57], ["b", 0.21, -0.95, -4, 0.33, 2.22, 0.36, 0.51, -2.9], ["b", 0.74, 0.63, -87, 0.42, 0.26, 0.72, 0.02, 0.37]] },
    { f0: 154, f1: 169, o: [["w", -2.04, -2.7, 75, 5.82, 1.83, 0.08], ["b", 1.75, -1.19, -24, 3.42, 1.07, 0.8, 4, -0.66], ["b", -0.31, -8.24, -6, 0.4, 2.54, 0.4, -0.61, 1.3], ["b", 0.14, 0.51, -6, 0.27, 0.17, 0.75, -0.14, 0.32], ["b", 0.06, 0.2, 78, 0.37, 0.24, 0.08, -0.11, 0.9]] },
  ],
  S07: [
    { f0: 178, f1: 189, o: [["w", 0.75, -8.21, -68, 1.72, 0.88, 0.58], ["w", -1.52, -0.97, -64, 2.43, 1.48, 0.24], ["b", -1.31, 4.85, -43, 1.37, 0.69, 0.71, 2, -2.13], ["b", 4.09, 1.87, -27, 1.85, 0.9, 0.72, 1.07, 1.71], ["b", 5.09, 9.01, -65, 7, 2.93, 0.13, 0.33, 8.37], ["b", -4.56, 3.45, -22, 1.91, 0.4, 0.5, 6.2, -0.7]] },
    { f0: 186, f1: 211, o: [["w", 0.11, -0.08, -11, 6.39, 2.66, 0.72], ["w", 1.05, -6.44, -63, 1.23, 0.39, 0.62], ["b", 5.74, 6.48, 11, 4.72, 3, 0.58, 2.5, 4.54], ["b", -0.86, 7.06, 7, 5.61, 1.38, 0.8, 2.94, 4.04], ["b", 0.89, -0.84, -66, 1.44, 0.93, 0.59, 1.19, -1.09], ["b", 0.97, 1.93, -33, 1.52, 0.69, 0.76, 6.85, -1.47]] },
  ],
  S08: [
    { f0: 212, f1: 239, o: [["w", 0.85, -6.33, 33, 0.43, 1.04, 0.8], ["b", 1.25, -0.95, -11, 1.64, 0.87, 0.77, 1.25, -1.05], ["b", -2.98, 6.16, -41, 5.84, 1.86, 0.49, -3.07, 5.44], ["b", 1.2, -3.03, -52, 2.18, 0.42, 0.38, 1.17, -3.42], ["b", 0.15, -0.09, -79, 0.96, 0.14, 0.38, 0.45, -0.07]] },
  ],
  S09: [
    { f0: 240, f1: 251, o: [["w", -1.34, 8.54, -52, 2.53, 0.86, 0.61], ["w", 1.75, 6.84, -52, 1.57, 0.36, 0.29], ["b", -0.88, 7.64, 5, 4.9, 0.93, 0.8, -1.06, 5.43], ["b", 0.98, 2.96, 12, 5.05, 1.63, 0.75, -0.44, 0.8], ["b", -2.42, 5.03, 10, 3.19, 0.97, 0.8, -3.13, 2.93], ["b", 0.99, -0.35, 45, 1.23, 0.97, 0.44, 0.97, 0.54]] },
    { f0: 249, f1: 262, o: [["w", -0.72, 7.15, 74, 1.13, 0.73, 0.76], ["b", 1.45, 6.09, 7, 7, 0.77, 0.76, -6.65, 2.56], ["b", -5.73, 5.63, -5, 7, 0.73, 0.74, -3.63, 4.29], ["b", 0.92, 1.33, 7, 5.47, 1.77, 0.72, -7.72, -2.41], ["b", 0.87, 0.28, -3, 1.24, 0.48, 0.57, 0.53, -0.21], ["b", -4.44, 4.29, -1, 4.92, 1.03, 0.11, 1.1, 4.25]] },
    { f0: 260, f1: 272, o: [["b", -3.07, 4.38, -8, 5.42, 0.75, 0.8, -6.82, 5.46], ["b", 0.7, -0.15, -27, 0.74, 0.41, 0.76, 1.09, -0.45], ["b", -4.53, 3.86, 11, 4.43, 0.92, 0.56, -5.3, 4.81], ["b", 0.35, -0.6, -57, 0.96, 1.39, 0.28, 0.71, 0.69], ["b", 0.34, 3.51, 0, 1.7, 0.4, 0.12, -2.71, 4.39], ["b", -3.06, 4.83, -25, 2.43, 0.49, 0.28, -2.77, 5.38]] },
  ],
  S10: [
    { f0: 273, f1: 302, o: [["w", -0.03, 5.49, 18, 1.02, 2.67, 0.08], ["w", -0.09, 2.2, -76, 0.8, 0.26, 0.16], ["w", 0.53, 6.27, -67, 2.75, 0.32, 0.16], ["b", -0.54, -0.02, 61, 1.85, 1.42, 0.54, 0.88, -1.13], ["b", 0.51, 0.7, 10, 0.38, 1, 0.62, -0.04, -0.26], ["b", -1.21, 4.75, -71, 1.15, 0.18, 0.08, -0.44, 2.85], ["b", 3.4, 3.6, -58, 2.65, 0.32, 0.55, 1.17, 2.62]] },
    { f0: 299, f1: 344, o: [["w", 0.56, 2.06, -42, 0.47, 0.95, 0.32], ["b", 5.97, 13.37, 58, 4.58, 2.71, 0.8, -3.19, 0.77], ["b", -4.08, 0.63, -34, 1.19, 3, 0.78, 1.89, 5.1], ["b", 2.88, 3.41, 47, 4.51, 0.54, 0.8, 3.29, 1.96], ["b", 0.8, 0.37, -31, 0.52, 0.88, 0.55, 0.38, -0.41], ["b", 1.62, 2.65, 0, 0.95, 0.81, 0.08, 0, 2.27], ["b", 0.8, -0.5, -82, 1.04, 0.54, 0.25, 1.76, 0]] },
    { f0: 340, f1: 360, o: [["b", 0.36, -0.51, -20, 0.8, 0.66, 0.66, 2.52, -0.51], ["b", -1.62, 3.63, -50, 3.32, 1.9, 0.39, -1.16, 5.71], ["b", -0.64, -2.72, -73, 0.84, 0.61, 0.13, -0.71, -0.85], ["b", 0.81, -1.1, -74, 0.6, 0.3, 0.33, 1.53, -1.51]] },
  ],
  S11: [
    { f0: 361, f1: 392, o: [["w", -0.32, 0.07, 4, 0.56, 0.17, 0.35], ["w", -0.76, -0.08, 2, 0.19, 0.45, 0.32], ["b", 1.34, 1.63, -25, 1.84, 0.71, 0.78, 0.08, -0.01], ["b", 0.39, -2.2, 90, 1.24, 0.3, 0.65, 0.64, -1.88], ["b", 1.17, 0.22, 40, 0.86, 1.2, 0.8, 0.23, 0.36], ["b", 0.67, 1.87, 59, 1.05, 0.64, 0.8, -1.06, -0.01]] },
  ],
  S13: [
    { f0: 455, f1: 463, o: [["w", -1.34, -21.01, 83, 6.23, 1.82, 0.38], ["w", -3.6, -14.7, 10, 4.47, 3, 0.77], ["w", -3.38, -25.49, -15, 7, 3, 0.7], ["w", -2.72, -17.73, 72, 2.88, 1.34, 0.56], ["b", 0.53, 0.92, -62, 3.26, 1.06, 0.64, 0.66, -0.5]] },
  ],
  S14: [
    { f0: 464, f1: 487, o: [["w", -3.8, -19.22, -83, 6.15, 3, 0.65], ["w", -5.33, -14.02, 25, 4.84, 3, 0.59], ["b", 1.09, -0.11, 6, 1.12, 0.66, 0.77, 0.6, -0.12], ["b", -1.05, 4.85, -12, 2.86, 3, 0.29, -3.3, 9.48]] },
  ],
};
// the list of ovals of this frame (setShadeOvals' format), null for a shot without a table
function t78Ovals(mod, tf0, bx, bz) {
  const wins = T78_OVALS[mod.id];
  if (!wins) return null;
  const list = [];
  for (let i = 0; i < wins.length; i++) {
    const win = wins[i];
    if (tf0 < win.f0 || tf0 > win.f1) continue;
    // where two windows overlap, one fades out while the other fades in
    let s = 1;
    const prev = wins[i - 1], next = wins[i + 1];
    if (prev && prev.f1 > win.f0) {
      const o0 = Math.max(win.f0, prev.f0), o1 = Math.min(win.f1, prev.f1);
      if (o1 > o0) s = Math.min(s, (tf0 - o0) / (o1 - o0));
    }
    if (next && next.f0 < win.f1) {
      const o0 = Math.max(win.f0, next.f0), o1 = Math.min(win.f1, next.f1);
      if (o1 > o0) s = Math.min(s, 1 - (tf0 - o0) / (o1 - o0));
    }
    s = Math.max(0, Math.min(1, s));
    if (s <= 0) continue;
    const u = win.f1 > win.f0 ? Math.max(0, Math.min(1, (tf0 - win.f0) / (win.f1 - win.f0))) : 0;
    for (const o of win.o) {
      if (o[0] === "w") list.push([o[1], o[2], o[3], o[4], o[5], o[6] * s]);
      else if (bx !== null) list.push([bx + o[1] + (o[7] - o[1]) * u, bz + o[2] + (o[8] - o[2]) * u, o[3], o[4], o[5], o[6] * s]);
    }
  }
  // S09: the stocking's and the bell's own shade where the sun's shadow no longer falls: the
  // middle this far to the RIGHT of the thing's foot (the original's shade lies flat to the
  // right), all its numbers x the thing's size, only while the thing is seen
  if (mod.id === "S09") {
    const scl = mod.scale || {};
    for (const [name, off, L, W, st] of [["stocking", 0.95, 0.85, 0.085, 0.6], ["bell", 0.75, 0.75, 0.15, 0.4]]) {
      const raw = scl[name];
      const sz = typeof raw === "function" ? raw(tf0) : (raw ?? 1);
      if (sz <= 0.01) continue;
      const g = objects[name];
      if (!g || !g.visible) continue;
      list.push([g.position.x + off * sz, g.position.z, 0, L * sz, W * sz, st]);
    }
  }
  return list;
}
const smooth01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
// T49: the placement reads the measured table; degrees and the scratch vectors it needs
const DEG = Math.PI / 180;
const _pq = new THREE.Quaternion(), _peq = new THREE.Quaternion(), _pe = new THREE.Euler(), _pv = new THREE.Vector3(), _pv2 = new THREE.Vector3(), _pv3 = new THREE.Vector3(), _pv4 = new THREE.Vector3(), _bi2 = new THREE.Matrix4();
const _bbT = new THREE.Box3();
const _clipUp = new THREE.Vector3(), _clipP = new THREE.Vector3(); // T50: the trouser clip plane
const spareCam = new THREE.PerspectiveCamera();
// T49: the frames whose white blobs in front of the board's underside come from the board's
// MIDDLE instead of the cutting edge (the exception of the spray anchor rule)
const MID_ANCHOR = { S04: 102, S10: 333 };
// T49: where the board cuts the snow at ANOTHER frame of the shot: a spare camera where the
// shot's camera is at fk, the board placed with the row of that frame, its lowest long edge
// point, and the ray from the camera through it down to the snow (y = 0). Null where the shot
// has no rows (S16/S17).
function poseBoardEdge(mod, fk) {
  const ps = poseAt(mod.id, fk);
  if (!ps) return null;
  const cm = mod.cam;
  const p = cm.pos(fk), l = cm.look(fk);
  spareCam.fov = typeof mod.fov === "function" ? mod.fov(fk) : mod.fov;
  spareCam.aspect = W / H;
  spareCam.near = camera.near;
  spareCam.far = camera.far;
  spareCam.position.set(p[0], p[1], p[2]);
  spareCam.up.set(0, 1, 0);
  spareCam.lookAt(l[0], l[1], l[2]);
  if (cm.roll) spareCam.rotateZ(cm.roll(fk));
  spareCam.updateProjectionMatrix();
  spareCam.updateMatrixWorld(true);
  const S = RIDER_BASE * (mod.rider?.build ? mod.rider.build(fk) : 1);
  const FP = spareCam.projectionMatrix.elements[5] * (H / 2);
  const Db = (S * FP) / ps[5];
  _pe.set(ps[8] * DEG, ps[6] * DEG, ps[7] * DEG, "YZX");
  _pq.copy(spareCam.quaternion).multiply(_peq.setFromEuler(_pe));
  // the board's point at its own depth, then the root 0.03 S below it along the board's up
  _pv.set(((ps[3] - W / 2) * Db) / FP, ((H / 2 - ps[4]) * Db) / FP, -Db);
  spareCam.localToWorld(_pv);
  _pv2.set(0, 1, 0).applyQuaternion(_pq);
  _pv.addScaledVector(_pv2, -0.03 * S);
  // the two long edge midpoints at deck height; the lower one in the world
  let best = null;
  for (const z of [-0.13, 0.13]) {
    _pv3.set(0, 0.03, z).applyQuaternion(_pq).multiplyScalar(S).add(_pv);
    if (!best || _pv3.y < best.y) best = _pv3;
  }
  // the ray from the camera through it down to the snow
  _pv4.subVectors(best, spareCam.position);
  if (_pv4.y < -1e-6) {
    const t = -spareCam.position.y / _pv4.y;
    if (t > 0) return [spareCam.position.x + _pv4.x * t, 0, spareCam.position.z + _pv4.z * t];
  }
  return [best.x, best.y, best.z];
}

const factories = {
  gift: makeGift, snowman: makeSnowman, bauble: makeBauble, stocking: makeStocking,
  bell: makeBell, wreath: makeWreath, beanie: makeBeanie, house: makeHouse,
  banner2026: () => makeBanner(2026), banner2027: () => makeBanner(2027),
};
const objects = {};
for (const [name, make] of Object.entries(factories)) {
  const g = make();
  g.visible = false;
  scene.add(g);
  objects[name] = g;
}
// T18f: the share of each thing's height that lies under the snow (the sits gate wants the
// things IN the snow, not standing on it). The sink block at the end of applyShot enlarges each
// thing by 1/(1-share) about its base and lowers it by the same share of its height, so the
// visible part keeps its size while the bottom lies under y 0; place/size clamp what is under
// the snow to the snow line, so the measured boxes do not move
// T18f s216: beanie/house at the sits floor (3%) - the extra enlargement moved their alike
// cells over the line (house 9.6 vs 9.5, beanie 6.6 vs 6.5)
// T51: the 2027 gate's S15 albedos - the cloth and the posts land on (82,0,15) and (94,58,58)
// in the picture under this shot's own light (probed and tuned against reference f504/f510)
const T51_CLOTH = new THREE.Color("#1c001a");
const T51_POST = new THREE.Color("#262d3a");
const SINK_SHARE = { gift: 0.035, snowman: 0.085, bauble: 0.075, stocking: 0.045, bell: 0.03, beanie: 0.03, house: 0.03, wreath: 0.09 };
// the banner posts and the wreath's loose snow balls are drawn with their thing but are not
// part of the measured object
const extras = {};
// T15h1: the ten map things (the ones S16/S17 cast besides the rider)
const MAP_LEAN_NAMES = ["gift", "snowman", "bauble", "stocking", "bell", "wreath", "beanie", "house", "banner2026", "banner2027"];
for (const name of ["banner2026", "banner2027"]) {
  const p = makeBannerPosts();
  p.visible = false;
  scene.add(p);
  extras[name] = p;
}
{
  const p = makeWreathLoose();
  p.visible = false;
  scene.add(p);
  extras.wreath = p;
}
// T44: the background things he has already passed are scenery, not the named object of the
// shot. A table entry is the shot's NAMED object when the shot casts it (S04's gift and gate and
// S11's bell and gate - the `behind` gate measures those boxes); otherwise it is a PROP of its
// own: a second instance of the same model (S05's gift and gate, S07/S08's three, S06's gift and
// snowman, S15's gate), or one of the S15 balls, that no gate measures. Built once here, hidden,
// and the scenery block of applyShot shows and places this shot's entries every frame
const scenProps = new Map();
for (const s of SHOT_MODULES) for (const name of Object.keys(s.scenery ?? {})) {
  const key = `${s.id}|${name}`;
  if (scenProps.has(key) || (objects[name] && s.cast.includes(name))) continue;
  let g;
  if (name.startsWith("ball")) g = makeSceneryBall();
  else if (name === "banner2026") {
    g = new THREE.Group();
    g.add(makeBanner(2026));
    g.add(makeBannerPosts());
  } else g = factories[name]();
  g.visible = false;
  // T44: the props are presents and the gate, not trees or hills: the same things are NAMED in
  // S04/S06/S11 and there the stay scan skips them (they live under F.objects), and the banner's
  // posts are skipped the same way (thingPart, line below). Their windows come from the task's
  // table (0.6 frames either side of the first/last entry), so they come and go BY DESIGN; mark
  // them like the extras so the stay scan reads them as parts of things, not as scenery.
  g.traverse(m => { m.userData.thingPart = true; });
  scene.add(g);
  scenProps.set(key, g);
}
// T18f: a low, lumpy, crumbly lip of loose snow around each foot (frames 057, 141, 192, 378).
// The lip is NOT inside the measured group: place/size/sits walk every drawn mesh under
// F.objects[name], and a lip 0.06 to 0.10 wide would widen every measured box by a fifth. Each
// lip is its own group whose transform is copied from the thing every frame and lifted back to
// the snow line, since the thing itself sinks into the snow.
// T18f s218 (outside recipe, tried in a copy): ONE closed ring of snow per thing drawn with THE
// GROUND'S OWN MATERIAL, so it carries the same grain and shade and nobody sees where it ends -
// lumps read as a row of white pebbles. 96 steps round, 8 outwards; the inner edge at 0.97 of the
// foot's outline (an ellipse of the measured half widths; a superellipse of exponent 9 for the
// gift and the house); width 0.12 x (0.6 + 0.8 w1) and height 0.032 x (0.55 + 0.9 w2) at the
// (s219: the recipe's 0.14 / 0.040 trimmed a touch, the normals flattened to 30% horizontal and
// the ring shrinks past 10 m - the lit sloped band ate the contact dip (touch) and the high map
// views carried white collars the original does not have (colour f526));
// thing, falling to 0 outwards as the smoothstep f f (3 - 2 f); w1 and w2 are sums of three sine
// waves with 3, 7 and 13 bumps round the ring (weights 0.4 0.35 0.25).
// T30: the ring's vertex-colour brightness across its width - 0.12 at the inner edge, 0.42 at
// 0.16, 0.80 at 0.38, 1 from 0.65 outwards; blue a touch brighter so the thin line reads as a
// cool shadow, not a burnt edge
const ringBright = fo => {
  const pts = [[0, 0.12], [0.16, 0.42], [0.38, 0.8], [0.65, 1]];
  if (fo <= 0) return 0.12;
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, va] = pts[i], [b, vb] = pts[i + 1];
    if (fo <= b) return va + (vb - va) * (fo - a) / (b - a);
  }
  return 1;
};
const lips = {};
let ringMat = null;
let moundMat = null;
{
  // T30: the rings carry the thin dark line at the foot in their vertex colours, so they need a
  // CLONE of the ground material with vertexColors on; same onBeforeCompile (the same contact
  // spot, grain and shade uniforms), and its colour follows the ground's per shot
  ringMat = ground.material.clone();
  ringMat.onBeforeCompile = ground.material.onBeforeCompile;
  ringMat.vertexColors = true;
  // T47 -> T99i item 5: the view-dependent correction T47W (weight smoothstep(0.32, 0.36, the
  // elevation sine) - the field's grade cut in the fragment part, the skirt's vertex-colour mix,
  // the bank's sink in the vertex part) is gone from BOTH parts: the pale ring round the house
  // from f426 on WAS that correction (the field darkens the ground and not the ring, and the
  // skirt profile brightens the ring a second time). The ring takes the same colour as the
  // ground now - its vertex colours and the field as they are, the bank raised as it was built,
  // and the clone's colour follows the ground's per shot (applyLight above). The measured
  // elevations of s386 (S12's grey-slab frames f426-f444 read 0.37-0.39, f454 reads 0.29-0.32,
  // every low-camera ring reads <= 0.25) and the s385 skirt profile live in git history.
  const rng = makeRng(4187);
  const NA = 96, NR = 8;
  const v = new THREE.Vector3();
  for (const name of Object.keys(SINK_SHARE)) {
    const g = objects[name];
    // the foot: the thing's outline in its lowest quarter of height
    g.updateWorldMatrix(true, true);
    const bb = new THREE.Box3().setFromObject(g);
    const cut = bb.min.y + (bb.max.y - bb.min.y) * 0.25;
    let x1 = 1e9, x2 = -1e9, z1 = 1e9, z2 = -1e9;
    // T36: the two round ones (bauble, snowman) are cut at the SNOW LINE instead - the height
    // the sink puts the snow across them, s * height above the lowest point - and the ring takes
    // the extent of that cut, so it meets the ball where the ball meets the snow. The quarter
    // outline is much wider there (0.31 against 0.20 on the bauble) and stood round the ball
    // like a broken plate with a gap. The other things keep the quarter outline: the house's
    // wide flat foot would sink its ring out of the sits limit.
    const round = name === "bauble" || name === "snowman";
    if (round) {
      const cutY = SINK_SHARE[name] * (bb.max.y - Math.min(0, bb.min.y));
      const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
      const P = new THREE.Vector3();
      const add = q => { x1 = Math.min(x1, q.x); x2 = Math.max(x2, q.x); z1 = Math.min(z1, q.z); z2 = Math.max(z2, q.z); };
      g.traverse(o => {
        if (!o.isMesh || !o.geometry?.attributes.position) return;
        const p = o.geometry.attributes.position, ix = o.geometry.index;
        const n = ix ? ix.count : p.count;
        for (let i = 0; i < n; i += 3) {
          A.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(o.matrixWorld);
          B.fromBufferAttribute(p, ix ? ix.getX(i + 1) : i + 1).applyMatrix4(o.matrixWorld);
          C.fromBufferAttribute(p, ix ? ix.getX(i + 2) : i + 2).applyMatrix4(o.matrixWorld);
          const tri = [A, B, C];
          for (let k = 0; k < 3; k++) {
            const a = tri[k], b = tri[(k + 1) % 3];
            const da = a.y - cutY, db = b.y - cutY;
            if (da === 0) add(a);
            else if (da * db < 0) { P.copy(a).lerp(b, da / (da - db)); add(P); }
          }
        }
      });
    }
    if (x1 > x2) g.traverse(o => {
      if (!o.isMesh || !o.geometry?.attributes.position) return;
      const p = o.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
        if (v.y <= cut) { x1 = Math.min(x1, v.x); x2 = Math.max(x2, v.x); z1 = Math.min(z1, v.z); z2 = Math.max(z2, v.z); }
      }
    });
    let rx = Math.max(0.1, (x2 - x1) / 2), rz = Math.max(0.1, (z2 - z1) / 2);
    let cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
    // T42: the house's ring follows the WALLS, not the roof, the sills and the porch - under
    // S12's high camera the roof-shaped ring read as a grey pit at its foot (f444-463)
    if (name === "house") { cx = 0; cz = 0.005; rx = 0.28; rz = 0.24; }    const sup = name === "gift" || name === "house" ? 9 : 0;
    const outline = t => {
      const c = Math.cos(t), s = Math.sin(t);
      if (!sup) return [rx * c, rz * s];
      const e = 2 / sup;
      return [rx * Math.sign(c) * Math.abs(c) ** e, rz * Math.sign(s) * Math.abs(s) ** e];
    };
    // w1/w2: three sine waves (3, 7, 13 bumps, weights 0.4 0.35 0.25) each in 0..1
    const p1 = rng.range(0, 6.28), p2 = rng.range(0, 6.28), p3 = rng.range(0, 6.28);
    const wave = (t, p, k) => 0.5 + 0.5 * Math.sin(k * t + p);
    const w1 = t => 0.4 * wave(t, p1, 3) + 0.35 * wave(t, p2, 7) + 0.25 * wave(t, p3, 13);
    const w2 = t => 0.4 * wave(t, p2 + 2.1, 3) + 0.35 * wave(t, p3 + 1.3, 7) + 0.25 * wave(t, p1 + 4.2, 13);
    const pos = [], idx = [], col = [], foA = [];
    const hBase = name === "house" ? 0.045 : 0.032; // T30: the house's ring 1.4x as high
    for (let j = 0; j <= NR; j++) {
      const fo = j / NR;                     // 0 at the thing, 1 at the outer edge
      const fall = (1 - fo) * (1 - fo) * (3 - 2 * (1 - fo));  // smoothstep: 1 at the thing, 0 outside
      const br = ringBright(fo);
      for (let i = 0; i <= NA; i++) {
        const t = (i % NA) / NA * Math.PI * 2;
        const [ox, oz] = outline(t);
        const dl = Math.hypot(ox, oz) || 1;
        const dx = ox / dl, dz = oz / dl;
        // T47: the house's bank is uniform round the ring - the 3/7/13-bump wave on width and
        // height read as discrete cotton blobs from S12's high camera, the original's skirt is
        // one continuous soft band; the other things keep their wave. s386: the house band is
        // 0.15 wide, not 0.11 - at f435/f454 the 0.11 band read as thin tabs where the original
        // carries a continuous skirt (out/t47-foot-435.png); sits reads the ring's centre and
        // crest only, and the crest (h) is untouched by w
        const w = name === "house" ? 0.15 : 0.12 * (0.6 + 0.8 * w1(t));
        const h = hBase * (name === "house" ? 1.0 : 0.55 + 0.9 * w2(t)) * fall;
        pos.push(cx + ox * 0.97 + dx * w * fo, h, cz + oz * 0.97 + dz * w * fo);
        col.push(br, br, 1 - 0.86 * (1 - br));
        foA.push(fo);
      }
    }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) {
      const a = j * (NA + 1) + i, b = a + 1, c = a + NA + 1, d = c + 1;
      idx.push(a, b, c, c, b, d);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    // the ground's map/normalMap tile through uv * repeat (9 and 70): uv = world xz / 800 is
    // exactly the CircleGeometry(400) mapping, so the ring carries the ground's grain and
    // warm/cool patches at the same scale (the shader's fine grain is world-anchored anyway)
    const uvs = [];
    for (let i = 0; i < pos.length; i += 3) uvs.push(pos[i] / 800, -pos[i + 2] / 800);
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute("aFo", new THREE.Float32BufferAttribute(foA, 1));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    // s219: the ring's normals keep 30% of their horizontal component - the slope still shades
    // the bank, but it no longer catches the low sun on top of the contact spot's darkening
    // (that lit inner band is what ate the touch dip and whitened the high-view cells)
    {
      const n = geo.attributes.normal;
      for (let i = 0; i < n.count; i++) {
        const x = n.getX(i) * 0.3, y = n.getY(i), z = n.getZ(i) * 0.3;
        const l = Math.hypot(x, y, z) || 1;
        n.setXYZ(i, x / l, y / l, z / l);
      }
      n.needsUpdate = true;
    }
    const im = new THREE.Mesh(geo, ringMat);
    im.receiveShadow = true;
    im.frustumCulled = false;
    const lp = new THREE.Group();
    lp.add(im);
    lp.visible = false;
    lp.userData.c = [cx, cz];
    // T99s: the ring's largest radius about its centre - in S09/S10 the bell's ring shrinks to
    // the bell's own rim width (snow_ring_in_scenes_9_and_10: width .36), so the loop needs the
    // start size to scale from
    let w0 = 0, crest = 0;
    for (let i = 0; i < pos.length; i += 3) {
      w0 = Math.max(w0, Math.hypot(pos[i] - cx, pos[i + 2] - cz));
      crest = Math.max(crest, pos[i + 1]);
    }
    lp.userData.w0 = w0;
    lp.userData.crest = crest;
    scene.add(lp);
    lips[name] = lp;
  }
}
// T99s: the bell's foot hollow in S09/S10 - a multiply disc painted on the snow like the strips
// of furrows.js. A mesh of the SCENE, not a child of the bell (else the snow ring would grow
// with it); applyShot gives it the near bell's place, turn and scale at height 0 every frame
const bellHollow = makeBellHollow();
scene.add(bellHollow);
// T42: THE TRACK - the band painted on the hill snow. src/hillview.js builds the hill-space grid
// once (rows every 0.015 along the task's curve, twelve columns across, the factor of the kind
// as vertex colours); every frame the rule's homography brings every point into the scene and
// the band ends under his board (TRACK_END minus 0.05). The material is a clone of the ground's
// WITHOUT the maps (field, shade and lumps stay in), a little in front, seen from both sides;
// the crumbs ride the same shader (sparse bright lumps 0.03 long over a 0.016 grain)
const TRACK_END = trackLinear([
  [393, 20.4], [396, 20.52], [399, 20.58], [402, 20.68], [405, 20.71], [408, 20.83],
  [411, 21.33], [414, 21.76], [417, 22.51], [420, 23.03], [423, 23.69], [426, 24.24],
  [429, 24.46], [432, 24.66], [438, 24.78],
  // T99i item 2e: the furrow reaches the rider - the end stops 0.08 short of 25.0
  [441, 24.86], [444, 24.94], [450, 25.0], [454, 25.0],
]);
// T42: the powder's blue shade on the snow: in from f389 to f395, 0.3 of it from f405 to f412,
// gone at f422
const POWDER_SHADE = trackLinear([[389, 0], [395, 1], [405, 1], [412, 0.3], [422, 0]]);
// T99o item 6: the hat's wool TONE (crown only) - f361 1.25 down to f393 .80 and so to the end,
// straight lines; trackLinear reads 1 before f361, which is what the hat wants there, and the
// last key holds .80 to the end of the film
const HAT_TONE_K = trackLinear([[361, 1.25], [366, 1.22], [368, 1.14], [370, 1.0], [372, 0.95],
  [384, 0.85], [393, 0.8], [1000, 0.8]]);
// T99e: the rider's shadow strip - 0 at f402, 1 from f406 to f432, 0 again at f437; the shot's
// two ends carry explicit 0 keys (trackLinear reads 1 outside its keys)
const RIDER_SHADE = trackLinear([
  [393, 0], [402, 0], [406, 1], [432, 1], [437, 0], [454, 0],
]);
// T99i item 3: the house's shadow strip - k .35 up to f428, .55 from f440 on, evenly in between
// (S12 runs f393-f454; trackLinear reads 1 outside its keys and the strip is only drawn under
// uForestOn, which S12 owns)
const HOUSE_SHADE_K = trackLinear([[393, 0.35], [428, 0.35], [440, 0.55], [454, 0.55]]);
let trackBand = null;
{
  const data = buildTrackData();
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(data.n * 3);
  for (let i = 0; i < data.n; i++) pos[i * 3 + 1] = -50;
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  // flat-up normals: without a normal attribute the band lit with zero normals (fill only)
  const nor = new Float32Array(data.n * 3);
  for (let i = 0; i < data.n; i++) nor[i * 3 + 1] = 1;
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(data.fac, 3));
  geo.setAttribute("aTan", new THREE.BufferAttribute(data.tan, 2));
  geo.setAttribute("aStr", new THREE.BufferAttribute(data.str, 1));
  geo.setAttribute("aCen", new THREE.BufferAttribute(data.cen, 2));
  geo.setAttribute("aEnd", new THREE.BufferAttribute(data.end, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setIndex(data.index);
  const mat = ground.material.clone();
  const gOBC = ground.material.onBeforeCompile;
  mat.onBeforeCompile = sh => {
    gOBC(sh);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 aTan;\nattribute float aStr;\nattribute vec2 aCen;\nattribute float aEnd;\nvarying vec2 vTan;\nvarying float vStr;\nvarying vec2 vCen;\nvarying float vEnd;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvTan = aTan;\nvStr = aStr;\nvCen = aCen;\nvEnd = aEnd;")
      .replace("#include <uv_vertex>", `#include <uv_vertex>
#ifdef USE_MAP
  // T99i item 2a: the map's uv comes from the world position at the ground's own place,
  // through the texture's own transform (mapTransform carries its repeat)
  vec4 t99iW = modelMatrix * vec4( position, 1.0 );
  vMapUv = ( mapTransform * vec3( vec2( t99iW.x / 800.0 + 0.5, 0.5 - t99iW.z / 800.0 ), 1.0 ) ).xy;
#endif`);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vTan;\nvarying float vStr;\nvarying vec2 vCen;\nvarying float vEnd;\nfloat t42h(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }")
      .replace("#include <color_fragment>", `#include <color_fragment>
  // T42: crumbs on the track - sparse bright lumps 0.03 long, each with a small dark side over
  // a finer grain of 0.016, within 0.085 of the middle fading to both sides, by the kind's
  // strength; a pure function of the hill place (uForestH sends the world point back to it)
  {
    vec3 hl = uForestH * vec3(vWPos.x, vWPos.z, 1.0);
    vec2 hp = hl.xy / hl.z;
    vec2 tn = normalize(vTan + vec2(1e-6, 0.0));
    // the along and across coordinates are RELATIVE to the track's middle (vCen), not to the
    // world origin: the hill's middle is ~19 m from the origin, so an absolute dot product put
    // every fragment hundreds of cells off the middle and the mask died at zero
    vec2 rel = hp - vCen;
    float fa = dot(rel, tn) / 0.03;
    float fc = dot(rel, vec2(-tn.y, tn.x)) / 0.03;
    float h = t42h(floor(vec2(fa, fc)));
    float lump = 0.0;
    if (h > 0.60) {
      vec2 fr = fract(vec2(fa, fc));
      float prof = 1.0 - abs(2.0 * fr.y - 1.0);
      lump = prof * (2.0 * fr.x - 1.0) * (0.4 + 0.6 * prof);
    }
    float grain = (t42h(floor(hp / 0.016)) - 0.5) * 1.4;
    float c = clamp(4.5 * lump + 0.6 * grain, -1.5, 1.5);
    float mask = clamp(1.0 - abs(fc) / 2.833, 0.0, 1.0);
    // T42: the moving end fades out over the last 0.25 of the curve (vEnd from updateTrackBand):
    // vColor is divided out and mixed back in, so the end cap never reads as a bright stick
    // T94: the band's moving end collapses its tail rows onto one place; the zero-area
    // triangles make the card interpolate the varyings BEYOND their corners and one pixel of
    // one sample flashed as a white ball. Every value that comes in from the corners is
    // limited before it is used: the end fade 0 to 1, the strength 0 to 1, the vertex colour
    // .05 to 1.2 wherever it multiplies or divides, the share of the division 0 to 1 and the
    // whole factor that multiplies the colour not below 0
    float ef = clamp(vEnd, 0.0, 1.0);
    float vs = clamp(vStr, 0.0, 1.0);
    // T42 s267: far away the twelve columns squeeze into a few pixels and the groove's dark
    // columns read as one dark stripe; the original's far track is a faint white crumbly ridge,
    // so the darkening fades out with distance from the shot camera (the crumbs stay: they are
    // the ridge). Near the board the groove keeps its full strength
    // T99e: fadeDark is 1 everywhere now - the furrow keeps its full strength at any distance;
    // the vertex colour cap goes with it from 1.2 to 1.3 (the new TRACK_FAC peaks at 1.2535)
    float fadeDark = 1.0;
    vec3 vc0 = clamp(vColor.rgb, vec3(0.05), vec3(1.3));
    vec3 snow = clamp(diffuseColor.rgb / vc0, vec3(0.0), vec3(1.0));
    vec3 vc = mix(vec3(1.0), vc0, ef * fadeDark);
    diffuseColor.rgb = snow * vc;
    diffuseColor.rgb *= max(0.0, 1.0 + vs * ef * c * mask);
  }`);
  };
  mat.vertexColors = true;
  // T99i item 2a: the strip keeps the ground's map (the large warm/cool patches) and reads it at
  // the same place as the ground - u = x / 800 + .5, v = .5 - z / 800, through the texture's own
  // transform. The vertices move every frame (the rule's homography), so the uv is taken from
  // the world position in the vertex shader below, not from an attribute
  mat.map = ground.material.map;
  mat.normalMap = null;
  mat.polygonOffset = true;
  mat.polygonOffsetFactor = -2;
  mat.polygonOffsetUnits = -4;
  mat.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  mesh.visible = false;
  scene.add(mesh);
  trackBand = { mesh, data };
}
// T37: the gate-post heaps are mounds in a clone of the ground's material without its maps
// (like ringMat), so the field colours them too; the shared onBeforeCompile gives them the
// grain, the lumps, the field and the glints for free. clone() may not carry userData, so the
// nofill tag is set explicitly (shadefill.js skips those materials and the extras ARE filled)
{
  moundMat = ground.material.clone();
  moundMat.map = null;
  moundMat.normalMap = null;
  moundMat.onBeforeCompile = ground.material.onBeforeCompile;
  moundMat.userData.nofill = true;
  for (const g of Object.values(extras)) g.traverse(o => {
    if (o.isMesh && o.userData.mound) {
      o.material = moundMat;
      o.castShadow = true;
      o.receiveShadow = o.userData.noRecv !== true;
    }
  });
}
// T15o: the stay gate skips the things (F.objects); the extras are the same things' posts and
// balls drawn beside them (they lean and shrink with the cloth by design), so they carry the
// same tag and the gate does not count them as trees coming and go
for (const g of Object.values(extras)) g.traverse(m => { m.userData.thingPart = true; });
// T53: the ten things' own cast shadow is switched off on the map (the stand-ins cast instead);
// the base value is kept here so every other shot can put it back
const MAP_CAST_NAMES = ["gift", "snowman", "bauble", "stocking", "bell", "wreath", "beanie", "house", "banner2026", "banner2027"];
for (const name of MAP_CAST_NAMES)
  for (const root of [objects[name], extras[name]])
    if (root) root.traverse(o => { if (o.isMesh) o.userData.baseCast = o.castShadow; });
const modules = new Map(SHOT_MODULES.map(m => [m.id, m]));
// T15w: debug handle for the tool's eval - the head solve patches mod.rider's head channels and
// re-seeks the real pipeline (same pattern as __fx / __trail)
window.__rig = { modules, rider };
// T25: debug handle for the contact-shade probe (the gate reads the render, this reads the
// uniforms main.js writes)
window.__contact = contact;
// T41: debug handle for the hill rule (the tool's eval can read the projection and the presents)
window.__hill = { projectHill, rulePlace, forestMatrix, HILL_PRESENTS };
// T37: debug handle for the snow field solver (the field textures and the shared handles;
// NOT part of the contract)
window.__snow = {
  fieldTex,
  frames: new Map(Object.entries(SNOW_FIELD).map(([id, e]) => [id, e.frames])),
  fx: snowFx,
};

// T04: shadows. Everything opaque casts and receives; transparent bits (goggles, label texts)
// do not cast. The backdrop banks and hills only receive.
for (const root of [rider.root, ...Object.values(objects), ...Object.values(extras)])
  root.traverse(o => {
    if (!o.isMesh) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    o.castShadow = !m.transparent;
    // T73 PART 5: the face and the muzzle receive no cast shadows (userData.noRecv)
    o.receiveShadow = o.userData.noRecv !== true;
  });
// T96: the rider's base cast values, kept so the lift-off window (345.5-351) can switch his
// own cast shadow off and back on every frame without losing what was cast before
rider.root.traverse(o => { if (o.isMesh) o.userData.castBase = o.castShadow; });
// T15d: the shade fill - light that does not come from the sun on everything that is not snow
for (const root of [rider.root, ...Object.values(objects), ...Object.values(extras), ...scenProps.values()]) shadeFill(root);
// T73: the shade-filled bases the per-frame drivers multiply - the cloth factors (PART 8) read
// userData.t73, the ear cloth (PART 7) reads rider.earT73; saved once so seeks stay pure
for (const m of [rider.jacketMat, rider.hoodMat, rider.hoodRollMat, rider.neckMat])
  m.userData.t73 = { color: m.color.clone(), fillEm: m.userData.fillEm ? m.userData.fillEm.clone() : null };
rider.earT73 = { color: rider.earSkinMat.color.clone(), fillEm: rider.earSkinMat.userData.fillEm ? rider.earSkinMat.userData.fillEm.clone() : null };
// T74: the boot materials' shade-filled bases (PART 1's factors multiply colour AND fill of the
// upper, the shaft, the soleDark and the sole's light line), saved once so seeks stay pure
for (const m of [rider.bootMats.up, rider.bootMats.shaft, rider.bootMats.dark, rider.bootMats.line])
  m.userData.t74 = { color: m.color.clone(), fillEm: m.userData.fillEm ? m.userData.fillEm.clone() : null };
// T18a step 7: the haze (scene.fog 25..900) is for the trees and the hills only; everything
// that exists here (ground, sky, things, rider) opts out of it once and for all
scene.traverse(o => {
  if (!o.isMesh) return;
  for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (!m.userData.fogKeep) m.fog = false;
});
// T15h1: each map thing's centre height above its origin (the lean pivot compensation in
// applyShot rotates about the base and shifts the thing back so the box centre does not move)
for (const name of MAP_LEAN_NAMES) {
  const bb = new THREE.Box3().setFromObject(objects[name]);
  objects[name].userData.leanY = (bb.max.y + bb.min.y) / 2;
  const ex = extras[name];
  if (ex) { const b2 = new THREE.Box3().setFromObject(ex); ex.userData.leanY = (b2.max.y + b2.min.y) / 2; }
}
// T15d: the rider carries layer 1 so a shot's warm rim light (rim.layers = 1) reaches it only
rider.root.traverse(o => { if (o.isMesh) o.layers.enable(1); });

// the focus point of the lens and of the shadow cameras: the rider's head, or where the
// camera looks when the shot has no rider in it
const focusPoint = new THREE.Vector3();
const lastLook = new THREE.Vector3(0, 0.4, -8);
function getFocus(out) {
  if (rider.root.visible) rider.head.getWorldPosition(out);
  else out.copy(lastLook);
  return out;
}
const film = makeFilm(renderer, scene, camera, { sun, sky, getFocus });

// T03d: main.js owns the base scale of each thing so a shot's `scale` field can multiply it.
// T75: the snowman's 1.3 is GONE - the new model carries its world scale internally (1 part =
// .8124 units), so a base scale would double it; the table stays empty but the hook remains
const BASE_SCALE = {};

// T25: the eight things that get a contact shade (the banners stand on posts, not on the snow)
// and the height of each at scale 1, for the shade radius and the little sink into the snow
const THING_NAMES = ["gift", "snowman", "bauble", "stocking", "bell", "wreath", "beanie", "house"];
const thingH = {};
for (const n of THING_NAMES) {
  const bb = new THREE.Box3().setFromObject(objects[n]);
  thingH[n] = Math.max(0.08, (bb.max.y - Math.min(0, bb.min.y)) / (objects[n].scale.y || 1));
}
// T25: the board's contact patch fades with the ground trick's target height (1 on the snow,
// gone at 0.45 in a jump); written every applyShot, 0 while the rider is out of the shot
// T25: the contact patch is gone at 0.45 of height above the snow (contactFade); T77b: boardA is
// the post-trick lowest point of the board, the height the board's shade fades with in the air
let contactFade = 0;
let boardA = 0;

// ---- backdrop per shot: cone trees and sphere hills at the places the sheets show them.
// T06 replaces these with real spruces; for now they give every shot its skyline.
// T15s2b (Claude, session 144 close): the S12 shade-band decal is OUT again - the shade on the
// snow is one task for all shots (T15n) done in the ground's own shader, no transparent plane.
// The probe that settled it: on this decal path EVERY texture slot (canvas or DataTexture, map
// or alphaMap) samples the gradient channel as zero on the GPU while the CPU buffer holds it,
// plain colour and RGBA vertex alpha both blend; see .ai/decisions.md session 144.

const decorCache = new Map();
function decorGroup(mod) {
  if (decorCache.has(mod.id)) return decorCache.get(mod.id);
  const g = new THREE.Group();
  const win = [];
  const treeEntries = [];
  for (const d of mod.decor || []) {
    if (d.t === "tree") {
      treeEntries.push({ d });
    } else if (d.t === "bank") {
      // T03f: a low wide box behind the object row: its top edge is the mid-ground snow line the
      // original's spruces stand on (their bases project on it, trunks stay hidden inside it)
      const top = d.top ?? 1;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(SNOW_COLOR).multiplyScalar(mod.snow ?? 1), roughness: 1, userData: { nofill: true } })
      );
      b.scale.set(d.w ?? 60, top + 2, d.d ?? 12);
      b.position.set(d.p[0], (top - 2) / 2, d.p[1]);
      b.receiveShadow = true;
      b.material.fog = false; // T18a: the bank is the mid-ground snow line, not a hill
      if (d.f) win.push({ o: b, f0: d.f[0], f1: d.f[1] });
      g.add(b);
    } else if (d.t === "hill") {
      const h = new THREE.Mesh(
        new THREE.SphereGeometry(1, 24, 16),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(SNOW_COLOR).multiplyScalar(mod.snow ?? 1), roughness: 1, userData: { nofill: true } })
      );
      const sy = d.sy || 0.55;
      h.scale.set(d.s, d.s * sy, d.s * 0.8);
      h.position.set(d.p[0], -d.s * sy * 0.3, d.p[1]);
      h.receiveShadow = true;
      if (d.f) win.push({ o: h, f0: d.f[0], f1: d.f[1] });
      g.add(h);
    }
  }
  // T06: every tree of the shot becomes instanced draws: one InstancedMesh per part per
  // (look, shadow casting, variant). d.f windows zero the instance matrices outside the window
  // (a hidden mesh casts no shadow, which is what the window wants, see shadeWindow)
  const byKey = new Map();
  const leanEntries = [];
  treeEntries.forEach((e, i) => {
    e.i = i;
    // T38: the map look carries its b flag (balls + lamps) in the instancing key instead of the
    // variant parity; every other look keeps the two variants
    const look = e.d.look || (e.d.dark ? "dark" : "snowy");
    const key = `${look}|${e.d.nosh ? 1 : 0}|${look === "map" || look === "row" ? (e.d.b ? 1 : 0) : i % 2}`;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(e);
  });
  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
  const tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3(), tmpC = new THREE.Color();
  const ZERO_M = new THREE.Matrix4().makeScale(0, 0, 0);
  for (const [key, list] of byKey) {
    const [look, nosh, v] = key.split("|");
    // T56: the end row wears its own look: the snowy family with a heavier cushion skirt so the
    // band reads plump white with thin olive tier bands like the original's
    const geos = look === "map" ? mapTreeGeometry(v === "1" ? 1 : 0)
      : look === "row" ? rowTreeGeometry(v === "1" ? 1 : 0)
      : look === "eow" ? treeGeometry(+v, false, 1.25)
      : treeGeometry(+v, look === "lit");
    const mats = lookMaterials(look);
    for (const p of TREE_PARTS) {
      const im = new THREE.InstancedMesh(geos[p], mats[p], list.length);
      im.castShadow = nosh === "0";
      im.receiveShadow = true;
      // T15s4: only the snowy-look fir sees the canopy bounce light (layer 2, scene.js)
      // T15n2 s159: the glow look (S02 backlit firs) also carries layer 2 - the original's
      // backlit tree reads bright warm white on the camera side (sky glow + snow bounce),
      // while mine rendered violet pillows a11 b-17
      if ((p === "fir" && look === "snowy") || look === "glow") im.layers.enable(2);
      im.frustumCulled = false; // the instances span the shot, the geometry's own bound does not
      list.forEach((e, k) => {
        const sc = e.d.s || 1, sw = e.d.sx ?? 1;
        tmpE.set(0, treeYaw(e.i), 0);
        tmpQ.setFromEuler(tmpE);
        e.yawQ = tmpQ.clone();
        // T38: the map trees stand LEANED in the base matrix (the window code below rewrites
        // from this base every frame, so a windowed tree keeps its lean); the per-frame hook
        // applyMapLean recomposes it with the camera's pitch
        let q = tmpQ;
        const pp = e.d.lean ? e.d.lean.p1 : e.d.p;
        if (e.d.lean) { q = tmpQ.clone().fromArray(e.d.lean.q).multiply(tmpQ); e.leanQ = q; }
        tmpM.compose(tmpV.set(pp[0], e.d.y || 0, pp[1]), q, tmpS.set(sc * sw, sc * (e.d.sy ?? 1), sc * sw));
        im.setMatrixAt(k, tmpM);
        // T53: a tint per tree on top of the map look's colours: the snow and the needles of the
        // trees left of the middle (x < 0) read cooler and darker than the right's
        if (look === "map" && (p === "snow" || p === "fir")) {
          const left = (e.d.lean ? e.d.lean.p1[0] : e.d.p[0]) < 0;
          tmpC.fromArray(p === "snow"
            ? (left ? [0.78, 0.755, 0.74] : [1, 0.97, 0.93])
            : (left ? [0.80, 0.82, 0.84] : [1, 1, 0.95]));
          im.setColorAt(k, tmpC);
        }
        if (e.d.lean) { (e.imList = e.imList || []).push({ im, k }); leanEntries.push(e); }
        if (e.d.f) (e.win = e.win || []).push({ im, k, base: tmpM.clone() });
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      g.add(im);
    }
  }
  for (const e of treeEntries) {
    if (!e.win) continue;
    const wins = e.win;
    win.push({
      f0: e.d.f[0], f1: e.d.f[1],
      set: on => {
        const seen = new Set();
        for (const w of wins) {
          w.im.setMatrixAt(w.k, on ? w.base : ZERO_M);
          if (!seen.has(w.im)) { seen.add(w.im); w.im.instanceMatrix.needsUpdate = true; }
        }
      },
    });
  }
  g.userData.win = win;
  g.userData.lean = leanEntries;
  scene.add(g);
  shadeFill(g); // T15d: the shot's trees get the shade fill too (banks and hills are snow: nofill)
  decorCache.set(mod.id, g);
  return g;
}

// T38: the map trees lean with the pitch of the camera (0 at 30 deg, full at 68.8 = S17's rest).
// factor recomposes every leaned entry: pos lerps foot0 -> foot1, quat slerps yaw -> tilt*yaw
// (yaw first, then tilt, so the up axis lands on the lean axis), scale as built. Written every
// applyShot, a pure function of tf0.
const _lq = new THREE.Quaternion(), _lq2 = new THREE.Quaternion(), _lv = new THREE.Vector3(), _ls = new THREE.Vector3(), _lm = new THREE.Matrix4();
const lerpN = (a, b, t) => a + (b - a) * t;
function applyMapLean(mod, factor) {
  const dec = decorCache.get(mod.id);
  if (!dec) return;
  const list = dec.userData.lean;
  if (!list || !list.length) return;
  const touched = new Set();
  for (const e of list) {
    _lq.copy(e.yawQ);
    if (factor > 0) {
      _lq2.fromArray(e.d.lean.q).multiply(e.yawQ);
      _lq.slerp(_lq2, factor);
    }
    const L = e.d.lean;
    _lv.set(lerpN(e.d.p[0], L.p1[0], factor), e.d.y || 0, lerpN(e.d.p[1], L.p1[1], factor));
    const sc = e.d.s || 1, sw = e.d.sx ?? 1;
    _ls.set(sc * sw, sc * (e.d.sy ?? 1), sc * sw);
    _lm.compose(_lv, _lq, _ls);
    for (const w of e.imList) { w.im.setMatrixAt(w.k, _lm); touched.add(w.im); }
  }
  for (const im of touched) im.instanceMatrix.needsUpdate = true;
}

const CYAN = new THREE.Color("#35e0e8");
// T45: the visor rim's cyan glow track, smooth (smoothstep) between the keys; the headphone ring
// keeps its own little base glow and follows the gate's g on top of it
const RIM_TRACK = [
  [318, 0], [333, 0.22], [346, 0.38], [361, 0.42], [378, 0.30], [392, 0.18], [449, 0.05],
  [456, 1], [463, 1], [465, 0.75], [471, 0.65], [483, 0.45], [498, 0.5], [507, 0.5], [525, 0.38],
];
function rimGlow(tf) {
  if (tf <= RIM_TRACK[0][0]) return RIM_TRACK[0][1];
  for (let i = 1; i < RIM_TRACK.length; i++) {
    if (tf <= RIM_TRACK[i][0]) {
      const [a, va] = RIM_TRACK[i - 1], [b, vb] = RIM_TRACK[i];
      const w = (tf - a) / (b - a);
      return va + (vb - va) * w * w * (3 - 2 * w);
    }
  }
  return RIM_TRACK[RIM_TRACK.length - 1][1];
}

// T14: one warm light stands where the label that is lit now stands (the windows in
// reference/keys.json never overlap), so the board, ribbon and snow around it pick up a
// little light while the glyphs glow. The lit glyph colour goes above 1 in linear, which is
// what film.js's bloom (threshold 1.1) turns into the halo of the original.
const labelLight = new THREE.PointLight("#ffdfb0", 0, 2.2, 2);
scene.add(labelLight);
const _gv = new THREE.Vector3();
// T15: the lit labels hand their world position to the sparkle system
const labelSlots = GLOW_NAMES.map(n => ({ name: n, pos: new THREE.Vector3(), g: 0, seed: GLOW_NAMES.indexOf(n) + 1 }));

function applyGlow(t) {
  labelLight.intensity = 0;
  for (const name of GLOW_NAMES) {
    const g = glowAt(name, t);
    if (name === "goggles") {
      // T15c: the lens is a MeshBasicMaterial (no emissive); its tint lerps to cyan while the
      // rim and the headphone rings carry the glow
      // T45: the shell's tint lives in its vertex colours and the material colour stays white at
      // rest, so the glow only adds the cyan sheen; the rim follows the task's track
      rider.goggleMat.color.setRGB(1, 1, 1).lerp(CYAN, g);
      rider.goggleRimMat.emissiveIntensity = rimGlow(t * FPS);
      rider.ringMat.emissiveIntensity = 0.25 + g * 2.4;
    } else {
      const L = objects[name]?.userData.label;
      if (L) {
        L.mat.color.copy(L.unlit).lerp(L.lit, g).multiplyScalar(1 + (L.drive === undefined ? 1.4 : L.drive) * g);
        // T14b: the banner digits are a MeshStandardMaterial (gold, lit by the sun) so the colour
        // alone cannot make them glow; drive their emissive with the glow so they light up like
        // the other names (the flat glyph materials are already over-driven above 1).
        // T87: the 2027 digits light with only a NARROW glow - less emissive drive and a fainter
        // halo than the other names, so the wide yellow haze is gone
        const narrow = name === "banner2027";
        if (L.mat.emissive) L.mat.emissive.copy(L.lit).multiplyScalar((narrow ? 0.35 : 0.7) * g);
        // T14b: a strong uniform halo sprite washed the card/brim and flattened the letters' local
        // contrast; the bloom of the over-driven glyphs is the localized glow of the original, so
        // the sprite stays a faint warm breath rather than a veil over the whole label.
        // T99d: gift and stocking carry no halo sprite - it only lightened the card they sit on
        L.halo.material.opacity = L.quiet ? 0 : (narrow ? 0.04 : 0.1) * g;
        const slot = labelSlots[GLOW_NAMES.indexOf(name)];
        slot.g = g;
        L.mesh.getWorldPosition(slot.pos);
        if (g > 0.02 && !L.quiet) {
          L.mesh.getWorldPosition(_gv);
          // the tag board sits ~1 cm behind the glyph plane: standing the light ON the tag
          // would blow the board out (I/d^2 at 0.03 m), so it hangs 0.22 m towards the camera
          // and lights the board, the ribbon and the snow in front of it
          labelLight.position.copy(camera.position).sub(_gv).normalize().multiplyScalar(0.28).add(_gv);
          // T14b: at 0.1 the warm point light at 0.28 m turned the crimson ribbons of the bell and
          // wreath orange-red when lit; half as much still warms the board and snow without it.
          labelLight.intensity = 0.05 * g;
        }
      }
    }
  }
}

// T73: the rider's per-frame drivers - the painted brow shade (PART 5), the goggle glow tube and
// the rim's opacity and the hood roll's light (PART 6) and the ear/tuft cloth (PART 7). Pure
// functions of the frame number; runs after applyLight so the roll's light adds on top of the
// cloth factor's write (applyLight rewrites the emissive every frame, so nothing accumulates).
function applyRiderT73(mod, tf) {
  // PART 5: the brow shade's strength by shot; the face's vertex colours are rewritten from the
  // masks cached at build (faceGeo.userData {wb, ws})
  const brow = T73_BROW[mod.id] ? t73Row(T73_BROW[mod.id], tf)[1] : 1;
  const fg = rider.face.geometry;
  const { wb, ws } = fg.userData;
  const col = fg.attributes.color;
  for (let i = 0; i < wb.length; i++) {
    const w = 1 - 0.42 * ws[i];
    col.setXYZ(i, (1 - 0.86 * brow * wb[i]) * w, (1 - 0.89 * brow * wb[i]) * w, (1 - 0.82 * brow * wb[i]) * w);
  }
  col.needsUpdate = true;
  // T95a: the new face (frames 50 on) carries its own masks - the visor line run from .001 to
  // .014 at strength .30 instead of .42, plus the contact shade round the muzzle (cm)
  const fg2 = rider.face2 ? rider.face2.geometry : null;
  if (fg2 && fg2.userData.cm) {
    const { wb: wb2, ws: ws2, cm: cm2 } = fg2.userData;
    const col2 = fg2.attributes.color;
    for (let i = 0; i < wb2.length; i++) {
      const w = 1 - 0.30 * ws2[i], c = 1 - cm2[i];
      col2.setXYZ(i, (1 - 0.86 * brow * wb2[i]) * w * c, (1 - 0.89 * brow * wb2[i]) * w * c, (1 - 0.82 * brow * wb2[i]) * w * c);
    }
    col2.needsUpdate = true;
  }
  // PART 6: the additive glow tube's colour - k(1 - .75c), k(.88 + .32c), k(1.08 + .10c)(1 - .25g)
  const g = t73Row(T73_GOG, tf);
  rider.goggleGlowMat.color.setRGB(g[1] * (1 - 0.75 * g[2]), g[1] * (0.88 + 0.32 * g[2]), g[1] * (1.08 + 0.10 * g[2]) * (1 - 0.25 * g[3]));
  // the rim's opacity: .5 up to f205, .8 from f222
  rider.goggleRimMat.opacity = 0.5 + 0.3 * smooth01((tf - 205) / 17);
  // PART 6: the goggle light on the hood's roll
  const rl = t73Row(T73_ROLL, tf)[1];
  if (rl > 0) {
    const em = rider.hoodRollMat.emissive;
    em.r += 0.022 * rl; em.g += 0.082 * rl; em.b += 0.072 * rl;
  }
  // PART 7: the ears and tuft darken by frame (linear light: red x k^.8, green and blue x k); the
  // fill's emissive scales with them so the shade darkens too (decisions s349)
  const k = t73Row(T73_EAR, tf)[1];
  const e = rider.earT73, er = Math.pow(k, 0.8);
  rider.earSkinMat.color.setRGB(e.color.r * er, e.color.g * k, e.color.b * k);
  if (e.fillEm) rider.earSkinMat.emissive.setRGB(e.fillEm.r * er, e.fillEm.g * k, e.fillEm.b * k);
}

// T74 PART 1 / T77c PART 0: the boots' per-shot RED/GREEN/BLUE factors on the UPPER's colour AND
// fill only; the shaft and the dark sole keep their bases (userData.t74), and the sole's light
// line still follows the seven-shot rule
function applyRiderT74(mod, tf) {
  const f = t74BootF(mod.id, tf);
  const m = rider.bootMats.up, b = m.userData.t74;
  if (b) {
    m.color.set(b.color.r * f[0], b.color.g * f[1], b.color.b * f[2]);
    if (b.fillEm) m.emissive.set(b.fillEm.r * f[0], b.fillEm.g * f[1], b.fillEm.b * f[2]);
  }
  const fl = t74LineOn(mod.id, tf) ? 1 : 0.06;
  const ml = rider.bootMats.line, bl = ml.userData.t74;
  if (bl) {
    ml.color.copy(bl.color).multiplyScalar(fl);
    if (bl.fillEm) ml.emissive.copy(bl.fillEm).multiplyScalar(fl);
  }
  // T95c: the dark sole is brown-black, x .35 in scenes 13 and 15
  const md = rider.bootMats.dark, bd = md.userData.t74;
  if (bd) {
    const sf = (mod.id === "S13" || mod.id === "S15") ? 0.35 : 1;
    md.color.set(bd.color.r * sf, bd.color.g * sf, bd.color.b * sf);
  }
}

function applyShot(mod, t) {
  const cam = mod.cam;
  const tf0 = t * FPS;
  const p = cam.pos(tf0), l = cam.look(tf0);
  lastLook.set(l[0], l[1], l[2]);
  camera.fov = typeof mod.fov === "function" ? mod.fov(tf0) : mod.fov;
  camera.aspect = W / H;
  camera.position.set(p[0], p[1], p[2]);
  camera.up.set(0, 1, 0);
  camera.lookAt(l[0], l[1], l[2]);
  if (cam.roll) camera.rotateZ(cam.roll(t));
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  // T37: the UNSHIFTED projection * view for the glints (film.js's lens() shifts the camera
  // after applyShot and the next applyShot's updateProjectionMatrix() restores it)
  snowFx.lensPV.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);

  const cast = new Set(mod.cast);
  rider.root.visible = cast.has("rider");
  for (const [name, g] of Object.entries(objects)) g.visible = cast.has(name);
  // T53: on the map the trees and the ten things cast none - the invisible stand-ins do. T66a:
  // the gates cast none either over the WHOLE map - until f542 the upright stand-ins of
  // mapshadow.js cast, from f543 on the small gate stand-ins do
  {
    const mapShot = mod.id === "S16" || mod.id === "S17";
    for (const name of MAP_CAST_NAMES) {
      const off = mapShot;
      for (const root of [objects[name], extras[name]])
        if (root) root.traverse(o => { if (o.isMesh) o.castShadow = off ? false : o.userData.baseCast !== false; });
    }
    mapShadows.update(mod.id, tf0);
  }
  // T96: his shadow as he lifts off - the rider's own cast shadow (body, board, both boots) is
  // off for the frames above 345.5 and below 351 only, and back on afterwards; pure in tf, so a
  // jump between frames is safe (the furrows row "his shadow as he lifts off" draws it there)
  {
    const shadowOff = (tf0 > 345.5 && tf0 < 351) || (tf0 > 403.5 && tf0 < 437);
    rider.root.traverse(o => { if (o.isMesh) o.castShadow = o.userData.castBase !== false && !shadowOff; });
  }

  if (mod.place) for (const [name, tr] of Object.entries(mod.place)) {
    const v = tr(tf0);
    objects[name].position.set(v[0], v[1], v[2]);
    if (extras[name]) extras[name].position.set(v[0], v[1], v[2]);
  }
  for (const name of ["banner2026", "banner2027", "wreath"]) {
    extras[name].visible = cast.has(name);
    if (extras[name].visible && !mod.place?.[name]) extras[name].position.set(0, 0, 0);
  }
  // T40/T44: the background things he has already passed, placed by the measured table (frame,
  // foot x, foot y, width in px); src/scenery.js turns a row into a place (on the snow under the
  // shot's own camera ray, at most 24 m deep) and a scale (width px x metres per pixel / natural
  // width). Outside the table's window the thing waits far below the snow, out of the picture.
  const scen = mod.scenery || {};
  const scenS = {};
  // T44: only this shot's props are shown - every prop of every other shot waits hidden
  for (const g of scenProps.values()) g.visible = false;
  for (const [name, spec] of Object.entries(scen)) {
    const named = !!(objects[name] && cast.has(name));
    const g = named ? objects[name] : scenProps.get(`${mod.id}|${name}`);
    if (!g) continue;
    const at = sceneryAt(spec, tf0, camera, spec.w);
    g.position.set(at.p[0], at.p[1], at.p[2]);
    if (named) {
      if (extras[name]) extras[name].position.set(at.p[0], at.p[1], at.p[2]);
      g.visible = at.on;
      if (extras[name]) extras[name].visible = at.on;
      scenS[name] = at.on ? at.s : 1;
    } else {
      // a prop is one rigid piece about its foot: the scale of the group carries the size and
      // the banner's cloth stands at its model height above the root on its own
      g.visible = at.on;
      g.scale.setScalar((BASE_SCALE[name] || 1) * at.s);
    }
  }
  // T76: the far bell (S10 from f338 on, S11) and the far wreath (S12-S14) are another, plainer
  // thing; each model carries both in ONE inner group and main.js switches the two direct
  // children anew for every picture (T44's dress list is gone with the old bell)
  const bellFar = mod.id === "S11" || (mod.id === "S10" && tf0 >= 338);
  const wreathFar = mod.id === "S12" || mod.id === "S13" || mod.id === "S14";
  const bNear = objects.bell.userData.near, bFar = objects.bell.userData.far;
  if (bNear) { bNear.visible = !bellFar; bFar.visible = bellFar; }
  const wNear = objects.wreath.userData.near, wFar = objects.wreath.userData.far;
  if (wNear) { wNear.visible = !wreathFar; wFar.visible = wreathFar; }
  if (extras.wreath) extras.wreath.visible = cast.has("wreath") && !wreathFar;
  // T41: shot 12 is the map's hill. Whatever the hill's camera sees is there: every present is
  // placed by THE RULE (projectHill -> the shot's own camera ray -> the snow), anew in every
  // frame, and the forest shade homography (forestMatrix) rides the ground's uniforms. The old
  // place/scale windows are gone (s12.js carries neither); hillScale feeds the scale loop below.
  // A pure function of time: the camera and tf0 are the only inputs
  const hillScale = {};
  if (mod.hillView) {
    for (const [name, spec] of Object.entries(HILL_PRESENTS)) {
      const g = objects[name];
      if (!g) continue;
      const at = rulePlace(tf0, camera, spec.hx, spec.hz, spec.S * (spec.grow ? spec.grow(tf0) : 1), "present");
      g.position.set(at.p[0], at.p[1], at.p[2]);
      if (extras[name]) extras[name].position.set(at.p[0], at.p[1], at.p[2]);
      g.visible = cast.has(name) && at.on;
      if (extras[name]) extras[name].visible = cast.has(name) && at.on;
      hillScale[name] = at.on ? at.s : 1;
    }
    forest.h.value.copy(forestMatrix(tf0, camera));
    forest.on.value = 1;
    // T42: the track band follows the rule every frame and ends under his board
    snowFx.powderShade.value = POWDER_SHADE(tf0);
    if (trackBand) {
      trackBand.mesh.visible = true;
      updateTrackBand(trackBand.mesh, trackBand.data, tf0, camera, TRACK_END(tf0) - 0.05);
    }
  } else {
    forest.on.value = 0;
    snowFx.powderShade.value = 0;
    if (trackBand) trackBand.mesh.visible = false;
  }
  // T03d2: per-shot prop scale. The map props (S16/S17 house, wreath, banners) read at another
  // scale than the world shots; every frame every object gets its scale back from the shot, so
  // nothing leaks. Banner cloths scale about their own centre (userData.clothParts) so the
  // measured box centre does not move; the posts follow from the ground.
  const scl = mod.scale || {};
  const sroot = mod.scaleRoot || {};
  // T39: ONE factor on all the present sizes during the flight - the presents grow from 0.58 to
  // their full map size as the camera climbs; the gates carry their own size tracks instead.
  // T66a: mod.mapSize replaces it per thing (each present its own size track, 1 = at rest)
  const mf = mod.mapScale ? (typeof mod.mapScale === "function" ? mod.mapScale(tf0) : mod.mapScale) : 1;
  const msz = mod.mapSize || {};
  for (const [name, g] of Object.entries(objects)) {
    const raw = scenS[name] !== undefined ? scenS[name] : hillScale[name] !== undefined ? hillScale[name] : scl[name];
    const s = typeof raw === "function" ? raw(tf0) : (raw ?? 1);
    if (name === "banner2026" || name === "banner2027" || name === "wreath") {
      // T15h1: on the map the cloth stands taller (mod.clothY) so a leaning cloth shows the
      // original's front-face proportions; the scale is about the cloth centre, so the measured
      // box centre does not move
      const cy = mod.clothY?.[name];
      const fy = cy === undefined ? 1 : (typeof cy === "function" ? cy(tf0) : cy);
      if (name !== "wreath") for (const m of g.userData.clothParts) {
        m.scale.set(s, s * fy, s);
        // T40: a banner the scenery helper places scales as ONE rigid piece about its foot: the
        // cloth shrinks toward the root together with the posts (extras scale about theirs),
        // instead of staying at its model height 1.36 above the root - at S06's 24 m cap that
        // left the cloth ~35 px high in the picture. The position is written EVERY frame (the
        // factor is s only for scenery-scaled banners, 1 elsewhere), so a shot without a table
        // (S15-S17) gets the model height back and nothing leaks between shots.
        m.position.y = (m.userData.baseY ?? 1.36) * (scenS[name] !== undefined || hillScale[name] !== undefined ? s : 1);
      }
      // T15h1: the cloth's own-centre scale leaves the corner studs at their places, so below
      // about x0.95 the measured box is pinned by the studs and cannot shrink; mod.scaleRoot
      // scales the WHOLE banner about its base instead (what the S16 solve fitted: the studs
      // move in with the cloth, the lean lever scales with it). Reset every frame like the rest.
      const sr = sroot[name];
      const srv = sr === undefined ? 1 : (typeof sr === "function" ? sr(tf0) : sr);
      g.scale.setScalar(srv);
      // T15h1 (session 89): the posts (extras, not measured) must shrink WITH the cloth. Left at
      // s alone, at scaleRoot < 1 (S16 534-550) they tower over the shrunken cloth as bare poles
      // with the cloth floating between them; scaling by s*srv makes the post:cloth proportions
      // match the resting state (srv=1 everywhere else, so only S16 banner2027 changes).
      if (extras[name]) extras[name].scale.setScalar(s * srv);
    } else {
      const mfv = msz[name] ? msz[name](tf0) : mf;
      g.scale.setScalar((BASE_SCALE[name] || 1) * s * mfv);
    }
  }
  // T15h1: the closing-map diorama. As the camera rises, the map things lean back about their
  // base so every front face is seen from a fixed angle above the original's slope (keys: the
  // banners are equally wide at 560 and 594 - no perspective - and each thing shows its front).
  // mod.lean[name] = the target (pitch - tilt) in degrees; tilt = max(0, pitch - lean), so the
  // lean ramps in with the pull-back and is zero while the camera is low (526-531). The thing is
  // then shifted so its 3D centre (and with it the measured box centre) does not move; the base
  // lifts by the same amount, which at map distance reads as the thing standing on the slope.
  // Every shot without the entry resets, so nothing leaks between shots.
  {
    const hz = Math.hypot(p[0] - l[0], p[2] - l[2]);
    const pitchDeg = Math.atan2(p[1] - l[1], hz) * 180 / Math.PI;
    const lean = mod.lean || {};
    for (const name of MAP_LEAN_NAMES) {
      const a = lean[name];
      const g = objects[name];
      let rx = 0, dy = 0, dz = 0;
      if (a !== undefined) {
        const phi = Math.max(0, pitchDeg - a) * Math.PI / 180;
        rx = -phi;
        const ly = (g.userData.leanY || 0.4) * g.scale.y;
        dy = ly * (1 - Math.cos(phi));
        dz = ly * Math.sin(phi);
      }
      g.rotation.x = rx;
      // T39: the house stands turned +0.6 rad and the gift -0.5 rad about their upright axis
      g.rotation.y = (mod.yaw && mod.yaw[name]) || 0;
      if (rx) g.position.y += dy, g.position.z += dz;
      // the posts lean with the cloth; the wreath's loose balls stay on the snow
      if (extras[name] && name !== "wreath") {
        extras[name].rotation.x = rx;
        if (rx) {
          const ly = (extras[name].userData.leanY || 0.9) * extras[name].scale.y;
          extras[name].position.y += ly * (1 - Math.cos(-rx));
          extras[name].position.z += ly * Math.sin(-rx);
        }
      } else if (extras.wreath) extras.wreath.rotation.x = 0;
    }
  }
  // T39: the closing map's gates. On the map they are PLAIN (no gold lines, no studs, no heaps
  // of snow), the cloth keeps a little crimson emissive so it does not turn brown in this light,
  // the digits are bigger, matt and never glow, and the posts lean back about the SAME middle as
  // the cloth - with the balls on the cloth's upper corners. Reset every frame elsewhere.
  {
    const map = !!mod.map;
    const tk = (v, d) => (v === undefined ? d : typeof v === "function" ? v(tf0) : v);
    for (const name of ["banner2026", "banner2027"]) {
      const g = objects[name], ex = extras[name];
      const fy = tk(mod.clothY?.[name], 1);
      const m = g.userData.clothParts[0].material;
      // T51: in S15 the 2027 gate is a little darker (cloth (82,0,15), posts (94,58,58) in the
      // picture), the digits 1.28 times as big, matt gold #98867c until they light up, and the
      // cloth carries no gold lines along its edges (the studs stay)
      const s15 = !map && mod.id === "S15" && name === "banner2027";
      if (map) {
        g.traverse(o => { if (o.userData.plainHide) o.visible = false; });
        ex.traverse(o => { if (o.userData.mound) o.visible = false; });
        ex.rotation.x = g.rotation.x;
        ex.position.copy(g.position);
        const k = tk(mod.postThick, 1);
        for (const o of ex.children) {
          if (o.userData.ball) o.position.set(0.905 * o.userData.ball, 1.36 + 0.21 * fy, -0.03);
          else if (!o.userData.mound) o.scale.set(k, 1, k);
        }
        // T39 s252: the cloth's own albedo (#200008) under the map light (sun NdotL ~0.26 on the
        // +z face) renders near-black; the emissive carries the crimson. clothEm is the multiplier
        // (0.15 at f526 .. 0.5 at f541 .. 0.12 at f554); the base is a crimson so every frame
        // reads crimson (the task's 0.045 0 0.026 base was too weak - see decisions s252)
        m.emissive.setRGB(0.32, 0, 0.032);
        m.emissiveIntensity = tk(mod.clothEm, 1);
      } else {
        g.traverse(o => { if (o.userData.plainHide) o.visible = true; });
        ex.traverse(o => { if (o.userData.mound) o.visible = true; });
        for (const o of ex.children) {
          if (o.userData.ball) {
            // T87: scene 15 only - balls 1.16x at |x| .845 y 1.645, polished brass
            o.position.set((s15 ? 0.845 : 0.80) * o.userData.ball, s15 ? 1.645 : 1.625, -0.03);
            o.scale.setScalar(s15 ? 1.16 : 1);
            const bm = o.material;
            if (s15) { bm.color.set("#a89878"); bm.metalness = 1; bm.roughness = 0.34; }
            else { bm.color.set("#c99b7e"); bm.metalness = 0.4; bm.roughness = 0.35; }
          } else if (o.userData.foot) {
            // T87: the small crimson foot under each ball, scene 15 only
            o.visible = s15;
            o.position.set(0.845 * o.userData.foot, 1.583, -0.03);
          } else if (!o.userData.mound) {
            // T87: posts 1.12x as thick in scene 15
            o.scale.set(s15 ? 1.12 : 1, 1, s15 ? 1.12 : 1);
          }
        }
        if (m.userData.fillEm) m.emissive.copy(m.userData.fillEm);
        m.emissiveIntensity = 1;
        if (!m.userData.t51Base) m.userData.t51Base = m.color.clone();
        m.color.copy(s15 ? T51_CLOTH : m.userData.t51Base);
        const pm = ex.children.find(o => o.isMesh && o.geometry.type === "CylinderGeometry")?.material;
        if (pm) {
          if (!pm.userData.t51Base) pm.userData.t51Base = pm.color.clone();
          pm.color.copy(s15 ? T51_POST : pm.userData.t51Base);
        }
        // T87: the cords replace the old gold lines in every shot (hidden on the map only)
        const L51 = g.userData.label;
        if (L51) {
          if (s15) { L51.unlit.set("#ffffff"); L51.lit.setRGB(1.5, 1.17, 0.47); }
          else { L51.unlit.set("#d6a793"); L51.lit.set("#ffcf80"); }
        }
      }
      if (g.userData.digits) {
        const dm = g.userData.digits;
        dm.scale.setScalar(tk(s15 ? 1.28 : mod.digitScale, 1));
        dm.material.roughness = map || s15 ? 0.8 : 0.45;
        dm.material.metalness = map || s15 ? 0 : 0.2;
        // T87: scene 15 digits are flat painted (no bump); elsewhere the bevelled gold
        if (s15) { dm.material.map = dm.userData.paint; dm.material.bumpMap = null; }
        else { dm.material.map = dm.userData.bevel; dm.material.bumpMap = dm.userData.bevel; dm.material.bumpScale = 0.7; }
        dm.material.needsUpdate = true;
      }
    }
    if (extras.wreath) extras.wreath.visible = cast.has("wreath") && !map;
  }
  // every pose channel is written every time, so nothing leaks from one shot to the next
  const r = mod.rider || {};
  const tf = t * FPS; // the shot tracks are keyed in frames
  // T50: the boot variant / knee pads / leg thickness switch by frame - tall boots + pads only in
  // S01 (f < 32; T90: the extra long neck of scenes 1 and 2 ends with frame 31), the white toe
  // cap only f455-508; the legs are thicker in S01 (1.3) / S02 (1.15) while the tall boots are on
  const tall = tf < 32;
  // T74: the spin's white piping is f346-360; T95c: the white toe in its four windows, the white
  // ankle pad with it and in f393 to f417
  setBootStyle(rider, tall, t95cCapOn(tf), tf >= 346 && tf <= 360, t95cAnkleOn(tf));
  // T74 PART 1: the shaft and its ring scale in height per frame (low shoes in 312-345, 414-417
  // and 455-508; the shortest 418-454); the group's origin sits at the shaft's bottom
  const shaftK = t74ShaftK(tf);
  rider.boots.bootL.userData.shaft.scale.y = shaftK;
  rider.boots.bootR.userData.shaft.scale.y = shaftK;
  // T74 PART 3: the board's deck print by shot and frame (dashes, the lit underside, S15)
  setBoardStyle(rider, mod.id, tf);
  // T99o item 6: the hat's wool TONE, set for every frame here where setBoardStyle is called
  HAT_TONE.value = HAT_TONE_K(tf);
  // T91a: the new board of frames 0 to 49 (body2.js). The SEEN board is the one the ground step
  // (below) and the boxes read: the old slab is hidden while a new variant is on, and vice versa.
  {
    const b2 = rider.board.userData;
    const b2on = tf < 50 - 1e-6;
    b2.b2s1.visible = b2on && tf < 32 - 1e-6;
    b2.b2s2.visible = b2on && tf >= 32 - 1e-6;
    if (b2.mesh) b2.mesh.visible = !b2on;
  }
  // T91b: the new jacket and arms of frames 0 to 49 (body2.js); the neck wears the new jacket's
  // colour in the same window. Only visibility flags and the hands pointer change per frame - no
  // material is ever assigned anew (the tool exchanges materials, T90)
  {
    const j2on = tf < 50 - 1e-6;
    const s1 = j2on && tf < 32 - 1e-6;
    rider.jacket2[0].visible = s1;
    rider.jacket2[1].visible = j2on && !s1;
    for (const m of rider.jacketOld) m.visible = !j2on;
    rider.neckTube2[0].visible = s1;
    rider.neckTube2[1].visible = j2on && !s1;
    rider.body.userData.neckTube.visible = !j2on;
    for (const name of ["armL", "armR"]) {
      const a2 = rider.arms2[name];
      a2.visible = j2on;
      a2.userData.s1.visible = s1;
      a2.userData.s2.visible = j2on && !s1;
      rider.arms[name].visible = !j2on;
    }
    const ud = rider.body.userData;
    ud.hands = j2on
      ? (s1 ? [rider.arms2.armL.userData.s1.userData.mitten, rider.arms2.armR.userData.s1.userData.mitten]
        : [rider.arms2.armL.userData.s2.userData.mitten, rider.arms2.armR.userData.s2.userData.mitten])
      : rider.handsOld;
    // T91c: the boot pointer and the new parts' visibility are set BELOW the pose block, after
    // riderCentres has cached the boot centres from the old boots' meshes
  }
  // T45: the visor spark only f49-134; the dash eyes swap to the happy arches f502-525
  const hu = rider.head.userData;
  // T90: the close-up head of frames 32-49 (head2.js) swaps in here - BEFORE the pose block's
  // riderCentres, so the head centre, the aim hands' head box and the neck ball all follow the
  // variant; a pure function of tf, and never a material assignment (the tool exchanges materials)
  const h2on = tf >= 32 - 1e-6 && tf <= 49 + 1e-6;
  hu.headIn.visible = !h2on;
  hu.h2group.visible = h2on;
  hu.headVariant = h2on ? "new" : "old";
  hu.goggles = h2on ? hu.gogglesNew : hu.gogglesOld;
  hu.face = h2on ? hu.faceNew : hu.faceOld;
  hu.neckBall = h2on ? hu.neckBallNew : hu.neckBallOld;
  if (hu.glint) hu.glint.visible = h2on;
  // T95a: the head of frames 50 on is a second variant of the head parts (muzzle, face, goggle
  // rim, spark, eyes, ears, headphones); frames 0-49 keep the old ones exactly, so f10/f20 and
  // the f36-49 close-up head stay pixel-identical
  const hNew = tf >= 50 - 1e-6;
  const arches = tf >= 502 && tf <= 525;
  const t95 = hu.t95a;
  if (t95) {
    t95.group.visible = !h2on && hNew;
    for (const m of t95.old) m.visible = !h2on && !hNew;
    t95.spark2.visible = tf >= 49 && tf <= 134;
    for (const m of t95.eyeDash2) m.visible = !arches;
    for (const m of t95.eyeArch2) m.visible = arches;
  }
  if (hu.spark) hu.spark.visible = tf >= 49 && tf <= 134 && !hNew;
  for (const m of hu.eyeDash) m.visible = !arches && !hNew;
  for (const m of hu.eyeArch) m.visible = arches && !hNew;
  for (const name of ["legL", "legR"]) {
    const pad = rider.legs[name].userData.pad;
    if (pad) {
      pad.visible = tall;
      pad.rotation.y = mod.id === "S01" ? -4 * DEG : mod.id === "S02" ? -24 * DEG : 0;
    }
  }
  const thick = tall ? (mod.id === "S01" ? 1.3 : mod.id === "S02" ? 1.15 : 1) : 1;
  // T15p: the size of the WHOLE rider - body, head, board and boots together - on top of
  // riderScale and boardScale. The neck and headScale channels are gone: they scaled one part
  // alone (the build gate reads the head/body ratio, the rider gate the head size in the
  // picture); one build for the whole film, the factor track is linear, 1 where nothing is given
  const bd = r.build ? r.build(tf) : 1;
  // T15p: headLift - the middle of the head is DERIVED (unifyRider puts it on the camera ray
  // through the pre-unify head place), so the rig's HEAD_Y sets the head's place in the picture
  // while the build keeps the proportions. The pos keys were fitted for the old rig; headLift
  // shifts the ray (and with it the whole figure: D, the leg reach and the hips follow) without
  // touching the board or the body's anchor on the boots. Body space, positive = head lower.
  const hl = r.headLift ? r.headLift(tf) : 0;
  const v = r.pos ? r.pos(tf) : [0, 0, 0];
  rider.root.position.set(v[0], v[1], v[2]);
  // T10b: the ground trick below scales the root about the camera; seek() draws several times,
  // so the rest scale is reset with every other channel or the scale would accumulate
  rider.root.scale.setScalar(RIDER_BASE * bd);
  // T15b: bodyTurn turns the BODY after the board - root yaw gains it, the board's local yaw
  // loses it - so the board's world orientation (slope, side, size, steady, boots) does not move
  // at all while the hips and shoulders swing round over the boots and the legs uncross
  const bt = r.bodyTurn ? r.bodyTurn(tf) : 0;
  rider.root.rotation.y = (r.yaw ? r.yaw(tf) : 0) + bt;
  rider.board.rotation.x = r.boardRoll ? r.boardRoll(tf) : 0;
  rider.board.rotation.y = (r.boardYaw ? r.boardYaw(tf) : 0) - bt;
  rider.board.rotation.z = r.boardPitch ? r.boardPitch(tf) : 0;
  // T03d2: the rocker tips give the side-on board real silhouette height; in the air spins the
  // original board reads flat and thin, so spin frames scale the board down. riderScale scales the
  // body about body-local y 0.5 (the body box centre), so the body centre does not move
  // T15p: the neck channel is gone - the build (HEAD_Y, LEG_LEN, BOOT_SCALE) and the per-shot
  // build channel carry the size; the board no longer scales with a neck
  const rk = r.riderScale ? r.riderScale(tf) : 1;
  rider.board.scale.setScalar(r.boardScale ? r.boardScale(tf) : 1);
  rider.body.scale.setScalar(rk);
  // T15g1: crouch brings the whole upper body (jacket, head, arms) down toward the boots - the
  // original crouches at 102-114, 273-291, 333-345, 426-454, 483; the legs bridge compresses
  const cr = r.crouch ? r.crouch(tf) : 0;
  // T15g1 session 73: the crouch also FOLDS the torso at the hips (the original's crouch is a
  // fold over the board, not a stand lowered). The rotation pivots at the hips, not at the body
  // origin: rotate about the origin, then shift so the hip point stays where it was
  const fold = CROUCH_FOLD * cr;
  rider.body.rotation.x = fold;
  rider.body.position.y = 0.07 + BODY_CEN * (1 - rk) - CROUCH_DROP * cr + HIP_Y * (1 - Math.cos(fold));
  rider.body.position.z = -HIP_Y * Math.sin(fold);
  // T15g2: x is reset too - applyShot runs once per lens sample and every channel it reads must be
  // reset here or the samples smear (session 75 found body.position.x leaking across samples once
  // anything wrote it; the base is 0, nothing else ever writes it)
  rider.body.position.x = 0;
  rider.body.rotation.z = r.lean ? r.lean(tf) : 0;
  // T15k: unifyRider writes body.quaternion (the derived jacket axis carries its own yaw); the
  // rotation syncs back from it, so y must be reset like x and z or the next call would read the
  // previous seek's derived yaw as the channels' pose and the head's line of sight would feed on
  // itself (the repeat gate caught exactly that: 2.86 of 255)
  rider.body.rotation.y = 0;
  rider.head.rotation.z = r.headTilt ? r.headTilt(tf) : 0;
  // T15b: headNod pitches the head about its own x (the head rotation order is YXZ: turn = y,
  // nod = x, tilt = z), so the face can stay level while the body leans or spins
  rider.head.rotation.x = r.headNod ? r.headNod(tf) : 0;
  // T09: look direction and the arms. headTurn rotates the head about y (the face turns);
  // each arm channel is [spread, pitch, twist]: spread opens the arm away from the body
  // (rotation.z = s*spread), pitch swings it forward (-) or back (+) (rotation.x), twist
  // rotates about the arm's own axis. The rest hang is spread 0.16, pitch 0, twist 0.
  rider.head.rotation.y = r.headTurn ? r.headTurn(tf) : 0;
  for (const [name, s] of [["armL", -1], ["armR", 1]]) {
    const a = r[name] ? r[name](tf) : [0.16, 0, 0];
    const arm = rider.arms[name];
    arm.rotation.set(a[1] ?? 0, a[2] ?? 0, s * (a[0] ?? 0.16));
    rider.arms2[name].rotation.copy(arm.rotation);
  }
  // T03d3/T15p: headScale is gone - the head scales with the body like every other part (the
  // build gate reads the head/body ratio and fails when one part scales alone); the whole rider
  // scales with the build channel above. Reset to 1 every call like every other channel
  rider.head.scale.setScalar(1);
  const bo = r.boardOff ? r.boardOff(tf) : [0, 0, 0];
  rider.board.position.set(bo[0], bo[1], bo[2]);
  // T10b: the boots hang on the board, so the legs must reach from the hips (body space) down to
  // the boots (board space). T15g1: the bridge (with its tuck when a span grows past the trouser)
  // lives in capybara.js so the offline fitters pose it identically
  // T15k: the head's place is DERIVED - unifyRider puts the middle of the head on the point its
  // line of sight gives - so reset it to the build position every call or the next call would read
  // the last seek's derived head place as the channels' pose and the derivation would feed on
  // itself (the repeat and place gates caught exactly that)
  rider.head.position.set(0, HEAD_Y - hl, 0);
  // T49: the head and the board are PLACED from the measured table (src/pose.js): the board's
  // point, its size and its turn (the camera's quaternion times Euler(roll, turn, pitch, YZX)),
  // the root 0.03 S below the board's point along the board's own up so the deck's middle
  // (0, 0.03, 0) lands exactly on it; the head's middle at its own point and depth with no
  // rotation; body offset 0 rotation 0 scale 1 - the lean, the crouch and the twist now come out
  // of where the head and the board are (unifyRider derives the body from head + boots). The
  // channels above still run and are superseded here; S16/S17 have no rows and keep them.
  const ps = rider.root.visible ? poseAt(mod.id, tf) : null;
  if (ps) {
    riderCentres(rider);
    const S = RIDER_BASE * bd;
    const FP = camera.projectionMatrix.elements[5] * (H / 2);
    const Db = (S * FP) / ps[5], Dh = (S * FP) / ps[2];
    _pe.set(ps[8] * DEG, ps[6] * DEG, ps[7] * DEG, "YZX");
    _pq.copy(camera.quaternion).multiply(_peq.setFromEuler(_pe));
    rider.board.quaternion.copy(_pq);
    rider.board.position.set(0, 0, 0);
    rider.board.scale.setScalar(1);
    rider.root.rotation.set(0, 0, 0);
    rider.root.scale.setScalar(S);
    _pv.set(((ps[3] - W / 2) * Db) / FP, ((H / 2 - ps[4]) * Db) / FP, -Db);
    camera.localToWorld(_pv);
    _pv2.set(0, 1, 0).applyQuaternion(_pq);
    rider.root.position.copy(_pv).addScaledVector(_pv2, -0.03 * S);
    rider.body.position.set(0, 0, 0);
    rider.body.rotation.set(0, 0, 0);
    rider.body.scale.setScalar(1);
    rider.head.rotation.set(0, 0, 0);
    rider.root.updateMatrixWorld(true);
    _pv.set(((ps[0] - W / 2) * Dh) / FP, ((H / 2 - ps[1]) * Dh) / FP, -Dh);
    camera.localToWorld(_pv);
    rider.head.position.copy(rider.body.worldToLocal(_pv)).sub(rider.root.userData.cHead);
    rider.root.updateMatrixWorld(true);
  }
  // T91c: the new trousers and boots of frames 0 to 49: the old legs and the old seat hide while
  // the new ones show. AFTER the pose block above, which runs riderCentres the first time and
  // caches the boot centres from the old boots' MESHES - hiding them earlier would cache a NaN
  // centre and poison every frame. The boots hide PER MESH, not per group: the tool's contact and
  // build walks read each mesh's own visible flag and descend through hidden groups, so a group
  // flag alone would still feed the old boots to the deck measurement. The old boots themselves
  // are left to setBootStyle from frame 50 on (it rewrites every mesh flag there).
  {
    const j2on = tf < 50 - 1e-6;
    const s1 = j2on && tf < 32 - 1e-6;
    const setMeshVis = (o, v) => o.traverse(m => { if (m.isMesh) m.visible = v; });
    rider.legs2.L.visible = j2on;
    rider.legs2.R.visible = j2on;
    rider.legs3.L.visible = !j2on;
    rider.legs3.R.visible = !j2on;
    // T95c: the old lathes are hidden in BOTH windows - legs2 wears the close-ups (tf < 50) and
    // bridgeLegs3's tubes the rest; left visible they sat in their build pose in front of the
    // boots (the cream mass at f84) and inflated every measured body box
    for (const o of [rider.legs.legL, rider.legs.legR]) o.visible = false;
    rider.seat.visible = !j2on;
    rider.seat2[0].visible = s1;
    rider.seat2[1].visible = j2on && !s1;
    for (const n of ["bootL", "bootR"]) {
      const h = rider.boots2[n];
      h.visible = j2on;
      h.userData.v1.visible = s1;
      h.userData.v2.visible = j2on && !s1;
      setMeshVis(h.userData.v1, s1);
      setMeshVis(h.userData.v2, j2on && !s1);
      if (j2on) setMeshVis(rider.boots[n], false);
    }
    rider.body.userData.bootPtr = { bootL: s1 ? rider.boots2.bootL.userData.v1 : rider.boots2.bootL.userData.v2, bootR: s1 ? rider.boots2.bootR.userData.v1 : rider.boots2.bootR.userData.v2 };
  }
  // T74 PART 2: bridgeLegs' third argument is now the BIG AIR's lean (0..1), not the trouser
  // margin (the margin is 0 now - the leg runs INTO the shaft); hemAt's third column is the
  // lean-away angle in degrees, at most 1 over 30
  const lean = Math.min(1, Math.max(0, (hemAt(tf) || [0, 0, 0])[2] / 30));
  // T95c: from frame 50 on the new puffy legs of bridgeLegs3 replace the old bridge (the hips
  // inside the hem, the tube rebuilt at its true length); the old bridge keeps frames 0-49
  if (tf >= 50 - 1e-6) bridgeLegs3(rider, false, lean, thick, shaftK);
  else bridgeLegs(rider, false, lean, thick);
  // T15k: the body is derived from the board - boots on the board, head on its line of sight, the
  // jacket's axis along the way from the boots to the head - so the rider is one piece in every
  // frame (the legs gate); the legs are bridged again in the new body frame after it
  // T15v2/T15w: in the S10 air spin (346-360) the body's axis follows the board's roll (the rider
  // is glued to the board in the air), so the board can roll to show its top deck at f348 and the
  // legs gate's q2 stays near 0 through the spin; 0 everywhere else - every other frame keeps the
  // camera-ray axis. The original keeps his body more upright at 346-350 than this does; the
  // residual is the ray rig's head placement, T15w's (head/pose), not the lean solve's.
  const follow = mod.id === "S10" && tf >= 346 && tf <= 360 ? 1 : 0;
  // T26: the calm head - the shot's anchor quaternion for this frame (null where the shot has
  // none); unifyRider writes it as the head's world rotation just before the head's place
  // T91e: the neck tube's front draws in past the new jacket's front in frames 0-49 (there the
  // old fit bulged in front of the slimmer chest and hid the zip slider); from 50 on the old
  // jacket and the old tube fit, so the flag is off and those frames are untouched
  if (rider.root.visible) unifyRider(rider, camera.position, chestAt(mod.id, tf), follow, calmAt(tf), camera.quaternion, hemAt(tf), tf < 50 - 1e-6);
  // T49: the boots' toes point to the board's toe side (+z local); where that side faces away
  // from us (the table's turn cosine below -0.2, in full from -0.8, smooth in between) both
  // boots turn on the spot towards where the chest points, at most 100 degrees. A pure function
  // of time: reset to 0 whenever the rule is off. The half turn unifyRider may have given the
  // board counts 180 degrees further. The bridgeLegs anchor (0, BOOT_TOP, 0) is invariant under
  // a turn about the boot's own y.
  // T60: the toes are turned outwards .16 rad (left -, right +) about the upright, ALWAYS, and
  // the turn towards the legs is ADDED to it. The weight's cosine takes the pose table's turn
  // ALONE - the board's half turn belongs in the angle (it is already in the board matrix the
  // chest direction is measured against) but not in this cosine, which made the boots turn
  // wrongly in every shot with the half turn.
  const TOE_OUT = 0.16;
  rider.boots.bootL.rotation.y = -TOE_OUT;
  rider.boots.bootR.rotation.y = TOE_OUT;
  if (ps) {
    const c = Math.cos(ps[6] * DEG);
    const k = c < -0.2 ? smooth01((-0.2 - c) / 0.6) : 0;
    if (k > 0) {
      rider.root.updateMatrixWorld(true);
      _bi2.copy(rider.board.matrixWorld).invert();
      for (const [name, s] of [["bootL", -1], ["bootR", 1]]) {
        _pv.set(0, 0, 1).transformDirection(rider.body.matrixWorld).transformDirection(_bi2);
        const ang = Math.atan2(_pv.x, _pv.z);
        rider.boots[name].rotation.y = s * TOE_OUT + Math.sign(ang) * Math.min(Math.abs(ang), 100 * DEG) * k;
      }
    }
  }
  // T74 PART 1: seen from the side - the chest's angle beyond 52 degrees, fully from 70 on - the
  // boot that stands FARTHER from the camera turns 1.15 rad away from us (the sign from the toe's
  // cross with the camera direction), so one sees its back and not two boots in step
  const chest74 = chestAt(mod.id, tf);
  if (chest74 !== null && chest74 !== undefined) {
    let ang74 = ((chest74 % 360) + 360) % 360;
    if (ang74 > 180) ang74 -= 360;
    const k74 = smooth01((Math.abs(ang74) - 52) / 18);
    if (k74 > 0) {
      rider.root.updateMatrixWorld(true);
      let far = null, farD = -1;
      for (const name of ["bootL", "bootR"]) {
        rider.boots[name].getWorldPosition(_pv2);
        const d = _pv2.distanceToSquared(camera.position);
        if (d > farD) { farD = d; far = name; }
      }
      if (far) {
        const boot = rider.boots[far];
        boot.getWorldPosition(_pv2);
        _pv.set(0, 0, 1).transformDirection(boot.matrixWorld);
        _pv3.subVectors(camera.position, _pv2).normalize();
        _pv4.crossVectors(_pv, _pv3);
        boot.rotation.y += -Math.sign(_pv4.y) * 1.15 * k74;
      }
    }
  }
  // T15m: the legs keep the boot-line frame the body had before the chest turned it - the jacket,
  // arms and head turn over the hips, the trouser anchors stay on the boots (the legs gate)
  // T95c: and again in the new body frame unifyRider just wrote
  if (tf >= 50 - 1e-6) bridgeLegs3(rider, true, lean, thick, shaftK);
  else bridgeLegs(rider, true, lean, thick);
  // T91c: the new legs of frames 0 to 49 stand boot-to-hem in the body frame the bridge just
  // wrote; the new boots take the old boots' turn about their own uprights, and the new seat
  // mirrors the old one's size from the lean
  if (tf < 50 - 1e-6) {
    placeLegs2(rider, camera, tf);
    for (const n of ["bootL", "bootR"]) rider.boots2[n].rotation.copy(rider.boots[n].rotation);
    const seat = rider.body.userData.seat;
    // s417: the new tubes are baggier than the old legs, so the seat shrinks inside them - at the
    // old seat's size it read as a smooth diaper bulge in front of the trousers
    for (const s of rider.seat2) { s.position.copy(seat.position); s.scale.copy(seat.scale); s.scale.x *= 0.7; s.scale.y *= 0.8; s.scale.z *= 0.7; }
  }
  // T15m: each mitten aims at its place in the original (the hands gate), mapped through the
  // head box the gate reads; a shot or frame without a target keeps the arm channels' pose
  if (rider.root.visible) {
    // T73 PART 9: a mitten the original does not show (null in HANDS) is behind the body - the
    // shoulder tucks in by .036, the arm shrinks to 1 - .22 of the share, and aimHands swings the
    // hidden hand's direction over, by that share, to .80 down along the body and .60 away
    const hid = hiddenShare(mod.id, tf);
    for (const [name, s] of [["armL", -1], ["armR", 1]]) {
      const arm = rider.arms[name];
      const h = hid[name === "armL" ? 0 : 1];
      arm.position.x = s * (0.120 - 0.036 * h);
      arm.scale.setScalar(1 - 0.22 * h);
      const a2 = rider.arms2[name];
      const sh = a2.userData.shift;
      a2.position.set(s * (0.120 - 0.036 * h) + sh[0], 0.438 + sh[1] - HIP_Y, 0);
      a2.scale.setScalar(1 - 0.22 * h);
    }
    const hd = handsAt(mod.id, tf);
    if (hd) { hd.hid = hid; aimHands(rider, camera, hd, tf < 50 - 1e-6 ? rider.arms2 : rider.arms); }
  }
  // T10b ground: enlarging the whole rider about the CAMERA by k = (H - a) / (H - h) leaves every
  // projected box untouched (the points only slide along their view rays) but brings the board's
  // lowest point h down to a: 0 on the snow, its own track height inside the jumps
  contactFade = 0;
  if (rider.root.visible) {
    let h = 1e9;
    const skip = new Set([rider.boots.bootL, rider.boots.bootR]);
    const walk = m => {
      if (skip.has(m)) return;
      const p = m.isMesh && m.visible && m.geometry?.attributes.position;
      if (p) for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (_v.y < h) h = _v.y; }
      for (const c of m.children) walk(c);
    };
    walk(rider.board);
    const H = camera.position.y;
    let w = 0;
    for (const [A, B] of JUMP_FRAMES) w = Math.max(w, Math.min(smooth01(tf - (A - 2.5)), 1 - smooth01(tf - (B + 1.5))));
    // T15b: at the take-off and landing keys the typed nose-up pitch digs the tail under the
    // snow; the trick's target never goes below the take-off budget (-0.06) so the board reads
    // as leaving the snow, not sinking into it (the scale is about the camera: the picture holds)
    // T74 PART 3: the board lies ON the snow, not in it and not over it - the target is 0.018
    // BELOW the surface on the snow (the ground gate wants 0.015..0.1 below), never lower, fading
    // out to nothing inside the jumps (w=1)
    let a = w * h - 0.018 * (1 - w);
    if (a < -0.018) a = -0.018;
    // T25: the contact patch is gone at 0.45 of height above the snow; a is the post-trick
    // lowest point (0 on the snow), so the patch is full where the board really touches
    contactFade = Math.max(0, Math.min(1, 1 - a / 0.45));
    // T77b: the board's shade fades with this same height in the air
    boardA = a;
    let k = (H - a) / (H - h);
    if (!(k > 0.3) || k > 3) k = 1;
    if (k !== 1) {
      const C = camera.position;
      rider.root.position.sub(C).multiplyScalar(k).add(C);
      rider.root.scale.setScalar(RIDER_BASE * bd * k);
    }
  }
  // T74 PART 2: the trouser cut is a body-space shader discard on the trouser cloth now (pantsMat's
  // uInvBody), not a world clip plane - it cuts only INSIDE the jacket so a bent knee outside it is
  // kept. Hand the cloth the body's inverse world matrix this frame, after the rider is placed (the
  // ground trick included) and before the draw.
  if (rider.root.visible) {
    rider.root.updateMatrixWorld(true);
    if (rider.body.userData.updateTrouserCut) rider.body.userData.updateTrouserCut();
  }
  // T99e: the rider's shadow - one more strip of the things' kind (scene.js THING_SHADE, slot 7),
  // starting at the ground point SEEN BEHIND the middle of the board: the ray from the camera
  // through the board's middle, met with the snow y 0, sent to the hill with forestMatrix. Not
  // the point straight below the board - in scene 12 the board is not exactly on the ground plane
  // and at f414 and f429 the shadow would lie beside it. A is that point plus (.03 -.012), B
  // plus (.42 -.079) (T99i item 3); w .06, k by RIDER_SHADE. Read AFTER the ground trick above:
  // before it the board still hangs at the pose table's height and the ray lands tens of metres
  // away. Slot 8, the rider's body, rides along (T99i item 3)
  if (mod.hillView) {
    // T99i item 3: the house's strip - A and B fixed, its strength k .35 up to f428 and .55
    // from f440 on (the table in scene.js carries A/B/w)
    thingShade.a[6].set(-2.06, 20.365, 0.12, HOUSE_SHADE_K(tf0));
    const bmesh = rider.board.userData.mesh;
    if (bmesh) {
      _bbT.setFromObject(bmesh);
      _bbT.getCenter(_pv3);
      _pv4.copy(_pv3).sub(camera.position);
      if (_pv4.y < -1e-4) {
        const tg = -camera.position.y / _pv4.y;
        _pv3.copy(camera.position).addScaledVector(_pv4, tg);
        const e = forest.h.value.elements; // row r = [e[r], e[3+r], e[6+r]]
        const w0 = e[0] * _pv3.x + e[3] * _pv3.z + e[6];
        const w1 = e[1] * _pv3.x + e[4] * _pv3.z + e[7];
        const w2 = e[2] * _pv3.x + e[5] * _pv3.z + e[8];
        if (Math.abs(w2) > 1e-6) {
          const hx = w0 / w2, hz = w1 / w2;
          const k = RIDER_SHADE(tf0);
          thingShade.a[7].set(hx + 0.03, hz - 0.012, 0.06, k);
          // T99i item 3: B is the ground point plus (.42, -.079); the end fade is .10 long
          thingShade.b[7].set(hx + 0.42, hz - 0.079, 0.1, 0);
          // T99i item 3: the ninth strip, the rider's body - .75 of the rider's strength,
          // 0 at both ends and smoothly full .06 inside (B.z/B.w carry the two fade lengths)
          thingShade.a[8].set(hx + 0.13, hz - 0.026, 0.085, 0.75 * k);
          thingShade.b[8].set(hx + 0.32, hz - 0.06, 0.06, 0.06);
        }
      }
    }
  }
  applyLight(mod, tf0);
  for (const [id, g] of decorCache) g.visible = id === mod.id;
  // T18b: the background group (one set of trees and hills per shot, hanging on the camera and
  // turning with it) - only the current shot's is visible
  for (const [id, g] of bgCache) g.visible = id === mod.id;
  for (const [id, g] of shadeCache) g.visible = id === mod.id;
  shadeWindow(mod, tf0);
  const dec = decorGroup(mod);
  dec.visible = true;
  // T52: the opening's own backdrop (shots 1 and 2): trees, hills, balls and shade hung at a
  // fixed distance from the camera; a no-op for every other shot (it resets the line mask)
  updateS0102(mod.id, camera, tf0, scene, { setShadeOvals, setShadeLine, rider, objects, extras });
  // T92: the opening's own furniture (the gate re-placed per frame, powder, cloud, sun pictures)
  updateOpening(mod.id, tf0, camera, { scene, rider, objects, extras });
  // T38: the map's trees lean with the pitch of the camera (the lean grows 0 -> 1 over
  // 30 -> 68.8 deg in the S16 climb; S17's resting camera holds it full)
  {
    const dx = l[0] - p[0], dy = l[1] - p[1], dz = l[2] - p[2];
    const dl = Math.hypot(dx, dy, dz) || 1;
    const pitch = Math.asin(Math.min(1, Math.max(-1, -dy / dl))) * 180 / Math.PI;
    applyMapLean(mod, mod.id === "S17" ? 1 : Math.min(1, Math.max(0, (pitch - 30) / 38.8)));
  }
  // T35: the per-shot needle haze and darkness factor (scene fog + fir/firIn colours)
  if (!new URLSearchParams(location.search).has('notrees')) applyTreeShot(scene, mod.id);
  const bg = backgroundGroup(mod, scene, SNOW_COLOR);
  if (bg) { bg.visible = true; updateBackground(mod, camera, tf0); }
  // T89/T99: the ground trim - where the foot line lies below our snow's horizon the field ends
  // at L and fades smoothly to the far snow's tone from 0.55 L; the wall behind goes on in nearly
  // the same tone. Shots without a BG2 entry keep amount 0
  {
    const b2 = bg && bg.userData.bg2;
    if (b2) {
      const foot = bg.userData.foot(tf0) + (bg.userData.footFix ? bg.userData.footFix(tf0) : 0);
      const w = Math.min(1, Math.max(0, (-foot - 0.05) / 0.2));
      const ws = w * w * (3 - 2 * w);
      if (ws > 0.001) {
        const L = 0.97 * camera.position.y / Math.tan(-foot * Math.PI / 180);
        uTrim.value.set(380 + (Math.min(0.55 * L, 395) - 380) * ws, 390 + (Math.min(L, 395) - 390) * ws, ws);
        uTrimCol.value.fromArray(b2.farSnowLin);
      } else {
        uTrim.value.z = 0;
      }
    } else {
      uTrim.value.z = 0;
    }
  }
  snowAir.update(t, camera, mod.id);
  trail.update(tf0, camera, ground.material.color);
  // T16: the map trees' garlands brighten with the trail's light schedule (the original's
  // tree dots are faint at 560 and strung bright by 618): k lifts the "lit" look's dots from
  // near-dark to full; at 546-554 (share 0) the trees show baubles only, like the original
  const k = 0.18 + 0.82 * trailShare(tf0);
  lookMaterials("lit").light.color.setRGB(2.0 * k, 1.4 * k, 0.8 * k);
  // session 61: the colour scale alone left visible tan dots at 560-576 (the original's tree
  // band is plain white until ~590); the opacity fade hides the dots entirely early and is 1
  // by the time the original strings them up (share ~0.7)
  lookMaterials("lit").light.opacity = Math.min(1, k * 1.2);
  greet.update(tf0);
  for (const w of dec.userData.win) {
    const on = tf >= w.f0 && tf <= w.f1;
    if (w.set) w.set(on); else w.o.visible = on;
  }
  // T40: a thing the scenery block placed keeps its place (the reset would send it to (0,0,0)
  // behind the rider; only the place-track things and the unplaced ones are reset here)
  for (const name of Object.keys(objects)) if (!mod.place?.[name] && !scen[name] && hillScale[name] === undefined) objects[name].position.set(0, 0, 0);
  // T18f: the sink - each thing is enlarged by 1/(1-share) about its base and lowered by the
  // same share of its height, so the visible part keeps its size while the bottom lies under
  // y 0 (the sits gate). place/size clamp what is under the snow to the snow line, so the
  // measured boxes do not move. Written after every position reset, so nothing accumulates
  for (const name of Object.keys(SINK_SHARE)) {
    const g = objects[name];
    if (!g.visible) continue;
    const k = 1 / (1 - SINK_SHARE[name]);
    g.scale.multiplyScalar(k);
    g.position.y -= (k - 1) * thingH[name] * g.scale.y / k;
  }
  // the snow lips follow their thing's transform, lifted back to the snow line (the thing sank)
  const noring = typeof location !== "undefined" && location.search.includes("noring");
  for (const [name, lp] of Object.entries(lips)) {
    const g = objects[name];
    lp.visible = g.visible && !noring && !mod.map;
    if (!g.visible) continue;
    const k = 1 / (1 - SINK_SHARE[name]);
    // s219: the ring keeps its size up to 10 m and shrinks with distance beyond (constant
    // angular size), so the high map views do not carry eight white collars the original
    // does not have; the centre stays on the thing's foot
    // s220: the ring follows its THING. The geometry bakes the foot centre (cx, cz) measured with
    // the thing at the origin, so the group must sit at the thing's own place and shrink about the
    // foot: x = g.position + g.scale * cx * (1 - s) (and the same for z), d to the thing, not to cx cz
    const [cx, cz] = lp.userData.c;
    const d = Math.hypot(camera.position.x - g.position.x, camera.position.z - g.position.z);
    const s = Math.min(1, 10 / d);
    lp.position.set(g.position.x + g.scale.x * cx * (1 - s), g.position.y + (k - 1) * thingH[name] * g.scale.y / k, g.position.z + g.scale.z * cz * (1 - s));
    lp.quaternion.copy(g.quaternion);
    lp.scale.set(g.scale.x * s, g.scale.y * s, g.scale.z * s);
    // T99s: in S09/S10 the bell's snow ring shrinks under the bell (snow_ring_in_scenes_9_and_10:
    // width .36); the hollow disc carries the foot. s481: the sits gate reads the ring's crest,
    // which must stay above the snow, so the ring is sunk only until a thin lip shows (the
    // hollow's multiply darkens it over the front half, the rest reads as the soft snow edge the
    // original has at the rim); the table's .42 is the hollow's depth, not a sink of the ring
    if (name === "bell" && (mod.id === "S09" || mod.id === "S10")) {
      lp.scale.multiplyScalar((0.36 * 0.874) / lp.userData.w0);
      lp.position.y -= Math.max(0, lp.userData.crest * lp.scale.y - 0.03);
    }
  }
  // T99s: the foot hollow follows the near bell - its place, turn and scale at height 0. After
  // the sink and the lips so the disc matches the bell as it is drawn; the far bell and the map
  // carry no hollow
  {
    const g = objects.bell;
    bellHollow.visible = (mod.id === "S09" || mod.id === "S10") && !bellFar && g.visible && !mod.map;
    if (bellHollow.visible) {
      bellHollow.position.set(g.position.x, 0, g.position.z);
      bellHollow.rotation.y = BELLDATA.turn * Math.PI / 180;
      bellHollow.scale.set(g.scale.x * 0.874, g.scale.y * 0.874, g.scale.z * 0.874);
    }
  }
  // T25: each thing gets one dark contact spot at its foot moved 0.35 of its height towards the
  // camera (the camera is so low that five pixels are a quarter of a unit on the snow). The
  // spots alone read as contact; the snow lips and the sink carry the rest. Written after every
  // position reset, so nothing accumulates
  {
    let slot = 0;
    for (const name of THING_NAMES) {
      const g = objects[name], u = contact.things[slot++];
      // T99s: in S09/S10 the bell's round contact spot is off - the snow hollow carries the contact
      if (!g.visible || mod.map || (name === "bell" && (mod.id === "S09" || mod.id === "S10"))) { u.w = 0; continue; }
      const h = thingH[name] * g.scale.y;
      // T30: the spot's middle AT the thing (the old 0.35 h offset towards the camera dragged the
      // dark patch below the foot and made it as wide as the thing)
      u.set(g.position.x, g.position.z, h, 1);
    }
  }
  // T54: the closing map's own small models - the ten presents and the two gates drawn from
  // above the way the original draws them. In S16/S17 the close-up parts hide and the small
  // model stands in their place (the two small gates from f543 on, the big 3D gate before it,
  // posts and balls of the big gate included); every other shot keeps the close-up parts.
  // The contact rings and spots are off on the map: the stand-ins' shadows carry the contact.
  if (mapThings) {
    for (const name of MAP_NAMES) {
      const g = objects[name];
      const base = mapBase.get(name) || [];
      const th = mapThings[name];
      if (mod.map) {
        // T66b: BOTH gates swap to their standing big model for f526-542 and to their small
        // overhead model from f543 on; the 3D body never shows on the map
        g.children.forEach((c, i) => { c.visible = c.userData.mapThing ? false : false; });
        if (name.startsWith("banner") && extras[name]) extras[name].visible = false;
        if (th && th.big) {
          const showBig = tf0 < 543;
          setShown(th.big.group, showBig);
          setShown(th.big.posts, showBig);
          if (showBig) { g.updateWorldMatrix(true, false); th.big.posts.matrix.copy(g.matrixWorld); }
        }
      } else {
        g.children.forEach((c, i) => { if (c.userData.nearFar) return; c.visible = c.userData.mapThing ? false : base[i] !== false; });
        if (th && th.big) { setShown(th.big.group, false); setShown(th.big.posts, false); }
      }
    }
    // T58: the mid-leg foot offsets. placeMapThings rebuilds every map model from th.P each
    // frame (the group's own place never reaches it), so the house/stocking climb offsets live
    // in mod.mapOff as deltas from the resting foot; shots without the table reset to base
    for (const name of MAP_NAMES) {
      const th = mapThings[name];
      th.P.copy(mapBaseP[name]);
      const tab = mod.mapOff && mod.mapOff[name];
      if (tab) { const o = tab(tf0); th.P.x += o[0]; th.P.y += o[1]; th.P.z += o[2]; }
    }
    if (mod.map) placeMapThings(mapThings, tf0, camera, objects, msz);
    else for (const th of Object.values(mapThings)) {
      // s298: per-mesh, so the sits gate (which walks the meshes of hidden groups) skips them
      setShown(th.group, false);
      if (th.posts) setShown(th.posts, false);
      if (th.big) { setShown(th.big.group, false); setShown(th.big.posts, false); }
    }
  }
  applyGlow(t);
  // T99s: the bell's ribbon blends its unlit and lit colours with the name's glow
  objects.bell.userData.near.userData.glowU.value = labelSlots[GLOW_NAMES.indexOf("bell")].g;
  applyRiderT73(mod, tf);
  applyRiderT74(mod, tf);
  // T39: the map's digits are matt gold #ac9970 until f534, fading to today's gold by f554;
  // applyGlow rewrites the colour every frame (to the unlit value at g = 0), so this runs after it
  if (mod.map) for (const name of ["banner2026", "banner2027"]) {
    const L = objects[name].userData.label;
    if (L) L.mat.color.set("#ac9970").lerp(L.unlit, clamp((tf0 - 534) / 20, 0, 1));
  }
  // T15: the snow effects. The anchor is the board's true (post-trick) world position; the
  // groove path re-runs the same trick per past frame so it stays under the board on screen.
  {
    const riderOn = rider.root.visible;
    let anchor = null, goggle = null;
    // T96b: the pink contact band is limited to the nose tip in S11 alone
    contact.boardLine.tip.value = riderOn && mod.id === "S11" ? 1 : 0;
    const vel = _vel;
    vel.set(0, 0, 0);
    if (riderOn) {
      rider.root.updateMatrixWorld(true);
      // T49: the spray and the furrow start where the board cuts - the LOWER one of its two long
      // edges, not its middle. EXCEPTION: the white blobs in front of the board's underside at
      // f102 (S04) and f333 (S10) come from the middle.
      const midA = MID_ANCHOR[mod.id];
      if (midA !== undefined && Math.abs(tf - midA) <= 1.5) {
        anchor = rider.board.localToWorld(_anchor.set(0, 0, 0));
      } else {
        const e1 = rider.board.localToWorld(_anchor.set(0, 0.03, -0.13));
        const e2 = rider.board.localToWorld(_anchor2.set(0, 0.03, 0.13));
        anchor = e1.y <= e2.y ? e1 : e2;
      }
      // T77b (PART 2 of T77): the board's shade is the line of its LOWER EDGE IN THE PICTURE.
      // 16 rings along the board; of each ring every point is projected (a point under the snow
      // counts at height 0) and the one lying lowest in the picture is kept; the 16 places in
      // pixels of the 720 x 1280 picture, the board's middle pixel and the per-frame strengths
      // go to the snow shader (src/scene.js). The T31 line under the footprint is gone
      const bw = rider.board;
      // T99j item 1: the line follows the board that is SHOWN - the regular slab (userData.mesh)
      // is hidden up to f49 while the two new boards of body2.js wear (f0-31 b2s1, f32-49 b2s2)
      const b2g = tf < 32 - 1e-6 ? bw.userData.b2s1 : tf < 50 - 1e-6 ? bw.userData.b2s2 : null;
      const mesh = b2g ? b2g.userData.mesh : bw.userData.mesh;
      const str = boardShadeAt(mod.id, tf);
      const L = contact.boardLine;
      L.on.value = 0;
      if (mesh && str) {
        // in the air both strengths fade: x (1 - height/.10), at least 0; boardA is the
        // post-trick lowest point and sits 0.018 below the snow ON THE GROUND, so only the
        // height above that counts (s370: with the offset counted as height every grounded
        // frame lost 18% of both strengths and the band rendered a step too pale)
        const hf = boardA > 0.02 ? Math.max(0, 1 - (boardA - 0.02) / 0.08) : 1;
        const dS = str[0] * hf, pS = str[2] * hf;
        if (dS > 0.001 || pS > 0.001) {
          const pos = mesh.geometry.getAttribute("position");
          const M = mesh.matrixWorld;
          let ok = true;
          // T77b: the line is the board's LOWER SILHOUETTE in the picture - the lower convex
          // hull of every projected vertex (points under the snow count at height 0), resampled
          // to 16 places by arc length. A vertex hidden behind the board's body (a rocker tip
          // pointing away from the camera, as at f77) lies INSIDE the hull and cannot drag the
          // line into the deck the way a per-ring lowest vertex did
          const n = pos.count;
          if (n > _hp.x.length) {
            _hp.x = new Float64Array(n); _hp.y = new Float64Array(n);
            _hi = new Int32Array(n); _hx = new Float64Array(n); _hy = new Float64Array(n);
          }
          const PX = _hp.x, PY = _hp.y, idx = _hi;
          let m = 0, bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
          for (let i = 0; i < n; i++) {
            _lp.fromBufferAttribute(pos, i).applyMatrix4(M);
            if (_lp.y < 0) _lp.y = 0;
            _lp.applyMatrix4(camera.matrixWorldInverse);   // view space (its w is 1)
            if (_lp.z > -camera.near) continue;            // behind the camera: out of the hull
            _lp.applyMatrix4(camera.projectionMatrix);     // NDC (applyMatrix4 divides by w)
            if (!isFinite(_lp.x) || !isFinite(_lp.y)) continue;
            PX[m] = (_lp.x + 1) * 0.5 * W; PY[m] = (1 - _lp.y) * 0.5 * H; m++;
            if (PX[m - 1] < bx0) bx0 = PX[m - 1]; if (PX[m - 1] > bx1) bx1 = PX[m - 1];
            if (PY[m - 1] < by0) by0 = PY[m - 1]; if (PY[m - 1] > by1) by1 = PY[m - 1];
          }
          // the board's own pixel size, the gate's n = max(box w, h): the reach is capped at a
          // fraction of it so the shade is a thin line on every board size
          const nPx = Math.max(bx1 - bx0, by1 - by0);
          if (m < 8) ok = false;
          else {
            for (let i = 0; i < m; i++) idx[i] = i;
            const sub = idx.subarray(0, m);
            sub.sort((a, b) => PX[a] - PX[b] || PY[a] - PY[b]);
            const hx = _hx, hy = _hy;
            let k = 0;
            for (let s = 0; s < m; s++) {
              const i = sub[s], x = PX[i], y = PY[i];
              // screen y is down: the picture-lower hull pops on cross >= 0
              while (k >= 2 && (hx[k - 1] - hx[k - 2]) * (y - hy[k - 2]) - (hy[k - 1] - hy[k - 2]) * (x - hx[k - 2]) >= 0) k--;
              hx[k] = x; hy[k] = y; k++;
            }
            const segLen = i => Math.hypot(hx[i + 1] - hx[i], hy[i + 1] - hy[i]);
            let total = 0;
            for (let i = 1; i < k; i++) total += segLen(i - 1);
            if (total < 1e-6) ok = false;
            else {
              let acc = 0, seg = 0;
              for (let t = 0; t < 16; t++) {
                const target = total * t / 15;
                while (seg < k - 2 && acc + segLen(seg) < target) { acc += segLen(seg); seg++; }
                const d = segLen(seg);
                const f = d > 1e-9 ? (target - acc) / d : 0;
                L.pts[t].set(hx[seg] + (hx[seg + 1] - hx[seg]) * f, hy[seg] + (hy[seg + 1] - hy[seg]) * f);
              }
            }
          }
          if (ok) {
            _lp.set(0, 0.047, 0).applyMatrix4(M).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
            if (!isFinite(_lp.x) || !isFinite(_lp.y)) ok = false;
            else L.centre.set((_lp.x + 1) * 0.5 * W, (1 - _lp.y) * 0.5 * H);
          }
          if (ok) {
            // T77b: the dark core stays tight (the original's core is ~4-8 px on every board);
            // the pink band reads the original's measured depth AND strength (BAND_REACH),
            // never weaker than the task table's pink strength, falling back to the table's
            // pink reach where the board was too far to measure (S05)
            const bs = bandAt(mod.id, tf);
            const rD = Math.min(str[1], 8);
            const rP = Math.min(bs === null ? str[3] : bs[0], 0.30 * nPx);
            const pS2 = bs === null ? pS : Math.max(pS, bs[1] * hf);
            L.dark.set(dS, rD);
            L.pink.set(pS2, rP);
            L.on.value = 1;
          }
        }
      }
      // T49: the speed of the board at the cutting edge, from 1.5 frames before to 1.5 after
      const v0 = poseBoardEdge(mod, tf - 1.5), v1 = poseBoardEdge(mod, tf + 1.5);
      if (v0 && v1) vel.set((v1[0] - v0[0]) / 0.1, (v1[1] - v0[1]) / 0.1, (v1[2] - v0[2]) / 0.1);
      goggle = rider.head.localToWorld(_goggle.set(0.09, 0.03, 0.17));
    } else {
      contact.boardLine.on.value = 0;
    }
    // T49: the furrow and the ground events read the same table-driven cutting edge; nothing
    // from 2 frames before to 2 frames after a jump (the board is in the air there)
    const samplePath = fk => {
      for (const [A, B] of JUMP_FRAMES) if (fk >= A - 2 && fk <= B + 2) return null;
      const p = poseBoardEdge(mod, fk);
      return p ? [p[0], p[2]] : null;
    };
    const pathAt = fk => poseBoardEdge(mod, fk);
    const rightV = _pv.set(1, 0, 0).applyQuaternion(camera.quaternion);
    rightV.y = 0;
    if (rightV.lengthSq() < 1e-8) rightV.set(1, 0, 0); else rightV.normalize();
    effects.update({ tf, mod, camera, anchor, vel, samplePath, labels: labelSlots, riderVisible: riderOn, goggle, pathAt, right: rightV, jumps: JUMP_FRAMES, edgeAt: fk => poseBoardEdge(mod, fk) });
    // T79 PART 1: the clouds stand on the rays of their pixels at the board's depth less the
    // window's front; the board's middle is its world position's distance to the camera
    const bd = riderOn ? _bd.setFromMatrixPosition(rider.board.matrixWorld).distanceTo(camera.position) : 0;
    clouds.update({ tf, mod, camera, riderOn, boardDepth: bd });
    // T96: the fountain stands .35 m behind the board's middle on the rays of its pixels
    fountain.update({ tf, mod, camera, boardDepth: bd });
    // T79 PART 2: the furrows stand on the rays of their picture points, .006 above the snow
    furrows.update({ tf, mod, camera });
  }
  // T78 PART 2: the shot's soft shade ovals (the board's own place feeds the b ovals; the board's
  // matrixWorld is fresh from the riderOn block above). Shots without a table keep the shade
  // they have - S01/S02 write theirs in updateS0102, S15 its shadeFrame in applyLight
  {
    const wins = T78_OVALS[mod.id];
    if (wins) {
      let bx = null, bz = null;
      if (rider.root.visible) {
        rider.board.updateWorldMatrix(true, false);
        bx = rider.board.matrixWorld.elements[12];
        bz = rider.board.matrixWorld.elements[14];
      }
      setShadeOvals(t78Ovals(mod, tf, bx, bz));
    }
  }
}
const _vel = new THREE.Vector3();
const _bd = new THREE.Vector3();
const _anchor = new THREE.Vector3();
const _anchor2 = new THREE.Vector3();
const _goggle = new THREE.Vector3();
// T77b: the scratch for the board's vertices on their way to the picture and the lower hull
const _lp = new THREE.Vector3();
const _hp = { x: new Float64Array(4096), y: new Float64Array(4096) };
let _hi = new Int32Array(4096);
const _hx = new Float64Array(4096), _hy = new Float64Array(4096);

let lastT = 0;

// seek(t, {samples}): the moment t as the average of `samples` drawings. Each drawing sits at
// a Halton sub-time within 1/60 s of t, never across a cut; the last drawing is the exact
// moment, so what is measured is always t itself.
// seek(t, {samples}): the moment t as the average of `samples` drawings (film.js): each drawing
// sits on a point of the lens and with the sun and sky light wobbling, all at the exact moment
// (the original has no shutter blur); the last state is the exact moment with no shift at all,
// because the tool measures with it.
async function seek(t, { samples = 1 } = {}) {
  t = clamp(t, 0, DURATION - 1e-6);
  const shot = shotAt(t);
  const mod = modules.get(shot.id);
  const a = shot.from / FPS + 1e-4, b = (shot.to + 1) / FPS - 1e-4;
  const n = Math.max(1, samples | 0);
  film.begin();
  for (let i = 0; i < n; i++) {
    const s = film.jitter(i);
    const ts = clamp(t + s.dt, a, b);
    applyShot(mod, ts);
    film.lens(s, mod, ts * FPS);
    film.draw(n);
  }
  applyShot(mod, t);
  // T55: the closing map's true lens defocus - R px disc radius per frame (0 before 634)
  film.compMat.uniforms.uR.value = mod.bokeh ? mod.bokeh(t * FPS) : 0;
  // T15r2: per-shot bloom pair. The closing map's bloom veil washed the thing detail out
  // (the map gate's fine read x0.5 of the original's); the map shots carry a lower pair so
  // the things and their textures keep their contrast, reset every frame like uR
  const bm = mod.bloom;
  film.compMat.uniforms.uB1.value = bm ? bm[0] : 0.3;
  film.compMat.uniforms.uB2.value = bm ? bm[1] : 0.22;
  film.compose();
  // T16: the greeting stays sharp over the blurred map: drawn after the post pass, no clear
  if (greet.group.visible) {
    renderer.setRenderTarget(null);
    renderer.autoClear = false;
    renderer.render(greet.scene, greet.cam);
    renderer.autoClear = true;
  }
  lastT = t;
}

function info() {
  const glow = {};
  for (const n of GLOW_NAMES) glow[n] = +glowAt(n, lastT).toFixed(3);
  return { shot: shotAt(lastT).id, glow, texts: { ...TEXTS } };
}

// ---- stage(name, yaw, pitch): one model alone in neutral light, filling rows 280-1000
let stageScene = null, stageCam = null;
function ensureStage() {
  if (stageScene) return;
  stageScene = new THREE.Scene();
  stageScene.background = new THREE.Color("#dfe3e6");
  stageScene.add(new THREE.HemisphereLight("#ffffff", "#9aa2b7", 1.1));
  const d1 = new THREE.DirectionalLight("#ffffff", 1.5); d1.position.set(2, 3, 4);
  const d2 = new THREE.DirectionalLight("#bcd0e8", 0.6); d2.position.set(-3, 1, -2);
  stageScene.add(d1, d2);
  stageCam = new THREE.PerspectiveCamera(30, W / H, 0.05, 200);
}
async function stage(name, yaw = 0, pitch = 8) {
  ensureStage();
  for (const c of [...stageScene.children]) if (c.userData.isStageModel) stageScene.remove(c);
  let model;
  // T35: the stage tree shares the cached look materials; reset the per-shot needle factor so
  // the spruce gate measures the filled base colours whatever shot was last on screen
  if (name === "tree") applyTreeShot(scene, null);
  if (name === "capybara") {
    // the seat ellipsoid under the hem only gets its size from applyShot (T74 part 2 / s417:
    // about 0.125 x 0.05 x 0.106 at rest); a fresh instance keeps unit scale and on the stage
    // it envelopes the whole rider in a grey shell - give it the resting size here (stage only)
    const c = makeCapybara();
    c.seat.scale.set(0.125, 0.05, 0.106);
    model = c.root;
  }
  else if (name === "tree") model = makeTreeModel(0, "snowy");
  else if (name === "board") model = makeCapybara().board;
  else if (name === "head") model = makeCapybara().head;
  else if (name === "body") model = makeCapybara().body;
  else model = factories[name]();
  if (!model) throw new Error(`stage: no model named ${name}`);
  model.userData.isStageModel = true;
  model.rotation.y = (yaw * Math.PI) / 180;
  stageScene.add(model);
  model.updateMatrixWorld(true);
  // s429: setFromObject does NOT skip invisible nodes - a fresh capybara's hidden leg tubes
  // (y 1.84) and wide helpers inflate its box ~2.6x and the stage camera then frames the model
  // tiny; measure only what is visible along the parent chain
  const box = new THREE.Box3();
  model.traverse(o => {
    if (!o.isMesh && !o.isSprite) return;
    let p = o, v = o.visible;
    while (p && p !== model.parent) { v = v && p.visible; p = p.parent; }
    if (v) box.expandByObject(o);
  });
  const center = box.getCenter(new THREE.Vector3());
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const r = Math.max(sphere.radius, 0.15);
  const el = (pitch * Math.PI) / 180;
  const corners = [];
  for (let i = 0; i < 8; i++)
    corners.push(new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
  let d = r * 2.6;
  for (let it = 0; it < 4; it++) {
    stageCam.position.set(center.x, center.y + Math.sin(el) * d, center.z + Math.cos(el) * d);
    stageCam.lookAt(center);
    stageCam.updateMatrixWorld(true);
    stageCam.updateProjectionMatrix();
    let ex = 0, ey = 0;
    const v = new THREE.Vector3();
    for (const c of corners) { v.copy(c).project(stageCam); ex = Math.max(ex, Math.abs(v.x)); ey = Math.max(ey, Math.abs(v.y)); }
    const s = 0.94 / Math.max(ex, ey / 0.5625);
    d = Math.max(d / s, r * 1.15);
  }
  stageCam.position.set(center.x, center.y + Math.sin(el) * d, center.z + Math.cos(el) * d);
  stageCam.lookAt(center);
  stageCam.updateMatrixWorld(true);
  stageCam.updateProjectionMatrix();
  renderer.render(stageScene, stageCam);
}

// ---- the player
function startPlayer() {
  document.body.classList.add("player");
  const playBtn = document.getElementById("play");
  const scrub = document.getElementById("scrub");
  const hint = document.getElementById("hint");
  // Sound waits for the first user gesture: in headless Chrome with two pages open, starting
  // playback at load raises an uncaught backend exception, and a real browser's autoplay policy
  // would block audio without a gesture anyway. ?autoplay=1 starts the picture; the first
  // click or space brings the music in.
  let audio = null;
  const snd = {
    play() {
      if (!audio) { audio = new Audio("audio/music.wav"); audio.loop = true; }
      try { const p = audio.play(); if (p && p.catch) p.catch(() => {}); } catch { /* no sound device */ }
    },
    pause() { audio?.pause(); },
    sync(t) { if (audio && Math.abs(audio.currentTime - t) > 0.25) audio.currentTime = t; },
  };
  let t = 0, playing = false, last = performance.now();

  function size() {
    const h = innerHeight, w = Math.round((h * W) / H);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
  }
  size();
  addEventListener("resize", size);

  let gestured = false;
  function gesture() { gestured = true; }
  function setPlaying(p) {
    playing = p;
    document.body.classList.toggle("playing", p);
    playBtn.textContent = p ? "❚❚" : "▶";
    if (p && gestured) snd.play(); else snd.pause();
  }
  playBtn.addEventListener("click", e => { e.stopPropagation(); gesture(); setPlaying(!playing); });
  hint.addEventListener("click", () => { gesture(); setPlaying(true); });
  canvas.addEventListener("click", () => { gesture(); setPlaying(!playing); });
  addEventListener("keydown", e => {
    if (e.code === "Space") { e.preventDefault(); gesture(); setPlaying(!playing); }
  });
  scrub.addEventListener("input", () => {
    gesture();
    t = +scrub.value;
    seek(t, { samples: 1 });
  });

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (playing) {
      t = (t + dt) % DURATION;
      scrub.value = String(t);
      snd.sync(t);
      seek(t, { samples: 1 });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (params.has("autoplay")) setPlaying(true);
  return { time: () => t };
}

let player = null;

// T54: the small models and the close-up parts' base visibility (recorded once, after the
// models are built; fonts must be loaded before the text textures are drawn)
let mapThings = null;
const mapBase = new Map();
// T58: the resting foot of every map model, captured once at init; applyShot offsets th.P from it
const mapBaseP = {};

(async function init() {
  await loadFonts();
  mapThings = makeMapThings(scene, objects);
  for (const name of MAP_NAMES) mapBase.set(name, objects[name].children.map(c => c.visible));
  for (const name of MAP_NAMES) mapBaseP[name] = mapThings[name].P.clone();
  applyShot(modules.get("S01"), 0);
  film.begin();
  film.draw(1);
  film.compose();
  player = startPlayerIfPlayer();
  window.__film = {
    ready: false,
    seek,
    camera,
    objects: {
      get head() { return rider.head; },
      get body() { return rider.body; },
      get board() { return rider.board; },
      get bootL() { return rider.body.userData.bootPtr && rider.legs2.L.visible ? rider.body.userData.bootPtr.bootL : rider.boots.bootL; },
      get bootR() { return rider.body.userData.bootPtr && rider.legs2.L.visible ? rider.body.userData.bootPtr.bootR : rider.boots.bootR; },
      gift: objects.gift, snowman: objects.snowman, bauble: objects.bauble,
      stocking: objects.stocking, bell: objects.bell, wreath: objects.wreath,
      beanie: objects.beanie, house: objects.house,
      banner2026: objects.banner2026, banner2027: objects.banner2027,
    },
    // T18f s220: the sits gate reads the snow ring of each close thing from here (one object per
    // thing, the lips group as it is): its centre must sit on the thing and its crest above the snow
    rings: lips,
    info,
    stage,
    time: () => (player ? player.time() : lastT),
  };
  window.__film.ready = true;
  // T15n2 s161: debug handle - raycast which decor tree covers a picture point (backdrop work)
  // T88: renderer added so a debug eval can render mask passes (sky dome on/off) offscreen
  window.__dbg = { decorCache, bgCache, scene, camera, THREE, film, renderer, uTrim, uTrimCol };
})().catch(e => console.error("init failed:", e));

function startPlayerIfPlayer() {
  return filmMode ? null : startPlayer();
}