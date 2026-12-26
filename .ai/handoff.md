# Handoff

## Current state (session 194 end)

**T15z-b2 `behind` was gate-passing at s193 but the row was INVISIBLE on the sheets: 44 of the 62
far boxes sat behind the decor tree wall (the gate has no occlusion).** CURED this session by
re-solving the places in FRONT of the wall: visible far row 18 -> 43 of 62 (raycast audit
scripts/t15zb-occl.js, self-fraction over each thing's OWN drawn box). Full check
out/check-t15zb2-s194.log: fail set unchanged 7 (cloth, map, skyline, alike, soft, spray, colour -
all other tasks'), behind 1/62 PASS, extra 0, front 1/259, seen 7/259, things 12/12, backdrop
70/359, place/size/ground/boots/slope/side/steady/stay/smooth/track all PASS.

MECHANISM (new scripts, all kept):
- scripts/t15zb-occl.js - raycast audit: for every far box (and now over the thing's own drawn
  box) sample a 3x3 grid, first visible hit classified SELF/tree/thing:<n>/rider/Mesh/Points.
  Usage: node tools/film.mjs eval "$(cat scripts/t15zb-occl.js)". Output out/t15zb-occl4-s194.json
  rows [f, n, selffrac, occ-json, drawnBox, farBox].
- scripts/t15zb-place2.py - copy of t15zb-place.py plus: DLIM per flagged box = (min tree-hit
  distance from the audit) - 3 m, grid + refine masked outside it; and an UNCLAMPED-box guard
  (unclamp_box): a giant clipped to a sliver at the frame edge reads as k~1 clamped (f477 S14
  snowman was a 339 px giant that way) - reject unclamped boxes >10% outside the frame or k_unc
  outside x0.5-2. Output out/t15zb-place4-s194.txt (10/62 BAD = the sky-band boxes below).
- scripts/t15zb-mix.py - mixes the two runs into the place/scale track lines: a whole (shot,thing)
  group is retyped only when EVERY far frame has a gate-OK front solve (no slide through foliage
  between keys). Output out/t15zb-mix-s194.txt. Typed into src/shots/s09,s10,s11,s12,s13,s14.js
  (place + scale lines of snowman/banner2026/gift/bauble/stocking/bell; snowman scale = s/1.3).

ACCEPTED HIDDEN (KEEP groups, deep tracks kept; sky-band boxes above the horizon have NO front
solution on flat snow - d 9.4-22%): S12 banner2026 393/399/414/426, S12 bauble 399/405/414,
S12 gift 405/414, S12 snowman 414/426/450, S14 snowman 471/477, S14 stocking 471/477.
SOFT (partly visible, noted, not fixed): S12 bell 405/414 self 0.44 (half above the tree line,
occluder a Mesh at 35-44 m), S13 gift 459 self 0.33 (a nearer tree crosses the drifted ray).

SHEET LOOK: `compare S09 S12 S14` RE-RUN after the edits (shots/compare/S09-1/S09-2/S12-1..3/
S14-1..2.jpg are new). S09-1 LOOKED AT and good: at 258 the banner (cloth+posts), snowman, gift
and bauble all stand on open snow in front of the tree wall like the original; 264 bauble left on
open snow; 240/249/272 unchanged and good. NOT YET LOOKED AT: the new S12-1..3 and S14-1..2 (and
`compare S10 S11 S13` if a row reads wrong) - that is the only thing left before ticking.

## What the next session does

1. LOOK at shots/compare/S12-1.jpg S12-2.jpg S12-3.jpg S14-1.jpg S14-2.jpg (new, post-edit): the
   far row should stand on open snow like the original's; flag anything hidden behind a decor tree
   or floating. Fix = move that thing's place nearer within the gate (re-run t15zb-place2.py with a
   DLIM from a fresh occl audit, re-mix, re-type that group) or accept with a note. Also
   `compare S10 S11 S13` + look if a row reads wrong.
2. `node tools/film.mjs check` once if any src change is made (baseline out/check-t15zb2-s194.log,
   fail set 7); then tick T15z-b2 AND T15z-b (both Done-whens met once the sheets look good).
3. T15z-b3 remains: its item (a) is partly superseded - the retyped banner groups (S09/S10/S11/
   S13/S14) now come from the CY centre-scaled solver; S12 banner2026 kept its OLD (y-from-0) deep
   track and its f399 9% bad is the 1 behind bad. Decide: retype the S12 banner group from a
   CY-model solve or accept the 1 bad (cap 15).

## Blocked / not to re-prove (carry forward)

- T15o `skyline`: UNREACHABLE (s186/187 Path C). Do NOT spend a session re-proving.
- T15n2 `colour` (mean <=10 AND worst <=17): BLOCKED behind T19 (S05 pose, f126) and T29 (S16 map,
  f526); mean 11.0. Its other lines pass.
- The backdrop cannot be reduced by removing decor trees (load-bearing for trees/dark share).
- S03 skyline unreachable; do NOT re-try static decor on S03 without close-left-tree parallax. (s187)
  S12 mid-row push-back committed; do NOT re-try.
- The decor tree rows (S09-S14) are load-bearing (trees/dark/backdrop) - do NOT move them to make
  the far row visible; move the THINGS in front (this session's mechanism).

## Gate semantics (carry forward)

- behind (T15z-b2, PASS 1/62 bad): 62 `far` boxes S09-S14, cap <=15 bad (>=75% within 8% of
  picture height AND size x0.5-x2). MEASURE has NO occlusion: faithfulness is only on the sheets.
- extra (T15z-b, PASS 0): cap 2. A thing counts when its box is >=1% of the screen at a KEY frame
  with no boxes/covered/far entry for it; far boxes are <1% except the S09 258 banner (1.26%,
  exempt at 258). stay skips F.objects AND userData.thingPart AND flat meshes; scale->0 windows
  are the clean way to hide a thing.
- track (T15z-a, PASS 4/22 misses): dips() = tools/film.mjs line 193; replica scripts/t15za-dips.py.
- smooth (PASS); skyline (T15o, open FAIL); backdrop (PASS 70/359, cap 71, REAL margin 1,
  scripts/t15o-backdrop.py); forest (PASS 3/14); trees (PASS 13/13); pines (PASS 3/15, replica
  UNFAITHFUL for S12); things (PASS 12/12 - ZERO MARGIN); front (PASS 1/259 = at cap frontMiss 1);
  seen (PASS 7/259); stay (PASS 0); spruce (PASS): notch-probe scripts/notch-probe.js before any
  full check after touching tree.js.
- Failing under the CURRENT tool that are OTHER tasks' (do NOT fix inside T15z-b2/b3 unless they
  own them): cloth, soft, spray, map (T29); alike (T15t); colour (T15n2/T19/T29); skyline (T15o).

## Calibration / gotchas (carry forward)

- (s194) the occlusion audit must sample each thing's OWN DRAWN box: the on-snow solve drifts the
  centre ~4-8% of picture height BELOW the far box (within the 8% gate, not within the far-box
  region); sampling the far box measured the drift, not occlusion (first post-fix audit read 17
  visible). scripts/t15zb-occl.js now dwalks the drawn box.
- (s194) clamp-deception: the gate/score clamp boxes to the frame, so a giant object clipped to a
  sliver at the top edge reads as a perfect size match (f477 S14 snowman, 339 px tall). The solver
  now rejects unclamped boxes >10% outside the frame or k_unc outside x0.5-2.
- (s194) S14's cameras sit at z ~ -7 and S12/S13's at z ~ -13..-7, so "z = +6" solves are NOT
  near-camera giants there; always check dist from campos(f), not the raw z.
- (s194) mix rule: retype a whole (shot,thing) group only when all its far frames solve gate-OK in
  front; a group with one sky-band BAD frame keeps deep tracks (a front/deep mix slides the thing
  through foliage between keys).
- (s193) the banner cloth scales about its OWN centre: clothParts group at y 1.36, main.js sets
  clothParts scale (s, s*fy, s) and g.scale = scaleRoot (1 outside S16). CY = {"banner2026": 1.36,
  "banner2027": 1.36} in scripts/t15zb-place.py / -place2.py.
- (s193) place tracks use track() (array keys, clamps outside); scale windows use trackLinear
  (returns 1 OUTSIDE its key range - the track must run to the shot ends or the value snaps to 1).
- (s193) verify eval walk must use the GATE's sampling: step = max(1, floor(n*inst/4000)),
  i += min(step, max(1, floor(n/24))) - a coarser step misses cloth extremes.
- (s192) `stay` skips every F.objects mesh; scale->0 is the clean way to remove a thing from
  `extra`. The `behind` far boxes of one thing MOVE within a shot (original camera pans) - per-frame
  place tracks are the answer.
- (s191) track band darkness is limited by DEFOCUS (rider focus 7 m vs band 18 m, ~6 px CoC);
  trackTex is ONLY for the abs pool; grooveTex is the shared carve.
- (s190/189) dips() screen-horizontal requirement + camera-scatter forensics in decisions s189/s190.
- (s185) out/t15o-s12-data.json STALE; prefer scripts/t15o-attr.py.
- (s182) removing a pure-extra tree is cleaner than pushing it back for forest.
- (s179) stills ~1 s each at --samples 4 once Chrome is warm; render a shot's keys in one call.
- (s176) treeGeometry's rng stream is global: value-only edits keep it intact.
- (s174) s10.js `focusDist`+`focus` pin: ANY head-position change re-blurs every shot without it.
- (s169) the map's light is a package; decor `nosh:true` = castShadow OFF only; applyLight accepts
  track functions; mod.snowTint tints the ground; mod.bloom is [uB1,uB2].
- (s168) furrow windows f522-540 read tree-shadow contrast; S16/S17 lens 0.005; mod.blur separate.
- (s165) sky reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } (camera = WORLD matrix).
- (s160) sky gradient smoothstep(0.0,uReach,d.y); default hor #c9c2c1. Sky dome = unlit ShaderMaterial.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6deg,197..202}; S08 232/234
  ground misses baseline-own. Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler
  order YXZ. Crouch channel does NOT reach body transform. Grazing cameras: vertical world motion
  ~240px/m.
- THE #1 GOTCHA (forest gate vs dark sky): every mod.sky top must RENDER to L>=46 (S15 settled at
  #386084).
- (s162) offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, notch-probe.js,
  t15o-skyline.py / t15o-fit.py, forest-loop.py, t15o-backdrop.py, t15o-proj-s12.py, t15o-delta.py,
  t15o-attr.py, t15za-dips.py, t15za-fit.py, t15zb-place.py, t15zb-place2.py, t15zb-mix.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground
  timeout 600 (`node tools/film.mjs check > out/check.log 2>&1; tail -1 out/check.log`).
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked
  reference/. Page gets HTTP 403 on /reference; out/ is fetchable. shots/ and out/ are gitignored.
  reference/frames named NNN.jpg (3 digits); stills shots/still/NNNN.jpg (4 digits).