# Decisions

One line of reasoning each; newest at the bottom of the file is fine, keep them numbered by task.

- T01 fonts: compared candidates side by side with PIL against `reference/objects/greeting.jpg` and
  `gift.jpg`: Kaushan Script (brush script, connected bouncy strokes) for "Happy Holidays!",
  Montserrat variable (bold, double-story a, pointed w) for the labels, subtitle and later the thin
  map names. Both OFL, in `assets/fonts/`, credits in `assets/CREDITS.md`.
- T01 audio: `audio/music.wav` is a 22.5 s silent placeholder until T17 writes the music, and the
  page always references it: the tool counts any HTTP >= 400 as a page error, so the page cannot
  probe for the file's existence.
- T01 audio gesture gate: in headless Chrome with two pages open (what `check` does), `Audio.play()`
  at load raises an uncaught backend exception ("exception: Object") that no `.catch` stops; bisected
  by running check with play() stubbed. Sound therefore starts at the first user gesture;
  `?autoplay=1` starts the picture silently. Real browsers would block autoplay audio anyway.
- T01 shot tracks are keyed in frames (as in `reference/keys.json`) and `applyShot` converts
  seconds to frames; an earlier version called them with seconds, which froze every track at its
  first key and leaked rider yaw between shots (that leak was the repeat-check failure).
- T01 every rider pose channel (position, yaw, board roll, lean) is written on every `applyShot`,
  whether or not the shot defines it, so no state leaks from one shot to the next.
- T01 glow ramps are 2 frames so `check`'s boundaries (>= 0.6 by a+3, <= 0.3 by a-2) hold.
- T01 stand-ins: the rider lives in `src/models/capybara.js` (root -> board, body -> head, arms);
  the ten things and both banners in `src/models/props.js` (they become `models/<thing>.js` files in
  T11-T13). `seek()` draws its samples at Halton sub-times but the last drawing is the exact moment;
  true N-drawing accumulation comes with `src/film.js` in T04.
- T01 the S17/S16 camera looks straight down, where `lookAt` with up = +y is degenerate; the closing
  map camera gets an explicit up vector in T03/T16.
- T01 place/size/colour check lines still fail on purpose: they are T02/T03/T05 work.- T02 world convention: the camera looks along -z, picture-right is +x, up +y (matches three.js
  lookAt with up +y; an earlier draft looked along +z, where picture-right is -x and every hand-picked
  x/yaw was mirrored). Rider yaw 0 = facing the camera, +PI/2 = facing picture-right.
- T02 cameras and places are solved offline by scripts/solve-t02.mjs through src/solve.js from the
  boxes in reference/keys.json (camera height+depth from a box's top/bottom rows by Newton; ground
  point from the ray through the bottom centre; a still "anchor" thing per shot fixes the camera
  ground path). The solved numbers are typed into src/shots/s01-s08.js; the page never reads reference/.
- T02 rider root anchored on the board box where one is measured (board bottom lies on the snow);
  where only the body box exists the root is the body ground ray shifted ~0.5 m toward the camera,
  because the boot soles sit 0.07 above the snow and the ray overshoots.
- T02 stand-ins rescaled to the brief's real heights (gift 0.8, snowman 1.05, bauble 0.9, stocking
  0.8, bell 1.3, wreath 0.85, beanie 0.8, house 0.9, banner cloth 1.15-1.57 between posts 1.75).
