# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 121: **T15q DONE and ticked [x].** `deck` and `front` both PASS, nothing regressed, only the 9
external fails remain. Committed 534090d (front tracks) on top of df1df44 (external tasks.md face-T
correction) and 9c81bb6 (deck).

- **deck** (s120 rocker, verified s121): board tip bend 28 deg, rise 0.10 of length (limit <=38 /
  0.06-0.135). The things loop ran clean (no board rows; 11 of 12 kept) and the full check confirms deck
  PASS with size/slope/side/ground/steady/place/boots all unchanged.
- **front** (typed s121): the three place-track fixes are IN and the gate reads "nothing stands in front
  of the rider where the original has nothing there" (0 misses, limit 1):
  - s06 bauble -> `[[135,[-0.3,0,-4.85]],[156,[-0.3,0,-4.85]],[160,[0.9,0,-5.1]],[162,[1.25,0,-4.9]],
    [166,[2.6,0,-4.6]]]` (behind-right at 160, laterally clear at 162, off-screen 164+).
  - s10 bell -> insert `[293,[-0.2,0.27,-0.55]],[294,[-0.25,0.25,-0.6]],[298,[-0.2,0.15,-0.7]]` before
    the 300 key (behind-left 293-298). The 293 key was ADDED this session (not in the s120 design): with
    only 291->294 the sampled frame 292 still had the bell IN FRONT over the rider (16 px sliver); 293
    clears it (5 px, behind at 293) without moving any verified value. See decisions.md.
  - s15 banner2027 -> `[[488,[-0.29,0,23.6]],[513,[-0.29,0,23.6]],[514,[-0.29,0,22.95]],
    [515,[-0.29,0,23.35]],[516,[-0.29,0,23.6]],[525,[-0.29,0,23.6]]]` (rider in front of the cloth at 514).
- Done-when sheets `compare S06 S10 S14 S15 --zoom rider` and stills f160/f294/f296/f514 all LOOKED AT:
  bauble behind-right, bell behind-left, banner behind rider all read like the original.
- Full check log: out/check-t15q-s121-front.log (9 fails = extra, map, backdrop, forest, alike, sharp,
  furrow, spruce, colour - all external). Board-verify log: out/check-t15q-s121-board.log (10 fails =
  the 9 + front before typing).

## Root cause (RESOLVED - keep as history, do not re-litigate)
The things board-extra row was a knife-edge on the rounded original share of the remake's dark-indigo
board-box cluster vs 0.4x the rounded remake share. Fixed in s119 by boot fillT 0.045 + fillCol
"#3a3f5e". Both gates sit at measured edges: the boot fill pair and the goggles rim params are LOCKED;
any later edit that touches the board boxes or the boot material must re-run the things loop AND cloth
in the same log. The deck rocker change (s120) did NOT disturb them (things 11/12, cloth PASS s121).

