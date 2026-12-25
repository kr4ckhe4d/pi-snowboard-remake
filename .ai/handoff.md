# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 97: **T15m DONE - hands was the last open line and it was one sign error in aimHands.**
Everything in T15m's done-when passes: check (out/check-t15m-s97-run1.log) passes chest, hands
("all 131 hands are where they are in the original"), neck, stance, steady, legs, face, posture,
goggles, boots; and `compare S03 S05 S08 S10 S12 --zoom rider` (12 sheets) was looked at one by one -
every gated hand frame shows the original's mittens. Failing set is now 6 of 36: seen, extra,
backdrop, trees, snow, colour - all pre-existing external gates (T15f/T15n/T15e/T05c).

What session 97 landed (committed 37d9217 + 16234ff):
- **hands FIX** (src/models/capybara.js aimHands): the ray-sphere roots were `-b +- sqrt(disc)`
  instead of `b +- sqrt(disc)`. b = (shoulder-cam).(ray) is always positive, so both roots were
  negative, t clamped to 0, _at = camera position, and every sphere-branch arm aimed from the
  shoulder AT THE CAMERA - the mitten then projects exactly on the shoulder (a point on the
  camera->shoulder ray projects on the shoulder). 88 of 133 hands "passed" by luck (target within
  0.35 head widths of the shoulder projection), 45 missed. The near branch (disc < 0,
  tStar = max(0, b)) was already correct. Probe before/after in /tmp (see Probe workflow): sphere
  off went 0.36-0.57 -> 0 exactly on all 133.
