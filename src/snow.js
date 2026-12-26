// snow.js: the air and the surface of the snow (T05). Falling flakes drift down around the
// camera and tiny glints twinkle on the snow; both are computed from t, never simulated, so
// seek(t) gives the same picture every time.
import * as THREE from "three";
import { makeRng } from "./rng.js";

const FLAKES = 240, GLINTS = 700;
const BOX = new THREE.Vector3(26, 9, 26); // the flake box around the camera

export function makeSnow() {
  const rng = makeRng(7);

  // ---- falling flakes: wrapped into a box that follows the camera
  const fpos = new Float32Array(FLAKES * 3), fph = new Float32Array(FLAKES);
  for (let i = 0; i < FLAKES; i++) {
    fpos[i * 3] = rng.next() * BOX.x; fpos[i * 3 + 1] = rng.next() * BOX.y; fpos[i * 3 + 2] = rng.next() * BOX.z;
    fph[i] = rng.next() * Math.PI * 2;
  }
  const fgeo = new THREE.BufferGeometry();
  fgeo.setAttribute("position", new THREE.BufferAttribute(fpos, 3));
  fgeo.setAttribute("aPhase", new THREE.BufferAttribute(fph, 1));
  const fmat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uBox: { value: BOX } },
    vertexShader: `
      attribute float aPhase;
      uniform float uTime; uniform vec3 uCam, uBox;
      varying float vA;
      void main() {
        vec3 p = position;
        p.y -= uTime * 0.55;                       // fall
        p.x += sin(uTime * 0.4 + aPhase) * 0.35;   // drift
        vec3 hb = uBox * 0.5;
        p = mod(p - uCam + hb, uBox) - hb + uCam;
        vA = 0.55 * smoothstep(0.4, 2.6, length(p - uCam));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        // T15n: the original has no snowflake much closer than a few metres; a flake at 0.5 m
        // used to draw a ~90 px white blob across the sky (S07 f196-202): fade the near ones
        // out and cap the size
        gl_PointSize = min(26.0, 0.022 * 2095.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.15, d) * vA;
        gl_FragColor = vec4(vec3(1.0), a);
      }`,
  });
  const flakes = new THREE.Points(fgeo, fmat);
  flakes.frustumCulled = false;

  // ---- glints: sparse points on the snow that twinkle; the sun is low so they read as sparkles
  const gpos = new Float32Array(GLINTS * 3), gph = new Float32Array(GLINTS), gsz = new Float32Array(GLINTS);
  for (let i = 0; i < GLINTS; i++) {
    gpos[i * 3] = (rng.next() * 2 - 1) * 55;
    gpos[i * 3 + 1] = 0.02 + rng.next() * 0.03;
    gpos[i * 3 + 2] = (rng.next() * 2 - 1) * 55;
    gph[i] = rng.next() * Math.PI * 2;
    gsz[i] = 0.008 + rng.next() * 0.01;
  }
  const ggeo = new THREE.BufferGeometry();
  ggeo.setAttribute("position", new THREE.BufferAttribute(gpos, 3));
  ggeo.setAttribute("aPhase", new THREE.BufferAttribute(gph, 1));
  ggeo.setAttribute("aSize", new THREE.BufferAttribute(gsz, 1));
  const gmat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aPhase, aSize;
      uniform float uTime;
      varying float vA;
      void main() {
        float s = sin(uTime * 2.3 + aPhase);
        vA = pow(max(s, 0.0), 14.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * 2095.0 / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d) * vA;
        gl_FragColor = vec4(vec3(1.0, 0.95, 0.85) * a, a);
      }`,
  });
  const glints = new THREE.Points(ggeo, gmat);
  glints.frustumCulled = false;

  const group = new THREE.Group();
  group.add(glints, flakes);
  return {
    group,
    update(t, camera) {
      fmat.uniforms.uTime.value = t;
      gmat.uniforms.uTime.value = t;
      fmat.uniforms.uCam.value.copy(camera.position);
    },
  };
}