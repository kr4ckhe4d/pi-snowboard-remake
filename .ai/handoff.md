# Handoff

## Current state

**T15s is [x] (done this session, session 146).** The spruce was rebuilt: the thin white tip cone is
now a BLUNT cap of 9 overlapping snow lumps (`rr = 0.056 + 0.135*(1-t)^1.25`, stacked y 1.40..2.02),
the bough snow is egg-shaped clumps on the outer half (`pr = (0.095 + 0.07*f) * rng(0.75,1.25) *
(i<=1 ? 1.7 : 1)`, lerp 0.66, plus a 45%-chance small neighbour at lerp 0.9), the canopy body frustum
widened to `Rt*0.5, Rt*0.95, h 0.52`, and the whole tree widened `Rt x1.25` so the film's trees read
as full green cones. The needle texture was desaturated to grey-green (base `#414741`, dashes a
grey-green set) and the snowy fir tint darkened to `#5b6764`, snowy snow to `#c8c2cf`.

Done-when verified with full check `out/check-t15s-j.log`: **spruce, forest, trees, black, player
all PASS**; things improved 13 -> 12 (PASS). Fail set fell 15 -> 13 (only other-task lines remain:
feet behind extra map backdrop skyline pines shade alike sharp furrow track colour). pines GATE still
fails on lightness (T15n's clause) but the T15s clause "needles+snow a/b right in >=10 shots" is MET
at 11 (bad-on-a/b = S04 S05 S06 S08 only). `object tree` and `still f90 f240` looked at.

**Fast iteration tool added: `scripts/spruce-gate.js`** - an in-page replica of the gate's `fir()`.
Run `node tools/film.mjs eval "$(cat scripts/spruce-gate.js)"`; it stages the tree at yaw 0/60/120 and
returns averaged wide/line/quarter/swing, reproducing the gate's numbers exactly (~10 s vs a 4-min
check). Tune geometry against it, confirm with a full check. Final: wide 0.52, line avg 0.04 off,
quarter 0.90 0.61 0.32 0.38, swing 0.20.

**The next task is T15y** (feet/jacket, the only next `[ ]`; T15n, T15o, T15z, T15t, T15r follow).

## What the next session does

Take **T15y**. It adds the `feet`/`neck` marks and re-folds the rider (legs to 0.5, jacket shorter
along its own axis to x0.74, then legs 0.2, then slide head), putting everything but head/legs in a
group scaled about the hips; needs `body.userData.legs` and `body.userData.neck`. A trial went 21 -> 4
feet misses. Re-solve the gaze at f126/f134 after; f204/f333/f339 need their own look. Do NOT edit
tree.js for this task (T15s is closed); the spruce is settled.

## Gate semantics that decide work (verified by reading tools/film.mjs)

- spruce: `stage("tree")` at yaw 0/60/120, averaged wide in [0.36,0.62], line avg <=0.08 off
  [0.21,0.41,0.57,0.66,0.75,0.88], firTip line[0]>=0.15 line[1]>=0.32, quarter in [[0.7,1],[0.37,0.72],
  [0.28,0.62],[0.24,0.52]], swing <=0.23. Now passing with margins.
- trees: per shot MEDIAN scan.o.dark/scan.m.dark, fail if m<0.5*o, 2 misses (now S01 13.9/29.3,
  S03 9.7/22.4). scan.dark = L<42 above horizon. Driven by visible GREEN area: widening the tree +
  desaturating/darkening needles raised it; MORE SNOW lowers it (snow hides needles). Do not add snow
  or lighten needles without re-checking trees.
- forest: 18x32 cells, agreement >=0.7, 3 misses, none <0.5 (now S10 0.51, S15 0.60).
- black: <=4 points above original (3: S02 49/39/32). The dark-look snow is dark and CARRIES the trees
  share - do not lighten it to #8d8794 (would drop trees to 3 misses); its black lumps sit inside the
  3-point allowance.
- things: 12/13 now PASS. pines: gate fails on lightness (T15n); a/b-good = 11/15 (S04 S05 S06 S08 are
  shade-lit trees reading blue needles - a lighting effect; raising fir fillT would regress trees).
- This session's fail set (13): feet, behind, extra, map, backdrop, skyline, pines, shade, alike,
  sharp, furrow, track, colour.
- Gates that fail until their task runs (do not read as regressions): feet/behind (T15y), skyline
  (T15o), pines-lightness/shade/colour (T15n), track/extra (T15z), alike/map/sharp/furrow (T15t/T15r).

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-solve
  (scripts/solve-head.mjs + scripts/type-head.mjs; NEVER --only before typing).
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set; watch
  face/portrait/place/skin/neck/things.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes - do not revert blindly; jacket
  keeps #242955; boot albedo #182545 with fillT 0.045 / fillCol #3a3f5e - do not brighten.
- shadefill: fillT raises the albedo cut; a mapped material with a raised fillT and no noCut goes
  indigo in shade (session 142). fill colour for mapped materials = the map's mean colour; the fir's
  shade reads blue under the sky fill in S04/S05/S06 - raising fillT fixes b but regresses trees.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202}; S08
  232/234 ground misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve; the HEAD solve has no such baseline.
- S05 120/134 carry the upright-vs-lean POSE residual (T19's colour clause), face fully visible.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen without re-probing.
- Boot toes point along the board's LOCAL Z (rig convention the gates accept).
- T15w3 portrait cells 32/39 (hood rim over cheek), 339 S10, 204 S07: scripts/portrait-score.py ranks
  variants; the remake box must be RE-MEASURED per pose variant; face gate |x-w0|,|y-w1| <=0.13, tilt 15.
- scripts/size-probe.mjs, solve-head.mjs, solve-lean.mjs, portrait-score.py, spruce-probe.js,
  spruce-gate.js (NEW, the fast spruce-gate replica), cam-proj2.py, forest-loop.py: reuse, do not rebuild.
- TWO other sessions may run film.mjs against copies: never run two checks at once, guard with
  `pgrep -fx "node tools/film.mjs check"`, verify with `ps -eo pid,etime,command | grep "[f]ilm.mjs"`
  before trusting a log; start Chrome only through tools/film.mjs; never kill by name.
- A FULL check takes ~3-5 min; run it in the foreground with a timeout of 240+ s
  (`node tools/film.mjs check > out/log.log 2>&1; tail -1 out/check.log`), never background+sleep.
- reference/ is UNTRACKED (68M): a git worktree of an old commit cannot run the check. To test an old
  src state, check out just the changed src files from that commit, run, restore.
- The spruce is settled: wide 0.52 (ceiling 0.62), line/quarter/swing all in range. Any future
  silhouette change re-probe with scripts/spruce-gate.js AND re-check trees/forest (snow vs green is
  the binding trade-off).