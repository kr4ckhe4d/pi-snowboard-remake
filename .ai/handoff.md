# Handoff

## Current state (session 223 end)

**T18i is [x] DONE** (Claude's s223 scope: all lines except `touch` and colour f49 pass + the
compare sheets looked right). HEAD after this session's commit; the code itself is UNCHANGED from
2cd7a92/fd7a387 (the s222 tree.js work) - this session was the look pass + ticking only.
Check out/check-s223-b8bdb92.log (run at b8bdb92, the corrected tool): 65 PASS, 2 FAIL =
`touch` (the NEW wide-patch clause: dark patch a tenth of a thing's height below its foot, 26 of
54 miss -> **T30's work, not yours in any tree task**) and `colour` (worst f49 17.1 vs 17 ->
**deferred to T18c**, which changes the S02 shade the failing cell - row 9 col 0, the left glow
hedge - lives in). All seven T18i-owned gates PASS: trees, forest, skyline, pines (2 misses),
streaks (4 misses), stay, spruce.

Look pass done on the final code (sheets opened and read):
- `object tree`: no zigzag roof-tile steps on either bough half; round pillows lie apart on the
  boughs with the needle tufts under/around them; smooth snowy spire; baubles + lights read. The
  close-range differences from the original's close-ups (smaller/sparser pillows, tuft spikes
  poking past the silhouette, darker grey-green fir) are the DOCUMENTED gate-forced state -
  pillow width 1.10x0.76, pure q-rings, tufts-OFF and shade-flat are all closed levers.
- `compare S03 S04 S09 S10`: no zigzag steps anywhere (S04 f96 wall clean), tufts under spaced
  round pillows, **no band across S09** (banks gone; f240/249/258/264/272 = trees on snow with
  hills behind). S03/S09 residuals are framing + row placement (forest/skyline gates pass;
  T19/T06 territory); S04 close-range spikiness is the recipe's tufts at extreme close range.

Gate margins at b8bdb92 (carry forward): colour mean 9.4 PASS / worst f49 17.1 FAIL (cap 17,
excused to T18c); touch FAIL 26/54 wide + board 7/47 (T30); streaks PASS 4 misses; spruce PASS
but quarters 0.70 0.30 0.26 0.21 - q2/q3 sit EXACTLY on their floors 0.30/0.26, ANY darkening of
the tree snow fails it again; pines PASS 2 misses (S01 snow a2 b4, S02 needles a7 b5); soft PASS
10/91 (AT cap); alike PASS bell 14.9 the only miss; things PASS 6 wrong; labels weakest x0.59;
sits 66/66; trees/forest/skyline/stay/map PASS; errors none.

## Next session, in order

1. **T30** (Claude: next after T18i): the presents' second pass. The corrected `touch` gate's
   wide-patch clause fails 26/54 today and T30 owns it: ground spot strength 0.6 with its middle
   AT the thing (not 0.35 h towards the camera), one term reach 0.45 h, no long tail; dark line on
   the snow rings (vertex colours 0.12 inner / 0.42 at 0.16 width / 0.80 at 0.38 / 1 from 0.65,
   blue 1-0.86(1-v)) via a CLONE of the ground material whose colour follows the ground per shot;
   house ring 1.4x high (0.045). Plus the stocking/snowman/bell/house/gift-lid rebuild recipes,
   all in tasks.md T30 (tried together in a copy of 9076319: all 67 pass there). Change ONE
   surface at a time and let a check decide; the alike gate pins wreath/bell albedos.
2. Then T18b (stays [~] until T18h), T18h, **T18c** (S02 shade + sky - this is where colour f49
   gets its fix; the f49 cell is the S02 left hedge, and the shade-floor 0.62 idea is a possible
   spruce-margin lever but UNVERIFIED and the quarters are at their floors), T18g, T18e, T19-T22.
3. Re-score the rubric at the next full review (last scored s208; T18f + T18i were meant to lift
   Things and the trees).

## Failed levers (do not retry blind)

- Low 526 camera; widening the contact-spot core; ring discard-in-shader; lumpy lips; wreath
  sink 7.5%; stocking toe growth; stocking fillCol #8a2a5e; wreath sprig tint; snow albedo
  brightening; bell metal darkening / bow #120105; snowman knit darkening (s221 list, all in
  decisions.md).
- s222: pure q-rule pillow rings (streaks 6 misses); wider top-layer pillow jitter (spruce
  notch); glow snow albedo alone without emissive (vertex shade multiplies; white + 1.5 needed);
  tufts OFF (made f477/f504 streak cells WORSE - they add dy, not dx); shade flat 0.9 (made the
  hedge cells worse); pillow width 1.10/0.76 (no streak benefit).
