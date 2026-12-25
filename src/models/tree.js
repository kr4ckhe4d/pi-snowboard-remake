// T06: the snow-laden spruce. Layers of drooping branch cones with a fir needle texture,
// pillow-like snow clumps hugging the shoulder of every layer, red baubles and tiny warm
// lights, a short brown trunk and a snow spire. Built as merged geometries in five parts
// (wood, fir, snow, bauble, light) so a whole shot's trees become a handful of InstancedMesh
// draws (main.js decorGroup), and in a plain Group (makeTreeModel) for the stage. Everything is
// seeded: the film is a pure function of time. Reference: reference/objects/trees.jpg.
import * as THREE from "three";
import { makeRng, hash1 } from "../rng.js";

// ---- merging: concatenation of non-indexed position/normal/uv, no addon needed
function pushParts(list, geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (!g.getAttribute("uv")) {
    const n = g.getAttribute("position").count;
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  }
  list.push(g);
}
function mergeParts(list) {
  let n = 0;
  for (const g of list) n += g.getAttribute("position").count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of list) {
    const c = g.getAttribute("position").count;
    pos.set(g.getAttribute("position").array, o * 3);
    nor.set(g.getAttribute("normal").array, o * 3);
    uv.set(g.getAttribute("uv").array, o * 2);
    o += c;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return out;
}

