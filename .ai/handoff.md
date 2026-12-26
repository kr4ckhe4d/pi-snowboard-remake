# Handoff

## Current state (session 149 end)

**T15y is [~].** Two committed changes this session (55ad455, ddb4fff), both verified by full check
(out/check-t15y-r2.log and r3.log):

1. **Head re-solve (the face fix) - DONE and typed.** `node scripts/solve-head.mjs` FULL (85 frames,
   7 chunks, ~12 s; one Chrome launch per chunk, Newton runs inside the page; "predicted gate fails
   0 of 85"), then `node scripts/type-head.mjs` keyed headNod/headTurn/headTilt into s01-s15. The
   s147 slide had moved the head basis uq4, so the old typed tracks read T ~0.14 too high; re-solving
   under the new rig fixed it. check r2/r3: **face PASS 85/85** (was FAIL 7), portrait PASS 10.5
   (limit 11.2, thin), place/posture/rider/neck/legs/build unchanged. `--only` also solves 0 fails but
   was NOT typed (typed tracks must come from a FULL solve - prev-chain).
2. **S01 board (boardYaw 1.55 / boardPitch 0.115, typed s148) VERIFIED:** check r2 **lean PASS**
   (1 of 64, f9 +12 vs +22 within 15) and **slope PASS** (2 of 84, the 498/501 S15 end-on at the cap).
3. **Trouser reach cap** (`src/models/capybara.js` bridgeLegs, BOTH branches):
   `const sy = Math.max(0.12, (Math.min(L, LMAX * 1.02) - 0.02) / LEG_LEN);` (keeps the T15y bulge
   `sxz` on top). Rationale: in the deep fold the old 0.2 floor made the trouser LONGER than the
   hip-to-boot span so the cuff hung past the boot top and covered the boots. This fixes 134's a
   (0.644 -> pass). Gate feet 11 -> **8/96, still FAIL (need <= 7)**.

**THE FEET GATE IS THE ONLY FAILING T15y LINE and it is marginal + gate-unpredictable.** Three
variants measured on the REAL gate (the replica is NOT a reliable proxy - it ranked them backwards):
- (a) -0.02 cap, floor 0.12 (KEPT): gate **8/96** = 126 b.10, 204 a21, 239 a58/b.11, 333 a18/b.00,
  342 a39/b.09, 345 a38/b.03, 357 a61, 444 a64/b.11. Replica 7/97.
- (b) exact-span (span=L, floor 0.10, no cap): replica **6/97 (best)** but gate **9/96 (worst)** -
  meeting the boot lets the cuff cover the boot top, 134 a65 + 450 a62 come back. REVERTED (ddb4fff).
- (c) pre-cap 0.2 floor no cap: gate 11/96 (r1).
The gate's a/b read ~0.05-0.07 worse than the replica on the marginal frames and rank (a)/(b) in the
OPPOSITE order, so feet CANNOT be tuned with scripts/feet-gate.js; every probe costs a 3-5 min check.

**Why feet is hard:** the a-misses are JACKET coverage, not trouser. feet-cover.js (covTorso over the
boots): 204 0.725 (lies on his side, pose), 333 0.813 (deep crouch), 345 0.598, 342 0.556, 239 0.393,
444 0.254; 357 covTorso only 0.063 but covLegs 0.41 (a MID-regime spin frame, L0.25-0.31, exact span
- the reach cap CANNOT fix it; the s148 handoff's "kills the 357 stub" was WRONG). The b-misses
(126/239/444 b .10-.11) are a thin trouser strip where the hem sits right on the boots in a deep
crouch. **SJ_MIN is a TINY lever** (dropMax 0.74->0.70 grows only ~0.01*sW) and will not lift a
55-80% jacket coverage - do NOT spend a session on it. feet needs either a genuinely shorter jacket
in the deep crouch (a new jacket-compression term; risky for neck k / build q0 / face) or acceptance
of 204/333/342/345 as pose (T19-class) with a b/a balance found ON THE GATE.

**Done-when boots/trousers re-measured (feet-cover.js, current geometry):** boots seen 126 86%,
354 89%, 414 93% (only 193 boot px), 459 91%, but **345 only 39%** (covTorso 0.60). Trouser strip
present at all five, thin at 354/414/459. zip-with-puller / two cords / two pockets-with-zips: YES
(s147, built and sheet-verified).

Everything else in the film is at its established state: the fail set beyond T15y's lines is
there/touch (T25), behind/extra/track (T15z), skyline (T15o), pines/shade/backdrop/colour (T15n/
T05c), alike/map/sharp/furrow (T15t/T15r/T25) - all other tasks', all failing at session start too.
No line that passed at session start now fails (face/lean/slope went FAIL->PASS).

## What the next session does (in order)

1. **feet <= 7** (the only T15y blocker). Do NOT trust the replica for the marginal frames - probe
   the GATE. Levers in order of expected value:
   - A real jacket-compression term for the deep crouch (the hem must ride UP off the boots at
     342/345/239/333, not just 0.01 more from SJ_MIN). E.g. scale the torso group further about the
     hips when D is small, or lift the hem torus. Watch neck k (room 0.85*nm -> 0.7*nm), build q0
     (1.13, limit [1.05,1.3] - the 1.05 edge), face/portrait (head placement).
   - OR accept 204/333 as pose (T19-class) and find ONE frame to flip: 126 (pure b miss, a86 fine)
     is the cheapest - widen the trouser cuff bulge (sxz cap 1.3 -> ~1.5) or lengthen the strip at
     126 only, then GATE-probe. 444 (a64/b.11) is marginal on both.
   - Do NOT re-add the exact-span variant (gate 9). Do NOT widen the spin follow (q2 69.7 at the 70
     cap).
2. **Done-when sheets**: `compare S05 S10 S12 S13 --zoom rider` looked at (one question: does the
   jacket hang over the boots, or do boots + a trouser strip show?). The handoff must answer
   yes/no: zip with puller (YES), two cords (YES), two pockets with zips (YES), boots and trousers
   seen at f126 (boots Y/trousers thin), f345 (boots N 39%/trousers Y), f354 (Y/thin), f414 (Y/thin),
   f459 (Y/thin).
3. If feet passes: tick T15y [x]. If not: keep [~] with the note above.
4. Then the next [ ] task whose deps are [x] (T15n shade/sky/S02, T15o skyline, T15z behind/extra/
   track, T25 touch/there/S15-498-501 are all open).

## Gate semantics that decide work (verified by reading tools/film.mjs)

- feet: per key frame (f <= 516, boot px >= 60): a = boot px not covered by body+legs / boot px >=
  0.65, b = trouser px (body+boots hidden) / boot px >= 0.12; at least 92% may show (<= 7 of 96-97).
  The head is a child of body => counts as body coverage (covHead <= 0.05 everywhere - the JACKET is
  the coverer). **The gate reads ~0.05-0.07 worse than scripts/feet-gate.js on the marginal frames
  and ranks cap variants oppositely - probe the gate, not the replica.**
- neck: WITH body.userData.neck: k/nm in [0.7,1.12] AND |c-nc| <= 0.2*nm. k = middle(head)-hem -
  HEAD-POSITION dependent. Clean now (nm 0.455, nc 0.2, bad []).
- build: q0 = hem->head-middle / hw p85 in [1.05,1.3] (now 1.13); q1 p90 [0.6,0.85] (now 0.61);
  q2 boots p50 [0.24,0.42]. A shorter jacket in the crouch moves q0 toward the 1.05 edge.
- legs: <= 8 misses (now 5: S03 76-77 q0 0.68, S15 513-516 - pre-existing); q2 vs board upright
  <= 70 (now 69.7 at f108 - NO headroom, do not widen the spin follow).
- face: T within 0.13 of the head box + tilt 15, >= 88% overall AND <= 1/3 per shot. PASS 85/85.
- lean/slope/there/touch: T25's. lean/slope now PASS (S01 fix); there/touch still T25's.
- Gates that fail until their task runs (do not read as regressions): behind/extra/track (T15z),
  skyline (T15o), pines/shade/colour-sky/backdrop (T15n/T05c), alike/map/sharp/furrow (T15t/T15r/
  T25), colour (T05c-ish), there/touch (T25).

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-solve
  after ANY head-affecting geometry change (scripts/solve-head.mjs FULL + scripts/type-head.mjs;
  NEVER --only before typing). A FULL solve is only ~12 s (one Chrome launch per 14-frame chunk,
  Newton inside the page) - there is no reason to skip it or to use --only for typing.
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set;
  watch face/portrait/place/skin/neck/things/lean/slope/there/touch.
- The chest rule's board half-flip (phi > TOE_MAX 80 deg, fix 28 deg) rotates rider.board - sensitive
  to the body origin O and the jacket axis u. Any u change can toggle it: compare ud.flip old-vs-new
  with an eval before editing if slope/side move.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes - do not revert blindly;
  jacket keeps #242955; boot albedo #182545 with fillT 0.045 / fillCol #3a3f5e - do not brighten.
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
  471,477,483,487,488,492,498,501,504,507,510,513,516] = keys.json frames <= 516), feet-occ.js,
  feet-cover.js (WORKS: paint then SEEK again - a bare re-draw reads the stale canvas), feet-span.js
  (live hip->boot span L + sy + regime per frame; FLOOR = L<0.072), feet-diag.js (stale-canvas bug in
  its a/b columns - sy/sxz valid), cam-proj2.py, forest-loop.py: reuse, do not rebuild.
