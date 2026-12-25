# Handoff

## Current state

**T15v2 is PARTIAL** (session 131, commit 79b878c). The solver `scripts/solve-lean.mjs` is upgraded
and its new solve is VERIFIED OFFLINE (`--solve-only`, no page needed):

- **lean misses 0/60 predicted** (was 2): f90 takes d=+56 (see +19.8, err 8.2) via `BOOST {90: 11}`;
  f348 takes d=-59 (see +16.8, err 2.2) via `BOOST {348: 20}`.
- **ground misses 2/242 predicted** (was 5): S07's new DIP profile on leg 192->204 (ramp 29 -> -6 by
  f197, hold -6 through f202, ramp -6 -> 40 by f204) fixes 198/200/202; 232/234 (S08) are the
  baseline's own edge 45.6/42.8 at d~0 - S08 has no interior see frame, left alone. 2 <= 3 required.
- S07: rung 6, total 409/480 (was 459), fast 3 [179:46 182:52 204:54] (was 4), max step 54.4 (was 76).
- S10: rung 1, total 801/850 (was 763), fast 2 [305:35 348:81] (was 1), max step 80.9 (was 35.8 -
  the flip-boundary spike at f348 grew with the bigger roll; 81 > 45 = one fast frame, budget 15 OK).
- Composed fast frames 9/15 (unchanged), all other shots' totals unchanged (S04 199/300 etc).

**NOT DONE (the rest of T15v2):** `--type` has NOT been run - `src/shots` still holds the session-130
tracks (lean 2/60, ground 5/242 on disk). The done-when needs: type, verify, sheets.

## Next step (session 132) - exact order

1. `node scripts/solve-lean.mjs --type` (rewrites boardRoll/boardYaw/boardPitch in s02..s15 from
   out/solve-lean.json; the dip is read from `row.dip` on the leg's FIRST see frame - phase 2's dAt
   already handles it; s07/s10 are the shots that change most, s04 at f90).
2. Reach probe BEFORE the full check (legs q2 headroom is the one risk the offline solve cannot
   see): `/tmp/reach-probe.js` from session 131 (recreate if gone - it seeks f84/87/90/93/96/100/105/
   114/197/198/200/202/204/345/348/351 and prints [frame, n/k <= 0.6, q2 angle <= 70, lateral <= 0.35]
   via `node tools/film.mjs eval "$(cat /tmp/reach-probe.js)"`). Session-131 baseline read: f90 q2
   27.7, f105 65.5 (the landmine - d90 goes 45 -> 56, so f96-114 rise a few deg), f197 75.4 (the
   current legs miss - the dip moves d(197) from ~34 to ~-7, expect it to change), f348 33.5 (d goes
   -25 -> -59, expect +20-30). Limits: n/k 0.6, q2 70, lateral 0.35; legsMiss budget 8, now 2 used.
   If q2 > 70 appears at f96-114: lower BOOST {90: ...} (11 -> 5 gives d=50 err 12; 2 gives d=47
   err 14) and re-solve; if only f348-region frames break, accept (1-3 frames <= budget 8).
3. `node scripts/smoke-lean.mjs` (~1 min; re-reads see/edge/flip at the 60 see frames - expect
   0/60 misses, f90 ~+20, f348 ~+17).
