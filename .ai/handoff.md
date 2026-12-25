# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T16 ("Closing map and greeting") is **PARTIAL** (session 57). Done so far: baseline check
(out/check-t16-base.log: only colour FAIL 12.2, worst f134 24.2; S16 structure 0.32 / S17 0.30 are
the T16 residuals); the S16 middle cameras re-solved and typed; src/trailPath.js written. Everything
else of T16 is NOT built yet: the trail groove geometry, the trail lights, glitter, map labels, tree
lights, the blur into light spots and the greeting. The full recipe is in "Next step" below - build
it, verify with `compare S16 S17` + a full `check`, then tick.

## Last session (57)
1. Baseline `node tools/film.mjs check`: 1 of 18 fail (colour 12.2). S16/S17 structure low.
2. Looked at reference 526/534/540/546/554/600/650/674 and the remake compare sheets
   (out/cmp-t16-s16-base.log, out/cmp-t16-s17-base.log, shots/compare/S16-1.jpg, S17-1/2.jpg):
   the remake map has NO carved trail, no trail lights, no glitter, no map labels, no tree lights,
   no blur, no greeting; and the S16 middle cameras (534/540/546) stared at snow with the whole
   course above the top of the frame (the old solve-t03c Part E "pitch >= 38 deg" penalty).
3. Wrote scripts/fit-t16-cam.mjs (re-solve of the S16 middle cameras: banner2027 box exact +
   objects kept in frame; the original spread is NOT reproducible on our compressed course - proved
   geometrically, logged in decisions.md). Typed 534/540/546 into src/shots/s16.js, removed the
   banner2027 scale track (solver assumes scale 1). Smoke-tested: stills f534/f546 render without
   errors and the course is in frame above the banner at 534.
4. Generated src/trailPath.js: the 181 trail pixel points of reference/map.json typed into code.

## What is done / what is half-done
DONE: T14b labels; T16 partial (S16 middle cameras, trailPath.js).
HALF/OWED (all T16, see Next step): trail.js, film blur, greeting overlay, tree "lit" look, wiring.
Also owned elsewhere: colour gate (T05c/T19-T21); wreath f333 / house f459 camera framing (T20/T21);
s04 fitLock O-map boardYaw 78/84/90 (offline-only).

## Next step (the ONLY task next session: finish T16)
Build, in this order (all numbers below; map.json schedules: labels from/to 558/562, 566/570,
574/579, 580/585, 587/591, 595/600, 602/606, 608/612, fadeOut 628-634, blur 633-639, greeting
636-642; trailLight 557:0 -> 603:1 every 2 frames, linear between; greeting boxes line1
[42,552,672,670] line2 [170,676,548,716]; label boxes in map.json `labels`):

