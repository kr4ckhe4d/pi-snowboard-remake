# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15d ("Light in the shade, colours of the things") is **DONE** (session 69, commits a9e62ca + the
wrap-up commit). Full check out/check-t15d-run4.log (identical to run3 taken before the shape polish):
**PASS** contract/cuts/repeat/ground/side/steady/stance/boots/face/**skin**/**things**/**black**/
**labels**/glow/texts/player/own work/errors. `things` passes with exactly its 2 allowed misses:
stocking 15 (too light) and bell 15 (too dark); everything else <= 13.2 at the probe (<= 14 at the
gate). The FAILs are all owned elsewhere: place/between/shape/size/horizon/slope/posture = the
new-tool baseline geometry gates (T15g/T15h, byte-identical at a0f7ea8), trees 11/13 (T15e),
snow x0.23 (T15f), colour 12.7 worst f134 25 (T05c/T19-21).
The four object sheets (bell/wreath/gift/snowman) were looked at and accepted (session 69); the
shape polish that is safe was done: banner posts thin dark wood, the bell's hill flattened so the
bell stands on snow. The bell's SHAPE (slender flared rim, small holly, flat bow) is deferred to
the new task **T15i** because its geometry moves the MEASURED bell boxes.
No `[~]` task remains. Next session picks the first unblocked `[ ]`: T05c is blocked until T19-21
have done their part; in file order that is **T15g** (rider build, posture, S10 jump), with T15h
(camera S12/S16/map), T15e (spruces), T15f (snow/spray) also open. T15g/T15h own the seven failing
geometry lines - fixing them is the biggest visible win left.

## What session 69 changed (do not revert)
1. **src/shadefill.js: mapped materials get a COLORED fill.** fillMat now computes the map's mean
   linear colour (mapAvg, alpha-weighted over visible pixels, cached on tex.userData.fillAvg) and sets
   emissive = mapAvg x k with k = min(K_MAX, FILL_T/lum(mapAvg)); uniform-color materials keep their
   own colour as before. The old uniform GREY emissive desaturated every dark mapped thing in shade
   (beanie crown #7d464f brown-grey vs the original's #812c40). Added luminance is unchanged (k
   compensates), so the black gate's margin is untouched; still one uniform colour per material, no
   emissiveMap (the per-texel gotcha stands). mapLum() is now derived from mapAvg().
   Effect (probe): beanie 14.5->12.8, snowman 10.9->7.6, bauble 12.3->9.2, gift 8.5, house 11.4,
   banner2026 5.7, banner2027 11.6, wreath 13.2 (unchanged).
2. **Round-6 albedos** (current hexes in the tree): stocking CRIMSON #4e0625 / **CUFF #cdb5ac** (the
   cuff was PINK #e3a3b8 - wrong hue; the original's cuff is the warm cream T14b measured, with the
   dark-crimson name on it); bell brass grad stops #e8ddb8 / #d1c573 / #bbac5a / #ac9b4c (lifted
   x1.12 in linear, G stays <= R; the reds untouched); beanie RED #3d010a / brim base #7c1a36 /
   WHITE #902244 / pom #932245. Round-5 hexes that still hold: gift body #916862 / lid #997270 /
   RIBBON #3e0624 / tag #96847c / cord #967857; snowman balls #946d8a / pom #936a83 / knitCanvas
   default base #2e0215 / knit stripes #b78ba4; bauble CRIMSON #480328 / GREEN #293323 / GOLD #985a52;
   wreath ring #295032 / sprigs #45764b / balls+loose #938177 / BOW #6e0c21 / RIBBON #55081a;
   house WALL #573328 / GABLE #4e2c22 / ROOF #45261d / SNOW #9e98b8 / BRICK #572925 / CRIMSON sign
   #3f0a25 / icing #c3bec7 / door #573020 / door wreath #316032; banner CLOTH SPLIT PER YEAR:
   CRIMSON26 #380a20 / CRIMSON27 #2b091e; bell BOW #25040c / RIBBON #330407 / HOLLY #276e2f /
   berry #860722; capybara C.hood #242955 / C.muzzle #422a32 (face #7a514c UNTOUCHED).
