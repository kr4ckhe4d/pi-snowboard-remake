# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 128: **T15v [~] PARTIAL - the board lying on the snow (`lean` gate).** Baseline check run
(out/check-t15v-s128-base.log): 13 fails = ground, lean, build, rider, extra, map, face, backdrop,
alike, portrait, sharp, furrow, colour (all pre-existing; lean 26/60 misses, ground 8/242 with the
board rolled 42-50 deg at S07 202 / S08 232 / S10 332 and key 204 edge 50). **scripts/solve-lean.mjs
is WRITTEN but the final version has NOT been run yet.** Phase 1 ran once with a first draft
(out/solve-lean-measure.json = the 60 measured frames: A, B, uY, wY, see, edge, flip, qw per frame;
board long axis confirmed local x, extents X 0.44 / Z 0.131). The final script adds: a scan for a
feasible turn when neither exact branch stays within edge 35, a per-shot greedy branch chain
(shortest arc), and phase 2 (`--type`) that rebuilds the boardRoll/boardYaw/boardPitch tracks.
Nothing in src/ has been changed yet - the tree of src/ is byte-identical to e31afe8/82e4de1.

## Next step (session 129) - finish T15v
1. `node scripts/solve-lean.mjs` (phase 1, ~1 min, one eval). Read the table: predicted lean misses
   must be <= 8 (err > 15 counts); check the per-shot chains - the run between consecutive see frames
   (shortest arc, `arc()` in the script) should stay calm; the tight spots are S10 345->348 (spin
   window 346-360 allows 45 deg/frame) and S13 459->463 (the chain -159.6 -> -156.9 -> 179.4 works
   by the wrap: 179.4 == -180.6, run -23.7 deg over 4 frames). If a chain runs hot, override the
   branch at that frame in the script (the choice is per-frame freedom).
2. `node scripts/solve-lean.mjs --type` rewrites the three board tracks of s02-s15 (s01/s03/s16/s17
   have no roll channel and no see frames - untouched). Smoke: `node tools/film.mjs eval` a seek at
   f90/f204/f348/f463 (no errors), then the FULL `node tools/film.mjs check` (~7 min).
3. Verify Done-when: `check` passes lean, ground, side, slope, steady, boots, deck; and NO line that
   passed at baseline fails (place, size, between, shape, stance, posture, legs, chest, hands, neck,
   seen, front, cloth, goggles, skin, things, black, trees, forest, labels, glow, texts, snow,
   repeat, cuts, contract, horizon, player, errors - baseline log above). Then `compare S04 S07 S10
   --zoom rider` looked at: f90, f204, f342, f348 the board lies on the snow the way the original's
   does. Tick T15v [x], rewrite handoff, commit.
4. Watch (risks, all measurable by the check):
   - **Flip toggling**: the flip (unifyRider's A_FLIP half turn) depends on the toe direction (board
     col 2), which the roll changes. Phase 1 recorded flip per frame; if after typing some see frame
     lands on the wrong see, the flip state moved - re-run phase 1 (it re-measures flip) and re-type.
   - chest/stance/hands/legs coupling: unifyRider derives the body from the boots and the toe; a big
     roll change can move them. They PASS at baseline - if one fails, the fix is in the branch choice
     (smaller turns), not in the rig.
   - place/size: the board's projected box changes with roll (foreshortening) - matching `see` should
     move it TOWARDS the original's box; if size regresses, look at the board rows only.
   - ground: edge is capped at 35 in the solve and ramped at the boundaries, so the 42-50 deg frames
     must disappear; ground only measures EVEN frames (f += 2) - odd frames (169, 333, 463) are
     invisible to it but lean sees the key frames.
