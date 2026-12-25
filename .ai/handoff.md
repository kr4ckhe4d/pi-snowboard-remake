# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 112: **T15p PARTIAL — build FIXED, but face REGRESSED and skin/goggles still fail.**
Full check `out/check-t15p-s112-run1.log` (14 of 48 fail): `front, extra, goggles, deck, map, face,
skin, backdrop, forest, alike, sharp, furrow, spruce, colour`.

**What session 112 changed in src/ (all committed):**
- `src/models/capybara.js:43` `export const LEG_LEN = 0.42;` (was 0.31). This is the session-111
  chosen build fix and it WORKS: build PASSES (soles->hem p90 = 0.63, in [0.6,0.85]; hem->head 1.15;
  boots 0.33). Probe-verified before the check: build[1] p90 = sorted[465] = 0.625, legs 2/5
  (516 q0 0.632, 357 q2 73.3; budget 5), neck 0 misses, stance 8/517 (budget 26, improved from 13),
  lens 0 misses, rider 1 miss (126 x0.69; budget 4).
- `src/models/capybara.js:601` `const RIM_SY = 0.62` (was 0.71), rim z back to `surfZ+0.008`.
  Re-probed for the post-headLift/LEG_LEN head depth: goggles 7 -> 5 misses (f450/f477 fixed).
  STILL >3. The residual 5 are structural, NOT a scale problem: f9 (x1.41) / f471 (x1.52) stay too
  tall because the flat rim's height does not foreshorten with yaw the way the original's band does;
  f126/f134 read low (centre 0.19/0.25) on the close-up deep-head frames — the head box is small
  there, the SAME root cause as the rider miss at f126, coupled to the build fix; f357 is the
  permanent below-spin miss. Lowering RIM_SY further flips f222/f498/f507 (0.79-0.83) under the
  0.769 floor. A uniform y-shift cannot fix f126/f134 (too low) without breaking f9 (too high).
- The TEMP `window.__DIAG` stash in unifyRider (capybara.js, just before `const hp =`) is STILL in
  src (flag-gated, harmless; the `diag` probe needs it). Recipe to re-add/remove is below.

**THE REGRESSION (most important for next session): `face` went PASS(run2) -> FAIL 23/85.**
The T of the nose sits systematically HIGH in the head box on ~23 frames (e.g. 51 y0.43 vs 0.645,
126 y0.18 vs 0.554). It appeared with LEG_LEN 0.42 (run2 was 0.31). RIM_SY does NOT cause it (the
rim is interior to the head box and the T is a separate mesh). HYPOTHESIS: LEG_LEN 0.42 moves the
head (short-branch slide) too much. **FIRST THING TO TRY: LEG_LEN 0.36** — the build probe at 0.36
gave p90 = 0.618 (still >=0.6) with a smaller head move, so face may come back while build holds.
Re-run the full check after (never edit src mid-check). If face still fails at 0.36, bisect and
investigate the head-box/T interaction (the head box in MEASURE includes the rim/lens/stubs children
of `head`).

**skin STILL FAILS — the in-page skin probe's Lab math is WRONG, trust the check.** The check says
`muzzle #7d454e vs original #8a473f (13 apart, too dark)`; hood/face/cheek/T are inside 12. (The
probe-t15p `skin` gate returned per-spot RGB medians; do NOT compute Lab from them by hand — an
earlier hand-computed "all pass" was wrong.) Muzzle render needs ~+12 R, -14 B: try albedo
`C.muzzle #422a32 -> ~#482c29` (capybara.js line ~20) and re-probe with the CHECK, not the probe.
The face spot is behind the lens and the cheek shares the face albedo — prefer vertex-colour/lens
tweaks over a uniform face-albedo change.

**goggles 5/14 (budget 3)** — see the RIM_SY note above; treat as the hardest residual.

## Next step (session 113)
1. **LEG_LEN 0.36** (capybara.js:43), full check (~3 min, no src edits during). Expect build to hold
   (0.618) and face to possibly return to PASS. If face passes and build holds, keep 0.36; else
   investigate the face head-box/T mechanism (or try 0.38/0.34).
2. **skin muzzle**: albedo ~#482c29, verify with the CHECK's skin line (not the probe).
3. **goggles**: only after 1-2; the residual misses are structural (yaw-height, deep-head centre,
   f357). A structural rim change (tilted/wrapping band) is the only route to <=3 and conflicts with
   the lens gate and the look — decide then whether to spend on it or log it accepted.
