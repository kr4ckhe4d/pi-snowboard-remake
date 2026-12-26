# Handoff

## Current state (session 241 end)

**T36 is DONE, ticked `[x]`. `node tools/film.mjs check` = 67/67** (out/check-t36-r4.log), every
gate at its session-start value: colour 8.9 worst 15.5, backdrop 70 of 359 (cap 71), sits 66/66,
feet 7 of 95, spray 3 of 20, ground 2/242, boots 259/259, place/size/forest/skyline/pines/streaks
as at T35. The six done-when stills f32 f34 f128 f135 f141 f96 were looked at large
(out/t36-done-0032/0034/0128/0135/0141/0096.jpg): no snow between trousers and boots, the bauble
and the snowman sit right in the snow (the broken-plate flange and its gap are gone; before/after
crops out/t36-*-before.jpg / *-after.jpg).

What session 241 changed (all in this repo, written from the task texts):
- `src/main.js`: the snow ring of the two ROUND things (bauble, snowman) is built by cutting every
  triangle of the thing at the snow line - `cutY = SINK_SHARE[name] * (bb.max.y - min(0, bb.min.y))`
  in the baked (load-time) frame, where the sink puts the snow - and taking the extent of the cut
  (vertices on the plane + edge crossings, indexed and non-indexed); the other six things keep the
  lowest-quarter outline (`sits` fails for the house otherwise). The quarter outline was ~0.31 on
  the bauble against ~0.20 at the snow line, so the ring stood round it like a broken plate.
- `src/models/capybara.js`: `export const TROUSER_MG = { S02: 0.012, S05: 0.012 }`;
  `bridgeLegs(rider, useBase, mgLong = 0.05)` - the margin above the boot top on the long legs
  (L > 0.20) is per shot; `src/main.js` applyShot passes `TROUSER_MG[mod.id] ?? 0.05` to both
  bridgeLegs calls. The snow gap of 0.05 showed only in S02/S05 (f32-f35, f126-f131); uniform
  0.012 fails `feet` at f54/f348 and adds the f512 spray cell HERE (decisions s241).
- No geometry taper: two cuff tapers were tried and REVERTED (decisions s241).

Known look residuals at the T35 stills (not T36's, do not chase blind): S03 f54 framing/gift size
is a pre-existing camera residual; the S04 giant reads dome-cushions with dark gaps where the
original's are plumper round pillows (the T35 spec shape); my needles read red-brown-grey where
the original's read green (measured patch f96: orig Lab 39/-3.9/5.8 vs mine 34/+4.2/4.5; the
greener-albedo lever was tried twice and REVERTED both times because backdrop went 73 -> 74 -
it is now worth ONE retry with a full check, since the crown is open again).

## Next task

**T37** (first `[ ]`) - REPLACED MID-SESSION BY THE OUTSIDE LOOP (commit 6009946): the old
"re-fit the shade blobs" plan is dead; the new text is "The snow: its colours, its lumps, its
glints" - a picture-space colour field (6 x 15 log control points, cubic B-spline, linear in time,
keys every 6 frames S01-S15, no field in S16/S17) replacing every shades.js ellipse except S02's,
a solver scripts/solve-snow.mjs (three rounds of --samples 4 stills, expected end mean Lab 2.4-
7.9 per shot), the sky-light shadow strength 0 in S01-S15 (the brown stain at f169/f512), weaker
grain, brightness lumps (four folded noise bands, per-shot strengths), glints (camera-distance
density, picture-space dot size), and gate-post snow heaps as mounds in a ground clone. Read its
full text in tasks.md before planning - it is seven numbered steps and a solver spec. Done when:
`check` passes everything it passed before, `backdrop` at most 45 wrong places and the average
colour at most 7.5; f9 f108 f150 f200 f370 f506 looked at large beside the original: the same
white, the same soft shade, small crisp dents, a few sharp glints, no brown stain, mounds instead
of plates. THEN T38/T39/T18e (the closing map in three parts: light+trees, flight+presents,
furrow+stars) - read their full texts in tasks.md.

