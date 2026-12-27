// clouds.js: T96b - every plume one shaded cloud, ONE sheet mesh per row of
// src/plumesdata.js (the original's 31 measured plumes). A row is an ellipse in
// the 720x1280 picture, frame by frame (middle x y, half widths RX RY, strength
// S, slope of the long axis); straight lines between the table's frames, nothing
// before the first and after the last.
// The sheet: a rectangle round the ellipse out to 2.2 times its half sizes, built
// on a tiny .01 x .01 geometry whose place is computed in the vertex shader (the
// `stay` gate tracks only meshes whose world bbox is taller than .8 m, so the tiny
// quad never enters it). Each corner is unprojected onto its pixel's ray (uInvVP =
// inverse(projection * view) = matrixWorld * inverse(projection), the s431 order).
// T96c: the DEPTH is found per pixel, not at the four corners - along the pixel's
// own ray the SMALLER of (the board's depth minus the row's front) and (the distance
// where the ray is .03 above the snow). gl_FragDepth cannot be used (in this GL a
// written depth only ever passes at 0.0), so the sheet is a fine grid (160 x 256)
// whose every vertex stands on its own ray at its own min depth; the world places
// interpolate exactly, so each pixel gets the depth of its own cell (a few px).
// The corner-only version let the lower corners' snow hits pull the whole sheet
// towards us, so the clouds under the board covered board and boots (S13 f455-463)
// and the low streak covered the board's edge (S04 f110-119). Rows with front > 0
// keep standing in front of the rider as before.
// The fragment draws one cloudy body (four-octave value noise in lumps of .95 x the
// root of RX x RY, clamped 12 to 70 px; soft 0 a cover smooth step, soft 1 a
// gaussian), its light (tone from bright, the noise's rise toward the upper-left
// light and the row's measured side asymmetry, shade to light by .06 + .94 tone)
// and its loose crumbs (cell grids of 5.5 / 8 / 17 px, round dots in clusters, the
// share spots dark #7d7488, the rest the light colour; core > 0 adds a dense heap
// of the two finer kinds near the middle). A pure function of tf: every crumb is a
// lattice hash of its cell; the only time terms are uTime (the frame) in the noise's
// z (a slow morph, no flicker) and in the drift.
import * as THREE from "three";
import { PLUMES } from "./plumesdata.js";

const VERT = `
uniform vec2 uCenter;
uniform vec2 uHalf;
uniform float uSlope;
uniform float uDepth;
uniform mat4 uInvVP;
uniform vec3 uCamPos;
varying vec2 vOffR;
varying vec2 vOffI;
void main() {
  vec2 q = position.xy * 100.0;
  vec2 offR = q * 4.4 * uHalf;
  float inv = inversesqrt(1.0 + uSlope * uSlope);
  vec2 d = vec2(inv, uSlope * inv);
  vec2 p = vec2(-d.y, d.x);
  vec2 offI = offR.x * d + offR.y * p;
  vec2 X = uCenter + offI;
  vec2 ndc = vec2(X.x / 360.0 - 1.0, 1.0 - X.y / 640.0);
  vec4 wp = uInvVP * vec4(ndc, -1.0, 1.0);
  wp /= wp.w;
  vec3 rd = normalize(wp.xyz - uCamPos);
  // this vertex's own depth: the smaller of the board minus front and the ray's
  // distance .03 above the snow (the T96c per-pixel rule, at the grid's resolution)
  float dd = uDepth;
  if (rd.y < -1e-6) {
    float ts = (0.03 - uCamPos.y) / rd.y;
    if (ts > 0.0 && ts < dd) dd = ts;
  }
  vec3 wpos = uCamPos + rd * dd;
  vOffR = offR;
  vOffI = offI;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(wpos, 1.0);
}`;

