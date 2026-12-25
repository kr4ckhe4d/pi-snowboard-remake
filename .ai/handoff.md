# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 127: **T15s3 [x] DONE.** src/models/tree.js rebuilt from tier-cones to BOUGHS: flat drooping
needle tongues (one per bough) with one thick round snow pillow half sunk on the outer two thirds,
~9 rows x 10..4 boughs half a step off, a lobed needle body frustum per row (skipped on the top
row), needle fringe below the pillows, slender white tip cone with no discs, 4-6 #8c1d26 balls
under bough tips, needles in the #454b3e..#565348 band. `spruce` gate PASS 0.42 / 0.12 / 98%
(was 0.46 / 0.35 / 0.68); trees PASS (2 misses inside the allowance: S01 12.8 vs 14.6, S03 10.8 vs
11.2); forest PASS (2 misses S10 0.67, S15 0.62); black 4/117; seen 6/259; colour 11.4 (unchanged,
pre-existing fail); place p50 1.1 / p90 2.6; size 98%; between 6/313; player 60; errors none.
13 of 50 fail: ground, lean, build, rider, extra, map, face, backdrop, alike, portrait, sharp,
furrow, colour - ALL pre-existing at HEAD (see below), none of them owned by the tree work.
Logs: out/check-t15s3-s127f.log (final), -s127c/-s127d/-s127e (density iterations). Commit e31afe8.

- **MID-SESSION EXTERNAL COMMIT 5b106ae (07:07:49)** added the `lean` and `portrait` checks,
  tightened ground/build/rider/face, added tasks T15v/T15w/T15x and updated reference/keys.json
  (git-ignored, so no diff). The s126b baseline log predates it: the ground/lean/build/rider/
  face/portrait FAILS in this session's checks are PRE-EXISTING at HEAD and owned by T15v/T15w/
  T15x (tree.js cannot touch rider geometry). Do not chase them inside a tree task; they are the
  first [ ] tasks in file order after T15v's dependencies.
- **The trees/forest density coupling (keep):** the trees gate counts only L<42 above the horizon
  and the forest gate fires fir cells at >=12% of a 40px cell; both live or die with the canopy's
  dark needle area. Measured: body frustum 0.5Rt + thin inner tongue -> trees 4 misses AND forest
  S10 0.51 (fails); 0.8Rt + needle fringe + fir tint #808c82 (~13% under the old #93a096, because
  the SUNLIT row side was L45-55 and does not count as dark) -> both pass. The dark look (S01/S12
  walls) has its own tint and is unaffected by the fir tint change.
- **Spruce gate traps (keep):** no geometry may reach into the top sixth (y > 1.67 of a 2.0 tree):
  the top row's body frustum once reached y 1.79 and dropped the top-sixth snow fraction to 35%.
  The tip is a bare slender cone; no pillows, no discs, no frustum near it.

## Next step (session 128)
1. **T15v (first [ ] task whose deps are [x]: board lying on the snow)** then T15w, T15x - added
   from outside the loop by the same commit that added lean+portrait. Their numbers are in the
   check FAIL lines (ground: board rolled 42-46 deg at S07 202 / S08 232 / S10 332; lean: 26 of 60
   key frames show the deck from the wrong side; build: mittens 0.31 wide vs 0.13-0.23; rider/
   face/portrait as printed). Read the task texts in .ai/tasks.md first.
2. Then T15s4 (close-range spruce polish, split this session), T15s2b, T15r/T15t/T15n, T05c
   (BLOCKED on T19-21 - do not start), T17-T22.
3. After ANY tree-model change: re-run the forest loop (scripts/cam-proj2.py + forest-loop.py) on
   S04/S07/S10/S11/S15 and keep trees/forest/black/seen no worse; `node tools/film.mjs check` is
   the arbiter (~7 min).

## Gate semantics that decide the tree work (verified s123-s127 by reading tools/film.mjs)
- **spruce**: stages the tree at yaw 0/60/120, measures the TOP SIXTH of the silhouette: wide=W/H
  in [0.4,0.62]; top=widest-row-in-top-sixth / W <= 0.3; snow=bright(L>62) fraction in the top
  sixth >= 0.75. Fast replica: scripts/spruce-probe.js via `node tools/film.mjs eval "$(cat ...)"`.
