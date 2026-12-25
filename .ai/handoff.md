# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 113: **T15p PARTIAL — skin FIXED, build+rider PASS, face root-caused, goggles structural.**
Final check `out/check-t15p-s113-final.log` (13 of 48 fail). T15p-owned fails: **face 18/85** and
**goggles 6/14**. Everything else in T15p PASSES: build (soles->hem p90 0.62), rider (1 miss 126
x0.71), lens, cloth, neck, stance 10/517, legs 2/5, posture, place, between, size 98%, seen 7/259,
hands, chest, steady, **skin** (muzzle #874937, all 5 spots within 12).

**What session 113 changed in src/ (committed):**
- `src/models/capybara.js:22` muzzle albedo `#422a32 -> #482c29`. THIS FIXES SKIN (was FAIL at
  session start; the render was 13 Lab too dark). Verified by the CHECK's skin line (not the probe).
- `src/models/capybara.js:48` `LEG_LEN 0.42 -> 0.36`. Keeps build PASS (p90 0.62) with a smaller
  head-depth slide than 0.42. Measured build p90 by LEG_LEN: 0.31->0.598(fail), 0.32->0.6015,
  0.34->~0.61, 0.36->0.62, 0.42->0.625.
- T positions REVERTED to original (tBar y0, tStem y-0.045, faceMark y0) after the T-shift test
  (see below). The TEMP `window.__DIAG` stash in unifyRider is STILL in src (flag-gated, harmless);
  remove only in the FINAL commit.

**THE face problem (root-caused, not yet fixed):** the "T too high" bias is SYSTEMATIC — 11 frames
(78,102,120,126,134,144,150,240,333,342,360) fail even at run2/LEG_LEN 0.31 (face passed there only
on the 12-fail budget). Our carved T + faceMark sit at head-local y=0 (~0.5 of the head box); the
original's T is at ~0.55-0.7 (low on the muzzle, ref `reference/objects/capybara-close.jpg`).
LEG_LEN 0.36 ADDS 7 marginal fails (169,174,180,231,264,345,357, dy 0.20-0.23) via the short-branch
line-of-sight slide. **LEG_LEN CANNOT fix face**: build needs >= ~0.32, face <= ~0.31, no overlap.

**VALIDATED face fix (probe-built, then reverted):** carving the T ~0.03 lower (tBar y 0->-0.03,
tStem -0.045->-0.075, faceMark y 0->-0.03) takes face 18 -> 10/85 PASS. BUT moving the face anchor
down drags the skin SPOTS (anchor-relative) down; the cheek spot [-.2,0] (x ~ -0.07 head-local,
INSIDE the muzzle's x-range) then lands ON the muzzle -> cheek #9a5f5c, 17 too dark, skin FAILS.
**The T-shift and a passing skin-cheek are INCOMPATIBLE without also moving the muzzle/face geometry
or the head box.** Left reverted (skin PASS, face 18).

**goggles 6/14** (budget 3): 9 x1.33, 66 x0.77, 134 0.19 low, 357 x0.64+0.28, 471 x1.44. Structural
(yaw-height parallax f9/f471, deep-head centre f126/f134, permanent f357, + f66). A tilted/wrapping
rim band is the only route to <=3 and conflicts with the lens gate + the look. Not chased.

## Next step (session 114)
1. **Resolve face+skin TOGETHER** (the core of T15p). Options, cheapest first:
   (a) T-shift (carve T 0.03 lower) AND shrink/raise the muzzle so the anchor-relative cheek spot
   stays off the muzzle (e.g. muzzle scale.y or position.y up, or narrower x); re-probe skin.
   (b) Keep the anchor at y=0 and raise the head-box TOP (hood taller / tuft) so the T's normalized
   y drops toward 0.6 WITHOUT moving the anchor (skin spots unaffected); watch rider/size/place.
   (c) Brighten the lower-left cheek vertex colour / face albedo so the spot reads #c07e67 at the
   lower anchor. Iterate with the FAST face probe + a skin probe; confirm with the full check.
2. **goggles** only after 1: structural rim change, or log accepted.
3. **Done-when sheets** once gates pass: `compare S02 S05 S10 S15 --zoom rider`, rendered and LOOKED
   at (head ~half the body, hem at the boots with the cream sliver, boots muted blue, no swells).
4. Remove the TEMP `__DIAG` stash only in the FINAL commit.

## Known residual (accepted, log if chased)
- S15 517-525 furrow direction (T16+T21). goggles f357 permanent; f9/f471 yaw-height; f126/f134
  deep-head centre. rider f126 x0.71 (1 of budget 4). seen 7/259 (limit 10).
- External failing gates (NOT T15p's): front/extra/deck (T15q), map/sharp/furrow (T15r/T16),
  backdrop (T15n), forest/spruce (T15s), alike (T15t), colour (T05c/T19-21). things now PASSES
  (10 colours). bell 327/330/333 "not in the picture" pre-existing (place/between pass anyway).
- S10 glitter/bell-dome/rise, S15 hop grains, S06 144/150 head keys deliberate, S12 426 seen,
  S04 f108 backdrop, S10 f357 legs tear — see prior handoffs.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **FAST face iteration (NEW, session 113):** `node scripts/probe-t15p.mjs face > /tmp/pf.js &&
   node tools/film.mjs eval "$(cat /tmp/pf.js)" > /tmp/pf.json && node scripts/score-face.mjs
   /tmp/pf.json`. Replicates faceSays verbatim; the probe headBox/T projection reproduce the check's
   numbers EXACTLY (validated vs run1/run2). Seconds, not 3 min. The check is still the arbiter for
   skin Lab, but face geometry via this probe is trustworthy.
1. **Other gate probes:** `node scripts/probe-t15p.mjs <build|rider|lens|cloth|reach|diag|goggles|skin>
   > /tmp/p-X.js` then `node tools/film.mjs eval "$(cat /tmp/p-X.js)" > /tmp/p-X.json`. camera =
   `window.__film.camera`; `cam.updateMatrixWorld(true)` before project(); `await window.__film.seek(t/30,{samples:1})`
   first. `diag` needs `window.__DIAG=true` + the stash. The `skin` probe's Lab is UNRELIABLE; use
   the check's skin line. Build p90 = sorted(build[f][1])[465] over 0..516.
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
- **Session-113 final check (LEG_LEN 0.36 + muzzle #482c29, T reverted):** PASS build(rider 126 x0.71)
  skin face-FAIL(18) goggles-FAIL(6) + all other T15p gates. 13 of 48 fail.
- **Session-113 probes:** build p90 by LEG_LEN 0.31->0.598, 0.32->0.6015, 0.36->0.62; face fails by
  LEG_LEN 0.31->11, 0.32->13, 0.34->15, 0.36->18; with T-shift(0.03) at 0.36 -> 10 (PASS) but skin
  cheek 17. goggles ratios (keys.json): 9 0.295/0.750, 66 0.369/0.766, 126 0.305/0.797, 134
  0.337/0.809, 357 0.490/0.859, 471 0.300/0.769. Gate bands h [0.769,1.3], w [0.833,1.2], centre
  <=0.12 hw, 3 misses of 14.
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
- **T15p s113 (NEW)**: **the face "T too high" bias is systematic and LEG_LEN cannot fix it** (build
  vs face windows don't overlap). **The T-shift (carve T 0.03 lower) fixes face but breaks skin
  cheek** (the anchor-relative cheek spot lands on the muzzle). Resolve face+skin together. **The
  in-page skin probe's Lab is UNRELIABLE - the check is the arbiter.** The new `face` probe +
  scripts/score-face.mjs are VALIDATED (reproduce the check exactly) - use them for fast face
  iteration.
- **T15p s112**: LEG_LEN 0.42 fixes build but regresses face; RIM_SY 0.62; goggles structural.
- **T15p s111/s110**: build [1] p90=sorted[465]; [1] ~ 1.149*q0+0.165; headLift channel (do NOT
  revert - place/between/posture/things depend on it); head screen place = Xh projection (a LEG_LEN
  change does NOT move it but DOES move head DEPTH - watch face/skin); headLift typed-lift->screen-y
  map is NOT affine.
- **T15p s108**: hem marker (body.userData.hem) is the gate reference - do NOT move it. The build
  channel scales rider.root; unifyRider sW reads rider.root.scale.x; boot scale on an INNER group;
  offline fitters carry OLD rig constants - update before re-fitting.
- **T15p s107**: boot scale inner group; boots #1d2d53+fillT 0.02; jacket #242955+fillT 0.02;
  trousers cream #efe6d8. Skin gate (hood #454684 etc.) separate - don't touch hood for jacket.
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
  (EXCEPTION: T15m head compensation keeps the world head transform exact; a LEG_LEN change does NOT
  move the head's screen place but DOES move its depth).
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
- face gate pre-existing: 108 S04 tilt, 144/150 S06 T place (part of the 18/85).

## Known problems / blockers
- **T15p's remaining blockers: face 18/85 (systematic T-too-high; T-shift validated but conflicts
  with skin cheek - resolve together) and goggles 6/14 (structural).** build/rider/lens/cloth/neck/
  stance/legs/posture/place/between/size/seen/hands/chest/skin all PASS at LEG_LEN 0.36 + muzzle
  #482c29.
- **External failing gates** (NOT T15p's): front/extra/deck (T15q), map/sharp/furrow (T15r/T16),
  backdrop (T15n), forest/spruce (T15s), alike (T15t), colour (T05c/T19-21).
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12
  393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.