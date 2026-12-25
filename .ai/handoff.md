# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T16 ("Closing map and greeting") is **DONE** (session 61). Every T16 system is built, wired and
tuned: src/trail.js (groove geometry + neutralised vertex multipliers, lit rope core/glow/bulbs/
star flares, eight map labels over-driven warm), src/greeting.js (sharp ortho overlay, fade
636-639, purple->crimson 639-648), film.js defocus + warm bokeh-disc term, s17 blur ramp
633-645, tree.js garlands with an opacity fade, main.js wiring. Final full check
(out/check-t16-s61-final.log): 9 of 25 fail = colour 12.3/24.2 (pre-existing, T05c) + the 8
external gates from commit 2b723da (ground-strict, stance, face, skin, things, black, trees, snow
= T15b-T15f); every line that passed at session-60 start still passes (contract/cuts/repeat/
place p50 1.1 p90 4.6/size 94%/horizon/side/slope/steady/boots/labels/glow/texts/player/errors/
own work). S16 by-shot colour 12.0, S17 10.6 (per frame 10.1-11.4). Sheets S16-1/S16-2/S17-1/
S17-2/S17-3 regenerated and looked at. The 526/531 grazing groove residual is ACCEPTED with a
note (decisions.md session 61).

## Last session (61)
1. Confirmed the starting check: 9 fails = colour + the 8 external gates, nothing else (log
   out/check-t16-s61.log); compared S16-1/2 and S17-1/2/3 sheets from session 60 and named the
   biggest differences per sheet (groove reading as a white pipe at map distance; garland dots
   visible at 560-576 where the original is plain; greeting line 1 half-opacity pale pink at 639;
   white bokeh blobs instead of gold spots at 645-674; tree band +5..+8 L over the original).
2. Five cheap fixes, each verified on stills/sheets: groove profColor ridge 1.2->1.04, berms
   1.14->0.97, ruts (0.66,0.73,0.9)->(0.55,0.62,0.82); greeting TO 642->639; garland dots get
   material.opacity = min(1, k*1.2) with the "lit" light material transparent:true; COMP_FRAG
   bokeh add multiplied by vec3(1,0.82,0.62) and uBokeh 2.5->3.5; "lit" look snow #dbe2e9->
   #ced5dc, fir #aab4ad->#a2aca6.
3. Verified: stills f526/546/560/600/618/633/645/674, compare S16 + S17 (logs
   out/compare-s16-s61.log, out/compare-s17-s61.log), all five sheets opened, final full check.
   The 618 vs 633 rope crops proved the lit rope keeps its warmth and sparkles through the fade
   (the sheet-panel read was a downscale artefact, not a bug).
4. The white "pads" under props on the map sheets were identified: the bell's designed snow heap
   (T12 hill decor at [1.15,17.05]) plus the groove ring looping around each ornament - no stray
   geometry.

## What is done / what is half-done
DONE: all of T16 (see tasks.md session-61 note). Nothing of T16 is half-done.
Owned elsewhere (do NOT fix inside a later task's pass): colour gate (T05c); the 8 external gates
(T15b-T15f); wreath f333 / house f459 / banner2027 sliver framings (T20/T21); s04 fitLock O-map
boardYaw 78/84/90 (offline-only); banner posts thick gold + saturated digits (T15d); S16 546
compressed-course framing and the 526/531 grazing groove (accepted residuals).

## Next step (the ONLY task next session)
T15b "Head up, legs apart" (first [ ] task; T05c is blocked on T15/T19-T21):
1. Add `head.userData.face`: an Object3D at the crossbar of the carved T, +z out of the face,
   +y to the top of the head (capybara.js); the `face` gate measures the head with it.
2. Make the head orientation independent of the body: keys.json `face` gives [x, y, tilt] for 84
   key frames (tilt never > 22 deg); per key a turn (from x) and a nod (from y) RELATIVE TO THE
   CAMERA, joined smoothly, then converted into the joint; in the S07/S10 spins it turns through
   the back. Done-when: `check` passes face and stance, no line that passed fails;
   `compare S04 S08 S12 S14 --zoom rider` shows an upright head looking where the original's looks.
3. `stance` (legs crossed in 219/517 frames): a half turn about the board's own upright axis
   (roll AND pitch change sign) uncrosses shots crossed throughout; elsewhere let the body turn
   after the board. Mind the T10d lesson: a 180 lift must keep side/slope (lift by 2*pi or flip
   roll+pitch signs together).
4. `ground` take-off/landing depth: f344-346 (S10) and f502-504, f516 (S15) sink up to 0.41;
   the gate wants <= 0.1 outside the jump windows - adjust the jump-window tracks or the board
   height at those frames.
Keep every line that passes: place/size/horizon/side/slope/steady/boots/labels/glow/texts/
player/errors/cuts/repeat/contract.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the
glowing glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo
from geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight
stays at 0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05).

