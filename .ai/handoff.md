# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 122: **T15u DONE and ticked [x].** Committed after 534090d (s121 front tracks). Both T15u
items landed and the full check (out/check-t15u-s122.log) shows the SAME 9 external fails as
baseline (extra, map, backdrop, forest, alike, sharp, furrow, spruce, colour) with several lines
IMPROVED: place p90 2.7->2.6 (p50 1.1, 2 misses = bell 327/333 out of picture), seen 7->6,
things 11->10 rows, colour worst 25.4->22.5 (mean 11.7 pre-existing), backdrop 121->116,
rider 4->1 miss (126 S05 x0.71). face 10/85, skin, boots, things, place, front, deck all PASS,
errors none, player 60.

- **Bell seating (S09/S10 close bell):** each close key now STANDS on the flat snow. The old
  windowed mounds were plugs for a depth choice: the remake bell sat at ~5.4 m raised to y 0.31
  while the original's rim projects ~120 px higher than the snow plane at that depth. Fix: move
  each key DEEPER to the depth where the snow plane projects at the OLD rim screen place
  (scripts/probe-t15u-bell.mjs solves it; camera replica validated to the pixel against an in-page
  eval), and add a per-key `scale: { bell: trackLinear(...) }` = D'/D (mod.scale already accepts a
  time function) so the screen size and boxes do not move (compare prints bell 0% off). Typed
  positions: s09 [240,[2.4,0,-1.6]], [258,[2.49,0,-0.89]], [264,[3.38,0,2.02]], [272,[2.15,0,-0.04]],
  scales 1.098/1.06/1.027/1.051; s10 [273,[-0.01,0,-0.75]], [282,[-0.05,0,-1.1]], [291,[-0.03,0,-1.2]],
  [293,[-0.4,0,-3.92]], [294,[-0.37,0,-3.64]], [298,[-0.07,0,-2.3]], [300,[0.39,0,0.16]], scales
  1.508/1.525/1.492/1.401/1.36/1.188/1.118/1 (at 315). The mounds (s09 hill f[240,258], s10 hills
  f[273,295] and f[296,304]) are DELETED. The far bell's windowed rises (s10 347-360) STAY - the
  original's far bell sits on a rise at that depth (T12 accepted residual).
- **Nose T groove:** the raised dark-red capsules are GONE. The muzzle sphere (now 36x28, normals
  recomputed) is displaced 10 mm in along its radial over the T footprint (rbox SDF of bar
  (0,-0.03,0.041,0.011) + stem (0,-0.075,0.011,0.046) in head-local, 6 mm rounded falloff) with
  wall AO (vertex colour x 0.6 inside). The floor is a curvature-following SHELL: SphereGeometry
  0.0915, 72x56, non-indexed, triangles kept where the head-local SDF d < 0.005, same pear taper,
  same scale (0.895,1,0.6) + position (0,-0.08,0.15), carveMat #38161c with fillT 0.018.
- Done-when looked at: compare S10 --zoom rider sheets 1/2/5, stills f125 (face crop), f264, f276,
  f282, f291, f300 - flat snow under the bell at 273/282/291/300, grooved T on the face.

## Root cause (RESOLVED - keep as history, do not re-litigate)
The things board-extra row was a knife-edge on the rounded original share of the remake's dark-indigo
board-box cluster vs 0.4x the rounded remake share. Fixed in s119 by boot fillT 0.045 + fillCol
"#3a3f5e". Both gates sit at measured edges: the boot fill pair and the goggles rim params are LOCKED;
any later edit that touches the board boxes or the boot material must re-run the things loop AND cloth
in the same log. The deck rocker change (s120) and the T15u bell/T changes (s122) did NOT disturb them
(things 10 rows, cloth PASS s122).

## Next step (session 123)
Pick per the loop rule (first `[ ]` whose deps are `[x]`; no `[~]` remain). T05c is BLOCKED (waits on
T19/T20/T21). Candidates in file order: **T15s** (spruces second pass: forest/spruce gates - maps in
out/check.json under "forest"; never squeeze a tree, sx 0.5-0.66 makes pillars), then T15r (map/
sharp/furrow), T15t (alike), T15n (backdrop). Do NOT start T05c (blocked).
- The T15u work is CLOSED: bell seated, groove in. If a later task touches the bell place/scale or
  the head, re-run place/size/things/face/skin (the bell boxes are screen-anchored by the scale
  track - any place edit breaks the seating).

## Known residual (accepted, log if chased)
- goggles 3/14 = budget, at the edge: 134 off 0.19, 357 h0.67+o0.23, 471 h1.38; do NOT perturb the
  rim params. The boot fill is ALSO at a measured edge - do not perturb fillT/fillCol casually; if a
  later task must move them, re-run the things loop AND cloth.
