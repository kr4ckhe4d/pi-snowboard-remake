// furrows.js: T79 PART 2 - the furrows and edges he leaves, as the original's sit in the
// PICTURE. A furrow is a band on the snow with ONE sharp edge, the lower one: a strip of 72
// pieces whose lower edge is a smooth line (Catmull-Rom, resampled by arc length) through the
// table's picture points with the height given at each; put on the ground .006 above the snow,
// under rider and things (depth test on), drawn before the clouds (renderOrder 1 against their
// 6). Every vertex stands on the ray of its pixel: the lower edge on the ray of (x, y), the
// upper on the ray of (x, y - EXT h), both met with the ground plane, so the band lies exactly
// where the picture puts it whatever the camera. It MULTIPLIES the snow by a factor (red green
// blue, linear light) mixed in by m = strength x (1 - smoothstep(.6, 1.3, v/top)), v = the
// height above the lower edge in parts of the given height, top = 1 + bumps x a noise of 19 and
// 7 pixels along the strip, so the upper edge is soft and bumpy; EXT = 1.3 x (1 + bumps) makes
// the mesh tall enough that m reaches 0 at its own top everywhere. The ends fade within 26 px
// at the left and 18 px at the right (130 at the right for the two S09 banks), not where the
// strip leaves the picture. Straight lines between the table's frames; nothing before the first
// and after the last. A pure function of tf.
import * as THREE from "three";

const NS = 72;                 // pieces -> 73 samples
const STRIP_Y = 0.006;         // above the snow
const PW = 720, PH = 1280;

