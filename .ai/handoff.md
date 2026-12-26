# Handoff

## Current state

**T15w's OWN scope is DONE and verified (session 137). The task stays `[~]` only because its unmet
done-when clauses (portrait <= 11.2; sheets "whole face visible, no jacket over the chin"; the three
spin rider frames 348/354/357) are exactly T15w2's task text. NEXT SESSION: work on T15w2 - there is
nothing left of T15w's own (gaze solve, size rounds, full check, sheets).**

Session 137 did, in the handoff's order:

1. **Gaze re-solved + typed after size round 1** (`node scripts/solve-head.mjs` then
   `node scripts/type-head.mjs`): 85/85, 0 predicted gate fails. The re-solve itself moved the two
   near-edge frames off the band edges (f90 k 0.86 -> 0.91, f393 1.14 -> 1.07 - head orientation
   changed the projected box), so NO round-2 build nudge was needed.
2. **FULL check** (`out/check-t15w-s137-run1.log`): the fail set dropped from ten to nine -
   **rider FAIL 14/85 -> PASS 3/85** (only the deliberately-skipped spin 348 x1.21 / 354 x0.82 /
   357 x1.21). The nine fails are all other-task lines: build (mittens, T15x), extra, map, backdrop,
   alike, portrait (T15w2), sharp, furrow, colour. Nothing that passed at session 135 fails.
   Watch rows: face 85/85, posture 67/67 (was 1 miss), legs 3/517 (S03 76-77 new but inside the 8),
   stance 22/517, seen 5/259, neck 4/517, place p50 1.1 / p90 2.7, size 98%.