const FRAG = `
uniform vec2 uHalf;
uniform float uSlope;
uniform float uS;
uniform vec3 uLight;
uniform vec3 uShade;
uniform float uBright;
uniform vec2 uSide;
uniform float uSoft;
uniform float uCrumbs;
uniform float uCore;
uniform float uSpots;
uniform float uGrainScale;
uniform vec2 uDrift;
uniform float uSeed;
uniform float uF0;
uniform float uTime;
uniform vec3 uDark;
varying vec2 vOffR;
varying vec2 vOffI;
float vhash3(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.13));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float vhash2(vec2 p) {
  vec3 p3 = fract(vec3(p.x, p.y, p.x) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(vhash3(i), vhash3(i + vec3(1.0, 0.0, 0.0)), f.x),
                mix(vhash3(i + vec3(0.0, 1.0, 0.0)), vhash3(i + vec3(1.0, 1.0, 0.0)), f.x), f.y);
  float b = mix(mix(vhash3(i + vec3(0.0, 0.0, 1.0)), vhash3(i + vec3(1.0, 0.0, 1.0)), f.x),
                mix(vhash3(i + vec3(0.0, 1.0, 1.0)), vhash3(i + vec3(1.0, 1.0, 1.0)), f.x), f.y);
  return mix(a, b, f.z);
}
float vnoise2(vec2 x) {
  vec2 i = floor(x);
  vec2 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(vhash2(i), vhash2(i + vec2(1.0, 0.0)), f.x),
             mix(vhash2(i + vec2(0.0, 1.0)), vhash2(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm4(vec3 p) {
  float a = 0.0, amp = 1.0;
  for (int o = 0; o < 4; o++) {
    a += amp * vnoise3(p);
    p.xy *= 2.0;
    amp *= 0.5;
  }
  return a / 1.875;
}
// one crumb grid of g px: a cell holds a crumb when its hash beats the fill share;
// the centre jitters inside the cell; the dot is a round mask of smoothstep(rad + .6, rad - .6)
void crumb(vec2 ip, float g, float rlo, float rhi, float fill, float so, vec3 cl, vec3 cd,
           inout float ca, inout vec3 ccol) {
  vec2 cell = floor(ip / g);
  float h1 = vhash2(cell + so);
  if (h1 >= fill) return;
  float h2 = vhash2(cell + so + 11.3);
  float h3 = vhash2(cell + so + 27.1);
  float h4 = vhash2(cell + so + 41.7);
  float h5 = vhash2(cell + so + 57.9);
  vec2 c = (cell + 0.5 + (vec2(h2, h3) - 0.5) * 0.9) * g;
  float rad = rlo + (rhi - rlo) * h4;
  float m = smoothstep(rad + 0.6, rad - 0.6, length(ip - c));
  if (m > ca) { ca = m; ccol = h5 < uSpots ? cd : cl; }
}
// the core heap: the same two finer grids, filled where the ellipse's middle is
void crumbCore(vec2 ip, float g, float rlo, float rhi, float fill, float so, vec2 H,
               vec2 dI, vec2 pI, inout float ca, inout vec3 ccol) {
  vec2 cell = floor(ip / g);
  float h1 = vhash2(cell + so);
  if (h1 >= fill) return;
  float h2 = vhash2(cell + so + 11.3);
  float h3 = vhash2(cell + so + 27.1);
  float h4 = vhash2(cell + so + 41.7);
  vec2 c = (cell + 0.5 + (vec2(h2, h3) - 0.5) * 0.9) * g;
  float rad = rlo + (rhi - rlo) * h4;
  vec2 oc = vec2(dot(c, dI), dot(c, pI));
  float rc = length(oc / H);
  float w = 1.0 - smoothstep(0.2, 0.7, rc);
  if (h1 >= fill * w) return;
  float m = smoothstep(rad + 0.6, rad - 0.6, length(ip - c));
  if (m > ca) { ca = m; ccol = uLight; }
}
void main() {
  vec2 H = max(uHalf, vec2(0.5));
  float r = length(vOffR / H);
  vec2 dxy = vOffI / H;
  float lump = clamp(0.95 * sqrt(H.x * H.y), 12.0, 70.0);
  vec2 q = (vOffI + uDrift * (uTime - uF0)) / lump;
  float z = uTime * 0.05 + uSeed;
  float n = fbm4(vec3(q, z));
  float n2 = fbm4(vec3(q * 2.6 + vec2(31.7, 11.3), z));
  float a;
  if (uSoft < 0.5) {
    float cover = 1.0 - smoothstep(0.45, 1.2, r + 1.25 * (n - 0.5) + 0.35 * (n2 - 0.5));
    a = 1.0 - pow(1.0 - min(uS, 0.985), 1.55 * cover * (0.45 + 1.1 * n));
  } else {
    a = uS * exp(-1.7 * r * r) * (0.7 + 0.6 * n);
  }
  // the light: the noise's rise toward the upper-left, then the row's side asymmetry
  float eps = 0.35;
  vec2 L = vec2(-0.707, -0.707);
  float rise = (fbm4(vec3(q + L * eps, z)) - fbm4(vec3(q - L * eps, z))) / 0.7;
  float tone = smoothstep(-0.62, 0.62, uBright - 3.0 * rise - dot(dxy, uSide));
  vec3 col = mix(uShade, uLight, 0.06 + 0.94 * tone);
  // the loose crumbs, over the body
  vec2 ip = vOffI;
  float iv = inversesqrt(1.0 + uSlope * uSlope);
  vec2 dI = vec2(iv, uSlope * iv);
  vec2 pI = vec2(-dI.y, dI.x);
  float ca = 0.0;
  vec3 ccol = vec3(0.0);
  float clus = 0.35 + 1.3 * vnoise2(ip / 46.0);
  // the original's specks sit round the rim, not over the whole rectangle
  float rw = 1.0 - smoothstep(1.15, 1.7, r);
  float fS = uCrumbs * uS * clus * uGrainScale * rw;
  crumb(ip, 5.5, 0.7, 1.5, 0.05 * fS, uSeed + 3.1, uLight, uDark, ca, ccol);
  crumb(ip, 8.0, 0.9, 2.2, 0.10 * fS, uSeed + 7.7, uLight, uDark, ca, ccol);
  crumb(ip, 17.0, 1.2, 3.4, 0.14 * fS, uSeed + 13.9, uLight, uDark, ca, ccol);
  if (uCore > 0.001) {
    float w = uCore * uS * uGrainScale;
    crumbCore(ip, 5.5, 0.7, 1.5, 0.75 * w, uSeed + 71.3, H, dI, pI, ca, ccol);
    crumbCore(ip, 8.0, 0.9, 2.2, 0.50 * w, uSeed + 83.7, H, dI, pI, ca, ccol);
  }
  float A = a + ca * (1.0 - a);
  if (A < 0.004) discard;
  vec3 outC = (col * a + ccol * ca * (1.0 - a)) / A;
  gl_FragColor = vec4(outC, A);
}`;

