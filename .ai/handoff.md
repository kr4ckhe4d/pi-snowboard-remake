# Handoff

## Current state (session 410 end)

**T90b is [~] PARTIAL, one step from done. This session (s410) fixed the two visible far-side
artifacts and the size line, and re-aimed three paints, all verified by compare S02 and PIL probes
but NOT yet by a full `check` and NOT yet by re-looked 3x sheets (the sheets on disk, out/t90-head*.png,
predate the hood/disc/ring/goggle-rim batch; the stills shots/still/00NN.jpg are fresh).**

What changed in src/models/head2.js this session (all committed 1460c41):
- The far (+x) ear and far cup are NOT BUILT any more: both loops in makeHead2 are now
  `for (const s of [-1])`. The original never shows them in frames 32-49 (f32/f40 had a brown ear
  blob over the hood edge against tan/sky; f49 had a grey cup sliver right of the muzzle). The old
  code accidentally paired each side's shell lathe with the OTHER side's disc/ring (shell used
  `s*HEADPH.middle[0]` with middle[0] already signed -0.15, disc/ring `s*(abs+out)`); with one
  iteration left the signs had to agree: shell now `-s * middle[0]` with `rotation.z = -s*PI/2`
  (the near cup = -0.15, +PI/2, exactly the old s=+1 pairing), disc/ring lines unchanged.
- Head vertex box (what compare's size reads): f32 x1.05, f39 x1.00, f49 x1.04 - inside the
  Done-when band x0.97-1.05 (was x1.06/1.01/1.06). place 1.2/0.6/0.5% (tol 2.5). f49 right edge
  346 = the original's 346. The remaining f32 x1.05 is the hood ball's HIDDEN bottom below the
  collar counted by the vertex box (the OLD head measures x1.14 against its own silhouette at f31,
  so this over-count is inherent); a constant local-y trim cannot be hidden at every frame 32-49
  (collar contact ~30 px lower at f39), so no trim was made - accepted if check holds.
- Muzzle: lightFrom [0.1,0.8,0.4] -> [0.5,0.62,0.45] (the old direction saturated the whole muzzle
  to the light tone: f40 y=293 read (125-127,70-72,67-69) vs the author's (111-119,56-65,53-61);
  now (120-126,65-71,62-68) with the left/centre inside ~+6). Bar bright 0.56 -> 0.65 plus a new
  `edge: 0.7` thin dark ring (wBe from the rbox distance dB): the bar rendered a dark slot
  (87,39,35) vs the original's (100,49,52); now (95,47,43). Stem NOT moved (author: do not move
  muzzle/T) - it still sits ~+10-12 px right of the author's stem-dark at x320 (ours at x330).
- Hood (author's T90b item 3, warm periwinkle + warm rim top-right): lightFrom [-0.35,0.9,-0.1] ->
  [0.45,0.8,0.4], light [50,53,128] -> [46,48,110], edge [88,58,112] -> [104,64,96]. Shadow side
  still matches the author's s409 points ((80,260) (32,35,88) vs (40,43,88); (140,380) (29,24,80)
  vs (31,26,80)). The warm rim at (300,160)/(320,200) still does not land: our hood silhouette sits
  ~10 px inside the original's top-right there (shape residual, not paint).
- Ring disc light [168,160,178] -> [156,150,168]: renders (157,150,168) vs the original's
  (160,158,172). Ring boost 1.4 -> 1.2. Goggle rim paintMat boost 1.25 (thin line -> soft bloomed
  band like the original). THESE THREE + the hood batch are probe-verified only, no sheet, no check.

## Next session's order (T90b finish)

1. `node tools/film.mjs check > out/check-t90b-final.log 2>&1; tail -3` FIRST (about 75-120 s,
   foreground, timeout 240). Expect 69/69; the head box changed so watch the size/joined/posture
   lines and S02's colour line. Any line that passed at s409 (69/69, out/check-t90b-s409.log)
   failing now = your bug.
