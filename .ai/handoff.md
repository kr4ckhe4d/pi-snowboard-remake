# Handoff

## Current state (session 218 end)

**T18f is [~] PARTIAL, committed (e16fd0c).** Three things landed this session, in order:

1. **Stocking alike levers (5bf8d90, replica-verified).** The alike left-column error (x0-25%) was
   the white FLAKE, not albedo: the foot flake patch sat on the TOE TIP at every gated frame
   (white flood, pink-mauve vs the original's deep crimson) and the flake arms were 3.6x too dense
   (24.8% white coverage in the foot zone vs the original's 6.9%). Fixed in src/models/stocking.js
   (foot patch phi centre PI/4 -> 1.16 rad so it lands at the foot-mass centre, box x ~26-45%; leg
   flakes x -0.02/-0.04) and src/models/canvas.js (drawSnowflake gained an `lw` param; stocking
   passes 3.2). Replica median 8.50 -> 7.60 vs cap 8.
2. **scripts/alike-replica.py** (new): byte-exact PIL replica of window.alike for one thing
   (validated: f198 d 8.50 with run3's exact hexes #993e59/#972560, #98576d/#842456). usage:
   `python3 scripts/alike-replica.py stocking 192 198 212 222 231 239 240` - stills from
   shots/still/NNNN.jpg (render them at --samples 4 = the gate's check sample count), remake boxes
   from out/check.json, originals from reference/keys.json + reference/frames/NNN.jpg. The 7 gated
   stocking frames are 192 198 212 222 231 239 240; the gate's score = MEDIAN of per-frame d.
3. **The smooth snow ring (e16fd0c, NOT gate-verified yet).** The outside recipe in tasks.md T18f
   (eb64b91 rewrote the task text - READ IT FIRST): one closed ring per thing in main.js's `lips`
   block, drawn with `ground.material` (per-shot snow tint + shader world-anchored grain come free),
   96 steps round x 8 out, inner edge 0.97 of the foot outline (ellipse of the measured half
   widths; superellipse exponent 9 for gift/house), width 0.14*(0.6+0.8 w1), height
   0.040*(0.55+0.9 w2) at the thing falling as smoothstep, w1/w2 = sums of 3/7/13-bump sines
   (weights .4/.35/.25), static uv = world xz/800 (matches CircleGeometry(400) mapping for the map
   repeat 9 and normalMap repeat 70), winding (a,b,c)/(c,b,d) with a=(i,j) inner so faces are up.
   Replica median 7.43 (ring) vs 7.45 (my patchy lumps) vs 7.60 (old eggs). The lumps were rejected
   by the outside note ("white pebbles") AND by the labels gate (below).

**NOT verified / NOT done (the whole remainder of T18f):**
- NO full check since the ring. The last full check (out/check-t18f-s218-run1.log, lumpy-lip code)
  was 1 of 67 fail = `labels`: beanie x0.49/0.45 vs the x0.5 floor at f384/392 (run3's weakest was
  x0.54). Hypothesis: the lumps whitened the beanie's brim crop (pale-gold letters on a white rim,
  inherently low contrast); the smooth ring in ground material may cure it - VERIFY FIRST.
- The ring's LOOK not opened yet: stills at --samples 4 are in shots/still/0057.jpg, 0096.jpg,
  0192.jpg, 0198.jpg (rendered with the ring). Open them (and reference/frames/057.jpg, 096.jpg)
  before trusting it.
- The measured-colour batch in the new T18f text NOT started (reds to #5a0018 family on snowman
  scarf/scarf-end/hat + stocking leg, letters #55001b, bell bow #3f000b; gift paper linear
  x(0.93,1.27,1.16) and lid x(0.65,0.75,0.73) + five whole cream flakes at box fractions
  (0.05,0.30)(0.16,0.71)(0.30,0.93)(0.82,0.64)(0.94,0.80) + four on the lid; stocking flakes whole,
  thin arms, a third of the leg's width, on the leg 0.2/0.6 down from the cuff and one on the foot,
  0.01 in front of the wool; snowman scarf end ends at 0.35 of body height and the five smile dots
  show; bauble letters 1.5x high / word 0.9 wide and green linear x(0.5,0.8,0.9); bell light parts
  #bfa289 / middle #7c5442). Gates pin several of these albedos (cuff #c9b0b6, knit fillCol
  #8a3a56, etc.) - change ONE surface at a time and let a check decide; things/labels/alike have
  offline replicas or fast probes for direction (scripts/things-gate.py, scripts/colour-delta.py).
- The Done-when compare sheets S03 S04 S06 S08 S10 S11 not looked at this session (nothing hovers,
  each thing has its ring of snow).

## Failed levers (do not retry blind)

- Lumpy lips of any kind: discrete eggs (s217 state) read as pebbles AND failed labels with the
  continuous variant (run1: beanie x0.49/0.45); the smooth ground-material ring is the recipe.
- Stocking toe growth left (s217), stocking fillCol #8a2a5e (s217), wreath sprig tint (s217),
  snow albedo brightening (s216): all reverted, all logged in s216/s217 handoffs.
- Unmasked PIL quadrant means LIE for alike cells: the gate masks cells by the OUTLINE polygon
  (background excluded) - that is why the gate's original cell #972560 differs from an unmasked
  #ad5f88. Use scripts/alike-replica.py, not ad-hoc crops.

## Next session, in order

1. Open the four ring stills (shots/still/0057, 0096, 0192, 0198) beside reference/frames/057,
   096, 192: does the ring read as one soft bank hugging the contact (original) and not as a
   white collar? If too tall/visible, drop the height factor 0.040 to ~0.032 first.
2. Full check (`node tools/film.mjs check > out/check-t18f-s219-run1.log 2>&1`). Expectations:
   alike PASSes with stocking ~7.4 (misses = bell 15.6 + wreath 10.3 = cap 2), labels maybe cured;
   everything that passed at s217 run3 must still pass.
3. Then the measured-colour batch, one surface at a time (replica/things-gate/colour-delta for
   direction, full check for truth). Stocking flake placement last (y 0.44/0.24-ish, z 0.180/0.172
   = 0.01 in front of the wool; keep the thin arms).
4. Then the six compare sheets + tick T18f only when its Done-when fully holds.
5. Then T18i (trees - the outside recipe is in tasks.md, eight numbered points; the tool limits
   streakMiss 5 and firQuarter were widened for it by eb64b91). T18b stays [~] until T18h; T18h,
   T18c, T18g, T18e, T19-T22 after.

## The rubric (scored s208; re-score at next full review, all must reach >= 4)

- Capybara 3 (muzzle weight, S05 pose, f33 thigh-boot gap -> T19/T18g), Things 3 (T18f/T18d),
  Snow and landscape 3 (S12 dome = T18h), Light and colour 3 (T18c), Motion 4, Effects 4,
  Map 4 (T18e), Sound 4.

## Gate margins and baseline facts (carry forward)

- s217 run3 (out/check-t18f-s217-run3.log) = last ALL-PASS-but-alike baseline: 1 of 67 fail =
  alike (stocking 8.5, bell 15.6, wreath 10.3, cap 2). colour PASS 9.5 mean / worst f49 17 AT cap.
  things PASS 8 wrong (cap 12): snowman too little #a37888 8/18; bauble not-in-original #a1aa6a 19;
  stocking too little #883a59 9/26; bell too little #8e7564 13/38 + not-in-original #891f30 24,
  #a35c57 21; wreath too little #781634 7/19 + extra #3f531e 27.
- trees gate: cap 2; 1 miss (S01 accepted, do NOT chase). pines: cap 4; 1 miss (S01). forest:
  0 misses, weakest 0.76 (cap 3). skyline: PASS all 14 (S12 gated only at f393, cap 7%).
  stay/streaks/spruce/black/behind(1/62 S12 banner2026 f399 9% accepted)/soft 6/91/shade 2/14/
  168-169 spray accepted. behind 1/62 accepted. streakMiss is now 5 and firQuarter widened (eb64b91).
- Music: scripts/check-music.mjs 9/9. Air moments: frames 167-184, 346-361, 503-516.
- ALIKE caps: gift 7.5, snowman 10.5, bauble 12, stocking 8, bell 10.5, wreath 10, beanie 6.5,
  house 9.5; alikeMiss 2. Metric: median over gated frames of per-frame d = mean over OUTLINE
  polygon cells of symmetric NN (R=2) Lab distance; original cut at the KEYS box, remake at its
  own box; worst list = two worst 25%-quadrants of the MEDIAN frame (masked means!).
- scripts/colour-delta.py: exact PIL replica of the colour gate (verified 17.7 = gate's f126).
- Colour-pick loop for cells: sample the same box-relative region in your still and
  reference/frames/NNN.jpg with PIL (boxes from out/check.json frames[].boxes and keys.json).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~90-120 s, foreground, timeout 320, write to
  out/check-*.log; `pgrep -fx "node tools/film.mjs check"` first - other sessions run checks in
  /tmp COPIES and COMMIT HERE (s218 saw eb64b91 land mid-session); never run two checks in THIS
  folder; re-read git log AND the T18f/T18i task texts after every commit batch.
- `node tools/film.mjs still fN fN --samples 4` (8/16 for looks); `strip S03`;
  `compare S03 [--zoom rider]`; `object tree|gift|...`; `eval "<js>" --t 2.0` (IIFE form;
  window.__dbg = { decorCache, scene, camera, THREE }; window.__film.objects.<thing>).
  Stills write to ./shots/still/ NNNN.jpg (4 digits); reference frames are 3 digits.
- Offline gate replicas: scripts/alike-replica.py (NEW), scripts/colour-delta.py,
  scripts/things-gate.py + things-boxes.mjs, t15n2-*.py, t15r-map.py, t28-*.py, t29-spray.py,
  t15t-*.py, t15o-*.py, forest-loop.py, t15za-*.py, t15zb-*.py; scripts/check-music.mjs;
  scripts/spruce-gate.js; scripts/gen-backgrounds.mjs, scripts/t18b-strip-decor.mjs.
  out/check.json holds per-frame skyline/forest/shade maps and boxes - read them before guessing.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of all tracked tall meshes: NEVER put
  static tall decor back into a BG shot.
- bg group build must stay a pure function of time: camY from mod.cam.pos(shotFrom)[1]; instance
  jitter from hash1(i*13+7).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out
  of the tag's projected box (the beanie's brim letters sit low - anything white at the beanie's
  foot enters that crop). Under brighter surroundings a DARK band reads as "dark lettering".
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material.
  toneMapped:false decal materials flood their cells with their own hue at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN (G-R ~ +16) to read as fir.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json
  STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes;
  scale->0 removes a thing from `extra`; trackLinear must span the shot end (s10 bell scale ends
  [360, 1.412]). A shot's `scale: { name: k }` multiplies BASE_SCALE about the base (sink and lips
  follow automatically) - used for the S05 snowman.
- window.__dbg = { decorCache, scene, camera, THREE }; window.__film.objects.<thing> world group.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; grazing cameras:
  vertical world motion ~240px/m. S07 TURN budget minimal-turn chain; S08 232/234 ground misses.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames are 720x1280 PORTRAIT; `absent` =
  [[banner2027,488,496]]; reference/frames NNN.jpg (3 digits); shot sheets reference/shots/Sxx.jpg
  (S10/S12/S15/S17 come as a/b); reference/objects/<name>.jpg close-ups. keys.json keys are
  UNPADDED strings ("57", not "057"); frames 141/378 have no keys boxes (visual refs only).
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; the `far` variant is
  the distance spec (T18i point 2 says take it out - not done); spruce firTip/quarter/notch still
  pin the CLOSE model; `streaks` kept at bay by the 0.34-out/0.94-up normals + reversed
  roofP/curtain windings; fir albedo #8d918a and rims 2.9 are CLOSE-look gate loads.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; raised S08/S10 sun not retryable without a label-safe fix. THE CUFF ALBEDO IS
  PINNED AT #c9b0b6 (s216 proved #d9d2c8 falls labels to x0.39).
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated-yellow pair.
- Two other sessions may run film.mjs against copies AND commit here: verify logs with ps/git
  before trusting; regenerate compare sheets yourself before judging.
- S12's tree group is STATIC in world (userData.static, no turn): any new S12 hill goes in
  background.js's S12 branch as a world-space sphere (scale (s, s*sy, s*0.8), y -s*sy*0.3,
  fogKeep, nofill) - do not hang it on the camera.
- LIPS/RINGS: keep them out of the measured groups (separate groups); frustumCulled=false and
  receiveShadow=true; the ring's inner radius comes from the thing's lowest-quarter footprint at
  LOAD time - if a thing's envelope changes, the ring follows automatically. The ring mesh shares
  ground.material (nofill) - do not give it its own material or the grain/tint desync.
- THE ALIKE GATE IS THE CONTRACT for thing albedos: every "look" brightening tried at s216 that
  was not gate-tuned regressed alike/labels/colour; s217 added three more failed levers.
  Change ONE thing albedo at a time and let a check decide.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; S12 dome/wall residual
  accepted until T18h fits it (measurements in decisions s214 - do not re-derive).
- T15n2 `colour` was BLOCKED until T18c - colour mean PASSES (9.5); f49 17.0 AT cap is T18c;
  the f126 board-nose cell is T19.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s218 in decisions.md.
- The fir distance question is CLOSED by s213 (far variant) - BUT T18i point 2 (outside, 26 Dec
  18:00) says take the `far` variant out and fix the zigzag winding instead: that REOPENS it under
  T18i's own gates; do not do it before T18f is done.