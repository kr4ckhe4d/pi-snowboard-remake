# Handoff

## Current state (session 236 end)

**T33 is DONE and ticked.** The tree is T32 (420657f) plus this session's T33 changes, all written
from the T33 task text alone (the reverted d918b1c code is gone; `git diff 420657f -- src scripts`
shows only session 236's edits: scene.js, shades.js, s02.js, sky.js, main.js, capybara.js,
solve-shade.mjs). `node tools/film.mjs check` = 67/67 (out/check-t33-r1.log; baseline
out/check-t33-base.log also 67/67): colour mean 9.1 worst f126 15.6 (base: 9.2 / f49 16.1),
S02 colour 14.2 -> 12.6 (the task said 12.3; the 0.3 is src the old copy lacked), backdrop
61 -> 64 of cap 71, shade 2 misses of cap 3 (S05 lightness, S15 darkest tenth 72 vs 81),
soft 3 -> 2. Done-when stills f32/f40/f49 looked at at 24 samples; compare S02, and cross-shot
S01 + S15 (the radians fix is global) looked at.

What T33 changed, in words:
- s02.js: `sky.sunDir` is now a TRACK over frames 32/40/49 (world dirs
  (0.10758,0.19595,-0.9747) / (0.13309,0.19595,-0.97155) / (0.16185,0.19595,-0.96718) =
  azimuth 6.3/7.8/9.5 deg right of -z, elevation 11.3 deg up; white middle at x622 y239 /
  x689 y239 / just outside the right edge), `sunAmt` 1.0, `snowTint` #ece2dc, `shadeCol`
  [0.06,0.18,0.36]. sky.js `setShot` accepts a function sunDir like warmAmt.
- scene.js: setShade converts the shades.js DEGREES with `* Math.PI / 180` (the bug that pointed
  every long shade the wrong way in every shot is fixed); `uShadeCol` is a shared handle
  (`shadeCol`) and `setShade(id, col)` tints it per shot (default (0.345,0.46,0.69));
  main.js calls `setShade(mod.id, mod.shadeCol)`.
- shades.js: S02's entry is HAND-TYPED (seven blobs: three per leg at 95/89 deg plus the darker
  snow in front at (0,-0.6,0,4.0,1.75,0.6)); scripts/solve-shade.mjs keeps the same list as a
  `HAND` constant and skips S02 on every re-fit, and its writer marks the entry hand-typed.
- capybara.js exports `hoodMat`/`neckMat`; main.js applyLight's S02 branch sets both to
  #242955 with emissive #34394e @0.45, the else branch restores the shadefill state saved once
  in `userData.t33Base` (captured after shadeFill, so it is the filled state).
- The star at x345 y150 is the goggle glint (fx.glint), NOT the sun; the T18c disc nudge
  [0.082,0.169,-0.982] is reversed, do not put it back.

