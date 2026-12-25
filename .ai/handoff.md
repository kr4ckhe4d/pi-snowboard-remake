# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 110: **T15p PARTIAL — the head-place mechanism is BUILT, SOLVED and GATE-VERIFIED for the
four lines it owns: place, between, posture and things (13->10) now PASS** (full check
out/check-t15p-s110-run2.log: 14 of 48 fail = build, front, extra, goggles, deck, map, skin,
backdrop, forest, alike, sharp, furrow, spruce, colour; run1 out/check-t15p-s110-run1.log had
15 incl. goggles — goggles PASSED at run1 with RIM_SY 0.71, 2/14). Committed this session:
- **headLift channel** (src/main.js applyShot: `const hl = r.headLift ? r.headLift(tf) : 0;` then
  `rider.head.position.set(0, HEAD_Y - hl, 0)`; unifyRider overwrites head.position later, so the
  channel only shifts the PRE-UNIFY head centre = the camera ray = the head's screen place and,
  through D = |P - M|, the leg (mid branch leg = D - torsoW), the hips and the jacket axis. The
  board and the body's anchor on the boots do not move. head/face/hands/goggles-relative gates are
  head-box-relative and do NOT move with it).
- **Tracks typed in s01-s15** (`headLift: trackLinear([...])` inside each `rider: {}`, values in
  the files; head/tail keys hold the first/last solved value to the shot bounds because
  trackLinear returns 1 outside its key range). Solved in-page per head key frame: seek, read the
  stashed pre-unify head centre, project (Xh + base*L), bisect L; then SECANT-CORRECTED on the
  typed map for 5 frames (126 0.2422, 204 0.2069, 342 0.3003, 414 0.1058, 426 0.0819) because the
  typed-lift -> screen-y map is NOT affine (the body rotation follows D, so the base vector moves
  with the lift). Verified: all 87 head key frames |dy| <= 12 px (/tmp/measure-dy.js probe).
- **The temporary `window.__diag` stash in unifyRider is REMOVED** (capybara.js is back to HEAD
  state); re-add it (clone Xh/P/M/X/D/Lmin/Lmax/leg/torsoW/sW/tuck/u/hip at the end of unifyRider)
  if you need rig numbers again.
- **THREE regressions from the same head-depth change own the remainder** (see Next step): build
  (soles->hem p90 0.82 -> 0.60, band [0.6,0.85], gate statistic at(1,.9) = p90 over ALL frames),
  goggles (2/14 -> 5/14: 9 x1.31 high, 126 0.12 hw too low, 134 0.24 too low, 357 x0.71 + 0.11 too
  high, 471 x1.46 — parallax between the forward rim and the deep head-box centre changed with the
  head's depth; RIM_SY 0.71 was thin-margined to begin with), skin (face behind lens #a27679 vs
  #895860 12 too light, muzzle #7e444d vs #8a473f 12 too dark — the view angle on the face changed
  when the head moved along the ray).
- **things 13 -> 10 PASS** with headLift (cluster shares moved); do not revert headLift for things.
- Done-when sheets STILL owed: `compare S02 S05 S10 S15 --zoom rider` looked at AFTER the three
  fixes (S05 was looked at this session and showed the stretched figure; it should now read compact
  like the original — re-render and confirm).

## Next step (session 111)
1. **Fix build [1] (soles->hem p90 0.60, wanted > 0.6, was 0.82 before headLift).** The mid-branch
   leg = D - torsoW shrinks with the lift, so the hem sits lower above the soles on most frames.
   Candidates, in order of safety: (a) raise LEG_LEN 0.31 -> ~0.33-0.34 (legMin/Lmin/legMax rise;
   BUT s108 proved LEG_LEN double-edged: legs q0, neck, build[0] all move — re-probe legs/neck/
   build after); (b) lower HIP_Y 0.225 -> ~0.21 (hem - M = leg + 0.195 - HIP_Y, so the hem rises;
   but HIP_Y is the bridgeLegs anchor, the tuck reference and the fold pivot — re-probe legs q0 and
   stance); (c) floor the mid-branch leg at legMin*k for small hl (rig-semantics change — last
   resort). The gate statistic is p90 over all 517 frames (TURNS runs every frame), so a handful of
   compressed frames does not move it — find WHICH frames sit at 0.60 with the build probe
   (scripts/probe-t15p.mjs build) before choosing.
