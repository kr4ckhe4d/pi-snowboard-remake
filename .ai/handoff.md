# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15g1 ("The rider's build and the posture", split of T15g in session 70) is **PARTIAL** (commit 72f4f0c).
The model rebuild is IN and smoke-rendered (stills f60/f300/f333/f450, no page errors; f300 shows the new
build: head about half the body box, short flared jacket with the hem at the boots, sliver of trouser).
The FULL CHECK HAS NOT RUN SINCE THE REBUILD - every pose track in s01-s15 was fitted against the OLD
long-torso build, so place/size/face/stance will have moved and the poses need refitting before posture
can pass. Baseline at session start (out/check-t15g-start.log, identical to run-4 of T15d): PASS
contract/cuts/repeat/ground/side/steady/stance/boots/face/skin/things/black/labels/glow/texts/player/
own work/errors; FAIL place/between/shape/size(88%)/horizon/slope(4/80)/posture(33/67, median 1.76 vs
1.38) = the new-tool geometry gates (T15g/T15h) + trees/snow/colour.

## What session 70 changed (do not revert)
1. **Diagnosis** (rebuild the tables with /tmp/posture-orig.py and /tmp/posture-cmp.py if needed - they
   read reference/keys.json + out/check.json): the remake's head box is the right ABSOLUTE size (sizeH
   median 0.95) but the body box is 1.16x too tall, so the head centre sits 25-86 px ABOVE the original's
   at every posture frame and the median posture is 1.76 vs 1.38 head sizes; at the crouch frames
   (102/108/204/273/282/291/333/345/426/444/450/454/483) the original's head/body height ratio is
   0.55-0.73 and the remake's 0.29-0.49 - it never bends. The remaining fails with big dLR (144/170/174/
   192/300/426/444) are pose-projection (lean/bodyTurn), not build.
2. **src/models/capybara.js rebuilt to the original build** (reference/objects/capybara.jpg frames
   471/507/330): HIP_Y 0.30->0.225, LEG_LEN 0.226->0.165, head.position.y 0.74->0.58 (head GEOMETRY
   untouched, so the face solve stays valid for a pure translation), jacket profile shortened and
   flared (y 0.185..0.500, hem torus 0.195 r 0.168, collar 0.487), zip 0.21..0.465 + pull 0.452,
   drawcords 0.415/0.382, pockets 0.285, arms shorter (shoulder y 0.405, upper 0.15, mitten -0.235),
   legs a sliver (pad -0.075, ribs 0.104/0.088/0.072), `export const BODY_CEN = 0.40` (the body-box
   centre for the riderScale pivot). Standing ratios now: head box / body box ~0.49, s/body ~0.48
   (original 0.47-0.50 standing, 0.55-0.73 crouched).
3. **`bridgeLegs(rider)` exported from capybara.js** - the leg bridge (hip anchor -> boot top anchor,
   boot-local (0,0.185,0)) PLUS the T15g1 tuck: when a hip-to-boot span exceeds LEG_LEN*1.12 the hip
   slides down toward the boot along the span (a knee bend) and `body.position.y += tuckY` so the jacket
   and head come down with it; per-leg scale clamped to LEG_LEN*1.02 so no leg stretches like rubber
   (f352/f360). main.js applyShot now calls it (the inline loop is gone) and so do setPose in
   scripts/fit-t02.mjs, fit-t10c.mjs, fit-t10d.mjs, probe-t10d.mjs; their pivot line is now
   `0.07 + BODY_CEN * (1 - rk)`. DO NOT set rider.body.position.y after bridgeLegs - it adds the tuck.
4. **main.js**: `const CROUCH_DROP = 0.10`; new pose channel `crouch` (read every applyShot, default 0):
   `rider.body.position.y = 0.07 + BODY_CEN * (1 - rk) - CROUCH_DROP * cr`. First-pass crouch tracks
   typed (UNTIRED, tune against the posture numbers): s04 [[102,.7],[108,.75],[114,.6]],
   s07 [[204,.6]], s10 [[273,.9],[282,.9],[291,.8],[333,.8],[339,.6],[345,.5],[354,.3]],
   s12 [[426,.6],[444,.7],[450,.8],[454,.8]], s13 [[455,.7],[459,.5]], s14 [[483,.6]].

## Next step (session 71) - the refit, in this order
1. **Full check FIRST** (`node tools/film.mjs check`, ~3 min) to see where the rebuild landed: posture
   should drop a lot (the build alone moves the head ~0.4 head sizes down) but place/size/face/stance/
   boots may have moved. Save the log (out/check-t15g1-run1.log).
