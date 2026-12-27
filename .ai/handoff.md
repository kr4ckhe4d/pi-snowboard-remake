# Handoff

## Current state (session 407 end)

**T90 is [~]. Step 1 (S02 data) done in s405. Step 2 (wiring) DONE in s407 and committed: head2.js
is imported by capybara.js, added under `head` (hidden), swapped per frame by applyShot in main.js
(headIn/h2group visible flags, headVariant, userData.goggles/face/neckBall re-point, glint.visible,
cHeadOld/cHeadNew + vertsOld/vertsNew ancestor-aware caches in makeCapybara, neck ball per variant
in updateNeckTube, tall = tf < 32), fx.glint deleted from s02.js. Three head2 geometry bugs fixed
(pane bin fan -> sorted-angle interpolation; hood lining sliver -> variable lining radius
RlIn 0.140 -> Rl 0.161; shell rotation back to the s406 s*PI/2). check 69/69 (out/check-t90-wire.log).
compare S02: head place 0.5-1.6% off (tolerance 2.5) but head size x1.05-1.10 and the glint core
7-11 px LEFT / 4-16 px HIGH of the original. The film RENDERS the new head in 32-49; the Done-when
sheet verification and two fixes are left (order below).**

What the wiring consists of (do not rebuild, only extend):
- capybara.js: `import { makeHead2 } from "./head2.js";` in makeCapybara after faceMark:
  `const h2 = makeHead2(); head.add(h2.group); h2.group.visible = false;` + the userData pointers
  (headIn, h2group, gogglesOld/New, faceOld/New, glint, neckBallNew/Old, headVariant "old");
  after HEAD_LIFT: `neckBallOld.center.y = 0.005 + HEAD_LIFT`, then toggle visibility and compute
  `root.userData.cHeadNew/vertsNew` (h2 visible) and `cHeadOld/vertsOld` (headIn visible), restore.
- `headVerts(head, key)` replaces the old headVertexCache: ancestor-aware walk (vis flag down the
  parent chain), cached under vertsOld/vertsNew; `headVertexCache(rider, variant)` picks the key;
  `headBoxScreen` picks by `rider.head.userData.headVariant`; `centreLocal` is ancestor-aware too;
  `riderCentres` picks cHeadOld/cHeadNew by variant and refreshes ud.cHead + ud.torso on a flip.
- updateNeckTube reads `head.userData.neckBall` (default neckBallOld); upper ring radius
  `nb.radius - 0.004`, flap `nb.radius - 0.025`.
- main.js applyShot: `const tall = tf < 32;`; at `const hu = rider.head.userData;` the h2on block
  (`tf >= 32 - 1e-6 && tf <= 49 + 1e-6`): flags, variant, goggles/face/neckBall re-point,
  `hu.glint.visible = h2on`. The pose block's Dh line still carries `* (h2on ? 1 / 0.952 : 1)` -
  PROVED A NO-OP (below), delete it when you apply the real scale.
- s02.js: `fx: { groove: ... }` only (the effects star sprite stays hidden; starTex still used by
  the snow spark).

## Next session's order (T90 remainder; head2.js exists, the sheets below are its first look)

1. **headScale .952 the way that works**: in makeCapybara right after `const h2 = makeHead2();` add
   `h2.group.scale.setScalar(0.952); h2.neckBall.center.multiplyScalar(0.952); h2.neckBall.radius *= 0.952;`
   (the caches are computed later in the function and read matrixWorld, so the scaled box middle
   stays on the pose point). In main.js revert the Dh line to `const Db = (S * FP) / ps[5],
   Dh = (S * FP) / ps[2];` - unifyRider slides the head middle to the ray point nearest the boots
   and that point is invariant along the ray (measured f40: headDepth 4.606 = PDepth 4.597, Dh
   formula 10.8), so Dh cannot carry any scale (s407 decisions). Expect head size x1.05-1.10 ->
   ~x1.00-1.05 on compare.