3. **Shapes (safe ones):** banner posts CylinderGeometry 0.032/0.040 (were 0.045/0.055), WOOD #6b4a2c
   (were #8a6a42) - makeBannerPosts extras, not in any measured box; the bell's `hill` decor flattened:
   s09 p[2.18,-0.33] and s10 p[0.2,2.0] f[273,312] now s 1.8, sy 0.25 (were 1.0/0.47) - the bell stands
   on soft snow, not a dome (looked at 264/282/291 before and after). Probe medians did not move.

## Next step (session 70)
Nothing is owed by T15d. Pick the next task per AGENTS (T15g first unblocked in file order). If you
touch light or a shared material: re-run the probe (below) on ALL ten things, not only the one you
changed - the fill is global. If you reshape the bell: T15i (re-fit the bell boxes after).

## Baseline triage (DONE - do not redo)
`git checkout a0f7ea8 -- src/` full check, restore: place/between/shape/size/horizon/slope/posture
byte-identical with and without the T15d diff -> pure new-tool baseline, owners T15g (posture, S10
342/345 slope) and T15h (horizon "above" S12 405-444 + S16 534-550, S16 543-550 camera drift = the
between/shape map failures). Run-2 fails for size (88%) are also baseline (T03d lineage). Baseline
log: out/check-t15d-baseline.json; run-1: out/check-t15d-run1.log; run-2: out/check-t15d-run2.log;
run-3/run-4 (session 69, things PASS): out/check-t15d-run3.log / -run4.log.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Render the frame set (78 frames, samples 4): `node tools/film.mjs still f0 f9 f21 f31 f51 f54 f57
   f60 f66 f72 f77 f90 f96 f102 f108 f114 f120 f126 f134 f135 f138 f144 f150 f180 f186 f192 f198 f212
   f222 f231 f239 f240 f249 f264 f272 f273 f282 f291 f300 f315 f321 f327 f333 f345 f348 f351 f354 f357
   f360 f366 f372 f384 f392 f393 f399 f405 f414 f426 f435 f444 f450 f454 f455 f459 f463 f464 f471 f477
   f483 f487 f498 f501 f504 f507 f513 f516 f522 f525 --samples 4`
   (bare numbers are SECONDS - always prefix `f`; `still` only overwrites listed frames). Session 69
   left all 78 current after the fill change, plus 19 shape frames re-rendered (0 9 21 31 249 264
   272 273 282 291 300 498 501 504 507 513 516 522 525).
   Per-thing gate frames: bell 264 272 273 282 291 300 345 348 351 354 357 360; beanie 366 372 384
   392 393 399 405 414; snowman 96 102 108 114; bauble 135 138 144 150; stocking 186 192 198 212 222
   231 239 240; gift 51 54 57 60 66 72 77; house 426 435 444 450 454 455 459; banner2026 0 9 21 31
   240 249 ...; banner2027 498 501 504 507 513 516 522 525 (list them with the probe script's frame
   loop when needed - keys.json k['boxes'][name], big = >= 40x30).
2. Remake boxes: `node tools/film.mjs eval "$(cat /tmp/probe-boxes.js)" > /tmp/things-boxes.json`
   (template with the MEASURE frame-edge clamp `x1=max(0,x1); y1=max(0,y1); x2=min(720,x2);
   y2=min(1280,y2); null when x2-x1<=1` - without the clamp the probe misreads clipped gift 51/54).
3. `python3 scripts/probe-things.py shots/still /tmp/things-boxes.json` (prints per-thing median vs
   original, Lab distance, "too light/too dark", and the miss count; the gate reads ~+0.5-1.5 above
   it - trust the gate, aim probe <= 13 for a thing you need to land).
4. Skin: `node tools/film.mjs eval "$(cat scripts/probe-skinbox.js)" > /tmp/skinbox.json` then
   `python3 scripts/skin-sample.py /tmp/skinbox.json shots/still` (32 near frames, four 8x8 spots,
   Lab <= 12 each; run-4: hood #4f4d98 / lens #945758 / cheek #be7b68 / muzzle #833d49 PASS).
5. Labels: `node tools/film.mjs compare f392 f513` prints the gate's own "lit label ... x0.52" lines.
Only re-render the frames whose things you changed between rounds.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the glowing
glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from
geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight stays at
0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05). The T15d darkening of
the beanie crown/brim and the banner cloth is what restored beanie f392 (0.46 -> 2.55); the colored
fill kept it (run-4 labels PASS, weakest x0.52 = banner2027 f513, where the fly-by spray blobs and
the rider's mitten overlap the last digit - framing = T21).

## Measured numbers
- Session-69 full check (out/check-t15d-run4.log): PASS contract/cuts/repeat/ground(2/242)/side
  (1/46)/steady/stance(9/517)/boots(259/259)/face(85/85)/skin/things(2 misses)/black/labels/glow/
  texts/player/own work/errors; FAIL place/between/shape/size(88%)/horizon(7/108)/slope(4/80)/
  posture(33/67) = baseline geometry gates, trees 11/13, snow x0.23, colour 12.7 worst f134 25.
  By-shot colour: S02 23.3, S05 23.7, S01 17.9, S04 15.4, S13 15.2, rest 8.7-13.3.
- Fill constants: FILL_T 0.035, FILL_LIT 4.0, K_MAX 10. Fill shade renders ~sRGB 39-42 grey for
  uniform mid colours and the map's own hue for mapped materials - above the black gate's L<12; do
  not lower FILL_T globally without re-checking black. For dark uniform-colour materials cut clamps
  to 1 and lit = col x k exactly.
- Gate vs probe: the gate's medians run ~0.5-1.5 Lab ABOVE probe-things.py for the same tree
  (run-2: gate beanie #81484f vs probe #7f464f; run-4: gate stocking #aa4464 vs probe #a53e5f,
  gate bell #a26f5a vs probe #a3715a). Aim probe <= 13 to land <= 14 at the gate.

## Rubric scores
Not reviewed (T15d is a light/things task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The skin gate**: four 8x8 samples as parts of the measured head box around the face marker -
  hood [.04,-.53], "face behind the lens" [.04,-.27], cheek [-.2,0], muzzle [-.03,.13]; radius
  max(3,.03*w); 32 near frames (scripts/probe-skinbox.js); medians, Lab <= 12 each. Spot-collision
  rules: rim top <= ~0.08 head-y, rim bottom >= +0.025 at |x| 0.07-0.11; brow vertex colours
  w = smoothstep(0,0.10,y) x clamp(z/0.15,0,1), multipliers (0.254,0.292,0.754).
- **The things gate**: middle 2/3 of each named box -> 16x16 mean, per-channel median over the
  thing's key frames (S16/S17 excluded, big() >= 40x30 on BOTH original and measured remake boxes,
  original areas use {...boxes,...covered}), Lab <= 14, at most 2 miss. probe-things.py replicates
  it but reads ~0.5-1.5 Lab LIGHTER for the remake than the gate on the same tree - trust the gate.
- **The shade fill** (src/shadefill.js): uniform emissive k = FILL_T/lum(fill colour), NO emissiveMap;
  fill colour = the material's own colour, or for a mapped material the map's MEAN COLOUR (session
  69); albedo cut min(1, FILL_T/(mapLum x lum x FILL_LIT)); nofill via material.userData.nofill;
  skip materials whose emissive is already non-black. THREE.Color components are LINEAR; canvas
  texture bytes are sRGB. Scale-invariance: albedo x s => lit x s, shade unchanged ONLY for uniform
  colours; for mapped materials darkening the albedo raises k and keeps the shade hue - the lit side
  is what responds, at ~25-50% of the pipe prediction, so iterate 2-4 rounds with the probe.
- **The black gate**: Lab L < 12 on the 360x640 downsample of every key frame; remake <= original + 4
  in at most 8% of frames. The grade (ACES x1.1 then (c-0.5)x1.02+0.01) crushes scene-linear Y below
  ~0.057 toward black; fill target 0.035 puts shade at L* ~18-20.
- **Albedo tuning**: scripts/pipe.py inv() gives the scene hex of a rendered hex (decode to linear
  before ratios); new_albedo = encode(lin(old) x rho). When computing hexes in a throwaway script
  remember the channel slice is old[2*i:2*i+2] (a session-69 scratch script got this wrong and printed
  nonsense hexes - caught before applying; /tmp/albedo-round6.py has the verified version).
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
- **A mapped material's emissive must not ride a dark map per-texel**; keep the fill uniform (one
  colour per material). It must carry the map's MEAN colour though (session 69), else grey desaturates.
- **The fill lifts every box-median**: after any global light change, re-tune the gated albedos with
  the probe scripts, not by eye.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change, before a
  full check.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean/boardYaw.**
- **type-head.mjs is idempotent** (strips the old block, anchor chain lean->armR->armL->yaw->pos).
- **Judge head direction from full-res crops, not the downscaled sheet**; trust the gate's numbers.
- **The object sheets light the model neutrally**: gate-tuned albedos read greyer/mauvier there than
  in the film (the snowman's mauve balls are right - the original's gated frames are cool-lit to
  #9d6f7c). Judge things by probe/gate numbers, judge SHAPE by the sheets.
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
  flattened `hill` decor hiding the gap (session 69: sy 0.25, s 1.8); T13 house roof snow upper
  slope, banner digits gold; T05b golds warm.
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
  EXCEPT S02 (session 66's sun/rim rig caused 16.9 -> 23.8; rimInt already 1.2; the sheet's biggest
  deltas are the jacket's saturated royal blue vs muted navy, the too-dark maroon face mass and the
  too-blue middle snow shade bands - S02-only light/material work).
- **The new-tool geometry gates are baseline**: T15g (posture 33/67, S10 342/345 slope) and T15h
  (horizon above S12 405-444 + S16 534-550, S16 camera drift = between/shape map failures, size 88%).
- **The remaining external gates**: trees 11/13 (T15e), snow x0.23 (T15f).
- **T15i (new)**: the bell's shape (slender flared rim, small holly, flat bow) - geometry moves the
  measured bell boxes, needs a re-fit after.
- Camera framing residuals: f333 wreath clips (T20); f459 arm covers house sign (T21); f513 banner2027
  digit overlapped by the fly-by spray + mitten (labels thin at 0.52; T21); S16 546 compressed
  (accepted); S16 526/531 grazing groove (accepted).
- Ornaments lose chroma in the full blur at 660-674: accepted.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller; S02
  long rider shadow missing (T19). S10 by-shot place 7.3 (spin residual).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).