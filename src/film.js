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

// T16: the bokeh-disc kernel: a 5x5 grid of taps at uStep. A cascaded gaussian spreads a
// 2-3 px fairy light into a faint tint; a disc kernel keeps the peak (the lens turns a point
// source into a disc of its own brightness), which is what the original's 645-674 shows.
// T15r2: the 5x5 BOX average ended as hard square patches at 660 (the gate's blurred-map
// read); a gaussian weight over the same taps keeps the peak but a round soft edge
const BOKEH_FRAG = `
uniform sampler2D tSrc; uniform vec2 uStep; varying vec2 vUv;
void main() {
  vec3 c = vec3(0.0);
  float wsum = 0.0;
  for (int y = -2; y <= 2; y++)
    for (int x = -2; x <= 2; x++) {
      float w = exp(-float(x * x + y * y) / 3.0);
      c += texture2D(tSrc, vUv + vec2(float(x), float(y)) * uStep).rgb * w;
      wsum += w;
    }
  gl_FragColor = vec4(c / wsum, 1.0);
}
`;

const COMP_FRAG = `
uniform sampler2D tScene, tB1, tB2, tBlur, tBokeh;
uniform float uExposure, uB1, uB2, uSat, uCon, uBlur, uBokeh;
varying vec2 vUv;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 srgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }
void main() {
  // T16: the closing map defocuses into soft light spots (633-639); the blurred image stands
  // in for the sharp one BEFORE the bloom is added, so the halos stay on top of the spots
  vec3 c = mix(texture2D(tScene, vUv).rgb, texture2D(tBlur, vUv).rgb, uBlur);
  // T16: the defocus turns the fairy lights into the original's bokeh discs: a gaussian over
  // small bright dots leaves a faint tint, so the blurred bright pass is added back on top
  // session 61: the disc add runs warm - averaged with the white snow a neutral add clips to
  // white discs, while the original's 645-674 spots are gold
  c += texture2D(tBokeh, vUv).rgb * vec3(1.0, 0.82, 0.62) * (uBokeh * uBlur);
  c += texture2D(tB1, vUv).rgb * uB1 + texture2D(tB2, vUv).rgb * uB2;
  c *= uExposure;
  c = aces(c);
  c = (c - 0.5) * uCon + 0.5;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSat);
  gl_FragColor = vec4(srgb(max(c, vec3(0.0))), 1.0);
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
  // T16: the defocus pair for the closing map's blur-into-light-spots, plus a quarter-res
  // pair for the blurred bright pass (the bokeh discs the defocus leaves on the lights)
  const d1a = new THREE.WebGLRenderTarget(W >> 2, H >> 2, opts);
  const d1b = new THREE.WebGLRenderTarget(W >> 2, H >> 2, opts);
  const d2a = new THREE.WebGLRenderTarget(W >> 2, H >> 2, opts);
  const d2b = new THREE.WebGLRenderTarget(W >> 2, H >> 2, opts);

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
  // the bokeh disc at quarter res: a 5x5 tap average, taps 1 texel apart = a ~10 px
  // full-res disc whose peak survives a sub-pixel bright dot (a 3x3 at 2 texels checkered)
  const bokehMat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: BOKEH_FRAG,
    uniforms: { tSrc: { value: null }, uStep: { value: new THREE.Vector2(1 / (W >> 2), 1 / (H >> 2)) } },
    depthTest: false, depthWrite: false,
  });
  const compMat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: COMP_FRAG,
    uniforms: {
      tScene: { value: null }, tB1: { value: null }, tB2: { value: null }, tBlur: { value: null },
      tBokeh: { value: null },
      uExposure: { value: 1.1 }, uB1: { value: 0.3 }, uB2: { value: 0.22 },
      uSat: { value: 1.05 }, uCon: { value: 1.02 }, uBlur: { value: 0 }, uBokeh: { value: 3.5 },
    },
    depthTest: false, depthWrite: false,
  });

  // ---- per-drawing numbers, all from the Halton sequence (the film stays a function of time)
  function jitter(i) {
    const h = b => halton(i + 1, b);
    return {
      dt: 0,                          // no shutter blur: the original is crisp at every speed
      dx: h(3), dy: h(5),             // a point on the lens
      px: h(7) - 0.5, py: h(11) - 0.5, // sub-pixel shift, +-0.5 px
      sj1: h(13) * 2 - 1, sj2: h(17) * 2 - 1, // sun wobble
      kj1: h(19) * 2 - 1, kj2: h(23) * 2 - 1, // sky wobble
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
    placeLight(sky, baseSky, 60, s.kj1, s.kj2, 0.035); // +-2 deg: softer darkening under things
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

  // compose(): bloom (a near pair at 1/4 and a wide pair at 1/8), then tone map, grade, sRGB
  function compose() {
    brightMat.uniforms.tSrc.value = accum.texture;
    pass(brightMat, b1a);
    blur(b1a, b1b, 1, 0); blur(b1b, b1a, 0, 1);
    blur(b1a, b2a, 1, 0); blur(b2a, b2b, 0, 1);
    // T16: the defocus chain the closing map melts into. The first pass samples the full-res
    // image (step 2 px), the rest run at 1/4 res with step 1 - step 2 at 1/4 res was twice the
    // radius of the original's and washed the object colours out of the blurred map
    blur(accum, d1a, 2, 0); blur(d1a, d1b, 0, 1); blur(d1b, d1a, 1, 0); blur(d1a, d1b, 0, 1);
    // T16: the bokeh discs: bright pass over the sharp image, then a wider quarter-res blur
    if (compMat.uniforms.uBlur.value > 0.001) {
      brightMat.uniforms.tSrc.value = accum.texture;
      pass(brightMat, d2a);
      bokehMat.uniforms.tSrc.value = d2a.texture;
      pass(bokehMat, d2b);
    }
    compMat.uniforms.tBokeh.value = d2b.texture;
    compMat.uniforms.tScene.value = accum.texture;
    compMat.uniforms.tB1.value = b1a.texture;
    compMat.uniforms.tB2.value = b2b.texture;
    compMat.uniforms.tBlur.value = d1b.texture;
    pass(compMat, null);
  }

  return { jitter, lens, begin, draw, compose, compMat, brightMat };
}