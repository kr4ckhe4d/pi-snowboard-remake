// film.js: the film look. One picture of the film is the average of N drawings of the scene,
// each slightly different: a point on the lens (depth of field, compensated so the focused plane
// stays put), a sub-pixel shift (smooth edges) and a wobble of the sun and of the sky light
// (soft shadow edges). The original is crisp everywhere - its shutter is zero - so the sub-time
// window is zero too (a fast camera dive with any shutter blur diverges from it; the project.md
// "within 1/60 s of t" is an upper bound, and 0 satisfies it). The drawings add up with factor
// 1/N in a half-float target; one post pass at the end does bloom, tone mapping, grading and
// sRGB. samples: 1 stays one cheap path for the player, and the number of drawings never changes
// the brightness (every drawing adds exactly 1/N).
import * as THREE from "three";
import { halton } from "./rng.js";

const W = 720, H = 1280;
const UP = new THREE.Vector3(0, 1, 0);

const VERT = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

// the drawing goes into the average with factor 1/N: accum += scene / N
const ADD_FRAG = `
uniform sampler2D tScene; uniform float uKeep; varying vec2 vUv;
void main() { gl_FragColor = vec4(texture2D(tScene, vUv).rgb * uKeep, 1.0); }
`;

// what is brighter than the sunlit snow starts to glow
const BRIGHT_FRAG = `
uniform sampler2D tSrc; uniform float uTh, uKnee; varying vec2 vUv;
void main() {
  vec3 c = texture2D(tSrc, vUv).rgb;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  gl_FragColor = vec4(c * smoothstep(uTh, uTh + uKnee, l), 1.0);
}
`;

const BLUR_FRAG = `
uniform sampler2D tSrc; uniform vec2 uStep; varying vec2 vUv;
void main() {
  vec3 c = texture2D(tSrc, vUv).rgb * 0.227027;
  c += (texture2D(tSrc, vUv + uStep).rgb + texture2D(tSrc, vUv - uStep).rgb) * 0.1945946;
  c += (texture2D(tSrc, vUv + uStep * 2.0).rgb + texture2D(tSrc, vUv - uStep * 2.0).rgb) * 0.1216216;
  c += (texture2D(tSrc, vUv + uStep * 3.0).rgb + texture2D(tSrc, vUv - uStep * 3.0).rgb) * 0.054054;
  c += (texture2D(tSrc, vUv + uStep * 4.0).rgb + texture2D(tSrc, vUv - uStep * 4.0).rgb) * 0.016216;
  gl_FragColor = vec4(c, 1.0);
}
`;

// T55: the true lens defocus of the closing map. The averaged picture (linear light) is
// blurred a touch, then EVERY point becomes a round disc of radius R px: 160 samples on a
// golden spiral (angle 2.39996 i, distance R sqrt((i+.5)/160)), each value capped at 60,
// their mean. No mixing with a blurred copy, no added bokeh layer: the disc image stands in
// for the sharp one and the bloom is taken from it. The two gates' cloths stay nearly sharp:
// inside x 298-383, y 1067-1079 and y 139.5-151.5 (edges soft over 4 px) R is a third.
const DISC_FRAG = `
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uR; varying vec2 vUv;
void main() {
  vec2 p = vUv / uTexel;
  // T94: the zones count y from the TOP of the picture while vUv counts from the BOTTOM, so
  // they were converted here (y_bottom = 1280 - y_top); the edges are soft over 4 px and the
  // radius inside is .22 of the outside. 2027 cloth x 289-390 y_top 1059-1084 with its posts
  // (14 px round x 297.5 and x 382) down to y_top 1100; 2026 cloth y_top 131-158, posts to 172
  float mx = smoothstep(289.0, 293.0, p.x) * (1.0 - smoothstep(386.0, 390.0, p.x));
  float px1 = smoothstep(290.5, 294.5, p.x) * (1.0 - smoothstep(300.5, 304.5, p.x));
  float px2 = smoothstep(375.0, 379.0, p.x) * (1.0 - smoothstep(385.0, 389.0, p.x));
  float mA = mx * smoothstep(196.0, 200.0, p.y) * (1.0 - smoothstep(217.0, 221.0, p.y))
           + (px1 + px2) * smoothstep(180.0, 184.0, p.y) * (1.0 - smoothstep(217.0, 221.0, p.y));
  float mB = mx * smoothstep(1122.0, 1126.0, p.y) * (1.0 - smoothstep(1145.0, 1149.0, p.y))
           + (px1 + px2) * smoothstep(1108.0, 1112.0, p.y) * (1.0 - smoothstep(1145.0, 1149.0, p.y));
  float R = uR * (1.0 - 0.78 * min(1.0, mA + mB));
  vec3 c = vec3(0.0);
  for (int i = 0; i < 160; i++) {
    float fi = float(i);
    float ang = 2.39996 * fi;
    float rad = R * sqrt((fi + 0.5) / 160.0);
    vec2 o = vec2(cos(ang), sin(ang)) * rad * uTexel;
    c += min(texture2D(tSrc, vUv + o).rgb, vec3(60.0));
  }
  gl_FragColor = vec4(c / 160.0, 1.0);
}
`;

