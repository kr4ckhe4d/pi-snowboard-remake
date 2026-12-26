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
  // T15s3: the needle dashes sit in the reference's grey-green band #454b3e..#565348
  // (measured on reference/frames 090/125/240/471: Lab L 22-34, a -5..-7, b +4..+6)
  // T15s4: the close-range canopy rendered L20 against the original's L36 (f90); base and
  // dashes lifted ~x1.3 linear so the sunlit needles land near L32-38 up close while the
  // sunlit side at row distance stays under L42 (the trees gate counts L<42 as dark fir)
  // T15s4 round 2: high-contrast needles - dark gaps between light dashes so the canopy
  // mottles like the original's fine foliage instead of reading as one flat plate
  ctx.fillStyle = "#414741";
  ctx.fillRect(0, 0, S, S);
  const rng = makeRng(77);
  // T15e pass 2: a few lighter dashes so the needle texture reads at row distance instead of
  // one flat dark cone (the original's canopy has sun/shade and needle break-up everywhere)
  // T15s4 round 3: the dashes stay inside the reference's grey-green band #454b3e..#565348
  // (plus one dark gap colour); the round-2 yellows (#6b685c, #767263) made a second needle
  // population that the things gate read as extras in the bauble and board boxes
  const cols = ["#4a5049", "#504e48", "#444a43", "#494741", "#4c5449", "#545149", "#3a4039"];
  for (let i = 0; i < 1600; i++) {
    const x = rng.next() * S, y = rng.next() * S;
    const a = Math.PI / 2 + rng.range(-0.6, 0.6);
    const l = rng.range(4, 11);
    ctx.strokeStyle = cols[rng.int(0, cols.length - 1)];
    ctx.lineWidth = rng.range(1, 2.2);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  firTex = new THREE.CanvasTexture(cv);
  firTex.colorSpace = THREE.SRGBColorSpace;
  firTex.wrapS = firTex.wrapT = THREE.RepeatWrapping;
  // T15s4: finer tiling so the needles read as needles at close range instead of large soft
  // dashes on a paddle (the original's canopy is fine-grained everywhere)
  firTex.repeat.set(6, 3);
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
  put("wood", new THREE.CylinderGeometry(0.055, 0.095, 0.4, 8), 0, 0.19, 0, 1, 1, 1);

  // T15s3 rebuild (reference/objects/trees.jpg f90/f240): the tree is BOUGHS, not a stack of
  // cones. Every bough is a flat drooping tongue of needles (~1/4 of the tree's width long) with
  // ONE thick round snow pillow lying on its outer two thirds, half sunk, needles hanging below
  // it. ~9 rows, 10 boughs at the bottom to 4 at the top, each row turned by half a step so the
  // boughs tile like roof tiles and no inner part shows. The outline is a row of bough tips.
  const T = 9;
  const NB = [10, 9, 9, 8, 7, 6, 6, 5, 4];
  const tiers = [];
  const UP = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < T; i++) {
    const f = i / (T - 1);
    const yRow = 0.3 + f * 1.24; // 0.3 low .. 1.54 high
    const Rt = (0.45 * Math.pow(1 - f, 0.8) + 0.11 * f) * 1.25; // bough-tip radius of the row (T15s: wider, the film's trees must read as full cones)
    tiers.push({ yRow, Rt, f });
    const nb = NB[i];
    // half a step off the row below, so the boughs overlap like tiles
    const off = (i % 2) * (Math.PI / nb) + rng.range(-0.1, 0.1);
    // one tongue: a flat drooping cone from (r0, y0) out to (rr, y1). T15s4: not a smooth
    // paddle any more - a 7-sided, 2-segment cone with seeded radial jitter and FLAT facets,
    // so at close range the surface breaks up into needle clumps instead of one shiny plate
    const tongueV = (root, tip, w, jit) => {
      const d = tip.clone().sub(root);
      const len = d.length();
      d.normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(UP, d);
      const mid = root.clone().add(tip).multiplyScalar(0.5);
      let g = new THREE.ConeGeometry(1, 1, jit ? 8 : 5, 4, false);
      if (jit) {
        const p = g.getAttribute("position");
        const v = new THREE.Vector3();
        for (let vi = 0; vi < p.count; vi++) {
          v.fromBufferAttribute(p, vi);
          const t = v.y + 0.5; // 0 at the base, 1 at the tip
          const aa = Math.atan2(v.z, v.x);
          // T15s4 round 2: small-amplitude, higher-frequency jitter - needle CLUMPS, not the
          // big origami shards the first facet pass made (check s142 still f90)
          const j = 1 + 0.15 * Math.sin(aa * 5 + vi * 2.3) + 0.09 * Math.sin(t * 13 + aa * 7);
          v.x *= j; v.z *= j;
          p.setXYZ(vi, v.x, v.y, v.z);
        }
      }
      g.applyMatrix4(new THREE.Matrix4().compose(mid, q, new THREE.Vector3(w, len, w * (jit ? 0.4 : 0.5))));
      g = g.toNonIndexed();
      g.computeVertexNormals(); // flat facets: every face reads as a clump of needles
      pushParts(parts.fir, g);
      return tip;
    };
    const tongue = (ca, sa, r0, y0, rr, y1, w) =>
      tongueV(new THREE.Vector3(ca * r0, y0, sa * r0), new THREE.Vector3(ca * rr, y1, sa * rr), w, true);
    for (let k = 0; k < nb; k++) {
      const a = (k / nb) * Math.PI * 2 + off + rng.range(-0.09, 0.09);
      const ca = Math.cos(a), sa = Math.sin(a);
      const r0 = 0.03;
      const drop = 0.4 * (Rt - r0) + 0.06; // the tip hangs below the row line
      const root = new THREE.Vector3(ca * r0, yRow + 0.04, sa * r0);
      const tip = tongue(ca, sa, r0, yRow + 0.04, Rt, yRow - drop, 0.15 * (1 - 0.3 * f));
      // the second, steeper tongue under it: the body of the canopy is boughs too, so the
      // silhouette stays a row of pointed tips instead of one smooth cone (check s127c sheet)
      tongue(ca, sa, 0.02, yRow + 0.07, Rt * 0.62, yRow - 0.45 * Rt - 0.04, 0.1 * (1 - 0.3 * f));
      // T15s4: two fine sub-tongues fanned off the main one at 60% and 85% of its length,
      // swung +-0.5 rad and hanging lower - twig tips break the paddle edge at close range
      if (i < T - 1) {
        for (const [fr, da, dl] of [[0.6, 0.55, 0.1], [0.85, -0.5, 0.16]]) {
          const p0 = root.clone().lerp(tip, fr);
          const aa = a + da;
          const p1 = new THREE.Vector3(Math.cos(aa) * Rt * 0.97, p0.y - dl, Math.sin(aa) * Rt * 0.97);
          tongueV(p0, p1, 0.062 * (1 - 0.3 * f), false);
        }
        // T15s4 round 2: five fine needle sprigs standing off the tongue surface, drooping
        // outward - the clumps break the paddle into needles at close range and fuzz the
        // silhouette with bough tips at row distance (the original's outline is tip fuzz)
        for (let s = 0; s < 8; s++) {
          const fs = 0.4 + 0.55 * ((s * 0.37 + 0.13) % 1);
          const p0 = root.clone().lerp(tip, fs);
          const aa2 = a + rng.range(-1.1, 1.1);
          const dl2 = 0.25 + 0.3 * fs;
          const len2 = rng.range(0.08, 0.13) * (1 - 0.3 * f);
          const p1 = new THREE.Vector3(
            p0.x + Math.cos(aa2) * len2 * 0.8, p0.y + len2 * (0.35 - dl2), p0.z + Math.sin(aa2) * len2 * 0.8);
          tongueV(p0, p1, 0.02 * (1 - 0.3 * f), false);
        }
      }
      // T15s: egg-shaped snow clumps on the OUTER half of the bough, sizes varied x0.7-1.3, some
      // with a small neighbour, rows turned irregularly (the reference's snow lies in overlapping
      // clumps, not tidy rows); they form the outer silhouette in the upper half and the snow share
      const pr = (0.095 + 0.07 * f) * rng.range(0.75, 1.25) * (i <= 1 ? 1.7 : 1);
      const pp = new THREE.Vector3(ca * r0, yRow + 0.04, sa * r0).lerp(tip, 0.66);
      pp.y += pr * 0.25;
      put("snow", new THREE.SphereGeometry(1, 8, 6), pp.x, pp.y, pp.z,
        pr, pr * 0.62, pr * 0.85, [rng.range(-0.2, 0.2), a + rng.range(-0.35, 0.35), rng.range(-0.2, 0.2)]);
      if (rng.next() < 0.45) {
        const nr = pr * rng.range(0.4, 0.62);
        const np = new THREE.Vector3(ca * r0, yRow + 0.04, sa * r0).lerp(tip, 0.9);
        np.y += nr * 0.2;
        put("snow", new THREE.SphereGeometry(1, 7, 5), np.x, np.y, np.z,
          nr, nr * 0.6, nr * 0.85, [rng.range(-0.2, 0.2), a, rng.range(-0.2, 0.2)]);
      }
    }
    // the canopy body: a lobed needle frustum from the trunk out to the boughs, so the tree
    // reads as one dense mass of needles under the pillows instead of tongues in empty air;
    // wide enough (0.8 Rt) to carry the trees-gate dark share like the old tier cones did
    // no body on the top row: its frustum would reach into the spruce gate's top sixth and
    // darken the slender white tip (check s127b: snow fell to 35%)
    const fr = i === T - 1 ? null : new THREE.CylinderGeometry(Rt * 0.5, Rt * 0.95, 0.52, 12, 1, false);
    if (fr) {
      const fp = fr.getAttribute("position");
      const fv = new THREE.Vector3();
      for (let v = 0; v < fp.count; v++) {
        fv.fromBufferAttribute(fp, v);
        if (fv.y < 0) {
          const aa = Math.atan2(fv.z, fv.x);
          // T15s4: two extra higher-frequency lobes so the body between the pillow rows is
          // not a smooth plate at close range (the stage sheet read smooth before)
          const lob = 1 + 0.16 * Math.cos(aa * Math.max(2, (NB[i] / 2) | 0) * 2 + i)
            + 0.1 * Math.cos(aa * 7 + fv.y * 13 + i * 2) + 0.07 * Math.sin(aa * 11 - fv.y * 21);
          fv.x *= lob; fv.z *= lob;
          fv.y -= 0.05;
        }
        fp.setXYZ(v, fv.x, fv.y, fv.z);
      }
      fr.computeVertexNormals();
      put("fir", fr, 0, yRow + 0.02, 0, 1, 1, 1);
    }
    // needle fringe: short downward sprigs at the row's lower edge, so needles hang BELOW
    // the snow pillows (reference: "needles hang out below each blob") and the dark canopy
    // keeps its share at row distance
    if (i >= 1) {
      const nf = variant ? 9 : 11;
      const fl = Rt * rng.range(0.65, 0.85);
      for (let q = 0; q < nf; q++) {
        const a = (q / nf) * Math.PI * 2 + off + 0.3;
        put("fir", new THREE.ConeGeometry(0.028, fl, 5),
          Math.cos(a) * Rt * 0.76, yRow - 0.1 - fl * 0.3, Math.sin(a) * Rt * 0.76,
          1, 1, 1, [Math.PI + rng.range(-0.2, 0.2), a, rng.range(-0.2, 0.2)]);
      }
    }
  }
  // T15s: the tip is a BLUNT cap of ~9 overlapping snow lumps that grow from the tip down, not a
  // thin spike (the spruce gate wants width 0.21/0.41 at 13/27% of the height from the tip and the
  // top quarter almost closed with snow). The lumps stack along the axis, widening downward.
  for (let k = 0; k < 9; k++) {
    const t = k / 8, rr = 0.056 + 0.135 * Math.pow(1 - t, 1.25);
    put("snow", new THREE.SphereGeometry(1, 8, 6),
      rng.range(-0.02, 0.02), 1.40 + t * 0.62, rng.range(-0.02, 0.02),
      rr, rr * 0.85, rr, [rng.range(-0.2, 0.2), rng.next() * Math.PI, rng.range(-0.2, 0.2)]);
  }
  // 4-6 dark-red balls (#8c1d26, not pink) hanging under bough tips, 0.07 of the tree's width
  const nba = variant ? 4 : 5;
  for (let b = 0; b < nba; b++) {
    const t = tiers[1 + ((b * 2 + (variant ? 3 : 0)) % 5)];
    const a = rng.next() * Math.PI * 2;
    const sz = 0.033 + rng.range(0, 0.007);
    const drop = 0.4 * (t.Rt - 0.03) + 0.06;
    put("bauble", new THREE.SphereGeometry(1, 7, 5),
      Math.cos(a) * t.Rt * 0.9, t.yRow - drop - 0.02, Math.sin(a) * t.Rt * 0.9, sz, sz, sz);
  }
  // tiny warm lights on the boughs
  if (lightsOut) {
    // the closing map's trees carry a GARLAND: a ring of warm dots along every row
    // (reference/objects/map-lights.jpg f618 crop). Out past the snow pillows and big
    // enough (~2-3 px at map depth) to read as a string of fairy lights
    for (let i = 0; i < T; i++) {
      const t = tiers[i];
      const n = 6 + (i % 3);
      for (let q = 0; q < n; q++) {
        const a = (q / n) * Math.PI * 2 + rng.range(-0.35, 0.35);
        const sz = rng.range(0.05, 0.07);
        const rr = t.Rt * rng.range(0.95, 1.1);
        put("light", new THREE.SphereGeometry(1, 5, 3), Math.cos(a) * rr, t.yRow - 0.4 * (t.Rt - 0.03), Math.sin(a) * rr, sz, sz, sz);
      }
    }
  } else {
    const nl = variant ? 9 : 14;
    for (let l = 0; l < nl; l++) {
      const t = tiers[rng.int(0, T - 1)];
      const a = rng.next() * Math.PI * 2;
      const sz = rng.range(0.011, 0.016);
      put("light", new THREE.SphereGeometry(1, 5, 3), Math.cos(a) * t.Rt * 0.8, t.yRow - 0.4 * (t.Rt - 0.03), Math.sin(a) * t.Rt * 0.8, sz, sz, sz);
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
      // T15n2 s159: the glow fir rendered dark violet (needles a11 b-17 vs the original's
      // a5 b-2, light percentiles 20-42 vs 33-62) and the pillows read warm where the
      // original's read pale lavender: lighter, less pink fir, cooler pillows
      wood: std("#6b5a66", 0.95), fir: std("#a89e94", 0.95, tex), snow: std("#d8d2dc", 0.9),
      bauble: std("#7a2438", 0.4), light: std("#c0b0b6", 0.9),
    };
    // T15n2 s159: warm emissive floor - the shot's light on the backlit tree is lavender and
    // the pillows rendered #5c5377 against the original's #857a85; the emissive keeps them
    // warm regardless of which way the rig points
    mats.fir.emissive = new THREE.Color("#4d4438"); mats.fir.emissiveIntensity = 0.5;
    mats.snow.emissive = new THREE.Color("#5a5058"); mats.snow.emissiveIntensity = 0.5;
    mats.wood.emissive = new THREE.Color("#3a3138"); mats.wood.emissiveIntensity = 0.5;
  } else if (look === "lit") {
    // "lit" (T16, the closing map): snowy bodies, but the garland dots drive harder so they
    // survive the closing map's defocus as the original's warm bokeh spots
    mats = {
      // session 61: the lit look's bodies sit ~5-8 L over the original's tree band at every
      // S17 frame (worst cell x40 y600); a touch darker snow and fir close most of it
      wood: std("#6a4630", 0.95), fir: std("#66716b", 0.95, tex), snow: std("#d4d2d6", 0.85),
      // driven hard (above the bloom threshold by a wide margin) so the closing map's
      // defocus leaves them as the original's warm bokeh spots instead of a faint tint
      // ~2.7 linear: bright as the original's dots (peak ~230 sRGB) without the top of the
      // tree band reading +12 L over it; the defocus's bokeh discs get their punch from
      // film.js uBokeh instead
      // transparent so main.js can fade the garland dots in with the trail schedule (opacity
      // 0 early hides them entirely; the colour scale alone left tan dots at 560-576)
      bauble: std("#8c1d26", 0.25), light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.4, 0.8), transparent: true }),
    };
  } else {
    mats = {
      // T15e: needles dominate and render dark grey-green like the original (#333b36 median at
      // f0): the texture itself dropped ~2x (see needleTexture) and the tint with it; fillT
      // 0.014 keeps the shaded side near #2a322c instead of the fill's grey lift
      // T15s3: the tint keeps the albedo in the reference's dark needle band once the lighter
      // #454b3e..#565348 texture multiplies it; the baubles are the reference's #8c1d26
      // T15s3: the tint sits ~13% under the baseline: the trees gate counts only L<42 above
      // the horizon and the sunlit side of a row was reading L45-55 with the old tint, while
      // the dark look (S01/S12 walls) has its own tint and keeps its share
      wood: std("#6a4630", 0.95), fir: std("#5b6764", 0.95, tex), snow: std("#c8c2cf", 0.85),
      bauble: std("#8c1d26", 0.3), light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.95) }),
    };
    // T15s4: the close-range canopy rendered L18-19 against the original's L27-31 because the
    // camera-facing needle faces sit in the shade walls' shadow and only the tiny default fill
    // lifted them. fillT 0.07 doubles the fill on the snowy look's fir: shade needles land near
    // the original's shade while the row-distance SUNLIT side is protected twice - the albedo
    // cut rises with fillT, so lit pixels fall (they were the L>42 ones the trees gate loses)
    // and shade pixels stay under 42, keeping the dark share. The dark look keeps the default
    // fill: S01/S12's walls NEED their dark share.
    // noCut: the albedo cut that rises with fillT darkened the fir enough that its shade side
    // picked up the blue sky light and rendered indigo (#2d336d) inside the board/bauble boxes
    // (things gate, session 142); the full green albedo keeps every canopy face green
    mats.fir.userData.fillT = 0.055;
    mats.fir.userData.noCut = true;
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
    // T15s4: the stage tree carries the canopy bounce layer like the world's snowy fir
    if (p === "fir" && look === "snowy") m.layers.enable(2);
    g.add(m);
  }
  return g;
}

// per-instance yaw so rows do not look stamped
export function treeYaw(i) { return hash1(i * 7 + 3) * Math.PI * 2; }