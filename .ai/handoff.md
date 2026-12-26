# Handoff

## Current state (session 210 end)

**T18a is [~] WIP in two halves: (1) the row-read decor fixes of S04/S09 are done and gate-verified;
(2) the tree model was REBUILT to the outside recipe in src/models/tree.js and the fog was wired -
the model renders and `object tree` was looked at ONCE, but NO full check has run under it.**

What changed this session (all committed in 4e55673):

1. **S04 decor (src/shots/s04.js)** - the row read as a continuous white-cap wall with no sky
   gaps. Left giant grown ([-2.0,-22] s3.8 sx1.0, [-2.4,-21] s3.2 sx0.95), centre-lows lowered
   ([-0.6,-23] s2.7, [-1.0,-18] s2.8, [-1.6,-19] s2.3), centre giant pushed back and grown
   ((1.0,-36) s4.8 - this is the f96-cut / f119-low compromise), right mass grown ([3,-13] s2.2),
   hill moved to (0.5,-36) s6 (the dome now shows behind the banner and at the f119 centre).
   Strip looked at twice; gaps and cut tops read like the original now.
2. **S09 decor (src/shots/s09.js)** - three centre-left trees shifted LEFT ([-1.2,-14]->[-2.3,-14],
   [0.4,-17]->[-2.0,-17]) and row-B [0.6,-23]->[2.6,-23]: at f252-272 the original's centre-left is
   open snow (the T18b dome will stand there) while its left edge keeps one cluster; the shift keeps
   them on the original's left trees at f240-258. Strip looked at: wall gone, clusters + open centre.
   Gate-verified BEFORE the new gates appeared: runs 1-3 (out/check-t18a-s210-run1..3.log): fail set
   was baseline skyline+colour; forest k S04 0.82, S09 0.75; S04 skyline 10.0->9.6; trees m S04 22.1
   (floor 14.6), S09 19.9 (floor 11.1).
3. **src/models/tree.js REWRITTEN** to the outside recipe (tasks.md T18a steps 1-7): unlit lumpy
   inner body (lathe 0.70 rad, MeshBasicMaterial #cfd4ca / dark #8f9690 over a 2600-stroke base
   texture 4x4), sprig needle texture (460 stem needles + 10 twig pairs, repeat 1x1, alphaTest 0.4),
   12 bough layers of ridge+roof(0.55 rad, w=0.20+0.46R)+steeper pair(1.15, 0.8w)+curtain(0.82,
   0.9w, 0.1+0.3R) strips with bilinear vertex colours (ridge 0.42->1.9, rim 0.75..->2.9) and
   normals 0.34 out / 0.94 up, drooping round pillows (r=(0.15R+0.040)*(0.72-1.2), 60%->all of
   boughs, second at 28%, tilt 0.38 out, rim droop 0.30 d^2), smooth top cone y 2.02-1.66 +
   13 winding pillows, balls 0.045, lights/garland kept. mergeParts now carries a color attribute.
4. **Fog (T18a step 7)**: scene.fog #c3c8d2 25-900 in src/scene.js buildScene; tree materials tag
   userData.fogKeep; main.js init traverse sets fog=false on everything else; banks fog=false in
   decorGroup. stageScene has no fog.
5. `object tree` sheet (shots/object/tree.jpg) looked at once: reads as a snow-laden spruce with
   round pillows and green between them, red baubles, smooth top. Residuals seen: pillows read a
   touch small/sparse mid-tree, the lowest bough strips read as flat green plates, the tip cone is
   still slightly bare above the first pillow row. NOT gate-verified yet.

**Mid-session the outside-loop session committed ccd556c**: new gates `streaks` (T18a) and `sits`
(T18f), T18a REWRITTEN into the recipe above, T18b REWRITTEN (rotating background groups from a new
reference/background.json - it replaces the decor rows I just fixed; my S04/S09 decor stays as the
interim state until then), T18f (presents sink into snow + prop colours) and T18g (rider close-ups)
added. Under the new gates the fail set is skyline + sits + streaks + colour (run3 log). `sits` is
T18f's, `streaks` is what the rebuild must fix.

## The rubric (scored s208; re-score at the next full review, all must reach >= 4)

- Capybara 3 (muzzle weight, S05 pose, f33 thigh-boot gap -> T19/T18g), Things 3 (T18f/T18d),
  Snow and landscape 3 (tree rows improved s209+s210 - re-look before re-scoring; hills T18b),
  Light and colour 3 (T18c), Motion 4, Effects 4, Map 4 (T18e), Sound 4.

## Next session, in order

1. **Full check under the new tree model** (foreground, timeout 300, write out/check-t18a-s211-run1.log):
   watch `streaks` (the point of the rebuild), `trees` (m.dark per shot - the new model is BRIGHTER
   albedo #8d918a + vertex rims up to 2.9; margins: S04 22.1 floor 14.6, S09 19.9 floor 11.1, S12 47
   floor 15.3, S03 9.6 and S08 3.6 are the accepted misses at cap 2 - if the new model WHITENS the
   rows these two get worse but the gate only counts misses, cap 2; if it DARKENS, S04/S09/S12 could
   drop), `spruce` (stage tree: outline, snow per quarter 1.00 0.47 0.28 0.30 with Q3 floor 0.28,
   swing 0.22 cap 0.23, firTip floors line[0] 0.15 line[1] 0.32 - the new tip cone r at 13% height is
   ~0.085 ~ 0.177 of the max radius, ok on paper), `pines` (3/15 cap 4).
2. Then the visual done-when: `object tree` again + `compare S03 S04 S09 S10` looked at: no bare
   cones, no upright streaks, green between the pillows. Tune WITHIN the recipe ranges if needed
   (pillow r factor, frac, roof widths) - one change at a time, check after each.
