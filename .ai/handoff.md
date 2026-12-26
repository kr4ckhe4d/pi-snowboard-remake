# Handoff

## Current state (session 234 end)

**T33 is [x] DONE and every gate passes: `node tools/film.mjs check` = 67/67
(out/check-t33-r1.log; baseline out/check-t33-base.log also 67/67).** What s234 did, in order:

1. The T33 hunks were taken from Claude's copy at
   `/tmp/claude-1000/-home-nipuna-code-local-llm-benchmarks/e21652e4-3f85-4d80-8f4b-ff7360679d65/scratchpad/mp`
   (a 054c4df + T32-T36 tree), file by file, NOT re-derived:
   - `src/shots/s02.js`: `sunDir` became a track - f32 [0.1069,0.1959,-0.9748], f40
     [0.1338,0.1959,-0.9714], f49 [0.1618,0.1959,-0.9672] (= 6.3/7.8/9.5 deg right, 11.3 up
     from the camera) - `sunAmt` 1.0; new `snowTint: "#ece2dc"`, `shadeCol: [0.06,0.18,0.36]`,
     `hood: ["#242955","#34394e",0.45]`.
   - `src/scene.js`: `contact.shadeCol` (a Vector3) shared with the `uShadeCol` uniform so
     main.js can set it per shot; and THE BUG: `setShade` fed shades.js' DEGREE angles to
     cos/sin as radians - now `a * Math.PI / 180`. This pointed EVERY shot's long shade the
     wrong way; fixed for all shots at once.
   - `src/main.js` applyLight: `contact.shadeCol.set(...(mod.shadeCol || [0.345,0.46,0.69]))`
     plus a hood/neck loop over `[rider.hoodMat, rider.neckMat]` that resets both to their
     shadefill state every frame (c0 captured once) and applies `mod.hood` (colour, emissive,
     emissiveIntensity) in S02.
   - `src/models/capybara.js`: exports `hoodMat, neckMat`.
   - `src/sky.js`: `sunDir` may be a function (track): `set(...(typeof s.sunDir === "function"
     ? s.sunDir(tf) : s.sunDir)).normalize()`.
   - `src/shades.js`: S02 = the seven hand-typed blobs (right leg x -0.135/-0.21/-0.285 at
     95 deg, left leg -0.48/-0.46/-0.44 at 89 deg, dark snow in front (0,-0.6,0,4.0,1.75,0.6)).
   - `scripts/solve-shade.mjs`: `S02_HAND` constant; the fit loop `continue`s on S02; the write
     loop re-emits S02 from S02_HAND. The solver leaves S02 alone from now on.
2. Numbers: S02 colour 14.2 -> 12.6 (the copy's is 12.3 - the 0.3 is T18g+T32 in src, do not
   chase), S01 13.2 -> 12.3, S13 7.8 -> 7.2, S12 8.9 -> 8.7, S14 8.7 -> 8.5; S03-S06/S10 up by
   <= 0.3; mean 9.2 -> 9.1, worst f49 16.1 -> f126 15.6. Side effects all inside budget:
   backdrop 61 -> 64 (cap 71), shade 1 -> 2 misses (cap 3; S05's hue miss became a lightness
   miss and S15 is the NEW one), black counts S02 f39/f49 (2 of 117, cap 4 - hood/jacket are
   darker per spec), soft 3 -> 2, spray unchanged at 3, touch content shuffles but PASS.
3. Stills f32/f40/f49 at 24 samples looked at large: the sun's white middle at the right
   (~620,240 at f32; glow at the right edge at f40; just outside at f49), TWO long blue leg
   shadows to the lower left with light snow between them, pale warm snow, hood and jacket one
   navy. compare S01 read (shade bands land like the original, colour improved).
4. Joined-rider gate re-run (the neck MATERIAL changed): unchanged {total 259, bad 3: f194
   0.55, f196 0.58, f348 0.56, cap 5}.

## Next session, in order

