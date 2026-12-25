# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 124: **T15s2 [~] partial - S15 and S05 forest placement landed; S04/S07/S12 remain.**
Commits this session: the S15 rebuild (committed mid-session) and the closing commit with the S05
windows, tasks tick and this handoff.

- **The forest placement feedback loop now exists and is verified - REUSE IT, do not rebuild:**
  - `scripts/forest-loop.py` replicates the check `forest` gate's fir test in Python (2x2 box
    downscale to 360x640, the same Lab fir condition, 40px cells, skip boxes from keys.json).
    `verify` mode proved it against the stored original maps (0-1 cell diffs of 576). Usage:
    `python3 scripts/forest-loop.py verify 488 510` (replica vs stored original) and
    `python3 scripts/forest-loop.py S15 488 492 ...` (remake stills vs stored original; prints
    per-frame k, miss/more cell lists, the two maps and the shot aggregate). It reads
    `out/check.json` "forest" (original side static) + `shots/still/NNNN.jpg` (remake side: render
    with `node tools/film.mjs still fNNN ... --samples 2`). CAUTION: samples 2 reads ~0.03 higher
    than check (S15: 0.72 local vs 0.69 in check) - aim for >=0.73 local when you want >=0.70 in check.
  - `scripts/cam-proj.py x,z,s ...` projects candidate trees (height 2*s, width 0.42*h) through the
    S15 cameras; S04/S07/S12 cameras must be pasted in from their shot files (pos/look tracks, fov)
    or the script generalized. Camera looks -z: picture-right = +x.
- **S15 (src/shots/s15.js decor):** three windowed groups - R right cluster `f:[486,496]` (8 trees,
  the tall mass the yawed 488/492 cameras see at cols 9-17), L left row `f:[498,523]`, M middle-right
  row `f:[498,523]`, F far sides `f:[498,523]`. k 0.28 -> 0.69 (check). Remaining S15 misses:
  f492 middle-left row (cols 7-9 rows 12-14 - grow the R middle trees s 1.45->~1.9, nudge -x),
  f504/507 right near mass (cols 14-17 rows 13-20 - a near tree ~(0.7,19.6,1.5) windowed [502,508],
  behind the rider so seen is safe), top-right corner cells at 510-516 = the original's DARK SKY
  (Lab L 45.8 at y 40, fir condition 1) not trees - a sky-top darkening would catch it but touches
  backdrop/colour: leave unless everything else passes.
- **S05 (src/shots/s05.js decor):** the original's background slides right->middle->left while our
  camera is static, so the row is cut into three windows: [120,124] right mass, [125,130] middle
  cluster, [131,134] left mass (no right pair - the original f134 has none there). k 0.61 -> ~0.9
  (off the miss list). Window-edge pops (124/125, 130/131) sit between gated keys on blurred
  background - accepted, logged in decisions.md.
- **Full check (out/check-t15s2-s124.log):** forest 4 misses (S04 0.62, S07 0.67, S12 0.65,
  S15 0.69; allowance 3, floor 0.5) -> forest STILL FAILS by one miss. trees PASS (1 miss: S12
  11.3% vs 30.6%), black PASS 3/117, seen PASS 6/259, place/size/shape PASS, colour pre-existing
  11.6/22.5. Same 9 external fails as baseline: extra, map, backdrop, forest, alike, sharp,
  furrow, spruce, colour.

## Next step (session 125)
Pick per the loop rule: **[~] T15s2 first.** Order:
1. **One more shot over 0.7 makes forest PASS (3 misses).** Cheapest first: S15 +0.01 (two edits
   above, verify with forest-loop at samples 2 aiming >=0.73); or S12 top-edge band (also restores
   the trees-gate miss: S12 dark 11.3% vs 30.6%). S04/S07 are bigger jobs.
