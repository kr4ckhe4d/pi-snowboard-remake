# Handoff

## Current state (session 265 end)

**T42 is PARTIAL: all seven pieces are implemented and the full check passes 67/67 with them in
(out/check-t42-wip.log, commit d8f0b2a).** What is left is the LOOK calibration of the band, the
twelve done-when frames, `strip S12` and the S12 snow solver. After T42: T47 (grey contact-ring
slab), T19/T20 tree polish, T21, T44-T46, and finally T22.

What s265 did, in order:

1. Baseline was already 67/67 (out/check-t42-base.log, s264). Decoded the task's track length
   table: it is the RIDER'S OWN arc-length position on the curve (out/t42-curve-probe.mjs - rider
   scene pos -> hill via the inverse of forestMatrix WITH the /.z divide -> nearest point of the
   66-spot Catmull-Rom curve; curve length L = 25.002; the table matches his projection within
   ~0.1 at every table frame). So the band spans curve parameter [0, TRACK_END(f) - 0.05].
2. ENDLESS LINE fixed in src/scene.js: the contact distance is now
   `length(vec3(dTow, dAway, dCross))` with dAway = max(-dot(w,toCam),0)/0.05 (task's three
   parts). No gate regressed (67/67).
3. HIS WAY keys typed in src/shots/s12.js: pos 393/399/405/414 old + 417/420/423/429/432/435(new
   -2.01 0 -21.84)/438/441/447/449 new + 426/444/450/454 kept; riderScale and boardScale the same
   new track (1 to 420, 426 0.85, 429 1.021, 432 1.061, 435 1.037, 438 0.994, 441 0.875, 444 0.85,
   454 0.85). fx.spray REMOVED (the powder replaces it).
4. TRACK: src/hillview.js got TRACK_SPOTS/TRACK_COLS/TRACK_KIND_AT/TRACK_FAC/TRACK_CRUMB,
   buildTrackData() (rows every 0.015, 12 columns, + = left of the way down = (dz,-dx), kind rows
   mixed evenly, vertex colour q / q^1.04 / q^0.86, crumb strength, tangent, centreline `cen`) and
   updateTrackBand(mesh, data, f, camera, bandEnd) (per frame: inverse of forestMatrix, hill
   camera picture window [-170,890]x[-20,1400], depth > 0.05, scene depth <= 160, else y -50;
   visible rows y 0.012). src/main.js builds the band mesh after the lips block: clone of the
   ground material WITHOUT map/normalMap, vertexColors, polygonOffset -2/-4, DoubleSide,
   receiveShadow, frustumCulled false; onBeforeCompile wraps the ground's and injects the crumb
   block after #include <color_fragment> (attributes aTan/aStr/aCen); TRACK_END track = the task's
   table, used minus 0.05; updated in the hillView branch of applyShot, hidden in the else.
5. POWDER in src/effects.js: spray and sprayGrain pools 900/600 -> 4000 each; new branch in
   update() gated mod.hillView && tf in [387,422]: 1500 puffs + 1200 + 180 grains, emission f388
   -405 at the task's spot track, direction 20deg from +x towards -z +-30, dist (0.02+0.22 r^1.4)
   eased 1-(1-u)^1.8 (grains x1.5), parabola 0.04-0.27 x (0.4+0.6 D/0.24), fade in 0.08 / out
   from 0.72; every particle's hill place through the inverse forestMatrix + hillBasis + the
   rule's factor s = (F1/depthH)*(dsScene/F2); spray pool uColor flipped to #fff0ec while the
   powder runs (pure function of t). clamp01 added next to smooth01.
6. BLUE SHADE: scene.js forest block gained the oval (pq from hill coords, smoothstep 0.45-1.25,
   x (0.36 0.43 0.62)) times the new uniform uPowderShade; snowFx.powderShade handle; main.js
   writes POWDER_SHADE = trackLinear([[389,0],[395,1],[405,1],[412,0.3],[422,0]]) in the hillView
   branch, 0 otherwise. NOTE the GLSL: `hill` is a vec2 - its z component is hill.y.
7. HOUSE ring footprint: in the lips block rx/rz/cx/cz became let and the house overrides
   cx 0, cz 0.005, rx 0.28, rz 0.24 (walls x -0.28..0.28, z -0.235..0.245 of the model).
