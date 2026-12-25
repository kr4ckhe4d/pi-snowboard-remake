# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 116: **T15p PARTIAL — GOGGLES SOLVED (3/14, gate PASSES), but a `things` regression opened.**
Baseline at session start = s114/s115 src (out/check-t15p-s116-base.log, 12 of 48 fail: front,
extra, goggles, deck, map, backdrop, forest, alike, sharp, furrow, spruce, colour — identical to
s115). What happened:
1. **Search tool fixed + calibrated** (scripts/search-goggles.mjs): the scored rim box now inflates
   by TUBE_K 1.6 * t, t = 0.004 * (rimw_px / 0.31) px per side. Calibration source: combo C1
   {SY 0.70, Y0 -0.02, Z0 0.016, SB 1.2, TL -0.15} typed + real-probed (5->4 misses: 9 h1.30,
   126 off 0.12 ok, 134 o0.19, 357 h0.67+o0.23, 471 h1.38); search-vs-real per-side diffs were
   0..+2 px with under-prediction ~0.5*t (curve overshoot + tube near-side perspective). With
   1.6*t the calibrated boxes are conservative (contain the real ones on 13/14 frames; 222 bottom
   off by 1 px) and the calibrated miss set for C1 matches the real one EXACTLY (4 = {9,134,357,471}).
   Also added: --combo SY,Y0,WR,Z0,SB,TL (full per-frame detail + boxes), --top N, --sy lo,hi,step
   (timing), both boxes rounded like the gate, Y0 grid extended to +-0.03.
2. **Wide calibrated grid** (250k combos, ~4 s): NO combo with <=2 predicted misses exists. The
   rigid-rim floor is 3 = the budget; 17 combos at predicted 3, ALL with residuals
   {134 off ~0.19, 357 h ~0.67-0.69 + off ~0.22-0.23, 471 h ~1.38-1.42}, worst passing margin
   <=1.025 (binding frame 9 rh ~1.27 or 126 off ~0.116 or 66 rh ~0.785). These residuals are the
   head-box/pose/T-anchor mismatches, NOT rim placement — do not re-litigate them.
3. **Typed T1** (top of the calibrated grid) into src/models/capybara.js rimPts:
   RIM_SY 0.72, RIM_CY 0.062, RIM_SB 1.05, RIM_Y0 -0.02, RIM_Z0 0.016, RIM_TL -0.15 (WR 0, not
   typed). Mapping: y = CY + (y0-CY)*SY; if y < CY: y = CY + (y-CY)*SB; y += Y0;
   z = surfZ(x,y) + Z0 - TL*(y-CY). Real-mesh probes: goggles **3/14 PASS** (134 o0.19, 357
   h0.67+o0.23, 471 h1.38; 9 passes at rh 1.27, 126 at off 0.12 — both at the edge but inside),
   lens **0 misses** (max stick-out 0.054 < 0.07), rider 0 misses.
