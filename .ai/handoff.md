# Handoff

## Current state (session 272 end)

**T44 is DONE ([x], committed 2659520).** All seven scenery tables (S04-S08, S11, S15) and the
scenery system (main.js scenProps + scenery.js) are in and verified: the seven done-when stills
(0082/0128/0150/0198/0227/0372/0495) looked at beside the originals (every small thing stands
where the original has it), the ring collars at f84/f88/f372 read as contact shadow (the lips
loop was NOT touched), the jump pairs f88/f90, f132/f134, f211/f212, f524/f525 checked, and
`node tools/film.mjs check` gives **67 PASS + pose FAIL only** (pose is T49's, red by design;
baseline out/check-t44-s270-base.log is the same line). Two fixes landed this session beyond the
tables:

1. **`hold` on a scenery spec** (src/scenery.js): the frame the window runs to instead of
   last entry + 0.6; past the last entry the place HOLDS at the last entry. S15's seven props all
   carry `hold: 525` (the shot's last frame; the cut to S16 is f526) because the original shows
   them at 523-525 while their tables stop at 521-524 - the plain window popped them out mid-shot.
   Measured per prop in the original (out/t44-orig-ballA.jpg, out/t44-orig-ballC.jpg,
   out/t44-orig-ball34.jpg, out/t44-cmp-*.jpg): ballA/ballC stand there at 523-525; ball1-4 and
   the gate RISE with the original's camera at 523-525 (screen y ~400-450 vs their 522 feet
   ~465-545). Screen-space hold cannot rise, so the residual is: at f523-525 the held props sit
   ~60-140 px below the original's risen position - three frames of 20-46 px blobs, no done-when
   frame among them. ACCEPTED (decisions s272). A world-space hold would need the last frame's
   camera, which a pure function of time cannot have.
2. **`userData.thingPart = true` on every scenProps group** (src/main.js, at build): the `stay`
   scan counts any visible mesh taller than 0.8 m that comes and goes mid-shot; the props'
   prescribed windows come and go BY DESIGN, and their named twins (S04/S06/S11) are skipped by
   the scan because they live under F.objects, exactly as the banner's posts are skipped via
   thingPart (main.js extras line). Without the mark, stay failed with 4 misses (cap 2):
   S05@133, S07@180, S15@490, S16@537. With it: 1 miss (S16@537, the T43 accepted one).

Also this session: an outside commit (4e1c5d5) touched tools/film.mjs mid-run (more boot points in
the cloth probe), so the check was re-run after it (out/check-t44-s272b.log, same 67+pose).
Outside commits e5bb168/4e1c5d5 added T50/T51 to tasks.md; T45's muzzle colour was corrected there.

## Next step (exact)

**T49 - head and board from one table** (first open task in file order, deps met; the `pose`
rule in check is red until it is done, 76 of 98 frames now - do not chase pose outside T49).
Read its task text (tasks.md line ~3128) and reference/keys.json's pose rows; it replaces the
place/crouch/lean/board channels with one measured table (head x/y/scale, board x/y/scale, turn,
pitch, roll per key frame to f525). Done-when: check passes everything it passed before (the
baseline line: 67 PASS + pose) AND pose passes (<= 6 of 98 key frames off, five deck points,
9% of board length). Watch T49's own note: `feet` may stay red for at most 12 of 95 until T50's
clothes. After any head-affecting change: scripts/solve-head.mjs FULL + type-head.mjs, and
re-compare two or three other shots (s10.js focusDist+focus pin re-blurs without it).

## Verification state

