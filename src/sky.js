// sky.js: the sky dome every shot stands under (T05). A vertical gradient from a warm pale
// horizon to the shot's top colour, a few soft pinkish cloud puffs and, for S02, the glow of
// the low sun standing in the picture. The colours are typed per shot in mod.sky and calibrated
// so that, after the film pipeline (exposure 1.1, ACES, grade, sRGB), the rendered sky matches
// the skyTop / horizon colours measured in reference/keys.json.
import * as THREE from "three";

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
    uSunDir: { value: new THREE.Vector3(...DEFAULTS.sunDir).normalize() },
    uSunCol: { value: new THREE.Color(DEFAULTS.sunCol) },
    uSunAmt: { value: DEFAULTS.sunAmt },
    uReach: { value: DEFAULTS.reach },
    uWarmDir: { value: new THREE.Vector3(...DEFAULTS.warmDir) },
    uWarmAmt: { value: DEFAULTS.warmAmt },
    uWarmCol: { value: new THREE.Color(DEFAULTS.warmCol) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vDir;
      void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 uTop, uHor, uCloud, uSunCol, uSunDir, uWarmDir, uWarmCol;
      uniform float uCloudAmt, uSunAmt, uReach, uWarmAmt;
      varying vec3 vDir;
      float blob(vec3 d, vec3 c, float r) { return smoothstep(r, r * 0.3, distance(d, c)); }
      void main() {
        vec3 d = normalize(vDir);
        vec3 col = mix(uHor, uTop, smoothstep(0.0, uReach, d.y));
        // a few small static puffs high in the sky: the clouds do not move within a shot
        vec3 c1 = normalize(vec3(-0.50, 0.42, -0.75));
        vec3 c2 = normalize(vec3(0.62, 0.35, -0.70));
        vec3 c3 = normalize(vec3(0.10, 0.55, -0.85));
        float cl = blob(d, c1, 0.10) * 0.8 + blob(d, c2, 0.075) * 0.7 + blob(d, c3, 0.11) * 0.6;
        cl += blob(d, c1 + vec3(0.10, 0.04, 0.0), 0.065) * 0.35;
        cl += blob(d, c2 + vec3(-0.09, 0.03, 0.0), 0.055) * 0.3;
        col = mix(col, uCloud, clamp(cl, 0.0, 1.0) * uCloudAmt * smoothstep(0.0, 0.12, d.y));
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
        col += uSunCol * uSunAmt * (pow(s, 1500.0) * 2.5 + pow(s, 64.0) * 0.3 + pow(s, 4.0) * 0.05);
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
  } };
}