3. **Size round 2** (the handoff's "|dy| > ~10 px" criterion): headLift -= dy/sens at the five
   non-spin frames f120/273/282/315/454 (dy was +11/-24/-19/+11/+11). f273 overshot once
   (sens non-linear 275 -> 362 px/unit) and took one micro-step 0.210 -> 0.190. After: all five
   |dy| <= 2 px (within 2% of a head), k 0.90-1.14 (inside the gate band). `scripts/size-probe.mjs`
   gained a `--r2` mode (the five frames + their sensitivities); `--fail` and the full mode are
   unchanged. Round 3 has nothing left on this criterion (no non-spin frame is outside x0.86-1.16
   or |dy| > 2 px).
4. **Gaze re-solved + typed again** after round 2, **FULL check run2**
   (`out/check-t15w-s137-run2.log`): same nine fails; rider 3/85, face 85/85, neck still 4/517 (the
   headLift shifts added no miss), posture 67/67, place p90 2.8, portrait 11.7 (15 over 14.5) -
   portrait was failing before and after; it is T15w2's line.
5. **All nine done-when sheets looked at** (`compare S05 S06 S10 S13 --zoom rider` writes
   S05-rider-1, S06-rider-1/2, S10-rider-1..5, S13-rider-1). Findings, for T15w2:
   - jacket/hood AT OR OVER the chin: S05 120/134 (rider leans, collar under the muzzle),
     S13 455/459/463 (the portrait worst cells: remake indigo where the original has face in the
     lower head box), S10 309/315/321 (collar torus at the chin). Original never.
   - eyes hidden behind the goggle rim band on nearly every remake frame (S06 144/150/156, S10
     273-360, S13) - the rim sits on the eye line; T15w2's face/goggle proportions.
   - head rolled/tilted more than the original: S06 169 looks up, S10 360 rolls hard, S06 144-156.
   - S10 spin: 348-351 body tilted ~30 deg vs the original's upright (the known f348-350 residual);
     357 shows the HEAD DETACHED from the jacket (one of the 4 neck misses, x1.24) - both are
     unifyRider head-derivation work in T15w2.
   - S05 120/134 also carry the known upright-vs-lean pose residual (T19's colour clause).

`node tools/film.mjs check` fail set to diff against (run2): {build, extra, map, backdrop, alike,
portrait, sharp, furrow, colour}. 41 PASS. Logs: out/check-t15w-s137-run1.log, -run2.log, and the
session-135 baseline out/check-t15w-s135-run1.log.

## What the next session does (T15w2, in this order)

1. Read T15w2's bullets in `.ai/tasks.md` and the sheet findings above (they name the exact frames).
   Open `reference/objects/capybara-close.jpg` and `reference/shots/S05/S06/S10/S13` sheets FIRST -
   build the wider face / goggle geometry from what is there, not from habit.
2. The geometry work (face sphere 0.87-scaled-in-x and hood rim 0.132/0.026 widen to 0.72-0.75 hw at
   y50-78, keep the box inside the ear cups; eyes #4f4644 0.10 hw long at +-0.225 hw, 0.17 hw above
   the T crossbar, inner ends 12-15 deg lower; goggle rim thin and round-ended x11-91 y29-59) moves
   cHead and the head box: AFTER it, re-solve the gaze (`solve-head` + `type-head`, ~12 s + type) and
   run the FULL check - face/portrait/skin/rider/place are the watch rows (the head box width feeds
   the rider gate).
3. The chin slide (unifyRider: head to the NEAR side unless the jacket then leans > 60 deg from the
   board upright; legMin 0.5 -> 0.2 in unifyRider and bridgeLegs' tuck) and the f348-350 upright-body
   fix live in the same rig code; re-probe q2 at 346-360 and the neck frames after (any change to u
   or X moves q2; do NOT narrow the follow window).
4. Portrait is the gate this part owns: 11.7 now (run2), 11.2 wanted, at most 9 over 14.5 (15 now:
   455/463/459 S13, 348 S10, 32/39 S02, 192/204 S07, 339/342 S10, 240 S09, 134 S05, 454 S12 + the
   run2 list in out/check.json). Skin (12) and face (85/85) must stay passing.
5. When portrait and the sheets pass, re-verify T15w's whole done-when list and tick BOTH T15w and
   T15w2.

## The size probe, as built (scripts/size-probe.mjs - reuse, do not rebuild)

- Modes: full (all key frames of S03/S04/S05/S07/S08/S10/S12 with a whole head), `--fail` (the 14
  round-1 frames + sensitivity), `--r2` (session 137: f120/273/282/315/454 + sensitivity). It reads
  `build`/`headLift` as `mod.rider.build(f)` / `.headLift(f)` with f the FRAME number; it patches
  `headLift` in-page for the sensitivity and restores it. It needs `window.__rig` (src/main.js).
- `k = sqrt(remake_head_area / original_head_area)`; gate x0.86-1.16, 5 may miss. boardK the same on
  the board box. dy/dx = head-centre offset remake minus original, px.
- build scales the WHOLE rider about the root (head's picture place moves); headLift shifts the
  camera ray (positive = head LOWER) AND nudges k and the head's distance (f273: k 0.90 -> 0.98 at
  dy -24 -> 0). They are coupled and the sensitivity is NON-LINEAR (f77 and f273 each overshot
  once): correct in small steps, re-measure with --r2/--fail, never one big jump.
- Current typed values after round 2: s05 headLift [120, 0.273]; s10 [273, 0.190], [282, 0.217],
  [315, 0.008]; s12 [454, -0.031] (the [455, 0.015] hold key is outside S12's range, left alone).

## The head solve, as built (scripts/solve-head.mjs - reuse, do not rebuild)

- `node scripts/solve-head.mjs` solves all 85 face frames (~12 s, 7 chunks); `--only` and `--chunk`
  exist. Writes out/solve-head.json (GITIGNORED - regenerate; a `--only` run leaves a partial file
  type-head would type, so never `--only` before typing). `node scripts/type-head.mjs` replaces the
  three `// T15b head solve` blocks (it replaced 7-13 shots' channels last time; `--dry` previews).
- It runs the REAL pipeline: patches `mod.rider.headNod/headTurn/headTilt` through `window.__rig`,
  re-seeks with `F.seek(t,{samples:1})`, measures with the tool's own head-box walk. Rig facts
  (verified exact f120): head world rotation = `B * hq`, `B = rootWorldQuat * root.userData.baseQuat`
  (boot-line basis BEFORE the chest turn); marker offset `w = faceMark.position - cHead`; head
  pivots about its MIDDLE, so `markerWorld = X + sT*(B*hq)*w`, sT = root build x riderScale.
- Re-solve after ANY head geometry, unifyRider, build or headLift change (the marker fraction is
  scale-invariant but the box and the place are not). Session 137 re-solved twice and both times the
  solve moved the changed frames materially and left the rest at ~1e-4 drift.

## The lean solve, as built (scripts/solve-lean.mjs - reuse, do not rebuild)

Phase 1 (`--solve-only`, offline) reads out/solve-lean-cols.json + reference/keys.json; per shot a
2D DP over branch candidates. Phase 2 (`--type`) types boardRoll/boardYaw/boardPitch; channel turn
= sigma(f)*d(f). **Phase 2 reads the current file's boardRoll as the old roll - run it ONLY after
`git checkout bc44908 -- src/shots`.** It does NOT model q2 (legs) - always probe q2 after typing a
large roll. (Not needed for T15w2 unless the chin slide moves the board channels.)

## Gate semantics that decide other work (verified by reading tools/film.mjs)

- The check measures exactly `KEYS.shots.flatMap(s => s.keys)` - KEY FRAMES only. The rider gate's
  `k` is at key frames; `pop`-style comparison lives inside the rider line; a sharp build spike
  between key frames pops.
- rider: k x0.86-1.16, 5 may miss (3 spin misses left, by design). build: hem-to-head x1.05-1.3,
  soles-to-hem x0.6-0.85, boots x0.24-0.42, mittens x0.13-0.23 (mittens 0.31 is the current build
  fail - T15x). posture: head-above-board within 0.4 head sizes, 85% (now 67/67). place: median 2.5
  / p90 6 / <=3 over 10. size: 90% in x0.75-1.33 (98%). portrait 11.2/14.5/9 (11.7 now, T15w2).
- neck: hem->head length within 12%, 5 may miss (4 now: S10 348-357, worst x1.24 at 357 - the
  detached-head frame). legs q0/q1/q2 with 8 may miss (3 now). stance 26 may miss (23 now).
- see/side/edge/ground/turn/spin/lean/edge limits and the rest are unchanged from the session-136
  handoff; ground counts edge only on onSnow (JUMPS [[167,184],[346,360],[503,516]]).
- face 0.13/15deg/0.88, headLow/headHigh 0.86/1.16, hands 0.35/0.85, chest 45/0.9, skin 12,
  things 13, colourMean 10/colourWorst 17, fps 50.

## Probe workflow (reuse)

- `node tools/film.mjs compare f90 f204 f342 f348 --zoom rider` (explicit frames; writes
  shots/compare/moments-rider-1.jpg); `compare S05 S06 S10 S13 --zoom rider` writes one sheet per
  shot per frame group (S05-rider-1 ... S13-rider-1); `strip S07`; `still f348 --samples 24`.
- `node scripts/size-probe.mjs --r2` (or --fail) for the rider/head-size numbers.
- Open sheets with read and name the three biggest differences. "flip moved 2" in smoke-lean is a
  FALSE ALARM.

## Calibration / gotchas (carry forward)

- The head solve's rig relations (B, w, sT) were verified exact at f120; if capybara.js geometry
  changes (hood, face sphere, cups) they still hold, but cHead and the box move - re-solve.
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set; the
  head moves with u/X, so face/portrait/place/skin/neck are the watch rows. Session 134 lost skin
  once by tilting the head with the body (the `_uq4` capture order).
- The S10 air spin (346-360) runs unifyRider with follow=1 (body glued to the board roll); the head
  keeps place AND orientation there (`_uq4` captured before the tilt). f348-350 tilts the upper body
  ~27-48 deg vs the original's upright - T15w2 owns it, and it is WHY the spin rider frames
  348/354/357 are left out of the build fix (3 misses <= 5).
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202} fixes
  ground 198/200/202 and f197 q2. S08 232/234 ground misses are baseline-own.
- The ground gate rounds edge; keep margin below 40. compare picks its own frames for a shot id -
  use explicit f<NN> words when you need one frame. Degrees vs radians bit several probes.
- Type ONLY on the bc44908 baseline for the LEAN solve (`git checkout bc44908 -- src/shots` first).
  The HEAD solve has no such baseline (it patches channels in-page and types absolute values).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- `node tools/film.mjs eval` is fast (<1 s per seek batch) - the probe's whole 50-frame run is ~1 s;
  a FULL check is the slow thing (minutes). Run checks in background with nohup and poll the log.
- Measured now (session 137, check run2): rider 3/85 (spin only), face 85/85, portrait 11.7 (15 over
  14.5), neck 4/517, posture 67/67, legs 3/517, stance 23/517, place p50 1.1 / p90 2.8, size 98%,
  colour 11.3/21.6 (T05c). Round-2 headLift: f120 0.273, f273 0.190, f282 0.217, f315 0.008,
  f454 -0.031; all five |dy| <= 2 px.