4. **Done-when sheets** once gates pass: `compare S02 S05 S10 S15 --zoom rider`, rendered and LOOKED
   at (head ~half the body, hem at the boots with the cream sliver, boots muted blue, no swells,
   jacket tilt OK after the LEG_LEN change). Then T15p can be ticked if every done-when line passes:
   build rider lens cloth neck goggles skin face hands chest stance steady legs posture place
   between size.
5. Remove the TEMP `__DIAG` stash only in the FINAL commit (recipe below); keep it while probing.

## Known residual (accepted, log if chased)
- **S15 517-525 furrow direction**: owner family T16 + T21. Do NOT re-bisect (proof /tmp/522-notransient.jpg).
- **goggles f357**: permanent miss family (view-dependent stretch our flat rim cannot reproduce).
- **goggles f9/f471 + f126/f134**: structural (yaw-height parallax; close-up deep-head centre), see above.
- **rider f126 x0.69**: 1 miss of budget 4; the close-up deep-head frame, coupled to the build fix.
- **seen 6-7/259**: S04 110 114, S06 152 154, S10 294 332, S11 366. Limit 10.
- **S10 glitter at 349/351 weaker/younger**; **S10 bell dome at 273-295** smooth dome; **S10 rise A top 0.35 clips the board at 294**; **S15 511-516 hop grains scattered**; S06 144/150 head keys deliberate pre-solve; S12 426 seen (+1); S04 f108 backdrop; **S10 f357 legs tear**.
- **External failing gates (NOT T15p's):** front/deck + S15 504/514 banner-in-front (T15q), map/sharp/furrow (T15r/T16), backdrop/extra (T15n), forest/spruce (T15s), alike (T15t), colour mean (T05c/T19-21).
- **bell 327/330/333 "not in the picture"** in place/between: PRE-EXISTING at baseline. Do not chase.
- **S15 495 whole-rider between misses**: pos-track interpolation; between passes anyway.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **headLift solve recipe**: re-add the __diag stash, probe seeks each head key frame and bisects
   L; then TYPE and SECANT-correct on the typed map. /tmp/measure-dy.js measures dy over the 87 head
   frames (KEEP). A LEG_LEN change does NOT move the head's screen place (Xh projection in every
   branch) so it does NOT need a headLift re-solve — but it DOES move the head DEPTH (the face
   regression above), so re-check face/place after any LEG_LEN change.
1. **T15p gate probes**: `node scripts/probe-t15p.mjs <build|rider|lens|cloth|reach|diag|goggles|skin>
   > /tmp/p-X.js` then `node tools/film.mjs eval "$(cat /tmp/p-X.js)" > /tmp/p-X.json`. camera =
   `window.__film.camera`; `cam.updateMatrixWorld(true)` before project(); `await window.__film.seek(t/30,{samples:1})`
   first. The `diag` gate needs `window.__DIAG = true` (it sets it) + the stash. **The `skin` probe's
   Lab output is UNRELIABLE (hand-computed Lab was wrong); use the check's skin line.**
