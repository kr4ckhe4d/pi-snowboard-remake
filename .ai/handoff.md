# Handoff

## Current state (session 275 end)

**T49 is [~] - PLACEMENT CODE IS IN main.js AND capybara.js BUT THE PAGE NOW THROWS NaN
GEOMETRY ERRORS. FIX THAT FIRST.** Committed 2709d00 (capybara.js) + one more commit this session
(main.js placement/effects + this handoff). Baseline check out/check-t49-s275-base.log: 67 PASS +
pose FAIL 76/98 (the data layer alone moved nothing; errors line PASSED at baseline).

**THE BUG (unsolved, first job next session):** after this session's code, `seek` produces
`THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN` (3 console errors, page
errors gate fails). Probe recipe:
`node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(0.5, { samples: 1 }); const D = window.__dbg; const bad = []; D.scene.traverse(o => { const p = o.geometry?.attributes?.position; if (!p) return; for (let i = 0; i < p.array.length; i++) if (!Number.isFinite(p.array[i])) { bad.push((o.name || o.type) + ':' + p.count); break; } }); return JSON.stringify(bad); })()" --t 2.0`
Result this session: `["Points:180","Points:4000","Points:4000","Mesh:54","Mesh:320"]`.
Mesh:320 IS the neck tube (10 rings x 32, updateNeckTube in capybara.js) - it reads head.matrixWorld,
body.matrixWorld and torso.scale, so a NaN matrix/scale upstream shows up there. The Points pools are
the effects pools (spray/sprayGrain/mist) - they read `anchor` and `vel`. NOTE the errors fire at
page INIT (init() calls applyShot(S01, 0) + film.draw), and the pools keep stale NaN once written
(rider-hidden shots do not rewrite them), so debugging must happen on a rider frame right after a
fresh load. Hypotheses, in order: (H1) `anchor`/`vel` NaN - anchor is now
`rider.board.localToWorld(_anchor.set(0, 0.03, +-0.13))` and vel from `poseBoardEdge(mod, tf +- 1.5)`;
(H2) the placement's head/body matrices NaN - check `rider.board.quaternion`, `rider.root.position`,
`rider.head.position`, `rider.body.scale`, `rider.torso.scale` in one eval at f15; (H3) something in
the NEW board geometry (but the board mesh 1584 verts was NOT in the bad list, so H3 is unlikely).
Print the numbers, find the first NaN, fix, then run the full check.

## What is done (this session, T49 continued)

1. **src/models/capybara.js** (committed 2709d00):
   - `export function riderCentres(rider)` extracted from unifyRider's cache block (cHead/cBL/cBR/
     torso); unifyRider now calls it. main.js imports it.
   - `export const HIP_X = 0.072`; leg groups at `s * HIP_X`; the three `hx` lines in bridgeLegs
     now `name === "legL" ? -HIP_X : HIP_X`.
   - boots `bgOuter.position.set(s * 0.16, 0.044, 0)` (was 0.12).
   - board: sectionPoints a = 0.135, b = 0.015; makeBoard N = 71 rings at
     `x = 0.44 * tanh(1.5*(2t-1))/tanh(1.5)`; plan `s = max(0.05, (1 - u^2.7)^0.45)`,
     u = (|x| - 0.325)/0.115 clamped; `rock(x)`: t = max(0, |x| - 0.325), w = 0.04, A = 0.72,
     parabola then straight ramp, NO cap; texture uv u now LINEAR in x: `(x + 0.44)/0.88` (the
     prints need it - ring spacing is tanh, not linear).
   - boardTexture: prints through `PX = 512/0.88`, `PZ = topH/(1.72*0.135)`, `px(x) = (x+0.44)*PX`,
     `pz(z) = topY + (0.1161 - z)*PZ`; flakes r 0.036 at (-0.352,-0.050)/(-0.338,0.052), r 0.032 at
     (0.340,0.048)/(0.352,-0.054), r 0.015 at (0.392,0), r 0.028 at (0.004,0.030), r 0.018 at
     (-0.024,-0.052); stripes 0.0075 wide at x -0.272/-0.255/-0.238 and 0.238/0.255/0.272,
     z -0.095..+0.095. Old big-flake pattern removed. Gold pinstripes kept.