8. Verified: stills f426/f435 clean (no console errors); the band winds past the presents and
   ends under the board; the rider passes behind the house at 435 (compare out/t42-435-side.png:
   his place matches the original's). Crumb bug found and fixed (see decisions s265): fa/fc must
   be RELATIVE to the centreline (aCen); with absolute hill coords the mask died at zero. After
   the fix the crumbs show as a faint crumbly line (out/t42-435-bandfix.png). Full check 67/67.

## Next step (exact): finish T42

1. **CALIBRATE THE BAND LOOK** (src/main.js crumb block + hillview TRACK use): the original's
   ridge (reference/frames/435.jpg, crop out/t42-435-orig4x.png) is a THIN (4-8 px) WHITE crumbly
   line with dark crumb sides; mine (out/t42-435-bandfix.png) is a soft dark groove ~12 px with a
   faint dashed crumb line below it. Levers, in order: (a) crumb amplitude - c is now
   clamp(1.8 lump + 0.6 grain, -1.5, 1.5); the original's lump contrast is ~25-35%, try lump x2.5
   and see; (b) the dark groove is too wide/soft - the task's factor rows are fixed, but the
   column ORDER (+ = left of the way down) may be mirrored: try perp = (-dz, +dx) in buildTrackData
   and compare which side the original's dark edge falls on at 435/444 (it is on the camera side
   there); (c) the white top: q>1 columns are only 1.02-1.14 - if the ridge still reads dark, the
   missing piece is the ridge's raised shape; do NOT add geometry (the task says painted) - instead
   let the crumb lumps carry the white (they are the "sparse bright lumps").
   Compare with `compare S12` and stills f402 f417 f429 f435 f447 (crops at 4x NEAREST).
2. **THE TWELVE DONE-WHEN FRAMES** f396 f402 f408 f411 f417 f423 f429 f432 f435 f438 f447 f454:
   stills at --samples 8..16 + PIL composite original (0,0) + still (720,0) -> out/dwNNN.jpg,
   looked at large. Check: the track winds from the gate past every present and ends under his
   board; the powder cloud + blue shade at the beanie (f396-408 - NEVER LOOKED AT YET); he passes
   BEHIND the house (head over the left roof half, chimney in front, f432-438); no line behind the
   board; the snow lies close to the house's walls (f444-463, the T47 grey pit should be smaller
   now - if a grey slab still shows, that is T47's).
3. **strip S12** (even, nothing jumps or pops).
4. **S12 snow solver**: zero S12's `data` in src/snow-field.js to factors 1 (backup in out/),
   run scripts/solve-snow.mjs (~52 s, three rounds), then FULL check (timeout 300, foreground).
5. Done-when of the task: S12 colour <= 4 and the twelve frames above looked at. Then tick T42.

## Verification state

- out/check-t42-wip.log = s265 end: 67/67 PASS with ALL T42 changes in (contact shade, keys, band,
  powder, blue shade, house ring). out/check-t42-base.log = s264 baseline, same numbers.
- out/t42-435-side.png (original vs remake f435), out/t42-435-ridge.png / -orig4x.png /
  -band4x.png / -band6x.png / -bandfix.png (band crops), out/t42-curve-probe.mjs (node).

## Carry-forward gotchas (still apply)

- **T42 crumb block: fa/fc RELATIVE to the centreline (aCen attribute); absolute hill dot products
  kill the mask. GLSL `hill` is vec2 (z is .y). The band mesh is found in-page by
  material.polygonOffset === true && side === 2. eval's seek is window.__film.seek (not global).
  TRACK_END (main.js) = task table, used minus 0.05; curve L = 25.002; band = parameter [0, end].**
- **T41: shade edge = table edge - 1.6 with multiplier (0.32 0.42 0.58); ray-missing presents clamp
  at 160 m, off-picture ones wait; crouch 454 = 0.78; behind x0.4/x0.3 at 414/426 accepted. Do not
  "fix" the homography (exact), the /.z normalisation, or the Matrix3 row-major set() (no transpose
  - elements are column-major when reading). s = hz + 0.24*(hx+2); domes ignore the rule's p.y and
  stand on y 0 (posY = -0.3*scaleY, push 1.35x horizontal); hill trees cast no shadow; trees cull
  u < -500 or u > 1220; FULL_TREES = the four keys "258,26" "325,22" "413,20" "582,6" and it
  MATCHES.**
