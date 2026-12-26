# Handoff

## Current state

**T15w is PARTIAL (session 135, commit after this one). The gaze solve was rebuilt and landed.**
`scripts/solve-head.mjs` was rewritten around the rig's ACTUAL math and now runs the real pipeline:
it patches `mod.rider.headNod/headTurn/headTilt` through the new `window.__rig = { modules, rider }`
handle (src/main.js, same pattern as __fx/__trail), re-seeks with `F.seek(t, {samples: 1})` and
measures with the tool's own head-box walk. The three rig facts it uses, all verified exact in-page
at f120: head world rotation = `B * hq` with `B = rootWorldQuat * root.userData.baseQuat` (the
boot-line/ray basis captured BEFORE the chest turn - the old solve used the body quaternion and was
wrong by the chest angle); the marker offset is `w = faceMark.position - cHead` (the T is not
straight ahead); the head pivots about its MIDDLE so `markerWorld = X + sT * (B*hq) * w` with `sT`
the head's world scale (root build x riderScale) - forget sT and you are 26% of |w| off.
Solver structure: analytical seed (ray through the target pixel meets the sphere of radius sT*|w|
about X; then (B*hq)*w = y/sT by Newton in YXZ) -> damped 2-equation Newton on the marker's screen
position -> wrapped +-1.5 rad tilt scan (0.05 steps) -> best-keeping joint 3-equation Newton
(marker x, y, screen tilt) -> gate-number verification. When a frame still fails, a BRANCH SCAN
runs: coarse turn grid + 1-D Newton on nod, scored by facing / reachable tilt / head uprightness,
the two best re-solved in full (the marker equation has several discrete (nod, turn) branches;
f345 and f510 live on the wrong branch by default). Away frames scan turn for front <= -0.4.
Typed into all 15 shots with `scripts/type-head.mjs` (85 face frames).

`node tools/film.mjs check` -> `out/check-t15w-s135-run1.log`:

| gate | session-134 | now | done-when (T15w) |
|---|---|---|---|
| face | FAIL 27/85 | **PASS 85/85** | PASS |
| portrait | FAIL 13.2 (26 > 14.5) | FAIL 11.6 (13 > 14.5) | <= 11.2, <= 9 over |
| rider | FAIL 17/85 | FAIL 14/85 | <= 5 |
| goggles | PASS 3/14 | PASS 1/14 (357 x0.70 as high) | PASS |
| posture / neck / legs | 2/67, 3/517, 1/517 | 1/67, 4/517, 1/517 | PASS |
| skin / lens / stance / place / size / lean | PASS | PASS | PASS |

The failing set is EXACTLY the baseline ten (build rider extra map backdrop alike portrait sharp
furrow colour) - no new failing line; every line that passed at session start still passes
(ground 2/242, side 1/46, slope 80/80, steady max 81, chest, hands 4/133, boots 259/259, seen 6/259,
front, errors none, player 60). Measured now: colour 11.3 worst 21.6 (f49); place p50 1.1; size 98%;
posture median 1.38 = original.

## What is left of T15w (next session, in this order)

1. **The size/height rounds (the rider gate, 14/85):** at every key frame with a whole head, divide
   `build` by the head size ratio k the rider line prints (77 x1.20, 90 x1.27, 114 x0.86, 120 x0.80,
   204 x0.85, 231 x0.84, 239 x0.81, 291 x0.85, 339 x0.85, 342 x0.83, 348 x1.21, 354 x0.82, 357 x1.21,
   393 x0.82), shift `headLift` by the head-centre height difference (compare prints the boxes),
   re-solve the gaze (`node scripts/solve-head.mjs` ~12 s, then `node scripts/type-head.mjs`),
   re-check; three rounds. build is a per-shot `trackLinear` - add/adjust its keys at those frames.
   CAUTION: build scales the WHOLE rider including the board (the board boxes in the size gate move
   by the same factor) and about the root origin (head box centre moves in the picture - headLift
   takes the vertical part); watch size, place and posture after each round.
