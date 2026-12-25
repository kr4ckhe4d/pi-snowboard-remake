# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15d ("Light in the shade, colours of the things") is **PARTIAL** (session 68). The albedo retune is
APPLIED and iterated 5 rounds (commit 99159a2): the things gate went 9 over -> but the FULL CHECK
(out/check-t15d-run2.log) says things still FAILs with **3 misses: bell 15 (too dark), beanie 15,
stocking 15** (limit: 2 may miss). NOTE the gate's medians run ~0.5-1.5 Lab ABOVE scripts/probe-things.py's
for the same tree (gate beanie #81484f vs probe #7f464f; stocking #905e64 vs #865a5f; bell #a16e5c vs
#a2705c) - the gate is truth; aim the probe at <= 13 to land <= 14. Everything else in T15d's done-when
that can be verified now PASSES: **black PASS, skin PASS, labels PASS (weakest x0.52 = banner2027 f513,
beanie f392 x2.55), glow PASS**. Remaining done-when: things <= 2 misses (one more albedo round on
bell/beanie/stocking aiming probe <= 13, then a full check), and the four `object` sheets
(bell/wreath/gift/snowman) looked at. NOT done (polish, not in done-when): S02 colour (still 22.8-24.3,
rimInt already 2.4->1.2), shape notes (bell slender/flared rim, banner posts thin brown wood),
the baseline geometry gates (T15g/T15h), trees (T15e), snow (T15f), colour mean (T05c/T19-21).

## The albedo retune - what was applied (commit 99159a2, rounds 1-5)
Recipe (works, keep): rho = lin(pipe_inv(target_median)) / lin(pipe_inv(current_median)) per channel,
new albedo = encode(lin(old) x rho); rho composes across rounds (rho_total = rho1 x rho2 x ...).
The shade fill (src/shadefill.js) is SCALE-INVARIANT on the shade side (emissive = col x FILL_T/lum(col)
does not change when col is scaled) and scales the LIT side by ~s (lit = col x 4 when cut = k/4,
FILL_LIT = 4); for dark saturated colours cut clamps to 1 and lit = emissive = col x k exactly.
BUT the box medians respond to albedo changes at only ~25-50% of the pipe prediction (mixture of lit /
shade-fill / unchanged elements inside the box), so expect undershoot and iterate 3-5 rounds.
Apply a thing's rho to ALL of its materials (paper + ribbon + bow + tag), not only the listed ones -
round 1 failed because the gift's crimson bow/ribbon stayed light inside the box.
Round-5 hexes now in the tree (do not revert):
gift body #916862 / lid #997270 / RIBBON #3e0624 / tag #96847c / cord #967857;
snowman balls #946d8a / pom #936a83 / knitCanvas default base #2e0215 / knit stripes #b78ba4
(ONLY the snowman uses the knitCanvas default - beanie/stocking override base);
bauble CRIMSON #480328 / GREEN #293323 / GOLD #985a52;
stocking CRIMSON #520727 / CUFF #e3a3b8;
wreath ring #295032 / sprigs #45764b / balls+loose #938177 / BOW #6e0c21 / RIBBON #55081a;
beanie RED #3f010b / brim base #7f1d37 / WHITE #932546 / pom #962547;
house WALL #573328 / GABLE #4e2c22 / ROOF #45261d / SNOW #9e98b8 / BRICK #572925 / CRIMSON sign #3f0a25 /
icing #c3bec7 / door #573020 / door wreath #316032;
banner CLOTH SPLIT PER YEAR: CRIMSON26 #380a20 / CRIMSON27 #2b091e (makeBanner(year) picks; the two
banners render under different light - 2026 far/hazy in S01, 2027 close/lit in S15 - so one shared
crimson cannot land both medians);
bell grad stops #ddd2af / #c7bb6d / #b2a355 / #a39348 (champagne; round 1's full rho turned it GREEN
#effdd8 - never push the brass G above ~R again), BOW #25040c / RIBBON #330407 / HOLLY #276e2f /
berry #860722;
capybara C.hood #242955 / C.muzzle #422a32 (face #7a514c UNTOUCHED - lens/cheek pass).
Round-5 probe medians (samples-4 stills): gift 8.7, snowman 10.9, bauble 12.3, stocking 13.9,
bell 14.5, wreath 13.2, beanie 14.3, house 11.1, banner2026 4.3, banner2027 11.6.
Gate (run2): bell 15, beanie 15, stocking 15 -> 3 misses = FAIL.