2. **glint place**: re-measure the core centroids (recipe below) after the 0.952 scale; the scale
   moves the glint toward the head centre = worse left, so expect to tune GLINT.place in head2.js
   (project GLINT.place with the head matrix via eval, solve the head-space offset that lands the
   core on the original centroid at f34/f42/f48; tolerance 8 px).
3. **far-side ring sliver**: at f40 my remake shows a cyan ring sliver at (340-350, 290-320) where
   the original has muzzle/face pixels ((340,320)=(160,99,80)); the far (+x) headphone ring peeks
   past the right silhouette. Judge on the full frame after step 1; if unacceptable pull the whole
   headphone assembly inwards ~0.008 (HEADPH.middle[0] toward 0) and re-check the near cup.
4. **face/muzzle/band/eye pass on the 3x sheets** (out/t90-head.py F F F...): current reads vs
   out/t90-ref-039.png - my face shading is flatter (original brighter top-right, soft shadow at
   the left rim), my muzzle sits a shade narrower/inside the face edge (original's muzzle right edge
   is flush with the face right edge), the clear band ribbon between cup and rim reads as a small
   tab instead of a wide strap, the eye dash reads lighter/smaller than the original's dark dash.
   Fix the biggest first, re-sheet, stop when the sheet reads alike.
5. **Done-when verification**: `still f32 f34 f36 f39 f42 f45 f48 f49 --samples 48` +
   `python3 out/t90-head.py 32 34 36 39 42 45 48 49` (3x head crops, original left); whole-figure
   compare S02; f31/f50/f57/f123/f250 stills look as before (old head, tall boots at 31, short
   boots gone from 50 on); `node tools/film.mjs check` 69/69 into out/check-t90-head.log. Then tick
   T90 [x] and move to T91.

## Carry-forward gotchas (still apply)

