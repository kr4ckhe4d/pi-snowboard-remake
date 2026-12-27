# Handoff

## Current state (session 400 end)

**T89 is [~] PARTIAL - steps 2-4 IMPLEMENTED, check 69/69 exit 0, but the Done-when sheets have
NOT been looked at and three visual faults are open.**

What landed this session (commit 84c8a08):
- `scripts/gen-background2.mjs`: fixed - the trees' 4th entry (kind string) was formatted with
  `num()` and came out `NaN`; now quoted. `src/background-data2.js` regenerated (worst colour
  round-trip 0; S13 1 shade, S14 6 shade + 5 laden, S15 10 laden).
- `src/models/tree.js`: (a) look `shade` (fir #494b48, firIn #565a55, snow #9a9eaa, fill handles
  as snowy); (b) look `laden` + `ladenTreeGeometry(variant)` (six tiers of eight flat snow pads
  with olive needle fringe, dark inside cone, one wavy white cone 1.04-2.02, ONE red ball,
  `light` part EMPTY - the instancing loop skips empty parts); (c) the `small` variant through
  treeGeometry's 4th argument `{rings: 8, lumpW, ballR: 0.080, noLamps: true}` - **lumpW is read
  as the pillow RADIUS** (full widths gave sparse streaks, see decisions s400); (d) `applyTreeShot`
  scales `shade` and `laden` too.
- `src/background.js`: the non-S12 path is rebuilt on BG2 (`build2`): per-tree {i,x,z,wx,h0,
  small,look} with wx = d tan(half)/0.48 (laden /0.5), h0 = d (tan top - tan footRef); instance
  key look|small|variant; per frame the group sits at (camX, camY + D tan foot, camZ), turns as
  before, tree matrices recompose scale (wx, k h0/2.02, wx) - vertical only; hills are
  SphereGeometry(1,48,32) unlit vertex-coloured balls (half < top) or domes, placed by
  base = 0.35 D tan foot and k; the far-snow wall (open cylinder r = 1.09 D, BackSide, fog:false,
  top local y = 0.09 D tan foot); one shade ellipse per tree (flat plane, radial-alpha canvas,
  #2b242c, opacity 0.8, depthWrite false). The OLD BG path stays as a fallback for shots BG2 does
  not cover (none today) and S12's hill path is untouched. **k includes the foot term**:
  k = 1 - (tops/fpx + tan foot - tan footRef)/(tan topMax - tan footRef), fpx = 640/tan(fov/2)
  (decisions s400 - the s399 formula without the foot term contradicted the rigidity evidence).
- `src/scene.js` + `src/main.js`: the ground trim - uniforms `uTrim` (inner, outer, amount) and
  `uTrimCol` (linear far snow) on groundMat, code hooked right after `#include <opaque_fragment>`
  (discard beyond edge*1.02, fade to uTrimCol across smoothstep(edge*0.8, edge)); main.js writes
  them after `updateBackground` from the bg group's own foot track: w = smoothstep((-foot-0.05)/
  0.2), L = 0.97 camY / tan(-foot), uTrim = (mix(380, min(0.55 L,395), w), mix(390, min(L,395),
  w), w); amount 0 for shots without a BG2 entry. `uTrim`/`uTrimCol` are on `window.__dbg`.
- `node tools/film.mjs check` 69/69 exit 0 (out/check-t89-s400.log; baseline out/check-t89-s400-
  base.log): same PASS/MISS verdicts; backdrop 17 -> 18 misses, forest weakest 0.88 -> 0.80,
  pines unchanged (S12/S15 as before).

## Next session's order (finish T89)

1. **Look at the Done-when sheets** (the task's list): stills at f57 80 118 150 189 222 264 285
   327 388 459 463 484 505 522 plus between-frames f97 111 303 330 466 493 (re-render the stills
   first - `still fN --samples 8` - then stack crops against reference/frames/NNN.jpg as in
   out/t89/f484-band.png; compare Sxx sheets at 3x for the gates' own view). Verify: hills read
   as separate round domes against the sky; every tree's foot on the snow edge within 12 px of
   the original's; laden trees recognisable at f484/f522; no sky under hills or trees between
   frames; nothing jumps.
2. **Three open visual faults** (seen this session, not yet chased):
   - f484: my background trees read TALLER and THINNER than the original's (my measurement:
     ~285 px tall vs the original's ~215 px for the big left tree, out/t89/f484-band.png) although
     forest/skyline/trees pass. Check on the sheets whether the tree IDENTITY (which data entry
     lands where) or the anchors (footRef/topMax/k) are at fault before touching anything - the
     gates pass, so a change here must not move them.
   - f484/f522 laden trees: my pads read as floating white discs with gaps; the original is a
     denser white mass with olive tier edges (out/t89/f484-band.png bottom right). Candidates:
     more/wider pads, fringe needles longer or rooted higher, pads overlapping more.
   - f484 band shows vertical smears/streaks on the trees that f300 does not (out/t89/
     tree-compare.png right vs left; present even with small:false, out/t89-f484-nosmall.jpg).
     Suspects: needle tufts/curtain strips aliasing at that scale, or the sprig texture's
     alphaTest. f300 (S10) is crisp - diff the two shots' fog/lens/instance scales first.
   - f57: the ball hill behind the banner is present but low-contrast against the sky; the
     original's dome is clearly brighter than the sky with a crisp edge (out/t89 - compare
     reference/frames/057.jpg). Check the hill vertex shading range (hillFromTo) and whether the
     dome's lit side actually reaches hillLight.
3. If all of the above holds: tick T89 in .ai/tasks.md, then T90 (S02 close-up head), T91, T92,
   T22 in that order.

## Carry-forward gotchas (still apply)

- **s400: BG2's `*Lin` triples are the unlit linear colours (T88 inversion); never feed the 0-255
  picture colours to a material. src/background-data2.js is GENERATED by scripts/gen-background2.mjs
  (kind strings now quoted) - regenerate only through the script. The old src/background-data.js
  (BG) is still imported by background.js as the fallback path; S01/S02 keep s0102bg.js.**
- **s400: k(f) for the band stretch MUST include the foot term (decisions s400): k =
  1 - (tops/fpx + tan foot - tan footRef)/(tan topMax - tan footRef). The s399 formula without it
  stretches the band +-14% across S10 f273-327, contradicting the rigidity evidence.**
- **s400: the small variant's `lumpW` numbers are pillow RADII, not full widths (full widths gave
  sparse vertical streaks). The laden tree's `light` part is empty - skip empty parts in any
  instancing loop.**
