# Handoff

## Current state (session 237 end)

**T34 is PARTIAL and ticked `[~]`.** Done this session: the sky.js corner field and the solver.
NOT done: the full four-round solve over all shots, the full check, the compare sheets.

What exists now, on top of T33 (58045b0), committed as 13bbc85:
- `src/sky.js`: four picture-space corner colours per shot. Uniforms `uCTL/uCTR/uCML/uCMR`
  (linear light) + `uCornerAmt`; the vertex shader passes `vNdc = gl_Position.xy/gl_Position.w`;
  the fragment shader builds `pc = (u, v)` (v down, middle row at v 0.4 = y 512 of 1280) and
  `col = mix(gradient, mix(mix(TL,TR,u), mix(ML,MR,u), clamp(v/0.4,0,1)), uCornerAmt)` - below
  y 512 the field is the middle row alone. `setShot` interpolates the four colours LINEAR in
  time between the keys of `SKY_CORNERS[mod.id]` (clamped at the ends), sets uCornerAmt 1 and
  forces `uWarmAmt = 0` there (T18c's warm glow is not needed in those shots; S10's warmAmt
  track in s10.js is now inert, s03/s04 never had one). Shots without an entry keep today's
  gradient + warm exactly as before.
- `src/sky-corners.js`: GENERATED data file, format
  `S10: [[276, [[r,g,b],[r,g,b],[r,g,b],[r,g,b]]], ...]` (linear light, keyed by frame, hex
  comment per key). **CAUTION: the file on disk right now holds ONLY S07 with two-round-solved
  values (left by the smoke run) - the other shots have no entry and render the old gradient.**
  The first thing the next session does (the full solver run) rewrites it for all twelve shots.
- `scripts/solve-sky.mjs`: the T34 solver. TARGETS = the task's measured colours (typed in the
  script). Four rounds: per key frame it (1) renders with the dome hidden and
  `scene.overrideMaterial = white MeshBasicMaterial` to get the sky mask (scene clears to
  black; dark pixel = free sky), erodes it 6 px, (2) picks, per corner, the nearest candidate
  (Chebyshev rings of 6 px up to 150) whose whole 8x8 patch is eroded-sky, with acceptance
  windows top y<=128 / mid y 460-768, (3) re-renders with `uCloudAmt`/`uSunAmt` zeroed
  (samples 6) and reads the 8x8 patch, (4) multiplies each input channel by
  clamp(original/rendered, 0.6, 1.7) times the blend correction F/C (F = the bilinear field at
  the sample under the current inputs) - the pipeline is near multiplicative over the sky's
  range. `writeData()` runs BEFORE round 1 (round 0 on disk) and after every round; corners
  never fitted take the shot's (then the film's) median ratio at the end. Env: `ROUNDS`,
  `ONLY=<shot>` (writes a shot-only data file!), `VERBOSE` (per-corner meas/cur/uni/field).
  Smoke: ONLY=S07 ROUNDS=2 gave mean corner Lab 12.59 -> 5.38 (converging; the task's trial
  reached 1.2 after four rounds). Writes `src/sky-corners.js` + `out/sky-corner-solve.json`.
- `scripts/t34-corner-probe.js`: raycast probe of the four corners per key frame (occlusion
  map; keep for reference).

Baseline check this session: `out/check-t34-base.log` = 67/67 (colour mean 9.1, worst f126
15.6, backdrop 64 of 359 cap 71, shade 2 of 15 cap 3, soft 2 of 91 cap 10) - the T33 numbers.
No check has been run since the sky.js edit and the smoke runs: the tree is UNVERIFIED.

## Next session, in order

1. **Full solve**: `node scripts/solve-sky.mjs` (four rounds, all shots, ~6-10 min; foreground,
   timeout 900). Watch the printed per-round mean: it should fall round by round (S07 smoke:
   12.6 -> 5.4 -> ...). If round 4's mean is not under 2, look at VERBOSE for the worst corners
   (far samples, clamped ratios) before anything else.
2. **Baseline discipline**: `pgrep -fx "node tools/film.mjs check"` and `/proc/<pid>/cwd`
   before launching; never two checks in this folder. Then `node tools/film.mjs check >
   out/check-t34-r1.log 2>&1; tail -1 out/check-t34-r1.log` (foreground, timeout 300): 67/67
   with colour mean <= 9.1-ish and no line that passed at baseline failing (backdrop 64 cap 71,
   shade 2 cap 3, soft 2 cap 10). The corner field changes every listed shot's sky, so the
   colour and backdrop gates move - they must not get WORSE than baseline.
