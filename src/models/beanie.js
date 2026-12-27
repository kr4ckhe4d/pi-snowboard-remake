// T97: the hat of S11 and S12 is WOOL - a smooth plastic cap in the T13 build, now knitted.
// Shape, size, place and text stay exactly as they were; what changed is the surface:
//  - FUZZ: crown, brim and pompom are each a stack of thin shells (14 / 10 / 18) offset along
//    the surface normal by (i+1)/N of the part's fuzz height (.050 / .030 / .080); a shell only
//    shows the hairs whose length is still above its height, so the outer shells carry few,
//    long hairs and the outline reads soft and hairy instead of a hard edge. The pompom's hairs
//    stand in cells of 230 by 116 round it, density .90, strongly curled (.95).
//  - STITCHES: one painted 2048 x 512 picture per part (crown 40 ribs by 26 rows, brim 56 by
//    30) of small V stitches in upright ribs; the gaps between the ribs are .30 of the colour
//    and a few pale loose fibres lie over them.
//  - LIGHT: the hat carries its own soft light, worked out once per corner of the mesh in the
//    vertex shader; the scene's lamps, the fog and the shade fill never touch a ShaderMaterial,
//    so nothing else lights it. k = a + b * max(0, dot(N, L))^p, and the colour is the task's
//    formula in k, linear light. From hair to hair the brightness varies: crown .75 to 1.50,
//    pompom .62 to 1.16.
// Nothing here is new per frame and no material changes per frame: the shells and their
// materials are built once in makeBeanie. T99o item 6 adds one exception to the colour: the
// crown's TONE, a uniform (HAT_TONE below) whose VALUE main.js sets for every frame; the
// materials themselves stay built once.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { withLabel } from "./props.js";
import { TURNED } from "./kit.js";
import { makeRng } from "../rng.js";
import { toTexture, textCanvas, makeCanvas } from "./canvas.js";

const B = 0.352;

// T99o item 6: the hat's wool TONE - one uniform shared by the crown's surface and its 14 shells,
// set for every frame in main.js where setBoardStyle is called (f361 1.25 ... f393 .80 and so to
// the end, straight lines; 1 before f361)
export const HAT_TONE = { value: 1 };

// the chance depth of each rib (.5 to 1.4 of the given depth), one per rib
function ribDepths(n, depth, seed) {
  const rng = makeRng(seed);
  const ch = Array.from({ length: n }, () => rng.range(0.5, 1.4));
  // s359: the index wraps - at the seam a finite-difference probe calls rib(th - eps) with
  // th < 0 and floor gives -1, which read ch[-1] = undefined and put NaN normals in the mesh
  // (black bloom tiles over S11). The modulo is applied twice so -1 becomes n - 1.
  return th => 1 - depth * ch[((Math.floor(th / (Math.PI * 2 / n)) % n) + n) % n] * (0.5 + 0.5 * Math.cos(n * th));
}

