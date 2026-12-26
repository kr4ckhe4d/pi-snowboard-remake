# Handoff

## Current state (session 228 end)

**T31 is [x] DONE (this session's task).** The board's contact shade is no longer a dark 0.92x0.40 mat
but a thin soft line right at the board's lower edge, built from the board's own stadium outline.
Fresh full check `out/check-t31-run1.log`: **ALL 67 PASS** (was 66/67). `touch` passes with room
(5 of 67 beside-board misses, cap 13); `soft`, `shade`, `ground` pass. Stills f9 f31 f84 f249 f327
f425 f492 looked at large round the board beside the original: thin soft line at the lower edge, no
dark patch beside or behind. Commit pending at session end.

- **SIDE EFFECT that matters:** removing the mat also fixed the `colour` gate - f49 fell 17.1 -> **17**
  (limit 17, ZERO margin; mean 9.1 <= 10). The old mat had been darkening f49's foreground snow. So
  `colour` PASSES now, but at zero margin: any later change that darkens S02's snow can push f49 back
  over. Do not "clean up" S02 snow brightness casually.
- The board line lives in `src/scene.js` (ground shader, uniforms `uBoardTL`/`uBoardTH`/`uBoardCam`,
  fed from `contact.boardTL/TH/Cam`) and `src/main.js` (five post-trick underside world points:
  middle, +-0.24 along (local X), +-0.11 across (local Z), all at local y 0.015; outline centre/axes/
  half-length/half-width, edge heights h0/slopes/tip-start, camera reach). **The board's local length
  axis is X, width is Z** - do not swap them or the outline turns sideways. Strength
  `0.90 e^-d e^(-lift/0.06) * fade`; the things' foot spots (`ct`) are untouched.
- T18 (parent) stays [~] until T18c/T18g/T18e land. T15n2 (~line 1761) was BLOCKED on `colour`; colour
  now passes, so T15n2 is technically unblocked, but it is large and overlaps T18c - see Next.

## Next session, in order

1. **T18c Shade and sky** is still the substantive next task (its gates colour/backdrop/soft/shade now
   PASS, so what remains is the shade SHAPE and the SKY HORIZON and the five compare sheets). Task
   text at ~line 2699: shade too PURPLE (a 5-10 instead of 2-4); take red out of the shade colour
   (tried `uShadeCol` (0.345,0.46,0.69) vs (0.36,0.41,0.66)); shade is ONE to THREE very large soft
   areas per shot (S12/S13/f211/f325 lower left, S09 level bands, S01 left+lower half, S10/S11/S14/S15
   nearly plain); at most 4 ellipses per shot, none smaller than 0.36 of camera distance, radii 2.6
   sigma, overlapping melt (1 - product of (1 - s f)) in solver AND shader (scripts/solve-shade.mjs has
   the copy); S02 shade too LIGHT/grey, S05 too dark; sky horizon warm cream in S04/S10/S03 but not
   S08/S13 (set the horizon colour too); S02 sun = small white disc right of him. Done when: check
   passes colour/backdrop/soft/shade and `compare S01 S05 S09 S12 S13` looked at. NOTE: colour now
   passes at zero margin (f49=17) thanks to T31 - do NOT regress S02 snow while re-fitting shade.
   The three s222 f49 levers (tuft colour softening, S02 hedge decor scale, shade floor 0.62) are
   UNAPPLIED; f49 is now at 17 so they are NOT needed unless a shade re-fit pushes f49 over.
2. Then **T18g** (rider close-ups, ~line 2684 - earlier in file order than T18c), **T18e** (closing
   map trail + left tree column), **T19-T22** reviews, **T22** final (goal_complete only when every
   acceptance check passes in that session).
3. The mechanical loop pick is the first `[~]` (T15n2, now unblocked) else first `[ ]` (T18g). If you
   judge T15n2 too big/overlapping, do T18c and log the choice in decisions.md.
4. Re-score the rubric at the next full review (last scored s208).

## Failed / closed levers (do not retry blind)

- A STATIC S12 dome (decisions s225); the camera-hung turn track IS the answer (T18b/h verified).
- Dome at f405+; the stay miss the sink reads (1, cap 2) is ACCEPTED.
- Low 526 camera; widening contact-spot core; ring discard-in-shader; lumpy lips; wreath sink 7.5%;
  stocking toe growth; stocking fillCol #8a2a5e; wreath sprig tint; snow albedo brightening; bell metal
  darkening / bow #120105; snowman knit darkening (s221/s224 lists).
- s222/s223: pure q-rule pillow rings; wider top-layer pillow jitter; glow snow albedo alone without
  emissive; tufts OFF; shade flat 0.9; pillow width 1.10/0.76.
- s224 (T30): NO new blind levers; stocking "mean of corner normals" post-step SKIPPED; snow/cuff/knit
  albedos pinned (cuff #c9b0b6) - do not brighten.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- **NEW (s228): the old board contact RECTANGLE is closed** - do not reintroduce a filled rectangle;
  the line must stay the stadium outline with the camera-facing reach.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, foreground, timeout 400, write to out/check-*.log
  (latest: out/check-t31-run1.log, 67/67 - the T31 tick basis). OTHER SESSIONS run checks in /tmp
  COPIES and commit here: `pgrep -fx "node tools/film.mjs check"` first and check /proc/<pid>/cwd;
  never run two in THIS folder; re-read git log AND the task texts after every commit batch.
  Claude commits tool/task changes BETWEEN sessions - always git log first (s228: Claude added T31 +
  the corrected `touch` in 919e64e mid-session).
- `CLOTH=1 node tools/film.mjs check` prints the board line/left/side numbers ("board f line o/m
  left O/M side so/sm") and the things' line/left.
- `node tools/film.mjs still fN --samples 4` (arg needs the f prefix); `strip S03`; `compare S03
  [--zoom rider]`; `object gift|tree|...`; `eval "<js>" --t 2.0`.
- **eval gotcha: the eval argument must be ONE expression** - wrap multi-statement js in
  `(() => { ... })()`.
- Still writes ./shots/still/NNNN.jpg (4 digits); reference frames 3 digits reference/frames/NNN.jpg;
  compare sheets shots/compare/Sxx-N.jpg (check mtimes).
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
  multiplies BASE_SCALE about the base.
- window.__film = { ..., objects, rings: lips, info, stage, ... }; window.__dbg = { decorCache, scene,
  camera, THREE }.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46 (S15 lesson).
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X. S07 TURN budget minimal-turn
  chain; S08 232/234 ground misses.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027,488,496]];
  keys per-frame under keys['N'] (UNPADDED); frames 141/378 have no keys boxes; 526 only banner2027;
  shot sheets reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg;
  reference/frames/NNN.jpg.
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
- The `touch` gate has TWO clauses - the board clause (NOW the thin line: line 1-3% / left 7-10% /
  side 4-10%) and the things wide-patch clause. Do not "fix" touch by touching tree or rider code.
- check.json conventions: skyline y in 360x640 space (v = y/640); forest masks 18x32 cells of 40px over
  720x1280; PIL sky masks (B-R>14) LEAK into shaded white domes - trust check.json for gate conventions.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals ACCEPTED
  (decisions s225). The dome is DONE and verified - do not reopen it.
- T15n2 `colour` was BLOCKED on f49; f49 now PASSES (T31, at zero margin). The f526 framing residual
  was FIXED s220; the f126 board-nose cell is T19.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; T18a tree rows s209; s210-s224 in decisions.md; s225 T18h build; s226 T18h
  verify; s227 T18b tick; s228 = T31 (this session).