- **T41 wiring: scene.js forest uniforms + shade GLSL after the T15n block; main.js hill block +
  hillScale in the scale/cloth/reset loops + tr(sunShadow) + window.__hill; background.js groups
  HILL_TREES by (look, full, k%2) with GROUP-LOCAL instance indices (quaternion still global k);
  s12.js hillView + 399/450/454 cam keys (task's numbers - do not move) + sunShadow track.**
- **T47: the ring (`lips`) is shared by every shot; its geometry bakes the foot centre; lp.scale =
  thing scale * min(1,10/d); vertex colour ringBright 0.12 inner -> 1 outer; normals keep 30%
  horizontal. The HOUSE override (cx 0, cz 0.005, rx 0.28, rz 0.24) is s265's - if the sits/touch/
  alike gates move, revert JUST the override. Change nothing else there without those gates.**
- **T40: the banner cloth's position.y is written EVERY frame by the scale loop; the end-of-applyShot
  reset loop skips scen AND hill names - keep it.**
- **T43 stay drift: `stay` reads 1 miss (S16 at 537, cap 2); S12 is left out of `stay`. NEVER put
  static tall decor back into a BG shot.**
- **T39: place values must be functions/tracks; map block ORDER: extras copy position AFTER the lean
  shift, digit colour AFTER applyGlow(t). f530 right gate post just outside the frame edge:
  ACCEPTED.**
- **T38: per-shot state lives on the wrapper `e`, never on the entry object `d`.**
- **T37: the fragment's drawn pixel comes from vClip/w; only the glint's world point goes through
  uLensPV. bandSlope's difference quotient is in NOISE CELLS (divide by 0.24).**
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out.
  One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material;
  toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN. The T41 "sun" look #808462 is olive - the task's measured table; if a tree gate calls it
  red-brown, adjust the look, not the gate.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; the contact line's five underside points use
  local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027,
  488,496]]; frames 141/378 have no keys boxes; 526 only banner2027; sheets reference/shots/Sxx.jpg
  (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg; reference/frames/NNN.jpg ZERO-PADDED.
  keys.json f399 horizon 0.15. keys.json far boxes (the `behind` gate) live under each key frame's
  `far`: S12 bell 393-414, bauble 399-414, banner2026 393/399/414/426, gift 405/414, snowman
  414/426/450, stocking 426/444/450; 435/454 empty, 420 missing.
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath
  323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick UNLIT frames.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are
  CLOSE-look gate loads. The map look is used ONLY by the map trees; S01-S15 never read it. T41 adds
  the "sun" look for the hill's right trees (S12 only); applyTreeShot does NOT scale "sun".
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM saturated
  pair.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner
  radius from the thing's outline AT LOAD; uv = world xz/800. Rings carry a CLONE of the ground
  material + a vertex-colour dark line - keep the clone's onBeforeCompile. uShadeCol is a SHARED
  handle written by setShade(id,col). MOUNDs (T37) work the same way. THE ALIKE GATE IS THE
  CONTRACT for thing albedos; change ONE thing albedo at a time.
- Vertex colours multiply into EVERY look's albedo - compensate per look. ExtrudeGeometry UVs are
  world x/y. The `touch` gate has TWO clauses; do not "fix" touch by touching tree or rider code.
- T18g specifics (all verified, do not reopen): JOINED probe inks head RED / body BLUE; `furn`
  stays in the torso-reparent list; strip() z = surf(q)+off; the lathe is 24-segment faceted - keep
  ribbon offsets >= 0.003; the neck tube rows order is load-bearing.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0; boot straps share C.strap at
  roughness 0.55, cords at 0.7. Any color filter on jacket furniture must use the RENDERED hex.
- Skin gate SPOTS are offsets from the T anchor in head-box fractions. In S02 the hood renders the
  jacket's tone by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the
  map - a change there moves S01/S02/S15/S16/S17 at once.
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; `fillT: 0` kills the fill. Materials with userData.nofill are skipped
  (line 69). shadeFill is IDEMPOTENT.
- GEO_CACHE in tree.js is keyed variant|lightsOut (and map|b) - geometry edits need a reload.
- T40: the S06 gate's foot pixel is at or above the horizon in the original; the fy0 deviation in
  scenery.js is the fix - do not revert it.

## The solver - scripts/solve-snow.mjs (runs ~52 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. T42 ends with another run for S12's cells (zero
S12's field to factors 1 first, backup in out/). Last run: s263, S12 cells 2.92
(out/solver-s263.log).

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t42-wip.log (67/67, s265), out/check-t42-base.log (67/67, s264),
  out/check-t41-r4.log, out/solver-s263.log, out/snow-field-backup-s263.js.
- out/t42-435-side.png, out/t42-435-ridge.png, out/t42-435-orig4x.png, out/t42-435-band4x.png,
  out/t42-435-band6x.png, out/t42-435-bandfix.png - band calibration crops.
- out/t42-curve-probe.mjs (node) - curve/rider-projection probe; out/dwNNN.jpg - older done-when
  composites (nine T41 frames); shots/strip/S12.jpg (stale, pre-T42).
- out/crop435-line.png, out/crop444-housebase*.png, out/crop459-housebase*.png - older residuals.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify;
  seek = window.__film.seek).