3. **Look at `compare S01 S07 S10 S11 S15`** (the task's done-when) and at a few stills
   (`still f9 f276 f495`): the sky must run pale-warm left / blue right, clouds and sun on top,
   no banding seam at y 512, and the rendered top must stay L>=46 where it did (S15 lesson).
4. Then tick T34, and continue with **T35** (trees' last pass), **T36**, **T37**, **T18e**,
   **T19-T21**, **T22** as their texts say.

If the solve cannot reach mean < 2: the levers are (a) more rounds (the task says four - note
the deviation in decisions.md), (b) widen the acceptance windows, (c) accept and document. Do
NOT touch tools/film.mjs or reference/.

## Failed / closed levers (do not retry blind)

- The bright star at x345 y150 in S02 is the GOGGLE glint, not the sun: the T18c disc nudge
  [0.082,0.169,-0.982] is CLOSED and reversed (s02.js tracks the sun right). Do not put the S02
  sun disc back to the left or to x345.
- The old S02 shade list is CLOSED: the seven hand-typed blobs + shadeCol are the contract;
  solve-shade.mjs skips S02 forever.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task
  texts. Do not look for or copy code from anywhere on this machine.
- s232: cord "invisibility" CLOSED (probe bug); a raycast through a curved ribbon's world-AABB
  centre MISSES the ribbon.
- s231/s230: neck-tube ring push without the flap row; face-sphere widening; leg widen 1.3;
  hemCap deeper than (1,0.16,0.92)@0.194; 2-point strip() polylines sink - all closed.
- s229: vertical-only sky gradient cannot give S10's warm/cool split (T34's corners are the
  answer); t15n2 global refit worsens S01/S09/S10; shade fit gamma 1 and 0.4 both wrong (floor
  0.55 passed); do NOT reopen the shade SHAPE - but T37 MAY re-fit STRENGTHS/geometry of the
  non-S02 shots under the fixed renderer.
- A STATIC S12 dome; the camera-hung turn track IS the answer (T18h done, dome closed).
- s225-s228 lists: low 526 camera; ring discard-in-shader; lumpy lips; wreath sink 7.5%;
  stocking toe growth; fillCol #8a2a5e; snow albedo brightening; bell metal darkening; snowman
  knit darkening; pillow rings; tufts OFF; shade flat 0.9; stocking "mean of corner normals"
  SKIPPED; snow/cuff/knit albedos pinned (cuff #c9b0b6); no new blind levers in s224.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, foreground, timeout 300, write to
  out/check-*.log. Last good: 67/67 (out/check-t34-base.log this session). After every commit
  batch re-read git log AND the task texts.
- `node tools/film.mjs still fN --samples N` (writes shots/still/NNNN.jpg, 720x1280);
  `compare Sxx [--zoom rider]`; `strip Sxx`; `object gift|tree|...`; `eval "<js>" --t 2.0`
  (ONE expression; wrap multi-statement in an async IIFE; a string return prints RAW).
- **In-page pixel reads work**: after `await window.__film.seek(t, {samples})`,
  `document.querySelector("canvas").getContext("webgl2").readPixels(x, H-1-y, 1, 1, ...)` -
  origin bottom-left, H=1280. Chunked reads: picture row = y0 + h - 1 - chunkRow.
- **THREE's Raycaster ignores object.visible** - filter ancestors yourself;
  `rc.params.Points.threshold = 1e-6`; `rc.camera = camera` or halo Sprites throw.
- `window.__dbg = { decorCache, scene, camera, THREE }`; `window.__film = { seek, camera,
  objects, rings, info, stage, time, ... }`. The sky dome = the BackSide SphereGeometry radius
  480 in the scene; its material.uniforms are the sky's handles.
- Joined-gate iteration without a full check: `node tools/film.mjs eval "$(cat
  scripts/t18g-joined-all-eval.js)" --t 0` (~100 s).
- `CLOTH=1 node tools/film.mjs check` prints the board/things lines.
- Offline gate replicas in scripts/ (alike-replica, colour-delta, colour-probe, touch-probe,
  things-gate + things-boxes, t15n2-*, t15r-map, t28-*, t29-spray, t15t-*, t15o-*, forest-loop,
  t15za-*, t15zb-*, pines-replica, t18h-fit, solve-shade, solve-sky, t18g-joined-*,
  t18g-*-eval, t34-corner-probe); check-music.mjs; spruce-gate.js; gen-backgrounds.mjs;
  t18b-strip-decor.mjs.
- check.json conventions: skyline y in 360x640 space; forest masks 18x32 cells of 40 px over
  720x1280; PIL sky masks (B-R>14) LEAK into shaded white domes - trust check.json.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static
  tall decor back into a BG shot. A windowed hill sink reads as ONE stay miss (cap 2) - S12.
- bg group build must stay a pure function of time; instance jitter from hash1(i*13+7).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry
  out.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json
  STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes;
  scale->0 removes a thing from `extra`; trackLinear must span the shot end. A shot's
  `scale: {name:k}` multiplies BASE_SCALE about the base. A shot's `focus: tf => ...` track
  takes FRAMES. `applyShot(mod, tf0)` gets FRAMES (tf0 = t*30); sky/sun tracks are functions of
  it.
- Sky: gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46 (S15
  lesson) - the corner field replaces the gradient in the listed shots, so after the solve look
  at the rendered tops (the solver's Lab numbers say how close they are to the original's).
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change; the
  neck tube is body. T33's hood/neck EMISSIVE is a material tone, not geometry.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; the contact line's
  five underside points use local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` =
  [[banner2027,488,496]]; keys per-frame under keys['N'] (UNPADDED); frames 141/378 have no
  keys boxes; 526 only banner2027; sheets reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b);
  reference/objects/<name>.jpg; reference/frames/NNN.jpg. keys.json carries NO per-point calm
  colours - the gates sample the reference frames live; out/t15n2-dy.json holds d.y per
  (frame, calm name).
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick
  UNLIT frames.
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; spruce
  firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are CLOSE-look gate
  loads. The spruce gate's snow quarters are AT their floors (0.30/0.26); treat any darkening
  of tree snow as a spruce fail. T35 will change baubles/cushions/needles-per-shot - re-check
  spruce/pines/streaks/forest after.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated pair.
- S12's tree group is STATIC in world (userData.static); the S12 HILL turns - keep that split.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner
  radius from lowest-quarter footprint at LOAD; uv = world xz/800. Rings carry a CLONE of the
  ground material (`ringMat`, vertexColors on, shared onBeforeCompile) + a vertex-colour dark
  line - keep the clone's onBeforeCompile. The clone's colour is synced from the ground every
  shot in applyLight (main.js `if (ringMat) ringMat.color.copy(ground.material.color)`).
  uShadeCol is a SHARED handle (scene.js `shadeCol`, default (0.345,0.46,0.69)) written by
  setShade(id, col) from mod.shadeCol - per-shot tints go through mod.shadeCol.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time, let a
  check decide.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift
  body).
- Vertex colours multiply into EVERY look's albedo - compensate per look.
- The `touch` gate has TWO clauses - the board clause (thin line: line 1-3% / left 7-10% / side
  4-10%) and the things wide-patch clause. Do not "fix" touch by touching tree or rider code.
- T18g specifics (all verified, do not reopen): the JOINED probe inks head RED / body BLUE and
  measures the union run between head middle and hem; head-set includes hood, rim tube, face,
  muzzle, carve shell, eyes, ears, tuft, cups, rings, goggle rim, stubs, lens. `furn` must stay
  in the torso-reparent list. strip() z = surf(q)+off; the lathe is 24-segment faceted - keep
  ribbon offsets >= 0.003. The neck tube rows: 0 flap (ball+0.006), 1 ring (ball+0.012), 2-8
  cubic, 9 jacket - do not reorder without redoing the _ni skip condition.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0 (mat() converts); boot straps
  share C.strap at roughness 0.55, the cords at 0.7. Any color filter on jacket furniture must
  use the RENDERED hex, or match on geometry (cord ribbons: BufferGeometry with 20 positions in
  `furn`).
- Skin gate SPOTS are offsets from the T anchor in head-box fractions: hood [0.04,-0.53], face
  behind lens [0.04,-0.27], cheek [-0.2,0], muzzle [-0.09,0.1], T [0,0.13] - keep those surfaces
  where they are after any head reshape. NOTE: in S02 the hood renders the jacket's tone
  (#242955 + emissive #34394e @0.45) - the skin gate's S02 hood samples sit under that tone by
  design (T33); if the skin gate ever fails on S02 hood, the fix is in the T33 numbers.
- Banner extras (posts/balls/heaps) are NOT measured (cloth only); shared by every shot and the
  map - a change there moves S01/S02/S15/S16/S17 at once.
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; a per-shot material override (like T33's hood/neck) must save and
  restore that state or the fill dies in other shots.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals
  ACCEPTED (decisions s225). The dome is DONE - do not reopen it.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it and T18c's shade kept it
  fixed. At T33 the worst frame is f126 at 15.6, inside the 17 limit, mean 9.1. Do not re-prove
  the old f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the
  backdrop budget (64 of 359 at baseline). Do not chase.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s236 in decisions.md; s232 = T18g DONE;
  s233 = T32 DONE; s234 = the TAKEN-BACK T33 attempt; s235 = the take-back; s236 = T33 DONE;
  s237 = T34 partial (corner field + solver).