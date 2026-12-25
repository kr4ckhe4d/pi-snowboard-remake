# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 114: **T15p PARTIAL — face + skin RESOLVED TOGETHER (both PASS); goggles is the sole remaining
done-when item and is STRUCTURAL.** Final check `out/check-t15p-s114-run1.log` (12 of 48 fail):
front, extra, goggles, deck, map, backdrop, forest, alike, sharp, furrow, spruce, colour. **face PASS
(10/85)** and **skin PASS** (hood #4b4b9b, face #93595b, cheek #ad6f67, muzzle #8b4c3a, T #601a1b, all
<=12). Failing set went 13 -> 12 (face flipped to PASS); nothing that passed at session start fails.

**What session 114 changed in src/ (committed):** `src/models/capybara.js` — move the carved T, the
face marker AND the muzzle down together by 0.03: `tBar.position.y 0 -> -0.03`,
`tStem.position.y -0.045 -> -0.075`, `faceMark.position.y 0 -> -0.03`, `muzzle.position.y -0.05 ->
-0.08`. Moving the muzzle WITH the T is the fix: the skin spots are anchor-relative, so the cheek spot
drops with the anchor but the muzzle drops out from under it, leaving the cheek on the FIXED face
sphere (the s113 T-shift alone left the cheek ON the unmoved muzzle -> skin FAIL). Face 18 -> 10/85
PASS, skin PASS. The muzzle drop moves the head-box bottom only 0.0015 (muzzle bottom -0.175 vs hood
-0.1735), so build/rider/size/place are untouched. Verified by full check + face probe + skin probe
(cheek RGB clearly distinct from muzzle) + done-when sheets S02/S05/S15 looked at (figure reads, T low
on the muzzle). The TEMP `window.__DIAG` stash in unifyRider is STILL in src (flag-gated, harmless);
remove only in the FINAL commit.

**goggles STRUCTURAL (5/14, budget 3), confirmed with raw ratios** (`probe-t15p.mjs goggles` vs
keys.json): the original's rim-box height o[3] (head-widths) varies 0.29-0.49 across the 14 frames
(yaw/height parallax on a wrapping 3D rim) while our rigid rim stays 0.25-0.43, and misses fall in
OPPOSITE directions (9 high x1.33 / 471 x1.44 too TALL; 66 x0.77 / 357 x0.64 too SHORT); position
misses also conflict (9/471/357 too high, 134 too low). No rigid translate/scale fits; a deforming/
wrapping rim is the only route to <=3 and conflicts with the lens gate + the look (sessions 109-113).
This session's head move improved it 6 -> 5. LEFT ACCEPTED; not chased.

## Next step (session 115)
T15p's done-when lists goggles, which is not rigidly reachable, so T15p stays [~]. Everything else in
its done-when (build rider lens cloth neck skin face hands chest stance steady legs posture place
between size) PASSES. Two routes, decide and log:
1. **Accept goggles and close T15p**: log the structural proof in decisions (done, s114), tick T15p
   [x] with a note that goggles is accepted-structural, remove the TEMP `__DIAG` stash in that FINAL
   commit, and move on to the next task. This is the pragmatic route — 4 sessions of evidence say the
   rigid rim cannot pass.
2. **Build the deforming/wrapping rim** (a rim band that tilts/wraps with view so its projected height
   tracks the original's 0.29-0.49) — high risk, conflicts with the `lens` gate (rim stick-out,
   currently 0 misses) and the look; only if route 1 is rejected.
Either way the done-when sheets are essentially done (S02/S05/S15 looked at this session; S10 renders
but the build is global and reads). After T15p closes, the next open tasks are T15q (boots/board/face/
finish: deck+front), T15s (spruces), T15r (map), T15t (things/lettering), T15n (sky/light), T17, T18+.

