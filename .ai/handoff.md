# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15i ("The bell's shape beside the original") is **PARTIAL** (session 76, commit 1e75079).
`check` out/check-t15i-s76-run1.log: PASS contract/cuts/repeat/ground(0/242)/side(2/46)/slope(0/80)/
steady(max step 68)/stance(9/517)/posture(3/67, median 1.30)/boots(259/259)/face(85/85)/skin/black/
labels(weakest x0.52)/glow/texts/player/own work/errors - every line that passed at the session-75
baseline (out/check-t15g2-s75-run2.log) still passes. FAIL place(median 1.2, p90 5.1, **32** >10%,
was 33)/between(36/313, was 37)/shape(15/133)/size(88%)/horizon(7/108)/things(32)/trees(11/13)/
snow(x0.23)/colour(12.6, worst f49 31.9) - the external set (T15h/T15j/T15e/T15f/T05c/T19-21).
The bell itself: `object bell` shows the original's slender flared silhouette and small holly;
compare bell rows: 264 0.3% (x+4 y-2) size x1.27, 272 0.1% (x+1 y-1) x0.79, 273 0.2% x0.93,
282 0.2% x1.06, 291 0.2% x1.02, 300 0% x1.01, 345-360 0-0.1% x0.79-0.9 (baseline was up to 3.3%
and x0.76-1.21). 327/333 still "not in the picture" (same miss as baseline, left alone).

## What session 76 changed (do not revert)
1. **src/models/bell.js rebuilt** to the original's silhouette: rim-driven envelope 0.70 x 0.88
   world (aspect 0.80; the old bow was WIDER than the rim: 0.81 x 0.88, aspect 0.91), slender
   13-point lathed dome (rim r 0.36 thin lip, dome r ~0.21 at the band), flat wide bow wings
   (wingShape, span ~0.78 of rim, z-turn -0.1 CONSTANT - the left wing's rotation.y = pi mirror
   trap), notched tails over the shoulders, knot + 3 berries, 3-leaf holly at ~2/3 of the old fan
   (leaves 0.17/0.19/0.17 at y 0.68), name band at local y 0.31 now a FULL cone (wraps, frame 560),
   engraved bell row at canvas y 343-384 (v 0.25-0.33 of the profile), clapper at (0,0.05,0.3).
   T05b/T14b/T15d colour constants (BOW/RIBBON/HOLLY/brass stops) untouched.
2. **src/shots/s09.js + s10.js bell tracks re-fit** (fit-props s09:bell:1 s10:bell:1): s09
   [[240,[2.18,0.3,-0.33]],[258,[2.4,0.2,-0.2]],[264,[3.33,0.0,2.25]],[272,[2.13,0.45,0.45]]];
   s10 273-300 y 0.32-0.37, far bell 345-360 y 0.09-0.86 on the new rises; 315/327/333 untouched.
3. **Decor**: s09 bell heap sy 0.25->0.37 (the 272 bell at y 0.45 must not float); s10 heap stays
   sy 0.25 (0.37 would bury the engraved row); s10's three windowed rises replaced by five at the
   new far-bell places (tops 0.7*s*sy ~5 cm under the rims, nosh, f [346,360]).
4. **scripts/fit-props.mjs**: 3rd CLI field = freeY (`s10:bell:1`), tighter size band (area
   0.62-1.62), SEEDS table, model imports fixed to their own files (gift/snowman/stocking/wreath/
   bauble left props.js in T13), canvas stub extended (quadraticCurveTo/arc/fill/strokeRect-less),
   hardcoded SPECS skipped when CLI specs given.
5. **scripts/env-bell.mjs** (new): node Box3 probe of makeBell with the canvas stub - run it after
   any bell geometry change; target envelope ~0.70 x 0.88 x 0.68.

