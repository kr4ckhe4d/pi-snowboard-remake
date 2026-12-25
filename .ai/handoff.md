# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15g1 ("The rider's build and the posture") is **PARTIAL** (session 72). `check` out/check-t15g1-run6.log:
PASS contract/cuts/repeat/ground(2/242)/side(2/46)/steady/stance(9/517)/**posture(5/67, median 1.32)**/
boots(259/259)/**face(85/85)**/skin/black/**labels**(weakest x0.52)/glow/texts/player/own work/errors.
FAIL place/between/shape/size(87.9%)/horizon/slope/things(31)/trees/snow/colour - ALL external owners
(T15h/T15g2/T15j/T15e/T15f/T05c/T19-21); size is at baseline level (88% at baseline) and the residual
size fails are: S02 32/49 head, S03 51/54, S04 102, S05 126 (T19 pose reads), S07 170/204, S10 333-357
(T20), S09 264 bell x2.05 (T15i bell), S15 498 board (T15g2 end-on), S16/S17 map boxes (T15h), S11 384
board x0.66 (left, 1 box). posture misses now 170 S07, 102 S04, 507 S15, 354 S10, 333 S10 (498 dropped
out, 333 is new). NO line that passed in run2 fails; labels went FAIL->PASS.

## What session 72 changed (do not revert)
1. **src/shots/s11.js**: `focusDist = track([[361,7.57],[372,6.44],[384,6.07],[392,5.94]])` and
   `focus: tf => focusDist(tf)` - pins the lens focus to the BASELINE auto-focus distances (measured
   in a worktree at bb091b9). Reason: the freepose refit moved the rider ~1 m back at 384/392;
   autofocus follows the rider head; the beanie sat 1.2 m in front of the focal plane (0.27 m at
   baseline) and the rib blur deepened the word's negative local-contrast ring (the labels gate's
   `dark`) from 11.9 to 13.5+ until check read "dark lettering". Verified: dark 11.89/11.59 vs
   threshold max(15, 2*o.dark). If the s11 rider pos ever moves again, RE-MEASURE these distances
   (worktree trick: `git worktree add /tmp/wt-pre <pre-refit commit>`, symlink reference/, eval
   camera.distanceTo(head) at the keys).
2. **Dips + headScale back, partial**: s09 riderScale=boardScale ramp [[240,0.75],[249,0.83],[258,0.88],
   [264,0.97],[272,1]] (the old shape - the "0.85 flat" of session 71's plan OVERSHOT 258-264) plus
   headScale [[240,1.06],[249,1.05],[258,1.06],[264,1.08],[272,1]] for the three head boxes at
   x0.72-0.74; s12 riderScale=boardScale [[393,1],[420,1],[426,0.85],[454,0.85]]; s13 [[455,0.9],
   [463,0.9]]; s14 [[464,1],[471,0.95],[477,0.95],[483,1],[487,1]]. Freepose fits out/fit-t15g1-run3/
   4/5.txt typed with scripts/type-freepose.py --apply. S12/S13/S14/S09 rider size boxes now all in
   range; posture stayed PASS with the dips.
3. **Head solve re-run** (scripts/solve-head.mjs -> out/solve-head.json, scripts/type-head.mjs) after
   the lean refit: face 85/85 (was 5/85 misses). 0 predicted fails; clamps f192 21px, f204 8px,
   f211 2px, f348 18px.
4. A per-label emissive **drive knob was tried and REVERTED** (props.js withLabel 4th arg + main.js +
   beanie.js 0.5): the glyph pixels clip at ~253 at any drive above ~1.5, so `dark` barely moved
   (13.3) - do not retry material-side fixes for the labels gate; the focus pin is the lever.
5. Logs: out/check-t15g1-run3.log (after dips flat), -run6.log (final). Fits run3/run4/run5 typed.

## Next step (session 73)
1. **Crouch tuning - the last build item of T15g1.** The done-when sheets (compare S02 S05 S12 --zoom
   rider, looked at session 72) show the build reads (head ~half body, hem at the boots, cream
   trouser sliver) BUT s12 444/450 stand upright where the original crouches, and the posture misses
   333/354 S10 read head too HIGH (1.4 up vs 1.0) while 170 S07 / 507 S15 read head too LOW (1.0-1.2
   vs 1.6-1.7). The crouch channel exists (tracks in s04/s07/s10/s12/s13/s14); crouch 1.0 drops the
   body CROUCH_DROP=0.10 body-local ~0.25 head sizes (src/models/capybara.js exports it); the fitter
   compensates centres, so crouch is for the FOLD (visual), tune against the posture line
   (/tmp/posture-cmp.py gives the full table) and the sheets. After ANY crouch change the head origin
   moves -> RE-RUN scripts/solve-head.mjs + type-head.mjs (handoff rule).
2. Then `node tools/film.mjs check`: posture must stay PASS (<=10 misses of 67), labels/face/size must
   not move off run6, no line that passed in run2 may fail. Then re-look `compare S12 --zoom rider`
   (crouch at 426-454) and, if the build clause is satisfied, TICK T15g1.
3. T15g2 next (slope S10 340-347/360 + S15 498/501, hip-hang). The S12 fan spray blowing the rider out
   at 426/444 and the S05 upright arms-out are T15f/T19 - do NOT fix them here.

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
5. Posture tables: /tmp/posture-orig.py and /tmp/posture-cmp.py - rerun both after every check.
6. /tmp/letters.py + /tmp/letters2.py replicate the labels gate's `letters()` (high-pass local
   contrast, bright/dark quantiles) on a rendered still vs the reference frame - use before/after any
   label change (boxes: beanie 384 [93,768,297,835] remake / [86,770,324,822] original; 392 [89,757,
   282,821] / [80,762,306,818]).

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the glowing
glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from
geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight stays at
0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05). NOTE: the labels gate's
`dark` metric is also sensitive to DEPTH-OF-FOCUS blur in front of the word (session 72) - when a
label regresses, check the shot's focus before touching materials.

## Measured numbers
- run6 (final): PASS contract/cuts/repeat/ground(2/242)/side(2/46)/steady/stance(9/517)/
  **posture(5/67, median 1.32)**/boots(259/259)/**face(85/85)**/skin/black/**labels**/glow/texts/
  player/own work/errors; FAIL place(median 1.0, 33 >10% off - S16/S17 map + bell 327/333 external
  set)/between/shape/size(87.9%)/horizon(7/108)/slope(4/80)/things(31 - T15j share gate)/trees(11/13)/
  snow(x0.23)/colour(12.6, worst f49 32 - S02 rider, T19/T05c).