2. Trees dark%: stills --samples 4 then `python3 scripts/probe-t15e.py`.
3. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`, then `python3 scripts/things-gate.py`.
4. `check` opens its player page at the END of the run: never edit src/ while a check runs. ~3 min;
   never two film.mjs commands in parallel.
5. Renders: stills at shots/still/NNNN.jpg (FOUR-digit zero pad, 720x1280 PORTRAIT); reference/frames
   are THREE-digit. boxes [x1,y1,x2,y2] in 720x1280. `strip Sxx` renders ONLY that shot. compare
   --zoom rider does NOT print posture; the check does.
6. git stash / checkout one file for bisects is safe (restore after; `git reset` the index).
7. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().
   `window.__film` does NOT expose the shot modules.

**__DIAG stash recipe** (capybara.js, in unifyRider just before `const hp =`):
`if (window.__DIAG) window.__diag = { M: _w3.clone(), X: X.clone(), Xh: _w4.clone(), hip: _w11.clone(), u: _w8.clone(), D, Lmin, Lmax, leg, torsoW, sW, tuck: ud.tuck || 0 };`

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom; (b) the surface behind the word is clearly darker than the glowing glyphs; (c)
MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from geometry.
boundingBox and SETS the material colour to the `unlit` argument at every unlit frame; it also
RE-PARENTS the mesh into the group - re-add it under its intended parent afterwards.

## Measured numbers
- **Session-112 check (out/check-t15p-s112-run1.log, LEG_LEN 0.42 + RIM_SY 0.62):** FAIL(14) front
  extra goggles deck map face skin backdrop forest alike sharp furrow spruce colour. PASS: build
  (soles->hem 0.63), rider (1 miss 126 x0.69), legs 2/5, neck, stance 8/517, lens, cloth, place,
  between, posture, size 98%, seen 7/259, hands, chest, boots, ground, slope, side, steady, things
  10/12, snow x1.38, labels, glow, texts, player, own work, errors. face 23/85 REGRESSED. skin
  muzzle #7d454e 13 too dark. goggles 5/14 (9 x1.41, 126 0.19, 134 0.25, 357, 471 x1.52).
- **Session-112 probes (LEG_LEN 0.42):** build[1] p10 0.582 p50 0.601 p90 0.625 p95 0.688 max 0.862;
  s[465] 0.5865 but sorted[465]=0.625 is the gate statistic; count<0.6 = 234; build[0] 1.1491
  constant; q0 p50 0.388 max 0.632 (516); branches short 444/mid 73/stretched 0; tuck 86 frames;
  rider ratios min 0.688 (126) max 1.232 (357); stance crossed 8; lens max 0.029. At LEG_LEN 0.36:
  build p90 0.618, rider 126 0.707.
- **Session-110 run2 (out/check-t15p-s110-run2.log, LEG_LEN 0.31):** FAIL(14) build front extra
  goggles deck map skin backdrop forest alike sharp furrow spruce colour (face PASSED there).
- **goggles ratios (keys.json original, head-width units):** rim h/w and w/w per frame -
  9: 0.295/0.750, 66: 0.369/0.766, 126: 0.305/0.797, 134: 0.337/0.809, 180: 0.299/0.753, 222:
  0.326/0.724, 357: 0.490/0.859, 450: 0.313/0.727, 471: 0.300/0.769, 477: 0.338/0.768, 483:
  0.341/0.786, 498: 0.318/0.812, 501: 0.319/0.789, 507: 0.304/0.770. Gate bands: h/w in [0.769,
  1.3], w/w in [0.833,1.2], centre <= 0.12 hw.
- snow gate x1.40 (93 key frames). keys.json S12 "above" keys 405/414/426/435/444.
  Lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath
  323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463. Shot ranges: S01 0-31
  S02 32-49 S03 50-77 S04 78-119 S05 120-134 S06 135-169 S07 170-211 S08 212-239 S09 240-272 S10
  273-360 S11 361-392 S12 393-454 S13 455-463 S14 464-487 S15 488-525 S16 526-554 S17 555-674.
- Original tree needles #333b36..#46483f, Lab L p10/p50/p90 = 12/25/38.

## Rubric scores
Not reviewed since session 104 (T15f is a gates task; rubric scored in T18-T22).

## Calibration (reuse this)
- **seen gate**: body >=75% and board >=50% of pixels visible in >=96% of 259 every-2nd frames; things
  EXCLUDED as occluders (layers.mask 0).
- **snow/grain gate**: crop (20,1000)-(700,1240) at 1:1, stddev of luma minus its 8x box-blur,
  remake/original, median, wanted x0.4-2.5 (/tmp/grainmeas.py reproduces it).
- **trees gate**: per shot median dark% (Lab L<42 above horizon, skip measured boxes) >= 0.5*original
  on >=11 of 13 shots.
- **size gate** sqrt(area ratio) in [0.75,1.33] on >=90% of ~370 boxes; **place** centre dist/1280 in
  %, median <=2.5, p90 <=6, at most 3 places >10%; **between** midpoint centres <=9% of frame
  height, <=9 of ~313 miss; **shape** width/height ratio x0.69-1.45, <=2 of ~133 miss.
- **things gate**: per-thing colour clusters over all key frames outside S16/S17, at most 12 total.
- **horizon above** = camera-only; **black gate** per key frame L<12 share <= original + 4 points.
- **The compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z offset + scaleRoot
  map sizes; do not fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; still only overwrites listed frames.
- **chest** linear interpolation gate 45 deg/90%; **hands** >=85% within 0.35 head-widths (targets are
  head-box RELATIVE in both gate and aimHands); **neck** reach()[3] within 12% of its median in all
  but 5 frames - reach()[3] = HEAD_Y + cHead.y - 0.195 = 0.4640 (a CONSTANT at LEG_LEN 0.31+; only a
  rig change to HEAD_Y/cHead.y/0.195 moves it); **legs** <=5 of 517 (q0 0.6, q1 0.35, q2 70; now
  2/517 = 516 q0 0.632 + 357 q2 73.3); **stance** <=26 crossed (angle between boot-line and body +y
  > 90 deg; now 8/517).
- **build gate** (film.mjs BUILD probe): [c.dist(H)/hw, H.dist(S)/hw, bootBoxH*sc/hw, sc(head)/
  sc(body), headPx]; hw = head LOCAL box width x sc(body); kit() caches the head/boot LOCAL boxes once
  per page. Gate statistics: [0] median in [1.05,1.3] (neckHw, constant 1.149), [1] **p90 =
  s[floor(0.9*517)] = sorted s[465]** in [0.6,0.85] (legHw) over ALL frames (TURNS runs 0..516),
  [2] median in [0.24,0.42] (0.33), [3] within 5% of its median in all but 5 (1.000 everywhere).
  **boxOf(bootL) cancels bootL's own matrixWorld - put boot scale on an inner group.**
- **rider gate**: head box area-ratio sqrt in [0.75,1.33] at the 85 uncut key frames (4 misses);
  the probe headBox is BYTE-IDENTICAL to MEASURE's head box, so probe ratios ARE the check's.
- **lens gate**: rim vertices' max signed distance OUTSIDE the head-mesh screen hull, in hull widths,
  at the 14 side views (limit 0.07, 2 misses). Head hull excludes the rim and transparent materials.
- **cloth gate**: jacket/trousers/boots Lab-median distance <= 13 at the 18 cloth frames; a material's
  render is ~x1.4-1.7 ABOVE its albedo, so a gated albedo sits BELOW its target render hex (jacket
  #242955 for #2c2f6e, boots #1d2d53 for #314373); fillT lowers the shade floor further.
- **goggles gate**: rim box vs keys.json rim box, centre/width/height in head-box widths; bands h
  [0.769,1.3], w [0.833,1.2], centre 0.12; 3 misses allowed of the 14 goggle frames.
- **posture gate**: headOver = [(cx_h-cx_b)/s, (cy_b-cy_h)/s] with the BOARD box as the second point;
  s = sqrt(head box area); |ours - original| <= 0.4 head sizes on >=85% of the 67 frames.
- **skin gate**: medians of hood/face-behind-lens/cheek/muzzle/T over the face-near key frames
  (SPOTS at head-box-relative [.04,-.53], [.04,-.27], [-.2,0], [-.09,.1], [0,.13] from the face
  anchor; 8x8 mean of a 2r box, r = max(3, .03*headW)), at most 12 Lab apart from the original
  (originals: hood #454684, face #895860, cheek #c07e67, muzzle #8a473f, T #5a2429). **The check is
  the arbiter for skin, NOT the in-page probe's Lab.**
- **face gate**: the T of the nose within 0.2 of the head box (x and y) and tilt within 20 deg on
  >=85% of 85 frames; T position is head-box RELATIVE so head-box size changes (depth) shift it.

## Gotchas (carry forward every one that still applies)
- **T15p s112 (NEW)**: **LEG_LEN 0.42 fixes build but REGRESSES face (23/85)** - the head move (short
  branch slide) shifts the T within the head box. Try LEG_LEN 0.36 (build 0.618, smaller head move)
  first. **The in-page skin probe's Lab numbers are UNRELIABLE** (a hand-computed "skin all pass" was
  wrong; the check says muzzle 13 too dark) - always confirm skin/face with the full check.
  **Goggles f126/f134 centre misses are coupled to the build fix** (close-up deep-head -> small head
  box -> inflated normalized rim offset); lowering LEG_LEN does NOT fix them (run2 at 0.31 was also
  5 misses). **Goggles f9/f471 height misses are yaw-parallax** (flat rim height doesn't foreshorten
  like the original's band); no uniform RIM_SY or y-shift fixes both them and f222/f507.
- **T15p s111**: build [1] p90 = sorted[465]; [1] ~ 1.149*q0 + 0.165; k0 = (HEAD_Y + cHead.y -
  0.195)*sW has no LEG_LEN (build[0]/neck LEG_LEN-invariant while no frame is stretched); tuck pulls
  the hem down (LMAX = LEG_LEN*1.12, so bigger LEG_LEN reduces tuck); the head's screen place = Xh
  projection in EVERY branch (rig changes that only move leg/hem don't invalidate headLift tracks;
  changes that move Xh - HEAD_Y, HIP_Y fold pivot - do).
- **T15p s110**: headLift's typed-lift -> screen-y map is NOT affine; solve in-page on stashed Xh then
  SECANT-correct. The head's screen place is rig-derived; unifyRider puts the head middle on the
  camera ray through the pre-unify head place.
- **T15p s109**: goggles RIM_SY thin-margined; f357 permanent. Isolation recipe works (checkout older
  src, full check, diff logs, restore).
- **T15p s108**: LEG_LEN double-edged; the hem marker (body.userData.hem at body-local 0.195) is the
  gate's reference - do NOT move it. The build channel scales rider.root; unifyRider's sW reads
  rider.root.scale.x; boot scale lives on an INNER group under the exported bootL; the CLOTH trouser
  sample point moves with the boot box top; the offline fitters still carry OLD rig constants (head
  0.58 / LEG_LEN 0.165 / boot top 0.185) - update before re-fitting.
- **T15p s107**: boot scale on inner group; boots albedo #1d2d53 + fillT 0.02 (cloth 8.0); jacket
  #242955 + fillT 0.02 (cloth 6.9); trousers cream #efe6d8 (cloth 11.9 tight). The skin gate (hood
  #454684 etc.) is separate - do not touch the hood albedo for the jacket's sake.
- **T15f s105**: trail groove jitter must stay CORRELATED (smoothstep value noise, 0.8 m); groove
  fade-in 517-521; s07/s11 bursts faint traces (op 0.2, life 7, ground:true).
- **T15f s104**: burst windows use `f:` - a NEW emitter window must name its centre like the loop it
  joins; white grains need grainTex powder mass + wider scatter; glitter `at` is a WORLD point.
  Bursts without `ground: true` rise in front of the board (seen fails).
- **T15f s103**: trail.js group window is 507 (NOT 496); groove opacity fades 517-521; uSoft per-pixel.
- **effects.js groove**: min centre spacing 0.25 m; `G.curve` offsets in shot world axes at solve time.
- **T15f s102**: S10 rise A at z 1.6 sits BEHIND the bell - do not move it in front. Bell y ~0.31 at
  273-291.
- **Boots albedo history**: #263c5f -> #2e4070 (too bright) -> #1d2d53 (pass). bootLite #5467a5 UNUSED.
- **Snow grain**: five octaves in scene.js ground onBeforeCompile; amps give x1.40.
- **In-page probes**: always `cam.updateMatrixWorld(true)` before project(); camera = __film.camera
  (not in the scene graph); keys.json is 403 in-page - inline it (probe-t15p.mjs injects it);
  `import('three')` works in-page; canvas.toDataURL() after an awaited seek gives a frame for a/b sheets.
- **T15e model (pass 6)**: needles dominate, pillows accents; needle fringe on MIDDLE tiers only;
  T 8/9; fir has NO fillT override; do NOT starve the dark share with white pillows.
- **things at the 10-12 zone**: do not add background green behind a thing box.
- **T15e placement law**: every decor tree stands BEHIND that shot's rider path and thing planes; sx
  0.5-0.66. Keep-outs: S01 f31 (380,336), S09 f264 (284,264).
- **aimHands ray-sphere**: roots are `b +- sqrt(disc)` with b = (shoulder-cam).ray; targets are
  head-box relative (gate and aimHands both) - head movement does not break the hands gate.
- **T15m mechanism**: unifyRider(rider, camPos, chestDeg); headQ' = qBody^-1 * qOld * headQ keeps
  world head rotation exact; qOld from the UN-flipped boot line; flip (board Ry180) moves boot tops
  0.24 sideways; bridgeLegs base branch tucks from PRE-FLIP boot tops; stretch cap LMAX*1.02.
  T15p WITHDREW the neck-scaled body - do not re-add neck/headScale. unifyRider also SETS
  head.position - the head is NOT rigidly at HEAD_Y after unify.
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
  watch things and place.
- The offline things replica cannot reproduce the gate's clustering; bisect by full check.
- Per-material fill override (fillT/noCut) is surgical and safe; a GLOBAL sky/hemi raise was rejected.
- Bauble albedos: GREEN #3f6a3e / GOLD #8a5248. Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson knits
  need `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT lowers it).
