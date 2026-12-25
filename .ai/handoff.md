# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 98: **T15e PARTIAL - the trees gate is met (12/13 on the replica probe, the 13th S12 is
inside the allowed 2 misses) but the placement pass regressed four lines that passed at baseline:
things (12 -> 24), labels (snowman 108/114), skin (cheek 16 apart), black (fixed per-frame by the
fillT revert but NOT re-verified in a full check), and seen worsened 31 -> 69, backdrop 116 -> 128,
colour 11.9 -> 12.7.** The official full check of this session (out/check-t15e-s98-run1.log) ran
BEFORE the fir fillT revert and the S12 revert, so its trees PASS ("enough in all 13 shots") is
valid but its black/things/labels/skin numbers are one revision old.

What session 98 landed (commit 7fe39d7):
- **src/models/tree.js rebuilt** (T15e done-when model half): NO white cap cone any more (the old
  45% cap read as "a stack of white plates"); snow is now INDIVIDUAL round pillows lying on the
  drooping branch tips - np 7/6 per tip ring sz r*(0.34-0.46)*(1.15-0.35f), nq 5/4 on the upper
  shoulder sz r*(0.2-0.3)*(0.7+0.9f), 4 at the base, 3 at the spire; slender pointed cone
  (T 8/7 tiers, r = 0.4*(1-f*0.88)^0.75+0.035, yTop 0.34+f*1.42, width/height ~0.40); needle
  texture dropped ~2x (base #39463c, dashes #2e3b30..#66776a) and snowy fir tint #93a096 so needles
  render dark grey-green like the original (#333b36-#46483f measured on reference/frames); NO
  fillT override on fir (see Gotchas: fillT 0.014 broke `black`).
- **Per-shot decor placement** (rounds 1-3): s01 +5 edge trees, s03 +4, s04 +4 and the giant moved
  -1.6 -> -2.8, s05 +4, s06 +5, s07 +4, s08 +4, s11 +5 nearer row, s12 +8 (393-404 widen, 405-419
  mid row, 420-454 right mass, 446-454 right mass), s13 +5, s14 +6. Close trees nosh (no shadow).
- **scripts/probe-t15e.py** (NEW, verified): the trees gate's dark% replica from rendered stills +
  a keep-out damage flag. ~8 s per round including the still render.
- **scripts/proj-t15e.mjs** (NEW): prints an eval payload projecting a candidate tree's cone
  silhouette per frame; coords are 720x1280 space (x=(ndc+1)*360, y=(1-ndy)*640), rows = 128 px
  bands. Use it before placing trees by eye.
- Placement facts learned: cameras are mostly dead-ahead; visible half-width at depth d is
  ~0.172*d m, so a LEFT-EDGE tree needs x ~ -0.8..-1.3 at z -5..-10 (NOT -2.5..-5, that is off
  screen); EVERY calm spot above the horizon in keys.json is SKY in the original - trees must miss
  their 48x48 patches in BOTH directions (a white pillow on sky hurts the backdrop gate exactly
  like a dark tree; the probe's damage flag only catches dark-on-pale).
- S12 sits at 14.9% vs need 15.2% - the gate allows 2 misses and S12 is the only one, so trees
  PASSES; two extra left trees at 446-454 were tried and made it WORSE (white pillows in front of
  the dark column) and were reverted. Do not retry that pair.

## Next step (session 99)
1. `node tools/film.mjs check` FIRST (fresh official set after the fillT + S12 reverts; the
   session-98 run1 log predates them). Expect trees PASS, black PASS (per-frame measured max +2.8
   of the +4 limit), things 24 FAIL, labels FAIL, skin FAIL, seen ~69, backdrop ~128, colour ~12.7.
2. **seen (31 -> 69)**: the gate names the frames: S01 4-30, S03 50-70, S04 78-114 (0-40% of the
   body) - the new edge trees cover the rider on screen. Pull them BACK in z (behind the rider's
   path) or shrink them until the rider's screen box is clear; re-probe trees after (margins: S01
   22.1 vs 14.6, S03 13.2 vs 11.2, S04 28.3 vs 15.0 - room to shrink).
3. **things (12 -> 24) + labels**: background intrusion into measured boxes: banner2026 (S01/S03:
   clusters #e6e3e0 24%, #687690 18%, #343c24 19% "not in the original" = snow/pillow/sky/tree
   behind the cloth), gift S04 #9da4b3 23%, stocking S08 #7e0523 44%, wreath #858594 14%, house;
   labels snowman 108/114 x0.15 (trees behind the scarf tag). For each named thing, look at what
   is now behind its box (still crops) and move those trees out of the box's middle 80% across the
   shot's key frames, or push them farther (smaller on screen).
4. **skin (cheek #c1918d 16 apart, hood #534e9a lighter)**: cause UNKNOWN - the rider materials did
   not change; suspect bloom from the bright close pillows near the rider, or a spot shift. Bisect:
   `git stash` the tree.js change and re-render one skin frame (f31 or f126) to compare cheek
   pixels; if the trees are the cause, the fix is placement (pillows out of the rider's
   neighbourhood), not albedo.
5. **backdrop**: 3 flagged keeps remain: S04 f78/f84 (476,392)/(488,396) - cause NOT identified
   (moving L1/L2/L3 did not clear it; crop /tmp/s04patch.png vs /tmp/s04patch_o.png to see what is
   there) and S09 f264 (284,264) (model-driven, ml 62 borderline). Also the gate lists pillow-on-sky
   spots (S01 x632 y320 #ece9e4, S08 x200 y168 #02150a, S04 x548 y360, S14 x404 y344 ...) - extend
   the probe's damage flag to "remake differs from original by >10 Lab at a calm spot" if worth it.
6. **S12** (optional): close the 0.3 gap with DARK cone area, not pillows (enlarge the existing
   414-454 look:"dark" left column, or add a dark-look tree beyond it); it may not be worth it -
   1 miss is inside the allowance.
7. Then the done-when's visual half: `object tree` beside reference/objects/trees.jpg and compare
   sheets of S01/S03/S04/S12 looked at (the close trees read as pillow hills at 4-7 m in round 1 -
   pass 3 reduced the pillows; confirm they read as needles-with-blobs now).
After T15e: T15f (snow grain, spray, seen), T15n (backdrop, extra), T17 (music), then T18-T22.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Trees dark%: `node tools/film.mjs still <71 key frames f0..f487 list in scripts/probe-t15e.py
   comment or keys.json> --samples 2` (~5 s) then `python3 scripts/probe-t15e.py [shots]` (~3 s).
   The 71-frame list: keys of S01-S09,S11-S14 (S10/S15 not counted by the gate).
2. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`. Stills MUST be at `--samples 4`.
   `python3 scripts/things-gate.py [--all]` (2 s). /tmp/frame-list.txt = the 99 key frames outside S16/S17.
3. Banner boxes: `node scripts/banner-boxes.mjs [frames...] > /tmp/banner-boxes.js && node tools/film.mjs
   eval "$(cat /tmp/banner-boxes.js)" > /tmp/banner-boxes2.json` (samples 1, geometric boxes only).
4. **The replica DISAGREES with the real gate on hex clustering**. Use it ONLY for per-thing
   direction; the FULL check is the authority for accept/reject; bisect by full check.
5. Look at renders: crop boxes (orig vs remake) with PIL and open with read. FRAMES are 720x1280
   PORTRAIT; boxes [x1,y1,x2,y2]; stills saved as shots/still/NNNN.jpg (4-digit). reference/frames
   are 3-digit zero-padded (024.jpg). compare --zoom rider sheets land in shots/compare/<shot>-rider-N.jpg.
6. `check` opens its player page at the END of the run (a fresh fetch of src/): never edit src/
   while a check is running; .ai/ files and scripts/ are safe. A check takes ~2.5 min - run it in
   the background with `& sleep 175` and grep the log.
7. Purity probes: snapshot scene state with COPIED values. Pixel probes: in-page same-task
   `canvas.toDataURL()` right after seek() works.
8. git stash / checkout one file for bisects is safe (remember to restore).
9. In-page solvers: seek per frame, recover the live transform chain, project candidates with
   cam.matrixWorld inverse + projectionMatrix, bisect. solve-t15h3.mjs is the template.
10. Chest/hands/neck/legs probes: the gate's own formulas are in tools/film.mjs lines ~226-234
    (REACH, chest(), HANDS, handsSay, chestAt) - copy them into an eval payload verbatim.
    SESSION-95/96 TRAPS: the tool's middle() returns the LOCAL bbox centre transformed by o.matrixWorld;
    any angle helper must divide by both lengths; bootL.matrixWorld can be stale right after the
    ground trick - call updateWorldMatrix(true, true) before reading it; Matrix4 has no transformPoint
    (use Vector3.applyMatrix4); Vector3 has no invert.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom; (b) the surface behind the word is clearly darker than the glowing glyphs; (c)
MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from
geometry.boundingBox. NOTE withLabel SETS the material colour to the `unlit` argument at every
unlit frame - to change an unlit digit/label colour you must change the withLabel unlit argument,
not just the material in the factory. NOTE withLabel does group.add(mesh) - it RE-PARENTS the mesh
into the group; re-add it under its intended parent afterwards.

## Measured numbers
- Session-98 check run1 (out/check-t15e-s98-run1.log, PRE fillT revert): trees PASS all 13;
  black FAIL 10/117 (S03 51/54/57 10%, S01 21 7%); seen 69; extra 17; skin FAIL cheek 16;
  backdrop 128; things 24; labels FAIL snowman 108/114; colour 12.7 worst 26.3 f0; snow x0.23;
  place p50 1.2/p90 3.2, between 6/313, shape 139, size 92%, horizon PASS, ground/boots/slope/side/
  steady/stance/legs/chest/hands/neck/face/goggles/glow/texts/player/own work/errors PASS.
  Per-frame black AFTER the fillT revert (measured, not checked): f9/21/51/54/57/90 0.0%, f96 0.2%,
  f135 2.1 (orig 0.5), f138 1.9 (0.7), f222 3.6 (0.8) - max +2.8 of the +4 limit.
- Session-97 run1 (out/check-t15m-s97-run1.log): the baseline this session regressed from:
  hands/chest/neck/stance/steady/legs/face/posture/goggles/boots/things/black/labels/glow PASS;
  seen 31, extra 17, backdrop 116, trees 12/13, snow x0.23, colour 11.9 worst 24.1 FAIL.
- keys.json S12 "above" keys: 405/414/426/435/444; horizon PASS since session 90.
- Lit windows (keys.json `lit`): gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234,
  bell 284-302, wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463.
- Original banner aspects: world shots ~4.2-4.3; resting map 3.75/3.88. Our world cloth 1.81x0.42 = 4.31.
- Original tree needles render #333b36 (f0) to #46483f (f258), Lab L p10/p50/p90 = 12/25/38.

## Rubric scores
Not reviewed (T15e is a model/decor task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The trees gate**: per shot S01-S15 (not S16/S17) the MEDIAN over key frames of dark% = share of
  pixels with Lab L < 42 ABOVE the keys.json horizon, skipping every measured box (+6 px at 2x);
  shots with original median >= 5 count (13: S01-S09,S11-S14); remake passes at >= 0.5*original;
  at most 2 shots may miss. Targets: S01 14.6, S02 3.5, S03 11.2, S04 15.0, S05 3.1, S06 4.4,
  S07 2.6, S08 3.9, S09 11.0, S11 2.8, S12 15.2, S13 6.1, S14 8.5. Current remake medians:
  S01 22.1, S02 25.1, S03 13.2, S04 28.3, S05 9.6, S06 10.5, S07 6.3, S08 13.1, S09 19.3, S11 5.7,
  S12 14.9, S13 18.2, S14 21.0.
- **The size gate** = sqrt(remake box area / original box area), in [0.75,1.33] on >=90% of the
  370 measured boxes; **place** = centre distance / 1280 in %, median <=2.5, p90 <=6, at most 3
  places >10%. **between** = at the midpoint frame of every key pair with >1 frame between, the
  remake centre must be within 9% of frame height (115 px) of the straight line between the two
  original centres, at most 9 of ~313 may miss (only CENTRES).
- **The shape gate** = width-to-height of each thing box beside the original's, wanted x0.69-1.45,
  at most 2 of ~133 may miss.
- **The chest gate**: every frame f <= 516 with a chest key in its shot; the measured angle must be
  within 45 deg of the LINEAR interpolation of the shot's chest keys in >= 90% of frames.
- **The hands gate**: >= 85% of the ~131 hands within 0.35 head-widths (see session-97 fix).
- **The neck gate**: reach()[3] within 12% of its median (0.4063) in all but 5 frames.
- **The legs gate**: at most 5 of 517 (q0 0.6, q1 0.35, q2 70).
- **keys.json boxes are "the visible part only"**; MEASURE is geometry-based, walks every drawn mesh
  under the root INCLUDING children; the body box includes boots and mittens.
- **The things gate**: per thing k-means-ish colour groups of the middle 80% of the box over ALL
  key frames outside S16/S17; at most 12 total. BACKGROUND behind a thing box counts - trees behind
  a banner add clusters (this is what broke things this session).
- **horizon "above"** = CAMERA-ONLY metric; **the black gate**: per key frame remake L<12 share must
  not exceed the original's by more than 4 points in more than 8% of frames.
- **The compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z offset + scaleRoot
  fix map sizes; do not fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; `still` only overwrites listed frames.
- Lens CoC at rest with lens 0.06: ~3 px on the 22.1 m cloth at focus 60, ~0.4 px at focus 24.

## Gotchas (carry forward every one that still applies)
- **T15e tree model (session 98)**: NO white cap cone; pillows are few and small (np 7/6, nq 5/4) -
  pass 2's 11+7 rings fused into a white shell at close range; pass 1's 45% cap read as stacked
  plates. fir has NO fillT override: at fillT 0.014 shaded needles sank to L 5-10 and `black`
  failed in 10 frames; the rig default (FILL_T 0.035, shade L ~22) keeps trees dark AND black safe.
- **T15e placement**: cameras dead-ahead -> visible half-width ~0.172*d m at depth d; left-edge
  trees at x ~ -0.8..-1.3 (z -5..-10), not -2.5..-5. Close trees nosh. Calm spots above the horizon
  are SKY in the original: trees must miss their 48x48 patches in BOTH directions (pillow on sky
  hurts backdrop as much as a dark tree).
- **aimHands ray-sphere**: roots are `b +- sqrt(disc)` with b = (shoulder-cam).(ray); the old `-b`
  version aimed every sphere-branch arm at the camera. Do not reintroduce.
- **T15m mechanism (in src/)**: unifyRider(rider, camPos, chestDeg) builds the chest basis; the head
  compensation headQ' = qBody^-1 * qOld * headQ keeps the head's WORLD rotation exact. qOld from the
  UN-flipped boot line. The flip (board.quaternion Ry180) moves boot tops 0.24 sideways in world;
  bridgeLegs' base branch tucks from PRE-FLIP boot tops; stretch cap stays LMAX*1.02.
- **Neck channel + board scale**: neck scales the body; the BOARD must scale by the same factor
  (main.js board.scale = boardScale*neck) or the steady LENGTH clause fails.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **Boot bbox z-centre ~ +0.0098-0.0125**: snapshot carries bg.position.z = -0.0098; keep it.
- **aimHands runs after the second bridgeLegs and before the ground trick**.
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import from
  reference/. The page must never load reference/ (own work gate).
- **The 554->555 join is seamless by typed equality**: s16/s17 scaleRoot + clothY join values and
  the focus 24 must stay equal in both files.
- **Banner trim/studs/digits are CHILDREN of the cloth** (clothParts = [cloth]); digit plane = cloth
  height; glyph fill = textCanvas `fill` (0.75 banner).
- **Rack focus is the crisp-digits lever, not scale**.
- **S06 144/150 head keys are deliberate pre-solve**; type-head.mjs re-types ALL shots - restore
  those two keys after any full head re-type.
- **S12 wreath world moved ~6 m nearer at 426-444**; do not "fix" the 444->450 jump without
  checking the cut.
- **effects.js groove material swap is per-frame state**; trail spark emission re-sets the draw
  range AFTER the pool loop.
- **banner posts (extras) scale by s*srv** (main.js ~402).
- **out/s16-cams.json holds the s88 RELATIVE solve** (misleading); absolute values in src/shots/s16.js.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **Head keys change the rider SILHOUETTE against every measured box**: after ANY head reshape,
  watch things and place.
- The offline things replica cannot reproduce the gate's clustering; bisect by full check.
- The per-material fill override (fillT/noCut) is surgical and safe; a GLOBAL sky/hemi raise was
  rejected. Do not switch to global light.
- Bauble albedos: GREEN #3f6a3e / GOLD #8a5248. Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson
  knits need `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT lowers it).
- **264 bell sliver: DO NOT RETRY.** Proof in .ai/decisions.md session 77.
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it
  UNLESS the board scales with it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off vertically.
- **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail;
  references: out/check-t15h4-s93-run1.log (baseline), out/check-t15m-s97-run1.log,
  out/check-t15e-s98-run1.log (this session, pre-reverts).
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a
  dark map per-texel; keep the fill uniform. The fill lifts every box median: after any global
  light change re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin** -
  EXCEPTION: the T15m head compensation keeps the head's world transform EXACTLY - no re-solve.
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
  linearly re-interpolated between new fitted keys.** track() is a Hermite spline with tangents -
  probe the page for exact captured values. (chest channel: LINEAR interpolation.)
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- The map lean keeps the 3D centre, not the screen centre: re-check place on S17 after any lean change.
- The original map is a tilted diorama: every front face is seen from ~25-30 deg above the face
  normal at the resting 68.8 deg camera; in our flat world each thing leans back 40-62 deg.
- **The wreath root scale knob is DEAD**: main.js scales only extras.wreath for the wreath.
- **banner2027 in S16 is special**: per-key place z (bz slide) + scaleRoot shrink + clothY fy +
  posts scale s*srv.
- **S10 339-347 board underside (T20); S10 353 rider ~half size (T20); S05 upright arms-out (T19);
  S12 393/399 torso floats left of the boots (T19/T20)** - accepted residuals.
- The S04 crouch fold is pre-existing and deep: T19/T20 pose residual.
- The mittens are part of the body box: any arm/hand change moves every body box slightly.
- `check` fetches src/ again for its player page at the END of the run - never edit src/ mid-check.

## Known problems / blockers
- **T15e regressions (session 98, open)**: seen 31 -> 69 (edge trees cover the rider in S01/S03/
  S04), things 12 -> 24 (background intrusion into banner2026/gift/stocking/wreath/house boxes),
  labels snowman 108/114, skin cheek 16 apart (cause unknown - bisect vs baseline), backdrop
  116 -> 128, colour 11.9 -> 12.7, S04 keep-out (476,392)/(488,396) unidentified, S09 (284,264).
  trees PASSES (12/13, S12 the allowed miss); black expected PASS after the fillT revert (per-frame
  measured) but not yet in a full check.
- **External failing gates** (T15n extra/backdrop, T15f seen/snow, T05c colour): owned elsewhere.
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks; S12 trail thin.
- **T15g2 residuals (accepted)**: S10 339-347 board underside; S10 353 half size; S05 upright;
  S12 393/399 torso float.
- **Hands near-branch residuals (accepted, session 97)**: S12 405, S07 170/174, S15 507 (probe-only).
- **Compare-sheet pose residuals (session 97, owned elsewhere)**: S05 upright (T19); S08 212/239
  (T15f); S10 353 (T20); S12 426/444 left arm; S03 54/57 (T21); S10 273/282 bulkier.
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma 660-674.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46 PASS) - watch it.
- S06 144/150 head gaze pre-solve on purpose - re-test things before touching those keys.
- S12 residual views: 393/399 horizon row smaller; shadow bands a touch strong; spray shape = T15f.
- face gate pre-existing fails: 108 S04 tilt, 144/150 S06 T place.