4. **Full check (out/check-t15p-s116-run1.log): 12 of 48 fail: front, extra, deck, map, backdrop,
   THINGS, forest, alike, sharp, furrow, spruce, colour.** goggles flipped to PASS; build/rider/
   lens/cloth/neck/skin/face/hands/chest/stance/steady/legs/posture/place/between/size ALL PASS —
   every T15p done-when gate line passes. BUT **`things` regressed 12/12 -> 13** (it was exactly at
   the cap, PASS): new cluster "board: not in the original #202b6b 14%" (dark indigo — boots
   #1d2d53 / shaded-jacket navy family). Everything else identical to baseline. "No line that
   passed may fail" is violated -> T15p cannot close until things is fixed or the rim is re-chosen.

## Next step (session 117) — the things regression, then close T15p
1. **Root-cause the board cluster.** The board box CANNOT change from the rim (MEASURE's board walk
   excludes the rim and the boots) — so board-box PIXELS changed. Baseline-era stills (pre-rim,
   12-26 04:37) are saved in **/tmp/still-old** (173 frames). Plan: render the 81 board key frames
   with the current src (`node tools/film.mjs still f32 f39 ... --samples 4`, frames listed below),
   diff the middle-80% board-box region old-vs-new per frame (PIL, like scripts/things-gate.py's
   px()), find WHICH frames grew the dark cluster, then LOOK at those stills. Board key frames:
   32 39 49 51 60 66 72 77 78 84 90 102 108 114 119 120 126 134 144 150 156 162 169 170 174 180
   192 198 204 211 212 222 231 239 240 249 258 264 273 282 291 300 309 315 321 327 333 339 342
   345 348 351 354 357 360 361 372 384 392 393 399 405 414 426 444 450 454 455 459 463 464 471
   477 483 487 488 492 498 501 504 507 510 513 516.
   Likely suspects (in order): (a) the LENS — it is built from rimCurve and is now ~16% taller +
   tilted + 2x standoff; it is a 12% dark unlit tint (C.lens), DoubleSide, depthWrite false — check
   whether at close-up/spin frames it (or the rim) now overlaps a board box; (b) a pure threshold
   artifact — the dark cluster (boots/jacket inside board boxes) grew ~2-3% and crossed the
   `extra` filter (original share < 0.4 x remake share; clusters kept >=12%) — in that case the fix
   is a rim variant that does not cross it, NOT the gate.
2. **If the rim is the cause:** try T2 {SY 0.72, Y0 -0.02, WR 0, Z0 0.016, SB 1.1, TL -0.2} or
   another of the 17 predicted-3 combos (re-run `node scripts/search-goggles.mjs --top 120` and the
   `--combo` profiles; the grid output in /tmp/p-search3.json is from s116). For each candidate:
   type -> real goggles probe (must be <=3 misses) -> lens probe (<=2 misses) -> render the board
   stills -> things-gate check (scripts/things-boxes.mjs + scripts/things-gate.py, stills at
   samples 4). Also consider shrinking the lens (it rides rimCurve; a smaller lens offset or the
   old smaller fan would not follow the rim) if the lens overlap is confirmed.
3. **When things is back to <=12:** full check (expect 11 of 48 fail: front, extra, deck, map,
   backdrop, forest, alike, sharp, furrow, spruce, colour — all external), then the done-when sheets
   `compare S02 S05 S10 S15 --zoom rider` (look at them!) and `object capybara` (the rim is now 16%
   taller, lobes SB 1.05, plane tilted TL -0.15, standoff 0.016 vs 0.008: check it still reads as
   the original's thin pale line, not a bright goggle frame; the stubs did NOT move — their gap to
   the rim ends is 0.043 vs 0.061 at baseline, no regression). Then REMOVE the TEMP __DIAG stash in
   the FINAL commit (src/models/capybara.js ~lines 935-937: the comment + `if (window.__DIAG)
   window.__diag = {...}` line; the probe-t15p `diag` gate then returns null g — fine, it was a
   build-fix tool). Then tick T15p [x] with a NOTE, rewrite handoff, commit.
4. If NO rigid rim variant keeps things <=12 after an honest attempt: the choice is between (a)
   T15p stays [~] forever (blocks goal_complete — rejected in s115 decisions) and (b) fixing the
   board-box dark cluster another way (e.g. a tiny boot/jacket albedo nudge that removes ~3% of the
   dark pixels from board boxes at close-up frames WITHOUT breaking cloth — cloth is at 8.0 vs 13,
   room exists). Prefer (b) if the diff render shows the cluster is threshold-driven; it is a
   materials nudge inside T15p's scope (rider build/size). Log the choice.

## Known residual (accepted, log if chased)
- goggles 3/14 = budget, at the edge: 134 off 0.19, 357 h0.67+o0.23, 471 h1.38 (structural:
  head-box/pose/T-anchor mismatches); 9 (rh 1.27/1.30) and 126 (off 0.12/0.12) pass by <=1 px —
  deterministic (same math in probe and check) but do NOT perturb the rim params casually.
- face 10/85 residual: 78/120/126/134, 102, 144/150, 264/357/360. rider 0 misses (126 x0.71 fixed
  by the taller rim extending the head box). seen 7/259 (limit 10). S02 head-turn 32/39/49 (T05c/T19).
  S05 upright pose (T19). S15 517-525 furrow (T16+T21).
- External failing gates (NOT T15p's): front/extra/deck (T15q), map/sharp/furrow (T15r/T16),
  backdrop (T15n), forest/spruce (T15s), alike (T15t), colour (T05c/T19-21). bell 327/333 "not in
  the picture" pre-existing (place/between pass anyway).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **Goggles (VALIDATED, calibrated):** `node scripts/probe-t15p.mjs goggles > /tmp/p-gog.js &&
   node tools/film.mjs eval "$(cat /tmp/p-gog.js)" > /tmp/p-gog.json && python3 scripts/score-goggles.py
   /tmp/p-gog.json`. **Search:** `node scripts/search-goggles.mjs [--top N | --combo SY,Y0,WR,Z0,SB,TL
   | --sy lo,hi,step] > /tmp/p-search.js && node tools/film.mjs eval "$(cat /tmp/p-search.js)"`.
   Grid ~4 s, combo ~1 s. camera = `window.__film.camera`; `cam.updateMatrixWorld(true)` before
   project(); `await window.__film.seek(t/30,{samples:1})` first.
1. **FAST face iteration:** `node scripts/probe-t15p.mjs face > /tmp/pf.js && node tools/film.mjs
   eval "$(cat /tmp/pf.js)" > /tmp/pf.json && node scripts/score-face.mjs /tmp/pf.json`.
   lens: `probe-t15p.mjs lens` (list of [f, stickout, side]; limit 0.07, 2 misses). rider:
   `probe-t15p.mjs rider`. The `skin` probe's Lab is UNRELIABLE (use RGB only); the check's skin
   line is the arbiter. Build p90 = sorted(build[f][1])[465].
2. **things loop:** scripts/things-boxes.mjs (measures remake boxes at every key frame) +
   scripts/things-gate.py (offline replica of the k-means share gate; needs stills at
   shots/still/NNNN.jpg rendered with --samples 4; --all prints every group; --stills DIR for a
   custom dir). Baseline-era stills backup: /tmp/still-old (s116).
3. Trees dark%: stills --samples 4 then `python3 scripts/probe-t15e.py`.
4. `check` opens its player page at the END of the run: never edit src/ while a check runs; never
   two film.mjs commands in parallel. ~3 min.
5. Renders: stills at shots/still/NNNN.jpg (FOUR-digit, 720x1280 PORTRAIT); reference/frames are
   THREE-digit. compare --zoom rider does NOT print posture; the check does.
6. git stash / checkout one file for bisects is safe (restore after).
7. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().
8. **In-page capture gotchas (s115):** a parked camera projects EVERY frame through the last seek's
   camera (capture the view-projection per frame); `matrixWorld.elements` is a LIVE array (slice
   it); the head-box near-plane test is `camera-space z <= -cam.near`.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour can bloom; (b) the surface
behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels need an
emissive drive. withLabel sizes the halo from geometry. boundingBox SETS the material colour to the
`unlit` argument at every unlit frame and RE-PARENTS the mesh - re-add it under its parent after.

## Measured numbers
- **s116 baseline check (s114 src):** 12 of 48 fail (list above); goggles 5/14; face PASS 10/85;
  skin PASS; build p90 0.62; rider 1 miss 126; lens 0; things PASS 12/12 (AT THE CAP - fragile);
  cloth/neck/stance/legs/posture/place/between/size/seen/hands/chest/steady PASS.
- **s116 run1 check (T1 rim):** 12 of 48 fail: front, extra, deck, map, backdrop, THINGS (13),
  forest, alike, sharp, furrow, spruce, colour. goggles PASS 3/14. rider 0 misses. lens 0.
  things 13: board gains "not in the original #202b6b 14%" (the regression to fix).
- **Goggles gate at T1 (real probe):** 9 rw1.03 rh1.27 off0.07 ok | 66 1.01/0.79/0.04 ok |
  126 0.98/1.01/0.12 ok | 134 0.96/1.07/0.19 MISS | 180 1.02/1.08/0.00 ok | 222 1.04/0.86/0.05 ok |
  357 0.91/0.67/0.23 MISS | 450 1.07/1.15/0.03 ok | 471 1.00/1.38/0.05 MISS | 477 1.01/1.21/0.01 ok |
  483 1.00/1.06/0.01 ok | 498 0.97/0.92/0.03 ok | 501 1.00/0.86/0.03 ok | 507 1.01/0.99/0.06 ok.
  Gate bands: wide [0.833,1.2], high [0.769,1.3], centre <=0.12 hw, 3 misses of 14.
- **Calibrated search vs real (C1):** per-side px diffs -1..+2 (median ~0); rh over-predicted
  ~+0.03 at tall frames (9: 1.332 pred vs 1.30 real), rw/off exact within rounding. The 1.6 factor
  is conservative: predicted miss set CONTAINS the real one; a predicted-3 combo really has <=3.
- snow gate x1.40. Lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell
  284-302, wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463.
  Shot ranges: S01 0-31 S02 32-49 S03 50-77 S04 78-119 S05 120-134 S06 135-169 S07 170-211 S08
  212-239 S09 240-272 S10 273-360 S11 361-392 S12 393-454 S13 455-463 S14 464-487 S15 488-525 S16
  526-554 S17 555-674.

## Rubric scores
Not reviewed since session 104 (T15f is a gates task; rubric scored in T18-T22).

## Calibration (reuse this)
- **seen gate**: body >=75% and board >=50% visible in >=96% of 259 every-2nd frames.
- **snow/grain gate**: crop (20,1000)-(700,1240) 1:1, stddev of luma minus 8x box-blur, median,
  wanted x0.4-2.5.
- **trees gate**: per-shot median dark% (Lab L<42 above horizon) >= 0.5*original on >=11/13 shots.
- **size** sqrt(area ratio) in [0.75,1.33] on >=90%; **place** centre dist/1280 %, median <=2.5, p90
  <=6, <=3 >10%; **between** midpoints <=9% frame height, <=9/313; **shape** w/h x0.69-1.45, <=2/133.
- **things** per-thing colour clusters over key frames outside S16/S17, <=12 total. mixAdd samples
  the middle 80% of each box at 20x20 from the original image in the ORIGINAL box and the remake
  image in the REMAKE box; 5 clusters kept >=12%; lack = remake share < 0.5 x original share;
  EXTRA = remake cluster whose ORIGINAL share < 0.4 x remake share (RELATIVE - a remake-side
  growth of ~2-3% can flip it). tol 13 on Lab [L/2,a,b].
- **build gate**: [0] median [1.05,1.3] (1.149 const); [1] p90=sorted[465] in [0.6,0.85] over all
  frames; [2] median [0.24,0.42] (0.33); [3] within 5% of median but 5 (1.000).
- **rider gate**: head box area sqrt in [0.75,1.33] at 85 uncut key frames (4 misses).
- **lens gate**: rim verts' max signed distance outside head screen hull, hull widths, 14 side views
  (limit 0.07, 2 misses).
- **cloth gate**: jacket/trousers/boots Lab-median <=13 at 18 frames; render ~x1.4-1.7 above albedo.
- **goggles gate**: rim box vs keys.json, centre/width/height in head-box widths; 3 misses of 14.
  The rim mesh IS inside the measured head box (opacity 0.55 > the 0.1 exclusion).
- **posture gate**: headOver with BOARD box second point; |ours-orig| <=0.4 head sizes on >=85%/67.
- **skin gate**: medians of hood/face/cheek/muzzle/T over face-near key frames (SPOTS at head-box
  relative [.04,-.53],[.04,-.27],[-.2,0],[-.09,.1],[0,.13] from the face anchor), <=12 Lab
  (originals hood #454684, face #895860, cheek #c07e67, muzzle #8a473f, T #5a2429). CHECK is the arbiter.
- **face gate**: T within 0.2 of head box (x,y) and tilt within 20 deg on >=85% of 85 frames; T is
  head-box RELATIVE so head-box size/depth changes shift it.
- **chest** 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck** reach()[3] within 12% of
  median all but 5 (0.4640 const at LEG_LEN>=0.31); **legs** <=5/517; **stance** <=26/517 crossed.
- **compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z + scaleRoot.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix.

## Gotchas (carry forward every one that still applies)
- **T15p s116 (NEW)**: the goggles gate now PASSES at T1 but frames 9/126 pass by <=1 px — the rim
  params are locked unless a things fix forces a re-choice (then re-probe goggles+lens+things for
  any candidate). `things` was at its cap (12/12) at baseline — ANY rider-side pixel change can
  flip it; check it after every rider edit. The lens rides rimCurve (it grows/shrinks/tilts WITH
  the rim params) — a bigger rim = bigger dark-tint lens; watch board-box overlaps at close-ups.
  The calibrated search is conservative (predicted misses CONTAIN real misses) — trust a
  predicted-3 combo's real probe, and re-run the real probe for every candidate typed.
- **T15p s115**: the search tool's tube margin is now FIXED (1.6*t calibration) — the old "omits
  the tube radius" gotcha is obsolete. In-page captures: per-frame vp matrix, slice
  matrixWorld.elements, near test `camera-space z <= -near`. The centre misses (134/357) are the
  T-ANCHOR error (face-gate residual), not rim placement.
- **T15p s114**: face+skin resolved by moving T + faceMark + MUZZLE down together 0.03 (muzzle must
  move with the T or the cheek spot lands on it). The in-page skin probe's Lab is UNRELIABLE - the
  check is the arbiter. The `face` probe + score-face.mjs are VALIDATED.
- **T15p s113**: face "T too high" bias systematic; LEG_LEN cannot fix it (build >=0.32, face <=0.31).
- **T15p s111/s110**: build [1] p90=sorted[465]; [1] ~ 1.149*q0+0.165; headLift channel (do NOT
  revert - place/between/posture/things depend on it); head screen place = Xh projection (a
  LEG_LEN change does NOT move it but DOES move head DEPTH - watch face/skin).
- **T15p s108**: hem marker (body.userData.hem) is the gate reference - do NOT move it. The build
  channel scales rider.root; unifyRider sW reads rider.root.scale.x; boot scale on an INNER group;
  offline fitters carry OLD rig constants - update before re-fitting.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **aimHands runs after the second bridgeLegs and before the ground trick.**
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import/load reference/.
- **The 554->555 join is seamless by typed equality**: s16/s17 scaleRoot + clothY + focus 24 equal.
- **Banner trim/studs/digits are CHILDREN of the cloth**; glyph fill = textCanvas `fill` (0.75).
- **S06 144/150 head keys are deliberate pre-solve**; restore after any full head re-type.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **Head keys change the rider SILHOUETTE**: after ANY head reshape, watch things and place. (The
  s116 rim change is exactly this - it flipped things.)
- Per-material fill override (fillT/noCut) is surgical; a GLOBAL sky/hemi raise was rejected.
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a
  dark map; keep the fill uniform. After any global light change re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin**
  (EXCEPTION: a LEG_LEN change does NOT move the head's screen place but DOES move its depth).
- **The stance sign trap**: stance' = folded(boardYaw - bt). fitLock in src/shots is OFFLINE-ONLY.
- Start Chrome only through `tools/film.mjs`; NEVER two in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert(). Vector3 has no invert().
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.**
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; rider's LEFT is +x; board length axis body-local x; rider faces +z.
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y after.**
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- The map lean keeps the 3D centre; re-check place on S17 after any lean change.
- The original map is a tilted diorama: things lean back 40-62 deg in our flat world.
- **The wreath root scale knob is DEAD** (main.js scales only extras.wreath).
- **banner2027 in S16 is special**: per-key place z + scaleRoot shrink + clothY fy + posts scale.
- **S10 339-347 board underside; S10 353 half size; S05 upright; S12 393/399 torso float** accepted.
- The mittens are part of the body box: arm/hand changes move every body box slightly.
- side gate: 102 S04 is a miss (2/46 PASS) - watch it. S12 residual views 393/399.

## Known problems / blockers
- **T15p's blocker: the `things` regression (12->13, board #202b6b 14%)** — root-cause via the
  diff render (Next step 1), fix via a rim variant or a small boot/jacket albedo nudge (Next step
  4). Goggles itself is DONE (3/14, check-verified PASS).
- **External failing gates** (NOT T15p's): front/extra/deck (T15q), map/sharp/furrow (T15r/T16),
  backdrop (T15n), forest/spruce (T15s), alike (T15t), colour (T05c/T19-21).
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12 393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.