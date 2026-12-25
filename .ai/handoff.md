# Handoff

## Current state

**T15v is DONE and committed** (session 130). The board's roll is solved offline and typed into
`src/shots/s02..s15.js` (boardRoll/boardYaw/boardPitch single-line `track([[f, v], ...])` arrays).
`out/check-t15v-s130-run1.log`: **lean PASS 2/60** (was 26), **ground PASS 5/242** (was 8), side 1/46,
slope 80/80, steady PASS, boots 259/259, deck PASS, stance 17/517, legs 2/517, place p50 1.1 / p90 2.7,
between 6/313, skin/things PASS. The 11 failing lines (build rider extra map face backdrop alike portrait
sharp furrow colour) are **all baseline fails** - no new failing line. `scripts/smoke-lean.mjs`: 2/60 misses,
exactly as the solver predicted. Sheets `shots/compare/moments-rider-1.jpg` (f90/f204/f342/f348) and
`S04/S07/S10-rider-*.jpg` looked: board on the snow (f348 inside the jump window 346-360) with its top deck
showing, never the underside standing in the air.

Next task in order: **T15v2** (the last 2 lean misses - f90 err 16, one degree over the limit, and f348 err 35 -
plus the S07 edge frames 198/200/202), then T15w, T15x.
Working tree clean except this handoff. Baseline check for comparison: `out/check-t15v-s128-base.log`.

## Next step (session 131)

