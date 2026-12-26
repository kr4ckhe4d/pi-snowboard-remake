# Handoff

## Current state (session 151 end)

**T15y is [~] with EVERY GATE IN ITS DONE-WHEN PASSING.** Full check out/check-t15y-s151-r2.log
(14 fail = the session-start list minus feet; the ONLY diff vs out/check-t15y-s150-base.log is
feet FAIL->PASS): feet 7/96, neck, build (q0 1.13/q1 0.61), face 85/85, portrait 10.5, rider,
cloth, hands, chest, ground, lean, slope, **things 12 (PASS)**, errors none, alike 8/8 (pre-existing,
T15t - identical numbers in base/r1/r2 logs, NOT caused by this session's edits).

Geometry at session end (commit 64bdb6f):
1. `src/models/capybara.js` unifyRider: torso sj remap `SJ_MIN = 0.60, SJ_SHIP = 0.74` (dropMax,
   torsoEff, Lmin, head slide at the shipped x0.74 cap - the remap is the jacket's LOOK only);
   bridgeLegs `mg = L > 0.20 ? 0.05 : 0.02` (restored as shipped - session 151 proved the margin is
   byte-irrelevant to the stocking pool: stills with mg 0.02 were IDENTICAL at f231/239/240).
2. `src/models/stocking.js` knit material ONLY: albedo CRIMSON "#40001c" UNCHANGED, cuff untouched,
   but `fillT 0.015` + `fillCol "#8a3a56"` (was fillT 0.012, no fillCol). This is what put `things`
   back to 12: the original's shaded side of the knit is a lifted pink-mauve (B 18-26 in-film), the
   remake's shade fell to near-black (B 0-9); the mauve emissive floor lifts the shade into the
   original's dark/mauve pair. Do NOT revert fillT/fillCol, and do NOT brighten CRIMSON: an albedo
   brightening (#460727 + fillT 0.02 + fillCol #6a1030) was oracle-tested and REJECTED - things 14
   (extra #8b042d 62%, new lack #510016): the original's in-film crimson is FLAT DARK (median
   (76-91,0,22-26) at f212/222/231, lit:shade spread only 1.2x), so albedo chasing per-frame medians
   overfits.

How the regression was owned (for the record): the s150 remap changed only 2-5 of the 3200 pool
pixels at f231/239/240 - the RIDER'S SHADOW on the stocking (shorter jacket silhouette -> lighter
shade cells inside the stocking box); the gate's 5-seed k-means lands in a different basin on them
and base sat at exactly 12 = LIMIT.thingsMiss, so the extra entry (#7e0523 46%) is a chaos flip at
the cap. Handoff lever (a) from session 150 (skip the remap when the jacket axis is far from the
board upright) is DEAD: measured ang(body +Y vs board normal) = 0 deg at f231/239/240 and 42.9 deg
at f444 (the feet flip frame); sj is saturated 0.6 at all of them. scripts/things-pool.py (new)
reproduces the gate's mixAdd pool + grouping in Python but is NOT a gate substitute (it reads 0
stocking entries where the gate reads 1-2); use it only for per-frame colour measurement, and use
full-check oracle runs for the gate verdict.

## What the next session does (in order)

1. **T15y finish (small):** look at the already-generated sheets `shots/compare/S12-rider-1..3.jpg`
   and `shots/compare/S13-rider-1.jpg` (read tool); then re-measure boots% and the trouser strip at
   f126, f345, f354, f414, f459 with `scripts/feet-cover.js` on the CURRENT geometry (s149 numbers:
   126 boots 86-90% Y, 345 only 39% N, 354/414/459 Y thin - re-confirm); then write the yes/no
   answers into the handoff and tick T15y [x] in .ai/tasks.md (zip with puller YES s147, two cords
   YES, two pockets with zips YES - the jacket detail meshes are unchanged since s147; they sit in
   the torso group so they compress with sj but are present). S05/S10 sheets were looked at this
   session: S05 120/126/134 carries the known T19 pose residual (remake crouches where the original
   stands) plus the compressed-ball jacket; S10 333/339/342/345 crouch/spin reads with boots and a
   trouser strip visible.
2. If the sheets hold: T15y [x]. Remaining fail set is other tasks': there/touch (T25), behind/extra/
   track (T15z), skyline (T15o), pines/shade/backdrop/colour (T15n/T05c), alike/map/sharp/furrow
   (T15t/T15r/T25). Then pick the next [ ] task whose deps are [x] (T15n shade/sky/S02, T15o
   skyline, T15z behind/extra/track, T25 touch/there are open).
3. `alike` 8/8 (cap 2 misses) is the single worst pre-existing line; its worst cells (gift 9.1/7.5,
   snowman 14.6/10.5, bauble 15.3/12, stocking 14.1/8, bell 13.7/10.5, wreath 13.3/10, beanie
   8.5/6.5, house 13.3/9.5) are per-cell colour mismatches of the PROPS in their boxes - a candidate
   new task (prop cell-colour calibration) if no task owns it; T15t owns `alike` per the tasks list.

## Gate semantics that decide work (verified by reading tools/film.mjs)

- feet: per key frame (f <= 516, boot px >= 60): a = boot px not covered by body+legs / boot px >=
  0.65, b = trouser px / boot px >= 0.12; at least 92% may show (<= 7 of 96). HEAD is a child of
  body => counts as body coverage. The gate's regime needs the warm-up recipe for
  scripts/feet-probe.js (warm-up sweep OUTSIDE the probe, in the same eval, with
  `window.__NOWARM = 1`; hooks `window.__VP` re-solve trouser sy/sxz + torso sj; `__NOHOOK = 1` =
  shipped geometry). scripts/feet-gate.js reads the fresh regime and ranks variants wrongly - never
  use it for marginal frames. 97-frame list in /tmp/fr97.txt (recreate from the handoff if gone).
- things: per-thing colour shares in its box over all its key frames (mixAdd pools 20x20 LAB samples
  of the centre 80% of each key frame box; original box from keys.json, remake box measured); <= 12
  wrong entries (lack: remake share < .5x original's; extra: original share < .4x remake's) over 8
  things. Rider pixels inside a thing's box count. BASE SITS AT EXACTLY 12: ANY pixel change anywhere
  in a thing's box can flip an entry (chaotic k-means basins). After ANY material/geometry change
  that touches a thing's pixels, run the FULL check and read the things line - do not trust replicas.
- neck: WITH body.userData.neck: k/nm in [0.7,1.12] AND |c-nc| <= 0.2*nm. Clean.
- build: q0 = hem->head-middle / hw p85 in [1.05,1.3] (now 1.13); q1 p90 [0.6,0.85] (now 0.61);
  q2 boots p50 [0.24,0.42] (now 0.33). The crouch frames are the LOW tail, so percentiles have room.
- legs/build/neck read `body.userData.hem` (the JACKET hem mark), never the trouser: trouser
  sy/sxz/margin changes cannot move them. cloth samples trousers "halfway between the hem and the
  top of each boot" - a margin that shortens the stub can move that sample (cloth PASSes now).
- face: T within 0.13 of the head box + tilt 15, >= 88% overall AND <= 1/3 per shot. PASS 85/85.
- alike: per-thing cell-by-cell colour distance in its own box, <= 2 of 8 may miss (currently 8 miss,
  T15t). portrait: 10.5 vs 11.2. skin/cloth/goggles/lens/stance/front/seen PASS.
- Gates that fail until their task runs (do not read as regressions): behind/extra/track (T15z),
  skyline (T15o), pines/shade/backdrop/colour-sky (T15n/T05c), alike/map/sharp/furrow (T15t/T15r/
  T25), colour (T05c-ish), there/touch (T25).

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-solve
  after ANY head-affecting geometry change (scripts/solve-head.mjs FULL + scripts/type-head.mjs;
  NEVER --only before typing). The sj remap does NOT move the head (head slide untouched).
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set;
  watch face/portrait/place/skin/neck/things/lean/slope/there/touch.
- The chest rule's board half-flip (phi > TOE_MAX 80 deg, fix 28 deg) rotates rider.board - sensitive
  to the body origin O and the jacket axis u. Any u change can toggle it.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes; jacket keeps #242955;
  boot albedo #182545 with fillT 0.045 / fillCol #3a3f5e; stocking knit albedo #40001c with
  fillT 0.015 / fillCol #8a3a56 (s151) and cuff #cdb5ac fillT 0.012 - do not brighten any of them.
- shadefill: fillT raises the albedo cut; a mapped material with a raised fillT and no noCut goes
  indigo in shade (session 142). fill colour for mapped materials = the map's mean colour unless
  userData.fillCol overrides it; the fill is an emissive floor, strongest in shade.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202}; S08
  232/234 ground misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve; the HEAD solve has no such baseline.
- S05 120/134 carry the upright-vs-lean POSE residual (T19's colour clause), face fully visible;
  with the sj remap the jacket reads as a compressed ball there - the pose, not the rig, is the fix.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen without re-probing.
- Boot toes point along the board's LOCAL Z (rig convention the gates accept).
- T15w3 portrait cells 32/39 (hood rim over cheek), 339 S10, 204 S07: scripts/portrait-score.py
  ranks variants; the remake box must be RE-MEASURED per pose variant; face gate |x-w0|,|y-w1| <= 0.13.
- scripts/: feet-probe.js (THE feet gate replica, recipe above), things-pool.py (pool/colour
  measurement, NOT a gate substitute), size-probe.mjs, solve-head.mjs, type-head.mjs, solve-lean.mjs,
  portrait-score.py, spruce-probe.js, spruce-gate.js, feet-gate.js (fresh regime only), feet-occ.js,
  feet-cover.js (WORKS: paint then SEEK again), feet-span.js, feet-diag.js (stale-canvas bug in its
  a/b columns), cam-proj2.py, forest-loop.py: reuse, do not rebuild.
- TWO other sessions may run film.mjs against copies AND commit to this repo: never run two checks
  at once, guard with `pgrep -fx "node tools/film.mjs check"`, verify with
  `ps -eo pid,etime,command | grep "[f]ilm.mjs"` before trusting a log; re-read `git log` at session
  start; start Chrome only through tools/film.mjs; never kill by name. A FULL check takes ~3-5 min;
  run it in the foreground with a timeout of 600 s, never background+sleep.
- reference/ is UNTRACKED (68M): a git worktree of an old commit cannot run the check. To test an old
  src state, check out just the changed src files from that commit, run, restore. The film page gets
  HTTP 403 on /reference (only the /__bench page may read it), so eval-probes cannot fetch reference
  pixels - measure originals in Python instead.
- The spruce is settled: wide 0.52 (ceiling 0.62), line/quarter/swing all in range. Any future
  silhouette change re-probe with scripts/spruce-gate.js AND re-check trees/forest.
- The crouch channel (CROUCH_DROP/CROUCH_FOLD) does NOT reach the body transform: unifyRider
  overwrites body.position and body.quaternion every frame.
- Out files: check-t15y-s150-base.log (session-150 start, feet 8/96, things 12), check-t15y-s150-r1.log
  (remap: feet PASS 7/96, things 13), check-t15y-s151-r1.log (it1 albedo: things 14 - rejected),
  check-t15y-s151-r2.log (FINAL: everything as base except feet PASS, things 12), check.json (last
  run's per-frame data), diag-base/diag-new/diag-it1/diag-nomargin (stocking stills sets),
  diag-stocking-crops.jpg, diag-it1-sheet.jpg, diag-diff-231/239/240.jpg.