# Handoff

## Current state (session 266 end)

**T42 is still PARTIAL.** Baseline at session start was 67/67 (out/check-t42-s266-base.log,
S12 colour 4.1 - the limit is 4, so the colour is NOT yet done). This session added band LOOK
fixes and found the stray-wedge bug; NOTHING was re-checked with `check` at the end (context ran
out) - run it first next session.

What s266 did, in order:

1. Baseline check 67/67 (out/check-t42-s266-base.log).
2. Band look calibration levers from s265's handoff: (a) crumb lump amplitude 1.8 -> 4.5 in the
   main.js crumb block (the bright lumps saturate into a white crumbly line). Isolation renders
   (out/s266-iso-B/C.png) proved the soft dark groove is PURELY the vertex-colour factor columns;
   the original's extra width above the line (193->113 over 32 px) and its dark lower side are
   SCENE SHADOW in the original - T21/T47 territory, not chased. Column ORDER kept (mirror lever
   CLOSED: original reads dark-then-bright top-to-bottom like the current order).
3. THE WEDGE/STICK BUG at f400-411 (a ~60 px straight bright line, later a dark wedge, next to
   the board right side). Diagnosis chain (all via out/ evals): NOT rider/fx/trail/band-hidden
   (those hide tests were INVALID - applyShot re-shows managed meshes every frame; use
   material.colorWrite=false or shader patches to test); raycast said a band row near the hill
   camera's vanishing region is mapped by the homography to a FAR garbage scene place
   (measured (-27,-130) at 402) that the u,v window [-170,890]x[-20,1400] and the 160 m cap both
   pass. Fixes now in src/hillview.js updateTrackBand + src/main.js:
   - aEnd per-frame end fade: attribute aEnd (DynamicDrawUsage), written by updateTrackBand as
     clamp((bandEnd - len)/0.25, 0, 1); shader mixes the vertex colour back out toward plain snow
     (diffuseColor.rgb / max(vColor.rgb, 0.05) - NOTE r187 vColor is vec4) and scales the crumb by
     it; also flat-up NORMALS added to the band geometry (without a normal attribute the band lit
     with zero normals).
   - hidden rows collapsed onto the NEXT visible row's (x,y,z) (two passes; tail rows after the
     last visible row filled from the last visible place) so no vertical fin/sliver quads remain.
   - near clip ds >= 0.25 in the scene camera.
   - continuity kill: a visible vertex more than 20 m (squared 400) from the previous visible
     vertex in vertex order is hidden. THRESHOLD 4 (2 m) killed the 402 wedge AND the whole 435
     line; threshold 400 keeps the 435 line but the 402 wedge STILL SHOWS (the measured 130 m jump
     should pass 400 - the row's position under the collapse passes must differ from the measured
     one). UNRESOLVED - see Next step.
4. Done-when frames looked at (composites out/dwNNN.jpg, original left + remake right): 396 (powder
   cloud present, matches), 402 (clean after fixes except the wedge; powder + blue shade present),
   408 (powder + shade present; rider sits slightly right of the original's, beanie behind him -
   place gate is 0.7% so accepted), 435 (track line right of the house present with threshold 400;
   rider behind the house correct). NOT looked at yet: 411 417 423 429 432 438 447 454.
5. Still renders used samples 8. out/s266-*.png are the calibration crops.

## Next step (exact)

1. RUN `node tools/film.mjs check > out/check-t42-s267.log 2>&1; tail -3` FIRST (67/67 expected;
   the band changes could move gates).
2. SETTLE THE WEDGE: in-page (eval) at 402 print, for rows 1370-1378, each column's (x,y,z,aEnd)
   with the CURRENT threshold 400 in place; find why the jump kill does not fire (compare vertex
   order: the kill compares consecutive VERTEX indices i-1 (row r col c+1 etc) - the garbage may
   enter via a column step, not a row step). Likely correct rule: per ROW compute the median of
   its 12 visible scene places, and hide a row whose median jumps > 5 m from the previous row's
   median; or kill rows whose scene place is > 30 m from the previous visible row's place in the
   SAME column. Then verify 402 clean AND 435 line present (stills f402 f435, crops
   out/s266-402-thr20.png / -435-thr20.png are the current compare targets).
3. THE TWELVE DONE-WHEN FRAMES f396 f402 f408 f411 f417 f423 f429 f432 f435 f438 f447 f454:
   composites out/dwNNN.jpg exist for 396-438 (stills predate the wedge fix for 411+ - re-render
   after step 2). Look at the rest large: track winds from the gate past every present and ends
   under his board; powder + blue shade at the beanie (396-408 done); BEHIND the house at
   432-438 (head over left roof half, chimney in front); no line behind the board (the wedge!);
   snow close to the house walls at 444-463 (grey slab = T47's, not this task's).
4. `strip S12` (even, nothing jumps).
5. S12 snow solver: zero S12's `data` in src/snow-field.js to factors 1 (backup in out/), run
   scripts/solve-snow.mjs (~52 s), then FULL check (timeout 300, foreground). S12 colour must be
   <= 4 (was 4.1; the solver re-run is the intended closer).
6. Then tick T42.

## Verification state

- out/check-t42-s266-base.log = s266 start, 67/67, S12 colour 4.1.
- out/check-t42-wip.log = s265 end 67/67. out/check-t42-base.log = s264 baseline.
- Composites: out/dw396/402/408/435.jpg looked at; dw411/417/423/429/432/438/447/454 exist but
  are STALE (pre-wedge-fix stills) - regenerate.
- Crops: out/s266-435-thr20.png (line present), out/s266-402-thr20.png (wedge present),
  out/s266-435-nocont.png (line with continuity off), out/s266-iso-B/C.png (isolation).

## Carry-forward gotchas (still apply)

- **T42 crumb block: fa/fc RELATIVE to the centreline (aCen attribute). GLSL `hill` is vec2 (z is
  .y). r187 vColor is vec4. The band mesh is found in-page by material.polygonOffset === true &&
  side === 2. eval's seek is window.__film.seek. TRACK_END (main.js) = task table minus 0.05;
  curve L = 25.002; band = parameter [0, end]. HIDE TESTS: applyShot re-shows managed meshes
  (band visible, rings, rider parts) every frame - test by material.colorWrite=false or shader
  patch, never by .visible (it is reset on the next seek). Raycast face.a/b/c ARE vertex ids
  (do not index the index buffer with them).**
- **T42 wedge (open): see Next step 2. Threshold 400 in the continuity kill; 4 killed the 435
  line too. The wedge is a homography-garbage row (far place passing the window + 160 m cap).**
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

- out/check-t42-s266-base.log (67/67, s266 start), out/check-t42-wip.log (67/67, s265),
  out/check-t42-base.log (67/67, s264), out/solver-s263.log, out/snow-field-backup-s263.js.
- out/dw396.jpg dw402.jpg dw408.jpg dw435.jpg (looked at), dw411/417/423/429/432/438/447/454.jpg
  (STALE - re-render after the wedge fix); out/s266-435-thr20.png, out/s266-402-thr20.png,
  out/s266-435-nocont.png, out/s266-iso-B.png, out/s266-iso-C.png, out/s266-win4x.png.
- out/t42-curve-probe.mjs (node) - curve/rider-projection probe.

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
- s266: band mirror lever CLOSED (order kept); band groove softness = scene shadow, T21/T47;
  .visible hide tests INVALID (applyShot re-shows); raycast face.a/b/c are vertex ids.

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
  closed + T47 opened; s264 = T42 recon; s265 = T42 pieces in; s266 = T42 band look + wedge
  investigation.