2. `node tools/film.mjs still f32 f34 f40 f42 f48 f49 --samples 8` then
   `python3 out/t90-head.py 32 34 40 42 48 49` and LOOK at the sheets: hood warmth + top-right rim,
   goggle rim bloom (boost 1.25 - if the rim now reads as a fat white loop, drop to 1.1), disc/ring
   tone, muzzle tone and the T bar, no far-ear blob / far-cup sliver anywhere, nothing new broken.
   Judge by eyes + the author's pixels, not by one frame.
3. Re-render f31 f50 f57 f123 f250 stills and confirm they are untouched (head2 draws only in
   32-49; the far-side removal cannot touch them, but confirm).
4. If sheets read alike and check is 69/69: tick T90b [x] with a NOTE, log the residuals below in
   the handoff's Residuals, commit, task_complete done. Otherwise fix the biggest sheet difference
   (paint only - see gotchas) and repeat 2-4.

## Residuals to carry (s410, do not chase without new author words)

- Stem groove ~+10-12 px right of the author's f40 y=293 stem-dark (author: do not move muzzle/T);
  the bright outline the author wants at x344 lands ~4 px right of ours (our muzzle silhouette
  ~8 px larger in every direction than the original's, table values, do not move).
- Face left rim at y=293 x150-170: our hood covers what the original shows as face (hood opening
  edge / face egg left, a few px); the face gradient x176-246 matches within ~4.
- Hood top-right silhouette ~10 px inside the original (warm rim at (300,160)/(320,200) does not
  land) and hood top ~5 px higher at x200 (box top f32 161 vs 166).
- f32 head y+16 px: the author's origin targets are right (s409), keep.
- Ring band reads a touch larger/thicker than the original's (spec radii 0.0408/0.0025 kept).
- The glint core is smaller than the original's (pure-white pixels 35-61 vs 64-95), centroid <=6 px.

## Carry-forward gotchas (still apply)

- **s410: the headphone shell position sign trap: HEADPH.middle[0] is SIGNED (-0.15); with a single
  near cup the shell must use -s*middle[0] + rotation -s*PI/2 while disc/ring use s*(abs+out);
  the old two-iteration loop hid the mismatch by pairing cross sides.**
- **s410: the head vertex box counts the hood ball's hidden bottom below the collar (old head
  x1.14 at f31); do not trim the hood skin to fix compare's size - a constant local-y cut is
  visible at f39 where the collar contact is ~30 px lower.**
- **s409: the pose rows place cHeadOld; riderCentres must keep using cHeadOld for the new head too
  (place AND torso). out/t90b-origin.js projects the head origin; targets f32 (209.7,305.9)
  f36 (222.3,289.6) f40 (214,276) f44 (207,253.2) f48 (194,228).**
- **s409: the author's wanted pixels at f40 y=293: face x164 (125,68,61) 176 (142,83,75)
  188 (148,89,81) 200 (150,92,81) 224 (155,97,85); muzzle x260 (116,61,58) 284 (118,65,59)
  320 (101,50,46); bright outline x344 (243,220,211); inside eye dash (84,60,68); ring disc
  (153,151,165). Hood: f40 (82,310)=(40,35,90) (116,350)=(33,30,83) (168,373)=(29,24,80).**
- **s409: do not "fix" the head by moving muzzle/T/eye/headphones or the near cup - the hood colour
  on the shadow side is right as measured; paint direction/tone is the only free lever.**
- **s408: the glint place solve must use per-frame min-norm deltas averaged over f34/42/48, NOT a
  global 4-frame lstsq. out/t90-glint.py measures the pure-white core centroids (orig f34
  (342.7,248.8), f40 (346.2,219.2), f42 (344.4,214.9), f48 (342.5,174.8)); out/t90b-glintprobe.txt
  holds the s409 axis-eps projections.**