1. **T34 Shot-the-sky by its four corners** - the first `[ ]` task. The copy has the whole
   implementation: `src/sky-corners.js` (the per-shot corner table, already in the T34 task
   text), the `uC[4]/uOn` uniforms + the picture-space mix in sky.js + `setAt(id, f)` (linear
   between keys in frames), and `skyDome.setAt(mod.id, t * 30)` in main.js applyLight. The task
   text also gives the solver recipe (start linear, render, multiply each input channel by
   original/rendered, 0.6-1.7 per round, four rounds; write it as a script + a data file).
   NOTE: the copy's sky.js diff ALSO contained the sunDir-function line - that is already in
   src (T33); take only the corners part. The warm glow lobe is switched off where uOn = 1
   (`* (1.0 - uOn)`).
2. Then **T35** (trees' last pass: baubles dark wine at the tips, cushions, needle skirts,
   per-shot tone table TONE/treeTone in the copy's main.js + `e.d.v` variant and `e.d.sy`
   hooks), **T36** (trousers mg 0.012 in capybara bridgeLegs - the copy's two lines - + the
   ring outline cut at the sink share for bauble/snowman only, SINK_SHARE in main.js),
   then **T18e**, **T19-T21** reviews, **T22** final (goal_complete only when every acceptance
   check passes in that session).
3. The copy also carries `sun.shadow.intensity = tr(L.sunShadow, 0.5)` in main.js + sunShadow
   in s16/s17 light - NOT part of T33-T36 (a map-polish delta); leave it out unless a task
   asks for it.
4. Optional polish from s234: the S15 shade miss (new from the degree fix, darkest tenth 72 vs
   81 - inside cap 3, do not chase past budget); the S05 lightness miss; the S02 black 2 frames.

## Failed / closed levers (do not retry blind)

- s234: T33's spec is typed and verified; do not re-derive the sun track or the seven S02
  blobs - they are the copy's, in world space (the track keys are FRAMES 32/40/49).
- s234: the T18c S02 disc nudge [0.082,0.169,-0.982] is CLOSED - the star at x345 y150 is the
  GOGGLE glint; the sun is at the right and its direction tracks. Do not put the disc back left.
- s234: the setShade degrees/radians fix is in for ALL shots; do not revert it to radians, and
  do not "re-fit" the other shots' blobs to the old wrong directions.
- s233: T32's spec is typed and verified; do not re-derive the post numbers - they are the
  outside trial's, in units of makeBannerPosts (cloth 1.81 wide, middle y 1.36).
- s232: the cord "invisibility" is CLOSED - it was a probe bug, cords draw fine; do not reopen cord
  geometry or offsets. A raycast through a curved ribbon's world-AABB centre MISSES the ribbon (the
  AABB centre of a strip hugging the lathe lies inside the lathe) - never judge ribbon visibility
  that way; use a material override + pixels.
- s231: neck-tube ring push WITHOUT the flap row (joined stays ~0.55 at 194/348); face-sphere
  widening as a crack filler (NOT tried - skin-gate spots risk); treating the joined miss as scene
  contamination (it is not).
- s230: leg widen 1.3 (feet fail); hemCap deeper than (1,0.16,0.92)@0.194 (feet fail); rim
  under-chin push alone (joined still 0.54 at 194); 2-point strip() polylines sink (cords) - always
  subdivide.
- s229: vertical-only sky gradient cannot give S10's warm/cool split; t15n2-reachfit.py global refit
  worsens S01/S09/S10; shade fit gamma 1 and 0.4 both wrong (floor 0.55 passed); do NOT reopen the
  shade SHAPE (4 melting ellipses, 0.36*dist floor).
- A STATIC S12 dome (s225); the camera-hung turn track IS the answer. Dome at f405+; the stay miss
  the sink reads (1, cap 2) is ACCEPTED.
