# Handoff

## Current state

**T15w2 is [~]: every gate it owns PASSES (portrait 10.6 median, 7 over 14.5 of 9 may; face 85/85;
skin; rider; goggles; lens; legs 5/517; neck 0/517; posture 67/67; stance; place; size; lean), and the
fail set is back to the eight other-task lines {build, extra, map, backdrop, alike, sharp, furrow,
colour} (out/check-t15w2-s138-run4.log; baseline was out/check-t15w2-s138-base.log, same eight +
portrait).** The only thing left of T15w2 is its Done-when's sheet clause: S05 (120/126/134) and S13
(455/459/463) were looked at and show the WHOLE FACE with the jacket below the chin - the clause's
disease is gone. S06/S10 sheets (S06-rider-1/2, S10-rider-1..5, regenerated with the final code by
`compare S05 S06 S10 S13 --zoom rider`) were NOT looked at yet. T15w is still [~]: its unmet clauses
were T15w2's; re-verify T15w's done-when and tick both once the S06/S10 sheets are read.

Session 138 did, in order: geometry round 1 (face 0.87->0.99 x, hood rim torus 0.132->0.160, eyes
#4f4644 at the task's +-0.225 hw / 0.17 hw above the T with 14-deg inner drop, goggle rim outline
retyped to the task's x11-91 y29-59 percentages); gaze re-solved + typed; the rig chin fix (legMin
0.5->0.2, near-side head slide with the 60-deg cap, bridgeLegs trouser floor 0.2, collar + drawcords
0.04 lower); gaze re-solved again; size round 3 (build+headLift at 84/120/126/134/231/342, probe
gained --r3); rim height restored (first outline was too short: goggles gate x0.65); spin follow gain
0.35 inside unifyRider (window untouched, q2 measured 8-44 across 344-362 vs cap 70); carve albedo
#331e2a (skin T); hood albedo #2e3362 (portrait's sunlit top cells dropped 192/204/455/459/463).
Four FULL checks: run1 (rider+goggles regressions), run2 (they pass, skin T fails), run3 (skin
passes, portrait 10 over), run4 (portrait 7 over = PASS).

Portrait's four cells still over 14.5 (budget 9, 7 now - these are the leftovers, NOT required to
pass the gate): 32/39 S02 (remake's head turned too far right at the carve, left half of the box is
hood/jacket where the original has cheek), 339 S10 (crouch: head pitched down, hem ring at the chin),
204 S07 (jump, top-right cell), 348 S10 (spin: original shows the BACK of the head, remake the face -
a head-orientation residual, face gate passes anyway).

## What the next session does (T15w2, then T15w)

1. Read the S06/S10 sheets (shots/compare/S06-rider-1.jpg, S06-rider-2.jpg, S10-rider-1..5.jpg are
   on disk from session 138; or `compare S06 S10 --zoom rider` to regenerate). Name the three biggest
   differences per sheet. The done-when clause is "whole face visible, no jacket over the chin" - if
   the S06/S10 sheets show that, nothing more is needed geometry-wise.
2. Re-verify T15w's done-when (gaze, size rounds, sheets) and tick T15w AND T15w2 if the sheets pass;
   if a sheet shows a live jacket-over-chin or face-hidden cell that is T15w2's, fix it first
   (collar/shoulder/jacket-top geometry or unifyRider; re-solve gaze after any head change).
3. If you want to push the four portrait leftovers: 348 wants the spin head turned away (headTurn/
   headNod are solved channels - the gaze solve matched the T, the hood/back of head is the mismatch;
   do NOT chase it - the face gate passes and the cell is 15.0); 32/39 and 339 want the head less
   turned/pitched at carve and crouch - that is gaze-solve territory again and the face gate is at
   85/85, so a nudge there is high-risk for the gate. Better to log them as polish.
4. The spin body now follows 0.35*ang: check `compare f348 f354 f357 --zoom rider` once to see the
   spin reads upright-ish and the head is not detached (neck 0/517 now).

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
  after the final geometry.
- Re-solve after ANY head geometry, unifyRider, build or headLift change. Rig facts (verified f120):
  head world rotation = `B * hq`, B = rootWorldQuat * root.userData.baseQuat; marker offset
  `w = faceMark.position - cHead`; head pivots about its MIDDLE.

## The lean solve, as built (scripts/solve-lean.mjs - reuse, do not rebuild)

Phase 2 types on the bc44908 baseline ONLY (`git checkout bc44908 -- src/shots` first). Not needed
for T15w2's remainder unless the chin slide moves the board channels (it did not).

## Gate semantics that decide other work (verified by reading tools/film.mjs)

- portrait: median <= 11.2 over 82 key frames, at most 9 cells over 14.5. skin 12 per spot (hood
  margin is THIN now: render #56519c vs #454684 after the albedo lift - do NOT lift the hood more).
- legs q2 = angle(hem->boots, board deck normal) <= 70, 8 misses may; spin window 346-360 measured
  8-44 with follow gain 0.35. neck: hem->head within 12%, 5 may miss (0 now - the detached 357 head
  is gone). rider k x0.86-1.16, 5 may miss (0 now). goggles 0.12/1.2/1.4, 4 may miss (0 now).
- face 0.13/15deg/0.88 (85/85). stance 17/517. place p50 1.1 / p90 2.7. size 98%.
- The check measures key frames only; `pop`-style comparison lives inside the rider line.

## Probe workflow (reuse)

- `node tools/film.mjs compare S05 S06 S10 S13 --zoom rider` writes one sheet per shot per frame
  group; `compare f348 f455 --zoom rider` writes moments-rider-1; `strip S07`; `still f60 --samples 48`.
- Open sheets with read and name the three biggest differences. "flip moved 2" in smoke-lean is a
  FALSE ALARM. A FULL check takes ~5 min: `nohup node tools/film.mjs check > out/... &` as its OWN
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
  T19's colour clause), but the FACE is now fully visible there; that is what T15w2's sheet clause
  reads, and it passes.