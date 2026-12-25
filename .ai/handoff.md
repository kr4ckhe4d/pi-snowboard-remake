# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15i is **DONE** (closed session 77, the bell). The 264 sliver is accepted as a STRUCTURAL residual with
a geometric proof in `.ai/decisions.md` session 77 - do not retry it (see Gotchas). All code is unchanged
since commit 1e75079 (bell reshape + re-fit); session 77 added analysis, verification sheets and docs only.
`check` out/check-t15i-s77-base.log (gate-identical to out/check-t15i-s76-run1.log): PASS
contract/cuts/repeat/ground(0/242)/side(2/46)/slope(0/80)/steady(max step 68)/stance(9/517)/
posture(3/67, median 1.30)/boots(259/259)/face(85/85)/skin/black/labels(weakest x0.52)/glow/texts/
player(60)/own work/errors; FAIL place(median 1.2, p90 5.1, 32 >10%)/between(36/313)/shape(15/133)/
size(88%)/horizon(7/108)/things(32)/trees(11/13)/snow(x0.23)/colour(12.6, worst f49 31.9) - the
external set owned by T15j/T15h/T15e/T15f/T05c/T19-21. The next unblocked task is **T15j**.

## What session 77 changed (do not revert)
1. Nothing in `src/` or `scripts/`: T15i closed by analysis. Appended the 264 impossibility proof to
   `.ai/decisions.md` (session 77), ticked T15i `[x]` in `.ai/tasks.md`, rewrote this handoff.
2. Verification artefacts regenerated (read-only): `out/check-t15i-s77-base.log`, `shots/object/bell.jpg`
   (re-looked: slender flared silhouette, small 3-leaf holly, flat bow + tails, wrapping name band,
   engraved rim row, clapper ball all read beside 276/288/273/560), `shots/compare/S09-1/2.jpg`.
3. Handed to T20 (S09 review, seen on the sheet): at 264 the remake rider reads lying prone on the bell
   heap where the original carves upright with spray (boxes pass: body 0.5% x0.85, posture 1.25 vs 1.15 -
   a pose-orientation read, not a gate miss); the known "row 2-3x too big at 258" is visible there too.

## Next step (session 78)
- **T15j - the things gate** (32 colour groups wrong, at most 12). The baseline log lists per thing over
  all its key frames (share of the middle 80% of the box): body too little #353570 7% (want 30),
  #6e6584 6% (20), extra #232da5 18%; board too little #65556f/#965871/#363a6d, extra #283fa2 10,
  #b82058 16; snowman extra #643c67 26; bauble too little #577549 1% (16); stocking too little #510016 1%
  (39), #883a59 7% (26), extra #900c3f 63; bell too little #847165 7% (33), #681225 3% (15), #a07963 6%
  (36), extra #d5bf70 23; wreath too little #5d553c 6% (31), #781634 3% (19), #925b6a 6% (14), extra
  #9e6d5c 13, #a22f2f 9; beanie too little #570017 8% (37), #e3d3ca 11% (26), #b09698 4% (18), extra
  #c32b57 26; house too little #9a8b97 16% (35), #6d4547 17% (45); banner2027 too little #590215 1% (58),
  extra #80234e 57; banner2026 too little #c48572 6% (20), #a45254 9% (28). Task text palette: snowman
  white + violet shade #c4b7c0, hat/scarf dark crimson; beanie crimson + cream brim/pompom #e4d4cc;
  banners #5b0015-#840b33; stocking same crimson + cream cuff; jacket #323370 (shade #5f557b); bell pale
  bronze #c2a483/#917766; wreath fir #5b553b + bows #771333; bauble crimson + olive band #577749.
  Rule: "when all parts of a thing are too light or too dark, change the light, not the paint"; the lit
  names stay as they are. Tooling: scripts/probe-things.py replicates the gate offline (session 67);
  part-level reads on `compare f108 f222 f291 f327 f384 f477`; object sheets light neutrally - judge
  colours from full-res still crops, shapes from the sheets. NOTE the shade fill (src/shadefill.js)
  lifts every box median: after any global light change re-tune gated albedos; a mapped material's fill
  is the map's MEAN colour x k, uniform.
