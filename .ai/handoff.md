# Handoff

## Current state

**T15y is [~] (partial, session 147).** The rider rig got its T15y mechanics, committed as a3202b4 (now
under external commits a84cb63 + 5e02dcd - HEAD moved twice mid-session; `git log` shows them):

- `src/models/capybara.js`: a `torso` group (everything in `body` except head and legs: jacket, hem,
  hemMark, collar, zip+teeth+puller, cords+metal ends, pocket zips+pullers, both arms) at y = HIP_Y,
  scaled about the hips by unifyRider; `body.userData.neck` (Object3D at the collar middle, torso-local
  y 0.225) and `body.userData.legs = [legL, legR]`; `torso` is in makeCapybara's return.
- unifyRider: compression order when the way boots->head is short - legs fold to 0.5, then the torso group
  scales to sj = 0.74 along its axis (w = 1 + 0.03*(1-sj)/0.26 wider), then legs to 0.2, then the head
  slides. `drop = min(dropMax, max(0, legMax + torsoW - D - 0.5*legMax))`, `sj = 1 - drop/(0.225*sW)`,
  `torsoEff = torsoW - drop`, `Lmin = legMin + torsoEff`. Consequence verified: reach()[4] (neck->head)
  stays EXACTLY constant (0.2 at every frame) and reach()[3] (k) drops to ~0.85*nm at full compression.
- Jacket detail per the task bullet: zip chin-to-hem 0.03 hw with alternating teeth and a 0.09 hw puller
  (ring + tab); two white cords 0.2 hw with silver cylinder ends; two 40 deg pocket zips 0.16 hw each with
  a silver puller. The old cords/pockets were BURIED inside the lathe (z 0.142 vs surface 0.16-0.17) -
  everything now rides `surf(x, y) = 0.92*sqrt(zipR(y)^2 - x^2)`. HW = 0.404 body units.
- Fast iteration tools (NEW): `scripts/feet-gate.js` (the gate's own FEET pixel logic over the 97 key
  frames + reach(); run with the frame list injected: `node tools/film.mjs eval "(window.__T15Y_FRAMES = [...], $(cat scripts/feet-gate.js))"`, ~60 s) and
  `scripts/feet-occ.js` (boot/trouser occlusion split by body part: head / torso / legs).

**Fast-replica feet result (out/feet-run1.txt): 8 misses of 97 (cap 7):** 126 (a .804 b .080), 134 (a .678
b .112), 204 (a .26), 239 (a .572 b .078), 333 (a .183), 342 (a .444), 345 (a .397), 357 (a .59). f339 now
PASSES (a .892 b .37). Neck gate clean (nm 0.455, nc 0.2, no bad frames). legs q0max 0.676 (the pre-existing
S03 f77 0.68, now 0.676), q2max 69.7 (pre-existing f108, under the 70 cap).

**Full check r1 (out/check-t15y-r1.log) - DO NOT TRUST YET:** the tool changed mid-session (external
commit a84cb63 added the `there` and `touch` lines; 5e02dcd reshuffled tasks), so the session baseline
(out/check-t15y-base.log, 43 PASS / 13 FAIL) predates them. r1 shows NEW fails vs that baseline: lean,
slope (6/84), there (13/506), touch, face (7 of 8x), and feet 11/96. build/rider/neck/legs/cloth/hands/
portrait/boots/ground all still PASS. The face/lean/slope/there/touch cluster is EITHER the stage-4 head
slide cascading into the chest rule's board half-flip (unifyRider's phi > TOE_MAX flip rotates the board;
it is sensitive to the body origin O, which moves when Lmin changes) OR the new tool's own misses on the
old render. UNSEPARATED - see Next step 1.

## What the next session does

