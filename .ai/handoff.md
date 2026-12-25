# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 117: **T15p PARTIAL — the `things` regression is FULLY ROOT-CAUSED (knife-edge centroid
flip), fix not yet chosen/applied.** Goggles itself is DONE and check-verified (T1 rim, 3/14 PASS).
Current src = T1 rim (RIM_SY 0.72, RIM_CY 0.062, RIM_SB 1.05, RIM_Y0 -0.02, RIM_Z0 0.016,
RIM_TL -0.15). Checks this session (current env, deterministic, same-src renders byte-identical):
- T1 src: out/check-t15p-s117-run1.log = 12 fails incl. `things` 13 (board extra #202b6b 14%) —
  reproduces s116 run1 EXACTLY; out/check-t15p-s117-dbg-t1.log same + dumps.
- baseline capybara (af645b7) src: out/check-t15p-s117-base.log = 12 fails, `things` PASS 12 —
  reproduces s116 base EXACTLY; out/check-t15p-s117-dbg-base.log + dumps.
So the rim IS the trigger, but NOT through board-box pixels: pixel diff of the 84 board key boxes
(base stills vs T1 stills, scripts/diff-board2.py) = 674 changed pixels total (|d|>12), worst f134
(615 px, a ±3-level shading speckle in the top strip), f174 34, f192 24, f309 1.

## Root cause (PROVEN, do not re-litigate)
scripts/dbg-film.mjs (a COPY of tools/film.mjs — never edit the original — with a dump of
`window.MIX.board/body` inserted after the mixSay line, ~line 489; run as
`DBG_TAG=t1 node scripts/dbg-film.mjs check`) writes out/dbg-mix-<thing>-<tag>.json = the gate's
own sample arrays. scripts/things-groups.py replicates mixSay groups()/share() on a dump (the ONLY
faithful offline replica; scripts/things-gate.py's PIL resampling is NOT faithful — discard it).
On the board dump (84 frames x 400 samples = 33600 per side):
- original side identical base vs T1; remake side differs in only 202 samples (f192 62, f174 33,
  f426 24, f450 19, f134 18, f119 15, f84 13, f454 9, f309 9) = the rim/lens pixels inside board
  boxes; dark-indigo (#202b6b family) population 8194 vs 8195 (24.4% both sides).
- kept remake clusters: base `#202b6b` o=6% r=14%; T1 `#202b6b` o=5% r=14% (cluster size 5670 vs
  5659). extra fires when o < 0.4*r: base 6 >= 5.6 PASS; T1 5 < 5.6 FAIL. The 202-sample change
  moved the dark centroid <1 Lab and the ROUNDED original share fell 6->5 across the 5.6 boundary.
- body dump: clusters stable (o18/r28, o23/r21, o24/r25; the check's body lack row #804f53 o15 r7
  vs 7.5 is ALSO knife-edge - watch it after any fix).
- Real mismatch underneath: remake board-box dark-indigo within-tol share 14% vs original 5-6% -
  our boot shade is ~2.5x too dark/dark-heavy in board boxes. Original's own dark cluster is
  #363a6d (lighter indigo).

## Next step (session 118) — choose and apply the fix, then close T15p
Fix candidates (verify each with `DBG_TAG=x node scripts/dbg-film.mjs check` (~3.5 min) +
`python3 scripts/things-groups.py out/dbg-mix-board-x.json`; the gate verdict in the log is the
arbiter; full check at the end):
1. **A (recommended first): shrink the LENS so its footprint leaves the board boxes.** The 202
   changed samples are lens/rim pixels entering board boxes at f192/174/426/450/134/119/84/454/309
   (S07 jump, S12, S13 close-up). The lens is the fan from rimCurve to its middle (capybara.js
   ~lines 636-653); scale the fan toward its middle by ~10-15% (or lift its outer ring) so those
   frames lose the overlap. Expected: board clusters return to base (o=6, extra gone). The goggles
   gate measures the RIM (unchanged); probe-t15p `lens` measures lens stick-out (shrinking helps).
   Verify the 202-sample set shrinks in a fresh dump before the full check.
2. **B (directional, if A does not restore base clustering): brighten the boot shade** so the dark
   centroid moves toward the original's #363a6d and share(o,c) rises with margin (and/or r_within
   falls 14->~10). Boot albedo C.boots #1d2d53 + bootMat.userData.fillT 0.02 (capybara.js ~208-217);
   render ≈ albedo*k, shadow k same. Cloth gate (jacket/trousers/boots Lab median <=13) is at 8.0 -
   room exists, but re-check cloth + black + body rows. Simulate first in sample space: shift the
   dark-ball samples of the dumps by +dL and re-run things-groups.py to pick dL with margin.
3. Do NOT re-litigate the rim params (goggles 3/14 is at the edge, frames 9/126 pass by <=1 px);
   do NOT touch tools/film.mjs or the gate.
When `things` is back to <=12 with the CURRENT src: full check (expect 11 of 48 fail: front, extra,
deck, map, backdrop, forest, alike, sharp, furrow, spruce, colour - all external), then the
done-when sheets `compare S02 S05 S10 S15 --zoom rider` (LOOK at them) and `object capybara`, then
REMOVE the TEMP __DIAG stash (src/models/capybara.js ~line 935: `if (window.__DIAG) window.__diag
= {...}`), tick T15p [x] with a NOTE, rewrite handoff, commit.

## Known residual (accepted, log if chased)
- goggles 3/14 = budget, at the edge: 134 off 0.19, 357 h0.67+o0.23, 471 h1.38; 9 (rh 1.27) and 126
  (off 0.12) pass by <=1 px - deterministic, do NOT perturb the rim params casually.
- face 10/85 residual: 78/120/126/134, 102, 144/150, 264/357/360. rider 0 misses. seen 7/259.
  S02 head-turn 32/39/49 (T05c/T19). S05 upright pose (T19). S15 517-525 furrow (T16+T21).
- **S05 120-134 renders with the head tilted back and the legs swung up over the chest in the
  current env** (the state the checks see; the face-gate residual "134 T at y0.18" matches it) -
  T19/T09 owns it; do NOT "fix" it inside T15p.
- External failing gates (NOT T15p's): front/extra/deck (T15q), map/sharp/furrow (T15r/T16),
  backdrop (T15n), forest/spruce (T15s), alike (T15t), colour (T05c/T19-21). bell 327/333 "not in
  the picture" pre-existing (place/between pass anyway).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **Goggles:** `node scripts/probe-t15p.mjs goggles > /tmp/p-gog.js && node tools/film.mjs eval
   "$(cat /tmp/p-gog.js)" > /tmp/p-gog.json && python3 scripts/score-goggles.py /tmp/p-gog.json`.
   Search: `node scripts/search-goggles.mjs [--top N | --combo SY,Y0,WR,Z0,SB,TL] > /tmp/p-search.js
   && node tools/film.mjs eval "$(cat /tmp/p-search.js)"` (grid ~4 s, combo ~1 s; conservative:
   predicted misses CONTAIN real misses).
1. **FAST face iteration:** `node scripts/probe-t15p.mjs face ...` + scripts/score-face.mjs; lens:
   `probe-t15p.mjs lens` (limit 0.07, 2 misses); rider: `probe-t15p.mjs rider`.
2. **things loop (s117 replacement):** `DBG_TAG=<tag> node scripts/dbg-film.mjs check` ->
   out/dbg-mix-<thing>-<tag>.json -> `python3 scripts/things-groups.py <dump...>`. Needs stills? NO
   - the dbg check renders its own. For pixel work: `node tools/film.mjs still <frames> --samples 4`
   writes shots/still/NNNN.jpg (FOUR-digit, 720x1280 PORTRAIT); baseline reference stills are in
   out/still-base (current env, af645b7 capybara) and T1 stills in shots/still.
   scripts/diff-board2.py = board-box pixel diff (OLD/NEW dirs at the top; currently
   out/still-base vs shots/still). scripts/diff-board.py = old 20x20 version (wrong-region history).
3. Trees dark%: stills --samples 4 then `python3 scripts/probe-t15e.py`.
4. `check` opens its player page at the END of the run: never edit src/ while a check runs; never
   two film.mjs commands in parallel; a full check ~3.5 min, the dbg copy ~3.5 min.
5. reference/frames are THREE-digit; still/compare/strip frame args need the `f` prefix.
6. git stash / checkout one file for bisects is safe (restore after). The in-page eval CANNOT fetch
   /reference/* (403 stolen-guard - correct, keep it); anything needing original pixels runs in
   Python or via a dbg copy of film.mjs (bench page).
7. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().
8. In-page capture gotchas (s115): parked camera projects EVERY frame through the last seek's
   camera (capture the view-projection per frame); `matrixWorld.elements` is a LIVE array (slice
   it); the head-box near-plane test is `camera-space z <= -cam.near`.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour can bloom; (b) the surface
behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels need an
emissive drive. withLabel sizes the halo from geometry. boundingBox SETS the material colour to the
`unlit` argument at every unlit frame and RE-PARENTS the mesh - re-add it under its parent after.

## Measured numbers
- s117 T1 check: 12 fail (front, extra, deck, map, backdrop, THINGS 13, forest, alike, sharp,
  furrow, spruce, colour); goggles PASS 3/14; rider 0; lens 0; build/rider/cloth/neck/skin/face/
  hands/chest/stance/steady/legs/posture/place/between/size ALL PASS (every T15p done-when gate
  line except things).
- s117 base check: 12 fail (same list minus goggles, plus things PASS 12).
- Goggles gate at T1 (real probe): 9 rw1.03 rh1.27 off0.07 ok | 66 1.01/0.79/0.04 ok | 126
  0.98/1.01/0.12 ok | 134 0.96/1.07/0.19 MISS | 180 1.02/1.08/0.00 ok | 222 1.04/0.86/0.05 ok |
  357 0.91/0.67/0.23 MISS | 450 1.07/1.15/0.03 ok | 471 1.00/1.38/0.05 MISS | 477 1.01/1.21/0.01 ok |
  483 1.00/1.06/0.01 ok | 498 0.97/0.92/0.03 ok | 501 1.00/0.86/0.03 ok | 507 1.01/0.99/0.06 ok.
  Gate bands: wide [0.833,1.2], high [0.769,1.3], centre <=0.12 hw, 3 misses of 14.
- Board-box pixel diff base vs T1 (current env): 674 px >12 over 84 frames (f134 615 top strip
  y901-983, f174 34, f192 24, f309 1); same-src two-run diff = 0 (renders deterministic);
  isolated vs sequence render = 0 (seek is a pure function of t, no order leak).
- Snow gate x1.40. Lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell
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
- **things** per-thing colour clusters over key frames outside S16/S17, <=12 total; mixAdd samples
  the middle 80% of each box at 20x20 from the original image in the ORIGINAL box and the remake
  image in the REMAKE box (Chrome canvas resampling - PIL replicas differ!); 5 clusters kept >=12%;
  lack = remake share < 0.5 x original share; EXTRA = remake cluster whose ORIGINAL share < 0.4 x
  remake share (RELATIVE and knife-edge on the rounded shares); tol 13 on Lab [L/2,a,b]. The board
  remake board-box samples come from the 84 key frames listed in scripts/diff-board2.py's filter.
- **build gate**: [0] median [1.05,1.3] (1.149 const); [1] p90=sorted[465] in [0.6,0.85] over all
  frames; [2] median [0.24,0.42] (0.33); [3] within 5% of median but 5 (1.000).
- **rider gate**: head box area sqrt in [0.75,1.33] at 85 uncut key frames (4 misses).
- **lens gate**: rim verts' max signed distance outside head screen hull, hull widths, 14 side
  views (limit 0.07, 2 misses).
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
- **FPS = 30**.

## Gotchas (carry forward every one that still applies)
- **T15p s117 (NEW)**: /tmp/still-old and /tmp/things-boxes.json (s116) are STALE - they encode an
  older pose state (S05 upright head) that no current src renders; discarded. The baseline reference
  is out/still-base (af645b7 capybara, current env). The things gate is knife-edge on the ROUNDED
  shares: a <1 Lab centroid move can flip a lack/extra row; judge fixes by the dbg dump's
  share(o,c)/share(r,c) margins, not by pixels. `things` was at its cap (12) - check it after every
  rider-side edit. The lens rides rimCurve and its fan leaves the head at close-up/jump frames into
  board boxes (the 202 changed samples) - watch f192/174/426/450/134/119/84/454/309.
- **T15p s116**: the goggles rim params are locked unless a things fix forces a re-choice (then
  re-probe goggles+lens+things for any candidate). The calibrated search is conservative (predicted
  misses CONTAIN real misses). In-page captures: per-frame vp matrix, slice matrixWorld.elements,
  near test `camera-space z <= -near`. The centre misses (134/357) are the T-ANCHOR error (face-gate
  residual), not rim placement.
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
- **Head keys change the rider SILHOUETTE**: after ANY head reshape, watch things and place.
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
- **T15p's blocker: the `things` knife-edge flip** (root cause proven above). Fix candidates A (lens
  shrink) / B (boot shade brighten) in Next step; then close T15p (sheets + remove __DIAG stash).
- **External failing gates** (NOT T15p's): front/extra/deck (T15q), map/sharp/furrow (T15r/T16),
  backdrop (T15n), forest/spruce (T15s), alike (T15t), colour (T05c/T19-21).
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12 393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.