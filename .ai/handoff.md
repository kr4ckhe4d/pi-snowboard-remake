# Handoff

## Current state

**T15w is PARTIAL (session 136). The size/height round 1 is LANDED; the gaze re-solve, the full
check and rounds 2-3 are NOT done yet.**

Session 135 rebuilt the gaze solve (face PASS 85/85, portrait 11.6, goggles 1 miss) and split the
head GEOMETRY off into T15w2. Session 136 did the first size/height round for the **rider gate**
(was FAIL 14/85, limit 5 misses):

- **New tool `scripts/size-probe.mjs`** (reuse, do not rebuild). One page session measures, for every
  key frame of S03/S04/S05/S07/S08/S10/S12 (or `--fail` = just the 14 rider frames): the remake's
  head AND board boxes (the tool's own vertex walk), the current `build`/`headLift` values read off
  `window.__rig.modules`, and - for the failing frames - the **headLift sensitivity** in pixels per
  unit (patch `headLift` to +0.04, re-seek, read the head-centre move). It prints `k_head`, `boardK`
  (vs keys.json), the head-centre offset `dy/dx` (remake - original) and `sens`. `--fail` is ~40 s,
  the full shot set ~2 min. It reproduces the check's rider list exactly.
- **build / k at the 11 NON-spin frames** (77,90,114,120,204,231,239,291,339,342,393), each neighbour
  pinned with an extra key so ONLY the target frame's head size moves (S03 `[72,1]`; S08/S12 keys
  added; S12 got a `build` channel it did not have: `trackLinear([[393,1.22],[399,1]])`).
- **headLift shifted by `-dy/sens`** to undo the picture-place the build scaling introduces (build
  scales about the root, so the head rides up/down; measured dy was up to -138 px at f120 before the
  fix). After the shift, dy is ~0 at 10/11 frames; f77 over-shot and was re-centred to `-0.097`.
- The 3 **S10 spin frames 348/354/357 are deliberately SKIPPED**: their k oscillates 1.21/0.82/1.21
  with the spin orientation (the f348-350 upright-body residual, **T15w2** owns it); a build fix would
  need 0.83/1.89/0.83 over 9 frames = huge `pop` spikes. 3 misses <= headMiss 5, so the rider gate can
  PASS without them.

After round 1 (measured with `size-probe.mjs --fail`, NOT a full check): the 11 frames read
**k 0.86-1.14 (all inside x0.86-1.16)** and boardK stays in x0.72-1.28 (inside x0.75-1.33 except f90
boardK 0.72 - watch the size gate there). f90 head k 0.86 and f393 k 1.14 sit ON the band edges and
want a round-2 nudge. **The gaze has NOT been re-solved and the FULL check has NOT been run since the
build/headLift edits** - face may be stale and pops/posture/legs/place are unverified.

`node tools/film.mjs check` last full run = session 135 (`out/check-t15w-s135-run1.log`): the ten
fails are build, rider, extra, map, backdrop, alike, portrait, sharp, furrow, colour. Everything else
passed. Do not let a line that passed there fail now.

## What is left of T15w (next session, in this order)

1. **Re-solve the gaze and re-type** (the build/headLift edits moved the head): `node scripts/solve-head.mjs`
   (~12 s, writes out/solve-head.json - a FULL run overwrites it; `--only` leaves a partial file type-head
   would type, so never `--only` before typing) then `node scripts/type-head.mjs`. This restores `face` 85/85.
2. **Run the FULL check** and diff the failing set against `out/check-t15w-s135-run1.log`. Watch, in order:
   `rider` (should drop to the 3 spin misses), `pop` (inside the rider line - the build bumps at S04 90/114,
   S10 291/339/342, S12 393 could spike it; smooth a build key if so), `place` (head boxes moved), `posture`,
   `legs`, `size` (f90 boardK 0.72), `build`, and that no session-135 PASS line now fails.