2. **S04** (0.62): the original f90-102 is a BIG dense spruce wall (crowns cut at row 0, body to
   row ~15, cols 0-16) - our trees are too sparse/small: the fir test needs >=12% fir-green pixels
   per 40px cell and our spruce model is pillow-white (see T15s3 bough rebuild). Look at
   reference/frames/090.jpg: base at the horizon row ~15, crowns above the top edge. A row of
   s 3.4-4.2 trees at z -16..-26, x -7..+3, overlapping crowns, is the candidate; verify with
   forest-loop (S04 stills f78..f119). NOTE seen gate: keep them behind rider (z <= -10) and the
   gift (z <= -13).
3. **S07** (0.67): f186 move the right mass (cols 11-17 rows 9-17) left/down and add a middle tree
   at x 240-360 y 360-520 (cols 6-8 rows 9-12).
4. **S12** (0.65): f414 remove the left overhang (rows 6-8 cols 2-6) and the rows 2-5 left mass
   excess (original f414 = row 0 band cols 0-7,10-17 + right diagonal rows 1-5 cols 14-17);
   f426/435/444 need the top-LEFT wall (cols 0-8 rows 0-8, diagonal cut) - the near-left trees
   (-4.5,-12,3.4)/(-7,-16,3.8) f[426,454] are far too thin there: the wall is trees beyond the
   slope crest with crowns cut at the top edge (steep cameras, pitch ~-21 deg); place closer/
   bigger and check with the maps. Then the S12 shade bands (soft pale violet from the left edge -
   task body, not in done-when).
5. Done-when also wants `compare S04 S12 S15` looked at beside the original, and a full check with
   no regression. Then T15s3 (spruce model boughs + slender bright tip), then T15r/T15t/T15n,
   T05c (BLOCKED on T19-21). Do NOT start T05c.

