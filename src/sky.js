// sky.js: the sky dome every shot stands under (T05). A vertical gradient from a warm pale
// horizon to the shot's top colour, a few soft pinkish cloud puffs and, for S02, the glow of
// the low sun standing in the picture. The colours are typed per shot in mod.sky and calibrated
// so that, after the film pipeline (exposure 1.1, ACES, grade, sRGB), the rendered sky matches
// the skyTop / horizon colours measured in reference/keys.json.
// T88: in the shots listed in src/sky-corners.js (SKY_GRID) the gradient is replaced by NINE
// colours that belong to the PICTURE, not to the world: left, middle and right edge (x 0, 360,
// 720) at y 0, 224 and 448 of 1280, measured in the original as they are to be SEEN. They are
// stored as the CUBE ROOTS of the unlit linear colours (scripts/make-sky-grid.mjs solves the
// film's round - exposure 1.1, ACES, contrast 1.02, saturation 1.05, sRGB - numerically per
// colour); the dome blends the cube roots in straight lines across the picture, down it (rows
// at y 0, 224, 448; below 448 the last row goes on) and in time between two key frames, and
// cubes the result - the original's sky runs evenly in the colours one SEES, so blending in
// linear light (the old four corners) made the middle of the picture too light. The data file
// reference/sky.json is never loaded by the film. Between the keys the colours run linear in
// time; clouds, the low sun of S02 and the flakes sit on top as before, and the T18c warm
// horizon glow is not needed where the grid is fitted (the colours contain it). Shots without
// an entry keep the gradient above.
import * as THREE from "three";
import { SKY_GRID } from "./sky-corners.js";

const DEFAULTS = {
  top: "#7892a6",      // renders near keys.json skyTop of the plain shots
  hor: "#c9c2c1",      // warm pale band at the hills
  reach: 0.12,         // T15n2 s165: d.y where the hor->top blend completes; larger = the pale
                       // hor band shows further up the sky (the original's low sky is pale-warm
                       // up to d.y ~0.13, which a 0.12 reach buried under top)
  cloud: "#e6d6d8",    // pinkish white puffs
  cloudAmt: 0.25,
  sunDir: [0, 0.12, -1],
  sunCol: "#ffd9b0",
  sunAmt: 0,
  // T18c: a warm cream glow low on one side of the horizon (the original's sky just above the
  // hills is warm cream in S03/S04/S10 and cool in S08/S13). dir is a horizontal world
  // direction, amt a share 0..1 (a track over the shot is allowed: the original's S10 warmth
  // leaves the picture while my camera never yaws, so it fades with time instead), col its hue
  warmDir: [0, 0, -1],
  warmAmt: 0,
  warmCol: "#f2e8d8",
};