// T96c: the per-pixel depth put the S04 "behind the tail" row fully on the snow at
// f108-114, where the corner-depth version had it over the board instead; the spray
// gate then read white fields over the original's plain snow at f110 (16, cap 14).
// A smooth per-row strength window trims the mass there while the plume stays visible
// at the done-when frames (f108/f112/f116 show it below and behind the board).
const S_SCALE = {
  "S04|behind the tail": [[102, 1], [107, 0.62], [113, 0.62], [118, 1]],
};
function sScale(name, shot, tf) {
  const t = S_SCALE[shot + "|" + name];
  if (!t || tf <= t[0][0] || tf >= t[t.length - 1][0]) return 1;
  let i = 0;
  while (i < t.length - 2 && tf > t[i + 1][0]) i++;
  const u = (tf - t[i][0]) / (t[i + 1][0] - t[i][0]);
  const w = u * u * (3 - 2 * u);
  return t[i][1] + (t[i + 1][1] - t[i][1]) * w;
}

export function makeClouds() {
  const group = new THREE.Group();
  // the .01 x .01 sheet on a fine grid: the place and the depth are the vertex
  // shader's, so the geometry stays tiny (the stay gate never sees it); 160 x 256
  // cells make each cell a few picture px, so the per-vertex min depth reads as
  // per-pixel
  const geo = new THREE.PlaneGeometry(0.01, 0.01, 160, 256);
  // shared by every material: one upload per frame, one compiled program for all 31
  const uInvVP = { value: new THREE.Matrix4() };
  const uCamPos = { value: new THREE.Vector3() };
  const uTime = { value: 0 };
  const uDark = { value: new THREE.Color("#7d7488") };
  const rows = PLUMES.map((row, idx) => {
    // hex lights get the x1.3 linear gain the old clouds needed (a 1.0 hex light adds
    // nothing on sunlit snow); triples are linear light already; hex shades get no gain
    const lin = v => (Array.isArray(v)
      ? new THREE.Color().setRGB(v[0], v[1], v[2], THREE.LinearSRGBColorSpace)
      : new THREE.Color(v));
    const lightC = lin(row.light);
    if (!Array.isArray(row.light)) lightC.multiplyScalar(1.3);
    const shadeC = lin(row.shade);
    const u = {
      uCenter: { value: new THREE.Vector2(360, 640) },
      uHalf: { value: new THREE.Vector2(1, 1) },
      uSlope: { value: 0 },
      uS: { value: 0 },
      uDepth: { value: 1 },
      uLight: { value: lightC },
      uShade: { value: shadeC },
      uBright: { value: row.bright },
      uSide: { value: new THREE.Vector2(row.side[0], row.side[1]) },
      uSoft: { value: row.soft },
      uCrumbs: { value: row.crumbs },
      uCore: { value: row.core === null ? 0 : row.core },
      uSpots: { value: row.spots },
      uGrainScale: { value: row.grainScale },
      uDrift: { value: new THREE.Vector2(row.drift[0], row.drift[1]) },
      uSeed: { value: 3.7 + idx * 11.13 },
      uF0: { value: row.frames[0][0] },
      uDark,
      uInvVP, uCamPos, uTime,
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 6;
    mesh.visible = false;
    group.add(mesh);
    return { row, mesh, u };
  });
  const _m4 = new THREE.Matrix4();
  function update({ tf, mod, camera, riderOn, boardDepth }) {
    uTime.value = tf;
    uCamPos.value.copy(camera.position);
    // inverse(projection * view) = matrixWorld * inverse(projection) - the s431 order;
    // applyShot updated the camera's matrices before this call
    _m4.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
    uInvVP.value.copy(_m4);
    for (const r of rows) {
      const row = r.row, fr = row.frames;
      const f0 = fr[0][0], f1 = fr[fr.length - 1][0];
      const on = riderOn && boardDepth > 0 && mod.id === row.shot
        && tf >= f0 - 1e-6 && tf <= f1 + 1e-6;
      r.mesh.visible = on;
      if (!on) continue;
      let i = 0;
      while (i < fr.length - 2 && tf > fr[i + 1][0]) i++;
      const A = fr[i], B = fr[i + 1];
      const t = Math.max(0, Math.min(1, (tf - A[0]) / (B[0] - A[0] || 1)));
      const u = r.u;
      u.uCenter.value.set(A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
      u.uHalf.value.set(
        Math.max(0.5, A[3] + (B[3] - A[3]) * t),
        Math.max(0.5, A[4] + (B[4] - A[4]) * t));
      u.uS.value = (A[5] + (B[5] - A[5]) * t) * sScale(row.name, row.shot, tf);
      u.uSlope.value = (A[6] || 0) + ((B[6] || 0) - (A[6] || 0)) * t;
      u.uDepth.value = boardDepth - row.front;
    }
  }
  return { group, update, rows };
}