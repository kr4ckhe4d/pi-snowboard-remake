# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 115: **T15p PARTIAL — goggles only, now as a SEARCH, not a guess.** Everything else in
T15p's done-when PASSES at the current src (s114 state; baseline check `out/check-t15p-s115-base.log`,
12 of 48 fail: front, extra, goggles, deck, map, backdrop, forest, alike, sharp, furrow, spruce, colour).
Session 115 proved goal_complete needs the goggles line to pass (`check --final` runs the same gates),
so s114's "accept goggles and close" route is REJECTED (it would block the project forever; logged in
decisions.md). Built the rigourous tool instead:
- **scripts/search-goggles.mjs** — in-page parametric search over RIGID rim geometry: rebuilds the rim
  curve from 6 params (SY height scale about RIM_CY, Y0 vertical shift, WR side-depth wrap, Z0 standoff,
  SB lower-lobe scale, TL plane tilt about x), projects it at the 14 goggles key frames and scores with
  gogglesSay's exact math (incl. the rim mesh INSIDE the measured head box, re-unioned per combo; per-frame
  head matrix AND view-projection captured at seek time). 864-combo grid, seconds per run.
- **scripts/score-goggles.py** — scores a `probe-t15p.mjs goggles` output against keys.json (replicates
  gogglesSay; prints rw/rh/off per frame + miss count). Validated: reproduces the check's 5 misses exactly.
- Search result: a STABLE 3-miss basin (= budget): {SY 0.70, Y0 -0.02, WR 0, Z0 0.011–0.014, SB 1.15,
  TL 0.05–0.25}; residuals 134:o0.19, 357:h0.66+o0.22, 471:h1.38 — the head-box/pose-mismatch frames.
  Max-min margin over passing frames only ~1.001. TYPED it into capybara.js (RIM_SY 0.70, RIM_SB 1.15,
  RIM_Y0 -0.02, RIM_TL 0.15, RIM_Z0 0.011) and the REAL-mesh goggles probe gave **5 misses** (9 h1.36,
  126 o0.12, 134 o0.19, 357 h0.71 o0.22, 471 h1.46): the search's control-point rim box omits the tube
  radius (~+2 px per side), which flips the tall frames over the height ceiling. lens probe with the typed
  rim: 0/14 misses (the tilt/standoff do NOT break the lens gate). **src REVERTED** to the s114 baseline
  (git checkout src/models/capybara.js); the two scripts are kept and committed.

