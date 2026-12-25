# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15g2 ("The big jump and the hanging hips") is **PARTIAL** (session 74, commit after this note):
the SLOPE half is done and verified; the HIP-HANG half (the task's first bullet) is NOT started.
`check` out/check-t15g2-s74-run1.log: PASS contract/cuts/repeat/**ground(0/242, was 2/242)**/side(2/46)/
**slope(0/80, was 4/80)**/steady(max step 68)/stance(9/517)/posture(3/67, median 1.30)/boots(259/259)/
face(85/85)/skin/black/labels(weakest x0.52)/glow/texts/player/own work/errors.
FAIL place(median 1.3, p90 5.3, 33 >10% - S16/S17 map + bell 327/333 external set)/between/shape/
size(88%, unchanged from baseline)/horizon/things(32)/trees/snow/colour - ALL external owners
(T15h/T15g2-hiphang? no: T15h/T15j/T15e/T15f/T05c/T19-21); posture went 2->3 misses (498 S15) but
stays PASS. **run1 is the new "no line that passed may fail" baseline.**

## What session 74 changed (do not revert)
1. **src/shots/s10.js, frames 339-348** (the pre-jump board was nose-to-camera and standing on one
   end; slope f342/f345 and the ground tilt at 342 were the complaint, and boardOff z 0.45-0.49 made
   the hips hang 0.45 m in front of the boots - the float on the 342 sheet):
   - boardYaw: 339 -1.000, 340 -0.670, 341 -0.520, 342 -0.350, 343 -0.170, 344 0.040, 345 0.350,
     346 -0.473, 347 -1.297, 348 -2.700 (was -3.093). World yaw = rider yaw + boardYaw stays
     -17..+20 deg over 340-347 (flat side-on like the original); the spin re-starts at 348 (world
     -34 deg, slope -18 vs the original's -23) and the 347->348 step is 44 deg, inside the 45 deg
     jump budget. 349+ untouched.
   - boardPitch: 340-345 all 0.050 (was a ramp to 0.974), 346/347 0.450 (take-off nose-up), 348 0.418.
   - boardOff z: 340 0.100, 341 0.080, 342 0.060, 343 0.040, 344 0.020, 345 0.000 (x/y kept);
     pos gains keys 340 [-0.41,-0.10,1.70], 341 [-0.49,-0.10,1.67], 343 [-0.65,-0.06,1.95],
     344 [-0.74,-0.04,2.29] and 345 z 2.42->2.64 so the board keeps its old world z (boxes hold:
     342 board place 2.4% size 0.93, 345 2.8% size 1.21).
   - boardRoll UNCHANGED (negative = underside at 339-347 where the original shows the deck): flipping
     the sign would break the spin roll chain (348+ carries the side keys 354/360). Accepted residual
     for T20 (decisions.md).
2. **src/shots/s15.js**: boardYaw 498 1.170, 499 1.130, 500 1.090, 501 1.050, 502 0.600, 503 0.150
   (was 6.281..5.993 = side-on): world yaw = boardYaw here (rider yaw 0, bodyTurn clamped at 0.16
   cancels) so the board POINTS AT THE CAMERA at 498/501 (end <= 35, slope string keys pass) and is
   back side-on by 504 (slope +9). fitLock boardYaw 498/501 updated to 1.170/1.050. Costs 4 fast
   steady frames (497->498 68 deg; 501->502->503->504 ~26/26/22 deg) inside the 15-frame budget;
   the S15 turn total stays under TURN 330. Consequence accepted: posture 498 flips to a miss
   (1.4 up vs 1.8) because the end-on board box is smaller; posture still PASS 3/67.
3. Logs: out/check-t15g2-s74-base.log (session start, = session-73 final2), -run1.log (final, both
   edits in). Still/strip/compare outputs for 342/345/347/498/501/504 and strip f336-f360 on disk.

## Next step (session 75)
**Finish T15g2: the hip-hang** (task's first bullet; NOT gated, but listed):
- In S02 (32/39/49 boardOff z -0.29/-0.50/-0.39), S04 (84-90 z 0.36-0.50), S05 (134 z 0.45),
  S12 (393-404 ramp to 0.45 at 399), S13 (463 z 0.28) the hips hang up to 1.4x the upper-body length
  in front of/behind the boots in DEPTH; the trouser bridge (LMAX = LEG_LEN*1.12 = 0.185) cannot span
  it, so jacket/hem hang with a gap (the S12 393/399 float seen on the sheet).
- Prescribed fix (task text): **enlarge/shrink the BODY about the CAMERA until hips and boots are
  equally far - the picture cannot change** (points only slide along their view rays). Recipe:
  in src/main.js applyShot, BETWEEN `rider.board.position.set(bo...)` and `bridgeLegs(rider)`:
  `rider.root.updateMatrixWorld(true)`; hip world = rider.body.localToWorld(0, HIP_Y, 0) into a
  scratch Vector3; dHip = |hip - camera.position|; boots mid = mean of bootL/bootR
  matrixWorld positions; dBoot = |mid - camera.position|; kh = dBoot/dHip clamped to (0.8, 1.25),
  1 when outside; if kh != 1: c = camera.position transformed by rider.root.worldToLocal; then
  `rider.body.position.multiplyScalar(kh).addScaledVector(c, 1 - kh)` and
  `rider.body.scale.setScalar(rk * kh)` (rk is the riderScale value already in scope; the scale was
  set earlier in applyShot). bridgeLegs then sees hips at boot depth: span = the lateral on-screen
  offset only, tuck shrinks, the hem reaches the boots.
- VERIFY (do not skip): compare S02 S04 S05 S12 S13 (per-key place/size/posture rows) + stills
  f399 f393 f90 f134 f39 + strip f393 f405; then FULL `node tools/film.mjs check > log 2>&1`.
  WATCH ROWS: posture misses 170/507/498 now, borderline 357 S10 0.40, 204 S07 0.39, 90 S04 0.39,
  291 S10 0.39, 102 0.36, 333 0.35, 444 0.32 (budget 10 misses); place median must not exceed 1.3;
  size must not drop below 88%; no line that passed in run1 fails. The equalisation changes bridgeLegs'
  tuck, and tuck moves body.position.y ON SCREEN - if place/size regress at the hip-hang frames,
  the fallback is the S10 340-345 treatment per shot (boardOff z to ~0 + pos keys compensating the old
  board world z), which moves board boxes and needs the place re-read; or accept and note.
- Then tick T15g2 [x] (Done-when gates already pass in run1; the strip was looked at this session).
- Also cheap and worth a look if time: S10 353 the remake rider reads about half the original's size
  in strip f336-f360 (pre-existing, pos track 351/354; place gate has no key at 353) = T20 note.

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

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the glowing
glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from
geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight stays at
0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05). NOTE: the labels gate's
`dark` metric is also sensitive to DEPTH-OF-FOCUS blur in front of the word (session 72) - when a
label regresses, check the shot's focus before touching materials.

## Measured numbers
- run1 (= new baseline): PASS contract/cuts/repeat/ground(0/242)/side(2/46)/slope(0/80)/steady/
  stance(9/517)/posture(3/67, median 1.30)/boots(259/259)/face(85/85)/skin/black/labels/glow/texts/
  player/own work/errors; FAIL place(median 1.3 within 1.3%, p90 5.3, 33 >10% - S16/S17 map + bell
  327/333)/between(37/313)/shape(15/133)/size(88%)/horizon(7/108)/things(32)/trees(11/13)/snow(x0.23)/
  colour(12.6, worst f49 31.9 - S02 rider, T19/T05c).
- Posture row budget (dist, 0.4 fails): misses 170 S07 0.54, 507 S15 0.43, 498 S15 0.40; borderline
  passes 357 S10 0.40, 204 S07 0.39, 90 S04 0.39, 291 S10 0.39, 102 S04 0.36, 333 S10 0.35,
  444 S12 0.32.
- Steady: max step 68 deg (S15 497->498); fast frames (>20 deg, >45 in 346-360) budget 15 of 517 -
  S15 now spends ~4 (497->498, 501->502, 502->503, 503->504), S10 347->348 is 44 (under 45).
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
  x0.86-1.16. turned() uses the trace with the (x,z)->(-x,-z) flip, so a half turn about the board's
  own normal counts as no turn - chain boardYaw in mod-180 terms.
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
  (hip-hang equalisation, ground trick) does NOT move projected boxes or orientations - no re-solve.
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
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail; the
  references: out/check-t15g-start.log (session-70 baseline, OLD things gate), out/check-t15g1-s73-
  final2.log, out/check-t15g2-s74-run1.log (current baseline). The things gate failing is T15j's,
  not a regression (it wobbles 30-32 between runs).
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
- **fit-t10c.mjs / fit-t10d.mjs replicas are NOT mirrored** (board-centric fits); if the hip-hang
  equalisation lands in applyShot, mirror it there too or re-check before trusting their numbers.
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
  S12 393/399 body floats above the board (hip-hang - session 75).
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