// name; factor (linear light); bumps; right end fades over `rf` px; frame strength: x,y,height
const TABLE = [
  { id: "S04", name: "foot of the thrown snow", factor: [0.369, 0.35, 0.402], bumps: 0.3, rf: 18,
    frames: [
      [107, 0, [[130, 732, 5], [170, 736, 6], [212, 742, 7]]],
      [111, 0.45, [[100, 726, 6], [165, 734, 8], [232, 743, 7]]],
      [114, 0.75, [[60, 723, 7], [145, 731, 9], [238, 743, 9]]],
      [118, 1, [[0, 727, 9], [65, 736, 8], [127, 743, 9], [250, 756, 9]]],
      [119, 1, [[0, 728, 9], [65, 737, 8], [127, 744, 9], [250, 757, 9]]],
    ] },
  { id: "S07", name: "furrow of the take-off", factor: [0.433, 0.439, 0.511], bumps: 0.35, rf: 18,
    frames: [
      [168, 0, [[395, 905, 8], [500, 905, 12], [610, 900, 13], [720, 896, 18]]],
      [170, 0.85, [[372, 909, 6], [443, 913, 13], [590, 907, 13], [720, 902, 21]]],
      [172, 1, [[340, 924, 5], [404, 931, 14], [538, 925, 12], [720, 915, 12]]],
      [175, 1, [[285, 918, 5], [360, 925, 12], [513, 913, 13], [720, 896, 20]]],
      [178, 1, [[252, 874, 5], [325, 886, 15], [493, 873, 16], [720, 848, 24]]],
      [182, 0.8, [[225, 826, 6], [330, 826, 16], [456, 814, 20], [720, 790, 20]]],
      [186, 0.5, [[200, 760, 6], [330, 758, 14], [456, 748, 18], [720, 728, 18]]],
      [188, 0, [[200, 735, 6], [330, 733, 14], [456, 723, 18], [720, 703, 18]]],
    ] },
  { id: "S09", name: "body of the bank", factor: [0.478, 0.494, 0.58], bumps: 0.55, rf: 130,
    frames: [
      [247, 0, [[0, 650, 22], [110, 671, 20], [215, 692, 10]]],
      [250, 0.7, [[0, 652, 26], [110, 673, 22], [222, 694, 10]]],
      [252, 1, [[0, 663, 34], [96, 681, 26], [235, 700, 11]]],
      [255, 1.15, [[0, 689, 50], [127, 700, 34], [250, 710, 12]]],
      [258, 1.1, [[0, 698, 46], [157, 707, 33], [285, 713, 10]]],
      [261, 0.6, [[0, 709, 50], [115, 712, 42], [320, 717, 13]]],
      [264, 0.5, [[0, 715, 44], [126, 714, 34], [365, 713, 11]]],
      [267, 0.5, [[0, 713, 32], [167, 712, 24], [390, 711, 9]]],
      [270, 0.4, [[0, 710, 20], [167, 707, 15], [365, 706, 7]]],
      [272, 0.2, [[0, 709, 12], [167, 706, 10], [365, 705, 6]]],
    ] },
  { id: "S09", name: "foot of the bank", factor: [0.328, 0.34, 0.37], bumps: 0.45, rf: 130,
    frames: [
      [248, 0, [[40, 655, 8], [120, 674, 8], [215, 692, 8]]],
      [250, 0.7, [[0, 652, 8], [110, 673, 8], [222, 694, 7]]],
      [252, 0.9, [[0, 663, 9], [96, 681, 8], [235, 700, 7]]],
      [255, 1, [[0, 689, 9], [127, 700, 8], [250, 710, 7]]],
      [258, 1, [[0, 698, 9], [157, 707, 8], [285, 713, 7]]],
      [261, 0.95, [[0, 709, 14], [115, 712, 12], [320, 717, 7]]],
      [264, 0.9, [[0, 715, 16], [126, 714, 13], [365, 713, 8]]],
      [267, 0.7, [[0, 713, 12], [167, 712, 11], [390, 711, 8]]],
      [270, 0.5, [[0, 710, 9], [167, 707, 8], [365, 706, 8]]],
      [272, 0.3, [[0, 709, 8], [167, 706, 7], [365, 705, 7]]],
    ] },
  { id: "S10", name: "hollow behind the tail", factor: [0.26, 0.258, 0.311], bumps: 0.25, rf: 18,
    frames: [
      [329, 0, [[20, 770, 20], [60, 772, 34], [110, 778, 20]]],
      [332, 0.8, [[34, 776, 20], [76, 786, 44], [112, 794, 40], [140, 792, 16]]],
      [334, 1, [[0, 798, 30], [50, 806, 44], [98, 816, 40], [150, 815, 14]]],
      [336, 1, [[0, 826, 26], [58, 836, 28], [112, 844, 28], [165, 836, 8]]],
      [338, 1, [[0, 862, 28], [62, 865, 28], [120, 862, 24], [180, 848, 8]]],
      [340, 0.95, [[0, 879, 23], [62, 877, 20], [120, 874, 16], [165, 866, 6]]],
      [342, 0.95, [[0, 905, 28], [58, 900, 22], [112, 891, 18], [165, 880, 7]]],
      [344, 0.95, [[0, 924, 42], [50, 917, 34], [110, 907, 27], [180, 892, 8]]],
    ] },
  { id: "S10", name: "furrow of the jump", factor: [0.33, 0.38, 0.464], bumps: 0.2, rf: 18,
    frames: [
      [344, 0, [[0, 924, 42], [80, 912, 31], [140, 902, 22], [200, 886, 8]]],
      [345, 1, [[0, 925, 44], [80, 912, 31], [140, 902, 22], [200, 886, 8]]],
      [346, 1, [[0, 925, 44], [80, 912, 31], [140, 902, 22], [200, 886, 8]]],
      [348, 1, [[0, 1021, 44], [107, 1011, 46], [211, 1001, 44], [300, 990, 16]]],
      [349, 1, [[0, 1064, 48], [152, 1048, 46], [226, 1041, 45], [318, 1030, 14]]],
      [351, 0.98, [[0, 1108, 54], [126, 1099, 52], [248, 1090, 44], [340, 1080, 14]]],
      [352, 0.9, [[0, 1106, 46], [126, 1099, 44], [248, 1093, 40], [355, 1088, 14]]],
      [354, 0.75, [[0, 1102, 33], [145, 1099, 33], [286, 1097, 33], [395, 1094, 14]]],
      [357, 0.85, [[0, 973, 25], [167, 976, 25], [331, 977, 25], [455, 978, 14]]],
      [360, 0.55, [[0, 938, 24], [182, 942, 18], [361, 947, 20], [505, 952, 14]]],
    ] },
  { id: "S13", name: "hollow under the tail", factor: [0.245, 0.25, 0.286], bumps: 0.4, rf: 18,
    frames: [
      [455, 0.5, [[95, 752, 16], [140, 764, 26], [185, 762, 14]]],
      [458, 0.7, [[80, 770, 16], [125, 784, 26], [175, 780, 12]]],
      [461, 0.9, [[40, 768, 16], [85, 786, 28], [150, 782, 14]]],
      [463, 0.9, [[0, 762, 20], [60, 772, 26], [125, 764, 14]]],
    ] },
  { id: "S14", name: "groove behind the board", factor: [0.212, 0.205, 0.229], bumps: 0.1, rf: 18,
    frames: [
      [464, 1, [[0, 750, 24], [46, 756, 25], [88, 752, 20], [120, 744, 6]]],
      [467, 0.95, [[0, 748, 22], [50, 755, 20], [96, 759, 18], [135, 752, 6]]],
      [469, 0.7, [[0, 743, 20], [50, 750, 19], [96, 757, 18], [135, 756, 7]]],
      [471, 0.3, [[0, 740, 18], [50, 747, 18], [96, 755, 17], [135, 757, 7]]],
      [472, 0, [[0, 740, 18], [50, 747, 18], [96, 755, 17], [135, 757, 7]]],
    ] },
];
TABLE.forEach((w, wi) => {
  w.ext = 1.3 * (1 + w.bumps);
  w.seed = 4177 + wi * 6151;
  w.cache = w.frames.map(() => null);
});

