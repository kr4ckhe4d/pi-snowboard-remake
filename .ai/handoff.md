# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 100: **T15e DONE (both halves).** The gate half was closed in session 99; this session closed the
visual half (tree canopy density) and re-verified. out/check-t15e-s100-run1.log (current src): failing set is
exactly the pre-existing external set (seen 31, extra 17, backdrop 115, snow x0.23, colour 11.8) - every one of
them failing at the session-100 baseline (out/check-t15e-s100-base.log, old model) too, so no line that passed
fails. Improvements this session: trees "enough in all 13" (was "1-of-13 miss, S01 14.3"), seen 32->31,
backdrop 121->115; things 11->12 (AT the 12 limit - see Gotchas), black/labels/skin PASS unchanged.

What session 100 landed (tree.js model pass 6 - the canopy density fix):
- The handoff's "grow np/nq/sz" (bigger WHITE pillows, "pass 5") was the WRONG lever: white pillows starve the
  trees gate's dark share (probe 13/13 -> 9/13, S01/S03/S08/S12 FAIL) and move away from the reference, whose
  text says needles cover MORE THAN HALF of every tree with pillows only as accents. REVERTED pillows to
  pass-4 accents (np 5/6, nq 4/4, tips r*0.28-0.38, shoulders r*0.16-0.24).
- Added GREEN density instead: (a) needle fringe = a ring of short DOWNWARD fir sprigs (ConeGeometry r 0.02-0.04,
  len r*0.5-0.75, rot x=PI) on the MIDDLE tiers only (1<=i<=T-2) so needles hang below each blob; (b) stronger
  droop + bulge in tierCone (bottom alt drop 0.07->0.12*(r/0.45), mid bulge 1.12->1.16) for a lobed silhouette;
  (c) T 7/8 -> 8/9 for tier overlap. Fringe limited to middle tiers because full-tier fringe added base thorns
  (i==0) and top-tier fringe put a tree on two calm SKY spots (backdrop keep-out damage).
- Probe after: S01 15.9/14.6, S03 12.2/11.2, S08 4.4/3.9, S12 16.7/15.2, S14 14.4/8.5 - 13/13, margin kept.
- object tree + compare S01/S03/S04/S12 looked at: needle-dominant snow-laden spruce, white spire, red baubles,
  lobed drooping tiers; S04 giant no longer "pillow rolls".