- Then the loop rule: first unblocked `[ ]` in file order after T15j = T15h (S12 405-444 + S16 534-550
  horizon "above", S16 camera calm pull-back, map lean-back ~30 deg, trail core ~6 px), then T15e
  (spruces rebuilt from branches + trees shares), then T15f (snow grain x0.23, spray low+grains, S12
  groove direction, S15 furrow). T05c stays blocked until T19-T21 do their part.
- Verify with `node tools/film.mjs check` full log tee'd to out/; no line that passed in
  out/check-t15i-s77-base.log may fail.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Page-side boxes: /tmp/probe-boxes.js (MEASURE clamp template) with the frames list sed-ed to what you
   need; `node tools/film.mjs eval "$(cat /tmp/probe-bell.js)"` prints {f, boxes[name]}; null = not in
   the picture. /tmp/probe-bell2.js is the bell-only variant with camera+bellPos.
2. Remake boxes offline: `node scripts/fit-props.mjs s09:bell:1 s10:bell:1` (3rd CLI field = freeY;
   prints fitted [x,y,z], err, box vs measured). err < 1 = box within ~1 px.
3. Bell envelope: `node scripts/env-bell.mjs` (target ~0.70 x 0.88 x 0.68).
4. Pose loop: `node tools/film.mjs compare Sxx --zoom rider`; stills: `still f273 f282 --samples 8`
   then crop with PIL and LOOK with read.
5. Posture tables /tmp/posture-orig.py + /tmp/posture-cmp.py; letters /tmp/letters*.py; depth probes
   /tmp/dbg1.js /tmp/dbg2.js - all from earlier sessions, still on disk.
6. FPS = 30 (frame/30 = seconds); `still`/`compare`/`strip` frame args need the `f` prefix; never two
   film.mjs commands in parallel; tee the FULL check log. Compare/object sheets land in shots/compare/
   and shots/object/; stills in shots/still/.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom,
