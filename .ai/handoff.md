# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 118: **T15p PARTIAL — the `things` board-extra fix is STILL open (13 vs cap 12) but the fix
space is now narrow, measured and tool-supported.** Everything else in T15p's done-when PASSES with
the current src (goggles 3/14, lens 0, cloth, black, body rows stable, build/rider/skin/face/
hands/chest/stance/steady/legs/posture/place/between/size all PASS). This session ran THREE dbg
checks (out/check-t15p-s118-{fixa,fixb,fixc}.log, each ~3.5 min) and rejected three fix candidates
with dump data (decisions.md session 118). Current src = T1 rim (RIM_SY 0.72, RIM_CY 0.062,
RIM_SB 1.05, RIM_Y0 -0.02, RIM_Z0 0.016, RIM_TL -0.15) + boot fillT 0.028 + boot fillCol
"#363a6d" + the new `fillCol` mechanism in src/shadefill.js + lens reverted to fill the rim
outline exactly (comment in capybara.js ~636). LENS_INSET is GONE (reverted). Checks this session
(deterministic, same-src byte-identical): fixa = lens shrink 0.87 → things 13, board extra
#202b6b o5 r14 (IDENTICAL verdict to T1; only 16 samples changed, all f426). fixb = fillT 0.028
only → things 13, extra #243275 o5 r15. fixc = +fillCol #363a6d → things 13, extra #2b2f74 o4 r15.
Base (af645b7) is things 12 (PASS) — the target.

## Root cause (PROVEN + EXTENDED, do not re-litigate)
The things gate's board-extra row is knife-edge on the ROUNDED original share of the remake's
dark-indigo cluster vs 0.4×the rounded remake share (boundary o>=1848 of 33600 at r=14; at r=15
the boundary is o>=6 i.e. >=2016). Measured dark-cluster centroids (scripts/dbg-margin.py on the
DBG_TAG dumps; dump coords [L/2, a, b]):
- base (af645b7):  [10.487 19.817 -38.618]  o1852 r4773  → o rounds 6, PASS
- t1 (s116 rim):   [10.478 19.831 -38.635]  o1845 r4770  → o rounds 5, extra (the regression)
- fixb (fillT.028):[12.026 18.892 -39.671]  o1819 r4993  → extra (b moved WRONG way)
- fixc (+fc#363a6d):[11.762 21.832 -40.110] o1465 r5064  → extra (a AND b wrong way)
- original's own dark cluster #363a6d sits at [13.245 13.64 -30.29].
o is HYPERSITIVE to the centroid's distance from the original cluster (that cluster is dense inside
the 13 Lab tolerance): distance 10.7 → o 1845; 5.6 → o ~2900 (extra OFF, scripts/dbg-simB-hue.py).
The needed sample-space move on the boot-dominated (darkest) ball members is ≈ (dL/2 +0..0.5,
a −6, b +10). WHY the naive guesses failed: the ball core is ACES toe-crushed near-black
(rgb (1,8,80) → Lab [3.4, 28.2, −43.1], chroma EXAGGERATED by the toe); the boot emissive is its
own very blue #1d2d53 (Lab a 7.0, b −25.2). A LUMINANCE lift escapes the toe and converges a/b
toward the emissive's true hue (the direction needed); but #363a6d as fillCol is MORE magenta/blue
in Lab (a 13.6, b −30.3) than the albedo, so it cancels the convergence (fixc). The 202 base-vs-T1
changed samples are RIM-driven (lens shrink changed only 16) and the rim is LOCKED (goggles 3/14).