2. **Fix goggles (5/14, budget 3).** The rim is a child of the head; the gate compares rim box vs
   head box in head widths against keys.json. The head's DEPTH changed with headLift (branch
   switch / slide along the ray), so the parallax between the forward rim and the deep head-box
   centre moved. Options: re-tune RIM_SY (capybara.js ~line 596, was 0.71, thin-margined: every
   uniform scale gave exactly 3 misses at the old depth) and/or move the rim outline's z/y again
   after measuring the new 14-frame ratios with the /tmp/gog.js probe pattern (it seeks the 14
   goggle frames and returns rim box + head box; score against the keys.json ratios in Calibration).
   The lens gate (rim vertices outside the head hull, limit 0.07, 2 misses) passed at run2 — keep
   watching it with any rim change.
3. **Fix skin (face 12 too light, muzzle 12 too dark).** The face patch shading changed with the
   head's new view angle. Nudge the face/muzzle albedos a little (face slightly darker/rosier,
   muzzle slightly lighter) and re-probe skin (the gate medians over 32 key frames, at most 12
   apart); the skin probe is in scripts/probe-t15p.mjs? no — skin runs inside check only; use
   `still` crops or the in-page sample. Do not touch the hood albedo (hood passes).
4. **Re-run the FULL check** after each fix (never while editing src/; ~3 min). Target: the run2
   fail set minus build/goggles/skin (the rest are external: front/deck/map/backdrop/forest/
   alike/sharp/furrow/spruce/colour — alike is T15t's new line, front/deck T15q, map/sharp/furrow
   T15r/T16, backdrop/extra T15n, forest/spruce T15s, colour T05c/T19-21).
5. **Done-when sheets**: compare S02 S05 S10 S15 --zoom rider, rendered and LOOKED at (head ~half
   the body, hem at the boots with the cream sliver, boots muted blue, no swells). Then T15p can be
   ticked if every done-when line passes: build rider lens cloth neck goggles skin face hands
   chest stance steady legs posture place between size.
6. S15 495 between-misses (body/board/head 27-28%, whole-rider pos-track interpolation between the
   492 and 498 keys) are NOT headLift's: they need a pos-track fix (mechanism (b) of session 109);
   between passes anyway (6-7 misses <= 9) so leave unless a later line demands it.

Known risks, in order: build [1] sits exactly at the band edge (0.60 vs 0.6 — any fix must raise
p90, and LEG_LEN/HIP_Y changes move legs q0 (4/5 misses now: 66,67,357,493), neck (2/5: 281,282)
and build[0] (1.15, band [1.05,1.3])); the goggles rim is thin-margined at every scale; skin albedo
nudges feed the cloth/skin gates at once; headLift tracks are typed at 87 frames — any rig constant
change invalidates them (re-solve with the secant recipe below).

## Known residual (accepted, log if chased)
- **S15 517-525 furrow direction**: owner family T16 + T21. Do NOT re-bisect (proof /tmp/522-notransient.jpg).
- **neck 2 misses (f281/f282, +13%)**: the S10 crouch peak; the original genuinely folds over a
  slid-out board (reference 282). Inside the 5-miss budget. Do NOT chase without re-testing legs q0.
- **goggles f357**: permanent miss family (view-dependent stretch our flat rim cannot reproduce);
  at run1 it was the only permanent one plus f471 borderline.
- **seen 6/259**: S04 110, S06 152 154, S10 294 332, S11 366. Limit 10.
- **S10 glitter at 349/351 weaker/younger**; **S10 bell dome at 273-295** smooth dome (things-gate
  compromise); **S10 rise A top 0.35 clips the board at 294**; **S15 511-516 hop grains scattered**;
  S06 144/150 head keys deliberate pre-solve; S12 426 seen (+1); S04 f108 backdrop; **S10 f357 legs tear**.
