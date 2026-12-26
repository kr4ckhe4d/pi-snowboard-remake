# Handoff

## Current state (session 225 end)

**T18h is [~] PARTIAL - the dome is built but the turn-track version is only smoke-tested.**
- S12's near right hill lives in `src/background-data.js` as `S12_HILLS` (one entry: x 6.0,
  z -30, s 3.4, sy 2.1, f0 393, f1 404, turn [[393,-3.2],[399,-7.5],[405,-12.9],[414,-14]]).
  `src/background.js` builds it in the S12 branch like the BG hills (sphere, y -s*sy*0.3,
  nofill, fogKeep, receiveShadow) and `updateBackground` per frame: frame window (full until
  f1-4, smoothstep-sunk to 0 by f1, `visible` off under 0.002) + the dome hangs on the camera:
  base bearing atan2(dx, -dz) from the camera PLUS hl.turn(tf) degrees, at the same distance.
- WHY it hangs/turns instead of standing static: PROVEN infeasible (scripts/t18h-fit.py with the
  camera matrices dumped once by eval into out/s12-cams.json; proof in decisions s225): my S12
  cameras never yaw (look x tracks cam x at every key), so a static hill's screen u only drifts
  with camera travel and no (x,z,s,sy) hits the measured dome/gap u-ranges (f393 0.5-1.0,
  f399 0.33-0.78, f405 0.22-0.44, gone f414) nor is absent at f426/444. The turn track is the
  T18b stay allowance for hills ("trees and hills may turn as one piece about the camera").
