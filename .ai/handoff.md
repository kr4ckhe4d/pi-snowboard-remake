# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T16 ("Closing map and greeting") is **PARTIAL** (session 58). EVERY system of T16 is now built
and wired (commit 704e2e9): src/trail.js (groove geometry, lit ribbon, bulbs, glitter, the eight
map labels), src/greeting.js (sharp overlay), film.js defocus + uBlur, s17 `blur` track, tree.js
`lightsOut` + "lit" look on s16/s17 decor trees, main.js wiring. Stills verified: the groove
reads as a carved trail at 526-554 (after the backface winding fix), the lit trail + labels +
greeting + blur all render at 557-660. What is LEFT is tuning + verification (Next step below):
the lit ribbon is still a fat WHITE snake at f600 vs the original's thin warm rope with distinct
bulb dots; the tree warm lights do not read at map distance; the map labels are faint; the blur
radius needs a re-look after the step change; and NO compare sheet or full `check` has been run
since the wiring.

## Last session (58)
1. Read the S16/S17 reference sheets + objects/map-lights.jpg + greeting.jpg; wrote src/trail.js
   and src/greeting.js per the session-57 recipe; edited film.js (defocus pair + uBlur in
   COMP_FRAG, mix BEFORE bloom), s17.js (blur track + focus 60), s16.js (focus 60), tree.js
   (treeGeometry(variant, lightsOut), "lit" look = snowy mats), s16/s17 decor trees `look:"lit"`
   (sed), main.js (trail+greeting imports, scene.add, applyShot calls, uBlur + overlay render
   after compose, window.__trail handle).
2. Smoke: unprojected trail lands EXACTLY on the placed banners (at2027 [-0.29,23.6], at2026
   [-0.31,10.14]) - the map unprojection is consistent with the place tracks.
3. Still rounds: (a) first round showed groove INVISIBLE - the groove triangles were wound
   clockwise from above and FrontSide culled them (the ribbons use DoubleSide and did show);
   fixed the winding. (b) S16/S17 were soft: added `focus: 60` (deep focus, the original's map
   is sharp). (c) the first 645 blur washed the object colours out: the quarter-res passes at
   step 2 were twice the original's radius - now step 1 there, step 2 only on the full-res pass.
   (d) f600 lit ribbon still too fat/white (core 0.06/1.8 + glow 0.2/0.5) and no bulb dots;
   tree lights invisible; labels faint. These are the next session's tuning list.

## What is done / what is half-done
DONE: T14b labels; T16 systems (this session); groove visibility; deep focus; blur step fix.
HALF (all T16, see Next step): lit-ribbon/bulb look, tree lights readability, label contrast,
blur re-look, compare/check/10px verification.
Also owned elsewhere: colour gate (T05c/T19-T21); wreath f333 / house f459 camera framing
(T20/T21); s04 fitLock O-map boardYaw 78/84/90 (offline-only).

## Next step (the ONLY task next session: finish T16)
1. **Lit ribbon look** (src/trail.js): at f600 the lit trail reads a fat white snake; the
   original (objects/map-lights.jpg) is a ~6-10 px warm cream core + soft halo + DISTINCT bright
   bulb dots + star sparkles. Tune: core halfW ~0.045 gain ~2.0 with a WARMER hue (1,0.72,0.45);
   glow halfW ~0.14 gain ~0.3; bulbs every ~0.3 m, size 0.09-0.11, y 0.10 (above the glow),
   colour ~(2.8,2.2,1.5). Verify with `still f600` + `compare S17` against the original rope.
2. **Tree lights**: the over-driven warm spheres (tree.js lightsOut, 0.024-0.034 at 1.12-1.24 r)
   do not read at map distance in the 546/600 stills (trees show only red baubles). Options:
   bigger (0.04-0.05) and/or a few more; check with `still f546` and the lower-left tree crop of
   map-lights.jpg (strings of warm dots along the tiers).
3. **Map labels** (trail.js buildLabels): faint at f600 vs the original's readable pale gold.
   Try weight 700 and/or fillStyle (255,238,210) exact, and compare a crop against
   reference/frames/0594.jpg before changing the font size (the boxes gate the 10 px rule).
4. **Blur re-look**: `still f639 f645 f660` - the original keeps the trail a warm band and the
   objects coloured blobs with ~15 px bokeh on the tree lights; adjust the film.js pass steps
   (currently 2 then 1,1,1) if too weak/strong.
5. **Verification** (the Done-when): `compare S16` + `compare S17` sheets OPENED AND LOOKED AT
   (groove 526-554 unlit; lights run down 558-600; labels in place; blur 633-639; greeting sharp
   636+, line1 purple->crimson); `eval` the label meshes projected at f618 within 10 px of the
   map.json boxes (window.__trail.labels[].mesh, project corners like LABELBOX does);
   `still f560 f600 f650 --samples 24`; full `check` - no line that passed at the session-57
   baseline fails (baseline out/check-t16-base.log: only colour FAIL 12.2, worst f134 24.2;
   S16 structure 0.32 / S17 0.30 were the T16 residuals - the new content should raise them).
   Then tick T16.