- s225-s228 lists: low 526 camera; widening contact-spot core; ring discard-in-shader; lumpy lips;
  wreath sink 7.5%; stocking toe growth; stocking fillCol #8a2a5e; wreath sprig tint; snow albedo
  brightening; bell metal darkening; snowman knit darkening; pure q-rule pillow rings; wider
  top-layer pillow jitter; glow snow albedo alone; tufts OFF; shade flat 0.9; pillow width
  1.10/0.76; NO new blind levers in s224; stocking "mean of corner normals" SKIPPED; snow/cuff/knit
  albedos pinned (cuff #c9b0b6); the old board contact RECTANGLE closed (s228).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, foreground, timeout 300, write to
  out/check-*.log (latest: out/check-t33-r1.log, 67/67; base out/check-t33-base.log). OTHER
  SESSIONS run checks in /tmp COPIES and commit here: `pgrep -fx "node tools/film.mjs check"`
  first and check /proc/<pid>/cwd; never run two in THIS folder; re-read git log AND the task
  texts after every commit batch.
- Joined-gate iteration WITHOUT a full check: `node tools/film.mjs eval "$(cat
  scripts/t18g-joined-all-eval.js)" --t 0` (~100 s, returns {total, bad(<0.6), low(<0.72)});
  8-frame version with strips/PNGs: scripts/t18g-joined-eval.js. The eval argument must be ONE
  expression; `--t` seeks first; a probe's own seeks inside are `await F.seek(f/30,{samples:1})`.
- `CLOTH=1 node tools/film.mjs check` prints the board line/left/side numbers and the things' line.
- `node tools/film.mjs still fN --samples 4` (arg needs the f prefix; writes shots/still/NNNN.jpg
  4 digits); the film is 30 fps - f126 is t=4.20, do not assume 24. `still` accepts several f
  args in one call.
- `strip S03`; `compare S03 [--zoom rider]`; `object gift|tree|...`;
  `eval "<js>" --t 2.0` (eval argument must be ONE expression - wrap multi-statement js in
  `(() => { ... })()` or `(async () => { ... })()`); eval returning a string prints it RAW - a
  dataURL needs no json.loads.
- Offline gate replicas in scripts/ (alike-replica, colour-delta, colour-probe, touch-probe,
  things-gate + things-boxes, t15n2-*, t15r-map, t28-*, t29-spray, t15t-*, t15o-*, forest-loop,
  t15za-*, t15zb-*, pines-replica, t18h-fit, solve-shade, t18g-joined-*, t18g-raycast-eval,
  t18g-grid-eval, t18g-inkray-eval, t18g-cord-diag-eval, t18g-cord-diag2-eval,
  t18g-cord-frames-eval); check-music.mjs; spruce-gate.js; gen-backgrounds.mjs;
  t18b-strip-decor.mjs.
- Raycast gotchas: `rc.params.Points.threshold = 1e-6` or the snow Points cloud (default threshold
  1) floods every hit list; filter `h.object.isMesh`; the withLabel halo Sprites make raycasting
  throw / console.error unless `rc.camera = camera`; Raycaster respects layers.
- Raycast through a curved ribbon's world-AABB centre misses the ribbon (the AABB centre of a strip
  hugging the lathe is inside the lathe) - use a material override + pixels for thin-ribbon proof.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static tall
  decor back into a BG shot. A windowed hill sink reads as ONE stay miss (cap 2) - expected for S12.
- bg group build must stay a pure function of time; instance jitter from hash1(i*13+7).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material;
  toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be GREEN.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes;
  scale->0 removes a thing from `extra`; trackLinear must span the shot end. A shot's `scale: {name:k}`
  multiplies BASE_SCALE about the base. A shot's `focus: tf => ...` track takes FRAMES.
- window.__film = { ..., objects, rings: lips, info, stage, seek, ... }; window.__dbg = { decorCache,
  scene, camera, THREE }.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46 (S15 lesson);
  the warm glow lobe sits below d.y 0.3 and never lifts the top.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change. The neck
  tube is NOT head geometry (it is body), so the flap/ring change did not need the head re-solve.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; the board contact line's
  five underside points use local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11) - do not swap.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027,488,496]];
  keys per-frame under keys['N'] (UNPADDED); frames 141/378 have no keys boxes; 526 only banner2027;
  shot sheets reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg;
  reference/frames/NNN.jpg. keys.json carries NO per-point calm colours - the gates sample the
  reference frames live; out/t15n2-dy.json holds d.y per (frame, calm name).
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath
  323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick UNLIT frames.
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; spruce firTip/quarter/
  notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are CLOSE-look gate loads. The spruce
  gate's snow quarters are AT their floors (0.30/0.26); treat any darkening of tree snow as a spruce
  fail. T35 will change baubles/cushions/needles-per-shot - re-check spruce/pines/streaks/forest after.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM saturated
  pair.
