// The world every shot stands in: the snow field, the light rig and the snow surface.
// T05: the light is balanced so that sunlit snow renders near keys.json snowLit (#ded5d7..#e6dedb)
// and shade (only sky and ambient light) near snowShade (#8f9bb7..#9aa2b7); the sun is strong and
// low, everything else is cool. The snow surface gets soft lumps at three sizes (a periodic
// normal map), a faint warm/cool mottle and, per shot, the blue shadow bands of the trees that
// stand outside the picture (src/shots/*.js `shade`, drawn in main.js).
import * as THREE from "three";
import { makeRng } from "./rng.js";
import { SHADE_BLOBS } from "./shades.js";
import { SHADE_EW } from "./hillview.js";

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
  };
  // T18a step 7: the far haze - trees and hills only (their materials carry userData.fogKeep;
  // main.js turns fog off on everything else once, at init)
  scene.fog = new THREE.Fog(new THREE.Color("#c3c8d2"), 25, 900);
  // T25: the contact shade - the snow is darker right where the board and the things touch it.
  // main.js writes these every frame (the board from its post-trick world matrix, one slot per
  // visible thing); the ground shader multiplies the snow by a dark colour with the strength
  const contact = {
    board: new THREE.Vector4(0, 0, 1, 0),              // cx, cz, length axis x, z
    boardRect: new THREE.Vector4(0.46, 0.20, 0, 0),  // halfLen, halfW, jump fade, active (T26 grew it)
    // T31: the board's shade is a thin soft line at its lower edge, not a mat. The outline is the
    // board's own stadium as it lies over the snow (centre, along/across axes, half length/width);
    // the heights (middle point, slopes along/across, tip start) lift the edge off the snow where
    // the board is in the air or the tips are up; the camera reach keeps the line equally thick
    // in the picture
    boardTL: new THREE.Vector4(1, 0, 0.44, 0.11),      // across axis x, z, half length, half width
    boardTH: new THREE.Vector4(0.015, 0, 0, 0.26),    // h0, slope along, slope across, tip start
    boardCam: new THREE.Vector4(0, 0, 0.45, 0.05),    // camera x, z, reach towards camera, reach across
    things: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 1, 0)), // cx, cz, h, active
  };
  // T39: the closing map's end of the world - in S16 until f536 the snow stops at z 6.0 (nothing
  // drawn beyond it), so the sky begins right behind the trees; -1e9 everywhere else. main.js
  // writes it every frame; the ground shader discards what lies beyond it
  const groundCut = { value: -1e9 };
  // T41: the forest shade of the map's hill - one 3x3 homography per frame (scene snow -> hill),
  // an on/off and the 56 (edge, softness) pairs of the shade table. main.js writes forest.h and
  // forest.on every frame (S12 only); the ground shader multiplies the snow where the hill's
  // forest shade falls. The clones (ring, mound) share the same onBeforeCompile, so they pick the
  // three handles up for free
  const forest = {
    h: { value: new THREE.Matrix3() },
    on: { value: 0 },
    ew: { value: SHADE_EW.map(([e, w]) => new THREE.Vector2(e, w)) },
  };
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
    sh.uniforms.uBoard = { value: contact.board };
    sh.uniforms.uBoardRect = { value: contact.boardRect };
    sh.uniforms.uBoardTL = { value: contact.boardTL };
    sh.uniforms.uBoardTH = { value: contact.boardTH };
    sh.uniforms.uBoardCam = { value: contact.boardCam };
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
    sh.uniforms.uBumps = snowFx.bumps;
    sh.uniforms.uBumpAmt = snowFx.bumpAmt;
    sh.uniforms.uMapSnow = snowFx.mapSnow;
    sh.uniforms.uPatches = snowFx.patchA;
    sh.uniforms.uPatchB = snowFx.patchB;
    // T41: the forest shade of the map's hill (S12); the shared handles above
    sh.uniforms.uForestH = forest.h;
    sh.uniforms.uForestOn = forest.on;
    sh.uniforms.uForestEW = forest.ew;
    sh.uniforms.uPowderShade = snowFx.powderShade;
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
uniform vec4 uBoard;
uniform vec4 uBoardRect;
uniform vec4 uBoardTL;
uniform vec4 uBoardTH;
uniform vec4 uBoardCam;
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
uniform vec4 uBumps[12];
uniform float uBumpAmt;
uniform float uMapSnow;
uniform vec4 uPatches[17];
uniform vec4 uPatchB[17];
uniform mat3 uForestH;
uniform float uForestOn;
uniform float uPowderShade;
uniform vec2 uForestEW[56];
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
    // map snow is smooth with soft bumps; the grain fades out with the map's bump amount
    g *= 1.0 - 0.65 * uBumpAmt;
    diffuseColor.rgb *= 1.0 + g;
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
  // T25: the contact shade. The board gets a rectangle of 0.8 of its length and 0.9 of its
  // width at its place and direction - inside the snow is multiplied by a dark violet, outside
  // that fades with the distance from the rectangle; in a jump the whole patch fades with the
  // board's height (uBoardRect.z, 1 on the snow, gone at 0.45). Each thing gets one dark spot at
  // its foot, strength 0.6 with ONE term of reach 0.45 h and no long tail (T30: the old 0.85 h
  // core + 1.6 h tail left a patch as wide as the thing, which reads as the shadow of something
  // that hovers; the thin dark line now lives on the ring's vertex colours, and this spot only
  // shades the snow right at the foot). Both are a pure function of the world position, so the
  // film stays a pure function of time
  {
    float cb = 0.0, ct = 0.0;
    if (uBoardRect.w > 0.5) {
      // T31: the outline is the board's own stadium as it lies over the snow (a straight part with
      // a half circle at each end). For a snow point take the nearest point of the outline (inside:
      // itself), split the way between them into the part towards the camera and the part across,
      // divide each by its reach, d = the length of the two; the line is equally thick in the
      // picture at the 5-15 degree viewing angle. The height of the lower edge (lift) removes the
      // line where the edge is off the snow (jumps, bent tips)
      vec2 C = uBoard.xy;
      vec2 A = uBoard.zw;
      vec2 B = uBoardTL.xy;
      float HL = uBoardTL.z, HW = uBoardTL.w;
      float straight = max(0.0, HL - HW);
      vec2 rel = vWPos.xz - C;
      float u = dot(rel, A), v = dot(rel, B);
      vec2 capc = vec2(u < 0.0 ? -straight : straight, 0.0);
      float inside = (abs(u) <= straight && abs(v) <= HW) || length(vec2(u, v) - capc) <= HW ? 1.0 : 0.0;
      vec2 ql = inside > 0.5 ? vec2(u, v) : vec2(clamp(u, -straight, straight), clamp(v, -HW, HW));
      vec2 Q = C + A * ql.x + B * ql.y;
      vec2 w = inside > 0.5 ? vec2(0.0) : vWPos.xz - Q;
      vec2 toCam = normalize(uBoardCam.xy - Q + vec2(1e-6, 0.0));
      // T42: the way AWAY from the camera counts too, divided by 0.05: the old distance took
      // only the part towards the camera, so behind the board - along its own axis, where the
      // way away from us never faded - the contact line ran on across the whole picture
      // (S12 f414-450). The length of all three parts together: towards, away, across
      float dTow = max(dot(w, toCam), 0.0) / uBoardCam.z;
      float dAway = max(-dot(w, toCam), 0.0) / 0.05;
      float dCross = abs(dot(w, B)) / uBoardCam.w;
      float d = length(vec3(dTow, dAway, dCross));
      float lift = max(0.0, uBoardTH.x + uBoardTH.y * ql.x - abs(uBoardTH.z) * HW
        + 0.53 * max(0.0, abs(ql.x) - uBoardTH.w));
      cb = 0.90 * exp(-d) * exp(-lift / 0.06) * uBoardRect.z;
    }
    for (int i = 0; i < 8; i++) {
      vec4 th = uThings[i];
      if (th.w < 0.5) continue;
      float dd = length(vWPos.xz - th.xy);
      if (dd > 3.0 * th.z) continue;
      ct = max(ct, 0.6 * exp(-dd / (0.45 * th.z)));
    }
    if (cb > 0.0 || ct > 0.0)
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.16, 0.15, 0.24), cb) * mix(vec3(1.0), vec3(0.09, 0.08, 0.14), ct);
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
  // the snow point back to the hill (normalised by the third component, as the offline recon does);
  // with s = hz + 0.24 (hx + 2) the shade lies to the LEFT of an edge e whose half softness is w,
  // read from the task's 56 (e, w) pairs (s = 8.625 then every 0.25, linear in between, constant
  // beyond the ends). Left of e - w the snow is multiplied by (0.17 0.28 0.42), right of e + w by
  // 1, smoothstep in between. Only S12 (uForestOn); the bounded loop picks the two table entries
  // around s without a dynamic uniform index (GLSL ES 1.00 allows only loop-index access)
  if (uForestOn > 0.001) {
    vec3 hl = uForestH * vec3(vWPos.x, vWPos.z, 1.0);
    vec2 hill = hl.xy / hl.z;
    float fs = hill.y + 0.24 * (hill.x + 2.0);
    float ft = clamp((fs - 8.625) / 0.25, 0.0, 55.0);
    int i0 = int(ft);
    float ff = ft - float(i0);
    vec2 feA = vec2(0.0), feB = vec2(0.0);
    for (int i = 0; i < 56; i++) {
      if (i == i0) feA = uForestEW[i];
      if (i == i0 + 1) feB = uForestEW[i];
    }
    // s262 calibration: the task's edge line, shifted 1.6 hill metres to the left and softened to
    // a lighter blue-grey. Measured against reference/frames/426-454: the task's edge as typed
    // (and the full (0.17 0.28 0.42)) put a band two times wider and twice as dark as the
    // original's over the flat snow (S12 colour 6.0, f454 12); this profile matches the measured
    // columns (shade gate and colour gate see the band, not a wall). Geometry, homography, w and
    // the s parameterisation stay the task's.
    float fe = mix(feA.x, feB.x, ff) - 1.6;
    float fw = mix(feA.y, feB.y, ff);
    float fk = 1.0 - smoothstep(fe - fw, fe + fw, hill.x);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.32, 0.42, 0.58), fk * uForestOn);
    // T42: the powder's blue shade on the snow - an oval round (2.10 19.30) of the hill, half
    // axes 0.25 in x and 0.14 in z (z + 0.15 (x - 2.10) instead of z): the snow x (0.36 0.43
    // 0.62) inside 0.45 of it, nothing outside 1.25. The strength rides uPowderShade (main.js:
    // in from f389 to f395, 0.3 of it from f405 to f412, gone at f422)
    float pq = length(vec2((hill.x - 2.10) / 0.25, ((hill.y + 0.15 * (hill.x - 2.10)) - 19.30) / 0.14));
    float pk = (1.0 - smoothstep(0.45, 1.25, pq)) * uPowderShade;
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.36, 0.43, 0.62), pk);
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
  if (uLump > 0.0) {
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
}`);
  };
  const ground = new THREE.Mesh(new THREE.CircleGeometry(400, 64), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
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

  return { scene, sun, hemi, sky, fill, amb, ground, rim, canopy, contact, groundCut, setShade, setShadeOvals, setShadeLine, snowFx, forest };
}