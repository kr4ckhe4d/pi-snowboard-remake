# Handoff

## Current state (session 214 end)

**T18a is [x] DONE** (look-at clauses verified this session on regenerated sheets; gates
streaks/trees/spruce/pines PASS; start check out/check-t18-s214-base.log and end check
out/check-t18-s214-run1.log both "1 of 67 fail: sits", no source change this session).
**T18b is [~]**: every gate PASSes and compare S03/S04/S05/S09/S10/S14 were looked at (groups,
gaps, hills are the original's; S14 f477 the remake row is a touch wider than the original's
left-only row - minor, -> T21). The one residual is **S12**: its far row reads as one continuous
wall across the top at f393-414 while the original has a smooth white DOME on the right that
slides LEFT through those frames (forest masks u 0.5-1.0 at f393 -> 0.33-0.55 f399 -> 0.22-0.39
f405 -> gone f414). Measured why no static world hill can do it (eval projection of S12_TREES
tops + the forest masks): the dome region at f393 (u 0.63-0.98 = far-row-right trees 12-16) is the
SAME screen region where the original shows its green row at f399-405, camera translation ~0 over
those 6-12 frames (tree u shift < 0.07), so a hill occluding the row at f393 would also cover
green at f399-405 and lose forest k. The dome's slide is parallax of a NEAR right-hand hill
against the far row as the camera travels - a fit problem, split into **T18h** (task text has the
constraints and the method). T18b stays [~] until T18h lands; do NOT redo its gates or its five
other sheets.
**The ONLY failing line in the whole check is still `sits` (39/52, T18f).**

## Next session, in order

1. **T18f** (`sits` is the only failing gate): sink shares + snow lips + the thing-model notes in
   the task text (gift/snowman/bauble/bell/stocking/beanie); replica-first, compare S03 S04 S06
   S08 S10 S11 at the end. The handoff margins below are unchanged since s213.
2. Then **T18h** (S12 dome) - fit offline with eval projections, then compare S12 + full check;
   watch skyline at f393 (the only gated S12 frame) and forest k (weakest overall 0.76).
3. Then T18c (shade/sky; `soft` passes, colour PASSES but worst f49 sits AT cap 17 - any change
   that lifts S02 fails colour), T18g, T18e, then T19-T22. T19 also owns the ungated S05 snowman
   absence (f120/126: the original shows the snowman, the remake has none there; keys.json
   measures no snowman box in S05 so no gate sees it - decisions s214).

## The rubric (scored s208; re-score at next full review, all must reach >= 4)

- Capybara 3 (muzzle weight, S05 pose, f33 thigh-boot gap -> T19/T18g), Things 3 (T18f/T18d),
  Snow and landscape 3 (hills/trees rows land per T18b - re-look before re-scoring; S12 dome = T18h),
  Light and colour 3 (T18c), Motion 4, Effects 4, Map 4 (T18e), Sound 4.

## Gate margins and baseline facts (carry forward)

- Start AND end check s214 (out/check-t18-s214-base.log / -run1.log): 1 of 67 fail = sits.
- trees gate: cap 2 (LIMIT.treesMiss); 1 miss (S01 12 vs 29.3 - old decor, accepted; do NOT chase:
  its decor is not a BG shot and the lens bullet says leave S01 alone). pines: cap 4; 1 miss (S01
  lightness 22 29 41 64 81 vs 12 18 27 42 59 - same accepted shot).
- forest: 0 misses, weakest 0.76 (cap 3, floor 0.5, limit 0.7). skyline: PASS all 14 (S12 gated
  only at f393, mean cap 7%). stay PASS. streaks PASS (1 miss S14 1.16 vs 0.86, cap 3). spruce PASS
  (0.059 / 0.87 0.53 0.47 0.32 / 0.19). black PASS (1 miss S02 6% vs 2%, cap 4 - headroom 3).
  colour PASS mean 9.5 / worst f49 17.0 AT cap.
- sits FAIL 39/52 (T18f): bell 345-360 up to -104%, stocking 186 -14%, gift/beanie/bauble/snowman
  at ~0% (need positive sink shares); the task text lists the shares and the snow lips.
- behind 1/62 (S12 banner2026 f399 9% - accepted, do NOT re-solve); alike 2/8 (bell 14.1 /
  wreath 10.3 accepted); soft 6/91; shade 2/14; 168/169 spray misses accepted; S01 decor load-
  bearing for the spray gate (do not revert); S01/S02/S16/S17 stay fog-free by the recipe.
