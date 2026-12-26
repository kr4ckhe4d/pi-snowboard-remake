# Handoff

## Current state (session 271 end)

**T44 is PARTIAL ([~]). The next session finishes T44 - it is nearly done.** All seven scenery tables
are now typed and the system smoke-verified. What remains is LOOKING at the done-when frames, the
jump/collar checks and the full check.

What is IN (this session's edits, uncommitted-as-of-writing but committed at end of session):
1. src/shots/s07.js: `scenery:` block after the `place:` block - banner2026 (f180-211), snowman
   (f180-211), gift (f180-211), all PROPS (cast is rider+stocking), tables verbatim from tasks.md.
2. src/shots/s08.js: same - banner2026/snowman/gift f212-239, all PROPS.
3. src/shots/s11.js: old `place: { banner2026, bell }` entries and the whole `scale:` block DELETED;
   `scenery:` block added after `place:` (beanie stays in place) - banner2026 (w 1.81), bell (w 0.7),
   gift (w 0.74), all f361-392. banner2026+bell are NAMED (cast has them; the `behind` gate measures
   their far boxes at 372/384), gift is a prop.
4. src/shots/s15.js: `scenery:` block after the `scale:` block - ballA/ballC/ball1/ball2/ball3/ball4
   (all w 1) + banner2026 (w 1.81), ALL PROPS (cast is rider+banner2027). Tables verbatim; ballA
   f498 x 830 and ballC f497 x -60 are off-picture by design (the ray goes through them).

Smoke-verified this session by `node tools/film.mjs eval` (all clean, no console errors):
- f198 (S07): three props visible - banner s 0.571 (box w 1.18 incl. posts), snowman s 0.82
  (= 1.3 BASE_SCALE * at.s), gift s 0.663, all at ~23.6 m y ~0.7-0.75 (the foot pixels 540-544 are
  AT the horizon, so the capped ray keeps the cap height - the T40 fix; they read as standing on the
  far rise). Widths match the table (banner cloth 81 px vs 80, snowman 42 vs 42).
- f372 (S11): bell NAMED visible at [-3.74, 0.48, -18.59] s 1.024 (24 m cap), all 14 dress parts
  hidden; banner NAMED visible [-4.12, 1.05, -18.55] with its posts extra; gift prop s 0.465.
  Bell world box x -4.09..-3.36 y 0.48..1.37 projects to x 69..133, y 478..556 vs the far box
  [62,490,125,550]: 64 px wide vs 63, centre 0.6% off - the `behind` gate (<= 8% centre, x0.5-x2
  size) passes with room.
- f495 (S15): six props visible (ballA s 0.591, ball1 0.30, ball2 0.273, ball3 0.341, ball4 0.382,
  banner2026 s 0.362 w 0.75) all at the right scales; ballC correctly ABSENT (its window starts
  496.4). banner2027 named object at scale 0 (the T15z-b window) + its posts extra at scale 0 -
  pre-existing, not T44.
- f179 (before the S07 window): NO props visible - the hide-all-props line works.

## Next step (exact)

1. The done-when frames are ALREADY GENERATED: shots/still/0082.jpg 0128 0150 0198 0227 0372 0495.jpg
   (48 samples). Composite each beside the original with PIL (original reference/frames/NNN.jpg at
   (0,0), still at (720,0), 3-digit zero-pad) into out/t44-*.jpg and OPEN THEM WITH READ. Look for:
   every small thing standing where the original has it (banner/snowman/gift/balls/bell), and the
   white ring collar under the NAMED background things (S04 gift at f84-88, S11 bell at f372) - the
   lips rings still follow named visible things (lips.bell / lips.gift are visible wherever the thing
   is); if a collar reads wrong, exclude scenery-placed names from the lips loop in main.js (do NOT
   touch the named-subject rings - beanie/stocking etc.).
2. Jump check on neighbouring frames: still f88 f90, f132 f134, f524 f525 (and e.g. f211 f212 - the
   S07/S08 windows overlap 211.4-211.6 but only the current shot's props show, so no double draw).
3. Full check: `node tools/film.mjs check > out/check-t44-s271.log 2>&1; tail -1 out/check-t44-s271.log`
   with timeout 300. Expect the baseline's 67 PASS + pose FAIL only (baseline:
   out/check-t44-s270-base.log; pose is T49's - red until then, do NOT chase it in T44). The s270
   code (S04/S05/S06 tables + system) has NEVER had a full check run - this run is the first for
   all of T44; watch `extra`, `place`, `behind`, `sits`, `colour` in particular (the named S04 gift
   at 174-200 px wide is the biggest drawn background thing; it was drawn at the old wrong place in
   the baseline and passed, so the gates tolerate it - the new place is the measured one).
4. If all holds: tick T44 [x] in .ai/tasks.md, rewrite this handoff, commit, task_complete done.

## Verification state

- out/check-t44-s270-base.log = T44 baseline (s270 START): 67 PASS, pose FAIL 76/98 (T49's).
- out/check-t44-s270.log does NOT exist - the full check has not been run on any T44 code yet.
- The seven stills above are the only T44 renders made this session; no compare/strip sheets yet.

## Carry-forward gotchas (still apply)

- **T44 system (main.js/scenery.js): props are NOT in window.__film.objects - no gate sees them.
  scenProps Map built at init from SHOT_MODULES (key `Sxx|name`; banner2026 prop = Group with
  makeBanner(2026)+makeBannerPosts(); ball* = makeSceneryBall(); else factories[name]()). The
  scenery block of applyShot hides ALL props at the start of every frame (keep that line or other
  shots' props leak), then for each entry: NAMED branch (objects[name] && cast) sets position,
  extras position/visible, scenS[name] = at.s; PROP branch sets visible = at.on and
  scale = (BASE_SCALE[name] || 1) * at.s. BASE_SCALE = { snowman: 1.3 } applies to props too - and
  SCENERY_W values ARE the rendered natural widths INCLUDING BASE_SCALE (snowman model 0.66 wide x
  1.3 = 0.86; gift model 0.72; bell model 0.73; ball 1.0; gate cloth 1.81). The bell dress line
  (objects.bell.userData.dress, 14 parts) hides the dress only when mod.id === "S11".
- **The `behind` gate (tools/film.mjs line ~542): for every keys.json `far` box it measures the
  remake's box centre distance (<= 8% of 1280 px) and area ratio k = sqrt(remake/far) in x0.5-x2,
  at least 75% of them. S11's named bell+banner land well inside (bell 0.6% / x1.15 at 372).
  frames 372/384 far boxes: bell [62,490,125,550]/[55,475,115,540], banner2026 [40,445,95,475]/
  [30,435,90,460].**
- **The `pose` rule (new tool ddd7e44) is red until T49; do not chase it in T44. T49 is the next
  task after T44.**
- **S12 late left forest wall: CLOSED BY DECISION (s269), not by code. Do not reopen without a new
  outside note; the residual is named in .ai/decisions.md s269 and the recipe in out/t48-*. The
  colour metric is a 9x16 grid of 80 px cells, mean Lab distance of 100-pixel block means;
  per-frame colour in out/check.json is rounded to 0.1, read exact values from check.json. The
  s262 shade calibration (edge -1.6, multiplier (0.32 0.42 0.58)) is what took S12 from 6.0 to
  4.2 - re-widening or re-darkening it is the 6.0 lesson again.**
- **The s269 wall lessons, if ever needed again: baseTex (tree.js baseCanvas) is near-black - any
  MeshBasicMaterial firIn carrying it renders ~0 in shade; a flat no-map body renders ~1.7x
  lighter than its sRGB hex under ACES; fir vertex colours run 0.42 at the trunk to 2.9 at the
  rim; shadefill's fillT is an emissive floor. Hide-tests MUST re-seek after hiding;
  .visible hide tests are invalid anyway (applyShot re-shows); material.vertexColors=false
  BREAKS the shader.**
- **T42 band (code in, done): the tail collapse must target the HIGHEST visible row (the band's
  end); rows 0..529 gate-side chain is the TRUE track - do NOT cull it, do NOT "fix" the homography.
  Groove darkening fades with camera distance (fadeDark, full <= 25 m, 0 >= 60 m);
  crumbs stay. Crumb fa/fc RELATIVE to the centreline (aCen). GLSL `hill` is vec2. r187 vColor is
  vec4. The band mesh is found in-page by material.polygonOffset === true && side === 2. eval's
  seek is window.__film.seek; FPS = 30 (t = frame/30). TRACK_END (main.js) = task table minus
  0.05; curve L = 25.002. Raycast face.a/b/c ARE vertex ids.**
- **T41: shade edge = table edge - 1.6 with multiplier (0.32 0.42 0.58); ray-missing presents
  clamp at 160 m, off-picture ones wait; crouch 454 = 0.78; behind x0.4/x0.3 at 414/426 accepted.
  Do not "fix" the homography (exact), the /.z normalisation, or the Matrix3 row-major set().
  s = hz + 0.24*(hx+2); domes ignore the rule's p.y and stand on y 0; hill trees cast no shadow;
  trees cull u < -500 or u > 1220; FULL_TREES = the four keys "258,26" "325,22" "413,20" "582,6".
  Hill-tree looks: left column "dark", right "sun".**
- **T47: the ring (`lips`) is shared by every shot; its geometry bakes the foot centre;
  lp.scale = thing scale * min(1,10/d); vertex colour ringBright 0.12 inner -> 1 outer; normals
  keep 30% horizontal. The HOUSE override (cx 0, cz 0.005, rx 0.28, rz 0.24) is s265's. Change
  nothing else there without the sits/touch/alike gates. The lips follow EVERY named visible thing -
  in S11 that includes the background bell (lips.bell) and in S04 the background gift; that is the
  collar to LOOK AT in step 1 above.**
- **T40: the banner cloth's position.y is written EVERY frame by the scale loop; the end-of-
  applyShot reset loop skips scen AND hill names - keep it. The S06 gate's foot pixel is at or
  above the horizon in the original; the fy0 deviation in scenery.js is the fix - do not revert.
  The same cap applies in S07/S11 (feet at/above the horizon stand at the cap height, reading as
  the far rise).**
- **T39: place values must be functions/tracks; map block ORDER: extras copy position AFTER the
  lean shift, digit colour AFTER applyGlow(t). f530 right gate post just outside the frame edge:
  ACCEPTED.**
- **T38: per-shot state lives on the wrapper `e`, never on the entry object `d`.**
- **T37: the fragment's drawn pixel comes from vClip/w; only the glint's world point goes through
  uLensPV. bandSlope's difference quotient is in NOISE CELLS (divide by 0.24).**
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry
  out. One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; the contact line's five underside points use
  local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` =
  [[banner2027, 488,496]]; frames 141/378 have no keys boxes; 526 only banner2027; sheets
  reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg;
  reference/frames/NNN.jpg (3-digit zero-pad: 402.jpg NOT 0402.jpg; 393.jpg NOT 0393.jpg).
  keys.json f399 horizon 0.15. keys.json far boxes (the `behind` gate) live under each key
  frame's `far`: S09 258/264, S10 300/309/321/333/342, S11 372/384 (bell+banner2026), S12
  393-450, S13 455-463, S14 471-487; 435/454 empty, 420 missing.
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick
  UNLIT frames.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9
  are CLOSE-look gate loads. The map look is used ONLY by the map trees; S01-S15 never read it.
  GEO_CACHE in tree.js is keyed variant|lightsOut (and map|b) - geometry edits need a reload.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated pair.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner
  radius from the thing's outline AT LOAD; uv = world xz/800. Rings carry a CLONE of the ground
  material + a vertex-colour dark line - keep the clone's onBeforeCompile. uShadeCol is a SHARED
  handle written by setShade(id,col). MOUNDs (T37) work the same way. THE ALIKE GATE IS THE
  CONTRACT for thing albedos; change ONE thing albedo at a time.
- Vertex colours multiply into EVERY look's albedo - compensate per look. ExtrudeGeometry UVs are
  world x/y. The `touch` gate has TWO clauses; do not "fix" touch by touching tree or rider code.
- T18g specifics (all verified, do not reopen): JOINED probe inks head RED / body BLUE; `furn`
  stays in the torso-reparent list; strip() z = surf(q)+off; the lathe is 24-segment faceted -
  keep ribbon offsets >= 0.003; the neck tube rows order is load-bearing.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0; boot straps share C.strap at
  roughness 0.55, cords at 0.7. Any color filter on jacket furniture must use the RENDERED hex.
- Skin gate SPOTS are offsets from the T anchor in head-box fractions. In S02 the hood renders
  the jacket's tone by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the
  map - a change there moves S01/S02/S15/S16/S17 at once.
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; `fillT: 0` kills the fill. Materials with userData.nofill are
  skipped (line 69). shadeFill is IDEMPOTENT. MeshBasicMaterial is NOT filled.
- T43 stay drift: `stay` reads 1 miss (S16 at 537, cap 2); S12 is left out of `stay`. NEVER put
  static tall decor back into a BG shot.
- T19-T22 review tasks and T45/T46/T47 are still open after T44/T49.

## The solver - scripts/solve-snow.mjs (runs ~55 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. The field is AT its solution for S12 (s268). Do not
run it again for S12's colour. The solver reads src/snow-field.js in memory, renders S01-S15 field
frames itself through tools/film.mjs eval, and REWRITES src/snow-field.js - do not edit the file
while it runs.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t44-s270-base.log (T44 START: 67 PASS + pose FAIL), out/check-t48-s269-base.log
  (67/67, S12 4.1), out/check-t48-s269.log (reverted wall build), out/check-t42-s268.log,
  out/solver-s268.log, out/snow-field-backup-s268.js, out/zero-s12.mjs.
- out/t44-372-left.jpg, out/t44-082-mid.jpg, out/t44-495-small.jpg, out/t44-495-ballA.jpg,
  out/t44-495-ball3.jpg = reference crops from s270 (the S11 bell is plain gold; the S04 gift/gate
  feet; the S15 balls are maroon with a cream band low round the body).
- shots/still/0082.jpg 0128 0150 0198 0227 0372 0495.jpg = the seven done-when stills (48 samples),
  generated at the end of s271, NOT yet looked at or composited.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify;
  seek = window.__film.seek; t = frame/30).
- In-page: `window.__film.objects`, `window.__film.rings`, `window.__film.info()`,
  `window.__dbg = { decorCache, bgCache, scene, camera, THREE }` (set at init, line ~1580 of
  main.js). The RIDER's root group is a top-level scene child NOT in __film.objects (only its
  parts are) - it shows up in scene.children walks as a visible group at the rider's place;
  extras.banner2026/2027 and the lips groups are also top-level non-objects groups.
- Box3.setFromObject returns WORLD-space coords - do NOT applyMatrix4 the group's matrixWorld to
  its corners again (that double transform cost a false alarm this session). camera.matrixWorld-
  Inverse may be stale after manual moves: copy+invert matrixWorld before projecting.
- Pixel sampling inside one eval: `document.querySelector('canvas').getContext('webgl2')` then
  `gl.readPixels(x, H-1-y, 1, 1, ...)` - ALWAYS AFTER a fresh `await window.__film.seek(t,{samples:1})`
  in the SAME eval task; hiding a material and reading without re-seeking reads the STALE buffer.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules/three - out/*.mjs tests can import src modules. (Models
  need `document` - they cannot be built in plain node.)
- Side-by-side composites: PIL paste original (0,0) + still (720,0) into out/*.jpg.
- check's colour grid replicated in python (out/s268 cell maps).

## Failed / closed levers (do not retry blind)

- s269: the S12 wall as a code task: CLOSED BY DECISION. s268: closing S12's colour with the
  snow field: CLOSED. Re-widening or re-darkening the s262 forest shade band: CLOSED (the 6.0
  lesson).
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
- s263: the thin dark line's cause was the contact shade's missing away-part (FIXED in s265);
  the grey slab at the house foot IS the ring (T47); the unlit ribbon text is the model's colour.
- s265: the crumb mask with ABSOLUTE hill coords: CLOSED (aCen relative coords in).
- s266: band mirror lever CLOSED (order kept); band groove softness = scene shadow, T21/T47;
  .visible hide tests INVALID; raycast face.a/b/c are vertex ids.
- s267: the vertex-order continuity kill and any row-cull of the gate-side chain: CLOSED.

## Blocked / not to re-prove (carry forward)

- S12 late left forest wall: ACCEPTED RESIDUAL (s269 decision). Do not pre-chase.
- S12 banner2026 size x0.4/x0.3 at 414/426: ACCEPTED residual of `behind`. Do not chase.
- S12 f454 soft-shadow fields and the wide soft mid band at 426: T42/T21 territory. Do not
  pre-chase.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove.
  (T15n2 and T18 sit at [~] with stale notes; their remainders were absorbed by T31/T32 and
  T18a-e - do not reopen them.)
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- decisions.md s200-s271 carry the whole history; s271 = this session (T44 tables typed).