- **The 4 remaining probe misses are near-branch and UNMEASURED by the gate** (its MEASURE head box
  is clipped at those frames; it counts 131 hands, the probe's own uncut filter 160): S12 405 first
  1.77, S07 170 first 0.58, S07 174 first 0.42, S15 507 second 0.375. Left alone on purpose: closing
  them needs the arm stretched past ARM_REACH 0.235 (0.5+ for S12 405 = mittens hanging half a rider
  tall in every frame) for frames no gate measures.
- Compare sheets: gated hand frames match everywhere (S10 spin 348/351/354/357/360, S12 393/399/454,
  S03 60/72/77, S08 222/231, S05 120/126/134). Residual reads owned elsewhere: S05 upright vs lean
  (T19), S08 212 left-arm channel + 239 spray over rider (T15f), S10 353 half size (T20), S12 426/444
  left arm from the clamped interpolation of the 393 key (no hands key there), S03 54/57 framing
  (T21), S10 273/282 torso reads bulkier though chest passes every frame.

## Next step (session 98)
T15m is closed. The next task in list order whose dependencies are met is **T15e (spruces / trees)**
- T05c waits for T15/T19/T20/T21 by its own note. T15e: `check` passes `trees` (dark fir green behind
  each shot; now 0.1-8.8% vs the original's 5.5-30.6% in 12 of 13 shots) and `black`, `object tree`
  holds up beside reference/objects/trees.jpg, no line that passed fails. Baseline for the trees line
  is in out/check-t15m-s97-run1.log. Remember the trees gates: `trees` = dark green share above the
  snow per shot; `seen` (T15f) also counts trees hiding the rider.
After T15e: T15f (snow grain x0.23 vs wanted 0.4-2.5, spray shapes, seen 31/259), T15n (backdrop
116/359, extra 17), T17 (music), then T18-T22. Do NOT chase seen/extra/backdrop/snow/colour under
other tasks; colour mean = T05c/T19-T21.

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
   the background with `& sleep 175` and grep the log.
6. Purity probes: snapshot scene state with COPIED values. Pixel probes: in-page same-task
   `canvas.toDataURL()` right after seek() works.
7. git stash / checkout one file for bisects is safe (remember to restore).
8. In-page solvers: seek per frame, recover the live transform chain, project candidates with
   cam.matrixWorld inverse + projectionMatrix, bisect. solve-t15h3.mjs is the template.
9. Chest/hands/neck/legs probes: the gate's own formulas are in tools/film.mjs lines ~226-234
   (REACH, chest(), HANDS, handsSay, chestAt) - copy them into an eval payload verbatim.
   HANDS probe of session 97: /tmp/probe-hands-gen.mjs builds the payload from src/riderdata.js
   HANDS_Sxx + reference/keys.json head boxes; it imports /src/riderdata.js and /src/models/capybara.js
   IN THE PAGE (both served; module cache makes them the same instances main.js uses) and reports per
   hand: off, branch (sphere/near), disc, D (perp distance shoulder->ray), L, mdist, gn/gf, at/to.
   arms are reachable as `mitten.parent`; __film.objects exposes head/body/board/bootL/bootR only.
   SESSION-95/96 TRAPS: the tool's middle() returns the LOCAL bbox centre transformed by o.matrixWorld
   (forgetting the transform gave reach[3] = 11.5); any angle helper must divide by both lengths;
   bootL.matrixWorld can be stale right after the ground trick - call updateWorldMatrix(true, true)
   before reading it; Matrix4 has no transformPoint (use Vector3.applyMatrix4); Vector3 has no invert.
   NECK probe: /tmp/probe-neck.js loops f 0..516 and returns reach()[3]; median 0.4063, band 12%,
   <=5 misses. Legs probe: /tmp/probe-legs.js (q2 = reach()[2], limit 70, <=5 misses).

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom; (b) the surface behind the word is clearly darker than the glowing glyphs; (c)
MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from
geometry.boundingBox. NOTE withLabel SETS the material colour to the `unlit` argument at every
unlit frame - to change an unlit digit/label colour you must change the withLabel unlit argument,
not just the material in the factory. NOTE withLabel does group.add(mesh) - it RE-PARENTS the mesh
into the group; re-add it under its intended parent afterwards.

## Measured numbers
- Session-97 run1 (out/check-t15m-s97-run1.log): hands PASS (all 131), chest PASS every frame, neck
  PASS, legs 3/517 (S07 194-195, S10 357), stance 14/517, steady PASS, face 3/85, posture 8/68,
  goggles 1/14, boots 259/259, ground 242/242, slope 80/80, side 2/46, place p50 1.2/p90 3.2 (2 far:
  bells 327/333), between 6/313, shape 139, size 92%, horizon PASS, skin PASS, things 12/12, black
  PASS, labels/glow/texts/player/own work/errors PASS. FAIL: seen 31/259, extra 17, backdrop 116/359,
  trees 12/13 shots, snow x0.23, colour 11.9 worst 24.1.
- Session-96 run3: same but hands 38/131 FAIL, seen 30, things 13 FAIL, colour worst 23.4.
- Session-93 baseline (out/check-t15h4-s93-run1.log): chest/hands/neck FAIL, seen 33, colour 11.9/24.1,
  things 12/12 PASS; external seen/extra/backdrop/trees/snow fail at baseline.
- keys.json S12 "above" keys: 405/414/426/435/444; horizon PASS since session 90.
- Lit windows (keys.json `lit`): gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234,
  bell 284-302, wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463.
- Original banner aspects: world shots ~4.2-4.3; resting map 3.75/3.88. Our world cloth 1.81x0.42 = 4.31.

## Rubric scores
Not reviewed (T15m is a rig/map task; rubric scored in T18-T22).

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
  ~131 hands within 0.35 head-widths. The gate's head box is the tool's MEASURE walk (subsampled
  vertices, skips invisible subtrees) - headBoxScreen (capybara.js) is a close replica but NOT
  identical at uncut-borderline frames: the probe's own uncut filter counts 160 hands, the gate 131.
- **The neck gate**: reach()[3] = |head middle - hem| / |body matrixWorld column 1|, per frame
  0..516; within 12% of its median in all but 5 frames. Scale-invariant in the normal branch; it
  grows only when the line of sight passes the boots farther than straight legs + torso reach (the
  D > Lmax branch) - the neck channel (body scale) cures it by lengthening the reach. MEDIAN 0.4063.
- **The legs gate**: reach() = [n/k, n/k*sin(angle d,bodyUp), angle(d, boardUp) deg, k/|body col1|];
  fail when q[0] > 0.6 ("hem away from boots"), q[1] > 0.35 ("boots beside the jacket axis") or
  q[2] > 70 ("hem beside/below the board"); at most 5 of 517. d = hem - midpoint(boot bbox centres
  in world); the tool's middle() caches each object's LOCAL bbox centre once per page (WeakMap).
- **keys.json boxes are "the visible part only"**; `covered` boxes are not counted. MEASURE is
  geometry-based (sprites excluded, transparent<0.1 excluded, clipped boxes counted as drawn) -
  SHARPNESS/FOCUS MOVES NO GEOMETRIC GATE. MEASURE walks every drawn mesh under the root INCLUDING
  child meshes and the transparent digit plane (opacity 1 counts); the body box includes the boots
  and the mittens (arms are children of body) - moving a mitten moves the body box.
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
- **aimHands ray-sphere (session 97)**: roots are `b +- sqrt(disc)` with b = (shoulder-cam).(ray).
  The old `-b` version made every sphere-branch arm aim at the camera (mitten on the shoulder); it
  "passed" 88/133 hands by luck. Do not reintroduce. The near branch (disc < 0) keeps
  tStar = max(0, b) - that one was right.
- **T15m mechanism (in src/)**: unifyRider(rider, camPos, chestDeg) builds the chest basis
  z = R_u(chestRad) * c (c = camera dir made square to the jacket axis u), x = u x z; the head
  compensation headQ' = qBody^-1 * qOld * headQ keeps the head's WORLD rotation exact (face 3/85 =
  baseline). qOld MUST be computed from the UN-flipped boot line. The flip (board.quaternion.
  multiply(A_FLIP), local Ry(180): deck normal unchanged, so slope/side/ground/turned() hold) moves
  each boot top 0.24 sideways IN WORLD. bridgeLegs' base branch tucks from the PRE-FLIP boot tops
  (ud.flip, boardPre = boardW*Ry180) so q2 keeps its baseline value; the trouser AIM keeps the live
  top; the stretch cap stays LMAX*1.02 (gap not visible at flip stills - do NOT raise it, it risks
  the size gate).
- **Neck channel + board scale**: neck (per-shot `neck: track` in rider) scales the body; the BOARD
  must scale by the same factor (main.js board.scale = boardScale*neck) or the steady LENGTH clause
  (world units) fails. Neck factor = the reach()[3] ratio per run (x1.15 works). Scaling the body
  grows the head/body box (cures the small-head read at f54/f126) and the board box (size 95->92%).
- **The chest gate is flip-independent**: the basis z faces the chest angle regardless of the board.
  The flip exists only for stance/legs. Do not "simplify" by dropping the basis when the flip does
  not fire.
- **applyShot resets head.rotation.x/y/z (Euler) every call**, so the compensated head.quaternion
  cannot leak across seeks; body.rotation.x/y/z are reset the same way. Any NEW derived transform
  needs the same audit (the repeat gate catches leaks). The leg groups' position/quaternion/scale are
  fully written by bridgeLegs every call - both calls - no leak.
- **Boot bbox z-centre ~ +0.0098-0.0125** (toe sphere +0.1425, lower strap ~-0.121): the snapshot
  carries bg.position.z = -0.0098 so the boot bbox is z-symmetric; keep it.
- **aimHands runs after the second bridgeLegs and before the ground trick** (the trick scales about
  the camera, so the mitten stays on its ray). headBoxScreen replicates the tool's MEASURE head
  walk - NOT exactly (subsampled vertices, invisible subtrees skipped): fine for the aim (off = 0 at
  every gated frame) but it counts ~29 extra hands at uncut-borderline frames; the gate is the
  authority.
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
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it
  UNLESS the board scales with it (session 96: board.scale *= neck).
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off vertically.
- **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail;
  references: out/check-t15g-start.log ... out/check-t15h4-s93-run1.log (baseline),
  out/check-t15m-s96-run3.log, out/check-t15m-s97-run1.log (current).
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
- **Vector3.invert() is component-wise** - use Matrix4.invert(). Matrix4 has no transformPoint -
  use Vector3.applyMatrix4. Vector3 has no invert().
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
- **banner2027 in S16 is special**: per-key place z (bz slide) + scaleRoot shrink + clothY fy +
  posts scale s*srv.
- **S10 339-347 board underside (T20); S10 353 rider ~half size (T20); S05 upright arms-out (T19);
  S12 393/399 torso floats left of the boots (T19/T20)** - accepted residuals.
- The S04 crouch fold is pre-existing and deep (angU_bu ~58-63 at 107/108 at baseline too): the
  compare sheet at 108 shows the remake lying flatter than the original - a T19/T20 pose residual.
- **The mittens are part of the body box** (MEASURE walks body children): any arm/hand change moves
  every body box slightly - watch place/size/things after hand-pose edits (session 97: place p90
  3.1->3.2, things 13->12, both still PASS).

## Known problems / blockers
- **External failing gates** (T15n extra/backdrop, T15f seen/snow, T15e trees): all fail at
  baseline; do not chase under other tasks. T15m is DONE (chest/hands/neck/legs/stance/steady/face/
  posture/goggles/boots all PASS).
- **T05c (pre-existing)**: colour mean ~11.9, worst 24.1 (frame 49) - owned by T19/T20/T21 EXCEPT S02.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks; S12 trail thin.
- **T15g2 residuals (accepted)**: S10 339-347 board underside (T20); S10 353 rider ~half size (T20);
  S05 upright arms-out (T19); S12 393/399 torso floats left of the boots (T19/T20).
- **Hands near-branch residuals (accepted, session 97)**: S12 405 first 1.77, S07 170 first 0.58,
  S07 174 first 0.42, S15 507 second 0.375 probe-only (gate does not measure those frames); the ray
  passes farther than ARM_REACH 0.235 from the shoulder. Closing them needs arm stretch = visual cost.
- **Compare-sheet pose residuals (session 97, owned elsewhere)**: S05 upright (T19); S08 212
  left-arm channel + 239 spray over rider (T15f); S10 353 half size (T20); S12 426/444 left arm from
  the clamped interpolation of the 393 hand key (ungated); S03 54/57 framing (T21); S10 273/282
  torso reads bulkier though chest passes.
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
- face gate pre-existing fails: 108 S04 tilt (+29 vs +4), 144/150 S06 T place - identical at
  baseline and with the T15m mechanism (the head does not move).