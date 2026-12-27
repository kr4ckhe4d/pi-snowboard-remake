// effects.js: T15 - the snow the board throws. A groove with crumbly edges behind the board,
// spray from the cutting edge, bursts at take-off and landing, the glittering cloud of S10,
// the fan of S12, the crumbs of the S15 hop, powder mist behind S01, the star glint on the
// goggles of S02 and sparkles around the lit labels. Everything is a pure function of t:
// particle i of a window has a fixed seed (hash1), its emission time and its flight are
// computed from (t - te) and the rider's track, never simulated, so seek(t) gives the same
// picture every time.
import * as THREE from "three";
import { hash1 } from "./rng.js";
import { forestMatrix, hillBasis, F1, m3inv } from "./hillview.js";

// the three jumps of the clip (same windows as main.js / tools): the groove stops at their
// edges and the trick that pins the board to the snow is off inside them
const JUMPS = [[167, 184], [346, 360], [503, 516]];
const inJump = f => JUMPS.some(([a, b]) => f >= a - 2 && f <= b + 2);
const smooth01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const clamp01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x);
const _v1 = new THREE.Vector3();
const _bv = new THREE.Vector3();

function canvasTex(size, draw) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d"), size);
  const t = new THREE.CanvasTexture(c);
  return t;
}

// soft round powder sprite
const softTex = () => canvasTex(128, (g, s) => {
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, "rgba(255,255,255,0.95)");
  r.addColorStop(0.45, "rgba(255,255,255,0.5)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, s, s);
});

// crisp snow-grain sprite for the glittering cloud: hard little core, thin halo - the
// original's grains are sharp dots, not the soft powder of the spray
const grainTex = () => canvasTex(64, (g, s) => {
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.32, "rgba(255,255,255,0.92)");
  r.addColorStop(0.55, "rgba(255,255,255,0.35)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, s, s);
});

// four-point star flare: bright core + two thin beams
const starTex = () => canvasTex(128, (g, s) => {
  const c = s / 2;
  const core = g.createRadialGradient(c, c, 0, c, c, c * 0.45);
  core.addColorStop(0, "rgba(255,255,255,1)");
  core.addColorStop(0.35, "rgba(255,255,255,0.55)");
  core.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = core;
  g.fillRect(0, 0, s, s);
  const beam = (horiz) => {
    const grad = horiz ? g.createLinearGradient(0, 0, s, 0) : g.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.5, "rgba(255,255,255,0.85)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    const w = s * 0.055;
    if (horiz) g.fillRect(0, c - w / 2, s, w);
    else g.fillRect(c - w / 2, 0, w, s);
  };
  beam(true);
  beam(false);
});