1. **Split tool-vs-change.** `git show a3202b4^:src/models/capybara.js > /tmp/cap-old.js`, swap it in,
   run `node tools/film.mjs check > out/check-t15y-toolbase.log 2>&1` (foreground, timeout 400), restore.
   That log is the true baseline under the NEW tool. Diff its fail set against check-t15y-r1.log: whatever
   fails in BOTH is the tool's/old code's business (not T15y's); whatever fails only in r1 is the cascade.
2. **Fix the cascade if real.** If lean/slope/there/touch fail only with the new unifyRider: the likely
   lever is the stage-4 slide reach (Lmin = legMin + torsoEff moved the head on slide frames). Options in
   order of preference: (a) keep the slide reach at legMin + torsoW (old) while stages 1-3 keep the new
   jacket scale - the slide frames then behave exactly as baseline and the jacket shortening still helps
   the non-slide frames; (b) re-solve the head gaze on the moved frames. Verify with the replica + a full
   check; watch face (the trial lost f126/f134 to gaze), place, posture, rider.
3. **The b misses (126, 134).** The trouser strip between hem and boots is too thin: from the high camera
   the jacket hem DISC (r ~0.175 world) hides it and the stub pokes only ~0.02 outside the jacket at the
   sides. Tried-and-measured facts: hem sits 0.118 (f126) / 0.093 (f134) above the boot middle vs boot top
   0.073/0.069. Next lever (not yet tried): widen the trouser when folded - in bridgeLegs, `lg.scale.set(sxz,
   sy, sxz)` with sxz = min(1.3, 1 + 1.2*(0.45 - sy)) for sy < 0.45 - and re-run scripts/feet-gate.js; watch
   `a` (a wider trouser covers boot pixels: f114 a = 0.689 has the least headroom). A knee/shin split of the
   trouser (thigh forward under the jacket, shin vertical in front of the boot top) is the structural fix if
   the bulge is not enough - the FEET probe traverses userData.legs so two meshes per leg are fine.
4. **The a misses (204, 239, 333, 342, 345, 357).** At 204/333 the TORSO covers 0.72/0.81 of the boots -
   the task says these "need a look of their own" (204: he lies on his side, the original stands - a pose
   issue, T19-class); at 342/345 hem is BELOW the boot top (0.051/0.059 vs 0.060/0.072) - only a higher hip
   clears it and that moves the pinned head; at 357 (spin) the TROUSER stub covers 0.41 of the boots -
   shorten the trouser's reach to boot top + 0.02 when the span is long (sy = (span - 0.02)/LEG_LEN) so the
   cuff shows. Cap is 7 misses: fixing 126+134 alone (b) gets to 6 and PASSES feet.
5. Then the done-when: full check passes feet, neck, legs, build, face, portrait, rider, cloth, hands,
   chest, ground, lean, things; `compare S05 S10 S12 S13 --zoom rider` looked at; handoff answers yes/no:
   zip with puller (YES, built this session), two cords with metal ends (YES), two pockets with zips +
   pullers (YES), boots and trousers seen at f126, f345, f354, f414, f459 (f354/f414/f459 YES per
   feet-run1; f126 boots YES/trousers NO; f345 NO - re-measure after the fixes).

## Gate semantics that decide work (verified by reading tools/film.mjs, updated by a84cb63)

- feet: per key frame (f <= 516, >= 60 boot px): a = boot px not covered by body+legs / boot px >= 0.65,
  b = trouser px (body+boots hidden) / boot px >= 0.12; at most 8% of frames may miss. Needs
  body.userData.legs. r1 measured 11/96 - the replica said 8/97; the gate's frame set differs slightly.
- neck: WITH body.userData.neck: k/nm in [0.7, 1.12] AND |c - nc| <= 0.2*nm (nm = p85 k, nc = median c).
  Now clean and c is constant by construction.
- build: q0 = hem->head-middle / hw at p85 in [1.05, 1.3] (now 1.13); q1 = soles->hem p90 in [0.6, 0.85]
  (now 0.61 - compression RAISES the hem, moves q1 up, safe direction); boots q2 p50 in [0.24, 0.42].
- legs: q0 = hem->boots-mid / hem->head <= 0.6, q1 beside <= 0.35, q2 vs board upright <= 70; <= 8 misses
  (now 5: S03 76-77, S15 513-516 - pre-existing).
- NEW lines `there` (rider place) and `touch` (hover: snow under the board) - a84cb63; r1 fails both;
  unseparated from the tool baseline (Next step 1).
- Gates that fail until their task runs (do not read as regressions): behind/extra/track (T15z), skyline
  (T15o), pines-lightness/shade/colour-sky (T15n), alike/map/sharp/furrow (T15t/T15r/T25), colour (T05c-ish).

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-solve
  (scripts/solve-head.mjs + scripts/type-head.mjs; NEVER --only before typing).
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set; watch
  face/portrait/place/skin/neck/things/lean/slope/there/touch.
- The chest rule's board half-flip (phi > TOE_MAX 80 deg, fix 28 deg) rotates rider.board - ANY change to
  the body origin O or the jacket axis u can flip it differently: that is the suspected lean/slope/there/
  touch cascade. If it bites again, compare ud.flip per frame old-vs-new with an eval before editing.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes - do not revert blindly; jacket
  keeps #242955; boot albedo #182545 with fillT 0.045 / fillCol #3a3f5e - do not brighten.
- shadefill: fillT raises the albedo cut; a mapped material with a raised fillT and no noCut goes
  indigo in shade (session 142). fill colour for mapped materials = the map's mean colour.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202}; S08
  232/234 ground misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve; the HEAD solve has no such baseline.
- S05 120/134 carry the upright-vs-lean POSE residual (T19's colour clause), face fully visible.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen without re-probing.
- Boot toes point along the board's LOCAL Z (rig convention the gates accept).
- T15w3 portrait cells 32/39 (hood rim over cheek), 339 S10, 204 S07: scripts/portrait-score.py ranks
  variants; the remake box must be RE-MEASURED per pose variant; face gate |x-w0|,|y-w1| <=0.13, tilt 15.
- scripts/size-probe.mjs, solve-head.mjs, solve-lean.mjs, portrait-score.py, spruce-probe.js,
  spruce-gate.js, feet-gate.js (NEW), feet-occ.js (NEW), cam-proj2.py, forest-loop.py: reuse, do not rebuild.
- TWO other sessions may run film.mjs against copies AND commit to this repo (a84cb63, 5e02dcd landed
  mid-session): never run two checks at once, guard with `pgrep -fx "node tools/film.mjs check"`, verify
  with `ps -eo pid,etime,command | grep "[f]ilm.mjs"` before trusting a log; re-read `git log` at session
  start - HEAD may not be where the handoff says; start Chrome only through tools/film.mjs; never kill by name.
- A FULL check takes ~3-5 min; run it in the foreground with a timeout of 400 s, never background+sleep.
- reference/ is UNTRACKED (68M): a git worktree of an old commit cannot run the check. To test an old
  src state, check out just the changed src files from that commit, run, restore.
- The spruce is settled: wide 0.52 (ceiling 0.62), line/quarter/swing all in range. Any future silhouette
  change re-probe with scripts/spruce-gate.js AND re-check trees/forest (snow vs green is the binding
  trade-off).
- The crouch channel (CROUCH_DROP/CROUCH_FOLD) does NOT reach the body transform: unifyRider overwrites
  body.position and body.quaternion every frame; crouch/headLift only act through the PRE-unify head place
  (the camera ray), which is what unifyRider then derives the whole rig from.