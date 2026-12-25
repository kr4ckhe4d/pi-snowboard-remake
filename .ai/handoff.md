# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15g1 ("The rider's build and the posture") is **DONE** (session 73, commit db730f6).
`check` out/check-t15g1-s73-final2.log: PASS contract/cuts/repeat/ground(2/242)/side(2/46)/steady/
stance(9/517)/**posture(2/67, median 1.30)**/boots(259/259)/**face(85/85)**/skin/black/**labels**
(weakest x0.52)/glow/texts/player/own work/errors. FAIL place/between/shape/size(88%)/horizon/
slope/things(32)/trees/snow/colour - ALL external owners (T15h/T15g2/T15j/T15e/T15f/T05c/T19-21);
the PASS set is identical to the session-73 baseline (out/check-t15g1-s73-base.log, whose `tail -60`
cut only the first `contract` line). Posture misses are now ONLY 170 S07 and 507 S15 - size/
distance reads (remake head x1.59/x1.29 of the original's) owned by T19/T20.

## What session 73 changed (do not revert)
1. **The crouch folds**: new `CROUCH_FOLD = 0.45` (rad per unit) exported from src/models/capybara.js
   next to CROUCH_DROP. main.js applyShot sets `rider.body.rotation.x = fold` and compensates the
   pivot at the HIPS: `body.position.y = 0.07 + BODY_CEN*(1-rk) - CROUCH_DROP*cr + HIP_Y*(1-cos fold)`,
   `body.position.z = -HIP_Y*sin fold` (rotate about the origin then shift so the hip point stays).
   Mirrored in scripts/fit-t02.mjs setPose. **fit-t10c.mjs / fit-t10d.mjs replicas are NOT mirrored**
   (board-centric fits; their body box is now slightly stale if re-run - re-check before trusting).
   bridgeLegs re-aims the legs in body space so the bridge survives the fold automatically.
2. **s12.js**: crouch `[[393,0.15],[399,0.15],[405,0.5],[414,0.2],[426,0.5],[444,0.9],[450,1.1],[454,0.9]]`
   (the old single key clamped 393-425 at 0.6; the drops stay small because the original's head at
   426-454 is already 1.0-1.2 head sizes - a deeper drop breaks posture before the fold reads);
   armL/armR wrapped in front at 426-454 `[-0.25,-0.9,0]` (the old 0.4 spread read as arms at the
   sides on a standing rider). riderScale=boardScale 0.85 flat 426-454 KEPT (session 72).
3. **Clamp fixes**: s07 crouch `[[165,0.1],[186,0.15],[204,0.6]]` (the jump beats were parked at
   0.6); s14 crouch `[[464,0.6],[477,0.6],[483,0.6]]` (an attempt at 0.25-0.35 RAISED the head above
   baseline at 471/477 - the fold carries the drop, values stay); s10 crouch adds `[351,0.6],[354,0.7]`
   (spin tuck) and `[357,0.2],[360,0.2]` (the landing EXTENDS, original up 1.26); s04 114 crouch
   0.6->0.35 (swing-up); s13 crouch `[[455,0.4],[459,0.3]]` (remake read the head low there).
4. **Head solve re-run three times** (after each crouch change; scripts/solve-head.mjs -> out/solve-
   head.json, scripts/type-head.mjs): 85 frames, 0 predicted fails, clamps f192 20.3px / f204 7.9px /
   f211 1.9px / f348 18.3px. face 85/85 throughout.
5. Logs: out/check-t15g1-s73-base.log (session start), -run2.log (first fold, tail only),
   -final.log, -final2.log (final, after the s14 revert + solve).

## Next step (session 74)
**T15g2** ("The big jump and the hanging hips"), the next `[ ]` task:
- slope: S10 340-347 (board nose-to-camera/upright until f346; gate names 342/345) and S15 498/501
  (board must point at the camera; steady allows 330 in S15, slope only 2 misses); S10 360 rider/
  board sides wrong (board 28% off).
- hip-hang: S02/S04/S05/S12/S13 hips hang up to 1.4x the upper-body length in front of/behind the
  boots. **The S12 393/399 case seen on the sheet: the remake's body FLOATS above the board** -
  boardOff z 0.45 at 399 pushes the board 0.45 m forward of the hips and the trouser bridge (LMAX
  0.185) cannot span it, so jacket/hem hang with a gap. Enlarging the body about the camera until
  hips and boots are equally far leaves the picture unchanged (tried upstream: no line worse).
- Then `node tools/film.mjs check`: posture must stay PASS (currently 2/67, budget 10; borderline
  rows 357 S10 0.40, 204 S07 0.39, 498 S15 0.40, 90 S04 0.39, 291 S10 0.39 can flip - watch them),
  labels/face/size must not move off final2, no line that passed in run2/final2 fails.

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
- final2: PASS contract/cuts/repeat/ground(2/242)/side(2/46)/steady/stance(9/517)/
  **posture(2/67, median 1.30)**/boots(259/259)/**face(85/85)**/skin/black/**labels**/glow/texts/
  player/own work/errors; FAIL place(median 1.2 within 1%, p90 5.3, 33 >10% - S16/S17 map + bell
  327/333 external set)/between/shape/size(88%)/horizon(7/108)/slope(4/80)/things(32 - T15j, wobbles
  30-32 between runs)/trees(11/13)/snow(x0.23)/colour(12.6, worst f49 31.9 - S02 rider, T19/T05c).