## Next step (session 101)
T15e is closed. The remaining open tasks in order: **T15f** (snow grain x0.23, spray, seen, groove), then
T15n (backdrop/extra/things tones), T17 (music), T18-T22. Before starting T15f, note:
1. **things is AT the 12 limit** (11 -> 12 this session): the denser/darker trees leak green clusters
   (#3e4836/#789347) into the bauble's middle-80% box as "not in the original". Any further tree darkening or
   any change that adds background green behind a thing box pushes things to 13 = FAIL. If T15f/T15n need more
   dark trees, compensate by moving the bauble box background or lightening the fir tint, NOT by adding green.
2. The two keep-out damage points (S01 f31 (380,336), S09 f264 (284,264)) are tree-on-calm-sky on the
   already-failing backdrop line (T15n-owned); net backdrop improved 121->115. Do not re-chase them under T15e.
3. S12 f426 seen (+1) and S04 f108 backdrop are pre-existing residuals bisect-proven in session 99 (do not
   re-bisect; owned by T15f/T15n).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Trees dark%: `node tools/film.mjs still <the 99 key frames of /tmp/frame-list.txt line 3> --samples 4`
   (~60 s) then `python3 scripts/probe-t15e.py [shots]` (~3 s). The probe reads shots/still/NNNN.jpg; it also
   prints keep-out damage flags (tree on a calm sky spot).
2. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json` (stills MUST be at --samples 4), then
   `python3 scripts/things-gate.py` (2 s). The replica disagrees with the real gate on hex clustering -
   direction only, the FULL check is the authority.
3. `check` opens its player page at the END of the run (a fresh fetch of src/): never edit src/ while a check
   is running. A check takes ~2.5 min - run it and wait; do NOT run two film.mjs commands in parallel.
4. Look at renders: crop boxes (orig vs remake) with PIL and open with read. FRAMES are 720x1280 PORTRAIT;
   boxes [x1,y1,x2,y2]; stills saved as shots/still/NNNN.jpg (4-digit); reference/frames are 3-digit
   zero-padded. compare --zoom rider sheets land in shots/compare/<shot>-rider-N.jpg. object sheets in
   shots/object/<name>.jpg.
5. git stash / checkout one file for bisects is safe (remember to restore).
6. In-page solvers: seek per frame, recover the live transform chain, project candidates with cam.matrixWorld
   inverse + projectionMatrix. scripts/proj-t15e.mjs prints a cone-silhouette payload per frame (360x640
   space); it does NOT model sx or the pillows/fringe (add ~40% width).
7. Chest/hands/neck/legs probe formulas: tools/film.mjs lines ~226-234. Session-95/96 traps: middle() returns
   the LOCAL bbox centre transformed by o.matrixWorld; bootL.matrixWorld can be stale right after the ground
   trick - call updateWorldMatrix(true, true); Matrix4 has no transformPoint (use Vector3.applyMatrix4);
   Vector3 has no invert().

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom;
(b) the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels
need an emissive drive. withLabel sizes the halo from geometry.boundingBox. NOTE withLabel SETS the material
colour to the `unlit` argument at every unlit frame - to change an unlit digit/label colour you must change the
withLabel unlit argument. NOTE withLabel does group.add(mesh) - it RE-PARENTS the mesh into the group; re-add it
under its intended parent afterwards.

## Measured numbers
- Session-100 check run1 (current src): trees PASS all-13; black PASS; things PASS 12/12 (limit); labels PASS;
  skin PASS; seen 31 (S04 110-114, S06 152/154, S07 194/196, S08 232-238, S09 262-272, S10 296-332, S11
  374-384); extra 17 (S04 gift 90-119, S09 snowman/bell/stocking/banner2026/bauble, S15 banner2027 496);
  backdrop 115; snow x0.23; colour 11.8 worst 22.7 f49; place p50 1.2/p90 3.2; size 92%; horizon/ground/boots/
  slope/side/steady/stance/legs/chest/hands/neck/face/goggles/glow/texts/player/own work/errors PASS.
- Probe (session 100, model pass 6): S01 15.9, S02 22.4, S03 12.2, S04 20.8, S05 10.9, S06 12.4, S07 8.0,
  S08 4.4, S09 22.4, S11 7.0, S12 16.7, S13 22.4, S14 14.4 vs needs 14.6/3.5/11.2/15.0/3.1/4.4/2.6/3.9/11.0/
  2.8/15.2/6.1/8.5 - 13/13 pass.
- keys.json S12 "above" keys: 405/414/426/435/444; horizon PASS since session 90.
- Lit windows (keys.json `lit`): gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463.
- Original tree needles render #333b36 (f0) to #46483f (f258), Lab L p10/p50/p90 = 12/25/38.

## Rubric scores
Not reviewed (T15e is a model/decor task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The trees gate**: per shot S01-S15 (not S16/S17) the MEDIAN over key frames of dark% = share of pixels with
  Lab L < 42 ABOVE the keys.json horizon, skipping every measured box (+6 px at 2x); shots with original median
  >= 5 count (13); remake passes at >= 0.5*original; at most 2 shots may miss.
- **The size gate** = sqrt(remake box area / original box area), in [0.75,1.33] on >=90% of the 370 measured
  boxes; **place** = centre distance / 1280 in %, median <=2.5, p90 <=6, at most 3 places >10%. **between** = at
  the midpoint frame of every key pair with >1 frame between, the remake centre within 9% of frame height of the
  line between the two original centres, at most 9 of ~313 may miss (only CENTRES).
- **The shape gate** = width-to-height of each thing box beside the original's, x0.69-1.45, at most 2 of ~133
  may miss. **The chest gate**: measured angle within 45 deg of the LINEAR interpolation of the shot's chest keys
  in >= 90% of frames f <= 516 with a chest key. **The hands gate**: >= 85% of the ~131 hands within 0.35
  head-widths. **The neck gate**: reach()[3] within 12% of its median (0.4063) in all but 5 frames. **The legs
  gate**: at most 5 of 517 (q0 0.6, q1 0.35, q2 70).
- **keys.json boxes are "the visible part only"**; MEASURE is geometry-based and includes boots and mittens in
  the body box.
- **The things gate**: per thing k-means-ish colour groups of the middle 80% of the box over ALL key frames
  outside S16/S17; at most 12 total. BACKGROUND behind a thing box counts.
- **horizon "above"** = CAMERA-ONLY metric; **the black gate**: per key frame remake L<12 share must not exceed
  the original's by more than 4 points in more than 8% of frames.
- **The compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z offset + scaleRoot fix map
  sizes; do not fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; `still` only overwrites listed frames.
  Lens CoC at rest with lens 0.06: ~3 px on the 22.1 m cloth at focus 60.

## Gotchas (carry forward every one that still applies)
- **T15e model (session 100 pass 6)**: needles dominate, pillows are accents. np 5/6, nq 4/4, tips r*0.28-0.38,
  shoulders r*0.16-0.24; needle fringe (downward fir sprigs) on MIDDLE tiers only (1<=i<=T-2) - full-tier fringe
  adds base thorns and top-tier fringe covers sky calm spots; T 8/9; fir has NO fillT override (fillT 0.014 sank
  shaded needles to L 5-10 and failed `black`; rig default FILL_T 0.035 keeps shade at L ~22 < 42). Do NOT
  starve the dark share by adding white pillows - the trees gate counts dark needles.
- **things is AT the 12 limit** after the pass-6 tree darkening (bauble box leaks tree green). Do not add
  background green behind a thing box; if things hits 13, lighten fir tint or move the box background.
- **T15e placement law (session 99)**: every decor tree of a shot must stand BEHIND that shot's rider path and
  thing planes (S01 z <= -12.5, S03 <= -14, S04 <= -13.5 except the far -22 row, S08 left row x <= -1.2 at z
  -11.5..-16). A tree between camera and subject covers the rider (seen), the thing boxes (things) and the sky
  calm spots (backdrop), and its close bright pillows put a bloom veil over the rider's face (skin). sx 0.5-0.66
  keeps the original's slender far-tree ratio.
- **S12 f426**: the mid-frame crowns are the top-right row f420-454, NOT the T15h2 dark row (bisect: identical
  render with the dark row gated to 432). Do not re-bisect; do not re-gate the dark row.
- **aimHands ray-sphere**: roots are `b +- sqrt(disc)` with b = (shoulder-cam).(ray); the old `-b` version aimed
  every sphere-branch arm at the camera. Do not reintroduce.
- **T15m mechanism (in src/)**: unifyRider(rider, camPos, chestDeg) builds the chest basis; the head
  compensation headQ' = qBody^-1 * qOld * headQ keeps the head's WORLD rotation exact. qOld from the UN-flipped
  boot line. The flip (board.quaternion Ry180) moves boot tops 0.24 sideways in world; bridgeLegs' base branch
  tucks from PRE-FLIP boot tops; stretch cap stays LMAX*1.02.
- **Neck channel + board scale**: neck scales the body; the BOARD must scale by the same factor (main.js
  board.scale = boardScale*neck) or the steady LENGTH clause fails.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **Boot bbox z-centre ~ +0.0098-0.0125**: snapshot carries bg.position.z = -0.0098; keep it.
- **aimHands runs after the second bridgeLegs and before the ground trick**.
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import from reference/.
  The page must never load reference/ (own work gate).
- **The 554->555 join is seamless by typed equality**: s16/s17 scaleRoot + clothY join values and the focus 24
  must stay equal in both files.
- **Banner trim/studs/digits are CHILDREN of the cloth** (clothParts = [cloth]); digit plane = cloth height;
  glyph fill = textCanvas `fill` (0.75 banner). **Rack focus is the crisp-digits lever, not scale**.
- **S06 144/150 head keys are deliberate pre-solve**; type-head.mjs re-types ALL shots - restore those two keys
  after any full head re-type.
- **S12 wreath world moved ~6 m nearer at 426-444**; do not "fix" the 444->450 jump without checking the cut.
- **effects.js groove material swap is per-frame state**; trail spark emission re-sets the draw range AFTER the
  pool loop.
- **banner posts (extras) scale by s*srv** (main.js ~402). **out/s16-cams.json holds the s88 RELATIVE solve**
  (misleading); absolute values in src/shots/s16.js.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **Head keys change the rider SILHOUETTE against every measured box**: after ANY head reshape, watch things and
  place.
- The offline things replica cannot reproduce the gate's clustering; bisect by full check.
- The per-material fill override (fillT/noCut) is surgical and safe; a GLOBAL sky/hemi raise was rejected. Do
  not switch to global light.
- Bauble albedos: GREEN #3f6a3e / GOLD #8a5248. Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson knits need
  `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT lowers it).
