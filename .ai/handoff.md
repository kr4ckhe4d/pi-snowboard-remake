# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T03b is `[x]` DONE: places S12 0.4 / S13 1.3 / S14 0.9 (gate 2.5), S01-S11 unchanged, and the strips of
S12/S13/S14 were looked at one by one (S12 and S13 twice, S14 once plus a compare after the last pose nudge).
What session 8 changed, all committed:
- `scripts/solve-t03b.mjs` (new, offline scratch): per key of S12-S14 prints phi from the measured horizon
  (linear interpolation where keys.json has none), camera height/depth from `solveStand` on the measured
  beanie/house/wreath boxes, and the camera ground from an anchored thing world (beanie `[0,0]`, house
  `[-1.6,-20]`, wreath carried between shots). ANCH worlds are typed at the top of the script.
- `src/shots/s12.js`, `s13.js`, `s14.js`: rewritten. World layout decided: the groove has two bends ~20 m
  apart — beanie bend at [0,0], house bend at [-1.6,-20], wreath beyond it ([0,-38..-46] per key, it drifts a
  few metres inside S12 because every key is fitted independently; small and far, accepted).
  Cameras: S12 rises 1.3→5.3 m then dives to 1.8 (the rider really travels the bend, so the camera does too);
  S13 h ~1.0-1.3 at z -13.7; S14 wreath-anchored at 464-477, 483/487 by eye (rise h 2.3 at 477).
  Rider/prop tracks typed from `fit-t02.mjs` / `fit-props.mjs` outputs at every key of every declared channel
  (S12 declares lean/yaw/boardYaw/boardOff, y locked 0; S13/S14 yaw locked by eye per the sheet, y locked 0).
  House in S12 slides in from the left at 423 (pre-keys at 393/420 off-picture); house in S14 is NOT measured
  and is slid out to the left (pre/post keys) — a cheat the check cannot see.
  Skylines: S12 near row (z -47..-51, window f:[393,406]) + far row (z -150..-180, window f:[400,454]) + hills
  beyond; S13/S14 near row z -58..-67 (8 trees across the width) + far row z -95..-120 + hills.
- The fitter's yaw is untrustworthy (gotcha carried): S12 kept the fitted yaw anyway (rider tiny at the bends,
  pose polished later in T10); S13/S14 locked to face the camera.

## Last session
Session 8: T03b finished — solve-t03b written, cameras solved and typed, fitters run twice (second time after
the house was moved 20 m past the beanie), strips looked at, tree wall fixed by pushing the rows out and
windowing them, S14 board/lean nudge (boardPitch 0.5/-0.4 at 483/487), full check run, nothing regressed.