Next tasks in order: **T34** (the sky by its four corners), **T35** (the trees' last pass),
**T36** (trousers reaching the boots + snow rings cut at the sink share for the bauble and
snowman only), **T37** (re-fit the shade blobs under the fixed renderer - discovered this
session), then **T18e**, the **T19-T21** reviews, and **T22** final (`goal_complete` only when
every acceptance check passes in that session).

## Next session, in order

1. **Baseline first.** `node tools/film.mjs check > out/check-t34-base.log 2>&1; tail -1
   out/check-t34-base.log` (foreground, timeout 300). It must be 67/67 with the T33 numbers
   (colour mean 9.1, worst f126 15.6, backdrop 64, shade 2, soft 2). Before launching Chrome,
   `pgrep -fx "node tools/film.mjs check"` and check `/proc/<pid>/cwd` - a parallel session may
   hold the GPU; never run two checks in THIS folder.
2. **T34** - the sky by its four corners, written from its task text alone: four picture-space
   colours per listed shot (top left, top right, left at y 512, right at y 512, below y 512 the
   lower two; linear in x and y between them; clouds and sun on top as today; the T18c warm glow
   not needed in those shots; linear in time between key frames). The solver recipe is in the
   task: start from the measured colours in LINEAR light, render each key frame, multiply each
   input channel by (original / rendered) in linear light, at most 0.6-1.7 per round, four
   rounds; write the solver as a script and its result as a data file. Shots not in the list keep
   today's sky. Done when the mean corner Lab difference is under 2, check passes everything it
   passed before, and `compare S01 S07 S10 S11 S15` is looked at.
3. Then **T35**, **T36**, **T37**, **T18e**, **T19-T21**, **T22** as their texts say.

## Failed / closed levers (do not retry blind)

- The bright star at x345 y150 in S02 is the GOGGLE glint, not the sun: the T18c disc nudge
  [0.082,0.169,-0.982] is CLOSED and reversed (s02.js now tracks the sun to the right). Do not
  put the S02 sun disc back to the left or to x345.
- The old S02 shade list (four small round blobs at ~75-85 deg) is CLOSED: it chased the gate's
  violet cells and never produced the leg shadows. The seven hand-typed blobs + shadeCol are the
  contract; solve-shade.mjs skips S02 forever.
- s235: the T33/T34 code of d918b1c was copied from outside and taken back; every line must be
  written from the task texts. Do not look for or copy code from anywhere on this machine.
- s233: T32's post numbers are typed and verified; do not re-derive them - they are in units of
  makeBannerPosts (cloth 1.81 wide, middle y 1.36).
- s232: the cord "invisibility" is CLOSED - it was a probe bug, cords draw fine; do not reopen
  cord geometry or offsets. A raycast through a curved ribbon's world-AABB centre MISSES the
  ribbon - never judge ribbon visibility that way; use a material override + pixels.
- s231: neck-tube ring push WITHOUT the flap row (joined stays ~0.55 at 194/348); face-sphere
  widening as a crack filler (skin-gate spots risk); treating the joined miss as scene
  contamination (it is not).
- s230: leg widen 1.3 (feet fail); hemCap deeper than (1,0.16,0.92)@0.194 (feet fail); rim
  under-chin push alone (joined still 0.54 at 194); 2-point strip() polylines sink (cords) -
  always subdivide.
- s229: vertical-only sky gradient cannot give S10's warm/cool split (T34's left-to-right
  corners are the answer); t15n2-reachfit.py global refit worsens S01/S09/S10; shade fit gamma 1
  and 0.4 both wrong (floor 0.55 passed); do NOT reopen the shade SHAPE (4 melting ellipses,
  0.36*dist floor) - but T37 MAY re-fit the STRENGTHS/geometry of the non-S02 shots under the
  fixed renderer.
- A STATIC S12 dome (s225); the camera-hung turn track IS the answer. Dome at f405+; the stay
  miss the sink reads (1, cap 2) is ACCEPTED.
- s225-s228 lists: low 526 camera; widening contact-spot core; ring discard-in-shader; lumpy
  lips; wreath sink 7.5%; stocking toe growth; stocking fillCol #8a2a5e; wreath sprig tint; snow
  albedo brightening; bell metal darkening; snowman knit darkening; pure q-rule pillow rings;
  wider top-layer pillow jitter; glow snow albedo alone; tufts OFF; shade flat 0.9; pillow
  width 1.10/0.76; NO new blind levers in s224; stocking "mean of corner normals" SKIPPED;
  snow/cuff/knit albedos pinned (cuff #c9b0b6); the old board contact RECTANGLE closed (s228).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, foreground, timeout 300, write to
  out/check-*.log. The current tree is T32+T33, last checked 67/67 (out/check-t33-r1.log;
  colour mean 9.1, worst f126 15.6, backdrop 64 of 359 cap 71, shade 2 of 15 cap 3, soft 2 of 91
  cap 10). Run a fresh baseline check first (Next session, step 1). Before launching:
  `pgrep -fx "node tools/film.mjs check"` and check `/proc/<pid>/cwd`; never run two checks in
  THIS folder; re-read git log AND the task texts after every commit batch.
- Joined-gate iteration WITHOUT a full check: `node tools/film.mjs eval "$(cat
  scripts/t18g-joined-all-eval.js)" --t 0` (~100 s, returns {total, bad(<0.6), low(<0.72)});
  8-frame version with strips/PNGs: scripts/t18g-joined-eval.js. The eval argument must be ONE
  expression; `--t` seeks first; a probe's own seeks inside are `await F.seek(f/30,{samples:1})`.
- `CLOTH=1 node tools/film.mjs check` prints the board line/left/side numbers and the things'
  line.
- `node tools/film.mjs still fN --samples 4` (arg needs the f prefix; writes shots/still/NNNN.jpg
  4 digits); the film is 30 fps - f126 is t=4.20, do not assume 24. `still` accepts several f
  args in one call.
- `strip S03`; `compare S03 [--zoom rider]`; `object gift|tree|...`; `eval "<js>" --t 2.0` (eval
  argument must be ONE expression - wrap multi-statement js in `(() => { ... })()` or
  `(async () => { ... })()`); eval returning a string prints it RAW - a dataURL needs no
  json.loads.
- Offline gate replicas in scripts/ (alike-replica, colour-delta, colour-probe, touch-probe,
  things-gate + things-boxes, t15n2-*, t15r-map, t28-*, t29-spray, t15t-*, t15o-*, forest-loop,
  t15za-*, t15zb-*, pines-replica, t18h-fit, solve-shade, t18g-joined-*, t18g-raycast-eval,
  t18g-grid-eval, t18g-inkray-eval, t18g-cord-diag-eval, t18g-cord-diag2-eval,
  t18g-cord-frames-eval); check-music.mjs; spruce-gate.js; gen-backgrounds.mjs; t18b-strip-decor.mjs.
- Raycast gotchas: `rc.params.Points.threshold = 1e-6` or the snow Points cloud (default
  threshold 1) floods every hit list; filter `h.object.isMesh`; the withLabel halo Sprites make
  raycasting throw / console.error unless `rc.camera = camera`; Raycaster respects layers.
- Raycast through a curved ribbon's world-AABB centre misses the ribbon (the AABB centre of a
  strip hugging the lathe is inside the lathe) - use a material override + pixels for
  thin-ribbon proof.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static
  tall decor back into a BG shot. A windowed hill sink reads as ONE stay miss (cap 2) - expected
  for S12.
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
  `scale: {name:k}` multiplies BASE_SCALE about the base. A shot's `focus: tf => ...` track takes
  FRAMES.
