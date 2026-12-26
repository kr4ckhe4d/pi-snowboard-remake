# Handoff

## Current state (session 267 end)

**T42 is still PARTIAL - one item left: the S12 snow solver run for colour <= 4.**
Baseline check at session start 67/67 (out/check-t42-s267.log, S12 colour 4.8). End check
out/check-t42-s267b.log: **67/67, S12 colour 4.1** (the fadeDark fix removed the far dark stripe,
which was colour error). The limit for T42 is <= 4; the solver re-run is the intended closer.

What s267 did, in order:

1. Baseline check 67/67 (out/check-t42-s267.log).
2. **WEDGE DIAGNOSED AND FIXED.** The s266 "homography garbage rows" theory was WRONG: rows
   0..529 (the gate-side end, scene (-27,-129)..(-10,-23)) are the TRUE track - the presents sit on
   the same rule and the stripe passed through bell and bauble exactly. The scene hill is simply
   huge and those rows compress near the hill camera's horizon. The real wedge bug was in the
   TAIL COLLAPSE of updateTrackBand: the downward loop overwrote `nxt` at EVERY visible vertex, so
   the rows after the band's end collapsed onto the LOWEST visible row (row 0, 130 m away) and the
   quad row1375->row1376 stretched from the board to that point - the ~60 px wedge. FIX (in
   src/hillview.js): keep `hiX/hiZ/hiY` = the FIRST visible vertex the downward loop meets (the
   highest-index visible row = the band's end under the board) and collapse the tail onto it.
   The vertex-order continuity kill (thr 400) stays as a guard but was never the fix; its comment
   now says so.
3. **FAR DARK STRIPE FIXED.** At 402 the whole gate->rider band rendered as one dark grey stripe
   (the groove's dark columns 0.47-0.68 squeeze into a few pixels); the original shows only a faint
   white crumbly ridge far away (verified against reference/frames/402.jpg upslope, contrast-
   boosted). FIX in the band shader (src/main.js, the T42 crumb block): `fadeDark =
   clamp((60.0 - distance(vWPos, cameraPosition)) / 35.0, 0, 1)`; the vertex-colour deviation is
   applied as `snow * mix(vec3(1.0), vColor.rgb, ef * fadeDark)` (snow = albedo with vColor
   divided out); the CRUMB term is untouched (the crumbs are the ridge). Near the board (<= 25 m)
   the groove keeps full strength (435 look unchanged).
4. All twelve done-when frames re-rendered (samples 8) and looked at as composites out/dwNNN.jpg
   (original left, remake right): 396 (powder cloud + blue shade oval right of the rider, verified
   in crops out/s267-396-orig-shade.jpg / -rem-shade.jpg), 402 (no wedge, no stripe, faint trace
   left of the rider like the original), 408 (powder + shade, beanie behind him), 411, 417 (winding
   ridge past the presents), 423, 429, 432 (behind the house, head over left roof half, board tip
   right of the house), 435 (ridge curving in from the right), 438, 447 (rider left of the house at
   the original's place, no 25 px swing), 454 (goggle glow, ridge right of the house, snow close to
   the walls). ALL match on T42's criteria.
5. `strip S12` regenerated and looked at: even, no jumps, track appears progressively, no wedge
   flicker (shots/strip/S12.jpg).
6. End check 67/67, S12 colour 4.1 (out/check-t42-s267b.log).

## Next step (exact - the only thing left for T42)

1. S12 snow solver: back up src/snow-field.js to out/snow-field-backup-s267.js; zero S12's `data`
   array in src/snow-field.js to 0 (log-factor 1 = factor 1 - the data values are log factors;
   s263 did the same: "re-solved from factors 1", out/solver-s263.log, S12 cells 2.92); run
   `node scripts/solve-snow.mjs` (~52 s, it renders S01-S15 field frames itself and rewrites
   src/snow-field.js); then FULL check (timeout 300, foreground, out/check-t42-s267c.log).
   S12 colour must be <= 4. If a gate other than S12's colour moves, compare against
   out/check-t42-s267b.log and revert ONLY the moved shot's data from the backup.
2. Re-run `strip S12` only if the solver changes S12's look (it should not - the field is the
   snow's colour, not the band).
3. Then tick T42 in .ai/tasks.md ([x]) and close it in the handoff.

## Verification state

- out/check-t42-s267b.log = s267 END, 67/67, S12 colour 4.1. out/check-t42-s267.log = s267
  start, 67/67, S12 4.8. out/check-t42-s266-base.log (67/67, S12 4.1), out/check-t42-wip.log,
  out/check-t42-base.log.
- Composites out/dw396..dw454.jpg ALL looked at (s267, post-fix). Stills shots/still/03xx-04xx.jpg
  post-fix.
- Crops: out/s267-402-full.jpg, out/s267-0435-fix.jpg, out/s267-402-orig-upslope.jpg,
  out/s267-402-rem-upslope.jpg, out/s267-396-{orig,rem}-shade.jpg. Probes out/t42-wedge-probe*.js,
  out/t42-iso-402.js (the vertexColors=false isolation is INVALID - it breaks the shader because
  vColor is declared only with vertexColors; ignore its numbers).
- out/snow-field-backup-s263.js (s263 backup), out/solver-s263.log.

## Carry-forward gotchas (still apply)

- **T42 band: the tail collapse must target the HIGHEST visible row (the band's end); a downward
  loop that overwrites nxt at every visible vertex ends on the LOWEST and stretches a 130 m quad
  from the board (the wedge). The rows 0..529 gate-side chain is the TRUE track (scene hill huge,
  horizon compression) - do NOT cull it, do NOT "fix" the homography. The groove darkening fades
  with camera distance (fadeDark, full <= 25 m, 0 >= 60 m) in the main.js crumb block; the crumbs
  stay. Crumb fa/fc RELATIVE to the centreline (aCen). GLSL `hill` is vec2. r187 vColor is vec4.
  The band mesh is found in-page by material.polygonOffset === true && side === 2. eval's seek is
  window.__film.seek; FPS = 30 (t = frame/30). TRACK_END (main.js) = task table minus 0.05; curve
  L = 25.002. HIDE TESTS: applyShot re-shows managed meshes every frame - test by
  material.colorWrite=false or shader patches, never by .visible; and material.vertexColors=false
  BREAKS the shader (vColor undeclared) - never use it as an isolation test. Raycast face.a/b/c ARE
  vertex ids.**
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
  (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg; reference/frames/NNN.jpg (3-digit zero-pad:
  402.jpg NOT 0402.jpg). keys.json f399 horizon 0.15. keys.json far boxes (the `behind` gate) live
  under each key frame's `far`: S12 bell 393-414, bauble 399-414, banner2026 393/399/414/426, gift
  405/414, snowman 414/426/450, stocking 426/444/450; 435/454 empty, 420 missing.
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
(out/solver-s263.log). The solver reads src/snow-field.js in memory, renders S01-S15 field frames
itself through tools/film.mjs eval, and REWRITES src/snow-field.js - do not edit the file while it
runs.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t42-s267b.log (67/67, S12 4.1, s267 END), out/check-t42-s267.log (67/67, S12 4.8,
  s267 start), out/check-t42-s266-base.log, out/check-t42-wip.log, out/check-t42-base.log,
  out/solver-s263.log, out/snow-field-backup-s263.js.
- out/t42-wedge-probe.js / -probe2.js / -probe3.js / -probe4.js (band row scans), out/t42-iso-402.js
  (INVALID isolation - see gotchas).
- out/dw396..dw454.jpg (all looked at, post-fix); out/s267-402-full.jpg, out/s267-0435-fix.jpg,
  out/s267-402-orig-upslope.jpg, out/s267-402-rem-upslope.jpg, out/s267-396-orig-shade.jpg,
  out/s267-396-rem-shade.jpg.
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
- s267: the vertex-order continuity kill and any row-cull of the gate-side chain: CLOSED (the chain
  is the true track; the wedge was the tail collapse). vertexColors=false isolation INVALID.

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
  investigation; s267 = T42 wedge + far stripe FIXED, twelve done-when frames + strip looked at,
  solver left.