## Next step (session 116)
Make the goggles gate pass with the search tool (T15p's only open line):
1. Add the TUBE MARGIN to the search's scored rim box: after projecting the control points, inflate
   b by t px per side with t = 0.004 * (rimw_px / 0.31) (0.31 = outline width in head-local units;
   the TubeGeometry radius is 0.004). Validate the inflated search against the typed-rim real-mesh
   numbers above (it should now predict ~5 misses for the basin, i.e. match the probe).
2. Re-run the grid (widen: SY 0.60–0.78 step 0.02, Y0 -0.03..0 step 0.005, SB 1.0–1.3, TL -0.2..0.3,
   Z0 0.004–0.016, WR 0–0.06), rank by (misses, max-min margin), take the best n<=3 combo.
3. Type it into capybara.js rimPts (pattern in the reverted diff / decisions.md s115: map y through
   RIM_SY, RIM_SB below RIM_CY, + RIM_Y0, z = surfZ + RIM_Z0 - RIM_TL*(y-RIM_CY)); probe goggles +
   lens on the real mesh (seconds); iterate params against the REAL-mesh probe, not the search, once
   close; then a FULL check (the rim sits in the measured head box at 134 — watch rider/face/skin/
   place for a head-box ripple) and the done-when sheets S02/S05/S10/S15 --zoom rider + a look at
   `object capybara` (the rim is now ~13% taller, lobes deeper, plane tilted: check it still reads as
   the original's thin pale line). Remove the TEMP `window.__DIAG` stash in unifyRider in the FINAL
   commit only.
4. If NO combo passes on the real mesh after an honest attempt: the rigid rim is proven structurally
   incapable; then the project-level decision is T15p stays [~] (goal_complete blocked) — do not
   silently accept; record it and pick the least-bad residual set (<=5 misses, no regression).

## Known residual (accepted, log if chased)
- goggles 5/14 structural at baseline (9 h1.33+o0.14, 66 h0.77, 134 o0.19, 357 h0.64+o0.28, 471 h1.44+o0.13).
  face 10/85 residual: 78/120/126/134, 102, 144/150, 264/357/360. rider f126 x0.71 (1 of budget 4).
  seen 7/259 (limit 10). S02 head-turn 32/39/49 (T05c/T19). S05 upright pose (T19). S15 517-525 furrow (T16+T21).
- External failing gates (NOT T15p's): front/extra/deck (T15q), map/sharp/furrow (T15r/T16), backdrop
  (T15n), forest/spruce (T15s), alike (T15t), colour (T05c/T19-21). bell 327/333 "not in the picture"
  pre-existing (place/between pass anyway).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **FAST face iteration:** `node scripts/probe-t15p.mjs face > /tmp/pf.js && node tools/film.mjs eval
   "$(cat /tmp/pf.js)" > /tmp/pf.json && node scripts/score-face.mjs /tmp/pf.json`.
1. **Goggles (NEW, validated):** `node scripts/probe-t15p.mjs goggles > /tmp/p-gog.js && node tools/film.mjs
   eval "$(cat /tmp/p-gog.js)" > /tmp/p-gog.json && python3 scripts/score-goggles.py /tmp/p-gog.json`.
   **Search:** `node scripts/search-goggles.mjs > /tmp/p-search.js && node tools/film.mjs eval "$(cat /tmp/p-search.js)"`.
   camera = `window.__film.camera`; `cam.updateMatrixWorld(true)` before project(); `await window.__film.seek(t/30,{samples:1})` first.
   `diag` needs `window.__DIAG=true` + the stash. The `skin` probe's Lab is UNRELIABLE (use RGB only);
   the check's skin line is the arbiter. Build p90 = sorted(build[f][1])[465].
2. Trees dark%: stills --samples 4 then `python3 scripts/probe-t15e.py`. Things loop: scripts/
   things-boxes.mjs + things-gate.py.
3. `check` opens its player page at the END of the run: never edit src/ while a check runs. ~3 min;
   never two film.mjs commands in parallel.
4. Renders: stills at shots/still/NNNN.jpg (FOUR-digit, 720x1280 PORTRAIT); reference/frames are
   THREE-digit. compare --zoom rider does NOT print posture; the check does.
5. git stash / checkout one file for bisects is safe (restore after).
6. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().
7. **In-page capture gotchas (bit session 115, all three):** a parked camera projects EVERY frame
   through the last seek's camera (capture the view-projection per frame); `matrixWorld.elements` is a
   LIVE array (slice it); the head-box near-plane test is `camera-space z <= -cam.near` (the probe's
   `if (v.z > -cam.near) continue;` inverted = collects nothing; world-space z also wrong).

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour can bloom; (b) the surface
behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels need an
emissive drive. withLabel sizes the halo from geometry. boundingBox SETS the material colour to the
`unlit` argument at every unlit frame and RE-PARENTS the mesh - re-add it under its parent after.

## Measured numbers
- **Session-115 baseline check (s114 src):** 12 of 48 fail (list above); goggles 5/14; face PASS 10/85;
  skin PASS; build p90 0.62; rider 1 miss 126; lens 0; cloth/neck/stance/legs/posture/place/between/
  size/seen/hands/chest/steady PASS.
- **Goggles ratios at baseline (ours vs keys, head-widths):** 9 o.h0.29 m.h0.39 off0.14; 66 o0.37 m0.28
  off0.10; 126 o0.31 m0.29 off0.11; 134 o0.34 m0.34 off0.19; 180 o0.30 m0.28 off0.04; 222 o0.33 m0.25
  off0.10; 357 o0.49 m0.31 off0.28; 450 o0.31 m0.38 off0.10; 471 o0.30 m0.43 off0.13; 477 o0.34 m0.42
  off0.07; 483 o0.34 m0.38 off0.07; 498 o0.32 m0.26 off0.09; 501 o0.32 m0.25 off0.10; 507 o0.30 m0.25
  off0.10. Gate bands: wide [0.833,1.2], high [0.769,1.3], centre <=0.12 hw, 3 misses of 14.
  Head-box hw ratio ours/orig at the 14 frames: 0.96, 1.03, 0.78, 0.89, 0.90, 0.87, 1.29, 1.09, 0.98,
  0.92, 0.98, 1.09, 0.89, 0.92 (the 0.78/1.29 outliers drive the 126/134/357 residuals).
  T-anchor error dTy (ours minus orig, head-box hw, y down): +0.10, +0.06, -0.34, -0.46, -0.07, +0.08,
  +0.21, +0.03, +0.21, +0.13, +0.14, +0.06, +0.06, +0.12 — the centre misses are this, not rim size
  (our rim centre matches the original's to +-0.1 except 126/134).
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
  The rim mesh IS inside the measured head box (opacity 0.55 > the 0.1 exclusion).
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
- **T15p s115 (NEW)**: the goggles search tool is VALIDATED against the probe but its rim box omits the
  TUBE radius (+2 px/side) — inflate before trusting margins. The basin {SY .70, Y0 -.02, Z0 .011,
  SB 1.15, TL .15} types cleanly but probes 5/14 on the real mesh; lens stays 0/14 with it. The
  centre misses are the T-ANCHOR error dTy (face-gate residual), not rim placement. In-page captures:
  per-frame vp matrix, slice matrixWorld.elements, near test `camera-space z <= -near`.
- **T15p s114**: face+skin resolved by moving T + faceMark + MUZZLE down together 0.03 (muzzle must
  move with the T or the cheek spot lands on it). goggles structural at baseline; do NOT re-probe it
  without the new search tool or a new idea. The in-page skin probe's Lab is UNRELIABLE - the check is
  the arbiter. The `face` probe + score-face.mjs are VALIDATED - use for fast face iteration.
- **T15p s113**: face "T too high" bias systematic; LEG_LEN cannot fix it (build >=0.32, face <=0.31).
- **T15p s111/s110**: build [1] p90=sorted[465]; [1] ~ 1.149*q0+0.165; headLift channel (do NOT revert
  - place/between/posture/things depend on it); head screen place = Xh projection (a LEG_LEN change
  does NOT move it but DOES move head DEPTH - watch face/skin).
- **T15p s108**: hem marker (body.userData.hem) is the gate reference - do NOT move it. The build
  channel scales rider.root; unifyRider sW reads rider.root.scale.x; boot scale on an INNER group;
  offline fitters carry OLD rig constants - update before re-fitting.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **aimHands runs after the second bridgeLegs and before the ground trick.**
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import/load reference/.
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
- **T15p's only blocker: goggles 5/14.** The search tool (s115) is the route; the typed basin probes
  5/14 on the real mesh because the search omits the tube margin - fix that first (Next step 1).
- **External failing gates** (NOT T15p's): front/extra/deck (T15q), map/sharp/furrow (T15r/T16),
  backdrop (T15n), forest/spruce (T15s), alike (T15t), colour (T05c/T19-21).
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12 393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.