export function makeSky() {
  const uniforms = {
    uTop: { value: new THREE.Color(DEFAULTS.top) },
    uHor: { value: new THREE.Color(DEFAULTS.hor) },
    uCloud: { value: new THREE.Color(DEFAULTS.cloud) },
    uCloudAmt: { value: DEFAULTS.cloudAmt },
    // T51: one extra puff at the upper left, on its own amount (S15 shows it from f501 on)
    uC4: { value: 0 },
    uSunDir: { value: new THREE.Vector3(...DEFAULTS.sunDir).normalize() },
    uSunCol: { value: new THREE.Color(DEFAULTS.sunCol) },
    uSunAmt: { value: DEFAULTS.sunAmt },
    uReach: { value: DEFAULTS.reach },
    uWarmDir: { value: new THREE.Vector3(...DEFAULTS.warmDir) },
    uWarmAmt: { value: DEFAULTS.warmAmt },
    uWarmCol: { value: new THREE.Color(DEFAULTS.warmCol) },
    // T88: the nine picture-space cube-root colours (rows y 0, 224, 448 of 1280; left, middle,
    // right) and their share
    uGR: { value: Array.from({ length: 9 }, () => new THREE.Color(0.5, 0.5, 0.5)) },
    uGridAmt: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vDir;
      varying vec2 vNdc;
      void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vNdc = gl_Position.xy / gl_Position.w; }`,
    fragmentShader: `
      uniform vec3 uTop, uHor, uCloud, uSunCol, uSunDir, uWarmDir, uWarmCol;
      uniform float uCloudAmt, uSunAmt, uReach, uWarmAmt, uC4;
      uniform vec3 uGR[9];
      uniform float uGridAmt;
      varying vec3 vDir;
      varying vec2 vNdc;
      float blob(vec3 d, vec3 c, float r) { return smoothstep(r, r * 0.3, distance(d, c)); }
      // T87: one ellipse's angular metric (soft over its outer half) plus a little waviness
      float ellq(vec2 off, vec2 o, vec2 h, float wav) { return length((off - o) / h) + wav; }
      float ellc(float q, float s) { return s * smoothstep(1.0, 0.5, q); }
      // T88: one row of the grid (r 0, 1, 2) blended across the picture in cube-root space -
      // straight lines left->middle->right through x 0, .5, 1
      vec3 gridRow(int r, float x) {
        vec3 a = uGR[r * 3], b = uGR[r * 3 + 1], c = uGR[r * 3 + 2];
        float t = x * 2.0;
        return t <= 1.0 ? mix(a, b, t) : mix(b, c, t - 1.0);
      }
      // and the whole grid down the picture: straight lines y 0 -> 224 -> 448 (pc.y 0, .175,
      // .35); below 448 the last row goes on; then the cube back to linear light
      vec3 gridCol(vec2 pc) {
        float x = clamp(pc.x, 0.0, 1.0);
        float y = clamp(pc.y, 0.0, 1.0);
        vec3 r0 = gridRow(0, x), r1 = gridRow(1, x), r2 = gridRow(2, x);
        vec3 cr = y <= 0.175 ? mix(r0, r1, y / 0.175)
                : y <= 0.35 ? mix(r1, r2, (y - 0.175) / 0.175)
                : r2;
        return cr * cr * cr;
      }
      void main() {
        vec3 d = normalize(vDir);
        vec3 col = mix(uHor, uTop, smoothstep(0.0, uReach, d.y));
        // T88: the picture-space grid field - u across the picture, v down it, the rows at
        // v 0, .175 and .35 (y 0, 224, 448 of 1280); below .35 the last row goes on
        vec2 pc = vec2(vNdc.x * 0.5 + 0.5, 0.5 - vNdc.y * 0.5);
        col = mix(col, gridCol(pc), uGridAmt);
        // a few small static puffs high in the sky: the clouds do not move within a shot
        vec3 c1 = normalize(vec3(-0.50, 0.42, -0.75));
        vec3 c2 = normalize(vec3(0.62, 0.35, -0.70));
        vec3 c3 = normalize(vec3(0.10, 0.55, -0.85));
        float cl = blob(d, c1, 0.10) * 0.8 + blob(d, c2, 0.075) * 0.7 + blob(d, c3, 0.11) * 0.6;
        cl += blob(d, c1 + vec3(0.10, 0.04, 0.0), 0.065) * 0.35;
        cl += blob(d, c2 + vec3(-0.09, 0.03, 0.0), 0.055) * 0.3;
        col = mix(col, uCloud, clamp(cl, 0.0, 1.0) * uCloudAmt * smoothstep(0.0, 0.12, d.y));
        // T87: the S15 cotton cloud at the upper left - a small pinkish-white cloud of four soft
        // ellipses about a centre .179 rad left and .2945 rad above the horizon, not a wide haze
        vec3 c4d = normalize(vec3(-0.170, 0.290, -0.942));
        vec3 c4r = normalize(cross(vec3(0.0, 1.0, 0.0), c4d));
        vec3 c4u = cross(c4d, c4r);
        float zc4 = max(dot(d, c4d), 1e-3);
        vec2 off4 = vec2(dot(d, c4r), dot(d, c4u)) / zc4;
        float wav4 = 0.0035 * sin(off4.x * 240.0) * sin(off4.y * 200.0);
        float q0 = ellq(off4, vec2(0.0, -0.004), vec2(0.0255, 0.0440), wav4);
        float q1 = ellq(off4, vec2(-0.0230, 0.010), vec2(0.0230, 0.0300), wav4);
        float q2 = ellq(off4, vec2(0.0170, 0.022), vec2(0.0170, 0.0200), wav4);
        float q3 = ellq(off4, vec2(0.0390, -0.014), vec2(0.0180, 0.0130), wav4);
        float cl4 = max(max(ellc(q0, 0.95), ellc(q1, 0.95)), max(ellc(q2, 0.80), ellc(q3, 0.50)));
        float in4 = smoothstep(0.7, 0.15, q0);
        vec3 c4col = mix(vec3(0.330, 0.285, 0.375), vec3(0.600, 0.520, 0.545), in4);
        col = mix(col, c4col, clamp(cl4, 0.0, 1.0) * 0.86 * uC4 * smoothstep(0.0, 0.12, d.y));
        float s = max(dot(d, normalize(uSunDir)), 0.0);
        // T05 session 21: the wide halo term pow(s,5) washed the whole top of S02 to white
        // (top-left corner read (215,209,215) vs the original's (112,133,170)): the original's
        // glow stays within ~40 deg of the sun, so the wide lobe is narrower now
        // T15n2 s159: the pow(s,4) wash at 0.12 whitened the whole top of S02 (#d2cfd7 vs the
        // original's #8494b5) - the sun is only ~6 deg off the view axis, so even 45 deg away
        // the lobe added 0.03 linear. Narrowed to 0.05 (only S02 has sunAmt > 0)
        // T15n2 s159: the pow(80) disc was ~20 deg wide and washed the sky-low calm point of
        // S02 to #f1e9e6; the original's disc is ~60 px (pow 500) with the wide lobe only in
        // the narrow wash
        // T15n2 s159: tight disc (pow 1500) + a mid lobe for the original's wide soft halo +
        // the narrow wash; together they keep the glow within ~30 deg of the sun
        // T52: S02's sun is smaller and warmer than the wide halo: a tight disc, a mid lobe and
        // a narrow wash (2.5 pow 1500 + 0.40 pow 420 + 0.05 pow 90)
        // T92: the glow narrowed - the powers 1500/420/90 become 6000/900/160 and the strengths
        // 2.5/0.40/0.05 become 2.6/0.20/0.07 (the old wide white haze washed the trees beside it)
        // T92 s423: the two wide lobes still read +15..+25 over the original's glow at 150-320 px
        // on top of the veil and core pictures (the sum of the three layers was the haze again);
        // the disc (pow 6000) stays at the table's 2.6, the lobes halved
        col += uSunCol * uSunAmt * (pow(s, 6000.0) * 2.6 + pow(s, 900.0) * 0.09 + pow(s, 160.0) * 0.022);
        // T18c: the warm cream glow low at one azimuth - full within ~4 deg of uWarmDir, gone
        // by ~14, and only below d.y 0.3 so the sky-high keeps its top colour
        float ang = degrees(acos(clamp(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(uWarmDir)), -1.0, 1.0)));
        float wa = smoothstep(14.0, 4.0, ang) * smoothstep(0.30, 0.02, d.y);
        col = mix(col, uWarmCol, clamp(wa * uWarmAmt, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(480, 32, 16), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10; // first, behind everything; nothing writes depth here
  return { mesh, uniforms, setShot(mod, tf = 0) {
    const s = { ...DEFAULTS, ...(mod && mod.sky) };
    uniforms.uTop.value.set(s.top);
    uniforms.uHor.value.set(s.hor);
    uniforms.uCloud.value.set(s.cloud);
    uniforms.uCloudAmt.value = s.cloudAmt;
    uniforms.uC4.value = typeof s.cloud4 === "function" ? s.cloud4(tf) : (s.cloud4 ?? 0);
    // T33: the sun's direction may track over the shot (S02's sun moves right as the camera
    // pushes in); like warmAmt it is a function of the frame
    const sd = typeof s.sunDir === "function" ? s.sunDir(tf) : s.sunDir;
    uniforms.uSunDir.value.set(...sd).normalize();
    uniforms.uSunCol.value.set(s.sunCol);
    uniforms.uSunAmt.value = s.sunAmt;
    uniforms.uReach.value = s.reach;
    uniforms.uWarmDir.value.set(...s.warmDir).normalize();
    uniforms.uWarmAmt.value = typeof s.warmAmt === "function" ? s.warmAmt(tf) : s.warmAmt;
    uniforms.uWarmCol.value.set(s.warmCol);
    // T88: the nine picture-space cube-root colours, linear in time between the keys (clamped
    // at the ends); where the grid is fitted the warm horizon glow is not needed any more
    const gk = SKY_GRID[mod?.id];
    if (gk && gk.length) {
      let i = 0;
      while (i + 1 < gk.length && gk[i + 1][0] <= tf) i++;
      const a = gk[i], b = gk[Math.min(i + 1, gk.length - 1)];
      const t = b[0] === a[0] ? 0 : Math.min(1, Math.max(0, (tf - a[0]) / (b[0] - a[0])));
      for (let k = 0; k < 9; k++) {
        const ca = a[1][k], cb = b[1][k];
        uniforms.uGR.value[k].setRGB(
          ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t, ca[2] + (cb[2] - ca[2]) * t);
      }
      uniforms.uGridAmt.value = 1;
      uniforms.uWarmAmt.value = 0;
    } else {
      uniforms.uGridAmt.value = 0;
    }
  } };
}