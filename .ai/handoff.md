# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T16 ("Closing map and greeting") is **PARTIAL** (session 60). Every T16 system is built, wired AND
tuned: src/trail.js (groove geometry, lit rope, bulbs, glitter, star flares, eight map labels),
src/greeting.js, film.js defocus + NEW bokeh-disc term, s17 blur ramp, tree.js garlands with a
separate "lit" look material, main.js wiring + garland fade-in. Verified this session: the eight
label meshes project within 2 px of the map.json boxes at f618 (limit 10 px); compare S17 is at
the baseline's colour (10.3-11.8 per frame vs 10.1-11.9 at session start) with structure improved
(0.30-0.37 vs 0.30-0.35); stills at 526/546/600/645/660 looked at and iterated. WHAT IS LEFT is
the closing verification: a full `check` re-run after the last material-gain change, the compare
sheets S16-2 / S17-2 / S17-3 re-looked with the final gains, and a decision on the 526/531
grazing-camera groove residual (see Next step 3). NOTE: an external commit (2b723da) landed
mid-session adding 7 check gates (stance, face, skin, things, black, trees, snow) and a stricter
ground - those 8 fails are tasks T15b-T15f's work, NOT regressions of this session (log
out/check-t16-s60.log was taken between them and the last gain change).

## Last session (60)
1. Read the S16/S17 sheets, map-lights.jpg, greeting.jpg; measured the original's lit rope
   (f600 row cut: ~8 px white-hot core + warm shoulders, no dark lines), the unlit groove (f546:
   dark line ~-70 with +15 shoulders) and the labels (pale gold (232,214,190), warmer+brighter
   than the snow).
2. Groove: base colour was WHITE with vertex colors 1.05-1.3 (+48% over the field snow) - that,
   not the width, made the "fat white snake". Base is now #ded5d7 with multiplier vertex colors
   (ridge 1.2, ruts 0.66,0.73,0.9 out to m<0.16, berms 1.14); HALF_PROF narrowed to ~0.5 m and
   berms raised to 0.115 (grazing cameras). A red-vertex render proved the groove geometry spans
   the whole frame at 526 - the faint 526/531 read is a visibility residual, not a culling bug.
3. Lit rope: core halfW 0.055 gain 2.2 hue (1,0.72,0.45) fall 0.8; glow halfW 0.16 gain 0.8 hue
   (1,0.66,0.36); bulbs size 0.09-0.11 at y 0.1 colour (2.8,2.2,1.5); glitter warmer; NEW
   buildStars(): 64 four-point star flares (STAR_FRAG cross-flare) colour (3.2,2.6,1.8), twinkle
   pow(sin,6), on the lit schedule.
