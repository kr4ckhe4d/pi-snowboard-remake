# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T02 is `[~]` with the PLACE GATE MET AND VERIFIED: this session's `node tools/film.mjs check` shows
By-shot place S01 1.2, S02 0.8, S03 1.0, S04 0.9, S05 1.1, S06 0.5, S07 0.5, S08 0.9 (limit 2.5),
and no line that passed at the start of the session fails now (contract, cuts, repeat, glow, texts,
player, own work, errors all PASS; place/size/colour still FAIL because of S09-S17 and the look,
which are later tasks). Strips S01-S06 were generated and LOOKED AT one by one: they move like the
original (S01 approach under the banner; S02 static carve close-up; S03 gift sweeps in and stands
left while the rider carves right of it and the banner drifts out left; S04 gift slides right,
snowman sweeps in and stands right, carve, swing-up; S05 face-on with the snowman passing behind;
S06 bauble front, lean on it, exit right, pop at 169).

What this session changed (all committed, 1c3b520):
- `src/shots/s03.js s04.js s05.js s07.js`: every rider track REWRITTEN from `scripts/fit-t02.mjs`
  output, with a key at every fitted frame for EVERY declared channel (the old bug: channels
  missing at some keys, so interpolation broke the fit). s03 got `fitLock` (yaw 0.49 at f54, the
  gift hides the body there); s05 got `fitLock` (yaw face-on: -0.1/0.05/0.2); s07 lost its lock and
  carries the free-fit yaw unwrapped by hand: -0.4, 0.58, -0.5, -1.65, -1.9, -2.25, -2.6, -3.07,
  -6.1, -9.11 (same poses mod 2 pi as the fits, one continuous spin).
- `scripts/fit-props.mjs` (new, offline): fits the place (x, z, optional y) of gift/banner/stocking
  per key against the CLIPPED projected box, like the tool clips the measured boxes. Needed: a
  `document` stub (canvas label texts), a fallback to the unclipped centre when the prop is fully
  off-picture (else the error is flat and the descent never starts), repeated shrinking passes
  (one pass cannot travel far) and a size penalty outside area 0.56..1.78. Its SPECS list at the
  top is where T03 adds shots/props.
- Prop places written from it: S03 gift f51 [0.26,0,-4.2] / f54 [-0.1,0,-4.0] (f57+ kept), S03
  banner all seven keys (per-key zig-zag z, see Known problems), S04 banner 90/102/108
  ([3.25,0,-16.28] / [2.46,0,-10.92] / [1.81,0,-9.56], extended to 78/84 far right and 119),
  S07 stocking f186 [-0.25,0.1,-4.23] (in the track between 185 and 187).
- S04 gift slide fixed BY EYE (it has no measured boxes): now slides far background left->centre->
  right at z -12.5 (was missing at 78 and huge at 84). Smoke-tested with `still f84 f90`, no errors.
- `scripts/inspect-check.mjs` (new): prints the >2.5% boxes per shot from out/check.json.

## Last session
Session 4: rider tracks for s03-s07 rewritten from the fitter at every key, fit-props.mjs written
and run, prop places written, S04 gift by eye, strips S01-S06 reviewed, check re-run (place gate met
for S01-S08). Strips S07 and S08 NOT yet looked at.

