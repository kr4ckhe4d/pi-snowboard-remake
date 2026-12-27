# Handoff

## Current state (session 404 end)

**T93 (S14/S15 tree heights + feet) is [x] DONE and `check` is 69/69 exit 0 with every gate identical
to the session-start baseline (out/check-t93-final.log vs out/check-t93-base.log: backdrop 18/359,
forest 0.73, skyline all-14, pines 2/15, stay 2, trees all-13). T89 stays [~] ONLY as bookkeeping:
nothing is open in it (the tool allows one tick per session and s404's went to T93).
THE NEXT OPEN WORK TASK IS T90 (the S02 close-up: place + head), then T91, T92, T22.**

What landed this session (commit after this handoff):
- **T93 via three generator override tables** in scripts/gen-background2.mjs (reference/ is
  read-only; src/background-data2.js regenerated through the script only): FOOT_KEYS_FIX.S14
  (foot keys [464,-0.62],[466,-1.35],[467,-1],[470,0.9],[473,1.6],[476,-0.69],[481,-0.9],
  [484,0.36],[487,0.36]), TOPS_FIX.S14 ([[464,60],[466,60],[471,5],[481,0],[484,80],[487,97]]),
  TREE_TOP_FIX.S14 {12: 3.4} (tree 12 top 4.09 -> 3.4). k(f) separates the two knobs: the foot
  keys move the foot line only, the tops keys scale the heights only.
- **Measured with out/t93/probe.mjs** (NEW instrument: projects every bg tree instance foot/top/
  screen width per frame, `node tools/film.mjs eval "$(cat out/t93/probe.mjs)" --t 15.0`): before,
  f484 left cluster 1.4-1.5x the original's heights with the foot +42 low and f466 foot -15 high;
  after, f484 left cluster {171,202,202,98,146} vs original tip-to-pillow-bottom {177,217,211,104,149}
  = 0.93-0.98, foot 251 vs the s402 O reference 257 (-6); f466 foot 521.7 vs grid read 520-525;
  f459 360 (+6), f463 395 (-1.7), f505 621 (+3), f522 486.5 (-11) all unchanged and within 12.
- **f470 grid crop proved the json foot swing 470-476 correct** (band foot ~407 vs ~405, heights
  within ~5% at the json k) - only 466 and 481-487 were re-typed. f483 stack (out/t93/f483-stack.png)
  matches foot AND tops, so the 481->484 tops ramp tracks the original and does not pop.
- **S15 deliberately untouched**: f505/f522 feet +3/-11 on the s402 record; at f522 the 2027 banner
  hides the tree tops in BOTH pictures, so judge S15 bands by visible mass + foot (original
  pillow-bottom foot 497 vs ours 486.5, visible mass ~0.95). A leaf-bottom read of the original
  (what made f466 look 30% too tall) is the trap - read tip-to-PILLOW-BOTTOM (+~9 px).
- **f484 band stack looked at** (out/t89-s401/f484-band.png): heights and foot now on the original's.
  Remaining f484 differences are placement/dressing, NOT T93: our left cluster sits ~60-80 px left of
  the original's, the original's mid-band trees (x 330-460) land on our domes, and the right-edge
  foreground snow tree is dressing we lack (s396 family). Do not "fix" these by moving tree dirs -
  that is a turn/dir re-fit, a different job, and the gates pass as they are.

## Next session's order

0. **Tick T89 [x] with ZERO work** (it is bookkeeping only: foot clause done in s403, S14/S15 done
   in s404). It is the first [~] in tasks.md, so pick it, tick it, and that is your one tick.
1. **T90** (S02 close-up frames 32-49: place per reference/start.json `scene2.pose`, the finer head
   `head` part, `colours.scene2` painting, `scene2.glint` sparkle). Done-when: sheets f32 f34 f36 f39
   f42 f45 f48 f49 (figure + head at 3x, x 40-400 y 60-420) with hood thick edge, shaded face, T
   muzzle, eye dash, strap, lit ring, both ears, ten-rayed sparkle within 8 px; nothing of the old
   head shows; f31 f50 f57 f123 f250 unchanged; check 69/69. Traps: never set mesh.material per
   picture; head.userData.goggles/face + head box meshes must belong to the NEW head only in 32-49.
2. Then T91 (early body S01/S02), T92 (S01/S02 surroundings), T22 (final review).

## Carry-forward gotchas (still apply)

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
  S15 = 40. The horizon gate's tolerance (0.06 of height = 77 px) hides a 1 deg pitch error at
  non-key frames. The picture is 720 wide x 1280 tall (portrait).**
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
  needles stayed detectable (pines S13/S14 unchanged).**
- **The `skyline` gate compares keys.json `sky` columns per key frame (mean <= 7% of the picture
  height per shot, <= 1 shot may miss) - passes with the S14 re-type (all 14 shots).**

## Still open

- **T90** (next): S02 close-up place + head, from reference/start.json `scene2`/`head`/`colours`.
- **T91, T92** after it, then **T22**.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained.

## Residuals accepted, not tasks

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
- s396: tree rows read bigger/closer at 123 129 189 200 250 252 268 494-496 (467/469/484 were the
  T93 family, now done); S14 far dressing at 467/469 and S07 189/200 far slivers; S15 494/495 the
  receding carve rut weaker; S09 268 right arm; S07 200 crouch; S15 503/509 digits a shade
  wider/brighter; the f522 mid-ground balls read bigger and glossier than the original's.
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

- **out/t93/probe.mjs**: per-tree bg instance projection (i, look, x, footY, topY, h, w, vis) at
  459/463/466/484/505/522 via `node tools/film.mjs eval "$(cat out/t93/probe.mjs)" --t 15.0`;
  probe-base.json / probe-fix1.json / probe-fix2.json are this session's before/after.
- **out/t89-s401/**: sweep.mjs (foot mean + sensitivity, the foot-clause record), feet3.mjs,
  stack.py (--band sheets), grid.py (gridded parity crops - CONFOUNDED by foreground decor at the
  foot, see caveat), probe-top.mjs, profile.py/foot.py/measure.py/footband.py (UNRELIABLE foot
  detectors - retired).
- **out/t93/**: f483-stack.png (the 481->484 ramp check), f481-top.png/f483-top.png.
- **out/t89/**: s10-band.png (rigidity evidence), tree-compare.png, f484 crops.
- **scripts/sky-delta.py** - T88 done-when rig. **out/t86-full.py** - full-frame side-by-side.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (window.__dbg has { decorCache, bgCache,
  scene, camera, THREE, film, renderer, uTrim, uTrimCol }; window.__fx the effects handle).
  seek() is ASYNC; await it. The bg group's per-frame handles live in bgCache.get(id).userData
  ({bg2:{D,footRefT,topMaxT,farSnowLin}, foot, tops, turn, footFix, ims, hills2, wall}); D ~ 90-110
  in S13-S15. To find the current bg group: scene.traverse for userData.foot && userData.bg2 &&
  visible. An eval script passed as `"$(cat file)"` must avoid backticks and bare `$` (bash); the
  tool wraps it as `(async () => (expr))()`.
- `still fN --samples N` (check uses 4), `compare Sxx`, `object <name>`, `check` ~2 min,
  timeout 300, write out/check-*.log. Reference crops: reference/frames/NNN.jpg.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.