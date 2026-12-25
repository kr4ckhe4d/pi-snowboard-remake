# Handoff

## Current state

**T15v2 is PARTIAL** (session 133). The f90 + S07 lean fixes are **LANDED and VERIFIED** (option a of
session 132's plan); only the **f348 top-deck sheet clause** is open, and it is blocked by a rig issue
that belongs to T15w. Working tree (uncommitted until this commit): `src/shots` = bc44908 baseline +
the new solve typed, then `s10.js` reverted to HEAD (session-130). Net effect vs HEAD: **only `s04.js`
(f90 carve band f85-108) and `s07.js` (dip f193-203) differ** - the new solve matched session-130 for
every other shot, so nothing else moved.

`node tools/film.mjs check` -> `out/check-t15v2-s133-run1.log` (compare `out/check-t15v-s130-run1.log`):

| gate | session-130 (HEAD) | session-133 (now) | done-when |
|---|---|---|---|
| lean | 2/60 (f90, f348) | **PASS 1/60** (f348 only) | <= 1 OK |
| ground | 5/242 (198/200/202, 232/234) | **PASS 2/242** (232/234) | <= 3 OK |
| legs | 2/517 (f197, f516) | **PASS 1/517** (f516; dip fixed f197) | - |
| side / slope / steady / stance / boots / deck | PASS | PASS (steady max step 68, was 76) | PASS |

The 11 fails are **exactly** the baseline set (build rider extra map face backdrop alike portrait sharp
furrow colour) - **no new failing line**. Every HARD done-when clause is met. f90 now reads side=top,
see 13.5, q2 26.7 (top deck). Reach probes confirm q2 < 70 everywhere: S04 band f86-124 peak 68.4 at
f108, S07 dip f192-206 peak 61.6 at f196, S10 f340-364 peak 68.6 at f357 (session-130 profile, f348
q2 33.5). `smoke-lean`: 60 frames, 1 lean miss (f348 -16), f90 see 13.5.

**The open clause - f348 top deck.** The original shows the top deck at f348 (see +19); session-130's
S10 shows the underside (see -16, the one allowed lean miss). Session 132 measured that a roll big
enough to show the top deck (|d| > ~41) spikes the legs q2 past 70 at f347-350 (and f360/f361 add
more) -> 9 legs misses > the budget of 8 = a NEW failing line (forbidden). **Session 133 confirmed the
cause from the code**: `unifyRider` (src/models/capybara.js:915) sets the body's up-axis
`u = normalize(X - M)` with the head X placed on the **camera ray** (the portrait/face requirement), so
`u` does NOT follow the board's spin roll. During the S10 spin (346-360) the board rolls but the body
stays on the camera ray, so `q2 = angle(u, boardY)` grows with the roll. This is a **rig-level
body-follows-board fix, not a lean-solve one** - and it is T15w's scope (T15w's done-when already
includes `lean` and `legs`, and T15w edits unifyRider for the head/chin). Do NOT try to fix f348 by
typing a bigger S10 roll alone.

Solver state unchanged: `scripts/solve-lean.mjs` has `BOOST = { 90: 2, 348: 20 }`; `out/solve-lean.json`
(gitignored) holds the solve (f90 d=47 err 14.5, f348 d=-59 err 2.2, S07 dip {rampEnd:197, g:-6deg,
holdEnd:202}). Regenerate offline anytime with `node scripts/solve-lean.mjs --solve-only`.

## Next step (session 134) - resolve f348 via the body-follows-board rig fix, then T15w

The loop picks T15v2 `[~]` first. Its only open clause is f348's top deck, which needs the
body-follows-board change below. That change is ALSO T15w's opening work, so doing it here resolves
T15v2 and starts T15w in one move.

1. **Make the body follow the board's roll during the spin (unifyRider, capybara.js:915).** The body's
   up-axis `u` currently points from the boots' midpoint M to the head X, and X sits on the camera ray.
   During a spin the rider is glued to the board, so `u` should tilt toward the board's deck normal
   `boardY` (board.matrixWorld column 1) instead of staying on the camera ray - at least while the board
   is rolled / inside the spin window. Keep the head on a sensible place (the face/portrait gates still
   run on every shot) and keep the change scoped so non-spin frames are untouched. This is the risky
   part: it edits shared rig code, so after it, re-run the FULL check and compare against
   `out/check-t15v2-s133-run1.log` - nothing that passed may fail (place/size/face/portrait/stance/
   posture especially, since the head moves).
2. **Re-probe, then re-type S10's spin rolls.** With the rig fixed, probe q2 at f347-350 and f361-364
   for the new solve's S10 rolls (f348 d=-59). If q2 < 70 there, S10's spin rolls become legs-legal.
   To type them: `git checkout bc44908 -- src/shots` (the double-application bug below), then
   `node scripts/solve-lean.mjs --type` - but this re-types EVERY shot from the baseline, so afterwards
   re-apply the s04/s07 typed state you already have (or just re-run --type, which reproduces it) and
   re-verify the full check. f348 must then read side=top, see near +19, and legs must stay <= 8.