## Measured numbers
- Session-61 final check: fails = {ground, stance, face, skin, things, black, trees, snow,
  colour 12.3/24.2}; passes = the other 16 lines (place p50 1.1 / p90 4.6, size 94%, ground
  242/242 outside the new take-off rule, boots 259/259, steady, side 1/46, slope 2/78).
- Session-61 compare: S16 per frame 526 14.8, 531 13.0, 534 10.7, 540 8.7, 546 14.0, 554 10.2;
  structure 0.28-0.32. S17 per frame 560 10.2, 576 10.5, 594 10.9, 618 11.4, 633 10.9, 639 10.4,
  645 10.6, 660 10.1, 674 10.1; structure 0.30-0.37.
- Map label meshes project within 2 px of the map.json boxes at f618 (limit 10) - verified session
  60; no session-61 edit moves label anchors (boxes/camera fixed in trail.js).
- Original samples: lit rope f600 row1000 = field 214,202,204 / shoulder 240,220,213 / mid
  213,177,163 / core 254,254,242 (~8 px); unlit groove f546 = -70 line +15 shoulders; map label
  stroke (255,238,210); greeting line1 (137,51,98) at 639 -> (144,0,63) at 645+; line2 (62,113,96).
- S17 rest camera: pos [0,22.15,26.5], look [0,12.83,22.88], fov 40.85, focal 1719 px.
- map.json schedules (typed): trailLight 557:0 -> 603:1; labels from/to 558/562, 566/570,
  574/579, 580/585, 587/591, 595/600, 602/606, 608/612; fadeOut 628-634; blur 633-645;
  greeting 636-639 fade + purple->crimson 639-648, boxes line1 [42,552,672,670] line2
  [170,676,548,716].

## Rubric scores
Not reviewed (T16 is a scene-content task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The labels gate** (tools/film.mjs `letters`): local horizontal high-pass contrast of lit
  glyphs vs background in the weaker half, >= x0.5; letters must not stay dark when info() glows.
  (Map labels are NOT gated - only the object labels in keys.json are.)
- **The steady gate**: TURNS reads board+body matrixWorld; 180-deg turn about the board upright = 0.
- **The ground gate**: onSnow(f) = f < 501 && not in a jump window (+-2); low within [-0.1,+0.02],
  tilt <= 7; >=97% of 242. The external commit (2b723da) tightened take-off/landing depth <= 0.1;
  the fails there are T15b's.
- **The slope/side/size gates**: as before (size 90% of 370 boxes within x0.75-x1.33).
- Dense typing rule, glow recipes, fit notes, board Euler order YXZ, boardOff root-local, tracks
  keyed in FRAMES, track() monotone-clamped Hermite, applyShot resets every pose channel:
  unchanged from session 55 (git history of this file).
- **Node-side canvas stub** for importing src/models (fit-t16-cam.mjs pattern): the 2d stub needs
  measureText/fillText/fillRect/beginPath/moveTo/lineTo/stroke/save/restore/translate/rotate/
  createRadialGradient/createLinearGradient. trail.js/greeting.js are browser-only (lazy canvas
  builds on first update, after loadFonts) - do NOT import them from offline fitters.
- Camera solves for S16: scripts/fit-t16-cam.mjs. Re-run it if the cameras move.
- **Screen positions at a frame** (for identifying what a sheet shows): `node tools/film.mjs
  eval` projecting each object's getWorldPosition with camera; window.THREE is NOT exposed - take
  the Vector3 constructor from f.camera.position.constructor.

## Gotchas (carry forward every one that still applies)
- **Hand-built ribbons: wind them counter-clockwise seen from the camera's side** (the map
  cameras look DOWN); DoubleSide hides the bug but lights it wrong.
- **A mesh's base material colour multiplies its vertex colours**: the groove's "white snake"
  was a white base at 1.05-1.3 vertex colors over #ded5d7 field snow; session 61 then found
  ridge/berm multipliers above 1 re-create a white PIPE at map distance - keep ridge/berm at
  ~1.0 (field albedo) and let the ruts (0.55-0.82) and the berm shadows carry the carved read.
