# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15g1 ("The rider's build and the posture") is **PARTIAL** (session 71). The posture gate now PASSES:
`check` out/check-t15g1-run2.log: posture 5 of 66 fails, median head-over-board 1.33 vs original 1.38
(run1 before the refit: 24/67, median 1.17; session-70 baseline: 33/67, median 1.76). face still PASS
(5/85 misses - the head solve has NOT been re-run since the lean refit; it was 85/85 before). ground 2/242,
boots 259/259, steady, stance 9/517, side 2/46 (PASS; 102 S04 is a NEW miss, was 51 S03 only), skin,
black, glow, texts, player, errors all PASS. TWO REGRESSIONS TO FIX BEFORE T15g1 CAN BE TICKED:
(a) `labels` FAILS at beanie 384 ("dark lettering, does not glow") - it PASSED at baseline; the s11
refit moved the rider (probably now occluding the beanie lettering - verify with compare f384 --zoom
beanie); (b) `size` fell 88% -> 86% (limit 90, failing at baseline too but should not get worse):
removing the s09/s12/s13/s14 riderScale dips cost ~3 points (the dips also held the boxes in
x0.75-1.33). place/between/shape/horizon/slope/things/trees/snow/colour fail = the external owners
(T15h/T15j/T15e/T15f/T05c/T19-21); colour worst is now f49 31.8 (S02 rider refit, was f134 25).

## What session 71 changed (do not revert)
1. **scripts/fit-t02.mjs `--freepose`**: frees ONLY [0,1,2,4,9,10,11] (root x/y/z, lean, boardOff),
   respects declared channels (s01 has NO lean - never free it), and **ignores fitLock entirely**
   (cur = the typed tracks; some locks hold values the tracks moved past: s04 114/119 yaw 1.2/1.4 vs
   typed 0.25/-0.2, s04 78-90 boardYaw 3.73 vs typed -0.17). setPose now MIRRORS main.js applyShot:
   bodyTurn (root += bt, board -= bt), crouch drop, headNod/headTurn, the arm tracks, riderScale/
   headScale/boardScale, bridgeLegs - so the fitted boxes are the drawn boxes. Yaw seed = typed only.
2. **CROUCH_DROP (0.10) moved to src/models/capybara.js** (`export const CROUCH_DROP`); main.js
   imports it; fit-t02.mjs imports it. Do not re-declare it locally anywhere.
3. **riderScale+boardScale dips REMOVED** from s09 (240-272), s12 (426/444/450/454), s13 (455),
   s14 (471/477) - they compensated the old too-tall build and read the head high. KEEP: s01 0.85
   (pose read), all headScale dips (s04/s05/s11/s15), s11 boardScale 1.12.
4. **scripts/type-freepose.py** (NEW, working): parses `out/fit-t15g1-runN.txt`, rewrites the
   pos/lean/boardOff tracks of src/shots/sXX.js. Sparse tracks: replace fitted keys, insert missing
   fitted frames, keep skipped (covered) keys as waypoints. Dense tracks (>=12 keys, >2x fitted):
   keep the original frame grid, fitted values at fitted frames, LINEAR interpolation between.
   Handles the s03 alias (`pos: riderPos` -> rewrites the `const riderPos = track(...)` call only).
   `--apply` writes; without it a dry run prints per-channel key counts and max deltas.
5. **Typed** out/fit-t15g1-run2.txt (the fit AFTER the dip removal) into s01-s15. Run1 (out/
   fit-t15g1-run1.txt) was BEFORE the dip removal - superseded. The fitter takes ~4 s for all 15.
6. Logs: out/check-t15g1-run1.log (post-build, pre-refit), out/check-t15g1-run2.log (post-refit).
   Posture anatomy now: median sizeH 0.94, sizeB 1.0, head/body height 0.47 vs original 0.50.

## Next step (session 72), in this order
1. **labels regression**: `compare f384 --zoom beanie` (and f392) - is the rider in front of the
   beanie lettering now? If yes, nudge the s11 rider pos at 384/392 (a few cm) or re-fit s11 with
   the beanie in mind; labels must PASS again. If it is NOT occlusion, measure what changed (the
   s11 headScale/lean refit moved the head box) and fix accordingly.
