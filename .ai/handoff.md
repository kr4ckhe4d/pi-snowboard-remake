# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 106: **T15p PARTIAL - all five steps are in src/ but NOTHING is gate-verified.** No check
run, no gate probes, no compare sheets yet; the page smoke-seeks clean (no console errors) at
f 32/54/114/204/264/282/354/507 - the frames the build factors bite on. What landed (commit
follows this handoff):
- **Step 1 - neck/headScale channels GONE**: main.js `rk = riderScale` only, board.scale =
  boardScale only, `rider.head.scale.setScalar(1)` every call; the `neck:`/`headScale:` tracks
  (and their comments) are deleted from s03/s04/s05/s06/s09/s10/s11/s12/s15. The neck channel was
  the head-size bug at S10 273-289 (up to 1.64) and headScale the build-gate "head changes size
  beside the body" fails (S04 x1.40@114, S05 x1.25@126, S09 x1.08@264, S11 x0.94@372,
  S15 x1.35@488).
- **Step 2 - proportions** (capybara.js new exports): `HEAD_Y = 0.638` (was 0.58; head centre
  1.15 hw above the hem, was 1.01), `LEG_LEN = 0.25` (was 0.165; soles-to-hem ~0.73 hw, was
  0.59), `BOOT_SCALE = 0.632` (boot group scale.y about the sole-bottom origin; box 0.211 ->
  0.133 = 0.33 hw, was 0.52) and `BOOT_TOP = 0.125` (the bridgeLegs trouser anchor, was 0.185,
  three places). `unifyRider`'s torso constant now reads HEAD_Y; main.js resets
  `head.position.set(0, HEAD_Y, 0)`. Expected: hem->head 1.15 (band 1.05-1.3), soles->hem p90
  ~0.73 (band 0.6-0.85), boots 0.33 (band 0.24-0.42), head/body ratio constant (no lone frames).
- **Step 3 - the `build` channel**: `trackLinear` in timeline.js (linear between keys, **1
  outside its key range** - see decisions.md; the only frame where the readings differ is S09
  265-272). Typed with the task's factor list in s02/s03/s04/s05/s07/s08/s09/s10/s14/s15
  (e.g. S10 354 = 1.55, S03 54 = 1.46, S07 204 = 1.42, S05 126 = 1.38, S02 32 = 0.80).
  main.js: `bd = r.build(tf)`; `rider.root.scale.setScalar(RIDER_BASE * bd)` and the ground
  trick `RIDER_BASE * bd * k` - the WHOLE rider (body, head, board, boots) scales together, on
  top of riderScale/boardScale (those tracks are untouched).
- **Step 4 - goggles/lens**: surfZ rewritten - each bulge (face/muzzle/hood) counts ONLY inside
  its own xy outline (before, the base height leaked outside it and the muzzle's 0.15 won at the
  rim ends = 0.09-0.14 hw past the head hull in all 14 side views); the hood rim torus is the
  fourth bulge (annulus 0.106..0.158 around (0,-0.005), front z 0.075 + tube profile). Rim ends
  now sit at z ~0.033 instead of 0.158. NOT yet probed - the goggles gate may need the task's
  hint (ends 0.03 lower, whole outline 8% less high).
- **Step 5 - colours**: jacket albedo = hood navy `#242955` + `jacketMat.userData.fillT = 0.02`;
  boots `#2e4070` + `bootMat.userData.fillT = 0.03`; trousers stay cream #efe6d8 (the 43-apart
  read was the sample point landing on the jacket hem - the old hem sat 0.056 above the boot top;
  the new build puts ~0.5 hw of trouser between them). Gate baselines: jacket #4f4075 vs
  #2c2f6e, trousers #544679 vs #a39393 (43, the fail), boots #324a83 vs #314373, limit 13.

## Next step (session 107)
T15p verification, in this order:
1. **Probe the gates in-page before a full check** (2 s rounds, reuse the eval workflow below):
   replicate BUILD (film.mjs line ~236: [hem->head/hw, soles->hem/hw, bootHw, sc(head)/sc(body),
   headPx] over all 517 frames), the rider head-size ratios at the 84 key frames (hx list), OUT
   (the 14 side views: 39 49 84 90 162 204 309 345 348 351 492 504 507 510; limit 0.07 hw, 2
   misses) and CLOTH (the 18 cloth frames' jacket/trousers/boots pixels - sample the rendered
   canvas and compare medians to the keys.json cloth dots in Python, or just read the check line).