## Known residual (accepted, log if chased)
- goggles 5/14 structural (see above). face 10/85 residual: 78/120/126/134 (S04/S05 close-up head
  pose), 102 tilt, 144/150 (S06 deliberate pre-solve head keys), 264/357/360 (T too low) — all inside
  the 12.75 budget. S15 517-525 furrow direction (T16+T21). rider f126 x0.71 (1 of budget 4). seen
  7/259 (limit 10). S02 head-turn/pose 32/39/49 (T05c/T19). S05 upright pose (T19).
- External failing gates (NOT T15p's): front/extra/deck (T15q), map/sharp/furrow (T15r/T16), backdrop
  (T15n), forest/spruce (T15s), alike (T15t), colour (T05c/T19-21). bell 327/333 "not in the picture"
  pre-existing (place/between pass anyway).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **FAST face iteration:** `node scripts/probe-t15p.mjs face > /tmp/pf.js && node tools/film.mjs eval
   "$(cat /tmp/pf.js)" > /tmp/pf.json && node scripts/score-face.mjs /tmp/pf.json`. Replicates
   faceSays verbatim; reproduces the check's numbers EXACTLY. Seconds, not 3 min.
1. **Other gate probes:** `node scripts/probe-t15p.mjs <build|rider|lens|cloth|reach|diag|goggles|skin>`
   then `node tools/film.mjs eval "$(cat /tmp/p-X.js)" > /tmp/p-X.json`. camera = `window.__film.camera`;
   `cam.updateMatrixWorld(true)` before project(); `await window.__film.seek(t/30,{samples:1})` first.
   `diag` needs `window.__DIAG=true` + the stash. The `skin` probe's Lab is UNRELIABLE (use its RGB only
   for spot-vs-spot comparisons); the check's skin line is the arbiter. Build p90 = sorted(build[f][1])[465].
2. Trees dark%: stills --samples 4 then `python3 scripts/probe-t15e.py`. Things loop: scripts/
   things-boxes.mjs + things-gate.py.
3. `check` opens its player page at the END of the run: never edit src/ while a check runs. ~3 min;
   never two film.mjs commands in parallel.
4. Renders: stills at shots/still/NNNN.jpg (FOUR-digit, 720x1280 PORTRAIT); reference/frames are
   THREE-digit. compare --zoom rider does NOT print posture; the check does.
5. git stash / checkout one file for bisects is safe (restore after).
6. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().

**__DIAG stash recipe** (capybara.js, in unifyRider just before `const hp =`):
`if (window.__DIAG) window.__diag = { M: _w3.clone(), X: X.clone(), Xh: _w4.clone(), hip: _w11.clone(), u: _w8.clone(), D, Lmin, Lmax, leg, torsoW, sW, tuck: ud.tuck || 0 };`

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour can bloom; (b) the surface
behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels need an
emissive drive. withLabel sizes the halo from geometry. boundingBox SETS the material colour to the
`unlit` argument at every unlit frame and RE-PARENTS the mesh - re-add it under its parent after.

## Measured numbers
- **Session-114 final check (T+muzzle down 0.03):** face PASS 10/85, skin PASS, build p90 0.62, rider
  1 miss 126 x0.71, lens 0, cloth PASS, neck 0, stance 10/517, legs 2/5, posture 1/67, place p50 1.1
  p90 2.8, size 98%, seen 7/259, hands/chest/steady/slope/side/ground/boots PASS; goggles 5/14 FAIL;
  12 of 48 fail (all external except goggles).
- **goggles ratios (ours vs keys, head-widths):** 9 o.h0.29 m.h0.39 off0.14; 66 o0.37 m0.28 off0.10;
  126 o0.31 m0.29 off0.11; 134 o0.34 m0.34 off0.19; 180 o0.30 m0.28 off0.04; 222 o0.33 m0.25 off0.10;
  357 o0.49 m0.31 off0.28; 450 o0.31 m0.38 off0.10; 471 o0.30 m0.43 off0.13; 477 o0.34 m0.42 off0.07;
  483 o0.34 m0.38 off0.07; 498 o0.32 m0.26 off0.09; 501 o0.32 m0.25 off0.10; 507 o0.30 m0.25 off0.10.
  Gate bands high [0.769,1.3], wide [0.833,1.2], centre <=0.12 hw, 3 misses of 14.
