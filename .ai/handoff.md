# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T03c is `[x]` DONE. The place line of `check` PASSES: median 0.6%, p90 2.4% (limit 6), 0 boxes missing;
By-shot places S01-S17 all <= 1.7% (S15 1.6, S16 1.7, S17 1.5). Strips S15, S16, S17 looked at one by
one. Only `size` (72%, T03d) and `colour` (20.4, T05) fail - both already failed at the start of session
10 and are other tasks' gates. Everything else in `check` passes, console clean.

Session 10 work, all committed:
- `src/shots/s15.js`: rider tracks retyped from `fit-t02 s15` at every key (pos/lean/boardOff; yaw and
  boardYaw locked by eye in `fitLock`, see Gotchas); board at 516 pinned with boardOff locked to 0 so the
  root goes to the right edge with it; camera 516 parallel-dollied +0.22 m in x (pos AND look x -0.07).
  Final S15 boxes: 488 1.5/1.4/3.2, 492 1.0/1.5/0.3, 498 0.7/0.6/0.1/0.1, 501 1.2/1.0/0.1/1.1,
  504 0.8/0.9/0.2/1.6, 507 1.3/1.5/0.1/2.7, 510 5.5/2.6/3.4, 513 3.9/3.0/6.9, 516 1.8/1.0, 522/525 0.0.
- `src/shots/s16.js`: the middle cameras (531/534/540/546) were sky-staring ground-level junk from
  Part B's banner-only solve (the banner boxes matched, the background did not: original 531-547 is a
  high top-down pull-back). Replaced with rising cameras from the banner WIDTH ratios (475/227/123/83 px
  at 534/540/546/554 imply ~3.7->21 m with z staying ~26-28): 531 [-0.29,4.5,27.0] look y1.5,
  534 [-0.29,4.6,25.7] y2.5, 540 [-0.29,8.2,26.9] y4.3, 546 [-0.29,14.9,27.8] y8.2, 554 = map camera.
  S16 centres now 0.5/0.2/2.0/2.1/1.7/2.7/2.6, mean 1.7%.
- `scripts/solve-t03c.mjs`: added Part E (top-down seeds + >=38 deg pitch-down penalty for S16); it gave
  531/534, the 540/546 descents stuck on the size guard so those two were typed by hand.
- `scripts/fit-t02.mjs`: free-parameter list rebuilt so `fitLock` can lock boardOff per frame
  (names box/boy/boz); pose channels enter only when the shot declares them (same as before).
- `.ai/tasks.md`: T03c ticked; new task **T03e** added (S15 488-492 must show NO banner - the original
  has none there, the straight map course keeps one in frame); T03d note about the 13.5 m course.

## Last session
Session 10 (this one): finished T03c as above. Baseline at session start: S15 56.3 / S16 38.9 / S17 66.7
by-shot, place p90 failing; now all By-shot <= 1.7% and the place line passes.

## Measured numbers
- check: place PASS (median 0.6, p90 2.4, 370 boxes, 0 missing); size 72% (limit 90); colour 20.4
  (limit 10, worst frame 282 at 33.2); repeat 0.00; player 60 fps.
- By-shot place: S01 1.2 S02 0.8 S03 1.0 S04 0.9 S05 1.1 S06 0.5 S07 0.8 S08 1.0 S09 1.6 S10 1.6
  S11 0.5 S12 0.4 S13 1.3 S14 0.9 S15 1.6 S16 1.7 S17 1.5.
- Furthest boxes left (all under the percentiles, accepted): 264 S09 bell 19.7 (keys.json bell box is
  the wreath ball - known), 327/333 S10 bell 17.7/9.7, 51 S03 gift 11.5, 513 S15 board 6.9 (clipped),
  510 S15 body 5.5 (clipped + arms-up pose the stand-in cannot copy).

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
- `compare` prints per-box dx/dy (remake minus original, px) and size; By-shot place in `check` is the
  MEAN over all boxes of the shot; the GATE is the overall median <=2.5 and p90 <=6, but T03c's
  done-when asked every By-shot <= 2.5 (met).
- `node_modules/three` symlink exists for Node-side three imports (fit scripts); gitignored.
- fit-t02.mjs parameter order: [x,y,z, yaw, lean, boardYaw, boardPitch, boardRoll, headTilt, box, boy, boz];
  shot ids as argv. fitLock can now lock any of those names per frame (box/boy/boz = boardOff).
  fit-props.mjs takes `id:prop` argv pairs. solve-t03b.mjs: ANCH worlds at the top.