2. Fix what misses: rim outline only if `goggles` regressed (ends 0.03 lower / 8% less high per
   the task); albedos/fillT if cloth is off (jacket wants darker+bluer = lower fillT or darker
   albedo; boots already passed at baseline, keep within 13 of #314373); build factors only if
   the rider gate still misses a key frame (the list is the trial's - trust it first).
3. FULL `node tools/film.mjs check` (~3 min) vs baseline **out/check-t15f-s105-run2.log** (12
   external fails: build rider front extra lens cloth deck map backdrop forest spruce colour;
   colour mean 11.7 worst 22.4). Target: build/rider/lens/cloth PASS; front/deck/map/backdrop/
   forest/spruce/colour stay at their baseline fail counts (front 2, extra 6 - do NOT make them
   worse); everything that passed stays passed. Watch rows: place (p50 ~1.0-1.2, p90 3.2 now -
   the head sits +0.07 world higher and the build factors move box centres up to ~2-3% at
   1.38-1.55), seen (8/259, limit 10), size (92%, limit 90%), face (keys solved against the old
   head height - the line-of-sight anchor moved 0.058 up), legs/stance/posture/neck (rig
   geometry changed), steady (build scales the root - board/body ratio invariant, should hold).
4. Done-when sheets: `compare S02 S05 S10 S15 --zoom rider` rendered and LOOKED at (same figure:
   head ~half the body, hem at the boots with the cream sliver, no swells between keys).
5. Then tick T15p, rewrite this file, commit, task_complete.

Known risks, in the order they will bite: place at the extreme-factor frames (S10 354, S03 54,
S07 204, S05 126); S09 265-272 (build 1 there by the literal reading - if the head reads small
at 272, extend the s09 key to [272, 1.21] and re-probe); the offline fitters
(scripts/fit-t02.mjs, fit-t10c, fit-props, solve-head, make-t15m-data) still mirror the OLD rig
constants (head 0.58, LEG_LEN 0.165, boot top 0.185) - update them BEFORE re-running any fit;
s13's boardOff/pos were fitted under the old leg length (check the S13 boxes).

## Known residual (accepted, log if chased)
- **S15 517-525 furrow direction**: our map trail runs crosswise in the 520-525 views; the
  original's furrow recedes under the banner. Owner family: T16 + T21. Do NOT re-bisect (proof:
  /tmp/522-notransient.jpg). The fade starts 517 so 511-516 match the original's smooth snow.
- **seen 8/259**: S04 110 114, S06 152 154, S10 294 330 332, S11 366 (burst tail, board 22%).
  Limit 10 - two frames of headroom; do not add occluders at the hop/landing frames. The T15p
  rider-size changes may move these - re-probe before blaming anything else.
- **S10 glitter at 349/351 weaker/younger than the original's column** (original 346 burst-only,
  348 already tall; our curve grows over u). If chased: raise the early height or start f0 at 346
  with a fast ramp - but do NOT make the column tall at 344-346 (original has none).
- **S10 bell dome at 273-295**: the windowed rise under the near bell reads as a smooth dome where
  the original has flat snow; things-gate compromise (session 102). Do not remove without
  re-testing things.
- S10 rise A top 0.35 clips the board at 294 (seen residual, line passes).
- S15 511-516 hop grains read as scattered dots where the original 516 has a cohesive spray column.
- S06 144/150 head keys are deliberate pre-solve; S12 426 seen (+1); S04 f108 backdrop.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. In-page probes: `node tools/film.mjs eval "<js>"`; the camera is `window.__film.camera`
   (NOT parented into the scene); call `cam.updateMatrixWorld(true)` before any project();
   `await window.__film.seek(t/30, {samples:1})` first; `import('three')` works in-page. keys.json
   is 403 in-page - inline it. `window.__fx.dbg` exposes the particle pools; `window.__trail.group`
   is the map trail. Canvas capture: `canvas.toDataURL()` right after an awaited seek works.
   The gate probes themselves are strings in tools/film.mjs (READ-only there): BUILD (~line 236),
   REACH (~234), OUT (~247), CLOTH (~238), GOGGLES, MEASURE (~134), TURNS (~274) - copy them into
   an eval to replicate a gate round in seconds instead of a 3-min check.