// ---- the stitch picture: 2048 x 512, `ribs` upright ribs of V stitches down `rows` rows.
// The picture is a LINEAR multiplier on the wool colour (the texture stays in NoColorSpace, so
// a byte is the multiplier straight): a rib face is .88 to 1.0 of the colour, the V groove of
// every stitch .82 (s447: the brief's .72 at lw .15 read as heavy chevrons, the reference's ribs
// are fine), the gap between two ribs `gap` (the brief's .30 on the crown, which is what the
// reference's crown reads; the brim's gaps are soft in the reference at .60 - a .30 gap on the
// brim went near-black and failed the labels gate's dark high-pass in the text box), and a few
// pale loose fibres lie over the gaps. The V groove and its line width are per part too:
// s447 - softening the CROWN's stitches (.72 -> .82, lw .15 -> .10) lifted every crown decile
// and broke crownL against the reference (d r +26, m b +29); the crown keeps its s446 stitches,
// the brim (which the labels gate measures) gets the soft ones.
function stitchCanvas(ribs, rows, seed, gap, groove, lwV) {
  const c = makeCanvas(2048, 512);
  const g = c.getContext("2d");
  const rng = makeRng(seed);
  const W = 2048, H = 512, rw = W / ribs, rh = H / rows;
  const v = f => Math.max(0, Math.min(255, Math.round(f * 255)));
  g.fillStyle = `rgb(${v(1)},${v(1)},${v(1)})`;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < ribs; i++) {
    const x0 = i * rw, face = v(rng.range(0.88, 1.0));
    g.fillStyle = `rgb(${face},${face},${face})`;
    g.fillRect(x0, 0, rw, H);
    // the V stitches down the rib: a chevron per row, groove .72, a pale crown above it
    g.lineCap = "round";
    for (let r = 0; r < rows; r++) {
      const y0 = r * rh;
      g.strokeStyle = `rgb(${v(groove)},${v(groove)},${v(groove)})`;
      g.lineWidth = rw * lwV;
      g.beginPath();
      g.moveTo(x0 + rw * 0.20, y0 + rh * 0.16);
      g.lineTo(x0 + rw * 0.50, y0 + rh * 0.72);
      g.lineTo(x0 + rw * 0.80, y0 + rh * 0.16);
      g.stroke();
      // s447: the pale crown above the groove read as a second bright line per stitch and made
      // the chevrons stand out; at .90 (the rib face's low end) each row is one dark line like
      // the reference's
      g.strokeStyle = `rgb(${v(0.90)},${v(0.90)},${v(0.90)})`;
      g.lineWidth = rw * 0.08;
      g.beginPath();
      g.moveTo(x0 + rw * 0.30, y0 + rh * 0.10);
      g.lineTo(x0 + rw * 0.50, y0 + rh * 0.44);
      g.lineTo(x0 + rw * 0.70, y0 + rh * 0.10);
      g.stroke();
    }
  }
  // the gaps between the ribs, full height
  g.fillStyle = `rgb(${v(gap)},${v(gap)},${v(gap)})`;
  for (let i = 0; i < ribs; i++) {
    const x = (i + 1) * rw - rw * 0.08;
    g.fillRect(x, 0, rw * 0.16, H);
  }
  // a few pale loose fibres over the gaps
  g.strokeStyle = `rgb(${v(0.85)},${v(0.85)},${v(0.85)})`;
  g.lineWidth = 2;
  for (let i = 0; i < 140; i++) {
    const x = Math.floor(rng.range(0, ribs)) * rw + rw * rng.range(0.0, 0.16);
    const y = rng.range(0, H), len = rh * rng.range(0.8, 1.6);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + rng.range(-6, 6), y + len * 0.5, x + rng.range(-4, 4), y + len);
    g.stroke();
  }
  return c;
}

const WHITE_TEX = toTexture(makeCanvas(1, 1));

// the wool shader: one program for every part; uShell 0 is the base surface (stitches, opaque),
// uShell > 0 a fuzz shell (hairs still standing at that height, blended, no depth write)
const VSH = `
varying vec2 vUv;
varying float vK;
uniform vec3 uLight;
uniform float uA;
uniform float uB;
uniform float uP;
void main() {
  vUv = uv;
  // the hat's own soft light, once per corner of the mesh: k = a + b * (N . L)^p, never below 0
  vec3 n = normalize(mat3(modelMatrix) * normal);
  float d = max(0.0, dot(n, normalize(uLight)));
  vK = uA + uB * pow(d, uP);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FSH = `
