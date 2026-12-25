# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15b ("Head up, legs apart") is **DONE** (session 64). `check` (out/check-t15b-s64b.log):
face 84/84, stance 9/517 crossed (limit 26), ground 2/242, place p50 1.4 / p90 5.1, size 93%,
horizon, side 1/46, slope 2/78, steady, boots 259/259, labels, glow, texts, player 60, errors none,
own work. The only FAILs are the external gates owned elsewhere: skin (T15c), things 8/10 + black
17/113 (T15d), trees 12/13 (T15e), snow x0.23 (T15f), colour 12.3 worst 24.1 f134 (T05c/T19-T21).
The Done-when sheets `compare S04 S08 S12 S14 --zoom rider` were generated and looked at frame by
frame: the head is upright, looks where the original's looks (within the gate's marker tolerance),
both legs straight under the hips; the S10 spin's head sweeps through the back at 348-352 as the
original does (strip f346-360 looked at).
Session 64 also fixed a defect the sheets exposed and no gate measures: session 62's bodyTurn was
typed with an independent branch per frame, so the BODY flickered to a back view every other frame
at S07 198-201, S10 348-352, S12 398-406 and single frames S12 431/435/438 (at 435 the rider showed
his back where the original shows a left profile). The branch-outlier runs are now interpolated
smooth (see Calibration); the head solve was re-run and re-typed afterwards (the away frames 198/351
and face frames 399/405 had been solved against the flipped bodies); stills 399/401/435/436 and the
S10 spin strip confirm the fix. type-head.mjs's re-run duplication bug is fixed (it used to leave
the old headNod line behind, giving every shot two headNod keys, dead first); the dead first
headNod blocks in s01-s15 and s12's dead first `yaw:` line are removed.

## Last session (64)
1. Read the handoff; working tree clean at a771e52 (T15b wip: head solve built+typed, check left).
2. Ran the full check: face PASSES 84/84 (solver prediction exact); every session-62 pass intact.
3. Looked at the Done-when sheets S04/S08 (first round) - heads upright but S12/S14 still to come.
4. Full-res head crops (out/headcrops.jpg pattern: crop the keys.json head box from
   reference/frames/NNN.jpg and shots/still/NNNN.jpg side by side) on S04/S08 frames: the marker
   sits where the gate reads it; the "reads more front-on than the original's profile" residual is
   model shape (muzzle centred vs protruding) = T15c's face, not head orientation.
5. S12 sheet frame 435 showed the rider's BACK. Traced it: eval of body world forward (z sign vs
   camera) alternated +-0.9 per frame at 398-406 and dipped at 431/435/438 - the bodyTurn branch
   noise (values ~+2.2 between neighbours ~-1.3, ~3.5 rad apart). Same noise at S07 198-201 and
   S10 348-360 (the spin plateaus there are legitimate; only the alternation is not).
6. Fixed by smoothing: outlier = |bt - median(neighbours +-5, excl. self)| > 1.0; contiguous runs
   replaced by linear interp between nearest kept neighbours (scripts run from /tmp; a first
   median-filter attempt left zigzags inside long runs and was reverted with git checkout).
7. Fixed scripts/type-head.mjs (strip the whole old block before inserting; anchor chain
   lean -> armR -> armL -> yaw -> pos because s01 has no lean line). Re-ran solve-head.mjs
   (0/84 predicted fails, same three clamped frames f192/f204/f348) and type-head.mjs: 15 shots,
   no duplicate keys, values match out/solve-head.json exactly.
8. Full check again (out/check-t15b-s64b.log): face 84/84, stance 9/517 (the spin frames where the
   uncrossing branch genuinely alternates - inside the 26 budget), everything else as before.
9. Verified: stills 399/401/435/436 (faces upright, no back views), strip f346-360 (smooth spin
   through the back), regenerated compare S12 --zoom rider and looked at it.
10. decisions.md, tasks.md tick, handoff, commit.