5. After T15v: T15w (head/portrait/face - owns the face/portrait/rider fails and "the head may look
   a little elsewhere after the lean fix"), then T15x, then T15s4, T15s2b, T15r/T15t/T15n, T05c
   (BLOCKED on T19-21 - do not start), T17-T22.

## The lean solve, as built (scripts/solve-lean.mjs - reuse, do not rebuild)
- Gate semantics (verified by reading tools/film.mjs): `see` = asin(dot(boardUp_hat, cam-dir_hat)) in
  deg (+ onto the top, - onto the underside; boardUp = col 1 of board.matrixWorld); `side` = sign of
  the same dot (top/underside - sign-consistent with see in keys.json, verified); `edge` = asin(|col2.y|)
  (roll off the snow; ground refuses > 40, only on EVEN frames 0..516 step 2); `slope`/`end` read the
  length-axis endpoints - INVARIANT under a roll about the length axis (they sit on the axis);
  `lean` = |see - keys.see| <= 15 on >= 52 of 60 key frames; `steady` = turned() <= 20 deg/frame
  (45 in 346-360 and 193-206), per-shot totals vs TURN{S01 90 ... S10 850 ...}, cross-shot steps
  skipped (shot cuts are free).
- Solve: sin(see_new) = A cos d + B sin d, A = dot(u_hat, c_hat), B = dot(w_hat, c_hat), R = hypot(A,B);
  exact branches d = atan2(B,A) +/- acos(sin target / R); edge_new = asin(|cos d wY - sin d uY|);
  feasible = |edge_new| <= 35. No feasible exact branch -> scan d in 0.25 deg steps for the feasible
  turn nearest the target. Channel conversion: C_new = C_old x Rx(sigma d), sigma = -1 on flip frames
  (F Rx(d) F^-1 = Rx(-d) for F = A_FLIP = Ry(pi)); decompose YXZ, take the Euler branch nearer the
  previous frame; boardYaw channel = local y + bodyTurn (applyShot sets rotation.y = boardYaw - bt).
- Turn runs: eps(f) linear between see frames by the SHORTEST ARC (d is an angle mod 360 - the f463
  chain only works with the wrap), ramped linearly from 0 (old roll) over the frames outside a shot's
  see range (S05 121-134, S06 135-155, S08 213-239, S09 265-272, S12 393-398, S15 488-491 + 514-525).
  Frames outside the ramp keep the old values. Shot modules import cleanly in Node (they import only
  timeline.js, which is pure) - the script reads the old channels and bodyTurn that way.
- Measured facts (out/solve-lean-measure.json): 13 frames need the scan (90, 170, 273, 315, 321, 361,
  372, 384, 392, 426, 477, 483, 487); flip frames: 156, 162, 169, 180, 291, 300, 348, 351, 354, 360,
  399, 426, 444, 492; current edges over 40 at key 204 (50.2), 169 (43.7), 333 (44.8) - the ground
  fails are the even neighbours/interpolations of those.

## Gate semantics that decide other work (verified in earlier sessions by reading tools/film.mjs)
- **spruce**: stages the tree at yaw 0/60/120, measures the TOP SIXTH: wide=W/H in [0.4,0.62];
  top=widest-row-in-top-sixth / W <= 0.3; snow=bright(L>62) fraction >= 0.75. Fast replica:
  scripts/spruce-probe.js via `node tools/film.mjs eval "$(cat ...)"`.
- **forest**: per key frame (skip S02/S16/S17) 40px cells; fir green when Lab matches
  `(L<46 && |a|<16) || (L<60 && a<-5 && b>-4)`. Per shot k = 2uv/(u+v); miss when k<0.7; PASS when
  <= 3 misses AND every miss >= 0.5. Maps in out/check.json "forest".
- **trees**: per-shot median dark% (Lab L<42 above horizon) >= 0.5*original on >= 11/13.
- **seen**: body >= 75% / board >= 50% visible in >= 96% of 259 frames; trees IN FRONT (larger z)
  hide; behind is safe.
- **backdrop**: >= 80% of 359 sky/snow sample places within 10 Lab; a tree or its SHADOW moving onto
  a sample point adds a fail place (nosh clears the shadow one).
- **black**: nearly-black frames where ours exceeds the original by > 4 points; now 4/117.
- **things** is AT the 12-row cap (PASS 12/12, zero headroom) - any new cluster fails the line.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **Spruce gate fast probe:** scripts/spruce-probe.js through `node tools/film.mjs eval` (~30 s).
   **things loop:** `DBG_TAG=<tag> node scripts/dbg-film.mjs check` -> scripts/things-groups.py ->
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

## Measured numbers (s128 baseline, out/check-t15v-s128-base.log)
- place p50 1.1 / p90 2.6 (2 misses bell 327/333); between 6/313; seen 6/259; front 0; size 98%;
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
  wanted x0.4-2.5 (now x1.41).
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
- **lean**: deck view angle within 15 deg on >=52/60 key frames (LIMIT.lean 15, leanMiss 8).
- **ground**: low in [-0.1, 0.02] on snow, tilt <=7, edge <=40, >=97% of 242 even frames; sunk <=2.
- **compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z + scaleRoot. **FPS = 30**.
- **shade fill (src/shadefill.js)**: full-shade luminance IS fillT; emissive = material colour x k,
  k = fillT/lum (K_MAX 10); vertex colours do NOT affect emissive. ACES toe exaggerates chroma below
  Y 0.02. The shade fill is also why our far trees have no dark pixels - it lifts shade.
- Original needle renders (reference/frames 090/125/240/471, greenish median): Lab L 21.7-33.6,
  a -4.8..-7.2, b +3.5..+6.4. Original ball renders ~#781133 (crimson); our albedo #8c1d26 renders
  #7e0522.

## Gotchas (carry forward every one that still applies)
- **T15v s128 (NEW)**: `see`/`side`/`edge` are pure matrixWorld functions of the board (col 1 / col 2
  + camera) - no vertex walk needed to probe them; `slope`/`end`/boots-in-board-space are INVARIANT
  under a roll about the length axis. d is an angle mod 360 - always interpolate by the shortest
  arc. The flip (A_FLIP = Ry(pi) on the board's local quaternion inside unifyRider) mirrors the roll
  sign: channel delta = -d on flip frames; a typed channel that forgets this renders -d. FitLock is
  OFFLINE-ONLY (not read by main.js). Shot modules are Node-importable (only timeline.js). Ground
  measures EVEN frames only. After typing new rolls the flip state can move (toe = board col 2
  changes with the roll) - re-measure flip if see lands wrong.
- **T15s3 s127**: trees/forest live on canopy DARK area: body frustum radius and needle fringe count/
  length are the knobs; fir tint #808c82 keeps the sunlit row side under L42. The top row must NOT
  carry a body frustum (spruce top sixth). Never squeeze a tree (sx 0.5-0.66 = pillars); the
  original's are 0.42-0.5 wide:high, uniform scale. A tree's SHADOW on open snow counts for the
  backdrop gate - nosh:true clears it. samples-2 local k runs ~0.03 above check.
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
  (The lean roll changes move M and the toe - expect the head to look a little elsewhere; T15w owns it.)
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
- **T15w/T15x (next after T15v)** own the face/portrait/rider/build fails and the head-after-lean
  residuals. T15s4 (close-range spruce polish) and T15s2b (S12 shade bands) follow.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12 393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.
- T05c (pre-existing): colour mean owned by T19/T20/T21 EXCEPT S02.