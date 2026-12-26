# Handoff

## Current state (session 230 end)

**T18g is [~] PARTIAL.** All of the task's numbers are implemented in `src/models/capybara.js`
(units: head-local, 0 0 = head middle, head box 0.404 wide; boot INNER y units are * BOOT_SCALE 0.632):
- Hood opens like an EGG: `EGG` table + `eggW(y)`; the rim is a closed centripetal TubeGeometry
  (radius 0.016, 96 segs) along the egg pushed 0.010 outward, z on the hood sphere
  (`-0.03 + 0.1715*sqrt(max(0.02,q)) + 0.006`) PLUS an under-chin push `0.55*max(0,-y-0.06)`.
- Face sphere silhouette shaped to `eggW(y-0.005)*0.99` per-vertex x-scale (k capped 2.2), mesh scale
  (1,1,0.85) at (0,-0.005,0.055); brow vertex-colour ramp unchanged.
- Ears r 0.030 at (±0.117, 0.146, -0.03) #5a352e; hollow r 0.016.
- Muzzle: sphere scale (0.842, 0.947, 0.6) at (0, -0.068, 0.15), albedo #523430; engraved T =
  rbox grooves bar (0,-0.024,0.033,0.0075) + stem (0,-0.0715,0.0085,0.040) in head-local (hx=x*0.842,
  hy=y*0.947-0.068), carve shell same transform, albedo #3f2526.