- **264 bell sliver: DO NOT RETRY.** Proof in .ai/decisions.md session 77.
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it UNLESS the board
  scales with it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off vertically.
- **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail; references:
  out/check-t15h4-s93-run1.log (baseline), out/check-t15m-s97-run1.log, out/check-t15e-s98-run1.log
  (pre-reverts), out/check-t15e-s99-run2.log, out/check-t15e-s100-base.log (session-100 baseline, old model),
  out/check-t15e-s100-run1.log (session-100 final).
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a dark map
  per-texel; keep the fill uniform. The fill lifts every box median: after any global light change re-tune
  gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin** - EXCEPTION:
  the T15m head compensation keeps the head's world transform EXACTLY - no re-solve.
- The object sheets light the model neutrally: judge things by probe/gate numbers, SHAPE by sheets; judge
  COMPARE-sheet colours from full-res still crops.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO emissive.
- **Vertex colours multiply the material colour.** The edit tool is atomic; surgical multi-line source surgery =
  python heredoc.
- **The stance sign trap**: stance' = folded(boardYaw - bt). **fitLock in src/shots is OFFLINE-ONLY**.
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.** Small bright dots do not survive
  a cascaded gaussian; COMP_FRAG add tinted warm.
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert(). Matrix4 has no transformPoint - use
  Vector3.applyMatrix4. Vector3 has no invert().
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.** keys.json box names can be wrong.
- **Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN camera.**
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera; lean +
  tips toward -x; rider's LEFT is +x; board length axis body-local x; rider faces +z.
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y after.**
- **s03's rider pos is the module-level `const riderPos`**. **Dense pos/lean/boardOff tracks are linearly
  re-interpolated between new fitted keys.** track() is a Hermite spline with tangents - probe the page for
  exact captured values. (chest channel: LINEAR interpolation.)
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- The map lean keeps the 3D centre, not the screen centre: re-check place on S17 after any lean change.
- The original map is a tilted diorama: every front face is seen from ~25-30 deg above the face normal at the
  resting 68.8 deg camera; in our flat world each thing leans back 40-62 deg.