3. **Rounds 2-3 of the size solve** (the handoff's "three rounds"): re-run `size-probe.mjs --fail`, and for
   any frame still outside x0.86-1.16 or with |dy| > ~10 px, repeat build /= k and headLift -= dy/sens, then
   re-solve gaze (step 1) and re-check. f90 (k 0.86) and f393 (k 1.14) are the near-edge ones. The
   sensitivity is NON-linear (f77 over-shot once), so correct in small steps and re-measure, never one big jump.
4. **Done-when sheets, not yet looked at**: `compare S05 S06 S10 S13 --zoom rider` (explicit frames fine):
   whole face visible, no jacket over the chin. Open the sheets with read and name the three biggest
   differences. T15w's done-when ALSO needs `portrait` <= 11.2, which is **T15w2's geometry** - so T15w
   cannot be ticked [x] until T15w2 lands; keep it [~] and hand the portrait/geometry clause to T15w2.

## The size probe, as built (scripts/size-probe.mjs - reuse, do not rebuild)

- It reads `build`/`headLift` as `mod.rider.build(f)` / `.headLift(f)` with **f the FRAME number** (the
  tracks are keyed in frames; applyShot calls them with tf = t*FPS). It patches `headLift` in-page for the
  sensitivity and restores it. It needs `window.__rig` (src/main.js) - if that handle is removed it dies.
- `k = sqrt(remake_head_area / original_head_area)`; the gate wants x0.86-1.16 and prints
  "make the whole rider with his board x(1/k) as large". boardK is the same ratio on the board box.
- build scales the WHOLE rider about the root (board included, head's picture-place moves); headLift shifts
  the camera ray (positive = head LOWER) and moves the figure above the boots. They are coupled: headLift
  also nudges k (f90 went 0.94 -> 0.86 when its place was fixed). Iterate, don't solve in one pass.

## The head solve, as built (scripts/solve-head.mjs - reuse, do not rebuild)

- `node scripts/solve-head.mjs` solves all 85 face frames (~12 s, 7 chunks); `--only 120,345` and
  `--chunk N` exist. Writes out/solve-head.json (GITIGNORED - regenerate; a `--only` run leaves a partial
  file type-head would type!). `node scripts/type-head.mjs` replaces the three `// T15b head solve` blocks.
- It runs the REAL pipeline: patches `mod.rider.headNod/headTurn/headTilt` through `window.__rig`, re-seeks
  with `F.seek(t,{samples:1})`, measures with the tool's own head-box walk. Rig facts (verified exact f120):
  head world rotation = `B * hq`, `B = rootWorldQuat * root.userData.baseQuat` (boot-line basis BEFORE the
  chest turn); marker offset `w = faceMark.position - cHead`; head pivots about its MIDDLE, so
  `markerWorld = X + sT*(B*hq)*w`, sT = root build x riderScale. Analytical seed -> damped Newton -> wrapped
  +-1.5 tilt scan -> joint 3-eq Newton -> gate verification; a branch scan retries failures (f345/f510 live
  on another branch). The marker fraction is scale-invariant, so a pure build change barely moves the solve,
  but re-solve anyway after any head geometry or unifyRider change.

## The lean solve, as built (scripts/solve-lean.mjs - reuse, do not rebuild)

Phase 1 (`--solve-only`, offline) reads out/solve-lean-cols.json + reference/keys.json; per shot a 2D DP
over branch candidates. Phase 2 (`--type`) types boardRoll/boardYaw/boardPitch; channel turn = sigma(f)*d(f).
**Phase 2 reads the current file's boardRoll as the old roll - run it ONLY after `git checkout bc44908 --
src/shots`.** It does NOT model q2 (legs) - always probe q2 after typing a large roll. (Not needed for T15w.)

## Gate semantics that decide other work (verified by reading tools/film.mjs)

- The check measures exactly `KEYS.shots.flatMap(s => s.keys)` - KEY FRAMES only. The rider gate's `k` is at
  key frames; `pop` compares each INTERMEDIATE frame's head size to the geometric interpolation of its two
  neighbouring key frames' head sizes (limit x1.2, 8 may miss). A sharp build spike between key frames pops.
- rider: k x0.86-1.16, 5 may miss. build: hem-to-head x1.05-1.3, soles-to-hem x0.6-0.85, boots x0.24-0.42,
  mittens x0.13-0.23 (mittens 0.31 is the current build fail - T15x). posture: head-above-board within 0.4
  head sizes, 85%. place: median 2.5 / p90 6 / <=3 over 10. size: 90% in x0.75-1.33. portrait 11.2/14.5/9.
- see = asin(boardY . camDir); side = sign; edge = asin(|col2.y|). LIMIT turn 20, spin 45, lean 15, edge 40,
  groundHigh 0.02/groundLow -0.1, legs 0.6/0.35/70 (8 may miss), steady max step + per-shot totals, face
  0.13/15deg/0.88, headLow 0.86/headHigh 1.16, neck 0.12/5, hands 0.35/0.85, chest 45/0.9, skin 12, things 13,
  colourMean 10/colourWorst 17, fps 50. ground counts edge only on onSnow (JUMPS [[167,184],[346,360],[503,516]]).
- legs (REACH): q0 = |hem->boots|/|hem->head| <= 0.6; q1 = q0*sin(angle(d,bodyUp)) <= 0.35; q2 = angle(d,boardY)
  <= 70, d = hem - bootsM; <= 8 frames of 517 may fail.

## Probe workflow (reuse)

- `node tools/film.mjs compare f90 f204 f342 f348 --zoom rider` (explicit frames; writes
  shots/compare/moments-rider-1.jpg); `strip S07` / `strip f196 f206 --n 14`; `still f348 --samples 24`.
- `node scripts/size-probe.mjs --fail` for the rider/head-size numbers (this session's tool).
- `node tools/film.mjs eval "$(cat /tmp/geom-s10.js)"` (q0/q1/q2/see probes); `node scripts/smoke-lean.mjs`.
- Open sheets with read and name the three biggest differences. "flip moved 2" in smoke-lean is a FALSE ALARM.

## Calibration / gotchas (carry forward)

- The head solve's rig relations (B, w, sT) were verified exact at f120; if capybara.js geometry changes
  (hood, face sphere, cups) they still hold, but cHead and the box move - re-solve.
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set; the head moves
  with u/X, so face/portrait/place/skin are the watch rows. Session 134 lost skin once by tilting the head
  with the body (the `_uq4` capture order).
- The S10 air spin (346-360) runs unifyRider with follow=1 (body glued to the board roll); the head keeps
  place AND orientation there (`_uq4` captured before the tilt). f348-350 still tilts the upper body ~27-48
  deg vs the original's upright - T15w2 owns it, and it is WHY the spin rider frames 348/354/357 are left
  out of the build fix.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202} fixes ground
  198/200/202 and f197 q2. S08 232/234 ground misses are baseline-own.
- The ground gate rounds edge; keep margin below 40. compare picks its own frames for a shot id - use explicit
  f<NN> words. Degrees vs radians bit several probes (solve json d/chosen.d are radians).
- Type ONLY on the bc44908 baseline for the LEAN solve (`git checkout bc44908 -- src/shots` first). The HEAD
  solve has no such baseline (it patches channels in-page and types absolute values).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Measured now (session 136, size-probe --fail, NOT a full check): rider 11 fixed frames k 0.86-1.14, 3 spin
  misses left; boardK f90 0.72 (size watch); dy ~0 except f77 re-centred. Full-check numbers are still the
  session-135 ones (out/check-t15w-s135-run1.log) until the next session runs check.