# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T02 is `[x]` DONE: `node tools/film.mjs check` (run this session, final) shows By-shot place
S01 1.2, S02 0.8, S03 1.0, S04 0.9, S05 1.1, S06 0.5, S07 0.8, S08 1.0 (limit 2.5); contract,
cuts, repeat, glow, texts, player, own work and errors all PASS; place/size/colour still FAIL
overall because of S09-S17 (place 29-67%, 65 boxes not in picture) and the flat look, which are
T03/T04/T05. Strips S01-S06 were looked at in session 4; S07 and S08 were looked at this session
and fixed until they move like the original (see below). Next task: T03 (S09-S17), same method.

What session 5 changed (all committed):
- `src/shots/s07.js`: the spin tail replaced. Old hand-unwrapped yaw (-3.07/-6.1/-9.11 at
  198/204/211) was a 330 deg wobble: face-on at 204, back-left at 211, vs the sheet's facing
  right 204 and right-front 211. New yaw -2.2/-3.6/-4.9/-5.4 at 192/198/204/211 = one continuous
  decreasing spin (left profile, back, facing right, right-front), ~13 deg/frame 192-204 easing out.
- `src/shots/s07.js` board: `boardYaw` +1.57 constant from 177 (boardYaw is rider-RELATIVE, so the
  world axis = facing + 90 deg and the board rides with the body); `boardPitch` flat from 188
  (-0.2/-0.15/-0.3/-0.05/0.0) so the board stays under the feet (was 1.73 at 204 = board standing
  vertical beside the rider); `boardOff` pre-rotated by each yaw delta so the WORLD pivot keeps the
  fitted box centre (board boxes back to <=0.9%).
- `src/shots/s07.js` stocking sweep + rider: place track clamps before its first key, so a first
  key at 185 parked the stocking in picture from 170. Added `[182, [-2.8,0,-3.2]]` (off-picture),
  185 -> [-0.5,0,-4.05] (big at the left edge as on frame 185), 187 -> [-0.4,0,-4.6]; rider pos
  x -0.62/-0.72/-0.72 at 184/188/190 and y 0.34/0.26/0.10 (airborne behind the stocking at
  185-187, touching down by 190) so he reads behind the stocking like frames 185/187.
- `src/shots/s08.js`: yaw was +0.72..+1.42 (face right, mirrored vs the sheet); now -0.15/-0.6/
  -0.4/0.0 (face towards camera, front-left three-quarter at 222-231). Added `boardYaw`
  4.39/4.84/4.64/2.24->4.24 (total board yaw ~ pi + 1.1: nose down-left, ~60 deg off side-on as on
  the sheet) and `boardPitch` -0.45/-0.6/-0.6/-0.3 (board on its edge); `boardOff` pre-rotated to
  the measured board-box centres. Board boxes 14.7/13.7% -> 1.4/0.9%; shot mean 2.9 -> 1.0%.
- `.ai/decisions.md`: five entries for the above (fitter local optima, relative boardYaw/local
  boardOff, the clamping track, by-eye S08 yaw).

## Last session
Session 5: T02 finished — S07/S08 strips reviewed, spin and board orientation fixed, stocking
sweep fixed, check re-run (S01-S08 place gate met, nothing regressed), T02 ticked.

## Measured numbers
This session's final check: By-shot place S01-S08 as above; overall place median 14.9%, 65 boxes
not in the picture (all S09+); size 44%; colour 19.6 worst 31.8 at f501. Per-box residuals
accepted (single boxes, the gate is the per-shot mean): S07 f204 head 2.4% (stand-in head has no
muzzle bias; T07), S08 f222 head 3.1% + body 1.7% (same muzzle bias + rider 19 px left);
S03 gift f51 11.5% / f54 4.7% (original gift tilted/flying there); S04 f114 head 3.5/body 2.6;
S05 f126 body 3.2% (clipped-box bias); S03 banner size x1.33-1.34 (cloth stand-in too big; T13).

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
  the head top toward -x. The stand-in muzzle is at head-local +z, so facing = yaw as above.
