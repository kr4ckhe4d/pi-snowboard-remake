# Handoff

## Current state (session 402 end)

**T89 is [~] PARTIAL - the VISUAL clauses are done and looked at (domes, laden, no-jump, gates);
the FOOT clause is split out as T89b with a measured error table and a plan. T93 still open for
S14/S15 heights. Next session: T89 first ([~]), then T89b / T93 in that order.**

What landed this session (commit after this handoff):
- **Foot-clause measurement rig, retired the s401 profile reads.** `out/t89-s401/grid.py` (gridded
  crop, original over remake, y gridlines every 20 px - the judging tool) and `feet3.mjs` (eval
  projection of every bg instance foot, exact: local (t.x,0,t.z) of each instance, projected;
  flat across x because the foot plane is horizontal). `footband.py` and the s401 profile/foot.py
  reads are UNRELIABLE on mixed bands (internal shade, mid-ground bridges) - do not use them.
  CORRECTION to the s401 gotcha: the bg group ORIGIN sits at the camera's XZ, so projecting the
  origin gives infinity; the exact foot is the INSTANCE feet (feet3.mjs) or the foot plane
  height camY + D tan(foot).
- **Foot errors (R minus O, px) on grid parity**: f118 +27, f150 +28, f189 -7, f222 +3, f264 +23,
  f285 +1, f300 +31 (eval-backed), f303 +30, f327 +51, f388 -11, f459 unmeasured, f463 +27,
  f466 +2, f505 +3, f522 -11. My foot plane y (eval): f118 547, f150 498, f189 540, f222 523,
  f264 403, f285 566, f300 478, f327 546, f388 474, f459 360, f463 422, f466 507, f505 621,
  f522 486. The error SWINGS inside a shot (S10 +1 at f285 to +51 at f327) -> per-frame foot-track
  re-typing, not bumps: that is T89b. The s401 bumps (S05 150, S07 189, S11 388, S13 463) verified
  at f189/f388 but MISSED at f150/f463 (their profile reads were frame-dependent).
- **Laden trees finished** (`src/models/tree.js ladenTreeGeometry`): the s401 fringe (rooted
  0.40-0.80 r, el -6..-46 deg, len 0.06-0.105) hid INSIDE the pads - middle tiers showed no olive
  line. Now rooted at tier height (0.30-0.85 r, ry = h - 0..0.05), el -30..-75 deg,
  len 0.10-0.17*(0.55+r): needles emerge below the pad underside. Plus a base pillow (sphere
  0.30x0.14x0.30 at y 0.07, snow part with the pad colour ramp) over the wood stub - at f484 the
  bare stub read as three orange stumps at the foot. f484/f522 crops re-looked: cone + one dense
  pad mass + olive fringe under the cone and at the foot, no stumps; f522 pad stack matches the
  original's slab stack at the same height.
- **Domes verified**: f57 patch means dome-mid R (228,220,218) vs O (220,213,215), sky ~135 both:
  domes stand out from the sky; the "faint" impression was the dome-vs-SNOW edge. hillFromTo
  [0, 0.45] held. No change this session.
- **Sheets looked at this session**: bands/grids at f57 80 97 111 118 150 189 222 264 285 300 303
  327 330 388 459(unread foot zone) 463 466 484 493 505 522. No jump, no sky under hills or
  trees anywhere; laden recognizable at f484/f522; domes separate. Stills re-rendered at samples 8
  after the laden fix: 0484 0493 0522 (and 0080 0097 0111 0118 0222 0264 0285 0303 0327 0330 0459
  0493 0505 before it - all post-footFix).
- `node tools/film.mjs check` **69/69 exit 0** (out/check-t89-s402.log; baseline
  out/check-t89-s401.log same verdicts).

## Next session's order

1. **T89b** (the foot clause; see tasks.md for the Done-when): re-type the foot track per frame per
   shot in `scripts/gen-background2.mjs` (footFix tracks, flat segments over a shot's range or
   per-frame values from the table), regenerate `src/background-data2.js` through the script only.
   Where a foot fix moves tree tops, compensate `tops` over the same range by the same pixels
   (k(f): tan(top) is foot-independent, so pair a footFix bump with a tops bump). Worst first:
   S10 (f285 +1 .. f327 +51 - a per-frame track, not a bump), S04 f118 +27, S05 f150 +28,
   S09 f264 +23, S13 f463 +27 (and measure f459). Verify with grid.py parity (within 12) +
   feet3.mjs, then `check`.
2. **T93** (S14/S15 tree heights + feet at f459/f466/f484 - coupled, foot and tips together).
3. Then T90, T91, T92, T22 in order.

## Carry-forward gotchas (still apply)

- **s402: the foot-clause measurement of record = feet3.mjs (my side, exact) + grid.py parity
  (original side). The s401 profile.py/foot.py reads and out/t89-s401/measure.py's foot detector are
  frame-dependent - retired. The bg group ORIGIN projects to infinity (it sits at the camera XZ).**
