# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 105: **T15f DONE and ticked [x]** (commit follows). The spray/burst/groove task is closed:
full check out/check-t15f-s105-run2.log has a line set IDENTICAL to the session-102 baseline plus
the two external gates (forest/spruce, commit cb257e0) - snow x1.43 PASS, seen PASS 8/259 (limit 10),
things 12/12, place p90 3.2, size 92%, repeat 0.00, player 60, errors none. What landed this session
on top of session 104's spray/burst fixes:
- **trail.js crumbly edges**: buildGroove's per-sample INDEPENDENT jitter (lj/bj +-2.5 cm on 0.1 m
  samples) made the berm crests a sawtooth; at the S15 point-blank views (511-525) they read as a
  row of white fins (strip S15, still 0518). Now smoothstep-correlated value noise, control points
  every CTRL=8 samples (0.8 m), same amplitude (tabL/tabB + noiseAt()). Fins gone; the map-distance
  carve is unchanged (still 0560 checked; between/shape/backdrop identical).
- **trail.js groove fade-in 508-512 -> 517-521** (`smooth01((tf - 517) / 4)`): reference 511/516 are
  smooth snow (516 = hop spray column), the furrow reads clearly only at 520-525. group.visible stays
  tf >= 507 (lit ribbon/bulbs are share-gated from 557 anyway).
- **s07.js / s11.js landing bursts** (f 184 / f 361): the original shows NO puff over the board at
  those frames (reference 186/191/196, 361/364/368 clean snow) but the now-alive bursts hid the
  board (seen run1 12/259 FAIL: S07 184-194 board 25%, S11 364 body 51%). Both now
  `{ f, n: 100, life: 7, size: 0.16, push: 1.8, lift: 1.2, grav: 4.5, op: 0.2, ground: true }`.
  seen back to PASS; the +1 frame vs baseline is S11 366 (board 22%, burst tail) - accepted.
- Looked at this session: stills 0309 (flat ellipse gone), 0330 (band gone, spray at tail),
  0516 (smooth snow + hop grains; sky dots gone), 0349 (glitter column present, weaker than the
  original's - accepted residual), 0518/0522 post-fix, 0186/0364 post-burst-fix, 0560 map groove;
  strips S15 (post-fix), S04, S07. S10/S12 strips were looked at in session 104 and are unaffected
  by this session's edits (trail group only visible from 507; bursts only s07/s11).

## Next step (session 106)
T15f is closed; the next task by dependency order is whichever [ ] task's deps are [x]:
**T15n** (sky/light/things colours + backdrop/extra), **T15p** (rider build/size - gates build/rider/
lens/cloth), **T15q** (boots/board/face/front/deck), **T15r** (closing map), **T15s** (spruces second
pass - forest/spruce gates), or Part 6 (T18-T22) once the Part 5 gates close. Per AGENTS.md pick the
first [ ] task whose dependencies are [x] and do ONE task. The failing gate set is now exactly the
external set: build rider front extra lens cloth deck map backdrop colour forest spruce (12 lines).
Owners: build/rider/lens/cloth = T15p; front/deck (+ the S15 504/514 banner-in-front) = T15q;
map = T15r; backdrop/extra/things-colour = T15n; forest/spruce = T15s; colour mean = T05c/T19-21.
Start by running `node tools/film.mjs check` once before changing anything (baseline =
out/check-t15f-s105-run2.log).

## Known residual (accepted, log if chased)
- **S15 517-525 furrow direction**: our map trail runs crosswise in the 520-525 views; the original's
  furrow recedes under the banner. Owner family: T16 + T21. Do NOT re-bisect (proof:
  /tmp/522-notransient.jpg). The fade now starts 517 so 511-516 match the original's smooth snow.
- **seen 8/259**: S04 110 114, S06 152 154, S10 294 330 332 (baseline seven) + S11 366 (burst tail,
  board 22%). Limit 10 - two frames of headroom; do not add occluders at the hop/landing frames.
- **S10 glitter at 349/351 weaker/younger than the original's column** (original 346 burst-only,
  348 already tall; our curve grows over u). If chased: raise the early height (curve constant term)
  or start f0 at 346 with a fast ramp - but do NOT make the column tall at 344-346 (original has none).
- **S10 bell dome at 273-295**: the windowed rise under the near bell reads as a smooth dome where the
  original has flat snow; things-gate compromise (session 102: re-seating the bell lost the bronze
  cluster 33%->16%). Do not remove without re-testing things.
