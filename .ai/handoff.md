# Handoff

## Current state (session 267, mid)

**T42 is still PARTIAL.** Baseline check 67/67 (out/check-t42-s267.log), S12 colour 4.8 (limit 4;
gate limit 10 so it passes, but T42's own target is <= 4 - the solver re-run is the closer).

Session 267 progress so far:

1. Baseline check run: 67/67 (out/check-t42-s267.log). S12 colour 4.8 (was 4.1 at s266 start -
   the s266 band changes may have added ~0.7; the solver re-run at the end owns this).
2. FPS is 30, NOT 24: f402 = t 13.4. (The s266 handoff's eval examples used 24 - wrong.)
3. WEDGE DIAGNOSED (the s266 open item). In-page probe at f402 (out/t42-wedge-probe.js / -probe2.js):
   rows 0..1375 visible and sane (first/last column x 0.3..1.5, z -2.8..0.3, aEnd 1 -> 0.02 at the
   end), then rows 1376..1666 ALL at (-27, -129.7) - 132 m away, the homography garbage.
   The continuity kill (threshold 400 = 20 m) does NOT fire because it compares consecutive
   VERTEX indices: within row 1376 the 12 columns are all at the SAME garbage point (distance 0),
   and the row-to-row step is also ~0 (every garbage row lands on the same point - the homography
   is singular there). So the chain never jumps > 20 m in vertex order. The kill needs to compare
   ROWS, not vertices (see Next step 2 for the rule to implement).
   NOTE: the probe found the band mesh by material.polygonOffset === true && side === 2 (one mesh).
   eval seek t = frame/30.

## Next step (exact)

1. IMPLEMENT THE ROW-BASED CONTINUITY KILL in src/hillview.js updateTrackBand, replacing the
   vertex-based one (keep the collapse passes):
   - First, per ROW r (0..rows), compute the row's place = the position of its FIRST visible
     column (or the median of its visible columns), and aEnd-row validity.
   - Walk rows in order; keep a "last good place". A row is killed if its place is > 5 m (squared
     25) from the last good row's place, OR if the row has no visible columns but the previous
     row was visible and the next visible row after it is > 5 m away... (simplest: kill any row
     whose place jumps > 5 m from the previous row's place; a run of garbage rows all at the same
     point will have their FIRST row killed by the jump from the last good row, and subsequent
     garbage rows compare against the (unchanged) last good row - also killed. Keep the
     last-good-place unchanged when a row is killed.)
   - Also kill a row whose place is > 30 m from the previous VISIBLE row's place in the SAME
     column (belt and braces).
   - The 435 line must stay: at f435 the track's last visible row is near the house; its place is
     ~2 m from the previous row's - well under 5 m. Verify with stills f402 (wedge gone) and f435
     (line present).
2. Re-render the twelve done-when stills f396 f402 f408 f411 f417 f423 f429 f432 f435 f438 f447
   f454 (samples 8) and build the composites (PIL: original (0,0) + still (720,0) -> out/dwNNN.jpg).
   396/402/408/435 were looked at at s266 (pre-fix); look at ALL twelve again after the fix.
   Criteria: track winds from the gate past every present and ends under his board; powder + blue
   shade at the beanie (396-408); BEHIND the house at 432-438 (head over left roof half, chimney
   in front); NO line behind the board (the wedge); snow close to the house walls at 444-463.
3. `strip S12` (even, nothing jumps).
4. S12 snow solver: zero S12's `data` in src/snow-field.js to factors 1 (backup in out/), run
   scripts/solve-snow.mjs (~52 s), then FULL check (timeout 300, foreground). S12 colour must be
   <= 4.
5. Then tick T42 in .ai/tasks.md and commit.

## Verification state

- out/check-t42-s267.log = s267 baseline, 67/67, S12 colour 4.8.
- out/check-t42-s266-base.log (67/67, S12 4.1), out/check-t42-wip.log (67/67), out/check-t42-base.log.
- Probes: out/t42-wedge-probe.js, out/t42-wedge-probe2.js (the row scan; run with
  `node tools/film.mjs eval "$(cat out/t42-wedge-probe.js)" --t 13.4`).
- Composites out/dw396/402/408/435.jpg looked at (s266, pre-wedge-fix); dw411/417/423/429/432/438/
  447/454.jpg STALE.
- Crops: out/s266-435-thr20.png (line present), out/s266-402-thr20.png (wedge present),
  out/s266-435-nocont.png, out/s266-iso-B/C.png.

## Carry-forward gotchas (still apply)

- **T42 crumb block: fa/fc RELATIVE to the centreline (aCen attribute). GLSL `hill` is vec2 (z is
  .y). r187 vColor is vec4. The band mesh is found in-page by material.polygonOffset === true &&
  side === 2. eval's seek is window.__film.seek. FPS = 30 (t = frame/30). TRACK_END (main.js) =
  task table minus 0.05; curve L = 25.002; band = parameter [0, end]. HIDE TESTS: applyShot re-
  shows managed meshes every frame - test by material.colorWrite=false or shader patches, never by
  .visible. Raycast face.a/b/c ARE vertex ids.**
- **T42 wedge (OPEN - the row kill is the fix, see Next step 2): rows 1376+ at f402 all land on
  (-27,-129.7); the vertex-order continuity kill cannot see it (all garbage rows share one point).
  Threshold 4 (2 m) vertex-kill killed the 435 line too - do not revive it.**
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
- **T40: the banner cloth's position.y is written EVERY frame by the scale loop; the end-of-
  applyShot reset loop skips scen AND hill names - keep it.**
- **T43 stay drift: `stay` reads 1 miss (S16 at 537, cap 2); S12 is left out of `stay`. NEVER put
  static tall decor back into a BG shot.**
- **T39: place values must be functions/tracks; map block ORDER: extras copy position AFTER the
  lean shift, digit colour AFTER applyGlow(t). f530 right gate post just outside the frame edge:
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

- out/check-t42-s267.log (67/67, s267 start, S12 4.8), out/check-t42-s266-base.log,
  out/check-t42-wip.log, out/check-t42-base.log, out/solver-s263.log,
  out/snow-field-backup-s263.js.
- out/t42-wedge-probe.js / out/t42-wedge-probe2.js (band row scans at f402).
- out/dw396.jpg dw402.jpg dw408.jpg dw435.jpg (looked at, s266); dw411/417/423/429/432/438/447/
  454.jpg (STALE - re-render).
- out/s266-435-thr20.png, out/s266-402-thr20.png, out/s266-435-nocont.png, out/s266-iso-B.png,
  out/s266-iso-C.png, out/s266-win4x.png.
- out/t42-curve-probe.mjs (node) - curve/rider-projection probe.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify;
  seek = window.__film.seek; **t = frame/30**).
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
- s267: the vertex-order continuity kill CANNOT see the f402 wedge (garbage rows share one point);
  the row-based kill is the fix (Next step 2).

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
  investigation; s267 = T42 wedge diagnosed (row kill is the fix).