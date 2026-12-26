# Handoff

## Current state (session 152 end)

**T15y is [x] DONE.** Every done-when clause verified this session: full check
out/check-t15y-s152-final.log (feet 7/96, neck, build, face 85/85, portrait 10.5, rider, cloth,
hands, chest, ground, lean, slope, legs, things 12, place, size, errors none); the 14 failing lines
are exactly the other-tasks' set (there/touch T25, behind/extra/track T15z, skyline T15o,
pines/shade/backdrop/colour T15n, alike/map/sharp/furrow T15t/T15r, colour T05c-ish) - identical to
out/check-t15y-s151-r2.log. All four done-when sheets (compare S05 S10 S12 S13 --zoom rider) looked
at: S05/S10 in s151 and re-looked in s152, S12-rider-1..3 and S13-rider-1 looked at in s152.

T15y geometry (unchanged since 64bdb6f, s151): torso sj remap `SJ_MIN = 0.60, SJ_SHIP = 0.74` in
unifyRider; bridgeLegs trouser margin `mg = L > 0.20 ? 0.05 : 0.02`, reach cap floor 0.12; stocking
knit albedo #40001c UNCHANGED with fillT 0.015 + fillCol #8a3a56 (the original's shaded side is a
lifted pink-mauve, B 18-26 in-film; mine fell to near-black without the fill). Do NOT revert
fillT/fillCol and do NOT brighten CRIMSON (oracle-tested and rejected: things 14).

The T15y yes/no answers (done-when, measured this session with scripts/feet-probe.js `__NOHOOK = 1`
= gate-verbatim a/b on the shipped geometry; the gate's own feet line agrees):
- zip with puller: YES; two cords with metal ends: YES; two 40 deg pockets with zips + pullers: YES
  (torso-group meshes in src/models/capybara.js ~lines 395-462, unchanged since s147; they compress
  with sj but are present - visible as the white zip/cord marks on the remake jacket in the sheets).
- boots seen: f126 YES (a 0.892; gate "boots 90%"), f345 PARTIAL/NO (a 0.428; gate "boots 41%" - the
  hem and snow spray cover the rest at the deep-crouch spin; a T19 pose residual and one of the
  gate's tolerated 7 misses), f354 YES (0.928), f414 YES (0.938), f459 YES (0.907).
- trouser strip: present at all five, thin at f126 (b 0.105, just under the gate's 0.12) and f345
  (b 0.055; gate 0.03), solid at f354 (0.233), f414 (0.461), f459 (0.338).
Sheet residuals seen and OWNED elsewhere: S05 120/126/134 remake crouches where the original stands
with a compressed-ball jacket and a white band at the hem (T19 pose); S12 426/444 original crouches
deeper with the board edge-on while the remake stands more upright with a flat board (T19 pose),
S12 435 rider reads small (per-shot rider-scale residual); S13 jacket zip/cord marks read brighter
and whiter than the original's faint lines and the arms are stubbier (T15t/T19 tones and pose).

## What the next session does (in order)

1. Pick **T25** (the first `[ ]` task in .ai/tasks.md, and its note says "Do this one next"): the
   contact shade under board and things (`touch`), the rider passing behind things at S04 93-99 /
   S06 135-138 / S15 493-494 (`there`), plus its done-when list (slope, lean, ground, boots, place,
   between, front, seen, steady, face, portrait, player). The S01 board keys boardYaw 1.55 /
   boardPitch 0.115 are ALREADY typed (s148) and lean/slope PASS - verify they still do after the
   contact patch, do not re-solve them. The patch goes in groundMat.onBeforeCompile AFTER the T10b
   ground trick in src/main.js; the recipe (rectangles, fade lengths, per-thing feet offsets, sink
   0.02 h / 0.05 h for round things) is in the task text and an outside trial passed `touch` 40/47
   and 26/31 with player 60.
2. Then, in file order: T15n (shade/sky/S02/backdrop/pines/colour), T15o (skyline), T15z
   (behind/extra/track), T15t (alike + lettering), T15r (map/sharp/furrow).
3. `alike` 8/8 (cap 2 misses) is the worst pre-existing line; its worst cells are per-cell colour
   mismatches of the PROPS in their boxes (gift 9.1/7.5, snowman 14.6/10.5, bauble 15.3/12,
   stocking 9.8/8, bell 13.7/10.5, wreath 13.3/10, beanie 8.5/6.5, house 13.3/9.5) - T15t owns it.

## Gate semantics that decide work (verified by reading tools/film.mjs)

- feet: per key frame (f <= 516, boot px >= 60): a = boot px not covered by body+legs / boot px >=
  0.65, b = trouser px / boot px >= 0.12; at least 92% may show (<= 7 of 96). HEAD is a child of
  body => counts as body coverage. The gate's regime needs the warm-up recipe for
  scripts/feet-probe.js (warm-up sweep OUTSIDE the probe, in the same eval, with
  `window.__NOWARM = 1`; hooks `window.__VP` re-solve trouser sy/sxz + torso sj; `__NOHOOK = 1` =
  shipped geometry - THIS is what measures the shipped config, because the probe's default
  __VP margin 0.02 is stale: shipped is 0.05 on legs L > 0.20; or pass
  __VP = {marginHi: 0.05, Lhi: 0.2}). scripts/feet-gate.js reads the fresh regime and ranks variants
  wrongly - never use it for marginal frames. feet-cover.js = occlusion breakdown (which group
  covers the boots), WORKS: paint then SEEK again.
- things: per-thing colour shares in its box over all its key frames (mixAdd pools 20x20 LAB samples
  of the centre 80% of each key frame box; original box from keys.json, remake box measured); <= 12
  wrong entries (lack: remake share < .5x original's; extra: original share < .4x remake's) over 8
  things. Rider pixels inside a thing's box count. BASE SITS AT EXACTLY 12: ANY pixel change anywhere
  in a thing's box can flip an entry (chaotic k-means basins; session 150's 2-5 pool pixels at
  f231/239/240 flipped it). After ANY material/geometry change that touches a thing's pixels, run
  the FULL check and read the things line - do not trust replicas.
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
  The white band at the hem in those frames is part of the same compression read, not a mesh bug.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen without re-probing.
- Boot toes point along the board's LOCAL Z (rig convention the gates accept).
- T15w3 portrait cells 32/39 (hood rim over cheek), 339 S10, 204 S07: scripts/portrait-score.py
  ranks variants; the remake box must be RE-MEASURED per pose variant; face gate |x-w0|,|y-w1| <= 0.13.
- scripts/: feet-probe.js (THE feet gate replica, recipe above; __NOHOOK=1 = shipped geometry),
  things-pool.py (pool/colour measurement, NOT a gate substitute - reads 0 stocking entries where
  the gate reads 1-2), feet-cover.js, feet-occ.js, feet-span.js, feet-diag.js (stale-canvas bug in
  its a/b columns), feet-gate.js (fresh regime only), size-probe.mjs, solve-head.mjs, type-head.mjs,
  solve-lean.mjs, portrait-score.py, spruce-probe.js, spruce-gate.js, cam-proj2.py, forest-loop.py:
  reuse, do not rebuild.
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
- Out files: check-t15y-s150-base.log (session-150 start), check-t15y-s150-r1.log (remap),
  check-t15y-s151-r1.log (it1 albedo, rejected), check-t15y-s151-r2.log (s151 final),
  check-t15y-s152-final.log (s152 verification = current tree), check.json (last run's per-frame
  data), diag-* stills sets from s151.