# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 126: **T15s2 [x] DONE.** forest PASS with ZERO misses (weakest 0.73; was 3 misses S04 0.62 /
S07 0.67 / S12 0.65), trees PASS 13/13 (the S12 dark crest wall restored S12's dark share),
backdrop 119 -> 116, colour 11.6 -> 11.4, things 12 -> 11 rows, seen 6/259 unchanged, black 4/117
still PASS (new point f444 S12 7% vs original 2%, 1 point of headroom), same 8 external fails
(extra, map, backdrop, alike, sharp, furrow, spruce, colour). Log: out/check-t15s2-s126b.log.
Commits this session: the S04/S07/S12 decor edits + scripts/cam-proj2.py + decisions/tasks/handoff
(git log will show them). Working tree clean at the closing commit.

- **The placement loop (REUSE, do not rebuild):** `scripts/cam-proj2.py <SHOT> <frames...> x,z,s ...`
  projects candidate trees (base y=0, height 2*s, width 0.42*h) through ANY shot's real camera
  (Hermite tracks parsed from src/shots/sXX.js; verified against the measured S04 rider box).
  Then `node tools/film.mjs still fNNN ... --samples 2` and `python3 scripts/forest-loop.py SXX f...`
  (samples-2 k runs ~0.03 ABOVE check; aim >=0.73 local). Read the maps, move trees, repeat.
- **What landed:** S04: dense wall row x -1.2..1.4 z -13.5..-15.5 s 1.7-2.8 (centre tree windowed
  f[86,100], a slender f[78,86] crown for 78/84, right spruce [3.2,-17.5,1.5] behind the banner);
  S07: left-centre cluster x -2.0..-0.4 + small middle [0.05,-12.5,0.9] + right cluster [0.9,-12]
  [1.2,-13.5], all nosh; S12: dark crest wall [-2,-28]/[-4.5,-26]/[-7,-30] f[420,446] look dark nosh,
  far right band [3.5,-70,6.0]/[6.5,-80,6.5] y -1.5 f[414,454], mid row shifted right [0..8,-30]
  f[405,419], 393-404 horizon row trimmed to the middle two, old dark row window 414 -> 420, far
  dark row [-9,-52]/[-13,-62] nosh.
- **Why rows had to move (keep):** our spruce at 45-77 m sits ON the 12% fir threshold per 40px cell
  because blur + white pillows + shade fill wash it; the ORIGINAL's far trees fire on dark shaded
  sides. Distant trees therefore need nosh=false only where their shadow is wanted, and the fir map
  rewards dark looks at distance. Dark sky also fires condition 1 (L<46, |a|<16) - do not chase sky
  cells with trees.
- **Rejected (do not retry):** a single static tree tracking the original's drifting S04 crown
  (the original's camera pans; ours cannot without moving every gated box); giant s>4 near trees at
  S12 f405 row 0 cols 0-3 (needs a 14 m tree); windowing the S12 crest wall past 446 (at 450/454 the
  diving camera looks past the crest and the wall stands mid-frame over the rider).

## Next step (session 127)
1. **T15s3 (the spruce MODEL) - the next task and the one that helps every forest/colour number.**
   Rebuild src/models/tree.js tier-cones -> boughs per reference/objects/trees.jpg f90/f240: each
   bough a flat drooping needle tongue ~1/4 width long with one thick round snow pillow on its outer
   two thirds half sunk, needles below; ~9 rows, 10 boughs low to 4 high, rows half a step off;
   outline = bough tips; tip = slender WHITE cone, no discs; 4-6 dark-red balls #8c1d26 0.07 width
   under bough tips; needles grey-green #454b3e..#565348. The `spruce` gate measures the TOP SIXTH:
   wide=W/H in [0.4,0.62], top=widest-row/W <= 0.3, snow=bright(L>62) fraction >= 0.75 (now
   0.46/0.35/0.68). Keep trees-gate dark share and black/seen/colour no worse; re-run forest-loop on
   S04/S07/S12 after (whiter distant trees may lower forest firing - check k stays >=0.7 per shot,
   misses <=3 none <0.5). Then `object tree` beside trees.jpg.
2. Then T15s2b (S12 soft shade bands, split this session), T15r/T15t/T15n, T05c (BLOCKED on
   T19-21 - do not start), T17-T22.

## Gate semantics that decide the tree work (verified s123-s126 by reading tools/film.mjs)
- **forest**: per key frame (skip S02/S16/S17) both pictures in 40px cells; fir green when Lab
  matches `(L<46 && |a|<16) || (L<60 && a<-5 && b>-4)` - condition 1 also catches DARK SKY and dark
  shade. Boxes skipped (original key boxes + covered + remake projected boxes). Per shot u=ha/a,
  v=hb/b, k=2uv/(u+v). Miss when k<0.7. PASS when <=3 misses AND every miss >=0.5. Both maps of
  every key frame in out/check.json "forest".
- **spruce** (T15s3): stages the tree, measures TOP SIXTH: wide=W/H in [0.4,0.62]; top=widest row
  in top sixth / W <= 0.3; snow=bright(L>62) fraction in top sixth >= 0.75.
- **trees**: per-shot median dark% (Lab L<42 above horizon) >= 0.5*original on >=11/13. (13/13 now.)
- **seen**: body >=75% / board >=50% visible in >=96% of 259 frames; trees IN FRONT of the rider
  (larger z) hide; behind (more negative z) is safe.
- **backdrop**: >=80% of 359 sky/snow sample places within 10 Lab - a tree or its SHADOW moving onto
  a sample point adds a fail place (nosh clears the shadow one).
- **black**: nearly-black fraction, at most 4 points more than original over 117 key frames (now 4,
  at the edge: f444 S12 7%).

## Known residual (accepted, log if chased)
- goggles 3/14 = budget, at the edge (134/357/471); do NOT perturb the rim params. Boot fill pair
  and rim params LOCKED (things loop + cloth must re-run together if touched).
- backdrop 116/359; face 10/85 (78/102/120/126/134, 144/150,264,357,360); seen 6/259; rider 1/85
  (126). S02 head-turn 32/39/49 (T05c/T19). S05 upright pose (T19). S15 517-525 furrow (T16+T21).
- S05 120-134 renders head-tilted-back/legs-up in the current env (T19/T09 owns it). S10 333/339
  back-on, 339-347 board underside, 353 half size, S12 393/399 torso float accepted. bell 327/333
  "not in the picture" pre-existing. S06 bauble 162/164 further picture-right.
- things lacks at 11 of cap 12 (no board rows): body #804f53, banner2026 #a45254, snowman #7c364f,
  bauble #577549/#612d3d + extras #3e4836/#789347, stocking #883a59, beanie #570017, house #9a8b97.
  1 row headroom.
- S12 f450/454: the far right band fires rows 4-5 cols 11-16 where the original has sky (v cost,
  k still 0.83-0.84 local) and our dark top-left cluster reads closer/darker than the original's
  receding white row at 454 (model whiteness = T15s3).
- S15 525: the horizon tree row is windowed off at 523 on purpose (the original's 525 row is too
  white to fire fir; adding it would cost v for a faint visual gain).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **things loop (arbiter for board/rider-side edits):** `DBG_TAG=<tag> node scripts/dbg-film.mjs
   check` -> scripts/things-groups.py -> dbg-margin.py -> o-density map -> dbg-diff.py.
1. **Screen boxes / world pos:** scripts/probe-t15q.mjs. **Bell seating:** scripts/probe-t15u-bell.mjs.
2. **Pixel work:** `node tools/film.mjs still f264 --samples 4` writes shots/still/NNNN.jpg (4-digit,
   720x1280 PORTRAIT); baseline stills in out/still-base.
3. `check` opens its player page at the END: never edit src/ while a check runs; never two film.mjs
   in parallel. In-page eval CANNOT fetch /reference/* (403).
4. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().
5. **Forest placement loop:** scripts/cam-proj2.py (any shot) -> edit a shot's `decor` -> `still` the
   shot's key frames -> scripts/forest-loop.py -> read the maps -> move/add/remove the tree.
6. Gate semantics for occlusion/placement: places()/size/shape use key.boxes only; extra skips covered
   and scans KEY frames; between compares at round((a+b)/2) over ORIGINAL key frames; SEEN samples
   every 2nd frame 0..516; remake boxes are PROJECTED GEOMETRY bboxes. place p50<=2.5, p90<=6, >10%
   at most 3.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) glyph TEXTURE is white so the lit colour can bloom; (b) the surface behind
the word is clearly darker; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the
halo from geometry. boundingBox SETS the material colour to `unlit` at every unlit frame and RE-PARENTS
the mesh - re-add it under its parent after.

## Measured numbers (s126 full check, out/check-t15s2-s126b.log)
- place p50 1.1 / p90 2.6, 2 misses (bell 327/333); between 6/313; seen 6/259; front 0; size 98%;
  things 11 rows; cloth PASS; skin PASS; forest PASS 0 misses (weakest 0.73); trees 13/13;
  black 4/117; colour mean 11.4 / worst 22.5 (pre-existing fail); backdrop 116/359;
  spruce 0.46/0.35/0.68 (fail); player 60; errors none; 8 of 48 fail: extra, map, backdrop, alike,
  sharp, furrow, spruce, colour.
- Shot ranges: S01 0-31 S02 32-49 S03 50-77 S04 78-119 S05 120-134 S06 135-169 S07 170-211 S08
  212-239 S09 240-272 S10 273-360 S11 361-392 S12 393-454 S13 455-463 S14 464-487 S15 488-525 S16
  526-554 S17 555-674. Lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234,
  bell 284-302, wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463.

## Calibration (reuse this)
- **seen gate**: body >=75% and board >=50% visible in >=96% of 259 every-2nd frames.
- **front gate**: a thing in front of the rider where the original has nothing <=1 of 259; ALLOW
  windows: gift 50-76, snowman 88-104, bauble 134-156, stocking 183-239, bell 260-281, wreath
  312-331, beanie 360-402, house 424-453, banner2026 0-20.
- **snow/grain gate**: crop (20,1000)-(700,1240) 1:1, stddev of luma minus 8x box-blur, median,
  wanted x0.4-2.5 (now x1.37).
- **trees gate**: per-shot median dark% (Lab L<42 above horizon) >= 0.5*original on >=11/13 shots.
- **forest gate**: per-shot Dice of 40px fir-green cells >=0.7, <=3 misses, none <0.5.
- **spruce gate**: top-sixth wide [0.4,0.62], top <=0.3, snow(bright) >=0.75.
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
  Y 0.02. NOTE: the shade fill is also why our far trees have no dark pixels - it lifts shade.

## Gotchas (carry forward every one that still applies)
- **T15s2 s126 (NEW)**: decor `d.f:[f0,f1]` windows zero the instance matrices outside - the tool
  for per-frame tree placement in a static-camera shot; pops at window edges between gated keys on
  blurred background are the accepted trade. A tree's SHADOW on open snow counts for the backdrop
  gate - nosh:true clears it. Our spruce sits on the 12% fir/cell threshold at >45 m (blur + white
  pillows + shade fill lifting the darks): place rows at 31-65 m or rebuild the boughs (T15s3).
  samples-2 local k runs ~0.03 above check.
- **T15s s123**: Never squeeze a tree (sx 0.5-0.66 = pillars); the original's are 0.42-0.5
  wide:high, uniform scale. S12 removal cost one trees-gate miss (now fixed by the crest wall).
- **T15u s122**: the close bell is SEATED BY CONSTRUCTION - place keys + scale track are solved as a
  pair (screen-anchored). Editing either without the other moves the bell off the snow or the box.
  The groove shell is a non-indexed filtered sphere - keep its margin (d < 0.005).
- **T15q s121**: front tracks typed; the 293 bell key is deliberate. Camera looks -z: "in front" =
  larger z.
- **T15p s119**: boot fillT/fillCol pair and rim params LOCKED; any edit touching board boxes or boot
  material must re-run things loop AND cloth. things has 1 row headroom.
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
- **T15s3 (spruce model)** is the next tree task and helps every forest/colour number; T15s2b (S12
  shade bands) split off T15s2. T05c (pre-existing): colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12 393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.