- **The wreath root scale knob is DEAD**: main.js scales only extras.wreath for the wreath.
- **banner2027 in S16 is special**: per-key place z (bz slide) + scaleRoot shrink + clothY fy + posts scale
  s*srv.
- **S10 339-347 board underside (T20); S10 353 rider ~half size (T20); S05 upright arms-out (T19); S12 393/399
  torso floats left of the boots (T19/T20)** - accepted residuals.
- The S04 crouch fold is pre-existing and deep: T19/T20 pose residual.
- The mittens are part of the body box: any arm/hand change moves every body box slightly.
- `check` fetches src/ again for its player page at the END of the run - never edit src/ mid-check.
- **shots/still is re-rendered each session; re-render before the next probe after ANY model change.**

## Known problems / blockers
- **External failing gates** (T15f seen 31 / snow x0.23 / groove, T15n extra 17 / backdrop 115, T05c colour
  11.8): owned elsewhere; T15e's duty (not regressing a passing line) is met and trees now PASSES all 13.
- **things at the 12 limit** after the pass-6 tree darkening (bauble box leaks tree green) - watch it.
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks; S12 trail thin.
- **T15g2 residuals (accepted)**: S10 339-347 board underside; S10 353 half size; S05 upright; S12 393/399
  torso float.
- **Hands near-branch residuals (accepted, session 97)**: S12 405, S07 170/174, S15 507 (probe-only).
- **Compare-sheet pose residuals (session 97, owned elsewhere)**: S05 upright (T19); S08 212/239 (T15f); S10
  353 (T20); S12 426/444 left arm; S03 54/57 (T21); S10 273/282 bulkier.
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513 banner2027
  digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma 660-674.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46 PASS) - watch it.
- S06 144/150 head gaze pre-solve on purpose - re-test things before touching those keys.
- S12 residual views: 393/399 horizon row smaller; shadow bands a touch strong; spray shape = T15f.
- face gate pre-existing fails: 108 S04 tilt, 144/150 S06 T place.