- The fitter's yaw is untrustworthy (symmetric silhouettes): S13/S14/S15 lock yaw with `fitLock` by eye.
  In S15 boardYaw is ALSO locked by eye (side-on 1.57 at 488-492 on top of root yaw -1.57; 1.72/1.75 at
  498/501; 0 at 504-513; -0.2 at 516): unlocked it left the board end-on/invisible at 504-510.
- The fitter's y limit is [-0.1, 2.6]; S12-S14 lock y=0; S15 needs y free (hop 504-516) but the fitter
  now fits y ~0 everywhere - the "hop" is a board-off + lean trick, not real height.
- RULE THAT CAUSED AN EARLIER BUG: whatever the fitters print must be typed into the shot files with a
  key at EVERY fitted frame for EVERY declared channel, or interpolation silently replaces it.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it (house slide-ins etc.).
- `keys.json` box names can be wrong (S10 "bell" is a wreath ball; S09 264 bell box 19.7% off is that).
- Stand-in prop origins: bell bottom y 0.26; wreath/beanie/house sit on y 0. Real stand-in heights:
  beanie 0.79, house 0.78, wreath 0.86, banner cloth 1.81x0.42 centred y 1.36, tree 1.95 at s=1.
- DECOR: per-shot arrays `decor` drawn by `decorGroup` in main.js; `d.y` sinks, `d.f` = frame window.
  Tree bases must sit near the measured horizon row; apparent height ~1.95*s above the snow after the sink.
- Each cut has its OWN camera; camera tracks need not be continuous between shots (but S16->S17 must be:
  no cut - s16's 554 key IS s17's camera).
- The S15 banner is clipped full-width at 498/501/522/525 - a clipped banner box pins only its bottom
  row, so banner-only camera solves are degenerate there (Part D of solve-t03c.mjs is the joint fix);
  re-run fit-t02 after ANY camera change.
- A banner box alone also cannot pin the PITCH: Part B produced ground-level sky-staring cameras for
  S16 531-546 that matched the banner centre. Solve middle cameras top-down (Part E seeds + pitch
  penalty, or the width-ratio trick) and always look at the strip background, not only the numbers.
- The map world (13.5 m course) is shorter than the original's (~30 m implied by S16 531): the objects
  are too small for the map scale with current stand-ins. Do NOT "fix" the scale before T03d - it would
  blow S17's place centres; T03d rescales stand-ins, then re-fit S15-S17 worlds together.
- The S16/S17 banner boxes are x1.2-1.6 / x0.8: banner cloth stand-in vs original width mismatch is
  T03d's, not places'.
- s16 camera path 526-554: rises nearly in place (z ~26-28) from h1 to the map camera h22.15; the
  546->554 hop is the fast whoosh that matches the original's accelerating pull-back.
- s15 camera path is deliberately bumpy (per-key solves); if you smooth it, re-check every banner box.
- S15 488-492: the remake shows a small banner in frame, the original shows none (T03e).

## Known problems / blockers
- T03d: size gate 72% -> 90%: board tips up, head 45%, house/wreath/snowman too small for the map scale
  (S17 house x0.52), banner cloth too wide for S16 540/546 (x1.4); then re-fit any shot whose places
  move (S12-S17, and the S16 middle cameras).
- T03e: S15 488-492 banner must leave the picture (new task, see tasks.md).
- Seen on sheets, later tasks: flat dark tree cones vs snow-laden spruces (T06); grey-brown snow/sky
  (T05); no groove/spray behind the board (T15/T16); no trail lights/labels/greeting yet in S17 (T14/T16);
  rider stand-in poses (T08/T10); S17 left tree row sparser than the original (map.json trees at the
  left edge are missing - mirror the right row if it matters); S16 526 shows the object row where the
  original shows the groove (T16 groove geometry + scale).

## Next step
T03d (size gate): reshape/rescale the stand-ins (board tips up, head 45%, banner cloth, house/wreath/
snowman for the map scale) until 90% of the 370 boxes are x0.75-x1.33, then re-fit every shot whose
places move - start with `node tools/film.mjs check`, read the per-box sizes of the worst shots, and
re-run fit-t02 / fit-props / the S15-S17 solves after the rescale. Before that, T03e is cheap and
independent (two S15 camera keys).