# Handoff

## Current state (session 268 end)

**T42 is PARTIAL - one clause left: S12 colour <= 4 (now 4.12), and it is NOT closable by the snow field.**
s268 ran the solver exactly as the task's last instruction says and it did what it could:

1. Baseline check 67/67 (out/check-t42-s268-base.log, S12 colour 4.1).
2. Backed up src/snow-field.js to out/snow-field-backup-s268.js; zeroed S12's 3240 data values to 0 with
   out/zero-s12.mjs (log factor 1 = factor 1); ran `node scripts/solve-snow.mjs` (55 s, out/solver-s268.log):
   S12 cells 3.70 -> 2.92 -> 2.87. src/snow-field.js rewritten by the solver.
3. FULL check 67/67 (out/check-t42-s268.log). NO line moved: the per-shot colour/structure/place table is
   identical to the baseline for all 17 shots; the only diffs are sub-0.1 jitter inside already-passing lines
   (touch counts identical, backdrop 36/359 identical with one hex +-1, things 6 identical, shade 1/15 identical,
   portrait median identical, player 60 fps). So NO shot's data was reverted - the backup stays only as a reference.
4. **The field is AT its solution**: the re-solve moved S12's median log by 0.0015 and only ONE of 3240 values by
   more than 0.05. S12 colour stays 4.12 (per key frame 4.8/4.0/1.7/2.0/5.1/4.8/4.9/5.1/4.7 in out/check.json).
   The task's <=4 clause cannot come from the field; the s267 expectation was wrong.
5. **Diagnosed the residual** (cell maps + crops): the late S12 frames f426 f435 f444 f450 f454 carry the error in
   the UPPER-LEFT (x0-450, y0-360): the original is a dense dark forest wall (needles in shadow, grey-lavender
   snow pillows, no bright gaps) with the slope snow beside it in shade; the remake's wall is SPARSER - bright snow
   shows between the crowns - and its needles/pillows read lighter. The check's 9x16 colour cells there sit
   +16..+31 L. f393/f399's errors are present/tree placement at mid distance (place/behind gates pass). The forest
   SHADE band on the flat snow is the s262 calibration (S12 colour 6.0 -> 4.2 came from it) - do not re-widen or
   re-darken it. Trees/forest/skyline/pines/stay gate the wall. Split out as **T48**, which owns the clause.
6. strip S12 re-run and looked at (shots/strip/S12.jpg): even, no jumps - the 0.0015 field change added nothing.
7. Done-when look frames re-looked this session: f426 pair + upper-left zoom (out/s268-426-pair.jpg,
   out/s268-426-topleft.jpg), f450, f444, f435, f393, f399, f454 - T42's look criteria (track winds past the
   presents and ends under the board, powder + blue shade at the beanie, behind the house, no line behind the
   board, snow at the house walls) all still hold; what is off is the forest wall, i.e. T48's.

## Next step (exact)

The next session picks T42 ([~] first) and its only remainder is T48's work; do it under that header, then tick
T48 AND T42 together when T48's Done-when passes.

1. Find what draws the late S12 left wall: in-page probe at f426/f450 - which mesh covers screen (280,120) and
   (200,120) (window.__hill / HILL_TREES via updateHillDecor vs the scene decor group; a raycast or a per-group
   hide by material.colorWrite=false - NEVER by .visible, and never vertexColors=false). The hill trees are the
   "sun" look (S12 only, applyTreeShot does NOT scale it); the wall may be hill trees at u < 0 or scene decor.
