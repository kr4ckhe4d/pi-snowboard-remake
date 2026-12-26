# Project: Snowboarding capybara, a shot-by-shot remake

## Goal

A short holiday clip posted on X shows a clay-like cartoon capybara snowboarding down a hill past eight Christmas
things that carry the names of Qwen models. Rebuild it as 3D animation in Three.js so that someone who puts both
videos side by side sees **the same film**: the same 17 shots with the same cuts, the same places, sizes and
movements in the picture, the same things with the same texts, the same light and colours, the same closing map and
greeting. Everything you see and hear is made here in code; the music is your own.

Finished means two things: `out/remake.mp4` (720x1280, 30 pictures a second, 675 frames, with music), and
`index.html`, which plays the same film in the browser in real time.

The look of the original: a polished animated-film render. Soft low sun from the left, blue shadows, thick powdery
snow that glitters, shallow depth of field, rounded toy-like shapes, rich crimson, gold and green against white and
light blue. It looks like modelling clay, wool, enamel, brass and icing, never like bare geometry.

## Required contents

Look at `reference/objects/<name>.jpg` for each; the texts are exact, down to capitals and hyphens.

| Element | What "good" means |
|---|---|
| Capybara | Chubby, head about 45% of its height. Brown clay face with a big darker, squarish muzzle that has a carved T (nose and mouth line), two small dark dash eyes; clear curved goggles with a pale rim you can see the eyes through; indigo-blue hood with two round brown ears and a small three-piece tuft of hair on top; silver headphones with a cyan ring; puffy blue jacket with silver zip, two white stripes on each sleeve, white drawcords, slanted zip pockets, blue mittens; cream quilted trousers with knee pads; blue boots with black soles and two silver buckle straps. Calm, a little smug. Recognisable from the front, the side and the back |
| Snowboard | Crimson, both ends turned up and round, thin gold edge; top with white snowflakes and stripes, plain crimson underneath. About as long as the rider is tall |
| Gift | Beige-gold box with lid and white snowflakes, crimson ribbon and big bow, cream tag on a string: **Qwen3.5** in crimson |
| Snowman | Three-part snowman, knitted crimson and white striped hat with pompom, carrot nose, coal eyes, smile and buttons, twig arms, knitted crimson scarf with fringe: **Qwen3.6** in gold |
| Bauble | Glass ball as high as the rider's shoulders, crimson and green bands with gold lines and snowflakes, gold cap and ring: **Qwen3.7** in gold |
| Stocking | Crimson cable-knit stocking standing in the snow, thick white cuff, three white snowflakes: **Qwen3.8-Max** in crimson on the cuff |
| Bell | Gold bell with engraved ornament, dark-red bow and holly on top, crimson ribbon around it with folded ends: **Qwen3.8-27B** |
| Wreath | Bushy green fir wreath standing upright, gold balls, two dark-red bows (top, bottom), crimson ribbon across the middle, a few loose gold balls on the snow: **Qwen3.8-Flash** |
| Beanie | Red rib-knit hat the size of the rider's chest height, white pompom, thick white brim: **Qwen4-Max** in dark brown |
| Gingerbread house | Brown walls with white icing scallops, snowy tiled roof, brick chimney with snow, warm lit windows, door with a small wreath, crimson sign: **Qwen4-35B-A3B**, always lit |
| Banners | Crimson cloth between two wooden posts with gold balls, thin gold line and studs, bevelled gold digits: **2026** at the start, **2027** at the finish; small heaps of snow at the posts |
| Glowing labels | Each label switches to bright warm white with a halo at its moment (`lit` in `reference/keys.json`), some go out again; goggles and headphone rings glow cyan in frames 450-463 and stay pale blue in S14-S15 |
| Landscape | Smooth round white hills, tall spruces with pillow-like clumps of snow, red baubles and tiny warm lights, light blue sky that fades to pale warm white at the hills, a few soft pinkish clouds |
| Snow | Soft lumps, tiny glints, blue shadow bands of trees outside the picture, a groove with crumbly edges behind the board, spray and powder in the carves, a few falling flakes |
| Closing map | The whole course from above: trail, both banners, all eight things, trees along both sides; the groove lights up from top to bottom like a string of fairy lights, trees twinkle, the eight names fade in one after the other, then out |
| Greeting | Over the blurred map: **Happy Holidays!** in a crimson ribbon-like brush script, below it **New year. New peaks.** in bold green sans |
| Sound | Your own cheerful tune with bells and a light beat, 22.5 s: a clear accent when each label lights up, a fast rising run while the trail lights up, a ringing final chord at about 21.2 s |