- Goggles: outline = the task's right half mirrored (`GOR`), rim tube r 0.0032 at surfZ+0.016
  (surfZ's old torus "ring" bulge REMOVED); lens MeshBasicMaterial C.lens #a9b4e4 opacity 0.2.
- Jacket furniture = flat strips lying on the lathe: `furn` Group (reparented with the torso),
  `strip(pts,w,off,m)` ribbon following `surf(x,y)`; main zip tape 0.0166 y 0.196-0.440 (#20222e) +
  silver teeth every 0.0072 + seams 0.0065 at ±0.0165; puller 0.0125x0.026 with dark slot at
  (0,0.405); cords 0.0085 wide (0.040,0.447)->(0.047,0.366) SUBDIVIDED into 10 points (a 2-point
  strip cuts the chord and sinks - only the ends showed); pockets (0.083,0.305)->(0.144,0.236)
  0.0098 + teeth + puller.
- Boots: two curved strap bands per instep = open CylinderGeometry sectors (r 0.082, height 0.10,
  rotation.z=PI/2 so the axis is the shoe width, theta pairs [0.15,0.75] and [0.87,1.47]) at the
  instep centre (0,0.088,-0.005), each with a dark buckle box (0.031,0.012,0.024) at
  rotation.x = PI/2-thm, radius 0.086. (The old torus rings were sunk inside the shoe.)
- Hem closed: `hemCap` squashed sphere (0.168, scale (1,0.16,0.92)) at y 0.194 - KEEPS IT SMALL:
  a deeper cap occluded boots/trousers (feet gate).
- Knee pads: oval 0.105x0.113 (sphere 0.055 scale (0.955,1.027,0.5)) + FIVE level ribs (capsules
  at z 0.026, offsets -0.032..0.032).
- Leg widening in `bridgeLegs` capped at 1.12 (`1 + 0.7*(0.45-sy)`, was 1.3/1.2) in BOTH branches -
  1.3 poked the folded trouser past the jacket side over the boots (feet gate).

**Check out/check-t18g-r2.log: 66/67 PASS. ONLY `joined` fails**: 7 of 259 frames (cap 5):
S07 4 from 194 to 204 (0.54 at 194), S10 3 from 316 to 354 (0.57 at 348) - the deep-crouch
head/jacket junction reads ~0.54-0.57 head half-widths wide. r1 (before the hemCap/sxz fixes) had
joined 9 + feet 12. The under-chin rim push did NOT close joined (194 still 0.54).

JOINED probe meaning (tools/film.mjs line ~333): head meshes inked RED, body meshes (jacket/neck
tube/collar/furniture) BLUE, everything else hidden; scans the line head-middle -> hem from 0.25L
to 0.85L, thin = min over s of (vertical red+blue run)/hw where hw = head HALF-width px
(build()[4]). The old fat hood torus (r 0.16, tube 0.026 at z 0.075) added red ink all round the
opening incl. the chin; the thin egg rim + raised muzzle left the chin zone narrow in folded poses.

The six Done-when stills were looked at only at samples 4/8: zip ladder + puller, continuous cords,
pocket zips with pullers, boot straps + buckles, closed hem, egg hood, thin goggle rim all read clean.
NOT yet looked at large at --samples 48 (a Done-when item).

## Next session, in order

1. **Finish T18g**: (a) locate the thin s: replicate the JOINED probe for f194 (copy its logic into
   an eval or a small script: swap head->red/body->blue ink, layers.mask 0 for the rest, drawImage
   the canvas, scan both sides of the head-hem line, print the thin profile per s AND the pixel
   columns - so you see whether head or body ink is missing where it is thin). (b) widen that
   junction within the look: candidates = neck-tube upper ring (updateNeckTube: the ring on the hood
   ball, radius from sqrt(0.175^2-dy^2)) a touch wider/lower, or a small jaw/scarf wedge mesh added
   to the head group under the muzzle; re-run `node tools/film.mjs check` (foreground, timeout 300,
   log to out/check-t18g-r3.log) until joined <= 5 misses with nothing else regressing. (c) look at
   f39 f47 f126 f222 f345 f504 at --samples 48 large; fix any dirty furniture. (d) tick T18g,
   rewrite handoff, commit.
2. Then **T18e** (closing map trail + left tree column, ~line 2724 of tasks.md), **T19-T21** reviews,
   **T22** final (goal_complete only when every acceptance check passes in that session).
3. Optional polish from s229: per-shot shade colour for the S01/S05 b misses; the S02 disc place.

## Failed / closed levers (do not retry blind)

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
  out/check-*.log (latest: out/check-t18g-r2.log, 66/67 - joined is the only fail). OTHER SESSIONS
  run checks in /tmp COPIES and commit here: `pgrep -fx "node tools/film.mjs check"` first and check
  /proc/<pid>/cwd; never run two in THIS folder; re-read git log AND the task texts after every
  commit batch.
- `CLOTH=1 node tools/film.mjs check` prints the board line/left/side numbers and the things' line.
- `node tools/film.mjs still fN --samples 4` (arg needs the f prefix; writes shots/still/NNNN.jpg
  4 digits); `strip S03`; `compare S03 [--zoom rider]`; `object gift|tree|...`;
  `eval "<js>" --t 2.0` (eval argument must be ONE expression - wrap multi-statement js in
  `(() => { ... })()`).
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
  the warm glow lobe sits below d.y 0.3 and never lifts the top.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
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
- The `touch` gate has TWO clauses - the board clause (thin line: line 1-3% / left 7-10% / side 4-10%)
  and the things wide-patch clause. Do not "fix" touch by touching tree or rider code.
- check.json conventions: skyline y in 360x640 space (v = y/640); forest masks 18x32 cells of 40px
  over 720x1280; PIL sky masks (B-R>14) LEAK into shaded white domes - trust check.json for gate
  conventions. The shade gate's per-shot b is the mean b* of the darkest tenth CELLS - it mixes the
  shade colour, the contact-shade colours and tree bands, so one global colour cannot fit all shots.
- colour gate: worst frame is f0 (16.4, limit 17); do not "clean up" S02 snow brightness.
- T18g specifics: the JOINED probe inks head RED / body BLUE and measures the union run between head
  middle and hem; head-set includes hood, rim tube, face, muzzle, carve shell, eyes, ears, tuft, cups,
  rings, goggle rim, stubs, lens. `furn` must stay in the torso-reparent list (it replaced
  zip/pull/cordMeshes/pocketMeshes there). strip() z = surf(q)+off; the lathe is 24-segment faceted -
  keep ribbon offsets >= 0.003.
- Skin gate SPOTS are offsets from the T anchor in head-box fractions: hood [0.04,-0.53], face behind
  lens [0.04,-0.27], cheek [-0.2,0], muzzle [-0.09,0.1], T [0,0.13] - keep those surfaces where they
  are after any head reshape.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals ACCEPTED
  (decisions s225). The dome is DONE and verified - do not reopen it.
- T15n2 `colour` blocked on f49 for sessions 158-228; T31 fixed it, T18c's shade kept it fixed
  (r4: mean 9.4, worst f0 16.4; r2 of T18g unchanged). Do not re-prove the old f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget (65 of 359, cap 71). Do not chase.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; T18a tree rows s209; s210-s229 in decisions.md; s230 = T18g partial (now).