## What is done / what is half-done
DONE: the whole rider rig gate set - stance (9/517), ground (2/242), face (84/84), boots, slope,
side, steady, size, place - plus the bodyTurn flicker fix and the typing-tool cleanup.
HALF-DONE: nothing of T15b.
Owned elsewhere (do NOT fix inside a later task's pass): colour gate (T05c); skin (T15c);
things/black (T15d); trees (T15e); snow (T15f); wreath f333 / house f459 / banner2027 sliver
framings (T20/T21); banner posts thick gold + saturated digits (T15d); S16 546 compressed-course
framing and the 526/531 grazing groove (accepted residuals); the S10 353-360 body-twist plateau
matching the original's spin body (pose fidelity, T20 review).

## Next step (the ONLY task next session)
T15c "The same face" - `check` passes `skin` (currently: hood #4a397c vs #454684 ok-ish, face behind
the lens #d3b3a3 vs #895860 36 apart TOO LIGHT, cheek #ddb08b vs #c07e67 20 apart TOO LIGHT, muzzle
#c17a56 vs #673032 37 apart TOO LIGHT; limit 12 apart, medians of 32 key frames) and no line that
passed fails. The sheet is `compare f31 f126 f222 f498 --zoom head` beside
reference/objects/capybara-close.jpg: clear lens (face behind it a little darker and more violet,
never lighter), one thin pale rim around two lobes wavy and dipping over the muzzle, muzzle much
darker than the face and a big upright rounded box in the lower half, T thin and carved, ears and
tuft red-brown not orange and smaller with a hollow, headphones flat discs with a thin cyan ring,
no neck (chin in the collar), arms short and plump, trousers short and wide into the boots, boots
with shaft/toe/dark sole/two buckled straps. Read .ai/tasks.md T15c for the full list.
Method note: the skin gate reads MEDIAN colours of named surfaces at 32 key frames - measure with
`compare fNNN --zoom head` crops and the gate's own numbers in out/check.json before and after;
the head is now solved upright, so face-colour changes do not move any gate except skin itself
unless you resize the muzzle/hood (keep the head bounding envelope, place/size depend on it).

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the
glowing glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo
from geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight
stays at 0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05).

## Measured numbers
- Session-64 check (out/check-t15b-s64b.log): PASS contract/cuts/repeat/place (p50 1.4, p90 5.1)/
  size 93%/horizon/ground 2/242/side 1/46/slope 2/78/steady/stance 9/517/boots 259/259/face 84/84/
  labels/glow/texts/player/errors/own work. FAIL (external): skin, things 8/10, black 17/113,
  trees 12/13, snow x0.23, colour 12.3 worst 24.1 (f134).
- Session-64 first check (out/check-t15b-s64.log, before the bodyTurn fix): identical except
  stance 0/517 and place p90 5.5; the fix moved stance to 9/517 and p90 to 5.1.
- By-shot place (session 64): S07 3.2, S10 7.3, rest <= 2.6 (S10's 7.3 is the known spin residual,
  overall place PASSes; do not chase inside T15c).
- keys.json face: 84 frames (82 arrays + 2 "away" = 198, 351), x 0.01-1.0, y 0.427-0.85,
  tilt -22..+10 deg, 5 null tilts (192, 204, 348, 405, 414). S09's last face frame is 264 (272 is
  covered, no face key); S11 ends 392; S15 ends 510.
- Solved head values live in out/solve-head.json (gitignored) and, typed, in src/shots/s01-s15.
- Ground reports "2 of 242 off" (S10 342 one-end stand, inside budget); side 1/46 (f51 edge-on
  borderline, logged in decisions); slope 2/78 (S15 498/501 intended END side-on).

