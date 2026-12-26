# Handoff

## Current state (session 220 end)

**T18f is [~] PARTIAL but ALL 67 CHECKS PASS** (out/check-t18f-s220-run4.log, commit b9ed488). This is
the first session where the whole gate set is green. What landed this session, in order:

1. **S16 526 camera solved** (src/shots/s16.js cam pos/look): pos [-0.29, **1.5**, **26.6**],
   look [-0.29, **0.9**, 23.6] (was y1.0 / z26.7 / look y0.6). The lever was camera HEIGHT ~ the
   banner-bottom height: at y1.5 the banner bottom (y1.38 world) sits at the horizon, so the thing row
   lands just below it and the banner fills the top like the original. Banner box now [0,59,720,368]
   vs original [0,51,720,358]. **colour f526 17.1 -> 10.7** (probe), 531 untouched (11.4). Do NOT
   revert to the low camera (the s219 naive keys were the wrong direction).
2. **Wreath sunk + ring**: SINK_SHARE.wreath = **0.09**, NOT the 7.5% the task text says - the wreath
   model's needles sit ~0.07 above the group origin, so 7.5% left the lowest needles ~1% ABOVE the
   snow (sits -1%). 0.09 puts them ~0.8% under. The sink keeps the visible top fixed (enlarge about the
   base, then lower by the same share). The wreath gets its ring automatically (lips loop keys on
   SINK_SHARE).
3. **The snow rings were at the world origin since s218** (a regression Claude caught): the lips loop's
   `lp.position.set(cx*(1-sg), ...)` had lost the thing's own place. Fixed to
   `g.position + g.scale*cx*(1-s)` (and z), with the distance `d` measured to `g.position`, and the ring
   is now exposed as **window.__film.rings = lips** for the new `sits` ring clause (a close thing, box
   height >= 150 px, needs its ring centre within 0.15*k of the thing and crest >= 0.012*k above snow).
   touch/alike/labels pass WITH the rings in place (Claude verified in a copy: no extra darkening needed).

Everything else that passed at s217/s218/s219 still passes (run4 = 0 of 67 fail).