2. **Refit the poses with scripts/fit-t02.mjs** (offline, imports the model so it already uses the new
   build). WARNING: its plain mode refits yaw/lean/boardYaw/boardPitch/boardRoll per key INDEPENDENTLY -
   that would break `steady` (the board chain came from fit-t10c/t10d). Add a `--freepose` flag that
   frees only [0,1,2,4,9,10,11] (root x/y/z, lean, boardOff) like the existing RECENTER mode frees
   [0,1,2,9,10,11]; keep the board channels locked as they are. Run it for s01..s15, type the printed
   `fN: pos [...] lean L boardOff [...]` lines into the pos/lean/boardOff tracks of src/shots/sXX.js
   (no typing script exists yet - write one that parses those lines and rewrites/inserts track keys).
3. **Re-solve the head**: scripts/solve-head.mjs (in-page, one page session per chunk) then
   scripts/type-head.mjs - the body pose (lean/yaw/bodyTurn/root) changed, so the head nod/turn/tilt at
   the 84 face frames must be re-solved. Re-run the head solve after ANY change to bodyTurn/yaw/lean.
4. **Retune or remove the riderScale dips** - they were compensating the too-tall build and they make
   posture WORSE (riderScale shrinks the head box s faster than it drops the head centre: S09 240 with
   rk 0.75 reads up 1.92 vs the original 1.43). Candidates to try at 1: s09 (0.75->1), s12 (0.69-0.8 ->
   1), s13 (0.75 -> 1), s14 (0.92 -> 1), with their boardScale := riderScale tracks; check the SIZE line
   after each (the dips also held body boxes in x0.75-1.33 on those shots). headScale dips (s04 114/119,
   s05, s11, s15) are head-SIZE reads against camera distance - leave unless size regresses. s01's 0.85
   is a pose read (arms over torso) - leave.
5. **Tune the crouch values** against the posture line (the gate prints per-frame up/left-right);
   crouch 1.0 drops the body 0.10 body-local ~ 0.25 head sizes, lean adds more at the fold frames.
6. When posture passes: look at `compare S02 S05 S12 --zoom rider` (the done-when sheet) and tick T15g1.
   T15g2 (slope S10 340-347/360 + S15 498/501, hip-hang of S02/S04/S05/S12/S13) is the next task after.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Render the frame set (78 frames, samples 4): `node tools/film.mjs still f0 f9 f21 f31 f51 f54 f57
   f60 f66 f72 f77 f90 f96 f102 f108 f114 f120 f126 f134 f135 f138 f144 f150 f180 f186 f192 f198 f212
   f222 f231 f239 f240 f249 f264 f272 f273 f282 f291 f300 f315 f321 f327 f333 f345 f348 f351 f354 f357
   f360 f366 f372 f384 f392 f393 f399 f405 f414 f426 f435 f444 f450 f454 f455 f459 f463 f464 f471 f477
   f483 f487 f498 f501 f504 f507 f513 f516 f522 f525 --samples 4`
   (bare numbers are SECONDS - always prefix `f`; `still` only overwrites listed frames; session 70
   left 60/300/333/450 as the NEW build, the rest are the OLD one - re-render after the refit).
2. Remake boxes: `node tools/film.mjs eval "$(cat /tmp/probe-boxes.js)" > /tmp/things-boxes.json`
   (template with the MEASURE frame-edge clamp `x1=max(0,x1); y1=max(0,y1); x2=min(720,x2);
   y2=min(1280,y2); null when x2-x1<=1`).
3. `python3 scripts/probe-things.py shots/still /tmp/things-boxes.json`.
4. Skin: `node tools/film.mjs eval "$(cat scripts/probe-skinbox.js)" > /tmp/skinbox.json` then
   `python3 scripts/skin-sample.py /tmp/skinbox.json shots/still`.
5. Posture tables: /tmp/posture-orig.py (originals from keys.json) and /tmp/posture-cmp.py (original
   vs remake from keys.json + out/check.json) - rerun both after every check; check.json carries the
   remake boxes and per-box place/size.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the glowing
glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from
geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight stays at
0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05).

