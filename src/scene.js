// The world every shot stands in: the snow field, the light rig and the snow surface.
// T05: the light is balanced so that sunlit snow renders near keys.json snowLit (#ded5d7..#e6dedb)
// and shade (only sky and ambient light) near snowShade (#8f9bb7..#9aa2b7); the sun is strong and
// low, everything else is cool. The snow surface gets soft lumps at three sizes (a periodic
// normal map), a faint warm/cool mottle and, per shot, the blue shadow bands of the trees that
// stand outside the picture (src/shots/*.js `shade`, drawn in main.js).
import * as THREE from "three";
import { makeRng } from "./rng.js";
import { SHADE_BLOBS } from "./shades.js";
import { SLOPE_SHADE } from "./slopeshadedata.js";

// ---- the snow surface: periodic value noise -> a normal map (soft lumps) and a mottle map
function noiseField(size, cells, seed) {
  const rng = makeRng(seed);
  const lat = new Float32Array(cells * cells);
  for (let i = 0; i < lat.length; i++) lat[i] = rng.next();
  return (x, y) => {
    const fx = x * cells, fy = y * cells;
    const x0 = Math.floor(fx), y0 = Math.floor(fy);
    const tx = fx - x0, ty = fy - y0;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const i00 = lat[(y0 % cells) * cells + (x0 % cells)], i10 = lat[(y0 % cells) * cells + ((x0 + 1) % cells)];
    const i01 = lat[((y0 + 1) % cells) * cells + (x0 % cells)], i11 = lat[((y0 + 1) % cells) * cells + ((x0 + 1) % cells)];
    return (i00 * (1 - sx) + i10 * sx) * (1 - sy) + (i01 * (1 - sx) + i11 * sx) * sy;
  };
}

export function makeSnowSurface() {
  const S = 256;
  const n1 = noiseField(S, 4, 11), n2 = noiseField(S, 9, 22), n3 = noiseField(S, 19, 33);
  const h = (x, y) => 0.55 * n1(x, y) + 0.3 * n2(x, y) + 0.15 * n3(x, y);
  const hcv = document.createElement("canvas");
  hcv.width = hcv.height = S;
  const hctx = hcv.getContext("2d");
  const himg = hctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4, v = h(x / S, y / S);
    himg.data[i] = himg.data[i + 1] = himg.data[i + 2] = v * 255; himg.data[i + 3] = 255;
  }
  hctx.putImageData(himg, 0, 0);
  // normal map from the height gradient (wrap-around differences)
  const ncv = document.createElement("canvas");
  ncv.width = ncv.height = S;
  const nctx = ncv.getContext("2d");
  const nimg = nctx.createImageData(S, S);
  const at = (x, y) => h(((x % S) + S) % S / S, ((y % S) + S) % S / S);
  const strength = 2.2;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
    const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1);
    const i = (y * S + x) * 4;
    nimg.data[i] = (-dx / l * 0.5 + 0.5) * 255;
    nimg.data[i + 1] = (-dy / l * 0.5 + 0.5) * 255;
    nimg.data[i + 2] = (1 / l * 0.5 + 0.5) * 255;
    nimg.data[i + 3] = 255;
  }
  nctx.putImageData(nimg, 0, 0);
  // faint warm/cool mottle so big areas are not one flat colour
  const m1 = noiseField(S, 3, 44), m2 = noiseField(S, 7, 55);
  const mcv = document.createElement("canvas");
  mcv.width = mcv.height = S;
  const mctx = mcv.getContext("2d");
  const mimg = mctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const w = (m1(x / S, y / S) - 0.5) * 0.06 + (m2(x / S, y / S) - 0.5) * 0.04; // + warm, - cool
    const i = (y * S + x) * 4;
    mimg.data[i] = (1 + w) * 255;
    mimg.data[i + 1] = (1 + w * 0.5) * 255;
    mimg.data[i + 2] = (1 - w) * 255;
    mimg.data[i + 3] = 255;
  }
  mctx.putImageData(mimg, 0, 0);
  const tex = (cv, rep) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rep, rep);
    t.anisotropy = 4;
    return t;
  };
  return {
    normalMap: tex(ncv, 70),   // one tile ~11 m: lumps of 0.6, 1.2 and 3 m
    map: tex(mcv, 9),          // one tile ~85 m of warm/cool patches
  };
}

export const SNOW_COLOR = "#ded5d7";