- TWO other sessions may run film.mjs against copies AND commit to this repo: never run two checks
  at once, guard with `pgrep -fx "node tools/film.mjs check"`, verify with
  `ps -eo pid,etime,command | grep "[f]ilm.mjs"` before trusting a log; re-read `git log` at session
  start - HEAD may not be where the handoff says; start Chrome only through tools/film.mjs; never
  kill by name.
- A FULL check takes ~3-5 min; run it in the foreground with a timeout of 600 s, never
  background+sleep.
- reference/ is UNTRACKED (68M): a git worktree of an old commit cannot run the check. To test an old
  src state, check out just the changed src files from that commit, run, restore.
- The spruce is settled: wide 0.52 (ceiling 0.62), line/quarter/swing all in range. Any future
  silhouette change re-probe with scripts/spruce-gate.js AND re-check trees/forest.
- The crouch channel (CROUCH_DROP/CROUCH_FOLD) does NOT reach the body transform: unifyRider
  overwrites body.position and body.quaternion every frame; crouch/headLift only act through the
  PRE-unify head place (the camera ray), which is what unifyRider then derives the whole rig from.
- Out files: check-t15y-r2.log (cap + head solve: face/lean/slope PASS, feet 8/96), check-t15y-r3.log
  (exact-span: feet 9/96, reverted), check-t15y-r1.log / check-t15y-toolbase.log (the s148
  separation), feet-run4/5/6.txt (replica), check.json (last run's per-frame data).