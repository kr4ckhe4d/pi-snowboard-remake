# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 108: **T15p PARTIAL — the neck blocker is FIXED (14 -> 2 misses) by lengthening the legs, and the
full check now PASSES build / rider / lens / cloth / neck / legs (the six T15p rig gates) plus size 98%,
steady, stance, chest, hands, seen, skin, face, black, trees, snow, labels, glow, texts, player, own work,
errors. But place / between / posture / goggles / things now FAIL and need triage (session-106/107 residuals
vs the LEG_LEN change), and the done-when compare sheets are still unlooked.** Committed this session
(commit follows this handoff):
- **Root cause of the neck gate (was 14 > 5):** reach()[3] = |head - hem|/sc(body). unifyRider puts the head
  at P, the closest point of its line of sight to M (the boot midpoint), so on "stretched" frames
  (D = |P-M| > Lmax = (LEG_LEN + torso)·sW) reach()[3] = D/sW - LEG_LEN + 0.03 and grows with D. Measured
  in-page (temp instrumentation, since removed): 135 frames stretch, 14 exceed 12%. Two causes: (a) **S10
  crouch 278-286** horizontal — the board slid out (boardOff x to 0.26 + yaw) so the boots sit ~0.85 world
  units to the SIDE of the head; reference/frames/282.jpg confirms the original genuinely folds deep over a
  tilted, slid-out board (head left by the bell, boots up-right). (b) **S05 125-126 / S15 498-503** vertical —
  upright high-build rider, head ~0.9-1.17 units above the boots. Baseline 44bca1b (T15m, WITH the neck
  channel that scaled the body) measured 0 misses — the channel hid the stretch; T15p withdrew it, so the
  stretch resurfaced. It is a real pose x proportion interaction, not a build error.
- **Fix: LEG_LEN 0.25 -> 0.31** (src/models/capybara.js line 43). Raising it raises Lmax and, on stretched
  frames only, moves the hips/hem UP toward the head (the head at P is LEG_LEN-INDEPENDENT, so place/rider/
  face/lens on the head are untouched). Result: **neck 2/5 (f281/f282 +13.1/+13.4%), legs 4/5 torn (f66/f67/
  f357/f493 — q0 0.60-0.603, the hem moved up as those frames flipped stretched->non-stretched), build all
  in band (hem->head 1.15, soles->hem 0.82, boots 0.33), rider 0/85, lens 0/14, cloth pass.**
- **Full check out/check-t15p-s108-run1.log (15 fail):** place, between, posture, front, extra, goggles,
  deck, map, backdrop, things, forest, sharp, furrow, spruce, colour. Versus the session-105 baseline
  (out/check-t15f-s105-run2.log, 12 external fail) the NEW fails are **place, between, posture, goggles,
  things** (all PASS at baseline) plus **sharp, furrow** which are NEW EXTERNAL gates (commit c6ed768, not
  in the baseline). front/extra/deck/map/backdrop/forest/spruce/colour stay at baseline.