- **External failing gates (NOT T15p's):** front/deck + S15 504/514 banner-in-front (T15q),
  map/sharp/furrow (T15r/T16), backdrop/extra (T15n), forest/spruce (T15s), alike (T15t, new line
  from commit 0227602), colour mean (T05c/T19-21).
- **bell 327/330/333 "not in the picture"** in place/between: PRE-EXISTING at baseline. Do not chase.
- **S15 495 whole-rider between misses (27-28%)**: pos-track interpolation; between passes anyway.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **headLift solve recipe (session 110)**: re-add the __diag stash in unifyRider; probe seeks each
   head key frame and computes y(L) = projection(Xh + base*L) where base = head.localToWorld(0,-1,0)
   - head.localToWorld(0,0,0), Xh = stashed pre-unify head centre AT THE CURRENT TYPED lift (anchor
   Xh0 = Xh - base*Lcur); bisect L; then TYPE and SECANT-correct on the typed map (the map is not
   affine). /tmp/measure-dy.js measures dy = proj(X).y - keys head centre y over the 87 head frames
   (KEEP: it is the fast head-place readout); /tmp/diag-tpl.js + /tmp/diag2.js dump rig numbers.
   keys.json is 403 in-page - inline the boxes.
1. **T15p gate probes**: `node scripts/probe-t15p.mjs <build|rider|lens|cloth|reach> > /tmp/p-X.js`
   then `node tools/film.mjs eval "$(cat /tmp/p-X.js)" > /tmp/p-X.json`. camera =
   `window.__film.camera` (NOT parented); `cam.updateMatrixWorld(true)` before project();
   `await window.__film.seek(t/30,{samples:1})` first; `import('three')` works in-page.
   GOGGLES probe pattern: /tmp/gog.js (session 109) seeks the 14 goggle frames and returns rim box
   + head box; score against the keys.json ratios in Calibration.
2. Trees dark%: stills --samples 4 then `python3 scripts/probe-t15e.py`.
3. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`, then `python3 scripts/things-gate.py`.
4. `check` opens its player page at the END of the run: never edit src/ while a check runs. ~3 min;
   never two film.mjs commands in parallel.
5. Renders: stills at shots/still/NNNN.jpg (FOUR-digit zero pad, 720x1280 PORTRAIT); reference/frames
   are THREE-digit. boxes [x1,y1,x2,y2] in 720x1280. `strip Sxx` renders ONLY that shot; compare
   groups by shot. compare --zoom rider does NOT print posture; the check does.
6. git stash / checkout one file for bisects is safe (restore after; `git reset` the index).
7. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().
   `window.__film` does NOT expose the shot modules (no in-page channel override found in session
   110 — grep __film at src/main.js ~line 812 if you need one; adding a modules export to the
   contract is allowed, it is our page).

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom;
(b) the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial
labels need an emissive drive. withLabel sizes the halo from geometry. boundingBox and SETS the
material colour to the `unlit` argument at every unlit frame; it also RE-PARENTS the mesh into the
group - re-add it under its intended parent afterwards.

## Measured numbers
- **Session-110 run2 (out/check-t15p-s110-run2.log, headLift typed):** PASS place between posture
  things(10/12) shape size horizon ground side slope steady stance legs chest hands neck build-FAIL
  ... i.e. FAIL(14) build front extra goggles deck map skin backdrop forest alike sharp furrow
  spruce colour; PASS rider seen lens cloth boots face black trees snow labels glow texts player
  own work errors. build says soles->hem p90 0.60 (wanted 0.6-0.85). goggles 5/14 (9 x1.31, 126
  0.12 low, 134 0.24 low, 357 x0.71+0.11 high, 471 x1.46). skin face #a27679 (12 light), muzzle
  #7e444d (12 dark).
- **Session-110 run1 (out/check-t15p-s110-run1.log, before headLift):** PASS goggles(2/14: 357
  x0.54, 471 x1.35) + everything at session start except the new alike line; FAIL(15) place
  between posture front extra deck map backdrop things forest alike sharp furrow spruce colour.
  place far-list: bell 327/333 (accepted), head 126 18.3%, 120 13.7%, 134 12.4%, 342 10.5%.
  posture 12/67 (all "up" too high, median 1.52 vs 1.38).
- Session-108 run1 / session-109 iso107 / session-105 baseline: see git history of out/ logs and
  the tasks.md notes (baseline FAIL(12) = build rider front extra lens cloth deck map backdrop
  forest spruce colour; place/between/posture PASSED at baseline before T15p broke them).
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
- **chest** linear interpolation gate 45 deg/90%; **hands** >=85% within 0.35 head-widths (targets
  are head-box RELATIVE in both gate and aimHands - head moves do not break it); **neck**
  reach()[3] within 12% of its median in all but 5 frames - reach()[3] is hem->head over the BODY
  world scale; with the T15p build + LEG_LEN 0.31 the constant is ~0.4640; stretched frames
  (D>Lmax) give D/sW - LEG_LEN + 0.03. **legs** <=5 of 517 (q0 0.6, q1 0.35, q2 70); **stance**
  <=26 crossed.
- **build gate** (film.mjs BUILD probe): [c.dist(H)/hw, H.dist(S)/hw, bootBoxH*sc/hw, sc(head)/
  sc(body), headPx]; hw = head LOCAL box width x sc(body); kit() caches the head/boot LOCAL boxes
  once per page. Gate statistics: [0] median in [1.05,1.3] (neckHw), [1] **p90** in [0.6,0.85]
  (legHw) over ALL frames with a build (TURNS runs 0..516), [2] median in [0.24,0.42], [3] within 5%
  of its median in all but 5 frames. **boxOf(bootL) cancels bootL's own matrixWorld - put boot
  scale on an inner group.**
- **rider gate**: head box area-ratio sqrt in [0.75,1.33] at the 85 uncut key frames (4 misses);
  between keys, headPx vs the GEOMETRIC interpolation of the key headPx within x1.2 (8 misses).
- **lens gate**: rim vertices' max signed distance OUTSIDE the head-mesh screen hull, in hull
  widths, at the 14 side views (limit 0.07, 2 misses). Head hull excludes the rim and transparent
  materials.
- **cloth gate**: jacket/trousers/boots Lab-median distance <= 13 at the 18 cloth frames; a
  material's render is ~x1.4-1.7 ABOVE its albedo, so a gated albedo sits BELOW its target render
  hex (jacket #242955 for #2c2f6e, boots #1d2d53 for #314373); fillT lowers the shade floor further.
- **goggles gate**: rim box vs keys.json rim box, centre/width/height in head-box widths; bands h
  [0.769,1.3], w [0.833,1.2], centre 0.12; 3 misses allowed of the 14 goggle frames.
- **posture gate**: headOver = [(cx_h-cx_b)/s, (cy_b-cy_h)/s] with the BOARD box as the second
  point (film.mjs line ~301: headOver uses b.head and b.board), s = sqrt(head box area);
  |ours - original| <= 0.4 head sizes on >=85% of the 67 frames (<=10 misses).
- **skin gate**: medians of hood/face-behind-lens/cheek/muzzle/T over 32 key frames, at most 12
  apart from the original (run2: face #a27679 vs #895860, muzzle #7e444d vs #8a473f fail).

## Gotchas (carry forward every one that still applies)
- **T15p s110 (NEW)**: **headLift's typed-lift -> screen-y map is NOT affine** (the body rotation
  follows D, so the base vector moves with the lift): solve in-page on the stashed Xh, then
  SECANT-CORRECT on the typed values (two typed rounds + one secant step got all 87 frames to
  <=12 px). **The head's screen place is rig-derived** - unifyRider puts the head middle on the
  camera ray through the pre-unify head place; headLift shifts that ray; the mid-branch leg
  (= D - torsoW), hips and jacket axis follow, the board does not. **Rig-constant changes (LEG_LEN,
  HIP_Y, HEAD_Y) invalidate the typed headLift tracks** - re-solve after any of them.
- **T15p s109**: **goggles RIM_SY is thin-margined (3/3 at every uniform scale at the old head
  depth)**; f357 is a permanent miss. **Isolation recipe works**: checkout the older src, full
  check, diff logs, restore.
- **T15p s108**: **LEG_LEN is double-edged** - raising it lowers reach on stretched frames (neck
  good) but moves the hem UP (legs q0) and raises posture/things misses. The hem marker
  (body.userData.hem at body-local 0.195) is the gate's reference - do NOT move it. The build
  channel scales rider.root; unifyRider's sW reads rider.root.scale.x; boot scale lives on an
  INNER group under the exported bootL; the CLOTH trouser sample point moves with the boot box
  top; surfZ bulges are inside-only; the offline fitters still carry OLD rig constants (head 0.58 /
  LEG_LEN 0.165 / boot top 0.185) - update before re-fitting.
- **T15p s107**: boot scale on inner group; boots albedo #1d2d53 + fillT 0.02 (cloth 8.0);
  unifyRider sW reads root.scale; jacket #242955 + fillT 0.02 (cloth 6.9); trousers cream #efe6d8
  (cloth 11.9 tight). The skin gate (hood #454684 etc.) is separate - do not touch the hood albedo
  for the jacket's sake.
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
  (not in the scene graph); keys.json is 403 in-page - inline it; `import('three')` works in-page;
  canvas.toDataURL() after an awaited seek gives a frame for a/b sheets.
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
  EXCEPTION: the T15m head compensation keeps the head's world transform EXACTLY. (T15p DID move
  the head origin +0.06 - the face gate may drift; budget is 12 misses, currently 3.)
- The object sheets light the model neutrally: judge things by probe/gate numbers, SHAPE by sheets;
  judge COMPARE-sheet colours from full-res still crops.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO
  emissive. Vertex colours multiply the material colour. The edit tool is atomic; surgical multi-line
  source surgery = python heredoc (or write the script to a file and run it - heredocs inside a
  combined command silently failed once in session 110).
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
- **T15p's remaining blockers: build [1] p90 at the band edge (0.60), goggles 5/14 (parallax after
  the head-depth change), skin face/muzzle 12 apart - all three caused by the headLift depth change
  (see Next step 1-3). Everything else in T15p's done-when passes.**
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
- face gate pre-existing fails: 108 S04 tilt, 144/150 S06 T place.