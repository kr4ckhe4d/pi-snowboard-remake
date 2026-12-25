# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 94: **T15m PARTIAL - mechanism BUILT and verified, then REVERTED to baseline** because it
regressed `legs` (a line that passed at baseline). The whole T15m mechanism (chest basis + toe
flip + head compensation + hands aim) lives in `out/t15m-s94/main.js` and
`out/t15m-s94/capybara.js` - restore with `cp out/t15m-s94/main.js src/main.js && cp
out/t15m-s94/capybara.js src/models/capybara.js` (src/riderdata.js is already in place and
generated). What the three check runs with the mechanism showed (out/check-t15m-s94-run1/2/3.log,
judged against the baseline out/check-t15h4-s93-run1.log):
- **chest: PASS in EVERY frame** ("the front of the jacket faces the same way as in the original
  in every frame"). Spot values match exactly: f0 -40, f54 -30, f204 +35 (=-325 wrapped), f351
  +170, f498 -50. NOTE: the chest gate passes INDEPENDENT of the toe flip (the basis z = R_u(a)*c
  is flip-independent) - the flip only serves stance/legs.
- **stance: PASS** 14/517 with the flip (limit 26).
- **face: 3/85 - IDENTICAL to baseline** (102/108/144/150 are the pre-existing fails): the head
  compensation (headQ' = qBody^-1 * qOld * headQ) is exact; the head solve does NOT need re-running.
- **legs: FAIL 7-8/517 (baseline 3: frames 195/273/357)** - THE REGRESSION. New fails: 107/108
  (S04), 194/195 (S07), 393/394 (S12), all "the hem is beside the board" (reach()[2] > 70 deg,
  the angle of hem-to-boots vs the board upright). These are flip frames. 273 (baseline fail) got
  FIXED by the flip. Three boot-bbox z-shift variants (-0.0125 -> 7, -0.0098 -> 8, 0 -> 8) did not
  settle it: the M-shift theory is inconclusive. NEXT SESSION: probe reach()[2] + flip-active +
  angle(u, boardUp) at 107/108/194/393 in-page, bisect the baseline with git stash, then fix -
  candidates: raise TOE_MAX only where angle(u, boardUp) is near 70 (unifyRider has both), make the
  flip a TYPED per-shot channel (the task lists "all of S01, all of S06, S15 up to f498" as fixed
  segments - maybe the trial froze flips per shot instead of toggling per frame), or flip about the
  world vertical. legs must return to <= 5.
- **hands: FAIL 39-40/133 (need <= 19; 72% within 0.35 head widths)** - mechanism works (all 133
  measured, no "missing") but ~20 hands are 0.43-0.58 off. Worst: 354/351/357/360 (S10 spin),
  192/204 (S07 spin), 78/84/90 (S04 crouch, the "second" hand), 393 (S12), 384/372/392 (S11),
  487 (S14), 231 (S08), 282 (S10). Probe the aim geometry at the worst frames: is the ray missing
  the shoulder sphere (nearest-point branch off), picking the wrong sphere hit, or is the target
  mapping (p/w interpolation between hands keys) stale at spin frames? ARM_REACH = 0.235 may be
  too short for some targets (mitten can only reach the sphere surface).
- **neck: FAIL 67-70/517 - the `neck` channel is NOT typed yet** (the mechanism only wires it:
  rk = riderScale * neck). Plan: probe reach()[3] per frame 0..516 in-page (TURNS-style loop), type
  a `neck` track into s03/s04/s05/s06/s09/s10/s12/s15 over the failing ranges (54-68, 102-113,
  121-128, 150, 242-250, 273-288, 393-394, 497-516) with factors ~1.15-1.35 (task's numbers: f54
  1.26, f102 1.22, f126 1.19, f249 1.16, f282 1.33, f499 1.19); scale the body and the head box
  grows with it ("cures both" the neck ratio and the small-head reads f54 x0.63 / f126 x0.73);
  iterate until <= 5 misses. The head CENTRE X is re-derived by unifyRider, so watch posture/place
  after typing.
- Everything else at baseline: place p50 1.2 / p90 2.9, size 95%, between 6/313, shape 139/139,
  ground/slope/side/steady/boots/goggles/skin/things/glow/labels/texts/player/errors PASS; the 9
  external fails (seen/extra/backdrop/trees/snow/colour + chest/hands/neck before) owned by
  T15m/T15n/T15f/T15e/T05c.
Commits this session: riderdata.js + generator + decisions + three check logs + snapshots + tick +
handoff (src reverted - the mechanism is in out/t15m-s94/, NOT in src at the end of session 94).

## What session 94 changed (do not revert)
- `src/riderdata.js` (GENERATED, committed): chest keys, hands keys (original mitten pixels + the
  original head box centre/width the gate maps them through) for S01-S15, plus `chestAt(id, f)`
  and `handsAt(id, f)` - linear interpolation clamped at the ends (the chest gate's way); a hidden
  (null) hand follows its neighbours' direction. Regenerate with `node
  scripts/make-t15m-data.mjs` if keys.json changes; the page must NEVER load reference/.
- `scripts/make-t15m-data.mjs`: the generator (reads keys.json, writes src/riderdata.js).
- `out/t15m-s94/main.js` + `out/t15m-s94/capybara.js`: the FULL mechanism (see Next step). NOT in
  src - restore by copying. The snapshots include the boot-group z-shift -0.0098 (see gotchas).
- `.ai/decisions.md`: the session-94 design decisions (chest construction, head compensation,
  flip rule, hands aim, neck plan).

## Next step (session 95)
1. Restore the mechanism: `cp out/t15m-s94/main.js src/main.js && cp out/t15m-s94/capybara.js
   src/models/capybara.js`. Smoke: `node tools/film.mjs eval` a seek at f0/f204/f351 and read the
   chest angle (expect -40 / +35 / +170) and body.userData.hands (two pixels, not "missing").
2. Fix the legs regression (frames 107/108/194/393, "hem beside the board"): probe in-page at
   those frames - reach()[2], whether the flip is active (board.quaternion vs the channel Euler),
   angle(u, boardUp) - and bisect the baseline (git stash) to see what the flip changed there.
   Fix so legs <= 5 (baseline 3: 195/273/357) with stance still passing (limit 26, was 14 with the
   flip). The task's own words: "all of S01, all of S06, and S15 up to f498 (running out until
   f504)" flip - a typed per-shot flip channel is a candidate design.
3. Type the neck channel (plan above), re-probe reach()[3] until the neck gate passes (<= 5 of
   517 misses).
4. Tune the hands aim until <= 19/133 miss (probe the worst frames listed above).
5. Full check judged against out/check-t15h4-s93-run1.log (no passing line may fail), then
   `compare S03 S05 S08 S10 S12 --zoom rider` sheets looked at one by one (the done-when's second
   clause). Done when: check passes chest, hands, neck, stance, steady, legs, face, posture,
   goggles, boots and no other line gets worse; the five compare sheets show the same poses.
Other open tasks after T15m: T15e (trees), T15f (snow/spray/seen), T15n (backdrop/extra), T17
(music), T18-T22. Do NOT chase the external fails (seen/extra/backdrop/trees/snow) under other
tasks; colour mean = T05c/T19-T21.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`. Stills MUST be at `--samples 4`.
   `python3 scripts/things-gate.py [--all]` (2 s). /tmp/frame-list.txt = the 99 key frames outside S16/S17.
2. Banner boxes: `node scripts/banner-boxes.mjs [frames...] > /tmp/banner-boxes.js && node tools/film.mjs
   eval "$(cat /tmp/banner-boxes.js)" > /tmp/banner-boxes2.json` (samples 1, geometric boxes only).
3. **The replica DISAGREES with the real gate on hex clustering**. Use it ONLY for per-thing
   direction; the FULL check is the authority for accept/reject; bisect by full check.
4. Look at renders: crop boxes (orig vs remake) with PIL and open with read. FRAMES are 720x1280
   PORTRAIT; boxes [x1,y1,x2,y2]; stills saved as shots/still/NNNN.jpg (4-digit). reference/frames
   are 3-digit zero-padded (024.jpg). compare --zoom rider sheets land in shots/compare/<shot>-rider-N.jpg.
5. `check` opens its player page at the END of the run (a fresh fetch of src/): never edit src/
   while a check is running; .ai/ files and scripts/ are safe. A check takes ~2.5 min - run it in
   the background with `& sleep 150` and grep the log.
6. Purity probes: snapshot scene state with COPIED values. Pixel probes: in-page same-task
   `canvas.toDataURL()` right after seek() works.
7. git stash / checkout one file for bisects is safe (remember to restore).
8. In-page solvers: seek per frame, recover the live transform chain, project candidates with
   cam.matrixWorld inverse + projectionMatrix, bisect. solve-t15h3.mjs is the template.
9. Chest/hands/neck probes: the gate's own formulas are in tools/film.mjs lines ~226-234 (REACH,
   chest(), HANDS, handsSay, chestAt) - copy them into an eval payload verbatim (the
   banner-boxes.mjs pattern extracts MEASURE from the tool the same way).

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom; (b) the surface behind the word is clearly darker than the glowing glyphs; (c)
MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from
geometry.boundingBox. NOTE withLabel SETS the material colour to the `unlit` argument at every
unlit frame - to change an unlit digit/label colour you must change the withLabel unlit argument,
not just the material in the factory. NOTE withLabel does group.add(mesh) - it RE-PARENTS the mesh
into the group; re-add it under its intended parent afterwards.

## Measured numbers
- Session-94 check WITH the mechanism (out/check-t15m-s94-run3.log): chest PASS every frame,
  stance 14/517, face 3/85 (= baseline), legs 8/517 (regression), hands 39/133, neck 68/517,
  place p50 1.2/p90 2.9, size 95%, everything else = baseline.
- Session-93 baseline (out/check-t15h4-s93-run1.log): gate set = the 9 external lines; place
  p50 1.2 p90 2.9, between 6/313, shape 139/139, size 95%, things 12/12, colour 11.9/24.1.
- keys.json S12 "above" keys: 405/414/426/435/444; horizon PASS since session 90.
- Lit windows (keys.json `lit`): gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234,
  bell 284-302, wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463.
- Original banner aspects: world shots ~4.2-4.3; resting map 3.75/3.88. Our world cloth 1.81x0.42 = 4.31.

## Rubric scores
Not reviewed (T15h3/T15h4/T15m are rig/map tasks; rubric scored in T18-T22).

## Calibration (reuse this)
- **The size gate** = sqrt(remake box area / original box area), in [0.75,1.33] on >=90% of the
  370 measured boxes; **place** = centre distance / 1280 in %, median <=2.5, p90 <=6, at most 3
  places >10%. **between** = at the midpoint frame of every key pair with >1 frame between, the
  remake centre must be within 9% of frame height (115 px) of the straight line between the two
  original centres, at most 9 of ~313 may miss (only CENTRES).
- **The shape gate** = width-to-height of each thing box beside the original's, wanted x0.69-1.45,
  at most 2 of ~133 may miss.
- **The chest gate**: every frame f <= 516 with a chest key in its shot; the measured angle (body
  +z vs the camera direction, both made square to the body's +y column, in degrees about that
  column: 0 towards us, -90 left edge, +90 right edge, 180 away) must be within 45 deg of the
  LINEAR interpolation of the shot's chest keys (clamped at the ends) in >= 90% of frames.
- **The hands gate**: body.userData.hands = [mitten on the body's -x side, the other]; at the 84
  hands key frames the projected mittens are compared with the original's pixels mapped through
  the head boxes: to = q + (o - p) * (w_remade / w_orig) (centres p/q, widths w); >= 85% of the
  ~133 hands within 0.35 head-widths.
- **The neck gate**: reach()[3] = |head middle - hem| / |body matrixWorld column 1|, per frame
  0..516; within 12% of its median in all but 5 frames. It is scale-invariant in the normal
  branch; it grows only when the line of sight passes the boots farther than straight legs +
  torso reach (the D > Lmax branch) - the neck channel (body scale) cures it by lengthening the
  reach.
- **keys.json boxes are "the visible part only"**; `covered` boxes are not counted. MEASURE is
  geometry-based (sprites excluded, transparent<0.1 excluded, clipped boxes counted as drawn) -
  SHARPNESS/FOCUS MOVES NO GEOMETRIC GATE. MEASURE walks every drawn mesh under the root INCLUDING
  child meshes and the transparent digit plane (opacity 1 counts); the body box includes the boots.
- **The things gate**: per thing k-means-ish colour groups of the middle 80% of the box over ALL
  key frames outside S16/S17; at most 12 total. check renders key frames at 4 samples.
- **horizon "above"** = CAMERA-ONLY metric: is = (1 - tan(pitch)/tan(fov/2))/2; "above" needs is <= 0.02.
- **The compressed course (~13.5 m vs ~30 m)**: a single camera per key can match the 8-thing box
  CENTRES at 534-550 but NOT their sizes - the per-thing scale ramps + banner z offset + scaleRoot
  fix that. Do not try to fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; `still` only overwrites listed frames.
- **The face/goggles/legs/stance/posture/ground/boots/side/slope/steady gates** as in
  tools/film.mjs; the external gates seen/extra/backdrop are owned by T15f/T15n; trees by T15e;
  snow by T15f; colour mean by T05c.
- Lens CoC at rest with lens 0.06: ~3 px on the 22.1 m cloth at focus 60, ~0.4 px at focus 24.

## Gotchas (carry forward every one that still applies)
- **T15m mechanism (out/t15m-s94/)**: unifyRider(rider, camPos, chestDeg) builds the chest basis
  z = R_u(chestRad) * c (c = camera dir made square to the jacket axis u), x = u x z; the head
  compensation headQ' = qBody^-1 * qOld * headQ keeps the head's WORLD rotation exact (face 3/85 =
  baseline - verified). qOld MUST be computed from the UN-flipped boot line (it is the baseline
  body orientation the head solve was done against). The flip (board.quaternion.multiply(A_FLIP),
  local Ry(180): deck normal unchanged, so slope/side/ground/turned() hold) is what regressed
  legs - see Next step.
- **The chest gate is flip-independent**: the basis z faces the chest angle regardless of the
  board. The flip exists only for stance/legs. Do not "simplify" by dropping the basis when the
  flip does not fire.
- **applyShot resets head.rotation.x/y/z (Euler) every call**, so the compensated head.quaternion
  cannot leak across seeks; body.rotation.x/y/z are reset the same way (x = fold, y = 0, z = lean).
  Any NEW derived transform needs the same audit (the repeat gate catches leaks).
- **Boot bbox z-centre ~ +0.0098** (toe sphere +0.1425, lower strap -0.123): relevant to any
  half-turn-of-the-board work (the boots'-midpoint M shifts by 2*c_z under a local Ry(180) when the
  bbox is not z-symmetric). The snapshots carry bg.position.z = -0.0098 - keep or remove it per
  what the legs probe shows.
- **aimHands runs after the second bridgeLegs and before the ground trick** (the trick scales about
  the camera, so the mitten stays on its ray). headBoxScreen replicates the tool's MEASURE head
  walk exactly (stride 1 under 4000 verts, clamped, rounded) - keep it in sync if MEASURE changes.
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs, not the js; the page must never
  import from reference/.
- **The 554->555 join is seamless by typed equality**: s16/s17 scaleRoot + clothY join values and
  the focus 24 must stay equal in both files for any banner/focus edit.
- **Banner trim/studs/digits are CHILDREN of the cloth** (clothParts = [cloth]); the digit plane
  is the cloth height (0.42); glyph fill = textCanvas `fill` (0.75 banner, 0.62 default).
- **Rack focus is the crisp-digits lever, not scale**: q/fy scale the box; focus removes the blur.
- **S06 144/150 head keys are deliberate pre-solve** (face mass in the bauble window); type-head.mjs
  re-types ALL shots from a fresh solve - ALWAYS restore those two keys after any full head re-type.
  The head solve does NOT need re-running for T15m (the head world transform is unchanged).
- **S12 wreath world moved ~6 m nearer at 426-444**; the 450/454 wreath keys are unchanged for the
  S12->S13 cut; do not "fix" the 444->450 jump without checking the cut.
- **effects.js groove material swap is per-frame state (gmapWarm)**; the trail spark emission
  re-sets the spark draw range AFTER the pool loop; keep that order.
- **banner posts (extras) scale by s*srv** (main.js ~402).
- **out/s16-cams.json holds the s88 RELATIVE solve** (misleading). Absolute typed values: src/shots/s16.js.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **Head keys change the rider SILHOUETTE against every measured box it passes**: after ANY head
  reshape/solve/typing, watch things and place, not just face/legs.
- The offline things replica cannot reproduce the gate's clustering; bisect by full check.
- applyShot must reset EVERY Euler component of any transform unifyRider derives; audit any new
  derivation. applyShot runs ONCE PER LENS SAMPLE.
- Post-unify, lean/crouch-fold are head-ray knobs only - the jacket axis comes from M->head. The
  offline fitters do NOT mirror unifyRider; mirror it before trusting predictions.
- The slide branch's side is a q2 criterion; 357 is an accepted q2 miss. Limit 5, now 3.
- Probe matrices by VALUE (copy elements); live references alias and fake purity. Pixel diffs:
  same-task canvas.toDataURL() after seek() is valid.
- Anything applyShot DERIVES (head.position, body.rotation.y) must be RESET at the top of every call.
- q2 is essentially angle(M->head, boardUp): the head's screen place pins it.
- The board's 180 deg re-signs preserve the board's world matrix; boots are children of the board.
- The ground trick (scale about the camera) commutes with the derivation. Keep unify BEFORE it.
- `check` fetches src/ again for its player page at the END of the run - never edit src/ mid-check.
- The per-material fill override (fillT/noCut) is surgical and safe; a GLOBAL sky/hemi raise was
  rejected. Do not switch to global light.
- Bauble albedos: darkening REGRESSED earlier; session 80 committed GREEN #3f6a3e / GOLD #8a5248
  anyway. Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson knits
  need `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e); the digit AREA caps the
  tan cluster.
- Frames are 720x1280 portrait; boxes [x1,y1,x2,y2]. Still files are shots/still/NNNN.jpg (4
  digits); reference/frames are NNN.jpg (3 digits, zero-padded).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT lowers it).
- **264 bell sliver: DO NOT RETRY.** Proof in .ai/decisions.md session 77.
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off vertically.
- **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail;
  references: out/check-t15g-start.log ... out/check-t15h3-s92-run2.log,
  out/check-t15h4-s93-run1.log (the current baseline).
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a
  dark map per-texel; keep the fill uniform. The fill lifts every box median: after any global
  light change re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin**
  (and after any unifyRider change) - and re-check things/place after typing. EXCEPTION: the T15m
  head compensation keeps the head's world transform EXACTLY (verified face 3/85) - no re-solve.
- The object sheets light the model neutrally: judge things by probe/gate numbers, SHAPE by sheets;
  judge COMPARE-sheet colours from full-res still crops.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO emissive.
- **Vertex colours multiply the material colour.** The edit tool is atomic; surgical multi-line
  source surgery = python heredoc.
- **The stance sign trap**: stance' = folded(boardYaw - bt). **fitLock in src/shots is OFFLINE-ONLY**.
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.** Small bright dots do
  not survive a cascaded gaussian; COMP_FRAG add tinted warm.
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert().
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.** keys.json box names can be wrong.
- **Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN camera.**
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; lean + tips toward -x; rider's LEFT is +x; board length axis body-local x; rider faces +z.
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y after.**
- **s03's rider pos is the module-level `const riderPos`**. **Dense pos/lean/boardOff tracks are
  linearly re-interpolated between new fitted keys.** NOTE: track() is a Hermite spline with
  tangents (NOT linear) - values BETWEEN keys are not simple lerps; probe the page for exact
  captured values. (The chest channel is the exception: the gate interpolates LINEARLY, and
  riderdata.js does too.)
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- The map lean keeps the 3D centre, not the screen centre: re-check place on S17 after any lean change.
- The original map is a tilted diorama: every front face is seen from ~25-30 deg above the face
  normal at the resting 68.8 deg camera; in our flat world each thing leans back 40-62 deg.
- **The wreath root scale knob is DEAD**: main.js scales only extras.wreath for the wreath, so S17's
  `wreath: 1.65` never scales the measured wreath. Do not "fix" the knob blindly; it needs its own task.
- **banner2027 in S16 is special**: per-key place z (bz slide) + scaleRoot shrink + clothY fy + posts scale s*srv.

## Known problems / blockers
- **External failing gates** (T15n extra/backdrop, T15f seen/snow, T15e trees): all fail at
  baseline; do not chase under other tasks. T15m owns chest/hands/neck - chest is DONE in the
  mechanism (out/t15m-s94/), hands/neck are the open work.
- **T05c (pre-existing)**: colour mean ~11.9 - owned by T19/T20/T21 EXCEPT S02.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks; S12 trail thin.
- **T15g2 residuals (accepted)**: S10 339-347 board underside (T20); S10 353 rider ~half size (T20);
  S05 upright arms-out (T19); S12 393/399 torso floats left of the boots (T19/T20).
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma at 660-674.
- **T15h4 residuals (accepted)**: 526 clipped box sizeX 0.81 + centre 8%; fy zigzag 537-550 chases
  small-box noise; banner2026 centres 12-38 px high; the resting trail reads thicker than the
  original's thin line (S17 - trail shape = T15f family).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it.
- S06 144/150 head gaze is pre-solve on purpose (things merge) - re-test things before touching those keys.
- S12 residual views: 393/399 horizon row smaller than the original's; shadow bands a touch strong;
  spray shape (grains vs cloud) = T15f.
- face gate pre-existing fails: 102/108 S04 tilt (+25/+29 vs +4), 144/150 S06 T place - identical
  at baseline and with the T15m mechanism (the head does not move).