## The backdrop budget, how it is spent now (do not reopen blindly)

70 of 359 misses, cap 71. The accepted old ones: S01 snow far 0 9 21, S01 sky low 0 9, S01 sky
high 21 31, S02 sky low 32, S03 snow near 51 54 + sky low 51 + sky high 77, S04 snow near 96 102
+ sky low 114 119 (azimuth-mixed moments), S05 126 134, S06 four, S07 204 211, S08 212-239,
S09 sky low 249 + snow near 264 272 + sky high 264, S10 six, S12 399 + snow far 405-454 + snow
near 444 454, S14 464-487, S15 492-525. Any new lever must keep the total <= 71; measure a
candidate on the four old T35 points first with out/t35-pts.py (replica, runs ~0.5-1 ABOVE the
gate's own sampler - trust a full check for the final call).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, foreground, timeout 300, write to
  out/check-*.log. Last full set: 67/67 (out/check-t36-r4.log). After every commit batch re-read
  git log AND the task texts.
- `node tools/film.mjs still fN --samples N` (writes shots/still/NNNN.jpg, 4-digit);
  `compare Sxx [--zoom rider]`; `strip Sxx`; `object gift|tree|...`; `eval "<js>" --t 2.0` (ONE
  expression, wrap multi-statement in an async IIFE; the eval tool MANGLES returned arrays - end
  the probe with JSON.stringify); `check --query notrees=1`.
- **In-page pixel reads**: after `await window.__film.seek(t, {samples})`,
  `canvas.getContext("webgl2").readPixels(x, H-1-y, 1, 1, ...)`; for the gate's measure read a
  48x48 block and take per-channel medians (out/t35-med.js, out/t35-pts.py replica).
- **The FEET probe standalone** (out/t36-feet.js recipe): extract `const FEET = (fs => ...)` from
  tools/film.mjs with a regex, `eval` it in node with `const FPS = 30` in scope, call
  `FEET(framesArray)` (the template stringifies fs ITSELF - passing a JSON string iterates
  CHARACTERS), then patch the tail to `return JSON.stringify(out)`. BUT it disagrees with check's
  own FEET run on several frames at the same code (f54 84.6% vs check 62%, f240 95.8/0.80 vs
  81/0.07) because check's page state before the probe changes what it reads: trust a full check
  for feet/spray verdicts; use the standalone only for relative moves on one frame.
- **Raycasts**: THREE ignores `object.visible` on ancestors - filter the chain yourself;
  `rc.params.Points.threshold = 1e-6`; `rc.camera = camera`. Part identity: fir = MeshStandard
  with map (sprig tex); snow = standard + vertexColors; bauble = standard #46001e; firIn =
  MeshBasic with map; skirt needles = dup root vertices with tip g/r 1.15, tufts 1.1087.
  To remove geometry for a test ZERO THE INSTANCE MATRICES or the mesh.visible / triangle
  positions + `needsUpdate` - **never** group.visible: applyShot re-shows the groups on every
  seek and the test reads the unhidden render.
- `window.__dbg = { decorCache, bgCache, scene, camera, THREE }`;
  `window.__film = { seek, camera, objects, rings, info, stage, time, ... }`. Sky dome = the
  BackSide SphereGeometry radius 480; its material.uniforms are the sky's handles.
- Joined-gate iteration without a full check: `node tools/film.mjs eval "$(cat
  scripts/t18g-joined-all-eval.js)" --t 0` (~100 s). `CLOTH=1 node tools/film.mjs check` prints
  the board/things lines.
- Offline gate replicas in scripts/ (alike-replica, colour-delta, colour-probe, touch-probe,
  things-gate + things-boxes, t15n2-*, t15r-map, t28-*, t29-spray, t15t-*, t15o-*, forest-loop,
  t15za-*, t15zb-*, pines-replica, t18h-fit, solve-shade, solve-sky, t18g-joined-*, t18g-*-eval,
  t34-corner-probe); check-music.mjs; spruce-gate.js; gen-backgrounds.mjs; t18b-strip-decor.mjs.
  s240 added out/t35-pts.py (4-point replica), out/t35-med.js, out/t35-skirt.js, out/t35-inst.js,
  out/t35-inst2.js (per-instance zeroing), out/t35-doneA/B.png; s241 added out/t36-feet*.js
  (FEET standalone), out/t36-probe*.js, out/t36-done-*.jpg.
- check.json conventions: skyline y in 360x640 space; forest masks 18x32 cells of 40 px over
  720x1280; PIL sky masks (B-R>14) LEAK into shaded white domes - trust check.json. The backdrop
  rule's printed list is a MEDIAN PER (shot, cell) GROUP - diff runs with the group frame lists.
- numpy 2 on this box: `np.hypot(*arr)` raises "return arrays must be of ArrayType" - use sqrt of
  the summed squares (out/t35-pts.py has the working lab + patch code).

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static
  tall decor back into a BG shot. A windowed hill sink reads as ONE stay miss (cap 2) - S12.
- bg group build must stay a pure function of time; instance jitter from hash1(i*13+7).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN (the gate side is satisfied - pines 2 of 15 - but the look wants green; see the residuals
  note above for the one-retry plan).
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes;
  scale->0 removes a thing from `extra`; trackLinear must span the shot end. A shot's
  `scale: {name:k}` multiplies BASE_SCALE about the base. A shot's `focus: tf => ...` track
  takes FRAMES. `applyShot(mod, tf0)` gets FRAMES (tf0 = t*30); sky/sun tracks are functions of it.
- Sky: gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46 (S15 lesson)
  - the corner field replaces the gradient in the listed shots; after ANY sky-corners change look
  at the rendered tops.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change; the
  neck tube is body. T33's hood/neck EMISSIVE is a material tone, not geometry.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; the contact line's
  five underside points use local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running. A git
  worktree of THIS repo under out/ is an accepted way to measure a baseline commit (s240 used
  one; remember `git worktree remove out/<name> --force` after).
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` =
  [[banner2027,488,496]]; keys per-frame under keys['N'] (UNPADDED); frames 141/378 have no
  keys boxes; 526 only banner2027; sheets reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b);
  reference/objects/<name>.jpg; reference/frames/NNN.jpg. keys.json carries NO per-point calm
  colours - the gates sample the reference frames live; out/t15n2-dy.json holds d.y per
  (frame, calm name). calm point lists: keys[f].calm = [[name, x, y], ...].
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick
  UNLIT frames.
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; spruce
  firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are CLOSE-look gate
  loads. Spruce quarters sit at 0.72 0.34 0.32 0.23 (floors 0.64/0.30/0.26/0.18) - further
  darkening or shrinking of tree snow is a spruce fail. The skirt's spec numbers are DEVIATED
  (s240) - if a future gate blames the skirt, the bias ranges are the first suspect, not the
  cushion.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated pair.
- S12's tree group is STATIC in world (userData.static); the S12 HILL turns - keep that split.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner
  radius from the thing's outline AT LOAD (quarter for six things, the snow-line triangle cut for
  bauble/snowman - T36); uv = world xz/800. Rings carry a CLONE of the ground material
  (`ringMat`, vertexColors on, shared onBeforeCompile) + a vertex-colour dark line - keep the
  clone's onBeforeCompile. The clone's colour is synced from the ground every shot in applyLight
  (main.js `if (ringMat) ringMat.color.copy(ground.material.color)`).
  uShadeCol is a SHARED handle (scene.js `shadeCol`, default (0.345,0.46,0.69)) written by
  setShade(id, col) from mod.shadeCol - per-shot tints go through mod.shadeCol.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time, let a
  check decide.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift body).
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
  restore that state or the fill dies in other shots. T35's applyTreeShot uses a RATIO delta on
  the fir colour for the same reason (fillDone cuts the shared cached material once).
- GEO_CACHE in tree.js is keyed variant|lightsOut only - geometry edits need a page reload, and
  a flag that changes geometry must enter the key or the cache lies.
- The bright star at x345 y150 in S02 is the GOGGLE glint, not the sun: the T18c disc nudge
  [0.082,0.169,-0.982] is CLOSED and reversed (s02.js tracks the sun right). Do not put the S02
  sun disc back to the left or to x345.
- The old S02 shade list is CLOSED: the seven hand-typed blobs + shadeCol are the contract;
  solve-shade.mjs skips S02 forever.
- bridgeLegs' two branches (base and non-base) both read `mgLong`; a change there moves the
  trouser cuff in EVERY shot - the feet gate is the judge, and its standalone replica lies
  (see measurement loop).

## Failed / closed levers (do not retry blind)

- T36: uniform mg 0.012 on the long legs = feet 9-10 of 95 in this environment (f54/f348 boot
  coverage by the cuff cap, + f512 spray cell); cuff taper 0.45 from local y -0.09 (fixed f54,
  broke f114's b to 0.11, f348 64) and 0.50 below the cap equator -0.105 (fixed neither): both
  REVERTED. The per-shot TROUSER_MG is the answer (decisions s241).
- T35 backdrop: greener SPRIG_COLS (#3a4238/#566154/#768172, tip #98a494) + fir #8b9789/#586556
  and firIn colour lift (#e8e8e8 / #d9d9d9 / Color(1.5,1.5,1.45)) = backdrop 73 -> 74, REVERTED
  (s239). Plump cushion (sy = lerp(1.0, sy, tb)) = 73 -> 74, REVERTED. applyTreeShot off
  (`?notrees=1`) changes nothing (factor+fog innocent). S09 needle factor 0.9 -> 1.0: <=0.15 on
  the four points, REVERTED (s240). Skirt on the shared trng stream: closes four sky-low gaps,
  closed (s240). Narrowing BG S09 entries 1/7 by 15% was NOT enough (f249 10.13); x0.72 is the
  value that passes.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task
  texts. Do not look for or copy code from anywhere on this machine.
- s232: cord "invisibility" CLOSED (probe bug); a raycast through a curved ribbon's world-AABB
  centre MISSES the ribbon.
- s231/s230: neck-tube ring push without the flap row; face-sphere widening; leg widen 1.3;
  hemCap deeper than (1,0.16,0.92)@0.194; 2-point strip() polylines sink - all closed.
- s229: vertical-only sky gradient cannot give S10's warm/cool split (T34's corners are the
  answer); t15n2 global refit worsens S01/S09/S10; shade fit gamma 1 and 0.4 both wrong (floor
  0.55 passed); do NOT reopen the shade SHAPE. The old T37 shade re-fit was REPLACED by the
  outside loop (6009946): the new T37 deletes every shades.js ellipse except S02's under a
  picture-space snow field - solve-shade.mjs is not needed any more.
- A STATIC S12 dome; the camera-hung turn track IS the answer (T18h done, dome closed).
- s225-s228 lists: low 526 camera; ring discard-in-shader; lumpy lips; wreath sink 7.5%;
  stocking toe growth; fillCol #8a2a5e; snow albedo brightening; bell metal darkening; snowman
  knit darkening; pillow rings; tufts OFF; shade flat 0.9; stocking "mean of corner normals"
  SKIPPED; snow/cuff/knit albedos pinned (cuff #c9b0b6); no new blind levers in s224.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- T34: do not chase S08/S01 per-shot colour with more solver rounds (decisions s238); the
  unfitted ML/MR corners' median-ratio fallback is the accepted design.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals
  ACCEPTED (decisions s225). The dome is DONE - do not reopen it.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it and T18c's shade kept it
  fixed. At T36 the worst frame is f49 at 15.5, inside the 17 limit, mean 8.9. Do not re-prove
  the old f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget (accepted old misses, s240 list above). S09 f249 sky-low is accepted at 70 of 359.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s240 in decisions.md; s241 = T36 done
  (ring snow-line cut, per-shot trouser margin, 67/67).