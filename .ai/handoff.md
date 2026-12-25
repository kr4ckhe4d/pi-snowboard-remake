# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 119: **T15p DONE and closed.** The last blocker (the `things` board-extra row, 13 vs cap 12)
is fixed: boot `fillT 0.045` + `fillCol "#3a3f5e"` in src/models/capybara.js (~line 251). Full check
out/check-t15p-s119-final.log: **11 of 48 fail = exactly the external set** (front, extra, deck,
map, backdrop, forest, alike, sharp, furrow, spruce, colour); `errors` PASS; every T15p done-when
line PASS (build, rider, lens, cloth, neck, goggles, skin, face, hands, chest, stance, steady,
legs, posture, place, between, size) and things (11/12, no board rows) + black PASS. The TEMP
__DIAG stash is REMOVED. Done-when sheets looked at: `compare S02 S05 S10 S15 --zoom rider` (same
figure; the S05 head-back/legs-up and S02 head-turn reads are the documented T19/T05c residuals,
untouched) and `object capybara` (same character at 0/45/90/180). dbg logs/dumps for the fix:
out/check-t15p-s119-{fixd,fixe}.log + out/dbg-mix-{board,body}-{fixd,fixe}.json.

## Root cause (RESOLVED - keep as history, do not re-litigate)
The things board-extra row was a knife-edge on the ROUNDED original share of the remake's dark-
indigo board-box cluster vs 0.4x the rounded remake share. The remake's dark cluster was the
boot's shade, ACES toe-crushed near-black (exaggerated Lab chroma) in the SPARSE dark-indigo corner
of the original's sample space (t1 centroid [10.5 19.8 -38.6] -> o 1845 vs the 1848 boundary;
fixc #363a6d [11.8 21.8 -40.1] -> o 1465). The fix moved the shade centroid into the MID-Lab dense
region of the original board-box samples: fillT 0.045 (toe escape; also homogenises the shade
cloud, r 14% -> 27%) + fillCol #3a3f5e (Lab a 6.5 ~ the albedo's 7.0 so no a-drag on the lit side,
b -19.1). Measured: dark centroid [13.2 17.7 -35.1] (dist 6.36 from the original cluster), o 2745
vs the 2016 boundary at r15; brighter cluster o 6098 vs 2419; cloth PASS (boots #4b5081).
fixd (#3f4250 neutral, same fillT) passed things with o 6121 but FAILED cloth (boots 14: the
neutral hue drags the lit render to b -18.5 vs the target's -29.9). #363a6d at this fillT was
rejected by the o-density map without a run (toe-exaggerated centroid [18.3 17.9 -36.0] -> o 2373,
sparse corner).

## Next step (session 120) - T15q (boots, board, face and the finish)
First `[ ]` task whose dependencies are met (T05c waits on T19/T20/T21). Its two new lines:
1. **deck**: the board ends bend up 47 deg and rise 0.13 of its length (original ~28 deg / 0.10;
   limits 38 deg and 0.06-0.135). The board is the parametric slab in src/models/capybara.js
   (rocker + rounded plan + one canvas texture) - soften the tip bend/rise toward ~28 deg / ~0.10.
   Board geometry touches size/slope/side/ground/steady AND the things board boxes: after the
   change re-run the things loop (`DBG_TAG=<tag> node scripts/dbg-film.mjs check`, ~3.5 min -
   things is at 11 of the cap 12 now) and a full check.
2. **front**: 4 of 259 frames have a thing in front of the rider where the original has nothing
   (1 may miss): S06 160 bauble hides 33%; S10 294 296 bell hides 66%; S15 514 banner2027 hides
   17%. These are place/track issues (the thing's box overlaps the rider's on screen at those
   keys) - nudge the thing tracks or the cameras, or accept 1 of the 4 only if the rest clear.
Done when: `check` passes deck and front and no other line gets worse; `compare S06 S10 S14 S15
--zoom rider` looked at. The other external fails stay owned: extra/deck->T15q, map/sharp/furrow->
T15r/T16, backdrop->T15n, forest/spruce->T15s, alike->T15t, colour->T05c/T19-21.

## Known residual (accepted, log if chased)
- goggles 3/14 = budget, at the edge: 134 off 0.19, 357 h0.67+o0.23, 471 h1.38; 9 (rh 1.27) and
  126 (off 0.12) pass by <=1 px - deterministic, do NOT perturb the rim params. The boot fill is
  ALSO at a measured edge now (things dark cluster o 2745 vs 2016 boundary; cloth boots unflagged
  but only just under 13) - do not perturb fillT/fillCol casually either; if a later task must
  move them, re-run the things loop AND cloth in the same log.
- face 10/85 residual: 78/120/126/134, 102, 144/150, 264/357/360. rider 0 misses. seen 7/259.
  S02 head-turn 32/39/49 (T05c/T19). S05 upright pose (T19). S15 517-525 furrow (T16+T21).
- **S05 120-134 renders with the head tilted back and the legs swung up over the chest in the
  current env** (the state the checks see) - T19/T09 owns it; do NOT "fix" it inside a gates task.
- S10 333/339 read back-on vs the original's face (accepted T10/T20 residual), S10 339-347 board
  underside, S10 353 half size, S12 393/399 torso float accepted.
- External failing gates (NOT closed yet): front/extra/deck (T15q), map/sharp/furrow (T15r/T16),
  backdrop (T15n), forest/spruce (T15s), alike (T15t), colour (T05c/T19-21). bell 327/333 "not in
  the picture" pre-existing (place/between pass anyway).
- things lacks at 11 of the cap 12 (the board rows are GONE): body #804f53 (15 vs 7), banner2026
  #a45254 (13 vs 28), snowman #7c364f (2 vs 16), bauble #577549 (3 vs 16) + #612d3d (3 vs 9) +
  extras #a67b3d 5% / #341b08 8% / #779347 11%, stocking #883a59 (3 vs 26), beanie #570017
  (12 vs 37), house #9a8b97 (16 vs 35). All thin or structural; headroom is 1 row.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **things loop (the arbiter for any board/rider-side edit):** `DBG_TAG=<tag> node scripts/dbg-film.mjs check`
   (~3.5 min, renders its own stills, writes out/dbg-mix-{board,body}-<tag>.json) ->
   `python3 scripts/things-groups.py out/dbg-mix-board-<tag>.json` (faithful groups()/share()
   replica: kept clusters, lack/extra verdicts) -> `python3 scripts/dbg-margin.py <dump...>`
   (exact o/r counts + centroid + boundary sensitivity; its dark-cluster heuristic is
   L/2<15 & b<-25 - a mid-Lab fix cloud will NOT match it, use the inline snippet below) ->
   **o-density map** (the s119 instrument): count original samples within 13 Lab of a candidate
   centroid: `python3 -c` one-liner on the dump (`np.count_nonzero(np.linalg.norm(OA - c) < 13)`)
   - it tells you whether a centroid lands in the original's dense MID-Lab region (o 4700-6100)
   or the sparse dark corner (o 1400-2400) BEFORE spending a run -> `python3 scripts/dbg-diff.py
   <dumpA> <dumpB>` (per-frame changed samples). scripts/things-gate.py's PIL resampling is NOT
   faithful - discard.
1. **Goggles/lens/face:** scripts/probe-t15p.mjs (goggles/lens/face gates; its `diag` gate is DEAD
   now - the __DIAG stash was removed) + scripts/score-goggles.py / score-face.mjs;
   scripts/search-goggles.mjs (grid ~4 s, combo ~1 s, conservative).
2. **Pixel work:** `node tools/film.mjs still <frames> --samples 4` writes shots/still/NNNN.jpg
   (FOUR-digit, 720x1280 PORTRAIT); baseline reference stills in out/still-base (af645b7 capybara);
   scripts/diff-board2.py = board-box pixel diff (OLD/NEW dirs at the top). reference/frames are
   THREE-digit; still/compare/strip frame args need the `f` prefix.
3. Board-box colour forensics: crop keys.json boxes['board'] (+margin) from reference/frames/NNN.jpg
   and shots/still/NNNN.jpg side by side; dark-indigo mask = Lab L<35, b<-20, B>R.
4. `check` opens its player page at the END of the run: never edit src/ while a check runs; never
   two film.mjs commands in parallel. In-page eval CANNOT fetch /reference/* (403 stolen-guard -
   correct, keep it).
5. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().
6. In-page capture gotchas (s115): parked camera projects EVERY frame through the last seek's
   camera; `matrixWorld.elements` is a LIVE array (slice it); head-box near-plane test is
   `camera-space z <= -cam.near`.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour can bloom; (b) the surface
behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels need an
emissive drive. withLabel sizes the halo from geometry. boundingBox SETS the material colour to the
`unlit` argument at every unlit frame and RE-PARENTS the mesh - re-add it under its parent after.

## Measured numbers
- s119 final check (= current src): things 11/12 PASS (no board rows); cloth PASS (jacket #352e76
  vs #2c2f6e, trousers #868a95 vs #a39393, boots #4b5081 vs #314373, none flagged); black PASS
  3/117; goggles PASS 3/14; lens PASS; build/rider/skin/face/hands/chest/stance/steady/legs/
  posture/place/between/size ALL PASS; the 11 external fails as listed.
- Board-box dark clusters (fixe dump): [13.196 17.743 -35.144] n 5095 (15.2%) o 2745 (8.17%);
  [21.954 6.486 -16.358] n 5900 (17.6%) o 6098 (18.15%); [39.716 3.065 -0.213] n 9838 o 6734.
  fixd: [19.182 6.465 -14.514] o 6121 (18.22%) r 27.2%. Base (af645b7): [10.487 19.817 -38.618]
  o 1852 r 4773. t1: o 1845. Boundary: extra iff rounded o% < 0.4 * rounded r% (at r15 -> o >=
  2016; at r27 -> o >= 3628).
- Original board-box sample density (o within 13 of a centroid): [19.2 6.5 -14.5] 6121 |
  [17 10 -22] 5319 | [15 13 -27] 4709 | [13.2 13.6 -30.3] 4009 | [18.3 17.9 -36.0] 2373 |
  [10.5 19.8 -38.6] 1845 | [11.8 21.8 -40.1] 1465.
- Boot material Labs: albedo #1d2d53 (L 19.1 a 7.0 b -25.2); cloth target #314373 (29.2, 8.4,
  -29.9); fillCol #3a3f5e (27.5, 6.5, -19.1); #3f4250 (28.2, 2.2, -8.8); #363a6d (26.5, 13.6,
  -30.3); renders: fixd #4d5372 (35.9, 5.6, -18.5) 13.5 apart, fixc #45427c (30.9, 17.3, -32.6)
  9.5, fixe #4b5081 (unflagged).
- Goggles gate at T1: 9 ok | 66 ok | 126 ok | 134 MISS | 180 ok | 222 ok | 357 MISS | 450 ok |
  471 MISS | 477 ok | 483 ok | 498 ok | 501 ok | 507 ok. Bands: wide [0.833,1.2], high [0.769,1.3],
  centre <=0.12 hw, 3 misses of 14.
- Snow gate x1.38-1.40. Lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234,
  bell 284-302, wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463.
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
  lack = remake share < 0.5 x original share; EXTRA = remake cluster whose ROUNDED original share
  < 0.4 x ROUNDED remake share (knife-edge on the rounded shares); tol 13 on Lab [L/2,a,b] - ONLY L
  is halved in the dump, a and b are full Lab. The board remake board-box samples come from the 84
  key frames listed in scripts/diff-board2.py's filter.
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
  (originals hood #454684, face #895860, cheek #c07e67, muzzle #8a473f, T #5a2429). CHECK is the
  arbiter; the in-page skin probe's Lab is UNRELIABLE.
- **face gate**: T within 0.2 of head box (x,y) and tilt within 20 deg on >=85% of 85 frames; T is
  head-box RELATIVE so head-box size/depth changes shift it.
- **chest** 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck** reach()[3] within 12% of
  median all but 5 (0.4640 const at LEG_LEN>=0.31); **legs** <=5/517; **stance** <=26/517 crossed.
- **deck gate** (T15q): board tip bend <=38 deg, rise 0.06-0.135 of length (original ~28/0.10).
- **front gate** (T15q): a thing in front of the rider where the original has nothing <=1 of 259.
- **compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z + scaleRoot.
- **FPS = 30**.
- **shade fill (src/shadefill.js)**: full-shade luminance IS fillT (k = ft/lum, emissive luminance
  = ft); the albedo cut `cut = ft/(mapLum*lumAlbedo*FILL_LIT)` cancels the fill on the lit side by
  construction (lit luminance = lumAlbedo*FILL_LIT regardless of ft); the emissive is
  ft/(lumAlbedo*4) of the LIT luminance, so its HUE drags the lit render toward the fill colour -
  keep fillT <= ~0.05 and fillCol hues near the lit render's hue for gated materials. `fillCol`
  (s118) overrides the emissive hue only. ACES toe: below ~Y 0.02 the rendered Lab chroma is
  EXAGGERATED (near-black boot emissive renders (1,8,80) = Lab a 28/b -43 vs true a 7/b -25) -
  lifting luminance out of the toe converges a/b toward the true emissive hue. Boot fill
  (LOCKED, s119): fillT 0.045 + fillCol #3a3f5e.

## Gotchas (carry forward every one that still applies)
- **T15p s119 (NEW)**: the things board-extra is FIXED but both gates sit at measured edges - the
  boot fillT/fillCol pair and the rim params are LOCKED; any later edit that touches the board
  boxes or the boot material must re-run the things loop AND read cloth in the same log. The
  o-density map (above) predicts a centroid's o BEFORE a run; judge board-box fixes by it, not by
  pixels. `things` has 1 row of headroom (11 of 12).
- **T15p s118**: `things` is at/near its cap - check it after every rider-side edit. The body
  #804f53 lack row (15 vs 7) is knife-edge - watch it after any fix (stable across all s118/s119
  candidates). Never edit tools/film.mjs or the gate; scripts/dbg-film.mjs is a COPY (the dump
  lives at ~line 490).
- **T15p s117**: baseline reference is out/still-base (af645b7 capybara, current env); /tmp/still-old
  and /tmp/things-boxes.json (s116) are STALE - discarded.
- **T15p s116**: the goggles rim params are locked unless a things fix forces a re-choice (then
  re-probe goggles+lens+things for any candidate). The calibrated search is conservative (predicted
  misses CONTAIN real misses).
- **T15p s114**: face+skin resolved by moving T + faceMark + MUZZLE down together 0.03 (muzzle must
  move with the T or the cheek spot lands on it). The `face` probe + score-face.mjs are VALIDATED.
- **T15p s113**: face "T too high" bias systematic; LEG_LEN cannot fix it (build >=0.32, face <=0.31).
- **T15p s111/s110**: build [1] p90=sorted[465]; [1] ~ 1.149*q0+0.165; headLift channel (do NOT
  revert - place/between/posture/things depend on it); head screen place = Xh projection (a
  LEG_LEN change does NOT move it but DOES move head DEPTH - watch face/skin).
- **T15p s108**: hem marker (body.userData.hem) is the gate reference - do NOT move it. The build
  channel scales rider.root; unifyRider sW reads rider.root.scale.x; boot scale on an INNER group;
  offline fitters carry OLD rig constants - update before re-fitting.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **aimHands runs after the second bridgeLegs and before the ground trick.**
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import/load
  reference/.
- **The 554->555 join is seamless by typed equality**: s16/s17 scaleRoot + clothY + focus 24 equal.
- **Banner trim/studs/digits are CHILDREN of the cloth**; glyph fill = textCanvas `fill` (0.75).
- **S06 144/150 head keys are deliberate pre-solve**; restore after any full head re-type.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **Head keys change the rider SILHOUETTE**: after ANY head reshape, watch things and place.
- Per-material fill override (fillT/noCut/fillCol) is surgical; a GLOBAL sky/hemi raise was rejected.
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
- The mittens are part of the body box: arm/hand changes move every body box slightly.
- side gate: 102 S04 is a miss (2/46 PASS) - watch it. S12 residual views 393/399.

## Known problems / blockers
- **None inside T15p - it is closed.** The open gates are all external and owned:
  front/extra/deck -> T15q (NEXT), map/sharp/furrow -> T15r/T16, backdrop -> T15n,
  forest/spruce -> T15s, alike -> T15t, colour -> T05c (waits on T19/T20/T21).
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12 393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.