1. Trees dark%: stills --samples 4 then `python3 scripts/probe-t15e.py`.
2. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`, then `python3 scripts/things-gate.py`.
3. `check` opens its player page at the END of the run: never edit src/ while a check runs.
   ~2.5-3 min; never two film.mjs commands in parallel.
4. Renders: stills at shots/still/NNNN.jpg (FOUR-digit zero pad, 720x1280 PORTRAIT); reference/
   frames are THREE-digit. boxes [x1,y1,x2,y2] in 720x1280. `still` OVERWRITES only the listed
   frames. `strip Sxx` renders ONLY that shot; compare groups by shot.
5. git stash / checkout one file for bisects is safe (restore after; `git reset` the index).
6. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom; (b) the surface behind the word is clearly darker than the glowing glyphs; (c)
MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from geometry.
boundingBox and SETS the material colour to the `unlit` argument at every unlit frame; it also
RE-PARENTS the mesh into the group - re-add it under its intended parent afterwards.

## Measured numbers
- Baseline (out/check-t15f-s105-run2.log): PASS = contract cuts repeat place between shape size
  horizon ground side slope steady stance legs chest hands neck seen goggles boots face skin
  things black trees snow labels glow texts player own work errors. FAIL (12, external) = build
  rider front extra lens cloth deck map backdrop forest spruce colour (mean 11.7 worst 22.4).
- By-shot place (baseline): S01 1.0 S02 2.4 S03 1.6 S04 1.3 S05 3.0 S06 1.6 S07 1.1 S08 1.2
  S09 1.0 S10 5.2 S11 1.6 S12 0.9 S13 0.4 S14 1.3 S15 2.3 S16 2.0 S17 1.3.
- Build gate fails at baseline: hem->head 1.01 (want 1.05-1.3), soles->hem 0.59 (want 0.6-0.85),
  boots 0.52 (want 0.24-0.42), head/body ratio changes in 102 frames. Rider gate: 12 of 84 key
  frames out (32 x1.39, 66 x1.35, 170 x1.46, 204 x0.65, 211 x0.75, 282 x1.45, 333 x0.70,
  342 x0.73, 354 x0.59, 498 x1.63, 504 x1.50, 507 x1.78) + 19 pop frames (limit 8). Lens: 14/14
  side views 0.09-0.14 out (limit 0.07, 2 misses). Cloth: trousers 43 apart (fail), jacket and
  boots within 13.
- snow gate x1.43 (93 key frames). things 12 of 12 at the limit - never add background green
  behind a thing box.
- keys.json S12 "above" keys: 405/414/426/435/444. Lit windows (keys `lit`): gift 62-87, snowman
  102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath 323-339, beanie 380-406, house
  423-465, banner2027 508-525, goggles 450-463. keys.json boxes at 522/525: banner2027 full-width
  band (y 198-407 / 106-411), horizon 0.385/0.345. Shot ranges: S01 0-31 S02 32-49 S03 50-77
  S04 78-119 S05 120-134 S06 135-169 S07 170-211 S08 212-239 S09 240-272 S10 273-360 S11 361-392
  S12 393-454 S13 455-463 S14 464-487 S15 488-525 S16 526-554 S17 555-674.
- Original tree needles #333b36..#46483f, Lab L p10/p50/p90 = 12/25/38.

## Rubric scores
Not reviewed since session 104 (T15f is a gates task; rubric scored in T18-T22).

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
- **chest** linear interpolation gate 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck** reach()[3] within 12% of median 0.4063 in all but 5 frames (NOTE: reach()[3] is hem->head over the BODY world scale - the neck channel never changed it; with the new build the constant is ~0.4645 body-local); **legs** <=5 of 517 (q0 0.6, q1 0.35, q2 70); **stance** <=9 crossed of 517.
- **build gate** (film.mjs BUILD probe): [c.dist(H)/hw, H.dist(S)/hw, bootBoxH*sc/hw, sc(head)/sc(body), headPx]; hw = head LOCAL box width x sc(body); kit() caches the head/boot LOCAL boxes once per page. Medians: [0] in 1.05-1.3, [1] p90 in 0.6-0.85, [2] in 0.24-0.42; [3] within 5% of its median in all but 5 frames.
- **rider gate**: head box area-ratio sqrt in [0.75,1.33] at the 84 uncut key frames (4 misses); between keys, headPx vs the GEOMETRIC interpolation of the key headPx within x1.2 (8 misses).
- **lens gate**: rim vertices' max signed distance OUTSIDE the head-mesh screen hull, in hull widths, at the 14 side views (limit 0.07, 2 misses). Head hull excludes the rim and transparent materials (opacity < 0.6).

## Gotchas (carry forward every one that still applies)
- **T15p session 106 (NEW)**: the build channel scales rider.root (everything) - the ground trick
  must multiply bd too (RIDER_BASE*bd*k); trackLinear returns 1 OUTSIDE its key range (S09
  265-272 = 1, not 1.21 - decision logged); boot scale.y is about the boot GROUP origin (sole
  bottom) so the boots gate's sole-on-deck read is untouched; the CLOTH trouser sample point moves
  with the boot box top (it is dynamic - do not hard-code); surfZ bulges are inside-only now -
  do not "restore" the base heights outside the outlines; the offline fitters still carry the OLD
  rig constants (head 0.58 / LEG_LEN 0.165 / boot top 0.185) - update before re-fitting.
- **T15f session 105**: trail groove jitter must stay CORRELATED (smoothstep value noise, 0.8 m
  wavelength) - per-sample independent jitter = white fins at point-blank views; the groove fade-in
  window is 517-521; s07/s11 bursts are faint traces (op 0.2, life 7, ground:true).
- **T15f session 104**: burst windows use `f:` - any NEW emitter window must name its centre like
  the loop it joins; white grains need the grainTex powder mass + wider scatter; glitter `at` is a
  WORLD point - check its depth against the original's grain size. Bursts without `ground: true`
  rise in front of the board (seen fails).
- **T15f session 103**: trail.js group window is 507 (NOT 496); groove opacity fades 517-521; the
  groove material's uSoft mix is per-pixel via onBeforeCompile.
- **effects.js groove**: min centre spacing 0.25 m prevents degenerate quad fans; `G.curve` offsets
  are in the shot's world axes at solve time; the curve blends in over 8 frames from cv.f0.
- **T15f session 102**: the S10 rise A at z 1.6 sits BEHIND the bell - do not move it in front.
  Bell y must stay ~0.31 at 273-291: lower flares lose the things bronze cluster.
- **T15p colours**: jacket #242955 + fillT 0.02, boots #2e4070 + fillT 0.03 (unverified). The
  skin gate (hood #454684 etc.) is separate - do not touch the hood albedo for the jacket's sake.
- **Boots albedo was #263c5f** (T15f session 102 fix) - now #2e4070 under T15p step 5.
- **Snow grain**: five octaves in scene.js ground onBeforeCompile; amps give x1.43.
- **In-page probes**: always `cam.updateMatrixWorld(true)` before project(); camera = __film.camera
  (not in the scene graph); keys.json is 403 in-page - inline it; `import('three')` works in-page;
  canvas.toDataURL() after an awaited seek gives a frame for a/b sheets.
- **T15e model (pass 6)**: needles dominate, pillows accents; needle fringe on MIDDLE tiers only;
  T 8/9; fir has NO fillT override; do NOT starve the dark share with white pillows.
- **things at the 12 limit**: do not add background green behind a thing box.
- **T15e placement law**: every decor tree stands BEHIND that shot's rider path and thing planes;
  sx 0.5-0.66 keeps the slender far-tree ratio. Keep-outs: S01 f31 (380,336), S09 f264 (284,264).
- **aimHands ray-sphere**: roots are `b +- sqrt(disc)` with b = (shoulder-cam).ray.
- **T15m mechanism**: unifyRider(rider, camPos, chestDeg); headQ' = qBody^-1 * qOld * headQ keeps
  world head rotation exact; qOld from the UN-flipped boot line; flip (board Ry180) moves boot tops
  0.24 sideways; bridgeLegs base branch tucks from PRE-FLIP boot tops; stretch cap LMAX*1.02.
  T15p (this session) WITHDRAWS "step 5 of T15m" (neck-scaled body) - do not re-add neck/headScale.
- **Neck channel + board scale**: GONE with T15p - the board scales by boardScale only; the build
  channel scales the root so the steady LENGTH clause (world units) is untouched.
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
  watch things and place. (T15p moved the head +0.06 world - place/seen/size are the watch rows.)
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
  UNLESS the board scales with it (the build channel scales BOTH - safe).
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off
  vertically. Hill decor top = 0.7 * s * sy; a prop standing on it needs y ~ top - 0.05.
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a
  dark map per-texel; keep the fill uniform. The fill lifts every box median: after any global
  light change re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin** -
  EXCEPTION: the T15m head compensation keeps the head's world transform EXACTLY. (T15p DID move
  the head origin +0.06 - the face gate may drift; budget is 12 misses, currently 3.)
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
  probe the page for exact captured values. (chest channel: LINEAR interpolation; T15p build:
  trackLinear, also linear.)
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
- **External failing gates** (NOT T15p's to own, except build/rider/lens/cloth which ARE T15p):
  front/deck + S15 504/514 banner-in-front (T15q), map (T15r), backdrop/extra/things-colour
  (T15n), forest/spruce (T15s), colour mean 11.7/22.4 (T05c/T19-21).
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