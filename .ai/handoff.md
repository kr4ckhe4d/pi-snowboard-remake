# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15b ("Head up, legs apart") is **PARTIAL** (session 63). Stance and ground PASS (session 62, see
below). This session BUILT AND TYPED the head solve; the full `check` and the Done-when sheets are
NOT yet run - that is the only work left on the task:
- **headNod channel** wired in src/main.js applyShot: `rider.head.rotation.x = r.headNod ? r.headNod(tf) : 0;`
  (head rotation order YXZ: turn = y, nod = x, tilt = z). It also makes seek() deterministic again:
  applyShot now resets rotation.x every frame, so a solve that pokes head.rotation cannot leak.
- **scripts/solve-head.mjs** (NEW): solves the head at all 84 face frames INSIDE the real page via
  `tools/film.mjs eval` (one page session per chunk of 28, `await F.seek(f/30, {samples:1})` PER FRAME
  - forgetting that seek was bug #1 of this session, caught only by the page smoke test). Method per
  frame: measure the head box (replica of the tool's MEASURE walk, verified pixel-identical on frames
  31/60/102/198/282/351/444/510); the marker (head.userData.face at (0,0,0.198)) is rigid, so its
  reachable set is a SPHERE around the head origin with r = |marker - head origin| (pose-invariant);
  the camera ray through the target (box + keys face[x,y]) meets the sphere in two hits, the NEAR one
  always has front = +sqrt(disc)/r >= 0 (always passes the facing check), and from the face direction
  in the body frame (nod, turn) come out EXACTLY under the verified YXZ order: nod = asin(-out.y),
  turn = atan2(out.x, out.z) (convention verified in-page, diff 0); tilt (head's own z) is scanned
  over +-0.7 rad for the SCREEN tilt the gate reads (the marker position does not depend on tilt -
  Rz fixes the local z axis); the box is re-measured at the solved pose and the solve re-run (fixed
  point, <= 3 passes, stop when the target moves < 0.4 px). A ray that misses the sphere (targets at
  the very box edge: f192 14.5 px, f204 5.4 px, f348 8.1 px clamped) is walked back toward the head's
  own projection to the closest reachable point. Away frames 198/351: nod/tilt from the previous face
  frame, turn scanned for front <= -0.4, branch nearest the previous turn. Verification at the final
  pose uses the gate's own formulas (rounded at/tilt, 0.2 box, 20 deg tilt, front thresholds).
  Result: **0 of 84 predicted fails**. Writes out/solve-head.json (out/ is gitignored).
- **scripts/type-head.mjs** (NEW): keys headNod/headTurn/headTilt AT THE FACE FRAMES ONLY into
  src/shots/s01-s15 (replaces the old headTurn/headTilt lines; shots without them get the block after
  their lean line; frames outside a shot's key span clamp, which is what S09 265-272 / S11 373-392 /
  S14 464-470 / S15 511-525 want). Idempotent: re-running replaces the block again. TYPED and on disk.
- **Page smoke** (the verification that matters before a full check): eval of the tool's FACE read at
  frames 102/192/198/204/348/351/444 reproduces the solver's at/tilt/front EXACTLY (away fronts
  -0.41/-0.62; clamped frames' at identical). The typed tracks therefore put the head where the
  solver verified it.
- Everything that passed at session-62 start still passed at session-62 end (stance 0/517, ground,
  place p50 1.4/p90 5.4, size 93%, horizon, side 1/46, slope 2/78, steady, boots 259/259, labels,
  glow, texts, player, errors, cuts, repeat, contract, own work). NOT re-verified this session:
  the head rotation moves the head box a little, which the size/place gates also measure - the full
  check must confirm they still pass.

## Last session (63)
1. Read the handoff; confirmed the starting state (T15b partial, working tree clean at 4857383).
2. Added the headNod channel to main.js applyShot.
3. Verified the YXZ convention in-page (head.rotation.set(nod,turn,tilt) -> out_parent ==
   (sin turn cos nod, -sin nod, cos turn cos nod), diff 0) and the head-box replica against the
   tool's MEASURE (8 frames, identical).
4. Wrote solve-head.mjs; FIRST run had no per-frame seek (all 84 solved against one frame) - the
   page smoke test caught it (page read tilt 43 at f102 vs predicted 7.3). Fixed (seek per frame),
   re-ran: 0/84 predicted fails.
5. Wrote type-head.mjs (two syntax bugs: a V8 parser quirk on nested template literals inside a
   `[[${ ... }]]` shape - use string concatenation; and a triple-bracket track bug - fixed). Typed
   all 15 shots; smoke-tested 7 frames on the page: exact match.
6. Context ran out before the full check / compare sheets.

## What is done / what is half-done
DONE: stance (0 crossed), ground (no sunk frames), face MARKER, headNod channel, head solve
(0/84 predicted), typed tracks on disk, page smoke exact on 7 frames.
HALF-DONE (the rest of T15b): the full `check` run (face line + no regression) and the Done-when
sheets `compare S04 S08 S12 S14 --zoom rider` (head upright, looking where the original's looks,
legs straight under the hips).
Owned elsewhere (do NOT fix inside a later task's pass): colour gate (T05c); skin/things/black/
trees/snow gates (T15c-T15f); wreath f333 / house f459 / banner2027 sliver framings (T20/T21);
s04 fitLock O-map boardYaw 78/84/90 (offline-only); banner posts thick gold + saturated digits
(T15d); S16 546 compressed-course framing and the 526/531 grazing groove (accepted residuals).

## Next step (the ONLY task next session)
Finish T15b verification, in this order:
1. `node tools/film.mjs check` (log it to out/check-t15b-s63.log). Expect: face PASSES (solver
   predicts 0/84 fails; the gate needs <= 12). Confirm EVERY line that passed at session-62 start
   still passes (list in "Measured numbers"). The head rotation moves the head box slightly - watch
   size (93%) and place (p50 1.4 / p90 5.4, p90 limit 6) especially: if a shot's place or the size
   share moved off, the fix is per-shot, not re-solving the head.
2. If the face line fails on specific frames: read the fail list, re-run `node scripts/solve-head.mjs`
   only if the method needs changing (it is idempotent), or nudge the typed values for those frames
   in the shot files (the track is keyed AT the face frames, so editing the key at frame f changes
   frame f exactly).
3. Done-when sheets: `compare S04 S08 S12 S14 --zoom rider` (look at them: head upright and looking
   where the original's looks; the spin shots' heads sweep through the back at 198/351 as the
   original does) and, if a head looks whippy between keys, `strip S07 f344 f360` / `strip S10`.
4. Watch (not gates): S10 by-shot place was 7.3 at session 62 (bodyTurn drift; overall place PASS);
   ground reports "2 of 242 off" (S10 342 one-end stand, inside budget).
5. Then tick T15b [x], rewrite this handoff, commit, task_complete done.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the
glowing glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo
from geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight
stays at 0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05).

## Measured numbers
- Session-62 check (out/check-t15b-s62.log): PASS contract/cuts/repeat/place (p50 1.4, p90 5.4)/
  size 93%/horizon/ground/side 1/46/slope 2/78/steady/stance 0/517/boots 259/259/labels/glow/texts/
  player/errors/own work. FAIL face 43/84 (NOW SOLVED, not yet re-checked), skin, things 8/10,
  black 17/113, trees 12/13, snow x0.23, colour 12.4 worst 24.1 (f134).
- Session-63 smoke: page FACE reads at f102 [358,591] tilt 14 front 0.77; f192 [131,549] front 0;
  f198 front -0.41; f204 [321,533] front 0; f348 [427,333] front 0; f351 front -0.62; f444
  [183,576] tilt -3 front 0.88 - all equal to out/solve-head.json.
- By-shot place (session 62): S07 3.2, S10 7.3, S12 2.2, rest <= 2.2.
- keys.json face: 84 frames (82 arrays + 2 "away" = 198, 351), x 0.01-1.0, y 0.427-0.85,
  tilt -22..+10 deg, 5 null tilts (192, 204, 348, 405, 414). S09's last face frame is 264 (272 is
  covered, no face key); S11 ends 392; S15 ends 510.
- Solved head values live in out/solve-head.json (gitignored) and, typed, in src/shots/s01-s15.

## Rubric scores
Not reviewed (T15b is a rider-rig task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The face gate** (tools/film.mjs FACE/faceSays): head.userData.face must be an Object3D; +z out
  of the face, +y to the top of the head; its world position inside the measured head box within
  0.2 of keys.json face[0..1] (y unchecked when face[0] < 0.03 or > 0.97 = "side"), screen tilt of
  +y within 20 deg of face[2] (null = unchecked), front >= -0.25 (-0.8 side, <= 0 for "away");
  at least 85% of the 84 frames must fit (<= 12 fails).
- **The head solve math** (solve-head.mjs, verified exact): marker sphere centre = head origin,
  r = |marker - head origin| (pose-invariant); ray-sphere hits s = -g +- sqrt(g^2 - D^2 + r^2) with
  g = (cam - O).u, front(near) = +sqrt(disc)/r >= 0; (nod, turn) = (asin(-out_parent.y),
  atan2(out_parent.x, out_parent.z)) with out_parent = bodyWorldQuat.invert() * out_world; tilt only
  steers the +y axis (screen tilt), scanned +-0.7 rad in 0.02 steps, ties within 3 deg broken by
  closeness to the previous face frame's tilt (null-tilt frames keep it).
- **The stance gate**: angle(bootR-bootL, body world x column) <= 90 deg in at least 95% of frames
  0-516 (at most 25). The rider's root yaw cancels; boardYaw/roll/pitch/lean carry it. bodyTurn:
  root yaw += bt, board yaw -= bt (board world line untouched).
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
  them from offline fitters. Shot files alone import fine without the stub.
- **Screen positions at a frame** (for identifying what a sheet shows): `node tools/film.mjs
  eval` projecting each object's getWorldPosition with camera; window.THREE is NOT exposed - take
  the Vector3 constructor from f.camera.position.constructor.

## Gotchas (carry forward every one that still applies)
- **ALWAYS seek per frame in an in-page solver.** Session 63's first solve run never sought: all 84
  frames were solved against one camera and it still "verified" (self-consistently). The page smoke
  test (eval the tool's FACE read at a few frames and compare to the solver's numbers) is what
  caught it - run it after ANY typing change, before a full check.
- **V8 parser quirk**: a template literal of the shape `` `text[[${ ... `x${y}` ... }]] ` `` (outer
  `[[` before `${`, nested template with its own `${` inside the substitution) fails to parse
  ("Missing } in template expression"). Build such strings with concatenation.
- **The edit tool refused a byte-identical oldText** containing nested backticks+`${` once; a full
  `write` of the small file worked. If an edit mysteriously fails to match, rewrite the file.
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
- effects read `mod.fx` and the rider tracks; Point sizes need uScale per frame. The goggle spray
  anchor is head.localToWorld - a head rotation moves it a few px (accepted).
- Shot tracks keyed in FRAMES; every rider pose channel reset every applyShot (headNod included as
  of session 63); applyLight/applyGlow reset every light they touch. With `?film=1` the page must
  not run its own drawing loop. Never start Audio.play() at page load.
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
  in an IIFE. execFileSync with the js as one argv element works for multi-chunk solves.
- HEAD notes: goggle visor in FRONT of the face opacity ~0.16 depthWrite false; T11 inner groups
  0.72/0.83; T12 bell sunk in a snow heap (designed); T13 house roof snow on UPPER slope, banner
  digits gold MeshStandard; T05b golds warm because metalness <= 0.4; head rotation order YXZ with
  faceMark at (0,0,0.198) = head.userData.face; the head's own nod/turn/tilt tracks are keyed AT
  the 84 face frames only (session 63) - do not add keys elsewhere without re-solving.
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
- **The remaining external gates**: skin (T15c), things/black (T15d), trees (T15e), snow (T15f).
  face/stance/ground are T15b - face typed and smoke-verified, awaiting the full check.
- Camera framing residuals: f333 wreath clips at the frame edge (T20); f459 the rider's arm
  covers the house sign (T21); banner2027 on the map reads a sliver vs the original (T21);
  S16 546 course compressed (accepted); S16 526/531 grazing groove faint (accepted).
- Banner posts thick bright gold + digits saturated at S16/S17 (unlit): T15d.
- Ornaments lose chroma in the full blur at 660-674: accepted residual.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller;
  S02 long rider shadow missing (T19).
- T10c/T10 residuals accepted: see tasks.md notes.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).