## Measured numbers
This session's check: By-shot place S01-S08 as above; overall place median 14.9% (S09-S17 dominate),
p90 100%, 65 boxes not in the picture (all S09+); size 44%; colour 19.7 worst 31.8 at f501.
Per-box residuals accepted (single boxes, the gate is the per-shot mean): S03 gift f51 11.5% and
f54 4.7% (the original gift is tilted/flying there; the place track has no tilt); S04 f114 head
3.5/body 2.6 (old yaw/lean locks starve the fitter); S05 f126 body 3.2 (clipped-box bias: our body
is narrower than the original's so it never clips); S03 banner size x1.33-1.34 (cloth stand-in
1.81x0.42 is bigger than S03's measured cloth ~1.35-1.6 wide; resizing belongs to T13).

## Rubric scores
Not reviewed this session (T02 is places, not a review task).

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box (touching a
  picture edge) IS counted but its centre is biased inward — S02 f39/f49 body, S05 f126/f134
  body+board, S03 f51 gift, S04 f90 banner, S07 f186 stocking. Some place error there is
  unavoidable; don't chase it below ~2%.
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot` (yaw, lean, boardRoll, boardYaw,
  boardPitch, headTilt, boardOff). Add new ones there too or `repeat` will fail.
- Never start `Audio.play()` at page load. The page must never request a missing file (>=400 = page error).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- S16/S17 look straight down: give the map camera an explicit up vector.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera, +PI/2 faces picture-right; lean + tips the body toward -x (screen left); headTilt + tips
  the head top toward -x.
- `compare` prints per-box dx/dy (remake minus original, px) and size; By-shot place in `check`
  is the MEAN over all boxes of the shot, so one bad box hurts but a single 11% box is survivable.
- `node_modules/three` symlink exists for Node-side three imports (fit scripts); it is gitignored.
- fit-t02.mjs parameter order: [x,y,z, yaw, lean, boardYaw, boardPitch, boardRoll, headTilt, box, boy, boz].
- The fitter's yaw search has periodic local optima: trust it only with `fitLock` or when its
  per-box dx/dy are small. `fitLock` lives in the shot module and is read ONLY by the fitters.
- fit-t02.mjs's single shrinking descent pass is fine for the rider (starts near the answer);
  fit-props.mjs repeats passes and takes seeds for the same reason — do not "simplify" it back.
- RULE THAT CAUSED LAST SESSION'S BUG: whatever the fitters print must be typed into the shot
  files with a key at EVERY fitted frame for EVERY declared channel, or the interpolation between
  keys silently replaces the fit.
- The banner cloth stand-in (1.81x0.42 in `src/models/props.js`) is too big for S03's measured
  cloth; S03 banner sizes sit at the x1.33 limit. Fix the size (and the posts' proportion) in T13.

## Known problems / blockers
- T02's only remaining gate: `strip S07` and `strip S08` have not been LOOKED AT this session.
  S07 place is verified (0.5%) but its hand-unwrapped spin (198->204->211: -3.07 -> -6.1 -> -9.11)
  may read as a fast wobble; S08 was not touched this session at all.
- S03 banner place track zig-zags z per key (-12.98, -14.66, -13.27, -13.02, -12.07, -8.99, -10.09):
  every measured box lands at ~0 px but the depth is not physical; if the strip pulses, smooth the
  z and accept ~1-2% place there.
- S04 f114 rider is small (head sz 0.63, place 3.5%): the fitter cannot fix it under the old
  `fitLock` (x/z free but yaw/lean locked). Candidate fix: relax the f114 lock or move the camera.
- S03 gift f51/f54 residuals (11.5/4.7%): the original gift is tilted/airborne there; a tilt or a
  y-arc channel on the gift would fix it (T09/T18 material).
- Board stand-in is too short side-on (sizes x0.4-0.7 in S02/S04/S07): real board with turned-up
  ends is T08; place is what matters now.
- Decor (trees/hills) still by eye; T06 replaces them. Ground/sky flat colours until T05.
- S09-S17 places/missing boxes: T03, same method, extend BOTH fitters' shot lists (fit-t02 SHOTS,
  fit-props SPECS).

## Next step
1. `node tools/film.mjs strip S07` and `strip S08`, look at both sheets; fix only what reads wrong
   in the motion (s07 spin wobble first); re-run `compare S07` if the tracks change.
2. If both strips move like the original: tick T02 `[x]` in `.ai/tasks.md`, commit, and start T03
   (S09-S17): extend `scripts/fit-t02.mjs` SHOTS and `scripts/fit-props.mjs` SPECS with the S09-S17
   props (bell, wreath, bauble, beanie, house, banner2027, stocking...), fit, write, compare, strip.