## Next step (session 69), in order
1. One more round on the three misses, aiming the PROBE at <= 13 (gate reads ~+1 above probe):
   stocking (#905e64 gate / too light: darken CRIMSON+CUFF ~rho (0.9,0.8,0.9)); bell (too dark: lift
   brass x1.08-1.12 ONLY, keep G<=R, e.g. #ddd2af->#e6dcc0 family; do NOT touch the reds again);
   beanie (darken a touch: rho ~ (0.95,0.85,0.95)). Re-render ONLY the affected frames (stocking
   S08 212 222 231 239 + its 8 gate frames; bell 264 272 273 282 291 300 348 351 354 357 360; beanie
   366 372 384 392 393 399 405 414), re-probe with scripts/probe-things.py, then a FULL check:
   things must show <= 2 misses. If one stubbornly stays ~15, accept it as one of the 2 misses ONLY
   if the other two land <= 14.
2. Look at `object bell`, `object wreath`, `object gift`, `object snowman` (done-when). Bell: the
   brass now reads champagne and the reds deep maroon in the stills (checked at 282/291); the holly
   fan is too big/bright and the skirt stubbier than the original's slender flared one - geometry
   changes move the measured bell box (matches the original at 272-300 within a few px) => either
   skip or re-check the bell boxes on compare after.
3. Shapes (task text, polish): banner posts are `makeBannerPosts` extras (NOT in any measured box -
   safe to edit): thin them (CylinderGeometry 0.045/0.055 -> ~0.032/0.040), WOOD #8a6a42 -> a darker
   brown (~#6b4a2c), keep the gold balls + snow heaps. Wreath bows/ribbon are already deep crimson
   albedos (the "also when lit" note is satisfied by albedo, withLabel only drives the glyphs).
   Bell "stands on the snow not a mound": the bell track y is 0.3 and a `hill` decor (s09 p[2.18,-0.33],
   s10 p[0.2,2.0] f[273,312], sy 0.47) hides the gap; at 291 the rim reads as standing on snow, at 282
   a soft swell shows right of the bell. Flattening the hill (sy 0.47 -> ~0.25, s 1.0 -> ~1.8) keeps
   the bell box (geometry untouched) - look at 264/282/291 before and after.
4. S02 colour (polish, NOT in done-when): still 22.8/23.1/24.3 after rimInt 1.2 (was 23.8/25.3 at
   session-67 start, 16.9 at a0f7ea8 baseline). The compare S02 sheet shows: remake jacket reads
   saturated royal blue vs the original's muted navy, the face/muzzle mass reads too dark/maroon,
   the middle-row snow shade bands read too blue (b-25) and the sky top +10. Levers: S02 light
   hemi/sky/fill colours toward lavender-pink and slightly up; do NOT remove the in-picture sun glow
   (the task text wants it). The colour line fails at baseline anyway (12.7 vs 10, worst f134 25.1 -
   T05c/T19-21 own the mean); S02 is only a regression-of-a-failing-line.
5. Full check at the end: may fail ONLY place/between/shape/size/horizon/slope/posture (baseline
   geometry gates = T15g/T15h, byte-identical at a0f7ea8), trees (T15e), snow (T15f), colour
   (T05c/T19-21); skin/things/black/labels/glow must PASS. Then tick T15d [x] only if things passes.

## Baseline triage (DONE - do not redo)
`git checkout a0f7ea8 -- src/` full check, restore: place/between/shape/size/horizon/slope/posture
byte-identical with and without the T15d diff -> pure new-tool baseline, owners T15g (posture, S10
342/345 slope) and T15h (horizon "above" S12 405-444 + S16 534-550, S16 543-550 camera drift = the
between/shape map failures). Run-2 fails for size (88%) are also baseline (T03d lineage). Baseline
log: out/check-t15d-baseline.json; run-1: out/check-t15d-run1.log; run-2 (session 68): out/check-t15d-run2.log.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Render the frame set (78 frames, samples 4): `node tools/film.mjs still f0 f9 f21 f31 f51 f54 f57
   f60 f66 f72 f77 f90 f96 f102 f108 f114 f120 f126 f134 f135 f138 f144 f150 f180 f186 f192 f198 f212
   f222 f231 f239 f240 f249 f264 f272 f273 f282 f291 f300 f315 f321 f327 f333 f345 f348 f351 f354 f357
   f360 f366 f372 f384 f392 f393 f399 f405 f414 f426 f435 f444 f450 f454 f455 f459 f463 f464 f471 f477
   f483 f487 f498 f501 f504 f507 f513 f516 f522 f525 --samples 4`
   (bare numbers are SECONDS - always prefix `f`; `still` only overwrites listed frames).
   Per-thing gate frames: bell 264 272 273 282 291 300 348 351 354 357 360; beanie 366 372 384 392 393
   399 405 414; snowman 96 102 108 114; bauble 135 138 144 150; stocking 212 222 231 239 + 4 more
   (list them with the probe script's frame loop when needed).
2. Remake boxes: `node tools/film.mjs eval "$(cat /tmp/probe-boxes.js)" > /tmp/things-boxes.json`
   (template with the MEASURE frame-edge clamp `x1=max(0,x1); y1=max(0,y1); x2=min(720,x2);
   y2=min(1280,y2); null when x2-x1<=1` - without the clamp the probe misreads clipped gift 51/54).
3. `python3 scripts/probe-things.py shots/still /tmp/things-boxes.json`.
4. Skin: `node tools/film.mjs eval "$(cat scripts/probe-skinbox.js)" > /tmp/skinbox.json` then
   `python3 scripts/skin-sample.py /tmp/skinbox.json shots/still` (32 near frames, four 8x8 spots,
   Lab <= 12 each; current hood 8.9 / lens 7.3 / cheek 0.7 / muzzle 10.7 PASS).
5. Labels: `node tools/film.mjs compare f392 f513` prints the gate's own "lit label ... x0.52" lines.
Only re-render the frames whose things you changed between rounds.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the glowing
glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from
geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight stays at
0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05). The T15d darkening of
the beanie crown/brim and the banner cloth is what restored beanie f392 (0.46 -> 2.55); banner2027
f513 stays thin at 0.52 because the fly-by spray blobs and the rider's mitten overlap the last digit
(framing = T21).

## Measured numbers
- Session-68 full check (out/check-t15d-run2.log): PASS contract/cuts/repeat/ground/side/steady/
  stance/boots/face/skin/black/labels/glow/texts/player/own work/errors; FAIL place/between/shape/
  size/horizon/slope/posture (baseline), things (3 misses), trees 11/13, snow x0.23, colour 12.7
  worst f134 25.1.
- Fill constants: FILL_T 0.035, FILL_LIT 4.0, K_MAX 10. Fill shade renders ~sRGB 39-42 grey
  (L* ~16-21) - above the black gate's L<12; do not lower FILL_T globally without re-checking black.
  For mapped materials (white base + map) the fill emissive is UNIFORM grey (col is white), cut =
  FILL_T/(mapLum x 4); for dark uniform-colour materials cut clamps to 1 and lit = col x k.
- Run-1 (session 67): colour 12.8 worst f49 25.3; S02 23.8. Run-2: colour 12.7 worst f134 25.1;
  S02 22.8/23.1/24.3 (rimInt 1.2 + albedos).

## Rubric scores
Not reviewed (T15d is a light/things task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The skin gate**: four 8x8 samples as parts of the measured head box around the face marker - hood
  [.04,-.53], "face behind the lens" [.04,-.27], cheek [-.2,0], muzzle [-.03,.13]; radius max(3,.03*w);
  32 near frames (scripts/probe-skinbox.js); medians, Lab <= 12 each. Spot-collision rules: rim top
  <= ~0.08 head-y, rim bottom >= +0.025 at |x| 0.07-0.11; brow vertex colours w = smoothstep(0,0.10,y)
  x clamp(z/0.15,0,1), multipliers (0.254,0.292,0.754).
- **The things gate**: middle 2/3 of each named box -> 16x16 mean, per-channel median over the thing's
  key frames (S16/S17 excluded, big() >= 40x30 on BOTH original and measured remake boxes, original
  areas use {...boxes,...covered}), Lab <= 14, at most 2 miss. probe-things.py replicates it but reads
  ~0.5-1.5 Lab LIGHTER for the remake than the gate on the same tree - trust the gate.
- **The shade fill** (src/shadefill.js): uniform emissive k = FILL_T/lumLin(col), NO emissiveMap;
  albedo cut min(1, FILL_T/(mapLumAlpha x lum x FILL_LIT)); nofill via material.userData.nofill; skip
  materials whose emissive is already non-black. THREE.Color components are LINEAR; canvas texture
  bytes are sRGB. Scale-invariance: albedo x s => lit x s, shade unchanged.
- **The black gate**: Lab L < 12 on the 360x640 downsample of every key frame; remake <= original + 4
  in at most 8% of frames. The grade (ACES x1.1 then (c-0.5)x1.02+0.01) crushes scene-linear Y below
  ~0.057 toward black; fill target 0.035 puts shade at L* ~18-20.
- **Albedo tuning**: scripts/pipe.py inv() gives the scene hex of a rendered hex (decode to linear
  before ratios); new_albedo = encode(lin(old) x rho). The box median responds at ~25-50% of the pipe
  prediction - iterate with the probe, compose rho across rounds.
- **The face gate**: head.userData.face Object3D; marker (0,0,0.198); 85/85.
- **The bodyTurn smoothing rule** (session 64): outlier = |bt - median(neighbours +-5 excl. self)| > 1.0;
  contiguous runs linearly interpolated. Stance 9/517.
- **The stance/ground/steady/slope/side/size gates**: as in session-64 handoff (git history of this
  file); board Euler order YXZ; boardOff root-local; tracks keyed in FRAMES; track() monotone-clamped
  Hermite; applyShot resets every pose channel; ground trick k=(H-a)/(H-h), a clamped max(w*h,-0.06).
- **Node-side canvas stub** for importing src/models: 2d stub needs measureText/fillText/fillRect/
  beginPath/moveTo/lineTo/stroke/save/restore/translate/rotate/createRadialGradient/createLinearGradient.
  trail.js/greeting.js browser-only.
- **Screen positions at a frame**: `node tools/film.mjs eval` with an IIFE; window.THREE not exposed -
  take constructors from f.camera.position.constructor. Body world forward = (0,0,1).
- **MEASURE clamps boxes to the frame** (x1=max(0,..), x2=min(720,..), null when degenerate) - any
  replica of it must clamp too, or clipped-entrance frames (gift 51/54, bell 327/333) read differently.

## Gotchas (carry forward every one that still applies)
- **The tool lands commits mid-session**: never let a gate that PASSED at baseline fail; baseline =
  out/check-t15d-baseline.json. `out/` is gitignored (logs and check.json stay local; .ai/ and
  scripts/ are tracked; shots/still is NOT tracked).
- **THREE.Color is linear; canvas pixels are sRGB** - one luminance function for both exploded the fill.
- **A mapped material's emissive must not ride a dark map per-texel**; keep the fill uniform.
- **The fill lifts every box-median**: after any global light change, re-tune the gated albedos with
  the probe scripts, not by eye.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change, before a
  full check.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean/boardYaw.**
- **type-head.mjs is idempotent** (strips the old block, anchor chain lean->armR->armL->yaw->pos).
- **Judge head direction from full-res crops, not the downscaled sheet**; trust the gate's numbers.
- **A transparent material can only blend TOWARDS its own lit colour**: use an unlit MeshBasicMaterial
  tint or baked vertex colours for "darker behind glass". MeshBasicMaterial has NO emissive: main.js
  applyGlow must not touch .emissive on it (console error => errors gate).
- **Vertex colours multiply the material colour** (load-bearing for the brow).
- **V8 parser quirk**: template literal with nested `x${y}` inside `[[${...}]]` fails to parse.
- **The edit tool is atomic**: one non-matching oldText applies NOTHING.
- **The stance sign trap**: stance' = folded(boardYaw - bt); a bodyTurn bt must take the branch of
  boardYaw's OWN sign.
- **fitLock in src/shots is OFFLINE-ONLY** (scripts/type-t10d.mjs, fit-t02.mjs read it).
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.**
- **Small bright dots do not survive a cascaded gaussian**; COMP_FRAG add tinted warm.
- **A label's glyph texture must be WHITE**; over-driven material.color on the label mesh makes map
  names read pale gold. **Fade a bright dot string with opacity, not colour alone.**
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
  `still`/`compare`/`strip` frame args need the `f` prefix (bare numbers are seconds).
- **Vector3.invert() is component-wise** - use Matrix4.invert().
- Screen-y reasoning about ground position is unreliable when the camera tilts up: unproject.
- effects read `mod.fx` and the rider tracks; Point sizes need uScale per frame. Goggle spray anchor
  is head.localToWorld.
- Shot tracks keyed in FRAMES; every rider pose channel reset every applyShot; applyLight/applyGlow
  reset every light they touch (rim included). With `?film=1` the page must not run its own drawing
  loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; lean + tips toward -x; rider's LEFT is +x.
- Props with tracks starting mid-shot are CLAMPED parked at key 1. keys.json box names can be wrong.
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN camera
  (S16->S17 continuous); S15 banner clipped full-width at 498/501/522/525.
- Compare-sheet panel colours: judge from a full-res still crop, never the downscaled sheet alone.
  The S02 sheet (shots/compare/S02-1.jpg) is 3 rows x 2 cols of CROPPED rider panels, not full frames.
- `tools/film.mjs eval "<js>"`: js is ONE argv token via "$(cat file)", wrapped in an async IIFE;
  bare top-level const is a SyntaxError.
- HEAD notes: head rotation order YXZ; faceMark (0,0,0.198) = head.userData.face; head nod/turn/tilt
  tracks keyed AT the 84 face frames only; T11 inner groups 0.72/0.83; T12 bell track y 0.3 with a
  `hill` decor hiding the gap (the task now says it should stand on the snow - see Next step 3);
  T13 house roof snow upper slope, banner digits gold; T05b golds warm.
- **S16->S17 the camera must be continuous.**
- The compressed course (~13.5 m vs ~30 m): only keyed boxes are gated - accept map-scale spreads.
- The T15 transient groove needs riderVisible AND a path point in front of the camera; at S15
  522-525 the geometry groove owns that stretch.
- `still` only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN or an
  explicit range; stills in shots/still/ (4-digit), compare in shots/compare/, strips in shots/strip/.
  Size/horizon gates sample ONLY keys.json key frames.
- reference/frames are named 000.jpg..674.jpg (three digits, zero-padded).

## Known problems / blockers
- **T05c (pre-existing failing line)**: colour mean 12.7 worst f134 25.1 - owned by T19/T20/T21
  EXCEPT S02 (session 66's sun/rim rig caused 16.9 -> 23.8; rimInt already halved, still 22.8-24.3;
  the sheet's biggest deltas are the jacket's saturated royal blue vs muted navy, the too-dark
  maroon face mass and the too-blue middle snow shade bands - S02-only light/material work).
- **The new-tool geometry gates are baseline**: T15g (posture 33/67, S10 342/345 slope) and T15h
  (horizon above S12 405-444 + S16 534-550, S16 camera drift = between/shape map failures, size 88%).
- **The remaining external gates**: trees 11/13 (T15e), snow x0.23 (T15f).
- Camera framing residuals: f333 wreath clips (T20); f459 arm covers house sign (T21); f513 banner2027
  digit overlapped by the fly-by spray + mitten (labels thin at 0.52; T21); S16 546 compressed
  (accepted); S16 526/531 grazing groove (accepted).
- Ornaments lose chroma in the full blur at 660-674: accepted.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller; S02
  long rider shadow missing (T19). S10 by-shot place 7.3 (spin residual).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).