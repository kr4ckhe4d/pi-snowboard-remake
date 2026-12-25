# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 104: **T15f PARTIAL - the spray/burst fixes are in src and smoke-rendered, but the FULL check
has NOT been run since them.** Landed this session (commit e5acda5):
- **Burst bug (root cause, effects.js `flight`)**: burst windows name their centre `f:` but flight()
  read `w.f0` -> `te` NaN -> `age` NaN passed both guards -> 150 NaN particles per burst = ALL FOUR
  landing bursts (s06 167, s07 184, s10 342, s11 361) were silently dead since forever. Fixed with
  `const f0 = w.burst ? (w.f ?? w.f0) : w.f0`.
- **Burst now three passes** (effects.js): soft haze (spray pool, w.n), bumpy grainTex powder mass
  (sprayGrain, size 0.045, op 0.7) and crisp grains (sprayGrain, size 0.022, `w.ng` count, scattered
  1.8x WIDER than the mass: edge*1.8, lat*2.2, turb 1.4). Reason: white grains inside an opaque white
  mass carry no contrast - verified on still f344 (single smooth blob, 180 invisible grains inside it).
- **s10.js fx**: spray push 2.0->0.9, op 0.32->0.22 (the straight-line extrapolation of a turning rider
  laid a 4 m soft band over the board = seen 330/332); burst `{ f: 342, n: 180, ng: 320, life: 10,
  size: 0.2, edge: 1.6, push: 1.6, lift: 1.2, grav: 4.5, op: 0.28, ground: true }` (f 342 not 345:
  the original's scrub cloud is up at 342; push keeps it behind the board so seen holds); glitter
  `{ f0: 344, f1: 360, n: 1500, life: 26, spread: 0.8, colH: 6.0, size: 0.04, op: 1.0, lean: 1.0,
  at: [-2.6, -1.0] }` - the old `at [-7.55,-36.93]` sat ~45 m deep so the column was a faint smudge;
  the original's take-off column stands ~9 m out at the picture's left edge (grains 4-10 px, 3-4.5 m
  tall, from 348 on; original 346 is burst-only).
- **effects.js glitter**: height curve now `(0.55 + 0.45*u*u)`, `lean * u*u` x-offset, `big` blob
  factor 2.6->1.7.
- **s04.js / s06.js spray**: push 2.0->0.9, op ->0.24 (same band; seen 110/114 and 152/154). s06 burst
  life 22->10, lift 2.0->1.2, grav 4.5, op 0.4, size 0.24 (now that it is alive it must stay low).
- **s15.js crumbs**: `ground: true` - without it they extrapolated backwards from the AIRBORNE
  fly-past anchor and stood as white dots in the sky at 511-516 (probe: 75 of 80 above 1.2 m).
- **s10.js decor rises**: the low near bell rise window now [296,304] (its flat lens stood alone on
  the snow at 306-312 after the bell left - the smooth white ellipse at 309); the five far-bell rises
  are windowed per bell key ([347,349],[350,352],[353,355],[356,358],[359,360]) instead of one shared
  [346,360] (all five stood at once; at 354 two lens lumps framed the bell where the original has flat
  snow). Bell MESH boxes do not depend on rise windows, so things cannot move.
- **Verified by re-rendered stills (samples 4)**: 0342/0344/0346/0348/0354/0357 (burst low and behind
  the board with grains on the snow at 344; glitter column tall and crisp at the left edge at 354/357),
  0309/0330/0516 (rendered but NOT yet looked at), 0349 (rendered, NOT looked at).
- **Strips**: `strip S12 S15` renders ONLY S12 (the tool takes words[0] for the range) - S12-S15.jpg is
  an S12 sheet; it and the fresh S10.jpg were LOOKED at: no cloud over the rider, spray low, groove
  fine, one mound under the far bell at 354 (was two), glitter column present. S04/S07/S15.jpg
  re-rendered, NOT looked at. S12 is unaffected by today's edits (no burst/glitter/curve changes touch
  S12 windows), so the session-103 look stands.

## Next step (session 105) - in order
1. Look at shots/still/0309.jpg (flat ellipse gone), 0330.jpg (band gone, spray at the tail),
   0516.jpg (no sky dots), 0349.jpg (glitter column vs original reference/frames/349.jpg), then strips
   shots/strip/S04.jpg, S07.jpg, S15.jpg (one by one). Fix only what they show biggest within T15f
   (spray/groove/snow); framing/pose residuals are other tasks'.
