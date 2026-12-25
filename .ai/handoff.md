# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15b ("Head up, legs apart") is **PARTIAL** (session 62). Done and verified by a full check
(out/check-t15b-s62.log, kept in /tmp only - out/ is gitignored; the numbers are in "Measured
numbers" below):
- **stance PASSES**: 0 of 517 frames crossed (was 219). Two mechanisms, per the task text:
  (1) whole-shot board flip = boardYaw += pi with boardRoll/boardPitch sign-flipped at every key
  (the (yaw+180,-roll,-pitch) equivalence M' = M*Ry(180): slope is mod 180, side reads the up-axis
  which is unchanged, board box/ground/boots/steady invariant by the board's symmetry) on
  src/shots/s01.js, s05.js, s14.js, s15.js (the shots crossed throughout; S15's flip leaves only
  488-491 crossed, fixed by a small bodyTurn there);
  (2) a NEW `bodyTurn` channel wired in src/main.js applyShot: `rider.root.rotation.y = yaw(tf) + bt`
  and `rider.board.rotation.y = boardYaw(tf) - bt` - the board's WORLD orientation is untouched by
  construction (slope/side/size/steady/boots cannot move) while the hips turn after the board.
  Typed dense per frame on s06 (135-169), s07 (180-211), s10 (285-360), s12 (393-450), s15 (488-495)
  by a branch-aware grid solve: stance(bt) = angle(Ry(th-bt)Rx(r)Rz(p)x_hat, Rz(lean)x_hat), target
  78 deg, cap 80 deg, pick the min-|bt| branch with stance <= 84. The model was verified EXACT
  against the rendered stance before typing (reproduce bt=0 cases to 0.1 deg).
- **ground PASSES**: the 7 sunk frames (344-346 S10, 502-504/516 S15) were take-off/landing keys
  where the typed nose-up pitch digs the tail ~0.4 under the snow and the trick target a = w*h passed
  it through. One line in main.js: `a = w*h; if (a < -0.06) a = -0.06;` (the scale is about the
  camera, so the picture holds).
- **face marker added**: src/models/capybara.js - `head.rotation.order = "YXZ"`, an Object3D
  `faceMark` at (0, 0, 0.198) (the T crossbar) added to head, `head.userData.face = faceMark`.
  The face gate now measures: 43 of 84 key frames fail on head ORIENTATION (tilt and T position in
  the head box) because the head still follows the body. faceShare needs <= 12 fails.
- Everything that passed at session start still passes: place p50 1.4 / p90 5.4, size 93%, horizon,
  side 1/46, slope 2/78 (the intended S15 end-on), steady (max 36 deg), boots 259/259, labels, glow,
  texts, player, errors, cuts, repeat, contract, own work. Failing: face (43/84), skin (now
  measurable - colour diffs, T15c), things, black, trees, snow, colour 12.4/24.1 (pre-existing).

## Last session (62)
1. Confirmed the starting check (9 fails = ground, stance, face, skin, things, black, trees, snow,
   colour). Read the new gates in tools/film.mjs: FACE (head.userData.face: +z out of the face,
   +y to the top; T within 0.2 of the head box, tilt within 20 deg, front >= -0.25 / -0.8 side /
   <= 0 for "away"; 84 key frames, 2 of them "away" = 198, 351), stance (angle between the
   bootR-bootL vector and the BODY's world x column; > 90 deg crossed; at most 25 of 517), and the
   stricter ground (sunk = low < -0.1 outside the jump windows, at most 2 frames).
2. Probed the rendered stance per frame (/tmp/stance-probe pattern): 219 crossed, in contiguous runs
   per shot. Looked at the original frames (reference/frames 010/125/140/200/300/320/400/430/470/
   500) and the remake stills at the same frames: the original keeps the chest ACROSS the board;
   the remake's hips were twisted 90-170 deg from the board line in the crossed shots.
3. Derived that the stance angle is independent of the rider's root yaw (it cancels: both vectors
   rotate with it) and that boardYaw alone carries it; the flip equivalence and the bodyTurn
   trick both follow. Verified the flip is render-preserving for slope (mod 180), side (up-axis),
   box (symmetric), steady (turned() tolerates the half turn), boots, ground.
4. Typed the flips + bodyTurn (two attempts: the first bodyTurn had the sign backwards for negative
   boardYaw shots - stance' = folded(boardYaw - bt), so bt must take the branch of boardYaw's own
   sign; the second attempt read contaminated channel values (the page had the wrong bt applied);
   the third reads boardYaw/roll/pitch/lean from the shot FILES' tracks and solves per frame).
   Result: 0 crossed, none in 85-90. Full check: stance and ground PASS, nothing regressed.
5. Wrote the decisions.md entry for session 62. The head solve (the remaining half of T15b) was
   NOT started: context ran out right after the stance verification.

## What is done / what is half-done
DONE: stance (0 crossed), ground (no sunk frames), the face MARKER (gate can measure).
HALF-DONE: the face gate itself - the head orientation still follows the body (43/84 fail).
Owned elsewhere (do NOT fix inside a later task's pass): colour gate (T05c); skin/things/black/
trees/snow gates (T15c-T15f); wreath f333 / house f459 / banner2027 sliver framings (T20/T21);
s04 fitLock O-map boardYaw 78/84/90 (offline-only); banner posts thick gold + saturated digits
(T15d); S16 546 compressed-course framing and the 526/531 grazing groove (accepted residuals).

## Next step (the ONLY task next session)
Finish T15b = the HEAD SOLVE so `check` passes `face` (<= 12 of the 84 face key frames may fail):
1. Add the nod channel: in main.js applyShot next to headTurn/headTilt add
   `rider.head.rotation.x = r.headNod ? r.headNod(tf) : 0;` (head rotation order is now YXZ:
   turn = y, nod = x, tilt = z about the head's own axes).
2. Write scripts/solve-head.mjs (offline, one page session): for each of the 84 face frames seek
   with samples 1, measure the remake head box (copy the MEASURE vertex walk for "head" only),
   read camera + head matrixWorld; then Newton-solve (nod, turn, tilt) so that faceMark's world
   position projects to (box[0] + w[0]*(box[2]-box[0]), box[1] + w[1]*(box[3]-box[1])), the screen
   tilt of faceMark's +y axis equals keys.json face[2] (deg, + = top leans right; 5 frames have
   null tilt - skip that equation, keep tilt at its neighbour's value), and front = out.dot(cam - c)
   >= -0.25 (-0.8 where face[0] < 0.03 or > 0.97). The two "away" frames (198, 351) only need
   front <= -0.3: solve turn for that, keep nod/tilt. Forward kinematics in-page: set
   head.rotation.set(nod, turn, tilt), head.updateWorldMatrix(true, false), read faceMark.matrixWorld
   (position = e[12..14], up = e[4..6], out = e[8..10]), project with F.camera. ~4 Newton iterations
   with finite-difference Jacobians; no re-seek inside a frame (pose is fixed per frame).
3. Type the solutions: headNod/headTurn/headTilt tracks in s01-s15 keyed AT THE FACE FRAMES ONLY
   (replace the existing headTurn/headTilt tracks; non-face keys interpolate). Then re-run the face
   line via `check` (or an eval of the FACE expression per frame) and iterate on outliers; the head
   box shifts slightly when the head turns - the 0.2 tolerance absorbs it, but re-measure once.
4. Verify the Done-when sheets: `compare S04 S08 S12 S14 --zoom rider` (head upright, looking where
   the original's looks, legs straight under the hips) + a full `check`; no line that passed at
   session-62 start may fail (list in "Measured numbers").
5. Watch (not gates): S10 by-shot place drifted 5.4 -> 7.3 from bodyTurn rotating the body box at
   the spin keys (overall place still PASS); ground now reports "2 of 242 off" (S10 342 stands on
   one end, 24 deg steep - inside the 3% budget). If a later pass touches S10 spin poses, re-look.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the
glowing glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo
from geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight
stays at 0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05).

## Measured numbers
- Session-62 check (out/check-t15b-s62.log): PASS contract/cuts/repeat/place (p50 1.4, p90 5.4)/
  size 93%/horizon/ground/side 1/46/slope 2/78/steady/stance 0/517/boots 259/259/labels/glow/texts/
  player/errors/own work. FAIL face 43/84 (tilt + T-position errors, list in the log), skin (colour
  diffs), things 8/10, black 17/113, trees 12/13, snow x0.23, colour 12.4 worst 24.1 (f134).
- By-shot place: S07 3.2, S10 7.3 (was 5.4 - bodyTurn drift, see Next step 5), S12 2.2, rest <= 2.2.
- Stance model (verified exact at bt=0): stance = acos( (Ry(th-bt)Rx(r)Rz(p)x_hat) . (cos lean,
  sin lean, 0) / |Ry(th-bt)Rx(r)Rz(p)x_hat| ), th = boardYaw, r = boardRoll, p = boardPitch, all
  radians, order YXZ; the rider's root yaw cancels.
- Original face samples: keys.json face = [x, y, tilt] at 84 frames (82 arrays + 2 "away"), x
  0.01-1.0, y 0.427-0.85, tilt -22..+10 deg, 5 null tilts; away = 198, 351.
- S15 rest camera and the map.json schedules: unchanged from session 61 (see git history of this file).

## Rubric scores
Not reviewed (T15b is a rider-rig task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The face gate** (tools/film.mjs FACE/faceSays): head.userData.face must be an Object3D; +z out
  of the face, +y to the top of the head; its world position inside the measured head box within
  0.2 of keys.json face[0..1] (y unchecked when face[0] < 0.03 or > 0.97 = "side"), screen tilt of
  +y within 20 deg of face[2] (null = unchecked), front >= -0.25 (-0.8 side, <= 0 for "away");
  at least 85% of the 84 frames must fit.
- **The stance gate**: angle(bootR-bootL, body world x column) <= 90 deg in at least 95% of frames
  0-516 (at most 25). The rider's root yaw cancels; boardYaw/roll/pitch/lean carry it.
- **The ground gate**: onSnow(f) = f < 501 and outside [165,186],[344,362],[501,518]; low within
  [-0.1,+0.02], tilt <= 7, >= 97% of 242; PLUS sunk = low < -0.1 at the take-off/landing frames
  (outside onSnow), at most 2 of them. The trick clamps a = max(w*h, -0.06).
- **The steady gate**: TURNS reads board+body matrixWorld; 180-deg turn about the board upright = 0
  (turned() is half-turn tolerant), so the whole-shot flips cost nothing there.
- **The slope/side/size gates**: as before (size 90% of 370 boxes within x0.75-x1.33); a boardYaw
  += pi flip is slope-preserving (mod 180) and side-preserving (up-axis unchanged).
- Dense typing rule, glow recipes, fit notes, board Euler order YXZ, boardOff root-local, tracks
  keyed in FRAMES, track() monotone-clamped Hermite, applyShot resets every pose channel:
  unchanged from session 55 (git history of this file).
- **Node-side canvas stub** for importing src/models (fit-t16-cam.mjs pattern): the 2d stub needs
  measureText/fillText/fillRect/beginPath/moveTo/lineTo/stroke/save/restore/translate/rotate/
  createRadialGradient/createLinearGradient. trail.js/greeting.js are browser-only - do NOT import
  them from offline fitters.
- **Screen positions at a frame** (for identifying what a sheet shows): `node tools/film.mjs
  eval` projecting each object's getWorldPosition with camera; window.THREE is NOT exposed - take
  the Vector3 constructor from f.camera.position.constructor.

## Gotchas (carry forward every one that still applies)
- **The stance sign trap**: stance' = folded(boardYaw - bt), so a bodyTurn bt must take the branch
  of boardYaw's OWN sign (for negative boardYaw, bt = th + 78 deg branch, not th - 78). A wrong
  branch makes the legs cross harder. Solve per frame from the shot FILES' tracks (not from the
  page while a wrong bt is applied - the page then reads contaminated channels).
- **fitLock in src/shots is OFFLINE-ONLY** (read by scripts/type-t10d.mjs and fit-t02.mjs, never by
  the page): editing boardYaw tracks does not need fitLock updates for the gates, but a later
  offline re-fit will fight the flips.
- **Hand-built ribbons: wind them counter-clockwise seen from the camera's side** (the map
  cameras look DOWN); DoubleSide hides the bug but lights it wrong.
- **A mesh's base material colour multiplies its vertex colours** (the groove white-pipe bug);
  keep ridge/berm multipliers at ~1.0 and let ruts/berm shadows carry the carve.
- **Small bright dots do not survive a cascaded gaussian**: bokeh discs blur the BRIGHT pass with a
  disc kernel; the COMP_FRAG add must be tinted warm vec3(1,0.82,0.62) or it clips white.
- **A label's glyph texture must be WHITE**; withLabel halo needs geometry.boundingBox; uniform
  halo sprite faint 0.1; label PointLight 0.05; MeshStandard labels need emissive; over-driven
  material.color on the label mesh makes map names read pale gold.
- **Fade a bright dot string with opacity, not colour alone** (the garland-dot bug).
- **The greeting's alpha and its colour are separate ramps** (alpha 1 by 639; purple->crimson 639-648).
- **External commits land mid-session**: a gate that did not exist at your baseline is that gate's
  task's work, but never let a gate that PASSED at baseline fail. `out/` is gitignored.
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
- The offline fitters need the no-op document stub for the board canvas texture.
- **Vector3.invert() is component-wise** - use Matrix4.invert() for camera inverses.
- Screen-y reasoning about ground position is unreliable when the camera tilts up: unproject (eval).
- effects read `mod.fx` and the rider tracks; Point sizes need uScale per frame.
- Shot tracks keyed in FRAMES; every rider pose channel reset every applyShot; applyLight/applyGlow
  reset every light they touch. With `?film=1` the page must not run its own drawing loop. Never
  start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; lean + tips toward -x; the rider's LEFT is +x (chest +z). No elbow/ankle/knee.
- Props with tracks starting mid-shot are CLAMPED parked at key 1. keys.json box names can be
  wrong (S09/S10 "bell" at 327/333 are wreath balls).
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN
  camera (S16->S17 must stay continuous); the S15 banner is clipped full-width at 498/501/522/525.
- Stale stills lie; compare panels are HALF the sheet width (crop the still before believing a
  sheet); size/horizon gates sample ONLY keys.json key frames; `still` only overwrites listed
  frames; `strip` = evenly spaced frames, ONE SHOT PER RUN. Still images land in shots/still/
  (4-digit names), compare in shots/compare/.
- The edit tool is atomic: one non-matching oldText applies NOTHING.
- `tools/film.mjs eval "<js>"` - the js is ONE argv token: pass it as "$(cat file)" with REAL
  newlines (JSON.stringify escapes break it); a bare `const` at top level is a SyntaxError: wrap
  in an IIFE.
- HEAD notes: goggle visor in FRONT of the face opacity ~0.16 depthWrite false; T11 inner groups
  0.72/0.83; T12 bell sunk in a snow heap (designed); T13 house roof snow on UPPER slope, banner
  digits gold MeshStandard; T05b golds warm because metalness <= 0.4; head rotation order YXZ with
  faceMark at (0,0,0.198) = head.userData.face (T15b).
- **S16->S17 the camera must be continuous** (the track ends exactly on the S17 rest camera).
- The compressed course (~13.5 m vs the original's ~30 m) means map-scale object spreads differ at
  non-map cameras; only the keyed boxes are gated - accept these.
- The T15 transient groove (effects.js) needs riderVisible AND a path point in front of the camera;
  at S15 522-525 it is off, the geometry groove owns that stretch. At 496-516 both exist - clean.
- Compare-sheet panel colours: judge a frame from a full-res still crop, never from the downscaled
  sheet alone.

## Known problems / blockers
- **T05c (the only failing pre-existing check line)**: colour mean 12.4 vs limit 10, worst f134
  24.1 - owned by T19/T20/T21. Do not attempt colour-only fixes.
- **The remaining external gates**: face (T15b, this task's other half), skin (T15c), things/black
  (T15d), trees (T15e), snow (T15f).
- Camera framing residuals: f333 wreath clips at the frame edge (T20); f459 the rider's arm
  covers the house sign (T21); banner2027 on the map reads a sliver vs the original (T21);
  S16 546 course compressed (accepted); S16 526/531 grazing groove faint (accepted).
- Banner posts thick bright gold + digits saturated at S16/S17 (unlit): T15d.
- Ornaments lose chroma in the full blur at 660-674: accepted residual.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller;
  S02 long rider shadow missing (T19).
- T10c/T10 residuals accepted: see tasks.md notes.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).