- window.__film = { ..., objects, rings: lips, info, stage, seek, ... }; window.__dbg = {
  decorCache, scene, camera, THREE }.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46 (S15 lesson);
  the warm glow lobe sits below d.y 0.3 and never lifts the top. T34 will add four picture-space
  corner colours - keep that rule (the rendered top must stay L>=46 where it did).
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change. The
  neck tube is NOT head geometry (it is body), so the flap/ring change did not need the head
  re-solve. The T33 hood/neck EMISSIVE change is a material tone, not geometry - the head solve
  was not re-run; if a later session changes hood geometry, re-run it.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; the board contact
  line's five underside points use local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11) - do
  not swap.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` =
  [[banner2027,488,496]]; keys per-frame under keys['N'] (UNPADDED); frames 141/378 have no keys
  boxes; 526 only banner2027; shot sheets reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b);
  reference/objects/<name>.jpg; reference/frames/NNN.jpg. keys.json carries NO per-point calm
  colours - the gates sample the reference frames live; out/t15n2-dy.json holds d.y per
  (frame, calm name).
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick
  UNLIT frames.
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; spruce
  firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are CLOSE-look gate
  loads. The spruce gate's snow quarters are AT their floors (0.30/0.26); treat any darkening of
  tree snow as a spruce fail. T35 will change baubles/cushions/needles-per-shot - re-check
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
  uShadeCol is now a SHARED handle (scene.js `shadeCol`, default (0.345,0.46,0.69)) written by
  setShade(id, col) from mod.shadeCol - a per-shot tint like S02's (0.06,0.18,0.36) must go
  through mod.shadeCol, not by mutating the uniform.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time, let a
  check decide.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift
  body).
- Vertex colours multiply into EVERY look's albedo - compensate per look.
- The `touch` gate has TWO clauses - the board clause (thin line: line 1-3% / left 7-10% / side
  4-10%) and the things wide-patch clause. Do not "fix" touch by touching tree or rider code.
- check.json conventions: skyline y in 360x640 space (v = y/640); forest masks 18x32 cells of
  40px over 720x1280; PIL sky masks (B-R>14) LEAK into shaded white domes - trust check.json for
  gate conventions. The shade gate's per-shot b is the mean b* of the darkest tenth CELLS - it
  mixes the shade colour, the contact-shade colours and tree bands, so one global colour cannot
  fit all shots.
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
  where they are after any head reshape. NOTE: in S02 the hood now renders the jacket's tone
  (#242955 + emissive #34394e @0.45) - the skin gate's S02 hood samples sit under that tone by
  design (T33); if the skin gate ever fails on S02 hood, that tone is the cause and the fix is
  in the T33 numbers, not in the gate.
- Banner extras (posts/balls/heaps) are NOT measured (cloth only); they are shared by every shot
  and the map - a change there moves S01/S02/S15/S16/S17 at once (T32 relied on that: "they get
  better too").
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; a per-shot material override (like T33's hood/neck or the S02
  jacket emissive) must save and restore that state or the fill dies in other shots.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals
  ACCEPTED (decisions s225). The dome is DONE and verified - do not reopen it.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it and T18c's shade kept it
  fixed. At T33 the worst frame is f126 at 15.6, inside the 17 limit, mean 9.1. Do not re-prove
  the old f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget (64 of 359 at T33, cap 71). Do not chase.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s233 in decisions.md; s232 = T18g DONE;
  s233 = T32 DONE; s234 = the TAKEN-BACK T33 attempt; s235 = the take-back; s236 = T33 DONE
  (written anew from the task text).