2. Fix the WALL only: density (more/ wider crowns so no bright snow shows between them at that distance), needle
   and pillow tone for the late frames. Do NOT touch: the s262 shade band (fe - 1.6, (0.32 0.42 0.58)), the snow
   field (at its solution; the solver's ground mask also excludes the gap cells), the SHADE_EW table, the homography.
3. Verify: `compare S12` + stills f426 f435 f444 f450 f454 upper-left beside the original, then FULL check
   (timeout 300, foreground, out/check-*.log): S12 colour <= 4 AND trees/forest/skyline/pines/stay/black/backdrop/
   shade still pass AND 67/67. One change at a time; revert the single change if a gate moves.
4. If the wall turns out to be gate-locked in every direction (trees/forest/skyline all move), write that in
   decisions.md with the numbers and leave T42 [~] with the residual named - do not loosen a gate.

## Verification state

- out/check-t42-s268.log = s268 END, 67/67, S12 colour 4.1 (4.122 exact). out/check-t42-s268-base.log = s268
  start, 67/67 identical table. out/check-t42-s267b.log (s267 end), out/check-t42-s267.log, out/check-t42-base.log.
- out/solver-s268.log (S12 cells 2.87), out/snow-field-backup-s268.js (pre-solve field), out/zero-s12.mjs.
- Pairs out/s268-{393,399,426,435,444,450,454}-pair.jpg (original left, remake right); crops
  out/s268-426-topleft.jpg, out/s268-450-topleft.jpg (2x zoom of x0-480,y0-400). shots/strip/S12.jpg re-looked.
- shots/still/0393..0454.jpg post-solver (samples 8).

## Carry-forward gotchas (still apply)

- **T48 (the wall): the colour metric is a 9x16 grid of 80 px cells, mean Lab distance of 100-pixel block means
  (tools/film.mjs window.cmp); per-frame colour in out/check.json is rounded to 0.1, the By-shot table to 0.1 too -
  read exact values from check.json. Tree-gap cells are excluded from the solver's ground mask (<97% ground), so
  the field can never fix them. The s262 shade calibration (edge -1.6, multiplier (0.32 0.42 0.58), softness from
  SHADE_EW) is what took S12 from 6.0 to 4.2 - re-widening or re-darkening it is the same mistake again.**
- **T42 band: the tail collapse must target the HIGHEST visible row (the band's end); a downward loop that overwrites
  nxt at every visible vertex ends on the LOWEST and stretches a 130 m quad from the board (the wedge). The rows
  0..529 gate-side chain is the TRUE track (scene hill huge, horizon compression) - do NOT cull it, do NOT "fix"
  the homography. The groove darkening fades with camera distance (fadeDark, full <= 25 m, 0 >= 60 m) in the
  main.js crumb block; the crumbs stay. Crumb fa/fc RELATIVE to the centreline (aCen). GLSL `hill` is vec2. r187
  vColor is vec4. The band mesh is found in-page by material.polygonOffset === true && side === 2. eval's seek is
  window.__film.seek; FPS = 30 (t = frame/30). TRACK_END (main.js) = task table minus 0.05; curve L = 25.002.
  HIDE TESTS: applyShot re-shows managed meshes every frame - test by material.colorWrite=false or shader patches,
  never by .visible; and material.vertexColors=false BREAKS the shader (vColor undeclared) - never use it as an
  isolation test. Raycast face.a/b/c ARE vertex ids.**
- **T41: shade edge = table edge - 1.6 with multiplier (0.32 0.42 0.58); ray-missing presents clamp at 160 m,
  off-picture ones wait; crouch 454 = 0.78; behind x0.4/x0.3 at 414/426 accepted. Do not "fix" the homography
  (exact), the /.z normalisation, or the Matrix3 row-major set() (no transpose - elements are column-major when
  reading). s = hz + 0.24*(hx+2); domes ignore the rule's p.y and stand on y 0 (posY = -0.3*scaleY, push 1.35x
  horizontal); hill trees cast no shadow; trees cull u < -500 or u > 1220; FULL_TREES = the four keys "258,26"
  "325,22" "413,20" "582,6" and it MATCHES.**
- **T41 wiring: scene.js forest uniforms + shade GLSL after the T15n block; main.js hill block + hillScale in the
  scale/cloth/reset loops + tr(sunShadow) + window.__hill; background.js groups HILL_TREES by (look, full, k%2)
  with GROUP-LOCAL instance indices (quaternion still global k); s12.js hillView + 399/450/454 cam keys (task's
  numbers - do not move) + sunShadow track.**
- **T47: the ring (`lips`) is shared by every shot; its geometry bakes the foot centre; lp.scale = thing scale *
  min(1,10/d); vertex colour ringBright 0.12 inner -> 1 outer; normals keep 30% horizontal. The HOUSE override
  (cx 0, cz 0.005, rx 0.28, rz 0.24) is s265's - if the sits/touch/alike gates move, revert JUST the override.
  Change nothing else there without those gates.**
- **T40: the banner cloth's position.y is written EVERY frame by the scale loop; the end-of-applyShot reset loop
  skips scen AND hill names - keep it.**
- **T43 stay drift: `stay` reads 1 miss (S16 at 537, cap 2); S12 is left out of `stay`. NEVER put static tall
  decor back into a BG shot.**
- **T39: place values must be functions/tracks; map block ORDER: extras copy position AFTER the lean shift, digit
  colour AFTER applyGlow(t). f530 right gate post just outside the frame edge: ACCEPTED.**
- **T38: per-shot state lives on the wrapper `e`, never on the entry object `d`.**
- **T37: the fragment's drawn pixel comes from vClip/w; only the glint's world point goes through uLensPV.
  bandSlope's difference quotient is in NOISE CELLS (divide by 0.24).**
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out.
  One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material;
  toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be GREEN. The T41
  "sun" look #808462 is olive - the task's measured table; if a tree gate calls it red-brown, adjust the look, not
  the gate.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; the contact line's five underside points use local
  (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027, 488,496]]; frames
  141/378 have no keys boxes; 526 only banner2027; sheets reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b);
  reference/objects/<name>.jpg; reference/frames/NNN.jpg (3-digit zero-pad: 402.jpg NOT 0402.jpg). keys.json f399
  horizon 0.15. keys.json far boxes (the `behind` gate) live under each key frame's `far`: S12 bell 393-414,
  bauble 399-414, banner2026 393/399/414/426, gift 405/414, snowman 414/426/450, stocking 426/444/450; 435/454
  empty, 420 missing.
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath 323-339,
  beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick UNLIT frames.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are CLOSE-look gate
  loads. The map look is used ONLY by the map trees; S01-S15 never read it. T41 adds the "sun" look for the hill's
  right trees (S12 only); applyTreeShot does NOT scale "sun".
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for labels/things;
  THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM saturated pair.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner radius from the
  thing's outline AT LOAD; uv = world xz/800. Rings carry a CLONE of the ground material + a vertex-colour dark
  line - keep the clone's onBeforeCompile. uShadeCol is a SHARED handle written by setShade(id,col). MOUNDs (T37)
  work the same way. THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time.