export function buildScene() {
  const scene = new THREE.Scene();
  // T37: the snow's picture-space colour field, its lumps and its glints - shared handles the
  // ground shader's uniforms point at; main.js writes them per shot (the solver reads them too)
  const fieldFallback = new THREE.DataTexture(new Float32Array(4), 1, 1, THREE.RGBAFormat, THREE.FloatType);
  fieldFallback.needsUpdate = true;
  const snowFx = {
    glint: { value: 0 },      // glint density per picture metre of snow (0 = none)
    lump: { value: 0 },       // the shot's lump strength
    fieldTex: { value: fieldFallback }, // 6 x 15*log-channels per key, RGBA float, nearest
    fieldAmt: { value: 0 },   // 0 = the picture of today, 1 = the whole field
    keyA: { value: 0 },       // the two field keys around this moment
    keyB: { value: 1 },
    keyW: { value: 0 },       // and the share of the second
    fieldH: { value: 15 },    // the texture's height in rows (15 per key)
    lensPV: new THREE.Matrix4(), // the UNSHIFTED projection * view (the glints measure in pixels)
    // T18e: the map snow's soft bumps and the faint wave - x, z, radius, k per bump (filled from
    // src/trail.js MAP_BUMPS by main.js) and the amount (1 in S16/S17, 0 everywhere else)
    bumpAmt: { value: 0 },
    bumps: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 1, 0)) },
    // T67: the dug-up snow patches and the faint mottling of the map snow (17 ovals; filled from
    // src/trail.js MAP_PATCHES by main.js) and their amount (1 in S16/S17, 0 everywhere else)
    mapSnow: { value: 0 },
    patchA: { value: Array.from({ length: 17 }, () => new THREE.Vector4(0, 0, 1, 1)) },
    patchB: { value: Array.from({ length: 17 }, () => new THREE.Vector4(0, 0, 0, 0)) },
    // T42: the powder's blue shade on the hill snow, 0 outside S12
    powderShade: { value: 0 },
    // T78 PART 1: the snow's skin - six sizes of soft round mottles (main.js writes the shot's
    // K and the six strengths; S01, S02, S12, S16 and S17 keep the old grain, lumps and
    // normal map and carry skinOn 0)
    skinOn: { value: 0 },
    skinK: { value: 0.3 },
    skinA: { value: [0, 0, 0, 0, 0, 0] },
    // T96b: the skin's slope part weakened (comb) and soft clumps added (clump) - S11 only
    skinComb: { value: 1 },
    skinClump: { value: 0 },
    // T99r item 1: the brightness lift of the snow - `low` for the shaded snow, `high` for the
    // sunlit one (three numbers each, factors of the linear colour); main.js writes the shot's
    // pair every shot (S02, S16 and S17 carry their own, all others share one)
    snowLow: { value: new THREE.Vector3(0.99, 1, 1.055) },
    snowHigh: { value: new THREE.Vector3(1.14, 1.09, 1.113) },
  };
  // T18a step 7: the far haze - trees and hills only (their materials carry userData.fogKeep;
  // main.js turns fog off on everything else once, at init)
  scene.fog = new THREE.Fog(new THREE.Color("#c3c8d2"), 25, 900);
  // T25: the contact shade - the snow is darker right where the board and the things touch it.
  // main.js writes these every frame (the board from its post-trick world matrix, one slot per
  // visible thing); the ground shader multiplies the snow by a dark colour with the strength
  const contact = {
    // T77b (PART 2 of T77): the board's shade is the line of its LOWER EDGE IN THE PICTURE - 16
    // rings along the board, each ring's lowest point in the 720 x 1280 picture (a point under
    // the snow counts at height 0); the board's middle pixel says which side of the line the
    // board lies on, so the shade falls only below it. dark/pink are (strength, reach px) from
    // the per-frame table, both x (1 - height/.10) in the air. The T31 line under the footprint
    // (board/boardRect/boardTL/boardTH/boardCam) is gone
    boardLine: {
      on: { value: 0 },
      pts: Array.from({ length: 16 }, () => new THREE.Vector2()),
      centre: new THREE.Vector2(360, 640),
      dark: new THREE.Vector2(0, 20),
      pink: new THREE.Vector2(0, 30),
      // T96b: 1 limits the pink band to the nose tip (the right end of the line, S11)
      tip: { value: 0 },
    },
    things: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 1, 0)), // cx, cz, h, active
  };
  // T39: the closing map's end of the world - in S16 until f536 the snow stops at z 6.0 (nothing
  // drawn beyond it), so the sky begins right behind the trees; -1e9 everywhere else. main.js
  // writes it every frame; the ground shader discards what lies beyond it
  const groundCut = { value: -1e9 };
  // T89/T99: the far edge of the snow - where the foot line (src/background-data2.js) lies BELOW
  // our snow's horizon the field would cover the feet of the background trees, so it ends
  // earlier: at L everywhere (L = 0.97 camY / tan(-foot)) with a smooth fade to the far snow's
  // tone from 0.55 L to L; the wall behind (src/background.js) goes on in nearly the same tone.
  // T99: the old per-patch noise (edge jumping 0.55 L..L in 3 m cells) read as dark and white
  // dashes along the tree feet at f153/f163/f165/f285. uTrim = (inner, outer, amount), uTrimCol
  // the linear far-snow colour; main.js writes both every frame, amount 0 outside the BG2 shots.
  // The clones (ring, mound) share this onBeforeCompile, so they pick the handles up for free
  const uTrim = { value: new THREE.Vector3(380, 390, 0) };
  const uTrimCol = { value: new THREE.Vector3(1, 1, 1) };
  // T41: the forest shade of the map's hill - one 3x3 homography per frame (scene snow -> hill),
  // an on/off and the 56 (edge, softness) pairs of the shade table. main.js writes forest.h and
  // forest.on every frame (S12 only); the ground shader multiplies the snow where the hill's
  // forest shade falls. The clones (ring, mound) share the same onBeforeCompile, so they pick the
  // three handles up for free
  // T99b: the forest's shade table of scene 12 (reference/slope-shade.json, typed into
  // src/slopeshadedata.js) as a small texture - one byte per number (k in percent), bilinear
  // between the numbers, border values beyond the edges (clamp to edge)
  const forestTex = new THREE.DataTexture(
    new Uint8Array(SLOPE_SHADE.k), SLOPE_SHADE.columns, SLOPE_SHADE.rows,
    THREE.RedFormat, THREE.UnsignedByteType);
  forestTex.magFilter = THREE.LinearFilter;
  forestTex.minFilter = THREE.LinearFilter;
  forestTex.wrapS = THREE.ClampToEdgeWrapping;
  forestTex.wrapT = THREE.ClampToEdgeWrapping;
  forestTex.needsUpdate = true;
  const forest = {
    h: { value: new THREE.Matrix3() },
    on: { value: 0 },
    tex: { value: forestTex },
  };
  // T99e: the shadows of the things on the hill's ground plan (hill x, hill z), only S12, in the
  // same place as the forest's shade. Each is a strip from A to B: its half width is w at A and
  // shrinks evenly to .65 w at B; the strip is full up to .65 of its half width and gone at 1.3
  // of it, smooth in between; its strength is k at A and falls evenly to .7 k at B. The snow is
  // multiplied by (.30 .37 .49) at strength 1; where two strips meet the stronger one counts.
  // T99i item 3: every strip ENDS AT B, straight across - the two-strip-length tail past B is
  // gone; the strength goes to 0 smoothly over the last B.z metres before B (the rider's over
  // the last .10). B.w > 0 (the ninth strip, the rider's body): it fades in over the first B.w
  // metres from A too and keeps no along fall - 0 at both ends, smoothly full .06 inside.
  // Slot 7 is the rider's and slot 8 his body, both written by main.js every frame of S12
  // (k 0 outside their window); the house's k is written per frame too (.35 to f428, .55 from
  // f440 on)
  const THING_SHADE = [
    // ax az bx bz w k fadeEnd fadeStart
    [-1.35, 15.34, -1.04, 15.285, 0.045, 0.95, 0.04, 0], // stocking
    [-1.72, 18.01, -1.45, 17.955, 0.036, 0.95, 0.04, 0], // wreath
    [1.16, 16.72, 1.35, 16.69, 0.085, 0.95, 0.04, 0], // bell
    [0.62, 13.93, 0.77, 13.89, 0.1, 0.95, 0.04, 0], // bauble
    [0.06, 10.86, 0.26, 10.78, 0.09, 0.8, 0.04, 0], // gift
    [-0.95, 12.38, -0.72, 12.36, 0.08, 0.7, 0.04, 0], // snowman
    [-2.06, 20.365, -1.74, 20.34, 0.12, 0.35, 0.04, 0], // house (k per frame, main.js)
    [0, 12, 0.4, 12, 0.06, 0, 0.1, 0], // the rider, per frame
    [0, 12, 0.3, 12, 0.085, 0, 0.06, 0.06], // the rider's body, per frame
  ];
  const thingShadeA = THING_SHADE.map(s => new THREE.Vector4(s[0], s[1], s[4], s[5]));
  const thingShadeB = THING_SHADE.map(s => new THREE.Vector4(s[2], s[3], s[6], s[7]));
  const thingShade = { a: thingShadeA, b: thingShadeB };
  // T15n: the soft violet shade of the original's snow - per shot a list of soft ellipses
  // (src/shades.js, fitted by scripts/solve-shade.mjs); setShade(id) fills the uniforms
  const SHADE_MAX = 16;
  const shadeA = Array.from({ length: SHADE_MAX }, () => new THREE.Vector4(0, 0, 1, 0));
  const shadeB = Array.from({ length: SHADE_MAX }, () => new THREE.Vector4(1, 1, 0, 0));
  const shadeN = { value: 0 };
  // T52: the line mask of S01's shade - (z of the line, half softness, strength, side); side -1
  // shades everything farther than the line, +1 everything nearer. 0 strength keeps every other
  // shot untouched
  const shadeLine = { value: new THREE.Vector4(0, 1, 0, 1) };
  // T33: the shade colour is a SHARED handle (the shader uniform points at it), so a shot may
  // tint its own shade (S02's leg shadows are a deep blue, not the global violet)
  const SHADE_COL_DEFAULT = [0.345, 0.46, 0.69];
  const shadeCol = new THREE.Vector3(...SHADE_COL_DEFAULT);

  // T05: the rig. The sun carries almost all the light on the snow; hemi, ambient, the bluish
  // sky light and the fill only set the shade. Values calibrated against keys.json (see handoff).
  const hemi = new THREE.HemisphereLight("#9fb4d4", "#8f9bb7", 0.85);
  const sun = new THREE.DirectionalLight("#ffe2c0", 6.7);
  sun.position.set(-6, 2.2, 3.5); // low, from the left
  const sky = new THREE.DirectionalLight("#8fb0e0", 0.8);
  sky.position.set(2.5, 9, -2);
  const fill = new THREE.DirectionalLight("#b0c4e0", 0.5);
  fill.position.set(5, 3, -2);
  const amb = new THREE.AmbientLight("#cfd8e8", 0.15);
  // T15d: the warm rim light of a shot (S02): alone on layer 1, and the rider carries layer 1,
  // so only the rider ever sees it (the intersect of the two layer masks is layer 1)
  const rim = new THREE.DirectionalLight("#ff8a5e", 0);
  rim.layers.set(1);
  // T15s4: the canopy bounce. The original's spruce needles read lit from above-front even on
  // the camera-facing side (soft sky + snow bounce); here the shade walls put that side in
  // shadow, where only the uniform fill emissive shows and the canopy renders as one flat
  // plate. This light sits alone on layer 2 and only the snowy-look fir meshes carry layer 2,
  // so the needles get real normal-dependent light (texture mottling and facet break-up read)
  // while snow, things, rider and the dark/glow looks keep their own light
  const canopy = new THREE.DirectionalLight("#dfe4d2", 1.5);
  canopy.position.set(-5, 7, 8);
  canopy.layers.set(2);
  scene.add(hemi, sun, sky, fill, amb, rim, canopy);

  const surf = makeSnowSurface();
  const groundMat = new THREE.MeshStandardMaterial({
    color: SNOW_COLOR, roughness: 1, userData: { nofill: true },
    normalMap: surf.normalMap, normalScale: new THREE.Vector2(0.55, 0.55),
    map: surf.map,
  });
  // T15f: fine snow grain in the foreground - the normal-map lumps are 0.6-3 m, the original's
  // snow in front reads as grains and small lumps (the `snow` gate: fine texture x0.23 of the
  // original's). World-anchored value noise at ~2.4 cm / ~9 cm / ~32 cm, each faded out with
  // distance so nothing sparkles far away; a pure function of world position, so the film stays
  // a pure function of time
  groundMat.onBeforeCompile = sh => {
    sh.uniforms.uLineOn = contact.boardLine.on;
    sh.uniforms.uLine = { value: contact.boardLine.pts };
    sh.uniforms.uLineC = { value: contact.boardLine.centre };
    sh.uniforms.uDark = { value: contact.boardLine.dark };
    sh.uniforms.uPink = { value: contact.boardLine.pink };
    sh.uniforms.uPinkTip = contact.boardLine.tip;
    sh.uniforms.uThings = { value: contact.things };
    sh.uniforms.uShadeA = { value: shadeA };
    sh.uniforms.uShadeB = { value: shadeB };
    sh.uniforms.uShadeN = shadeN;
    sh.uniforms.uShadeLine = shadeLine;
    // T18c: the shade colour with the red taken out (Lab a of the shade was 5-10, the
    // original's 2-4): less R, more G and B, same blue. T33: the shared handle above
    sh.uniforms.uShadeCol = { value: shadeCol };
    // T37: the field, the lumps and the glints all point at the shared handles above
    sh.uniforms.uGlintD = snowFx.glint;
    sh.uniforms.uLump = snowFx.lump;
    sh.uniforms.uFieldTex = snowFx.fieldTex;
    sh.uniforms.uFieldAmt = snowFx.fieldAmt;
    sh.uniforms.uKeyA = snowFx.keyA;
    sh.uniforms.uKeyB = snowFx.keyB;
    sh.uniforms.uKeyW = snowFx.keyW;
    sh.uniforms.uFieldH = snowFx.fieldH;
    sh.uniforms.uLensPV = { value: snowFx.lensPV };
    sh.uniforms.uCutZ = groundCut;
    // T89: the far-edge trim of the snow field
    sh.uniforms.uTrim = uTrim;
    sh.uniforms.uTrimCol = uTrimCol;
    sh.uniforms.uBumps = snowFx.bumps;
    sh.uniforms.uBumpAmt = snowFx.bumpAmt;
    sh.uniforms.uMapSnow = snowFx.mapSnow;
    sh.uniforms.uPatches = snowFx.patchA;
    sh.uniforms.uPatchB = snowFx.patchB;
    // T41: the forest shade of the map's hill (S12); the shared handles above
    sh.uniforms.uForestH = forest.h;
    sh.uniforms.uForestOn = forest.on;
    sh.uniforms.uShadeTex = forest.tex;
    // T99e: the things' and the rider's shadow strips on the hill's ground plan
    sh.uniforms.uThingShadeA = { value: thingShadeA };
    sh.uniforms.uThingShadeB = { value: thingShadeB };
    sh.uniforms.uPowderShade = snowFx.powderShade;
    // T78 PART 1: the skin's handles
    sh.uniforms.uSkinOn = snowFx.skinOn;
    sh.uniforms.uSkinK = snowFx.skinK;
    sh.uniforms.uSkinA = { value: snowFx.skinA.value };
    sh.uniforms.uSkinComb = snowFx.skinComb;
    sh.uniforms.uSkinClump = snowFx.skinClump;
    // T99r item 1: the snow's brightness lift (the ring, mound and track-strip clones share this
    // onBeforeCompile and take the handles over for free)
    sh.uniforms.uSnowLow = snowFx.snowLow;
    sh.uniforms.uSnowHigh = snowFx.snowHigh;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;\nvarying vec4 vClip;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWPos = (modelMatrix * vec4(position, 1.0)).xyz;")
      // T37: the projected point handed over UNDIVIDED, all four numbers (s245). The ground is very
      // large triangles that reach behind the camera; a value divided by w at the corners is wrong
      // everywhere in between (and the far corner behind the camera bends it further), so the field
      // landed somewhere other than the solver's cellUV. x and y are divided by w per pixel in the
      // fragment shader instead; the GPU clips behind-camera fragments, so no special case is needed.
      .replace("#include <project_vertex>", `#include <project_vertex>
vClip = gl_Position;`);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vWPos;
varying vec4 vClip;
uniform float uLineOn;
uniform vec2 uLine[16];
uniform vec2 uLineC;
uniform vec2 uDark;
uniform vec2 uPink;
uniform float uPinkTip;
uniform vec4 uThings[8];
uniform vec4 uShadeA[16];
uniform vec4 uShadeB[16];
uniform int uShadeN;
uniform vec4 uShadeLine;
uniform vec3 uShadeCol;
uniform float uGlintD;
uniform float uLump;
uniform sampler2D uFieldTex;
uniform float uFieldAmt;
uniform float uKeyA;
uniform float uKeyB;
uniform float uKeyW;
uniform float uFieldH;
uniform mat4 uLensPV;
uniform float uCutZ;
uniform vec3 uTrim;
uniform vec3 uTrimCol;
uniform vec4 uBumps[12];
uniform float uBumpAmt;
uniform float uMapSnow;
uniform vec4 uPatches[17];
uniform vec4 uPatchB[17];
uniform mat3 uForestH;
uniform float uForestOn;
uniform float uPowderShade;
uniform sampler2D uShadeTex;
uniform vec4 uThingShadeA[9];
uniform vec4 uThingShadeB[9];
uniform float uSkinOn;
uniform float uSkinK;
uniform float uSkinA[6];
uniform float uSkinComb;
uniform float uSkinClump;
uniform vec3 uSnowLow;
uniform vec3 uSnowHigh;
float h21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
// T37: the picture-space colour field - one uniform cubic B-spline over 6 x 15 control points
// per key (u in [0,3] across, v in [0,12] down the whole picture), the log-factor of the snow's
// colour; between the keys main.js mixes two of them. The place comes from the projected point
vec3 snowFieldKey(float key, float u, float v) {
  float iu = min(floor(u), 2.0);
  float iv = min(floor(v), 11.0);
  float tu = u - iu, tv = v - iv;
  float wu0 = (1.0 - tu) * (1.0 - tu) * (1.0 - tu) / 6.0;
  float wu1 = (3.0 * tu * tu * tu - 6.0 * tu * tu + 4.0) / 6.0;
  float wu2 = (-3.0 * tu * tu * tu + 3.0 * tu * tu + 3.0 * tu + 1.0) / 6.0;
  float wu3 = tu * tu * tu / 6.0;
  float wv0 = (1.0 - tv) * (1.0 - tv) * (1.0 - tv) / 6.0;
  float wv1 = (3.0 * tv * tv * tv - 6.0 * tv * tv + 4.0) / 6.0;
  float wv2 = (-3.0 * tv * tv * tv + 3.0 * tv * tv + 3.0 * tv + 1.0) / 6.0;
  float wv3 = tv * tv * tv / 6.0;
  vec3 acc = vec3(0.0);
  for (int a = 0; a < 4; a++) {
    float wu = a == 0 ? wu0 : (a == 1 ? wu1 : (a == 2 ? wu2 : wu3));
    for (int b = 0; b < 4; b++) {
      float wv = b == 0 ? wv0 : (b == 1 ? wv1 : (b == 2 ? wv2 : wv3));
      vec2 texel = vec2(iu + float(a), key * 15.0 + iv + float(b));
      acc += wu * wv * texture2D(uFieldTex, (texel + 0.5) / vec2(6.0, uFieldH)).rgb;
    }
  }
  return acc;
}
// T37: the lumps as brightness - the slope of value noise in a direction, folded for crisp
// dents (without the fold the snow looks brushed). The difference quotient runs over +-0.12 of
// a NOISE CELL (the two samples are 0.24 cells apart whatever the frequency - h = 0.12/f metres
// is that displacement); in metres the quotient would grow with f and every folded term would
// sit on the +-0.35 clamp
float bandSlope(vec2 P, float f, vec2 d, float rot, float fold) {
  float c = cos(rot), s = sin(rot);
  vec2 dd = vec2(d.x * c - d.y * s, d.x * s + d.y * c);
  float h = 0.12 / f;
  float n0 = vnoise(P * f);
  float sl = (vnoise((P + dd * h) * f) - vnoise((P - dd * h) * f)) / 0.24;
  if (fold > 0.5) sl *= clamp((0.5 - n0) * 14.0, -1.0, 1.0);
  return sl;
}
// T37: the glints' hash (no sin: safe for large cell coordinates)
float ghash(vec2 c) {
  vec3 p3 = fract(vec3(c.x, c.y, c.x) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
`)
      .replace("#include <map_fragment>", `#include <map_fragment>
  // T39: the end of the world - the snow is not drawn beyond the cut (the sky begins behind it)
  if (uCutZ > -1.0e8 && vWPos.z < uCutZ) discard;
  {
    float d = length(cameraPosition - vWPos);
    // T37: the two finest sizes were too strong (0.20 and 0.25)
    float g = (vnoise(vWPos.xz * 180.0) - 0.5) * 0.08 * (1.0 - smoothstep(3.0, 10.0, d))
            + (vnoise(vWPos.xz * 90.0) - 0.5) * 0.12 * (1.0 - smoothstep(5.0, 18.0, d))
            + (vnoise(vWPos.xz * 42.0) - 0.5) * 0.22 * (1.0 - smoothstep(6.0, 26.0, d))
            + (vnoise(vWPos.xz * 11.0) - 0.5) * 0.08 * (1.0 - smoothstep(10.0, 40.0, d))
            + (vnoise(vWPos.xz * 3.1) - 0.5) * 0.06 * (1.0 - smoothstep(18.0, 60.0, d));
    // T53 s292: on the closing map the close snow read as sugar dots at f528 while the original's
    // map snow is smooth with soft bumps; the grain fades out with the map's bump amount.
    // T78 PART 1: the skin shots switch the grain off (it is the streaks and the net)
    g *= (1.0 - uSkinOn) * (1.0 - 0.65 * uBumpAmt);
    diffuseColor.rgb *= 1.0 + g;
  }
  // T78 PART 1: the snow's skin - soft round mottles of six sizes, lit from the left. A pattern
  // that is round on the ground is seen flat from the side, so it is squeezed in depth in the
  // picture; the place on the snow is taken as Q = (x, K z) with the shot's own K, so a mottle
  // looks as high as it is wide. Six sizes j: f = 5 x 2.05^j cells per metre; Q turned by
  // .7 + 1.9 j radians, x f, + 37.3 j is q; the light and dark are the slope of value noise
  // towards the light, e += A_j x v x (noise(q + d) - noise(q - d)) with d a quarter of a cell
  // in (-.86, .5) turned by the same angle; v fades a size out where its cells get too small in
  // the picture, px = 1758 x the camera's height / (K x f x distance squared). The snow's colour
  // x (1 + e x (1 1 .93)) above 0, x (1 + e x (1.06 1 .84)) below
  if (uSkinOn > 0.5) {
    float dcam = length(cameraPosition - vWPos);
    vec2 Q = vec2(vWPos.x, uSkinK * vWPos.z);
    float e = 0.0;
    for (int j = 0; j < 6; j++) {
      float fj = 5.0 * pow(2.05, float(j));
      float ang = 0.7 + 1.9 * float(j);
      float c = cos(ang), s = sin(ang);
      vec2 q = vec2(Q.x * c - Q.y * s, Q.x * s + Q.y * c) * fj + 37.3 * float(j);
      vec2 d = vec2(-0.86451, 0.50262);
      d = vec2(d.x * c - d.y * s, d.x * s + d.y * c) * 0.25;
      float px = 1758.0 * cameraPosition.y / (uSkinK * fj * dcam * dcam);
      float v = smoothstep(1.5, 3.5, px);
      e += uSkinA[j] * v * (vnoise(q + d) - vnoise(q - d));
    }
    // T96b: S11's skin reads clumpy, not combed - the slope part weakens (uSkinComb) and a
    // soft noise adds clumps of (soft - .5) (uSkinClump); every other shot keeps comb 1 clump 0
    e *= uSkinComb;
    if (uSkinClump > 0.001) {
      float soft = 0.62 * vnoise(Q * 2.2 + 3.7) + 0.38 * vnoise(Q * 5.1 + 9.1);
      e += uSkinClump * (soft - 0.5);
    }
    diffuseColor.rgb *= e > 0.0 ? 1.0 + e * vec3(1.0, 1.0, 0.93) : 1.0 + e * vec3(1.06, 1.0, 0.84);
  }
  // T18e: the map snow is not flat - soft bumps brighter on the side of the sun (x (0.7 0.7 0.62))
  // and darker on the other (x (1.25 1.15 0.85)), plus a faint wave of 0.03 over all (wavelengths
  // 3.4 / 4.6 / 5.8 m). Only in S16 and S17 (uBumpAmt)
  if (uBumpAmt > 0.001) {
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 12; i++) {
      vec4 B = uBumps[i];
      if (B.w <= 0.0) continue;
      vec2 d = (vWPos.xz - B.xy) / B.z;
      float r2 = dot(d, d);
      if (r2 > 6.0) continue;
      float ds = dot(d, vec2(-0.953, 0.304));
      float ch = B.w * ds * exp(-r2);
      acc += ch * (ds > 0.0 ? vec3(0.7, 0.7, 0.62) : vec3(1.25, 1.15, 0.85));
    }
    float wv = sin(dot(vWPos.xz, vec2(0.906, -0.423)) * 1.848 + 0.7) * 0.012
             + sin(dot(vWPos.xz, vec2(-0.275, 0.961)) * 1.366 + 2.9) * 0.010
             + sin(dot(vWPos.xz, vec2(0.643, 0.766)) * 1.085 + 4.4) * 0.008;
    diffuseColor.rgb *= 1.0 + uBumpAmt * (wv + acc);
  }
  // T67: the dug-up snow of the closing map - 17 soft ovals painted on the snow (the place pushed
  // about by ~7 px of value noise so none is a clean oval), colour x 1 + strength exp(-d d) x
  // (-.45 -.40 -.27) with d = 1 on the oval's edge - and the faint mottling of the whole field
  // about (x -.15, z 20.6). Only in S16 and S17 (uMapSnow)
  if (uMapSnow > 0.001) {
    vec2 P = vWPos.xz;
    float mpp = length(cameraPosition - vWPos) / 1718.6;
    for (int i = 0; i < 17; i++) {
      vec4 A = uPatches[i];
      vec4 Bp = uPatchB[i];
      vec2 push = (vec2(vnoise(P * 6.0) - 0.5, vnoise(P * 6.0 + vec2(23.7, 11.3)) - 0.5)) * (7.0 * mpp);
      vec2 e = P + push - A.xy;
      float ca = cos(Bp.x), sa = sin(Bp.x);
      vec2 t = vec2(e.x * ca + e.y * sa, -e.x * sa + e.y * ca);
      float d2 = (t.x / A.z) * (t.x / A.z) + (t.y / A.w) * (t.y / A.w);
      diffuseColor.rgb *= 1.0 + Bp.y * exp(-d2) * vec3(-0.45, -0.40, -0.27);
    }
    vec2 rel = P - vec2(-0.15, 20.6);
    float rr = length(rel);
    float aa = atan(rel.y, rel.x);
    float m = 0.30 * (vnoise(vec2(cos(aa), sin(aa)) * 4.14 + vec2(0.0, 1.3 * rr)) - 0.5)
            + 0.9 * (vnoise(P * 2.3) - 0.5)
            + 0.7 * (vnoise(P * 5.1) - 0.5)
            + 0.5 * (vnoise(P * 11.0) - 0.5);
    diffuseColor.rgb *= 1.0 + m * 0.085 * smoothstep(0.6, 3.2, rr);
  }
  // T25/T77b: the contact shade. The board's shade is the line of its LOWER EDGE IN THE PICTURE
  // (T77b PART 2): 16 pixels of the ring-lowest points go in as a line; a snow pixel measures dd,
  // its distance in pixels to that line; the shade lies only below the line (above it ends within
  // 7 px); .35 of the strength at the two ends of the line, rising to all of it 22% of the length
  // further in. The dark one multiplies the snow by (.15 .07 .18), the pink one (light coming
  // through and off the board) by (1 .72 .76), each mixed in by its strength
  // (1 - smoothstep(0, reach, dd)). Each thing still gets one dark spot at its foot, strength
  // 0.6 with ONE term of reach 0.45 h and no long tail (T30: the old 0.85 h core + 1.6 h tail
  // left a patch as wide as the thing, which reads as the shadow of something that hovers; the
  // thin dark line now lives on the ring's vertex colours, and this spot only shades the snow
  // right at the foot). All are a pure function of the world position, so the film stays a pure
  // function of time
  {
    float cb = 0.0, cp = 0.0, ct = 0.0;
    if (uLineOn > 0.5) {
      vec2 p = vec2((vClip.x / vClip.w + 1.0) * 360.0, (1.0 - vClip.y / vClip.w) * 640.0);
      float best = 1e9, bestS = 0.0, bestD = 0.0;
      for (int i = 0; i < 15; i++) {
        vec2 a = uLine[i], b = uLine[i + 1];
        vec2 ab = b - a;
        float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
        vec2 q = a + ab * t;
        float d = length(p - q);
        if (d < best) {
          best = d;
          bestS = (float(i) + t) / 15.0;
          vec2 nrm = vec2(-ab.y, ab.x) / max(length(ab), 1e-6);
          // + is the side AWAY from the board's middle (uLineC sits above the line, on the board)
          float sgn = dot(uLineC - q, nrm) > 0.0 ? -1.0 : 1.0;
          bestD = sgn * dot(p - q, nrm);
        }
      }
      float lenF = 0.35 + 0.65 * smoothstep(0.0, 0.22, min(bestS, 1.0 - bestS));
      float above = bestD >= 0.0 ? 1.0 : smoothstep(-7.0, 0.0, bestD);
      // T77b: a PLATEAU, not a gradient - the original's shade is full strength right at the
      // edge and stays so over the inner third of its reach, then fades (out/t77/band.py: the
      // original's L holds its band value over the inner reach and only brightens at the end).
      // s375 (Claude): the fade distance is the TRUE distance best to the nearest point of the
      // line, not the perpendicular bestD. Past the first/last of the 16 points bestD is 0
      // along the straight extension of the end piece, so the shade used to run on for ever as a
      // thin string from each board tip to the picture edge (f118 f236 f291 f332 f462). The
      // normal part now gives only the SIGN (which side of the line, in above/bestD >= 0);
      // mid-line best == bestD so the band under the board is unchanged, and the ends get a
      // rounded cap instead of the string.
      float rD = max(uDark.y, 0.5), rP = max(uPink.y, 0.5);
      cb = uDark.x * lenF * above * (1.0 - smoothstep(0.35 * rD, rD, best));
      cp = uPink.x * lenF * above * (1.0 - smoothstep(0.35 * rP, rP, best));
      // T96b: S11's pink band shows only near the nose tip - the right end of the 16-point
      // line (bestS 1) - fading in from 52 to 72 % of the board's length
      if (uPinkTip > 0.5) cp *= smoothstep(0.52, 0.72, bestS);
    }
    for (int i = 0; i < 8; i++) {
      vec4 th = uThings[i];
      if (th.w < 0.5) continue;
      float dd = length(vWPos.xz - th.xy);
      if (dd > 3.0 * th.z) continue;
      ct = max(ct, 0.6 * exp(-dd / (0.45 * th.z)));
    }
    // T77b: the two mix colours are calibrated against the original's measured profile UNDER OUR
    // EXPOSURE: the snow is blown out (sun 6.7, ACES 1.1), so the task's (.15 .07 .18) /
    // (1 .72 .76) multiplied into the albedo render pale lavender-pink and never reach the
    // lab-red (a>20, L<60) the touch gate anchors on. s370 read the original's profile per frame
    // (out/t77/band.py): its core holds L~30-55 (not near-black) and its mauve band L~57-66, so
    // the dark mix is (0.16 .03 .13) (lab-red, L~35-45) and the pink (0.38 .22 .28)
    // T77b: the pink mix was darkened once more (0.52 0.30 0.36 -> 0.42 0.24 0.30) once the band
    // depth and strength were measured per frame (BAND_REACH): at full strength the old colour
    // rendered the band L~70 while the original's band holds L~57-66 under the edge
    if (cb > 0.0 || cp > 0.0 || ct > 0.0)
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.16, 0.03, 0.13), cb)
                         * mix(vec3(1.0), vec3(0.38, 0.22, 0.28), cp)
                         // T47 s386: the spot stays at every camera - the original has its own
                         // dark step in front of the door at S12's high camera (f444 (270,710)
                         // ref 140, spot on 143, spot faded 158): the grey wedge that reads as a
                         // slab is the spot's SHAPE (an angular lens where the skirt band and the
                         // wall clip it), not its level; fading it moved the pixel away from the
                         // reference and the shape residual is accepted (handoff, T47)
                         * mix(vec3(1.0), vec3(0.09, 0.08, 0.14), ct);
      }
  // T15n: the soft shade patches of the original's snow. Each blob is an ellipse on the
  // snow (centre, direction, two radii) with a strength; the edge fades over the whole radius
  // (1 - smoothstep(0,1,q)). T18c: overlapping blobs MELT together - 1 - product of (1 - s f),
  // as in the solver - instead of the darkest winning, so two large soft areas join into one
  // band and never read as two round spots. A pure function of the world position
  {
    float keep = 1.0;
    // T52: the line across the picture - one mask over the whole snow, before the ovals melt on
    float lt = (uShadeLine.w * (vWPos.z - uShadeLine.x)) / max(uShadeLine.y, 0.001);
    keep *= 1.0 - uShadeLine.z * smoothstep(-1.0, 1.0, lt);
    for (int i = 0; i < 16; i++) {
      if (i >= uShadeN) break;
      vec4 A = uShadeA[i], B = uShadeB[i];
      vec2 rel = vWPos.xz - A.xy;
      vec2 u = vec2(dot(rel, A.zw), dot(rel, vec2(-A.w, A.z)));
      float q = (u.x * u.x) / (B.x * B.x) + (u.y * u.y) / (B.y * B.y);
      if (q >= 1.0) continue;
      keep *= 1.0 - B.z * (1.0 - q * q * (3.0 - 2.0 * q));
    }
    float sh = 1.0 - keep;
    if (sh > 0.0) diffuseColor.rgb *= mix(vec3(1.0), uShadeCol, sh);
  }
  // T41: the forest's shade on the map's hill snow. One 3x3 homography per frame (uForestH) sends
  // the snow point back to the hill (normalised by the third component, as the offline recon does).
  // T99b: the shade itself is the original's measured table (reference/slope-shade.json, typed
  // into src/slopeshadedata.js): hill x = -5 + 0.1 * col, hill z = 8 + 0.1 * row, k in percent.
  // It is read here as a small texture, smooth between the numbers (bilinear); its border values
  // go on beyond the left, upper and lower border (clamp to edge) and the last column is 0, so
  // right of hill x -0.5 there is no shade. The snow is multiplied by 1 at k 0 and by
  // (0.14 0.22 0.36) at k 1, evenly in between. Only S12 (uForestOn).
  if (uForestOn > 0.001) {
    vec3 hl = uForestH * vec3(vWPos.x, vWPos.z, 1.0);
    vec2 hill = hl.xy / hl.z;
    vec2 tuv = vec2((hill.x + 5.0) * 10.0, (hill.y - 8.0) * 10.0);
    float fk = clamp(texture2D(uShadeTex, (tuv + 0.5) / vec2(46.0, 146.0)).r * 2.55, 0.0, 1.0);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.14, 0.22, 0.36), fk * uForestOn);
    // T42: the powder's blue shade on the snow - an oval round (2.10 19.30) of the hill, half
    // axes 0.25 in x and 0.14 in z (z + 0.15 (x - 2.10) instead of z): the snow x (0.36 0.43
    // 0.62) inside 0.45 of it, nothing outside 1.25. The strength rides uPowderShade (main.js:
    // in from f389 to f395, 0.3 of it from f405 to f412, gone at f422)
    float pq = length(vec2((hill.x - 2.10) / 0.25, ((hill.y + 0.15 * (hill.x - 2.10)) - 19.30) / 0.14));
    float pk = (1.0 - smoothstep(0.45, 1.25, pq)) * uPowderShade;
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.36, 0.43, 0.62), pk);
    // T99e: the shadows of the things and of the rider - strips from A to B on the hill's ground
    // plan; half width w at A to .65 w at B, full up to .65 of it and gone at 1.3 of it; strength
    // k at A to .7 k at B; where two meet the stronger one counts (the max of the strengths)
    // T99i item 3: every strip ends at B, straight across, its strength going to 0 smoothly
    // over the last B.z metres before B; B.w > 0 fades it in over the first B.w metres from A
    // and drops the along fall (the ninth strip, the rider's body)
    float bestS = 0.0;
    for (int i = 0; i < 9; i++) {
      vec4 A = uThingShadeA[i], B = uThingShadeB[i];
      if (A.w <= 0.0) continue;
      vec2 ab = B.xy - A.xy;
      float ab2 = dot(ab, ab);
      if (ab2 < 1e-9) continue;
      vec2 rel0 = hill - A.xy;
      float t = dot(rel0, ab) / ab2;
      if (t < 0.0 || t > 1.0) continue;
      float hw = A.z * (1.0 - 0.35 * t);
      vec2 rel = rel0 - ab * t;
      float prof = 1.0 - smoothstep(0.65 * hw, 1.3 * hw, length(rel));
      float Ls = sqrt(ab2);
      float sAlong = t * Ls;
      float endFade = 1.0 - smoothstep(Ls - B.z, Ls, sAlong);
      float startFade = B.w > 1e-6 ? smoothstep(0.0, B.w, sAlong) : 1.0;
      float along = B.w > 1e-6 ? 1.0 : (1.0 - 0.3 * t);
      bestS = max(bestS, A.w * along * prof * endFade * startFade);
    }
    if (bestS > 0.0) diffuseColor.rgb *= mix(vec3(1.0), vec3(0.30, 0.37, 0.49), bestS);
  }
  // T37: the picture-space colour field on top of everything above (S02 keeps its hand-typed
  // ellipses and the field comes on them); the solver fits it, all-1 until then
  if (uFieldAmt > 0.0) {
    vec2 ndc = vClip.xy / vClip.w; // divide by w per pixel (s245), not at the corners
    vec2 fuv = vec2((ndc.x + 1.0) * 1.5, (1.0 - ndc.y) * 6.0);
    float fu = clamp(fuv.x, 0.0, 3.0);
    float fv = clamp(fuv.y, 0.0, 12.0);
    vec3 logs = mix(snowFieldKey(uKeyA, fu, fv), snowFieldKey(uKeyB, fu, fv), uKeyW);
    diffuseColor.rgb *= mix(vec3(1.0), exp(logs), uFieldAmt);
  }
  // T37: the lumps as brightness, NOT as normals (with normals every side turned away from the
  // low sun becomes dark blue). The point (x, 0.62 z), shifted by 0.05 x noise of 9.1 per metre,
  // then slopes of value noise in the direction (-0.86, 0.5) at four sizes, each faded out with
  // the distance from the camera; the sum x the shot's strength, at most +-0.35
  // T78 PART 1: the skin shots switch the lumps off too (the old uLump bandSlope)
  if (uLump > 0.0 && uSkinOn < 0.5) {
    vec2 P = vec2(vWPos.x, 0.62 * vWPos.z);
    P += 0.1 * (vec2(vnoise(P * 9.1), vnoise(P * 9.1 + vec2(31.7, 11.3))) - 0.5);
    float dcam = length(cameraPosition - vWPos);
    vec2 d0 = normalize(vec2(-0.86, 0.5));
    float r37 = 0.6457718, r74 = 1.2915436; // 37 and 74 degrees in radians
    float sum = 0.0;
    sum += bandSlope(P, 4.0, d0, 0.0, 0.0) * 0.05 * (1.0 - smoothstep(12.0, 30.0, dcam));
    sum += bandSlope(P, 7.5, d0, r37, 1.0) * 0.11 * (1.0 - smoothstep(8.0, 16.0, dcam));
    sum += bandSlope(P, 17.0, d0, r74, 1.0) * 0.12 * (1.0 - smoothstep(5.5, 11.0, dcam));
    sum += bandSlope(P, 38.0, d0, 0.0, 1.0) * 0.10 * (1.0 - smoothstep(4.0, 8.0, dcam));
    float e = clamp(sum * uLump, -0.35, 0.35);
    diffuseColor.rgb *= e > 0.0 ? 1.0 + e * vec3(0.45, 0.45, 0.42) : 1.0 + e * vec3(1.05, 1.02, 0.86);
  }`)
      // T37: the glints - cells of 0.10 m on the snow, one glint per cell below the density,
      // a round dot measured in pixels, the 3 x 3 cells around the fragment's own cell looked
      // at. Added after opaque_fragment: the scene target is linear HDR (the renderer does no
      // tone mapping; compose() does ACES)
      .replace("#include <opaque_fragment>", `#include <opaque_fragment>