- **264 bell sliver: DO NOT RETRY** (proof .ai/decisions.md session 77).
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it UNLESS
  the board scales with it (the build channel scales BOTH - safe).
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off
  vertically. Hill decor top = 0.7 * s * sy; a prop standing on it needs y ~ top - 0.05.
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a
  dark map per-texel; keep the fill uniform. The fill lifts every box median: after any global light
  change re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin** -
  EXCEPTION: the T15m head compensation keeps the head's world transform EXACTLY; and a LEG_LEN
  change does NOT move the head's screen place (but DOES move its depth - watch face).
- **The stance sign trap**: stance' = folded(boardYaw - bt). **fitLock in src/shots is OFFLINE-ONLY**.
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.** Small bright dots do not
  survive a cascaded gaussian; COMP_FRAG add tinted warm.
- Start Chrome only through `tools/film.mjs`; NEVER two in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert(). Matrix4 has no transformPoint - use
  Vector3.applyMatrix4. Vector3 has no invert().
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.** keys.json box names can be wrong.
- **Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN camera.**
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera;
  lean + tips toward -x; rider's LEFT is +x; board length axis body-local x; rider faces +z.
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y after.**
- **s03's rider pos is the module-level `const riderPos`**. **Dense pos/lean/boardOff tracks are
  linearly re-interpolated between new fitted keys.** track() is a Hermite spline with tangents -
  probe the page for exact captured values. (chest channel: LINEAR interpolation; T15p build and
  headLift: trackLinear, which returns 1 OUTSIDE its key range - type boundary keys.)
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- The map lean keeps the 3D centre, not the screen centre: re-check place on S17 after any lean change.
- The original map is a tilted diorama: every front face is seen from ~25-30 deg above the face
  normal at the resting 68.8 deg camera; in our flat world each thing leans back 40-62 deg.
