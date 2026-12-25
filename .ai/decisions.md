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
- T01 place/size/colour check lines still fail on purpose: they are T02/T03/T05 work.