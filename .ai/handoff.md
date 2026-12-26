# Handoff

## Current state

**T15w3 is [x] (session 141), via its OR clause.** The four leftover portrait cells were attacked with pose
nudges scored by a new offline replica of the gate metric (scripts/portrait-score.py). ONE of the four got
under 14.5 and the gate now reads: portrait PASS, median 10.6 (limit 11.2), **6 cells over 14.5** (limit 9):
32 S02 16.3, 39 S02 15.5, 339 S10 15.1, 204 S07 15.1, 455 S13 14.9, 463 S13 14.6 (out/check-t15w3-s141-run3.log).
348 S10 came off the list: `headTurn@348` 1.434 -> 2.05 in src/shots/s10.js (replica 14.91 -> 10.97; the original
at 348 shows the back-left of the hood, the extra turn hides the cup/face the way the original does). 348 is a
SIDE face frame (keys face [1.0, 0.68, null]) so only `front >= -0.8` constrains it - compare f348 face passes.
face 85/85, goggles/skin/things/place/size/player/errors as baseline, fail set = the seven other-task lines
{extra, map, backdrop, alike, sharp, furrow, colour} - identical to the session-start baseline (run3).
The Done-when's "at least two of the four under 14.5" is NOT met on the gate (only 348); the three leftovers
are shown unreachable within the face gate and are the OR-clause note (also in .ai/decisions.md, session 141):
- 32/39 S02: lowering headTurn opens the face toward camera-left (replica 16.19 -> 15.30 at 1.62) but the face T
  leaves its 0.13 margin (x 0.89 -> 0.818 at 1.62, 0.765 at 1.50, 0.721 at 1.40 = face fails); score never passes
  ~15.3 inside the margin; headTilt roll +/-0.2 makes both worse (16.73 / 15.44). Residual = hood rim covering the
  left cheek (s138 head geometry) -> geometry change cascades into gaze re-solve, skin, goggles, build, things.
