# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T03e is `[x]` DONE (session 11). The S15 488/492 cameras yaw ~19 / ~26.5 deg to picture-right
(look x 3.24 / 1.61 at z 23.6, pos y 1.05 / 0.75) so the 2027 banner and its posts leave the picture;
the rider is re-fitted under them (pos/lean/boardOff keys at 488/492 from `fit-t02 s15`; yaw -1.57 and
boardYaw 1.57 stay eye-locked). 498-525 cameras and all other keys untouched - compare numbers there are
byte-identical to the session start. `check`: place line PASSES (median 0.6, p90 2.4, 370 boxes, 0
missing), S15 By-shot place 1.6 -> 1.5; only `size` (72%) and `colour` (20.3) fail, both other tasks'
gates; console clean, repeat 0.00, player 60 fps. Strips S15 looked at: 488/492 clean, 497-525 as before.

Session 11 work, all committed:
- `src/shots/s15.js`: camera pos/look keys at 488 and 492 rewritten (pan right); rider pos/lean/boardOff
  keys at 488/492 retyped from the fitter after seeding the fitter with the analytic prediction
  (pos ~[2.93,0,27.5] / [3.72,-0.1,21.0]) - the free descent from the old tracks fell into a local
  minimum (err 394 at 492) and picked a rider 3.6 m from the camera instead of the ~7.5 m the box
  heights need.
- `.ai/tasks.md`: T03e ticked with a note; `.ai/decisions.md`: why T03e before T03d, why a pan and not
  `visible=false`, why the 493-495 sliver is accepted.

## Last session
Session 11 (this one): T03e as above. Baseline at session start: everything as in the session-10 handoff
(place passing, S15 1.6); now S15 1.5 and no banner at 488/492.

## Measured numbers
- check: place PASS (median 0.6, p90 2.4, 370 boxes, 0 missing); size 72% (limit 90); colour 20.3
  (limit 10, worst frame 282 at 33.2); repeat 0.00; player 60 fps.
- By-shot place: S01 1.2 S02 0.8 S03 1.0 S04 0.9 S05 1.1 S06 0.5 S07 0.8 S08 1.0 S09 1.6 S10 1.6
  S11 0.5 S12 0.4 S13 1.3 S14 0.9 S15 1.5 S16 1.7 S17 1.5.
- S15 compare (unchanged from session start at 498+): 498 banner 0.1, 501 1.1, 504 1.6, 507 2.7 (x+35,
  pre-existing, under the p90), 510 body 5.5 / board 3.4 (clipped), 513 3.9/3.0/6.9 (clipped),
  516 board 1.8 / banner 1.0, 522/525 0.0. At 488/492: body 1.2/0.6, head 0.6/1.2, board 1.3/1.4.
- Furthest boxes left (all under the percentiles, accepted): 264 S09 bell 19.7 (keys.json bell box is
  the wreath ball - known), 327/333 S10 bell 17.7/9.7, 51 S03 gift 11.5, 513 S15 board 6.9 (clipped),
  510 S15 body 5.5 (clipped + arms-up pose the stand-in cannot copy).

## Rubric scores
Not reviewed (T03e is places, not a review task).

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
  shot ids as argv. fitLock can lock any of those names per frame (box/boy/boz = boardOff).
  fit-props.mjs takes `id:prop` argv pairs. solve-t03b.mjs: ANCH worlds at the top.
- The fitter's yaw is untrustworthy (symmetric silhouettes): S13/S14/S15 lock yaw with `fitLock` by eye.
  In S15 boardYaw is ALSO locked by eye (side-on 1.57 at 488-492 on top of root yaw -1.57; 1.72/1.75 at
  498/501; 0 at 504-513; -0.2 at 516): unlocked it left the board end-on/invisible at 504-510.
- The fitter's y limit is [-0.1, 2.6]; S12-S14 lock y=0; S15 needs y free (hop 504-516) but the fitter
  now fits y ~0 everywhere - the "hop" is a board-off + lean trick, not real height.