4. Full `node tools/film.mjs check`, log to `out/check-t15v2-s132-run1.log`, compare against
   `out/check-t15v-s130-run1.log` (NOT the baseline alone): expect lean PASS 0/60, ground PASS 2/242
   (232/234), steady PASS (max step ~81, fast 9), legs <= 5/517, stance <= 26, boots/deck/side/
   slope as before, and the 11 baseline fails unchanged (build rider extra map face backdrop alike
   portrait sharp furrow colour). Watch `between` at 347 (already 10% - the f348 roll moves the
   board's box between keys; budget 9, now 6) and `seen` (budget 10, now 6).
5. Sheets (the done-when's last clause): `compare f90 f348 --zoom rider` and `compare S07 --zoom
   rider` (or `compare f198 f200 f202 --zoom rider` if the tool takes explicit frames - it does:
   `compare f90 f204 f342 f348 --zoom rider`); open the sheets with read, name the three biggest
   differences; the deck at f90/f348 must read like the original's angle (top deck, not underside
   in the air). Also glance `strip S07` (the dip 193-204 must not read as a wobble artifact) and
   `strip S10` (the f348 roll).
6. If everything holds: tick T15v2 [x], handoff, commit, task_complete. If a gate regressed and
   cannot be fixed within the task, log it, keep the best state, hand off partial.

Then T15w (the head/portrait task), then T15x, then T15s2b/T15s3 remainders, T05c.

## The lean solve, as built (scripts/solve-lean.mjs - reuse, do not rebuild)

Phase 1 (`--solve-only`, instant, offline): reads `out/solve-lean-cols.json` (the board's nine
normalised world columns at every frame 32..525, from the baseline) and `reference/keys.json`. The
typed board's world orientation at frame f equals the baseline columns mixed by Rx(d(f)); see/edge/
turned() are flip-invariant. Per shot: candidates per see frame (exact branches up to
min(90, CAP + BOOST[f]), plus a 1-degree scan grid to the same cap; pick = top-24-by-err UNION
ok(err <= 12)), legs legal when every interpolated ON-SNOW frame keeps edge <= EDGE and the raw
roll rate <= the gate's stepLim per frame (20, 45 inside 346-360 / 193-206 - `legRateOK` now mins
stepLim over the leg's frames; it used to start at 20 and never allow 45), a 2D DP over
(cost, fast-frame count) with a soft budget fastMax; cost = 60*err^2 + 200*|d| + a cliff above
err 15 + 500 per composed fast step. Rung ladder: EDGE 35 -> 40 -> 180, CAP 45 -> 30 -> 180,
fastMax 8 -> 15. After the DP: `tryDip` per leg - if the LINEAR run puts an even on-snow frame's
edge over 40, ramp da -> g (g legal at every even frame of the leg with 0.5 margin, closest to 0),
hold g, ramp g -> db, validated on rates + composed steps + fast/total blow-up; stored as
`row.dip = { rampEnd, g, holdEnd }` on the leg's first see frame and read by dOf (phase 1 metrics)
and phase 2's dAt. Phase 2 (`--type`): channel turn = sigma(f)*d(f), sigma = flip ? -1 : +1; new
local quaternion = Q * Rx(eps), decomposed YXZ picking the branch nearer the previous frame;
boardYaw gets bodyTurn added back. `--type` ran on 13 shots (s02..s15) in session 130 and must be
re-run now; s01/s03/s16/s17 have no boardRoll channel.

## Gate semantics that decide other work (verified by reading tools/film.mjs)

- `see = asin(up . c)`, `side` = sign of the same dot; `edge = asin(|col2.y|)`; `turned()` = 3D
  angle between consecutive board orientations from the nine normalised columns. Flip-invariant.
- LIMIT: turn 20, spin 45, turnShare 0.97, lean 15, leanMiss 8, edge 40, groundHigh 0.02,
  groundLow -0.1, stance 90, stanceShare 0.95, legs 0.6, legsMiss 8, skin 12, things 13, between 9,
  placeMedian 2.5, placeP90 6, colourMean 10, colourWorst 17. Steady: per-shot composed totals
  (TURN budgets S01 90 ... S10 850, S15 330) and at most 15 fast frames of 517.
- **The ground gate counts edge only on `onSnow` frames**: `onSnow = f < 501 && !JUMPS.some(([a,b])
  => f >= a-2 && f <= b+2)` with JUMPS = [[167,184],[346,360],[503,516]] - i.e. 165-186, 344-362
  and >= 501 are FREE (no edge/low/tilt check); `sunk` (low < -0.1) checks every !onSnow frame.
  The solver now mirrors this (`const onSnow = f => f < 501 && !((f >= 165 && f <= 186) || (f >= 344 && f <= 362))`).
- Lean counts the 60 see frames (gate ROUNDS see: |round(see) - target| <= 15 passes); ground
  counts even frames 32..516 (242), at most 7 misses.
- `legs` (REACH): [n/k <= 0.6, lateral <= 0.35, angle(hem->boots, board normal) <= 70, neck]; the
  body is derived from the boots (unifyRider), so q2 mixes the board roll with the body lean -
  measure, do not guess (reach probe above).
- `deck` is the board tip geometry (static); `slope` is rotation-invariant under roll (roll turns
  about the long axis).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)

`node tools/film.mjs compare S04 --zoom rider`; `compare f90 f204 f342 f348 --zoom rider`
(explicit frames); `strip S07`; `strip f196 f206 --n 14`; `still f204 --samples 48`;
`eval "<js>" --t 3.4`; `node scripts/smoke-lean.mjs`. Always open the sheets with the read tool
and name the three biggest differences.

## The lit-label recipe (T14/T14b/T16 - keep it)

Unchanged from session 128: labels light and go out on time, `labels`/`glow`/`texts` all PASS.

## Measured numbers (s130 run1 = the on-disk state until --type; out/check-t15v-s130-run1.log)

lean 2/60 (90: +12 vs +28 = err 16, 348: -16 vs +19 = err 35); ground 5/242 (198, 200, 202 S07;
232, 234 S08); steady totals: S02 56/90 S04 186/300 S05 33/90 S06 151/220 S07 459/480 S08 163/180
S09 108/130 S10 763/850 S11 84/130 S12 176/270 S13 30/90 S14 76/100 S15 287/330; fast frames
9/15 (S07 179/182/197/204, S10 305, S15 498/502/503/504); stance 17/517; legs 2/517 (S07 197,
S15 516); place p50 1.1 p90 2.7; between 6/313; portrait 13.2; colour mean 11.4 worst 22.2 (f49).
The 11 baseline fails: build rider extra map face backdrop alike portrait sharp furrow colour.

## Calibration (reuse this)

- The DP's node-0 layer must be an array of arrays (`dp = [cands[0].map(...)]`), like nodes 1..m-1.
- Composed 3D steps spike at flip-boundary frames when the roll crosses one (|d(f-1) + d(f)|);
  f348's spike grew to 81 with d=-59 (one fast frame, allowed). S15 498-504 spikes are
  baseline-inherent. Do not "fix" moved flips (309/315 etc).
- S07's TURN budget forced the minimal-turn chain at f180/192/204 in session 130 (err 2.0/2.4/2.1
  now - the old 14.2/14.7/14.9 note is stale); if any future change moves the board pose there,
  re-check the lean rounding first.
- The ground gate rounds edge; 39.8 renders as 40 and passes. Keep a margin below 40 when tuning
  (tryDip uses 39.5).
- `compare` picks its own frames for a shot id; use explicit `f<NN>` words for done-when frames.
- Degrees vs radians bit two offline probes this session (arc() returns radians) - when computing
  profiles by hand, keep one unit and convert once.
- out/solve-lean.json currently holds the NEW solve (0/60, 2/242) while src/shots holds the OLD
  tracks - do not judge the film by an eval until --type has run.