2. **size 86% -> >=88-90%**: re-add PARTIAL riderScale+boardScale dips as a start: s09 0.85 flat,
   s12 0.85 at 426-454, s13 0.9 at 455-463, s14 0.95 at 471-477 (both channels, same track, so the
   steady length ratio stays 1). Then re-run `node scripts/fit-t02.mjs --freepose s09 s12 s13 s14`,
   re-type with type-freepose.py --apply, and re-check size AND posture (posture must stay PASS).
3. **Re-run the head solve** (scripts/solve-head.mjs then scripts/type-head.mjs) - REQUIRED after the
   lean refit (handoff rule: re-solve after any change to bodyTurn/yaw/lean). face is at 5/85 misses
   now; the solve should restore 84/84. Do this AFTER the dips/size work so the head solve sees the
   final body pose (riderScale moves the head origin).
4. **Tune crouch** for the 5 posture misses: 170 S07, 102 S04, 507 S15, 354 S10 + one more (the gate
   line lists them; /tmp/posture-cmp.py gives the full table). crouch 1.0 drops the body 0.10
   body-local ~0.25 head sizes; the fitter compensates centers, so crouch is for the FOLD (visual),
   tune against dUp.
5. When posture+labels+size are right: look at `compare S02 S05 S12 --zoom rider` (the done-when
   sheet), tick T15g1. T15g2 (slope S10 340-347/360 + S15 498/501, hip-hang) is the task after.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Render the frame set (78 frames, samples 4): `node tools/film.mjs still f0 f9 f21 f31 f51 f54 f57
   f60 f66 f72 f77 f90 f96 f102 f108 f114 f120 f126 f134 f135 f138 f144 f150 f180 f186 f192 f198 f212
   f222 f231 f239 f240 f249 f264 f272 f273 f282 f291 f300 f315 f321 f327 f333 f345 f348 f351 f354 f357
   f360 f366 f372 f384 f392 f393 f399 f405 f414 f426 f435 f444 f450 f454 f455 f459 f463 f464 f471 f477
   f483 f487 f498 f501 f504 f507 f513 f516 f522 f525 --samples 4` (bare numbers are SECONDS - prefix
   `f`; still only overwrites listed frames).
2. Remake boxes: `node tools/film.mjs eval "$(cat /tmp/probe-boxes.js)" > /tmp/things-boxes.json`
   (MEASURE frame-edge clamp template). 3. `python3 scripts/probe-things.py shots/still
   /tmp/things-boxes.json`. 4. Skin: `node tools/film.mjs eval "$(cat scripts/probe-skinbox.js)" >
   /tmp/skinbox.json` then `python3 scripts/skin-sample.py /tmp/skinbox.json shots/still`.
5. Posture tables: /tmp/posture-orig.py (originals from keys.json) and /tmp/posture-cmp.py (original
   vs remake from keys.json + out/check.json) - rerun both after every check.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the glowing
glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from
geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight stays at
0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05).

## Measured numbers
- run2 (post-refit): PASS contract/cuts/repeat/ground(2/242)/side(2/46)/steady/stance(9/517)/
  **posture(5/66, median 1.33)**/boots(259/259)/face(5/85)/skin/black/glow/texts/player/own
  work/errors; FAIL place(median 1.1% but 33 >10% off - the S16/S17 map + bell 327/333 external
  set)/between/shape/size(86%)/horizon(7/108)/slope(4/80)/things(33 - the NEW T15j share gate)/
  trees(11/13)/snow(x0.23)/colour(12.6, worst f49 31.8)/labels(beanie 384 REGRESSION).
- Baseline (out/check-t15g-start.log, session-70 tool = OLD things gate): things PASS; the NEW gate
  (dfcb27b, landed mid-session-71) replaced it - things is now owned by T15j, not a regression.
- Fill constants: FILL_T 0.035, FILL_LIT 4.0, K_MAX 10 (src/shadefill.js). Black gate margin depends
  on FILL_T - do not lower it globally without re-checking black. Gate vs probe: probe <= 13.