- S10 rise A top 0.35 clips the board at 294 (seen residual, line passes).
- S15 511-516 hop grains read as scattered dots where the original 516 has a cohesive spray column
  (our crumb sprites are soft round dots, on the snow, no gate measures them).
- S06 144/150 head keys are deliberate pre-solve; S12 426 seen (+1); S04 f108 backdrop.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. In-page probes: `node tools/film.mjs eval "<js>"`; the camera is `window.__film.camera`
   (NOT parented into the scene); call `cam.updateMatrixWorld(true)` before any project();
   `await window.__film.seek(t/30, {samples:1})` first; `import('three')` works in-page (the
   import map resolves it; /vendor/three/three.module.js is 404). keys.json is 403 in-page - inline it.
   `window.__fx.dbg` exposes the particle pools `{ gmesh, spray, sprayGrain, glitter, crumb, mist,
   spark, glint }` with `.used/.pos/.size/.alpha`; `window.__trail.group` is the map trail (the
   groove mesh = the child with a `color` attribute). Canvas capture: `canvas.toDataURL()` right
   after an awaited seek works (preserveDrawingBuffer not needed) - used for hide-a/bisect sheets.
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
- Session-105 check run2 (out/check-t15f-s105-run2.log): PASS = contract cuts repeat place between
  shape size horizon ground side slope steady stance legs chest hands neck seen goggles boots face
  skin things black trees snow labels glow texts player own work errors. FAIL (external, 12) =
  build rider front extra lens cloth deck map backdrop colour forest spruce.
- By-shot place: S01 1.0 S02 2.4 S03 1.6 S04 1.3 S05 3.0 S06 1.6 S07 1.1 S08 1.2 S09 1.0 S10 5.2
  S11 1.6 S12 0.9 S13 0.4 S14 1.3 S15 2.3 S16 2.0 S17 1.3.
- seen failing frames now: S04 110 114; S06 152 154; S10 294 330 332; S11 366 (8 of 259, limit 10).
- snow gate x1.43 (93 key frames). things 12 of 12 at the limit - never add background green behind
  a thing box.
- keys.json S12 "above" keys: 405/414/426/435/444. Lit windows (keys `lit`): gift 62-87, snowman
  102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath 323-339, beanie 380-406, house
  423-465, banner2027 508-525, goggles 450-463. keys.json boxes at 522/525: banner2027 full-width
  band (y 198-407 / 106-411), horizon 0.385/0.345.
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
- **chest** linear interpolation gate 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck** reach()[3] within 12% of median 0.4063 in all but 5 frames; **legs** <=5 of 517 (q0 0.6, q1 0.35, q2 70); **stance** <=9 crossed of 517.

## Gotchas (carry forward every one that still applies)
- **T15f session 105**: trail groove jitter must stay CORRELATED (smoothstep value noise, 0.8 m
  wavelength) - per-sample independent jitter = white fins at point-blank views; the groove fade-in
  window is 517-521 (reference 511/516 smooth snow, furrow clear 520-525); s07/s11 bursts are faint
  traces (op 0.2, life 7, ground:true) because the original shows no puff over the board there.
- **T15f session 104**: burst windows use `f:` - any NEW emitter window must name its centre like the
  loop it joins (`flight` reads `w.f ?? w.f0` for bursts only); white grains need the grainTex powder
  mass + wider scatter to read on white snow; glitter `at` is a WORLD point - check its depth against
  the original's grain size before trusting it (45 m vs 9 m was the whole bug). Bursts without
  `ground: true` rise in front of the board (seen fails).
- **T15f session 103**: trail.js group window is 507 (NOT 496); groove opacity fades 517-521; the
  groove material's uSoft mix is per-pixel via onBeforeCompile (vD varying from project_vertex) and
  leaves map distance untouched.
- **effects.js groove**: min centre spacing 0.25 m prevents degenerate quad fans; `G.curve` offsets
  are in the shot's world axes at solve time (S12 camera looks -z through 426-454); the curve blends
  in over 8 frames from cv.f0.
- **T15f session 102**: the S10 rise A at z 1.6 sits BEHIND the bell - do not move it in front. Bell y
  must stay ~0.31 at 273-291: lower flares lose the things bronze cluster.
- **Boots albedo #263c5f**; the cloth gate still fails on jacket/trousers = external T15q/T05c.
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
- **External failing gates** (NOT T15f): build/rider/lens/cloth (T15p), front/deck + S15 504/514
  banner-in-front (T15q), map (T15r), backdrop/extra/things-colour (T15n), forest/spruce (T15s),
  colour mean 11.7/22.4 (T05c/T19-21).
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