- 339 S10: sweep of turn/tilt/nod/lift; best combo (turn 1.90 + tilt 1.10) = gate 15.3 (worse than 15.1) AND image
  tilt +22 vs +6 (face gate allows it as its 1-miss; the Done-when's 85/85 forbids it). Residual = crouch
  jaw/collar geometry (jacket fills the head box's lower right where the original has the shadowed jaw).
- 204 S07: nod/tilt/turn sweep; best combo moved the gate 15.1 -> 15.0 and changed the worst cell from orientation
  to SHADING (original hood sunlit #877aac vs remake shaded #282e7a) - an S07 light-rig residual. Reverted (no gain,
  and the nudge buried the face in the sheet).
New task **T24** owns the three leftovers (head geometry / S07 light), not gaze nudges.

**The things gate still has ZERO headroom (12 of 12).** Any rider pixel change can flip it; if `things` fails after
an edit, look at whether the board box or the snowman box gained a cluster before touching the things.

## What the next session does

Pick the first `[ ]` task whose deps are `[x]`: T15s4 (close-range spruce), T15s2b (S12 shade bands), T15r (map),
T17-T22, T23 (S04 decor wall behind the snowman), T24 (portrait leftovers), T05c (gated on T15/T19/T20/T21).
T15w3 is closed; do NOT re-open it for gaze nudges - use T24. If a T24 edit changes head geometry, unifyRider,
build or headLift: re-solve the gaze and run the FULL check; watch face/portrait/place/skin/neck/things.

## The portrait scorer, as built (scripts/portrait-score.py - reuse, do not rebuild)

- `python3 scripts/portrait-score.py ORIG.jpg o0 o1 o2 o3 REMAKE.jpg r0 r1 r2 r3` prints the gate's cell-by-cell
  head distance (HEAD polygon mask, 24x24 cells, R=2 near-shift, symmetric Lab distance on 8x8 block means).
- Replicates the gate within ~0.2 WHEN fed the gate's own boxes (39: 15.38 vs 15.5; 204: 15.21 vs 15.1;
  348: 14.91 vs 14.9). GOTCHA: for a pose variant the remake box MUST be re-measured (project the head vertices
  with an eval like /tmp/hb.js: walk F.objects.head meshes, v.z < -cam.near, project, min/max; the cull sign is
  v.z < -near, not >). Scoring a variant with the OLD box mispredicted 204 (replica 14.47 vs gate 15.0) and the
  339 combo (replica 14.61 vs gate 15.3). Rank with it, verdict with `check`.
- Face-gate headroom for a nudge: read remake T frac from the same eval vs keys.json face; non-side frames need
  |x-w0|<=0.13 and |y-w1|<=0.13 and |tilt-w2|<=15; SIDE frames (w0<0.03 or >0.97) only need front >= -0.8.
  headTilt changes image tilt with a sign and gain that only measurement reveals (1.3071->1.10 moved tilt 6->22).

## The size probe, as built (scripts/size-probe.mjs - reuse, do not rebuild)

- Modes: full (all key frames of S03/S04/S05/S07/S08/S10/S12 with a whole head), `--fail`, `--r2`, `--r3`.
  Reads `mod.rider.build(f)` / `.headLift(f)`; patches headLift in-page for sens.
- `k = sqrt(remake_head_area/original_head_area)`; gate x0.86-1.16, 5 may miss. build scales the WHOLE rider about
  the root (head place moves a lot); headLift shifts the camera ray (positive = head LOWER); coupled and NON-LINEAR
  - correct in small steps, re-measure, never one big jump. Typed: s04 84 -0.129/0.77; s05 120 0.162/1.24,
  126 0.282/1.56, 134 0.115/1.20 (+135 hold 0.115); s08 231 0.133/1.03; s10 342 0.28/1.2; s02 32 -0.121/0.8.

## The head solve, as built (scripts/solve-head.mjs - reuse, do not rebuild)

- `node scripts/solve-head.mjs` solves all 85 face frames (~15 s); `--only`/`--chunk` exist (NEVER `--only` before
  typing - partial file). Writes out/solve-head.json (GITIGNORED). `node scripts/type-head.mjs` replaces the three
  `// T15b head solve` blocks (`--dry` previews). s138/s139: face 85/85.
- Re-solve after ANY head geometry, unifyRider, build or headLift change. Rig facts (verified f120): head world
  rotation = `B * hq`, B = rootWorldQuat * root.userData.baseQuat; marker offset `w = faceMark.position - cHead`;
  head pivots about its MIDDLE.
- T15w3 typed pose deviations from the solve (348 headTurn 2.05) are post-solve residuals: the solve does not
  know about them; re-running type-head.mjs WOULD revert 348 to 1.434. If the gaze is ever re-solved, re-type
  348's deviation after (or accept 348 going back over 14.5 and re-nudge).

## The lean solve, as built (scripts/solve-lean.mjs - reuse, do not rebuild)

Phase 2 types on the bc44908 baseline ONLY (`git checkout bc44908 -- src/shots` first). Not needed unless the
board channels change.

## Gate semantics that decide other work (verified by reading tools/film.mjs)

- portrait: median <= 11.2 over 82 key frames, at most 9 cells over 14.5 (6 now). skin 12 per spot (hood margin is
  THIN: render #56519c vs #454684 - do NOT lift the hood more).
- legs q2 = angle(hem->boots, board deck normal) <= 70, 8 misses may; spin window 346-360 measured 8-44 with
  follow gain 0.35. neck: hem->head within 12%, 5 may miss (0 now). rider k x0.86-1.16, 5 may miss (0 now).
  goggles 0.12/1.2/1.4, 4 may miss (0 now). face 0.13/15deg/0.88 (85/85; ONE miss is tolerated by the gate but
  T15w-style Done-whens demanded 85/85 - do not spend the miss).
- stance 17/517. place p50 1.1 / p90 2.7. size 98%. ground 2/242 (S08 232 own), boots 259/259.
- `things` (12 misses, ZERO headroom) and `alike` (8/8 fail, pre-existing) are the things-colour lines; `build`
  PASSES (mittHw 0.17, boots 0.33, hem-to-head 1.13).
- Failing lines: extra, map, backdrop, alike, sharp, furrow, colour (other tasks' work).

## Probe workflow (reuse)

- `node tools/film.mjs compare S05 S06 S10 S13 --zoom rider` writes one sheet per shot per frame group;
  `--zoom board`/`--zoom snowman` exist; `compare f339 f348` writes moments-1; `strip S07`; `still f60 --samples 48`.
- Open sheets with read and name the three biggest differences. A FULL check takes ~3-5 min:
  `nohup node tools/film.mjs check > out/... &` as its OWN command (a `&&` chain before `&` dies with the tool
  call), then poll the log. Never start a check while an edit is pending - run2 of s141 measured a half-reverted
  state because of it.
- `node tools/film.mjs eval "<js>" --t <f/30>` is fast; frame->seconds is f/30.
- Crop comparison that works: crop BOTH images by their OWN measured head boxes (remake box from check.json
  frames[].boxes.head or the hb.js eval), same size, side by side - cropping the remake by the ORIGINAL box lies
  (348's remake box is x+48 px off).

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-solve.
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set; watch
  face/portrait/place/skin/neck/things.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes - do not revert blindly; the jacket keeps
  #242955 (cloth gate). Boot albedo is #182545 (T15x) with fillT 0.045 / fillCol #3a3f5e - cloth boot median
  #3f467a vs target #314373, do not brighten it back.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234 ground
  misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve. The HEAD solve has no such baseline.
- S05 120/134 still carry the upright-vs-lean POSE residual (T19's colour clause), but the FACE is fully visible.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen the follow window or raise the
  gain without re-probing q2 at 344-362.
- The boot's toes point along the board's LOCAL Z (the width axis) - a rig convention the gates accept; do not
  "fix" the stance inside polish tasks without a new task.
- T23 still open: the S04 decor stands a dark spruce wall behind the snowman at f96-114 where the original shows
  bright snow; it is what the snowman's things/alike cells sit on.