- Vertex colours multiply into EVERY look's albedo - compensate per look. ExtrudeGeometry UVs are world x/y. The
  `touch` gate has TWO clauses; do not "fix" touch by touching tree or rider code.
- T18g specifics (all verified, do not reopen): JOINED probe inks head RED / body BLUE; `furn` stays in the
  torso-reparent list; strip() z = surf(q)+off; the lathe is 24-segment faceted - keep ribbon offsets >= 0.003;
  the neck tube rows order is load-bearing.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0; boot straps share C.strap at roughness 0.55,
  cords at 0.7. Any color filter on jacket furniture must use the RENDERED hex.
- Skin gate SPOTS are offsets from the T anchor in head-box fractions. In S02 the hood renders the jacket's tone
  by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the map - a change
  there moves S01/S02/S15/S16/S17 at once.
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in userData) and an
  albedo cut; `fillT: 0` kills the fill. Materials with userData.nofill are skipped (line 69). shadeFill is
  IDEMPOTENT.
- GEO_CACHE in tree.js is keyed variant|lightsOut (and map|b) - geometry edits need a reload.
- T40: the S06 gate's foot pixel is at or above the horizon in the original; the fy0 deviation in scenery.js is
  the fix - do not revert it.

## The solver - scripts/solve-snow.mjs (runs ~55 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. **s268 ran it for S12 (from factors 1, 3 rounds): cells 2.87
(out/solver-s268.log) - and it CANNOT move S12's colour further: the field was already at its solution (median
log moved 0.0015). Do not run it again for S12's colour; the clause is T48's.** The solver reads
src/snow-field.js in memory, renders S01-S15 field frames itself through tools/film.mjs eval, and REWRITES
src/snow-field.js - do not edit the file while it runs.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t42-s268.log (67/67, S12 4.122, s268 END), out/check-t42-s268-base.log (67/67, s268 start, identical
  table), out/check-t42-s267b.log, out/check-t42-s267.log, out/check-t42-base.log, out/solver-s268.log,
  out/solver-s263.log, out/snow-field-backup-s268.js, out/snow-field-backup-s263.js, out/zero-s12.mjs.
- out/s268-*-pair.jpg (seven S12 frames, original|remake), out/s268-426-topleft.jpg, out/s268-450-topleft.jpg
  (2x crops of the wall region - the T48 starting point).
- out/t42-wedge-probe*.js, out/t42-iso-402.js (the vertexColors=false isolation is INVALID - see gotchas).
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
- Side-by-side composites: PIL paste original (0,0) + still (720,0) into out/*.jpg.
- check's colour grid replicated in python (out/s268 cell maps): resize 720x1280 -> 90x160 LANCZOS, 9x16 cells of
  10x10, mean rgb per channel, Lab of the means, e = |d|, mean over 144. Useful to find WHICH cells carry a
  shot's colour error before looking at pixels.

## Failed / closed levers (do not retry blind)

- **s268: closing S12's colour <=4 with the snow field / another solver round: CLOSED (the field is at its
  solution; the tree-gap cells are outside the ground mask). Re-widening or re-darkening the s262 forest shade
  band: CLOSED (that was the 6.0 lesson). The residual is the wall = T48.**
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

- **S12 late left forest wall (f426-454) = T48. Do not pre-chase it under T42; do not re-diagnose it - the cell
  maps and the crop are in out/.**
- S12 banner2026 size x0.4/x0.3 at 414/426: ACCEPTED residual of `behind`. Do not chase.
- S12 f454 soft-shadow fields and the wide soft mid band at 426: T42/T21 territory. Do not
  pre-chase.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove. (T15n2 and T18 sit at
  [~] with stale notes; their remainders were absorbed by T31/T32 and T18a-e - do not reopen them.)
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; s210-s241 in decisions.md; s242 = T37 recon; s246 = T37 closed; s250 = T38;
  s252/s253 = T39; s254 = T43; s256 = T40; s257/s258 = T18e; s259-s262 = T41; s263 = T41
  closed + T47 opened; s264 = T42 recon; s265 = T42 pieces in; s266 = T42 band look + wedge
  investigation; s267 = T42 wedge + far stripe FIXED; s268 = T42 solver run + S12 colour diagnosis,
  T48 opened.