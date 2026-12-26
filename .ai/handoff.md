# Handoff

## Current state (session 219 end)

**T18f is [~] PARTIAL.** The smooth snow ring landed and is now gate-verified for touch/alike/soft/
map/labels; ONE gate still fails: `colour`, worst frame 526 at 17.1 vs cap 17 (mean 9.6 PASSES).
Everything else that passed at s217/s218 still passes (out/check-t18f-s219-run3.log = 1 of 67 fail).

What changed this session, in order:

1. **Ring look opened** (shots/still/0057,0096,0192,0198 beside reference/frames): the ring reads
   as one soft bank hugging the contact, not a white collar. Kept.
2. **Full check run1** (out/check-t18f-s219-run1.log): 2 of 67 fail = `touch` (the ring added
   beanie 366/393 to the things misses) and `colour` (f526 17.1). The board's 7 misses are the
   accepted residual (cap 30%).
3. **Diagnosis**: the ring's LIT SLOPED inner band sat over the contact dip and read brighter than
   the ground it covered (touch); at f526 (high map view) the ring whitened cells around the
   things (colour). scripts/touch-probe.py (exact replica of the gate's `under()` things branch,
   matches the gate within 0.3) and scripts/colour-probe.py (replica of the colour metric; my PIL
   LANCZOS downscale reads ~0.015 BELOW the gate's Chrome smoothing) were written for the loop.
4. **Fixes that landed** (src/main.js ring block + src/scene.js contact block):
   - contact spot strength 0.92 -> 1.0 (core radius stays 0.85 h; widening the radius to 1.2/1.5
     broke `soft` 21/91 and `map` and pushed colour mean to 10.0 - do not widen).
   - ring width 0.14 -> 0.12, height 0.040 -> 0.032 (recipe values trimmed).
   - ring normals flattened: after computeVertexNormals, horizontal components * 0.3 then
     normalize (main.js) - the slope no longer catches the low sun on top of the darkening.
   - ring distance shrink: s = min(1, 10 / horizontal camera distance to the foot), applied about
     the foot centre (lp.userData.c = [cx, cz] stored at build; lp.position = c*(1-sx), lp.scale =
     g.scale*s) so map views carry no white collars. At f526 the ring's colour contribution is now
     0.000 (probe reads exactly the no-ring value).
   - a debug query flag `?noring=1` hides the lips (main.js lips loop) - keep it, it proved useful.
   - tried and REMOVED: an aRing attribute + discard-in-shader (let the ground dip show through the
     ring) - it erased the front bank of the lip at close-ups (f57) and still cost colour at 0.65/0.8
     thresholds. Do not rebuild it without fixing the look first.
5. **run3** (out/check-t18f-s219-run3.log): touch PASS (things 7/31 misses, board 7/47 accepted),
   alike PASS (bell 15.1 + wreath 10.3 = the 2 allowed), soft 9/91, map PASS, labels PASS, colour
   FAIL (mean 9.6, worst f526 17.1).

**The colour f526 residual is FRAMING, not the ring.** Measurements: remake banner2027 box at 526
is 720x203 vs the original's 720x307 (y0.66); the remake's thing row sits at y 450-720 while the
original's is 370-430 right under the banner's bottom edge (370); the remake shows a sky gap
between banner and course that the original does not have. keys.json has NO horizon key at 526
(531 = 0.13, 534+ = "above") and NO thing boxes at 526 (only banner2027) - so the 526 camera's
pitch is unconstrained by the horizon gate and its only box constraint is the banner. The original
526 camera geometry implies a LOW (~0.5 m) camera pitched UP ~10 deg (banner covers the sky band,
distant course converges to the horizon just below the banner bottom edge). Two naive keys tried
and REVERTED (s16.js is clean at session end): look[526] y 0.6 -> 1.1 gave 526 = 22.6 (but 528
12.8 / 530 11.5 improved); pos[526] y 1.0 -> 0.5 with look 1.05 gave 26.9. Do not retry those
values; the next lever is a proper solve of the two 526 keys against the banner box (top cut at
y0, bottom edge ~370) with the thing row landing just below it, checking 527-531 interpolation
frames (colour gate reads every 2 frames) and keeping 531 exact (horizon 0.13, box y1.00 there).
f49 = 17.0 is the second worst frame and sits at the cap - it passed all along (T18c's residual).

**NOT done (the remainder of T18f):** the colour f526 fix above; the measured-colour batch in the
T18f task text (reds to #5a0018 family on snowman scarf/scarf-end/hat + stocking leg, letters
#55001b, bell bow #3f000b; gift paper linear x(0.93,1.27,1.16) and lid x(0.65,0.75,0.73) + five
whole cream flakes at box fractions (0.05,0.30)(0.16,0.71)(0.30,0.93)(0.82,0.64)(0.94,0.80) + four
on the lid; stocking flakes whole, thin arms, a third of the leg's width, on the leg 0.2/0.6 down
from the cuff and one on the foot, 0.01 in front of the wool; snowman scarf end ends at 0.35 of
body height and the five smile dots show; bauble letters 1.5x high / word 0.9 wide and green
linear x(0.5,0.8,0.9); bell light parts #bfa289 / middle #7c5442) - gates pin several albedos,
change ONE surface at a time (scripts/alike-replica.py, scripts/things-gate.py,
scripts/colour-delta.py for direction, full check for truth); the six compare sheets S03 S04 S06
S08 S10 S11 not looked at this session.

## Failed levers (do not retry blind)

- Widening the contact-spot core radius (1.2/1.5 h): soft 21/91, map 18%, colour mean 10.0.
- Spot centre 0.35 h -> 0.22 h (dip under the box): beanie 366 fell to 20.7.
- Ring discard-in-shader at any threshold tried (0.5/0.65/0.8): look dies at close-ups and
  colour still failed at 0.65/0.8.
- S16 camera 526 keys: look y 1.1 (22.6), pos y 0.5 + look 1.05 (26.9). See above.
- Lumpy lips of any kind (s217/s218): read as pebbles, failed labels.
- Stocking toe growth left (s217), stocking fillCol #8a2a5e (s217), wreath sprig tint (s217),
  snow albedo brightening (s216): all reverted, all logged in s216/s217 handoffs.
- Unmasked PIL quadrant means LIE for alike cells: the gate masks cells by the OUTLINE polygon.
  Use scripts/alike-replica.py.

## Next session, in order

1. The colour f526 fix: solve the two 526 camera keys (pos/look) so banner2027 reads ~720x307
   with its top cut at y0 and its bottom edge ~370, thing row just below; probe with
   scripts/colour-probe.py (remember: gate reads ~0.015 HIGHER than the probe - target probe
   <= 17.03); render f526 f528 f530 f531 and keep 531's numbers (horizon 0.13, box 720x173).
   If the solve stalls after ~3 attempts, consider instead shaving 0.06 elsewhere in f526's cells
   (top cells were banner-red-vs-sky at y120-360) or accept and document for T18c - but the loop
   rule forbids leaving a new fail, so keep the pressure on this one frame.
2. Then the measured-colour batch, one surface at a time; stocking flake placement last.
3. Then the six compare sheets + tick T18f only when its Done-when fully holds.
4. Then T18i (trees - the outside recipe is in tasks.md, eight numbered points). T18b stays [~]
   until T18h; T18h, T18c, T18g, T18e, T19-T22 after.

## The rubric (scored s208; re-score at next full review, all must reach >= 4)

- Capybara 3 (muzzle weight, S05 pose, f33 thigh-boot gap -> T19/T18g), Things 3 (T18f/T18d),
  Snow and landscape 3 (S12 dome = T18h), Light and colour 3 (T18c), Motion 4, Effects 4,
  Map 4 (T18e), Sound 4.

## Gate margins and baseline facts (carry forward)

- s219 run3 = 1 of 67 fail: colour (mean 9.6 PASS, worst 526 17.1; second worst 49 at 17.0 at
  cap; 126 16.4; 0 16.4). touch PASS (board 7/47 = accepted residual; things 7/31: stocking 222?
  NO - 222 now 42.2 PASS, 231 likely too; bell 272 30.3 PASS; remaining misses are wreath 450/464
  + a few bell frames). alike PASS (bell 15.1, wreath 10.3 = cap 2). soft 9/91. map PASS.
  trees/pines/forest/skyline/stay/streaks/spruce/black/behind/soft/spray/shade/sits/labels/place/
  size/front as in s217 run3.
- ALIKE caps: gift 7.5, snowman 10.5, bauble 12, stocking 8, bell 10.5, wreath 10, beanie 6.5,
  house 9.5; alikeMiss 2. Metric: median over gated frames of per-frame d = mean over OUTLINE
  polygon cells of symmetric NN (R=2) Lab distance.
- scripts/colour-delta.py: exact PIL replica of the colour gate (verified 17.7 = gate's f126).
  scripts/colour-probe.py: 9x16 cell replica of window.cmp (LANCZOS; reads ~0.015 below the gate).
  scripts/touch-probe.py: exact replica of under() things branch.
- Colour-pick loop for cells: sample the same box-relative region in your still and
  reference/frames/NNN.jpg with PIL (boxes from out/check.json frames[].boxes and keys.json).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~90-120 s, foreground, timeout 320, write to
  out/check-*.log; `pgrep -fx "node tools/film.mjs check"` first - other sessions run checks in
  /tmp COPIES and COMMIT HERE; never run two checks in THIS folder; re-read git log AND the
  T18f/T18i task texts after every commit batch.
- `node tools/film.mjs still fN fN --samples 4` (8/16 for looks); `strip S03`;
  `compare S03 [--zoom rider]`; `object tree|gift|...`; `eval "<js>" --t 2.0` (IIFE form;
  window.__dbg = { decorCache, scene, camera, THREE }; window.__film.objects.<thing>;
  window.__contact = contact uniforms). `--query "noring=1"` hides the lips.
- Stills write to ./shots/still/ NNNN.jpg (4 digits); reference frames are 3 digits.
- Offline gate replicas: scripts/alike-replica.py, scripts/colour-delta.py, scripts/colour-probe.py,
  scripts/touch-probe.py, scripts/things-gate.py + things-boxes.mjs, t15n2-*.py, t15r-map.py,
  t28-*.py, t29-spray.py, t15t-*.py, t15o-*.py, forest-loop.py, t15za-*.py, t15zb-*.py;
  scripts/check-music.mjs; scripts/spruce-gate.js; scripts/gen-backgrounds.mjs,
  scripts/t18b-strip-decor.mjs. out/check.json holds per-frame colour/worst/boxes/shade maps.
- track()/trackLinear() CLAMP to the first key outside the key range (scale tracks at 526 read
  their 534 values) - relevant to any S16 ramp edit.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of all tracked tall meshes: NEVER put
  static tall decor back into a BG shot.
- bg group build must stay a pure function of time: camY from mod.cam.pos(shotFrom)[1]; instance
  jitter from hash1(i*13+7).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out
  of the tag's projected box. Under brighter surroundings a DARK band reads as "dark lettering".
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material.
  toneMapped:false decal materials flood their cells with their own hue at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN (G-R ~ +16) to read as fir.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json
  STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes;
  scale->0 removes a thing from `extra`; trackLinear must span the shot end. A shot's
  `scale: { name: k }` multiplies BASE_SCALE about the base (sink and lips follow automatically).
- window.__dbg = { decorCache, scene, camera, THREE }; window.__film.objects.<thing> world group.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; grazing cameras:
  vertical world motion ~240px/m. S07 TURN budget minimal-turn chain; S08 232/234 ground misses.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames are 720x1280 PORTRAIT; `absent` =
  [[banner2027,488,496]]; keys per-frame data under keys['N'] (UNPADDED strings); frames 141/378
  have no keys boxes; 526 has only banner2027 (no horizon key, no thing boxes); shot sheets
  reference/shots/Sxx.jpg (S10/S12/S15/S17 come as a/b); reference/objects/<name>.jpg close-ups.
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; the `far` variant
  is the distance spec (T18i point 2 says take it out - not done); spruce firTip/quarter/notch
  still pin the CLOSE model; `streaks` kept at bay by the 0.34-out/0.94-up normals + reversed
  roofP/curtain windings; fir albedo #8d918a and rims 2.9 are CLOSE-look gate loads.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; raised S08/S10 sun not retryable without a label-safe fix. THE CUFF ALBEDO IS
  PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated-yellow pair.
- Two other sessions may run film.mjs against copies AND commit here: verify logs with ps/git
  before trusting; regenerate compare sheets yourself before judging.
- S12's tree group is STATIC in world (userData.static, no turn): any new S12 hill goes in
  background.js's S12 branch as a world-space sphere - do not hang it on the camera.
- LIPS/RINGS: keep them out of the measured groups (separate groups); frustumCulled=false and
  receiveShadow=true; the ring's inner radius comes from the thing's lowest-quarter footprint at
  LOAD time; the ring mesh shares ground.material (nofill) - do not give it its own material.
  FINAL ring recipe (s219): width 0.12*(0.6+0.8 w1), height 0.032*(0.55+0.9 w2), normals flattened
  to 30% horizontal, distance shrink s=min(1,10/d) about the foot (lp.userData.c), inner edge 0.97
  of the outline, uv = world xz/800, winding (a,b,c)/(c,b,d) with a=(i,j) inner.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time and let a
  check decide.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; S12 dome/wall residual
  accepted until T18h fits it (measurements in decisions s214).
- T15n2 `colour` was BLOCKED until T18c; the f526 framing residual is documented in decisions s219
  with the two failed camera keys; the f126 board-nose cell is T19.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s219 in decisions.md.
- The fir distance question is CLOSED by s213 (far variant) - BUT T18i point 2 says take the `far`
  variant out and fix the zigzag winding instead: that REOPENS it under T18i's own gates; do not
  do it before T18f is done.