// the smooth line through a frame's points, resampled by arc length into NS+1 (x, y, h)
function resample(pts) {
  const at = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const dense = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    for (let k = 0; k < 16; k++) {
      const u = k / 16, u2 = u * u, u3 = u2 * u;
      dense.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3),
        p1[2] + (p2[2] - p1[2]) * u,
      ]);
    }
  }
  dense.push([pts[pts.length - 1][0], pts[pts.length - 1][1], pts[pts.length - 1][2]]);
  const cum = [0];
  for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const total = cum[cum.length - 1] || 1e-6;
  const out = new Float32Array((NS + 1) * 3);
  let j = 0;
  for (let i = 0; i <= NS; i++) {
    const s = (i / NS) * total;
    while (j < cum.length - 2 && cum[j + 1] < s) j++;
    const f = (s - cum[j]) / Math.max(1e-9, cum[j + 1] - cum[j]);
    out[i * 3] = dense[j][0] + (dense[j + 1][0] - dense[j][0]) * f;
    out[i * 3 + 1] = dense[j][1] + (dense[j + 1][1] - dense[j][1]) * f;
    out[i * 3 + 2] = dense[j][2] + (dense[j + 1][2] - dense[j][2]) * f;
  }
  return out;
}

// the bumpy top: value noise of 19 and 7 pixels along the strip, -1 to 1
const hsh = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const vn1 = (x, seed) => {
  const i = Math.floor(x), f = x - i;
  const t = f * f * (3 - 2 * f);
  const a = hsh(i * 13.7 + seed), b = hsh((i + 1) * 13.7 + seed);
  return a + (b - a) * t;
};
// the two scales of the task (19 and 7 pixels), but the 7 px octave is low-passed: the strip's
// 73 samples sit ~4 px apart at the long windows, so an unblurred 7 px noise aliases into a
// sawtooth comb on the top edge (f348 at 3x); 0.75/0.25 plus one 1-2-1 pass keeps both scales
// present and the edge gentle like the original's
const noiseRaw = (s, seed) => 0.75 * (2 * vn1(s / 19, seed) - 1) + 0.25 * (2 * vn1(s / 7, seed + 57) - 1);

const smooth01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