- face 10/85 residual: 78/102/120/126/134, 144/150, 264, 357, 360. seen 6/259. rider 1/85 (126).
  S02 head-turn 32/39/49 (T05c/T19). S05 upright pose (T19). S15 517-525 furrow (T16+T21).
- **S05 120-134 renders with the head tilted back and the legs swung up over the chest in the current
  env** (the state the checks see) - T19/T09 owns it; do NOT "fix" it inside a gates task.
- S10 333/339 read back-on vs the original's face (accepted T10/T20 residual), S10 339-347 board
  underside, S10 353 half size, S12 393/399 torso float accepted. bell 327/333 "not in the picture"
  pre-existing (place/between pass anyway). S06 bauble at 162/164 reads further picture-right than
  the original (pre-existing, covered at 162, no gate).
- The nose-T groove is subtle at film scale (head 100-280 px); the f125 crop shows flat-ish dark
  floor with crisp-ish edges - accepted (reference groove reads similarly dark; do not re-open
  unless a rubric task asks).
- things lacks at 10 of the cap 12 (no board rows): body #804f53 (7 vs 15), banner2026 #a45254
  (13 vs 28), snowman #7c364f (2 vs 16), bauble #577549 (3 vs 16) + #612d3d (3 vs 9) + extras
  #3e4836 12% / #789347 11%, stocking #883a59 (3 vs 26), beanie #570017 (11 vs 37), house #9a8b97
  (16 vs 35). Headroom is 2 rows.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **things loop (the arbiter for any board/rider-side edit):** `DBG_TAG=<tag> node scripts/dbg-film.mjs
   check` (~3.5 min) -> `python3 scripts/things-groups.py out/dbg-mix-board-<tag>.json` ->
   `python3 scripts/dbg-margin.py <dump...>` -> o-density map -> `python3 scripts/dbg-diff.py`.
