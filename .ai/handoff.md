# Handoff

## Current state

**T15v2 is DONE (session 134, commit after this one).** The body-follows-board rig fix landed and the
new lean solve is typed:

- `src/models/capybara.js` `unifyRider(rider, camPos, chestDeg, follow)`: after the boot-line basis
  is built and `_uq4` (the head's ray basis) is captured, `follow > 0` rotates the jacket axis `u`
  toward the board deck normal `boardY` (rotate u about u x boardY by follow*angle, re-square x,
  rebuild the basis). The HEAD keeps place AND world orientation (it rides `_uq4`); only the jacket,
  hips and the body side of the legs tilt - the neck takes up the difference. `follow` defaults to
  undefined/0, so every other caller (offline fitters) and every other frame is untouched.
- `src/main.js`: `const follow = mod.id === "S10" && tf >= 346 && tf <= 360 ? 1 : 0;` passed as the
  4th arg. Window 346-360 = the S10 air spin (JUMP_FRAMES row 2).
- `src/shots`: `git checkout bc44908 -- src/shots` + `node scripts/solve-lean.mjs --type` (BOOST
  {90:2, 348:20} already in the script; out/solve-lean.json gitignored, holds f90 d=47 err 14.5,
  f348 d=-59 err 2.2, S07 dip {rampEnd:197, g:-6, holdEnd:202}). The retype reproduced the s04/s07
  typed state byte-identically; ONLY `s10.js` differs from session-133 (new spin rolls: f345 -9deg,
  f346 -15.7, f347 -20.8, f348 +32.2, f349 +22.1, f350 +11.3 vs HEAD, plus small 0.5-5deg shifts
  over 273-299/310-338). s11 unchanged (its f361 d=31 was already in session-130).

`node tools/film.mjs check` -> `out/check-t15v2-s134-run3.log` (compare run1/run2 same session, and
the session-133 baseline `out/check-t15v2-s133-run1.log`):

| gate | session-133 | now | done-when |
|---|---|---|---|
| lean | PASS 1/60 (f348) | **PASS 0/60** (f348 see +16.8 vs +19) | <= 1 OK |
| ground | PASS 2/242 | PASS 2/242 (232/234) | <= 3 OK |
| legs | PASS 1/517 | PASS 1/517 (f516) | - |
| side/slope/steady/stance/boots/deck/skin/posture/chest/hands/neck | PASS | PASS | PASS |

The 11 fails are EXACTLY the baseline set (build rider extra map face backdrop alike portrait sharp
furrow colour) - no new failing line. steady max step 81 (was 68; inside the spin window, PASS).
smoke-lean: 0/60 misses. Geometry probe (q2 = legs' hem->boots vs boardY): 0-1.5 at 346-360,
47.9/46.5 at f342/345, 33.5/36.9 at f361/364 - all < 70.

**Sheets looked at** (`shots/compare/moments-rider-1.jpg`, frames f90 f204 f342 f348 --zoom rider):
top deck at f90 and f348 as in the original (f348 see +16.8 vs +19). Three biggest differences named
on the sheet: f90 - remake seen from back-left with arms folded vs original front-right arms forward
(face/chest residual = T15w); f204 - remake rolled further onto its side, head buried vs original
leaning ~30 deg with head up; f348 - remake body rolled ~27 deg with the board while the ORIGINAL
stays upright (reference 347/348/350 all upright-bodied) - see "Residual" below; f342 - remake back
view vs original front view (same face residual).

## Residual handed to T15w (the f348 body pose)

At f346-350 the ray rig tilts the WHOLE upper body: with follow=0 the jacket axis sits 36-48 deg
off vertical (the head-on-camera-ray placement pulls X sideways of the boots M once the board rolls),
with follow=1 the jacket aligns with the board (27 deg at f348) - both were tried and checked; the
[346,360] window was kept because q2 is then ~0 (margin) and the jacket reads glued to the board
(the [351,360] variant leaves a disconnected jacket at 348, still q2 50.4 < 70). The ORIGINAL keeps
his body upright at 346-350 while the board rolls under him. The cause is unifyRider's head
derivation (head on the ray through the fitted place), NOT the lean solve. Fix it inside unifyRider
(T15w's head/portrait work) without moving the head's screen place; re-probe q2 at 346-360 after
(any change to u or X moves q2). Do NOT narrow the follow window as a substitute - it was tried and
looks worse.

## Next step (session 135) - T15w's head/portrait work

T15v2 is [x]; T15w `[ ]` is the first open task. Its done-when: check passes portrait, face, rider,
goggles, lens, skin, legs, posture, stance, place, size, lean; compare S05 S06 S10 S13 --zoom rider
looked at (whole face visible, no jacket over the chin). Current numbers to beat: portrait 13.2
(limit 11.2, 29 frames > 14.5, budget 9), face 27/85 (limit: >= 88% fit), rider 17/85 (limit 5).
Baseline fails that T15w may reduce but not own: build/extra/map/backdrop/alike/sharp/furrow/colour.
Start from the task text in .ai/tasks.md (face percentages at f120, solve-head re-solve for the new
model, build/headLift size rounds, jacket-over-chin slide to the NEAR side with the 60-deg limit and
the fifth-length fold). The body-follows-board part of T15w is DONE (session 134) - do not redo it.
Remember: solve-head.mjs/type-head.mjs still mirror the OLD rig in places - check their constants
(HEAD_Y, LEG_LEN, baseQuat) against capybara.js before trusting a re-solve.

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

## Probe workflow (reuse)

`node tools/film.mjs compare f90 f204 f342 f348 --zoom rider` (explicit frames; writes
shots/compare/moments-rider-1.jpg); `strip S07` / `strip f196 f206 --n 14`; `still f348 --samples 24`;
`node tools/film.mjs eval "$(cat /tmp/geom-s10.js)"` (q0/q1/q2/see/dUp/bUp at f342..364, on disk);
`/tmp/verify-lean.js` (see/edge/side/q2 at 9 frames); `node scripts/smoke-lean.mjs`. Open sheets with
read and name the three biggest differences. "flip moved 2" in smoke-lean is a FALSE ALARM (ud.flip
is the runtime chest-turn flag, not a typed channel).

## Calibration / gotchas (carry forward)

- Type ONLY on the bc44908 baseline (`git checkout bc44908 -- src/shots` first): --type multiplies
  onto the current file's roll and the solve's d is relative to bc44908 (#1 gotcha).
- The legs q2 gate binds any large board roll during a spin/carve - probe q2 (f86-124, f192-206,
  f340-364) after typing, never trust the offline solve alone.
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set against
  out/check-t15v2-s134-run3.log; the head moves with u/X, so face/portrait/place/skin are the watch
  rows. session 134 lost skin once by tilting the head with the body (the `_uq4` capture order).
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202} fixes
  ground 198/200/202 and f197 q2 75.4->49.8. S08 232/234 ground misses are baseline-own.
- The ground gate rounds edge; keep margin below 40. compare picks its own frames for a shot id -
  use explicit f<NN> words for done-when frames. Degrees vs radians bit several probes (solve json
  d/chosen.d are radians).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Measured now: colour 11.4 worst 22.2 (f49); place p50 1.1 p90 ~3; size 98%; seen 6/259; between
  6/313; portrait 13.2; face 27/85; rider 17/85; steady max step 81; stance 16/517; posture 2/67;
  boots 259/259; deck 28deg/0.10.