- **The wreath root scale knob is DEAD**: main.js scales only extras.wreath for the wreath.
- **banner2027 in S16 is special**: per-key place z (bz slide) + scaleRoot shrink + clothY fy + posts
  scale s*srv.
- **S10 339-347 board underside (T20); S10 353 rider ~half size (T20); S05 upright arms-out (T19);
  S12 393/399 torso floats left of the boots (T19/T20)** - accepted residuals.
- The S04 crouch fold is pre-existing and deep: T19/T20 pose residual.
- The mittens are part of the body box: any arm/hand change moves every body box slightly.
- `check` fetches src/ again for its player page at the END of the run - never edit src/ mid-check.
- **shots/still is re-rendered each session; re-render before the next probe after ANY model change.**

## Known problems / blockers
- **T15p's remaining blockers: face REGRESSED to 23/85 (try LEG_LEN 0.36 first), skin muzzle 13 too
  dark (albedo ~#482c29, verify with the check), goggles 5/14 (structural: yaw-height f9/f471,
  deep-head centre f126/f134, permanent f357).** build/rider/lens/cloth/neck/stance/legs/place/
  between/posture/size/seen/hands/chest all PASS at LEG_LEN 0.42 + RIM_SY 0.62.
- **External failing gates** (NOT T15p's to own): front/deck + S15 504/514 banner-in-front (T15q),
  map/sharp/furrow (T15r/T16), backdrop/extra (T15n), forest/spruce (T15s), alike (T15t), colour
  mean (T05c/T19-21).
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks; S12 trail thin.
- **T15g2 residuals (accepted)**: S10 339-347 board underside; S10 353 half size; S05 upright; S12
  393/399 torso float.
- **Hands near-branch residuals (accepted, session 97)**: S12 405, S07 170/174, S15 507.
- **Compare-sheet pose residuals**: S05 upright (T19); S10 353 (T20); S12 426/444 left arm; S03 54/57
  (T21); S10 273/282 bulkier.
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma 660-674; S15
  517-525 camera azimuth vs course (T21) shows as the crosswise furrow at 522.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46 PASS) - watch it.
- S06 144/150 head gaze pre-solve on purpose - re-test things before touching those keys.
- S12 residual views: 393/399 horizon row smaller; shadow bands a touch strong.
- face gate pre-existing fails: 108 S04 tilt, 144/150 S06 T place (now part of the 23/85).