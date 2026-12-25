# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 123: **T15u ticked [x] (clerical fix) and T15s started then SPLIT; T15s is [~] partial.**
Two commits: d105ca9 (T15u tick) and the T15s one below.

- **T15u (was left untick by s122's commit 3112ba4, which touched only handoff.md):** its film work
  was DONE and verified in s122 (out/check-t15u-s122.log). s123 confirmed the tree is byte-identical
  to the checked code (`git diff e9e9b09 HEAD` = zero under src/ tools/ index.html), so the tick was
  applied with no new run. T15u is CLOSED.
- **T15s (this session, PARTIAL):** the two explicitly-instructed placement fixes landed and are
  verified safe by a full check (out/check-t15s-s123.log): **S12's two huge mid-slope trees (f420-454)
  REMOVED** (src/shots/s12.js decor) and **S05's tree row mirrored to the RIGHT edge** (src/shots/
  s05.js decor). Forest k improved S05 0.57->0.61 and S12 0.54->0.65; S12 f426's wrong middle mass is
  gone. NO line regressed: the failing set is the SAME 9 external lines (extra, map, backdrop, forest,
  alike, sharp, furrow, spruce, colour); trees still PASSes (now 1 miss, allowance 2 - the S12 removal
  cost it a little, restoring S12's top-edge row will bring it back), seen 6, black 3, things 10.
  The task is too big for one session so it is SPLIT: **T15s2** = forest placement remainder,
  **T15s3** = the spruce model bough rebuild. See tasks.md.

## Next step (session 124)
Pick per the loop rule (first `[~]`, else first `[ ]` whose deps are `[x]`). **[~] T15s is done-as-
split; continue with T15s2** (forest placement), which is the next real task. Order within T15s2:
1. **S15 is MANDATORY FIRST.** S15 k=0.28 is BELOW the 0.5 floor, so `forest` fails no matter how many
   other shots are fixed (rule: <=3 misses AND every miss >=0.5). Move the S15 row to the RIGHT
   (original f488: cols 10-17 rows 2-13; the remake reads left-middle-low). Work from the maps.
2. Then push S05/S12 over 0.7 (S05 f134 now reads right where the original has none and misses left
   80-240; S12 f414 has a leftover left tree x0-520 y80-360), then S04 (big tree wall left, x40-640
   y0-640) and S07 (right mass too big; add middle tree x240-360 y360-520). Adding S12's top-edge /
   top-left row also restores the trees-gate dark share the removal cost.
3. S12 shade: soft pale violet bands from the left edge, not grey hard edges.
Then T15s3 (spruce model boughs + slender bright tip), then T15r/T15t/T15n, T05c (BLOCKED on T19-21).
Do NOT start T05c (blocked).

## Gate semantics that decide the tree work (verified s123 by reading tools/film.mjs)
- **forest** (line ~480-487): per key frame (skip S02/S16/S17) both pictures are cut into 40px cells;
  a cell counts as fir green when its Lab matches the fir test; boxes are skipped. Per shot
  u=ha/a, v=hb/b, k=2uv/(u+v) (Dice). A shot "misses" when k<0.7. forest PASSES when <=3 shots miss
  (LIMIT.forestMiss) AND every miss k>=0.5 (LIMIT.forestLow). Both maps of every key frame are dumped
  to out/check.json under "forest" as `original` and `yours` (18 cols x 32 rows of `#`/`.`). THIS is
  the placement feedback loop: edit decor, run check, read the two maps, move the tree.
- **spruce** (line ~498-500): stages the tree (`__film.stage("tree", yaw, 8)`, yaw 0/60/120) and
  measures the TOP SIXTH ONLY: wide=W/H in [0.4,0.62]; top=widest row in the top sixth / W <= 0.3
  (slender tip, no discs); snow=fraction of bright (Lab L>62) pixels in the top sixth >= 0.75.
  Current 0.46 / 0.35 / 0.68 - the tip must lose its discs (the 3 top pillows at y~1.68) and go
  bright/white. wide already passes.
- **trees** (line ~478): per-shot median dark% above the horizon >= 0.5*original on >=11/13 (2 misses
  allowed). Removing S12 trees cost one miss; still passes.

## Known residual (accepted, log if chased)
- goggles 3/14 = budget, at the edge (134/357/471); do NOT perturb the rim params. Boot fill pair and
  rim params are LOCKED (things loop + cloth must re-run together if touched).
- face 10/85 (78/102/120/126/134,144/150,264,357,360); seen 6/259; rider 1/85 (126). S02 head-turn
  32/39/49 (T05c/T19). S05 upright pose (T19). S15 517-525 furrow (T16+T21).
- S05 120-134 renders head-tilted-back/legs-up in the current env (T19/T09 owns it; do NOT "fix" in a
  gates task). S10 333/339 back-on, 339-347 board underside, 353 half size, S12 393/399 torso float
  accepted. bell 327/333 "not in the picture" pre-existing. S06 bauble 162/164 further picture-right.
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
5. **Forest placement loop:** edit a shot's `decor`, run check, read out/check.json "forest" maps for
   the shot's worst frame, move/add/remove the tree, repeat. Camera looks -z: picture-right = +x.
6. Gate semantics for occlusion/placement: places()/size/shape use key.boxes only; extra skips covered
   and scans KEY frames; between compares at round((a+b)/2) over ORIGINAL key frames (remake track
   keys do NOT create between pairs); SEEN samples every 2nd frame 0..516; remake boxes are PROJECTED
   GEOMETRY bboxes. place p50<=2.5, p90<=6, >10% at most 3.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) glyph TEXTURE is white so the lit colour can bloom; (b) the surface behind