- **s402: laden fringe must emerge BELOW the pad underside (rooted at tier height inside the pad
  body, steep down); a base pillow covers the wood stub. The laden "0.215 wide at its foot" is a
  RADIUS (stubby cap).**
- **s401: footFix is a bump/track typed in scripts/gen-background2.mjs (FOOT_FIX), added in
  background.js updateBackground AND in main.js's trim block; footRef stays the json mean so the
  band stays rigid.**
- **s400: BG2's `*Lin` triples are the unlit linear colours (T88 inversion); never feed the 0-255
  picture colours to a material. src/background-data2.js is GENERATED by scripts/gen-background2.mjs
  - regenerate only through the script. The old src/background-data.js (BG) is still imported by
  background.js as the fallback path; S01/S02 keep s0102bg.js.**
- **s400: k(f) for the band stretch MUST include the foot term: k = 1 - (tops/fpx + tan foot -
  tan footRef)/(tan topMax - tan footRef). tan(topMax tree top) = tan topMax - tops/fpx is
  foot-independent, so a foot fix moves every tree's top with its foot - compensate tops when
  fixing a foot without wanting the tops to move.**
- **s400: the small variant's `lumpW` numbers are pillow RADII, not full widths. The laden tree's
  `light` part is empty - skip empty parts in any instancing loop.**
- **s400: the ground trim is verified to touch only y 266-325 at f484; the flat pale foreground in
  S14/S15 is the shot's pre-existing skin look, not a trim fault.**
- **s399: the `stay` gate measures HORIZONTAL movement only - a vertical band slide or stretch can
  never trip it; instance keys are mesh.id + index and stay stable across frames.**
- **s399: fpx in 1280-space = 640/tan(fov/2); keys.json `sky` rows are in 640-space (half);
  keys.json `horizon` is a fraction of the picture height. Shot fovs: S03-S12,S14 = 36, S13 = 34,
  S15 = 40. The horizon gate's tolerance (0.06 of height = 77 px) hides a 1 deg pitch error at
  non-key frames.**
- **s399: the tree/hill band is RIGID and slides with the foot edge; do not re-derive footRef/topMax
  from keys.json rows - they do not reconcile; the typed footRef/topMax are the contract.**
- **s398: src/sky-corners.js exports SKY_GRID (9 cube-root triples per key frame), generated by
  scripts/make-sky-grid.mjs. DO NOT run scripts/solve-sky.mjs.**
- **s398: reference/sky.json's nine values are the open-sky FIELD, not pixels at those coordinates.
  Judge the sky only where both pictures show sky - scripts/sky-delta.py + out/t88-mask.js is the
  measuring rig (needs __dbg.renderer).**
- **s398: the film's colour round inverts in closed form: srgb decode; saturation undo (1.05);
  contrast undo (1.02); ACES quadratic clipping at x = 7.2417; /1.1. uR is 0 for S01-S15.**
- **s397: paintedDigit tints with `source-atop`, NOT `multiply`. The digit map is swapped per shot
  in main.js. The cloth is a DoubleSide vertexColors surface; cords carry userData.edgeLine AND
  plainHide. makeBannerPosts is shared by every gate.**
- **s397: far balls are natural width 1 (SCENERY_W.ball); the dome's .70 x .625 proportions are
  scaled by 1/.70 at build.**
- **s396: compare sheets sample a FIXED SUBSET per shot - an off-sheet Done-when frame needs a
  single-still stack; out/t86-full.py is the full-frame side-by-side judging tool.**
- **s396: judge per frame by original<->remake parity, never by one absolute picture-box number.**
- **s395: the generators carry override tables (T86_POSE/TYPED_POSE/TYPED_CALM in make-t49,
  T86_HANDS/T86_S10 in make-t15m). Any NEW hand-typed row in src/pose.js / src/riderdata.js must
  also go into the matching override table.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4 s; any hard [N,N]
  window at a shot's first frame must be widened. seek() IS async: await it inside eval.**
- **s393: N/30*30 lands on N or N+4e-14 - any hard [N,N] window needs the +-1e-6 epsilon.**
- **s392: the lilac core must be WIDE (v 0.32-0.68) with w 1.6 op 1.0; NO tail fade on
  trackTexLilac.**
- **s391/s390: trackLinear returns 1 OUTSIDE its key range. The `pose` gate passes with 3 misses
  (S05 126/134, S15 513), cap 6. The `extra` line counts a rendered box >=1% of the screen where
  keys.json has no box.**
- **s389: thingH measured (gift .7363, snowman 1.2335, bauble .8817, stocking .7852, bell .8432,
  wreath 1.0693, beanie .8377, house .7987); scale = H/thingH is exact.**
- **s388: judge a foot/skirt look with MEASURED heights; out/t72/crop2.py (4x) and stacked sheets
  are the judging tools.**
- **s386: before bisecting a shader gate, MEASURE its input in JS first (out/t47-sim/sim.mjs).**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the
  `#include <color_fragment>` NAME with the body expanded.**