## Next step (session 77)
- Finish T15i or close it: the only open clause is "bell boxes at 264-300 within a few px".
  272-300 are done (centres <=2 px, sizes in gate). **264**: the original's 45x95 sliver at the
  right edge is a bell FAR on a rise; the position-only fit matches its centre (0.3%) but the
  remake sliver is h183 (size x1.27, in gate). Far+lifted seeds stall in a local minimum. To
  close: add a small snow ridge decor at the S09 right edge windowed ~262-270 that occludes the
  bell's lower half at 264 (the original's sliver reads as the bell emerging), re-probe 264 and
  re-run compare S09; or solve the far point on the centre ray (d = h_world*focal(fov)/95 ~ 18 m
  from the s09 264 camera, y>0 = on a rise) and seed it. If it resists one more round, ACCEPT and
  tick T15i [x] with the residual noted (gates pass).
- Then the loop rule: first unblocked `[ ]` = T15j (things shares, 32 wrong, owned), then T15h,
  T15e, T15f. T05c stays blocked until T19-T21.
- Verify with `node tools/film.mjs check` full log tee'd to out/; no line that passed in
  out/check-t15i-s76-run1.log may fail.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Page-side boxes: /tmp/probe-boxes.js (MEASURE clamp template) with the frames list sed-ed to
   what you need; `node tools/film.mjs eval "$(cat /tmp/probe-bell.js)"` prints {f, boxes[name]};
   null = not in the picture. 264-300 bell rows were produced this way.
2. Remake boxes offline: `node scripts/fit-props.mjs s09:bell:1 s10:bell:1` (freeY; prints fitted
   [x,y,z], err, box vs measured, dx dy per key). err < 1 = box within ~1 px.
3. Bell envelope: `node scripts/env-bell.mjs`.
4. Pose loop: `node tools/film.mjs compare Sxx --zoom rider`; stills: `still f273 f282 --samples 8`
   then crop with PIL and LOOK with read (bell close-ups: /tmp/bell-0273.png etc.).
5. Posture tables /tmp/posture-orig.py + /tmp/posture-cmp.py; letters /tmp/letters*.py; depth
   probes /tmp/dbg1.js /tmp/dbg2.js - all from earlier sessions, still on disk.
6. FPS = 30 (frame/30 = seconds); `still`/`compare`/`strip` frame args need the `f` prefix; never
   two film.mjs commands in parallel; tee the FULL check log.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the glowing
glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from
geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight stays at
0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05). NOTE: the labels
gate's `dark` metric is also sensitive to DEPTH-OF-FOCUS blur in front of the word (session 72).

## Measured numbers
- run1 (session 76): PASS contract/cuts/repeat/ground/side/slope/steady/stance/posture/boots/face/
  skin/black/labels/glow/texts/player/own work/errors; FAIL place(median 1.2, p90 5.1, 32 >10% -
  bell 327/333 + S16 map set)/between(36)/shape(15)/size(88%)/horizon(7)/things(32)/trees(11/13)/
  snow(x0.23)/colour(12.6, worst f49 31.9). Baselines: out/check-t15g2-s75-run2.log (= run1 of
  session 75), out/check-t15i-s76-run1.log (current).
- Bell rows now (compare S09/S10): 264 0.3% x1.27; 272 0.1% x0.79; 273 0.2% x0.93; 282 0.2% x1.06;
  291 0.2% x1.02; 300 0% x1.01; 345 0% x0.9; 348 0% x0.83; 351 0% x0.83; 354 0.1% x0.79; 357 0%
  x0.8; 360 0% x0.9; 327/333 not in the picture.
- Posture row budget (dist, 0.4 fails): misses 170 S07 0.54, 507 S15 0.43, 498 S15 0.40; borderline
  passes 357 S10 0.40, 204 S07 0.39, 90 S04 0.39, 291 S10 0.39, 102 S04 0.36, 333 S10 0.35,
  444 S12 0.32.
- Steady: max step 68 deg (S15 497->498); fast frames budget 15 of 517. The LENGTH clause (board
  vs body length x0.86-1.16, WORLD units) is what killed the hip-hang equalisation (session 75).
- Fill constants: FILL_T 0.035, FILL_LIT 4.0, K_MAX 10 (src/shadefill.js). Black gate margin
  depends on FILL_T - do not lower it globally without re-checking black.

