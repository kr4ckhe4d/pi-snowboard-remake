# Handoff

## Current state

**T15v2 is PARTIAL** (session 132). The lean solve is finished and its f90 + S07 parts are VERIFIED,
but the **S10 part breaks the LEGS gate**, so nothing is typed yet. `src/shots` is at HEAD
(session-130, commit e8770ce): the known-good committed state - lean 2/60, ground 5/242, legs 2/517,
every gate passing except the 11 baseline fails (build rider extra map face backdrop alike portrait
sharp furrow colour). Do not judge the film by an eval until --type has run (see the bug below).

What session 132 established (all measured with `node tools/film.mjs eval`, probes in /tmp):

- **The double-application bug (READ THIS FIRST).** `scripts/solve-lean.mjs --type` (phase 2) reads
  the CURRENT `src/shots` `boardRoll` as "oldRoll" and multiplies `Rx(eps)` on top. The solve's `d`
  is relative to the **pre-lean baseline = commit bc44908**, NOT session-130. cols.json baseline
  f90 see = -20.1 (session-130's is +12), so bc44908 is the baseline the solve expects.
  `git diff bc44908 HEAD -- src/shots` is ONLY the three board channels in s02-s15 (39 lines).
  **You MUST `git checkout bc44908 -- src/shots` before `--type`**, or the roll is applied twice
  (f90 edge 15 -> 62, q2 27.7 -> 115 - broken). Verified the math is otherwise sound: `eulYXZ`
  returns two branches that both reconstruct qn (|dot| = 1.0), and `main.js:479-481` applies
  `Ry(boardYaw-bt)*Rx(boardRoll)*Rz(boardPitch)` = the solver's `chanQuat`.
- **f90 fix VERIFIED GOOD** (typed on bc44908, BOOST {90:2} -> d=47): see=14 (err 14, lean PASS),
  edge=17, side=top, q2=26.7. The whole S04 band f86-124 stays under q2 70 (peak 68.4 at f108).
  d=56 (BOOST 11) FAILS legs: f96-108 q2 up to 93.5, ~13 frames over. BOOST {90:2} is the max safe.
- **S07 dip VERIFIED GOOD**: f197 q2 75.4 -> 49.8 (the dip fixes that leg miss too) and ground
  198/200/202; S07 total 409/480 fast 3 max step 54.4.
- **BLOCKER - S10 breaks LEGS.** The new solve's S10 spin rolls spike q2 (limit 70): f348 (flip,
  d=-59) gives q2 103/106/101/71 at f347/348/349/350, and f361-364 give 79-85 (post-spin, from the
  new solve's f360 flip d=21 + f361 d=31 - NOT only f348). 8 frames + f516 = 9 > legsMiss 8, so the
  legs LINE would fail (a new failing line - forbidden). session-130's S10 (f348 d~ -25, see=-16)
  had legs OK. Geometry: f348 q2 = 25.8 at d=0, ~106 at d=-59; showing the TOP deck (see>0) needs
  |d| > ~41 -> q2 > ~81. **f348 top-deck looks incompatible with the legs gate under the current
  rig** (the body derived from the boots does not follow the board's spin roll) - likely a T15w
  body-derivation matter, not a lean-solve one.

Solver state: `scripts/solve-lean.mjs` has `BOOST = { 90: 2, 348: 20 }` (committed as modified).
`out/solve-lean.json` (gitignored) holds that solve: f90 d=47 err 14.5, f348 d=-59 err 2.2, S07 dip
{rampEnd:197, g:-6deg, holdEnd:202}; predicted lean 0/60, ground 2/242 (232/234), fast 9/15.
Regenerate anytime with `node scripts/solve-lean.mjs --solve-only` (offline, instant).

## Next step (session 133) - exact order

Land the verified f90 + S07 fixes WITHOUT the S10 regression, then resolve f348 separately.

1. **Option (a) - recommended, safe:** type everything then keep S10 at session-130.
   - `git checkout bc44908 -- src/shots` (the true baseline).
   - `node scripts/solve-lean.mjs --solve-only` (confirm lean 0/60, ground 2/242 predicted) then
     `node scripts/solve-lean.mjs --type`.
   - `git checkout HEAD -- src/shots/s10.js` (put S10 back to session-130; its channels are
     self-contained, the per-shot d interpolation does not cross shots).
   - Expect: lean 1/60 (f348 only - the allowed miss), ground 2/242 (232/234), legs ~1/517 (f516;
     f197 fixed by the dip), f90 top deck. This meets every HARD done-when clause (lean <= 1,
     ground <= 3, no new failing line). The f348 sheet clause (top deck) is the only gap.
   - VERIFY before trusting: reach probe f86-124 + f192-206 (q2 < 70) and f340-364 on the TYPED
     state (S10 is session-130 now, so its q2 is the known-good profile); `node scripts/smoke-lean.mjs`
     (expect the 60 see frames: f90 ~+14, f348 stays at session-130's -16); full
     `node tools/film.mjs check` logged to `out/check-t15v2-s133-run1.log`, compared against
     `out/check-t15v-s130-run1.log` - expect lean PASS 1/60, ground PASS 2/242, legs/steady/boots/
     deck PASS, the 11 baseline fails unchanged.
2. **Then resolve f348 top-deck** (the done-when's last clause) as its own investigation:
   - The legs q2 gate is the binding constraint. Options: (i) treat it as a T15w body-derivation
     fix (the body should follow the board's spin roll during 346-360) and leave f348 as the 1 lean
     miss for now; (ii) constrain the S10 spin-region rolls in the solver (lower CAP/BOOST for the
     f348-361 flip frames) and re-measure q2; (iii) accept f348 underside and note the conflict in
     the task. Decide from measurement, do not guess - probe q2 at f347-350 for each candidate d.
3. Sheets for the done-when once a typed state is stable: `compare f90 f348 --zoom rider` and
   `compare f90 f204 f342 f348 --zoom rider`; open with read, name the three biggest differences;
   the deck at f90 must read top-deck (it does at d=47, see=14). Glance `strip S07` (the dip
   193-204 must not read as a wobble) and `strip S10`.

Then T15w (head/portrait - likely also owns the f348 body-follows-board issue), then T15x, then
T15s2b/T15s3 remainders, T05c.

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
  pose - measure, do not guess. session-130 legs misses: S07 197, S15 516.
- **The ground gate counts edge only on `onSnow` frames**: `onSnow = f < 501 && !JUMPS` with
  JUMPS = [[167,184],[346,360],[503,516]] - i.e. 165-186, 344-362 and >= 501 are FREE. `sunk`
  (low < -0.1) checks every !onSnow frame. The solver mirrors this.
- Lean counts the 60 see frames (gate ROUNDS see: |round(see) - target| <= 15 passes); ground
  counts even frames 32..516 (242), at most 7 misses.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)

`node tools/film.mjs compare S04 --zoom rider`; `compare f90 f204 f342 f348 --zoom rider`
(explicit frames); `strip S07`; `strip f196 f206 --n 14`; `still f204 --samples 48`;
`eval "<js>" --t 3.4`; `node scripts/smoke-lean.mjs`. Session-132 probes (recreate if /tmp is
cleared): `/tmp/verify-lean.js` (see/edge/side/q2/nk at f84,90,100,105,108,114,197,204,348 -
replicates the gate's line-223 see/edge formula, verified against the handoff's baseline numbers),
`/tmp/reach-band.js` (q2 at f86-124 step 2 + f192-206 step 2), `/tmp/reach-s10dense.js` (q2 at
f340-364 every frame). Always open sheets with the read tool and name the three biggest differences.

## The lit-label recipe (T14/T14b/T16 - keep it)

Unchanged from session 128: labels light and go out on time, `labels`/`glow`/`texts` all PASS.

## Measured numbers

- session-130 run1 (= the on-disk HEAD state until a correct --type; out/check-t15v-s130-run1.log):
  lean 2/60 (90: +12 vs +28 = err 16, 348: -16 vs +19 = err 35); ground 5/242 (198, 200, 202 S07;
  232, 234 S08); steady totals S02 56/90 S04 186/300 S05 33/90 S06 151/220 S07 459/480 S08 163/180
  S09 108/130 S10 763/850 S11 84/130 S12 176/270 S13 30/90 S14 76/100 S15 287/330; fast 9/15;
  stance 17/517; legs 2/517 (S07 197, S15 516); place p50 1.1 p90 2.7; between 6/313; portrait 13.2;
  colour mean 11.4 worst 22.2 (f49). The 11 baseline fails: build rider extra map face backdrop
  alike portrait sharp furrow colour.
- session-132 predicted (the BOOST {90:2,348:20} solve, offline): lean 0/60, ground 2/242 (232/234),
  S07 409/480 fast 3, S10 801/850 fast 2, composed fast 9/15. The S10 legs spike is NOT in these
  offline predictions (the solver does not model q2) - that is the blocker.

## Calibration (reuse this)

- **Type only on the bc44908 baseline** (the double-application bug above). This is the #1 gotcha.
- The DP's node-0 layer must be an array of arrays; composed 3D steps spike at flip-boundary frames
  (|d(f-1) + d(f)|); f348's spike grows with the roll. Do not "fix" moved flips (309/315 etc).
- The legs q2 gate is the binding constraint on any large board roll during a spin or carve -
  always probe q2 (f86-124, f192-206, f340-364) after typing, never trust the offline solve alone.
- S07's TURN budget forced the minimal-turn chain at f180/192/204 (err 2.0/2.4/2.1); if a future
  change moves the board pose there, re-check the lean rounding first.
- The ground gate rounds edge; 39.8 renders as 40 and passes. Keep a margin below 40 when tuning.
- `compare` picks its own frames for a shot id; use explicit `f<NN>` words for done-when frames.
- Degrees vs radians bit several probes (arc() returns radians; the solve json's `d`/`chosen.d` are
  radians) - keep one unit and convert once.
- out/solve-lean.json holds the new solve while src/shots (HEAD) holds session-130 - do not judge
  the film by an eval until --type has run on bc44908.