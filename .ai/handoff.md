# Handoff

## Current state (session 196 end)

**T15z-b3 is DONE and ticked [x]** (accept-with-note branch of (a), decisions s196). The whole
T15z-b family (T15z-a, T15z-b, T15z-b2, T15z-b3) is now closed. The S12 banner2026 place/scale group
is deliberately LEFT on its s193 y-from-0 deep track and its single `behind` bad (S12 banner2026 at
f399, 9% off) is a PERMANENT accepted residual: the CY centre-scale solve (out/t15zb-place3.txt ==
out/t15zb-placeA-s194.txt) gives f399 d=9.5% > 8% cap (a sky-band box, unreachable on flat snow),
and its f393 sits FRONT (z=-28) while f399/414/426 stay DEEP (z~-80) - the front/deep mix the
mechanism forbids (slides through the decor wall between keys; would flip the s195-accepted hidden
state to visible). S09/S10/S11/S13/S14 banner2026 were already retyped in s194 from the front CY
solve. No src change this session; a FRESH full check (out/check-t15zb3-s196.log) confirms the state:
fail set IDENTICAL to s194 (7: cloth, map, skyline, alike, soft, spray, colour - all other tasks'),
58 PASS, behind 1/62, extra 0, things 12/12, front 1/259, seen 7/259, errors none.

MECHANISM (all kept, for reference only - the far-row work is closed): scripts/t15zb-occl.js
(raycast audit over each thing's OWN drawn box, `node tools/film.mjs eval "$(cat scripts/t15zb-occl.js)"`),
scripts/t15zb-place2.py (occlusion-constrained solve: DLIM = min tree-hit distance - 3 m, plus
unclamped-box guard), scripts/t15zb-mix.py (whole-(shot,thing)-group retype rule: retype only when
EVERY far frame has a gate-OK front solve), scripts/t15za-dips.py, scripts/t15o-*.py replicas.
Typed place/scale tracks live in src/shots/s09..s14.js (`place` + `scale` per thing).

## What the next session does

T15z-b3 is the first `[ ]`... no - it is now `[x]`. Pick the first `[ ]` task whose dependencies are
`[x]` per the loop rule. The open gates that are NOT T15z's own and are still failing belong to
other tasks: `alike` (T15t), `skyline` (T15o - UNREACHABLE, do NOT re-prove), `colour` (T15n2 -
BLOCKED behind T19/T29), `cloth`/`map`/`soft`/`spray` (their own tasks). T15t (the eight things and
the lettering) is a large, well-specified task with a clear per-thing recipe in tasks.md; it is a
likely next pick if no dependency blocks it. There is no `[~]` partial task left ahead of it.

## Blocked / not to re-prove (carry forward)

- T15z-b3 S12 banner2026 f399 (9% off): ACCEPTED permanent residual of `behind` (1/62, cap 15).
  Do NOT re-solve it (the CY solver already proved it unreachable: d=9.5% > 8%) and do NOT retype
  the group (front/deep mix slides through foliage + flips the s195-accepted hidden state). See
  decisions s196. The rest of the T15z-b family is closed - do not reopen the far-row work.
- T15o `skyline`: UNREACHABLE (s186/187 Path C). Do NOT spend a session re-proving.
- T15n2 `colour` (mean <=10 AND worst <=17): BLOCKED behind T19 (S05 pose, f126) and T29 (S16 map,
  f526); mean 11.0. Its other lines pass.
- The backdrop cannot be reduced by removing decor trees (load-bearing for trees/dark share).
- S03 skyline unreachable; do NOT re-try static decor on S03 without close-left-tree parallax. (s187)
  S12 mid-row push-back committed; do NOT re-try.
- The decor tree rows (S09-S14) are load-bearing (trees/dark/backdrop) - do NOT move them to make
  the far row visible; move the THINGS in front (the s194 mechanism). The open-snow read of the
  S12/S14 far row is NOT reachable while the wall stays (decisions s195).
- The f452-454 S12 tail gap (row absent at f454 though visible at 450) is intentional extra-defence
  scale->0 windows; keys.json boxes no thing but wreath/house/rider at 454. Do NOT "fix" it.

## Gate semantics (carry forward)

- behind (T15z-b2, PASS 1/62 bad, CLOSED): 62 `far` boxes S09-S14, cap <=15 bad (>=75% within 8% of
  picture height AND size x0.5-x2). The 1 bad is S12 banner2026 f399 (accepted, decisions s196).
  MEASURE has NO occlusion: faithfulness is only on the sheets.
- extra (T15z-b, PASS 0, CLOSED): cap 2. A thing counts when its box is >=1% of the screen AREA at a
  KEY frame with no boxes/covered/far entry for it; far boxes are <1% except the S09 258 banner
  (1.26%, exempt at 258). stay skips F.objects AND userData.thingPart AND flat meshes; scale->0
  windows are the clean way to hide a thing (trackLinear must span the shot end).
- track (T15z-a, PASS 4/22 misses, CLOSED): dips() = tools/film.mjs line 193; replica
  scripts/t15za-dips.py. smooth (PASS); things (PASS 12/12 - ZERO MARGIN); front (PASS 1/259 = at
  cap frontMiss 1); seen (PASS 7/259); stay (PASS 0); spruce (PASS): notch-probe
  scripts/notch-probe.js before any full check after touching tree.js.
- Failing under the CURRENT tool that are OTHER tasks' (do NOT fix inside T15z work unless they
  own them): cloth, soft, spray, map (T29); alike (T15t); colour (T15n2/T19/T29); skyline (T15o).

## Calibration / gotchas (carry forward)

- (s196) the S12 banner2026 group is on the y-from-0 deep track ON PURPOSE (accepted); its f393 is
  HIDDEN behind the decor wall (s195 sheet-accepted). Do not "correct" it to the CY front solve.
- (s195) the compare sheets for a shot can be STALE after a track retypes in another session's
  commit - compare prints "-> shots/compare/Sxx-N.jpg"; check mtimes against the last commit that
  touched src/shots/ before trusting a sheet.
- (s195) the s194 scale windows zero passed things after their last far frame (banner 428,
  bell/bauble/gift 416, snowman/stocking 452 in s12.js) - that is why the S12 far row is absent at
  f452-454 even though visible at 450. Intentional (extra defence); do not "fix" it.
- (s194) the occlusion audit must sample each thing's OWN DRAWN box: the on-snow solve drifts the
  centre ~4-8% of picture height BELOW the far box; sampling the far box measured the drift.
- (s194) clamp-deception: the gate/score clamp boxes to the frame, so a giant object clipped to a
  sliver at the top edge reads as a perfect size match. The solver rejects unclamped boxes >10%
  outside the frame or k_unc outside x0.5-2.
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
  reference/frames named NNN.jpg (3 digits); stills shots/still/NNNN.jpg (4 digits). keys.json
  frames are 720x1280 PORTRAIT; its `absent` list is only [[banner2027,488,496]].