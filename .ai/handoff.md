# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T03a is `[x]` DONE: places S09 1.6 / S10 1.6 / S11 0.5 (gate 2.5), S01-S08 unchanged (1.2/0.8/1.0/0.9/
1.1/0.5/0.8/1.0), and the strips of S09/S10/S11 were looked at one by one (twice each, plus a full-size
still at f258). What session 7 changed, all committed:
- `src/shots/s09.js`, `s10.js`, `s11.js`: decor arrays rewritten. Two spruce rows per shot at the
  distances that put tree bases on the measured horizon (S09 D 20-31 m, S10 D 26-42, S11 D 26-44),
  varied scales (broken skyline with sky gaps), each tree sunk by 0.45*s via a new optional `d.y`
  (trunk hidden, fir reaches the snow), hills pushed to z -42..-85 so they peek above the horizon.
- `src/main.js`: decor gains two optional fields — `d.y` (sink) and `d.f: [f0,f1]` (frame window,
  toggled in `applyShot` from the frame). Pure function of t. The whole S10 skyline is windowed to
  273-345 because the jump (346-360) tilts up and the original shows plain sky there.
- `src/shots/s09.js`: background row (snowman/banner2026/gift/bauble, unmeasured in S09) re-unprojected
  from the 258 sheet: snowman [-1.31,0,-2.8], banner [0.92,0,-4.8], gift [1.84,0,-3.8],
  bauble [3.32,0,-1.8] — order and screen places now match the sheet (0.10/0.49/0.64/0.94).
The next task is T03b (S12-S14), first `[ ]` in `.ai/tasks.md`.

## Last session
Session 7: T03a finished — strips read, skyline built (the biggest strip difference in all three shots),
S09 row re-solved, decor frame-window feature added, compare S09 + full check run, nothing regressed.

## Measured numbers
Session 7 final check: By-shot place S09 1.6, S10 1.6, S11 0.5; S01-S08 unchanged. Failing lines (all
failed at the start of the session too, so no pass regressed): place overall (S12-S17 37-67%), size 53%,
colour average 18.8->~21 (S09 23.3, S10 27.5, S11 30.7 — the green stand-in tree wall costs colour until
T05/T06 light and texture it; the line is T05's gate). S12+ places 37.4/64.6/49.2/56.3/38.9/66.7 (T03b/c).
Accepted residuals (per-box, gate is the per-shot mean): S09 f264 bell 19.7% (original box inconsistent);
S10 f327/f333 "bell" boxes are wreath loose-balls mislabelled; S10 f339/f345 head dy -47..-58 and
f351/f360 body dx +-40..-48 (stand-in cannot crouch/spin facing); S11 f361 sizes x0.56-0.63.

## Rubric scores
Not reviewed this session (T03a is places/strips, not a review task).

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
  old rider pos is far away and the fitter sticks (re-seed from camGround + h*rel(ch=1) of
  `scripts/solve-t03a.mjs`). Its yaw is untrustworthy: lock yaw with `fitLock` and set it by eye.
- The fitter's y limit is [-0.1, 2.6] (S10 air spin); don't "simplify" it back.
- RULE THAT CAUSED AN EARLIER BUG: whatever the fitters print must be typed into the shot files with a key
  at EVERY fitted frame for EVERY declared channel, or the interpolation between keys silently replaces it.
- `boardYaw` is rider-RELATIVE and `boardOff` is rider-LOCAL: changing a rider yaw swings the board in
  world space. Pre-rotate boardOff by the yaw delta to keep a fitted world pivot.
- `track()` CLAMPS outside its key range: a prop whose sweep starts at frame N is parked at key 1 for
  frames < N. Give such props an off-picture key before the sweep (S10 wreath at 309, bell at 315).
- `keys.json` box names can be wrong: the S10 f327/f333 "bell" is a wreath ball (see residuals).
- The banner cloth stand-in (1.81x0.42 in `src/models/props.js`) is too big for S03's measured cloth and
  reads 2x wide at S09 f258; T13/T03d. The board stand-in is too flat side-on (ends not turned up): T03d/T08.
- Stand-in prop origins: bell bottom is at y 0.26 (not 0), wreath/beanie/house sit on y 0.
- DECOR: trees/hills are per-shot arrays `decor` in the shot modules, drawn by `decorGroup` in main.js.
  Tree bases must sit on the measured horizon row (keys.json `horizon`): solve D = h/tan(alpha) with
  alpha from the horizon row and the camera pitch; apparent height 1.5*s above the snow after the 0.45*s
  sink. S01-S08 decor is by eye from earlier sessions; S09-S11 solved this way. Hills beyond the tree
  row (z -42..-85) peek above it like the original's mounds. `d.f` hides decor for a frame range (S10 jump).
- The original's S09 background row pops/teleports between frames (nothing at 240-249, bauble right at
  258 then left at 264, banner gone at 272): no static placement matches every frame; the row is static
  at the 258 solve, mismatch accepted.

## Known problems / blockers
- T03b (S12-S14) next: S12 is a high view + dive (rider tiny 30-60 px at 405-435, camera up/back then
  dive, house left); S13 nearer with the cyan goggles; S14 rise and sink. Same method: sheets
  `reference/shots/S12a.jpg`, `S12b.jpg`, `S13.jpg`, `S14.jpg` first; solve the camera from the tiny
  rider boxes with `scripts/solve-t03a.mjs`-style solveStand on the beanie/house boxes at 393-454; seed
  rider per key from rel(ch=1); give S12-S14 the same horizon-solved skyline (they currently have none or
  the old by-eye decor — check).
- T03c (S15-S17): hop under the banner, pull-back, closing map from `map.json` (unproject once, offline).
- T03d: size gate 53% -> 90%: board tips up, head 45%, banner cloth, snowman; then re-fit shots whose
  places move.
- Seen on the S09-S11 strips, left to later tasks: bell bow balls float above the cone (`makeBell` b1/b2
  at y 1.12 vs cone top 0.9) — T12 (moving them changes the fitted bell boxes, so do it with the T12
  model rebuild); flat dark tree cones vs snow-laden spruces — T06; rider poses/board flatness — T08/T10;
  spray/glitter/bursts — T15; flat snow/sky/ground colours — T05 (trees also cost colour now: S11 30.7).

## Next step
T03b: read `reference/shots/S12a.jpg`, `S12b.jpg`, `S13.jpg`, `S14.jpg` and the S12-S14 rows of
`.ai/shots.md`; solve cameras from the tiny boxes (`solveStand`), seed rider/prop tracks from
`scripts/solve-t03a.mjs`, type every key of every channel, give the three shots a horizon-solved
skyline like S09-S11, then `compare`, `strip`, look at the strips, `check`, tick, hand off.