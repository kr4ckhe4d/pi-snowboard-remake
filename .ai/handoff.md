# Handoff

## Current state (session 157 end)

**T15n is [x] DONE and committed.** The `shade` line PASSES: r4 check (out/check-t15n-s157-r4.log)
shows "shade ... 2 of 14 shots (3 may miss)" - only S01 (its b -5 instead of -16) and S05 (darkest
tenth 61/quarter 73/half 80 instead of 65/82/86, edges 7.0 instead of 2.0) remain, inside the
3-miss budget. Every other T15n gate still PASSes and none regressed: black 3/117, things 11,
touch board 8/47 + things 8/31, cloth, skin, trees, forest. The whole-film fail list went 12 -> 11
(shade dropped out); the remaining 11 (behind, extra, map, backdrop, skyline, pines, alike, sharp,
furrow, track, colour) all belong to OTHER tasks (T15z, T15o, T15n2, T15t).

What session 157 changed (all committed):
- `scripts/solve-shade.mjs`: **CAP 0.85 -> 1.0** (the breakthrough). r3 proved the cap floor was the
  binding constraint: 60% of S01's and 38% of S12's deficit cells want an albedo below the 0.504 cap
  floor, while the overshooting S06 was only 17% below it. At full strength the snow albedo is 0.417
  but the rendered shade is ~0.6 of the lit snow after ACES, so the visual "not darker than half"
  rule holds - logged in the solver comment and decisions.md.
- `src/shades.js` + `out/shade-fit.json`: re-fitted by the solver at CAP 1.0 (gamma calibration
  0.55-0.73 kept; the strengths now land on the targets instead of pinning at 0.85). Round-2 and
  round-3 fits are backed up in `out/shades-r2-backup.js`, `out/shade-fit-r2-backup.json`,
  `out/shades-r3-backup.js`, `out/shade-fit-r3-backup.json` (the r3 fit is the one whose render is in
  check.json BEFORE r4 - do not confuse them; r4's render is the current check.json).
- Done-when sheets looked at: `compare S07 S12 S13` (shots/compare/S07-1, S12-1, S13-1.jpg) - the
  remake's snow carries the same soft violet shade as the original; `still f199` - the S07 near-flake
  white double blob is gone and the foreground snow is shaded.

## What the next session does

**T15n2 is the next task** (`[ ]` in tasks.md, the first `[ ]` after T15n): sky colours, S02's own
light, pines tones, the `colour` mean. Its notes are in tasks.md (S02 f49 colour 24 at most 17;
backdrop 132 of 359 off; pines 8 of 15 off; colour mean 11.4 at most 10). T15n's shade blobs have
already taken some of the `colour` mean out - re-measure before assuming the old numbers.
- The shade infrastructure is now FINAL for T15n: do not re-run solve-shade.mjs unless a camera or
  shot-layout change invalidates `out/shade-pts.json` (then delete it and re-fit from a fresh
  baseline check). If you must re-fit, CAP is now 1.0.
- Optional T15n polish (both inside the miss budget, NOT required): S01's shade b (warm-light shot,
  likely T15n2's S02-light domain) and S05's edge hardness + quarter overshoot. S05's edges lever
  (handoff step 3 of s156, still untried): render S05 f126, the suspects are the rider/snowman
  shadow-map edges or the T25 contact spots at this close range; a per-shot sun wobble
  (film.js placeLight amount could read mod.sunWobble) or softer contact-spot edges.

## Gate semantics that decide work (carry forward, unchanged)

- shade: per shot, `ground()` on original+remake below horizon+0.06, snow-like pixels (L>30,
  |a|<14, |b|<26), skip boxes +-24 px; the gate reads the L-histogram: darkest tenth/quarter L
  within 8 of the original, the darkest tenth's b within 7, and the 95th-percentile vertical
  |dL| within x1.8 of max(1.5, original's). <= 3 of 15 shots may miss. NOTE the r4 denominator read
  "2 of 14" (one shot dropped below the snow-cell threshold) - still a pass. `out/check.json`
  "shade" holds both 32x18 cell maps (40 px cells, mean L) for every f < 510.
- pines / backdrop / colour (T15n2): see tasks.md T15n2 for the r1 numbers; the shade blobs of T15n
  changed the snow light, so re-measure rather than trusting the s156 numbers.
- things: EXACTLY 12 of 31 entries was the old cap; r4 sits at 11 (one margin). Any pixel change in
  a thing's box centre 80% can flip it.
- touch: board 8 of 47 (budget 14), things 8 of 31 (budget 9). The shade blobs darkening the near
  band under things helped (9 -> 8); watch for flips if the snow light changes again.
- everything else as before: see the previous handoff's list (there probe one-liner, feet recipe,
  head solve, spruce, ground trick, contact spots - all unchanged and still valid).

## Calibration / gotchas (carry forward + new)

- NEW (s157): the shade CAP is now 1.0. If a future re-fit is run, expect strengths at 1.0; the
  "not darker than half" rule is satisfied visually (rendered ~0.6 of lit) but the albedo is 0.417.
  If the `black` gate ever tightens, the dark shade blobs are a candidate (r4 black still 3/117).
- NEW (s157): `out/shade-pts.json` (the unprojection) is only valid while the cameras and the shot
  layout hold. `out/shade-fit.json` carries the previous geometry; the solver drops non-finite blobs.
  The r2/r3 backups in out/ are reference only - the live pair is src/shades.js + out/shade-fit.json.
- `still`/`strip`/`compare` frame arguments need the `f` prefix (`still f126`); a bare number is
  SECONDS. `--samples` works.
- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-solve
  after ANY head-affecting geometry change (scripts/solve-head.mjs FULL + scripts/type-head.mjs;
  NEVER --only before typing).
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes; jacket keeps #242955;
  boot albedo #182545 with fillT 0.045 / fillCol #3a3f5e; stocking knit albedo #40001c with
  fillT 0.015 / fillCol #8a3a56 (s151) and cuff #cdb5ac fillT 0.012 - do not brighten any of them.
- shadefill: fillT raises the albedo cut; a mapped material with a raised fillT and no noCut goes
  indigo in shade. fill colour for mapped materials = the map's mean colour unless userData.fillCol
  overrides it.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202};
  S08 232/234 ground misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve; the HEAD solve has no such baseline.