- **s407: the 3x LANCZOS sheets LIE about small parts: probe pixels with PIL at eval-projected
  coordinates before rebuilding a part.**
- **s406: head2 paint is a ShaderMaterial - shadefill.js skips it. The tool's colour-swap gates
  exchange mesh.material for a moment and restore: never assign a material per picture in
  applyShot; only visibility flags and userData pointers change per frame.**
- **s405: the tool's head-box walk (MEASURE) skips any node with visible=false; capybara.js
  centreLocal/headVerts are ancestor-aware - keep them so. The tool's drawn() filter keeps
  transparent meshes with opacity >= 0.1 (the 0.24 pane and the 0.999 eye dash both count).**
- **s405: T90 data lives in generator override tables (T90_POSE/T90_CALM in make-t49-data.mjs,
  T90_HANDS in make-t15m-data.mjs) + one hand row in hemtrack.js; regenerate, never hand-edit
  src/pose.js / src/riderdata.js / the CALM block of headcalm.js.**
- **s404: k(f) separates the knobs - foot keys move the foot line only, tops keys scale heights
  only. Per-shot track/tree overrides live in scripts/gen-background2.mjs; reference/background2.json
  is READ-ONLY. footRef/topMax are recomputed by the generator - never hand-edit
  src/background-data2.js.**
- **s404: read original tree heights tip-to-PILLOW-BOTTOM (+~9 px over a leaf-bottom read); at
  f505/f522 the 2027 banner hides the tops in both pictures - judge S15 by visible mass + foot.**
- **s403: the foot clause is FOOT-ONLY (no tops compensation) for S04/S06/S09/S10/S11; the eval rig
  + the s402 O table is the record of the foot, not a grid visual.**
- **s402: laden fringe must emerge BELOW the pad underside (rooted at tier height inside the pad
  body, steep down); a base pillow covers the wood stub. The laden "0.215 wide at its foot" is a
  RADIUS (stubby cap).**
- **s401: footFix is a bump/track typed in scripts/gen-background2.mjs (FOOT_FIX), added in
  background.js updateBackground AND in main.js's trim block; footRef stays the json mean so the
  band stays rigid. NOTE a footFix track is clamped outside its keys - keep 0 keys at the shot
  edges.**
- **s400: BG2's `*Lin` triples are the unlit linear colours (T88 inversion); never feed the 0-255
  picture colours to a material. The old src/background-data.js (BG) is still imported by
  background.js as the fallback path; S01/S02 keep s0102bg.js.**
- **s400: k(f) for the band stretch MUST include the foot term. The small variant's `lumpW` numbers
  are pillow RADII, not full widths. The laden tree's `light` part is empty - skip empty parts.**
- **s399: the `stay` gate measures HORIZONTAL movement only. fpx in 1280-space = 640/tan(fov/2);
  keys.json `sky` rows are in 640-space; `horizon` is a fraction of picture height. Shot fovs:
  S03-S12,S14 = 36, S13 = 34, S15 = 40 (S02 = 30). The tree/hill band is RIGID and slides with the
  foot edge; do not re-derive footRef/topMax from keys.json rows.**
- **s398: src/sky-corners.js exports SKY_GRID; DO NOT run scripts/solve-sky.mjs. reference/sky.json's
  nine values are the open-sky FIELD, not pixels. The film's colour round inverts in closed form:
  srgb decode; saturation undo (1.05); contrast undo (1.02); ACES quadratic clipping at x = 7.2417;
  /1.1. uR is 0 for S01-S15.**
- **s397: paintedDigit tints with `source-atop`. The digit map is swapped per shot in main.js. The
  cloth is a DoubleSide vertexColors surface; cords carry userData.edgeLine AND plainHide.**
- **s396: compare sheets sample a FIXED SUBSET per shot - an off-sheet Done-when frame needs a
  single-still stack; out/t86-full.py is the full-frame side-by-side, out/t90-head.py the 3x
  head-crop.**
