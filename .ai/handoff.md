# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T01 done (see git log). T02 is HALF-DONE this session:
- `src/solve.js` (new): pure helpers of the project.md method — `focal`, `phiFromHorizon`, `rayDir`,
  `rayGround`, `solveStand` (Newton on camera height + depth from a box's top/bottom rows), `clipped`,
  `groundOf`. CONVENTION: camera looks along **-z**, picture-right is **+x**, up +y, pitch phi positive
  down, snow y=0. Rider yaw 0 = facing camera, +PI/2 = facing picture-right. An earlier draft used
  +z forward where picture-right is -x; everything is now in the -z convention, do not mix.
- `scripts/solve-t02.mjs` (new, offline): reads `reference/keys.json`, uses solve.js, and prints per
  key frame: camera pos/look tracks, world places of every measured thing, banner cloth bottom/top.
  It fixes the camera ground path from a still "anchor" thing per shot (S01 banner, S02 board, S03
  gift, S04 snowman, S05 body, S06 bauble, S07/S08 stocking). Run `node scripts/solve-t02.mjs` to
  regenerate the numbers; they are TYPED into the shot files (page never reads reference/).
- `src/models/props.js`: stand-ins rescaled to the brief's real heights (gift 0.8, snowman 1.05,
  bauble 0.9, stocking 0.8, bell 1.3, wreath 0.85, beanie 0.8, house 0.9, banner cloth 1.15-1.57,
  posts 1.75). `src/models/capybara.js`: board exactly 1.0 long.
- `src/main.js`: `applyShot` now also writes `rider.board.rotation.y` (boardYaw) and
  `rider.board.rotation.z` (boardPitch), both reset every call; per-shot `decor` groups (cone trees,
  sphere hills) are built once per shot id and switched with the shot.
- `src/shots/s01.js ... s08.js`: rewritten with the solved camera tracks (pos/look), world places,
  rider pos/yaw/boardYaw/lean/boardPitch/boardRoll from the sheets, and a decor list. First render
  smoke-tested error-free (`still f21 f60`): S01 shows rider facing camera under the 2026 banner
  with trees and hills behind — the convention works.
NOT done for T02: the place/size iteration. `check` has NOT been re-run this session; the last
numbers are from T01 (place median 21.5%, size 30%, colour 21.7). Poses, lean signs, the S07 rider
z-jump (f184->f192: 0.6 -> -6.95, suspect), S02 yaw/boardYaw and all decor positions are first
guesses to be tuned with `compare`.

## Last session
Session 2: solve.js + offline solver, stand-in rescale, boardYaw/boardPitch/decor channels, s01-s08
rewritten in the -z convention, smoke test clean. No place/strip iteration yet.

## Measured numbers
Last full `check` (T01): contract/cuts/repeat/glow/texts/player/own work/errors pass; place median
21.5% (limit 2.5), size 30% (limit 90%), colour 21.7 (limit 10). Not re-run since the s01-s08
rewrite; expect S01-S08 place to drop a lot but not yet <= 2.5.

## Rubric scores
Not reviewed yet.

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted.
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames. Keep it so.
- Every rider pose channel is reset on every `applyShot`; if you add one (e.g. head turn), reset it there too or `repeat` will fail. boardYaw/boardPitch are now such channels.
- Never start `Audio.play()` at page load: in headless Chrome with two pages open it raises an uncaught
  backend exception that fails the player check. Sound waits for the first gesture (see decisions).
- The page must never request a file that may not exist: any HTTP >= 400 counts as a page error in check.
  `audio/music.wav` always exists (silent placeholder until T17).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- S16/S17 look straight down: `camera.lookAt` with up = +y is degenerate; give the map camera an
  explicit up vector when T03/T16 build it.
- `window.__dbg` in main.js collects window errors/rejections; it is diagnostics, not part of the film.
- World convention is -z forward / +x picture-right (src/solve.js header). When you place or move
  anything by hand, remember rider yaw 0 faces the camera and lean + tips the body toward -x.
- `compare` prints per-box dx/dy (remake minus original, px) and size: use it to iterate root
  offsets and lean; a 0.5 m root error at 5 m depth is ~200 px, so trust it over eye-balling.
- Clipped boxes (touching a picture edge) were excluded from solving; keys with no usable box
  (S03 f54/f57 rider, S04 f96, S05 f126/f134, S06 f135/f138, S07 f186) got interpolated values.
- The banner cloth hangs above the horizon: its ground ray is invalid; the solver places it by its
  own Newton (distance + cloth-bottom height). Cloth bottom ~1.15 (S01) to ~1.4 (S03) is what the
  sheets give; the model uses 1.15-1.57.

## Known problems / blockers
- S07 rider root z jumps 0.6 -> -6.95 between f184 and f192; the f186-190 frames hide the rider
  behind the stocking sweep, so interpolate more gently and check with `strip S07`.
- S02 rider yaw/boardYaw (facing picture-right with the board side-on) is a guess; check `compare S02`.
- Decor (trees/hills) are placed by eye from the sheets at rough depths; T06 replaces them anyway.
- Ground/sky are still flat colours; T05 handles the real light and the pinkish clouds.

## Next step
Finish **T02**: for S01..S08 run `node tools/film.mjs compare S01` ... `S08` (add `--boxes` where
useful), read the printed place dx/dy/size per box, adjust the root offsets, lean, yaw and camera
tracks in `src/shots/s0X.js` (regenerate numbers with `node scripts/solve-t02.mjs` when a camera
number changes), then look at the eight strips (`strip S01` ... `S08`) one by one and fix motion.
Done when the "By shot" list of `check` shows S01-S08 place <= 2.5% and the strips move like the
original; then tick T02 and move to T03.