2. **src/main.js** (NOT yet committed cleanly - commit with the handoff):
   - imports: `poseAt` from ./pose.js, `riderCentres` from capybara.js; `DEG`, scratch vectors
     `_pq _pe _pv _pv2 _pv3 _pv4 _bi2`, `spareCam`, `MID_ANCHOR = { S04: 102, S10: 333 }`.
   - `poseBoardEdge(mod, fk)`: spare camera at the shot's cam at fk (fov/aspect/pos/up/lookAt/
     roll/projection), board from poseAt with S = RIDER_BASE * build(fk), lowest long-edge midpoint
     (local (0, 0.03, +-0.13), lower world y), ray camera->point down to y = 0; returns [x, 0, z]
     (or the edge point if the ray misses).
   - PLACEMENT after `rider.head.position.set(0, HEAD_Y - hl, 0)` and before `bridgeLegs(false)`:
     `ps = rider.root.visible ? poseAt(mod.id, tf) : null`; if ps: riderCentres; S/FP/Db/Dh;
     board.quaternion = camera.quaternion * Euler(roll, turn, pitch, "YZX"), board pos 0 scale 1;
     root.rotation 0, scale S, position = boardPoint - 0.03*S*boardUp; body 0/0/1; head rotation 0
     then head.position = body.worldToLocal(headPoint) - cHead; updateMatrixWorld twice.
   - BOOT TOE RULE after unifyRider, before bridgeLegs(true): reset both boot.rotation.y = 0 every
     frame; if ps and cos((turn + flip*180) deg) < -0.2: k = smooth01((-0.2 - c)/0.6); chest dir
     (0,0,1) through body.matrixWorld then through inverse board.matrixWorld; ang = atan2(x, z);
     boot.rotation.y = sign(ang) * min(|ang|, 100 deg) * k.
   - EFFECTS: anchor = lower long edge (0, 0.03, +-0.13) except MID_ANCHOR frames +-1.5 (middle);
     vel from poseBoardEdge(tf-1.5)->(tf+1.5); samplePath = poseBoardEdge [x,z] with the
     JUMP_FRAMES +-2 null window; pathAt = poseBoardEdge; passes `right` (camera right, y=0),
     `jumps: JUMP_FRAMES`, `edgeAt` into effects.update.
3. **NOT DONE yet** (was the plan after the placement): effects.js side/speed/off + soft-pass burst
   code and the burst take-off/landing speed rule; s06.js spray life 18->9 + the two new burst
   specs; s01.js mist op 0.035; the deck-gate probe for the new rock; the full check; the
   done-when frames; solve-head/type-head after the head move.

## Next step (exact order)

1. Fix the NaN (see the bug section above). Print the rider's matrices/positions at f15 in ONE eval
   to find the first NaN, then trace which of H1/H2 it is. Suspects to print: rider.board.quaternion,
   rider.board.position, rider.root.position/scale, rider.body.position/rotation/scale,
   rider.head.position, rider.torso.scale, rider.root.userData.cHead, and in the effects block the
   anchor/vel values (add a temporary console.log or an eval that re-runs the anchor math).