4. Labels: MeshBasicMaterial color (1.9,1.5,1.05) over-drive on the white glyph texture (the
   neutral #ffeed2 washed to grey on the snow).
5. Trees: treeGeometry(variant, lightsOut) now lays a GARLAND ring (8-10 dots per tier, size
   0.05-0.07, r 1.05-1.16); lookMaterials gained a separate "lit" branch; main.js fades the
   garlands with the trail schedule (k = 0.18+0.82*trailShare(tf), color 2.0*k,1.4*k,0.8*k) -
   a constant garland put the tree band +10..+12 L over the original (S17 colour 10.5->14.0).
6. Blur: s17 ramp 633->645 (the original is half-blurred at 639, full by 645); film.js adds a
   bokeh term: bright pass -> quarter-res d2a -> 5x5 tap DISC (BOKEH_FRAG, uStep 1 texel) -> d2b,
   added in COMP_FRAG as tBokeh * uBokeh(2.5) * uBlur. A cascaded gaussian left no bokeh at all
   and a 3x3 at 2-texel steps checkered.
7. Verified: label eval (2 px), compare S16/S17 numbers, stills; full check once mid-tuning
   (out/check-t16-s60.log: 9 of 25 fail = colour (pre-existing) + the 8 new external gates).

## What is done / what is half-done
DONE: all T16 systems; groove albedo/width; lit rope + bulbs + stars; labels (10 px verified);
tree garlands + fade-in; blur ramp; bokeh discs; S17 colour restored to baseline.
HALF (all T16, see Next step): final full check + sheet re-look; 526/531 groove residual; the
star flares are subtle at map distance (original's are crisper).
Also owned elsewhere: colour gate (T05c/T19-T21); the 8 new gates (T15b-T15f); wreath f333 /
house f459 framing (T20/T21); s04 fitLock O-map boardYaw 78/84/90 (offline-only).

## Next step (the ONLY task next session: finish T16)
1. **Full check** (`node tools/film.mjs check`, log to out/check-t16-s61.log): the fail set must
   be exactly {colour (pre-existing, ~12.3-12.6)} + the 8 external gates (ground-strict, stance,
   face, skin, things, black, trees, snow = T15b-T15f). Every line that passed at session-57/60
   start must still pass (place/size/horizon/side/slope/steady/boots/labels/glow/texts/player/
   errors/cuts/repeat/contract/own work). If colour moved above ~12.7 look at S16/S17 by-shot
   first (the garland k-fade and berm 1.14 are the levers).
2. **Sheets**: `compare S16` + `compare S17` and OPEN S16-2.jpg (546/554 groove unlit), S17-2.jpg
   (633-660 blur + greeting: original keeps the trail a warm band with bokeh spots on the trees,
   line1 purple->crimson, line2 green) and S17-3.jpg (674). Name the three biggest differences
   each; fix only what is cheap (the framing residuals below are accepted).
3. **526/531 groove residual**: the original's grazing cameras show a strong carved band; the
   remake shows it faint (geometry proven present by the red test). Cheap options: raise the
   rut/berm contrast further at close range only (vertex color is static - no), or accept and
   note (the two frames are 2 of 29 in S16, place/size pass, structure 0.26-0.27 = baseline).
   Decision either way in decisions.md.
4. Tick T16 only when 1-3 pass; then the loop moves to T15b (head up, legs apart) or T17.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the
glowing glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo
from geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight
stays at 0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05).

## Measured numbers
- Session-60 compare S17 per frame: colour 10.3-11.8 (baseline 10.1-11.9), structure 0.30-0.37
  (baseline 0.30-0.35). S16: 526 14.9 (top L+22 at x360 y200 = the 2027 digits, PRE-EXISTING,
  identical at session start), 546 13.9 (middle L+13 = compressed-course residual), others
  8.6-13.0; structure 0.26-0.33 (baseline 0.27-0.30).
- Label boxes at f618: max corner error 2 px (limit 10).
- Original samples: lit rope f600 row1000 = field 214,202,204 / shoulder 240,220,213 / mid
  213,177,163 / core 254,254,242 (~8 px); unlit groove f546 = -70 line +15 shoulders; map label
  stroke (255,238,210), lit trail warm white (235,217,195)-(255,238,210); greeting line1
  (137,51,98) at 639 -> (144,0,63) at 645+; line2 (62,113,96).
- S17 rest camera: pos [0,22.15,26.5], look [0,12.83,22.88], fov 40.85, focal 1719 px. The
  unprojected trail passes exactly through the placed banner2026/2027 positions.
- map.json schedules (typed): trailLight 557:0 -> 603:1; labels from/to 558/562, 566/570,
  574/579, 580/585, 587/591, 595/600, 602/606, 608/612; fadeOut 628-634; blur now 633-645;
  greeting 636-642, boxes line1 [42,552,672,670] line2 [170,676,548,716].

## Rubric scores
Not reviewed (T16 is a scene-content task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The labels gate** (tools/film.mjs `letters`): local horizontal high-pass contrast of lit
  glyphs vs background in the weaker half, >= x0.5; letters must not stay dark when info() glows.
  (Map labels are NOT gated - only the object labels in keys.json are.)
- **The steady gate**: TURNS reads board+body matrixWorld; 180-deg turn about the board upright = 0.
- **The ground gate**: onSnow(f) = f < 501 && not in a jump window (+-2); low within [-0.1,+0.02],
  tilt <= 7; >=97% of 242. NOTE the external commit tightened it (take-off/landing depth <= 0.1);
  the new fails are T15f's.
- **The slope/side/size gates**: as before (size 90% of 370 boxes within x0.75-x1.33).
- Dense typing rule, glow recipes, fit notes, board Euler order YXZ, boardOff root-local, tracks
  keyed in FRAMES, track() monotone-clamped Hermite, applyShot resets every pose channel:
  unchanged from session 55 (git history of this file).
- **Node-side canvas stub** for importing src/models (fit-t16-cam.mjs pattern): the 2d stub needs
  measureText/fillText/fillRect/beginPath/moveTo/lineTo/stroke/save/restore/translate/rotate/
  createRadialGradient/createLinearGradient. trail.js/greeting.js are browser-only (lazy canvas
  builds on first update, after loadFonts) - do NOT import them from offline fitters.
- Camera solves for S16: scripts/fit-t16-cam.mjs. Re-run it if the cameras move.

## Gotchas (carry forward every one that still applies)
- **Hand-built ribbons: wind them counter-clockwise seen from the camera's side** (the map
  cameras look DOWN); DoubleSide hides the bug but lights it wrong.
- **A mesh's base material colour multiplies its vertex colours**: the groove's "white snake"
  was a white base at 1.05-1.3 vertex colors over #ded5d7 field snow. Keep groove/snow bases
  equal to the field albedo and let vertex colors shade around 1.
- **Small bright dots do not survive a cascaded gaussian**: for bokeh discs blur the BRIGHT pass
  with a disc kernel (5x5 taps at 1 quarter-res texel); 3x3 at 2 texels checkers (sub-pixel
  aliasing).
- **A label's glyph texture must be WHITE**; withLabel halo needs geometry.boundingBox; uniform
  halo sprite faint 0.1; label PointLight 0.05; MeshStandard labels need emissive; over-driven
  material.color on the label mesh is what makes map names read pale gold.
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
- Stale stills lie; compare panels are HALF the sheet width; size/horizon gates sample ONLY
  keys.json key frames; `still` only overwrites listed frames; `strip` = evenly spaced frames,
  ONE SHOT PER RUN. Still images land in shots/still/ (4-digit names), compare in shots/compare/.
- The edit tool is atomic: one non-matching oldText applies NOTHING.
- `tools/film.mjs eval "<js>"` - a bare `const` at top level is a SyntaxError: wrap in an IIFE.
- HEAD notes: goggle visor in FRONT of the face opacity ~0.16 depthWrite false; T11 inner groups
  0.72/0.83; T12 bell sunk in a snow heap (track y 0.30); T13 house roof snow on UPPER slope,
  banner digits gold MeshStandard; T05b golds warm because metalness <= 0.4.
- **S16->S17 the camera must be continuous** (the track ends exactly on the S17 rest camera).
- The compressed course (~13.5 m vs the original's ~30 m) means map-scale object spreads differ
  from the original's at non-map cameras (S16 546 middle L+13, 526 framing); only the keyed
  boxes are gated - accept these.
- The T15 transient groove (effects.js) needs riderVisible AND a path point in front of the
  camera; at S15 522-525 it is off (rider behind camera), so the geometry groove owns that
  stretch with no double-groove. At 496-516 both exist - checked clean on the 57 baseline sheets.

## Known problems / blockers
- **T05c (the only failing pre-existing check line)**: colour mean ~12.3-12.6 vs limit 10, worst
  f134 24.2 - owned by T19/T20/T21. Do not attempt colour-only fixes.
- **The 8 external gates** (ground-strict, stance, face, skin, things, black, trees, snow): owned
  by T15b-T15f (commit 2b723da). Do not fix inside T16.
- Camera framing residuals: f333 wreath clips at the frame edge (T20); f459 the rider's arm
  covers the house sign (T21); banner2027 on the map reads a sliver vs the original (T21);
  S16 526/531 grazing groove faint (T16 residual, decide next session); S16 546 course compressed.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller;
  S02 long rider shadow missing (T19).
- T10c/T10 residuals accepted: see tasks.md notes.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).