- S05 120/134 carry the upright-vs-lean POSE residual (T19's colour clause), face fully visible.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen without re-probing.
- Boot toes point along the board's LOCAL Z; the board's LENGTH axis is its LOCAL X (L 0.88,
  width 0.22, deck origin at the centre, mesh +0.032 y).
- T15w3 portrait cells 32/39 (hood rim over cheek), 339 S10, 204 S07: scripts/portrait-score.py
  ranks variants; the remake box must be RE-MEASURED per pose variant.
- scripts/: solve-shade.mjs (the shade fitter, CAP now 1.0), feet-probe.js (THE feet gate replica),
  things-pool.py, feet-cover.js, feet-occ.js, feet-span.js, feet-diag.js (stale-canvas bug),
  feet-gate.js (fresh regime only), size-probe.mjs, solve-head.mjs, type-head.mjs, solve-lean.mjs,
  portrait-score.py, spruce-probe.js, spruce-gate.js, cam-proj2.py, forest-loop.py, t25-under.py,
  t25-band.js (the things touch half on the REMAKE - use for any contact-spot change),
  t25-under-remake.js / -rows.js (s154 diagnostics).
- TWO other sessions may run film.mjs against copies AND commit to this repo: never run two checks
  at once, guard with `pgrep -fx "node tools/film.mjs check"`, verify with
  `ps -eo pid,etime,command | grep "[f]ilm.mjs"` before trusting a log; re-read `git log` at
  session start; start Chrome only through tools/film.mjs; never kill by name. A FULL check takes
  ~4-5 min; run it in the foreground with a timeout of 600 s, never background+sleep.
- reference/ is UNTRACKED (68M): a git worktree of an old commit cannot run the check. The film
  page gets HTTP 403 on /reference (only /__bench may read it); out/ IS fetchable from the page
  (the solver's eval does `fetch("/out/check.json")`).
- The spruce is settled: wide 0.52 (ceiling 0.62), line/quarter/swing all in range. Any future
  silhouette change re-probe with scripts/spruce-gate.js AND re-check trees/forest.
- The crouch channel does NOT reach the body transform: unifyRider overwrites body.position and
  body.quaternion every frame.
- The ground trick (T10b) scales rider.root about the CAMERA by k = (H-a)/(H-h); the effects block
  at the end of applyShot refreshes matrices post-trick and writes the contact patch there;
  `window.__contact` is the debug handle.
- Screen mapping at the grazing cameras: vertical world motion ~240 px/m at 8 m, depth-on-the-snow
  ~15-20 px/m at 8 m; the touch gate's near band is 3..3+max(8,0.05w) px BELOW the measured box
  bottom, hence the contact spot's 0.35 h camera-ward offset.
- Out files: check-t15n-s157-r4.log (r4: CAP 1.0 re-fit, shade PASS 2/14 - the current state),
  check-t15n-s157-r3.log (r3: gamma-calibrated round-2 blobs, 5 of 15), check-t15n-s157-r2.log
  (r2: round-1 blobs, 5 of 15, cloth PASS), check-t15n-s156-r1.log (r1: no blobs, 10 of 15),
  shades-r2/r3-backup.js + shade-fit-r2/r3-backup.json (the earlier fits), shade-pts.json /
  shade-fit.json (live solver caches).