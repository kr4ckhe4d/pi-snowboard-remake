# Handoff

## Current state

**T15w and T15w2 are [x] (session 139).** Every done-when line passes in the s139 full check
(out/check-t15w2-s139-run1.log, identical fail set to s138 run4: the eight other-task lines
{build, extra, map, backdrop, alike, sharp, furrow, colour}): portrait 10.6 median / 7 over 14.5 of
9 may; face 85/85; rider, goggles, lens, skin, legs 5/517, neck 0/517, posture 67/67, stance, place
p50 1.1/p90 2.7, size 98%, lean, plus ground/side/slope/steady/boots/chest/seen/front/cloth/trees.
The done-when's last clause (the sheets) is COMPLETE: S05 120/126/134 and S13 455/459/463 looked at
in s138; S06-rider-1/2 (138/144/150/156/162/169), S10-rider-1..5 (273-360) and the moments zoom
(339/348/354/357) looked at in s139: whole face visible and jacket below the chin at every frame
where the original shows a face (S06 138 head out of picture in BOTH; S10 351 the back view matching
the original; 348 shows MORE face than the original - the reverse of the disease). 339's collar ring
at the chin is the crouch head pitch - the face (goggle rim, lens, muzzle, T) is fully visible, so
not the rig occlusion the chin slide fixed. The spin body reads upright at 348/354 with the head
attached (neck 0/517; follow gain 0.35 inside unifyRider, window untouched). The four portrait cells
still over 14.5 (32/39 S02 carve head-turn, 339 S10 crouch pitch, 204 S07 jump, 348 S10 spin head
orientation) are handed to the NEW polish task **T15w3** (tasks.md, after T15w2) - do not chase them
inside a gate task: the face gate is 85/85 and a gaze nudge is high-risk.

## What the next session does

Pick **T15x** (first `[ ]` task in file order whose prerequisites are met; it owns the failing
`build` line: mittens 0.31 hw vs wanted 0.13-0.23 with thumbs, the one-round-shoe boot with collar
and tread sole and two instep straps, and the board-top pattern - snowflakes/stripes/boots sequence,
golden edge line, plain crimson underside). Other open tasks: T15w3 (polish, optional), T15s4,
T15s2b, T15r, T15t, T15n, T17, T18, T19, T20, T21, T22, T05c (gated on T15/T19/T20/T21 doing their
part - not next). If a T15x edit touches head geometry, unifyRider, build or headLift: re-solve the
gaze and run the FULL check; watch face/portrait/place/skin/neck.

## The size probe, as built (scripts/size-probe.mjs - reuse, do not rebuild)

- Modes: full (all key frames of S03/S04/S05/S07/S08/S10/S12 with a whole head), `--fail` (the 14
  round-1 frames + sensitivity), `--r2` (s137 five), `--r3` (s138 six: 84/120/126/134/231/342 +
  sensitivity). Reads `mod.rider.build(f)` / `.headLift(f)`; patches headLift in-page for sens.
- `k = sqrt(remake_head_area/original_head_area)`; gate x0.86-1.16, 5 may miss. build scales the WHOLE
  rider about the root (head place moves a lot: ddy/dbuild ~ -330 px/unit); headLift shifts the camera
  ray (positive = head LOWER) and nudges k; they are coupled and NON-LINEAR - correct in small steps,
  re-measure, never one big jump. Current typed values: s04 84 -0.129/build 0.77; s05 120 0.162/1.24,
  126 0.282/1.56, 134 0.115/1.20 (+135 hold 0.115); s08 231 0.133/1.03; s10 342 0.28/1.2; plus the
  s136/137 keys unchanged elsewhere.

## The head solve, as built (scripts/solve-head.mjs - reuse, do not rebuild)

- `node scripts/solve-head.mjs` solves all 85 face frames (~15 s); `--only`/`--chunk` exist (NEVER
  `--only` before typing - partial file). Writes out/solve-head.json (GITIGNORED). `node scripts/type-head.mjs`
  replaces the three `// T15b head solve` blocks (`--dry` previews). Session 138: 0 predicted fails
  after the final geometry; the s139 check confirms face 85/85.
- Re-solve after ANY head geometry, unifyRider, build or headLift change. Rig facts (verified f120):
  head world rotation = `B * hq`, B = rootWorldQuat * root.userData.baseQuat; marker offset
  `w = faceMark.position - cHead`; head pivots about its MIDDLE.

## The lean solve, as built (scripts/solve-lean.mjs - reuse, do not rebuild)

Phase 2 types on the bc44908 baseline ONLY (`git checkout bc44908 -- src/shots` first). Not needed
unless the board channels change.

## Gate semantics that decide other work (verified by reading tools/film.mjs)

- portrait: median <= 11.2 over 82 key frames, at most 9 cells over 14.5 (7 now). skin 12 per spot
  (hood margin is THIN: render #56519c vs #454684 - do NOT lift the hood more).
- legs q2 = angle(hem->boots, board deck normal) <= 70, 8 misses may; spin window 346-360 measured
  8-44 with follow gain 0.35. neck: hem->head within 12%, 5 may miss (0 now). rider k x0.86-1.16,
  5 may miss (0 now). goggles 0.12/1.2/1.4, 4 may miss (0 now).
- face 0.13/15deg/0.88 (85/85). stance 17/517. place p50 1.1 / p90 2.7. size 98%.
- The check measures key frames only; `pop`-style comparison lives inside the rider line.
- `build` (T15x's line) currently fails on mittens width 0.31 only.

## Probe workflow (reuse)

- `node tools/film.mjs compare S05 S06 S10 S13 --zoom rider` writes one sheet per shot per frame
  group; `compare f339 f348 f354 f357 --zoom rider` writes moments-rider-1; `strip S07`;
  `still f60 --samples 48`.
- Open sheets with read and name the three biggest differences. "flip moved 2" in smoke-lean is a
  FALSE ALARM. A FULL check takes ~3-5 min: `nohup node tools/film.mjs check > out/... &` as its OWN
  command (a `&&` chain before `&` dies with the tool call), then poll the log.
- `node tools/film.mjs eval "<js>" --t 2.0` is fast; /tmp/q2probe.mjs (session 138) prints q2 and the
  body-vs-board-normal angle per frame 344-362.

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-solve.
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set; the
  head moves with u/X, so face/portrait/place/skin/neck are the watch rows.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes - do not revert blindly; the
  jacket keeps #242955 (cloth gate).
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202}; S08
  232/234 ground misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve. The HEAD solve has no such baseline.
- S05 120/134 still carry the upright-vs-lean POSE residual (the body leans more than the original -
  T19's colour clause), but the FACE is fully visible there.
- Do NOT chase the four portrait leftovers (32/39/204/339/348) outside T15w3: they are pose/gaze
  residuals with the face gate at 85/85; a nudge that moves one can break the gate that passes.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70) and the body upright-ish; do not
  widen the follow window or raise the gain without re-probing q2 at 344-362.