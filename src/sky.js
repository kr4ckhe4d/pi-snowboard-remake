// sky.js: the sky dome every shot stands under (T05). A vertical gradient from a warm pale
// horizon to the shot's top colour, a few soft pinkish cloud puffs and, for S02, the glow of
// the low sun standing in the picture. The colours are typed per shot in mod.sky and calibrated
// so that, after the film pipeline (exposure 1.1, ACES, grade, sRGB), the rendered sky matches
// the skyTop / horizon colours measured in reference/keys.json.
import * as THREE from "three";

const DEFAULTS = {
  top: "#7892a6",      // renders near keys.json skyTop of the plain shots
  hor: "#c9c2c1",      // warm pale band at the hills
  cloud: "#e6d6d8",    // pinkish white puffs
  cloudAmt: 0.25,
  sunDir: [0, 0.12, -1],
  sunCol: "#ffd9b0",
  sunAmt: 0,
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
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vDir;
      void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 uTop, uHor, uCloud, uSunCol, uSunDir;
      uniform float uCloudAmt, uSunAmt;
      varying vec3 vDir;
      float blob(vec3 d, vec3 c, float r) { return smoothstep(r, r * 0.3, distance(d, c)); }
      void main() {
        vec3 d = normalize(vDir);
        vec3 col = mix(uHor, uTop, smoothstep(0.0, 0.12, d.y));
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
        col += uSunCol * uSunAmt * (pow(s, 80.0) * 1.6 + pow(s, 4.0) * 0.12);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(480, 32, 16), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10; // first, behind everything; nothing writes depth here
  return { mesh, uniforms, setShot(mod) {
    const s = { ...DEFAULTS, ...(mod && mod.sky) };
    uniforms.uTop.value.set(s.top);
    uniforms.uHor.value.set(s.hor);
    uniforms.uCloud.value.set(s.cloud);
    uniforms.uCloudAmt.value = s.cloudAmt;
    uniforms.uSunDir.value.set(...s.sunDir).normalize();
    uniforms.uSunCol.value.set(s.sunCol);
    uniforms.uSunAmt.value = s.sunAmt;
  } };
}