- **s382: compare's banner2027 box is NOT the visible-mesh projection; trust compare/check.**
- **s381: a pose/occlusion flag read on a compare sheet (0.5 scale) can be false - verify on a
  full-res still or an eval projection.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string in meshphysical;
  a raw texture2D() on an SRGB-tagged CanvasTexture is hardware-decoded.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping with cmp79.py.**
- **s376: clouds.js scratch regions are BASE = [0,3000,6000] per class; cloud point sizes are
  PIXELS; colours go into the linear scene buffer as-is.**
- **s375: the GLSL in src/scene.js (and clouds.js, furrows.js, bell.js, sky.js) AND any .mjs
  generator lives inside JS strings/templates - a backtick anywhere in a shader or comment
  terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST - run it as the LAST step of any snow-skin/oval change.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; traverse probes must filter .visible
  along the parent chain and skip Sprites; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; `compare` and `still` take f-PREFIXED
  frames; still writes shots/still/NNNN.jpg. Reference frames are reference/frames/NNN.jpg with
  THREE digits (057.jpg), stills have four.**
- **s365: `alike` cap is 2 misses (wreath 10.3 + beanie 7.4 spend them).**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be
  cropped FULL RES before judging.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips (MATERIAL userData, read by fillMat); noCut keeps the full albedo;
  materials that already have emissive are SKIPPED; MeshBasicMaterial is never touched; a mapped
  material's fill colour is frozen at init from the first map.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is
  a miss (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox.**
- **The `trees` gate: dark fir green above the snow per shot must be >= half the original's
  (scan.dark); the `forest` gate: 40 px cells, fir-green agreement >= 0.7, <= 3 shots may miss;
  the firs/pines detectors want lab L < 60 with a < -5 (or L < 46, |a| < 16) - the x0.52 shade
  needles stayed detectable (pines S13/S14 unchanged this session).**
- **The `skyline` gate compares keys.json `sky` columns per key frame (mean <= 7% of the picture
  height per shot, <= 1 shot may miss) - passes with the new foot slide (all 14 shots).**

## Still open

- **T89 [~]**: visual clauses done; the foot clause is T89b (table above).
- **T89b**: foot-track re-typing per frame (S10 first: +1..+51 swing), tops compensation, verify
  grid parity <= 12, check 69.
- **T93**: S14/S15 tree top/half + foot re-typing at f459/f466/f484 (heights ~285 vs 215 px, aspect
  2.9 vs 2.15; json broad left-cluster trees 0-5 project off-screen left at x -480..-230).
- **T90, T91, T92, T22** after T89b/T93.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained.

## Residuals accepted, not tasks

- s402: the laden middle-tier olive line is fainter than the original's green slab shadows at 4x
  (the pads read as one mass, which is what the brief asks); f459 foot unmeasured (T89b measures
  it); the dome-vs-SNOW edge is softer than the original's blurred edge (DoF).
- s401: the four footFix bumps are +-4-frame bumps; f466/f459 unclean before (T89b owns them).
- s400 (T89): backdrop 17 -> 18 misses and forest weakest 0.88 -> 0.80 (both within limits).
- s398 (T88): cloud puffs in a few places where the original has clear sky.
- s397 (T87): the rider reads a shade bigger/closer/more upright at 497/498/519; the lit-digit
  glow at 524/525 a touch wider than the original's tight halo.
- s396: tree rows read bigger/closer at 123 129 189 200 250 252 268 467 469 484 494-496 (T89b/T93
  family); S14 far dressing at 467/469/484 and S07 189/200 far slivers; S15 494/495 the receding
  carve rut weaker; S09 268 right arm; S07 200 crouch; S15 503/509 digits a shade wider/brighter;
  the f522 mid-ground balls read bigger and glossier than the original's (S15 dressing family).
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

- **out/t89-s401/**: **grid.py (gridded parity crops - the judging tool)**, **feet3.mjs (my exact
  foot plane per frame; run through `node tools/film.mjs eval "<js>" --t T`)**, stack.py (band/
  full sheets), profile.py/foot.py/measure.py/footband.py (UNRELIABLE foot detectors - retired),
  profiles.txt (stale), the f484/f522/f57/f484-grid sheets.
- **out/t89/**: s10-band.png (rigidity evidence), f484-band.png (pre-fix), f484-orig-small.png,
  tree-compare.png (f300 crisp vs f484 streaky), f484-nosmall-crop.png.
- **scripts/sky-delta.py** - T88 done-when rig. **out/t86-full.py** - full-frame side-by-side.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (window.__dbg has { decorCache, bgCache,
  scene, camera, THREE, film, renderer, uTrim, uTrimCol }; window.__fx the effects handle).
  seek() is ASYNC; await it. The bg group's per-frame handles live in bgCache.get(id).userData
  ({bg2:{D,footRefT,topMaxT,farSnowLin}, foot, tops, turn, footFix, ims, hills2, wall}); D ~ 90 in
  S10. To find the current bg group: scene.traverse for userData.foot && userData.bg2 && visible.
- `still fN --samples N` (check uses 4), `compare Sxx`, `object <name>`, `check` ~2 min,
  timeout 300, write out/check-*.log. Reference crops: reference/frames/NNN.jpg.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.