- **s400: the ground trim is verified to touch only y 266-325 at f484 (a bisect pair in out/):
  the flat pale foreground in S14/S15 is the shot's pre-existing skin look, not a trim fault.**
- **s399: the `stay` gate measures HORIZONTAL movement only - a vertical band slide or stretch can
  never trip it; instance keys are mesh.id + index and stay stable across frames.**
- **s399: fpx in 1280-space = 640/tan(fov/2); keys.json `sky` rows are in 640-space (half);
  keys.json `horizon` is a fraction of the picture height. Shot fovs: S03-S12,S14 = 36, S13 = 34,
  S15 = 40.**
- **s399: the tree/hill band is RIGID and slides with the foot edge (out/t89/s10-band.png); do
  not re-derive footRef/topMax from keys.json rows - they do not reconcile; the typed
  footRef/topMax are the contract.**
- **s398: src/sky-corners.js exports SKY_GRID (9 cube-root triples per key frame), generated by
  scripts/make-sky-grid.mjs. DO NOT run scripts/solve-sky.mjs.**
- **s398: reference/sky.json's nine values are the open-sky FIELD, not pixels at those
  coordinates. Judge the sky only where both pictures show sky - scripts/sky-delta.py +
  out/t88-mask.js is the measuring rig (needs __dbg.renderer).**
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

- **T89** Done-when sheets + the three visual faults above (see Next session's order).
- **T90** (S02 close-up head), **T91**, **T92**, **T22** after T89.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained.

## Residuals accepted, not tasks

- s400 (T89): backdrop 17 -> 18 misses and forest weakest 0.88 -> 0.80 (both within limits);
  the f57 dome's low contrast against the sky is listed as an open fault above, not accepted.
- s398 (T88): cloud puffs in a few places where the original has clear sky; the tree/hill
  silhouettes belong to T89.
- s397 (T87): the rider reads a shade bigger/closer/more upright at 497/498/519; the lit-digit
  glow at 524/525 a touch wider than the original's tight halo.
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

- **out/t89/**: s10-band.png (rigidity evidence), f484-band.png (original over remake band),
  f484-orig-small.png (3x crop of the original's small trees), tree-compare.png (f300 crisp vs
  f484 streaky), f484-nosmall-crop.png; out/t89-f484-notrim.jpg / -trim.jpg / -nosmall.jpg (the
  bisect renders).
- **scripts/sky-delta.py** - T88 done-when rig (needs out/t88-mask.json + stills).
- **out/t86-full.py** - full-frame side-by-side: `python3 out/t86-full.py 497 508 ...`.
- **out/t88-mask.js / out/t88-mask2.js** - the mask evals.
- **out/t86-dips.py**, **out/t86-line.py**, **out/t86-where.py**, **out/t86-fit4.mjs**,
  **out/t86-sbs.py**, **out/t86-proj.mjs**, **out/t84-sits.js**, **out/t84-ray.js**,
  **out/t72/crop2.py**, **out/t79/cmp79.py**, **out/t47-sim/sim.mjs** - as in earlier handoffs.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (window.__dbg has { decorCache, bgCache,
  scene, camera, THREE, film, renderer, uTrim, uTrimCol }; window.__fx the effects handle).
  seek() is ASYNC. The bg group's per-frame handles live in bgCache.get(id).userData
  ({bg2:{D,footRefT,topMaxT,farSnowLin}, foot, tops, turn, ims, hills2, wall}).
- `still fN --samples N` (check uses 4), `compare Sxx`, `object <name>`, `check` ~2 min,
  timeout 300, write out/check-*.log. Reference crops: reference/frames/NNN.jpg.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.