## Rubric scores
Not reviewed (T15i is a shape/fit task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The size gate** = sqrt(remake box area / original box area), in [0.75, 1.33] on >=90% of the
  370 measured boxes; **place** = centre distance / 1280 in %, median <=2.5, p90 <=6, at most 3
  places >10%. Clipped measured boxes (frame edge) compare centre + area, so a sliver can match
  centre with the wrong height (264).
- **The posture gate**: headOver = head-box centre minus board-box centre / sqrt(head box area),
  per key with both boxes uncut; >=85% within 0.4 head sizes. Original median 1.36, remake 1.30.
- **The slope gate**: keys.json `slope` = board screen angle (deg, + down-to-the-right, mod 180);
  "points at the camera" passes when `end` <= 35 deg. World board yaw = rider yaw + boardYaw.
- **The steady gate**: per-frame board orientation step <= 20 deg (45 in 346-360), <=3% of 517
  frames over; per-shot turn totals; board vs body length x0.86-1.16 IN WORLD UNITS.
- **The crouch**: CROUCH_DROP 0.10 body-local per unit + CROUCH_FOLD 0.45 rad/unit hip pivot.
- **The labels gate**: `letters()` on the word box: bad when dark > max(15, 2*o.dark) or clear
  ratio < 0.5.
- **The skin gate**: four 8x8 samples around the face marker; 32 near frames; Lab <= 12 each.
- **The things gate (T15j)**: per thing k-means-ish colour groups of the middle 80% of the box over
  all key frames (S16/S17 excluded); lack/extra shares; at most 12 total. Owned by T15j.
- **The shade fill** (src/shadefill.js): uniform emissive k = FILL_T/lum(fill colour), NO
  emissiveMap; fill colour = own colour or the map's MEAN COLOUR; nofill via userData.nofill.
- **The black gate**: Lab L < 12 on the downsample of every key frame; remake <= original + 4 in
  at most 8% of frames.
- **The face gate**: head.userData.face Object3D at (0,0,0.198); head rotation order YXZ; headNod/
  yaw/tilt keyed AT the 84+1 face frames; solve-head.mjs + type-head.mjs re-solve (idempotent).
- **mod.focus / mod.lens**: number or FUNCTION (tf in frames, cam) - a track object is NOT accepted.
- **Node-side canvas stub** for importing src/models: measureText/fillText/fillRect/beginPath/
  moveTo/lineTo/stroke/closePath/fill/quadraticCurveTo/arc/save/restore/translate/rotate/
  createRadialGradient/createLinearGradient.
- **Screen positions at a frame**: `node tools/film.mjs eval` with an IIFE (one argv token via
  "$(cat file)"); window.THREE not exposed; FPS = 30.
- **MEASURE clamps boxes to the frame** (x1=max(0,..), x2=min(720,..), null when degenerate).

## Gotchas (carry forward every one that still applies)
- **applyShot runs ONCE PER LENS SAMPLE: reset every channel it reads or writes on every call**
  (body.position.x = 0 is reset now - keep it; an unreset component smears across samples).
- **The steady LENGTH clause is in WORLD units: any change of the body's world scale moves the
  board/body ratio and fails it.** Do not retry the hip-hang equalisation without solving this.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER.** Position-only fits
  fix centres by distance; use freeY when the box centre is off vertically (session 76).
- **Mirror trap in the bell bow**: with rotation.y = pi on the left wing/tail, a sign-flipped
  rotation.z sends the outer end UP; use a constant z-turn (-0.1 wings) or the complement
  (pi + 1.15 tails).
- **Hill decor top = 0.7 * s * sy** (sphere at y = -s*sy*0.3); a bell/prop standing on it needs
  y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail; the
  references: out/check-t15g-start.log (OLD things gate), out/check-t15g1-s73-final2.log,
  out/check-t15g2-s75-run2.log, out/check-t15i-s76-run1.log (current).
- **THREE.Color is linear; canvas pixels are sRGB.**
- **A mapped material's emissive must not ride a dark map per-texel**; keep the fill uniform.
- **The fill lifts every box-median**: after any global light change, re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean AND after any change that moves
  the head origin or orientation (crouch, fold, riderScale, headScale).** Camera-about-body scales
  (ground trick) do NOT move projected boxes - no re-solve.
- **The object sheets light the model neutrally**: judge things by probe/gate numbers, SHAPE by
  sheets. **Compare-sheet panel colours: judge from a full-res still crop.**
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO
  emissive. **Vertex colours multiply the material colour.**
- **The edit tool is atomic**; for surgical multi-line source surgery use a python heredoc.
- **The stance sign trap**: stance' = folded(boardYaw - bt).
- **fitLock in src/shots is OFFLINE-ONLY**; --freepose ignores it too.
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.**
- **Small bright dots do not survive a cascaded gaussian**; COMP_FRAG add tinted warm.
- **A label's glyph texture must be WHITE**; fade a bright dot string with opacity.
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert().
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.** keys.json box names can
  be wrong.
- **Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN
  camera (S16->S17 continuous).**
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; lean + tips toward -x; rider's LEFT is +x; board length axis body-local x; rider faces
  +z (crouch fold pitches about body-local x).
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y after.**
- **s03's rider pos is the module-level `const riderPos`** - type-freepose.py rewrites the const's
  track call, not the `pos: riderPos` reference.
- **Dense pos/lean/boardOff tracks are linearly re-interpolated between new fitted keys.**
- **A worktree renders need reference/ symlinked in.**
- **The s11 rider's z and the focus are coupled through autofocus** - RE-MEASURE focusDist if the
  s11 rider pos moves.
- **A crouch track's values are bounded by the posture budget, not by the sheet.**
- **boardOff z is root-local and the root is yawed** - compensate with pos keys when changing it.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- `still` only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN or an
  explicit range; size/horizon gates sample ONLY keys.json key frames.
- reference/frames are named 000.jpg..674.jpg (three digits, zero-padded).
- **fit-t02.mjs plain mode refits board channels per key independently - breaks `steady`; use
  --recenter or --freepose.**
- **The compressed course (~13.5 m vs ~30 m): only keyed boxes are gated - accept map-scale
  spreads.**

## Known problems / blockers
- **T05c (pre-existing failing line)**: colour mean 12.6, worst f49 31.9 (S02 rider) - owned by
  T19/T20/T21 EXCEPT S02. S02 also reads: rider ~1.5x too big on screen, head turn wrong, rider
  too dark, sun/long shadow missing (T19).
- **T15i residual**: 264 sliver height (see Next step); 272 size x0.79 (same as baseline x0.78,
  in gate); 327/333 far specks "not in the picture" (same as baseline; the fitter cannot reach a
  25 px speck from the typed track - needs a dedicated far seed or accept).
- **T15g2 residuals (accepted)**: posture misses 170 S07 / 507 S15 / 498 S15; borderline 357/204/
  90/291 at 0.39-0.40; S10 339-347 board shows its UNDERSIDE where the original shows the deck
  (T20); S10 353 rider ~half size in strip f336-f360 (T20); S10 348 board x1.46 (size miss
  family); S05 upright arms-out (T19); S12 393/399 torso floats left of the boots = LATERAL
  pose-fit offset (T19/T20; the hip-hang equalisation was tried and reverted in session 75).
- **The new-tool geometry gates**: T15h (horizon above S12 405-444 + S16 534-550, S16 camera
  drift = between/shape map failures), T15j (things share gate, 32 wrong).
- **The remaining external gates**: trees 11/13 (T15e), snow x0.23 (T15f), S12 fan spray blow-out
  at 426/444 (T15f), S04 carve arms not hand-on-snow (T09/T19).
- Camera framing residuals: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped by spray + mitten (T21); S16 546 compressed (accepted); S16 526/531
  grazing groove (accepted). Ornaments lose chroma in the full blur at 660-674: accepted.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller;
  S02 long rider shadow missing (T19). S09 bell visible at the right edge 240-258 where the
  original shows none (pre-existing, ungated - the new entry sweep actually made it LATER).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it in later work.