Sizes, with the rider standing upright on its board as 1: gift 0.8, snowman 1.05, bauble 0.9, stocking 0.8, bell 1.3
(with bow), wreath 0.85, beanie 0.8, house 0.9, head 0.45, board length 1.0. The original is not one consistent world:
trees and things jump between shots, and on the closing map the house is far bigger. So: **one library of models, one
set per shot.** Never try to build a single course that explains every shot.

## How to get the picture right (methods checked on this machine)

**Camera and places from the measured boxes.** In a shot, call the picture height H = 1280, the focal length in pixels
f = H / 2 / tan(fov / 2), and let the horizon be the row where the snow field ends (`horizon` x 1280 in `keys.json`).
- The camera height above the snow is (bottom of the box - horizon) / (height of the box) x (real height of the thing).
  It comes out nearly the same for every thing and every key frame of a shot: in S03 the rider gives 0.75 to 0.78 of
  its own height, in S04 0.54.
- The camera pitch follows from the horizon row; the place of a thing on the ground is the ray through the bottom
  centre of its box, met with the snow plane; its distance is also f x real height / box height.
- Solve this for the key frames, then join them with smooth curves (few keys, no jitter: a key every 5 to 10 frames is
  plenty). When the rider leans or jumps, trust the head and board boxes. A vertical field of view of 30 to 40 degrees
  suits most shots; pick one per shot and compare the background.
- Closing map: put the camera high and steep, unproject the points of `map.json` onto the snow plane once, and build
  trail, things and trees there. S16 is the same set with a moving camera.

**The film look, by averaging.** One picture of the film is the average of N drawings of the scene, each slightly
different. That gives smooth edges, depth of field, motion blur, soft shadows and shading in corners at once:
- Draw the scene without tone mapping into a half-float target, add it with factor 1/N to a float target
  (`CustomBlending`, `OneFactor`, `OneFactor`), and at the end do bloom, tone mapping, grading and sRGB in one pass.
