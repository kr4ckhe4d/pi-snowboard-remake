# Handoff

## Current state (session 177 end)

**T28 is [x] DONE.** Full check out/check-t28-s177-run1.log: 55 PASS / 6 FAIL - the fail set is
exactly the s176 set minus `spruce`: behind, extra (T15z), skyline (T15o), alike (T15t), track
(T15z), colour (T15n2, LAST). `spruce` PASS (outline 0.043 off, snow per quarter 1.00 0.40 0.29
0.30, swing 0.19, notch inside 0.16), `pines` PASS (3 of 15 miss), `trees` PASS (1 of 13),
`forest` PASS (2 of 14: S03 0.69, S10 0.70), `black`/`seen`/`front`/`player` PASS (60 fps),
`things` 11 (may stand at 14), **backdrop improved 71 -> 69 of 359** (limit 71 misses, margin
now 2), errors none. Commit 0c626ff (+ the tick/decisions/handoff commit).

The notch cure, two value-only edits in src/models/tree.js (the seeded rng stream is intact -
no rng draw added or removed anywhere):
- the two top bough layers (i >= 10): `Rt = rad(y) * 0.4` (was 0.75) and `w *= 0.4`. Their
  crossed strips, 0.9-lerp lumps and hanging sprigs now sit fully INSIDE the tip cone. At
  Rt 0.75 the strips sat on the cone surface and poked past it laterally (tangential extent
  ~0.43 w for the +-1.05 rolls); the alphaTest 0.40 needle edges jittered the silhouette width
  row by row -> the notch. Inside: notch 0.000 at yaw 0/60/120 (was 0.24-0.40), and the top
  quarter's dark fir disappeared -> Q1 0.682 (below its 0.7 floor!) -> 0.999.
- tip cone belly: `r *= (1 + 0.16 * sin(pi * u))`, zero at the point (u=0) and rim (u=1),
  +16% at mid. With the strips hidden, line[0] (width at 13% of H from the tip) had fallen to
  0.155 vs the 0.15 floor - too thin against JPEG edge noise on the low-contrast snow cone;
  the belly lifts it to 0.177 (outline dev 0.047 -> 0.043). The profile stays monotonic so the
  width curve keeps NO dip; firIn (clamped under the OLD profile) stays hidden.

A CONCURRENT session committed 7347681 mid-session (new gate lines stay/soft/spray/smooth +
tightened cloth/map for T29). Re-run with the current tool: out/check-t28-s177-run2.log -
12 of 65 fail: the six above PLUS cloth (S02 jacket #2b0f3f vs #23215b), map (lit trail 22 px
wide at half brightness, greeting strokes too fat) and the four new T29 lines (stay 26 frames,
soft 34 of 91, spray 14 of 20, smooth) - all of them measure things T28 does not touch and the
other session's commit message says they fail on the current film by design (T29's baseline).
Every T28 gate passes in run2 too: spruce 0.043 / 1.00 0.40 0.29 0.30 / 0.19, pines 3/15,
trees 1/13, forest 2/14, black, seen, front, player 60, backdrop 69/359, errors none.

Verified offline before the check: scripts/notch-probe.js (moved into the repo from /tmp -
prints per-yaw notch + the top-27% width curve) 0.000 everywhere; scripts/spruce-gate.js
(wide/line/quarter/swing; it does NOT measure notch) wide 0.461, line dev 0.043, line[0] 0.177,
quarters 0.999/0.402/0.287/0.304, swing 0.194. Then the 20 replica frames re-rendered
(--samples 4, log out/t28-stills-s177.log) and scripts/t28-pines.py: 2 BAD of 7 - S01 l 13.8 /
w 10.2 and S08 w 18.7 / n 6.3 (the same two shots the gate's 4-miss budget covers; each moved
~1 worse than s176 from the hidden top fir - accepted). Done-when sheets LOOKED AT this
session: `object tree` and `compare S04 S06 S09`.

## What the next session does