const COMP_FRAG = `
uniform sampler2D tScene, tB1, tB2;
uniform float uExposure, uB1, uB2, uSat, uCon, uR;
varying vec2 vUv;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 srgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }
void main() {
  vec3 c = texture2D(tScene, vUv).rgb;
  c += texture2D(tB1, vUv).rgb * uB1 + texture2D(tB2, vUv).rgb * uB2;
  c *= uExposure;
  c = aces(c);
  c = (c - 0.5) * uCon + 0.5;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSat);
  // T55: after sRGB the three colours are raised to the powers 1 + (R/7.5) x (-.20, -.16, -.26);
  // at R = 0 the power is 1 and this is the old line, bit for bit (s306: the first version of
  // this wrote c without the srgb() encode - the whole film came out dark)
  c = srgb(max(c, vec3(0.0)));
  c = pow(c, vec3(1.0) + (uR / 7.5) * vec3(-0.20, -0.16, -0.26));
  gl_FragColor = vec4(c, 1.0);
}
`;

export function makeFilm(renderer, scene, camera, { sun, sky, getFocus }) {
  const opts = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false };
  const sceneRT = new THREE.WebGLRenderTarget(W, H, { ...opts, depthBuffer: true, samples: 4 });
  const accum = new THREE.WebGLRenderTarget(W, H, opts);
  const b1a = new THREE.WebGLRenderTarget(W >> 2, H >> 2, opts);
  const b1b = new THREE.WebGLRenderTarget(W >> 2, H >> 2, opts);
  const b2a = new THREE.WebGLRenderTarget(W >> 3, H >> 3, opts);
  const b2b = new THREE.WebGLRenderTarget(W >> 3, H >> 3, opts);
  // T55: the defocus pair - the .35 px touch blur runs full res (pfA -> pfB), the 160-tap
  // disc then reads pfB and writes pfA again
  const pfA = new THREE.WebGLRenderTarget(W, H, opts);
  const pfB = new THREE.WebGLRenderTarget(W, H, opts);

  // ---- soft shadows: the sun casts, and so does a bluish sky light, so things darken the
  // snow under and beside them. Both directions wobble a little on every drawing, which is
  // what turns the hard shadow-map edge into the soft edge of a low sun.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 180;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  // T29: the original's shadows are a pale violet glow, its darkest snow 60-70 L; at full
  // strength mine went to L 20-45 in 32 of 91 key frames (the soft gate). Half strength.
  sun.shadow.intensity = 0.5;
  sky.castShadow = true;
  sky.shadow.mapSize.set(1024, 1024);
  const kc = sky.shadow.camera;
  kc.left = -18; kc.right = 18; kc.top = 18; kc.bottom = -18; kc.near = 1; kc.far = 140;
  sky.shadow.bias = -0.0005;
  sky.shadow.normalBias = 0.05;
  scene.add(sun.target, sky.target);
  const baseSun = sun.position.clone().normalize();
  const baseSky = sky.position.clone().normalize();

  // ---- the full-screen quad every post pass draws with
  const quadScene = new THREE.Scene();
  const quadCam = new THREE.Camera();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
  quad.frustumCulled = false;
  quadScene.add(quad);
  const pass = (mat, target, clear = true) => {
    quad.material = mat;
    renderer.setRenderTarget(target);
    renderer.autoClear = clear;
    renderer.render(quadScene, quadCam);
    renderer.autoClear = true;
  };

  const addMat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: ADD_FRAG,
    uniforms: { tScene: { value: null }, uKeep: { value: 1 } },
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false, transparent: true,
  });
  const brightMat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: BRIGHT_FRAG,
    uniforms: { tSrc: { value: null }, uTh: { value: 1.1 }, uKnee: { value: 0.8 } },
    depthTest: false, depthWrite: false,
  });
  const blurMat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: BLUR_FRAG,
    uniforms: { tSrc: { value: null }, uStep: { value: new THREE.Vector2() } },
    depthTest: false, depthWrite: false,
  });
  // T55: the defocus disc at full res, 160 golden-spiral taps of radius R px
  const discMat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: DISC_FRAG,
    uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2(1 / W, 1 / H) }, uR: { value: 0 } },
    depthTest: false, depthWrite: false,
  });
  const compMat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: COMP_FRAG,
    uniforms: {
      tScene: { value: null }, tB1: { value: null }, tB2: { value: null },
      uExposure: { value: 1.1 }, uB1: { value: 0.3 }, uB2: { value: 0.22 },
      uSat: { value: 1.05 }, uCon: { value: 1.02 }, uR: { value: 0 },
    },
    depthTest: false, depthWrite: false,
  });

  // ---- per-drawing numbers, all from the Halton sequence (the film stays a function of time)
  // T67: the Halton rows 13/17 (and 19/23) run in step over the first 48 pictures - 42 and 43 of
  // their 47 steps fall in ONE octant, so each wobble walks along a single line and every soft
  // shadow edge combs into parallel stripes. The task's R2 pair (the fraction of .5 + i x
  // .7548776662 and of .5 + i x .5698402910, each times 2 minus 1, picture i from 1) spreads
  // evenly over the plane; the sky takes the same two constants swapped so the two lights never
  // walk the same line. The lens points and the sub-pixel shift keep their Halton rows.
  const R2_A = 0.7548776662, R2_B = 0.5698402910;
  const r2 = (i, k) => (0.5 + i * (k ? R2_B : R2_A)) % 1;
  function jitter(i) {
    const h = b => halton(i + 1, b);
    return {
      dt: 0,                          // no shutter blur: the original is crisp at every speed
      dx: h(3), dy: h(5),             // a point on the lens
      px: h(7) - 0.5, py: h(11) - 0.5, // sub-pixel shift, +-0.5 px
      sj1: r2(i + 1, 0) * 2 - 1, sj2: r2(i + 1, 1) * 2 - 1, // sun wobble
      kj1: r2(i + 1, 1) * 2 - 1, kj2: r2(i + 1, 0) * 2 - 1, // sky wobble
    };
  }

  const center = new THREE.Vector3();
  const dir = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
  function wobble(base, j1, j2, amt, out) {
    t1.crossVectors(base, UP);
    if (t1.lengthSq() < 1e-8) t1.set(1, 0, 0);
    t1.normalize();
    t2.crossVectors(base, t1).normalize();
    out.copy(base).addScaledVector(t1, j1 * amt).addScaledVector(t2, j2 * amt).normalize();
  }
  function placeLight(light, base, dist, j1, j2, amt) {
    wobble(base, j1, j2, amt, dir);
    light.position.copy(center).addScaledVector(dir, dist);
    light.target.position.copy(center);
    light.target.updateMatrixWorld();
    light.updateMatrixWorld();
  }

  // lens(s, mod, tf): move the camera to a point on the lens and bend the projection so the
  // focused plane stays exactly where it was; wobble both lights around the focus point.
  // mod.focus / mod.lens (number or track in frames) override the per-shot depth of field.
  function lens(s, mod, tf, aperture = 0.05) {
    // T05: shots may move the sun (S02 stands it in the picture), so the wobble base follows
    // the light rig as applyShot left it
    baseSun.copy(sun.position).normalize();
    baseSky.copy(sky.position).normalize();
    getFocus(center);
    const d = Math.min(Math.max(camera.position.distanceTo(center), 0.5), 150);
    let fd = d, A = aperture;
    if (mod) {
      if (mod.focus != null) fd = typeof mod.focus === "function" ? mod.focus(tf, camera) : mod.focus;
      if (mod.lens != null) A = typeof mod.lens === "function" ? mod.lens(tf) : mod.lens;
    }
    fd = Math.min(Math.max(fd, 0.5), 150);
    const r = Math.sqrt(s.dx), th = s.dy * Math.PI * 2;
    const lx = Math.cos(th) * r * A, ly = Math.sin(th) * r * A;
    camera.translateX(lx);
    camera.translateY(ly);
    const e = camera.projectionMatrix.elements;
    e[8] += -e[0] * lx / fd - 2 * s.px / W;  // focused plane fixed, plus the sub-pixel shift
    e[9] += -e[5] * ly / fd + 2 * s.py / H;
    // T38: the wobble that makes the sun's shadows soft is a shot value (the map widens it)
    placeLight(sun, baseSun, 70, s.sj1, s.sj2, mod?.sunWobble ?? 0.021); // T15n test
    // T70: the wedge's blue is the sky light's shadow, so its penumbra follows THIS wobble,
    // not the sun's; the map widens it per shot (skyWobble) or the wedge stays a hard slab
    placeLight(sky, baseSky, 60, s.kj1, s.kj2, mod?.skyWobble ?? 0.035); // +-2 deg: softer darkening under things
  }

  function begin() {
    renderer.setRenderTarget(accum);
    renderer.autoClear = true;
    renderer.clear(true, false, false);
    renderer.setRenderTarget(null);
  }

  // draw(): one drawing of the scene into the average
  function draw(samples) {
    renderer.setRenderTarget(sceneRT);
    renderer.render(scene, camera);
    addMat.uniforms.tScene.value = sceneRT.texture;
    addMat.uniforms.uKeep.value = 1 / samples;
    pass(addMat, accum, false);
  }

  const blur = (src, dst, ax, ay) => {
    blurMat.uniforms.tSrc.value = src.texture;
    blurMat.uniforms.uStep.value.set(ax / src.width, ay / src.height);
    pass(blurMat, dst);
  };

  // compose(): the defocus disc (when the map's R rises), bloom taken from that picture
  // (a near pair at 1/4 and a wide pair at 1/8), then tone map, grade, sRGB
  function compose() {
    const r = compMat.uniforms.uR.value;
    let base = accum.texture;
    if (r > 0.001) {
      blur(accum, pfA, 0.35, 0); blur(pfA, pfB, 0, 0.35);
      discMat.uniforms.tSrc.value = pfB.texture;
      discMat.uniforms.uR.value = r;
      pass(discMat, pfA);
      base = pfA.texture;
    }
    brightMat.uniforms.tSrc.value = base;
    pass(brightMat, b1a);
    blur(b1a, b1b, 1, 0); blur(b1b, b1a, 0, 1);
    blur(b1a, b2a, 1, 0); blur(b2a, b2b, 0, 1);
    compMat.uniforms.tScene.value = base;
    compMat.uniforms.tB1.value = b1a.texture;
    compMat.uniforms.tB2.value = b2b.texture;
    pass(compMat, null);
  }

  // T94: the half-float average (pre-bloom) is exposed for the white-ball probe: no pixel of
  // scene 12 may rise above 12 in it at 12 samples
  return { jitter, lens, begin, draw, compose, compMat, brightMat, accum, W, H };
}