- **s396: judge per frame by original<->remake parity, never by one absolute picture-box number.**
- **s395: the generators carry override tables (T86_POSE/TYPED_POSE/TYPED_CALM in make-t49,
  T86_HANDS/T86_S10 in make-t15m). Any NEW hand-typed row in src/pose.js / src/riderdata.js must
  also go into the matching override table.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4 s; any hard [N,N]
  window at a shot's first frame must be widened. seek() IS async: await it inside eval.**
- **s393: N/30*30 lands on N or N+4e-14 - any hard [N,N] window needs the +-1e-6 epsilon.**
- **s392: the lilac core must be WIDE (v 0.32-0.68) with w 1.6 op 1.0; NO tail fade on trackTexLilac.**
- **s391/s390: trackLinear returns 1 OUTSIDE its key range. The `pose` gate passes with 3 misses,
  cap 6. The `extra` line counts a rendered box >=1% of the screen where keys.json has no box.**
- **s389: thingH measured (gift .7363, snowman 1.2335, bauble .8817, stocking .7852, bell .8432,
  wreath 1.0693, beanie .8377, house .7987); scale = H/thingH is exact.**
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
  THREE digits (057.jpg), stills have four. Render is 720x1280 portrait; compare's px are in it.**
- **s365: `alike` cap is 2 misses (wreath 10.3 + beanie 7.4 spend them).**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be cropped
  FULL RES before judging.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; noCut keeps the full albedo; materials that already have emissive are
  SKIPPED; MeshBasicMaterial is never touched; a mapped material's fill colour is frozen at init.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is
  a miss (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox.**
- **The `trees` gate: dark fir green above the snow per shot must be >= half the original's; the
  `forest` gate: 40 px cells, fir-green agreement >= 0.7, <= 3 shots may miss.**
- **The `skyline` gate compares keys.json `sky` columns per key frame (mean <= 7% of picture height
  per shot, <= 1 shot may miss) - passes with the S14 re-type (all 14 shots).**

## Still open

- **T90b** (next, [~]): check not re-run since the hood/disc/ring/goggle batch; sheets not re-looked
  since; then tick. See Next session's order.
- **T91, T92** after it, then **T22**.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained.

## Residuals accepted, not tasks

- s410: stem +10-12 px right of the author's row; muzzle silhouette ~8 px larger than the original's;
  face left rim x150-170 at y293 covered by our hood; hood top-right silhouette ~10 px inside the
  original (warm rim not landing) and top ~5 px high at x200; f32 head y+16 (author's targets);
  ring band a touch larger than the original's.
- s409: the remake glint core is smaller than the original's (pure-white pixel count 35-61 vs
  64-95) though its centroid is within 6 px.
- s407: head2.js was written blind; the pane fan / lining sliver / cup rotation were its first-render
  faults and are fixed.
- s404: f484 cluster x-offset (~60-80 px left), dome placement vs the original's mid-band trees, the
  missing right-edge foreground snow tree, spikier pillows than the original's; f466 middle trees
  read ~20-30% tall on a leaf-bottom read but match at f470/f483; S14 tops ramp 481->484 verified
  at f483.
- s403: f459 foot left at the json foot (~+6 on a grid read, within 12, never cleanly measured).
- s402: the laden middle-tier olive line is fainter than the original's green slab shadows at 4x;
  the dome-vs-SNOW edge is softer than the original's blurred edge (DoF).
- s401: the four footFix bumps are +-4-frame bumps.
- s400 (T89): backdrop 17 -> 18 misses and forest weakest 0.88 -> 0.80 (both within limits).
- s398 (T88): cloud puffs in a few places where the original has clear sky.
- s397 (T87): the rider reads a shade bigger/closer/more upright at 497/498/519; the lit-digit glow
  at 524/525 a touch wider than the original's tight halo.
- s396: tree rows read bigger/closer at 123 129 189 200 250 252 268 494-496; S14 far dressing at
  467/469 and S07 189/200 far slivers; S15 494/495 the receding carve rut weaker; S09 268 right arm;
  S07 200 crouch; S15 503/509 digits a shade wider/brighter; the f522 mid-ground balls read bigger
  and glossier than the original's.
- s395/s394/s393/s392: S14 far dressing at 472/480/482/485; the f464-467 lines a shade wider/soft;
  fit residuals up to 7 px at non-probe targets; left-edge task points off by design; the S07
  stocking hidden before 186; the pose gate's 3 misses.
- Earlier families (s380-s365) as in the previous handoffs: beanie alike 7.4, bauble cap, snowman
  box, boot medians, S07 keys dots, S09 far banner, S16 f540 doubled picture, house roof tiles, etc.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, the door steps and the ring bank are all
white-on-white; the original's foot there is a terrain drift our flat ground does not reproduce.
Raising the skirt was tried and REVERTED. The small white bumps at the wall EDGES at f454/f455 are
the side chain's receding far end; do not "fix" them by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t90b-box.js** - per-mesh VERTEX screen boxes of every visible mesh under rider.head (the
  bbox-corner version lies; use vertices). Feed: `node tools/film.mjs eval "$(cat out/t90b-box.js)"
  --t F/30`.
