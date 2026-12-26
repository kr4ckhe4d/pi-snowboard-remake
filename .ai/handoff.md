# Handoff

## Current state (session 277 end)

**T49 is [~]. The spray gate is STILL the sole red rule (67 PASS otherwise). This session did the
forensics and a half-fix: the sources are PROVEN (see below) and three edits are on disk and
committed (f573147), but the counts are only down to ~24/18/17 (S01 f24/28/30, my proxy) and ~27
(S10 f345) - the gate limit is 14. The band is still too weak and too pink, and a bright/pink
read at y 640-740 appeared that needs checking. NEXT SESSION: finish the spray fix (tune the S01
shade blob + look at y 640-740 + maybe more burst cut), get spray to <=3 bad frames, re-run the
full check, then the T49 done-when frames (f21..f360), the S07/S10 strips, solve-head/type-head.**

Committed this session: f573147 (dome pull-back + S01 shade ellipse + S10 burst halved +
decisions line). No check run since the edits - only 24-sample stills and my proxy script.

## THE SPRAY FIX - what is proven and what is left

PROVEN SOURCES (scene-remove probes, recipe below):
- S01 f24/28/30 (gate 22/19/15): the white band x 400-600 y 540-620 is (a) the DECOR domes'
  white flanks (raycast: d3 [6,-24] at 22-24 m covers y 540-600; d0 [1.6,-32] covers y 540-560)
  and (b) plain unshaded ground snow at 15-34 m (y 560-620) where the ORIGINAL carries its blue
  mid-ground shade band (ref L 55-80 there, sunlit white resumes y 640+). NOT the mist (counts
  identical with effects.group removed), NOT snowAir, NOT the rider (only the single (320,740)
  cell is the rider's). With decor removed the count is 1.
- S10 f345 (gate 33): the take-off burst plume right of the rider (x 340-600 y 740-800) plus a
  few soft-pass grains left. With effects.group removed the count is 2.
- Baseline context: at T49 baseline f24/28 were ALREADY 21/16 (bad frames, tolerated 3 with 169);
  T49 pushed f30 over and 345 over, making 4 bad. sprayMiss = 3.

EDITS ON DISK (commit f573147):
1. src/shots/s01.js: the three near domes moved to z -36 ([1.6,-36], [-3.4,-36], [6,-36]; d2
   [0,-40] and [-7,-28] unchanged). At 36 m a dome base projects at y ~557, above the gate rows.
2. src/shades.js: SHADE_BLOBS gains S01: [[2.0, -28.5, 0, 2.0, 4.6, 0.55]] - one soft ellipse on
   the snow at 24-34 m, x 0..4 m. Blend is in src/scene.js (~line 400): diffuse *= mix(1,
   uShadeCol, sh), sh = s*falloff; SHADE_COL_DEFAULT [0.345,0.46,0.69]; a shot may tint with
   mod.shadeCol (main.js:200 setShade(mod.id, mod.shadeCol) - look at s02.js for the pattern).
3. src/shots/s10.js: burst at f342 halved: n 120, ng 150, life 4, size 0.09, op 0.11,
   soft { n 36, size 0.06, op 0.06 }.

MEASURED AFTER EDITS (24-sample stills + out/spray-forensics.py proxy, no gate exclusions;
the gate reads ~9 lower at S01 and ~11 lower at S10 because of its thing-box exclusions):
f24 31->24, f28 28->18, f30 25->17, f345 44->27. So gate estimates ~15/9/8/~16-20: f345 and
possibly f24 still bad. CROP READ (out/spray-band-24b.jpg): the shade band is there but too
weak and PINK (not the original's blue), the dome lobe now sits x ~600-680 (original 540-720,
close), and the snow at y 640-740 reads pinker/brighter than the original (white flag rows
32-37 appeared - CHECK FIRST that shots/still/0024-0030.jpg are fresh renders from after
f573147; the second `still` run printed only its last line).

NEXT SESSION EXACT ORDER:
1. Re-render stills f24 f28 f30 f345 --samples 24 (fresh), run out/spray-forensics.py, look at
   out/spray-band-24b.jpg-style crops (script inside spray-forensics.py prints cell rows).
2. Tune the S01 blob: strength 0.55 -> ~0.75 and/or a bluer shade via S01 mod.shadeCol (check
   s02.js for how shadeCol is typed); extend rB 4.6 -> ~5.5 to cover gate rows 28-30 (y 560-620)
   but NOT y >= 640 (original sunlit white there; over-darkening trips the `soft` gate - my proxy
   dark10 count is ~110 at f24, too crude to trust; the gate's own soft line is the truth).
3. Investigate the y 640-740 bright/pink read: compare the crop against reference/frames/024.jpg;
   if it is my sunlit snow too bright/pink there it may be pre-existing colour (baseline gate box
   said y 560-620 only) - if it is new, find which edit caused it (dome pull-back cannot brighten
   y 640+; suspect the stills were stale or the blob's melt edge).
4. If f345 still >14: cut the burst once more (op 0.11 -> 0.08, n 120 -> 90) - the original's
   take-off powder is thin; keep some spray for the done-when frames f341-360.
5. Target: <=3 bad frames (f24 may stay bad as the third, as at baseline). Then FULL check
   (CLOTH=1 for per-frame counts): out/check-t49-s277.log. Watch: soft, shade*, colour, backdrop,
   trees, stay, alike (the blob and domes are background; alike pins thing albedos - untouched).
6. Then T49 done-when: frames f21 f66 f84 f102 f114 f156 f180 f192 f194 f196 f198 f201 f204 f231
   f300 f333 f393 + EVERY frame f341-f360 looked at large beside reference/frames/NNN.jpg; then
   S07 and S10 strips frame by frame; then scripts/solve-head.mjs FULL and type-head.mjs.
7. Only when check is fully green (feet may stay red up to 12/95) tick T49 [x].

## The probe recipe (works, reuse it)

In one eval: capture object references FIRST (s.children[7]=ground, [8]=sky, [9]=snowAir,
[10]=effects, [12]=rider root, [21]=banner cloth, [23]=banner posts, [57]=S01 decor); then
`s.remove(ref)`; `await F.seek((f-1)/30,{samples:1}); await F.seek(f/30,{samples:4})` (the frame
before is needed - readPixels only shows the last drawn frame and applyShot re-attaches decor
children every frame); count with gl.readPixels downsampled to 36x64 + the gate's lab L formula
vs reference/frames L grids embedded in out/refL.json (out/probe-spray2.js / probe-spray6.js are
working drivers; out/probe-ray2.js raycasts with a visible-filter and reports top-level index +
bounding boxes of hits). NEVER remove by index after any re-add (the index shifts). `visible=
false` on decor children does not work (applyShot). film.mjs eval wraps the argument in
`(async () => (EXPR))()` - one expression only, no stray `;`.

## What is done (history, newest first)

- s277: spray forensics (above); dome pull-back, S01 shade ellipse, S10 burst halved. COMMITTED.
- s276: NaN fixed (Quaternion.multiply was given an Euler; _peq.setFromEuler scratch in
  poseBoardEdge + placement block of main.js); pose PASS (98/98), ground/deck/feet PASS; effects
  flight() side throw + burstVel + window-driven side/soft passes; s06 burst passes spray (169
  gone); s10 burst tuned 94->33; s01 mist op 0.035 n 90 size 0.16.
- s275: placement code in main.js (poseAt placement, boot toe rule, edge anchor, poseBoardEdge);
  NaN regression opened (fixed in s276).
- s274: data layer src/pose.js (poseAt monotone cubic Hermite), headcalm CALM jump/heads rows +
  half-frame room, CHEST/HANDS_S10 + HEM S10 from keys.json; scripts/make-t49-data.mjs.
- s273: T49 recon, baseline out/check-t49-s275-base.log (67 PASS + pose FAIL 76/98).

## Verification state

- out/check-t49-s276c.log = 67 PASS, spray FAIL (4 frames); -d.log = CLOTH=1 per-frame counts
  (24:22 28:19 30:15 ... 345:33; nearest margins 169:11, 512:9, 21:4).
- out/check-t49-s275-base.log / s273-base = baseline (f24 21, f28 16, 169 20 = 3 bad, PASS).
- Stills on disk (s277, AFTER f573147? VERIFY): shots/still/0024,0028,0030,0345.jpg (24 samples);
  earlier 0102,0198,0351,0167,0168,0342,0343,0169. Composites out/t49-s276-*.jpg, out/spray-*.jpg,
  out/spray-band-24.jpg (before fix), out/spray-band-24b.jpg (after fix).
- Proxy scripts: out/spray-forensics.py (cell rows per frame), out/refL.json (ref L grids for
  24/28/30/345), out/probe-spray*.js.

## Carry-forward gotchas (still apply)

- **The `pose` rule PASSES; do not reopen the placement math. The NaN was multiply(Euler), not
  the placement logic.** The board Euler YXZ in the channels (capybara.js); the T49 placement
  writes board.QUATERNION directly (camera * Euler(roll,turn,pitch,YZX)). Boot toes along board
  LOCAL Z; the contact line's five underside points use local (0,0.015,0), (+-0.24,0.015,0),
  (0,0.015,+-0.11) - UNCHANGED by T49.
- **The `spray` gate counts 20px cells that are white (L>87) where the original is >4 darker;
  it does NOT exclude the rider, only the named "things" boxes; rows start at ceil((y0+45)/20);
  LIMIT.spray=14 fields/frame, sprayMiss=3 frames. `CLOTH=1` prints every measured frame's count.**
  Its white source in S01/S10 is now proven (above) - background geometry and the burst, not the
  mist or the rider.
- **T49 system: props are NOT in window.__film.objects - no gate sees them except the stay scan,
  from which they are skipped via thingPart (do not remove that mark or stay fails with 4).
  scenProps Map built at init from SHOT_MODULES (key `Sxx|name`); every prop group gets thingPart
  at build. The scenery block of applyShot hides ALL props at the start of every frame (keep that
  line), then per entry: NAMED branch sets position/extras/scenS; PROP branch sets
  visible = at.on and scale = (BASE_SCALE[name] || 1) * at.s. BASE_SCALE = { snowman: 1.3 };
  SCENERY_W values ARE the rendered natural widths INCLUDING BASE_SCALE. The bell dress line
  (objects.bell.userData.dress) hides the dress only when mod.id === "S11". sceneryAt(spec, f,
  camera, naturalW): spec may be { w, table, hold }; hold = window end; past the last entry the
  place HOLDS at the last entry. S15's seven props carry hold: 525.**
- **The `stay` gate: any visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m
  mid-shot while in frame is a miss (cap 2). Skips meshes under F.objects and userData.thingPart.
  S16@537 is the one accepted miss. Do NOT put static tall decor back into a BG shot.**
- **S12 late left forest wall: CLOSED BY DECISION (s269). The s262 shade calibration (edge -1.6,
  multiplier (0.32 0.42 0.58)) is what took S12 from 6.0 to 4.2 - re-widening or re-darkening is
  the 6.0 lesson again.**
- **T42 band: the tail collapse targets the HIGHEST visible row; rows 0..529 gate-side chain is
  the TRUE track - do NOT cull it, do NOT "fix" the homography. Groove darkening fades with camera
  distance (fadeDark, full <= 25 m, 0 >= 60 m); crumbs stay. Crumb fa/fc RELATIVE to the centreline
  (aCen). GLSL `hill` is vec2. r187 vColor is vec4. The band mesh is found in-page by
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
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` =
  [[banner2027, 488,496]]; frames 141/378 have no keys boxes; 526 only banner2027; sheets
  reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg;
  reference/frames/NNN.jpg (3-digit zero-pad below 100 only: 084.jpg, 522.jpg NOT 0522.jpg);
  keys.json f399 horizon 0.15. keys.json far boxes (the `behind` gate) live under each key
  frame's `far`. T49's numbers are the pose rows of keys.json.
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
- T19-T22 review tasks and T45/T46/T47/T50/T51/T52 are open; T51 says "do it after T49 and T50".
  T52 owns the opening's trees/hills/sky/blue shade redo - the s277 dome pull-back and shade
  ellipse are spray-gate levers only, do not polish S01's background further.
- Outside commits can land mid-session (they touch tasks.md and sometimes tools/film.mjs): if the
  tool changed while you worked, re-run check against the current tool before declaring parity.

## The solver - scripts/solve-snow.mjs (runs ~55 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. The field is AT its solution for S12 (s268). Do not
run it again for S12's colour. The solver reads src/snow-field.js in memory, renders S01-S15 field
frames itself through tools/film.mjs eval, and REWRITES src/snow-field.js - do not edit the file
while it runs.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t49-s276c.log (67 PASS, spray FAIL 4), out/check-t49-s276d.log (CLOTH=1 per-frame
  counts), out/check-t49-s275-base.log (baseline), out/check-t49-s273-base.log;
  out/spray-forensics.py + out/refL.json (cell-row proxy), out/probe-spray2/4/5/6.js (scene-remove
  drivers), out/probe-ray2.js (visible-filter raycast), out/spray-band-24.jpg / -24b.jpg (crops).
- out/check-t44-s272b.log, out/check-t48-s269-base.log (67/67, S12 4.1), out/solver-s268.log,
  out/snow-field-backup-s268.js, out/zero-s12.mjs, out/t44-*.jpg, out/t48-*.js.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300-400, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg (4-digit pad); `compare Sxx [--zoom rider]`;
  `strip Sxx`; `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with
  JSON.stringify; seek = window.__film.seek; FPS = 30; rider root = s.children[12], NOT
  window.__rig.rider for scene indexing - __rig.rider is an inner group with no top-level index).
- In-page: `window.__film.objects`, `window.__film.rings`, `window.__film.info()`,
  `window.__dbg = { decorCache, bgCache, scene, camera, THREE }` (an OBJECT at runtime - it is
  an array only before init finishes; do not call .slice on it). The RIDER's root group is a
  top-level scene child (index 12 at S01) NOT in __film.objects; extras and the lips groups are
  top-level non-objects groups; scenProps groups are top-level too; decor group idx 57 at S01.
- Box3.setFromObject returns WORLD-space coords - do NOT applyMatrix4 the group's matrixWorld to
  its corners again. camera.matrixWorld-Inverse may be stale after manual moves.
- Pixel sampling inside one eval: `document.querySelector('canvas').getContext('webgl2')` then
  `gl.readPixels(x, H-1-y, 1, 1, ...)` - ALWAYS AFTER a fresh `await window.__film.seek(t,{samples:1})`
  in the SAME eval task (and seek to a DIFFERENT frame first when the frame was already drawn).
- Dynamic `await import('/src/scenery.js')` / `('/src/shots/s15.js').default` / `('/src/pose.js')`
  works in eval - use it to call sceneryAt / poseAt with the live camera instead of guessing.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules/three - out/*.mjs tests and scripts/*.mjs can import src
  modules and three (r187). (Models need `document` - they cannot be built in plain node.)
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
- s276: the task's literal side-burst sizes (S06 size 0.24/op 0.4) render as cotton balls and
  trip the spray gate; the tuned-down values (size 0.1/op 0.22) pass at S06.
- s277: the S01 spray white is NOT the mist and NOT the rider (proven by scene-remove probes);
  hiding via `visible=false` or index-based removal after a re-add gives FALSE "no change"
  readings - capture references first and re-seek to another frame before the frame under test.

## Blocked / not to re-prove (carry forward)

- S12 late left forest wall: ACCEPTED RESIDUAL (s269 decision). Do not pre-chase.
- S12 banner2026 size x0.4/x0.3 at 414/426: ACCEPTED residual of `behind`. Do not chase.
- S12 f454 soft-shadow fields and the wide soft mid band at 426: T42/T21 territory. Do not
  pre-chase.
- S15 f523-525 held-prop height residual (~60-140 px on 20-46 px blobs, 3 frames): ACCEPTED
  (s272). Do not pre-chase; it closes with the shot's cut to S16.
- S05 f132 gift sliver (~16 px, one frame at the window end): ACCEPTED (s272).
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- decisions.md s200-s277 carry the whole history; s273 = T49 recon; s274 = T49 data layer;
  s275 = T49 placement + NaN open; s276 = NaN fixed, pose green, spray sole red;
  s277 = spray sources proven + half-fix on disk.