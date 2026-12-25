# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15g2 ("The big jump and the hanging hips") is **DONE** (session 75, commit after this note).
`check` out/check-t15g2-s75-run2.log is **byte-identical to the run1 baseline**
(out/check-t15g2-s74-run1.log): PASS contract/cuts/repeat/ground(0/242)/side(2/46)/slope(0/80)/
steady(max step 68)/stance(9/517)/posture(3/67, median 1.30)/boots(259/259)/face(85/85)/skin/black/
labels(weakest x0.52)/glow/texts/player/own work/errors. FAIL place(median 1.3, p90 5.3, 33 >10% -
S16/S17 map + bell 327/333 external set)/between/shape/size(88%)/horizon/things(32)/trees(11/13)/
snow(x0.23)/colour(12.6, worst f49 31.9) - ALL external owners (T15h/T15j/T15e/T15f/T05c/T19-21).
The hip-hang bullet (task's first bullet): **implemented as prescribed, measured, REVERTED** - it fails
`steady`'s length clause by construction (see decisions.md session 75). The only code it left behind is
the `rider.body.position.x = 0` reset in applyShot. `strip f336 f360` was looked at in session 74 on
identical S10 code; run2 proves nothing moved.

## What session 75 changed (do not revert)
1. **src/main.js applyShot**: `rider.body.position.x = 0;` added after the y/z resets (with a comment).
   No-op at the gates (run2 == run1 proves it) but applyShot runs ONCE PER LENS SAMPLE, so any component
   it writes must be reset per call; session 75's ghost-rider bug (samples 8 smeared the rider) was
   exactly body.position.x leaking across samples once something wrote it.
2. Logs: out/check-t15g2-s75-run1.log (equalisation IN: steady FAILS "S02 x0.82 at 43, S10 x0.86 at
   348, S11 x1.20 at 361"), out/check-t15g2-s75-run2.log (equalisation OUT: == run1). Still crops
   /tmp/cmp-0393.png /tmp/cmp-0399.png (before|after of the equalisation), /tmp/before-hiphang/*.jpg,
   probes /tmp/dbg1.js /tmp/dbg2.js (hip/boot distances per frame).

## Next step (session 76)
- Pick the task: **T15i** (the bell's shape) is the first unblocked `[ ]` in file order. T05c is blocked
  until T19-T21 do their part; T15j (things shares), T15h (S12/S16 cameras), T15e (spruces), T15f
  (snow/spray) are the other unblocked ones.
- **Do NOT retry the hip-hang equalisation** without first solving the steady length clause (it compares
  board vs body length in WORLD units; any body world-scale change moves that ratio by 1/kh). The
  S12 393/399 float is a LATERAL on-screen offset of torso vs boots (pose fit in pos/boardOff), not a
  depth hang - equalisation cannot move it (the picture is screen-invariant). If a future session wants
  the float closed, re-fit the S12 pos/boardOff laterally or lengthen the trouser rest length at those
  frames, and re-read the place/size/posture rows after.
- Otherwise the loop rule: verify the task's Done-when, `node tools/film.mjs check` full log, no line
  that passed in run2 fails, tick, rewrite this file, commit, task_complete.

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
5. Posture tables: /tmp/posture-orig.py and /tmp/posture-cmp.py - rerun both after every check
   (posture-cmp prints dist per frame; fails at dist > 0.4; dist is field 12 of the row).
6. /tmp/letters.py + /tmp/letters2.py replicate the labels gate's `letters()` - use before/after
   any label change (boxes: beanie 384 [93,768,297,835] remake / [86,770,324,822] original;
   392 [89,757,282,821] / [80,762,306,818]).
7. Fast pose loop: `node tools/film.mjs compare Sxx --zoom rider` prints posture + head/body/board
   box offsets per key and writes shots/compare/Sxx-rider-N.jpg (look at them with read).
8. Depth probes: /tmp/dbg1.js /tmp/dbg2.js print hip/boot/camera distances and body transform per
   frame (edit the frame list inside); remember POST-equalisation dHip == dBoot by construction -
   stash the edit to get pre-hang numbers.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the glowing
glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from
geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight stays at
0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05). NOTE: the labels gate's
`dark` metric is also sensitive to DEPTH-OF-FOCUS blur in front of the word (session 72) - when a
label regresses, check the shot's focus before touching materials.

## Measured numbers
- run2 (= run1 = the baseline): PASS contract/cuts/repeat/ground(0/242)/side(2/46)/slope(0/80)/steady/
  stance(9/517)/posture(3/67, median 1.30)/boots(259/259)/face(85/85)/skin/black/labels/glow/texts/
  player/own work/errors; FAIL place(median 1.3 within 1.3%, p90 5.3, 33 >10% - S16/S17 map + bell
  327/333)/between(37/313)/shape(15/133)/size(88%)/horizon(7/108)/things(32)/trees(11/13)/snow(x0.23)/
  colour(12.6, worst f49 31.9 - S02 rider, T19/T05c).
- Posture row budget (dist, 0.4 fails): misses 170 S07 0.54, 507 S15 0.43, 498 S15 0.40; borderline
  passes 357 S10 0.40, 204 S07 0.39, 90 S04 0.39, 291 S10 0.39, 102 S04 0.36, 333 S10 0.35,
  444 S12 0.32.
- Steady: max step 68 deg (S15 497->498); fast frames (>20 deg, >45 in 346-360) budget 15 of 517 -
  S15 spends ~4 (497->498, 501->502, 502->503, 503->504), S10 347->348 is 44 (under 45). The LENGTH
  clause (board vs body length x0.86-1.16, WORLD units) is what killed the hip-hang equalisation.
- Pre-hang hip/boot depth distances (session 75, for the record): f393 6.14/6.03, f399 8.17/7.49,
  f32 2.95/3.30, f39 2.75/3.32, f90 6.51/5.69, f134 3.68/3.22, f463 5.92/5.60 (hip/boot, metres).
- Fill constants: FILL_T 0.035, FILL_LIT 4.0, K_MAX 10 (src/shadefill.js). Black gate margin depends
  on FILL_T - do not lower it globally without re-checking black. Gate vs probe: probe <= 13.

## Rubric scores
Not reviewed (T15g2 is a build/pose task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The posture gate**: headOver = head-box centre minus board-box centre, divided by sqrt(head box
  area), per key frame with both boxes uncut; >=85% within 0.4 head sizes. Original median 1.36.
  Remake median 1.30. The body box INCLUDES the head (body top == head top); the board box excludes
  the boots. An END-ON board box is small, so its centre moves headOver - expect flips at end-on keys.
- **The slope gate**: numeric `slope` in keys.json = the board's screen angle (deg, + down-to-the-right,
  mod 180); a string "points at the camera" passes when `end` (board length axis vs the camera line of
  sight, horizontal) <= 35 deg. `side` = which face we see (top/underside) at 46 keys. `end` and `side`
  are what the boardYaw/roll/pitch solve; world board yaw = rider yaw + boardYaw (bodyTurn cancels).
- **The steady gate**: per-frame board orientation step <= 20 deg (45 in 346-360), at most 3% of 517
  frames over; per-shot turn total <= TURN {S10 700, S15 330, ...}; board length vs body length within
  x0.86-1.16 IN WORLD UNITS. turned() uses the trace with the (x,z)->(-x,-z) flip, so a half turn about
  the board's own normal counts as no turn - chain boardYaw in mod-180 terms.
- **The crouch**: CROUCH_DROP 0.10 body-local per unit + CROUCH_FOLD 0.45 rad/unit hip pivot
  (session 73). Head drop per unit ~0.115 m (drop) + ~0.1 m (fold). Posture budget is the binding
  constraint; the fold is what makes it READ.
- **The labels gate**: per lit label frame, `letters()` on the word box: bright = min of the two
  halves' 92nd percentile of the high-pass; dark = -max of the two 8th percentiles; bad when
  dark > max(15, 2*o.dark) or clear = bright ratio < 0.5.
- **The skin gate**: four 8x8 samples as parts of the measured head box around the face marker -
  hood [.04,-.53], "face behind the lens" [.04,-.27], cheek [-.2,0], muzzle [-.03,.13];
  radius max(3,.03*w); 32 near frames; medians, Lab <= 12 each.
- **The things gate (T15j)**: per thing, Lab pixels of the middle 80% of the ORIGINAL and the remake
  box over all key frames (S16/S17 excluded), k-means-ish groups; lack = original groups with remake
  share < 0.5x, extra = remake groups with original share < 0.4x; at most 12 total. Owned by T15j.
- **The shade fill** (src/shadefill.js): uniform emissive k = FILL_T/lum(fill colour), NO emissiveMap;
  fill colour = the material's own colour, or for a mapped material the map's MEAN COLOUR; albedo cut
  min(1, FILL_T/(mapLum x lum x FILL_LIT)); nofill via material.userData.nofill.
- **The black gate**: Lab L < 12 on the 360x640 downsample of every key frame; remake <= original + 4
  in at most 8% of frames.
- **Albedo tuning**: scripts/pipe.py inv() gives the scene hex of a rendered hex; new_albedo =
  encode(lin(old) x rho). Channel slice is old[2*i:2*i+2].
- **The face gate**: head.userData.face Object3D at (0,0,0.198); head rotation order YXZ (turn y,
  nod x, tilt z); headNod/yaw/tilt tracks keyed AT the 84+1 face frames only. solve-head.mjs +
  type-head.mjs re-solve them; type-head is idempotent. **A crouch/fold change on a face frame moves
  the head's world orientation -> RE-RUN the solve** (session 73 rule). A camera-about-body scale
  (ground trick) does NOT move projected boxes or orientations - no re-solve.
- **The bodyTurn smoothing rule**: outlier = |bt - median(neighbours +-5 excl. self)| > 1.0;
  contiguous runs linearly interpolated.
- **The stance/ground/steady/slope/side/size gates**: as in session-64 handoff; board Euler order
  YXZ; boardOff root-local; tracks keyed in FRAMES; track() monotone-clamped Hermite (callable!);
  applyShot resets every pose channel; the ground trick k=(H-a)/(H-h) scales about the CAMERA.
- **mod.focus / mod.lens**: number or FUNCTION (tf in frames, cam) - a track object is NOT accepted
  (s11 wraps its track in `tf => focusDist(tf)`; s03 is the other example).
- **Node-side canvas stub** for importing src/models: 2d stub needs measureText/fillText/fillRect/
  beginPath/moveTo/lineTo/stroke/save/restore/translate/rotate/createRadialGradient/createLinearGradient.
- **Screen positions at a frame**: `node tools/film.mjs eval` with an IIFE; window.THREE not exposed;
  FPS = 30 (frame/30 = seconds - get this wrong and you seek the wrong shot).
- **MEASURE clamps boxes to the frame** (x1=max(0,..), x2=min(720,..), null when degenerate).

## Gotchas (carry forward every one that still applies)
- **applyShot runs ONCE PER LENS SAMPLE: reset every channel it reads or writes on every call. An
  unreset component smears across samples (session 75: body.position.x leaked, samples 8 showed a
  ghost rider). body.position.x = 0 is reset now - keep it.**
- **The steady LENGTH clause is in WORLD units: any change of the body's world scale (the hip-hang
  equalisation) moves board/body ratio by 1/kh and fails it at the deep-hang frames. Camera-about-body
  scales are picture-invariant on screen but NOT world-length invariant. Do not retry the equalisation
  without solving this.**
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail; the
  references: out/check-t15g-start.log (session-70 baseline, OLD things gate), out/check-t15g1-s73-
  final2.log, out/check-t15g2-s74-run1.log (= out/check-t15g2-s75-run2.log, current baseline). The
  things gate failing is T15j's, not a regression (it wobbles 30-32 between runs).
- **THREE.Color is linear; canvas pixels are sRGB**.
- **A mapped material's emissive must not ride a dark map per-texel**; keep the fill uniform.
- **The fill lifts every box-median**: after any global light change, re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean AND after any change that moves the
  head origin or orientation (crouch, fold, riderScale, headScale)** - session 73 rule.
- **type-head.mjs is idempotent**; **judge head direction from full-res crops**; **trust the gate**.
- **The object sheets light the model neutrally**: judge things by probe/gate numbers, SHAPE by sheets.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO emissive.
- **Vertex colours multiply the material colour**.
- **The edit tool is atomic**; `\n` in its newText lands as a REAL newline - use a python heredoc
  with r'' strings for surgical multi-line source surgery.
- **The stance sign trap**: stance' = folded(boardYaw - bt); a bodyTurn bt takes the branch of
  boardYaw's OWN sign.
- **fitLock in src/shots is OFFLINE-ONLY** and the page ignores it; --freepose ignores it too.
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.**
- **Small bright dots do not survive a cascaded gaussian**; COMP_FRAG add tinted warm.
- **A label's glyph texture must be WHITE**; fade a bright dot string with opacity.
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
  `still`/`compare`/`strip` frame args need the `f` prefix. `check` output: tee the FULL log
  (`> log 2>&1`), `tail -60` cuts the first lines (session 73 baseline lost `contract` that way).
- **Vector3.invert() is component-wise** - use Matrix4.invert().
- Screen-y reasoning about ground position is unreliable when the camera tilts up: unproject.
- effects read `mod.fx` and the rider tracks; Point sizes need uScale per frame. Goggle spray anchor
  is head.localToWorld. Shot tracks keyed in FRAMES; every rider pose channel reset every applyShot
  (including `crouch` and body.rotation.x/z); applyLight/applyGlow reset every light they touch.
  With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; lean + tips toward -x; rider's LEFT is +x; the board's length axis is body-local x, the
  rider faces +z (the crouch fold pitches about body-local x, top toward +z).
- Props with tracks starting mid-shot are CLAMPED parked at key 1 - session 73 found two crouch
  tracks with that bug (s07 165-203, s14 464-482 parked at their landing value). keys.json box names
  can be wrong.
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
- **A worktree renders need reference/ symlinked in** (`ln -s $PWD/reference /tmp/wt-pre/reference`);
  ROOT is derived from the tool's own path, so run `node /tmp/wt-pre/tools/film.mjs` from anywhere.
- **The s11 rider's z and the focus are coupled through autofocus** - s11 pins focus to the
  baseline auto-focus distances (`focusDist` track); RE-MEASURE them if the s11 rider pos moves.
- **A crouch track's values are bounded by the posture budget, not by the sheet**: session 73's
  first instinct (deep drops at S12) would have broken posture; the fold is the visual lever.
- **fit-t10c.mjs / fit-t10d.mjs replicas are NOT mirrored** (board-centric fits); if a body-scale
  change ever lands in applyShot, mirror it there too or re-check before trusting their numbers.
- **boardOff z is root-local and the root is yawed**: a z offset is not a world-z offset; compensate
  with pos keys when you change it (session 74, s10 340-345).

## Known problems / blockers
- **T05c (pre-existing failing line)**: colour mean 12.6, worst f49 31.9 (S02 rider) - owned by
  T19/T20/T21 EXCEPT S02 (S02-only light/material work). S02 also reads: rider ~1.5x too big on
  screen, head turn wrong, rider too dark (T19), sun/long shadow missing (T19).
- **T15g2 residuals (accepted)**: posture misses 170 S07 / 507 S15 / 498 S15 (498 = the end-on board
  box, budget 10); borderline posture rows 357/204/90/291 at 0.39-0.40; S10 339-347 board shows its
  UNDERSIDE where the original shows the deck (roll sign vs the spin chain - T20); S10 353 rider
  reads ~half size in strip f336-f360 (no key at 353, T20); S10 348 board size x1.46 (miss family
  of the spin frames, size line already failing at baseline); S05 upright arms-out (T19);
  **S12 393/399 the torso floats left of the boots = LATERAL pose-fit offset (T19/T20); the hip-hang
  equalisation was tried and reverted in session 75 (steady length clause) - see decisions.md**.
- **The new-tool geometry gates**: T15h (horizon above S12 405-444 + S16 534-550, S16 camera drift =
  between/shape map failures), T15j (things share gate, 32 wrong).
- **The remaining external gates**: trees 11/13 (T15e), snow x0.23 (T15f), S12 fan spray blow-out at
  426/444 (T15f), S04 carve arms not hand-on-snow (T09/T19).
- **T15i**: the bell's shape (slender flared rim, small holly, flat bow) - geometry moves the measured
  bell boxes, needs a re-fit after; S09 264 bell x2.05 is its size face.
- Camera framing residuals: f333 wreath clips (T20); f459 arm covers house sign (T21); f513 banner2027
  digit overlapped by the fly-by spray + mitten (T21); S16 546 compressed (accepted); S16 526/531
  grazing groove (accepted).
- Ornaments lose chroma in the full blur at 660-674: accepted.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller; S02
  long rider shadow missing (T19).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it in later work.