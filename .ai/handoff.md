# Handoff

## Current state (session 232 end)

**T18g is [x] DONE and every gate passes: `node tools/film.mjs check` = 67/67
(out/check-t18g-r4.log).** What s232 did: closed the last T18g item, the "missing" cords - and
found they were NEVER missing. Both s231 probes were buggy:

1. The two drawcord ribbons exist and draw: BufferGeometry 20 verts each, rendered material hex
   `#b5bbc0`, `visible=true`, in `furn` with the correct chain (furn pos (0,-0.225,0) -> torso
   (0,0.225,0) scale ~(1,1.05,1) at f126), projecting ON the chest in all six Done-when stills
   (f126: cords (333,902)/(410,885) against neck (447,819), hem (509,1026); all six frames in
   scripts/t18g-cord-frames-eval.js, which seeks with `await F.seek(f/30,{samples:1})` inside one
   eval). s231's green-override / color filter looked for C.strap's SOURCE hex `#b6bcc2`, which no
   material renders as (`mat()` converts; the rendered hex is `#b5bbc0`) - it found nothing, exactly
   the trap my first filter hit; its "world bbox y 1700-1900 below the frame" projection was broken.
2. Proof by pixels: a temporary MeshBasicMaterial green on the cord strips draws EXACTLY on the two
   pale vertical bands flanking the zip at f126 (out/cord-green2.png). Reverted; tree byte-identical
   to r3 (git diff empty). 48-sample crops of all six stills (out/cord-39.png, -47, -126b, -222,
   -345, -504) show zip ladder+puller, cords, pocket zips+pullers, boot straps+buckles and closed
   hem as clean flat shapes in every one. NO geometry change was needed or made.
3. Check re-run 67/67 (out/check-t18g-r4.log), T18g ticked, decision logged (s232).

Diagnostics on disk (keep): scripts/t18g-cord-diag-eval.js (parent chain + world bbox + screen
projection + raycast; needs `rc.camera = camera` or the withLabel Sprites throw),
scripts/t18g-cord-diag2-eval.js (furn child inventory), scripts/t18g-cord-frames-eval.js (cord
projections over the six frames).

## Next session, in order

1. **T32 The gate and the first shot** - the first `[ ]` task in file order, then T33 (S02's sun /
   snow / leg shadows), T34 (the sky by its four corners), T35 (the trees' last pass), T36
   (trousers-to-boots + snow rings). Claude tried T32-T36 TOGETHER in a copy of 054c4df: 67/67,
   mean colour 8.6. Take them ONE per session, in order.
2. Then **T18e** (closing map trail + left tree column), **T19-T21** reviews, **T22** final
   (goal_complete only when every acceptance check passes in that session).
3. NOTE: the s231 neck-tube flap (capybara.js updateNeckTube) is NOT in Claude's T32-T36 copy. If
   any of T32-T36 touches the rider or the neck, re-verify one joined frame afterwards with
   `node tools/film.mjs eval "$(cat scripts/t18g-joined-all-eval.js)" --t 0` (~100 s; expect
   {total 259, bad 3: f194 0.55, f196 0.58, f348 0.56, cap 5}).
4. Optional polish from s229: per-shot shade colour for the S01/S05 b misses; the S02 disc place.

## Failed / closed levers (do not retry blind)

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
  out/check-*.log (latest: out/check-t18g-r4.log, 67/67). OTHER SESSIONS run checks in /tmp COPIES
  and commit here: `pgrep -fx "node tools/film.mjs check"` first and check /proc/<pid>/cwd; never
  run two in THIS folder; re-read git log AND the task texts after every commit batch.
- Joined-gate iteration WITHOUT a full check: `node tools/film.mjs eval "$(cat
  scripts/t18g-joined-all-eval.js)" --t 0` (~100 s, returns {total, bad(<0.6), low(<0.72)});
  8-frame version with strips/PNGs: scripts/t18g-joined-eval.js. The eval argument must be ONE
  expression; `--t` seeks first; a probe's own seeks inside are `await F.seek(f/30,{samples:1})`.
- `CLOTH=1 node tools/film.mjs check` prints the board line/left/side numbers and the things' line.
- `node tools/film.mjs still fN --samples 4` (arg needs the f prefix; writes shots/still/NNNN.jpg
  4 digits); the film is 30 fps - f126 is t=4.20, do not assume 24.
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
  fail.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM saturated
  pair.
- S12's tree group is STATIC in world (userData.static); the S12 HILL turns - keep that split.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner radius
  from lowest-quarter footprint at LOAD; uv = world xz/800. Rings carry a CLONE of the ground material
  (`ringMat`, vertexColors on, shared onBeforeCompile, colour synced per shot in applyLight) + a
  vertex-colour dark line - keep the clone's onBeforeCompile and per-shot colour sync.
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
- colour gate: worst frame is f0 (16.4, limit 17); do not "clean up" S02 snow brightness.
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

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals ACCEPTED
  (decisions s225). The dome is DONE and verified - do not reopen it.
- T15n2 `colour` blocked on f49 for sessions 158-228; T31 fixed it, T18c's shade kept it fixed
  (r4: mean 9.4, worst f0 16.4). Do not re-prove the old f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget (65 of 359, cap 71). Do not chase.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; T18a tree rows s209; s210-s231 in decisions.md; s232 = T18g DONE (the
  cords were a probe bug, never a geometry bug).