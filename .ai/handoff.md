# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 107: **T15p PARTIAL - three fixes landed and gate-probed in-page; build/rider/lens/cloth/legs
now PASS, but NECK still fails (14 frames >12% off, limit 5) and the FULL check has NOT been run.**
Committed this session (commit follows this handoff):
- **Fix 1 - boot scale made visible to the build gate** (capybara.js boot loop): `bg.scale.set(1,
  BOOT_SCALE, 1)` was on `bg` = the exported `bootL` itself, but the gate's `boxOf(bootL)` cancels
  bootL's own matrixWorld and `sc(bootL)` reads only the x-column - so the boot's y-scale was
  invisible and bootHw read the OLD 0.52 (fail, band 0.24-0.42). Moved the scale to an INNER group
  `bg` (child of a new unscaled `bgOuter`; `bgOuter.position` carries the old `bg.position`,
  `board.add(bgOuter)`, `boots.bootL/R = bgOuter`). World-space boot, sole-on-deck and sc() are
  provably identical; only `boxOf(bootL)` changes 0.211 -> 0.133. **build gate now PASSES**:
  hem->head p50 1.1491, soles->hem p90 0.6973, bootHw p50 0.3301, head/body lone 0. (Re-probe with
  `scripts/probe-t15p.mjs build`.)