- Music: scripts/check-music.mjs 9/9. Air moments: frames 167-184, 346-361, 503-516.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~90 s, foreground, timeout 300-320, write to
  out/check-*.log; `pgrep -fx "node tools/film.mjs check"` first - other sessions may run checks in
  /tmp COPIES and COMMIT HERE; never run two checks in THIS folder; re-read git log at start.
- `node tools/film.mjs still fN fN --samples 4` (16/48 for looks); `strip S03`;
  `compare S03 [--zoom rider]`; `object tree|gift|...`; `eval "<js>" --t 2.0` for raycasts and
  projections (`window.__dbg = { decorCache, scene, camera, THREE }`; bg groups by
  `o.isGroup && o.userData.turn`; S12's group has `userData.static`).
- Offline gate replicas: t15n2-*.py (t15n2-probe.py = backdrop/colour/pines from stills, t15n2-dark.py
  = trees), t15r-map.py, t28-*.py, t29-spray.py, t15t-*.py, t15o-*.py, forest-loop.py, t15za-*.py,
  t15zb-*.py; scripts/check-music.mjs; scripts/spruce-gate.js; scripts/gen-backgrounds.mjs,
  scripts/t18b-strip-decor.mjs. A 6-line numpy Lab scan of two stills replicates the trees gate in
  seconds (session 213 used it: resize to 360x640, L<42 above the horizon; remember L is 1-D,
  reshape before slicing rows).
- out/check.json holds per-frame `skyline` (45-column outlines, original vs yours) and `forest`
  (green masks, 18 columns x rows) maps - read them before guessing where trees/domes stand.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of all tracked tall meshes: NEVER put static
  tall decor back into a BG shot (run1 of s212 failed stay 27 when static and rotating decor mixed).
- bg group build must stay a pure function of time: camY from mod.cam.pos(shotFrom)[1], never from
  the current camera; instance jitter from hash1(i*13+7).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out
  of the tag's projected box. Under brighter surroundings a DARK band reads as "dark lettering".
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material.
- toneMapped:false decal materials flood their cells with their own hue at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN (G-R ~ +16, like the original's (65,81,63)) to read as fir, not maple.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes; scale->0
  removes a thing from `extra`; trackLinear must span the shot end.
- window.__dbg = { decorCache, scene, camera, THREE }; window.__film.objects.<thing> world group.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46 (a dark top reads
  as fir to the forest detector and breaks forest).
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; grazing cameras: vertical
  world motion ~240px/m. S07 TURN budget minimal-turn chain; S08 232/234 ground misses.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames are 720x1280 PORTRAIT; `absent` =
  [[banner2027,488,496]]; reference/frames NNN.jpg (3 digits), stills shots/still/NNNN.jpg (4 digits);
  shot sheets are reference/shots/Sxx.jpg (S10/S12/S15/S17 come as a/b).
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; the `far` variant
  (s213) is the distance spec; spruce firTip/quarter/notch still pin the CLOSE model; `streaks`
  kept at bay by the 0.34-out/0.94-up normals + reversed roofP/curtain windings; fir albedo #8d918a
  and rims 2.9 are CLOSE-look gate loads - the distance rim lives in the `far` geometry only.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; raised S08/S10 sun not retryable without a label-safe fix.
- Wreath/bauble/snowman look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated-yellow pair.
- Two other sessions may run film.mjs against copies AND commit here: verify logs with ps/git
  before trusting; regenerate compare sheets yourself before judging (a sheet on disk may predate
  the last commit - s214 found S04's from another session).
- S12's tree group is STATIC in world (userData.static, no turn): updateBackground skips it; any
  new S12 hill goes in background.js's S12 branch as a world-space sphere (recipe: scale
  (s, s*sy, s*0.8), y -s*sy*0.3, fogKeep, nofill) - do not hang it on the camera.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; S12 dome/wall residual
  accepted until T18h fits it (measurements in decisions s214 - do not re-derive); T15n2 `colour`
  was BLOCKED until T18c - colour now PASSES (9.5/17.0), so T18c is polish, not a gate cure,
  unless f49 moves.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s214 in decisions.md.
- The fir distance question is CLOSED by s213 (far variant); do not reopen the close albedo/rim.
- T18a is CLOSED (s214): model, recipe and all look-at sheets verified; do not reopen the tree
  model for the look-at clauses again.