the word is clearly darker; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the
halo from geometry. boundingBox SETS the material colour to `unlit` at every unlit frame and RE-PARENTS
the mesh - re-add it under its parent after.

## Measured numbers (s123 full check, out/check-t15s-s123.log)
- place p50 1.1 / p90 2.6, 2 misses (bell 327/333); between 6/313; seen 6/259; front 0; size 98%;
  things 10 rows; cloth PASS; skin PASS; forest 5 misses (S04 0.62, S05 0.61, S07 0.67, S12 0.65,
  S15 0.28); trees 1 miss (PASS); black 3/117; colour mean 11.6 / worst 22.8 (pre-existing fail);
  backdrop 117/359; spruce 0.46/0.35/0.68 (fail); player 60; errors none.
- Shot ranges: S01 0-31 S02 32-49 S03 50-77 S04 78-119 S05 120-134 S06 135-169 S07 170-211 S08
  212-239 S09 240-272 S10 273-360 S11 361-392 S12 393-454 S13 455-463 S14 464-487 S15 488-525 S16
  526-554 S17 555-674. Lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234,
  bell 284-302, wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463.

## Calibration (reuse this)
- **seen gate**: body >=75% and board >=50% visible in >=96% of 259 every-2nd frames.
- **front gate**: a thing in front of the rider where the original has nothing <=1 of 259; ALLOW
  windows: gift 50-76, snowman 88-104, bauble 134-156, stocking 183-239, bell 260-281, wreath 312-331,
  beanie 360-402, house 424-453, banner2026 0-20.
- **snow/grain gate**: crop (20,1000)-(700,1240) 1:1, stddev of luma minus 8x box-blur, median, wanted
  x0.4-2.5 (now x1.37).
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
- **T15s s123 (NEW)**: forest/spruce gates are as described above. S15 (k 0.28) MUST be fixed for
  forest to pass (below the 0.5 floor). The S12 mid-slope removal cost one trees-gate miss (still
  PASS); restoring S12's top-edge row fixes it. Never squeeze a tree (sx 0.5-0.66 = pillars); the
  original's are 0.42-0.5 wide:high, uniform scale.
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
- **T15s is [~] (split).** T15s2 (forest placement, S15 first) and T15s3 (spruce model boughs) are the
  open tree tasks. All other open tasks are external/polish: T15r (map/sharp/furrow), T15t (alike),
  T15n (backdrop), T05c (colour, BLOCKED on T19/T20/T21), T17-T22 (music, review, final).
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12 393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.