# Handoff

## Current state (session 213 end)

**T18b and T18a are [~] with EVERY GATE GREEN except their look-at clauses. The fir distance lever
landed: `trees` and `pines` now PASS (1 miss each = S01, the old-decor shot the lens bullet leaves
alone), forest has 0 misses (weakest 0.76), skyline/streaks/black/spruce/stay/behind/seen/extra/
backdrop PASS, and `colour` flipped to PASS (mean 9.5, worst f49 17.0 exactly at its cap 17).
The ONLY failing line in the whole check now is `sits` (39/52, T18f).**

What session 213 did (committed with this handoff):
1. `src/models/tree.js`: `treeGeometry(variant, lightsOut, far)` - third arg `far` in the cache key.
   When far: vertex rim ROOF_M1/CURT_1 2.9 2.95 2.55 -> 1.5 1.53 1.32 and ROOF_R1 1.9 1.95 1.72 ->
   1.05 1.08 0.96; pillow frac x0.5, pillow radius x0.8, the 28% second pillow skipped. The close
   looks (stage, S01/S02 decor, glow, lit) are byte-identical to before (far=false path unchanged).
2. `src/background.js`: `treeGeometry(+v, false, true)` for the bg group instances (the 54..130 m
   trees that hang on the camera, incl. S12's static world list).
3. Verified: stills f96/f66 (out/t18b-s213-still1/2.log) - f96 dark% 16.7 -> 35.4 (original 34.9),
   f66 12.9 -> 24.7 (22.6); f96 looked at: dense dark spruce mass, white pillows as accents, red
   balls - the original's read. Full check out/check-t18b-s213-base.log (start) and -run1.log (end):
   fail set 4 {trees,pines,sits,colour} -> 1 {sits}; 63 -> 66 PASS lines. Baseline facts: trees was
   6 misses (S01 12/29.3 S03 8.8/22.4 S04 13/30.1 S08 3.2/7.8 S11 2.6/5.5 S13 4.5/12.2), pines 6/13.
4. decisions.md session 213 records the lever and the "keep #8d918a / rims 2.9 for the CLOSE looks"
   split; tasks.md carries the T18b session-213 note.

## Next session, in order

1. **The look-at clauses, then tick T18a AND T18b together** (their Done-whens share these sheets):
   - T18b: `compare S04 S05 S09 S12 S14` looked at - groups, gaps and hills are the original's
     (S03 was looked at in s212; f96 = S04 and f66 = S03 stills looked at in s213).
   - T18a: `object tree` + `compare S03 S04 S09 S10` looked at - no bare cones, no upright streaks,
     green between the pillows. NOTE: `object tree` stages variants 0/1 with far=false, so the sheet
     shows the CLOSE model (unchanged); the far model is what the film's rows show - compare sheets
     are the place to judge it. If a row reads too bare (pillows too few) the lever is the `far`
     constants in tree.js (frac 0.5 / r 0.8 / rim 1.5): one step at a time, full check each, watch
     skyline (margin ~1-2% of 7) and forest (weakest 0.76, floor 0.5, cap 3 misses) which the last
     change IMPROVED but any further coverage change moves.
2. Then **T18f** (`sits` is the only failing line): sink shares + snow lips + the thing-model notes
   in the task text; replica-first, compare S03 S04 S06 S08 S10 S11 at the end.
3. Then T18c (shade/sky; `soft` passes, colour now PASSES but worst f49 sits AT 17 - any change that
   lifts S02 fails colour), T18g, T18e, then T19-T22.

## The rubric (scored s208; re-score at next full review, all must reach >= 4)

- Capybara 3 (muzzle weight, S05 pose, f33 thigh-boot gap -> T19/T18g), Things 3 (T18f/T18d),
  Snow and landscape 3 (hills/trees rows land per T18b - re-look before re-scoring),
  Light and colour 3 (T18c), Motion 4, Effects 4, Map 4 (T18e), Sound 4.

## Gate margins and baseline facts (carry forward)

- trees gate: cap 2 (LIMIT.treesMiss); run1: 1 miss (S01 12 vs 29.3 - old decor, accepted; do NOT
  chase: its decor is not a BG shot and the lens bullet says leave S01 alone). pines: cap 4; run1:
  1 miss (S01 lightness 22 29 41 64 81 vs 12 18 27 42 59 - same accepted shot).
- forest: 0 misses, weakest 0.76 (cap 3, floor 0.5, limit 0.7). skyline: PASS all 14. stay PASS.
  streaks PASS (1 miss S14 1.16 vs 0.86, cap 3). spruce PASS (0.059 / 0.87 0.53 0.47 0.32 / 0.19).
  black PASS (1 miss S02 6% vs 2%, cap 4 - headroom 3). colour PASS mean 9.5 / worst f49 17.0 AT cap.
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
  `compare S03 [--zoom rider]`; `object tree|gift|...`; `eval "<js>" --t 2.0` for raycasts
  (`window.__dbg = { decorCache, scene, camera, THREE }`; bg groups by `o.isGroup && o.userData.turn`).
- Offline gate replicas: t15n2-*.py (t15n2-probe.py = backdrop/colour/pines from stills, t15n2-dark.py
  = trees), t15r-map.py, t28-*.py, t29-spray.py, t15t-*.py, t15o-*.py, forest-loop.py, t15za-*.py,
  t15zb-*.py; scripts/check-music.mjs; scripts/spruce-gate.js; scripts/gen-backgrounds.mjs,
  scripts/t18b-strip-decor.mjs. A 6-line numpy Lab scan of two stills replicates the trees gate in
  seconds (session 213 used it: resize to 360x640, L<42 above the horizon; remember L is 1-D,
  reshape before slicing rows).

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
  [[banner2027,488,496]]; reference/frames NNN.jpg (3 digits), stills shots/still/NNNN.jpg (4 digits).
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
  before trusting.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; T15n2 `colour` was BLOCKED
  until T18c - colour now PASSES (9.5/17.0), so T18c is polish, not a gate cure, unless f49 moves.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s213 in decisions.md.
- The fir distance question is CLOSED by s213 (far variant); do not reopen the close albedo/rim.