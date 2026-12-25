# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T03c is `[~]` PARTIAL. Session 9 built the whole S15-S17 world and cameras in
`scripts/solve-t03c.mjs` (Parts A-D, offline scratch) and rewrote `src/shots/s15.js`, `s16.js`, `s17.js`.
Verified with `compare` (per-box numbers from the renderer, matching the solver):
- S17 place gate MET: by-shot mean 1.5% (boxes 0.5-2.6% at 560/594); the map reads correctly on the sheet
  (all 10 things at measured places, tree rows both edges).
- S16 place gate MET: mean 1.2% (0.2-2.7% over the seven banner boxes); pull-back reads, 554 lands on the
  S17 map camera.
- S15 NOT done: cameras + rider seeds from the joint solve are typed, but `fit-t02 s15` has NOT been re-run
  on them, compare is not clean yet (last clean-ish compare was the OLD camera: rider <=2.5% except
  492/513/516; banner 25%/10%/13% at 498/501/516), strips not looked at, full `check` not re-run.

What session 9 changed, all committed:
- `scripts/solve-t03c.mjs` (new): A = map camera + world (unproject map.json bases/trail ends onto the snow,
  descend h/cz/phi/fov on the keys-560 box CENTRES with a weak size guard; result h 22.15, cz 26.5,
  phi 68.8 deg, fov 40.85, course 13.5 m); B = per-key camera from the banner cloth box alone (used for
  S16 526-534 and to check 540-554); C = the side tree decor rows unprojected from map.json trees;
  D = S15 JOINT solve (camera h/dz/ly + rider ground rx/rz against banner + body + board boxes, neutral
  rider rig, 216 seeds/key).
- `src/shots/s17.js`: static camera pos [0,22.15,26.5] look [0,12.83,22.88], fov 40.85; the ten places
  typed from Part A (banner2026 [-0.31,10.13], gift [0.12,11.24], snowman [-0.97,12.74], bauble [0.63,14.16],
  stocking [-1.4,15.57], bell [1.15,17.05], wreath [-1.88,18.42], beanie [1.61,19.68], house [-2.05,20.86],
  banner2027 [-0.29,23.6]; z grows toward the camera, 2026 far at the TOP of the picture); 40 tree decor.
- `src/shots/s16.js`: same worlds, cast all ten, camera 526 [-0.29,1.0,26.7] look y0.6 / 531 [..,0.8,25.7]
  y1.4 / 534 [..,1.6,30.4] y2.7 / 540 [0.2,2.9,40.6] y5.8 / 546 [0.2,3.1,40.5] y5.8 / 554 = map camera;
  trees windowed f:[529,554].
- `src/shots/s15.js`: cameras from Part D (pos z = 23.6+dz, look y = ly, x -0.29; see file), banner2027
  static at [-0.29,0,23.6], rider pos seeds from D (488 [0.6,0,28.05] ... 516 [0.7,0.4,22.5], 525 exit
  [1.5,0,28.5]), yaw LOCKED by eye (488/492 -1.57, then 0, 516 0.2) with a fitLock for it, lean/boardYaw/
  boardOff still the PREVIOUS camera's fits (stale seeds - the fitter will redo them).
- `scripts/fit-t02.mjs`: null-guard in the diagnostic print; descent steps now [0.8,0.4,0.15,0.05,0.015].

## Last session
Session 9 (this one): T03c partial as above. Baseline check at session start: S15 56.3 / S16 38.9 / S17
66.7 by-shot; overall place median 0.8% but the p90 failed on S15-S17. Size 65% and colour 21.0 fail
(T03d / T05 gates, unchanged).

## Measured numbers
- S17 by-shot place 1.5% (gate 2.5): gift 0.5 snowman 0.7 bauble 0.6 stocking 1.4 bell 1.2 wreath 1.6
  beanie 1.8 house 2.6 banner2026 2.4 banner2027 1.9. Sizes x0.52-1.22 (T03d).
- S16 by-shot 1.2%: 526 0.5, 531 0.2, 534 0.3, 540 1.1, 546 0.9, 554 b27 2.7 b26 2.6.
- S15 last compare (OLD camera, stale for the handoff): rider boxes 0.1-4.6% except 513 head 4.6 and
  516 board 7.9; banner 498 25.5, 501 9.7, 504 1.6, 507 2.7, 516 13.3.