- Posture row budget (dist, 0.4 fails): 170 0.54, 507 0.43 (misses); 357 0.40, 498 0.40, 204 0.39,
  90 0.39, 291 0.39, 102 0.36, 333 0.35, 444 0.32 (borderline passes).
- Fill constants: FILL_T 0.035, FILL_LIT 4.0, K_MAX 10 (src/shadefill.js). Black gate margin depends
  on FILL_T - do not lower it globally without re-checking black. Gate vs probe: probe <= 13.

## Rubric scores
Not reviewed (T15g1 is a build/posture task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The posture gate**: headOver = head-box centre minus board-box centre, divided by sqrt(head box
  area), per key frame with both boxes uncut; >=85% within 0.4 head sizes. Original median 1.36.
  The remake's median is now 1.30. The body box INCLUDES the head (body top == head top); the board
  box excludes the boots.
- **The crouch**: CROUCH_DROP 0.10 body-local per unit + CROUCH_FOLD 0.45 rad/unit hip pivot
  (session 73). Head drop per unit ~0.115 m (drop) + ~0.1 m (fold at 0.45 rad). At S12 distances
  that is ~0.3-0.4 head sizes per unit - posture budget is the binding constraint, the fold is what
  makes it READ.
- **The labels gate**: per lit label frame, `letters()` on the word box: bright = min of the two
  halves' 92nd percentile of the high-pass (L - two box blurs, R = 0.45*h), dark = -max of the two
  8th percentiles; bad when dark > max(15, 2*o.dark) ("dark lettering") or clear = bright ratio < 0.5.
- **The skin gate**: four 8x8 samples as parts of the measured head box around the face marker -
  hood [.04,-.53], "face behind the lens" [.04,-.27], cheek [-.2,0], muzzle [-.03,.13]; radius
  max(3,.03*w); 32 near frames; medians, Lab <= 12 each.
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
  the head's world orientation -> RE-RUN the solve** (session 73 did it three times).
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
  references: out/check-t15g-start.log (session-70 baseline, OLD things gate), run2/final2 logs.
  The things gate failing is T15j's, not a regression (it wobbles 30-32 between runs).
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
  (including `crouch` and now body.rotation.x/z); applyLight/applyGlow reset every light they touch.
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

## Known problems / blockers
- **T05c (pre-existing failing line)**: colour mean 12.6, worst f49 31.9 (S02 rider) - owned by
  T19/T20/T21 EXCEPT S02 (S02-only light/material work). S02 also reads: rider ~1.5x too big on
  screen, head turn wrong, rider too dark (T19), sun/long shadow missing (T19).
- **T15g1 residuals (accepted)**: posture misses 170 S07 / 507 S15 (size/distance reads, T19/T20);
  borderline posture rows 357/498/204/90/291 at 0.39-0.40; S10 360 landing read (reclined torso +
  white bib gap between the boots - the known trouser-sliver/knee-pad build note; fix idea: raise the
  hem a touch or shrink the pads, they are extras - pose itself is T20); S05 upright arms-out (T19);
  S12 393/399 body floats above the board (boardOff span > leg LMAX - T15g2 hip-hang).
- **The new-tool geometry gates**: T15g2 (slope S10 340-347/360 + S15 498/501 + hip-hang), T15h
  (horizon above S12 405-444 + S16 534-550, S16 camera drift = between/shape map failures), T15j
  (things share gate, 32 wrong).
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
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it in T15g2.