- For drawing i take numbers from a Halton sequence: a sub-pixel shift (projection matrix elements 8 and 9); a point
  (dx, dy) on the lens: move the camera by it along its own axes and add -P[0]*dx/d to P[8] and -P[5]*dy/d to P[9]
  (d = distance in focus, normally the rider's head), so the focused plane stays put; a time within 1/60 s around t,
  never across a cut; a sun direction within 1 to 2 degrees (soft shadow edges); and one direction of the sky for a
  second, bluish light that also casts shadows (soft darkening under and beside things).
- `samples` = N comes from the tool: 1 in the player, 4 in `check`, 8 in `compare`, 48 for the final film. With fewer
  than about 40, strongly blurred things show as several ghosts; that is normal in the quick checks. The number of
  drawings must not change brightness or colour.
- After averaging, set `camera` back to the exact moment without any shift: the tool measures with it.

**Light.** The sun is low (10 to 20 degrees), warm, from the left and slightly behind; shadows run to the right, long and
blue. Shaded snow is blue-grey (about #9aa2b7), sunlit snow warm white (about #ded5d7, never pure white over large
areas). S02 is the exception: the sun stands right in the picture, behind a tree, pink and purple. Measured colours per
key frame are in `keys.json`; `compare` prints where the remake is too dark (L-), too green (a-) or too blue (b-).

**Shapes.** Smooth, rounded, slightly uneven. Useful: lathe and capsule shapes with subdivided, gently displaced
surfaces; several rounded shapes merged into one skin with a smooth-minimum distance field turned into a mesh once at
load; wool as real ribs in the geometry or a strong normal map; instanced needles for fir. Texts are drawn on canvas
textures with a proper font (wait for `document.fonts` before `ready`), or as bevelled shapes for the banner digits.
The rider is a tree of groups with a dozen pose values (lean, twist, crouch, head turn and tilt, two angles per arm,
knees, board roll/pitch/yaw, height over the snow); a shot sets those values at key frames. Its box in the picture is
the check that a pose is right.

## Test contract (`tools/film.mjs` reads this)

`index.html?film=1` shows only the 720x1280 canvas at the top left, no controls, and never draws by itself. It sets
`window.__film`:

| Field | Meaning |
|---|---|
| `ready` | `true` once fonts, textures and models are loaded and one picture is drawn (within 90 s) |
| `seek(t, { samples })` | async; draws the moment `t` (0 to 22.5 s) as the average of `samples` drawings |
| `camera` | the `PerspectiveCamera` of the last `seek`, exact moment, no shift |
| `objects` | the drawn groups of the current shot: `head` (hood, ears, headphones, face), `body` (the whole rider without the board, head included), `board`, `gift`, `snowman`, `bauble`, `stocking`, `bell` (with bow and holly), `wreath` (with ribbon, without the loose balls), `beanie`, `house`, `banner2026`, `banner2027` (the cloth alone), `bootL`, `bootR` (each boot with its sole, wherever it hangs). The local +x axis of `body` runs from its L side to its R side. `head.userData.face` is an Object3D at the crossbar of the T (+z out of the face, +y to the top of the head). `body.userData.hem` is an Object3D at the middle of the opening of the jacket's hem (+y up into the jacket). `head.userData.goggles` is the mesh of the rim of the goggles, the closed line around the lens. `body.userData.hands` = [the mitten on the body's -x side, the other one]. The front of the jacket is the body's +z. All 15 names always exist; one that is not in the shot has `visible = false` (or a parent that has). They are the real things, not stand-ins kept for the measurement. Getters are fine if every shot has its own copies |
| `info()` | `{ shot: "S03", glow: { gift, snowman, bauble, stocking, bell, wreath, beanie, house, banner2027, goggles }, texts: { gift, snowman, bauble, stocking, bell, wreath, beanie, house, banner2026, banner2027, greeting, subtitle } }`; `glow` 0 to 1 is the real brightness value the material uses at that moment, `texts` the exact strings that are drawn |
| `stage(name, yaw, pitch)` | async; shows one model alone in neutral light, turned by `yaw` degrees, seen from `pitch` degrees above, filling the middle square (rows 280 to 1000) of the picture. Names as above plus `capybara` (with board) and `tree` |
| `time()` | film time of the player in seconds (page without `film=1`) |

Without `film=1` the page is the player: the film fills the window height, starts on a click or with `?autoplay=1`, has
play/pause (space), a scrub bar and sound, and loops. It draws with 1 sample and keeps 50 pictures a second or more.

The tool measures the places itself, from the vertices of `objects` and `camera`, and compares them with the boxes in
`keys.json`. "Frame f" is the moment f/30 s.

## Acceptance checks (all must pass for goal_complete)