2. **T15w2 (split off session 135, see .ai/tasks.md):** the face geometry (hood opening 0.72-0.75 hw
   vs 0.55 now, eyes, muzzle, ears, tuft, goggles outline), the jacket-over-chin near-side slide
   with the 60-deg limit and the fifth-length fold in unifyRider, and the f348-350 upright-body
   residual (head derivation inside unifyRider, head's screen place must not move, re-probe q2).
   Portrait (11.6 vs 11.2, 13 frames over 14.5: 455/463/459 S13, 348 S10, 32/39 S02, 192/204 S07,
   339/342 S10, 240 S09, 134 S05, 454 S12) is what the geometry owns; the worst cells are the
   remake's indigo hood where the original shows face - wider opening and correct gaze both feed it.
3. Done-when of T15w: check passes portrait, face, rider, goggles, lens, skin, legs, posture,
   stance, place, size, lean; `compare S05 S06 S10 S13 --zoom rider` looked at: whole face visible,
   no jacket over the chin. NOT yet looked at this session (context ran out).

## The head solve, as built (scripts/solve-head.mjs - reuse, do not rebuild)

- `node scripts/solve-head.mjs` solves all 85 face frames (~12 s, 7 chunks); `--only 120,345` and
  `--chunk N` exist. Writes out/solve-head.json (GITIGNORED - regenerate, do not trust a stale one:
  a full run overwrites it; a `--only` run leaves a partial file that type-head would type!).
  `node scripts/type-head.mjs` replaces the three `// T15b head solve` blocks in src/shots.
- The record carries `dbg` (newton3 cost trace) and `cands` (branch scan) for diagnosis.
- It depends on `window.__rig` in src/main.js - if that handle is ever removed the solver dies.
- Newton fns recompute the target from the box they just measured (a fixed target from an older box
  converges 27 px off - f510). newton3 restores its best-measured pose, never worse than the scan's.
- After ANY change to head geometry or unifyRider: re-run the solve (the marker/sphere/cHead all
  move) and re-type, then the FULL check and diff the failing set against
  out/check-t15w-s135-run1.log.

## The lean solve, as built (scripts/solve-lean.mjs - reuse, do not rebuild)

Phase 1 (`--solve-only`, instant, offline): reads out/solve-lean-cols.json (board's nine normalised
world columns per frame 32..525, from bc44908) + reference/keys.json; per shot a 2D DP (cost,
fast-frame count) over branch candidates (exact up to min(90, CAP+BOOST[f]) plus a 1-deg scan),
edge/roll-rate legality per interpolated ON-SNOW frame, DIP leg profiles for S07. Phase 2 (`--type`):
types boardRoll/boardYaw/boardPitch from the solve, channel turn = sigma(f)*d(f) (sigma = flip ? -1
: +1), branch nearer the previous frame, boardYaw gets bodyTurn added back. **Phase 2 reads the
current file's boardRoll as the old roll - run it ONLY after `git checkout bc44908 -- src/shots`.**
It covers s02..s15. The solver does NOT model q2 (legs) - always probe q2 after typing a large roll.

## Gate semantics that decide other work (verified by reading tools/film.mjs)

- see = asin(boardY . camDir); side = sign; edge = asin(|col2.y|); turned() flip-invariant.
- LIMIT: turn 20, spin 45, lean 15, leanMiss 8, edge 40, stance 90/0.95, legs 0.6/0.35/70,
  legsMiss 8, groundHigh 0.02, groundLow -0.1, portrait 11.2/14.5/9, face 0.13/15deg/0.88,
  headLow 0.86/headHigh 1.16/headMiss 5, neck 0.12/5, hands 0.35/0.85, chest 45/0.9, skin 12,
  things 13, placeMedian 2.5/placeP90 6/placeFar 10x3, colourMean 10/colourWorst 17, fps 50.
- legs (REACH): q0 = |hem->boots| / |hem->head| <= 0.6; q1 = q0*sin(angle(d, bodyUp)) <= 0.35;
  q2 = angle(d, boardY) <= 70 where d = hem - bootsM; <= 8 frames may fail of 517.
- ground counts edge only on onSnow frames: f < 501 && !JUMPS, JUMPS = [[167,184],[346,360],[503,516]].
- steady: composed per-shot turn totals (S10 850, S07 480 ...) and <= 15 fast frames of 517.
- face gate: the T (head.userData.face marker) within 0.13 of the head box, tilt within 15 deg,
  front >= -0.25 (-0.8 on side frames), at least 88% fit and no shot worse than a third.

## Probe workflow (reuse)

`node tools/film.mjs compare f90 f204 f342 f348 --zoom rider` (explicit frames; writes
shots/compare/moments-rider-1.jpg); `strip S07` / `strip f196 f206 --n 14`; `still f348 --samples 24`;
`node tools/film.mjs eval "$(cat /tmp/geom-s10.js)"` (q0/q1/q2/see/dUp/bUp probes); 
`node scripts/smoke-lean.mjs`; `node scripts/solve-head.mjs --only f1,f2` for fast head probes.
Open sheets with read and name the three biggest differences. "flip moved 2" in smoke-lean is a
FALSE ALARM (ud.flip is the runtime chest-turn flag, not a typed channel).

## Calibration / gotchas (carry forward)

- The head solve's rig relations (B, w, sT) were verified exact at f120; if capybara.js geometry
  changes (hood, face sphere, cups) they still hold, but cHead and the box move - re-solve.
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set;
  the head moves with u/X, so face/portrait/place/skin are the watch rows. Session 134 lost skin
  once by tilting the head with the body (the `_uq4` capture order).
- The S10 air spin (346-360) runs unifyRider with follow=1 (body glued to the board roll); the
  head keeps place AND orientation there (`_uq4` captured before the tilt). f348-350 still tilts the
  upper body ~27-48 deg vs the original's upright - T15w2 owns it.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202} fixes
  ground 198/200/202 and f197 q2 75.4->49.8. S08 232/234 ground misses are baseline-own.
- The ground gate rounds edge; keep margin below 40. compare picks its own frames for a shot id -
  use explicit f<NN> words for done-when frames. Degrees vs radians bit several probes (solve json
  d/chosen.d are radians).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve (`git checkout bc44908 -- src/shots` first):
  --type multiplies onto the current file's roll. (The HEAD solve has no such baseline: it patches
  channels in-page and types absolute values.)
- Measured now: colour 11.3 worst 21.6 (f49); portrait 11.6 (13 over 14.5); rider 14/85; face 85/85;
  place p50 1.1 p90 ~3; size 98%; seen 6/259; between 6/313; steady max step 81; stance 16/517;
  posture 1/67; neck 4/517; boots 259/259; deck 28deg/0.10; hands 4/133.