- S12's tree group is STATIC in world (userData.static); the S12 HILL turns - keep that split.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner radius
  from lowest-quarter footprint at LOAD; uv = world xz/800. Rings carry a CLONE of the ground material
  (`ringMat`, vertexColors on, shared onBeforeCompile, colour synced per shot in applyLight) + a
  vertex-colour dark line - keep the clone's onBeforeCompile and per-shot colour sync. The ground
  shader's uShadeCol is now the shared `contact.shadeCol` Vector3 (T33) - the clone sees it too.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time, let a check
  decide.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift body).
- Vertex colours multiply into EVERY look's albedo - compensate per look.
- The `touch` gate has TWO clauses - the board clause (thin line: line 1-3% / left 7-10% / side 4-10%)
  and the things wide-patch clause. Do not "fix" touch by touching tree or rider code.
- check.json conventions: skyline y in 360x640 space (v = y/640); forest masks 18x32 cells of 40px
  over 720x1280; PIL sky masks (B-R>14) LEAK into shaded white domes - trust check.json for gate
  conventions. The shade gate's per-shot b is the mean b* of the darkest tenth CELLS - it mixes the
  shade colour, the contact-shade colours and tree bands, so one global colour cannot fit all shots.
- colour gate: worst frame is f126 (15.6) since T33; limit 17 - do not "clean up" S02 snow brightness.
- T18g specifics (all verified, do not reopen): the JOINED probe inks head RED / body BLUE and
  measures the union run between head middle and hem; head-set includes hood, rim tube, face,
  muzzle, carve shell, eyes, ears, tuft, cups, rings, goggle rim, stubs, lens. `furn` must stay in
  the torso-reparent list. strip() z = surf(q)+off; the lathe is 24-segment faceted - keep ribbon
  offsets >= 0.003. The neck tube rows: 0 flap (ball+0.006), 1 ring (ball+0.012), 2-8 cubic,
  9 jacket - do not reorder without redoing the _ni skip condition.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0 (mat() converts); boot straps share
  C.strap at roughness 0.55, the cords at 0.7. Any color filter on jacket furniture must use the
  RENDERED hex, or match on geometry (cord ribbons: BufferGeometry with 20 positions in `furn`).
- Skin gate SPOTS are offsets from the T anchor in head-box fractions: hood [0.04,-0.53], face behind
  lens [0.04,-0.27], cheek [-0.2,0], muzzle [-0.09,0.1], T [0,0.13] - keep those surfaces where they
  are after any head reshape.
- Banner extras (posts/balls/heaps) are NOT measured (cloth only); they are shared by every shot and
  the map - a change there moves S01/S02/S15/S16/S17 at once (T32 relied on that: "they get better
  too").
- T33 specifics: the S02 sun is a WORLD-space direction track (sky.setShot evaluates a function
  sunDir(tf)); the hood/neck material loop in applyLight resets to shadefill state every frame and
  skips materials without userData.fillEm; solve-shade.mjs skips S02 (S02_HAND) - if you ever want
  the solver's S02 blobs back you must delete S02_HAND AND the skip.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals ACCEPTED
  (decisions s225). The dome is DONE and verified - do not reopen it.
- T15n2 `colour` blocked on f49 for sessions 158-228; T31 fixed it, T18c's shade kept it fixed,
  T33 moved the worst frame to f126 (s234: mean 9.1, worst f126 15.6). Do not re-prove the old
  f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget (64 of 359 now, cap 71). Do not chase.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; T18a tree rows s209; s210-s233 in decisions.md; s232 = T18g DONE;
  s233 = T32 DONE; s234 = T33 DONE.