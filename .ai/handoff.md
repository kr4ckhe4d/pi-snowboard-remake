# Handoff

## Current state (session 276 end)

**T49 is [~]. The headline is FIXED: the NaN is gone and `pose` now PASSES (all 98 frames), and
`ground`, `deck` (bend 35, rise 0.07), `feet` (6/95) all PASS. Check is 67 PASS; the ONLY red rule
is `spray` (4 of 20 frames): S01 f24/f28/f30 at 22/19/15 white fields and S10 f345 at 33 (a frame
is bad when >14 fields; at most 3 frames may be bad). Everything else in the 68-rule check is
green. FIX SPRAY next - it is the single blocker to ticking T49.**

Committed this session: the NaN fix (71a53b0.. plus a follow-up), then the effects + shot-table
work (commit at the end of this session). out/check-t49-s276*.log are this session's runs;
out/check-t49-s276d.log was run with CLOTH=1 and prints every measured frame's white-field count
on one line (use it to see the margins: 169:11, 512:9, 9:7, 21:4 are the nearest to the 14 line).

## THE SPRAY BUG (first job next session)

The 4 bad frames and what is NOT them:
- S01 f24/f28/f30 (22/19/15 fields, x ~320-600, y ~560-760). I cut the mist (n 120->90,
  size 0.24->0.16, op 0.05->0.035) and the counts did NOT move AT ALL - so the mist is not the
  source. At baseline (old placement) these frames were <=14 and spray passed; the new T49
  placement moved the rider, so the white there is most plausibly the rider's own white elements
  (cream trousers, the white deck prints, the boots' white sole line) or ambient snow grains now
  landing on cells where the original shows plain snow. The gate does NOT exclude the rider (only
  the named "things" boxes), so any white of ours over the original's plain snow counts.
- S10 f345 (33 fields, x 120-600, y 600-800). Was 94 before tuning, now 33. The take-off burst and
  the `glitter` window (f0 344, n 1200) both fire here; the side-throw grains and the glitter cloud
  spread left across the snow. Needs the same forensics.

Forensics recipe: run `CLOTH=1 node tools/film.mjs check > out/check-spray.log 2>&1` to get the
per-frame counts, then sample our frame's pixels around the flagged boxes with eval + gl.readPixels
(fresh seek in the same eval) to see WHICH object is white (trousers vs prints vs grains vs glitter).
Compare against reference/frames/NNN.jpg. Do NOT "fix" it by editing tools/film.mjs or loosening
LIMIT.spray. Likely levers (all cosmetic, none touch pose): shrink or remove the white deck prints'
contribution at S01, reduce the S10 glitter n / the burst ng, or pull the ambient snow back. NOTE
the `alike` gate pins thing albedos and the rider's cloth is T50's - do not darken the trousers to
please the spray gate; find the true white source first.

## What is done (this session, T49 continued)

1. **NaN FIXED (the blocker from s275).** `Quaternion.multiply()` was given an `Euler` (no `.w`) in
   BOTH `poseBoardEdge` and the placement block of src/main.js -> NaN root/board/head/torso matrices
   -> the computeBoundingSphere errors and the NaN Points/neck-tube geometries. Fix: added
   `_peq = new THREE.Quaternion()` scratch; both sites now
   `.multiply(_peq.setFromEuler(_pe))`. Probe at f15 returns `bad:[]`, finite root/board. Committed.
2. **src/effects.js**: `flight(pc, w, i, seed0, tf, anchor, vel, pathAt, right)` gained the side
   throw - `w.off` offsets the origin along the camera's `right`, `w.speed * w.side` is added as a
   velocity (units/s) along `right` to px/pz. `update()` destructures `right, jumps, edgeAt` and has
   `burstVel(w)`: a burst at f takes edge(A-3)->edge(A) when f in [A-4,A+1] of a jump [A,B], else
   edge(B)->edge(B+3) when f in [B-1,B+4], else ctx.vel (displacement / 0.1 s). The burst loop
   branches: windows with `side`/`soft` run window-driven passes (n->spray with the window's own
   size/op, ng->grain at size 0.03/op 0.8, `w.soft`->a second softer spray pass, no T29 caps);
   other bursts keep the three capped passes but now use `bv`.
3. **Shot tables**: s06 spray life 18->9; s06 burst = the side spec (tuned down: size 0.1, op 0.22,
   lift 0.4, speed 0.6, soft size 0.07/op 0.1) - it now PASSES spray (169 gone). s10 burst = the
   side spec (tuned: ng 260, size 0.1, op 0.18, speed 0.5, soft n 60/op 0.1) - 345 improved 94->33
   but still red. s01 mist op 0.035, n 90, size 0.16.

## Next step (exact order)

1. Diagnose + fix the spray gate (above). Get it to <=3 bad frames; re-run the full check.
2. Then the T49 done-when frames, looked at large beside reference/frames/NNN.jpg: f21 f66 f84
   f102 f114 f156 f180 f192 f194 f196 f198 f201 f204 f231 f300 f333 f393 and EVERY frame f341-f360
   (board stands/turns/tips, boots point, head looks as there). Then S07 and S10 strips frame by
   frame (nothing jumps frame to frame). Then scripts/solve-head.mjs FULL and type-head.mjs (the
   head's place moved with the placement).
3. Only when check is fully green (feet may stay red up to 12/95) tick T49 [x].

## Verification state

- out/check-t49-s276c.log = 67 PASS, spray FAIL (4 frames). out/check-t49-s276d.log = same run with
  CLOTH=1 (per-frame counts). out/check-t49-s276.log / -b.log = earlier runs (5 then 4 bad frames).
- Baseline before T49 code: out/check-t49-s275-base.log (67 PASS + pose FAIL 76/98, spray PASS).
- Stills on disk: shots/still/0102,0198,0351,0167,0168,0342,0343,0169,0345,0028 (24-sample).
- Composites out/t49-s276-*.jpg (102/198/351 full, b167/b168/b342/b343, c169/c345/c028, d28/d345).

## Carry-forward gotchas (still apply)

- **The `pose` rule now PASSES; do not reopen the placement math. The NaN was multiply(Euler), not
  the placement logic.** The board Euler YXZ in the channels (capybara.js); the T49 placement writes
  board.QUATERNION directly (camera * Euler(roll,turn,pitch,YZX)). Boot toes along board LOCAL Z;
  the contact line's five underside points use local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11)
  - UNCHANGED by T49.
- **The `spray` gate counts 20px cells that are white where the ORIGINAL shows plain snow; it does
  NOT exclude the rider, only the named "things" boxes. LIMIT.spray=14 fields/frame, sprayMiss=3
  frames. `CLOTH=1` prints every measured frame's count.**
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
- Outside commits can land mid-session (they touch tasks.md and sometimes tools/film.mjs): if the
  tool changed while you worked, re-run check against the current tool before declaring parity.

## The solver - scripts/solve-snow.mjs (runs ~55 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. The field is AT its solution for S12 (s268). Do not
run it again for S12's colour. The solver reads src/snow-field.js in memory, renders S01-S15 field
frames itself through tools/film.mjs eval, and REWRITES src/snow-field.js - do not edit the file
while it runs.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t49-s276c.log (67 PASS, spray FAIL 4), out/check-t49-s276d.log (CLOTH=1 per-frame
  counts), out/check-t49-s275-base.log (baseline 67 PASS + pose FAIL), out/check-t44-s272b.log,
  out/check-t48-s269-base.log (67/67, S12 4.1), out/solver-s268.log, out/snow-field-backup-s268.js,
  out/zero-s12.mjs, out/t44-*.jpg, out/t48-*.js / out/t48-place.mjs (reverted S12 wall recipe).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300-400, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg (4-digit pad); `compare Sxx [--zoom rider]`;
  `strip Sxx`; `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with
  JSON.stringify; seek = window.__film.seek; FPS = 30; rider root = window.__rig.rider).
- In-page: `window.__film.objects`, `window.__film.rings`, `window.__film.info()`,
  `window.__dbg = { decorCache, bgCache, scene, camera, THREE }` (an OBJECT at runtime - it is an
  array only before init finishes; do not call .slice on it). The RIDER's root group is a
  top-level scene child NOT in __film.objects; extras and the lips groups are top-level
  non-objects groups; scenProps groups are top-level too.
- Box3.setFromObject returns WORLD-space coords - do NOT applyMatrix4 the group's matrixWorld to
  its corners again. camera.matrixWorld-Inverse may be stale after manual moves.
- Pixel sampling inside one eval: `document.querySelector('canvas').getContext('webgl2')` then
  `gl.readPixels(x, H-1-y, 1, 1, ...)` - ALWAYS AFTER a fresh `await window.__film.seek(t,{samples:1})`
  in the SAME eval task.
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
- s276: the task's literal side-burst sizes (S06 size 0.24/op 0.4) render as cotton balls and trip
  the spray gate; the tuned-down values (size 0.1/op 0.22) pass at S06. The S01/S10 spray red is
  NOT the burst/mist size - see the spray bug above.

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
- decisions.md s200-s276 carry the whole history; s273 = T49 recon; s274 = T49 data layer;
  s275 = T49 placement + NaN open; s276 = NaN fixed, pose green, spray is the sole red.