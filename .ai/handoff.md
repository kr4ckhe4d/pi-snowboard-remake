# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15c ("The same face") is **DONE** (session 65). `check` (out/check-t15c-final.log): 20 PASS /
5 FAIL, the fails exactly the external gates owned elsewhere: things 8/10 (T15d), black 18/113
(T15d; baseline 17 - see decisions), trees 12/13 (T15e), snow x0.23 (T15f), colour 12.3 worst 23.7
f134 (T05c/T19-T21). The skin gate PASSES: hood #41377f / face behind the lens #7b4248 / cheek
#bb715b / muzzle #6d2a30 vs original #454684/#895860/#c07e67/#673032, none flagged (>12 apart).
Every line that passed at baseline still passes (place p50 1.4/p90 5.1, size 93%, face 84/84,
stance 9/517, ground 2/242, side, slope, steady, boots, labels, glow, texts, player 60, errors
none). The Done-when sheet `compare f31 f126 f222 f498 --zoom head` was looked at: same character
at a glance (face family, dark maroon muzzle + thin carved T, flat disc headphones with cyan
ring, smaller red-brown ears, hood, one soft goggle loop).

## Last session (65)
1. Read handoff; tree clean at 32f8575; ran baseline check (out/check-t15c-base.log) = handoff state.
2. Built the fast skin loop: `node tools/film.mjs eval "$(cat scripts/probe-skinbox.js)"` returns
   the remake head box + face-marker pixel position at the 32 near key frames (replica of the
   tool's MEASURE head walk + FACE at; re-run it whenever HEAD GEOMETRY changes - colour-only
   changes do not move the boxes); `node tools/film.mjs still <32 frames> --samples 4` (the check's
   sample count); `python3 scripts/skin-sample.py <boxes.json>` prints the four spot medians and
   Lab distances to the original's medians - it reproduced the gate's distances to within ~2 Lab
   while tuning (the tool reads a little lighter when a white rim tube enters a spot's sample).
3. Found what the spots sit on: hood = hood dome; lens = forehead BEHIND/above the lens, darker
   and more violet in the original (hood-rim shadow) - so the darkening was baked into VERTEX
   COLOURS on the face sphere (light-independent, multiplied over the albedo); cheek = face side;
   muzzle = muzzle. Computed albedos with scripts/pipe.py's inv (ratio of scene-linear renders).
4. The old visor was a lit MeshStandard milky film that could only ADD light over the face - the
   original's lens region is darker than the cheek - so the lens became an unlit MeshBasicMaterial
   tint (#4a4452, opacity 0.12, depthWrite false) over a narrow eye band; main.js applyGlow no
   longer sets goggleMat.emissive (basic has none; would have been a console error), GOGGLE_BASE
   = #4a4452 (colour lerps to cyan 450-463; rim/ring still carry the emissive glow).
5. Rebuilt the rim as ONE thin pale line: TubeGeometry r 0.0045 on a closed centripetal
   CatmullRom curve whose z rides 12 mm in front of whichever sphere (face/muzzle) bulges out
   (surfZ helper), lobes over the eyes, dipping over the muzzle, sides to the cups; material
   opacity 0.55. Two spot-collision rules came out of the tuning (see Calibration).
6. Ears smaller (0.037) with a darker hollow patch, red-brown #3f271e; tuft #38211a; headphone cups
   flat discs (0.055/0.058, h 0.028, at +-0.178) with thin rings (0.036/0.006, at +-0.196).
   Head box ~4-8% narrower than session 64 (flatter cups) - size/place/face/stance re-verified.
7. Iterated the vertex brow multiplier with the pipe inverse until the tool's own lens median
   landed unflagged; final multipliers below. Full check run twice mid-session (run1 showed the
   tool reading the lens 13 while my replica said 10.6 - the white rim tube was in the sample;
   after the rim moved away the clean replica matched), final check PASSes skin.

## What is done / what is half-done
DONE: the whole rider gate set - face/stance/ground (T15b) and skin (T15c) - plus the visor/ear/
headphone rebuild.
HALF-DONE: nothing of T15c.
Owned elsewhere (do NOT fix inside a later task's pass): colour (T05c/T19-T21); things + black
(T15d - the shade-fill emissive should also recover the S05 black frames the darker face albedo
added); trees (T15e); snow (T15f); wreath f333 / house f459 / banner2027 framings (T20/T21);
banner posts thick gold + saturated digits (T15d); S16 546 framing and 526/531 groove (accepted);
S10 353-360 body-twist plateau (pose fidelity, T20); f126 remake arms horizontal vs the original's
droop (pose, T19/T20); drawcords read as white spikes at the chest (body, T19/T21).

## Next step (the ONLY task next session)
T15d "Light in the shade, colours of the things": `black` (18/113; worst S02 49/39/32 24/19/17% vs
original 2/1/1, S12 454/450/444/435, S05 120/126/134 10%, S08 222, S06 138) and `things` (8 of 10
off, wreath #a78e6a vs #81645f 24, gift #dec2a1 vs #bf8f85 22, snowman #c2a5a1 vs #9f707e 21,
house #a48b6c vs #8e6564 21, banner2027 19, beanie 17, bell 16 too dark, bauble 14). Recipe from
the task: give everything except the snow light that does not come from the sun (emissive = own
colour x factor, larger for dark colours), then set the sunlit side back; S02 also needs the sun
itself right of the rider + warm rim light. `things`/`black` shapes: bell slender with wide flared
rim standing on the snow (not a mound) with small holly; wreath of needles, bows dark crimson also
when lit; banner posts thin brown wood with a gold ball, not thick gold. Done when: `check` passes
black and things, labels and glow still pass; `object` sheets of bell, wreath, gift, snowman
looked at. Re-run the baseline discipline: only the external gates may fail.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the
glowing glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo
from geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight
stays at 0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05).

## Measured numbers
- Session-65 final check (out/check-t15c-final.log): skin PASS (hood #41377f, lens #7b4248, cheek
  #bb715b, muzzle #6d2a30; none >12 apart); place p50 1.4/p90 5.1; size 93%; face 84/84; stance
  9/517; ground 2/242; side 1/46; slope 2/78; steady 36 max; boots 259/259; labels weakest x0.51;
  glow/texts/player 60/errors none. FAIL (external): things 8/10, black 18/113, trees 12/13,
  snow x0.23, colour 12.3 worst 23.7 (f134).
- Session-65 run2 (out/check-t15c-run2.log, one step before the rim-opacity/ear polish): same
  except skin already PASS (lens #794248).
- skin-sample.py margins on the 32 near frames (final build): hood 10.0, lens 8.9, cheek 5.3,
  muzzle 5.6 (limit 12). The tool reads the hood ~+0.4-1.0 over the replica; keep the hood spot
  away from further darkening drift.
- keys.json face: 84 frames (82 arrays + 2 "away" = 198, 351). Solved head values in
  out/solve-head.json (gitignored) and typed in src/shots/s01-s15; head solve must be re-run after
  ANY change to bodyTurn/yaw/lean/boardYaw.

## Rubric scores
Not reviewed (T15c is a rider task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The skin gate** (tools/film.mjs SPOTS/scan): four 8x8 samples as parts of the measured head box
  around the face marker - hood [.04,-.53], "face behind the lens" [.04,-.27] (head y ~+0.11-0.14,
  sample bottom ~0.107), cheek [-.2,0] (head-local ~(+-0.084, 0)), muzzle [-.03,.13]; radius
  max(3, .03*w); only frames with |face.x-.5|<.15 and |tilt|<10 (the 32 near frames, list in
  scripts/probe-skinbox.js); medians over them, Lab distance <= 12 each.
- **Spot-collision rules from session 65**: a white rim tube inside a spot's sample biases it
  light - the rim top must stay <= ~0.08 head-y (the lens sample bottom is ~0.107); the rim bottom
  must stay >= +0.025 at |x| 0.07-0.11 (the cheek sample top is ~0.013); the brow vertex ramp must
  be FULL by y 0.10 for the lens spot. Current brow vertex colours: w = smoothstep(0.0,0.10,y) *
  clamp(z/0.15,0,1); multipliers (0.254, 0.292, 0.754) i.e. 1-w*(0.746,0.708,0.246).
- **Albedo tuning**: scripts/pipe.py inv() gives the scene-linear value of a rendered hex;
  new_albedo = old_albedo * scene(target)/scene(current) per channel. The tool's read can differ
  from skin-sample.py by 1-3 Lab when geometry enters a sample - trust the full check's numbers.
- **The face gate**: head.userData.face Object3D; +z out of the face; marker at (0,0,0.198);
  84/84 currently.
- **The bodyTurn smoothing rule** (session 64): outlier = |bt - median(neighbours +-5 excl. self)|
  > 1.0; contiguous runs linearly interpolated. Stance budget 26/517; now 9.
- **The stance/ground/steady/slope/side/size gates**: as in session-64 handoff (git history of this
  file); board Euler order YXZ; boardOff root-local; tracks keyed in FRAMES; track() monotone-
  clamped Hermite; applyShot resets every pose channel; ground trick k=(H-a)/(H-h), a clamped
  max(w*h,-0.06).
- **Node-side canvas stub** for importing src/models: 2d stub needs measureText/fillText/fillRect/
  beginPath/moveTo/lineTo/stroke/save/restore/translate/rotate/createRadialGradient/
  createLinearGradient. trail.js/greeting.js browser-only. Shot files alone import fine.
- **Screen positions at a frame**: `node tools/film.mjs eval` with an IIFE; window.THREE not
  exposed - take constructors from f.camera.position.constructor. Body world forward = (0,0,1) by
  body world quaternion.

## Gotchas (carry forward every one that still applies)
- **ALWAYS seek per frame in an in-page solver.** A solve without seeks self-verifies against one
  camera. Page smoke test after ANY typing change, before a full check.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean/boardYaw.**
- **type-head.mjs is idempotent** (strips the old block, anchor chain lean->armR->armL->yaw->pos).
- **Judge head direction from full-res crops, not the downscaled sheet**; trust the gate's numbers
  over your eye for marker position and colours.
- **A transparent material can only blend TOWARDS its own lit colour**: a lit lens/visor over the
  face can never darken it - use an unlit MeshBasicMaterial tint or baked vertex colours for
  "darker behind glass". MeshBasicMaterial has NO emissive: main.js applyGlow must not touch
  .emissive on it (console error => errors gate).
- **Vertex colours multiply the material colour** (handoff gotcha, now load-bearing for the brow).
- **V8 parser quirk**: template literal with nested `x${y}` inside `[[${...}]]` fails to parse;
  concatenate. If an edit mysteriously fails, rewrite the file.
- **The edit tool is atomic**: one non-matching oldText applies NOTHING.
- **The stance sign trap**: stance' = folded(boardYaw - bt); a bodyTurn bt must take the branch of
  boardYaw's OWN sign.
- **fitLock in src/shots is OFFLINE-ONLY** (scripts/type-t10d.mjs, fit-t02.mjs read it).
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.**
- **Small bright dots do not survive a cascaded gaussian**; COMP_FRAG add tinted warm.
- **A label's glyph texture must be WHITE**; over-driven material.color on the label mesh makes map
  names read pale gold.
- **Fade a bright dot string with opacity, not colour alone.**
- **External commits land mid-session**: never let a gate that PASSED at baseline fail; `out/` is
  gitignored.
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert().
- Screen-y reasoning about ground position is unreliable when the camera tilts up: unproject.
- effects read `mod.fx` and the rider tracks; Point sizes need uScale per frame. Goggle spray
  anchor is head.localToWorld.
- Shot tracks keyed in FRAMES; every rider pose channel reset every applyShot; applyLight/applyGlow
  reset every light they touch. With `?film=1` the page must not run its own drawing loop. Never
  start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; lean + tips toward -x; rider's LEFT is +x.
- Props with tracks starting mid-shot are CLAMPED parked at key 1. keys.json box names can be wrong.
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN
  camera (S16->S17 continuous); S15 banner clipped full-width at 498/501/522/525.
- Compare-sheet panel colours: judge from a full-res still crop, never the downscaled sheet alone.
- `tools/film.mjs eval "<js>"`: js is ONE argv token via "$(cat file)", wrapped in an async IIFE by
  the tool; bare top-level const is a SyntaxError.
- HEAD notes: head rotation order YXZ; faceMark (0,0,0.198) = head.userData.face; head nod/turn/
  tilt tracks keyed AT the 84 face frames only; T11 inner groups 0.72/0.83; T12 bell sunk in a
  snow heap (designed); T13 house roof snow upper slope, banner digits gold; T05b golds warm.
- **S16->S17 the camera must be continuous.**
- The compressed course (~13.5 m vs ~30 m): only keyed boxes are gated - accept map-scale spreads.
- The T15 transient groove needs riderVisible AND a path point in front of the camera; at S15
  522-525 the geometry groove owns that stretch.
- `still` only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN or an
  explicit range; stills in shots/still/ (4-digit), compare in shots/compare/, strips in
  shots/strip/. Size/horizon gates sample ONLY keys.json key frames.

## Known problems / blockers
- **T05c (pre-existing failing line)**: colour mean 12.3 vs 10, worst f134 23.7 - owned by
  T19/T20/T21. Do not attempt colour-only fixes.
- **black 17->18** (session 65): the darker face albedo sinks shaded head pixels below L12 at
  S05 120/126/134 (8%->10%). black was failing at baseline and is T15d's shade-fill work; if
  T15d's emissive fill does not recover it, raise the face albedo's shade response there.
- **The remaining external gates**: things/black (T15d - NEXT), trees (T15e), snow (T15f).
- Camera framing residuals: f333 wreath clips (T20); f459 arm covers house sign (T21); banner2027
  sliver on the map (T21); S16 546 compressed (accepted); S16 526/531 grazing groove (accepted).
- Ornaments lose chroma in the full blur at 660-674: accepted.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller;
  S02 long rider shadow missing (T19). S10 by-shot place 7.3 (spin residual, line PASSes).
- T10c/T10 residuals accepted: see tasks.md notes.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).