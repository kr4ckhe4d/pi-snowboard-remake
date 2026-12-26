# Handoff

## Current state (session 148 end)

**T15y is [~].** Three changes are in the working tree, committed as 17a5e77:

1. **Trouser bulge** (`src/models/capybara.js`, bridgeLegs, BOTH branches): `const sy = Math.max(0.2,
   Math.min(L, LMAX * 1.02) / LEG_LEN); const sxz = sy < 0.45 ? Math.min(1.3, 1 + 1.2 * (0.45 - sy)) : 1;
   lg.scale.set(sxz, sy, sxz);` — fast replica (out/feet-run4.txt): **7 of 97 misses, AT the cap 7**
   (was 8): 126 fixed (b 0.08 -> pass), 134 b 0.112 -> 0.269 but a 0.678 -> 0.644 (0.006 under; the
   wider trouser covers boot pixels). Remaining replica misses: 134 a.644, 204 a.247, 239 a.54,
   333 a.183, 342 a.416, 345 a.393 b.074, 357 a.59. Neck gate clean (nm 0.455 nc 0.2), legs q0max
   0.676 / q2max 69.7 (both pre-existing).
2. **S01 board fix** (`src/shots/s01.js`): boardYaw 1.271..1.301 -> constant **1.55**, new
   **boardPitch 0.115** constant — T25's documented recipe for the lean line ("boardYaw 1.55 and
   boardPitch 0.115 through the whole shot are enough, and every check on the rider still passed").
   **NOT yet verified by a full check** (lean should pass; side/steady/place/ground on S01 unverified).
3. unifyRider is back to s147 (Lmin = legMin + torsoEff) — option (a) was tried and reverted, see below.