3. **Tick T15v2 [x]** once `check` shows lean <= 1 AND the f348 sheet reads top-deck with legs passing.
   Then continue T15w's head/portrait work (face, gaze, size, the jacket-over-chin fix).
4. Sheets for the done-when once stable: `compare f90 f348 --zoom rider` and
   `compare f90 f204 f342 f348 --zoom rider`; open with read, name the three biggest differences.
   Glance `strip S07` (the dip 193-204 must not read as a wobble) and `strip S10`.

If the body-follows-board change proves too risky (regresses place/face you cannot recover), the fallback
is to leave f348 as the single allowed lean miss, note the conflict in T15v2/T15w, and move the f348
sheet clause to a later rig-polish task - but try the fix first; decide from measurement, not from fear.

Then T15x, then T15s2b/T15s3 remainders, T05c.

## The lean solve, as built (scripts/solve-lean.mjs - reuse, do not rebuild)

Phase 1 (`--solve-only`, instant, offline): reads `out/solve-lean-cols.json` (the board's nine
normalised world columns at every frame 32..525, from the bc44908 baseline) and `reference/keys.json`.
The typed board's world orientation at frame f equals the baseline columns mixed by Rx(d(f));
see/edge/turned() are flip-invariant. Per shot: candidates per see frame (exact branches up to
min(90, CAP + BOOST[f]), plus a 1-degree scan grid to the same cap; pick = top-24-by-err UNION
ok(err <= 12)), legs legal when every interpolated ON-SNOW frame keeps edge <= EDGE and the raw
roll rate <= the gate's stepLim per frame (20, 45 inside 346-360 / 193-206), a 2D DP over
(cost, fast-frame count) with a soft budget fastMax; cost = 60*err^2 + 200*|d| + a cliff above
err 15 + 500 per composed fast step. Rung ladder: EDGE 35 -> 40 -> 180, CAP 45 -> 30 -> 180,
fastMax 8 -> 15. After the DP: `tryDip` per leg - if the LINEAR run puts an even on-snow frame's
edge over 40, ramp da -> g (g legal at every even frame of the leg with 0.5 margin, closest to 0),
hold g, ramp g -> db, validated on rates + composed steps + fast/total blow-up; stored as
`row.dip = { rampEnd, g, holdEnd }` on the leg's first see frame and read by dOf (phase 1 metrics)
and phase 2's dAt. Phase 2 (`--type`): channel turn = sigma(f)*d(f), sigma = flip ? -1 : +1;
new local quaternion = Q * Rx(eps), decomposed YXZ picking the branch nearer the previous frame;
boardYaw gets bodyTurn added back. **Phase 2 reads the current file's boardRoll as the old roll -
run it only on the bc44908 baseline.** `--type` covers s02..s15; s01/s03/s16/s17 have no boardRoll.
NOTE: the solver does NOT model q2 (legs) - it only constrains edge and roll rate. Any large board
roll during a spin/carve must be q2-probed after typing (see Calibration).

## Gate semantics that decide other work (verified by reading tools/film.mjs)

- `see = asin(up . c)` (board world +y column dotted with the camera direction, + onto its top);
  `side` = sign of the same dot; `edge = asin(|col2.y|)`; `turned()` = 3D angle between consecutive
  board orientations from the nine normalised columns. Flip-invariant.
- LIMIT: turn 20, spin 45, turnShare 0.97, lean 15, leanMiss 8, edge 40, groundHigh 0.02,
  groundLow -0.1, stance 90, stanceShare 0.95, legs 0.6, legsBeside 0.35, legsDown 70, legsMiss 8,
  skin 12, things 13, between 9, placeMedian 2.5, placeP90 6, colourMean 10, colourWorst 17.
  Steady: per-shot composed totals (TURN budgets S01 90 ... S10 850, S15 330) and at most 15 fast
  frames of 517.
- **legs (REACH)**: `reach()` returns [n/k, n/k*sqrt(1-cos_body^2), acos(cos_board)*57.3, ...];
  the gate fails a frame when n/k > 0.6 OR lateral > 0.35 OR **q2 = angle(hem->boots, board +y
  column) > 70** (legsDown). At most 8 of 517 frames may fail. The hem->boots vector IS the body's
  up-axis (unifyRider derives the body from the boots), so q2 mixes the board roll with the body
  pose - measure, do not guess. session-133 legs misses: S15 516 only (f197 fixed by the S07 dip).
- **The ground gate counts edge only on `onSnow` frames**: `onSnow = f < 501 && !JUMPS` with
  JUMPS = [[167,184],[346,360],[503,516]] - i.e. 165-186, 344-362 and >= 501 are FREE. `sunk`
  (low < -0.1) checks every !onSnow frame. The solver mirrors this.
