# Handoff

## Current state (session 150 end)

**T15y is [~]. The feet gate PASSES (7/96, cap 7) - committed 5fefb07, verified by the FULL check
out/check-t15y-s150-r1.log.** Two changes in `src/models/capybara.js`:

1. **unifyRider torso sj remap**: `const SJ_MIN = 0.60, SJ_SHIP = 0.74` with
   `sj = SJ_MIN + (1 - drop/(COLLAR_UP*sW) - SJ_SHIP) * (1 - SJ_MIN)/(1 - SJ_SHIP)` and
   `wJ = 1 + 0.03*(1-sj)/(1-SJ_MIN)`. **dropMax, torsoEff, Lmin and the head slide stay at the
   shipped x0.74 cap** (`dropMax = COLLAR_UP*(1-SJ_SHIP)*sW`): the remap is the jacket's LOOK only.
   Moving dropMax with SJ_MIN cascades (sj read 0.385 and the legs' L 0.088 at f126 - the head
   slide, hips and boots all moved). The remap compresses every crouch further (sj 0.74 -> 0.60 at
   the saturated frames) while standing frames are untouched.
2. **bridgeLegs per-leg margin (BOTH branches)**: `const mg = L > 0.20 ? 0.05 : 0.02;` then
   `sy = max(0.12, (min(L, LMAX*1.02) - mg)/LEG_LEN)` (the s149 reach cap and the sxz bulge
   unchanged). Long legs (near-straight crouch: S10 spin, S12 wreath crouch) end the hem 0.05 above
   the boot top; folded legs keep 0.02 (there the stub IS the visible strip - f114/f174 lose it).