1. **src/trail.js** (new). One group added to the scene; `update(tf, t)` called from applyShot.
   - Unproject TRAIL_PX onto y=0 with the S17 camera (pos [0,22.15,26.5], look [0,12.83,22.88],
     fov 40.85, aspect 720/1280; focal = 1280/(2*tan(fov/2)) = 1719). Catmull-Rom smooth, resample
     ~0.1 m, keep arc fraction s per sample.
   - **Groove**: ribbon mesh, cross-section profile (lateral a, height h): [-0.34,0], [-0.26,0.05],
     [-0.17,-0.005]->+0.02, [-0.10,0.015 rut], [-0.03,0.03], [0,0.042 centre ridge], mirror. All
     heights >= 0 (the ground plane is y=0 and opaque). Crumbly edges: per-sample noise on the berm
     crest (+-0.02) and lateral jitter (fixed-seed makeRng at build time is fine). MeshStandard
     Material, snow albedo, vertexColors: ruts slightly darker/bluer (#dfe6ee), berms white.
     receiveShadow true, castShadow false. Visible from tf >= 496 (covers S15 516-525, S16, S17).
   - **Lit ribbon**: two flat additive ribbons along the path at y +0.05/-0.06, widths ~0.22 (core)
     and ~0.8 (glow, alpha *0.3); ShaderMaterial with attributes aS (arc fraction), aSide (-1..1);
     uniform uShare; alpha = (1 - smoothstep(uShare-0.03, uShare+0.03, aS)) * crossFall(aSide);
     core colour warm white over-driven (1,0.82,0.6)*2.2 so bloom makes the halo of the original.
   - **Bulbs**: Points every ~0.45 m, y +0.06; per-point aS; alpha = lit(aS) * twinkle; point size
     0.05 m via uFocal/-mv.z; round soft sprite, additive warm (1,0.8,0.55)*2.5.
   - **Glitter**: ~700 Points, s uniform, lateral gaussian sigma 0.3 clamped +-0.8, y 0.02-0.15;
     alpha = lit(aS) * (0.35+0.65*max(0,sin(t*3+phase))^3); sizes 0.02-0.05 (8% at 0.09); white
     warm *1.8 additive. All pure functions of t through uniforms uShare/uTime.
   - **Map labels**: the eight names, thin pale-gold sans (Montserrat 600, #f6e7c6 - sampled stroke
     (255,238,210)). For each: ray from the S17 camera through the box centre pixel; place a
     camera-facing plane at y = 0.30 on that ray (projects exactly on the box centre); size
     worldH = boxH*depth/1719, worldW = boxW*depth/1719 (depth = view-space distance of the point);
     crop the canvas ink bbox to the plane so ink fills it. Opacity: 0 before `from`, ramp to 1 by
     `to` (4-5 frames), ramp to 0 over 628-634. castShadow false, depthWrite false, toneMapped false.
2. **src/greeting.js** (new): overlay scene + ortho pixel camera (left 0, right 720, top 0, bottom
   1280). line1 "Happy Holidays!" in Kaushan Script, line2 "New year. New peaks." in Montserrat 700
   green (#2e7d64; sampled (62,113,96)); line1 colour lerp purple #893362 (at 636-639) to crimson
   #90003f by ~648. Both fade in 636-642, stay to the end. Size each plane from the cropped canvas
   ink bbox so the ink lands on the map.json boxes (within 10 px). Rendered AFTER film.compose() in
   seek with renderer.autoClear=false (sharp over the blurred map).
3. **src/film.js**: add defocus targets d1a/d1b (W>>2,H>>2); in compose() after the bloom chain:
   blur(accum->d1a, step 2,0), (d1a->d1b, 0,2), (d1b->d1a, 2,0), (d1a->d1b, 0,2); COMP_FRAG gets
   tBlur + uBlur: c = mix(texture(tScene), texture(tBlur), uBlur) BEFORE adding bloom. seek() in
   main.js sets uBlur = mod.blur ? mod.blur(tf0) : 0.
4. **src/shots/s17.js**: add `blur: track([[633, 0], [639, 1]])` (track clamps past the last key).
5. **Tree lights**: src/models/tree.js - treeGeometry(variant, lightsOut): the "light" spheres at
   t.r*1.05-1.1 and size 0.02-0.028 when lightsOut (cache key includes it); the snowy look's light
   material is already warm over-driven MeshBasic (2.4,1.7,0.95). main.js decorGroup: pass
   lightsOut = (e.d.look === "lit"), add a "lit" look (same mats as snowy). s16.js + s17.js decor
   trees get look: "lit".
6. **main.js**: import makeTrail/makeOverlay; scene.add both groups; applyShot: trail.update(tf0, t),
   overlay opacity/colour from t; after film.compose(): renderer.setRenderTarget(null),
   autoClear=false, render(overlayScene, overlayCam), restore autoClear.
7. Verify: `compare S16` + `compare S17` sheets looked at (groove visible 526-554 unlit; lights run
   down 558-600; labels in place; blur 633-639; greeting sharp 636+); `still f560 f600 f650 --samples
   24`; texts within 10 px of the map.json label boxes (eval-project the label meshes); full
   `check` - no line that passed at the session-57 baseline fails (colour 12.2 is the only fail).

## The lit-label recipe (T14/T14b - keep it)
A label reads only if (a) its glyph TEXTURE is white so applyGlow's lit colour (MeshBasic, over-driven
above 1) can bloom, never a coloured texture; (b) the surface behind the word is clearly darker than
the glowing glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo
from geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight stays
at 0.05.

## Measured numbers
- Session-57 baseline (out/check-t16-base.log): contract/cuts/repeat/place/size/horizon/ground/side/
  slope/steady/boots/labels/glow/texts/player/own-work/errors PASS; colour FAIL 12.2 (limit 10,
  worst f134 24.2). By-shot: S16 colour 11.2 structure 0.32 place 1.7; S17 11.0 / 0.30 / 1.4.
- S16 solved cameras (typed): 534 pos [-0.24,6.63,27.64] look [-0.24,3.07,23.6]; 540 pos
  [-0.24,8.97,27.41] look [-0.24,4.55,23.6]; 546 pos [-0.04,13.66,47.69] look [-0.04,8.65,23.6].
  526/531 unchanged. keys.json S16 boxes: 531 banner2027 [0,589,720,762], 534 [119,934,594,1024],
  540 [234,1082,461,1133], 546 [282,1097,405,1124], 554 [302,1069,385,1091].
- Banner2027 cloth world width 1.88 m, centre y ~1.36. S17 camera focal 1719 px.
- Sampled colours: map label stroke (255,238,210); lit trail (235,217,195)-(255,238,210) warm white;
  greeting line1 (137,51,98) at 639 -> (144,0,63) at 645+; line2 (62,113,96).

## Rubric scores
Not reviewed (T16 is a scene-content task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The labels gate** (tools/film.mjs `letters`): local horizontal high-pass contrast of lit glyphs
  vs background in the weaker half, >= x0.5; letters must not stay dark when info() glows.
- **The steady gate**: TURNS reads board+body matrixWorld; 180-deg turn about the board upright = 0.
- **The ground gate**: onSnow(f) = f < 501 && not in a jump window (+-2); low within [-0.1,+0.02],
  tilt <= 7; >=97% of 242.
- **The slope/side/size gates**: as before (size 90% of 370 boxes within x0.75-x1.33).
- Dense typing rule, glow recipes, fit notes, board Euler order YXZ, boardOff root-local, tracks keyed
  in FRAMES, track() monotone-clamped Hermite, applyShot resets every pose channel: unchanged from
  session 55 (git history of this file).
- **Node-side canvas stub** for importing src/models (fit-t16-cam.mjs pattern): the 2d stub needs
  measureText/fillText/fillRect/beginPath/moveTo/lineTo/stroke/save/restore/translate/rotate/
  createRadialGradient/createLinearGradient (props.js haloTexture needs the gradients).
- Camera solves for S16: scripts/fit-t16-cam.mjs (banner box exact + in-frame objects; per-pitch
  (h,dz,ly) descent with constructed seeds). Re-run it if the cameras move.

## Gotchas (carry forward every one that still applies)
- **A label's glyph texture must be WHITE**; withLabel halo needs geometry.boundingBox; uniform halo
  sprite faint 0.1; label PointLight 0.05; MeshStandard labels need emissive.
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
  camera; lean + tips toward -x. No elbow/ankle/knee.
- Props with tracks starting mid-shot are CLAMPED parked at key 1. keys.json box names can be wrong
  (S09/S10 "bell" at 327/333 are wreath balls).
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN
  camera (S16->S17 must stay continuous); the S15 banner is clipped full-width at 498/501/522/525.
- Stale stills lie; compare panels are HALF the sheet width; size/horizon gates sample ONLY keys.json
  key frames; `still` only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN.
- The edit tool is atomic: one non-matching oldText applies NOTHING.
- `tools/film.mjs eval "<js>"` - a bare `const` at top level is a SyntaxError: wrap in an IIFE. The
  rider's board is `window.__film.objects.board`; the camera is `window.__film.camera`.
- HEAD notes: goggle visor in FRONT of the face opacity ~0.16 depthWrite false; T11 inner groups
  0.72/0.83; T12 bell sunk in a snow heap (track y 0.30); T13 house roof snow on UPPER slope, banner
  digits gold MeshStandard; T05b golds warm because metalness <= 0.4.
- **S16->S17 the camera must be continuous** (the track ends exactly on the S17 rest camera).
- The compressed course (~13.5 m vs the original's ~30 m) means map-scale object spreads differ from
  the original's at non-map cameras; only the keyed boxes are gated.

## Known problems / blockers
- **T05c (the only failing check line)**: colour mean 12.2 vs limit 10, worst f134 24.2 - owned by
  T19/T20/T21. Do not attempt colour-only fixes.
- Camera framing residuals seen on label sheets: f333 wreath clips at the frame edge (T20); f459 the
  rider's arm covers the house sign (T21). banner2027 on the map reads a 154x10 px sliver vs the
  original's readable 83x22 (gate passes x0.92) - tilting the cloth would move the S15 boxes, T21.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller; S02
  long rider shadow missing (T19); S15 522-525 carved rut = T16's groove (built this session's
  trailPath.js + next session's groove geometry).
- T10c/T10 residuals accepted: see tasks.md notes (S04 wobble, S02 deck-on read, boot sole pads,
  S08 stocking near-black, S12 tree band, S15 side-on hop at 498-501).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).
- Seen on sheets: no trail lights/labels/greeting in S17 until T16 finishes; S16 526 object row vs
  groove; S12 near-foreground beanie at 420; inter-key nose swaps invisible at scale - accepted.