3. T18a done when the check passes streaks/trees/spruce/pines AND those sheets are looked at. Then
   tick T18a and move to T18b (rotating groups; reference/background.json - READ it first; it throws
   the old decor trees/hills away, so the s210 decor work is superseded there).
4. One change at a time; a full check after each. `sits` failing is T18f's, not yours.

## Gate margins and baseline facts (carry forward)

- trees gate: misses at cap 2 (S03 9.6 vs 11.2 need, S08 3.6 vs 7.8); per-shot medians over KEY
  frames only (keys.json), m >= o/2, shots with o >= 5 counted; S16/S17 excluded.
- forest: misses S05 0.66, S10 0.64 (cap 3, floor 0.5); k = 2uv/(u+v) over 40px cells with 3x3
  dilation; S04 0.82, S09 0.75 after the s210 shifts.
- skyline baseline fail: 7 shots (S03 14.4, S04 9.6, S05 7.8, S06 8.0, S08 9.7, S09 7.2, S15 7.7);
  ccd556c TIGHTENED skylineMiss to 1 (LIMIT.skylineMiss = 1, skylineHigh 11): the line fails hard
  with 7 misses until T18b's rotating groups make the backgrounds match; the per-shot values above
  are still the guide, none may pass 11%.
- stay 1/2 (S12 446 windowed); soft 6/10 (f96 33 fields accepted); shade 2/3; pines 3/4; spruce
  swing 0.22 cap 0.23, Q3 0.28 = floor exactly; colour mean 10.6-10.7 worst 18.6 (T18c owns it);
  behind 1/62 (S12 banner2026 f399 accepted, do NOT re-solve).
- T15n2 skyline/colour UNREACHABLE facts and the blocked list: carry from before - skyline is a
  baseline fail until T18b's rotating groups; colour until T18c.
- alike: per thing MEDIAN Lab over outline-silhouette cells, at most 2 of 8 may miss (bell 13.6 /
  wreath 10.3 accepted); things 10 wrong colours of 12; labels PASS x0.51.
- 168/169 spray misses accepted (2 <= sprayMiss 3); S01 decor load-bearing for the spray gate
  (left wall tree + two dark spruces; do not revert); S01/S02/S16/S17 stay fog-free by the recipe.
- Music: ffmpeg volumedetect mean IS per-channel RMS; onset picker needs VALUE-FIRST NMS;
  scripts/check-music.mjs 9/9.
- Air moments: frames 167-184, 346-361, 503-516.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~90 s, foreground, timeout 300, write to
  out/check-*.log; `pgrep -fx "node tools/film.mjs check"` first - other sessions may run checks in
  /tmp COPIES and COMMIT HERE (happened s210: ccd556c landed mid-session); never run two checks in
  THIS folder; re-read git log at start.
- `node tools/film.mjs still fN fN --samples 4` (16/48 for looks); `strip S03` / `strip f300 f345`;
  `compare S03 [--zoom rider]`; `object tree|gift|...`; `eval "<js>" --t 2.0` for raycasts
  (`window.__dbg = { decorCache, scene, camera, THREE }`; place tracks are CAMERA-relative).
- Offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, t29-spray.py, t15t-*.py,
  t15o-*.py, forest-loop.py, t15za-*.py, t15zb-*.py; scripts/pipe.py for colour calibration.
  /tmp/letters.py and t15r-map.py `wide` are NOT exact - trust the gate.

## Carry-forward gotchas (still apply)

- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out of
  the tag's projected box. Under brighter surroundings a DARK band reads as "dark lettering".
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material.
- toneMapped:false decal materials flood their cells with their own hue at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes; scale->0
  removes a thing from `extra`; trackLinear must span the shot end. Decor `d.f` windows are the
  accepted pattern for part-of-shot trees (precedent S12 426/446) but prefer pushback/shrink when a
  tree is visible all shot and only too big; NEW: decor positions/scales may also be SHIFTED to move
  a crown out of a frame region while keeping it on the original's trees elsewhere (s210 S09).
- window.__dbg = { decorCache, scene, camera, THREE }; window.__film.objects.<thing> world group.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; grazing cameras: vertical
  world motion ~240px/m. S07 TURN budget minimal-turn chain; S08 232/234 ground misses.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames are 720x1280 PORTRAIT; `absent` = [[banner2027,
  488,496]]; reference/frames NNN.jpg (3 digits), stills shots/still/NNNN.jpg (4 digits).
- Tree model (NEW s210): the T28 recipe is GONE (do not restore tip-eggs/belly/spike caps); the
  recipe in tasks.md T18a is the spec; spruce gate firTip floors and quarter shares still pin it;
  `streaks` measures upright light steps inside trees - the 0.34-out/0.94-up normals + vertex
  colours are what must keep it <= ~1.2; fir albedo #8d918a and the unlit inner body are NEW gate
  loads (trees dark% and pines darkest tenth).
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; raised S08/S10 sun not retryable without a label-safe fix.
- Wreath/bauble/snowman look residuals in decisions s203 (T15t closed; do not reopen bauble band
  POSITIONS; T18d/T18f re-open shares and props).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated-yellow pair (current state, do not undo without re-checking map).
- Two other sessions may run film.mjs against copies AND commit here: verify logs with ps/git before
  trusting; re-read git log at start.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; T15n2 `skyline` unreachable
  pre-T18b; T15n2 `colour` BLOCKED until T18c (T18c is the only sanctioned attack, replicas first).
- S03 skyline unreachable pre-T18b; S12 mid-row push-back committed; decor tree rows load-bearing
  pre-T18b; f452-454 S12 tail gap intentional.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close in decisions s206; T17 music
  decisions s207; T18 review + face fix s208; T18a tree rows s209; s210 in decisions.md.