- s223: NOTHING new - no code changed; the f49 levers (tuft colour softening, S02 hedge decor
  scale, shade floor) were deliberately left unapplied because T18c owns S02 shade and the
  spruce quarters have zero margin. Do not apply them blind either: try them inside T18c.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- scripts/pines-replica.py: offline replica of the streaks dx/dy metric on stills (360x640
  LANCZOS, fir mask, skip boxes from keys.json) - ratios track the gate within ~0.1-0.3; use it
  to bisect tree changes in ~1 min instead of a 2-min check.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, foreground, timeout 320, write to
  out/check-*.log. OTHER SESSIONS run checks in /tmp COPIES and commit here: `pgrep -fx "node
  tools/film.mjs check"` first and check /proc/<pid>/cwd; never run two in THIS folder; re-read
  git log AND the task texts after every commit batch. NOTE s223: Claude commits tool changes
  (b8bdb92 corrected `touch` + added T30) BETWEEN sessions - always git log first.
- `node tools/film.mjs still fN fN --samples 4`; `strip S03`; `compare S03 [--zoom rider]`;
  `object gift|tree|...`; `eval "<js>" --t 2.0` (IIFE; window.__film.objects.<thing>;
  window.__film.rings; window.__dbg = { decorCache, scene, camera, THREE }). `--query "noring=1"`.
- Stills write to ./shots/still/ NNNN.jpg (4 digits); reference frames 3 digits under
  reference/frames/; compare sheets to shots/compare/Sxx-N.jpg (regenerated per run - always
  check mtimes before trusting an old sheet).
- scripts/pick.py: box-relative colour probe, original vs still, needs a fresh still.
- Offline gate replicas in scripts/ (alike-replica, colour-delta, colour-probe, touch-probe,
  things-gate + things-boxes, t15n2-*, t15r-map, t28-*, t29-spray, t15t-*, t15o-*, forest-loop,
  t15za-*, t15zb-*, pines-replica); check-music.mjs; spruce-gate.js; gen-backgrounds.mjs;
  t18b-strip-decor.mjs.
- track()/trackLinear() CLAMP to the first key outside the key range - relevant to any S16 ramp
  edit.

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
  reference/objects/<name>.jpg close-ups; reference/frames/NNN.jpg single frames (the colour
  gate's originals).
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick
  UNLIT frames for albedo probes (f327/f114/f150 are LIT).
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; spruce
  firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are CLOSE-look gate
  loads. The spruce gate's snow quarters are AT their floors (0.30/0.26) with the 0.50/0.97
  shade - treat any darkening of tree snow as a spruce fail; fir()'s snow threshold is relative
  to the tree's own 5th/97th L percentiles; stage background is #dfe3e6.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated pair.
- S12's tree group is STATIC in world (userData.static, no turn): new S12 hill goes in
  background.js's S12 branch as a world-space sphere.
- LIPS/RINGS: keep them out of the measured groups (separate groups); frustumCulled=false and
  receiveShadow=true; ring inner radius from the thing's lowest-quarter footprint at LOAD time;
  the ring shares ground.material (nofill). Ring recipe: width 0.12*(0.6+0.8 w1), height
  0.032*(0.55+0.9 w2), normals flattened to 30% horizontal, distance shrink s=min(1,10/d) about
  the foot, inner edge 0.97 of the outline, uv = world xz/800. Rings exposed as
  window.__film.rings for the sits ring clause. T30 will clone the ground material for the ring
  vertex colours - keep the clone's onBeforeCompile and per-shot colour sync.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time, let a
  check decide.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift
  body).
- Vertex colours multiply into EVERY look's albedo - a "close-look" vertex tweak changes
  glow/dark/lit renders too; compensate per look or choose values all looks tolerate.
- NEW s223: the `touch` gate now has TWO clauses - the board clause (unchanged, 7/47 misses is
  within its 30% cap) and the NEW things wide-patch clause (M at a tenth of the thing's height
  below the foot must stay <= max(10, O+4); 26/54 miss today = T30). Do not "fix" touch by
  touching tree or rider code; it is about the things' foot shade.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; S12 dome/wall residual
  accepted until T18h fits it (measurements in decisions s214).
- T15n2 `colour` was BLOCKED until T18c; the f526 framing residual FIXED at s220; the f126
  board-nose cell is T19.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s222 in decisions.md; s223 = look pass
  only, no code change.
- s222: the T18i task text's claim that its recipe trial was "1 of 67 fails" did NOT reproduce;
  streaks/spruce/colour forced the documented deviations. The recipe's raw numbers (shade
  0.46/0.92, pillows 1.10/0.76, second pillow 10%, pure q rings) are closed as tried.
- s223: colour f49 and touch are EXCUSED from T18i per Claude (f49 -> T18c, touch -> T30).
  T18j is deleted; its points live in T30.