never a coloured texture; (b) the surface behind the word is clearly darker than the glowing glyphs;
(c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from geometry.
boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight stays at 0.05. Map
labels (trail.js) additionally carry material.color (1.9,1.5,1.05). NOTE: the labels gate's `dark`
metric is also sensitive to DEPTH-OF-FOCUS blur in front of the word (session 72).

## Measured numbers
- run baseline (session 77, out/check-t15i-s77-base.log): PASS contract/cuts/repeat/ground/side/slope/
  steady/stance/posture/boots/face/skin/black/labels/glow/texts/player/own work/errors; FAIL place
  (median 1.2, p90 5.1, 32 >10%)/between(36)/shape(15)/size(88%)/horizon(7)/things(32)/trees(11/13)/
  snow(x0.23)/colour(12.6, worst f49 31.9). Baselines to protect: out/check-t15g2-s75-run2.log,
  out/check-t15i-s76-run1.log, out/check-t15i-s77-base.log (all three gate-identical).
- Bell rows (compare S09/S10, session 76, unchanged): 264 0.3% x1.27 (ACCEPTED residual); 272 0.1%
  x0.79; 273 0.2% x0.93; 282 0.2% x1.06; 291 0.2% x1.02; 300 0% x1.01; 345-360 0-0.1% x0.79-0.9;
  327/333 not in the picture (same miss as baseline, accepted).
- Posture row budget (dist, 0.4 fails): misses 170 S07 0.54, 507 S15 0.43, 498 S15 0.40; borderline
  passes 357 S10 0.40, 204 S07 0.39, 90 S04 0.39, 291 S10 0.39, 102 S04 0.36, 333 S10 0.35, 444 S12 0.32.
- Steady: max step 68 deg (S15 497->498); fast frames budget 15 of 517. The LENGTH clause (board vs body
  length x0.86-1.16, WORLD units) is what killed the hip-hang equalisation (session 75).
- Fill constants: FILL_T 0.035, FILL_LIT 4.0, K_MAX 10 (src/shadefill.js). Black gate margin depends on
  FILL_T - do not lower it globally without re-checking black.
- By-shot colour (baseline): S01 17.8 S02 28.7 S03 13.0 S04 15.5 S05 22.1 S06 11.9 S07 11.6 S08 12.2
  S09 11.0 S10 11.8 S11 10.6 S12 10.5 S13 15.2 S14 8.5 S15 10.5 S16 12.2 S17 10.6 (S02/S05 = T19).

## Rubric scores
Not reviewed (T15i was a shape/fit task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The size gate** = sqrt(remake box area / original box area), in [0.75, 1.33] on >=90% of the 370
  measured boxes; **place** = centre distance / 1280 in %, median <=2.5, p90 <=6, at most 3 places >10%.
  Clipped measured boxes (frame edge) compare centre + area, so a sliver can match centre with the wrong
  height (264 - accepted, proof in decisions.md session 77).
- **keys.json boxes are "the visible part only"** (reference/README.md); `covered` boxes are not counted.
  **MEASURE is geometry-based**: it projects mesh vertices and clamps to the frame - decor, occlusion and
  shadows never change a measured box. The `shape` gate skips cut (uncut-only) boxes, so 264 is excluded.
- **The posture gate**: headOver = head-box centre minus board-box centre / sqrt(head box area), per key
  with both boxes uncut; >=85% within 0.4 head sizes. Original median 1.36, remake 1.30.
- **The slope gate**: keys.json `slope` = board screen angle (deg, + down-to-the-right, mod 180);
  "points at the camera" passes when `end` <= 35 deg. World board yaw = rider yaw + boardYaw.
- **The steady gate**: per-frame board orientation step <= 20 deg (45 in 346-360), <=3% of 517 frames
  over; per-shot turn totals; board vs body length x0.86-1.16 IN WORLD UNITS.
- **The crouch**: CROUCH_DROP 0.10 body-local per unit + CROUCH_FOLD 0.45 rad/unit hip pivot.
- **The labels gate**: `letters()` on the word box: bad when dark > max(15, 2*o.dark) or clear ratio < 0.5.
- **The skin gate**: four 8x8 samples around the face marker; 32 near frames; Lab <= 12 each.
- **The things gate (T15j)**: per thing k-means-ish colour groups of the middle 80% of the box over all
  key frames (S16/S17 excluded); lack/extra shares; at most 12 total. Owned by T15j.
- **The shade fill** (src/shadefill.js): uniform emissive k = FILL_T/lum(fill colour), NO emissiveMap;
  fill colour = own colour or the map's MEAN COLOUR; nofill via userData.nofill.
- **The black gate**: Lab L < 12 on the downsample of every key frame; remake <= original + 4 in at most
  8% of frames.
- **The face gate**: head.userData.face Object3D at (0,0,0.198); head rotation order YXZ; headNod/yaw/
  tilt keyed AT the 84+1 face frames; solve-head.mjs + type-head.mjs re-solve (idempotent).
- **mod.focus / mod.lens**: number or FUNCTION (tf in frames, cam) - a track object is NOT accepted.
- **Node-side canvas stub** for importing src/models: measureText/fillText/fillRect/beginPath/moveTo/
  lineTo/stroke/closePath/fill/quadraticCurveTo/arc/save/restore/translate/rotate/createRadialGradient/
  createLinearGradient.
- **Screen positions at a frame**: `node tools/film.mjs eval` with an IIFE (one argv token via
  "$(cat file)"); window.THREE not exposed; FPS = 30.
- **MEASURE clamps boxes to the frame** (x1=max(0,..), x2=min(720,..), null when degenerate).

## Gotchas (carry forward every one that still applies)
- **264 bell sliver: DO NOT RETRY.** The remake's 264 camera (pinned by the rider boxes + horizon 0.3)
  puts the snow at the sliver's base line at D ~ 9 m where the full bell is ~166 px; at ~16 m (where it
  is 95 px) the base projects 157 px above the original's. The base-line/top-line angle equations solve
  to base y = -1.43 m for ANY distance. Ridge/mound occluders need a 0.9 m tall x 0.6 m wide floating
  spike at the right edge (or cover the rider's boxes) and MEASURE ignores decor anyway; a scale dip to
  0.57 at key 264 makes the static bell pulse. Gates pass at 264 (centre 0.3%, size x1.27). Full proof:
  decisions.md session 77.
- **applyShot runs ONCE PER LENS SAMPLE: reset every channel it reads or writes on every call** (body.
  position.x = 0 is reset now - keep it; an unreset component smears across samples).
- **The steady LENGTH clause is in WORLD units: any change of the body's world scale moves the board/
  body ratio and fails it.** Do not retry the hip-hang equalisation without solving this.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER.** Position-only fits fix
  centres by distance; use freeY when the box centre is off vertically (session 76).
- **Mirror trap in the bell bow**: with rotation.y = pi on the left wing/tail, a sign-flipped rotation.z
  sends the outer end UP; use a constant z-turn (-0.1 wings) or the complement (pi + 1.15 tails).
- **Hill decor top = 0.7 * s * sy** (sphere at y = -s*sy*0.3); a bell/prop standing on it needs
  y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail; the
  references: out/check-t15g-start.log (OLD things gate), out/check-t15g1-s73-final2.log,
  out/check-t15g2-s75-run2.log, out/check-t15i-s76-run1.log, out/check-t15i-s77-base.log (current).
- **THREE.Color is linear; canvas pixels are sRGB.**
- **A mapped material's emissive must not ride a dark map per-texel**; keep the fill uniform.
- **The fill lifts every box-median**: after any global light change, re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean AND after any change that moves the
  head origin or orientation (crouch, fold, riderScale, headScale).** Camera-about-body scales (ground
  trick) do NOT move projected boxes - no re-solve.
- **The object sheets light the model neutrally**: judge things by probe/gate numbers, SHAPE by sheets.
  **Compare-sheet panel colours: judge from a full-res still crop.**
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
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.** keys.json box names can be wrong.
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
- **The compressed course (~13.5 m vs ~30 m): only keyed boxes are gated - accept map-scale spreads.**

## Known problems / blockers
- **T05c (pre-existing failing line)**: colour mean 12.6, worst f49 31.9 (S02 rider) - owned by
  T19/T20/T21 EXCEPT S02. S02 also reads: rider ~1.5x too big on screen, head turn wrong, rider too
  dark, sun/long shadow missing (T19).
- **T15i residuals (accepted)**: 264 sliver height (proof above); 272 size x0.79 (same as baseline
  x0.78, in gate); 327/333 far specks "not in the picture" (same as baseline; the fitter cannot reach a
  25 px speck from the typed track - needs a dedicated far seed or accept).
- **T15g2 residuals (accepted)**: posture misses 170 S07 / 507 S15 / 498 S15; borderline 357/204/90/291
  at 0.39-0.40; S10 339-347 board shows its UNDERSIDE where the original shows the deck (T20); S10 353
  rider ~half size in strip f336-f360 (T20); S10 348 board x1.46 (size miss family); S05 upright
  arms-out (T19); S12 393/399 torso floats left of the boots = LATERAL pose-fit offset (T19/T20; the
  hip-hang equalisation was tried and reverted in session 75).
- **The new-tool geometry gates**: T15h (horizon above S12 405-444 + S16 534-550, S16 camera drift =
  between/shape map failures), T15j (things share gate, 32 wrong).
- **The remaining external gates**: trees 11/13 (T15e), snow x0.23 (T15f), S12 fan spray blow-out at
  426/444 (T15f), S04 carve arms not hand-on-snow (T09/T19).
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped by spray + mitten (T21); S16 546 compressed (accepted); S16 526/531
  grazing groove (accepted). Ornaments lose chroma in the full blur at 660-674: accepted.
- **T15 residuals (accepted)**: S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller;
  S02 long rider shadow missing (T19). S09 bell visible at the right edge 240-258 where the original
  shows none (pre-existing, ungated). S09 264 rider reads prone on the bell heap (T20, session 77).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it in later work.