- `compare` prints per-box dx/dy (remake minus original, px) and size; By-shot place in `check`
  is the MEAN over all boxes of the shot, so one bad box hurts but a single 11% box is survivable.
- `node_modules/three` symlink exists for Node-side three imports (fit scripts); it is gitignored.
- fit-t02.mjs parameter order: [x,y,z, yaw, lean, boardYaw, boardPitch, boardRoll, headTilt, box, boy, boz].
- The fitter's yaw search has periodic local optima: trust it only with `fitLock` or when its
  per-box dx/dy are small AND the sheet agrees on facing. It cannot see facing from box centres
  (the stand-in head barely shifts): s07 f204/211 and all of s08 were mirrored or wobbly this way.
  `fitLock` lives in the shot module and is read ONLY by the fitters.
- fit-t02.mjs's single shrinking descent pass is fine for the rider (starts near the answer);
  fit-props.mjs repeats passes and takes seeds for the same reason — do not "simplify" it back.
- RULE THAT CAUSED AN EARLIER BUG: whatever the fitters print must be typed into the shot files
  with a key at EVERY fitted frame for EVERY declared channel, or the interpolation between keys
  silently replaces the fit.
- `boardYaw` is rider-RELATIVE and `boardOff` is rider-LOCAL (main.js sets them inside rider.root):
  changing a rider yaw swings the board in world space. Pre-rotate boardOff by the yaw delta
  (bo_new = Ry(yaw_old - yaw_new) * bo_old) to keep the fitted world pivot.
- `track()` CLAMPS outside its key range: a prop whose sweep starts at frame N is parked at key 1
  for frames < N. Give such props an off-picture key before the sweep.
- The banner cloth stand-in (1.81x0.42 in `src/models/props.js`) is too big for S03's measured
  cloth; S03 banner sizes sit at the x1.33 limit. Fix the size (and the posts' proportion) in T13.
- The board stand-in is too short side-on (sizes x0.4-0.7 in S02/S04/S07/S08): real board with
  turned-up ends is T08; place is what matters now.

## Known problems / blockers
- T03 is the whole of Part 1's remainder: S09-S17 places are 29-67% with 65 boxes not in picture
  (bell, wreath, bauble, beanie, house, banner2027, stocking... have no fitted tracks at all).
  Method that works (sessions 2-5): `scripts/fit-t02.mjs` for rider+props places against measured
  boxes (extend its SHOTS list), `scripts/fit-props.mjs` for gift/banner/stocking-style props
  (extend its SPECS list), then type EVERY fitted frame x EVERY declared channel into the shot
  file, compare, strip, look.
- S07/S08 leftovers that are later tasks on purpose: S07 f170 board steeper than the sheet's
  ~40 deg, S07 f196 board end-on thin for ~1 frame mid-spin, S08 missing arm reach to the cuff
  and carve spray (T09/T10 poses, T15 spray); stand-in board/head/stocking sizes (T07/T08/T11/T12).
- S03 banner place track zig-zags z per key (-12.98, -14.66, -13.27, -13.02, -12.07, -8.99, -10.09):
  every measured box lands at ~0 px but the depth is not physical; if the strip pulses, smooth the
  z and accept ~1-2% place there.
- S04 f114 rider is small (head sz 0.63, place 3.5%): the fitter cannot fix it under the old
  `fitLock` (x/z free but yaw/lean locked). Candidate fix: relax the f114 lock or move the camera.
- Decor (trees/hills) still by eye; T06 replaces them. Ground/sky flat colours until T05.

## Next step
Start T03: read `.ai/shots.md` for S09-S17 and `reference/shots/S09*.jpg`..`S17b.jpg` first; then
extend `scripts/fit-t02.mjs` (SHOTS) and `scripts/fit-props.mjs` (SPECS) with S09-S17 shots and
their props (bell, wreath, bauble, beanie, house, banner2027, stocking), fit, write every key into
`src/shots/s09.js`..`s17.js`, `compare` + `strip` + look, and remember the S10 jump, S12 dive,
S15 hop, S16 pull-back and S17 map from `map.json` (trail, things, banners, trees at their places).