## Rubric scores
Not reviewed (T03c is places, not a review task).

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box (touching a picture
  edge) IS counted but its centre is biased inward; some place error is unavoidable, don't chase below ~2%.
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot` (yaw, lean, boardRoll, boardYaw, boardPitch,
  headTilt, boardOff). Add new ones there too or `repeat` will fail.
- Never start `Audio.play()` at page load; the page must never request a missing file (>=400 = page error).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- S16/S17 look steeply down (68.8 deg, not straight down): up vector (0,1,0) is still fine; the older
  "explicit up" gotcha applied to truly straight-down cameras.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera,
  +PI/2 faces picture-right; lean + tips toward -x; headTilt + tips head top toward -x.
- `compare` prints per-box dx/dy (remake minus original, px) and size; By-shot place in `check` is the MEAN
  over all boxes of the shot; the GATE is the overall median <=2.5 and p90 <=6, but T03c's done-when asks
  every By-shot <= 2.5.
- `node_modules/three` symlink exists for Node-side three imports (fit scripts); gitignored.
- fit-t02.mjs parameter order: [x,y,z, yaw, lean, boardYaw, boardPitch, boardRoll, headTilt, box, boy, boz];
  shot ids as argv. fit-props.mjs takes `id:prop` argv pairs. solve-t03b.mjs: ANCH worlds at the top.
- The fitter's yaw is untrustworthy (symmetric silhouettes): S13/S14/S15 lock yaw with `fitLock` by eye.
- The fitter's y limit is [-0.1, 2.6]; S12-S14 lock y=0; S15 needs y free (hop 504-516).
- RULE THAT CAUSED AN EARLIER BUG: whatever the fitters print must be typed into the shot files with a key
  at EVERY fitted frame for EVERY declared channel, or interpolation silently replaces it.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it (house slide-ins etc.).
- `keys.json` box names can be wrong (S10 "bell" is a wreath ball).
- Stand-in prop origins: bell bottom y 0.26; wreath/beanie/house sit on y 0. Real stand-in heights:
  beanie 0.79, house 0.78, wreath 0.86, banner cloth 1.81x0.42 centred y 1.36, tree 1.95 at s=1.
- DECOR: per-shot arrays `decor` drawn by `decorGroup` in main.js; `d.y` sinks, `d.f` = frame window.
  Tree bases must sit near the measured horizon row; apparent height ~1.95*s above the snow after the sink.
- Each cut has its OWN camera; camera tracks need not be continuous between shots (but S16->S17 must be:
  no cut - s16's 554 key IS s17's camera).
- NEW (session 9): the S15 banner is clipped full-width at 498/501/522/525 - a clipped banner box pins
  only its bottom row, so banner-only camera solves are degenerate there; use Part D of solve-t03c.mjs
  (joint banner+rider solve) and re-run fit-t02 after ANY camera change.
- NEW: the map world (13.5 m course) is shorter than the original's (~30 m implied by S16 531): the
  objects are too small for the map scale with current stand-ins. Do NOT "fix" the scale now - it would
  blow S17's place centres; T03d rescales stand-ins, then re-fit S15-S17 worlds together.
- NEW: s16 540/546 cameras are B-solved (h~3, dz~17) so the banner stays in frame; the 546->554 rise to
  the map camera is a fast whoosh that matches the original's accelerating pull-back.
- NEW: s15 camera path is deliberately bumpy (per-key solves); if you smooth it, re-check every banner box.

## Known problems / blockers
- T03c remainder (this session's finish line): run `node scripts/fit-t02.mjs s15`, type EVERY printed key
  into the s15.js rider tracks (pos/yaw-locked/lean/boardYaw/boardOff), `compare S15`, fix what is >2.5%
  (watch 498/501/504/507/516 banner + 492/513/516 rider), then `strip S15 S16 S17` and LOOK at them,
  `node tools/film.mjs check` (place line must pass with all By-shot <=2.5, nothing before regressed),
  tick T03c, hand off.
- T03d: size gate 65% -> 90%: board tips up, head 45%, house/wreath/snowman too small for the map scale
  (S17 house x0.52), banner cloth; then re-fit any shot whose places move (S12-S17).
- Seen on sheets, later tasks: flat dark tree cones vs snow-laden spruces (T06); grey-brown snow/sky
  (T05); no groove/spray behind the board (T15); no trail lights/labels/greeting yet in S17 (T14/T16);
  rider stand-in poses (T08/T10); S17 left tree row sparser than the original (map.json trees at the left
  edge are missing - mirror the right row if it matters).

## Next step
Finish T03c exactly as in "Known problems": fit-t02 s15 -> type -> compare S15 -> strips S15/S16/S17 ->
check -> tick -> handoff. If S15 refuses to pass after ~3 attempts on a key, accept a clipped-box bias
(<=2% per box) and move the error budget instead of chasing the unclippable.