- **s407: Dh is a no-op for the head (unifyRider's ray slide); never use it for a head scale. The
  headScale .952 goes on h2.group.scale at BUILD time, before cHeadNew/vertsNew/neckBallNew.**
- **s407: the 3x LANCZOS sheets LIE about small parts: the "dark headphone cup" was actually the
  grey disc (pixel (169,171,184) at its projected centre). Probe pixels with PIL at eval-projected
  coordinates before rebuilding a part.**
- **s407: glint core centroid recipe: pure-white pixels (r>250,g>250,b>240) in x 250-450, y 80-420
  of reference/frames/NNN.jpg vs shots/still/NNNN.jpg, centroid of the cluster. Originals: f34
  (343,249), f40 (346,219), f42 (344,215), f48 (342,175).**
- **s406: head2 paint is a ShaderMaterial - shadefill.js skips it (only isMeshStandard/Physical),
  lamps/fog never touch it. The tool's colour-swap gates (tools/film.mjs ~326/336) exchange
  mesh.material for a moment and restore: never assign a material per picture in applyShot; only
  visibility flags and userData pointers change per frame.**
- **s405: the tool's head-box walk (MEASURE) skips any node with visible=false (groups included);
  capybara.js centreLocal/headVerts are ancestor-aware now - keep them so, or the hidden variant
  leaks into the pin and the aim cache.**
- **s405: T90 data lives in generator override tables (T90_POSE/T90_CALM in make-t49-data.mjs,
  T90_HANDS in make-t15m-data.mjs) + one hand row in hemtrack.js; regenerate, never hand-edit
  src/pose.js / src/riderdata.js / the CALM block of headcalm.js.**
- **s404: k(f) separates the knobs - foot keys move the foot line only, tops keys scale heights only
  (k = 1 - (tops/fpx + tan foot - footRefT)/(topMaxT - footRefT)). Per-shot track/tree overrides live
  in scripts/gen-background2.mjs (FOOT_KEYS_FIX/TOPS_FIX/TREE_TOP_FIX/FOOT_FIX/HILL_FROMTO_FIX);
  reference/background2.json is READ-ONLY. footRef/topMax are recomputed from the overridden tracks
  by the generator - never hand-edit src/background-data2.js.**
- **s404: read original tree heights tip-to-PILLOW-BOTTOM (+~9 px over a leaf-bottom read); at f505/
  f522 the 2027 banner hides the tops in both pictures - judge S15 by visible mass + foot.**
- **s404: out/t93/probe.mjs is the per-tree instrument (foot/top/width per instance, vis flag);
  sweep.mjs/feet3.mjs give the foot mean (measurement of record for the foot clause).**
- **s403: the foot clause is FOOT-ONLY (no tops compensation) for S04/S06/S09/S10/S11; the s403
  grid.py crops are confounded by foreground decor trees; the eval rig + the s402 O table is the
  record of the foot, not a grid visual.**
- **s402: laden fringe must emerge BELOW the pad underside (rooted at tier height inside the pad
  body, steep down); a base pillow covers the wood stub. The laden "0.215 wide at its foot" is a
  RADIUS (stubby cap).**
- **s401: footFix is a bump/track typed in scripts/gen-background2.mjs (FOOT_FIX), added in
  background.js updateBackground AND in main.js's trim block; footRef stays the json mean so the
  band stays rigid. NOTE a footFix track is clamped outside its keys - keep 0 keys at the shot edges
  or the whole shot gets the bump.**
- **s400: BG2's `*Lin` triples are the unlit linear colours (T88 inversion); never feed the 0-255
  picture colours to a material. The old src/background-data.js (BG) is still imported by
  background.js as the fallback path; S01/S02 keep s0102bg.js.**
- **s400: k(f) for the band stretch MUST include the foot term: k = 1 - (tops/fpx + tan foot -
  tan footRef)/(tan topMax - tan footRef). tan(topMax tree top) = tan topMax - tops/fpx is
  foot-independent, so a foot fix moves every tree's foot but NOT the tallest top.**
- **s400: the small variant's `lumpW` numbers are pillow RADII, not full widths. The laden tree's
  `light` part is empty - skip empty parts in any instancing loop.**
- **s400: the ground trim is verified to touch only y 266-325 at f484; the flat pale foreground in
  S14/S15 is the shot's pre-existing skin look, not a trim fault.**
- **s399: the `stay` gate measures HORIZONTAL movement only - a vertical band slide or stretch can
  never trip it; instance keys are mesh.id + index and stay stable across frames.**
- **s399: fpx in 1280-space = 640/tan(fov/2); keys.json `sky` rows are in 640-space (half);
  keys.json `horizon` is a fraction of the picture height. Shot fovs: S03-S12,S14 = 36, S13 = 34,
  S15 = 40 (S02 = 30). The horizon gate's tolerance (0.06 of height = 77 px) hides a 1 deg pitch
  error at non-key frames. The picture is 720 wide x 1280 tall (portrait).**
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
  single-still stack; out/t86-full.py is the full-frame side-by-side judging tool, out/t90-head.py
  the 3x head-crop one.**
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
- **s375: the GLSL in src/scene.js (and clouds.js, furrows.js, bell.js, sky.js, head2.js) AND any
  .mjs generator lives inside JS strings/templates - a backtick anywhere in a shader or comment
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
  needles stayed detectable (pines S13/S14 unchanged).**
- **The `skyline` gate compares keys.json `sky` columns per key frame (mean <= 7% of the picture
  height per shot, <= 1 shot may miss) - passes with the S14 re-type (all 14 shots).**

## Still open

- **T90** (next, [~]): the remainder above (0.952 group scale + Dh delete, glint tune, far-ring
  sliver, face/muzzle/band/eye sheet pass, Done-when verification + final check).
- **T91, T92** after it, then **T22**.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained.

## Residuals accepted, not tasks

- s407: head size x1.05-1.10 and glint 7-11 px off pending the 0.952 scale + place tune; the
  far-side headphone ring sliver at f40 (340-350, 290-320); face shading flatter than the
  original's, muzzle a shade narrow/inside the face edge, band ribbon reads as a tab, eye dash
  lighter than the original's (all on the s407 3x sheet, order step 4).
- s406: head2.js was written blind; the pane fan / lining sliver / cup rotation were its first-
  render faults and are fixed (s407); anything left in head2 is unverified until step 4-5.
- s405: the S02 data is typed but was first rendered with head2 only in s407.
- s404: f484 cluster x-offset (~60-80 px left), dome placement vs the original's mid-band trees,
  the missing right-edge foreground snow tree, spikier pillows than the original's (tree model);
  f466 middle trees read ~20-30% tall on a leaf-bottom read but match at f470 and f483 (the read
  itself is the unreliable part); S14 tops ramp 481->484 verified at f483 only.
- s403: f459 foot left at the json foot (~+6 on a grid read, within 12, never cleanly measured);
  the grid.py foot crops are confounded by foreground decor trees so a visual grid pass cannot
  re-confirm the band foot (the eval rig is the record).
- s402: the laden middle-tier olive line is fainter than the original's green slab shadows at 4x
  (the pads read as one mass, which is what the brief asks); the dome-vs-SNOW edge is softer than
  the original's blurred edge (DoF).
- s401: the four footFix bumps are +-4-frame bumps.
- s400 (T89): backdrop 17 -> 18 misses and forest weakest 0.88 -> 0.80 (both within limits).
- s398 (T88): cloud puffs in a few places where the original has clear sky.
- s397 (T87): the rider reads a shade bigger/closer/more upright at 497/498/519; the lit-digit
  glow at 524/525 a touch wider than the original's tight halo.
- s396: tree rows read bigger/closer at 123 129 189 200 250 252 268 494-496; S14 far dressing at
  467/469 and S07 189/200 far slivers; S15 494/495 the receding carve rut weaker; S09 268 right
  arm; S07 200 crouch; S15 503/509 digits a shade wider/brighter; the f522 mid-ground balls read
  bigger and glossier than the original's.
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

- **out/t90-head.py** - the 3x head-crop side-by-side (x 40-400, y 60-420): `python3 out/t90-head.py
  34 40 ...` -> out/t90-headNNN.png (left original, right remake). out/t90-ref-032/039/049.png:
  the original head crops at 2x.
- **out/t90-head.json / out/t90-colours.json / out/t90-scene2.json**: the start.json parts dumped
  for transcription (s406). out/t90-pose-row.txt / out/t90-hands-row.txt: the formatted S02 rows.
- **out/check-t90-base.log / out/check-t90-wire.log**: 69/69 at the s407 session start and after
  the wiring (the two record runs of this task).
- **out/t93/probe.mjs**: per-tree bg instance projection at 459/463/466/484/505/522 via
  `node tools/film.mjs eval "$(cat out/t93/probe.mjs)" --t 15.0`; probe-base/probe-fix jsons.
- **out/t89-s401/**: sweep.mjs (foot mean, the foot-clause record), feet3.mjs, stack.py, grid.py
  (CONFOUNDED at the foot), probe-top.mjs; **out/t89/**: s10-band.png, tree-compare.png, f484 crops.
- **scripts/sky-delta.py** - T88 rig. **out/t86-full.py** - full-frame side-by-side.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (window.__dbg has { decorCache, bgCache,
  scene, camera, THREE, film, renderer, uTrim, uTrimCol }; window.__fx the effects handle).
  seek() is ASYNC; await it. __film.objects has head/body/board/bootL/bootR + the 10 things; the
  rider root is head.parent.parent (userData.cHead/cHeadOld/cHeadNew/lean/tuck live there). To find
  the current bg group: scene.traverse for userData.foot && userData.bg2 && visible. An eval script
  passed as `"$(cat file)"` must avoid backticks and bare `$` (bash); the tool wraps it as
  `(async () => (expr))()`.
- `still fN --samples N` (check uses 4), `compare Sxx`, `object <name>`, `check` ~2 min,
  timeout 300, write out/check-*.log. Reference crops: reference/frames/NNN.jpg.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames NOT in git.