// T99r item 1: the sunlit snow measured ~5 levels too dark in every scene against the original
// (mean over all frames, ours minus theirs: red -5, green -4, blue -5) while the shade is right.
// The linear colour's luminance says which it is: the factor runs from uSnowLow to uSnowHigh
// while l goes .29 -> .41, then while l goes .45 -> .56 it runs on to the smaller of itself and
// (1.055, 1.045, 1.055), so the brightest snow does not turn white
float lT99r = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722));
vec3 fT99r = mix(uSnowLow, uSnowHigh, smoothstep(0.29, 0.41, lT99r));
fT99r = mix(fT99r, min(fT99r, vec3(1.055, 1.045, 1.055)), smoothstep(0.45, 0.56, lT99r));
gl_FragColor.rgb *= fT99r;
if (uGlintD > 0.0) {
  // s248 (Claude): the pixel THIS fragment is being drawn at in THIS lens sample - the shifted
  // projection vClip divided by w per pixel - while only the GLINT's world point goes through
  // the UNSHIFTED pair uLensPV. Every sample then lights the same picture pixels and the dot
  // stays one sharp round dot; the two earlier attempts tore it apart: the world disc (s246)
  // smears into short flat dashes because the snow is off the focused plane and each sample
  // draws its disc at its own lens parallax, and the first projected test (s243) sent BOTH the
  // glint and the snow under the pixel through the middle of the lens, which is not the pixel
  // being drawn
  vec2 fpx = vClip.xy / vClip.w * vec2(360.0, 640.0);
  vec2 cell = floor(vWPos.xz * 10.0);
  vec3 add = vec3(0.0);
  for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) {
    vec2 c = cell + vec2(float(dx), float(dy));
    float h1 = ghash(c), h2 = ghash(c + 17.31), h3 = ghash(c + 39.77), h4 = ghash(c + 61.13), h5 = ghash(c + 83.71);
    vec2 wp = (c + vec2(h1, h2)) * 0.1;
    float dcam = length(cameraPosition - vec3(wp.x, 0.0, wp.y));
    if (dcam > 9.0) continue;
    float prob = uGlintD * min(1.0, 9.0 / (dcam * dcam));
    if (h3 >= prob) continue;
    float rad = 1.3 + 3.4 * h4 * h4 * h4 * h4;
    vec4 gp = uLensPV * vec4(wp.x, 0.0, wp.y, 1.0);
    if (gp.w <= 0.0) continue; // the glint is behind the camera: nothing to light
    vec2 gpx = gp.xy / gp.w * vec2(360.0, 640.0);
    float dist = length(fpx - gpx);
    float soft = 1.0 - smoothstep(0.6 * rad, rad, dist);
    if (soft > 0.0) add += soft * (0.55 + 0.45 * h5) * 1.1 * vec3(1.0, 0.98, 1.0);
  }
  gl_FragColor.rgb += add;
}
// T89/T99: the far edge of the snow - the field ends at L everywhere and fades smoothly to the
// far snow's tone from 0.55 L to L; beyond the edge nothing is drawn (the wall behind goes on in
// nearly the same tone)
if (uTrim.z > 0.001) {
  float dc = distance(vWPos.xz, cameraPosition.xz);
  if (dc > uTrim.y * 1.02) discard;
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uTrimCol, smoothstep(uTrim.x, uTrim.y, dc) * 0.85 * uTrim.z);
}`);
  };
  const ground = new THREE.Mesh(new THREE.CircleGeometry(400, 64), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  // T99p item 2: the ground draws first (with the background group at -1) so the trees' shade
  // strips (-0.5) multiply over it and the rider, presents and spray draw over the strips
  ground.renderOrder = -1;
  scene.add(ground);

  // T15n: fill the shade uniforms for one shot (main.js calls this from applyLight).
  // T33: the direction in shades.js is DEGREES (the file's own comment says so) - the old code
  // fed it to cos/sin as radians, so every long shade pointed the wrong way in every shot
  // T51: anim - one oval written every frame from the shot's own track (S15's shadow turns and
  // moves with the jump); it takes slot 0 and counts as one blob
  function setShade(id, col, anim) {
    const blobs = SHADE_BLOBS[id] || [];
    shadeCol.set(...(col || SHADE_COL_DEFAULT));
    let n = Math.min(blobs.length, SHADE_MAX);
    for (let i = 0; i < SHADE_MAX; i++) {
      if (i < n) {
        const [x, z, a, rA, rB, s] = blobs[i];
        shadeA[i].set(x, z, Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180));
        shadeB[i].set(rA, rB, s, 0);
      } else {
        shadeA[i].set(0, 0, 1, 0);
        shadeB[i].set(1, 1, 0, 0);
      }
    }
    if (anim && n < SHADE_MAX) {
      const [x, z, a, rA, rB, s] = anim;
      shadeA[n].set(x, z, Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180));
      shadeB[n].set(rA, rB, s, 0);
      n++;
    }
    shadeN.value = n;
  }
  // T52: per-frame shade ovals (S01's tree shadows and his own, laid on twice) and the line
  // mask, written by src/s0102bg.js after setShade has run for the shot
  function setShadeOvals(list) {
    const n = Math.min(list.length, SHADE_MAX);
    for (let i = 0; i < SHADE_MAX; i++) {
      if (i < n) {
        const [x, z, a, rA, rB, s] = list[i];
        shadeA[i].set(x, z, Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180));
        shadeB[i].set(rA, rB, s, 0);
      } else {
        shadeA[i].set(0, 0, 1, 0);
        shadeB[i].set(1, 1, 0, 0);
      }
    }
    shadeN.value = n;
  }
  function setShadeLine(z, soft, strength, side) {
    shadeLine.value.set(z, soft, strength, side);
  }

  return { scene, sun, hemi, sky, fill, amb, ground, rim, canopy, contact, groundCut, uTrim, uTrimCol, setShade, setShadeOvals, setShadeLine, snowFx, forest, thingShade };
}