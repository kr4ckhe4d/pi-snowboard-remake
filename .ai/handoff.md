# Handoff

## Current state (session 399 end)

**T89 is [~] PARTIAL - step 1 of ~4 done, nothing wired into the render yet.**
Step 1: `scripts/gen-background2.mjs` (new) turns `reference/background2.json` into the new
module `src/background-data2.js` (12 shots S03-S11, S13-S15; colour round-trip lossless, worst
step 0). It types, per shot: distance, turn, foot, tops, `footRef` (mean of the foot track),
`topMax` (tallest tree's listed top), small, hillFromTo, hills, trees (4th entry = kind), and
`farSnow`/`hillLight`/`hillShade` BOTH as picture colours (0-255) and as `*Lin` unlit linear
triples (T88's inversion: sRGB decode, saturation undo 1.05, contrast undo 1.02, ACES quadratic,
/1.1). The OLD `src/background-data.js` (`BG`) is still what `src/background.js` reads, so the
render is UNCHANGED: baseline `check` 69/69 (out/check-t89-base.log, run this session before any
edit; git was clean at 331b4e5).

The geometry reading and the full implementation plan are in `.ai/decisions.md` (s399) and below.
The next session implements steps 2-4 and finishes the Done-when sheets.

## Done this session (s399), with the proof

1. Baseline `check` 69/69 exit 0 (out/check-t89-base.log) on a clean tree.
2. `scripts/gen-background2.mjs` + `src/background-data2.js`: generated, imported cleanly
   (`node --input-type=module` check), worst colour round-trip step 0; per-shot counts printed
   (S14: 6 shade + 5 laden trees; S15: 10 laden; S13: 1 shade; hills: mostly balls, S10/S15 all
   domes). footRef range -0.76 (S10) .. +0.28 (S05).
3. Original-frame study that settles the geometry: `out/t89/s10-band.png` (f273/309/327 stacked,
   crop y 100-560): the tree band MOVES vertically through the shot but every tree keeps its
   size - the band is ONE RIGID piece that slides with the foot edge; it does not grow/shrink.
   (keys.json horizon/sky rows for S10 do not reconcile with foot/tops alone - do not re-derive
   the anchors from them; the typed footRef/topMax are the contract.)

## Next session's order (T89 steps 2-4, then T90)

**Step 2 - rewrite the non-S12 path of `src/background.js` around BG2** (keep the S12 hill path
and the `BG`/S12_TREES exports untouched until S12 still reads them; S01/S02 keep s0102bg.js):
- Per shot at build: D = spec.distance; d_i = D*(1+0.05*hash1(i*13+7)); wx_i = d_i*tan(half_i)/
  0.48 (laden: /0.5); h0_i = d_i*(tan(top_i) - tan(footRef*DEG)); kind = t[3]; small =
  (top_i - footRef) < spec.small. Store per-tree {i,x,z,wx,h0,kind,small} in g.userData for the
  per-frame recompose. Instance key must include look AND kind AND geometry variant.
- Per frame in `updateBackground(mod, camera, tf)`: foot = track(spec.foot)(tf), tops =
  track(spec.tops)(tf), camY = camera.position.y, fpx = 640/tan(camera.fov*PI/360) (1280-space
  pixels); k = 1 - tops/(fpx*(tan(topMax)-tan(footRef*DEG))). Group: position (camX, camY +
  D*tan(foot*DEG), camZ) (rotation.y = turn(tf)*DEG - atan2(-e[8], e[10]) as now). Tree instance
  matrices recomposed: scale (wx_i, k*h0_i/2.02, wx_i) at (x, 0, z) - vertical only, never
  sideways (stay measures horizontal).
- Hills at d_h = 1.35*D, SphereGeometry(1, 48, 32), unlit MeshBasicMaterial with vertexColors,
  fog:false, userData.nofill, NOT shadeFilled. ball when half < top: r = d_h*tan(half); scale
  (r, r*k, 0.8*r); centre local y = 0.35*D*tan(foot) + k*h_h - r*k with h_h = d_h*(tan(top)-
  tan(footRef)). dome when half >= top (old proportions): s = d_h*tan(half); sy = (0.35*D*
  tan(foot) + k*h_h)/(0.7*s); position y = -0.3*s*sy, scale (s, s*sy, 0.8*s). (0.35*D*tan(foot)
  is the foot-line height at the hill distance above the group origin, which sits at the foot
  line of distance D.) Vertex colour ONCE at build: normal n = normalize((nx/sx, ny/sy, nz/sz))
  of the unit-sphere normal (group rotation ignored at build - logged); value v = -0.62*n.x +
  0.78*n.y + 0.08*n.z; t = smoothstep(hillFromTo[0], hillFromTo[1], v); colour = mix(
  hillShadeLin, hillLightLin, t).
- Far snow wall: open-ended cylinder radius 1.09*D (CylinderGeometry(1,1,1,64,1,true)),
  MeshBasicMaterial(farSnowLin) side BackSide, fog:false, nofill. Per frame: top local y =
  0.09*D*tan(foot), bottom local y = -0.15*D; scale.y = top-bottom, position.y = (top+bottom)/2.
  Its upper edge is then exactly the foot line at every frame, and it hides the hills' and the
  trimmed ground's lower parts.
- Shade ellipses, one per background tree: flat (rotation.x = -PI/2) plane at local (x, 0.015,
  z), scale (1.12*2*d_i*tan(half_i), 1, 0.05*h0_i), canvas radial-alpha texture (fade to all
  sides), colour #2b242c, material opacity <= 0.8, transparent, depthWrite false, fog:false,
  nofill. Height < 0.8 m so `stay` never tracks them.
- shadeFill(g) on the TREES only (as now); not on wall/hills/ellipses.
- Tree kinds: look "shade" (new, see step 3), look/geometry "laden" (step 3), geometry "small"
  (step 3); everything else the snowy look.

**Step 3 - `src/models/tree.js`:** (a) look `shade` in lookMaterials: same as snowy but fir base
= snowy fir #8d918a x 0.52 (~#494b48), firIn #a6aba2 x 0.52 (~#565a55), snow = snowy snow x 0.78
a little bluer (~#9a9eaa); add "shade" (and "laden") to applyTreeShot's look loop so the per-shot
needle factor scales them; keep fillT/noCut/fillCol as snowy. (b) `small` variant: treeGeometry
4th argument object {rings: 8, lumpW: [0.124, 0.068], ballR: 0.080, noLamps: true}: T = 8 bough
layers instead of 12, pillow radius = lerp(0.062, 0.034, y/2.02) (widths 0.124 bottom to 0.068
top), bauble spheres radius 0.080, no light part. (c) `ladenTreeGeometry(variant)`: tree 2.02
high; six tiers (height above foot, radius): .17 .50 | .36 .46 | .54 .405 | .71 .34 | .86 .275 |
1.00 .215; on every tier broad flat snow pads side by side (half width = tier radius/3, height
0.5-0.75 of their width) out to the branch ends; a fringe of olive needles (#7f8a58, inside dark
#2c3320) hanging below the pads all round; the whole upper half 1.04..2.02 one smooth white
slightly wavy cone, radius 0.1075 at its foot, no needles; ONE red ball; no lamps. Parts: fir =
olive fringe (vertexColors), firIn = #2c3320 inner, snow = pads + cone, bauble = 1 ball, wood =
stub, light = empty (skip empty parts in the instancing loop). Look "laden" with those colours.

**Step 4 - ground trim (`src/scene.js` + `src/main.js`):** new uniforms on groundMat:
uTrim (vec3: inner, outer, amount) and uTrimCol (vec3 linear); hook the code right AFTER
`#include <opaque_fragment>` (linear space, before tonemapping/colorspace):
```
if (uTrim.z > 0.001) {
  float dc = distance(vWPos.xz, cameraPosition.xz);
  float n = 0.65 * ghash(floor(vWPos.xz * 0.35)) + 0.35 * ghash(floor(vWPos.xz * 1.3));
  float edge = mix(uTrim.x, uTrim.y, n);
  if (dc > edge * 1.02) discard;
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uTrimCol, smoothstep(edge * 0.8, edge, dc) * 0.85 * uTrim.z);
}
```
(ghash(vec2) already exists in the fragment preamble). main.js, next to the groundCut line
(~314): if BG2[mod.id]: w = smoothstep over (-foot deg - 0.05)/0.2 clamped; if w > 0.001:
L = 0.97*camY/tan(-foot*DEG); uTrim = (mix(380, min(0.55*L,395), w), mix(390, min(L,395), w), w);
uTrimCol = farSnowLin; else uTrim.z = 0. Shots without a BG2 entry: amount 0. Expose the handles
from buildScene's return. camY = camera.position.y (live, same as background).

**Then verify:** `node tools/film.mjs check` (> out/check-t89.log). Expect movement in backdrop /
skyline / forest / trees / stay / colour - investigate every miss; the Done-when sheets at 3x:
f57 80 118 150 189 222 264 285 327 388 459 463 484 505 522 plus between-frames f97 111 303 330
466 493 (off-sheet frames: re-render stills first, then out/t86-full.py). Hills must read as
separate round domes against the sky, every tree with a visible foot on the snow edge within
12 px of the original's, laden trees recognisable at f484/f522, no sky under hills or trees
between frames, nothing jumping. Then tick T89, then T90 (S02 close-up head), T91, T92, T22.

## Carry-forward gotchas (still apply)

- **s399: src/background-data2.js (BG2) is GENERATED by scripts/gen-background2.mjs; the old
  src/background-data.js (BG) is what src/background.js still reads - regenerate either only
  through its script. The `*Lin` triples in BG2 are the unlit linear colours (T88 inversion);
  never feed the 0-255 picture colours to a material.**
- **s399: the `stay` gate measures HORIZONTAL movement only (hypot of the bbox-bottom x/z, with
  the camera-turn compensated) - a vertical band slide or a vertical stretch can never trip it;
  instance keys are mesh.id + index and stay stable across frames.**
- **s399: fpx in 1280-space = 640/tan(fov/2); keys.json `sky` rows are in 640-space (half);
  keys.json `horizon` is a fraction of the picture height.**
- **s399: the tree/hill band is RIGID and slides with the foot edge (out/t89/s10-band.png); do
  not re-derive footRef/topMax from keys.json rows - they do not reconcile (checked s399).**
- **s398: src/sky-corners.js exports SKY_GRID (9 cube-root triples per key frame), generated by
  scripts/make-sky-grid.mjs. DO NOT run scripts/solve-sky.mjs - it writes the superseded four-
  corner format over it and src/sky.js no longer reads that.**
- **s398: reference/sky.json's nine values are the open-sky FIELD, not the pixels at those
  coordinates. Judge the sky only at points where both pictures show sky - scripts/sky-delta.py
  + out/t88-mask.js is the measuring rig (needs __dbg.renderer).**
- **s398: the film's colour round inverts in closed form**: srgb decode; saturation undo with
  l = lum(c); contrast undo; ACES via the quadratic, clipping at x = 7.2417; /1.1. uR is 0 for
  every frame in S01-S15.
- **s397: paintedDigit tints with `source-atop`, NOT `multiply`**. The digit map is swapped per
  shot in main.js (s15 -> userData.paint, else userData.bevel).
- **s397: the cloth is a DoubleSide vertexColors surface; its curl bends BACKWARD in z so the x
  extent stays 1.81. The cords carry userData.edgeLine AND plainHide. makeBannerPosts is shared
  by every gate; the S15 post-thickness / brass ball / crimson foot live in main.js.**
- **s397: far balls are natural width 1 (SCENERY_W.ball); the dome's .70 x .625 proportions are
  scaled by 1/.70 at build.**
- **s396: compare sheets sample a FIXED SUBSET per shot - S15-1..3 = 488/492/498/501/504/507/
  510/513/516/522/525. A Done-when frame off-sheet needs a single-still stack; out/t86-full.py
  is the full-frame side-by-side judging tool.**
- **s396: judge per frame by original<->remake parity, never by one absolute picture-box number.**
- **s395: the generators carry override tables (T86_POSE/TYPED_POSE/TYPED_CALM in make-t49,
  T86_HANDS/T86_S10 in make-t15m). Any NEW hand-typed row in src/pose.js / src/riderdata.js must
  also go into the matching override table.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4 s; any hard [N,N]
  window at a shot's first frame must be widened. seek() IS async: await it inside eval.**
- **s393: N/30*30 lands on N or N+4e-14 - any hard [N,N] window needs the +-1e-6 epsilon.**
- **s392: the lilac core must be WIDE (v 0.32-0.68) with w 1.6 op 1.0; NO tail fade on trackTexLilac.**
- **s391/s390: trackLinear returns 1 OUTSIDE its key range. The `pose` gate passes with 3 misses
  (S05 126/134, S15 513), cap 6. The `extra` line counts a rendered box >=1% of the screen where
  keys.json has no box.**
- **s389: thingH measured (gift .7363, snowman 1.2335, bauble .8817, stocking .7852, bell .8432,
  wreath 1.0693, beanie .8377, house .7987); scale = H/thingH is exact.**
- **s388: judge a foot/skirt look with MEASURED heights; out/t72/crop2.py (4x) and stacked sheets
  are the judging tools.**
- **s386: before bisecting a shader gate, MEASURE its input in JS first (out/t47-sim/sim.mjs).**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the `#include
  <color_fragment>` NAME with the body expanded.**
- **s382: compare's banner2027 box is NOT the visible-mesh projection; trust compare/check.**
- **s381: a pose/occlusion flag read on a compare sheet (0.625 scale) can be false - verify on a
  full-res still or an eval projection.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string in meshphysical;
  a raw texture2D() on an SRGB-tagged CanvasTexture is hardware-decoded.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping with cmp79.py.**
- **s376: clouds.js scratch regions are BASE = [0,3000,6000] per class; cloud point sizes are
  PIXELS; colours go into the linear scene buffer as-is.**
- **s375: the GLSL in src/scene.js (and clouds.js, furrows.js, bell.js, sky.js) AND any .mjs
  generator lives inside JS strings/templates - a backtick anywhere in a shader or comment
  terminates the template and the page dies (hit again in s399's generator; fixed).**
- **s374: scripts/solve-snow.mjs is FAST - run it as the LAST step of any snow-skin/oval change.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; traverse probes must filter .visible
  along the parent chain and skip Sprites; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; `compare` and `still` take f-PREFIXED
  frames; still writes shots/still/NNNN.jpg.**
- **s365: `alike` cap is 2 misses (wreath 10.3 + beanie 7.4 spend them).**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be
  cropped FULL RES before judging.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; noCut keeps the full albedo; materials that already have emissive
  are SKIPPED; a mapped material's fill colour is frozen at init from the first map.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is
  a miss (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox.**
- **The `trees` gate: dark fir green above the snow per shot must be >= half the original's
  (scan.dark); the `forest` gate: 40 px cells, fir-green agreement >= 0.7, <= 3 shots may miss;
  the firs/pines detectors want lab L < 60 with a < -5 (or L < 46, |a| < 16) - a x0.52 needle
  darkening stays detectable but CHECK S13/S14 after the shade look lands.**
- **The `skyline` gate compares keys.json `sky` columns per key frame (mean <= 7% of the picture
  height per shot, <= 1 shot may miss) - the new foot slide moves the band vertically vs the old
  rigid placement, so expect skyline/forest to move; verify, do not assume.**

## Still open

- **T89** steps 2-4 (see Next session's order), then **T90**, **T91**, **T92**, **T22**.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained.

## Residuals accepted, not tasks

- s398 (T88): cloud puffs in a few places where the original has clear sky (clouds stay as the
  task says); the tree/hill silhouette differences belong to T89.
- s397 (T87): the rider reads a shade bigger/closer/more upright at 497/498/519 (pose family);
  the lit-digit glow at 524/525 a touch wider than the original's tight halo.
- s396: tree rows read bigger/closer at 123 129 189 200 250 252 268 467 469 484 494-496 (T89
  family); S14 far dressing at 467/469/484 and S07 189/200 far slivers; S15 494/495 the receding
  carve rut weaker; S09 268 right arm; S07 200 crouch; S15 503/509 digits a shade wider/brighter.
- s395/s394/s393/s392: S14 far dressing at 472/480/482/485; the f464-467 lines a shade wider/
  softer; fit residuals up to 7 px at non-probe targets; left-edge task points off by design;
  the S07 stocking hidden before 186; the pose gate's 3 misses.
- Earlier families (s380-s365) as in the previous handoffs: beanie alike 7.4, bauble cap,
  snowman box, boot medians, S07 keys dots, S09 far banner, S16 f540 doubled picture, house roof
  tiles, etc.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, the door steps and the ring bank are all
white-on-white; the original's foot there is a terrain drift our flat ground does not reproduce.
Raising the skirt was tried and REVERTED. The small white bumps at the wall EDGES at f454/f455
are the side chain's receding far end; do not "fix" them by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t89/s10-band.png** - the f273/309/327 band stack (rigidity evidence).
- **scripts/sky-delta.py** - T88 done-when rig (needs out/t88-mask.json + stills).
- **out/t86-full.py** - full-frame side-by-side: `python3 out/t86-full.py 497 508 ...`.
- **out/t88-mask.js / out/t88-mask2.js** - the mask evals.
- **out/t86-dips.py**, **out/t86-line.py**, **out/t86-where.py**, **out/t86-fit4.mjs**,
  **out/t86-sbs.py**, **out/t86-proj.mjs**, **out/t84-sits.js**, **out/t84-ray.js**,
  **out/t72/crop2.py**, **out/t79/cmp79.py**, **out/t47-sim/sim.mjs** - as in earlier handoffs.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (window.__dbg has { decorCache, bgCache,
  scene, camera, THREE, film, renderer }; window.__fx the effects handle). seek() is ASYNC.
- `still fN --samples N` (check uses 4), `compare Sxx`, `object <name>`, `check` ~2 min,
  timeout 300, write out/check-*.log. Reference crops: reference/frames/NNN.jpg.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.