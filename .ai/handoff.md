# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T03a is `[~]` PARTIAL: the places of S09, S10, S11 are fitted, typed into `src/shots/s09.js`, `s10.js`,
`s11.js` and `node tools/film.mjs check` (run this session, final) gives By-shot place S09 1.6%, S10 1.6%,
S11 0.5% (limit 2.5) with S01-S08 unchanged (1.2/0.8/1.0/0.9/1.1/0.5/0.8/1.0). The strips of the three
shots have NOT been looked at yet — that is the first thing to do (see Next step). Everything else the
check passes still passes (contract, cuts, repeat, glow, texts, player, own work, errors); place/size/
colour still fail overall because of S12-S17 (place 37-67%) and the stand-in proportions (size 53%).
T03 was split into T03a/b/c/d in `.ai/tasks.md` (the old T03 Done-when asked for the whole-film SIZE line,
which cannot pass before T03d reshapes the stand-ins).

What session 6 changed (all committed):
- `src/shots/s09.js`: camera from the stocking box at 240 (h 1.34, D 12.6) and the bell box at 272
  (h 2.07, D 11.1), keys between interpolated; stocking at the world origin, bell at [2.18,0,-0.33];
  rider pos/lean/boardOff fitted with `fit-t02.mjs s09` (yaw locked by eye: face towards camera at every
  key); background row (snowman, banner2026, gift, bauble, unmeasured) placed by eye at the 258 sheet.
- `src/shots/s10.js`: camera anchored on the bell box at 273 (h 0.92, D 7.0) with keys 282/291/300 solved
  so the STATIONARY bell [0.2,0,2.0] fits its boxes at 273-300 exactly, then swept off-picture right
  ([8,0,6] at 315) and carried to the fitted far positions at 345-360; wreath sweep 309->315 then
  stationary [0.32,0,1.48], left at 339, gone by 345; rider ground keys fitted (yaw locked: one continuous
  increasing turn in the air, 0 at 345 .. 2pi at 360); air keys 348-360 seeded from box sizes/rows
  (rider 4-6 m from the camera, 0.7-1.4 m high) and fitted well (err 0.3-37).
- `src/shots/s11.js`: camera from the beanie boxes at 372/384/392 (h 0.86-0.95, D 5.4-6.0), beanie
  [-1.1,0,-0.2] standing left, sweep in from the right at 361-366; rider fitted (yaw locked, face camera).
- `scripts/fit-t02.mjs`: shot ids as command-line arguments; LIM y raised to [-0.1, 2.6] for air spins.
- `scripts/fit-props.mjs`: bell/wreath/beanie/house/bauble/banner2027 factories; `id:prop` arguments.
- `scripts/solve-t03a.mjs` (new): prints the anchor solveStand (h, D, rel) of S09-S11 and the rel(ch=1)
  ground offsets of every measured box per key — the numbers the camera and rider seeds above come from.

## Last session
Session 6: T03a places — sheets S09/S10a/S10b/S11 read, anchors solved, three shot modules rewritten from
the fitters, compare run (S09, S10) and check run; strips not looked at.

## Measured numbers
This session's final check: By-shot place S09 1.6, S10 1.6, S11 0.5 (gate 2.5 met for all of S01-S11);
S12-S17 still 37.4/64.6/49.2/56.3/38.9/66.7. Overall: place line FAIL (median/p90 still over because of
S12+), size 53% (was 44%; T03d), colour 18.8 worst 31.8 at f501 (T05).
Accepted residuals (per-box, the gate is the per-shot mean): S09 f264 bell 19.7% (the original's box there
is inconsistent with any stationary bell: 95 px high at the right edge = 24 m while at 272 the same bell is
11 m; shot mean 1.6 passes anyway); S10 f327/f333 "bell" boxes are wreath loose-balls mislabelled as bell
(36 px on the snow at 7.5 m = 13 cm): the bell is sunk to y -0.7 behind the wreath there so it hides;
S10 f339/f345 head dy -47..-58 and f351/f360 body dx +-40..-48 (stand-in cannot crouch, spin facing);
S11 f361 sizes x0.56-0.63 (landing pose, stand-in proportions, T07/T08/T10).