2. FULL `node tools/film.mjs check` (~3 min, never in parallel, never edit src/ while it runs).
   Baseline = out/check-t15f-s102-run1.log PLUS the external set: build rider front extra lens cloth
   deck map backdrop colour forest spruce (commit cb257e0 added forest/spruce; they have NEVER passed
   and are NOT T15f's). Everything else passed at baseline and must keep passing: seen (7/259 at
   baseline: S04 110 114, S06 152 154, S10 294 330 332 - limit 10; WATCH: the four bursts are now ALIVE
   at s06 165-177, s07 182-194, s10 340-352, s11 359-371 and s04/s06/s10 spray shrank - seen should
   improve or hold, if it worsens lower burst op/size or push), things (12 of 12, AT THE LIMIT - rise
   windows do not move bell meshes, expect no change), snow x1.43, place p90 3.2, size 92%, ground,
   slope, side, steady, stance, boots, legs, chest, hands, neck, posture, face, skin, black, trees,
   labels, glow, texts, player, errors.
3. If the check is gate-identical to baseline (+ the external set) and step 1's sheets are acceptable:
   tick T15f `[x]` in .ai/tasks.md, rewrite this handoff, commit, task_complete done. The done-when
   strips S04/S07/S10/S12/S15 are then all looked at (S10/S12 this session or 103, S04/S07/S15 step 1).

## Known residual (accepted, log if chased)
- **S15 517-525 furrow direction**: our map trail runs crosswise in the 522 view; the original's
  furrow recedes under the banner. Owner family: T16 + T21. Do NOT re-bisect (proof: /tmp/522-notransient.jpg).
- **S10 glitter at 349/351 weaker/younger than the original's column** (original 346 burst-only,
  348 already tall; our curve grows over u). If chased: raise the early height (curve constant term)
  or start f0 at 346 with a fast ramp - but do NOT make the column tall at 344-346 (original has none).
- **S10 bell dome at 273-295**: the windowed rise under the near bell reads as a smooth dome where the
  original has flat snow; it is the things-gate compromise (session 102: re-seating the bell lost the
  bronze cluster 33%->16%). Do not remove without re-testing things.
