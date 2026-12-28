# Capybara Snowboarder — a shot-by-shot 3D remake

A faithful remake of a 22.5-second holiday clip: a clay-like capybara snowboards down a
snowy hill past eight Christmas things — a gift, a snowman, a bauble, a stocking, a bell,
a wreath, a beanie and a gingerbread house — each carrying the name of a Qwen model, from
the **2026** banner at the start to the **2027** banner at the finish, ending on a glowing
closing map and a greeting.

Everything you see and hear is made in code in this repository: the 3D models, the
textures, the animation, the film look and the music. The only downloaded files are four
open-licensed fonts (see `assets/CREDITS.md`). No pixels, sounds or files of the original
clip are used by the film.

**This is a remake of a holiday clip posted on X. Its characters and idea belong to their
makers; this project is an unofficial fan recreation made for the love of the craft.**

[![The original clip on the left, the remake on the right](docs/side-by-side.webp)](docs/side-by-side.mp4)

*Original left, remake right. The preview is silent; [open the video](docs/side-by-side.mp4) to
watch it with the remake's music. The left half shows the original clip for comparison only; the
film itself uses nothing from it.*

## Made by Qwen4

This film was built entirely by **Qwen4-35B-A3B**, an open-weight language model that ran as
a 6-bit version on one home PC with two graphics cards. It wrote every line of the film's
code: the 3D models, the textures, the animation, the camera, the light, the snow, the
effects and the music. All 522 commits that touch this code were made in its own sessions.
No person and no other model wrote any of it.

It worked in a loop inside the `pi` coding agent. Every session read the notes of the one
before, did one task, compared its pictures with the original, committed, and left notes for
the next.

| From the first line to the finished film | |
|---|---|
| Time | about 57 hours, 25 to 28 December 2026, 54 of them at work |
| Sessions | 480 |
| Tasks finished | 194 |
| Commands, reads and edits | 33,800 |
| Tokens written, thinking included | 40 million |

What it was given: a brief with the list of shots, measurements of the original, the tool
that compares the film with it (`tools/film.mjs`), and the tasks. Those came from Claude,
which looked at the results and sent faults back as new tasks: descriptions with numbers and
formulas, no code. Every task can be read in `.ai/tasks.md`.

## Watch it

Serve the folder and open it in a browser (any static server works):

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

The page is a player: click (or press space, or add `?autoplay=1` to the URL) to play.
Space pauses, the scrub bar seeks, and the film loops. Sound is `audio/music.wav`, an
original tune composed in code for the pictures.

`index.html?film=1` is the headless mode used by the tooling: it shows only the 720x1280
canvas and exposes `window.__film` (seek/camera/objects/info/stage) — see the test
contract in `.ai/project.md`.

## Render the video

The whole film renders to `out/remake.mp4` (720x1280, 30 fps, 675 frames, 22.5 s, with
music) and, with `--side`, a side-by-side comparison `out/side-by-side.mp4`:

```sh
node tools/film.mjs render --samples 48 --side
```

Requirements: Node >= 22, Chrome/Chromium and ffmpeg on the PATH. There is no build step
and no package to install — Three.js r187 is vendored in `vendor/three/`.

The same tool measures and compares the remake against the (unshipped) reference clip:

```sh
node tools/film.mjs check            # every acceptance number; exit 1 if one fails
node tools/film.mjs check --final    # also verifies out/remake.mp4 and its sound
node tools/film.mjs compare S03      # original left, remake right, beside the numbers
node tools/film.mjs strip S10        # motion: original above, remake below
node tools/film.mjs still f60 --samples 48   # one full-size picture
node tools/film.mjs object gift      # one model alone, four sides, beside its close-up
```

## How it was made

- **Shots and places.** The original's 17 shots were taken apart frame by frame: measured
  boxes of the rider, the board and every thing at key frames (`reference/keys.json`,
  used only for measurement — nothing from it ships). Each shot in `src/shots/` carries a
  camera path and places solved from those boxes (camera height and pitch from the
  horizon row, ground place from the ray through a box's bottom centre), joined with
  smooth curves.
- **The film look, by averaging.** One picture of the film is the average of N drawings of
  the scene, each slightly different (Halton sub-pixel shift, a point on the lens disc
  compensated at the focused plane, sub-frame time, a wobbling sun and a second bluish sky
  light). `src/film.js` accumulates them into a half-float target, then one post pass does
  bloom, ACES tone mapping, grading and sRGB. N = 1 in the player, 4 in checks, 48 for the
  final film. The result: smooth edges, real depth of field, motion blur and soft shadows.
- **Models.** Everything is procedural Three.js geometry — lathes, capsules, rounded boxes,
  instanced fir needles — with canvas-drawn textures (knit ribs, snowflakes, wool, brick,
  icing, lettering). The rider is a tree of groups driven by a dozen pose values (lean,
  twist, crouch, head turn, arms, board yaw/roll/pitch); the board hangs from the boots and
  lies on the snow computed per frame. One library of models, one set per shot.
- **Snow, sky and light.** A displaced snow field with glints and blue shade bands, a
  per-shot sky gradient with soft clouds, snow-laden spruces with pillows, baubles and tiny
  warm lights, spray and powder clouds and furrows computed from time (the film is a pure
  function of `t` — no simulation state, no `Math.random()`; seeded noise from `src/rng.js`).
- **Music.** `audio/make-music.mjs` synthesises the 22.5 s tune (music box, bells, harp,
  sleigh bells) sample by sample in Node: an accent on every moment a label lights up, a
  rising run while the trail lights up, a ringing final chord at 21.2 s.
- **Fonts.** Kaushan Script (the greeting), Montserrat (subtitle and UI), Liberation Sans
  Bold and Roboto (the names and banner digits) — all SIL Open Font License, credits in
  `assets/CREDITS.md`.

## Layout

```
index.html            the player / film entry point
src/                  ES modules, one per system (main, timeline, film, sky, snow,
                      trees, effects, text, models/<thing>.js, shots/s01.js ... s17.js)
vendor/three/         Three.js r187 (no CDN, no bundler)
assets/fonts/         the four OFL fonts
audio/make-music.mjs  writes audio/music.wav
tools/film.mjs        the measurement/comparison/render tool
scripts/              offline solvers and generators used during the build
.ai/                  project brief, shot list, task list, handoff notes
```