1. **Screen boxes / world pos:** scripts/probe-t15q.mjs (args `frames` `names`). **Bell seating:**
   scripts/probe-t15u-bell.mjs (solves snow point per key + D'/D scale; camera replica validated).
2. **Pixel work:** `node tools/film.mjs still f264 f282 --samples 4` writes shots/still/NNNN.jpg
   (FOUR-digit, 720x1280 PORTRAIT); baseline reference stills in out/still-base.
3. `check` opens its player page at the END of the run: never edit src/ while a check runs; never two
   film.mjs commands in parallel. In-page eval CANNOT fetch /reference/* (403 stolen-guard).
4. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().
5. In-page capture gotchas (s115): parked camera projects EVERY frame through the last seek's camera;
   `matrixWorld.elements` is a LIVE array (slice it); head-box near-plane test is camera-space
   z <= -cam.near.
6. **Gate semantics that decide occlusion/placement fixes** (verified s120-s122 by reading tools/film.mjs):
   places()/size/shape use key.boxes only; extra skips covered and scans KEY frames only; between
   compares a name only if boxed at BOTH keys of the pair, at round((a+b)/2) - pairs are the ORIGINAL
   key frames, so inserting REMAKE track keys does NOT create new between pairs; SEEN (seen+front)
   samples every 2nd frame 0..516; remake boxes are PROJECTED GEOMETRY bboxes. Camera looks along -z:
   "in front of" = LARGER z. place gate: p50 <= 2.5, p90 <= 6, >10% at most 3. mod.scale accepts a
   TIME FUNCTION (trackLinear works as the scale track).

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour can bloom; (b) the surface
behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels need an
emissive drive. withLabel sizes the halo from geometry. boundingBox SETS the material colour to the
`unlit` argument at every unlit frame and RE-PARENTS the mesh - re-add it under its parent after.

## Measured numbers (s122 full check, out/check-t15u-s122.log)
- place p50 1.1 / p90 2.6, 2 misses (bell 327/333); between 6/313; seen 6/259; front 0; size 98%;
  things 10 rows; cloth PASS (jacket #322c74 vs #2c2f6e, trousers #888b95 vs #a39393, boots
  #4c4f7d vs #314373); skin PASS (T #5e1b1c vs #5a2429, muzzle #894a38 vs #8a473f); colour 11.7 /
  worst 22.5 (pre-existing fail); backdrop 116/359; deck 28 deg / 0.10; rider 1/85; goggles 3/14;
  snow x1.37; black 3/117; trees 13/13; horizon 108/108; ground 242/242; boots 259/259; player 60.
- Shot ranges: S01 0-31 S02 32-49 S03 50-77 S04 78-119 S05 120-134 S06 135-169 S07 170-211 S08
  212-239 S09 240-272 S10 273-360 S11 361-392 S12 393-454 S13 455-463 S14 464-487 S15 488-525 S16
  526-554 S17 555-674. Lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234,
  bell 284-302, wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463.
- Board-box dark clusters (fixe dump): [13.196 17.743 -35.144] n 5095 o 2745 (8.17%); extra iff
  rounded o% < 0.4 * rounded r% (at r15 -> o >= 2016).

## Rubric scores
Not reviewed since session 104 (T15f/T15q/T15u are gates tasks; rubric scored in T18-T22).

## Calibration (reuse this)
- **seen gate**: body >=75% and board >=50% visible in >=96% of 259 every-2nd frames.
- **front gate**: a thing in front of the rider where the original has nothing <=1 of 259;
  ALLOW windows: gift 50-76, snowman 88-104, bauble 134-156, stocking 183-239, bell 260-281,
  wreath 312-331, beanie 360-402, house 424-453, banner2026 0-20.
- **snow/grain gate**: crop (20,1000)-(700,1240) 1:1, stddev of luma minus 8x box-blur, median,
  wanted x0.4-2.5 (now x1.37).
- **trees gate**: per-shot median dark% (Lab L<42 above horizon) >= 0.5*original on >=11/13 shots.
- **size** sqrt(area ratio) in [0.75,1.33] on >=90%; **place** centre dist/1280 %, median <=2.5, p90
  <=6, <=3 >10%; **between** midpoints <=9% frame height, <=9/313; **shape** w/h x0.69-1.45, <=2/133.
- **things** per-thing colour clusters over key frames outside S16/S17, <=12 total; mixAdd samples the
  middle 80% of each box at 20x20 (Chrome canvas resampling - PIL replicas differ!); lack = remake
  share < 0.5 x original share; EXTRA = remake cluster whose ROUNDED original share < 0.4 x ROUNDED
  remake share; tol 13 on Lab [L/2,a,b].
- **build gate**: [0] median [1.05,1.3]; [1] p90=sorted[465] in [0.6,0.85]; [2] median [0.24,0.42];
  [3] within 5% of median but 5.
- **rider gate**: head box area sqrt in [0.75,1.33] at 85 uncut key frames (4 may miss).
- **lens gate**: rim verts' max signed distance outside head screen hull, limit 0.07, 2 misses.
- **cloth gate**: jacket/trousers/boots Lab-median <=13 at 18 frames; render ~x1.4-1.7 above albedo.
- **goggles gate**: rim box vs keys.json, centre/width/height in head-box widths; 3 misses of 14.
- **posture gate**: headOver with BOARD box second point; |ours-orig| <=0.4 head sizes on >=85%.
- **hands** >=85% within 0.35 head-widths; **neck** reach()[3] within 12% of median all but 5;
  **legs** <=5/517; **stance** <=26/517 crossed.
- **deck gate**: board tip bend <=38 deg, rise 0.06-0.135 of length (original ~28/0.10).
- **compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z + scaleRoot.
- **FPS = 30**.
- **shade fill (src/shadefill.js)**: full-shade luminance IS fillT; emissive = material colour x k,
  k = fillT/lum (K_MAX 10); vertex colours do NOT affect the emissive - a darkened patch still reads
  at the fill luminance in full shade (why the T floor keeps its own carveMat fillT 0.018). ACES toe
  exaggerates chroma below Y 0.02.

## Gotchas (carry forward every one that still applies)
- **T15u s122 (NEW)**: the close bell is SEATED BY CONSTRUCTION - place keys + scale track are solved
  as a pair (screen-anchored). Editing either without the other moves the bell off the snow or off
  the box. The muzzle normals are now recomputed (pear taper shades correctly). The groove shell is
  a non-indexed filtered sphere - keep its margin (d < 0.005) or the jagged edge shows.
- **T15q s121**: the front tracks are typed and the gate passes; the 293 bell key is deliberate
  (clears the sampled frame 292) - do not remove it without re-probing 292. Camera looks along -z:
  "in front" = larger z; a thing BEHIND in z cannot hide the rider.
- **T15p s119**: the boot fillT/fillCol pair and the rim params are LOCKED; any later edit that
  touches the board boxes or the boot material must re-run the things loop AND cloth in the same log.
  The o-density map predicts a centroid's o BEFORE a run. `things` has 2 rows of headroom (10/12).
- **T15p s116**: the goggles rim params are locked unless a things fix forces a re-choice.
- **T15p s114**: face+skin resolved by moving T + faceMark + MUZZLE down together 0.03. The `face`
  probe + score-face.mjs are VALIDATED. faceMark (0,-0.03,0.198) is the face-gate anchor - untouched
  by the T15u groove.
- **T15p s111/s110**: build [1] p90=sorted[465]; headLift channel (do NOT revert); head screen place
  = Xh projection (a LEG_LEN change does NOT move it but DOES move head DEPTH - watch face/skin).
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
- side gate: 102 S04 is a miss (1/46 now) - watch it. S12 residual views 393/399.

## Known problems / blockers
- **T15u CLOSED.** All open tasks are external/polish: T15s (forest/spruce), T15r (map/sharp/furrow),
  T15t (alike), T15n (backdrop), T05c (colour, BLOCKED on T19/T20/T21), T17-T22 (music, review, final).
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12 393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.