Result on the gate: f444 flips (a 0.64 -> 0.6529, b 0.11 -> 0.1324); feet 7/96 = [126 a.90/b.10,
204 a.22, 239 a.61/b.11, 333 a.21, 342 a.43, 345 a.41, 357 a.63] - all accepted pose/coverage
(T19-class), see decisions. Full check r1: neck, build (q0 1.13/q1 0.61), face 85/85, portrait 10.5,
cloth, legs 5, hands, chest, place, size, ground, boots, lean, slope all still PASS as at session
start. **ONE REGRESSION: `things` PASS->FAIL (13 of 12, cap 12)**: new entry
`stocking: not in the original #7e0523 46%` - a crimson (126,5,35) that the OLD longer jacket hem
covered inside the stocking's box at S07's lying-on-side frame (f204; the remap shortened it and
exposed a crimson - most likely the board's underside, possibly the stocking's own shade - that is
not in the original's quantised palette). Baseline for comparison: out/check-t15y-s150-base.log
(15 fail: there, touch, feet, behind, extra, map, backdrop, skyline, pines, shade, alike, sharp,
furrow, track, colour). r1 has the same list minus feet plus things.

**scripts/feet-probe.js (new, session 150) is the fast gate-verbatim feet probe.** It runs the
check's FEET paint code unchanged, with hooks: `window.__VP = {floor, margin, marginHi, Lhi, th,
slope, cap, sjMin}` re-solves the trouser sy/sxz per leg (hook on leg-group `scale.set`, recomputing
from the live L) and remaps the torso sj (hook on torso `scale.set`, `torso = body.userData.hem.
parent`); `window.__NOHOOK = 1` = shipped geometry. **REGIME RECIPE (verified): the warm-up sweep
(f 0..516 step 7, samples 1) must run OUTSIDE the probe, in the same eval before it, with
`window.__NOWARM = 1`; a warm-up INSIDE the probe does NOT reproduce the gate regime (reads 0.02-0.18
better on the marginal frames - mechanism unknown, three runs each way).** With the recipe the
probe reproduces the check's feet line exactly (baseline 8/96 and post-change 7/96, frame by frame).
Without any warm-up it reads the "fresh page" regime, which also differs from the gate.
The 97-frame list: [0,9,21,31,32,39,49,51,54,57,60,66,72,77,78,84,90,96,102,108,114,119,120,126,
134,135,138,144,150,156,162,169,170,174,180,186,192,198,204,211,212,222,231,239,240,249,258,264,
272,273,282,291,300,309,315,321,327,333,339,342,345,348,351,354,357,360,361,366,372,384,392,393,
399,405,414,426,435,444,450,454,455,459,463,464,471,477,483,487,488,492,498,501,504,507,510,513,516]
(also saved in /tmp/fr97.txt - recreate it if gone). Each probe run ~1.5-2 min.

## What the next session does (in order)

1. **Fix the `things` regression (the only blocker left on T15y besides the sheets).** Diagnose
   first: `node tools/film.mjs still f204 f212 --samples 16` and crop/zoom the stocking's box (the
   box is in keys.json / out/check.json "things"); or eval-paint only the board (or only the
   stocking) at the stocking key frames and see which geometry puts #7e0523 in the box. Then, in
   order of preference:
   - (a) limit the sj remap so it does not compress the lying-on-side frames: inside unifyRider the
     remap could be skipped (or blended out) when the jacket axis u is far from the board upright
     (the follow block already computes `ang` between u and the board normal; f204's jacket lies far
     off it, S12's crouch frames at 444 do not) - keep f444's flip (re-probe with feet-probe after);
   - (b) or tint the board underside albedo toward the original's underside tone so the shade is no
     longer a new palette entry (watch side/colour/lean - the colour gate is a pre-existing fail,
     side and lean must not move);
   - (c) last resort: a per-shot/per-frame jacket-compression mask - avoid, it is unprincipled.
   After the fix: feet-probe (recipe above, NOHOOK) to confirm feet still 7/96, then the FULL check:
   feet PASS, things back to 12, nothing else moved.
2. **T15y done-when sheets** (still not looked at since the geometry change):
   `compare S05 S10 S12 S13 --zoom rider`, looked at; and the handoff must answer yes/no: zip with
   puller (YES, s147), two cords (YES), two pockets with zips (YES), boots and trousers seen at
   f126 (boots Y 90%/trousers thin b.10), f345 (boots N a.41/trousers Y b.03... re-measure with
   scripts/feet-cover.js after the change: s149 said 345 boots 39%), f354 (Y/thin), f414 (Y/thin),
   f459 (Y/thin) - re-measure boots% and the trouser strip at those five frames with feet-cover.js
   on the CURRENT geometry and write the answers here.
3. If things is fixed and the sheets look at: tick T15y [x]. The remaining fail set beyond T15y is
   other tasks': there/touch (T25), behind/extra/track (T15z), skyline (T15o), pines/shade/
   backdrop/colour (T15n/T05c), alike/map/sharp/furrow (T15t/T15r/T25).
4. Then the next [ ] task whose deps are [x] (T15n shade/sky/S02, T15o skyline, T15z behind/extra/
   track, T25 touch/there/S15-498-501 are open).

## Gate semantics that decide work (verified by reading tools/film.mjs)

- feet: per key frame (f <= 516, boot px >= 60): a = boot px not covered by body+legs / boot px >=
  0.65, b = trouser px (body+boots hidden) / boot px >= 0.12; at least 92% may show (<= 7 of 96).
  The head is a child of body => counts as body coverage. The gate's regime needs the warm-up recipe
  above; scripts/feet-gate.js (no warm-up, no hooks) reads the fresh regime and ranks variants
  wrongly - use feet-probe.js with the recipe, never feet-gate.js for marginal frames.
- neck: WITH body.userData.neck: k/nm in [0.7,1.12] AND |c-nc| <= 0.2*nm (k = head-middle to hem).
  Clean now; the sj remap did not break it (r1). Watch it if sjMin goes below 0.60.
- build: q0 = hem->head-middle / hw p85 in [1.05,1.3] (now 1.13); q1 p90 [0.6,0.85] (now 0.61);
  q2 boots p50 [0.24,0.42]. The crouch frames are the LOW tail of q0/q1, so the percentiles have
  room for further compression.
- legs/build/neck read `body.userData.hem` (the JACKET hem mark), never the trouser: trouser
  sy/sxz/margin changes cannot move them. cloth samples trousers "halfway between the hem and the
  top of each boot" - a margin that shortens the stub can move that sample (r1 cloth still PASS).
- things: per-thing colour shares in its box, <= 12 wrong entries over 8 things; rider pixels inside
  a thing's box count (the f204 stocking entry). A geometry change over S07's stocking box is what
  regressed it.
- face: T within 0.13 of the head box + tilt 15, >= 88% overall AND <= 1/3 per shot. PASS 85/85.
- Gates that fail until their task runs (do not read as regressions): behind/extra/track (T15z),
  skyline (T15o), pines/shade/backdrop/colour-sky (T15n/T05c), alike/map/sharp/furrow (T15t/T15r/
  T25), colour (T05c-ish), there/touch (T25).

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-solve
  after ANY head-affecting geometry change (scripts/solve-head.mjs FULL + scripts/type-head.mjs;
  NEVER --only before typing). A FULL solve is only ~12 s. The sj remap does NOT move the head
  (head slide untouched) - r1 face PASS 85/85 confirms no re-solve was needed.
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set;
  watch face/portrait/place/skin/neck/things/lean/slope/there/touch.
- The chest rule's board half-flip (phi > TOE_MAX 80 deg, fix 28 deg) rotates rider.board - sensitive
  to the body origin O and the jacket axis u. Any u change can toggle it: compare ud.flip old-vs-new
  with an eval before editing if slope/side move.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes - do not revert blindly;
  jacket keeps #242955; boot albedo #182545 with fillT 0.045 / fillCol #3a3f5e - do not brighten.
- shadefill: fillT raises the albedo cut; a mapped material with a raised fillT and no noCut goes
  indigo in shade (session 142). fill colour for mapped materials = the map's mean colour.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202}; S08
  232/234 ground misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve; the HEAD solve has no such baseline.
- S05 120/134 carry the upright-vs-lean POSE residual (T19's colour clause), face fully visible.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen without re-probing.
- Boot toes point along the board's LOCAL Z (rig convention the gates accept).
- T15w3 portrait cells 32/39 (hood rim over cheek), 339 S10, 204 S07: scripts/portrait-score.py
  ranks variants; the remake box must be RE-MEASURED per pose variant; face gate |x-w0|,|y-w1| <= 0.13.
- scripts/: feet-probe.js (THE feet gate replica, recipe above), size-probe.mjs, solve-head.mjs,
  type-head.mjs, solve-lean.mjs, portrait-score.py, spruce-probe.js, spruce-gate.js, feet-gate.js
  (fresh regime only), feet-occ.js, feet-cover.js (WORKS: paint then SEEK again), feet-span.js
  (live hip->boot span L + sy + regime per frame; FLOOR = L<0.072), feet-diag.js (stale-canvas bug
  in its a/b columns), cam-proj2.py, forest-loop.py: reuse, do not rebuild.
- TWO other sessions may run film.mjs against copies AND commit to this repo: never run two checks
  at once, guard with `pgrep -fx "node tools/film.mjs check"`, verify with
  `ps -eo pid,etime,command | grep "[f]ilm.mjs"` before trusting a log; re-read `git log` at session
  start; start Chrome only through tools/film.mjs; never kill by name.
- A FULL check takes ~3-5 min; run it in the foreground with a timeout of 600 s, never
  background+sleep.
- reference/ is UNTRACKED (68M): a git worktree of an old commit cannot run the check. To test an old
  src state, check out just the changed src files from that commit, run, restore.
- The spruce is settled: wide 0.52 (ceiling 0.62), line/quarter/swing all in range. Any future
  silhouette change re-probe with scripts/spruce-gate.js AND re-check trees/forest.
- The crouch channel (CROUCH_DROP/CROUCH_FOLD) does NOT reach the body transform: unifyRider
  overwrites body.position and body.quaternion every frame; crouch/headLift only act through the
  PRE-unify head place (the camera ray), which is what unifyRider then derives the whole rig from.
- Out files: check-t15y-s150-base.log (session start, feet 8/96), check-t15y-s150-r1.log (after the
  remap: feet PASS 7/96, things 13 FAIL), check-t15y-r2/r3.log (s149 cap variants), check.json (last
  run's per-frame data incl. "things" and "shade" maps).