- The fitter can fall into a local minimum when the current track is far from the good basin (S15 492
  after the camera pan: err 394, rider 3.6 m from the camera instead of 7.5 m). Seed the tracks with the
  analytic prediction first (azimuth from the box centre x and the camera yaw, distance from the body
  box height: d = 1757 * bodyRealHeight(1.2 m) / boxHeight) and re-run.
- RULE THAT CAUSED AN EARLIER BUG: whatever the fitters print must be typed into the shot files with a
  key at EVERY fitted frame for EVERY declared channel, or interpolation silently replaces it.
  (T03e typed only 488/492 and left 498+ alone on purpose: re-typing all keys would have moved 510's
  boardOff away from the validated state.)
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it (house slide-ins etc.).
- `keys.json` box names can be wrong (S10 "bell" is a wreath ball; S09 264 bell box 19.7% off is that).
- Stand-in prop origins: bell bottom y 0.26; wreath/beanie/house sit on y 0. Real stand-in heights:
  beanie 0.79, house 0.78, wreath 0.86, banner cloth 1.81x0.42 centred y 1.36 (posts at x +-0.95,
  balls to y 1.87 - the posts are `extras`, never in the measured box), tree 1.95 at s=1.
- DECOR: per-shot arrays `decor` drawn by `decorGroup` in main.js; `d.y` sinks, `d.f` = frame window.
  Tree bases must sit near the measured horizon row; apparent height ~1.95*s above the snow after the sink.
  S15 has NO decor: its background is bare snow + flat sky (T06 will add trees).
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
- S15 488-498 is now a PAN: the camera looks ~19-26 deg to picture-right at 488/492 (banner out of
  picture) and whips back to the course axis by 498. The rider world track follows (x ~3 m at
  488-492, back to -0.35 by 498): don't "correct" it back toward the course axis, the boxes only match
  under the panned cameras. The 493-495 post sliver at the left edge is accepted (decisions.md).
- At 488/492 the banner angular half-width is 5.3 deg (10.2 m) / 14.0 deg (3.8 m): a yaw of >= 17.6 /
  26.5 deg is the minimum that clears the posts; the typed values carry ~1.5 deg margin. Any later
  camera tweak at 488-492 must keep that margin or the banner re-enters.

## Known problems / blockers
- T03d: size gate 72% -> 90%: board tips up, head 45%, house/wreath/snowman too small for the map scale
  (S17 house x0.52), banner cloth too wide for S16 540/546 (x1.4); S15 rider boxes x0.5-0.7 at
  488-507 (stand-in smaller than the original boxes); then re-fit any shot whose places move
  (S12-S17, and the S16 middle cameras).
- Seen on sheets, later tasks: flat dark tree cones vs snow-laden spruces (T06); grey-brown snow/sky
  (T05); no groove/spray behind the board (T15/T16); no trail lights/labels/greeting yet in S17
  (T14/T16); rider stand-in poses (T08/T10); S17 left tree row sparser than the original (map.json trees
  at the left edge are missing - mirror the right row if it matters); S16 526 shows the object row where
  the original shows the groove (T16 groove geometry + scale); S15 516/520 show the rider mid-frame /
  at the right edge where the original shows only banner and groove (rider exit is unmeasured after
  516: T09/T10 or T16).

## Next step
T03d (size gate): reshape/rescale the stand-ins (board tips up, head 45%, banner cloth, house/wreath/
snowman for the map scale) until 90% of the 370 boxes are x0.75-x1.33, then re-fit every shot whose
places move - start with `node tools/film.mjs check`, read the per-box sizes of the worst shots, and
re-run fit-t02 / fit-props / the S15-S17 solves after the rescale. Remember the S15 488-492 pan:
re-fit the rider there under the panned cameras (seed from the analytic prediction, see Gotchas).