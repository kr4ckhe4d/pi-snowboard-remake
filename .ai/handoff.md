# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 120: **T15q PARTIAL - deck DONE and verified, front designed but NOT yet typed.**
- **deck**: src/models/capybara.js `makeBoard()` rock replaced (was `4.0*t*t` from 0.26 = 47 deg /
  0.13) by a C1 blend: parabola into a straight ramp from |x| 0.24, full slope A 0.53 (28 deg) at
  0.30, `Math.min(A*(t-w/2), 0.092)`, w 0.06. Live DECK-replica eval returns **[28, 0.096]**
  (limit <=38 deg, 0.06-0.135; original ~28/0.10) - the `deck` line will PASS. NOT yet re-run:
  the things loop and a full check after this board change (board geometry touches size/slope/
  side/ground/steady AND the things board boxes - see Next step 1).
- **front**: designed with exact numbers (probe below), NOT typed. 4 misses today: S06 160 bauble
  33%, S10 294 296 bell 66%, S15 514 banner2027 17% (limit 1). Fixes for all four are specified
  under Next step 2; each was checked by hand against every gate that can see the touched frames
  (place/size/shape/between/extra/things front/skin) using reference/keys.json (`boxes` AND
  `covered`: 156/162 bauble covered, 510/513 banner2027 covered, 333 wreath covered) and the
  gate code in tools/film.mjs (places() uses key.boxes only; extra skips covered; between compares
  only names boxed at BOTH keys of a pair; SEEN samples every 2nd frame 0..516).
- New file this session: **scripts/probe-t15q.mjs** (`node scripts/probe-t15q.mjs [frames] [names]`
  -> per frame world pos + screen bbox of any __film.objects name). Baseline log of the session
  start: out/check-t15p-s119-final.log (11 of 48 fail = the external set; tree was clean at 1959228).