## Measured numbers
- Session-70 start check (out/check-t15g-start.log): PASS contract/cuts/repeat/ground(2/242)/side
  (1/46)/steady/stance(9/517)/boots(259/259)/face(85/85)/skin/things(2 misses)/black/labels/glow/
  texts/player/own work/errors; FAIL place/between/shape/size(88%)/horizon(7/108)/slope(4/80)/
  posture(33/67) + trees 11/13, snow x0.23, colour 12.7 worst f134 25.
- Posture anatomy at the start: sizeH (remake head / original head, sqrt area) median 0.95, sizeB
  (body) median 1.16; remake head/body height median 0.39 vs original 0.50; dUp median on the 33 fails
  +0.52; the deep-crouch frames are the worst (450: +1.27, 454: +1.11, 333: +0.99).
- Fill constants: FILL_T 0.035, FILL_LIT 4.0, K_MAX 10 (src/shadefill.js). Black gate margin depends
  on FILL_T - do not lower it globally without re-checking black.
- Gate vs probe: the gate's medians run ~0.5-1.5 Lab ABOVE probe-things.py; aim probe <= 13.

## Rubric scores
Not reviewed (T15g1 is a build/posture task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The posture gate**: headOver = head-box centre minus board-box centre, divided by sqrt(head box
  area), per key frame with both boxes uncut; at least 85% of the frames within 0.4 head sizes. The
  original's median is 1.38, 1.0-1.2 crouched, whole rider two head sizes tall (head box ~half the
  body box).
- **The skin gate**: four 8x8 samples as parts of the measured head box around the face marker -
  hood [.04,-.53], "face behind the lens" [.04,-.27], cheek [-.2,0], muzzle [-.03,.13]; radius
  max(3,.03*w); 32 near frames; medians, Lab <= 12 each. Spot-collision rules: rim top <= ~0.08 head-y,
  rim bottom >= +0.025 at |x| 0.07-0.11; brow vertex colours w = smoothstep(0,0.10,y) x clamp(z/0.15,0,1),
  multipliers (0.254,0.292,0.754).
- **The things gate**: middle 2/3 of each named box -> 16x16 mean, per-channel median over the thing's
  key frames (S16/S17 excluded, big() >= 40x30 on BOTH original and measured remake boxes, original
  areas use {...boxes,...covered}), Lab <= 14, at most 2 miss.
- **The shade fill** (src/shadefill.js): uniform emissive k = FILL_T/lum(fill colour), NO emissiveMap;
  fill colour = the material's own colour, or for a mapped material the map's MEAN COLOUR; albedo cut
  min(1, FILL_T/(mapLum x lum x FILL_LIT)); nofill via material.userData.nofill; skip materials whose
  emissive is already non-black. THREE.Color components are LINEAR; canvas texture bytes are sRGB.
- **The black gate**: Lab L < 12 on the 360x640 downsample of every key frame; remake <= original + 4
  in at most 8% of frames.
- **Albedo tuning**: scripts/pipe.py inv() gives the scene hex of a rendered hex; new_albedo =
  encode(lin(old) x rho). Channel slice is old[2*i:2*i+2].
- **The face gate**: head.userData.face Object3D at (0,0,0.198); marker direction independent of the
  body; 85/85. Head rotation order YXZ (turn y, nod x, tilt z).
- **The bodyTurn smoothing rule**: outlier = |bt - median(neighbours +-5 excl. self)| > 1.0; contiguous
  runs linearly interpolated.
- **The stance/ground/steady/slope/side/size gates**: as in session-64 handoff; board Euler order YXZ;
  boardOff root-local; tracks keyed in FRAMES; track() monotone-clamped Hermite; applyShot resets every
  pose channel; ground trick k=(H-a)/(H-h), a clamped max(w*h,-0.06); the trick scales about the
  CAMERA so projected boxes do not move.
- **Node-side canvas stub** for importing src/models: 2d stub needs measureText/fillText/fillRect/
  beginPath/moveTo/lineTo/stroke/save/restore/translate/rotate/createRadialGradient/createLinearGradient.
- **Screen positions at a frame**: `node tools/film.mjs eval` with an IIFE; window.THREE not exposed.
- **MEASURE clamps boxes to the frame** (x1=max(0,..), x2=min(720,..), null when degenerate).

## Gotchas (carry forward every one that still applies)
- **The tool lands commits mid-session**: never let a gate that PASSED at baseline fail; baseline =
  out/check-t15g-start.log / out/check-t15d-baseline.json. `out/` is gitignored.