- S10 rise A top 0.35 clips the board at 294 (seen residual, line passes 7<=10).
- S06 144/150 head keys are deliberate pre-solve; S12 426 seen (+1); S04 f108 backdrop.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. In-page probes: `node tools/film.mjs eval "<js>"`; ANY projection probe calls
   `cam.updateMatrixWorld(true)` first; the camera is NOT parented into the scene (walk up from
   `__film.objects.board`); keys.json is 403 in-page - inline it. `window.__fx.dbg` exposes the particle
   pools `{ gmesh, spray, sprayGrain, glitter, crumb, mist, spark, glint }` with `.used/.pos/.size/.alpha`
   - probe counts there before touching shot files (this session's burst NaN and crumb-sky findings).
1. Trees dark%: stills --samples 4 then `python3 scripts/probe-t15e.py`.
2. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`, then `python3 scripts/things-gate.py`.
3. `check` opens its player page at the END of the run: never edit src/ while a check runs.
   ~2.5-3 min; never two film.mjs commands in parallel.
4. Renders: stills at shots/still/NNNN.jpg (FOUR-digit zero pad, 720x1280 PORTRAIT); reference/ frames
   are THREE-digit (reference/frames/354.jpg). boxes [x1,y1,x2,y2] in 720x1280. `still` OVERWRITES only
   the listed frames. `strip Sxx` renders ONLY that shot (words[0]); compare groups by shot.
5. git stash / checkout one file for bisects is safe (restore after; `git reset` the index).
6. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom; (b) the surface behind the word is clearly darker than the glowing glyphs; (c)
MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from geometry.
boundingBox and SETS the material colour to the `unlit` argument at every unlit frame; it also
RE-PARENTS the mesh into the group - re-add it under its intended parent afterwards.

## Measured numbers
- Session-102 check run1 (out/check-t15f-s102-run1.log): PASS = contract cuts repeat place between
  shape size horizon ground side slope steady stance legs chest hands neck seen goggles boots face
  skin things black trees snow labels glow texts player own work errors. FAIL (external) = build
  rider front extra lens cloth deck map backdrop colour (11.7 mean, worst f49 22.3).
- By-shot place: S01 1.0 S02 2.4 S03 1.6 S04 1.3 S05 3.0 S06 1.6 S07 1.1 S08 1.2 S09 1.0 S10 5.2
  S11 1.6 S12 0.9 S13 0.4 S14 1.3 S15 2.3 S16 2.0 S17 1.3.
- seen failing frames at baseline: S04 110 114; S06 152 154; S10 294 330 332 (7 of 259, at most 10).
- snow gate x1.43 (93 key frames). things 12 of 12 at the limit - never add background green behind
  a thing box.
- keys.json S12 "above" keys: 405/414/426/435/444. Lit windows (keys `lit`): gift 62-87, snowman
  102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath 323-339, beanie 380-406, house
  423-465, banner2027 508-525, goggles 450-463. keys.json boxes at 522/525: banner2027 full-width
  band (y 198-407 / 106-411), horizon 0.385/0.345.
- Original tree needles #333b36..#46483f, Lab L p10/p50/p90 = 12/25/38.

## Rubric scores
Not reviewed this session (T15f is a gates task; rubric scored in T18-T22).

## Calibration (reuse this)
- **seen gate**: body >=75% and board >=50% of pixels visible in >=96% of 259 every-2nd frames;
  things are EXCLUDED as occluders (layers.mask 0) - only snow, spray, trees/decor hide him.
- **snow/grain gate**: crop (20,1000)-(700,1240) at 1:1, stddev of luma minus its 8x box-blur,
  remake/original, median, wanted x0.4-2.5 (/tmp/grainmeas.py reproduces it).
- **trees gate**: per shot median dark% (Lab L<42 above horizon, skip measured boxes) >= 0.5*original on >=11 of 13 shots.
- **size gate** sqrt(area ratio) in [0.75,1.33] on >=90% of ~370 boxes; **place** centre dist/1280 in %, median <=2.5, p90 <=6, at most 3 places >10%; **between** midpoint centres <=9% of frame height, <=9 of ~313 miss; **shape** width/height ratio x0.69-1.45, <=2 of ~133 miss.
- **things gate**: per-thing colour clusters over all key frames outside S16/S17, at most 12 total. AT THE LIMIT (12).
- **horizon above** = camera-only; **black gate** per key frame L<12 share <= original + 4 points.
- **The compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z offset + scaleRoot map sizes; do not fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; still only overwrites listed frames. Lens CoC at rest lens 0.06: ~3 px on the 22.1 m cloth at focus 60.
- **chest** linear interpolation gate 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck** reach()[3] within 12% of median 0.4063 in all but 5 frames; **legs** <=5 of 517 (q0 0.6, q1 0.35, q2 70); **stance** <=9 crossed of 517.

## Gotchas (carry forward every one that still applies)
- **T15f session 104**: burst windows use `f:` - any NEW emitter window must name its centre like the
  loop it joins (`flight` reads `w.f ?? w.f0` for bursts only); white grains need the grainTex powder
  mass + wider scatter to read on white snow; glitter `at` is a WORLD point - check its depth against
  the original's grain size before trusting it (45 m vs 9 m was the whole bug).
- **T15f session 103**: trail.js group window is 507 (NOT 496); groove opacity fades 508-512; the
  groove material's uSoft mix is per-pixel via onBeforeCompile (vD varying from project_vertex) and
  leaves map distance untouched.
- **effects.js groove**: min centre spacing 0.25 m prevents degenerate quad fans; `G.curve` offsets
  are in the shot's world axes at solve time (S12 camera looks -z through 426-454); the curve blends
  in over 8 frames from cv.f0.
- **T15f session 102**: the S10 rise A at z 1.6 sits BEHIND the bell - do not move it in front. Bell y
  must stay ~0.31 at 273-291: lower flares lose the things bronze cluster.
- **Boots albedo #263c5f**; the cloth gate still fails on jacket/trousers = external T15q/T05c.
- **Snow grain**: five octaves in scene.js ground onBeforeCompile; amps give x1.43.
- **In-page probes**: always `cam.updateMatrixWorld(true)` before project(); camera is NOT in the scene
  graph; keys.json is 403 in-page - inline it. `window.__fx.dbg` for particle pools.
- **T15e model (pass 6)**: needles dominate, pillows accents; needle fringe on MIDDLE tiers only;
  T 8/9; fir has NO fillT override; do NOT starve the dark share with white pillows.
- **things at the 12 limit**: do not add background green behind a thing box.
- **T15e placement law**: every decor tree stands BEHIND that shot's rider path and thing planes;
  sx 0.5-0.66 keeps the slender far-tree ratio. Keep-outs: S01 f31 (380,336), S09 f264 (284,264).
- **aimHands ray-sphere**: roots are `b +- sqrt(disc)` with b = (shoulder-cam).ray.
- **T15m mechanism**: unifyRider(rider, camPos, chestDeg); headQ' = qBody^-1 * qOld * headQ keeps
  world head rotation exact; qOld from the UN-flipped boot line; flip (board Ry180) moves boot tops
  0.24 sideways; bridgeLegs base branch tucks from PRE-FLIP boot tops; stretch cap LMAX*1.02.
  T15p (commit 363d819) WITHDRAWS "step 5 of T15m" (neck-scaled body) - do not re-add neck/headScale.
- **Neck channel + board scale**: neck scales the body; BOARD must scale by the same factor
  (main.js board.scale = boardScale*neck) or the steady LENGTH clause fails.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **Boot bbox z-centre ~ +0.0098-0.0125**: snapshot carries bg.position.z = -0.0098; keep it.
- **aimHands runs after the second bridgeLegs and before the ground trick**.
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import/load
  reference/ (own work gate).
- **The 554->555 join is seamless by typed equality**: s16/s17 scaleRoot + clothY join values and
  focus 24 must stay equal in both files.
- **Banner trim/studs/digits are CHILDREN of the cloth** (clothParts=[cloth]); digit plane = cloth
  height; glyph fill = textCanvas `fill` (0.75). Rack focus is the crisp-digits lever, not scale.
- **S06 144/150 head keys are deliberate pre-solve**; type-head.mjs re-types ALL shots - restore
  those two keys after any full head re-type.
- **S12 wreath world moved ~6 m nearer at 426-444**; do not "fix" the 444->450 jump without the cut.
- **effects.js groove material swap is per-frame state**; trail spark emission re-sets the draw
  range AFTER the pool loop.
- **Banner posts (extras) scale by s*srv** (main.js ~402). out/s16-cams.json holds the s88 RELATIVE
  solve (misleading); absolute values in src/shots/s16.js.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **Head keys change the rider SILHOUETTE against every measured box**: after ANY head reshape,
  watch things and place.
- The offline things replica cannot reproduce the gate's clustering; bisect by full check.
- Per-material fill override (fillT/noCut) is surgical and safe; a GLOBAL sky/hemi raise was
  rejected. Do not switch to global light.
- Bauble albedos: GREEN #3f6a3e / GOLD #8a5248. Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson
  knits need `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT
  lowers it).