6. Watch the gates while tuning: the groove/labels must not move any object box (they are not in
   `objects`); the overlay render happens only when greet.group.visible; keep `repeat` clean
   (everything is a pure function of t).

## The lit-label recipe (T14/T14b - keep it)
A label reads only if (a) its glyph TEXTURE is white so applyGlow's lit colour (MeshBasic,
over-driven above 1) can bloom, never a coloured texture; (b) the surface behind the word is
clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels need an emissive drive.
withLabel sizes the halo from geometry.boundingBox. The uniform halo sprite stays faint (0.1).
The warm label PointLight stays at 0.05.

## Measured numbers
- Session-57 baseline (out/check-t16-base.log): everything PASS except colour FAIL 12.2 (limit
  10, worst f134 24.2). By-shot: S16 colour 11.2 structure 0.32 place 1.7; S17 11.0 / 0.30 / 1.4.
- S16 solved cameras (typed in s16.js): 534 pos [-0.24,6.63,27.64] look [-0.24,3.07,23.6];
  540 pos [-0.24,8.97,27.41] look [-0.24,4.55,23.6]; 546 pos [-0.04,13.66,47.69] look
  [-0.04,8.65,23.6]. keys.json S16 boxes: 531 banner2027 [0,589,720,762], 534 [119,934,594,1024],
  540 [234,1082,461,1133], 546 [282,1097,405,1124], 554 [302,1069,385,1091].
- S17 rest camera: pos [0,22.15,26.5], look [0,12.83,22.88], fov 40.85, focal 1719 px. The
  unprojected trail passes exactly through the placed banner2026/2027 positions.
- map.json schedules (typed in trail.js/greeting.js): trailLight 557:0 -> 603:1; labels from/to
  558/562, 566/570, 574/579, 580/585, 587/591, 595/600, 602/606, 608/612; fadeOut 628-634;
  blur 633-639; greeting 636-642, boxes line1 [42,552,672,670] line2 [170,676,548,716].
- Sampled colours: map label stroke (255,238,210); lit trail warm white (235,217,195)-(255,238,210);
  greeting line1 (137,51,98) at 639 -> (144,0,63) at 645+; line2 (62,113,96).

## Rubric scores
Not reviewed (T16 is a scene-content task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The labels gate** (tools/film.mjs `letters`): local horizontal high-pass contrast of lit
  glyphs vs background in the weaker half, >= x0.5; letters must not stay dark when info() glows.
  (Map labels are NOT gated - only the object labels in keys.json are.)
- **The steady gate**: TURNS reads board+body matrixWorld; 180-deg turn about the board upright = 0.
- **The ground gate**: onSnow(f) = f < 501 && not in a jump window (+-2); low within [-0.1,+0.02],
  tilt <= 7; >=97% of 242.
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
  cameras look DOWN): the first groove was FrontSide-culled invisible from above (fixed 704e2e9).
  DoubleSide hides the bug but lights it wrong.
- **A label's glyph texture must be WHITE**; withLabel halo needs geometry.boundingBox; uniform
  halo sprite faint 0.1; label PointLight 0.05; MeshStandard labels need emissive.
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
  ONE SHOT PER RUN.
- The edit tool is atomic: one non-matching oldText applies NOTHING.
- `tools/film.mjs eval "<js>"` - a bare `const` at top level is a SyntaxError: wrap in an IIFE.
- HEAD notes: goggle visor in FRONT of the face opacity ~0.16 depthWrite false; T11 inner groups
  0.72/0.83; T12 bell sunk in a snow heap (track y 0.30); T13 house roof snow on UPPER slope,
  banner digits gold MeshStandard; T05b golds warm because metalness <= 0.4.
- **S16->S17 the camera must be continuous** (the track ends exactly on the S17 rest camera).
- The compressed course (~13.5 m vs the original's ~30 m) means map-scale object spreads differ
  from the original's at non-map cameras; only the keyed boxes are gated.
- The T15 transient groove (effects.js) needs riderVisible AND a path point in front of the
  camera; at S15 522-525 it is off (rider behind camera), so the geometry groove owns that
  stretch with no double-groove. At 496-516 both exist - checked clean on the 57 baseline sheets.

## Known problems / blockers
- **T05c (the only failing check line)**: colour mean 12.2 vs limit 10, worst f134 24.2 - owned by
  T19/T20/T21. Do not attempt colour-only fixes.
- Camera framing residuals seen on label sheets: f333 wreath clips at the frame edge (T20);
  f459 the rider's arm covers the house sign (T21). banner2027 on the map reads a 154x10 px
  sliver vs the original's readable 83x22 (gate passes x0.92) - T21.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller;
  S02 long rider shadow missing (T19).
- T10c/T10 residuals accepted: see tasks.md notes (S04 wobble, S02 deck-on read, boot sole pads,
  S08 stocking near-black, S12 tree band, S15 side-on hop at 498-501).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).