// one branch layer: a closed cone whose bottom ring alternates outward and downward (the
// drooping tips), with a slight bulge on the lower middle ring so it is not a plain cone
function tierCone(r, yTop, yBot, segs, rng) {
  const h = yTop - yBot;
  const g = new THREE.ConeGeometry(r, h, segs, 3, false);
  const pos = g.getAttribute("position");
  const v = new THREE.Vector3();
  const j0 = rng.next() * Math.PI * 2;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = (v.y + h / 2) / h; // 0 at the bottom ring, 1 at the apex
    const a = Math.atan2(v.z, v.x);
    const k = Math.round((((a + Math.PI * 2 + j0) % (Math.PI * 2)) / (Math.PI * 2)) * segs);
    // T15e session 100: stronger droop + bulge so the tier silhouette is LOBED (drooping tips)
    // like the reference's dense canopy instead of a smooth triangle
    if (t < 0.02) {
      const alt = k % 2;
      const s = alt ? 1.12 : 0.94;
      v.x *= s; v.z *= s;
      v.y -= alt ? 0.12 * (r / 0.45) : 0.03;
    } else if (t < 0.4) {
      const s = 1.16;
      v.x *= s; v.z *= s;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  g.translate(0, (yTop + yBot) / 2, 0);
  return g;
}

// fir needle texture: a canvas of short green dashes, tiled on the layer cones
let firTex = null;
function needleTexture() {
  if (firTex) return firTex;
  const S = 128, cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  // T15e: the original's needles render DARK grey-green (median #333b36 at f0, #46483f at f258,
  // Lab L 19-30 - measured on reference/frames); the old base #56685c with mid dashes rendered
  // as a mid-green plate. Base and dashes all dropped ~2x so the lit side lands at #4a544c and
  // the shaded side near #2a322c like the original's.
  ctx.fillStyle = "#39463c";
  ctx.fillRect(0, 0, S, S);
  const rng = makeRng(77);
  // T15e pass 2: a few lighter dashes so the needle texture reads at row distance instead of
  // one flat dark cone (the original's canopy has sun/shade and needle break-up everywhere)
  const cols = ["#2e3b30", "#48584b", "#28342a", "#5d6e60", "#334236", "#66776a"];
  for (let i = 0; i < 900; i++) {
    const x = rng.next() * S, y = rng.next() * S;
    const a = Math.PI / 2 + rng.range(-0.6, 0.6);
    const l = rng.range(3, 8);
    ctx.strokeStyle = cols[rng.int(0, cols.length - 1)];
    ctx.lineWidth = rng.range(1, 1.8);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  firTex = new THREE.CanvasTexture(cv);
  firTex.colorSpace = THREE.SRGBColorSpace;
  firTex.wrapS = firTex.wrapT = THREE.RepeatWrapping;
  firTex.repeat.set(4, 2);
  return firTex;
}

const GEO_CACHE = new Map();
export const PARTS = ["wood", "fir", "snow", "bauble", "light"];

// one variant of the spruce, merged into its five parts. Height 2.0 like the old stand-in,
// so the shots' `s` scale keeps its meaning; widest low like a real spruce.
// lightsOut (T16, the closing map): the warm lights hang ON the canopy surface a little
// further out and bigger, so at map distance they read as the string of fairy lights of the
// original's closing shot
export function treeGeometry(variant, lightsOut = false) {
  const key = `${variant}|${lightsOut ? 1 : 0}`;
  if (GEO_CACHE.has(key)) return GEO_CACHE.get(key);
  const rng = makeRng(variant ? 41 : 17);
  const parts = { wood: [], fir: [], snow: [], bauble: [], light: [] };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
  const put = (part, geo, x, y, z, sx, sy, sz, rot) => {
    E.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0);
    Q.setFromEuler(E);
    M.compose(V.set(x, y, z), Q, S.set(sx, sy, sz));
    geo.applyMatrix4(M);
    pushParts(parts[part], geo);
  };
  const pillow = (x, y, z, sz, a) => {
    put("snow", new THREE.SphereGeometry(1, 8, 5), x, y, z,
      sz, sz * (0.5 + 0.12 * rng.next()), sz * (0.8 + 0.2 * rng.next()), [rng.range(-0.25, 0.25), a, rng.range(-0.25, 0.25)]);
  };

  // trunk
  put("wood", new THREE.CylinderGeometry(0.06, 0.1, 0.42, 8), 0, 0.2, 0, 1, 1, 1);

  // T15e rebuild (reference/objects/trees.jpg f90/f240/f471): NO white cap cone any more - the
  // original has none (the old 45% cap read as "a stack of white plates"). The body is needles
  // on every tier; snow is INDIVIDUAL round pillows lying ON the drooping branch tips (needles
  // hang out below each), bigger low and smaller high so far trees read white-tipped with a
  // green lower half (f471/f345) while close ones read needle-dominant (f90/f240). Slender:
  // max width/height ~0.40 like the original's far trees (0.36-0.43), pointed, white spire.
  const T = variant ? 8 : 9;
  const tiers = [];
  for (let i = 0; i < T; i++) {
    const f = i / (T - 1);
    const yTop = 0.34 + f * 1.42;
    const r = 0.4 * Math.pow(1 - f * 0.88, 0.75) + 0.035;
    const h = 0.4 + 0.16 * (1 - f);
    const yBot = yTop - h;
    tiers.push({ yTop, yBot, r, h });
    put("fir", tierCone(r, yTop, yBot, 14, rng), 0, 0, 0, 1, 1, 1);
    // pillows ON the tips of the drooping ring: the ring's alternating-down tips sit at yBot,
    // the pillows rest just above them at the tier's widest radius, sizes varied (rng) so the
    // blobs never fuse into a ledge; needles show below and between
    // T15e pass 3: FEWER, smaller pillows - the 11+7 rings of pass 2 fused into a smooth white
    // shell at close range (S03 f51 read as marshmallow hills). The original (trees.jpg f90/f240)
    // has ~6-7 distinct blobs per visible tier with needles showing between and below them.
    // T15e session 99 pass 4: pillows thinner and smaller again - at 10-20 m the 7+5 rings of
    // pass 3 covered ~60% of the canopy and the trees gate (dark needles above the horizon)
    // and the sky calm spots both paid for it; the reference's mid-distance trees (S01 f9)
    // read green-dominant with white blobs on the tips
    // T15e session 100: the reference is NEEDLE-dominant ("dark grey-green needles cover more
    // than half of every tree"); pass-5 white pillows made it white-dominant and starved the
    // trees-gate dark share. Pillows back to pass-4 accents; the density now comes from green.
    const np = variant ? 5 : 6;
    for (let p = 0; p < np; p++) {
      const a = (p / np) * Math.PI * 2 + rng.range(-0.3, 0.3);
      const sz = r * rng.range(0.28, 0.38) * (1.15 - 0.35 * f);
      pillow(Math.cos(a) * r * 0.95, yBot + h * 0.12 + sz * 0.1, Math.sin(a) * r * 0.95, sz, a);
    }
    // a second ring on the tier's UPPER shoulder, growing towards the top so the far trees keep
    // their white-tipped read (f471/f345) while the lower tiers stay needle-dominant
    const nq = variant ? 4 : 4;
    for (let q = 0; q < nq; q++) {
      const a = (q / nq) * Math.PI * 2 + rng.range(-0.35, 0.35) + 0.4;
      const sz = r * rng.range(0.16, 0.24) * (0.7 + 0.9 * f);
      pillow(Math.cos(a) * r * 0.68, yTop - h * 0.22, Math.sin(a) * r * 0.68, sz, a);
    }
    // T15e session 100: needle fringe - a ring of short DOWNWARD fir sprigs at each tier's
    // drooping tips so needles hang BELOW the snow pillows (reference: "needles hang out below
    // each blob") and the canopy reads as dense dark foliage instead of blobs on a smooth cone.
    // The extra dark green also restores the trees-gate dark share the white pillows took.
    const nf = variant ? 9 : 11;
    if (i >= 1 && i < T - 1) {
      for (let q = 0; q < nf; q++) {
        const a = (q / nf) * Math.PI * 2 + rng.range(-0.2, 0.2);
        const len = r * rng.range(0.5, 0.75);
        put("fir", new THREE.ConeGeometry(rng.range(0.02, 0.04), len, 5),
          Math.cos(a) * r * 0.9, yBot + len * 0.1, Math.sin(a) * r * 0.9,
          1, 1, 1, [Math.PI + rng.range(-0.25, 0.25), a, rng.range(-0.25, 0.25)]);
      }
    }
    if (i <= 1 && rng.next() < 0.6) {
      const a = rng.next() * Math.PI * 2;
      const sz = r * rng.range(0.26, 0.36);
      pillow(Math.cos(a) * r * 0.8, yBot + h * 0.42, Math.sin(a) * r * 0.8, sz, a);
    }
    if (i === 0) {
      // the lowest tier meets the snow: a few pillows so low the base is not a green star (f240)
      for (let p = 0; p < 4; p++) {
        const a = (p / 4) * Math.PI * 2 + rng.range(-0.3, 0.3);
        const sz = r * rng.range(0.3, 0.42);
        pillow(Math.cos(a) * r * 0.72, yBot + h * 0.3, Math.sin(a) * r * 0.72, sz, a);
      }
    }
  }
  // spire: a white snow spike rising out of the top pillows (the original's far trees are all
  // white spires); variant 1 a tier shorter than variant 0
  put("snow", new THREE.ConeGeometry(0.1, variant ? 0.24 : 0.3, 9), 0, variant ? 1.78 : 1.81, 0, 1, 1, 1);
  for (let p = 0; p < 3; p++) {
    const a = (p / 3) * Math.PI * 2 + rng.next();
    pillow(Math.cos(a) * 0.09, 1.68 + rng.range(0, 0.08), Math.sin(a) * 0.09, 0.13, a);
  }
  // baubles nestled on the skirt shoulders
  // baubles: more and a touch bigger (session 24) - the reference shows red dots on trees at
  // 20-40 m (trees.jpg f471, S03 f66); at 6-10 small ones the mid-distance rows read bare
  const nb = variant ? 9 : 14;
  for (let b = 0; b < nb; b++) {
    const t = tiers[rng.int(1, T - 2)];
    const a = rng.next() * Math.PI * 2;
    const sz = rng.range(0.045, 0.07);
    put("bauble", new THREE.SphereGeometry(1, 7, 5), Math.cos(a) * t.r * 1.18, t.yBot + t.h * 0.24, Math.sin(a) * t.r * 1.18, sz, sz, sz);
  }
  // tiny warm lights
  if (lightsOut) {
    // the closing map's trees carry a GARLAND: a ring of warm dots along every tier shoulder
    // (reference/objects/map-lights.jpg f618 crop). Out past the snow pillows (they reach
    // ~1.05 r) and big enough (~2-3 px at map depth) to read as a string of fairy lights
    for (let i = 0; i < T; i++) {
      const t = tiers[i];
      const n = 8 + (i % 3);
      for (let q = 0; q < n; q++) {
        const a = (q / n) * Math.PI * 2 + rng.range(-0.35, 0.35);
        const sz = rng.range(0.05, 0.07);
        const rr = t.r * rng.range(1.05, 1.16);
        put("light", new THREE.SphereGeometry(1, 5, 3), Math.cos(a) * rr, t.yBot + t.h * 0.3, Math.sin(a) * rr, sz, sz, sz);
      }
    }
  } else {
    const nl = variant ? 9 : 16;
    for (let l = 0; l < nl; l++) {
      const t = tiers[rng.int(0, T - 1)];
      const a = rng.next() * Math.PI * 2;
      const sz = rng.range(0.011, 0.016);
      put("light", new THREE.SphereGeometry(1, 5, 3), Math.cos(a) * t.r * 0.92, t.yBot + t.h * 0.3, Math.sin(a) * t.r * 0.92, sz, sz, sz);
    }
  }
  const out = {};
  for (const p of PARTS) out[p] = mergeParts(parts[p]);
  GEO_CACHE.set(key, out);
  return out;
}

// ---- materials per look: snowy (the default lit spruce), dark (shaded rows, S01/S12),
// glow (backlit in the S02 sunset). The fir carries the needle texture; the look tints it.
const MAT_CACHE = new Map();
export function lookMaterials(look) {
  if (MAT_CACHE.has(look)) return MAT_CACHE.get(look);
  const tex = needleTexture();
  const std = (color, rough, map) => new THREE.MeshStandardMaterial({ color, roughness: rough, map: map || null });
  let mats;
  if (look === "dark") {
    mats = {
      wood: std("#2a2018", 0.95), fir: std("#24291e", 0.95, tex), snow: std("#4b4e52", 0.9),
      bauble: std("#360d16", 0.4), light: std("#1f352c", 0.9),
    };
  } else if (look === "glow") {
    mats = {
      wood: std("#6b5a66", 0.95), fir: std("#9d92a2", 0.95, tex), snow: std("#e9e0e4", 0.9),
      bauble: std("#7a2438", 0.4), light: std("#c0b0b6", 0.9),
    };
  } else if (look === "lit") {
    // "lit" (T16, the closing map): snowy bodies, but the garland dots drive harder so they
    // survive the closing map's defocus as the original's warm bokeh spots
    mats = {
      // session 61: the lit look's bodies sit ~5-8 L over the original's tree band at every
      // S17 frame (worst cell x40 y600); a touch darker snow and fir close most of it
      wood: std("#6a4630", 0.95), fir: std("#a2aca6", 0.95, tex), snow: std("#ced5dc", 0.85),
      // driven hard (above the bloom threshold by a wide margin) so the closing map's
      // defocus leaves them as the original's warm bokeh spots instead of a faint tint
      // ~2.7 linear: bright as the original's dots (peak ~230 sRGB) without the top of the
      // tree band reading +12 L over it; the defocus's bokeh discs get their punch from
      // film.js uBokeh instead
      // transparent so main.js can fade the garland dots in with the trail schedule (opacity
      // 0 early hides them entirely; the colour scale alone left tan dots at 560-576)
      bauble: std("#5e0f33", 0.22), light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.4, 0.8), transparent: true }),
    };
  } else {
    mats = {
      // T15e: needles dominate and render dark grey-green like the original (#333b36 median at
      // f0): the texture itself dropped ~2x (see needleTexture) and the tint with it; fillT
      // 0.014 keeps the shaded side near #2a322c instead of the fill's grey lift
      wood: std("#6a4630", 0.95), fir: std("#93a096", 0.95, tex), snow: std("#e2e8ee", 0.85),
      bauble: std("#5e0f33", 0.22), light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.95) }),
    };
    // T15e: the shade floor stays at the rig default (FILL_T): at fillT 0.014 the shaded
    // needles sank to L 5-10 and the `black` gate failed in 10 frames; the default keeps
    // shade at L ~22 (still < 42, so the trees gate keeps its dark share)
  }
  // T15d: the snow pillows on a tree are snow - they keep the sky's light, no shade fill
  mats.snow.userData.nofill = true;
  MAT_CACHE.set(look, mats);
  return mats;
}

// the model alone (stage): five meshes in a group
export function makeTreeModel(variant = 0, look = "snowy") {
  const geos = treeGeometry(variant);
  const mats = lookMaterials(look);
  const g = new THREE.Group();
  for (const p of PARTS) {
    const m = new THREE.Mesh(geos[p], mats[p]);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

// per-instance yaw so rows do not look stamped
export function treeYaw(i) { return hash1(i * 7 + 3) * Math.PI * 2; }