## Root cause (RESOLVED - keep as history, do not re-litigate)
The things board-extra row was a knife-edge on the ROUNDED original share of the remake's dark-
indigo board-box cluster vs 0.4x the rounded remake share. Fixed in s119 by boot fillT 0.045 +
fillCol "#3a3f5e" (mid-Lab dense region of the original's sample space). Both gates sit at measured
edges: the boot fill pair and the goggles rim params are LOCKED; any later edit that touches the
board boxes or the boot material must re-run the things loop AND read cloth in the same log.

## Next step (session 121) - finish T15q
1. **Verify the board change**: `DBG_TAG=t15q node scripts/dbg-film.mjs check` (~3.5 min) ->
   `python3 scripts/things-groups.py out/dbg-mix-board-t15q.json` (things must stay <=12 rows,
   no board row back; it is at 11 of 12 now) and a full `node tools/film.mjs check` (deck must
   PASS; size/ground/boots/steady/slope/side/place must not regress; the 9 remaining external
   fails stay: extra, map, backdrop, forest, alike, sharp, furrow, spruce, colour).
2. **Type the three front fixes** (exact keys; all derived from scripts/probe-t15q.mjs output of
   session 120 - re-probe after typing to confirm):
   - **s06.js place.bauble** track -> `[[135,[-0.3,0,-4.85]],[156,[-0.3,0,-4.85]],[160,[0.9,0,-5.1]],
     [162,[1.25,0,-4.9]],[166,[2.6,0,-4.6]]]`. Why: at 160 the bauble (body z -4.75, body box
     b[326,463,516,755]) must be BEHIND the rider (z -5.1) and peek picture-right (screen centre
     ~535 vs body right edge 516, like the original); at 162 it is in FRONT in z (body z -5.21) so
     it must be laterally clear (body right edge 531; x 1.25 -> box left ~567); 158 stays behind
     (z -4.98 vs body -4.79); 164+ off-screen right. Keys 135/156 unchanged: the 135/138/144/150
     bauble boxes (place/size/shape/things) and the between midpoint 147 are untouched; 156/162
     are `covered` in keys.json so extra skips them; between midpoints 153/159/165 compare no
     bauble (no bauble box at 156/162/169).
   - **s10.js place.bell** track: keep 273/282/291 keys as they are; insert
     `[294,[-0.25,0.25,-0.6]],[298,[-0.2,0.15,-0.7]]` before the 300 key (keep 300 and the rest).
     Why: at 294/296/298 the bell must be BEHIND the rider (rider z -0.2/0.0/-0.6; bell boxes today
     294 b[285,466,508,733] over body b[337,514,495,694] = the 66%) - behind in z the screen
     overlap does not matter and the bell peeks LEFT of the rider like the original (centres ~295/
     384/485 vs body left edges 337/343/326); between midpoint 296 (pair 291-300 compares the
     bell) stays ~7% (line centre 476.6, no new flag); the 298->300 leg pops the bell forward-right
     as it exits (at 299 its box ~480-698 clears the body ~328-482 by 2 px - verified). The
     alternative (lateral-only, bell x -0.40/-0.75) costs a between flag at 296 (~19%) - do not
     use it.
   - **s15.js place.banner2027** track -> `[[488,[-0.29,0,23.6]],[513,[-0.29,0,23.6]],
     [514,[-0.29,0,22.95]],[515,[-0.29,0,23.35]],[516,[-0.29,0,23.6]],[525,[-0.29,0,23.6]]]`.
     Why: camera z ~28.6 looks along -z, so NEARER = larger z; at 514 the rider z 23.34 must be in
     FRONT of the cloth (22.95). The banner box shrinks ~11% (depth 5.64 vs 4.99) and stays behind
     the rider (body b[474,437,713,780], head b[537,437,699,589]); at 516 (sampled) the banner is
     back at 23.6 and its box b[1,409,574,543] clears the rider vertically anyway. Between
     midpoints: (513,516)->515 compares board/body/head only (banner not boxed at 513);
     (516,522)->519 compares the banner and both keys are 23.6 (stationary as before);
     (510,513)->512 compares no banner. Place/size/shape at 516/522/525 unchanged; extra skips
     510/513 (covered).
   Then: full check (front must PASS with 0 misses; deck PASS; nothing else worse), the done-when
   sheets `compare S06 S10 S14 S15 --zoom rider` looked at, plus stills f160 f294 f296 f514 to
   see the three fixes read like the original (bauble behind-right, bell behind-left, banner not
   over the rider).
3. Tick T15q [x] only if check passes deck AND front with no line worse.

## Known residual (accepted, log if chased)
- goggles 3/14 = budget, at the edge: 134 off 0.19, 357 h0.67+o0.23, 471 h1.38; 9 and 126 pass by
  <=1 px - deterministic, do NOT perturb the rim params. The boot fill is ALSO at a measured edge
  (things dark cluster o 2745 vs 2016 boundary; cloth boots unflagged but only just under 13) - do
  not perturb fillT/fillCol casually; if a later task must move them, re-run the things loop AND
  cloth in the same log.
- face 10/85 residual: 78/120/126/134, 102, 144/150, 264/357/360. rider 0 misses. seen 7/259.
  S02 head-turn 32/39/49 (T05c/T19). S05 upright pose (T19). S15 517-525 furrow (T16+T21).
- **S05 120-134 renders with the head tilted back and the legs swung up over the chest in the
  current env** (the state the checks see) - T19/T09 owns it; do NOT "fix" it inside a gates task.
- S10 333/339 read back-on vs the original's face (accepted T10/T20 residual), S10 339-347 board
  underside, S10 353 half size, S12 393/399 torso float accepted.
- External failing gates (NOT closed yet): extra (T15q-adjacent, 17 rows - NOT mine to fix),
  map/sharp/furrow->T15r/T16, backdrop->T15n, forest/spruce->T15s, alike->T15t, colour->T05c/T19-21.
  bell 327/333 "not in the picture" pre-existing (place/between pass anyway).
- things lacks at 11 of the cap 12 (no board rows): body #804f53 (15 vs 7), banner2026 #a45254
  (13 vs 28), snowman #7c364f (2 vs 16), bauble #577549 (3 vs 16) + #612d3d (3 vs 9) + extras
  #a67b3d 5% / #341b08 8% / #779347 11%, stocking #883a59 (3 vs 26), beanie #570017 (12 vs 37),
  house #9a8b97 (16 vs 35). Headroom is 1 row.
- S06 bauble at 162/164 reads further picture-right than the original (b[628..831] vs the
  original's ~500-660 at 162) - pre-existing, no gate (covered at 162), left alone.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **things loop (the arbiter for any board/rider-side edit):** `DBG_TAG=<tag> node scripts/dbg-film.mjs check`
   (~3.5 min, renders its own stills, writes out/dbg-mix-{board,body}-<tag>.json) ->
   `python3 scripts/things-groups.py out/dbg-mix-board-<tag>.json` (faithful groups()/share()
   replica: kept clusters, lack/extra verdicts) -> `python3 scripts/dbg-margin.py <dump...>`
   (exact o/r counts + centroid + boundary sensitivity; its dark-cluster heuristic is
   L/2<15 & b<-25 - a mid-Lab fix cloud will NOT match it, use the inline snippet) ->
   **o-density map**: count original samples within 13 Lab of a candidate centroid
   (`np.count_nonzero(np.linalg.norm(OA - c) < 13)`) to predict o BEFORE a run ->
   `python3 scripts/dbg-diff.py <dumpA> <dumpB>`. scripts/things-gate.py's PIL resampling is NOT
   faithful - discard.
1. **Front/occlusion geometry:** scripts/probe-t15q.mjs (screen bboxes + world pos of any object
   per frame). **deck:** inline eval of the DECK replica (bands at 0-0.4 / 0.78-0.88 / 0.93-1.0 of
   the half length in board-local space; angle = atan2 of band-mean y over band-mean |x|).
   Goggles/lens/face: scripts/probe-t15p.mjs + scripts/score-goggles.py / score-face.mjs;
   scripts/search-goggles.mjs.
2. **Pixel work:** `node tools/film.mjs still <frames> --samples 4` writes shots/still/NNNN.jpg
   (FOUR-digit, 720x1280 PORTRAIT); baseline reference stills in out/still-base (af645b7 capybara);
   scripts/diff-board2.py = board-box pixel diff. reference/frames are THREE-digit; still/compare/
   strip frame args need the `f` prefix. Original frames can be READ for comparison (never shipped).
3. Board-box colour forensics: crop keys.json boxes['board'] (+margin) from reference/frames/NNN.jpg
   and shots/still/NNNN.jpg side by side; dark-indigo mask = Lab L<35, b<-20, B>R.
4. `check` opens its player page at the END of the run: never edit src/ while a check runs; never
   two film.mjs commands in parallel. In-page eval CANNOT fetch /reference/* (403 stolen-guard).
5. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().
6. In-page capture gotchas (s115): parked camera projects EVERY frame through the last seek's
   camera; `matrixWorld.elements` is a LIVE array (slice it); head-box near-plane test is
   `camera-space z <= -cam.near`.
7. **Gate semantics that decide occlusion fixes** (verified s120 by reading tools/film.mjs):
   places()/size/shape use key.boxes only (covered skipped); extra skips covered and scans KEY
   frames only; between compares a name only if boxed at BOTH keys of the pair, at
   round((a+b)/2); SEEN (seen+front) samples every 2nd frame 0..516 and the front attribution is
   per-thing hidden-share > 0.04; remake boxes are PROJECTED GEOMETRY bboxes (occlusion does not
   shrink them). Camera looks along -z: "in front of" = LARGER z.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour can bloom; (b) the surface
behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels need an
emissive drive. withLabel sizes the halo from geometry. boundingBox SETS the material colour to the
`unlit` argument at every unlit frame and RE-PARENTS the mesh - re-add it under its parent after.

## Measured numbers
- s120 deck replica on the new rock: [28, 0.096]. Old rock measured 47 deg / 0.13 (s119 log).
- s119 final check (= src before the deck edit): things 11/12 PASS (no board rows); cloth PASS;
  black PASS 3/117; goggles PASS 3/14; lens PASS; build/rider/skin/face/hands/chest/stance/steady/
  legs/posture/place/between/size ALL PASS; fails = front, extra, deck, map, backdrop, forest,
  alike, sharp, furrow, spruce, colour (11).
- s120 probe (front geometry, world z matters): S06 160 bauble w[0.59,0,-4.77] b[365,556,563,809]
  vs body w[0.47,0.13,-4.75] b[326,463,516,755]; 162 bauble w[1.42,0,-4.7] b[628,583,831,839] vs
  body b[331,454,531,761]; 158 bauble w[-0.05,0,-4.83] (behind body -4.79). S10 294 bell w[0.17,
  0.25,1.57] b[285,466,508,733] vs body b[337,514,495,694] z -0.2; 296 bell w[0.18,0.18,1.3]
  b[444,481,662,738] vs body b[343,497,489,692] z 0.0; 300 bell b[634,495,847,741] clear. S15 514
  banner2027 w[-0.29,0,23.6] b[14,408,663,559] vs body b[474,437,713,780] z 23.34, head z 23.39
  (banner NEARER = in front = the miss); 516 banner b[1,409,574,543] clears body b[482,619,679,853].
- Board-box dark clusters (fixe dump): [13.196 17.743 -35.144] n 5095 o 2745 (8.17%);
  [21.954 6.486 -16.358] o 6098; [39.716 3.065 -0.213] o 6734. Boundary: extra iff rounded o% <
  0.4 * rounded r% (at r15 -> o >= 2016; at r27 -> o >= 3628).
- Original board-box sample density (o within 13 of a centroid): [19.2 6.5 -14.5] 6121 |
  [17 10 -22] 5319 | [15 13 -27] 4709 | [13.2 13.6 -30.3] 4009 | [18.3 17.9 -36.0] 2373 |
  [10.5 19.8 -38.6] 1845 | [11.8 21.8 -40.1] 1465.
- Boot material Labs: albedo #1d2d53 (L 19.1 a 7.0 b -25.2); cloth target #314373 (29.2, 8.4,
  -29.9); fillCol #3a3f5e (27.5, 6.5, -19.1); renders: fixe #4b5081 (unflagged). Boot fill
  (LOCKED, s119): fillT 0.045 + fillCol #3a3f5e.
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
- **front gate**: a thing in front of the rider where the original has nothing <=1 of 259;
  ALLOW windows (original has a thing in front): gift 50-76, snowman 88-104, bauble 134-156,
  stocking 183-239, bell 260-281, wreath 312-331, beanie 360-402, house 424-453, banner2026 0-20.
- **snow/grain gate**: crop (20,1000)-(700,1240) 1:1, stddev of luma minus 8x box-blur, median,
  wanted x0.4-2.5.
- **trees gate**: per-shot median dark% (Lab L<42 above horizon) >= 0.5*original on >=11/13 shots.
- **size** sqrt(area ratio) in [0.75,1.33] on >=90%; **place** centre dist/1280 %, median <=2.5, p90
  <=6, <=3 >10%; **between** midpoints <=9% frame height, <=9/313; **shape** w/h x0.69-1.45, <=2/133.
- **things** per-thing colour clusters over key frames outside S16/S17, <=12 total; mixAdd samples
  the middle 80% of each box at 20x20 from the original image in the ORIGINAL box and the remake
  image in the REMAKE box (Chrome canvas resampling - PIL replicas differ!); 5 clusters kept >=12%;
  lack = remake share < 0.5 x original share; EXTRA = remake cluster whose ROUNDED original share
  < 0.4 x ROUNDED remake share; tol 13 on Lab [L/2,a,b]. The board remake board-box samples come
  from the 84 key frames listed in scripts/diff-board2.py's filter.
- **build gate**: [0] median [1.05,1.3] (1.149 const); [1] p90=sorted[465] in [0.6,0.85] over all
  frames; [2] median [0.24,0.42] (0.33); [3] within 5% of median but 5 (1.000).
- **rider gate**: head box area sqrt in [0.75,1.33] at 85 uncut key frames (4 misses).
- **lens gate**: rim verts' max signed distance outside head screen hull, hull widths, 14 side
  views (limit 0.07, 2 misses).
- **cloth gate**: jacket/trousers/boots Lab-median <=13 at 18 frames; render ~x1.4-1.7 above albedo.
- **goggles gate**: rim box vs keys.json, centre/width/height in head-box widths; 3 misses of 14.
- **posture gate**: headOver with BOARD box second point; |ours-orig| <=0.4 head sizes on >=85%/67.
- **skin gate**: medians of hood/face/cheek/muzzle/T over face-near key frames (SPOTS at head-box
  relative [.04,-.53],[.04,-.27],[-.2,0],[-.09,.1],[0,.13] from the face anchor), <=12 Lab.
  CHECK is the arbiter; the in-page skin probe's Lab is UNRELIABLE.
- **face gate**: T within 0.2 of head box (x,y) and tilt within 20 deg on >=85% of 85 frames; T is
  head-box RELATIVE so head-box size/depth changes shift it.
- **chest** 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck** reach()[3] within 12% of
  median all but 5 (0.4640 const at LEG_LEN>=0.31); **legs** <=5/517; **stance** <=26/517 crossed.
- **deck gate**: board tip bend <=38 deg, rise 0.06-0.135 of length (original ~28/0.10).
- **compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z + scaleRoot.
- **FPS = 30**.
- **shade fill (src/shadefill.js)**: full-shade luminance IS fillT (k = ft/lum, emissive luminance
  = ft); the albedo cut cancels the fill on the lit side by construction; the emissive is
  ft/(lumAlbedo*4) of the LIT luminance, so its HUE drags the lit render toward the fill colour -
  keep fillT <= ~0.05 and fillCol hues near the lit render's hue for gated materials. ACES toe:
  below ~Y 0.02 the rendered Lab chroma is EXAGGERATED - lifting luminance out of the toe converges
  a/b toward the true emissive hue. Boot fill (LOCKED, s119): fillT 0.045 + fillCol #3a3f5e.

## Gotchas (carry forward every one that still applies)
- **T15q s120 (NEW)**: the board rock change is applied but ONLY the deck replica verified - run
  the things loop + full check before ticking T15q. The three front tracks are designed, not typed;
  type them exactly as specified under Next step 2 (every alternative considered is logged there).
  Camera looks along -z: "in front" = larger z. Remake boxes are projected geometry bboxes (an
  occluded thing still has a full box), so lateral clearance must be computed on silhouette boxes.
- **T15p s119**: the things board-extra is FIXED but both gates sit at measured edges - the boot
  fillT/fillCol pair and the rim params are LOCKED; any later edit that touches the board boxes or
  the boot material must re-run the things loop AND cloth in the same log. The o-density map
  predicts a centroid's o BEFORE a run. `things` has 1 row of headroom (11 of 12).
- **T15p s118**: `things` is at/near its cap - check it after every rider-side edit. The body
  #804f53 lack row (15 vs 7) is knife-edge. Never edit tools/film.mjs or the gate; scripts/dbg-film.mjs
  is a COPY (the dump lives at ~line 490).
- **T15p s117**: baseline reference is out/still-base (af645b7 capybara, current env); /tmp/still-old
  and /tmp/things-boxes.json (s116) are STALE - discarded.
- **T15p s116**: the goggles rim params are locked unless a things fix forces a re-choice. The
  calibrated search is conservative (predicted misses CONTAIN real misses).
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
  The banner posts are `extras[name]`, positioned from the place track and scaled s*srv (main.js).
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
- **T15q half done** (deck verified, front designed): see Next step. Everything else open is
  external and owned: extra (17 rows, pre-existing), map/sharp/furrow -> T15r/T16, backdrop ->
  T15n, forest/spruce -> T15s, alike -> T15t, colour -> T05c (waits on T19/T20/T21).
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12 393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.