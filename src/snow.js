// snow.js: the air and the surface of the snow (T05). Falling flakes drift down around the
// camera and tiny glints twinkle on the snow; both are computed from t, never simulated, so
// seek(t) gives the same picture every time.
import * as THREE from "three";
import { makeRng } from "./rng.js";
import { SHADE_BLOBS } from "./shades.js";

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
        // T99i item 8: the near flakes fade in between 3 and 6 metres from the camera (were
        // 0.4 to 2.6); at f424/f435 the original's near flakes are big soft white discs
        vA = 0.55 * smoothstep(3.0, 6.0, length(p - uCam));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        // T15n: the original has no snowflake much closer than a few metres; a flake at 0.5 m
        // used to draw a ~90 px white blob across the sky (S07 f196-202): fade the near ones
        // out and cap the size.
        // T99n: the cap is 4 px, not 26. The original's flakes are 2-4 px specks at every
        // distance (f424/f436/f455: soft 6-15 px discs here, specks there); 0.022*2095/z is
        // already below 4 px past 11.5 m, so the far speck field keeps its exact look and only
        // the near half of the box turns into specks. min() keeps it continuous at 11.5 m.
        gl_PointSize = min(4.0, 0.022 * 2095.0 / -mv.z);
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

  // ---- T92/T92b: the grains of scene 2. The original's scene-2 snow carries a fine warm
  // shimmer that one hardly notices in the light and nothing in the shade. T92's grains lay
  // evenly on a ribbon of GROUND (T92.glitterRects) with strength .60 + .50 r^5, so at the S02
  // camera's grazing angle the far grains fell on the same few picture rows and added up to a
  // pure white band along the horizon that bloomed over the boots and the board. T92b: the
  // grains are spread evenly over the PICTURE of the snow instead - one picture position per
  // grain, unprojected onto the snow plane every frame in the vertex shader - faded towards
  // the horizon (none above picture row 800, full from row 880 of 1280), soft-edged as in T92,
  // radius 1.7 to 3.2 pixels (a constant point size, not distance-attenuated), colour 1 .90
  // .84, strength .05 plus .30 times a random number to the fifth power (.05 to .35), times
  // the square of how much light the snow gets there (the shot's shade ovals, 1 = no shade).
  // A grain whose ray meets the snow behind the rider or the board loses the depth test and
  // never draws over them. The count is the density dial: the original's shimmer is a broad
  // soft field (high-pass rms 2.5, 13% of its pixels over 3 in rows 850-1050 at f36), not
  // distinct dots, so the grains have to overlap into one surface.
  const GRAINS = 14000;
  const grng = makeRng(23);
  const gscr = new Float32Array(GRAINS * 2), gstr = new Float32Array(GRAINS), grad = new Float32Array(GRAINS);
  for (let i = 0; i < GRAINS; i++) {
    gscr[i * 2] = grng.next();                          // picture column over 720
    gscr[i * 2 + 1] = (800 + grng.next() * 480) / 1280; // picture rows 800-1280, even
    gstr[i] = 0.05 + 0.30 * Math.pow(grng.next(), 5);
    grad[i] = 0.9 + 0.9 * grng.next(); // T99j item 3: fine grains, .9 to 1.8 px
  }
  const ggeo2 = new THREE.BufferGeometry();
  ggeo2.setAttribute("position", new THREE.BufferAttribute(new Float32Array(GRAINS * 3), 3));
  ggeo2.setAttribute("aScr", new THREE.BufferAttribute(gscr, 2));
  ggeo2.setAttribute("aStr", new THREE.BufferAttribute(gstr, 1));
  ggeo2.setAttribute("aRad", new THREE.BufferAttribute(grad, 1));
  // the shade ovals of the shot as uniforms: A = (x, z, radiusAlong, radiusAcross),
  // B = (angle in radians, strength, 0, 0) - the same product the ground shader melts
  const blobs = (SHADE_BLOBS.S02 || []).slice(0, 8);
  while (blobs.length < 8) blobs.push([0, 0, 0, 1, 1, 0]);
  const gmat2 = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uInvVP: { value: new THREE.Matrix4() },
      uBlobA: { value: blobs.map((b) => new THREE.Vector4(b[0], b[1], b[3], b[4])) },
      uBlobB: { value: blobs.map((b) => new THREE.Vector4((b[2] * Math.PI) / 180, b[5], 0, 0)) },
    },
    vertexShader: `
      attribute vec2 aScr;
      attribute float aStr, aRad;
      uniform mat4 uInvVP;
      uniform vec4 uBlobA[8];
      uniform vec4 uBlobB[8];
      varying float vA;
      void main() {
        vec2 ndc = vec2(aScr.x * 2.0 - 1.0, 1.0 - aScr.y * 2.0);
        vec4 p0 = uInvVP * vec4(ndc, -1.0, 1.0);
        vec4 p1 = uInvVP * vec4(ndc, 1.0, 1.0);
        p0.xyz /= p0.w; p1.xyz /= p1.w;
        vec3 ray = p1.xyz - p0.xyz;
        float a = 0.0;
        vec3 wp = vec3(0.0, -10.0, 0.0);
        if (ray.y < -1e-5) {
          float t = (0.008 - p0.y) / ray.y;
          wp = p0.xyz + ray * t;
          float keep = 1.0;
          for (int i = 0; i < 8; i++) {
            vec2 d = wp.xz - uBlobA[i].xy;
            float ca = cos(uBlobB[i].x), sa = sin(uBlobB[i].x);
            vec2 u = vec2(d.x * ca + d.y * sa, -d.x * sa + d.y * ca);
            float q = (u.x * u.x) / (uBlobA[i].z * uBlobA[i].z)
                    + (u.y * u.y) / (uBlobA[i].w * uBlobA[i].w);
            if (q < 1.0) keep *= 1.0 - uBlobB[i].y * (1.0 - q * q * (3.0 - 2.0 * q));
          }
          a = aStr * keep * keep * smoothstep(800.0, 880.0, aScr.y * 1280.0);
        }
        vA = a;
        gl_PointSize = aRad * 2.0;
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        if (a <= 0.0) gl_Position = vec4(4.0, 4.0, 4.0, 1.0);
      }`,
    fragmentShader: `
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        // s424/T92: flat top with a soft rim - the original's sparkles are ~4 px soft discs,
        // and a smoothstep cone from the middle left 1-2 px pinpoints
        float a = smoothstep(0.5, 0.28, d) * vA;
        if (a < 0.003) discard;
        gl_FragColor = vec4(vec3(1.0, 0.90, 0.84) * a, 1.0);
      }`,
  });
  const grains = new THREE.Points(ggeo2, gmat2);
  grains.frustumCulled = false;
  grains.visible = false;
  const gInvP = new THREE.Matrix4();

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
      if (s2) {
        // T92b: the grains' picture positions are unprojected with this frame's camera;
        // inverse(projection * view) is matrixWorld * inverse(projection), in that order
        camera.updateMatrixWorld();
        gInvP.copy(camera.projectionMatrix).invert();
        gmat2.uniforms.uInvVP.value.multiplyMatrices(camera.matrixWorld, gInvP);
      }
    },
  };
}