1. Pick **T15o** (trees and hills against the sky, `skyline`): it is the first `[ ]` whose
   dependencies are done (T15n2 `[~]` is deferred LAST per s170). Read its entry in
   .ai/tasks.md and the `skyline` part of tools/film.mjs; the 45-column outlines of every key
   frame of both films are in out/check.json under "skyline". run1 numbers: S01 11.2% (at 0,
   x 64-336 the sky ends at y 304 instead of 73), S03 14.4 (77), S04 11.8 (108), S05 8.8
   (120), S06 8.0 (144), S08 9.7 (212), S09 7.7 (272), S15 7.8 (488); limits: mean <= 7%,
   4 shots may miss, none over 11%. The original: groups of trees of very different height
   with gaps, and behind them two to four big round snow hills (sunlit left #e6dedf, violet
   grey right #b7b3c6, 200-500 px wide); yours is an even row of equal trees on an empty sky.
   S04 f96-114 wants bright snow + blurred banner behind the snowman, NOT a dark tree wall.
   Done when: `check` passes skyline, forest, trees, pines, seen, front, player and things,
   backdrop, colour are no worse. NOTE: the s177 tree edits moved the skyline numbers slightly
   (cone belly + hidden top strips) - skyline was already failing, re-read out/check.json.
2. `forest` stands at 2 of 14 misses (S03 0.69, S10 0.70; budget 3, floor 0.5) and `trees` at
   1 of 13 (S01 11.8% vs 29.3%; budget 2): T15o's row/hill work must not push either over -
   scripts/t28-darkshare.py prints the `trees` gate's dark share per frame, scripts/t28-cellprobe.py
   the fir-cell band shares.
3. Full check, foreground, timeout 600:
   `node tools/film.mjs check > out/check-t15o-sNNN.log 2>&1; tail -3 out/check-t15o-sNNN.log`.
   Fail set at session start (current tool): behind, extra, cloth, map, skyline, alike, track,
   stay, soft, spray, smooth, colour (12 of 65). WATCH backdrop
   (69/359, margin 2) and the S10 calm point (56,252) after ANY change that moves tree pixels
   near S10 or the sky/snow boundaries.
4. Residuals T28 left for T15o/T19 (do NOT re-fix them inside other tasks): the tip cone reads
   cleaner and longer than the original's textured tip at close range; a colour step under the
   cone rim (the 7 rim lumps are wider than the cone base); faceted pillows; flat needle detail
   (= T19); the S09 row reads denser and more uniform than the original's few-big-trees-left +
   sparse-slender-row-right (= T15o placement/density).
5. Finish per AGENTS.md: tick, handoff, commit, task_complete.

## Gate semantics (carry forward)

- backdrop (FRAGILE, PASS at 69/359, limit 71 misses): calm() medians of 48 px regions at keys.json
  calm points, Lab distance <= 10. The gate's drawImage 48->16 downscale behaves like CENTER-point
  sampling; box-average resampling in Python can HIDE a flip - reproduce flips with center sampling.
- spruce (T28, PASS): wide/line/tip/quarter/swing via scripts/spruce-gate.js; NOTCH only in the full
  check (limit 0.16) - measure it with scripts/notch-probe.js (per-yaw notch + the top-27% width
  curve; the gate's formula is tools/film.mjs line 189: tw = widths of the top 27% of silhouette
  rows, smoothed [1,2,1]/4, sum over local minima (ts[i] <= ts[i-1] && ts[i] < ts[i+1]) of
  1 - ts[i]/min(max before, max after) when > 0.03). A GLOBALLY MONOTONIC width curve gives
  notch ~0 even with the cone's 5% wave: on a rising curve max-before ~= ts[i], so d ~ 0. Dips
  are only counted where the curve had risen before and draws back in.
- pines (T28, PASS at 3/15 miss): per shot over its key frames: L percentiles [10,25,50,75,90] mean
  |d| <= 12, needle (a,b) median distance <= 7, snow (a,b) median distance <= 8, <= 4 of 15 shots
  may miss; fir CELLS gate it (cells >= 12 else the shot is skipped). Replica scripts/t28-pines.py;
  the gate's `white` threshold (5%/97% L percentiles of the tree pixels) COUPLES the snow tone to
  the spruce quarters - move tree snow albedo/fill only with both probes re-run.
- joined (T27, PASS), hem (T27, PASS), neck (T15y, PASS), build/legs/feet (PASS), calm (T26, PASS),
  ground/touch (PASS): semantics as in the s175/s176 handoffs, all still passing at s177 run1.
- colour (FAIL, T15n2 LAST): mean <= 10 AND worst <= 17; s176: 10.6/18-ish.
- map gate 6 subchecks (probe scripts/t15r-map.py); sharp edge ratio >= 0.55 <= 4 misses; furrow
  cap 1 miss (f530 spent, do not chase).
- Failing now under the CURRENT tool (65 gates, run2): behind, extra (T15z), cloth (T29), map
  (T29), skyline (T15o), alike (T15t), track (T15z), stay, soft, spray, smooth (T29), colour
  (T15n2, LAST). Under the session-start tool (61 gates, run1): the six without cloth/map/stay/
  soft/spray/smooth. T29 owns cloth/map/stay/soft/spray/smooth; do not "fix" them inside other
  tasks and do not treat their failure as a regression.

## Calibration / gotchas (carry forward + NEW from s177)

- NEW (s177): the spruce notch is a WIDTH-CURVE test over the top 27% of silhouette rows; anything
  that jitters the silhouette edge row by row (alpha-cut strip edges poking past the cone) reads as
  dips. Keep the top quarter's geometry SMOOTH and MONOTONIC in width: cone + rim lumps only, top
  bough layers hidden inside. scripts/notch-probe.js is in the repo now - run it before any full
  check after touching tree.js; scripts/spruce-gate.js does not include notch.
- NEW (s177): Q3 (third-quarter snow share) sits at 0.287 vs its 0.28 floor - a s176 tone-batch
  artefact (darker needles move the gate's white threshold), passing but thin; the s177 edits do
  not touch the rows it measures.
- NEW (s177): backdrop margin is 2 (69/359). Tree-pixel changes near S10 calm points and the
  sky/snow boundaries can flip it; check the log line "backdrop ... of 359 places" every run.
- (s176) the spruce gate's tree() test is a Lab DISTANCE from the stage background pixel (6,150):
  any tree tone within 5 of the background L is excluded from the silhouette. Light bg #dfe3e6
  (L 90) excludes only L 85-95 pixels; a mid-grey bg excludes needle mid-tones (worse).
- (s176) scripts/t28-cellprobe.py prints per shot/frame the Lab band shares (<46 / 46-58 / >58)
  and medians INSIDE the kept fir cells of original vs remake; scripts/t28-darkshare.py prints the
  `trees` gate's dark share (above-horizon L<42 outside skip boxes) per frame.
- (s176) a warm MUTED fill (Lab ~ -5,+6) mixes with the shade; a saturated one (#5f6e48) DOMINATES
  it. fillT sets whether fill dominates: with noCut and albedo ~0.01 linear, fillT above ~0.04
  dominates the shade.
- (s176) treeGeometry's rng stream is global: the s176/s177 edits deliberately changed only
  values/formulas, so the stream is intact; any loop with rng draws would reshuffle every seeded
  choice.
- (s176) LatheGeometry winding, setXYZ chaining, interior clamping under the tip cone,
  decorCache raycast blind to instanced trees, shadow cameras fixed frusta, DoF follows the head
  only: as in s174/s175.
- (s174) s10.js `focusDist` + `focus` pin: ANY head-position change re-blurs every shot without a
  focus pin - watch backdrop and portrait after rider changes.
- (s173) unifyRider's 7th arg hemXY; the ground trick scales rider.root about the camera AFTER
  unifyRider; bridgeLegs tuck shifts body.position.y AFTER unifyRider when the hip->boot span > 0.403.
- (s170) ground trick target `a` is POST-TRICK; contactFade = clamp(1 - a/0.45).
- (s169) the map's light is a package; decor `nosh: true` = castShadow OFF only; applyLight accepts
  track functions; mod.snowTint tints the ground; mod.bloom is [uB1,uB2].
- (s168) furrow windows f522-540 read tree-shadow contrast; (s166) groove extension straight +z;
  S16/S17 lens 0.005; mod.blur separate. (s165) sky reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s161) window.__dbg = { decorCache, scene, camera, THREE }; shadefill contract: fillMat writes
  m.emissive, records userData.fillEm; applyLight restores fillEm outside S02; fillT lowers the
  emissive floor, noCut keeps the albedo, fillCol overrides the fill hue, nofill skips the fill.
- (s160) sky gradient smoothstep(0.0, uReach, d.y); default hor #c9c2c1. (s159) three r187 has NO
  per-object light masking. Sky dome = unlit ShaderMaterial (src/sky.js); only S02 has sunAmt>0.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry
  change; NEVER --only before typing.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234
  ground misses baseline-own. Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler
  order YXZ. Crouch channel does NOT reach body transform. Grazing cameras: vertical world motion
  ~240 px/m at 8 m.
- THE #1 GOTCHA (forest gate vs dark sky): every mod.sky top must RENDER to L>=46 - the pines and
  firs() detector reads rendered L<46 & |a|<16 as fir. S15 settled at #386084 (L46.3).
- (s162) offline gate replicas: t15n2-dark.py, t15n2-things.py, t15n2-probe.py, t15n2-cloth.py,
  t15n2-skyfit.py, t15n2-pipe.py, t15n2-reachfit.py, t15r-map.py, t15r2-colour.py, t15r2-rowfit.py,
  t28-pines.py, t28-cellprobe.py, t28-darkshare.py, + NEW scripts/notch-probe.js (in-page, run via
  `node tools/film.mjs eval "$(cat scripts/notch-probe.js)"`).
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log
  at start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min
  foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked
  reference/ (still/eval work with it). Page gets HTTP 403 on /reference; out/ is fetchable.
  shots/ and out/ are gitignored. reference/frames named NNN.jpg; stills shots/still/NNNN.jpg.
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`