- Fill constants: FILL_T 0.035, FILL_LIT 4.0, K_MAX 10 (src/shadefill.js). Black gate margin depends
  on FILL_T - do not lower it globally without re-checking black. Gate vs probe: probe <= 13.

## Rubric scores
Not reviewed (T15g1 is a build/posture task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The posture gate**: headOver = head-box centre minus board-box centre, divided by sqrt(head box
  area), per key frame with both boxes uncut; >=85% within 0.4 head sizes. Original median 1.36-1.38.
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
  nod x, tilt z); headNod/yaw/tilt tracks keyed AT the 84 face frames only. solve-head.mjs +
  type-head.mjs re-solve them; type-head is idempotent.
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
  references: out/check-t15g-start.log (session-70 baseline, OLD things gate), run2/run6 logs. The
  NEW things gate (dfcb27b) failing is T15j's, not a regression.
- **THREE.Color is linear; canvas pixels are sRGB**.
- **A mapped material's emissive must not ride a dark map per-texel**; keep the fill uniform.
- **The fill lifts every box-median**: after any global light change, re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean AND after any change that moves the
  head origin (crouch, riderScale, headScale)** - session 72 did it after the lean refit; do it again
  after the crouch tuning.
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
- **A worktree renders need reference/ symlinked in** (`ln -s $PWD/reference /tmp/wt-pre/reference`);
  ROOT is derived from the tool's own path, so run `node /tmp/wt-pre/tools/film.mjs` from anywhere.
- **The s11 rider's z and the focus are coupled through autofocus** - see session-72 change 1.

## Known problems / blockers
- **T05c (pre-existing failing line)**: colour mean 12.6, worst f49 32 (S02 rider) - owned by
  T19/T20/T21 EXCEPT S02 (S02-only light/material work).
- **T15g1 leftover**: crouch tuning (see Next step 1) - the only thing between now and the tick.
- **The new-tool geometry gates**: T15g2 (slope S10 340-347/360 + S15 498/501 + hip-hang), T15h
  (horizon above S12 405-444 + S16 534-550, S16 camera drift = between/shape map failures), T15j
  (things share gate, 31 wrong).
- **The remaining external gates**: trees 11/13 (T15e), snow x0.23 (T15f), S12 fan spray blow-out at
  426/444 (T15f), S05 upright arms-out + S02 head turn reads (T19).
- **T15i**: the bell's shape (slender flared rim, small holly, flat bow) - geometry moves the measured
  bell boxes, needs a re-fit after; S09 264 bell x2.05 is its size face.
- Camera framing residuals: f333 wreath clips (T20); f459 arm covers house sign (T21); f513 banner2027
  digit overlapped by the fly-by spray + mitten (T21); S16 546 compressed (accepted); S16 526/531
  grazing groove (accepted).
- Ornaments lose chroma in the full blur at 660-674: accepted.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller; S02
  long rider shadow missing (T19).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).
- New build visual notes: the cream trouser sliver plus the knee pads read as one white bib between
  the boots at close range - the original shows a cleaner sliver; if a future sheet looks wrong,
  raise the hem a touch or shrink the pads (they are extras, no measured box depends on them).
- side gate: 102 S04 is a new miss (2/46, still PASS at the 90% limit) - watch it in T15g2.