- In-page: `window.__film.objects`, `window.__film.rings`, `window.__film.info()`,
  `window.__dbg = { decorCache, bgCache, scene, camera, THREE }`, `window.__hill` (projectHill,
  rulePlace, forestMatrix, HILL_PRESENTS), `window.__trail`, `window.__fx`. NEVER JSON.stringify
  scene/camera (circular).
- Pixel sampling inside one eval: `document.querySelector('canvas').getContext('webgl2')` then
  `gl.readPixels(x, H-1-y, 1, 1, ...)` right after `await window.__film.seek(t,{samples:1})` (same
  task, before composite). Patch a shader block in-page with `mat.onBeforeCompile = sh => { orig(sh);
  sh.fragmentShader = ...replace(...) }; mat.needsUpdate = true;` (verified). To pin a uniform:
  `Object.defineProperty(handle,'value',{configurable:true,get:...,set:...})`.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules/three - out/*.mjs tests can import src modules.
- Side-by-side composites: PIL paste original (0,0) + still (720,0) into out/dwNNN.jpg.

## Failed / closed levers (do not retry blind)

- T18e rim point sprites: CLOSED. T38 map tree picture width: CLOSED. T38 fringe droop: CLOSED.
  T37 glints: CLOSED.
- T35 backdrop: greener SPRIG_COLS + fir lift REVERTED; plump cushion REVERTED.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split.
- A STATIC S12 dome; the camera-hung turn track WAS the answer (T18h) - T41 replaced the S12 hill
  wholesale.
- T34: do not chase S08/S01 per-shot colour with more solver rounds (s238).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside the remake's frame edge: ACCEPTED (s253). T43 stay 0->1 drift:
  accepted.
- T40: the per-frame world place TRACK floats the gate's post - CLOSED; ~4 px cloth-y residual +
  f165 sliver ACCEPTED.
- s262: the task's literal shade edge + (0.17 0.28 0.42) on flat snow: CLOSED (calibrated).
- s262: waiting for ray-missing presents: CLOSED (160 m clamp).
- s263: the thin dark line's cause was the contact shade's missing away-part (FIXED in s265, 67/67);
  the grey slab at the house foot IS the ring (T47, the house footprint override is in but NOT yet
  looked at); the unlit ribbon text is the model's colour.
- s265: the crumb mask with ABSOLUTE hill coords: CLOSED (aCen relative coords in).

## Blocked / not to re-prove (carry forward)

- S12 banner2026 size x0.4/x0.3 at 414/426: ACCEPTED residual of `behind`. Do not chase.
- S12 f454 soft-shadow fields and the wide soft mid band at 426: T42/T21 territory. Do not
  pre-chase.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; s210-s241 in decisions.md; s242 = T37 recon; s246 = T37 closed; s250 =
  T38; s252/s253 = T39; s254 = T43; s256 = T40; s257/s258 = T18e; s259-s262 = T41; s263 = T41
  closed + T47 opened; s264 = T42 recon; s265 = T42 pieces in.