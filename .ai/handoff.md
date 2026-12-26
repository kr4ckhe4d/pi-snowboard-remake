# Handoff

## Current state (session 212 end)

**T18b is [~] PARTIAL - the rotating background groups are BUILT and WORK. `skyline` (all 14
shots), `forest` (1/14 miss, weakest 0.72), `stay`, `behind`, `seen`, `extra`, `backdrop` and the
colour MEAN (9.7) all PASS now. What is left of T18b's Done-when is the `trees` gate (6 misses,
cap 2) and the `pines` tone (6/13, cap 4) - the fir COVERAGE/tone-at-distance lever below. `sits`
and `colour`-worst (126 at 17.4) were failing at session start and still do.**

What session 212 did (commits pending with this handoff):
1. `scripts/gen-backgrounds.mjs` reads `reference/background.json` and TYPES the numbers into
   `src/background-data.js` (BG for S03-S11, S13-S15: distance/turn/trees/hills, "dark" flags kept
   as strings; plus S12_TREES - the task's world list, left wood dark). Regenerate with
   `node scripts/gen-backgrounds.mjs`. The page never loads reference/.
2. `src/background.js`: the background group per shot. Trees at direction b, distance
   D_i = distance*(1+0.05*hash1(i*13+7)): foot (D sin b, 0, -D cos b), top camY + D tan(top),
   s = height/2, sx = halfW/(0.48 s); hills at 1.35 D, s = D tan(half), sy = topY/(0.7 s).
   camY = mod.cam.pos(shotFrom)[1] (deterministic, NOT lazy). Instanced like decorGroup but
   castShadow = false (no cast shadows from the far ones), no windows. Per frame:
   group.position = (camera.x, 0, camera.z), group.rotation.y = turn(tf)*DEG - atan2(-e[8], e[10])
   (e = camera.matrixWorld.elements); turn = track(spec.turn) (smooth, holds its ends). S12 is
   static world-placed (userData.static). shadeFill applied; fir of snowy/glow looks keeps
   layer 2; hills keep fog (fogKeep) and nofill.
3. `src/main.js`: imports background.js; bgCache visibility loop next to decorCache's; after
   `dec.visible = true` calls backgroundGroup + updateBackground(mod, camera, tf0).
4. `scripts/t18b-strip-decor.mjs` threw the old decor trees and hills away in s03-s15 (banks kept
   in s09/s11; s12's decor replaced by a note). S01/S02/S16/S17 untouched.
5. Lens per the task: s09 0.06->0.03, s10 0.04->0.022, s11 0.035->0.02, s14 0.04->0.022.
6. Checks: out/check-t18b-s212-base.log (baseline: trees/skyline/pines/sits/colour fail),
   run1.log (s03-s07 stripped: skyline PASS, forest PASS, stay FAIL 27 - old decor of the
   unstripped shots skews the STAY probe's median turn), run2.log (all stripped: 4 fail =
   trees/pines/sits/colour; stay PASSES; colour mean 9.7). compare S03 looked at: trees and hills
   land where the original's are (f66/f72/f77); residual is the model's look (white pillows over
   green), T18a's.

## Next session, in order

1. **The `trees` gate** (T18b's last Done-when item): misses run2 - S01 12 vs 29.3, S03 8.8 vs
   22.4, S04 13 vs 30.1, S08 3.2 vs 7.8, S11 2.6 vs 5.5, S13 4.5 vs 12.2 (need >= half; cap 2
   misses). The scan counts pixels above the horizon with Lab L < 42. Positions/sizes are right
   (skyline+forest pass) - the fir reads too WHITE and too LIGHT at distance (pines agrees:
   lightness +10..22 over the original, needles b +8..10 vs +2..4). The s211 handoff's lever:
   "fir COVERAGE at distance (decor tree size/density per shot), not the model" - i.e. MORE fir
   pixels per tree at distance (bigger s/sx? denser instances?) WITHOUT moving the skyline/forest
   maps (forest weakest 0.72 vs limit 0.7 - thin slack, do not add cells where the original has
   none; skyline passes with margin 0.9-2.5%). S01 is not a BG shot (old decor, "stay as they
   are" per the task's lens bullet) - its 12 vs 29.3 may be the outside's "one miss"; fix the
   other four shots first (S03/S04/S08/S11/S13 need >= 4 of 5 fixed to reach cap 2 with S01).
   The outside note (do NOT darken needles #8d918a / rims 2.9) was about the CLOSE-up look; the
   pines gate measures distance tone - a per-distance or per-look tweak is the open question.
   Try: raise the fir's vertex-rim darkness only where the tree is far? Or scale bg trees ~+10%
   (s and sx) and re-run skyline/forest to see the slack. One change at a time, full check each.
2. Then `pines` (6/13, cap 4): same lever (tone at distance).
3. When trees+pines come within caps: T18b AND T18a can both be ticked (s211: "then T18a's
   Done-when is met and T18a can be ticked").
4. After that T18f (sits), T18c (colour worst), T18g, T18e remain, then T19-T22.

## The rubric (scored s208; re-score at next full review, all must reach >= 4)

- Capybara 3 (muzzle weight, S05 pose, f33 thigh-boot gap -> T19/T18g), Things 3 (T18f/T18d),
  Snow and landscape 3 (hills/trees rows now land per T18b - re-look before re-scoring),
  Light and colour 3 (T18c), Motion 4, Effects 4, Map 4 (T18e), Sound 4.

## Gate margins and baseline facts (carry forward)

- trees gate: cap 2 (LIMIT.treesMiss); per-shot medians over KEY frames, m >= o/2, o >= 5 counted;
  S16/S17 excluded. run2 misses S01/S03/S04/S08/S11/S13 (above).
- pines: cap 4 (LIMIT.pineMiss); lightness a/b of needles cap 7, snow cap 8; run2 6/13: S01
  lightness 22 29 41 64 81 vs 12 18 27 42 59; S07 needles a -6 b 8; S10 lightness 35 44 60 78 86
  vs 27 35 ...; plus S12/S13/S14 (see run2 log).
- forest: 1/14 miss (cap 3, floor 0.5, limit 0.7), weakest 0.72 - THIN slack.
- skyline: PASS all 14 (was 7 fails). stay: PASS (S12 446 windowed miss gone with the strip).
- streaks PASS (2/12); spruce PASS (0.87 0.53 0.47 0.32, swing 0.19); sits FAIL 39/52 (T18f);
  colour mean 9.7 PASS / worst 126 at 17.4 FAIL (limit 17; T18c); backdrop 53/359 PASS.
- behind 1/62 (S12 banner2026 f399 9% - accepted, do NOT re-solve); alike 2/8 (bell 14.1 /
  wreath 10.3 accepted); soft 6/91; shade 2/14; 168/169 spray misses accepted; S01 decor
  load-bearing for the spray gate (do not revert); S01/S02/S16/S17 stay fog-free by the recipe.
- Music: scripts/check-music.mjs 9/9. Air moments: frames 167-184, 346-361, 503-516.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~90 s, foreground, timeout 300, write to
  out/check-*.log; `pgrep -fx "node tools/film.mjs check"` first - other sessions may run checks
  in /tmp COPIES and COMMIT HERE; never run two checks in THIS folder; re-read git log at start.
- `node tools/film.mjs still fN fN --samples 4` (16/48 for looks); `strip S03`;
  `compare S03 [--zoom rider]`; `object tree|gift|...`; `eval "<js>" --t 2.0` for raycasts
  (`window.__dbg = { decorCache, scene, camera, THREE }` - note __dbg is an OBJECT, not the error
  array; bg groups are found by `o.isGroup && o.userData.turn`).
- Offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, t29-spray.py, t15t-*.py,
  t15o-*.py, forest-loop.py, t15za-*.py, t15zb-*.py; scripts/check-music.mjs;
  scripts/spruce-gate.js; NEW: scripts/gen-backgrounds.mjs, scripts/t18b-strip-decor.mjs.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of all tracked tall meshes: while static
  old decor coexisted with the rotating bg groups (run1), the median mixed 0 and dRho and `stay`
  failed in S10/S14/S15. After the full strip every BG shot's only tall decor rotates rigidly and
  stay passes. NEVER put static tall meshes back into a BG shot.
- bg group build must stay a pure function of time: camY from mod.cam.pos(shotFrom)[1], never
  from the current camera; instance jitter from hash1(i*13+7).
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
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; grazing cameras: vertical
  world motion ~240px/m. S07 TURN budget minimal-turn chain; S08 232/234 ground misses.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames are 720x1280 PORTRAIT; `absent` =
  [[banner2027,488,496]]; reference/frames NNN.jpg (3 digits), stills shots/still/NNNN.jpg (4 digits).
- Tree model (s211): the recipe in tasks.md T18a + the outside a-d notes are the spec; spruce
  firTip/quarter/notch still pin it; `streaks` kept at bay by the 0.34-out/0.94-up normals +
  reversed roofP/curtain windings; fir albedo #8d918a and rims 2.9 are gate loads - do NOT darken
  for the CLOSE-up (the distance-tone question for trees/pines is open, see Next session 1).
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; raised S08/S10 sun not retryable without a label-safe fix.
- Wreath/bauble/snowman look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated-yellow pair.
- Two other sessions may run film.mjs against copies AND commit here: verify logs with ps/git
  before trusting.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; T15n2 `colour` BLOCKED
  until T18c (the only sanctioned attack, replicas first); T18a tree-model geometry/colours are
  settled (look verified s211 + compare S03 s212) - the trees/pines residual is coverage/tone at
  distance, owned by T18b's next step.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210 + s211 + s212 in decisions.md.