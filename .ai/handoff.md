# Handoff

## Current state (session 211 end)

**T18a is [~] PARTIAL. The tree model now has the right LOOK (dark-green spruce, round pillows, green
between them) and `streaks`, `spruce`, `forest` PASS; `trees` (5 misses) and `pines` (6/12) still FAIL.**
The outside (17:00 note on 7535147, tested in a copy) says trees/pines there miss by ONE shot each - within
caps - and that T18b's rotating background groups cure them. So the residual is in-frame fir COVERAGE and
tone at distance, not the model's look. Do not re-open the model's geometry/colours for this; go to T18b.

What session 211 did (all in src/models/tree.js, committed with this handoff):
1. Applied the outside a-d fixes (the cause of the pale "maple leaf" needles was geometry, NOT colour):
   (a) needle picture rotated 90 deg: the sprig stem lies ON the ridge (root at the trunk, end at the bough
   tip); each roof half shows one half of the picture (stem at ridge -> side at rim), the curtain shows the
   whole picture hanging down. Implemented in strip() via uvMode "roofP"/"roofN"/"pair"/"curtain".
   (b) roofP (s>0) and curtain windings REVERSED (new flipWinding helper, swaps vertices t and t+1 of every
   triangle) so an outside viewer sees their BACK; the sun then leaves the green dark and only the pale rims
   stand out. (If needles ever read pale again, flip roofN instead - the flip choice is the first suspect.)
   (c) the steeper pair starts at the SAME ridge as the roof and runs the whole bough (not at the roof rim).
   (d) pillows on 60% of boughs up to layer 7 (75% in the lowest three) rising to all; r=(0.15R+0.040)*
   (0.72-1.2); a second at 28%; sprig one step darker (SPRING_COLS = 3 greens, #979c8e only ~6%).
2. KEPT needles #8d918a and vertex rims 2.9 2.95 2.55 per the outside note (do NOT darken). My mid-session
   darkening (#566058/#4c5c46/#4a5a4e, rims 1.5, green inner body, smaller pillows) was REVERTED.
3. fir alphaTest 0.40 -> 0.30 (more needle pixels at distance; the dark interior body blocks sky show-
   through). It did NOT move trees/pines, so it is not the cure; kept (harmless).

Gate numbers, out/check-t18a-s211-run6.log: streaks PASS (2/12: S10 1.24, S14 1.12); spruce PASS (outline
0.059, snow/quarter 0.87 0.53 0.47 0.32, swing 0.19); forest PASS (3/14, none below 0.5); trees FAIL 5
misses (S01 12 vs 29.3, S03 5.8 vs 22.4, S06 3.9 vs 8.8, S08 2.3 vs 7.8, S14 7.6 vs 17; need >= half);
pines FAIL 6/12 (lightness +10..22 over original, needles b +8..10 vs +2..4). Baseline fails UNCHANGED:
skyline 7 shots, sits 39/52, colour 10.4/17.8; errors none. Nothing that passed at session start now fails.

Visual done-when looked at: `object tree` + `compare S04` + `compare S09` + `compare S10` - no bare cones,
no upright streaks, green between the pillows; the remake reads as a snow-laden spruce like the original's.

## Next session, in order

1. **T18b** (the cure for trees/pines): rotating background groups from `reference/background.json` - READ
   that file first; it throws the old decor rows/hills away (the s210 decor work is superseded there). The
   outside's copy passes `skyline` and `forest` in all shots with it (outline 0.9-2.5% instead of 7-14%).
   Trees/hills hang on the camera and turn as one piece (group rotation = turn(frame) - camera heading).
2. After T18b, re-run check and confirm `trees` and `pines` come within caps; then T18a's Done-when is met
   and T18a can be ticked. If trees/pines still miss, the lever is fir COVERAGE at distance (decor tree size/
   density per shot), not the model.
3. One change at a time; a full check after each. `sits` is T18f's, `colour` is T18c's, `skyline` pre-T18b.

## The rubric (scored s208; re-score at next full review, all must reach >= 4)

- Capybara 3 (muzzle weight, S05 pose, f33 thigh-boot gap -> T19/T18g), Things 3 (T18f/T18d),
  Snow and landscape 3 (tree rows improved s209-s211 - re-look before re-scoring; hills T18b),
  Light and colour 3 (T18c), Motion 4, Effects 4, Map 4 (T18e), Sound 4.

## Gate margins and baseline facts (carry forward)

- trees gate: misses at cap 2 (LIMIT.treesMiss=2); per-shot medians over KEY frames, m >= o/2, shots with
  o >= 5 counted; S16/S17 excluded. run6 misses S01/S03/S06/S08/S14.
- forest: misses cap 3 (LIMIT.forestMiss), floor 0.5; run6 PASS (S03 0.67, S05 0.65, S10 0.66).
- pines: misses cap 4 (LIMIT.pineMiss); lightness a/b of needles cap 7, snow cap 8; run6 6/12.
- streaks: cap 3 (LIMIT.streakMiss), ratio cap 1.25; run6 PASS (2/12).
- spruce: firTip floors line[0] 0.15 line[1] 0.32, firQuarter [[0.7,1],[0.37,0.72],[0.28,0.62],[0.24,0.52]],
  swing 0.23, notch (firTop) 0.16; run6 PASS (0.87 0.53 0.47 0.32, swing 0.19, notch ok).
- skyline baseline fail: 7 shots (S03 14.7, S04 9.6, S05 8.1, S06 8.4, S08 10.3, S09 7.8, S15 8.0);
  LIMIT.skylineMiss=1, skylineHigh 11 - fails hard until T18b's rotating groups; none may pass 11%.
- stay 1/2 (S12 446 windowed); soft 6/10; shade 2/3; colour mean 10.4 worst 17.8 (T18c owns it);
  behind 1/62 (S12 banner2026 f399 accepted, do NOT re-solve); alike 2/8 (bell 14.2 / wreath 10.3 accepted).
- 168/169 spray misses accepted (2 <= sprayMiss 3); S01 decor load-bearing for the spray gate (do not revert);
  S01/S02/S16/S17 stay fog-free by the recipe.
- Music: scripts/check-music.mjs 9/9; volumedetect mean IS per-channel RMS; onset picker VALUE-FIRST NMS.
- Air moments: frames 167-184, 346-361, 503-516.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~90 s, foreground, timeout 300, write to out/check-*.log;
  `pgrep -fx "node tools/film.mjs check"` first - other sessions may run checks in /tmp COPIES and COMMIT
  HERE; never run two checks in THIS folder; re-read git log at start.
- `node tools/film.mjs still fN fN --samples 4` (16/48 for looks); `strip S03`; `compare S03 [--zoom rider]`;
  `object tree|gift|...`; `eval "<js>" --t 2.0` for raycasts (`window.__dbg = { decorCache, scene, camera, THREE }`).
- Offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, t29-spray.py, t15t-*.py, t15o-*.py,
  forest-loop.py, t15za-*.py, t15zb-*.py; scripts/check-music.mjs; scripts/spruce-gate.js (spruce geometry).

## Carry-forward gotchas (still apply)

- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out of the
  tag's projected box. Under brighter surroundings a DARK band reads as "dark lettering".
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material.
- toneMapped:false decal materials flood their cells with their own hue at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be GREEN
  (G-R ~ +16, like the original's (65,81,63)) to read as fir, not maple.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes; scale->0 removes a
  thing from `extra`; trackLinear must span the shot end. Decor `d.f` windows are the accepted pattern for
  part-of-shot trees; NEW: decor positions/scales may be SHIFTED to move a crown out of a frame region.
- window.__dbg = { decorCache, scene, camera, THREE }; window.__film.objects.<thing> world group.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; grazing cameras: vertical world
  motion ~240px/m. S07 TURN budget minimal-turn chain; S08 232/234 ground misses.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames are 720x1280 PORTRAIT; `absent` = [[banner2027,488,496]];
  reference/frames NNN.jpg (3 digits), stills shots/still/NNNN.jpg (4 digits).
- Tree model (s211): the recipe in tasks.md T18a + the outside a-d notes are the spec; spruce firTip/quarter/
  notch still pin it; `streaks` is kept at bay by the 0.34-out/0.94-up normals + reversed roofP/curtain
  windings; fir albedo #8d918a and rims 2.9 are gate loads - do NOT darken (outside note).
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for labels/things;
  raised S08/S10 sun not retryable without a label-safe fix.
- Wreath/bauble/snowman look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM saturated-yellow pair.
- Two other sessions may run film.mjs against copies AND commit here: verify logs with ps/git before trusting.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; T15n2 `skyline` unreachable pre-T18b;
  T15n2 `colour` BLOCKED until T18c (the only sanctioned attack, replicas first).
- S03 skyline unreachable pre-T18b; S12 mid-row push-back committed; decor tree rows load-bearing pre-T18b;
  f452-454 S12 tail gap intentional.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18 review +
  face fix s208; T18a tree rows s209; s210 + s211 in decisions.md.