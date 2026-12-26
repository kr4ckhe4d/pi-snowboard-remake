# Handoff

## Current state (session 224 end)

**T30 is [x] DONE.** The presents' second pass, all six parts implemented and verified:
1. SHADE (the gate T30 owns): ground contact spot strength 0.6 with its middle AT the thing, one
   term reach 0.45 h, no long tail (src/scene.js shader + src/main.js contact.things write no
   longer offsets 0.35 h towards the camera); the thin dark line moved onto the ring's VERTEX
   COLOURS (0.12 inner / 0.42 @0.16 / 0.80 @0.38 / 1 from 0.65, blue 1-0.86(1-v)) via `ringMat`,
   a CLONE of the ground material (shared onBeforeCompile, vertexColors on) whose colour follows
   the ground per shot (set in applyLight); house ring 1.4x high (0.045). The `touch` wide-patch
   clause fell 26/54 -> 3/54 (within its 20% cap); board clause within its cap.
2. STOCKING rebuilt: leg+foot ONE side outline extruded (depth 0.02, bevel 0.13/0.11 inwards,
   14 steps); cuff a soft slab 0.76x0.205x0.30 at y 0.61, plain wool, two seams of 26 stitches;
   word 0.70 wide on the cuff; three WHOLE flakes 0.15 at z 0.146; whole model +0.057 x.
3. SNOWMAN rebuilt: ONE turned body (radius table, closed 0.56, no middle ball), slimmer; hat
   rolled rim + dome + two wavy snow stripes + pompom (no flecks); knit #5e2036 hi 190,20,50;
   scarf ring 0.182 tube 0.083; word cylinder r 0.270; fringed end under the scarf; correct
   eyes/nose/smile/buttons/arms. The slimmer rebuild also fixes the f96/f102 over-size (size 96%),
   so NO s04 track scale was added.
4. BELL rebuilt: turned body (radius table), thin rings, NO clapper; brass metalness 1 roughness
   0.30 #a5936c with a painted equirect envMap (that is what makes it shine); word band cylinder +
   0.56 word + swallowtail ends; NO orange folds; bow W 0.165 #1c0208; two big holly leaves +
   berries.
5. HOUSE rebuilt: oval red-brown tile roof on snow #b9b0ba (repeat 1.0x0.8), rounded snow ridge
   0.036 / eaves 0.026 / front 0.024, sign #33060d 0.50 wide with #fff3dc word 0.455, lower
   windows 0.078x0.105 panes #b9977c half glow.
6. GIFT lid #857865 (as light as the box).

`check` (out/check-t30-models2.log): **66/67 PASS, only `colour` fails** - worst f49 17.1 vs 17
(mean improved 9.4 -> 9.1). That f49 cell is the PRE-EXISTING T18i tree/shade residual EXCUSED to
**T18c** (it was failing at session start; no line that passed at start now fails). alike bell 13.4
is the 1 miss (cap 2); things 6 wrong (cap 12); labels/place/size/sits/touch/map/backdrop/track all
PASS. No console errors.

Look pass done: `object gift snowman stocking bell house` and `compare S04 S07 S13` opened and
read - round boot stocking with whole flakes, slim single-body snowman, brass-shining bell, light
gift lid, tiled house roof; NO dark patch wider than a thin line at any foot. (S03/S08/S09/S12
compare sheets were generated but not opened in detail; their objects were verified in the object
sheets and the gates pass.)

## Next session, in order

1. **T18b** (stays [~] until T18h), then **T18h** (S12 dome), then **T18c** (shade + sky - this is
   where colour f49 gets its fix; the f49 cell is the S02 left glow hedge; the shade-floor 0.62
   idea is UNVERIFIED and the spruce snow quarters sit EXACTLY on their floors 0.30/0.26, so treat
   any darkening of tree snow as a spruce fail), then **T18g**, **T18e**, **T19-T22**.
2. Re-score the rubric at the next full review (last scored s208).

## Failed / closed levers (do not retry blind)

- Low 526 camera; widening the contact-spot core; ring discard-in-shader; lumpy lips; wreath sink
  7.5%; stocking toe growth; stocking fillCol #8a2a5e; wreath sprig tint; snow albedo brightening;
  bell metal darkening / bow #120105; snowman knit darkening (s221 list, all in decisions.md).
- s222/s223: pure q-rule pillow rings; wider top-layer pillow jitter; glow snow albedo alone
  without emissive; tufts OFF; shade flat 0.9; pillow width 1.10/0.76.