## Rubric scores
Not reviewed (T15b is a rider-rig task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The face gate** (tools/film.mjs FACE/faceSays): head.userData.face must be an Object3D; +z out
  of the face, +y to the top of the head; its world position inside the measured head box within
  0.2 of keys.json face[0..1] (y unchecked when face[0] < 0.03 or > 0.97 = "side"), screen tilt of
  +y within 20 deg of face[2] (null = unchecked), front >= -0.25 (-0.8 side, <= 0 for "away");
  at least 85% of the 84 frames must fit (<= 12 fails). Currently 84/84.
- **The head solve math** (solve-head.mjs, verified exact): marker sphere centre = head origin,
  r = |marker - head origin| (pose-invariant); ray-sphere hits s = -g +- sqrt(g^2 - D^2 + r^2) with
  g = (cam - O).u, front(near) = +sqrt(disc)/r >= 0; (nod, turn) = (asin(-out.y),
  atan2(out.x, out.z)) with out_parent = bodyWorldQuat.invert() * out_world; tilt only steers the
  +y axis (screen tilt), scanned +-0.7 rad in 0.02 steps, ties within 3 deg broken by closeness to
  the previous face frame's tilt. AFTER ANY CHANGE TO bodyTurn/yaw/lean the solve MUST be re-run:
  the head targets are camera-ray targets in the BODY frame, so a flipped body invalidates them.
- **The bodyTurn smoothing rule** (session 64): outlier = |bt - median(neighbours +-5 excluding
  self)| > 1.0 rad; each contiguous outlier run -> linear interpolation between the nearest kept
  neighbours on both sides. A plain median filter leaves zigzags inside long runs. Stance budget:
  at most 26 of 517 crossed; after smoothing 9 cross (S07 198-201, S10 348-352).
- **The stance gate**: angle(bootR-bootL, body world x column) <= 90 deg in at least 95% of frames
  0-516. bodyTurn: root yaw += bt, board yaw -= bt (board world line untouched).
- **The ground gate**: onSnow(f) = f < 501 and outside [165,186],[344,362],[501,518]; low within
  [-0.1,+0.02], tilt <= 7, >= 97% of 242; PLUS sunk = low < -0.1 at the take-off/landing frames
  (outside onSnow), at most 2 of them. The trick clamps a = max(w*h, -0.06).
- **The steady gate**: TURNS reads board+body matrixWorld; 180-deg turn about the board upright = 0
  (turned() is half-turn tolerant), so the whole-shot flips cost nothing there.
- **The slope/side/size gates**: as before (size 90% of 370 boxes within x0.75-x1.33); a boardYaw
  += pi flip is slope-preserving (mod 180) and side-preserving (up-axis unchanged).
- Dense typing rule, glow recipes, fit notes, board Euler order YXZ, boardOff root-local, tracks
  keyed in FRAMES, track() monotone-clamped Hermite, applyShot resets every pose channel (headNod
  included): unchanged from session 55 (git history of this file).
- **Node-side canvas stub** for importing src/models (fit-t16-cam.mjs pattern): the 2d stub needs
  measureText/fillText/fillRect/beginPath/moveTo/lineTo/stroke/save/restore/translate/rotate/
  createRadialGradient/createLinearGradient. trail.js/greeting.js are browser-only - do NOT import
  them from offline fitters. Shot files alone import fine without the stub.
- **Screen positions at a frame** (for identifying what a sheet shows): `node tools/film.mjs
  eval` projecting each object's getWorldPosition with camera; window.THREE is NOT exposed - take
  the Vector3/Quaternion constructors from f.camera.position.constructor / .quaternion.constructor.
  Body world forward = (0,0,1) applied to body.getWorldQuaternion - the flicker test of session 64.

## Gotchas (carry forward every one that still applies)
- **ALWAYS seek per frame in an in-page solver.** A solve without seeks self-verifies against one
  camera. The page smoke test (eval the tool's FACE read at a few frames, compare to the solver's
  numbers) catches it - run it after ANY typing change, before a full check.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean/boardYaw**: the solve's targets are
  camera rays in the BODY frame; a flipped or moved body invalidates every typed head value.
- **type-head.mjs is now idempotent** (strips the old block, anchor chain lean->armR->armL->yaw->
  pos). If a shot ever shows two headNod keys again, suspect a hand edit, not the script.
- **Judge head direction from full-res crops, not the downscaled compare sheet** (out/headcrops.jpg
  pattern); but trust the gate's numbers over your eye for the marker position - the eye over-reads
  profile vs front-on on the centred-muzzle stand-in.
- **V8 parser quirk**: a template literal of the shape `` `text[[${ ... `x${y}` ... }]] ` `` fails
  to parse; build such strings with concatenation. If an edit mysteriously fails to match, rewrite
  the file.
- **The stance sign trap**: stance' = folded(boardYaw - bt), so a bodyTurn bt must take the branch
  of boardYaw's OWN sign. A wrong branch makes the legs cross harder. Solve per frame from the shot
  FILES' tracks (not from the page while a wrong bt is applied).
- **fitLock in src/shots is OFFLINE-ONLY** (read by scripts/type-t10d.mjs and fit-t02.mjs, never by
  the page): editing boardYaw tracks does not need fitLock updates for the gates.
- **Hand-built ribbons: wind them counter-clockwise seen from the camera's side**; DoubleSide hides
  the bug but lights it wrong.
- **A mesh's base material colour multiplies its vertex colours**; keep ridge/berm multipliers ~1.0.
- **Small bright dots do not survive a cascaded gaussian**; the COMP_FRAG add must be tinted warm
  vec3(1,0.82,0.62) or it clips white.
- **A label's glyph texture must be WHITE**; withLabel halo needs geometry.boundingBox; uniform
  halo sprite faint 0.1; label PointLight 0.05; MeshStandard labels need emissive; over-driven
  material.color on the label mesh makes map names read pale gold.
- **Fade a bright dot string with opacity, not colour alone.** The greeting's alpha and its colour
  are separate ramps (alpha 1 by 639; purple->crimson 639-648).
- **External commits land mid-session**: a gate that did not exist at your baseline is that gate's
  task's work, but never let a gate that PASSED at baseline fail. `out/` is gitignored.
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
- The offline fitters need the no-op document stub for the board canvas texture.
- **Vector3.invert() is component-wise** - use Matrix4.invert() for camera inverses.
- Screen-y reasoning about ground position is unreliable when the camera tilts up: unproject (eval).
- effects read `mod.fx` and the rider tracks; Point sizes need uScale per frame. The goggle spray
  anchor is head.localToWorld - a head rotation moves it a few px (accepted).
- Shot tracks keyed in FRAMES; every rider pose channel reset every applyShot; applyLight/applyGlow
  reset every light they touch. With `?film=1` the page must not run its own drawing loop. Never
  start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; lean + tips toward -x; the rider's LEFT is +x (chest +z). No elbow/ankle/knee.
- Props with tracks starting mid-shot are CLAMPED parked at key 1. keys.json box names can be wrong
  (S09/S10 "bell" at 327/333 are wreath balls).
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN
  camera (S16->S17 must stay continuous); the S15 banner is clipped full-width at 498/501/522/525.
- Stale stills lie; compare panels are HALF the sheet width (crop the still before believing a
  sheet); size/horizon gates sample ONLY keys.json key frames; `still` only overwrites listed
  frames; `strip` = evenly spaced frames, ONE SHOT PER RUN (or an explicit frame range:
  `strip f346 f360 --n 8`). Still images land in shots/still/ (4-digit names), compare in
  shots/compare/, strips in shots/strip/.
- The edit tool is atomic: one non-matching oldText applies NOTHING.
- `tools/film.mjs eval "<js>"` - the js is ONE argv token: pass it as "$(cat file)" with REAL
  newlines; a bare `const` at top level is a SyntaxError: wrap in an IIFE.
- HEAD notes: goggle visor in FRONT of the face opacity ~0.16 depthWrite false; T11 inner groups
  0.72/0.83; T12 bell sunk in a snow heap (designed); T13 house roof snow on UPPER slope, banner
  digits gold MeshStandard; T05b golds warm because metalness <= 0.4; head rotation order YXZ with
  faceMark at (0,0,0.198) = head.userData.face; the head's own nod/turn/tilt tracks are keyed AT
  the 84 face frames only - do not add keys elsewhere without re-solving.
- **S16->S17 the camera must be continuous** (the track ends exactly on the S17 rest camera).
- The compressed course (~13.5 m vs the original's ~30 m) means map-scale object spreads differ at
  non-map cameras; only the keyed boxes are gated - accept these.
- The T15 transient groove (effects.js) needs riderVisible AND a path point in front of the camera;
  at S15 522-525 it is off, the geometry groove owns that stretch. At 496-516 both exist - clean.
- Compare-sheet panel colours: judge a frame from a full-res still crop, never from the downscaled
  sheet alone.

## Known problems / blockers
- **T05c (the only failing pre-existing check line)**: colour mean 12.3 vs limit 10, worst f134
  24.1 - owned by T19/T20/T21. Do not attempt colour-only fixes.
- **The remaining external gates**: skin (T15c - NEXT), things/black (T15d), trees (T15e), snow
  (T15f). face/stance/ground are T15b - DONE.
- Camera framing residuals: f333 wreath clips at the frame edge (T20); f459 the rider's arm covers
  the house sign (T21); banner2027 on the map reads a sliver vs the original (T21); S16 546 course
  compressed (accepted); S16 526/531 grazing groove faint (accepted).
- Banner posts thick bright gold + digits saturated at S16/S17 (unlit): T15d.
- Ornaments lose chroma in the full blur at 660-674: accepted residual.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller;
  S02 long rider shadow missing (T19). S10 by-shot place 7.3 (spin residual, place line PASSes).
- T10c/T10 residuals accepted: see tasks.md notes.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).