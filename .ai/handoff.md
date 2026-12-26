# Handoff

## Current state (session 229 end)

**T18c is [x] DONE (this session's task).** The snow shade is now the original's: one to three very
large soft areas per shot (never small round spots), its colour with the red taken out, overlapping
ellipses melting together; the sky has the horizon colour set per shot and S10's warm-cream left
horizon glow. Fresh full check `out/check-t18c-r4.log`: **ALL 67 PASS**. `compare S01 S05 S09 S12
S13` looked at (S13 re-looked after the sky edit): shade reads as large soft lavender areas where
the original has them (S12/S13 lower left, S09 level bands, S01 left+lower half, S10/S11 nearly
plain); S13's sky is cool at the hills like the original's.

- **The shade system** (T15n, rebuilt by T18c): `src/shades.js` (generated, <=4 ellipses per shot:
  [x, z, angleDeg, rA, rB, strength]) fed to the ground shader by `scene.js setShade(id)`; the
  shader melts overlaps `1 - product(1 - s f)`; shade colour `uShadeCol` (0.345, 0.46, 0.69);
  fitter `scripts/solve-shade.mjs` (D = 0.548 = 1 - Y(colour), KMAX 4, minR 0.36 * median camera
  distance, radii 2.6 sigma, gamma floor 0.55). Fit rounds: baseline no-blob check
  (out/check-t18c-base0.log) -> A (gamma 1, too light) -> B (gamma 0.4, overshoot: shade 6/15,
  backdrop 92, colour 10.0) -> C (gamma floor 0.55): 67/67. `out/shade-pts.json` was REGENERATED
  from the no-blob baseline (the old cache predated T30/T31 contact-shade changes).
- **Shade gate residual (accepted, inside the 3-miss budget): S01 b -9 vs -16 and S05 b -14 vs -6.**
  Per-shot shade hue varies more than one global colour can cover; a per-shot shade colour
  (extra entry in shades.js + setShade) is the lever if a review wants them closed.
- **The sky** (`src/sky.js`): new warm horizon glow - uniforms uWarmDir/uWarmAmt/uWarmCol, full
  within ~4 deg of the direction, gone by ~14, only below d.y 0.3; `setShot(mod, tf)` where tf is
  FRAMES (main.js passes tf0) so `mod.sky.warmAmt` may be a `track()`. S10: warmDir [-0.156, 0,
  -0.988], warmAmt 0@264 -> 0.9@270 -> 1@309 -> 0.8@322 -> 0@334 (the original's warmth leaves the
  picture by f342; MY S10 camera never yaws - azimuth -180 at every frame - so time is the only
  lever). S13 hor #a2b2bf cool. S08 hor #8f92a1 cool (unchanged). S03/S04 keep warm hor.
- **S02 sun disc** nudged to sunDir [0.082, 0.169, -0.982]; the small white star sits right of the
  rider as in the original. UNRESOLVED oddity: an eval projection of sunDir at f49 returned
  (558, 319) while the visible 4-point cross reads ~(400, 190); the original's star centroid
  measures (333, 183). Gate passes either way - re-measure only if a review asks.
- T18 (parent) stays [~] until T18g/T18e land. T15n2 stays [~]: its six done-when gates all pass
  now; only its "compare S02 shows the same light" visual item is open, and S02's light is now
  closer (shade + disc). A later session may be able to tick it after looking at compare S02.

## Next session, in order

1. **T18g The rider in the close-ups** (~line 2684 of tasks.md) is the first `[ ]`. It is large and
   self-contained (hood egg, muzzle, goggles outline, ears, zip/cords/pockets as flat bands, boot
   straps, f126 hem). Its numbers were tried by Claude in a copy with all head/jacket/boots checks
   passing. Start by reading the task text and looking at f39 f47 f126 f222 f345 f504 large.
2. Then **T18e** (closing map trail + left tree column, ~line 2707), **T19-T21** reviews, **T22**
   final (goal_complete only when every acceptance check passes in that session).
3. Optional polish discovered this session: per-shot shade colour for the S01/S05 b misses; the S02
   disc place. Do NOT reopen the shade SHAPE (4 melting ellipses, 0.36*dist floor) - it is verified.
4. Re-score the rubric at the next full review (last scored s208).

## Failed / closed levers (do not retry blind)

- Shade fit: gamma 1 (round A: shade 4/15 too light) and gamma 0.4 (round B: overshoot, backdrop
  92, colour 10.0) are both wrong; the floor 0.55 is what passed. Do not "re-fit with gamma 1"
  again; if the shade must change, change geometry/colour and re-run the two-round loop
  (solve -> check -> solve -> check).
- A STATIC S12 dome (decisions s225); the camera-hung turn track IS the answer (T18b/h verified).
- Dome at f405+; the stay miss the sink reads (1, cap 2) is ACCEPTED.
- Low 526 camera; widening contact-spot core; ring discard-in-shader; lumpy lips; wreath sink 7.5%;
  stocking toe growth; stocking fillCol #8a2a5e; wreath sprig tint; snow albedo brightening; bell metal
  darkening / bow #120105; snowman knit darkening (s221/s224 lists).
- s222/s223: pure q-rule pillow rings; wider top-layer pillow jitter; glow snow albedo alone without
  emissive; tufts OFF; shade flat 0.9; pillow width 1.10/0.76.
- s224 (T30): NO new blind levers; stocking "mean of corner normals" post-step SKIPPED; snow/cuff/knit
  albedos pinned (cuff #c9b0b6) - do not brighten.
- s228 (T31): the old board contact RECTANGLE is closed - do not reintroduce a filled rectangle;
  the line must stay the stadium outline with the camera-facing reach.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- s229: a vertical-only sky gradient CANNOT give S10's warm-at-273/cool-at-345 split (the warm and
  cool frames have overlapping d.y 0.066-0.106; my camera never yaws) - the time-tracked glow lobe
  is the answer; do not retry reach/hor for it. scripts/t15n2-reachfit.py's global refit makes
  S01/S09/S10 WORSE (off 3->5, 2->5, 14->17) - do not apply its fit blindly.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, foreground, timeout 300, write to
  out/check-*.log (latest: out/check-t18c-r4.log, 67/67 - the T18c tick basis). OTHER SESSIONS run
  checks in /tmp COPIES and commit here: `pgrep -fx "node tools/film.mjs check"` first and check
  /proc/<pid>/cwd; never run two in THIS folder; re-read git log AND the task texts after every
  commit batch.
- `CLOTH=1 node tools/film.mjs check` prints the board line/left/side numbers and the things' line.
- `node tools/film.mjs still fN --samples 4` (arg needs the f prefix; writes shots/still/NNNN.jpg
  4 digits); `strip S03`; `compare S03 [--zoom rider]` (sheets shots/compare/Sxx-N.jpg);
  `object gift|tree|...`; `eval "<js>" --t 2.0` (eval argument must be ONE expression - wrap
  multi-statement js in `(() => { ... })()`).
- Offline gate replicas in scripts/ (alike-replica, colour-delta, colour-probe, touch-probe,
  things-gate + things-boxes, t15n2-*, t15r-map, t28-*, t29-spray, t15t-*, t15o-*, forest-loop,
  t15za-*, t15zb-*, pines-replica, t18h-fit, solve-shade); check-music.mjs; spruce-gate.js;
  gen-backgrounds.mjs; t18b-strip-decor.mjs.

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
- window.__film = { ..., objects, rings: lips, info, stage, ... }; window.__dbg = { decorCache, scene,
  camera, THREE }.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46 (S15 lesson);
  the new warm glow lobe sits below d.y 0.3 and never lifts the top.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; the board contact line's
  five underside points use local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11) - do not swap.
  S07 TURN budget minimal-turn chain; S08 232/234 ground misses.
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
  gate's snow quarters are AT their floors (0.30/0.26); treat any darkening of tree snow as a spruce fail.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM saturated pair.