Start T15v2. The lean misses: **f90 is one degree over** (remake +12, original +28, err 16 - the solver's
scan picked the best roll inside edge 35 / |d| 45 and it still lands 16 off) and **f348 err 35** (remake -16,
original +19; f348 sits inside the jump window 346-360 where the raw-rate cap is 45, so a bigger roll is
legally possible there). Options, in order of preference: (1) widen CAP for those frames only (the body gates
survived baseline rolls of ~50 deg, and the DP's 200*|d| term keeps the roll minimal elsewhere); (2) accept
them - they are within the 8-miss budget and the film already passes. For S07 f198 (edge 69!) / f200 / f202 the
EDGE-180 rung let the minimal-turn chain roll over the baseline's own 42-48 region; a rung that also caps edge
at 45 along S07's path but relaxes TURN would fight the budget (S07 total is already 459/480). Whatever you
change, re-run `scripts/solve-lean.mjs --solve-only`, then `--type`, then `scripts/smoke-lean.mjs`, then the
full check; compare against `out/check-t15v-s130-run1.log`, not against the baseline alone.

## The lean solve, as built (scripts/solve-lean.mjs - reuse, do not rebuild)

Phase 1 (`--solve-only`, instant): reads `out/solve-lean-cols.json` (the board's nine normalised world columns
at every frame 32..525, saved from the baseline) and `reference/keys.json` (see targets). Because `board.scale`
is uniform and `A_FLIP = Ry(pi)` is post-multiplied on the local quaternion, the typed board's world
orientation at frame f equals the baseline columns mixed by Rx(d(f)); see/edge/turned() are flip-invariant, so
the whole solve is offline. Per shot: candidates per see frame (exact branches see = target, plus a 1-degree
scan grid with err <= 12, merged), legs legal when every interpolated frame keeps edge <= EDGE and the **raw**
roll rate <= 20 deg/frame (45 inside the jump windows 346-360 / 193-206); a 2D DP over (cost, fast-frame
count) with a soft budget fastMax; cost = 60*err^2 + 200*|d| (+ a cliff above err 15) + 500 per composed
step over its limit. Rung ladder: EDGE 35 -> 40 -> 180 (no edge constraint), CAP 45 -> 30 -> 180, fastMax
8 -> 15. A shot with no legal chain keeps d = 0 (baseline roll). Phase 2 (`--type`): channel turn =
sigma(f)*d(f), sigma = flip ? -1 : +1; new local quaternion = Q * Ry(eps), decomposed YXZ picking the branch
nearer the previous frame; boardYaw gets bodyTurn added back. Tracks are rewritten in place by bracket
matching. `--type` ran on 13 shots (s02..s15); s01/s03/s16/s17 have no boardRoll channel and are untouched.

## Gate semantics that decide other work (verified in earlier sessions by reading tools/film.mjs)

- `see = asin(up . c)`, `side` = sign of the same dot; `edge = asin(|col2.y|)`; `turned()` = 3D angle between
  consecutive board orientations from the nine normalised columns. All flip-invariant.
- LIMIT: turn 20, spin 45, turnShare 0.97, lean 15, leanMiss 8, edge 40, groundHigh 0.02, groundLow -0.1,
  stance 90, stanceShare 0.95, legs 0.6, legsMiss 8, skin 12, things 13, between 9, placeMedian 2.5, placeP90 6,
  colourMean 10, colourWorst 17. Steady: per-shot composed totals (TURN budgets S01 90 ... S10 850, S15 330) and
  at most 15 fast frames of 517 with worst step <= ~76 (S07 f204 is 76 now, S15 f498 is 68 - baseline's own).
- Ground counts only EVEN frames 32..516 (242), at most 7 misses; current misses 198, 200, 202 (S07) and
  232, 234 (S08) = 5. Lean counts the 60 see frames; current misses 90 (err 16) and 348 (err 35) = 2.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)

`node tools/film.mjs compare S04 --zoom rider`; `compare f90 f204 f342 f348 --zoom rider` (explicit frames -
the done-when frames are NOT the shot key frames the tool picks by itself); `strip S07`; `still f204 --samples
48`; `eval "<js>" --t 3.4`; `node scripts/smoke-lean.mjs` (re-reads see/edge/flip at the 60 see frames after
typing, ~1 min). Always open the sheets with the read tool and name the three biggest differences.

## The lit-label recipe (T14/T14b/T16 - keep it)

Unchanged from session 128: labels light and go out on time, `labels`/`glow`/`texts` all PASS.

## Measured numbers (s130, out/check-t15v-s130-run1.log)

lean 2/60 (90: +12 vs +28 = err 16, 348: -16 vs +19 = err 35); ground 5/242 (198, 200, 202 S07; 232, 234 S08);
steady totals: S02 56/90 S04 186/300 S05 33/90 S06 151/220 S07 459/480 S08 163/180 S09 108/130 S10 763/850
S11 84/130 S12 176/270 S13 30/90 S14 76/100 S15 287/330; fast frames 9/15 (S07 179/182/197/204, S10 305,
S15 498/502/503/504); stance 17/517; legs 2/517; place p50 1.1 p90 2.7; between 6/313; portrait 13.2;
colour mean 11.4 worst 22.2 (f49).

## Calibration (reuse this)

- The DP's node-0 layer must be an array of arrays (`dp = [cands[0].map(...)]`), like nodes 1..m-1 - the flat
  version made every transition read `undefined` and every shot come back NO CHAIN (cost ~40 min to find).
- Composed 3D steps spike at flip-boundary frames when the roll crosses one (|d(f-1) + d(f)|); they are
  baseline-inherent at S15 498-504 and unavoidable, hence the soft fast budget instead of a hard cap.
- S07's TURN budget (480) forces the minimal-turn chain at f180/192/204 (err 14.2/14.7/14.9 - passes by 0.1-0.8
  deg). If any future change moves the board pose at those frames, re-check the lean rounding there first.
- Flip movement between baseline and typed state is gate-harmless for see/side/edge/turned(); 309/315 moved
  (board spun 180 deg about its own normal - deck still faces the same way). Do not "fix" moved flips.
- The ground gate rounds edge; 39.8 renders as 40 and passes. Keep a margin below 40 when tuning edge.
- `compare` picks its own frames for a shot id; use explicit `f<NN>` words for done-when frames.