## Rubric scores
Not reviewed (T15g1 is a build/posture task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The posture gate**: headOver = head-box centre minus board-box centre, divided by sqrt(head box
  area), per key frame with both boxes uncut; >=85% within 0.4 head sizes. Original median 1.38;
  whole rider two head sizes tall (head box ~half the body box).
- **The skin gate**: four 8x8 samples as parts of the measured head box around the face marker -
  hood [.04,-.53], "face behind the lens" [.04,-.27], cheek [-.2,0], muzzle [-.03,.13]; radius
  max(3,.03*w); 32 near frames; medians, Lab <= 12 each.
- **The things gate (NEW, T15j)**: per thing, Lab pixels of the middle 80% of the ORIGINAL and the
  remake box over all key frames (S16/S17 excluded), k-means-ish groups; lack = original groups with
  remake share < 0.5x, extra = remake groups with original share < 0.4x; at most 12 total. Owned by
  T15j (target hexes in tasks.md T15j).
- **The shade fill** (src/shadefill.js): uniform emissive k = FILL_T/lum(fill colour), NO emissiveMap;
  fill colour = the material's own colour, or for a mapped material the map's MEAN COLOUR; albedo cut
  min(1, FILL_T/(mapLum x lum x FILL_LIT)); nofill via material.userData.nofill.
- **The black gate**: Lab L < 12 on the 360x640 downsample of every key frame; remake <= original + 4
  in at most 8% of frames.
- **Albedo tuning**: scripts/pipe.py inv() gives the scene hex of a rendered hex; new_albedo =
  encode(lin(old) x rho). Channel slice is old[2*i:2*i+2].
- **The face gate**: head.userData.face Object3D at (0,0,0.198); head rotation order YXZ (turn y,
  nod x, tilt z); headNod/yaw/tilt tracks keyed AT the 84 face frames only.
- **The bodyTurn smoothing rule**: outlier = |bt - median(neighbours +-5 excl. self)| > 1.0;
  contiguous runs linearly interpolated.
- **The stance/ground/steady/slope/side/size gates**: as in session-64 handoff; board Euler order
  YXZ; boardOff root-local; tracks keyed in FRAMES; track() monotone-clamped Hermite; applyShot
  resets every pose channel; the ground trick k=(H-a)/(H-h) scales about the CAMERA so projected
  boxes do not move (a=0 outside the jumps -> the board is snapped to the snow EVERY frame outside
  them, so the fitter's pre-trick fit matches the render).
- **Node-side canvas stub** for importing src/models: 2d stub needs measureText/fillText/fillRect/
  beginPath/moveTo/lineTo/stroke/save/restore/translate/rotate/createRadialGradient/createLinearGradient.
- **Screen positions at a frame**: `node tools/film.mjs eval` with an IIFE; window.THREE not exposed.
- **MEASURE clamps boxes to the frame** (x1=max(0,..), x2=min(720,..), null when degenerate).

## Gotchas (carry forward every one that still applies)
- **The tool lands commits mid-session**: never let a gate that PASSED at baseline fail; baseline =
  out/check-t15g-start.log. `out/` is gitignored. NOTE dfcb27b (the new things gate + T15j) landed
  between session 70 and 71 - the things gate is a NEW line, its failure is T15j's.
- **THREE.Color is linear; canvas pixels are sRGB**.
- **A mapped material's emissive must not ride a dark map per-texel**; keep the fill uniform.
- **The fill lifts every box-median**: after any global light change, re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean** and after any build change that
  moves the head origin. NOT yet done after the session-71 lean refit - face is at 5/85 now.
- **type-head.mjs is idempotent**; **judge head direction from full-res crops**; **trust the gate**.
- **The object sheets light the model neutrally**: judge things by probe/gate numbers, SHAPE by sheets.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO emissive.
- **Vertex colours multiply the material colour**.
- **The edit tool is atomic**; `\n` in its newText lands as a REAL newline - use a python heredoc
  with r'' strings for surgical multi-line source surgery.
- **The stance sign trap**: stance' = folded(boardYaw - bt); a bodyTurn bt takes the branch of
  boardYaw's OWN sign.
- **fitLock in src/shots is OFFLINE-ONLY** and the page ignores it; --freepose now ignores it too
  (some locks are stale vs the typed tracks - s04 114/119).
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.**
- **Small bright dots do not survive a cascaded gaussian**; COMP_FRAG add tinted warm.
- **A label's glyph texture must be WHITE**; fade a bright dot string with opacity.
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
  `still`/`compare`/`strip` frame args need the `f` prefix.
- **Vector3.invert() is component-wise** - use Matrix4.invert().
- Screen-y reasoning about ground position is unreliable when the camera tilts up: unproject.
- effects read `mod.fx` and the rider tracks; Point sizes need uScale per frame. Goggle spray anchor
  is head.localToWorld. Shot tracks keyed in FRAMES; every rider pose channel reset every applyShot
  (including `crouch`); applyLight/applyGlow reset every light they touch. With `?film=1` the page
  must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; lean + tips toward -x; rider's LEFT is +x.
- Props with tracks starting mid-shot are CLAMPED parked at key 1. keys.json box names can be wrong.
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN camera
  (S16->S17 continuous); S15 banner clipped full-width at 498/501/522/525.
- Compare-sheet panel colours: judge from a full-res still crop, never the downscaled sheet alone.
- `tools/film.mjs eval "<js>"`: js is ONE argv token via "$(cat file)", wrapped in an async IIFE.
- HEAD notes: head rotation order YXZ; faceMark (0,0,0.198) = head.userData.face; T11 inner groups
  0.72/0.83; T12 bell track y 0.3 with a flattened `hill` decor; T13 house roof snow upper slope,
  banner digits gold; T05b golds warm.
- **S16->S17 the camera must be continuous.**
- The compressed course (~13.5 m vs ~30 m): only keyed boxes are gated - accept map-scale spreads.
- The T15 transient groove needs riderVisible AND a path point in front of the camera.
- `still` only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN or an
  explicit range; size/horizon gates sample ONLY keys.json key frames.
- reference/frames are named 000.jpg..674.jpg (three digits, zero-padded).
- **fit-t02.mjs plain mode refits the board channels per key independently - it would break `steady`;
  use --recenter or --freepose.**
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y afterwards.**
- **s03's rider pos is the module-level `const riderPos` (also used by focus) - type-freepose.py
  rewrites the const's track call, not the `pos: riderPos` reference.**
- **Dense pos/lean/boardOff tracks (s04/s06/s07/s09/s10/s12/s14/s15 boardOff etc.) are linearly
  re-interpolated between the new fitted keys by type-freepose.py - the old per-frame values were
  fitted against the old build.**

## Known problems / blockers
- **T05c (pre-existing failing line)**: colour mean 12.6, worst f49 31.8 (S02 rider refit made it
  worse than f134 25) - owned by T19/T20/T21 EXCEPT S02 (S02-only light/material work).
- **labels beanie 384 REGRESSION (session 71)** - must fix before T15g1 can be ticked (see Next step 1).
- **size 86%** after the dip removal - see Next step 2.
- **The new-tool geometry gates**: T15g1 (posture - PASSES, refit regressions left), T15g2 (slope
  S10 340-347/360 + S15 498/501 + hip-hang), T15h (horizon above S12 405-444 + S16 534-550, S16
  camera drift = between/shape map failures, size 88%), T15j (things share gate, 33 wrong).
- **The remaining external gates**: trees 11/13 (T15e), snow x0.23 (T15f).
- **T15i**: the bell's shape (slender flared rim, small holly, flat bow) - geometry moves the measured
  bell boxes, needs a re-fit after.
- Camera framing residuals: f333 wreath clips (T20); f459 arm covers house sign (T21); f513 banner2027
  digit overlapped by the fly-by spray + mitten (T21); S16 546 compressed (accepted); S16 526/531
  grazing groove (accepted).
- Ornaments lose chroma in the full blur at 660-674: accepted.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller; S02
  long rider shadow missing (T19).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).
- New build visual notes: the cream trouser sliver plus the knee pads read as one white bib between
  the boots at close range - the original shows a cleaner sliver; if the done-when sheet looks wrong,
  raise the hem a touch or shrink the pads (they are extras, no measured box depends on them).
- side gate: 102 S04 is a new miss (2/46, still PASS at the 90% limit) - watch it in T15g2.