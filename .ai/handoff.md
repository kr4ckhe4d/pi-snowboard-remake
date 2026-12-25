# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T01 is done: `index.html` (import map for `vendor/three/`, two OFL fonts), `src/main.js` (renderer,
`?film=1` contract, player), `src/timeline.js` (17 shots + smooth key-frame tracks), `src/rng.js`,
`src/labels.js` (texts + lit schedule + glowAt), `src/text.js` (canvas text textures), `src/scene.js`
(ground, sky, simple sun), `src/models/capybara.js` (rider rig: root -> board, body -> head, arms),
`src/models/props.js` (stand-ins for the ten things, both banners, a tree), one file per shot in
`src/shots/` plus `index.js`, `audio/music.wav` (22.5 s silent placeholder until T17).
`node tools/film.mjs check`: PASS contract, cuts, repeat, glow, texts, player, own work, errors;
FAIL place (21.5% median), size (30%), colour (21.7) — those are T02/T03/T05 and fail by design now.
The scene renders: rider stand-in with hood/ears/headphones/board, banners with gold digits,
glowing labels, top-down map row. (Stills and sheets land in `shots/`, which is git-ignored.)

## Last session
Session 1: T01 scaffold and contract, fonts chosen by visual comparison, player and contract verified
by `check`.

## Measured numbers
check: contract/cuts/repeat(0.00)/glow/texts/player(60 fps)/own work/errors pass;
place median 21.5% (limit 2.5), size share 30% (limit 90%), colour mean 21.7 (limit 10), worst frame 526.

## Rubric scores
Not reviewed yet.

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted.
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames. Keep it so.
- Every rider pose channel is reset on every `applyShot`; if you add one (e.g. head turn), reset it there too or `repeat` will fail.
- Never start `Audio.play()` at page load: in headless Chrome with two pages open it raises an uncaught
  backend exception that fails the player check. Sound waits for the first gesture (see decisions).
- The page must never request a file that may not exist: any HTTP >= 400 counts as a page error in check.
  `audio/music.wav` always exists (silent placeholder until T17).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- S16/S17 look straight down: `camera.lookAt` with up = +y is degenerate; give the map camera an
  explicit up vector when T03/T16 build it.
- `window.__dbg` in main.js collects window errors/rejections; it is diagnostics, not part of the film.

## Known problems / blockers
None blocking. The stand-ins are deliberately rough: places, sizes, colours, lean directions and the
map layout are all to be solved in T02/T03 from the measured boxes.

## Next step
Start **T02** in `.ai/tasks.md`: `src/solve.js` (camera height/pitch/place from the boxes in
`reference/keys.json`, method in project.md), real stand-in sizes, rider lean, ground/sky/hills/
cones; done when S01-S08 place <= 2.5% and the eight strips move like the original.