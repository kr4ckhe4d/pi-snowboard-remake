# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T01 done. T02 still `[~]`. This session (3) made these changes, ALL unverified by compare/check yet:
- `src/models/props.js`: `makeBanner(year)` is now the CLOTH+digits only; new `makeBannerPosts()`
  for the posts. `src/main.js`: `extras` group per banner, positioned with the place track and
  shown with the cast, so the measured `banner2026/2027` box is the cloth alone (was x2.33 with posts).
- `src/models/capybara.js`: stand-in rescaled to the measured boxes: body ~0.93 tall, head ~0.36,
  arms hang close (rotation.z s*0.16), smaller hood/ears/cups. (Was 1.3x too big per box.)
- New pose channels, reset every `applyShot` in main.js: `headTilt` (rider.head.rotation.z) and
  `boardOff` (rider.board.position). Shots use them; the fitter below fits them.
- `scripts/fit-t02.mjs` (new, offline): imports three via the `node_modules/three` symlink
  (gitignored), rebuilds the rider in Node, projects REAL vertices like tools/film.mjs does, and
  coordinate-descends the rider channels per key frame against reference/keys.json. Supports
  `mod.fitLock` (object or function (ch, f)) to hold channels fixed; LIM clamps. Prints fitted
  keys + per-box dx,dy,size. Rerun it after changing a camera track.
- `src/shots/s02.js ... s08.js`: rider tracks REPLACED by the fitted values (pos/yaw/lean/
  boardYaw/boardPitch/boardRoll/headTilt/boardOff). s04 also has `fitLock` locking x/z + yaw/lean/
  boardYaw for f<=90 (rider far right, upright, facing left) and yaw/lean at 114/119. s05/s07 got
  boardPitch/lean channels. S07 rider fixed: it was BEHIND the camera (z +0.4, "not in the
  picture"); the jump is in front at z -4.4..-7.5 with the hidden 184-190 frames interpolated.
- S01 left as it was: after the banner/rider fixes its compare showed body/head <=1.3%, banner
  0.8-3.2% — the best shot; do not refit it (fitter yaw drifts at distance).
- Last verified render: `still f60 f192 --samples 4` error-free after all the edits.

NOT done for T02: no compare/strip/check run since the track rewrite. The fitter's own diagnostics
say most rider boxes now land within ~10-20 px, but the tool's numbers are what count.

## Last session
Session 3: banner posts out of the measured object, rider rescaled, headTilt/boardOff channels,
fit-t02.mjs fitter, s02-s08 rider tracks fitted and written, s07 jump fixed, smoke test clean.
No compare/strip/check after the rewrite.

## Measured numbers
Start of session `check`: place median 18.3% (limit 2.5), 66 boxes not in picture; size 39%;
colour 20.1. By-shot place: S01 3.3, S02 7.0, S03 8.3, S04 19.7, S05 8.2, S06 5.6, S07 43.7,
S08 2.7. After the banner+rider fixes (before the track rewrite) S01 compare: body/head 0.4-1.3%,
banner 0.8-3.2%. Everything since is unverified.

## Rubric scores
Not reviewed yet.

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box (touching a
  picture edge) IS counted by check but its centre is biased inward — S02 f39/f49 body, S05
  f126/f134 body+board, S03 f51 gift, S04 f90 banner. Some place error there is unavoidable;
  don't chase it below ~2%.
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot` (yaw, lean, boardRoll, boardYaw,
  boardPitch, headTilt, boardOff). Add new ones there too or `repeat` will fail.
- Never start `Audio.play()` at page load. The page must never request a missing file (>=400 = page error).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- S16/S17 look straight down: give the map camera an explicit up vector.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera, +PI/2 faces picture-right; lean + tips the body toward -x (screen left); headTilt + tips
  the head top toward -x.
- `compare` prints per-box dx/dy (remake minus original, px) and size; By-shot place in `check` is
  the MEAN over all boxes of the shot, so one bad box hurts.
- `node_modules/three` symlink exists for Node-side three imports (fit script); it is gitignored.
- fit-t02.mjs parameter order: [x,y,z, yaw, lean, boardYaw, boardPitch, boardRoll, headTilt, box, boy, boz].
- The fitter's yaw search has periodic local optima; trust it only with fitLock or when its per-box
  dx/dy are small. It ignores clipped boxes? NO - it fits them like any other box (same bias as check).

## Known problems / blockers
- Unverified: the rewritten s02-s08 tracks. First action next session: `compare` S01..S08, read
  the per-box lines, fix the worst (fitter said: S02 board size x0.6 and body dx -24 at f49;
  S04 f78 head -17dy, board size x0.4; S05 head/body inversion on clipped boxes; S06 f150 board
  x1.9; S07 spin continuity 186-211; S08 head dy -11..-14 at 231/239), then `strip` S01..S08 one
  by one, then `check` until the By-shot list shows S01-S08 <= 2.5%.
- Board shape is too short side-on (S02 x0.6, S04 x0.4-0.5): the stand-in board is a flat box;
  real board with turned-up ends is T08; for now place is what matters.
- Decor (trees/hills) still by eye; T06 replaces them. Ground/sky flat colours until T05.

## Next step
Finish T02 exactly as in Known problems: compare S01..S08 (add --boxes where useful), adjust the
shot tracks (rerun `node scripts/fit-t02.mjs` when a camera changes), look at the eight strips,
fix motion, then `node tools/film.mjs check` and require By-shot place <= 2.5 for S01-S08 with no
line that passed before failing. Then tick T02, and T03 (S09-S17) is next — same method, extend
fit-t02.mjs's SHOTS list.