## Gate semantics that decide the tree work (verified s123/s124 by reading tools/film.mjs)
- **forest**: per key frame (skip S02/S16/S17) both pictures in 40px cells; a cell is fir green when
  its Lab matches `(L<46 && |a|<16) || (L<60 && a<-5 && b>-4)` - NOTE condition 1 also catches DARK
  SKY and dark shade (the original's top-right cells at S15 510-516 are dark sky, L 45.8). Boxes
  skipped (original key boxes + covered + remake projected boxes). Per shot u=ha/a, v=hb/b,
  k=2uv/(u+v) (Dice). Miss when k<0.7. PASS when <=3 misses AND every miss >=0.5. Both maps of
  every key frame in out/check.json under "forest" as `original`/`yours` (18x32 of `#`/`.`).
- **spruce** (T15s3): stages the tree, measures TOP SIXTH: wide=W/H in [0.4,0.62]; top=widest row
  in top sixth / W <= 0.3; snow=bright(L>62) fraction in top sixth >= 0.75. Current 0.46/0.35/0.68.
- **trees**: per-shot median dark% above horizon >= 0.5*original on >=11/13. S12 is the one miss
  (11.3 vs 30.6) - adding S12 top-edge trees fixes it.
- **seen**: body >=75% / board >=50% visible in >=96% of 259 frames; trees in FRONT of the rider
  count as hiding - keep decor trees behind rider/things (smaller z is NOT behind: camera looks -z,
  so behind = MORE negative z than the rider).

## Known residual (accepted, log if chased)
- goggles 3/14 = budget, at the edge (134/357/471); do NOT perturb the rim params. Boot fill pair
  and rim params LOCKED (things loop + cloth must re-run together if touched).
- face 10/85 (78/102/120/126/134,144/150,264,357,360); seen 6/259; rider 1/85 (126). S02 head-turn
  32/39/49 (T05c/T19). S05 upright pose (T19). S15 517-525 furrow (T16+T21).
- S05 120-134 renders head-tilted-back/legs-up in the current env (T19/T09 owns it). S10 333/339
  back-on, 339-347 board underside, 353 half size, S12 393/399 torso float accepted. bell 327/333
  "not in the picture" pre-existing. S06 bauble 162/164 further picture-right.
- things lacks at 10 of cap 12 (no board rows): body #804f53, banner2026 #a45254, snowman #7c364f,
  bauble #577549/#612d3d + extras #3e4836/#789347, stocking #883a59, beanie #570017, house #9a8b97.
  Headroom 2 rows.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **things loop (arbiter for board/rider-side edits):** `DBG_TAG=<tag> node scripts/dbg-film.mjs
   check` -> scripts/things-groups.py -> dbg-margin.py -> o-density map -> dbg-diff.py.
1. **Screen boxes / world pos:** scripts/probe-t15q.mjs. **Bell seating:** scripts/probe-t15u-bell.mjs.
2. **Pixel work:** `node tools/film.mjs still f264 --samples 4` writes shots/still/NNNN.jpg (4-digit,
   720x1280 PORTRAIT); baseline stills in out/still-base.
3. `check` opens its player page at the END: never edit src/ while a check runs; never two film.mjs
   in parallel. In-page eval CANNOT fetch /reference/* (403).
4. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().
5. **Forest placement loop:** edit a shot's `decor`, `still` the shot's key frames, run
   scripts/forest-loop.py, read the maps, move/add/remove the tree, repeat (see Current state).
6. Gate semantics for occlusion/placement: places()/size/shape use key.boxes only; extra skips covered
   and scans KEY frames; between compares at round((a+b)/2) over ORIGINAL key frames; SEEN samples
   every 2nd frame 0..516; remake boxes are PROJECTED GEOMETRY bboxes. place p50<=2.5, p90<=6, >10% at most 3.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) glyph TEXTURE is white so the lit colour can bloom; (b) the surface behind
the word is clearly darker; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the
halo from geometry. boundingBox SETS the material colour to `unlit` at every unlit frame and RE-PARENTS
the mesh - re-add it under its parent after.

## Measured numbers (s124 full check, out/check-t15s2-s124.log)
- place p50 1.1 / p90 2.6, 2 misses (bell 327/333); between 6/313; seen 6/259; front 0; size 98%;
  things 10 rows; cloth PASS; skin PASS; forest 4 misses (S04 0.62, S07 0.67, S12 0.65, S15 0.69);
  trees 1 miss (PASS); black 3/117; colour mean 11.6 / worst 22.5 (pre-existing fail);
  backdrop 118/359; spruce 0.46/0.35/0.68 (fail); player 60; errors none.
- Shot ranges: S01 0-31 S02 32-49 S03 50-77 S04 78-119 S05 120-134 S06 135-169 S07 170-211 S08
  212-239 S09 240-272 S10 273-360 S11 361-392 S12 393-454 S13 455-463 S14 464-487 S15 488-525 S16
  526-554 S17 555-674. Lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234,
  bell 284-302, wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463.

## Calibration (reuse this)
- **seen gate**: body >=75% and board >=50% visible in >=96% of 259 every-2nd frames.
- **front gate**: a thing in front of the rider where the original has nothing <=1 of 259; ALLOW
  windows: gift 50-76, snowman 88-104, bauble 134-156, stocking 183-239, bell 260-281, wreath 312-331,
  beanie 360-402, house 424-453, banner2026 0-20.
- **snow/grain gate**: crop (20,1000)-(700,1240) 1:1, stddev of luma minus 8x box-blur, median,
  wanted x0.4-2.5 (now x1.37).
- **trees gate**: per-shot median dark% (Lab L<42 above horizon) >= 0.5*original on >=11/13 shots.
- **forest gate**: per-shot Dice of 40px fir-green cells >=0.7, <=3 misses, none <0.5 (see above).
- **spruce gate**: top-sixth wide [0.4,0.62], top <=0.3, snow(bright) >=0.75 (see above).
- **size** sqrt(area ratio) in [0.75,1.33] on >=90%; **place** centre dist/1280 %, median <=2.5, p90
  <=6, <=3 >10%; **between** midpoints <=9% frame height, <=9/313; **shape** w/h x0.69-1.45, <=2/133.
- **things** per-thing colour clusters over key frames outside S16/S17, <=12 total; lack = remake
  share < 0.5 x original share; EXTRA = remake cluster whose ROUNDED original share < 0.4 x ROUNDED
  remake share; tol 13 on Lab [L/2,a,b].
- **rider gate**: head box area sqrt in [0.75,1.33] at 85 uncut key frames (4 may miss).
- **cloth gate**: jacket/trousers/boots Lab-median <=13 at 18 frames. **goggles**: 3 misses of 14.
- **posture** headOver with BOARD box second point; |ours-orig| <=0.4 head sizes on >=85%. **hands**
  >=85% within 0.35 head-widths; **neck** reach()[3] within 12% of median all but 5; **legs** <=5/517;
  **stance** <=26/517 crossed. **deck** board tip bend <=38 deg, rise 0.06-0.135.
- **compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z + scaleRoot. **FPS = 30**.
- **shade fill (src/shadefill.js)**: full-shade luminance IS fillT; emissive = material colour x k,
  k = fillT/lum (K_MAX 10); vertex colours do NOT affect emissive. ACES toe exaggerates chroma below
  Y 0.02.

## Gotchas (carry forward every one that still applies)
- **T15s2 s124 (NEW)**: decor `d.f:[f0,f1]` windows zero the instance matrices outside - the tool
  for per-frame tree placement in a static-camera shot; pops at window edges are the trade. The fir
  test's condition 1 (L<46, |a|<16) catches dark sky and dark shade, not only trees. Our spruce
  model is too pillow-white to reach the 12% fir share per cell at mid distance - dense overlapping
  crowns or the T15s3 bough rebuild are the ways to fire it. samples-2 local k runs ~0.03 above check.
- **T15s s123**: Never squeeze a tree (sx 0.5-0.66 = pillars); the original's are 0.42-0.5
  wide:high, uniform scale. S12 removal cost one trees-gate miss (still PASS); restoring S12's
  top-edge row fixes it.
- **T15u s122**: the close bell is SEATED BY CONSTRUCTION - place keys + scale track are solved as a
  pair (screen-anchored). Editing either without the other moves the bell off the snow or the box.
  The groove shell is a non-indexed filtered sphere - keep its margin (d < 0.005).
- **T15q s121**: front tracks typed; the 293 bell key is deliberate. Camera looks -z: "in front" =
  larger z.
- **T15p s119**: boot fillT/fillCol pair and rim params LOCKED; any edit touching board boxes or boot
  material must re-run things loop AND cloth. things has 2 rows headroom.
- **T15p s114**: face+skin resolved by moving T+faceMark+MUZZLE down together 0.03. faceMark
  (0,-0.03,0.198) is the face-gate anchor.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **aimHands runs after the second bridgeLegs and before the ground trick.**
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import reference/.
- **The 554->555 join is seamless by typed equality**: s16/s17 scaleRoot + clothY + focus 24 equal.
- **Banner trim/studs/digits are CHILDREN of the cloth**; glyph fill = textCanvas `fill` (0.75). Banner
  posts are `extras[name]`, positioned from the place track and scaled s*srv (main.js).
- **S06 144/150 head keys are deliberate pre-solve**; restore after any full head re-type.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **Head keys change the rider SILHOUETTE**: after ANY head reshape, watch things and place.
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
- side gate: 102 S04 is a miss (1/46) - watch it. S12 residual views 393/399.

## Known problems / blockers
- **T15s2 [~]**: forest placement - S15/S05 done, S04/S07/S12 open (see Next step). T15s3 (spruce
  model boughs + spruce gate) is the next tree task. All other open tasks are external/polish:
  T15r (map/sharp/furrow), T15t (alike), T15n (backdrop), T05c (colour, BLOCKED on T19/T20/T21),
  T17-T22 (music, review, final).
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12 393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.