- **Triage owed (the next session's first job):** LEG_LEN does NOT move the head or any thing colour, so
  **goggles (7/14, "x1.35-1.66 as high") and things (13 vs 12) are almost certainly session-106/107
  residuals** (the unverified goggle-outline change of T15p step 4 and the jacket/boots albedos). **place /
  between / posture** (S05 head 12-18% off at 120/126/134, posture head-high median 1.52 vs original 1.38,
  S10 bell "not in picture" at 327/333) are likely the session-106/107 head/build moves (HEAD_Y +0.06, build
  channel) which session 107 NEVER gate-verified — but NOT confirmed against LEG_LEN. To isolate: `git
  checkout 48dab2f -- src/` (session-107 state, LEG_LEN 0.25), run check, diff against run1; then restore
  (`git checkout HEAD -- src/ && git reset -q`).

## Next step (session 109)
1. **Isolate the place/between/posture/goggles/things fails** (recipe above). If they are session-106/107
   residuals, own them: goggles outline per the T15p step-4 hint ("ends 0.03 lower, outline 8% less high");
   things 13->12 by pulling one albedo back; place/posture head height by re-solving the S05/S10 head keys or
   trimming the build factors (watch the 12-miss face budget, currently 3). If any is a LEG_LEN side effect,
   tune LEG_LEN down (0.28-0.30) and re-probe neck+legs (probe-t15p.mjs reach/build) — 0.31 was chosen so
   neck=2 and legs=4; lower values re-open neck misses.
2. **Done-when sheets:** `compare S02 S05 S10 S15 --zoom rider` rendered and LOOKED at (head ~half the body,
   hem at the boots with the cream sliver, boots muted blue not black, no swells between keys). LEG_LEN 0.31
   lengthened the visible trousers on the ~10 stretched frames — confirm the sliver still reads.
3. Then tick T15p if its done-when gates all pass (place/between/posture/goggles included) OR log the
   remainder per the split rule.
4. Re-run the FULL check after any src change (~3 min, never while editing).

Known risks, in order: the place/between/posture/goggles/things triage (above); LEG_LEN 0.31 has thin
margins — legs 4/5 and build[1] soles->hem 0.82 vs limit 0.85, and 77 frames sit with q0 in (0.55,0.6];
anything that moves the hem up or the boots down can push legs over 5.

## Known residual (accepted, log if chased)
- **S15 517-525 furrow direction**: our map trail runs crosswise in the 520-525 views; the original's furrow
  recedes under the banner. Owner family: T16 + T21. Do NOT re-bisect (proof: /tmp/522-notransient.jpg).
- **neck 2 misses (f281/f282, +13%)**: the S10 crouch peak; the original genuinely folds over a slid-out
  board (reference 282). Inside the 5-miss budget. Do NOT chase further without re-testing legs q0.
- **seen 6/259**: S04 110, S06 152 154, S10 294 332, S11 366. Limit 10.
- **S10 glitter at 349/351 weaker/younger than the original's column**; **S10 bell dome at 273-295** reads as
  a smooth dome (things-gate compromise, session 102); **S10 rise A top 0.35 clips the board at 294**;
  **S15 511-516 hop grains read as scattered dots**; S06 144/150 head keys deliberate pre-solve; S12 426
  seen (+1); S04 f108 backdrop; **S10 f357 legs tear** (inside the 4).
- **External failing gates (NOT T15p's):** front/deck + S15 504/514 banner-in-front (T15q), map/sharp/furrow
  (T15r/T16), backdrop/extra/things-colour (T15n), forest/spruce (T15s), colour mean 11.9/25.2 (T05c/T19-21).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **T15p gate probes**: `node scripts/probe-t15p.mjs <build|rider|lens|cloth|reach> > /tmp/p-X.js` then
   `node tools/film.mjs eval "$(cat /tmp/p-X.js)" > /tmp/p-X.json`. build = build() over 517 frames; rider =
   head-box area ratio at the 85 keys.json head frames; lens = the 14 side views; cloth = remake canvas dots
   (score with /tmp/clothgate.py); reach = reach() over 517 frames. The gate strings are in tools/film.mjs
   (READ-only): BUILD ~236, REACH ~234, OUT ~247, CLOTH ~238. camera = `window.__film.camera` (NOT parented);
   call `cam.updateMatrixWorld(true)` before project(); `await window.__film.seek(t/30,{samples:1})` first;
   `import('three')` works in-page. keys.json is 403 in-page - the generator inlines it. A 517-frame eval
   round is ~1-2 s. **To inspect unifyRider internals, temporarily stash on window at the end of unifyRider
   (src/models/capybara.js ~line 913) and stash cr in applyShot (src/main.js ~line 490) - REMOVE before
   commit; it does not affect the picture.**
1. Trees dark%: stills --samples 4 then `python3 scripts/probe-t15e.py`.
2. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`, then `python3 scripts/things-gate.py`.
3. `check` opens its player page at the END of the run: never edit src/ while a check runs. ~3 min; never two
   film.mjs commands in parallel.
4. Renders: stills at shots/still/NNNN.jpg (FOUR-digit zero pad, 720x1280 PORTRAIT); reference/frames are
   THREE-digit. boxes [x1,y1,x2,y2] in 720x1280. `strip Sxx` renders ONLY that shot; compare groups by shot.
5. git stash / checkout one file for bisects is safe (restore after; `git reset` the index).
6. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom; (b)
the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels need an
emissive drive. withLabel sizes the halo from geometry. boundingBox and SETS the material colour to the
`unlit` argument at every unlit frame; it also RE-PARENTS the mesh into the group - re-add it under its
intended parent afterwards.

## Measured numbers
- **Session-108 check (out/check-t15p-s108-run1.log), LEG_LEN 0.31:** PASS build rider lens cloth neck legs
  size(98%) steady stance chest hands seen skin face black trees snow labels glow texts player own work
  errors. FAIL(15) place between posture front extra goggles deck map backdrop things forest sharp furrow
  spruce colour. neck 2/5 (f281 x1.13, f282 x1.13); legs 4/5 (f66/f67 q0 0.60, f357 q2 72, f493 q0 0.60);
  build hem->head 1.15 / soles->hem 0.82 / boots 0.33; by-shot place S05 8.2 S10 5.4 S02 3.5 (rest <=2.0).
- Baseline (out/check-t15f-s105-run2.log): PASS = contract cuts repeat place between shape size horizon
  ground side slope steady stance legs chest hands neck seen goggles boots face skin things black trees snow
  labels glow texts player own work errors. FAIL (12, external) = build rider front extra lens cloth deck map
  backdrop forest spruce colour (mean 11.7 worst 22.4).
- By-shot place (baseline): S01 1.0 S02 2.4 S03 1.6 S04 1.3 S05 3.0 S06 1.6 S07 1.1 S08 1.2 S09 1.0 S10 5.2
  S11 1.6 S12 0.9 S13 0.4 S14 1.3 S15 2.3 S16 2.0 S17 1.3.
- Baseline build-gate fails (for reference): hem->head 1.01, soles->hem 0.59, boots 0.52, head/body ratio
  changes in 102 frames. Rider gate: 12 of 84 out + 19 pop. Lens: 14/14 0.09-0.14. Cloth: trousers 43 (fail).
- snow gate x1.40 (93 key frames). things 13/12-at-limit.
- keys.json S12 "above" keys: 405/414/426/435/444. Lit windows (keys `lit`): gift 62-87, snowman 102-119,
  bauble 142-169, stocking 217-234, bell 284-302, wreath 323-339, beanie 380-406, house 423-465, banner2027
  508-525, goggles 450-463. keys.json boxes at 522/525: banner2027 full-width band (y 198-407 / 106-411),
  horizon 0.385/0.345. Shot ranges: S01 0-31 S02 32-49 S03 50-77 S04 78-119 S05 120-134 S06 135-169 S07
  170-211 S08 212-239 S09 240-272 S10 273-360 S11 361-392 S12 393-454 S13 455-463 S14 464-487 S15 488-525
  S16 526-554 S17 555-674.
- Original tree needles #333b36..#46483f, Lab L p10/p50/p90 = 12/25/38.

## Rubric scores
Not reviewed since session 104 (T15f is a gates task; rubric scored in T18-T22).

## Calibration (reuse this)
- **seen gate**: body >=75% and board >=50% of pixels visible in >=96% of 259 every-2nd frames; things are
  EXCLUDED as occluders (layers.mask 0) - only snow, spray, trees/decor hide him.
- **snow/grain gate**: crop (20,1000)-(700,1240) at 1:1, stddev of luma minus its 8x box-blur,
  remake/original, median, wanted x0.4-2.5 (/tmp/grainmeas.py reproduces it).
- **trees gate**: per shot median dark% (Lab L<42 above horizon, skip measured boxes) >= 0.5*original on
  >=11 of 13 shots.
- **size gate** sqrt(area ratio) in [0.75,1.33] on >=90% of ~370 boxes; **place** centre dist/1280 in %,
  median <=2.5, p90 <=6, at most 3 places >10%; **between** midpoint centres <=9% of frame height, <=9 of
  ~313 miss; **shape** width/height ratio x0.69-1.45, <=2 of ~133 miss.
- **things gate**: per-thing colour clusters over all key frames outside S16/S17, at most 12 total.
- **horizon above** = camera-only; **black gate** per key frame L<12 share <= original + 4 points.
- **The compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z offset + scaleRoot map
  sizes; do not fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; still only overwrites listed frames.
  Lens CoC at rest lens 0.06: ~3 px on the 22.1 m cloth at focus 60.
- **chest** linear interpolation gate 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck** reach()[3]
  within 12% of its median in all but 5 frames - reach()[3] is hem->head over the BODY world scale, a
  body-local proportion; with the T15p build + LEG_LEN 0.31 the constant is ~0.4640. **legs** <=5 of 517
  (q0 0.6, q1 0.35, q2 70); **stance** <=9 crossed of 517 (limit read as 26 in the run1 log).
- **build gate** (film.mjs BUILD probe): [c.dist(H)/hw, H.dist(S)/hw, bootBoxH*sc/hw, sc(head)/sc(body),
  headPx]; hw = head LOCAL box width x sc(body); kit() caches the head/boot LOCAL boxes once per page.
  Medians: [0] in 1.05-1.3, [1] p90 in 0.6-0.85, [2] in 0.24-0.42; [3] within 5% of its median in all but
  5 frames. **boxOf(bootL) cancels bootL's own matrixWorld - a scale on the exported boot group is
  invisible; put it on an inner group (Fix 1, session 107).**
- **rider gate**: head box area-ratio sqrt in [0.75,1.33] at the 85 uncut key frames (4 misses); between
  keys, headPx vs the GEOMETRIC interpolation of the key headPx within x1.2 (8 misses).
- **lens gate**: rim vertices' max signed distance OUTSIDE the head-mesh screen hull, in hull widths, at the
  14 side views (limit 0.07, 2 misses). Head hull excludes the rim and transparent materials (opacity < 0.6).
- **cloth gate**: jacket/trousers/boots Lab-median distance <= 13 at the 18 cloth frames; the remake dots are
  sampled from the rendered canvas, the original's from the JPGs at keys.json cloth dots. A material's render
  is ~x1.4-1.7 ABOVE its albedo (sun/sky + shade fill), so a gated albedo sits BELOW its target render hex
  (jacket #242955 for #2c2f6e, boots #1d2d53 for #314373); fillT lowers the shade floor further.

## Gotchas (carry forward every one that still applies)
- **T15p session 108 (NEW)**: **LEG_LEN is double-edged** - raising it lowers reach on stretched frames
  (neck good) but moves the hem UP toward the head, RAISING legs q0 (hem far from boots): 77 frames sit with
  q0 in (0.55,0.6] at 0.31 and f66/f67/f493 cross 0.6. Do not raise it further without re-probing legs. The
  head at P is LEG_LEN-independent (place-safe) BUT bridgeLegs' tuck (LMAX = LEG_LEN*1.12) writes
  body.position.y BEFORE unify reads the head, so LEG_LEN couples into D via the tuck - measured reach ran
  ~0.027 above the closed-form prediction at 0.31. The hem marker (body.userData.hem at body-local 0.195) is
  the gate's reference - do NOT move it off the visible hem torus. The build channel scales rider.root and
  the ground trick must multiply bd too; unifyRider's sW reads rider.root.scale.x (NOT the constant
  RIDER_SCALE); the boot scale lives on an INNER group under the exported bootL; the CLOTH trouser sample
  point moves with the boot box top (dynamic); surfZ bulges are inside-only; the offline fitters still carry
  OLD rig constants (head 0.58 / LEG_LEN 0.165 / boot top 0.185) - update before re-fitting.
- **T15p session 107**: boot scale on inner group (build gate sees it); boots albedo #1d2d53 + fillT 0.02
  (cloth 8.0); unifyRider sW reads root.scale (legs 10->1, neck 71->14); jacket #242955 + fillT 0.02 (cloth
  6.9); trousers cream #efe6d8 (cloth 11.9 tight - do not darken without cause). The skin gate (hood #454684
  etc.) is separate - do not touch the hood albedo for the jacket's sake.
- **T15f session 105**: trail groove jitter must stay CORRELATED (smoothstep value noise, 0.8 m wavelength);
  the groove fade-in window is 517-521; s07/s11 bursts are faint traces (op 0.2, life 7, ground:true).
- **T15f session 104**: burst windows use `f:` - any NEW emitter window must name its centre like the loop it
  joins; white grains need the grainTex powder mass + wider scatter; glitter `at` is a WORLD point - check its
  depth against the original's grain size. Bursts without `ground: true` rise in front of the board (seen
  fails).
- **T15f session 103**: trail.js group window is 507 (NOT 496); groove opacity fades 517-521; the groove
  material's uSoft mix is per-pixel via onBeforeCompile.
- **effects.js groove**: min centre spacing 0.25 m prevents degenerate quad fans; `G.curve` offsets are in the
  shot's world axes at solve time; the curve blends in over 8 frames from cv.f0.
- **T15f session 102**: the S10 rise A at z 1.6 sits BEHIND the bell - do not move it in front. Bell y must
  stay ~0.31 at 273-291: lower flares lose the things bronze cluster.
- **Boots albedo history**: #263c5f (T15f s102) -> #2e4070 (T15p s106, too bright, cloth 13.9 fail) ->
  #1d2d53 (T15p s107, cloth 8.0 pass). bootLite #5467a5 is UNUSED.
- **Snow grain**: five octaves in scene.js ground onBeforeCompile; amps give x1.40.
- **In-page probes**: always `cam.updateMatrixWorld(true)` before project(); camera = __film.camera (not in
  the scene graph); keys.json is 403 in-page - inline it; `import('three')` works in-page;
  canvas.toDataURL() after an awaited seek gives a frame for a/b sheets.
- **T15e model (pass 6)**: needles dominate, pillows accents; needle fringe on MIDDLE tiers only; T 8/9; fir
  has NO fillT override; do NOT starve the dark share with white pillows.
- **things at the 12 limit (now 13)**: do not add background green behind a thing box.
- **T15e placement law**: every decor tree stands BEHIND that shot's rider path and thing planes; sx 0.5-0.66
  keeps the slender far-tree ratio. Keep-outs: S01 f31 (380,336), S09 f264 (284,264).
- **aimHands ray-sphere**: roots are `b +- sqrt(disc)` with b = (shoulder-cam).ray.
- **T15m mechanism**: unifyRider(rider, camPos, chestDeg); headQ' = qBody^-1 * qOld * headQ keeps world head
  rotation exact; qOld from the UN-flipped boot line; flip (board Ry180) moves boot tops 0.24 sideways;
  bridgeLegs base branch tucks from PRE-FLIP boot tops; stretch cap LMAX*1.02. T15p WITHDREW "step 5 of
  T15m" (neck-scaled body) - do not re-add neck/headScale. unifyRider also SETS head.position (the head
  centre lands on the line-of-sight point X) - the head is NOT rigidly at HEAD_Y after unify; that is why
  reach()[3] is not trivially constant.
- **Neck channel + board scale**: GONE with T15p - the board scales by boardScale only; the build channel
  scales the root so the steady LENGTH clause (world units) is untouched.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **Boot bbox z-centre ~ +0.0098-0.0125**: bgOuter.position.z = -0.0098; keep it.
- **aimHands runs after the second bridgeLegs and before the ground trick**.
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import/load
  reference/ (own work gate).
- **The 554->555 join is seamless by typed equality**: s16/s17 scaleRoot + clothY join values and focus 24
  must stay equal in both files.
- **Banner trim/studs/digits are CHILDREN of the cloth** (clothParts=[cloth]); digit plane = cloth height;
  glyph fill = textCanvas `fill` (0.75). Rack focus is the crisp-digits lever, not scale.
- **S06 144/150 head keys are deliberate pre-solve**; type-head.mjs re-types ALL shots - restore those two
  keys after any full head re-type.
- **S12 wreath world moved ~6 m nearer at 426-444**; do not "fix" the 444->450 jump without the cut.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **Head keys change the rider SILHOUETTE against every measured box**: after ANY head reshape, watch things
  and place. (T15p moved the head +0.06 world; session 106/107 never verified place/posture - see Next step.)
- The offline things replica cannot reproduce the gate's clustering; bisect by full check.
- Per-material fill override (fillT/noCut) is surgical and safe; a GLOBAL sky/hemi raise was rejected. Do not
  switch to global light.
- Bauble albedos: GREEN #3f6a3e / GOLD #8a5248. Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson knits need
  `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT lowers it).
- **264 bell sliver: DO NOT RETRY** (proof .ai/decisions.md session 77).
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it UNLESS the
  board scales with it (the build channel scales BOTH - safe).
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off vertically.
  Hill decor top = 0.7 * s * sy; a prop standing on it needs y ~ top - 0.05.
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a dark map
  per-texel; keep the fill uniform. The fill lifts every box median: after any global light change re-tune
  gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin** - EXCEPTION:
  the T15m head compensation keeps the head's world transform EXACTLY. (T15p DID move the head origin +0.06 -
  the face gate may drift; budget is 12 misses, currently 3.)