- Lean counts the 60 see frames (gate ROUNDS see: |round(see) - target| <= 15 passes); ground
  counts even frames 32..516 (242), at most 7 misses.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)

`node tools/film.mjs compare S04 --zoom rider`; `compare f90 f204 f342 f348 --zoom rider`
(explicit frames); `strip S07`; `strip f196 f206 --n 14`; `still f204 --samples 48`;
`eval "<js>" --t 3.4`; `node scripts/smoke-lean.mjs`. Session-133 probes (recreate if /tmp is
cleared): `/tmp/verify-lean.js` (see/edge/side/q2/nk at f84,90,100,105,108,114,197,204,348 -
replicates the gate's see/edge formula, verified against the handoff's baseline numbers),
`/tmp/reach-band.js` (q2 at f86-124 step 2 + f192-206 step 2), `/tmp/reach-s10dense.js` (q2 at
f340-364 every frame). Run a probe with
`node tools/film.mjs eval "$(cat /tmp/<probe>.js)"` (the whole async IIFE is one argv word).
Always open sheets with the read tool and name the three biggest differences.

## The lit-label recipe (T14/T14b/T16 - keep it)

Unchanged from session 128: labels light and go out on time, `labels`/`glow`/`texts` all PASS.

## Measured numbers

- session-133 run1 (the on-disk state; out/check-t15v2-s133-run1.log): lean PASS 1/60 (348: -16 vs
  +19 = err 35, the one miss); ground PASS 2/242 (232, 234 S08); legs PASS 1/517 (S15 516); side 1/46
  (51 S03); slope all 80; steady max step 68; stance 17/517; boots 259/259; deck 28deg/0.10. f90 see
  13.5 side top q2 26.7; f197 q2 49.8; f348 q2 33.5. Reach: S04 band peak q2 68.4 (f108), S07 dip peak
  61.6 (f196), S10 f340-364 peak 68.6 (f357). The 11 baseline fails: build rider extra map face
  backdrop alike portrait sharp furrow colour. portrait 13.2, colour mean 11.4 worst 22.2 (f49).
- session-130 run1 (the prior HEAD; out/check-t15v-s130-run1.log): lean 2/60 (90: +12 err 16, 348: -16
  err 35); ground 5/242 (198/200/202 S07, 232/234 S08); legs 2/517 (S07 197, S15 516); steady totals
  S02 56/90 S04 186/300 S05 33/90 S06 151/220 S07 459/480 S08 163/180 S09 108/130 S10 763/850 S11
  84/130 S12 176/270 S13 30/90 S14 76/100 S15 287/330; fast 9/15; place p50 1.1 p90 2.7; between 6/313.
- session-132 predicted (offline solve, BOOST {90:2,348:20}): lean 0/60, ground 2/242, S07 409/480 fast
  3, S10 801/850 fast 2. The S10 legs spike is NOT in these predictions (the solver does not model q2).

## Calibration (reuse this)

- **Type only on the bc44908 baseline** (the double-application bug: --type reads the current boardRoll
  as the old roll and multiplies Rx(eps) on top, but the solve's d is relative to bc44908). This is the
  #1 gotcha. `git checkout bc44908 -- src/shots` before any --type.
- **S10 stays session-130 until the body follows the board.** Do NOT type the new S10 spin rolls (f348
  d=-59, f360 d=21, f361 d=31) yet - they spike q2 past 70 (f347-350 to 101-106, f361-364 to 79-85 = 9
  legs misses > 8). They become typeable only after the body-follows-board rig fix.
- The legs q2 gate is the binding constraint on any large board roll during a spin or carve - always
  probe q2 (f86-124, f192-206, f340-364) after typing, never trust the offline solve alone.
- The DP's node-0 layer must be an array of arrays; composed 3D steps spike at flip-boundary frames
  (|d(f-1) + d(f)|); f348's spike grows with the roll. Do not "fix" moved flips (309/315 etc).
- `smoke-lean`'s "flip moved" is a FALSE ALARM when a shot is reverted to a later baseline: `ud.flip`
  is a runtime chest-turn flag (capybara.js ~996, `phi > TOE_MAX`), not a typed channel, and the smoke
  compares against the bc44908 flip scan. see/edge are flip-invariant, so lean is unaffected.
- S07's TURN budget forced the minimal-turn chain at f180/192/204 (err 2.0/2.4/2.1); if a future
  change moves the board pose there, re-check the lean rounding first.
- The ground gate rounds edge; 39.8 renders as 40 and passes. Keep a margin below 40 when tuning.
- `compare` picks its own frames for a shot id; use explicit `f<NN>` words for done-when frames.
- Degrees vs radians bit several probes (arc() returns radians; the solve json's `d`/`chosen.d` are
  radians) - keep one unit and convert once.
- out/solve-lean.json holds the new solve; the on-disk src/shots now holds the typed s04/s07 + session-130
  s10. They agree for the lean gates (check ran clean), but re-run --solve-only if you change BOOST.