## Rubric scores
Not reviewed this session (T03a is places, not a review task).

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box (touching a picture
  edge) IS counted but its centre is biased inward. Some place error there is unavoidable; don't chase it
  below ~2%.
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot` (yaw, lean, boardRoll, boardYaw, boardPitch,
  headTilt, boardOff). Add new ones there too or `repeat` will fail.
- Never start `Audio.play()` at page load. The page must never request a missing file (>=400 = page error).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- S16/S17 look straight down: give the map camera an explicit up vector.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera,
  +PI/2 faces picture-right; lean + tips the body toward -x; headTilt + tips the head top toward -x.
- `compare` prints per-box dx/dy (remake minus original, px) and size; By-shot place in `check` is the MEAN
  over all boxes of the shot, so one bad box hurts but a single 20% box is survivable if the rest are ~0.
- `node_modules/three` symlink exists for Node-side three imports (fit scripts); it is gitignored.
- fit-t02.mjs parameter order: [x,y,z, yaw, lean, boardYaw, boardPitch, boardRoll, headTilt, box, boy, boz];
  shot ids as argv (`node scripts/fit-t02.mjs s09`); fit-props.mjs takes `id:prop` argv pairs.
- The fitter's single shrinking descent pass needs a seed near the answer: when a CAMERA key changes, the
  old rider pos is far away and the fitter sticks (S10 f300/f309 err 1250/252 until re-seeded from
  camGround + h*rel(ch=1) of `solve-t03a.mjs`). Its yaw is untrustworthy (cannot see facing): lock yaw
  with `fitLock` and set it by eye from the sheet (S09, S10, S11 all do).
- The fitter's y limit is now [-0.1, 2.6] (S10 air spin); don't "simplify" it back.
- RULE THAT CAUSED AN EARLIER BUG: whatever the fitters print must be typed into the shot files with a key
  at EVERY fitted frame for EVERY declared channel, or the interpolation between keys silently replaces it.
- `boardYaw` is rider-RELATIVE and `boardOff` is rider-LOCAL: changing a rider yaw swings the board in
  world space. Pre-rotate boardOff by the yaw delta to keep a fitted world pivot.
- `track()` CLAMPS outside its key range: a prop whose sweep starts at frame N is parked at key 1 for
  frames < N. Give such props an off-picture key before the sweep (S10 wreath at 309, bell at 315).
- `keys.json` box names can be wrong: the S10 f327/f333 "bell" is a wreath ball (see residuals).
- The banner cloth stand-in (1.81x0.42 in `src/models/props.js`) is too big for S03's measured cloth;
  T13. The board stand-in is too flat side-on (ends not turned up): T03d/T08.
- Stand-in prop origins: bell bottom is at y 0.26 (not 0), wreath/beanie/house sit on y 0.

## Known problems / blockers
- T03a leftovers: strips of S09-S11 not looked at (motion may need camera/rider smoothing by eye);
  S10 head/body residuals at 339-360 are stand-in pose limits (T10); S09 f264 bell 19.7% accepted.
- T03b (S12-S14): S12 is a high view + dive: the rider is tiny at 405-435 (boxes 30-60 px) and the camera
  shoots up and back then dives; S13/S14 nearer. Same method; `map.json` is only needed for T03c.
- T03c (S15-S17): the hop under the banner, the pull-back and the map from `map.json` (trail, ornaments,
  labels, trees boxes are given in pixels of the resting map camera: unproject them onto y=0 once).
- T03d: size gate 53% -> 90%: board tips up, head 45%, banner cloth, snowman; then re-fit any shot whose
  places move (the fitters read the models, so they re-fit cleanly).
- Decor (trees/hills) still by eye; T06 replaces them. Ground/sky flat colours until T05.

## Next step
1. `node tools/film.mjs strip S09`, `strip S10`, `strip S11`: open the sheets and look at them one by one;
   name the three most visible motion differences per shot and fix the biggest in the shot modules
   (camera keys first, then rider/prop tracks); `compare S09..S11` again after.
2. When the strips move like the original, tick T03a and run `check` once more.
3. Then T03b (S12-S14): read `reference/shots/S12a.jpg`, `S12b.jpg`, `S13.jpg`, `S14.jpg` first; the S12
   high view wants the camera keys solved from the tiny rider boxes with `solve.js` (solveStand on the
   beanie/house boxes at 393-454) and the rider seeded per key from `rel(ch=1)`.