- **forest**: per key frame (skip S02/S16/S17) both pictures in 40px cells; fir green when Lab
  matches `(L<46 && |a|<16) || (L<60 && a<-5 && b>-4)`. Per shot u=ha/a, v=hb/b, k=2uv/(u+v).
  Miss when k<0.7. PASS when <=3 misses AND every miss >=0.5. Maps in out/check.json "forest".
- **trees**: per-shot median dark% (Lab L<42 above horizon) >= 0.5*original on >=11/13.
- **seen**: body >=75% / board >=50% visible in >=96% of 259 frames; trees IN FRONT (larger z)
  hide; behind is safe.
- **backdrop**: >=80% of 359 sky/snow sample places within 10 Lab; a tree or its SHADOW moving
  onto a sample point adds a fail place (nosh clears the shadow one).
- **black**: nearly-black frames where ours exceeds the original by >4 points; now 4/117.

## Known residual (accepted, log if chased)
- **things is AT the 12-row cap (PASS 12/12, zero headroom)** - partly the external keys.json
  update (stocking extra #7e0522 44%), partly the new #8c1d26 balls. Any new cluster fails the
  line; if it must change, re-measure before touching materials.
- backdrop 117/359 (+1 vs s126b: one tree-on-sample place from the new silhouettes). face 10/85
  style residuals owned by T15w; seen 6/259; rider 1/85; S02 head-turn (T15w/T19); S05 upright
  (T19); S15 517-525 furrow (T16+T21); bell 327/333 "not in the picture" pre-existing (2 place
  misses >10%, at the allowance).
- Close-range spruce: f90 needle median L20 vs original L36, tongues read paddle-like at extreme
  close range -> T15s4.
- S12 f450/454 far-right band and S15 525 horizon row as before (see T15s2 notes below).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **Spruce gate fast probe:** scripts/spruce-probe.js through `node tools/film.mjs eval` (~30 s,
   reproduces the gate's three numbers per yaw). **things loop (arbiter for board/rider-side
   edits):** `DBG_TAG=<tag> node scripts/dbg-film.mjs check` -> scripts/things-groups.py ->
   dbg-margin.py -> o-density map -> dbg-diff.py.
1. **Screen boxes / world pos:** scripts/probe-t15q.mjs. **Bell seating:** scripts/probe-t15u-bell.mjs.
2. **Pixel work:** `node tools/film.mjs still f264 --samples 4` writes shots/still/NNNN.jpg (4-digit,
   720x1280 PORTRAIT); baseline stills in out/still-base.
3. `check` opens its player page at the END: never edit src/ while a check runs; never two film.mjs
   in parallel. In-page eval CANNOT fetch /reference/* (403).
4. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().
5. **Forest placement loop:** scripts/cam-proj2.py (any shot) -> edit a shot's `decor` -> `still`
   the shot's key frames -> scripts/forest-loop.py -> read the maps -> move/add/remove the tree.
6. Gate semantics for occlusion/placement: places()/size/shape use key.boxes only; extra skips
   covered and scans KEY frames; between compares at round((a+b)/2) over ORIGINAL key frames;
   SEEN samples every 2nd frame 0..516; remake boxes are PROJECTED GEOMETRY bboxes.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) glyph TEXTURE is white so the lit colour can bloom; (b) the surface behind
the word is clearly darker; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes
the halo from geometry. boundingBox SETS the material colour to `unlit` at every unlit frame and
RE-PARENTS the mesh - re-add it under its parent after.

## Measured numbers (s127 full check, out/check-t15s3-s127f.log)
- place p50 1.1 / p90 2.6, 2 misses (bell 327/333); between 6/313; seen 6/259; front 0; size 98%;
  shape 0/139; things 12 rows (cap); cloth PASS; skin PASS; forest PASS 2 misses (S10 0.67,
  S15 0.62); trees PASS 2 misses (S01 12.8, S03 10.8); spruce 0.42/0.12/98; black 4/117;
  colour mean 11.4 / worst 22.1 (pre-existing fail); backdrop 117/359; player 60; errors none.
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
  wanted x0.4-2.5 (now x1.43).
- **trees gate**: per-shot median dark% (Lab L<42 above horizon) >= 0.5*original on >=11/13.
- **forest gate**: per-shot Dice of 40px fir-green cells >=0.7, <=3 misses, none <0.5.
- **spruce gate**: top-sixth wide [0.4,0.62], top <=0.3, snow(bright) >=0.75.
- **size** sqrt(area ratio) in [0.75,1.33] on >=90%; **place** centre dist/1280 %, median <=2.5, p90
  <=6, <=3 >10%; **between** midpoints <=9% frame height, <=9/313; **shape** w/h x0.69-1.45, <=2/133.
- **things** per-thing colour clusters over key frames outside S16/S17, <=12 total; lack = remake
  share < 0.5 x original share; EXTRA = remake cluster whose ROUNDED original share < 0.4 x ROUNDED
  remake share; tol 13 on Lab [L/2,a,b].
- **rider gate**: head box area sqrt in [0.75,1.33] at 85 uncut key frames (5 may miss).
- **cloth gate**: jacket/trousers/boots Lab-median <=13 at 18 frames. **goggles**: 3 misses of 14.
- **posture** headOver with BOARD box second point; |ours-orig| <=0.4 head sizes on >=85%. **hands**
  >=85% within 0.35 head-widths; **neck** reach()[3] within 12% of median all but 5; **legs** <=5/517;
  **stance** <=26/517 crossed. **deck** board tip bend <=38 deg, rise 0.06-0.135.
- **lean** (new s127): deck view angle within 15 deg on >=52/60 key frames - FAILING (26/60), T15v.
- **compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z + scaleRoot. **FPS = 30**.
- **shade fill (src/shadefill.js)**: full-shade luminance IS fillT; emissive = material colour x k,
  k = fillT/lum (K_MAX 10); vertex colours do NOT affect emissive. ACES toe exaggerates chroma below
  Y 0.02. The shade fill is also why our far trees have no dark pixels - it lifts shade.
- Original needle renders (reference/frames 090/125/240/471, greenish median): Lab L 21.7-33.6,
  a -4.8..-7.2, b +3.5..+6.4. Original ball renders ~#781133 (crimson); our albedo #8c1d26 renders
  #7e0522.

## Gotchas (carry forward every one that still applies)
- **T15s3 s127 (NEW)**: trees/forest live on canopy DARK area: body frustum radius and needle
  fringe count/length are the knobs; fir tint #808c82 keeps the sunlit row side under L42. The
  top row must NOT carry a body frustum (spruce top sixth). Never squeeze a tree (sx 0.5-0.66 =
  pillars); the original's are 0.42-0.5 wide:high, uniform scale. A tree's SHADOW on open snow
  counts for the backdrop gate - nosh:true clears it. samples-2 local k runs ~0.03 above check.
- **T15s2 s126**: decor `d.f:[f0,f1]` windows zero the instance matrices outside - the tool for
  per-frame tree placement in a static-camera shot; pops at window edges between gated keys on
  blurred background are the accepted trade. Distant trees (>45 m) sit on the 12% fir threshold
  because blur + white pillows + shade fill wash them; the fir map rewards dark looks at distance.
  Dark sky also fires condition 1 - do not chase sky cells with trees.
- **T15s s123**: the original's far trees fire on dark shaded sides; S12 removal cost one trees-gate
  miss (fixed by the crest wall).
- **T15u s122**: the close bell is SEATED BY CONSTRUCTION - place keys + scale track solved as a
  pair. Editing either moves the bell off the snow or the box. The groove shell is a non-indexed
  filtered sphere - keep its margin (d < 0.005).
- **T15q s121**: front tracks typed; the 293 bell key is deliberate. Camera looks -z: "in front" =
  larger z.
- **T15p s119**: boot fillT/fillCol pair and rim params LOCKED; any edit touching board boxes or
  boot material must re-run things loop AND cloth. **T15p s114**: face+skin resolved by moving
  T+faceMark+MUZZLE down together 0.03; faceMark (0,-0.03,0.198) is the face-gate anchor.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **aimHands runs after the second bridgeLegs and before the ground trick.**
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import reference/.
- **The 554->555 join is seamless by typed equality**: s16/s17 scaleRoot + clothY + focus 24 equal.
- **Banner trim/studs/digits are CHILDREN of the cloth**; glyph fill = textCanvas `fill` (0.75).
  Banner posts are `extras[name]`, positioned from the place track and scaled s*srv (main.js).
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
- **T15v/T15w/T15x (new, external commit 5b106ae)** own the ground/lean/build/rider/face/portrait
  fails; they are the next tasks. T15s4 (close-range spruce polish) split from T15s3.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12 393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.
- T05c (pre-existing): colour mean owned by T19/T20/T21 EXCEPT S02.