**NOT done (the remainder of T18f - the LOOK batch, all recipes in the T18f task text):**
- Wreath needles as tufts (1900 tufts of 9 one-triangle needles, colours root 0.42 0.50 0.36 / point
  1.55 1.62 1.45, material #32502d both sides), nine pale-gold balls #8d8064 metalness 0.5 roughness 0.22
  IN FRONT (1.12 of tube radius) at the listed degrees/radii, word band 0.075 farther forward with flags
  and letters #1d000a so no needle covers a letter.
- Ribbon bows (gift, bell, wreath): one recipe, a band swept along a smooth curve (40 steps x 8 across),
  width taper W*(0.34+0.66 sin(pi t)^0.7), bulge 0.12, three folds near the knot, mirrored second loop,
  grooved knot ball, V-cut tails. Gift loops stand up (L .225 H .125 W .135 b .78, colour #36041a);
  bell + wreath loops seen from the front (bell L .235 W .20 #1a0207 rough .75; wreath L .135 W .125
  #120105 rough .8).
- Gift: whole cream snowflakes (0.15 of box width) at the five listed face fractions + four on the lid
  (yours are cut off); paper beige-gold (multiply linear by 0.93 1.27 1.16), lid x(0.65 0.75 0.73).
- Measured colours still open: reds to #5a0018 family (snowman scarf/scarf-end/hat + stocking leg),
  letters #55001b, bell bow #3f000b; bauble letters 1.5x high / word 0.9 wide and green linear
  x(0.5 0.8 0.9); bell light parts #bfa289 / middle #7c5442; snowman scarf end ends at 0.35 of body
  height and the five smile dots show; stocking flakes whole/thin/0.01 in front of the wool.
- The six compare sheets (S03 S04 S06 S08 S10 S11) and stills f57/f282/f327 must be LOOKED at beside the
  original for the bow/flake/no-needle-through-a-letter clause (only S10-2 + f57/f282/f327 opened this
  session; the wreath and bell now stand in the snow, the bell bow still reads as puffy rings).

**The gates are the contract and they are ALL GREEN.** The look batch changes albedos/shapes that the
`alike`, `things` and `colour` gates pin (wreath alike is 11.1, one of the 2 allowed misses; bell is the
other). Change ONE surface at a time and let a full check decide; scripts/alike-replica.py,
scripts/things-gate.py, scripts/colour-delta.py, scripts/colour-probe.py give the fast loop.

## Failed levers (do not retry blind)

- Low 526 camera (look y 1.1 -> 22.6; pos y 0.5 + look 1.05 -> 26.9). The right solve is height ~1.5.
- Widening the contact-spot core radius (1.2/1.5 h): soft 21/91, map 18%, colour mean 10.0.
- Ring discard-in-shader at any threshold: look dies at close-ups and colour still failed.
- Lumpy lips of any kind: read as pebbles, failed labels. The smooth ring is the look.
- Wreath sink 7.5%: still floats (needles ~0.07 above the group origin). Use 0.09.
- Stocking toe growth left, stocking fillCol #8a2a5e, wreath sprig tint, snow albedo brightening: all
  reverted in s216/s217.
- Unmasked PIL quadrant means LIE for alike cells: the gate masks by the OUTLINE polygon; use
  scripts/alike-replica.py.

## Next session, in order

1. The look batch, ONE surface at a time, full check after each: wreath needles+balls+band first (it is
   the visible "hedgehog"), then the ribbon bows (gift/bell/wreath), then gift snowflakes+paper, then
   the measured-colour list, stocking flakes, snowman scarf/smile. Watch alike (wreath/bell are the 2
   allowed misses) and things (6 wrong now, cap 12).
2. Then the six compare sheets + stills f57/f282/f327 looked at beside the original; tick T18f only when
   its Done-when fully holds.
3. Then T18i (trees; eight numbered points in tasks.md). T18b stays [~] until T18h; T18h, T18c, T18g,
   T18e, T19-T22 after.

## The rubric (scored s208; re-score at next full review, all must reach >= 4)

- Capybara 3 (muzzle weight, S05 pose, f33 thigh-boot gap -> T19/T18g), Things 3 (T18f look batch),
  Snow and landscape 3 (S12 dome = T18h), Light and colour 3 (T18c), Motion 4, Effects 4, Map 4 (T18e),
  Sound 4.

## Gate margins and baseline facts (carry forward)

- run4 = 0 of 67 fail. colour mean 9.6 / worst f49 17 (at cap). sits PASS 66/66 with rings. touch PASS
  (board 7/47 accepted; things 10/31). alike PASS (bell 15.5 + wreath 11.1 = the 2 allowed). things 6
  wrong (cap 12). place p50 ~1 / p90 2.7. size 97%. soft 9/91. map PASS. labels weakest x0.59.
- ALIKE caps: gift 7.5, snowman 10.5, bauble 12, stocking 8, bell 10.5, wreath 10, beanie 6.5, house 9.5;
  alikeMiss 2.
- scripts/colour-probe.py reads ~0.015 BELOW the gate; scripts/colour-delta.py is the exact replica;
  scripts/touch-probe.py exact things-branch replica; scripts/alike-replica.py byte-exact alike.
- Colour-pick loop: sample the same box-relative region in your still and reference/frames/NNN.jpg with
  PIL (boxes from out/check.json frames[].boxes and keys.json).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~90-120 s, foreground, timeout 320, write to
  out/check-*.log. OTHER SESSIONS run checks in /tmp COPIES and commit here: `pgrep -fx "node tools/film.mjs
  check"` first and check /proc/<pid>/cwd; never run two in THIS folder; re-read git log AND the
  T18f/T18i task texts after every commit batch.
- `node tools/film.mjs still fN fN --samples 4`; `strip S03`; `compare S03 [--zoom rider]`;
  `object gift|...`; `eval "<js>" --t 2.0` (IIFE; window.__film.objects.<thing>; window.__film.rings;
  window.__dbg = { decorCache, scene, camera, THREE }). `--query "noring=1"` hides the lips.
- Stills write to ./shots/still/ NNNN.jpg (4 digits); reference frames 3 digits.
- Offline gate replicas in scripts/ (alike-replica, colour-delta, colour-probe, touch-probe,
  things-gate + things-boxes, t15n2-*, t15r-map, t28-*, t29-spray, t15t-*, t15o-*, forest-loop,
  t15za-*, t15zb-*); check-music.mjs; spruce-gate.js; gen-backgrounds.mjs; t18b-strip-decor.mjs.
- track()/trackLinear() CLAMP to the first key outside the key range - relevant to any S16 ramp edit.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static tall
  decor back into a BG shot.
- bg group build must stay a pure function of time; instance jitter from hash1(i*13+7).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out of it.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material;
  toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be GREEN.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes; scale->0 removes
  a thing from `extra`; trackLinear must span the shot end. A shot's `scale: { name: k }` multiplies
  BASE_SCALE about the base.
- window.__film = { ..., objects, rings: lips, info, stage, ... }; window.__dbg = { decorCache, scene,
  camera, THREE }.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X. S07 TURN budget minimal-turn
  chain; S08 232/234 ground misses.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027,488,496]];
  keys per-frame under keys['N'] (UNPADDED); frames 141/378 have no keys boxes; 526 has only banner2027;
  shot sheets reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg close-ups.
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; `far` variant is the
  distance spec (T18i point 2 says take it out - not done); spruce firTip/quarter/notch pin the CLOSE
  model; fir albedo #8d918a and rims 2.9 are CLOSE-look gate loads.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM saturated pair.
- S12's tree group is STATIC in world (userData.static, no turn): new S12 hill goes in background.js's
  S12 branch as a world-space sphere.
- LIPS/RINGS: keep them out of the measured groups (separate groups); frustumCulled=false and
  receiveShadow=true; ring inner radius from the thing's lowest-quarter footprint at LOAD time; the ring
  shares ground.material (nofill). Ring recipe: width 0.12*(0.6+0.8 w1), height 0.032*(0.55+0.9 w2),
  normals flattened to 30% horizontal, distance shrink s=min(1,10/d) about the foot, inner edge 0.97 of
  the outline, uv = world xz/800.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time, let a check decide.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; S12 dome/wall residual accepted
  until T18h fits it (measurements in decisions s214).
- T15n2 `colour` was BLOCKED until T18c; the f526 framing residual is FIXED this session (s220 camera);
  the f126 board-nose cell is T19.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18 review
  + face fix s208; T18a tree rows s209; s210-s220 in decisions.md.
- The fir distance question is CLOSED by s213 (far variant) - BUT T18i point 2 says take the `far`
  variant out and fix the zigzag winding instead: that REOPENS it under T18i's own gates; do not do it
  before T18f's look batch is done.