## Next step (session 119) — sweep the fillCol VALUE, then close T15p
The mechanism (fillCol override in src/shadefill.js: emissive hue = fillCol, emissive luminance
stays fillT via k = ft/lum(fillCol), albedo cut unchanged so the lit side keeps its calibration)
is BUILT and exercised; only the boot's fillCol VALUE + fillT are wrong. Candidates (each = one
`DBG_TAG=<tag> node scripts/dbg-film.mjs check` ~3.5 min, then `python3 scripts/things-groups.py
out/dbg-mix-board-<tag>.json` + `python3 scripts/dbg-margin.py out/dbg-mix-board-<tag>.json`; the
gate verdict in the log is the arbiter; body rows must stay lack [(15,7)] extra [] — check
out/dbg-mix-body-<tag>.json too):
1. **fillT 0.045 + fillCol "#3f4250"** (neutral dark slate, a ~2-4, b ~-8..-12): toe escape does
   the a/b convergence, the neutral hue does not fight it. Cloth: the neutral fillCol pulls the
   too-magenta lit render (#404178, Lab a 15.3) toward the target #314373 (a 8.4) — expect the
   cloth distance to IMPROVE from ~8; verify cloth/black/body rows in the same log.
2. If o overshoots past the original cluster (a/b too neutral → centroid past [13.2,13.6,−30.3]):
   back the fillCol toward blue, e.g. "#383c52" or "#3a3f5e"; if o undershoots, go more neutral or
   raise fillT to 0.05.
3. Keep fillT <= ~0.05: above that the emissive is >45% of the lit luminance and the lit-side hue
   drag starts to cost the cloth gate (headroom was 8.0 of 13 at fillT 0.028; recompute if needed).
When the dump shows board extra OFF (o >= 6 rounded, or r <= 13 with o 5) AND body rows stable:
full `node tools/film.mjs check` (expect 11 of 48 fail: front, extra, deck, map, backdrop, forest,
alike, sharp, furrow, spruce, colour — all external), then the done-when sheets
`compare S02 S05 S10 S15 --zoom rider` (LOOK at them) and `object capybara`, then REMOVE the TEMP
__DIAG stash (src/models/capybara.js ~line 935: `if (window.__DIAG) window.__diag = {...}`; only
scripts/probe-t15p.mjs `diag` uses it), tick T15p [x] with a NOTE, rewrite handoff, commit.
Do NOT re-litigate: the rim params (goggles 3/14 at the edge, frames 9/126 pass by <=1 px), the
lens geometry (reverted, fills the rim outline), tools/film.mjs, the gate, or the L-only / #363a6d
fixes (measured above).

## Known residual (accepted, log if chased)
- goggles 3/14 = budget, at the edge: 134 off 0.19, 357 h0.67+o0.23, 471 h1.38; 9 (rh 1.27) and 126
  (off 0.12) pass by <=1 px - deterministic, do NOT perturb the rim params casually.
- face 10/85 residual: 78/120/126/134, 102, 144/150, 264/357/360. rider 0 misses. seen 7/259.
  S02 head-turn 32/39/49 (T05c/T19). S05 upright pose (T19). S15 517-525 furrow (T16+T21).
- **S05 120-134 renders with the head tilted back and the legs swung up over the chest in the
  current env** (the state the checks see) - T19/T09 owns it; do NOT "fix" it inside T15p.
- External failing gates (NOT T15p's): front/extra/deck (T15q), map/sharp/furrow (T15r/T16),
  backdrop (T15n), forest/spruce (T15s), alike (T15t), colour (T05c/T19-21). bell 327/333 "not in
  the picture" pre-existing (place/between pass anyway).
- things lacks at the cap besides the board extra: body #804f53 (15 vs 7), banner2026 #a45254
  (13 vs 28), board #65556f (8-9 vs 20), snowman #7c364f (2 vs 16), bauble ×2 lacks + ×3 extras,
  stocking #883a59 (3 vs 26), beanie #570017 (12 vs 37), house #9a8b97 (16 vs 35). All thin or
  structural; only the board extra is T15p's.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **things loop (the T15p arbiter):** `DBG_TAG=<tag> node scripts/dbg-film.mjs check` (~3.5 min,
   renders its own stills, writes out/dbg-mix-{board,body}-<tag>.json) →
   `python3 scripts/things-groups.py out/dbg-mix-board-<tag>.json` (faithful groups()/share()
   replica: kept clusters, lack/extra verdicts) → `python3 scripts/dbg-margin.py <dump...>` (exact
   o/r counts + centroid + boundary sensitivity) → `python3 scripts/dbg-simB-hue.py <dump>` (hue
   sweep: shift darkest f fraction of the ball by (dL,da,db), print centroid/dist/o/r/extra) →
   `python3 scripts/dbg-diff.py <dumpA> <dumpB>` (per-frame changed-sample list + into/out-of-dark
   counts). scripts/things-gate.py's PIL resampling is NOT faithful - discard.
1. **Goggles/lens/face:** scripts/probe-t15p.mjs (goggles/lens/face/diag) + scripts/score-goggles.py
   / score-face.mjs; scripts/search-goggles.mjs (grid ~4 s, combo ~1 s, conservative).
2. **Pixel work:** `node tools/film.mjs still <frames> --samples 4` writes shots/still/NNNN.jpg
   (FOUR-digit, 720x1280 PORTRAIT); baseline reference stills in out/still-base (af645b7 capybara);
   scripts/diff-board2.py = board-box pixel diff (OLD/NEW dirs at the top). reference/frames are
   THREE-digit; still/compare/strip frame args need the `f` prefix.
3. Board-box colour forensics (used this session): crop keys.json boxes['board'] (+margin) from
   reference/frames/NNN.jpg and shots/still/NNNN.jpg side by side; dark-indigo mask = Lab L<35,
   b<-20, B>R; per-frame medians showed ref (58,57,118) vs rem (27,36,108) at f192.
4. `check` opens its player page at the END of the run: never edit src/ while a check runs; never
   two film.mjs commands in parallel. In-page eval CANNOT fetch /reference/* (403 stolen-guard -
   correct, keep it).
5. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().
6. In-page capture gotchas (s115): parked camera projects EVERY frame through the last seek's
   camera; `matrixWorld.elements` is a LIVE array (slice it); head-box near-plane test is
   `camera-space z <= -cam.near`.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour can bloom; (b) the surface
behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels need an
emissive drive. withLabel sizes the halo from geometry. boundingBox SETS the material colour to the
`unlit` argument at every unlit frame and RE-PARENTS the mesh - re-add it under its parent after.

## Measured numbers
- s118 fixc check (= current src): things 13 (board extra #2b2f74 o4 r15); cloth PASS (boots
  #45427c vs #314373); black PASS 3/117; body lack [(15,7)] extra []; goggles PASS 3/14; lens PASS;
  build/rider/skin/face/hands/chest/stance/steady/legs/posture/place/between/size ALL PASS; the 11
  external fails as listed above. fixa/fixb logs hold the same gate set with their own board extras.
- Board-box dark-indigo per-frame medians (f192): ref (58,57,118) Lab [27.4,19.4,-34.6] 11.5% of
  box; rem (27,36,108) Lab [18.5,23.4,-43.4] 26.5%. f426: ref (50,50,101) 17.3%; rem (11,31,96) 20%.
- Goggles gate at T1: 9 ok | 66 ok | 126 ok | 134 MISS | 180 ok | 222 ok | 357 MISS | 450 ok |
  471 MISS | 477 ok | 483 ok | 498 ok | 501 ok | 507 ok. Bands: wide [0.833,1.2], high [0.769,1.3],
  centre <=0.12 hw, 3 misses of 14.
- Snow gate x1.38-1.40. Lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234,
  bell 284-302, wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463.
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
- **things** per-thing colour clusters over key frames outside S16/S17, <=12 total; mixAdd samples
  the middle 80% of each box at 20x20 from the original image in the ORIGINAL box and the remake
  image in the REMAKE box (Chrome canvas resampling - PIL replicas differ!); 5 clusters kept >=12%;
  lack = remake share < 0.5 x original share; EXTRA = remake cluster whose ROUNDED original share <
  0.4 x ROUNDED remake share (knife-edge on the rounded shares); tol 13 on Lab [L/2,a,b] - ONLY L
  is halved in the dump, a and b are full Lab. The board remake board-box samples come from the 84
  key frames listed in scripts/diff-board2.py's filter.
- **build gate**: [0] median [1.05,1.3] (1.149 const); [1] p90=sorted[465] in [0.6,0.85] over all
  frames; [2] median [0.24,0.42] (0.33); [3] within 5% of median but 5 (1.000).
- **rider gate**: head box area sqrt in [0.75,1.33] at 85 uncut key frames (4 misses).
- **lens gate**: rim verts' max signed distance outside head screen hull, hull widths, 14 side
  views (limit 0.07, 2 misses).
- **cloth gate**: jacket/trousers/boots Lab-median <=13 at 18 frames; render ~x1.4-1.7 above albedo.
- **goggles gate**: rim box vs keys.json, centre/width/height in head-box widths; 3 misses of 14.
  The rim mesh IS inside the measured head box (opacity 0.55 > the 0.1 exclusion).
- **posture gate**: headOver with BOARD box second point; |ours-orig| <=0.4 head sizes on >=85%/67.
- **skin gate**: medians of hood/face/cheek/muzzle/T over face-near key frames (SPOTS at head-box
  relative [.04,-.53],[.04,-.27],[-.2,0],[-.09,.1],[0,.13] from the face anchor), <=12 Lab
  (originals hood #454684, face #895860, cheek #c07e67, muzzle #8a473f, T #5a2429). CHECK is the
  arbiter; the in-page skin probe's Lab is UNRELIABLE.
- **face gate**: T within 0.2 of head box (x,y) and tilt within 20 deg on >=85% of 85 frames; T is
  head-box RELATIVE so head-box size/depth changes shift it.
- **chest** 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck** reach()[3] within 12% of
  median all but 5 (0.4640 const at LEG_LEN>=0.31); **legs** <=5/517; **stance** <=26/517 crossed.
- **compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z + scaleRoot.
- **FPS = 30**.
- **shade fill (src/shadefill.js)**: full-shade luminance IS fillT (k = ft/lum, emissive luminance
  = ft); the albedo cut `cut = ft/(mapLum*lumAlbedo*FILL_LIT)` cancels the fill on the lit side by
  construction (lit luminance = lumAlbedo*FILL_LIT regardless of ft); the emissive is
  ft/(lumAlbedo*4) of the LIT luminance, so its HUE drags the lit render toward the fill colour -
  keep fillT <= ~0.05 and fillCol hues near the lit render's hue for gated materials. `fillCol`
  (s118) overrides the emissive hue only. ACES toe: below ~Y 0.02 the rendered Lab chroma is
  EXAGGERATED (near-black boot emissive renders (1,8,80) = Lab a 28/b -43 vs true a 7/b -25) -
  lifting luminance out of the toe converges a/b toward the true emissive hue.

## Gotchas (carry forward every one that still applies)
- **T15p s118 (NEW)**: the things board-extra is a CENTROID-DISTANCE knife-edge: o counts original
  samples within 13 of the REMAKE dark centroid; the original dark cluster is dense inside 13, so
  halving the centroid-to-original-cluster distance doubles o. Judge fixes by dbg-margin.py's exact
  o count vs the 1848 boundary and by the hue sweep, NOT by pixels. `things` is at its cap (12) -
  check it after every rider-side edit. The body #804f53 lack row (15 vs 7) is ALSO knife-edge -
  watch it after any fix (stable across all three s118 candidates). Never edit tools/film.mjs or
  the gate; scripts/dbg-film.mjs is a COPY (the dump lives at ~line 490).
- **T15p s117**: baseline reference is out/still-base (af645b7 capybara, current env); /tmp/still-old
  and /tmp/things-boxes.json (s116) are STALE - discarded.
- **T15p s116**: the goggles rim params are locked unless a things fix forces a re-choice (then
  re-probe goggles+lens+things for any candidate). The calibrated search is conservative (predicted
  misses CONTAIN real misses).
- **T15p s114**: face+skin resolved by moving T + faceMark + MUZZLE down together 0.03 (muzzle must
  move with the T or the cheek spot lands on it). The `face` probe + score-face.mjs are VALIDATED.
- **T15p s113**: face "T too high" bias systematic; LEG_LEN cannot fix it (build >=0.32, face <=0.31).
- **T15p s111/s110**: build [1] p90=sorted[465]; [1] ~ 1.149*q0+0.165; headLift channel (do NOT
  revert - place/between/posture/things depend on it); head screen place = Xh projection (a
  LEG_LEN change does NOT move it but DOES move head DEPTH - watch face/skin).
- **T15p s108**: hem marker (body.userData.hem) is the gate reference - do NOT move it. The build
  channel scales rider.root; unifyRider sW reads rider.root.scale.x; boot scale on an INNER group;
  offline fitters carry OLD rig constants - update before re-fitting.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **aimHands runs after the second bridgeLegs and before the ground trick.**
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import/load
  reference/.
- **The 554->555 join is seamless by typed equality**: s16/s17 scaleRoot + clothY + focus 24 equal.
- **Banner trim/studs/digits are CHILDREN of the cloth**; glyph fill = textCanvas `fill` (0.75).
- **S06 144/150 head keys are deliberate pre-solve**; restore after any full head re-type.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **Head keys change the rider SILHOUETTE**: after ANY head reshape, watch things and place.
- Per-material fill override (fillT/noCut/fillCol) is surgical; a GLOBAL sky/hemi raise was rejected.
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
- **T15p's blocker: the `things` board-extra row** (13 vs 12). Fix space narrowed to the boot
  fillCol VALUE + fillT (Next step above); mechanism built; three candidates measured and rejected.
- **External failing gates** (NOT T15p's): front/extra/deck (T15q), map/sharp/furrow (T15r/T16),
  backdrop (T15n), forest/spruce (T15s), alike (T15t), colour (T05c/T19-21).
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i/T15g2 residuals (accepted)**: 264 sliver; 272 size; S10 339-347/353; S05 upright; S12 393/399.
- Hands near-branch residuals (accepted): S12 405, S07 170/174, S15 507.