export function makeFurrows() {
  const group = new THREE.Group();
  const meshes = TABLE.map(w => {
    const geo = new THREE.BufferGeometry();
    const nv = (NS + 1) * 2;
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(nv * 3), 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aV", new THREE.BufferAttribute(new Float32Array(nv), 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aTop", new THREE.BufferAttribute(new Float32Array(nv), 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aEnd", new THREE.BufferAttribute(new Float32Array(nv), 1).setUsage(THREE.DynamicDrawUsage));
    const idx = [];
    for (let i = 0; i < NS; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      idx.push(a, c, b, b, c, d);
    }
    geo.setIndex(idx);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      blending: THREE.MultiplyBlending,
      premultipliedAlpha: true,
      uniforms: {
        uFactor: { value: new THREE.Vector3(w.factor[0], w.factor[1], w.factor[2]) },
        uStrength: { value: 0 },
        uExt: { value: w.ext },
      },
      vertexShader: `
        attribute float aV;
        attribute float aTop;
        attribute float aEnd;
        varying float vV;
        varying float vTop;
        varying float vEnd;
        void main() {
          vV = aV; vTop = aTop; vEnd = aEnd;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 uFactor;
        uniform float uStrength;
        uniform float uExt;
        varying float vV;
        varying float vTop;
        varying float vEnd;
        void main() {
          float v = vV * uExt;
          float m = uStrength * vEnd * (1.0 - smoothstep(0.6, 1.3, v / vTop));
          if (m < 0.002) discard;
          gl_FragColor = vec4(mix(vec3(1.0), uFactor, m), 1.0);
        }`,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 1;
    mesh.visible = false;
    group.add(mesh);
    return { mesh, geo, mat };
  });

  const _v = new THREE.Vector3();
  // stand one picture point on the ground plane; false when the ray never meets it
  function groundHit(camera, X, Y, out) {
    _v.set((X / PW) * 2 - 1, 1 - (Y / PH) * 2, 0.5).unproject(camera);
    _v.sub(camera.position);
    if (_v.y > -1e-6) return false;
    const t = (STRIP_Y - camera.position.y) / _v.y;
    if (t <= 0) return false;
    out.set(camera.position.x + _v.x * t, STRIP_Y, camera.position.z + _v.z * t);
    return true;
  }
  const lo = new THREE.Vector3(), hi = new THREE.Vector3();

  function update({ tf, mod, camera }) {
    for (let wi = 0; wi < TABLE.length; wi++) {
      const w = TABLE[wi], M = meshes[wi];
      const fr = w.frames;
      if (w.id !== mod.id || tf < fr[0][0] || tf > fr[fr.length - 1][0]) { M.mesh.visible = false; continue; }
      let i = 0;
      while (i < fr.length - 2 && tf > fr[i + 1][0]) i++;
      const A = fr[i], B = fr[i + 1];
      const t = Math.max(0, Math.min(1, (tf - A[0]) / (B[0] - A[0] || 1)));
      const strength = A[1] + (B[1] - A[1]) * t;
      if (!w.cache[i]) w.cache[i] = resample(A[2]);
      if (!w.cache[i + 1]) w.cache[i + 1] = resample(B[2]);
      const ca = w.cache[i], cb = w.cache[i + 1];
      const pos = M.geo.attributes.position.array;
      const aV = M.geo.attributes.aV.array;
      const aTop = M.geo.attributes.aTop.array;
      const aEnd = M.geo.attributes.aEnd.array;
      // the interpolated line in picture pixels, and its arc length for the bumps and fades
      const px = new Float32Array(NS + 1), py = new Float32Array(NS + 1);
      const arc = new Float32Array(NS + 1);
      for (let s = 0; s <= NS; s++) {
        px[s] = ca[s * 3] + (cb[s * 3] - ca[s * 3]) * t;
        py[s] = ca[s * 3 + 1] + (cb[s * 3 + 1] - ca[s * 3 + 1]) * t;
        if (s) arc[s] = arc[s - 1] + Math.hypot(px[s] - px[s - 1], py[s] - py[s - 1]);
      }
      const topN = new Float32Array(NS + 1);
      for (let s = 0; s <= NS; s++) topN[s] = noiseRaw(arc[s], w.seed);
      const topB = new Float32Array(NS + 1);
      for (let s = 0; s <= NS; s++) {
        topB[s] = 0.25 * topN[Math.max(0, s - 1)] + 0.5 * topN[s] + 0.25 * topN[Math.min(NS, s + 1)];
      }
      for (let s = 0; s <= NS; s++) {
        const h = ca[s * 3 + 2] + (cb[s * 3 + 2] - ca[s * 3 + 2]) * t;
        const endF = smooth01((px[s] - px[0]) / 26) * smooth01((px[NS] - px[s]) / w.rf);
        const top = 1 + w.bumps * topN[s];
        const okLo = groundHit(camera, px[s], py[s], lo);
        const okHi = groundHit(camera, px[s], py[s] - w.ext * h, hi);
        const a = s * 2, b = a + 1;
        if (okLo && okHi) {
          pos[a * 3] = lo.x; pos[a * 3 + 1] = lo.y; pos[a * 3 + 2] = lo.z;
          pos[b * 3] = hi.x; pos[b * 3 + 1] = hi.y; pos[b * 3 + 2] = hi.z;
        } else {
          const bx = okLo ? lo.x : 0, bz = okLo ? lo.z : 0;
          pos[a * 3] = bx; pos[a * 3 + 1] = STRIP_Y; pos[a * 3 + 2] = bz;
          pos[b * 3] = bx; pos[b * 3 + 1] = STRIP_Y; pos[b * 3 + 2] = bz;
        }
        aV[a] = 0; aV[b] = 1;
        aTop[a] = top; aTop[b] = top;
        const e = okLo && okHi ? endF : 0;
        aEnd[a] = e; aEnd[b] = e;
      }
      M.mat.uniforms.uStrength.value = strength;
      M.mesh.visible = strength > 0.004;
      M.geo.attributes.position.needsUpdate = true;
      M.geo.attributes.aV.needsUpdate = true;
      M.geo.attributes.aTop.needsUpdate = true;
      M.geo.attributes.aEnd.needsUpdate = true;
    }
  }
  return { group, update };
}