1. `node tools/film.mjs check --final` exits 0. It covers: contract; cuts on the exact frames; same moment = same
   picture; places (half within 2.5% of the picture height, nine of ten within 6%, at most
   3 further off than 10%), also halfway between the key frames (`between`); things seen from the same side (`shape`); the
   head as high above the board as in the original (`posture`); sizes (90% between x0.75 and x1.33);
   horizon (within 0.06 of the picture height in every key frame that shows one); outside the three jumps the board
   lies in the snow (its lowest point 0.015 to 0.1 below the surface), at most 7 degrees steep along its length, and both boots stand on it (97% of the frames); it runs
   across the picture like the original's (within 20 degrees, 2 misses) and shows the same side (90% of the key frames); it
   turns calmly from frame to frame and keeps its length (`steady`);
   the lit names on the ornaments can be read (`labels`: at least half as clear as the original's);
   the head looks where the original's looks and is as upright (`face`, 85% of the key frames), the legs are not crossed
   (`stance`), and body, legs and boots are one piece in every frame (`legs`); face and hood have the original's colours (`skin`), the goggles its size and place (`goggles`), the front of the jacket faces where the original's does (`chest`), the hands are where they are there (`hands`), head and jacket keep their distance (`neck`) and are one piece (`joined`), the jacket ends where the original's does (`hem`), between the key frames the head turns the shortest way (`calm`), trees and hills stand still in every shot or turn as one piece about the camera (`stay`), their snow lies in round pillows (`streaks`), every closed shape shows its outside (`rightside`), the presents stand in the snow, nothing floats (`sits`), the shadows on the snow are as soft as the original's (`soft`), the spray is fine grains and no white balls (`spray`), no line runs over the open snow in front of him (`smooth`), he has the original's proportions and keeps them (`build`), is as large as there and never swells (`rider`), the goggles lie close to the head (`lens`), jacket, trousers and boots have the original's colours (`cloth`), the ends of the board are flat ramps (`deck`), nothing stands in front of him that the original has behind him (`front`), the lens keeps sharp what is sharp there (`sharp`), one furrow runs through under the 2027 banner (`furrow`), each of the eight things looks like the original's when both are laid cell by cell over each other (`alike`, 6 of 8), and so does his head (`portrait`), we see the deck of the board at the original's angle (`lean`), the closing map looks like the original's (`map`), the trees stand where the original has them (`forest`) with its outline against the sky (`skyline`), are slender, snowy spruces (`spruce`) with its tones (`pines`), the snow lies in soft shade where it does there (`shade`) and is dark right under board and things, so that nothing hovers (`touch`), he is where the original has him between the key frames too (`there`), boots and trousers can be seen under the jacket (`feet`), the things he has passed stand small up the slope (`behind`) at the bends of his thin track (`track`), neither snow nor spray hides him (`seen`), no thing is in the picture that the original does not show there (`extra`), sky and snow have the original's colours (`backdrop`), every thing has its main colours and no others (`things`); no large black areas (`black`);
   dark fir green behind every shot (`trees`); snow with fine texture (`snow`);
   colours (average difference <= 10, no key frame above 17; the original shifted by 2% scores 5, flat blocks in the
   right colours 13); glow on time; texts; player >= 50 pictures a second; nothing loaded from `reference/`; no errors;
   `out/remake.mp4` with 675 frames at 720x1280 and 30/s; 22.5 s of sound at a sensible level.
2. `out/remake.mp4` was rendered from the last commit with `node tools/film.mjs render --samples 48 --side`.
3. In the final session all 17 shots were looked at with `compare` and `strip`, all 12 models with `object`, and every
   line of the rubric scores at least 4.
4. `git ls-files` shows nothing from `reference/`, and every downloaded file is in `assets/CREDITS.md`.
5. `README.md` explains what it is, how to play and render it, how it was made, and says that it is a remake of a
   holiday clip posted on X whose characters and idea belong to its makers.

## Quality rubric (score each 1-5; all must reach >= 4)

- **Capybara**: a 5 would be taken for the same character: same face, goggles, hood, proportions, clay look, from every
  side; joints and clothes stay whole in every pose. A 3 is "a bear in a blue jacket".
- **Things**: a 5 has every detail of the table, real-looking wool, brass, enamel, fir and icing, crisp readable texts
  in the right letter shape and place. A 3 is recognisable but plastic.
- **Snow and landscape**: a 5 has soft lumps, glitter, blue shadows, crumbly grooves, snow-laden spruces and round
  hills at the right size behind every shot. A 3 is a white plane with cones.
- **Light and colour**: a 5 has the same time of day, contrast and depth of field as the original beside it; nothing
  burnt out, nothing grey. A 3 has the right hues and flat light.
- **Motion and camera**: a 5 has weight: carving, leaning, landing, looking ahead, the camera swinging with it; the
  strips match frame by frame; no jitter, no sliding, no board cutting through the snow. A 3 moves between the right
  places like a toy on a rail.
- **Effects**: a 5 has spray that starts and falls where the board cuts, bursts at jumps, glints, labels that light up
  with a halo. A 3 has them, but they look pasted on.
- **Closing map and greeting**: a 5 matches the original picture almost line for line, and the run of lights is a small
  "oh!". A 3 has all parts at roughly the right place.
- **Sound**: a 5 is a tune one would like to hear again, on the beat of the pictures. A 3 is correct notes.

Write the scores into `.ai/handoff.md` each time you review, with one sentence on what keeps each below 5. Score what
you see on the sheets, beside the original, not the effort.

## Reference

`reference/README.md` explains the folder: key-frame sheets per shot, close-ups of every thing, every frame of the clip,
measured boxes, colours, the closing map as numbers, the timing of the sound. `.ai/shots.md` describes the shots.