- **264 bell sliver: DO NOT RETRY** (proof .ai/decisions.md session 77).
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it
  UNLESS the board scales with it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off
  vertically. Hill decor top = 0.7 * s * sy; a prop standing on it needs y ~ top - 0.05.
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a
  dark map per-texel; keep the fill uniform. The fill lifts every box median: after any global
  light change re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin** -
  EXCEPTION: the T15m head compensation keeps the head's world transform EXACTLY.
- The object sheets light the model neutrally: judge things by probe/gate numbers, SHAPE by
  sheets; judge COMPARE-sheet colours from full-res still crops.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO
  emissive. Vertex colours multiply the material colour. The edit tool is atomic; surgical
  multi-line source surgery = python heredoc.
- **The stance sign trap**: stance' = folded(boardYaw - bt). **fitLock in src/shots is OFFLINE-ONLY**.
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.** Small bright dots do
  not survive a cascaded gaussian; COMP_FRAG add tinted warm.
- Start Chrome only through `tools/film.mjs`; NEVER two in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert(). Matrix4 has no transformPoint -
  use Vector3.applyMatrix4. Vector3 has no invert().
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.** keys.json box names can be
  wrong.
- **Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN
  camera.**
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; lean + tips toward -x; rider's LEFT is +x; board length axis body-local x; rider faces +z.
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y after.**
- **s03's rider pos is the module-level `const riderPos`**. **Dense pos/lean/boardOff tracks are
  linearly re-interpolated between new fitted keys.** track() is a Hermite spline with tangents -
  probe the page for exact captured values. (chest channel: LINEAR interpolation.)
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- The map lean keeps the 3D centre, not the screen centre: re-check place on S17 after any lean
  change.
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
- **shots/still is re-rendered each session; re-render before the next probe after ANY model change.**

## Known problems / blockers
- **External failing gates** (NOT T15f): build/rider/lens/cloth/deck/front/map (T15p/T15q/T15r,
  commit 363d819), extra 17 / backdrop 115 (T15n), colour 11.7 (T05c/T19-21), forest/spruce (T15s,
  commit cb257e0).
- **things at the 12 limit** - watch it.
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks; S12 trail thin.
- **T15g2 residuals (accepted)**: S10 339-347 board underside; S10 353 half size; S05 upright;
  S12 393/399 torso float.
- **Hands near-branch residuals (accepted, session 97)**: S12 405, S07 170/174, S15 507.
- **Compare-sheet pose residuals**: S05 upright (T19); S10 353 (T20); S12 426/444 left arm; S03
  54/57 (T21); S10 273/282 bulkier.
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma 660-674;
  S15 517-525 camera azimuth vs course (T21) shows as the crosswise furrow at 522.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46 PASS) - watch it.
- S06 144/150 head gaze pre-solve on purpose - re-test things before touching those keys.
- S12 residual views: 393/399 horizon row smaller; shadow bands a touch strong.
- face gate pre-existing fails: 108 S04 tilt, 144/150 S06 T place.