- s224 (T30): NO new blind levers. The stocking "mean of corner normals" post-step was deliberately
  SKIPPED (the 14-step bevel already rounds the edges). The snow/cuff/knit albedos stay pinned
  (cuff #c9b0b6, knit pair) - do not brighten them.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- scripts/pines-replica.py: offline streaks dx/dy replica on stills; use it to bisect tree changes.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, foreground, timeout 320, write to
  out/check-*.log. OTHER SESSIONS run checks in /tmp COPIES and commit here: `pgrep -fx "node
  tools/film.mjs check"` first and check /proc/<pid>/cwd; never run two in THIS folder; re-read
  git log AND the task texts after every commit batch. Claude commits tool/task changes BETWEEN
  sessions - always git log first.
- `node tools/film.mjs still fN --samples 4`; `strip S03`; `compare S03 [--zoom rider]`;
  `object gift|tree|snowman|stocking|bell|house|...`; `eval "<js>" --t 2.0`; `--query "noring=1"`.
- Stills write to ./shots/still/ NNNN.jpg (4 digits); reference frames 3 digits under
  reference/frames/; compare sheets to shots/compare/Sxx-N.jpg (regenerated per run - check mtimes).
- Offline gate replicas in scripts/ (alike-replica, colour-delta, colour-probe, touch-probe,
  things-gate + things-boxes, t15n2-*, t15r-map, t28-*, t29-spray, t15t-*, t15o-*, forest-loop,
  t15za-*, t15zb-*, pines-replica); check-music.mjs; spruce-gate.js; gen-backgrounds.mjs;
  t18b-strip-decor.mjs.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static
  tall decor back into a BG shot.
- bg group build must stay a pure function of time; instance jitter from hash1(i*13+7).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry
  out of it.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json
  STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes;
  scale->0 removes a thing from `extra`; trackLinear must span the shot end. A shot's
  `scale: { name: k }` multiplies BASE_SCALE about the base.
- window.__film = { ..., objects, rings: lips, info, stage, ... }; window.__dbg = { decorCache,
  scene, camera, THREE }.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X. S07 TURN budget
  minimal-turn chain; S08 232/234 ground misses.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` =
  [[banner2027,488,496]]; keys per-frame under keys['N'] (UNPADDED); frames 141/378 have no keys
  boxes; 526 has only banner2027; shot sheets reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b);
  reference/objects/<name>.jpg close-ups; reference/frames/NNN.jpg single frames.
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick
  UNLIT frames for albedo probes.
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; spruce
  firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are CLOSE-look gate
  loads. The spruce gate's snow quarters are AT their floors (0.30/0.26); treat any darkening of
  tree snow as a spruce fail.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated pair.
- S12's tree group is STATIC in world (userData.static, no turn): new S12 hill goes in
  background.js's S12 branch as a world-space sphere.
- LIPS/RINGS: keep them out of the measured groups (separate groups); frustumCulled=false and
  receiveShadow=true; ring inner radius from the thing's lowest-quarter footprint at LOAD time;
  uv = world xz/800. Rings now carry a CLONE of the ground material (`ringMat`, vertexColors on,
  shared onBeforeCompile, colour synced per shot in applyLight) and a vertex-colour dark line -
  keep the clone's onBeforeCompile and per-shot colour sync. Rings exposed as window.__film.rings.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time, let a
  check decide.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift
  body).
- Vertex colours multiply into EVERY look's albedo - a "close-look" vertex tweak changes
  glow/dark/lit renders too; compensate per look or choose values all looks tolerate.
- The `touch` gate has TWO clauses - the board clause and the things wide-patch clause (a tenth of
  the height below the foot must stay <= max(10, O+4)). Do not "fix" touch by touching tree or
  rider code; it is about the things' foot shade (now the ring vertex colours + the 0.6/0.45h spot).

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; S12 dome/wall residual
  accepted until T18h fits it (measurements in decisions s214).
- T15n2 `colour` was BLOCKED until T18c; the f526 framing residual FIXED at s220; the f126
  board-nose cell is T19.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s223 in decisions.md; s224 = T30.
- colour f49 (17.1 vs 17) is EXCUSED to T18c (the S02 left glow hedge); do not try to fix it in a
  things task. The three s222 f49 levers (tuft colour softening, S02 hedge decor scale, shade
  floor) were left unapplied; try them inside T18c only.