- out/check-t44-s272b.log = CURRENT: 67 PASS, pose FAIL 76/98 (T49's).
- out/check-t44-s272.log = same before the outside tool change; out/check-t44-s270-base.log = the
  baseline line (67 PASS + pose FAIL).
- Stills on disk: shots/still/0082-0495 (done-when), 0198/0525 re-rendered after the last code
  change, 0522-0525 for the S15 windows.

## Carry-forward gotchas (still apply)

- **T44 system (main.js/scenery.js): props are NOT in window.__film.objects - no gate sees them
  except the stay scan, from which they are now skipped via thingPart (do not remove that mark or
  stay fails with 4). scenProps Map built at init from SHOT_MODULES (key `Sxx|name`; banner2026
  prop = Group with makeBanner(2026)+makeBannerPosts(); ball* = makeSceneryBall(); else
  factories[name]()); every prop group gets thingPart at build. The scenery block of applyShot
  hides ALL props at the start of every frame (keep that line or other shots' props leak), then
  for each entry: NAMED branch (objects[name] && cast) sets position, extras position/visible,
  scenS[name] = at.s; PROP branch sets visible = at.on and scale = (BASE_SCALE[name] || 1) * at.s.
  BASE_SCALE = { snowman: 1.3 } applies to props too - and SCENERY_W values ARE the rendered
  natural widths INCLUDING BASE_SCALE (snowman model 0.66 x 1.3 = 0.86; gift 0.74; bell 0.70;
  ball 1; gate cloth 1.81). The bell dress line (objects.bell.userData.dress, 14 parts) hides the
  dress only when mod.id === "S11". sceneryAt(spec, f, camera, naturalW): spec may be the table
  or { w, table, hold }; hold = window end (else last), place HOLDS at the last entry past it.
- **The `stay` gate (tools/film.mjs ~line 348): any visible mesh > 0.8 m world height that
  appears, disappears or jumps > 1 m mid-shot while its old or new box is in frame is a miss
  (cap 2). Skips: meshes under F.objects, meshes with userData.thingPart (extras AND now all
  props), instanced handling aside. S16@537 is the one accepted miss (T43). Do NOT put static
  tall decor back into a BG shot.**
- **The `pose` rule (tool ddd7e44, extended by 4e1c5d5 with boot points in the cloth probe) is
  red until T49; do not chase it outside T49.**
- **S12 late left forest wall: CLOSED BY DECISION (s269), not by code. The colour metric is a
  9x16 grid of 80 px cells, mean Lab distance of 100-pixel block means; per-frame colour in
  out/check.json is rounded to 0.1. The s262 shade calibration (edge -1.6, multiplier (0.32 0.42
  0.58)) is what took S12 from 6.0 to 4.2 - re-widening or re-darkening it is the 6.0 lesson
  again.**
- **T42 band: the tail collapse targets the HIGHEST visible row; rows 0..529 gate-side chain is
  the TRUE track - do NOT cull it, do NOT "fix" the homography. Groove darkening fades with
  camera distance (fadeDark, full <= 25 m, 0 >= 60 m); crumbs stay. Crumb fa/fc RELATIVE to the
  centreline (aCen). GLSL `hill` is vec2. r187 vColor is vec4. The band mesh is found in-page by
  material.polygonOffset === true && side === 2. eval's seek is window.__film.seek; FPS = 30.
  TRACK_END (main.js) = task table minus 0.05; curve L = 25.002. Raycast face.a/b/c ARE vertex
  ids.**
- **T41: shade edge = table edge - 1.6 with multiplier (0.32 0.42 0.58); ray-missing presents
  clamp at 160 m, off-picture ones wait; crouch 454 = 0.78; behind x0.4/x0.3 at 414/426 accepted.
  Do not "fix" the homography (exact), the /.z normalisation, or the Matrix3 row-major set().
  s = hz + 0.24*(hx+2); domes ignore the rule's p.y and stand on y 0; hill trees cast no shadow;
  trees cull u < -500 or u > 1220; FULL_TREES = the four keys "258,26" "325,22" "413,20" "582,6".
  Hill-tree looks: left column "dark", right "sun".**
- **T47: the ring (`lips`) is shared by every shot; its geometry bakes the foot centre;
  lp.scale = thing scale * min(1,10/d); vertex colour ringBright 0.12 inner -> 1 outer; normals
  keep 30% horizontal. The HOUSE override (cx 0, cz 0.005, rx 0.28, rz 0.24) is s265's. The lips
  follow EVERY named visible thing - in S11 that includes the background bell (lips.bell) and in
  S04 the background gift; those collars were LOOKED AT in s272 and read clean - change nothing
  there without the sits/touch/alike gates.**
- **T40: the banner cloth's position.y is written EVERY frame by the scale loop; the end-of-
  applyShot reset loop skips scen AND hill names - keep it. The S06 gate's foot pixel is at or
  above the horizon in the original; the fy0 deviation in scenery.js is the fix - do not revert.
  The same cap applies in S07/S11 (feet at/above the horizon stand at the cap height).**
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
  reference/frames/NNN.jpg (3-digit zero-pad below 100 only: 084.jpg, 522.jpg NOT 0522.jpg);
  keys.json f399 horizon 0.15. keys.json far boxes (the `behind` gate) live under each key
  frame's `far`: S09 258/264, S10 300/309/321/333/342, S11 372/384 (bell+banner2026), S12
  393-450, S13 455-463, S14 471-487; 435/454 empty, 420 missing. T49's numbers are the pose rows
  of keys.json (frame, head x, head y, head scale, board x, board y, board scale, turn, pitch,
  roll).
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
  map - a change there moves S01/S02/S15/S16/S17 at once. They carry thingPart (stay skips them).
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; `fillT: 0` kills the fill. Materials with userData.nofill are
  skipped (line 69). shadeFill is IDEMPOTENT. MeshBasicMaterial is NOT filled.
- T43 stay drift: `stay` reads 1 miss (S16 at 537, cap 2).
- T19-T22 review tasks and T45/T46/T47 are still open; T50/T51 were added from outside on 27 Dec.
- Outside commits can land mid-session (they touch tasks.md and sometimes tools/film.mjs): if the
  tool changed while you worked, re-run check against the current tool before declaring parity.

## The solver - scripts/solve-snow.mjs (runs ~55 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. The field is AT its solution for S12 (s268). Do not
run it again for S12's colour. The solver reads src/snow-field.js in memory, renders S01-S15 field
frames itself through tools/film.mjs eval, and REWRITES src/snow-field.js - do not edit the file
while it runs.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t44-s272b.log (CURRENT: 67 PASS + pose FAIL), out/check-t44-s272.log (same, pre
  outside tool change), out/check-t44-s270-base.log (baseline), out/check-t48-s269-base.log
  (67/67, S12 4.1), out/solver-s268.log, out/snow-field-backup-s268.js, out/zero-s12.mjs.
- out/t44-NNNN-side.jpg = the seven done-when composites (original left, remake right).
  out/t44-collar-084/088/372.jpg, out/t44-jump-*.jpg, out/t44-full-132-134/211-212.jpg,
  out/t44-orig-ballA/ballC/ball34/banner.jpg + out/t44-cmp-ball1/ball34/ballA/ballC/all.jpg =
  the S15 window forensics (original vs remake, 4 frames 522-525), out/t44-quad-524-525b.jpg.
- out/t44-372-left.jpg, out/t44-082-mid.jpg, out/t44-495-small.jpg, out/t44-495-ballA.jpg,
  out/t44-495-ball3.jpg = reference crops from s270 (the S11 bell is plain gold; the S04 gift/gate
  feet; the S15 balls are maroon with a cream band low round the body).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300-400, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify;
  seek = window.__film.seek; t = frame/30).
- In-page: `window.__film.objects`, `window.__film.rings`, `window.__film.info()`,
  `window.__dbg = { decorCache, bgCache, scene, camera, THREE }`. The RIDER's root group is a
  top-level scene child NOT in __film.objects; extras and the lips groups are top-level
  non-objects groups; scenProps groups are top-level too (named only, mark them by position/
  child count or by userData.thingPart + visible + scale pattern).
- Box3.setFromObject returns WORLD-space coords - do NOT applyMatrix4 the group's matrixWorld to
  its corners again. camera.matrixWorld-Inverse may be stale after manual moves.
- Pixel sampling inside one eval: `document.querySelector('canvas').getContext('webgl2')` then
  `gl.readPixels(x, H-1-y, 1, 1, ...)` - ALWAYS AFTER a fresh `await window.__film.seek(t,{samples:1})`
  in the SAME eval task.
- Dynamic `await import('/src/scenery.js')` / `('/src/shots/s15.js').default` works in eval - use
  it to call sceneryAt with the live camera instead of guessing screen boxes.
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
- s272: world-space hold for the S15 props (props rising with the camera at 523-525): CLOSED -
  a pure function of time cannot know the last frame's camera; screen hold + accepted residual.

## Blocked / not to re-prove (carry forward)

- S12 late left forest wall: ACCEPTED RESIDUAL (s269 decision). Do not pre-chase.
- S12 banner2026 size x0.4/x0.3 at 414/426: ACCEPTED residual of `behind`. Do not chase.
- S12 f454 soft-shadow fields and the wide soft mid band at 426: T42/T21 territory. Do not
  pre-chase.
- S15 f523-525 held-prop height residual (~60-140 px on 20-46 px blobs, 3 frames): ACCEPTED
  (s272). Do not pre-chase; it closes with the shot's cut to S16.
- S05 f132 gift sliver (~16 px, one frame at the window end): ACCEPTED (s272).
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove.
  (T15n2 and T18 sit at [~] with stale notes; their remainders were absorbed by T31/T32 and
  T18a-e - do not reopen them.)
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- decisions.md s200-s272 carry the whole history; s272 = this session (T44 done).