## Measured numbers
Session 8 final check: By-shot place S12 0.4, S13 1.3, S14 0.9; S01-S11 unchanged (1.2/0.8/1.0/0.9/1.1/0.5/
0.8/1.0/1.6/1.6/0.5). place overall now median 0.8% (fails only on S15-S17, T03c). size 53→65% (T03d).
colour 21.0 (S12 17.4, S13 15.1, S14 16.9 — better than before; the line is T05's gate). All PASS lines at
session start still PASS (contract, cuts, repeat, glow, texts, player, own work, errors).
Accepted residuals (per-box, gate is the per-shot mean): S12 f414 beanie 3.4% (beanie kept static at [0,0]
against the raised 414 camera); S12 wreath dy +19..+25 at 426/444 (2%); S13 head dy -49..-61 on all three keys
(3.9-5% — the stand-in head is proportionally smaller/higher than the original's; that is the T03d/T07 size
gate, place survives it); S14 f471/f477 wreath dy +27..+29 (2.1-2.3%); S14 f464 body dy +27 (2.1%).

## Rubric scores
Not reviewed this session (T03b is places/strips, not a review task).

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
  over all boxes of the shot.
- `node_modules/three` symlink exists for Node-side three imports (fit scripts); it is gitignored.
- fit-t02.mjs parameter order: [x,y,z, yaw, lean, boardYaw, boardPitch, boardRoll, headTilt, box, boy, boz];
  shot ids as argv. fit-props.mjs takes `id:prop` argv pairs. solve-t03b.mjs: ANCH worlds at the top.
- The fitter's single shrinking descent pass needs a seed near the answer: when a CAMERA key changes, re-seed
  the rider from the board ray (camGround + ground offset of the board box bottom) and y-lock; its yaw is
  untrustworthy: lock yaw with `fitLock` and set it by eye (S13/S14 do; S12 kept the fitted yaw).
- The fitter's y limit is [-0.1, 2.6]; S12-S14 lock y=0 (rider on snow).
- RULE THAT CAUSED AN EARLIER BUG: whatever the fitters print must be typed into the shot files with a key at
  EVERY fitted frame for EVERY declared channel, or the interpolation between keys silently replaces it.
  Props with tracks starting mid-shot are CLAMPED parked at key 1 before it: give such props off-picture or
  slide-in pre-keys (S12 house slides in at 423; S14 house slides out at 467-471).
- `keys.json` box names can be wrong: the S10 f327/f333 "bell" is a wreath ball.
- The banner cloth stand-in is too big for S03's measured cloth; the board stand-in is too flat side-on:
  T13/T03d/T08.
- Stand-in prop origins: bell bottom y 0.26, wreath/beanie/house sit on y 0. Real stand-in heights: beanie
  0.79, house 0.78, wreath 0.86 (solve-t03b HW table).
- DECOR: per-shot arrays `decor` drawn by `decorGroup` in main.js; `d.y` sinks, `d.f` = [f0,f1] frame window.
  Tree bases must sit near the measured horizon row (keys.json `horizon`); apparent height 1.5*s above the
  snow after the sink. S12's high view needs FAR rows (z -150..-180) or the wall fills the frame; S13/S14
  near rows z -58..-67 with 8 trees across the width. Hills beyond peek above the row.
- Each cut has its OWN camera: camera tracks need not be continuous between shots; prop worlds should be
  (house/wreath carried across S12→S13→S14).
- The S14 board separates from the leaned body at 483-487 (lean rotates body.rotation.z, the board has no
  such channel): boardPitch nudged to 0.5/-0.4; the real fix is the T08 body/board joint rebuild.

## Known problems / blockers
- T03c (S15-S17) next: hop under the 2027 banner (S15 488-525), pull-back (S16 526-554), closing map from
  `map.json` (S17 555-674). Same method: sheets `reference/shots/S15.jpg`..`S17b.jpg` first; solve cameras
  from the boxes (solve-t03b-style or solveStand on banner2027/beanie); seed rider per key from the board
  ray; S15 banner passes OVER the camera (check the banner post/box frames); S17 map: unproject `map.json`
  onto the snow once with an offline script, camera at rest with explicit up vector.
- T03d: size gate 65% -> 90%: board tips up, head 45% (S13 head dy -50..-61 is this), banner cloth, snowman;
  then re-fit shots whose places move.
- Seen on the S12-S14 strips, left to later tasks: flat dark tree cones vs snow-laden spruces — T06; flat
  snow/sky/ground colours (the remake snow reads grey-brown) — T05; rider stand-in poses (S12 393 sitting
  look, S14 lean/board separation) — T08/T10; no groove/spray behind the board — T15.

## Next step
T03c: read `reference/shots/S15.jpg`, `S15b.jpg` (if present), `S16.jpg`, `S17*.jpg` and the S15-S17 rows of
`.ai/shots.md`; solve the three cameras and rider/prop tracks (beanie? banner2027 boxes at 497-516, house/
wreath continuity), give S15-S16 the horizon-solved skyline, build S17 from `map.json` with an offline
unproject script, then `compare`, `strip`, look at the strips, `check`, tick, hand off.