varying vec2 vUv;
varying float vK;
uniform sampler2D uTex;
uniform float uHasTex;
uniform float uVarLo;
uniform float uVarHi;
uniform vec2 uCells;
uniform float uDensity;
uniform float uCurl;
uniform float uHairW;
uniform float uShell;
uniform float uShellAlpha;
uniform float uMode;
uniform float uTone;
uniform vec3 uBrim;
uniform float uA;
uniform float uB;
uniform float uP;
vec3 wool(float k) {
  // T99o item 6, crown only: first k = k times TONE; red k, green as now, blue .034 - .012 TONE
  // plus .10 k
  if (uMode < 0.5) {
    k = k * uTone;
    // the green of the lit side needs to rise steeply with how much the surface faces the light,
    // not with k: d is inverted back out of k (k = a + b d^p) so the term can use d^2.5
    float d = pow(clamp((k - uA) / uB, 0.0, 1.0), 1.0 / uP);
    return vec3(k, 0.002 + 0.045 * pow(d, 2.5) + 0.05 * k * k, 0.034 - 0.012 * uTone + 0.10 * k);
  }
  float d = pow(clamp((k - uA) / uB, 0.0, 1.0), 1.0 / uP);
  if (uMode < 1.5) {
    // T99o: the pompom - red k, green k (.60 + .28 a), blue k (.47 + .45 c), a and c exp falls
    float a = exp(-max(0.0, k - 0.2) / 0.5);
    float c = exp(-max(0.0, k - 0.2) / 0.4);
    return vec3(k, k * (0.60 + 0.28 * a), k * (0.47 + 0.45 * c));
  }
  // T99o: the brim with Q = k times its gain: red Q, green Q (.68 + .24 q), blue Q (.50 + .46 q),
  // q = e to the power of minus max(0, Q - .15) / .25 - cream in the light, mauve in the shade
  float Q = k * uBrim.x;
  float q = exp(-max(0.0, Q - 0.15) / 0.25);
  return vec3(Q, Q * (0.68 + 0.24 * q), Q * (0.50 + 0.46 * q));
}
void main() {
  vec2 id = floor(vUv * uCells);
  vec2 f = vUv * uCells - id;
  vec4 s = vec4(dot(id, vec2(12.9, 78.2)), dot(id, vec2(39.4, 11.7)),
                dot(id, vec2(73.1, 55.3)), dot(id, vec2(27.7, 91.1)));
  vec4 r = fract(sin(s) * 43758.5453);
  // hair to hair the brightness varies
  vec3 col = wool(vK) * mix(uVarLo, uVarHi, r.x);
  if (uHasTex > 0.5) col *= texture2D(uTex, vUv).rgb;
  if (uShell > 0.5) {
    float cov = 0.0;
    if (r.y < uDensity) {
      float L = 0.30 + 0.70 * r.z;
      if (L > uShell) {
        vec2 p = f - 0.5;
        vec2 ctr = (r.zw - 0.5) * 0.55;
        float rc = (0.12 + 0.20 * r.w) * uCurl;
        float band = abs(length(p - ctr) - rc);
        cov = 1.0 - smoothstep(uHairW, uHairW * 0.35, band);
        cov *= smoothstep(0.0, 0.15, L - uShell);
      }
    }
    if (cov < 0.03) discard;
    gl_FragColor = vec4(col, cov * uShellAlpha);
  } else {
    gl_FragColor = vec4(col, 1.0);
  }
}`;

function woolMaterial(o) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: o.tex || WHITE_TEX },
      uHasTex: { value: o.tex ? 1 : 0 },
      uLight: { value: new THREE.Vector3(...o.light).normalize() },
      uA: { value: o.a }, uB: { value: o.b }, uP: { value: o.p },
      uVarLo: { value: o.varLo }, uVarHi: { value: o.varHi },
      uCells: { value: new THREE.Vector2(o.cells[0], o.cells[1]) },
      uDensity: { value: o.density }, uCurl: { value: o.curl },
      uHairW: { value: o.hairW ?? 0.30 },
      uShell: { value: o.shell ?? 0 }, uShellAlpha: { value: o.shellAlpha ?? 0.9 },
      uMode: { value: o.mode },
      // T99o item 6: the crown's surface and its 14 shells share ONE TONE uniform object
      uTone: o.toneU || { value: 1 },
      uBrim: { value: new THREE.Vector3(o.gain ?? 1, o.tintG ?? 0.955, o.bK ?? (o.tintG ?? 0.955) * 0.94) },
    },
    vertexShader: VSH, fragmentShader: FSH,
    transparent: (o.shell ?? 0) > 0.5,
    depthWrite: (o.shell ?? 0) > 0.5 ? false : true,
    side: THREE.FrontSide,
  });
}

// push every vertex out along its own normal by `off` (a fuzz shell stands off the surface)
function standOff(geo, off) {
  const p = geo.getAttribute("position"), n = geo.getAttribute("normal");
  for (let i = 0; i < p.count; i++) {
    p.setXYZ(i,
      p.getX(i) + n.getX(i) * off,
      p.getY(i) + n.getY(i) * off,
      p.getZ(i) + n.getZ(i) * off);
  }
  p.needsUpdate = true;
  return geo;
}

export function makeBeanie() {
  const g = new THREE.Group();
  // the lean: about the front edge (z .33) towards the camera, then the model in parts of B
  const lean = new THREE.Group();
  lean.position.set(0, 0, 0.33);
  lean.rotation.x = 0.15;
  const upright = new THREE.Group();
  upright.position.set(0, 0, -0.33);
  const part = new THREE.Group();
  part.scale.setScalar(B);
  lean.add(upright);
  upright.add(part);
  g.add(lean);

  // the light of the hat, per part, and the hair-to-hair brightness range
  // T97 s446: p 1.8 (not the brief's 1.5) - at 1.5 the lit mid of the crown read +26 over the
  // reference at f384; the exponent compresses the lit side onto the reference's deciles
  const RED_LIGHT = [-0.86, 0.48, 0.17], RED_A = 0.098, RED_B = 0.44, RED_P = 1.7;
  const POM_LIGHT = [-0.62, 0.70, 0.34], POM_A = 0.34, POM_B = 0.68, POM_P = 1.2;

  // ---- the brim: a closed turned ring, 56 round ribs of .020 times a chance from .5 to 1.4
  // T77c PART 0: 448 sides - a rib needs 8 sides of its own or 56 ribs alias into a few broad
  // folds (kit.js); the crown below takes 320 for its 40
  const BRIM_PROFILE = [
    [.86, -.02], [.93, -.01], [.975, .03], [.995, .12], [1.0, .32], [.995, .52], [.975, .62],
    [.93, .672], [.86, .68], [.80, .64], [.78, .45], [.775, .10], [.80, -.02],
  ];
  const brimTex = toTexture(stitchCanvas(56, 30, 71, 0.60, 0.82, 0.10));
  // T97: the brim's cream is far brighter than the crown's k alone gives (the reference's brim
  // deciles run 163..234 where the crown's run 123..206): a gain of 2.8 on k puts it there
  const brimBase = {
    tex: brimTex, light: RED_LIGHT, a: RED_A, b: RED_B, p: RED_P,
    varLo: 1, varHi: 1, cells: [200, 40], density: 0.85, curl: 0.5, mode: 2, gain: 3.2, tintG: 0.955, bK: 0.84,
  };
  const brim = new THREE.Mesh(TURNED(BRIM_PROFILE, {
    sides: 448, rows: 72, closed: true, rib: ribDepths(56, 0.020, 57),
  }), woolMaterial(brimBase));
  part.add(brim);

  // ---- the crown: from y .60, 1.10 high, radius .905 x (1 - t^2.5)^.4545, 40 ribs the same
  // chance way; its open bottom hides inside the brim
  const prof = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    prof.push([i === 32 ? 0 : 0.905 * Math.pow(Math.max(0, 1 - Math.pow(t, 2.5)), 0.4545), 0.60 + 1.10 * t]);
  }
  const crownTex = toTexture(stitchCanvas(40, 26, 73, 0.30, 0.72, 0.15));
  const crownBase = {
    tex: crownTex, light: RED_LIGHT, a: RED_A, b: RED_B, p: RED_P,
    varLo: 0.75, varHi: 1.50, cells: [200, 72], density: 0.85, curl: 0.5, mode: 0, toneU: HAT_TONE,
  };
  const crown = new THREE.Mesh(TURNED(prof, { sides: 320, rows: 64, rib: ribDepths(40, 0.030, 59) }),
    woolMaterial(crownBase));
  part.add(crown);

  // ---- the pompom: half sizes .335 wide and .30 high at y 1.88; its hairs stand in cells of
  // 230 by 116 round it, density .90, strongly curled
  const pomGeo0 = new THREE.SphereGeometry(1, 32, 24);
  pomGeo0.scale(0.335, 0.30, 0.335);
  pomGeo0.computeVertexNormals();
  const pomBase = {
    tex: null, light: POM_LIGHT, a: POM_A, b: POM_B, p: POM_P,
    varLo: 0.62, varHi: 1.16, cells: [230, 116], density: 0.90, curl: 0.95, hairW: 0.45,
    mode: 1, shellAlpha: 0.95,
  };
  const pom = new THREE.Mesh(pomGeo0, woolMaterial(pomBase));
  pom.position.y = 1.88;
  part.add(pom);

  // ---- the fuzz: every part a stack of thin shells, one over the other along the surface,
  // each showing only the hairs still standing at its height
  const fuzz = (geoLow, base, n, h, y = 0) => {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(standOff(geoLow(), (i + 1) / n * h),
        woolMaterial({ ...base, shell: (i + 1) / n }));
      m.position.y = y;
      part.add(m);
    }
  };
  fuzz(() => TURNED(prof, { sides: 96, rows: 18 }), crownBase, 14, 0.050);
  fuzz(() => TURNED(BRIM_PROFILE, { sides: 96, rows: 16, closed: true }), brimBase, 10, 0.030);
  fuzz(() => {
    const s = new THREE.SphereGeometry(1, 40, 24);
    s.scale(0.335, 0.30, 0.335);
    s.computeVertexNormals();
    return s;
  }, pomBase, 18, 0.080, 1.88);

  // "Qwen4-Max" fills the whole width of its picture (T77c: at f372 it runs x 120 to x 365)
  const tagMat = new THREE.MeshBasicMaterial({
    map: toTexture(textCanvas(TEXTS.beanie, { aspect: (1.028 * 2.06) / 0.392, color: "#ffffff", weight: 800, widthShare: 0.99, fill: 0.96 })),
    transparent: true, toneMapped: false, depthWrite: false, side: THREE.FrontSide,
  });
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(1.028, 1.028, 0.392, 48, 1, true, -1.03, 2.06), tagMat);
  tag.position.y = 0.375;
  part.add(tag);
  // T99d: the lit text is (1.33 .96 .31) in linear light handed to withLabel, before applyGlow's
  // factor 1 + 1.4 g (T97's 1.60/1.08/.44 over 2.4 read too flat and too yellow)
  withLabel(part, tag, "#4a2218", new THREE.Color().setRGB(1.33, 0.96, 0.31));
  g.userData.label = part.userData.label;
  return g;
}