- S12's tree group is STATIC in world (userData.static); the S12 HILL turns - keep that split.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner radius
  from lowest-quarter footprint at LOAD; uv = world xz/800. Rings carry a CLONE of the ground material
  (`ringMat`, vertexColors on, shared onBeforeCompile, colour synced per shot in applyLight) + a
  vertex-colour dark line - keep the clone's onBeforeCompile and per-shot colour sync.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time, let a check decide.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift body).
- Vertex colours multiply into EVERY look's albedo - compensate per look.
- The `touch` gate has TWO clauses - the board clause (thin line: line 1-3% / left 7-10% / side
  4-10%) and the things wide-patch clause. Do not "fix" touch by touching tree or rider code.
- check.json conventions: skyline y in 360x640 space (v = y/640); forest masks 18x32 cells of 40px
  over 720x1280; PIL sky masks (B-R>14) LEAK into shaded white domes - trust check.json for gate
  conventions. The shade gate's per-shot b is the mean b* of the darkest tenth CELLS - it mixes the
  shade colour, the contact-shade colours and tree bands, so one global colour cannot fit all shots.
- colour gate: worst frame is now f0 (16.4, limit 17) after the S01 shade; f49 (S02) is no longer
  the worst - but S02 snow darkening can still push it: do not "clean up" S02 snow brightness.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals ACCEPTED
  (decisions s225). The dome is DONE and verified - do not reopen it.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it, T18c's shade kept it fixed
  (r4: mean 9.4, worst f0 16.4). Do not re-prove the old f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments (the original's sky is
  warm in one direction, cool in another at the same height) - a vertical gradient or a single
  glow cannot fix them; they live inside the backdrop budget (65 of 359, cap 71). Do not chase.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; T18a tree rows s209; s210-s228 in decisions.md; s229 = T18c (this session).