// snow.js: the air and the surface of the snow (T05). Falling flakes drift down around the
// camera and tiny glints twinkle on the snow; both are computed from t, never simulated, so
// seek(t) gives the same picture every time.
import * as THREE from "three";
import { makeRng } from "./rng.js";
import { SHADE_BLOBS } from "./shades.js";
import { T92 } from "./t92data.js";

const FLAKES = 240, GLINTS = 700;
// T92: the scene-2 glitter - about sixty times as many grains as the glints above, soft-edged,
// warm, and only where the snow gets light
const GRAINS = 42000;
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

  // ---- T92: the grains of scene 2. Radius 1.7 to 3.2 pixels on the picture (a constant point
  // size, not distance-attenuated), colour 1 .90 .84, strength .05 plus .30 times a random
  // number to the fifth power, times the square of how much light the snow gets there (1 = no
  // shade) - the shade ovals of the shot, the same product the ground shader melts
  const grng = makeRng(23);
  const gpos2 = new Float32Array(GRAINS * 3), gstr = new Float32Array(GRAINS), grad = new Float32Array(GRAINS);
  const blobs = SHADE_BLOBS.S02 || [];
  // T92 s424: the grains live on the ribbon of snow the S02 camera sees (T92.glitterRects,
  // measured by unprojecting f32-f49 onto the snow); the old +-55 m box put ~3.5 grains per
  // m^2 there and the 1x crop showed two dots where the original carries ~50 sparkles
  const rects = T92.glitterRects;
  const rectArea = rects.map((r) => r[2] * r[3]);
  const rectTot = rectArea.reduce((a, b) => a + b, 0);
  const lightAt = (x, z) => {
    let keep = 1;
    for (const [bx, bz, a, rA, rB, s] of blobs) {
      const dx = x - bx, dz = z - bz;
      const ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180);
      const ux = dx * ca + dz * sa, uy = -dx * sa + dz * ca;
      const q = (ux * ux) / (rA * rA) + (uy * uy) / (rB * rB);
      if (q >= 1) continue;
      keep *= 1 - s * (1 - q * q * (3 - 2 * q));
    }
    return keep;
  };
  for (let i = 0; i < GRAINS; i++) {
    let pick = grng.next() * rectTot, ri = 0;
    while (pick > rectArea[ri]) { pick -= rectArea[ri]; ri++; }
    const [rx, rz, rw, rh] = rects[ri];
    gpos2[i * 3] = rx + grng.next() * rw;
    // hugging the snow: at the S02 camera's ~4 deg elevation a grain 3 cm up projects onto
    // snow a metre behind it, and the shade gate then misses the shadow band in front
    gpos2[i * 3 + 1] = 0.006 + grng.next() * 0.010;
    gpos2[i * 3 + 2] = rz + grng.next() * rh;
    const r5 = Math.pow(grng.next(), 5);
    // s424 calibration: the table's .05 + .30 r^5 SHAPE, remapped into the band where our
    // additive-on-snow pipeline (ACES on ~0.44 linear snow) turns it into the original's
    // +5..+20/255 sparkles: the raw table values read +1..+2, invisible, and their r^5 tail
    // saturated into +50 dots. Measured against reference/frames/038 and 046 in the crop
    // (100,900)-(500,1200): components per crop at thr 4/8/12 and their median peaks now land
    // on the original's 114/33/14 and 6/11/15. See decisions.md s424.
    gstr[i] = (0.60 + 0.50 * r5) * Math.pow(lightAt(gpos2[i * 3], gpos2[i * 3 + 2]), 2);
    grad[i] = 1.7 + 1.5 * grng.next();
  }
  const ggeo2 = new THREE.BufferGeometry();
  ggeo2.setAttribute("position", new THREE.BufferAttribute(gpos2, 3));
  ggeo2.setAttribute("aStr", new THREE.BufferAttribute(gstr, 1));
  ggeo2.setAttribute("aRad", new THREE.BufferAttribute(grad, 1));
  const gmat2 = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float aStr, aRad;
      varying float vA;
      void main() {
        vA = aStr;
        gl_PointSize = aRad * 2.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        // s424: flat top with a soft rim - the original's sparkles are ~4 px soft discs, and
        // a smoothstep cone from the middle left 1-2 px pinpoints
        float a = smoothstep(0.5, 0.28, d) * vA;
        gl_FragColor = vec4(vec3(1.0, 0.90, 0.84) * a, 1.0);
      }`,
  });
  const grains = new THREE.Points(ggeo2, gmat2);
  grains.frustumCulled = false;
  grains.visible = false;

  const group = new THREE.Group();
  group.add(glints, flakes, grains);
  return {
    group,
    update(t, camera, id) {
      fmat.uniforms.uTime.value = t;
      gmat.uniforms.uTime.value = t;
      fmat.uniforms.uCam.value.copy(camera.position);
      // T92: scene 2 has no falling flakes and no sparks in the air; its snow carries the grains
      const s2 = id === "S02";
      flakes.visible = !s2;
      glints.visible = !s2;
      grains.visible = s2;
    },
  };
}