// the groove: a shadowed centre band with crumbly white crumbs along both edges, fading out
// towards the tail (u = 0 is at the board)
function grooveTex() {
  const w = 512, h = 128;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "rgba(108,120,146,0)");
  grad.addColorStop(0.25, "rgba(108,120,146,0.42)");
  grad.addColorStop(0.5, "rgba(88,99,126,0.5)");
  grad.addColorStop(0.75, "rgba(108,120,146,0.42)");
  grad.addColorStop(1, "rgba(108,120,146,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  // crumbly white edges: round bumps along both borders, subtle - the furrow is the read, the
  // crumbs only break its edge (T15f: elongated ellipses read as white spikes at grazing views)
  for (let i = 0; i < 130; i++) {
    const u = hash1(i * 2 + 11);
    const side = hash1(i * 2 + 12) < 0.5 ? 0.2 : 0.8;
    const r = 2 + hash1(i * 7 + 13) * 5;
    g.fillStyle = `rgba(255,255,255,${0.14 + 0.22 * hash1(i * 5 + 14)})`;
    g.beginPath();
    g.ellipse(u * w, (side + (hash1(i * 11 + 15) - 0.5) * 0.12) * h, r * 1.15, r, 0, 0, Math.PI * 2);
    g.fill();
  }
  // a few crumbs inside the band
  for (let i = 0; i < 30; i++) {
    const r = 1.2 + hash1(i * 3 + 31) * 2.5;
    g.fillStyle = `rgba(255,255,255,${0.1 + 0.14 * hash1(i * 3 + 32)})`;
    g.beginPath();
    g.ellipse(hash1(i * 3 + 33) * w, (0.35 + 0.3 * hash1(i * 3 + 34)) * h, r * 1.2, r, 0, 0, Math.PI * 2);
    g.fill();
  }
  // fade towards the tail (destination-in multiplies the alpha along u)
  g.globalCompositeOperation = "destination-in";
  const f2 = g.createLinearGradient(0, 0, w, 0);
  f2.addColorStop(0, "rgba(0,0,0,1)");
  f2.addColorStop(0.55, "rgba(0,0,0,0.85)");
  f2.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = f2;
  g.fillRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// T15z-a: the track he has left, seen from far behind at a shallow pitch. The flat ribbon is
// ~w*16 px tall on screen and the lens defocuses it by a ~6 px disc (the focus stays on the
// rider), so the core of the shared furrow texture (alpha 0.5 over half the width) arrives as a
// ~2-4 L-unit smear. This texture is built for that blur: a WIDE dark core (v 0.22-0.78, alpha
// 0.9) with fast ramps, a transparent skirt outside it so the snow above and below reads bright
// in dips()' side windows, one thin BRIGHT lip at the v~0.9 edge (the original's light edge on
// the far side of the groove), crumbs along the core borders instead of inside it, and the tail
// fade starting later so the gate places keep their alpha. It is NOT the shared grooveTex:
// the carve groove (S12 smooth/furrow, S15 carve) keeps the old one.
function trackTex() {
  const w = 512, h = 128;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "rgba(120,130,152,0)");
  grad.addColorStop(0.16, "rgba(110,120,144,0.12)");
  grad.addColorStop(0.26, "rgba(70,78,100,0.95)");
  grad.addColorStop(0.5, "rgba(62,70,92,1)");
  grad.addColorStop(0.74, "rgba(70,78,100,0.95)");
  grad.addColorStop(0.8, "rgba(126,132,148,0.45)");
  grad.addColorStop(0.86, "rgba(255,252,244,0.6)");
  grad.addColorStop(0.94, "rgba(255,252,244,0.38)");
  grad.addColorStop(1, "rgba(255,252,244,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  // crumbs along the core borders (the crumbly edge of the original's groove), few inside
  for (let i = 0; i < 110; i++) {
    const u = hash1(i * 2 + 41);
    const side = hash1(i * 2 + 42) < 0.5 ? 0.24 : 0.76;
    const r = 2 + hash1(i * 7 + 43) * 4;
    g.fillStyle = `rgba(255,255,255,${0.16 + 0.24 * hash1(i * 5 + 44)})`;
    g.beginPath();
    g.ellipse(u * w, (side + (hash1(i * 11 + 45) - 0.5) * 0.1) * h, r * 1.2, r, 0, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 22; i++) {
    const r = 1.2 + hash1(i * 3 + 46) * 2.2;
    g.fillStyle = `rgba(255,255,255,${0.08 + 0.1 * hash1(i * 3 + 47)})`;
    g.beginPath();
    g.ellipse(hash1(i * 3 + 48) * w, (0.42 + 0.16 * hash1(i * 3 + 49)) * h, r * 1.2, r, 0, 0, Math.PI * 2);
    g.fill();
  }
  // fade towards the tail (destination-in multiplies the alpha along u)
  g.globalCompositeOperation = "destination-in";
  const f2 = g.createLinearGradient(0, 0, w, 0);
  f2.addColorStop(0, "rgba(0,0,0,1)");
  f2.addColorStop(0.85, "rgba(0,0,0,0.92)");
  f2.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = f2;
  g.fillRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// T86: the S14 far track - the original shows ONE thin, soft, greyish-lilac line there, not the
// dark blue furrow of trackTex: a SMOOTH vertical gradient (alpha 0 at v 0.06, 0.9 at v 0.32,
// held to v 0.68, 0 at v 0.94) in greyish lilac (143,136,164 - the blend maths: out = snow +
// A*(tex-snow), A = texAlpha*op, lands the core near the original's measured (186,176,185) on
// snow (215,205,207)), NO crumbs and NO bright lip. The core is WIDE (a third of the ribbon):
// the lens defocuses the track by a ~6 px disc, and a narrow core arrives as a 2 L smear - the
// s391 rows with a 10% core measured dips 0.3-2.6 against the original's 12-15. NO tail fade:
// the fitted curves end off-screen or at the line's own end, and a u-fade put the f477 x600
// probe (u ~0.9) in its ramp. Chosen per window by the `lilac` flag (s14.js fx.groove.abs);
// each pool mesh owns its material, so a per-window map swap needs no recompile.
function trackTexLilac() {
  const w = 512, h = 128;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "rgba(143,136,164,0)");
  grad.addColorStop(0.06, "rgba(143,136,164,0)");
  grad.addColorStop(0.32, "rgba(143,136,164,0.9)");
  grad.addColorStop(0.68, "rgba(143,136,164,0.9)");
  grad.addColorStop(0.94, "rgba(143,136,164,0)");
  grad.addColorStop(1, "rgba(143,136,164,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// T15h2: the lit trail - a thin warm line (core ~6 px at the S12 distances) with a soft warm
// glow and the shadow side of the groove, fading towards the tail like the groove
function warmTrailTex() {
  const w = 512, h = 128;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "rgba(255,214,160,0)");
  grad.addColorStop(0.3, "rgba(255,214,160,0.35)");
  grad.addColorStop(0.46, "rgba(255,244,224,0.95)");
  grad.addColorStop(0.54, "rgba(255,236,204,0.9)");
  grad.addColorStop(0.68, "rgba(196,182,168,0.4)");
  grad.addColorStop(1, "rgba(150,150,160,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  // a few brighter glints along the line (the lit snow catching the sun)
  for (let i = 0; i < 40; i++) {
    const u = hash1(i * 5 + 61);
    const r = 2 + hash1(i * 7 + 62) * 4;
    g.fillStyle = `rgba(255,250,235,${0.25 + 0.4 * hash1(i * 3 + 63)})`;
    g.beginPath();
    g.ellipse(u * w, (0.46 + (hash1(i * 11 + 64) - 0.5) * 0.1) * h, r * 2.2, r, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.globalCompositeOperation = "destination-in";
  const f2 = g.createLinearGradient(0, 0, w, 0);
  f2.addColorStop(0, "rgba(0,0,0,1)");
  f2.addColorStop(0.55, "rgba(0,0,0,0.85)");
  f2.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = f2;
  g.fillRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// a pool of points with per-particle size and alpha, drawn with a sprite texture
function pointCloud(max, tex, additive, color) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(max * 3);
  const size = new Float32Array(max);
  const alpha = new Float32Array(max);
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("aAlpha", new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setDrawRange(0, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: {
      uMap: { value: tex },
      uScale: { value: 2093 },
      uColor: { value: new THREE.Color(color) },
      uAdd: { value: additive ? 1 : 0 },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aAlpha;
      uniform float uScale;
      varying float vA;
      void main() {
        vA = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(aSize * uScale / -mv.z, 0.0, 320.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec3 uColor;
      uniform float uAdd;
      varying float vA;
      void main() {
        float a = texture2D(uMap, gl_PointCoord).a * vA;
        if (a < 0.004) discard;
        vec3 col = uColor * mix(1.0, a, uAdd);
        gl_FragColor = vec4(col, a);
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return { pts, geo, pos, size, alpha, mat, n: 0 };
}

const emit = (pc, i, x, y, z, s, a) => {
  pc.pos[i * 3] = x; pc.pos[i * 3 + 1] = y; pc.pos[i * 3 + 2] = z;
  pc.size[i] = s; pc.alpha[i] = a;
};

export function makeEffects() {
  const group = new THREE.Group();
  const spray = pointCloud(4000, softTex(), false, "#ffffff");
  // T15f: the original's spray is GRAINS at the cutting edge (reference/objects/spray.jpg), not
  // a soft cloud: crisp small dots in their own pool, a few soft puffs right at the edge
  // T42: the pools carry S12's hill powder too (1500 puffs + 1380 grains), hence 4000 each
  const sprayGrain = pointCloud(4000, grainTex(), false, "#ffffff");
  const crumb = pointCloud(240, softTex(), false, "#fbfcfe");
  const mist = pointCloud(180, softTex(), false, "#f2f5fa");
  // T15: the S10 cloud is round white grains (the original shows no star shapes there),
  // normal blending so the dots stay white against the sky and fade into the snow
  const glitter = pointCloud(1600, grainTex(), false, "#ffffff");
  const spark = pointCloud(96, starTex(), true, "#ffe9c2");
  // T63: the powder cloud under the S15 jump, drawn in three passes in this order - the shade
  // first, then the light, then the crisp grains. The task's colours render the original's
  // (225-228, 212-214, 214) in the light on the left and (196,172,190) in the shade on the
  // right; white puffs (#ffffff -> (234,233,230)) read too white
  const powderShade = pointCloud(1600, softTex(), false, "#a89aa2");
  const powderLight = pointCloud(6400, softTex(), false, "#e2d3d4");
  const powderGrain = pointCloud(512, grainTex(), false, "#f0e4e4");
  powderShade.pts.renderOrder = 3;
  powderLight.pts.renderOrder = 4;
  powderGrain.pts.renderOrder = 5;
  group.add(mist.pts, spray.pts, sprayGrain.pts, crumb.pts, glitter.pts, spark.pts,
    powderShade.pts, powderLight.pts, powderGrain.pts);

  // ---- the groove ribbon
  const M = 26;
  const ggeo = new THREE.BufferGeometry();
  const gpos = new Float32Array((M + 1) * 2 * 3);
  const guv = new Float32Array((M + 1) * 2 * 2);
  for (let k = 0; k <= M; k++) {
    guv[k * 4] = k / M; guv[k * 4 + 1] = 0;
    guv[k * 4 + 2] = k / M; guv[k * 4 + 3] = 1;
  }
  const idx = [];
  for (let k = 0; k < M; k++) {
    const a = k * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  ggeo.setAttribute("position", new THREE.BufferAttribute(gpos, 3).setUsage(THREE.DynamicDrawUsage));
  ggeo.setAttribute("uv", new THREE.BufferAttribute(guv, 2));
  ggeo.setIndex(idx);
  ggeo.setDrawRange(0, 0);
  const gmap = grooveTex();
  const tmap = trackTex();
  const lmap = trackTexLilac();
  const wmap = warmTrailTex();
  const gmesh = new THREE.Mesh(ggeo, new THREE.MeshBasicMaterial({
    map: gmap, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  }));
  let gmapWarm = false;
  gmesh.frustumCulled = false;
  gmesh.renderOrder = 2;
  gmesh.visible = false;
  group.add(gmesh);

  // T15z-a: the track he has left - one smooth world curve per window (G.abs segments: a
  // Catmull-Rom through typed world points, the places the board passed), drawn with the same
  // furrow texture. Two pooled meshes so two windows can cross-fade at a switch; the
  // samplePath groove above keeps gmesh for itself.
  const ribbonMesh = () => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array((M + 1) * 2 * 3);
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("uv", new THREE.BufferAttribute(guv.slice(), 2));
    g.setIndex(idx.slice());
    g.setDrawRange(0, 0);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({
      map: tmap, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    }));
    m.frustumCulled = false;
    m.renderOrder = 2;
    m.visible = false;
    group.add(m);
    return m;
  };
  const absPool = [ribbonMesh(), ribbonMesh()];

  // ---- the star glint of S02, standing on the goggle lens
  const glint = new THREE.Sprite(new THREE.SpriteMaterial({
    map: starTex(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
    color: "#fff4dc",
  }));
  glint.visible = false;
  group.add(glint);

  const centers = new Float32Array((M + 1) * 2);

  // the ribbon's vertices from a flat [x,z,...] centre line: width taper, the smooth undulation
  // and the small crumbly offsets of the groove (was inside the samplePath block, T15z-a
  // shares it with the authored tracks)
  function ribbonVerts(pos, ctr, n, w0) {
    for (let k = 0; k < n; k++) {
      const x = ctr[k * 2], z = ctr[k * 2 + 1];
      const k2 = Math.min(n - 1, k + 1), k1 = Math.max(0, k - 1);
      let dx = ctr[k2 * 2] - ctr[k1 * 2], dz = ctr[k2 * 2 + 1] - ctr[k1 * 2 + 1];
      const dl = Math.hypot(dx, dz) || 1e-6;
      dx /= dl; dz /= dl;
      const px = -dz, pz = dx;
      // T15f: a smooth undulation, not per-vertex noise - the hash sawtooth read as a
      // row of spikes at grazing views (S15 f498-530)
      const wk = w0 * (1 + 0.5 * (k / M)) * (1 + 0.12 * Math.sin(k * 0.9 + 1.7) + 0.08 * (hash1(k * 13 + 1) - 0.5));
      const j0 = (Math.sin(k * 1.7 + 0.6) * 0.6 + (hash1(k * 7 + 2) - 0.5) * 0.4) * 0.05;
      const j1 = (Math.sin(k * 1.3 + 2.1) * 0.6 + (hash1(k * 7 + 3) - 0.5) * 0.4) * 0.05;
      const y = 0.015;
      pos[k * 6] = x + px * (wk / 2 + j0); pos[k * 6 + 1] = y; pos[k * 6 + 2] = z + pz * (wk / 2 + j0);
      pos[k * 6 + 3] = x - px * (wk / 2 + j1); pos[k * 6 + 4] = y; pos[k * 6 + 5] = z - pz * (wk / 2 + j1);
    }
  }

  // a Catmull-Rom through typed world points (x,z), resampled at n places evenly by arc
  // length so the ribbon's quads are even along the whole curve
  function curveCenters(p, n) {
    const at = i => p[Math.max(0, Math.min(p.length - 1, i))];
    const dense = [];
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      for (let k = 0; k < 12; k++) {
        const u = k / 12, u2 = u * u, u3 = u2 * u;
        dense.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3),
        ]);
      }
    }
    dense.push(p[p.length - 1].slice());
    const cum = [0];
    for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
    const total = cum[cum.length - 1] || 1e-6;
    const out = [];
    let j = 0;
    for (let i = 0; i < n; i++) {
      const s = (i / (n - 1)) * total;
      while (j < cum.length - 2 && cum[j + 1] < s) j++;
      const f = (s - cum[j]) / Math.max(1e-9, cum[j + 1] - cum[j]);
      out.push(dense[j][0] + (dense[j + 1][0] - dense[j][0]) * f, dense[j][1] + (dense[j + 1][1] - dense[j][1]) * f);
    }
    return out;
  }

  // one flight of powder/crumbs: window w, particle i, pool pc
  function flight(pc, w, i, seed0, tf, anchor, vel, pathAt, right) {
    const span = w.f1 - w.f0;
    // T15f: a burst window names its centre `f`, a spray window its start `f0`; reading w.f0
    // for a burst made every te NaN and silently killed all four landing bursts
    const f0 = w.burst ? (w.f ?? w.f0) : w.f0;
    const te = f0 + (w.burst ? (hash1(seed0 + i) - 0.5) * 4 : span * hash1(seed0 + i));
    const age = tf - te;
    if (age < 0 || age > w.life) return;
    const u = age / w.life;
    const aSec = age / 30;
    // where the board was when this particle was cut: for a ground event the track is asked
    // directly (the velocity reverses in the air, so extrapolating it lands in the wrong place)
    let ax, ay, az;
    const pp = w.ground && pathAt ? pathAt(te) : null;
    if (pp) { ax = pp[0]; az = pp[2]; ay = 0.06; }
    else { ax = anchor.x - vel.x * aSec; ay = anchor.y - vel.y * aSec; az = anchor.z - vel.z * aSec; }
    // T49: a burst may start off to one side of the board's middle (w.off, along the camera's
    // right) and be thrown towards a side of the picture (w.speed * w.side units a second)
    const ss = (w.speed ?? 0) * (w.side ?? 0);
    if (right && w.off) { ax += right.x * w.off; az += right.z * w.off; }
    const vl = Math.hypot(vel.x, vel.z) || 1e-6;
    const hx = vel.x / vl, hz = vel.z / vl;
    const j1 = hash1(seed0 + i * 3 + 1) - 0.5, j2 = hash1(seed0 + i * 3 + 2) - 0.5;
    // the spray is cut by the whole cutting edge, not one point: emit along the board line
    const edge = (hash1(seed0 + i + 5) - 0.5) * (w.edge ?? 0.7);
    // backward against the travel, up, and a lateral spread
    const push = (w.push ?? 1.2) * (0.6 + 0.8 * hash1(seed0 + i + 7));
    const lift = (w.lift ?? 1.4) * (0.5 + hash1(seed0 + i + 9));
    const lat = (w.lat ?? 0.5);
    const turb = w.turb ?? 0.5;
    const j3 = hash1(seed0 + i + 17) - 0.5;
    const px = ax + hx * edge - hx * push * aSec - hz * j2 * lat * aSec + j3 * turb * aSec + (right ? right.x * ss * aSec : 0);
    const pz = az + hz * edge - hz * push * aSec + hx * j2 * lat * aSec + (j1 + j3) * turb * 0.6 * aSec + (right ? right.z * ss * aSec : 0);
    const py = ay + lift * aSec - (w.grav ?? 2.2) * aSec * aSec * 0.5 + j1 * 0.08 * aSec + j3 * turb * 0.4 * aSec;
    const size = (w.size ?? 0.3) * (0.6 + 0.9 * hash1(seed0 + i + 8)) * (1 + (w.grow ?? 1.2) * u);
    const a = (w.op ?? 0.5) * smooth01(u / 0.12) * (1 - smooth01((u - 0.55) / 0.45));
    emit(pc, pc.used, px, py, pz, size, a);
    pc.used++;
  }

  function update(ctx) {
    const { tf, mod, camera, anchor, vel, samplePath, labels, riderVisible, goggle, pathAt, right, jumps, edgeAt } = ctx;
    // T49: a burst takes the speed of the 3 frames before a take-off or the 3 frames after a
    // landing, not the speed of the frame that is drawn (the board is in the air mid-jump)
    const burstVel = w => {
      const f = w.f ?? w.f0;
      for (const [A, B] of jumps || []) {
        let a = null, b = null;
        if (f >= A - 4 && f <= A + 1) { a = edgeAt?.(A - 3); b = edgeAt?.(A); }
        else if (f >= B - 1 && f <= B + 4) { a = edgeAt?.(B); b = edgeAt?.(B + 3); }
        if (a && b) return _bv.set((b[0] - a[0]) / 0.1, (b[1] - a[1]) / 0.1, (b[2] - a[2]) / 0.1);
      }
      return vel;
    };
    const fx = mod.fx || {};
    const fscale = 640 / Math.tan((camera.fov * Math.PI) / 360);
    const PWC = [spray, sprayGrain, crumb, mist, glitter, spark, powderShade, powderLight, powderGrain];
    for (const pc of PWC) { pc.used = 0; pc.mat.uniforms.uScale.value = fscale; }

    if (riderVisible && anchor) {
      for (const w of fx.spray || []) {
        // T15f: low, short, grainy - the original's spray sits at the cutting edge and is gone
        // in 5-8 frames. Soft puffs (few, small, falling) plus a field of crisp grains pushed
        // back along the board line; lift is small and gravity high so nothing climbs over the
        // rider (the seen line failed while the old cloud did)
        // T29: the spray gate counts 20px cells that are white where the original shows plain
        // snow (reference/objects/spray.jpg): the soft puffs at size 0.14-0.31 world (55-160 px
        // discs at the shot distances) read as cotton balls. Now a fan of fine grains (0.028,
        // 3-10 px) close to the board over a thin haze: puffs capped at 0.06 / op 0.16
        const pw = { ...w, n: Math.min(w.n ?? 120, 90), size: Math.min(w.size ?? 0.12, 0.06), lift: Math.min(w.lift ?? 0.4, 0.5), grav: w.grav ?? 4.2, push: w.push ?? 1.4, lat: w.lat ?? 0.5, turb: w.turb ?? 0.7, op: Math.min(w.op ?? 0.3, 0.16), grow: 0.5, life: Math.min(w.life ?? 8, 9) };
        for (let i = 0; i < pw.n; i++) flight(spray, pw, i, w.seed ?? 101, tf, anchor, vel, pathAt);
        const gw = { ...w, n: w.n ?? 120, size: 0.028, push: (w.push ?? 1.4) * 1.3, lift: 0.55, grav: 5.5, lat: (w.lat ?? 0.5) * 1.5, turb: 0.9, op: 0.85, life: Math.min((w.life ?? 8) + 2, 10), grow: 0.15 };
        for (let i = 0; i < gw.n; i++) flight(sprayGrain, gw, i, (w.seed ?? 101) + 57, tf, anchor, vel, pathAt);
      }
      for (const w of fx.burst || []) {
        const bv = burstVel(w);
        if (w.side !== undefined || w.soft) {
          // T49: a window thrown to a side (or with a soft pass) is WINDOW-DRIVEN - its own
          // size/op, no T29 caps: the plume core into the spray pool, the crisp grains into the
          // grain pool, and a second, softer spray pass. All share the burst's take-off/landing
          // speed and the side throw.
          for (let i = 0; i < (w.n ?? 90); i++) flight(spray, { ...w, burst: true }, i, w.seed ?? 202, tf, anchor, bv, pathAt, right);
          const gw = { ...w, burst: true, size: 0.03, op: 0.8, grow: 0.15 };
          for (let i = 0; i < (w.ng ?? (w.n ?? 90) * 2); i++) flight(sprayGrain, gw, i, (w.seed ?? 202) + 57, tf, anchor, bv, pathAt, right);
          if (w.soft) for (let i = 0; i < (w.soft.n ?? 90); i++) flight(spray, { ...w, ...w.soft, burst: true }, i, (w.seed ?? 202) + 13, tf, anchor, bv, pathAt, right);
        } else {
          // T15f: three passes - soft haze (spray), bumpy grainTex powder (the original's cloud
          // is scalloped, not smooth) and crisp grains. Pure white dots on white snow carry no
          // contrast on their own; the scalloped powder mass is what reads as texture.
          // T29: the soft pass at size 0.2-0.24 / op 0.28-0.4 / n 90-180 was the "one white ball
          // as big as he is" (f345-351) and the cotton under the S06 pop (f168/169): capped at
          // 0.09 / 0.16 / 55, the powder grains at 0.032 / 0.55 - a burst of fine grains, no disc
          for (let i = 0; i < Math.min(w.n ?? 90, 55); i++) flight(spray, { ...w, burst: true, size: Math.min(w.size ?? 0.2, 0.09), op: Math.min(w.op ?? 0.28, 0.16) }, i, w.seed ?? 202, tf, anchor, bv, pathAt, right);
          const pw = { ...w, burst: true, size: 0.032, op: 0.55, grow: 0.3, life: Math.min(w.life ?? 10, 10) };
          for (let i = 0; i < (w.n ?? 90); i++) flight(sprayGrain, pw, i, (w.seed ?? 202) + 31, tf, anchor, bv, pathAt, right);
          // the grains scatter WIDER than the powder so dots land on the snow outside the mass:
          // white dots inside an opaque white mass carry no contrast
          // T29 s205: turb was hardcoded 1.4 - the S06 pop (168/169) scattered its grains into a
          // wide streak right of the take-off (30 white fields at 169); a window can now narrow it
          const gb = { ...w, burst: true, size: 0.022, edge: (w.edge ?? 0.7) * 1.8, push: (w.push ?? 1.4) * 1.3, lift: 0.55, grav: 5.5, lat: (w.lat ?? 0.5) * 2.2, turb: w.turb ?? 1.4, op: 0.85, grow: 0.15, life: Math.min(w.life ?? 10, 10) };
          for (let i = 0; i < (w.ng ?? (w.n ?? 90) * 2); i++) flight(sprayGrain, gb, i, (w.seed ?? 202) + 57, tf, anchor, bv, pathAt, right);
        }
      }
      for (const w of fx.crumbs || []) {
        for (let i = 0; i < (w.n ?? 60); i++) flight(crumb, w, i, w.seed ?? 303, tf, anchor, vel, pathAt);
      }
      for (const w of fx.mist || []) {
        const span = w.f1 - w.f0;
        for (let i = 0; i < (w.n ?? 50); i++) {
          const te = w.f0 + span * hash1((w.seed ?? 404) + i);
          const age = tf - te;
          if (age < 0 || age > w.life) continue;
          const u = age / w.life;
          const aSec = age / 30;
          const vl = Math.hypot(vel.x, vel.z) || 1e-6;
          const j1 = hash1(i * 5 + 1) - 0.5, j2 = hash1(i * 5 + 2) - 0.5;
          const px = anchor.x - vel.x * aSec * 0.7 - (vel.z / vl) * j2 * 0.5 - (vel.x / vl) * j1 * 0.3;
          const pz = anchor.z - vel.z * aSec * 0.7 + (vel.x / vl) * j2 * 0.5 - (vel.z / vl) * j1 * 0.3;
          const py = anchor.y + 0.12 + (w.rise ?? 0.35) * aSec;
          emit(mist, mist.used, px, py, pz, (w.size ?? 0.7) * (1 + u), (w.op ?? 0.13) * smooth01(u / 0.2) * (1 - smooth01((u - 0.5) / 0.5)));
          mist.used++;
        }
      }
      // glittering clouds (S10): round white grains standing on the TAKE-OFF point (the track
      // inside the jump is in the air, so the anchor is asked once at groundAt), a narrow
      // column at birth that widens and rises as the spin goes by (frames 352-360)
      for (const w of fx.glitter || []) {
        const span = w.f1 - w.f0;
        // w.at is a fixed world point on the snow (the S10 cloud stands at its own place,
        // left of the take-off, and the camera pan keeps it at the picture's left edge)
        const gp = w.at ? [w.at[0], 0, w.at[1]] : pathAt ? pathAt(w.groundAt ?? w.f0) : null;
        for (let i = 0; i < (w.n ?? 220); i++) {
          const te = w.f0 + span * hash1((w.seed ?? 505) + i);
          const age = tf - te;
          if (age < 0 || age > w.life) continue;
          const u = age / w.life;
          const off = w.off || [0, 0];
          const ax = (gp ? gp[0] : anchor.x - vel.x * (age / 30)) + off[0];
          const az = (gp ? gp[2] : anchor.z - vel.z * (age / 30)) + off[1];
          const d1 = hash1(i * 7 + 1) * Math.PI * 2;
          const rr = (0.12 + 1.5 * u) * (0.35 + 0.65 * hash1(i * 7 + 3)) * (w.spread ?? 0.55) * 2;
          const colH = w.colH ?? 2.6;
          const lean = w.lean ?? 0;
          const px = ax + rr * Math.cos(d1) + lean * u * u;
          const py = 0.05 + colH * (0.15 + 0.85 * hash1(i * 7 + 2)) * (0.55 + 0.45 * u * u);
          const pz = az + rr * Math.sin(d1);
          const ph = hash1(i * 7 + 4) * 6.283;
          const tw = 0.75 + 0.25 * Math.pow(Math.max(Math.sin(tf * 0.21 + ph * 3), 0), 1.5);
          const h5 = hash1(i * 7 + 5);
          const big = h5 > 0.86 ? 1.7 : 1; // a few larger grains, like the original's near ones
          emit(glitter, glitter.used, px, py, pz, (w.size ?? 0.07) * (0.6 + 0.9 * h5) * big,
            (w.op ?? 0.9) * tw * smooth01(u / 0.1) * (1 - smooth01((u - 0.7) / 0.3)));
          glitter.used++;
        }
      }
    }

    // sparkles around the lit labels (the T14 glow windows)
    for (const l of labels || []) {
      if (l.g < 0.12) continue;
      for (let j = 0; j < 7; j++) {
        const ph = hash1(l.seed * 13 + j) * 6.283;
        const rr = 0.16 + 0.2 * hash1(l.seed * 13 + j + 1);
        const px = l.pos.x + rr * Math.cos(ph + tf * 0.02);
        const py = l.pos.y + rr * Math.sin(ph) * 0.7 + 0.05;
        const pz = l.pos.z + rr * Math.sin(ph + tf * 0.02) * 0.4;
        const tw = 0.2 + 0.8 * Math.pow(Math.max(Math.sin(tf * 0.19 + ph * 5), 0), 6);
        emit(spark, spark.used, px, py, pz, 0.05 + 0.05 * hash1(j + l.seed * 3), l.g * tw * 0.9);
        spark.used++;
      }
    }

    // T42: the powder at the beanie bend lives ON THE HILL (the rule of T41): one cloud thrown
    // f388-f405 at the task's spots, every particle's hill place brought into the scene by the
    // rule's homography (the inverse of forestMatrix) anew in every frame; heights and sizes in
    // hill units x the rule's factor. 1500 soft puffs (melt into one cloud) + 1200 sharp grains
    // + 180 brighter ones flying 1.5 times as far. A pure function of t
    spray.mat.uniforms.uColor.value.set(mod.hillView && tf >= 387 && tf <= 422 ? "#fff0ec" : "#ffffff");
    if (mod.hillView && tf >= 387 && tf <= 422) {
      const Mf = forestMatrix(tf, camera);
      const fe = Mf.elements; // stored column-major, set() took row-major: row r = [e[r], e[3+r], e[6+r]]
      const Hi = m3inv([fe[0], fe[3], fe[6], fe[1], fe[4], fe[7], fe[2], fe[5], fe[8]]);
      const hb = hillBasis(tf);
      const ce = camera.matrixWorld.elements;
      const cpx = ce[12], cpy = ce[13], cpz = ce[14];
      const cfx = -ce[8], cfy = -ce[9], cfz = -ce[10];
      const F2 = 640 / Math.tan((camera.fov * Math.PI) / 360);
      const SPOT = [[386, 1.95, 19.28], [393, 1.94, 19.31], [396, 1.92, 19.34], [399, 1.88, 19.39], [402, 1.8, 19.45], [405, 1.72, 19.48], [408, 1.56, 19.52]];
      const spotAt = f => {
        let i = 0;
        while (i < SPOT.length - 2 && f > SPOT[i + 1][0]) i++;
        const [fa, xa, za] = SPOT[i], [fb, xb, zb] = SPOT[i + 1];
        const t = clamp01((f - fa) / (fb - fa));
        return [xa + (xb - xa) * t, za + (zb - za) * t];
      };
      for (let i = 0; i < 2880; i++) {
        const isPuff = i < 1500;
        const j = isPuff ? i : i - 1500;
        const seed = 900 + i * 7;
        const r1 = hash1(seed + 1), r2 = hash1(seed + 2), r3 = hash1(seed + 3);
        const r4 = hash1(seed + 4), r5 = hash1(seed + 5), r6 = hash1(seed + 6);
        const te = 388 + 17 * r1;
        const life = 11 * (0.7 + 0.6 * r2);
        const age = tf - te;
        if (age < 0 || age > life) continue;
        const u = age / life;
        const [ex, ez] = spotAt(te);
        // the direction 20 degrees from +x towards -z, +-30
        const ang = (20 + (r3 - 0.5) * 60) * Math.PI / 180;
        let D = 0.02 + 0.22 * Math.pow(r4, 1.4);
        if (!isPuff) D *= 1.5;
        const dist = D * (1 - Math.pow(1 - u, 1.8)); // quick at first, then slowing
        const Hh = (0.04 + 0.23 * r5) * (0.4 + 0.6 * Math.min(1, D / 0.24)); // the far ones higher
        const y = Hh * 4 * u * (1 - u);
        const ox = Math.cos(ang) * dist, oz = -Math.sin(ang) * dist;
        const rx = ex - hb.pos.x, ry = -hb.pos.y, rz = ez - hb.pos.z;
        const depth = rx * hb.fwd.x + ry * hb.fwd.y + rz * hb.fwd.z;
        if (depth <= 0.05) continue;
        const pu = 360 + F1 * (rx * hb.right.x + ry * hb.right.y + rz * hb.right.z) / depth;
        const pv = 640 - F1 * (rx * hb.up.x + ry * hb.up.y + rz * hb.up.z) / depth;
        if (pu < -170 || pu > 890 || pv < -20 || pv > 1400) continue;
        const w0 = Hi[0] * ex + Hi[1] * ez + Hi[2];
        const w1 = Hi[3] * ex + Hi[4] * ez + Hi[5];
        const w2 = Hi[6] * ex + Hi[7] * ez + Hi[8];
        if (Math.abs(w2) < 1e-6) continue;
        const sx = w0 / w2, sz = w1 / w2;
        const ds = (sx - cpx) * cfx - cpy * cfy + (sz - cpz) * cfz;
        if (ds > 160) continue;
        const s = (F1 / depth) * (ds / F2);
        const px = sx + (Hi[0] * ox + Hi[1] * oz) / w2;
        const pz = sz + (Hi[3] * ox + Hi[4] * oz) / w2;
        const py = 0.01 + y * s;
        const fade = smooth01(u / 0.08) * (1 - smooth01((u - 0.72) / 0.28));
        if (isPuff) {
          emit(spray, spray.used, px, py, pz, 0.020 * (0.6 + 0.8 * r6) * (1 + 0.9 * u) * s, 0.20 * (0.5 + 0.5 * r6) * fade);
          spray.used++;
        } else if (j < 1200) {
          emit(sprayGrain, sprayGrain.used, px, py, pz, 0.0044 * s, 0.55 * fade);
          sprayGrain.used++;
        } else {
          emit(sprayGrain, sprayGrain.used, px, py, pz, 0.004 * s, 0.9 * fade);
          sprayGrain.used++;
        }
      }
    }

    // T63: the powder of the S15 take-off - the task's five throws into the three pools (the
    // shade, the light, the grains), each a soft round sprite that rises and falls in its own
    // window; a pure function of tf. The angle runs from +x towards -z (178 deg = to the left
    // and back, -5 = to the right). This block runs BEFORE the draw-range loop below: thrown
    // after it (as T51 had it), the count never reached the graphics card and nothing showed
    const POW = { shade: powderShade, light: powderLight, grain: powderGrain };
    for (const w of fx.powder || []) {
      const pc = POW[w.pool ?? "light"];
      const max = pc.pos.length / 3;
      const life = w.life ?? 8;
      if (tf < w.f0 || tf > w.f1 + life) continue;
      for (let i = 0; i < w.n && pc.used < max; i++) {
        const seed = w.seed + i * 7;
        const r1 = hash1(seed + 1), r2 = hash1(seed + 2), r3 = hash1(seed + 3);
        const r4 = hash1(seed + 4), r5 = hash1(seed + 5);
        const te = w.f0 + (w.f1 - w.f0) * r1;
        const age = tf - te;
        if (age < 0 || age > life) continue;
        const u = age / life;
        const ang = (w.ang === null || w.ang === undefined ? r2 * 360 : w.ang + (r2 - 0.5) * w.spread) * Math.PI / 180;
        const far = w.far[0] + (w.far[1] - w.far[0]) * Math.pow(r3, 1.3);
        const high = w.high[0] + (w.high[1] - w.high[0]) * r4;
        const dist = far * (1 - Math.pow(1 - u, 1.6));
        // T68: the disc throws (ang null) are the hop's apron at f503-506; the typed far caps
        // their radius and the original's apron is ~3x as wide ACROSS the picture as the disc
        // is round, so a disc's distance runs as an ellipse - wider across x (the picture's
        // width at this camera), a little shorter along z - a shape the typed table cannot
        // express. The directed throws (the plume) keep their circle
        const dx = w.ang === null || w.ang === undefined ? 1.7 : 1;
        const dz = w.ang === null || w.ang === undefined ? 0.7 : 1;
        const x = w.from[0] + Math.cos(ang) * dist * dx;
        const z = w.from[1] - Math.sin(ang) * dist * dz;
        const y = 0.01 + high * 4 * u * (1 - u) * (0.5 + 0.5 * r5);
        // T63 visual round: the typed table's sizes read narrow beside the original's plume
        // (f512 ~90 px vs ~155); the puffs grow harder with age and hold their opacity later
        // (the two levers the handoff names) so the cloud is dense enough to soften what
        // stands behind it, as the original's plume does
        const fade = smooth01(u / 0.15) * (1 - smooth01((u - 0.7) / 0.3));
        emit(pc, pc.used, x, y, z, w.size * (0.9 + 0.7 * r5) * (1 + 1.6 * u), w.op * fade);
        pc.used++;
      }
    }

    for (const pc of PWC) {
      pc.geo.setDrawRange(0, pc.used);
      if (pc.used) {
        pc.geo.attributes.position.needsUpdate = true;
        pc.geo.attributes.aSize.needsUpdate = true;
        pc.geo.attributes.aAlpha.needsUpdate = true;
      }
    }

    // ---- the groove
    const G = fx.groove;
    const NOGROOVE = typeof location !== "undefined" && location.search.includes("nogroove"); // T86 s393 TEMP bisect
    // T15z-a: the authored track curves (G.abs) first - they are the track he has left, one
    // smooth world curve per window; the samplePath groove below is the carve behind the board
    const segs = NOGROOVE ? null : G && G.abs;
    let absActive = false;
    if (segs) {
      let used = 0;
      for (const sg of segs) {
        if (used >= 2) break;
        const xf = sg.xf ?? 0;
        // T86 s393: frame time is a float - N/30*30 lands on N or N+4e-14 depending on N -
        // so a hard single-frame window [N,N] needs an epsilon on both ends or every
        // third-ish frame silently loses its groove (481/483/485 did)
        const env = xf > 0
          ? smooth01((tf - sg.f0) / xf) * (1 - smooth01((tf - (sg.f1 - xf)) / xf))
          : (tf >= sg.f0 - 1e-6 && tf <= sg.f1 + 1e-6 ? 1 : 0);
        if (env <= 0.01) continue;
        absActive = true;
        const ctr = curveCenters(sg.p, M + 1);
        const mesh = absPool[used++];
        // T86: each pool mesh owns its material, so the per-window map swap (the soft lilac
        // S14 far track vs the dark furrow) needs no recompile - both textures are present
        mesh.material.map = sg.lilac ? lmap : tmap;
        if (typeof location !== "undefined" && location.search.includes("redgroove")) { mesh.material.map = null; mesh.material.color.setRGB(1, 0, 0); mesh.material.needsUpdate = true; } else { mesh.material.color.setRGB(1, 1, 1); } // T86 s393 TEMP bisect
        mesh.material.depthTest = typeof location !== "undefined" && location.search.includes("flatgroove") ? false : true; // T86 s394 TEMP bisect
        ribbonVerts(mesh.geometry.attributes.position.array, ctr, M + 1, sg.w ?? 0.22);
        mesh.geometry.attributes.position.needsUpdate = true;
        mesh.geometry.setDrawRange(0, M * 6);
        mesh.material.opacity = env * (sg.op ?? 0.55);
        mesh.visible = true;
      }
      for (let i = used; i < 2; i++) absPool[i].visible = false;
    } else for (const m of absPool) m.visible = false;
    // the carve groove behind the board yields to an authored track while one is on screen
    // (S15's track window 497-506 ends before its carve starts at 507, so both survive)
    if (riderVisible && G && !NOGROOVE && !(G.abs && absActive) && samplePath && tf >= (G.f0 ?? -1e9) && tf <= (G.f1 ?? 1e9)
      && !(G.off && tf >= G.off[0] && tf <= G.off[1])) {
      // a sample behind the camera plane would stretch its ribbon segment across the whole
      // screen (S12's high dive looks back along the path), so stop at the camera
      const cf = camera.getWorldDirection(_v1);
      let n = 0;
      let lx = NaN, lz = NaN;
      for (let k = 0; k <= M; k++) {
        const s = samplePath(tf - k * (G.step ?? 2.4));
        if (!s) break;
        if ((s[0] - camera.position.x) * cf.x + (s[1] - camera.position.z) * cf.z < 0.2) break;
        // slow beats put the samples closer together than the ribbon is wide: the quads then
        // degenerate into a fan of white spikes under the board (S15 f498), so keep a minimum
        // spacing between accepted centres (the span along the path is what the ribbon covers)
        if (!Number.isNaN(lx) && Math.hypot(s[0] - lx, s[1] - lz) < 0.25) continue;
        centers[n * 2] = s[0];
        centers[n * 2 + 1] = s[1];
        lx = s[0]; lz = s[1];
        n++;
      }
      // T15f S12: from the house bend the original's trail runs back to the RIGHT and up the
      // hill past the things, not down the path behind the board: a hand-authored run of world
      // offsets from the board (camera looks -z through 426-454, so +x is picture-right and
      // +z towards the camera), blended in over the dive so the switch does not pop
      const cv = G.curve && anchor ? G.curve : null;
      let cw = 0;
      if (cv) {
        cw = smooth01((tf - (cv.f0 ?? G.f0 ?? 420)) / 8);
        if (cw > 0) {
          const L = cv.p.length - 1;
          for (let k = 0; k <= M; k++) {
            const t = (k / M) * L;
            const i0 = Math.min(L, Math.floor(t)), i1 = Math.min(L, i0 + 1);
            const f = t - i0;
            const dx = cv.p[i0][0] + (cv.p[i1][0] - cv.p[i0][0]) * f;
            const dz = cv.p[i0][1] + (cv.p[i1][1] - cv.p[i0][1]) * f;
            const cx = anchor.x + dx, cz = anchor.z + dz;
            if (k < n && cw < 1) {
              centers[k * 2] += (cx - centers[k * 2]) * cw;
              centers[k * 2 + 1] += (cz - centers[k * 2 + 1]) * cw;
            } else if (cw >= 1 || k >= n) {
              if (cw > 0 || k < n) {
                centers[k * 2] = cx; centers[k * 2 + 1] = cz;
                if (k >= n) n = k + 1;
              }
            }
          }
        }
      }
      if (n >= 3) {
        const w0 = G.w ?? 0.3;
        ribbonVerts(gpos, centers, n, w0);
        ggeo.attributes.position.needsUpdate = true;
        ggeo.setDrawRange(0, (n - 1) * 6);
        gmesh.visible = true;
        // T15h2: the lit trail - a thin warm line with sparks, not the broad shadowed band
        if (gmapWarm !== !!G.warm) { gmapWarm = !!G.warm; gmesh.material.map = gmapWarm ? wmap : gmap; gmesh.material.needsUpdate = true; }
        if (G.spark && spark) {
          for (let j = 0; j < G.spark; j++) {
            const k = Math.floor(hash1(j * 17 + 5) * (n - 1));
            const jx = (hash1(j * 3 + 6) - 0.5) * 0.22, jz = (hash1(j * 3 + 7) - 0.5) * 0.22;
            const tw = Math.pow(Math.max(Math.sin(tf * 0.33 + j * 2.399), 0), 3);
            emit(spark, spark.used, centers[k * 2] + jx, 0.05 + 0.03 * hash1(j + 8), centers[k * 2 + 1] + jz,
              0.05 + 0.04 * hash1(j + 9), 0.55 * tw);
            spark.used++;
          }
          spark.geo.setDrawRange(0, spark.used);
          spark.geo.attributes.position.needsUpdate = true;
          spark.geo.attributes.aSize.needsUpdate = true;
          spark.geo.attributes.aAlpha.needsUpdate = true;
        }
      } else gmesh.visible = false;
    } else gmesh.visible = false;

    // ---- the star glint (S02)
    const gl = fx.glint;
    if (gl && goggle && tf >= gl.f0 - 2 && tf <= gl.f1 + 2) {
      glint.visible = true;
      glint.position.copy(goggle);
      const e = smooth01((tf - (gl.f0 - 2)) / 3) * (1 - smooth01((tf - gl.f1) / 3));
      const s = (gl.s ?? 0.16) * (1 + 0.12 * Math.sin(tf * 0.5));
      glint.scale.set(s, s, 1);
      glint.material.opacity = e * (gl.op ?? 0.9);
    } else glint.visible = false;
  }

  return { group, update, dbg: { gmesh, spray, sprayGrain, glitter, crumb, mist, spark, glint, powderShade, powderLight, powderGrain } };
}