- **THREE.Color is linear; canvas pixels are sRGB**.
- **A mapped material's emissive must not ride a dark map per-texel**; keep the fill uniform.
- **The fill lifts every box-median**: after any global light change, re-tune gated albedos with the probes.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change, before a full check.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean/boardYaw** - and now also after any
  model/build change that moves the head origin (the solve is box-relative so a pure translation is
  safe, but the body POSE refit is not).
- **type-head.mjs is idempotent**; **judge head direction from full-res crops**; **trust the gate's numbers**.
- **The object sheets light the model neutrally**: judge things by probe/gate numbers, SHAPE by the sheets.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO emissive.
- **Vertex colours multiply the material colour**.
- **The edit tool is atomic**; and a `\n` typed inside its newText lands as a REAL newline - for
  surgical multi-line source surgery use a python heredoc with r'' strings (session 70 hit this once).
- **The stance sign trap**: stance' = folded(boardYaw - bt); a bodyTurn bt takes the branch of
  boardYaw's OWN sign.
- **fitLock in src/shots is OFFLINE-ONLY**.
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.**
- **Small bright dots do not survive a cascaded gaussian**; COMP_FRAG add tinted warm.
- **A label's glyph texture must be WHITE**; fade a bright dot string with opacity.
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
  `still`/`compare`/`strip` frame args need the `f` prefix.
- **Vector3.invert() is component-wise** - use Matrix4.invert().
- Screen-y reasoning about ground position is unreliable when the camera tilts up: unproject.
- effects read `mod.fx` and the rider tracks; Point sizes need uScale per frame. Goggle spray anchor is
  head.localToWorld. Shot tracks keyed in FRAMES; every rider pose channel reset every applyShot
  (including the new `crouch`); applyLight/applyGlow reset every light they touch. With `?film=1` the
  page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; lean + tips toward -x; rider's LEFT is +x.
- Props with tracks starting mid-shot are CLAMPED parked at key 1. keys.json box names can be wrong.
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN camera
  (S16->S17 continuous); S15 banner clipped full-width at 498/501/522/525.
- Compare-sheet panel colours: judge from a full-res still crop, never the downscaled sheet alone.
- `tools/film.mjs eval "<js>"`: js is ONE argv token via "$(cat file)", wrapped in an async IIFE.
- HEAD notes: head rotation order YXZ; faceMark (0,0,0.198) = head.userData.face; head nod/turn/tilt
  tracks keyed AT the 84 face frames only; T11 inner groups 0.72/0.83; T12 bell track y 0.3 with a
  flattened `hill` decor; T13 house roof snow upper slope, banner digits gold; T05b golds warm.
- **S16->S17 the camera must be continuous.**
- The compressed course (~13.5 m vs ~30 m): only keyed boxes are gated - accept map-scale spreads.
- The T15 transient groove needs riderVisible AND a path point in front of the camera.
- `still` only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN or an
  explicit range; size/horizon gates sample ONLY keys.json key frames.
- reference/frames are named 000.jpg..674.jpg (three digits, zero-padded).
- **fit-t02.mjs plain mode refits the board channels per key independently - it would break `steady`;
  use its RECENTER mode or add the planned --freepose (root + lean + boardOff only).**
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y afterwards.**

## Known problems / blockers
- **T05c (pre-existing failing line)**: colour mean 12.7 worst f134 25.1 - owned by T19/T20/T21
  EXCEPT S02 (S02-only light/material work).
- **The new-tool geometry gates**: T15g1 (posture - in progress), T15g2 (slope S10 340-347/360 + S15
  498/501 + hip-hang), T15h (horizon above S12 405-444 + S16 534-550, S16 camera drift = between/shape
  map failures, size 88%).
- **The remaining external gates**: trees 11/13 (T15e), snow x0.23 (T15f).
- **T15i**: the bell's shape (slender flared rim, small holly, flat bow) - geometry moves the measured
  bell boxes, needs a re-fit after.
- Camera framing residuals: f333 wreath clips (T20); f459 arm covers house sign (T21); f513 banner2027
  digit overlapped by the fly-by spray + mitten (T21); S16 546 compressed (accepted); S16 526/531
  grazing groove (accepted).
- Ornaments lose chroma in the full blur at 660-674: accepted.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller; S02
  long rider shadow missing (T19).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).
- New build visual notes from the f300 still (not yet gate-checked): the cream trouser sliver plus the
  knee pads read as one white bib between the boots at close range - the original shows a cleaner sliver;
  if the done-when sheet looks wrong, raise the hem a touch or shrink the pads (they are extras, no
  measured box depends on them).