- **out/t90b-measure.js** - the tool's own MEASURE expression extracted to a file, head only:
  returns the box compare's size/place read. Regenerate the same way if film.mjs changes.
- **out/t90b-ears.js** - world centroids of the ear/cup/lathe meshes + head/camera positions (which
  side faces the camera).
- **out/t90b-origin.js** - projects rider.head's world origin to screen (targets in the gotchas).
- **out/t90b-glintprobe.txt** - the s409 axis-eps projections used for the glint min-norm trim.
- **out/t90-head.py** - the 3x head-crop side-by-side (x 40-400, y 60-420): `python3 out/t90-head.py
  32 34 ...` -> out/t90-headNNN.png (left original, right remake). out/t90-ref-032/039/049.png: the
  original head crops at 2x. out/t90b-zoom032/049.png + out/t90b-zoom40-{cup,T}.png: 4-5x full-res
  crops of the far-side region, cup and T (s410).
- **out/t90-glint.py** - the glint core-centroid measurement (orig vs remake, f34/40/42/48).
- **out/t90-head.json / out/t90-colours.json / out/t90-scene2.json**: the start.json parts dumped
  for transcription (s406). out/t90-pose-row.txt / out/t90-hands-row.txt: the formatted S02 rows.
- **out/check-t90b-base.log / -s409.log / -s410-start.log**: the 69/69 record runs (s409 end, s410
  session start).
- **out/t93/probe.mjs**: per-tree bg instance projection; **out/t89-s401/**: sweep.mjs (foot mean),
  feet3.mjs, stack.py, grid.py (CONFOUNDED at the foot), probe-top.mjs; **out/t89/**: s10-band.png,
  tree-compare.png, f484 crops. **scripts/sky-delta.py** - T88 rig. **out/t86-full.py** -
  full-frame side-by-side.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (window.__dbg has { decorCache, bgCache,
  scene, camera, THREE, film, renderer, uTrim, uTrimCol }; window.__fx the effects handle). seek()
  is ASYNC; await it. __film.objects has head/body/board/bootL/bootR + the 10 things; __film.camera
  exists; the rider root is head.parent.parent. An eval script passed as `"$(cat file)"` must avoid
  backticks and bare `$` (bash); the tool wraps it as `(async () => (expr))()`.
- `still fN --samples N` (check uses 4), `compare Sxx`, `object <name>`, `check` ~2 min, timeout 300,
  write out/check-*.log. Reference crops: reference/frames/NNN.jpg.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json (boxes under keys[f]['boxes']). shots/ and
  reference/frames NOT in git.