- snow gate x1.40. Lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell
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
- **things** per-thing colour clusters over key frames outside S16/S17, <=12 total.
- **build gate**: [0] median [1.05,1.3] (1.149 const); [1] p90=sorted[465] in [0.6,0.85] over all
  frames; [2] median [0.24,0.42] (0.33); [3] within 5% of median but 5 (1.000).
- **rider gate**: head box area sqrt in [0.75,1.33] at 85 uncut key frames (4 misses).
- **lens gate**: rim verts' max signed distance outside head screen hull, hull widths, 14 side views
  (limit 0.07, 2 misses).
- **cloth gate**: jacket/trousers/boots Lab-median <=13 at 18 frames; render ~x1.4-1.7 above albedo.
- **goggles gate**: rim box vs keys.json, centre/width/height in head-box widths; 3 misses of 14.
- **posture gate**: headOver with BOARD box second point; |ours-orig| <=0.4 head sizes on >=85%/67.
- **skin gate**: medians of hood/face/cheek/muzzle/T over face-near key frames (SPOTS at head-box
  relative [.04,-.53],[.04,-.27],[-.2,0],[-.09,.1],[0,.13] from the face anchor), <=12 Lab (originals
  hood #454684, face #895860, cheek #c07e67, muzzle #8a473f, T #5a2429). CHECK is the arbiter.
- **face gate**: T within 0.2 of head box (x,y) and tilt within 20 deg on >=85% of 85 frames; T is
  head-box RELATIVE so head-box size/depth changes shift it.
- **chest** 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck** reach()[3] within 12% of
  median all but 5 (0.4640 const at LEG_LEN>=0.31); **legs** <=5/517; **stance** <=26/517 crossed.
- **compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z + scaleRoot.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix.

## Gotchas (carry forward every one that still applies)
- **T15p s114 (NEW)**: **face+skin are resolved by moving the T + faceMark + MUZZLE down together
  0.03** (the muzzle must move with the T or the cheek spot lands on it). **goggles is structural**
  (original rim height varies 0.29-0.49 by view, rigid rim can't match; misses in opposite
  directions) - accept it or build a deforming rim; do NOT spend another session re-probing it without
  a new idea. The in-page skin probe's Lab is UNRELIABLE - the check is the arbiter. The `face` probe
  + score-face.mjs are VALIDATED - use for fast face iteration.
- **T15p s113**: face "T too high" bias systematic; LEG_LEN cannot fix it (build >=0.32, face <=0.31).
- **T15p s112**: RIM_SY 0.62; goggles structural.
- **T15p s111/s110**: build [1] p90=sorted[465]; [1] ~ 1.149*q0+0.165; headLift channel (do NOT revert
  - place/between/posture/things depend on it); head screen place = Xh projection (a LEG_LEN change
  does NOT move it but DOES move head DEPTH - watch face/skin).
- **T15p s108**: hem marker (body.userData.hem) is the gate reference - do NOT move it. The build
  channel scales rider.root; unifyRider sW reads rider.root.scale.x; boot scale on an INNER group;
  offline fitters carry OLD rig constants - update before re-fitting.
- **T15p s107**: boot scale inner group; boots #1d2d53+fillT 0.02; jacket #242955+fillT 0.02;
  trousers cream #efe6d8. Skin gate separate - don't touch hood for jacket.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **aimHands runs after the second bridgeLegs and before the ground trick.**
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import/load
  reference/.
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
- **T15p's only blocker: goggles 5/14 (structural, accepted-structural candidate).** Everything else
  in its done-when PASSES at the current src. build/rider/lens/cloth/neck/stance/legs/posture/
  place/between/size/seen/hands/chest/steady/skin/face all PASS.
- **External failing gates** (NOT T15p's): front/extra/deck (T15q), map/sharp/furrow (T15r/T16),
  backdrop (T15n), forest/spruce (T15s), alike (T15t), colour (T05c/T19-21).
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12
  393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.