## Next step (session 122)
Pick per the loop rule (first `[ ]` whose deps are `[x]`; no `[~]` remain). T05c is BLOCKED (waits on
T19/T20/T21). Candidates in file order: **T15u** (new, small: bell snow mound + nose-T groove), then
T15s / T15r / T15t / T15n (the external failing gates). Do NOT start T05c (blocked).
- If T15u: flatten the white dome under the bell in S09/S10 (the windowed rise that seats it) toward
  flat snow while keeping the bell seated on the snow line, AND re-form the nose T from a raised
  dark-red tube into a shallow groove pressed into the muzzle (floor a little darker than the muzzle;
  KEEP the size 0.19 hw x 0.24, stroke 0.055 - the external correction says the size is right). Re-run
  face/skin/boots/things/place after (the T change can move the face gate's T anchor).
- The external fails are owned elsewhere: extra (pre-existing, 17 rows), map/sharp/furrow -> T15r/T16,
  backdrop -> T15n, forest/spruce -> T15s, alike -> T15t, colour -> T05c (waits T19/T20/T21).

## Known residual (accepted, log if chased)
- goggles 3/14 = budget, at the edge: 134 off 0.19, 357 h0.67+o0.23, 471 h1.38; 9 and 126 pass by
  <=1 px - deterministic, do NOT perturb the rim params. The boot fill is ALSO at a measured edge
  (things dark cluster o 2745 vs 2016 boundary; cloth boots unflagged but only just under 13) - do not
  perturb fillT/fillCol casually; if a later task must move them, re-run the things loop AND cloth.
- face 10/85 residual: 78/120/126/134, 102, 144/150, 264/357/360. rider 0 misses. seen 7/259.
  S02 head-turn 32/39/49 (T05c/T19). S05 upright pose (T19). S15 517-525 furrow (T16+T21).
- **S05 120-134 renders with the head tilted back and the legs swung up over the chest in the current
  env** (the state the checks see) - T19/T09 owns it; do NOT "fix" it inside a gates task.
- S10 333/339 read back-on vs the original's face (accepted T10/T20 residual), S10 339-347 board
  underside, S10 353 half size, S12 393/399 torso float accepted.
- S06 bauble at 162/164 reads further picture-right than the original (pre-existing, covered at 162,
  no gate). The white snow mound under the bell (S09/S10) is a T15u item, not gated.
- bell 327/333 "not in the picture" pre-existing (place/between pass anyway).
- things lacks at 11 of the cap 12 (no board rows): body #804f53 (15 vs 7), banner2026 #a45254
  (13 vs 28), snowman #7c364f (2 vs 16), bauble #577549 (3 vs 16) + #612d3d (3 vs 9) + extras
  #3c4735 12% / #7e9644 9% / #97673d 8%, stocking #883a59 (3 vs 26), beanie #570017 (12 vs 37),
  house #9a8b97 (16 vs 35). Headroom is 1 row.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **things loop (the arbiter for any board/rider-side edit):** `DBG_TAG=<tag> node scripts/dbg-film.mjs
   check` (~3.5 min) -> `python3 scripts/things-groups.py out/dbg-mix-board-<tag>.json` (faithful
   groups()/share() replica) -> `python3 scripts/dbg-margin.py <dump...>` -> o-density map
   (`np.count_nonzero(np.linalg.norm(OA - c) < 13)`) -> `python3 scripts/dbg-diff.py <dumpA> <dumpB>`.
1. **Front/occlusion geometry:** scripts/probe-t15q.mjs (screen bboxes + world pos of any object per
   frame; args `frames` `names`). **deck:** inline eval of the DECK replica. Goggles/lens/face:
   scripts/probe-t15p.mjs + scripts/score-goggles.py / score-face.mjs; scripts/search-goggles.mjs.
2. **Pixel work:** `node tools/film.mjs still <frames> --samples 4` writes shots/still/NNNN.jpg
   (FOUR-digit, 720x1280 PORTRAIT); baseline reference stills in out/still-base; scripts/diff-board2.py.
3. Board-box colour forensics: crop keys.json boxes['board'] from reference/frames and shots/still side
   by side; dark-indigo mask = Lab L<35, b<-20, B>R.
4. `check` opens its player page at the END of the run: never edit src/ while a check runs; never two
   film.mjs commands in parallel. In-page eval CANNOT fetch /reference/* (403 stolen-guard).
5. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().
6. In-page capture gotchas (s115): parked camera projects EVERY frame through the last seek's camera;
   `matrixWorld.elements` is a LIVE array (slice it); head-box near-plane test is camera-space
   z <= -cam.near.
7. **Gate semantics that decide occlusion fixes** (verified s120/s121 by reading tools/film.mjs):
   places()/size/shape use key.boxes only (covered skipped); extra skips covered and scans KEY frames
   only; between compares a name only if boxed at BOTH keys of the pair, at round((a+b)/2) - the pairs
   are the ORIGINAL key frames, so inserting REMAKE track keys does NOT create new between pairs; SEEN
   (seen+front) samples every 2nd frame 0..516 and front attribution is per-thing hidden-share > 0.04
   where hidden-share is actual depth-tested pixel occlusion of the rider (not box overlap); remake
   boxes are PROJECTED GEOMETRY bboxes (occlusion does not shrink them). Camera looks along -z:
   "in front of" = LARGER z. A thing BEHIND the rider in z cannot hide him no matter the screen overlap.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour can bloom; (b) the surface
behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels need an
emissive drive. withLabel sizes the halo from geometry. boundingBox SETS the material colour to the
`unlit` argument at every unlit frame and RE-PARENTS the mesh - re-add it under its parent after.

## Measured numbers
- s121 front probe (after typing): S06 160 bauble w[0.9,0,-5.1] b[457,556,645,797] behind body z
  -4.76; 162 bauble w[1.25,0,-4.9] b[568,583,763,832] vs body right edge 531 (clear); 292 bell
  w[0.01,0.29,0.65] b[137,465,330,696] (5 px sliver), 293 bell z -0.55 behind, 294 bell w[-0.25,0.25,
  -0.6] behind body -0.21; 514 banner w[-0.29,0,22.95] behind rider 23.34, 516 banner z 23.6 clears
  the rider vertically (b[1,409,574,543] vs body y 619+).
- s121 full check: front PASS 0 misses; deck PASS 28/0.10; seen 7/259; between 6/313; place p50 1.1;
  size 98%; things 11/12; colour 11.7/22.4 (pre-existing fail); 9 external fails.
- Board-box dark clusters (fixe dump): [13.196 17.743 -35.144] n 5095 o 2745 (8.17%); boundary: extra
  iff rounded o% < 0.4 * rounded r% (at r15 -> o >= 2016).
- Boot material Labs: albedo #1d2d53; cloth target #314373; fillCol #3a3f5e; renders fixe #4b5081.
  Boot fill (LOCKED, s119): fillT 0.045 + fillCol #3a3f5e.
- Goggles gate at T1: 134/357/471 MISS (budget 3). Bands: wide [0.833,1.2], high [0.769,1.3],
  centre <=0.12 hw.
- Snow gate x1.38-1.40. Lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234,
  bell 284-302, wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463.
  Shot ranges: S01 0-31 S02 32-49 S03 50-77 S04 78-119 S05 120-134 S06 135-169 S07 170-211 S08
  212-239 S09 240-272 S10 273-360 S11 361-392 S12 393-454 S13 455-463 S14 464-487 S15 488-525 S16
  526-554 S17 555-674.

## Rubric scores
Not reviewed since session 104 (T15f/T15q are gates tasks; rubric scored in T18-T22).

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
- **things** per-thing colour clusters over key frames outside S16/S17, <=12 total; mixAdd samples the
  middle 80% of each box at 20x20 from the original image in the ORIGINAL box and the remake image in
  the REMAKE box (Chrome canvas resampling - PIL replicas differ!); 5 clusters kept >=12%; lack =
  remake share < 0.5 x original share; EXTRA = remake cluster whose ROUNDED original share < 0.4 x
  ROUNDED remake share; tol 13 on Lab [L/2,a,b].
- **build gate**: [0] median [1.05,1.3] (1.149 const); [1] p90=sorted[465] in [0.6,0.85]; [2] median
  [0.24,0.42] (0.33); [3] within 5% of median but 5 (1.000).
- **rider gate**: head box area sqrt in [0.75,1.33] at 85 uncut key frames (4 misses).
- **lens gate**: rim verts' max signed distance outside head screen hull, hull widths, 14 side views
  (limit 0.07, 2 misses).
- **cloth gate**: jacket/trousers/boots Lab-median <=13 at 18 frames; render ~x1.4-1.7 above albedo.
- **goggles gate**: rim box vs keys.json, centre/width/height in head-box widths; 3 misses of 14.
- **posture gate**: headOver with BOARD box second point; |ours-orig| <=0.4 head sizes on >=85%/67.
- **skin gate**: medians of hood/face/cheek/muzzle/T over face-near key frames, <=12 Lab. CHECK is the
  arbiter; the in-page skin probe's Lab is UNRELIABLE.
- **face gate**: T within 0.2 of head box (x,y) and tilt within 20 deg on >=85% of 85 frames; T is
  head-box RELATIVE so head-box size/depth changes shift it.
- **chest** 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck** reach()[3] within 12% of
  median all but 5; **legs** <=5/517; **stance** <=26/517 crossed.
- **deck gate**: board tip bend <=38 deg, rise 0.06-0.135 of length (original ~28/0.10).
- **compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z + scaleRoot.
- **FPS = 30**.
- **shade fill (src/shadefill.js)**: full-shade luminance IS fillT; keep fillT <= ~0.05 and fillCol
  hues near the lit render's hue for gated materials. ACES toe exaggerates chroma below Y 0.02.

## Gotchas (carry forward every one that still applies)
- **T15q s121 (NEW)**: the front tracks are typed and the gate passes; the 293 bell key is deliberate
  (clears the sampled frame 292) - do not remove it without re-probing 292. Camera looks along -z:
  "in front" = larger z; a thing BEHIND in z cannot hide the rider. The bell snow mound and nose-T
  groove are T15u, not gated.
- **T15p s119**: the things board-extra is FIXED but both gates sit at measured edges - the boot
  fillT/fillCol pair and the rim params are LOCKED; any later edit that touches the board boxes or
  the boot material must re-run the things loop AND cloth in the same log. The o-density map predicts
  a centroid's o BEFORE a run. `things` has 1 row of headroom (11 of 12).
- **T15p s118**: `things` is at/near its cap - check it after every rider-side edit. The body #804f53
  lack row (15 vs 7) is knife-edge. Never edit tools/film.mjs or the gate; scripts/dbg-film.mjs is a
  COPY (the dump lives at ~line 490).
- **T15p s116**: the goggles rim params are locked unless a things fix forces a re-choice.
- **T15p s114**: face+skin resolved by moving T + faceMark + MUZZLE down together 0.03. The `face`
  probe + score-face.mjs are VALIDATED.
- **T15p s111/s110**: build [1] p90=sorted[465]; headLift channel (do NOT revert); head screen place =
  Xh projection (a LEG_LEN change does NOT move it but DOES move head DEPTH - watch face/skin).
- **T15p s108**: hem marker (body.userData.hem) is the gate reference - do NOT move it. The build
  channel scales rider.root; unifyRider sW reads rider.root.scale.x; boot scale on an INNER group.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **aimHands runs after the second bridgeLegs and before the ground trick.**
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import/load
  reference/.
- **The 554->555 join is seamless by typed equality**: s16/s17 scaleRoot + clothY + focus 24 equal.
- **Banner trim/studs/digits are CHILDREN of the cloth**; glyph fill = textCanvas `fill` (0.75). The
  banner posts are `extras[name]`, positioned from the place track and scaled s*srv (main.js).
- **S06 144/150 head keys are deliberate pre-solve**; restore after any full head re-type.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **Head keys change the rider SILHOUETTE**: after ANY head reshape, watch things and place.
- Per-material fill override (fillT/noCut/fillCol) is surgical; a GLOBAL sky/hemi raise was rejected.
- **THREE.Color is linear; canvas pixels are sRGB.** After any global light change re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin**
  (EXCEPTION: a LEG_LEN change does NOT move the head's screen place but DOES move its depth).
- **The stance sign trap**: stance' = folded(boardYaw - bt). fitLock in src/shots is OFFLINE-ONLY.
- Start Chrome only through `tools/film.mjs`; NEVER two in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert().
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
- **T15q CLOSED.** All open tasks are external/polish: T15u (bell mound + nose-T groove, new), T15s
  (forest/spruce), T15r (map/sharp/furrow), T15t (alike), T15n (backdrop), T05c (colour, BLOCKED on
  T19/T20/T21), T17-T22 (music, review, final).
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12 393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.