- The object sheets light the model neutrally: judge things by probe/gate numbers, SHAPE by sheets; judge
  COMPARE-sheet colours from full-res still crops.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO emissive.
  Vertex colours multiply the material colour. The edit tool is atomic; surgical multi-line source surgery =
  python heredoc.
- **The stance sign trap**: stance' = folded(boardYaw - bt). **fitLock in src/shots is OFFLINE-ONLY**.
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.** Small bright dots do not
  survive a cascaded gaussian; COMP_FRAG add tinted warm.
- Start Chrome only through `tools/film.mjs`; NEVER two in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert(). Matrix4 has no transformPoint - use
  Vector3.applyMatrix4. Vector3 has no invert().
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.** keys.json box names can be wrong.
- **Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN camera.**
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera; lean
  + tips toward -x; rider's LEFT is +x; board length axis body-local x; rider faces +z.
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y after.**
- **s03's rider pos is the module-level `const riderPos`**. **Dense pos/lean/boardOff tracks are linearly
  re-interpolated between new fitted keys.** track() is a Hermite spline with tangents - probe the page for
  exact captured values. (chest channel: LINEAR interpolation; T15p build: trackLinear, also linear.)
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
- **T15p's remaining blockers: place/between/posture/goggles/things triage (session-106/107 vs LEG_LEN) and
  the done-when sheets - see Next step.**
- **External failing gates** (NOT T15p's to own): front/deck + S15 504/514 banner-in-front (T15q),
  map/sharp/furrow (T15r/T16), backdrop/extra/things-colour (T15n), forest/spruce (T15s), colour mean 11.9/25.2
  (T05c/T19-21).
- **things at 13 (limit 12)** - watch it.
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks; S12 trail thin.
- **T15g2 residuals (accepted)**: S10 339-347 board underside; S10 353 half size; S05 upright; S12 393/399
  torso float.
- **Hands near-branch residuals (accepted, session 97)**: S12 405, S07 170/174, S15 507.
- **Compare-sheet pose residuals**: S05 upright (T19); S10 353 (T20); S12 426/444 left arm; S03 54/57 (T21);
  S10 273/282 bulkier.
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513 banner2027
  digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma 660-674; S15 517-525 camera
  azimuth vs course (T21) shows as the crosswise furrow at 522.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46 PASS) - watch it.
- S06 144/150 head gaze pre-solve on purpose - re-test things before touching those keys.
- S12 residual views: 393/399 horizon row smaller; shadow bands a touch strong.
- face gate pre-existing fails: 108 S04 tilt, 144/150 S06 T place.