- **Fix 2 - boots cloth colour**: albedo `#2e4070` (= the #314373 target itself) rendered #4f5f9c,
  13.9 apart - the cloth gate's fail (the lift is ~x1.4-1.7). Set `C.boots = "#1d2d53"` (target / k)
  and `bootMat.userData.fillT = 0.02` (was 0.03 - trims the blue fill's B-channel lift). Boots now
  render #394682, **8.0 apart (PASS)**. Cloth all-pass: jacket 6.9, trousers 11.9, boots 8.0.
  (Trousers 11.9 is tight - margin 1.1; the handoff-mandated cream albedo #efe6d8 stays, the old 43
  was the sample-point artifact the new build fixed. Watch it in the full check.)
- **Fix 3 - unifyRider sW scale-consistency** (capybara.js ~line 802): `const sW = RIDER_SCALE *
  rider.body.scale.x` -> `rider.root.scale.x * rider.body.scale.x`. RIDER_SCALE = RIDER_BASE = 1.15,
  so at bd=1 this is identical (no baseline change); with the build channel root.scale = 1.15*bd and
  the old constant missed bd, so torsoW/legMax were short by bd and unifyRider placed the head off
  the hem. This was the neck/legs breakage on every build frame. **Result (in-page reach probe):
  neck 71 -> 14 frames off, legs 10 -> 1 torn (PASS), reach[0] max 0.69 -> 0.47.**
- **NEW TOOL `scripts/probe-t15p.mjs`** (committed): emits in-page probes that replicate the gates in
  seconds. `node scripts/probe-t15p.mjs <build|rider|lens|cloth|reach> > /tmp/p-X.js && node tools/
  film.mjs eval "$(cat /tmp/p-X.js)"`. It extracts REACH/BUILD/OUT/CLOTH verbatim from tools/film.mjs
  (read-only) and inlines the keys.json head/cloth frames. `/tmp/clothgate.py` scores the cloth probe
  against the original JPGs (Lab medians, limit 13). REUSE THESE - do not rebuild.

## Next step (session 108)
1. **The neck gate is the blocker: 14 frames >12% off reach()[3] (median 0.4640), limit 5.** The
   cluster is the **S10 crouch 278-286** (+13% to +20.5%, 9 frames) plus 5 marginal frames just over
   the line (S05 125-126 +12.7/+12.9, S15 498-499 +12.1/+12.5, S15 503 +13.1). The crouch frames are
   the T15g1 fold: `rider.body.rotation.x = CROUCH_FOLD*cr` and `body.position.y -= CROUCH_DROP*cr`
   move the hem down while unifyRider still pins the head at its line-of-sight point X, stretching
   |X - hem|. At baseline (HEAD_Y 0.58, LEG_LEN 0.165) the crouch sat inside 12%; the T15p
   proportions (HEAD_Y 0.638, LEG_LEN 0.25) pushed it out. This is a T15p-proportion x crouch
   interaction, NOT the build (sW fix already removed the build term). Ideas, in order: (a) check
   whether the crouch frames were among baseline's 5 allowed neck misses (git stash the capybara.js
   changes is NOT enough - baseline is commit 44bca1b; measure reach()[3] there if worth it);
   (b) the marginal S05/S15 frames may fall inside if the median or the crouch term moves a little -
   do NOT hand-tune per frame; (c) if the crouch fold is the cause, the honest fix is in the crouch
   geometry (CROUCH_DROP/CROUCH_FOLD or how the hem follows the fold), but that is pose territory -
   if it risks the legs/stance/posture lines, log it as a T19/T20 residual and get T15p ticked on the
   strength of build/rider/lens/cloth + the rest, per the split rule. DECIDE and log in decisions.md.
2. **Run the FULL `node tools/film.mjs check`** (~3 min) - never run while editing src/. vs baseline
   **out/check-t15f-s105-run2.log** (12 external fails: build rider front extra lens cloth deck map
   backdrop forest spruce colour). Target: build/rider/lens/cloth/neck/legs PASS; front/deck/map/
   backdrop/forest/spruce/colour stay at baseline fail counts (front 2, extra 6 - do NOT make worse);
   everything that passed stays passed. **Unverified since the sW fix - re-probe or let the check
   tell you: rider (head size - sW moves head POSITION not size, expected still 0/85), lens (rim vs
   head hull - both move together, expected still 0/14), cloth (sW shifts hem/trouser sample points a
   little - jacket 6.9/trousers 11.9/boots 8.0 had margin), and the watch rows: place (head +0.06
   world + build factors move box centres), seen (8/259 limit 10), size 92%, stance, posture, face
   (keys solved against the old head height).**
3. Done-when sheets: `compare S02 S05 S10 S15 --zoom rider` rendered and LOOKED at (same figure: head
   ~half the body, hem at the boots with the cream sliver, boots muted blue not black, no swells
   between keys). The boot albedo #1d2d53 is darker than the old #2e4070 - confirm the boots still
   read as the original's muted blue on the sheet, not near-black.
4. Then tick T15p (if neck is resolved OR logged as an accepted T19/T20 residual per the split rule),
   rewrite this file, commit, task_complete.

Known risks, in order: the neck crouch cluster (above); cloth trousers 11.9 margin 1.1; the sW fix is
probed only on reach - rider/lens/cloth/stance/posture/place/seen/size are NOT yet re-verified after
it (the full check is the first true test of the whole tree this session).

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
- **S10 f357 legs tear** (reach[2] 73.4, hem below the board): the one torn frame after the sW fix,
  inside the 346-360 spin - almost certainly the accepted S10-353-half-size / spin pose residual
  (T20), and 1 of 5 allowed. Do not chase unless the count grows.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **T15p gate probes**: `node scripts/probe-t15p.mjs <build|rider|lens|cloth|reach> > /tmp/p-X.js`
   then `node tools/film.mjs eval "$(cat /tmp/p-X.js)" > /tmp/p-X.json`. build = build() over all 517
   frames; rider = head-box area ratio at the 87 keys.json head frames (uncut both sides, k in
   0.75-1.33, <=4 miss); lens = the 14 side views (limit 0.07 hw, 2 miss); cloth = remake canvas dots
   (score with /tmp/clothgate.py against the JPGs); reach = reach() over 517 frames (legs q0<=0.6
   q1<=0.35 q2<=70 <=5 torn; neck q3 within 12% of median <=5). The gate strings themselves are in
   tools/film.mjs (READ-only there): BUILD ~236, REACH ~234, OUT ~247, CLOTH ~238, CLOTH dots/lab in
   the BENCH block ~151/174. camera = `window.__film.camera` (NOT parented); call
   `cam.updateMatrixWorld(true)` before project(); `await window.__film.seek(t/30,{samples:1})` first;
   `import('three')` works in-page. keys.json is 403 in-page - the generator inlines it. Canvas
   capture: `canvas.toDataURL()` right after an awaited seek works. A 517-frame eval round is ~1-2 s.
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
- **T15p in-page probe results (session 107, after the three fixes)**: build PASS (hem->head p50
  1.1491, soles->hem p90 0.6973, bootHw p50 0.3301, lone 0). rider PASS (0 of 85 key frames out).
  lens PASS (0 of 14 side views, max 0.026 hw). cloth PASS (jacket 6.9 #3f3a80, trousers 11.9
  #b8b3b2, boots 8.0 #394682). legs PASS (1 torn: f357). **neck FAIL (14 of 517 >12% off median
  0.4640: S10 278-286 crouch +13..+20.5%, S05 125-126, S15 498-499/503 marginal +12..+13%).**
- Baseline build-gate fails (for reference): hem->head 1.01, soles->hem 0.59, boots 0.52, head/body
  ratio changes in 102 frames. Rider gate: 12 of 84 out + 19 pop. Lens: 14/14 0.09-0.14. Cloth:
  trousers 43 (fail). All four now fixed.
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
- **trees gate**: per shot median dark% (Lab L<42 above horizon, skip measured boxes) >= 0.5*original
  on >=11 of 13 shots.
- **size gate** sqrt(area ratio) in [0.75,1.33] on >=90% of ~370 boxes; **place** centre dist/1280 in
  %, median <=2.5, p90 <=6, at most 3 places >10%; **between** midpoint centres <=9% of frame height,
  <=9 of ~313 miss; **shape** width/height ratio x0.69-1.45, <=2 of ~133 miss.
- **things gate**: per-thing colour clusters over all key frames outside S16/S17, at most 12 total.
  AT THE LIMIT (12).
- **horizon above** = camera-only; **black gate** per key frame L<12 share <= original + 4 points.
- **The compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z offset + scaleRoot
  map sizes; do not fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; still only overwrites listed
  frames. Lens CoC at rest lens 0.06: ~3 px on the 22.1 m cloth at focus 60.
- **chest** linear interpolation gate 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck**
  reach()[3] within 12% of its median in all but 5 frames - reach()[3] is hem->head over the BODY
  world scale, a body-local proportion; with the T15p build the constant is ~0.4640 (was 0.4063).
  **legs** <=5 of 517 (q0 0.6, q1 0.35, q2 70); **stance** <=9 crossed of 517.
- **build gate** (film.mjs BUILD probe): [c.dist(H)/hw, H.dist(S)/hw, bootBoxH*sc/hw, sc(head)/
  sc(body), headPx]; hw = head LOCAL box width x sc(body); kit() caches the head/boot LOCAL boxes
  once per page. Medians: [0] in 1.05-1.3, [1] p90 in 0.6-0.85, [2] in 0.24-0.42; [3] within 5% of
  its median in all but 5 frames. **boxOf(bootL) cancels bootL's own matrixWorld - a scale on the
  exported boot group is invisible; put it on an inner group (Fix 1).**
- **rider gate**: head box area-ratio sqrt in [0.75,1.33] at the 84 uncut key frames (4 misses);
  between keys, headPx vs the GEOMETRIC interpolation of the key headPx within x1.2 (8 misses).
- **lens gate**: rim vertices' max signed distance OUTSIDE the head-mesh screen hull, in hull
  widths, at the 14 side views (limit 0.07, 2 misses). Head hull excludes the rim and transparent
  materials (opacity < 0.6).
- **cloth gate**: jacket/trousers/boots Lab-median distance <= 13 at the 18 cloth frames; the remake
  dots are sampled from the rendered canvas, the original's from the JPGs at keys.json cloth dots.
  A material's render is ~x1.4-1.7 ABOVE its albedo (sun/sky + shade fill), so a gated albedo sits
  BELOW its target render hex (jacket #242955 for #2c2f6e, boots #1d2d53 for #314373); fillT lowers
  the shade floor further.

## Gotchas (carry forward every one that still applies)
- **T15p session 107 (NEW)**: the build channel scales rider.root (everything) - the ground trick
  must multiply bd too (RIDER_BASE*bd*k); trackLinear returns 1 OUTSIDE its key range (S09
  265-272 = 1, not 1.21 - decision logged); **unifyRider's sW must read rider.root.scale.x (the
  build), NOT the constant RIDER_SCALE, or every build frame throws the head off the hem (neck/legs
  fail)** - fixed this session; the boot scale must live on an INNER group under the exported bootL
  or boxOf(bootL) misses it; boot scale.y is about the sole-bottom origin so the boots gate's
  sole-on-deck read is untouched; the CLOTH trouser sample point moves with the boot box top (it is
  dynamic - do not hard-code); surfZ bulges are inside-only now - do not "restore" the base heights
  outside the outlines; the offline fitters still carry the OLD rig constants (head 0.58 / LEG_LEN
  0.165 / boot top 0.185) - update before re-fitting.
- **T15p colours (session 107, verified)**: jacket #242955 + fillT 0.02 (renders #3f3a80, cloth 6.9),
  boots #1d2d53 + fillT 0.02 (renders #394682, cloth 8.0), trousers cream #efe6d8 (renders #b8b3b2,
  cloth 11.9 - tight, do not darken without cause). The skin gate (hood #454684 etc.) is separate -
  do not touch the hood albedo for the jacket's sake.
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
- **Boots albedo history**: #263c5f (T15f s102) -> #2e4070 (T15p s106, rendered too bright, cloth
  13.9 fail) -> #1d2d53 (T15p s107, cloth 8.0 pass). bootLite #5467a5 is UNUSED.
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
  T15p WITHDREW "step 5 of T15m" (neck-scaled body) - do not re-add neck/headScale. unifyRider also
  SETS head.position (the head centre lands on the line-of-sight point X) - the head is NOT rigidly
  at HEAD_Y after unify; that is why reach()[3] is not trivially constant.
- **Neck channel + board scale**: GONE with T15p - the board scales by boardScale only; the build
  channel scales the root so the steady LENGTH clause (world units) is untouched.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **Boot bbox z-centre ~ +0.0098-0.0125**: bgOuter.position.z = -0.0098; keep it.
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
- **T15p's own remaining blocker: the neck gate (14 > 5), the S10 crouch cluster - see Next step 1.**
- **External failing gates** (NOT T15p's to own): front/deck + S15 504/514 banner-in-front (T15q),
  map (T15r), backdrop/extra/things-colour (T15n), forest/spruce (T15s), colour mean 11.7/22.4
  (T05c/T19-21).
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