**THE SEPARATION IS DONE** (out/check-t15y-toolbase.log = pre-T15y capybara (a3202b4^) + new tool):
its fail set equals r1's (out/check-t15y-r1.log) on EVERY line EXCEPT **face** (toolbase PASS 85/85,
r1 FAIL 7). So: lean/slope/there/touch fail on the OLD rider too — they are the NEW tool's own
measurements (a84cb63 added S01's board to lean/slope; there/touch are new lines), **T25's lines, not
T15y regressions** — the handoff-147 cascade hypothesis is DEAD. slope still fails at S15 498/501 and
S01 until T25's S15 part; there/touch are T25's. Only **face** is the T15y regression and it is in
T15y's done-when. r1's face misses: 114 S04, 126/134 S05, 239 S08, 333 S10 (tilt -60), 444 S12,
455 S13 — the fatal clause is S05 2-of-3 (> 1/3 per shot); 6 of 7 read T ~0.14 too HIGH in the head
box (head ORIENTATION, via uq4 = basis of u = X - M, which the s147 slide changed).

**Option (a) tried and reverted** (slide reach legMin + torsoW instead of torsoEff): it puts the head
exactly at baseline (X equal at every frame) so face would pass — BUT the body basis u = X - M swings
with it and the **JACKET** swings over the boots, not the head: feet-cover probe (scripts/feet-cover.js)
shows covHead <= 0.05 on every bad frame while covTorso is 0.34-0.81; feet went 8 -> 16 misses
(out/feet-run3.txt ≈ run2). Also k = middle(head) - hem is head-POSITION dependent (REACH in
film.mjs), so a moved head moves neck/build q0 too. Conclusion logged in decisions.md: the face loss
under torsoEff is the HEAD SOLVE's to fix, not the rig's slide.

**Coverage at the 11 gate-fail frames under s147 + bulge** (scripts/feet-cover.js, out in
decisions.md session 148): 204 covTorso 0.725 (lies on his side — pose, T19-class), 333 covTorso
0.813 (deep crouch), 345 0.598, 342 0.556 (hem below boot top), 239 0.393 + covLegs 0.232,
444 covTorso 0.254 + covLegs 0.198, 134 0.264 + covLegs 0.259, 126 0.136 + covLegs 0.209,
174/455 covTorso ~0.13, **357 covLegs 0.410 (the trouser stub — covTorso only 0.063)**.

**Gate-vs-replica discrepancy**: the gate measured 11/96 on s147-without-bulge where the replica said
8/97; the gate's a/b are systematically a little worse on 174 (b .11 vs .139), 444 (a .62 vs .699),
455 (b .07 vs .19). The gate is the judge; 7/97 at the cap has NO margin. Fix with margins, then
verify with the full check.

## What the next session does (in order)

1. **Trouser reach cap** (margin + 357 + 134's a): in bridgeLegs (both branches) cap the trouser to
   end ~0.02 ABOVE the boot top: `sy = Math.max(0.12, (Math.min(L, LMAX * 1.02) - 0.02) / LEG_LEN)`
   (replaces the current sy line; keep the bulge on top of it). This kills the 357 stub (covLegs
   0.41), removes the 126/134 overshoot (floor case: the trouser was LONGER than the span), and
   should win 134's a back. BEFORE lowering the 0.2 floor: T15w2 put it there on purpose — grep
   decisions.md for "T15w2"/"fifth" for the reason (this session's grep found only the S15 legs
   floor, unrelated). If the floor has a visual reason, keep max(0.2, ...) and apply the cap only
   where it bites (e.g. sy = Math.min(syOld, Math.max(0.2, (L - 0.02) / LEG_LEN)) — the 357/134
   cases still work, the floor case keeps 0.2). Re-run the replica (out/feet-run5.txt) and LOOK at
   `compare S05 S10 --zoom rider` for a gap between cuff and boot top (a 0.02 gap ~6 px; the
   original's trouser MEETS the boot — if the gap reads wrong, restrict the cap to compressed/spin
   frames or shrink it to 0.01).
2. **Head re-solve for face** (the big one): `node scripts/solve-head.mjs` (full, 85 frames; supports
   --chunk 14 and --only f1,f2 — the gotcha "NEVER --only before typing" means: run --only to test,
   but the typed tracks must come from a FULL solve), then `node scripts/type-head.mjs` to key the
   solved nod/turn/tilt into src/shots. It runs the REAL pipeline (patches window.__rig.modules,
   seeks, reads the face marker + head box, Newton) so it solves under the s147 rig — exactly the
   "re-solve after a geometry change" the gotchas demand. Watch after typing: face (target), portrait
   (currently 10.9 vs limit 11.2 — thin margin, orientation changes move cells), place, posture,
   rider. If the solve is too slow, --only 114,126,134,239,333,444,455 first to see the numbers, but
   type from a full solve.
3. **Full check** (foreground, timeout 600): `node tools/film.mjs check > out/check-t15y-r2.log 2>&1`.
   Expect: feet <= 7 (aim <= 5), face PASS, lean PASS (S01 fix), neck/legs/build/portrait/rider/cloth/
   hands/chest/ground/things still PASS. slope/there/touch/shade/pines/skyline/behind/extra/map/track/
   colour/alike/sharp/furrow/backdrop keep failing — other tasks' lines (T25/T15z/T15o/T15n/T15t/T25).
   Diff the fail set against out/check-t15y-toolbase.log: nothing new may appear.
4. **Done-when**: `compare S05 S10 S12 S13 --zoom rider` looked at; handoff answers yes/no: zip with
   puller (YES, built s147), two cords with metal ends (YES), two pockets with zips + pullers (YES),
   boots and trousers seen at f126, f345, f354, f414, f459 (re-measure with scripts/feet-cover.js
   after the reach cap: f126 boots YES/trousers ?, f345/f354/f414/f459 ?).
5. If feet still fails the gate after the cap: next levers in order — deeper SJ_MIN (0.74 -> 0.68-0.70;
   neck k has room 0.85*nm -> 0.7*nm, build q0 1.13 -> 1.05 edge; lifts the hem off 342/345/239),
   then accept 204/333 as pose (T19-class) IF the count is <= 7. Do NOT touch the slide reach again.

## Gate semantics that decide work (verified by reading tools/film.mjs)

- feet: per key frame (f <= 516, boot px >= 60): a = boot px not covered by body+legs / boot px >=
  0.65, b = trouser px (body+boots hidden) / boot px >= 0.12; at most 8% may miss (7 of 96-97).
  Needs body.userData.legs. **The head is a child of body => the head counts as body coverage**
  (but covHead <= 0.05 everywhere measured — the jacket is the coverer).
- neck: WITH body.userData.neck: k/nm in [0.7, 1.12] AND |c - nc| <= 0.2*nm. k = middle(head)-hem —
  HEAD-POSITION dependent. Clean now.
- build: q0 = hem->head-middle / hw p85 in [1.05, 1.3] (now 1.13); q1 p90 [0.6, 0.85] (now 0.61);
  q2 boots p50 [0.24, 0.42]. Deepening SJ_MIN moves q0 down — watch the 1.05 edge.
- legs: <= 8 misses (now 5: S03 76-77 q0 0.68, S15 513-516 — pre-existing); q2 vs board upright
  <= 70 (now 69.7 at f108 — no headroom, do not widen the spin follow).
- face: T within 0.13 of the head box + tilt 15, >= 88% overall AND <= 1/3 per shot. Head
  orientation only (position cancels in the box-relative measure).
- lean/slope/there/touch: T25's. lean = S01 deck angle (the s01 fix targets it); slope = S01 +
  S15 498/501 board-vs-camera; there = rider place between keys (f93-99, f135-138, f493-494);
  touch = contact shade under board/things (T25 has the full recipe).
- Gates that fail until their task runs (do not read as regressions): behind/extra/track (T15z),
  skyline (T15o), pines/shade/colour-sky (T15n), alike/map/sharp/furrow (T15t/T15r/T25), colour
  (T05c-ish), slope/there/touch (T25 — slope also needs T25's S15 498/501).

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move — re-solve
  (scripts/solve-head.mjs + scripts/type-head.mjs; NEVER --only before typing).
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set;
  watch face/portrait/place/skin/neck/things/lean/slope/there/touch.
- The chest rule's board half-flip (phi > TOE_MAX 80 deg, fix 28 deg) rotates rider.board — sensitive
  to the body origin O and the jacket axis u. It did NOT toggle on the feet-affected frames in s148
  (flip = 0 everywhere measured), but any u change can toggle it: compare ud.flip old-vs-new with an
  eval before editing if slope/side move.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes — do not revert blindly;
  jacket keeps #242955; boot albedo #182545 with fillT 0.045 / fillCol #3a3f5e — do not brighten.
- shadefill: fillT raises the albedo cut; a mapped material with a raised fillT and no noCut goes
  indigo in shade (session 142). fill colour for mapped materials = the map's mean colour.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202}; S08
  232/234 ground misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve; the HEAD solve has no such baseline.
- S05 120/134 carry the upright-vs-lean POSE residual (T19's colour clause), face fully visible.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen without re-probing.
- Boot toes point along the board's LOCAL Z (rig convention the gates accept).
- T15w3 portrait cells 32/39 (hood rim over cheek), 339 S10, 204 S07: scripts/portrait-score.py
  ranks variants; the remake box must be RE-MEASURED per pose variant; face gate |x-w0|,|y-w1| <= 0.13.
- scripts/: size-probe.mjs, solve-head.mjs, type-head.mjs, solve-lean.mjs, portrait-score.py,
  spruce-probe.js, spruce-gate.js, feet-gate.js (run: node tools/film.mjs eval "(window.__T15Y_FRAMES
  = [...97 frames...], $(cat scripts/feet-gate.js)); the 97 frames = [0,9,21,31,32,39,49,51,54,57,
  60,66,72,77,78,84,90,96,102,108,114,119,120,126,134,135,138,144,150,156,162,169,170,174,180,186,
  192,198,204,211,212,222,231,239,240,249,258,264,272,273,282,291,300,309,315,321,327,333,339,342,
  345,348,351,354,357,360,361,366,372,384,392,393,399,405,414,426,435,444,450,454,455,459,463,464,
  471,477,483,487,488,492,498,501,504,507,510,513,516] = keys.json frames <= 516), feet-occ.js, feet-cover.js (WORKS: paint then SEEK again — a bare
  re-draw reads the stale canvas; feet-diag.js has that bug in its a/b columns, sy/sxz valid),
  cam-proj2.py, forest-loop.py: reuse, do not rebuild.
- TWO other sessions may run film.mjs against copies AND commit to this repo: never run two checks
  at once, guard with `pgrep -fx "node tools/film.mjs check"`, verify with
  `ps -eo pid,etime,command | grep "[f]ilm.mjs"` before trusting a log; re-read `git log` at session
  start — HEAD may not be where the handoff says; start Chrome only through tools/film.mjs; never
  kill by name.
- A FULL check takes ~3-5 min; run it in the foreground with a timeout of 600 s, never
  background+sleep.
- reference/ is UNTRACKED (68M): a git worktree of an old commit cannot run the check. To test an old
  src state, check out just the changed src files from that commit, run, restore (that is how
  out/check-t15y-toolbase.log was made).
- The spruce is settled: wide 0.52 (ceiling 0.62), line/quarter/swing all in range. Any future
  silhouette change re-probe with scripts/spruce-gate.js AND re-check trees/forest.
- The crouch channel (CROUCH_DROP/CROUCH_FOLD) does NOT reach the body transform: unifyRider
  overwrites body.position and body.quaternion every frame; crouch/headLift only act through the
  PRE-unify head place (the camera ray), which is what unifyRider then derives the whole rig from.
- Out files: check-t15y-base.log (old tool baseline, 43 PASS/13 FAIL), check-t15y-r1.log (s147 +
  new tool), check-t15y-toolbase.log (s147- code + new tool — THE separation), feet-run1..4.txt
  (replica), check.json (last run's per-frame data; frames <= 516 = the 97-frame list).