- VERIFIED (static s 7.0 / f1 404 version, out/check-t18h.log): check 66/67 PASS, only `colour`
  fails (f49 17.1 vs 17 - the pre-existing T18c excuse, mean 9.1); forest PASS weakest 0.77,
  skyline PASS (S12 frames d = 6.07 at f393 + 2.14 at f454, shot mean 4.1), stay PASS with 1 miss
  (the dome's sink at f414 - cap 2, whole film), trees/pines/streaks/spruce PASS. Compare S12-1/2
  opened and read: dome on the right at f393/f399 where the original has it, gone by f414, dive
  frames (426-454) clean, f405 colour 6.9 -> 6.3 when the dome left.
- NOT verified since the turn track (s 3.4/sy 2.1 + turn): only an eval smoke (dome position
  swings ~11 deg between f393 and f399, sinks to invisible by f405, no console errors).

## Next session, in order

1. **T18h finish**: `node tools/film.mjs compare S12` - open S12-1 (f393/399/405/414): the dome
   must sit centre u ~0.75 at f393, ~0.55 at f399, ~0.30 at f405 (sunk by 404), slide LEFT across
   those frames, and be gone at f414; then `node tools/film.mjs check` (out/check-t18h2.log):
   skyline/forest/trees/stay and every line that passes at start must hold (stay may carry the
   sink miss; forest weakest was 0.77). If a gate fails, adjust only turn/sy/s first (the
   projection tool: `python3 scripts/t18h-fit.py dome <x> <z> <s> <sy>` after refreshing
   out/s12-cams.json with /tmp/cams.js). When gates + sheets hold: tick T18h [x] AND T18b [x]
   (T18b's last open item was the S12 sheet; its gates and the other five sheets were verified in
   s212-s214 - do not redo them).
2. Then **T18c** (shade + sky - colour f49 17.1 vs 17 is its cell: the S02 left glow hedge; the
   shade-floor 0.62 idea UNVERIFIED; spruce snow quarters sit EXACTLY on their floors 0.30/0.26,
   treat any darkening of tree snow as a spruce fail), then **T18g**, **T18e**, **T19-T22**.
3. Re-score the rubric at the next full review (last scored s208).

## Failed / closed levers (do not retry blind)

- A STATIC S12 dome hitting the four u-ranges or being absent at f426/444: geometrically
  impossible with my cameras (decisions s225 proof). Do not re-search (x,z,s,sy) statically.
- Dome at f405+ : the original shows the far row at the RIGHT there and my far-right row matches
  it; any dome up at f405-414 hides a match (f405 colour got worse with the dome up).
- Low 526 camera; widening the contact-spot core; ring discard-in-shader; lumpy lips; wreath sink
  7.5%; stocking toe growth; stocking fillCol #8a2a5e; wreath sprig tint; snow albedo brightening;
  bell metal darkening / bow #120105; snowman knit darkening (s221 list, all in decisions.md).
- s222/s223: pure q-rule pillow rings; wider top-layer pillow jitter; glow snow albedo alone
  without emissive; tufts OFF; shade flat 0.9; pillow width 1.10/0.76.
- s224 (T30): NO new blind levers. The stocking "mean of corner normals" post-step was deliberately
  SKIPPED. The snow/cuff/knit albedos stay pinned (cuff #c9b0b6, knit pair) - do not brighten.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- scripts/pines-replica.py: offline streaks dx/dy replica on stills; use it to bisect tree changes.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, foreground, timeout 320/400, write to
  out/check-*.log. OTHER SESSIONS run checks in /tmp COPIES and commit here: `pgrep -fx "node
  tools/film.mjs check"` first and check /proc/<pid>/cwd; never run two in THIS folder; re-read
  git log AND the task texts after every commit batch. Claude commits tool/task changes BETWEEN
  sessions - always git log first.
- `node tools/film.mjs still fN --samples 4` (the arg needs the f prefix: `still 393` errors);
  `strip S03`; `compare S03 [--zoom rider]`; `object gift|tree|...`; `eval "<js>" --t 2.0` (pass
  long js via "$(cat file.js)"); `--query "noring=1"`.
- S12 camera matrices per frame: scripts/t18h-fit.py reads out/s12-cams.json; refresh it with
  /tmp/cams.js-style eval (loop frames, seek(f/30,{samples:1}), dump camera matrixWorld +
  projectionMatrix). proj = view@P then p@v (order matters; an earlier debug had it wrong).
- Stills write to ./shots/still/ NNNN.jpg (4 digits); reference frames 3 digits under
  reference/frames/; compare sheets to shots/compare/Sxx-N.jpg (regenerated per run - check mtimes).
- Offline gate replicas in scripts/ (alike-replica, colour-delta, colour-probe, touch-probe,
  things-gate + things-boxes, t15n2-*, t15r-map, t28-*, t29-spray, t15t-*, t15o-*, forest-loop,
  t15za-*, t15zb-*, pines-replica, t18h-fit); check-music.mjs; spruce-gate.js; gen-backgrounds.mjs;
  t18b-strip-decor.mjs.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static
  tall decor back into a BG shot. A windowed hill sink reads as ONE stay miss (cap 2, whole film 1).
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
- S12's tree group is STATIC in world (userData.static, no turn): the S12 HILL turns (its own
  per-hill turn track in updateBackground) - keep that split; new S12 world-space scenery goes in
  background.js's S12 branch, not as decor.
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
- check.json conventions: skyline y in 360x640 space (v = y/640); forest masks 18x32 cells of 40px
  over the 720x1280 frame; PIL sky masks (B-R>14) LEAK into shaded white domes - trust check.json
  for gate conventions.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; S12 dome/wall residual was
  T18h - now built (see Current state); my left-wood wall at f405-414 upper left and my dome
  reading taller than the original's at f393 are ACCEPTED residuals (decisions s225).
- T15n2 `colour` was BLOCKED until T18c; the f526 framing residual FIXED at s220; the f126
  board-nose cell is T19.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s224 in decisions.md; s225 = T18h.
- colour f49 (17.1 vs 17) is EXCUSED to T18c (the S02 left glow hedge); do not try to fix it in a
  things task. The three s222 f49 levers (tuft colour softening, S02 hedge decor scale, shade
  floor) were left unapplied; try them inside T18c only.