- **Small bright dots do not survive a cascaded gaussian**: for bokeh discs blur the BRIGHT pass
  with a disc kernel (5x5 taps at 1 quarter-res texel); 3x3 at 2 texels checkers. The disc add in
  COMP_FRAG must be tinted warm (x vec3(1,0.82,0.62)) or it clips to white over the snow.
- **A label's glyph texture must be WHITE**; withLabel halo needs geometry.boundingBox; uniform
  halo sprite faint 0.1; label PointLight 0.05; MeshStandard labels need emissive; over-driven
  material.color on the label mesh is what makes map names read pale gold.
- **Fade a bright dot string with opacity, not colour alone**: a k-floor on the colour left
  visible tan garland dots at 560-576 where the original's tree band is plain white; the "lit"
  light material is transparent:true and main.js sets opacity = min(1, k*1.2).
- **The greeting's alpha and its colour are separate ramps**: alpha 1 by 639 (original is full
  purple there), purple->crimson 639-648.
- **External commits land mid-session**: a gate that did not exist at your baseline is that
  gate's task's work, but never let a gate that PASSED at baseline fail. `out/` is gitignored.
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
- The offline fitters need the no-op document stub for the board canvas texture.
- **Vector3.invert() is component-wise** - use Matrix4.invert() for camera inverses.
- Screen-y reasoning about ground position is unreliable when the camera tilts up: unproject (eval).
- effects read `mod.fx` and the rider tracks; Point sizes need uScale per frame.
- Shot tracks keyed in FRAMES; every rider pose channel reset every applyShot; applyLight/applyGlow
  reset every light they touch. With `?film=1` the page must not run its own drawing loop. Never
  start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; lean + tips toward -x. No elbow/ankle/knee.
- Props with tracks starting mid-shot are CLAMPED parked at key 1. keys.json box names can be
  wrong (S09/S10 "bell" at 327/333 are wreath balls).
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN
  camera (S16->S17 must stay continuous); the S15 banner is clipped full-width at 498/501/522/525.
- Stale stills lie; compare panels are HALF the sheet width (a thin rope can read as a white band
  when downscaled - crop the still before believing a sheet); size/horizon gates sample ONLY
  keys.json key frames; `still` only overwrites listed frames; `strip` = evenly spaced frames,
  ONE SHOT PER RUN. Still images land in shots/still/ (4-digit names), compare in shots/compare/.
- The edit tool is atomic: one non-matching oldText applies NOTHING.
- `tools/film.mjs eval "<js>"` - a bare `const` at top level is a SyntaxError: wrap in an IIFE.
- HEAD notes: goggle visor in FRONT of the face opacity ~0.16 depthWrite false; T11 inner groups
  0.72/0.83; T12 bell sunk in a snow heap (track y 0.30 + hill decor - the white dome under the
  bell on the map is designed); T13 house roof snow on UPPER slope, banner digits gold
  MeshStandard; T05b golds warm because metalness <= 0.4.
- **S16->S17 the camera must be continuous** (the track ends exactly on the S17 rest camera).
- The compressed course (~13.5 m vs the original's ~30 m) means map-scale object spreads differ
  from the original's at non-map cameras (S16 546 middle L+13, 526 framing); only the keyed
  boxes are gated - accept these.
- The T15 transient groove (effects.js) needs riderVisible AND a path point in front of the
  camera; at S15 522-525 it is off (rider behind camera), so the geometry groove owns that
  stretch with no double-groove. At 496-516 both exist - checked clean on the 57 baseline sheets.
- Compare-sheet panel colours: judge a frame from a full-res still crop, never from the downscaled
  sheet alone (session 61 mis-read the lit rope twice this way).

## Known problems / blockers
- **T05c (the only failing pre-existing check line)**: colour mean 12.3 vs limit 10, worst f134
  24.2 - owned by T19/T20/T21. Do not attempt colour-only fixes.
- **The 8 external gates** (ground-strict, stance, face, skin, things, black, trees, snow): owned
  by T15b-T15f (commit 2b723da). T15b is next.
- Camera framing residuals: f333 wreath clips at the frame edge (T20); f459 the rider's arm
  covers the house sign (T21); banner2027 on the map reads a sliver vs the original (T21);
  S16 546 course compressed (accepted); S16 526/531 grazing groove faint (accepted, session 61).
- Banner posts thick bright gold + digits saturated at S16/S17 (unlit): T15d.
- Ornaments lose chroma in the full blur at 660-674 (gaussian mix): accepted residual.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller;
  S02 long rider shadow missing (T19).
- T10c/T10 residuals accepted: see tasks.md notes.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).