2. Then the effects remainder: effects.js `flight()` gains the side throw (`right` from ctx,
   `w.off` origin offset along right, `w.speed * w.side` as a velocity in units/s added along right;
   burst vel rule: a burst at f takes vel from edge(A-3)->edge(A) when f in [A-4, A+1] of a jump
   [A,B], or edge(B)->edge(B+3) when f in [B-1, B+4], else ctx.vel - jumps arrive as ctx.jumps);
   burst loop: windows carrying `side`/`soft` run window-driven passes (n -> spray pool with the
   window's own size/op, ng -> grain pool, `w.soft` -> a second softer spray pass), no T29 caps;
   other bursts keep the three capped passes but with the new vel rule. Shot tables: s06 burst
   `{ f: 167, n: 150, ng: 200, life: 12, size: 0.24, push: 0.2, lift: 0.7, grav: 3.2, op: 0.4,
   edge: 1, lat: 0.35, turb: 0.5, side: -1, speed: 1, off: 0.34, ground: true, seed: 62,
   soft: { n: 260, size: 0.13, op: 0.13, edge: 1.15, lift: 0.8, life: 14 } }`, spray life 9;
   s10 burst `{ f: 342, n: 220, ng: 420, life: 5, size: 0.2, edge: 0.34, push: 0.5, lift: 1.6,
   grav: 4.5, lat: 0.4, turb: 0.9, op: 0.28, side: -1, speed: 2.2, off: -0.2, ground: true,
   seed: 102, soft: { n: 90, size: 0.12, op: 0.2, edge: 0.4 } }`; s01 mist op 0.035.
3. Probe the deck gate (the DECK eval in tools/film.mjs, read-only) at any rider frame: want bend
   <= 38 (measured estimate ~36) and rise 0.06-0.135 (estimate ~0.067); tune A in 0.65-0.78 and w
   in 0.03-0.05 if it misses.
4. Full `node tools/film.mjs check` (timeout 400). Expect: pose should go green; watch ground,
   boots, deck, steady, side, slope, lean, build, stance, legs, hands, hem, chest, face, calm,
   place, size, spray, seen, soft. feet may be red up to 12/95.
5. Done-when frames: f21 f66 f84 f102 f114 f156 f180 f192 f194 f196 f198 f201 f204 f231 f300 f333
   f393 and EVERY frame f341-f360, large beside reference/frames/NNN.jpg; then S07/S10 strips
   frame by frame. Then scripts/solve-head.mjs FULL + type-head.mjs (the head's PLACE moved).

## Verification state

- out/check-t49-s275-base.log = baseline BEFORE this session's code (67 PASS + pose FAIL 76/98,
  errors PASS). No check run since the placement code (it errors now).
- Stills on disk: shots/still/0082-0495, 0198/0525, 0522-0525.

## Carry-forward gotchas (still apply)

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
- **The `pose` rule is red until T49's placement is verified; do not chase it outside T49.**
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
- Board Euler YXZ in the channels (capybara.js); the T49 placement writes board.QUATERNION
  directly (camera * Euler YZX) - the channels' rotation writes are superseded but still run.
  Boot toes along board LOCAL Z; the contact line's five underside points use local (0,0.015,0),
  (+-0.24,0.015,0), (0,0.015,+-0.11) - UNCHANGED by T49.
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` =
  [[banner2027, 488,496]]; frames 141/378 have no keys boxes; 526 only banner2027; sheets
  reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg;
  reference/frames/NNN.jpg (3-digit zero-pad below 100 only: 084.jpg, 522.jpg NOT 0522.jpg);
  keys.json f399 horizon 0.15. keys.json far boxes (the `behind` gate) live under each key
  frame's `far`. T49's numbers are the pose rows of keys.json (frame, head x, head y, head scale,
  board x, board y, board scale, turn, pitch, roll).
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

- out/check-t49-s275-base.log (baseline before this session's code: 67 PASS + pose FAIL 76/98),
  out/check-t49-s273-base.log, out/check-t44-s272b.log, out/check-t44-s270-base.log,
  out/check-t48-s269-base.log (67/67, S12 4.1), out/solver-s268.log, out/snow-field-backup-s268.js,
  out/zero-s12.mjs.
- out/t44-*.jpg = the T44 forensics (done-when composites, S15 window).
- out/t48-*.js / out/t48-place.mjs = the reverted S12 wall recipe (closed by decision).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300-400, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify;
  seek = window.__film.seek; t = frame/30).
- In-page: `window.__film.objects`, `window.__film.rings`, `window.__film.info()`,
  `window.__dbg = { decorCache, bgCache, scene, camera, THREE }` (an OBJECT at runtime - it is an
  array only before init finishes; do not call .slice on it). The RIDER's root group is a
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
- decisions.md s200-s274 carry the whole history; s273 = T49 recon; s274 = T49 data layer;
  ADD the s275 line when you next touch decisions.md (this session's: placement code in, NaN bug
  open, effects remainder open).