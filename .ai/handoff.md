# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T10d ("the board turns calmly") is IN PROGRESS, [~]. **Session 53 FIXED the side/slope regression that blocked
T10d**: `check` (out/check-t10d-s53-typed.log) now shows **side 46/46 PASS and slope 78/78 PASS** (these were the
regression: side 0->16/46, slope 3->20/78 in session 51), plus place/size(94%)/ground/boots/horizon/cuts/repeat all
PASS. **steady still FAILS on two turn totals: S03 91 (limit 90) and S15 311 (limit 270)**; odd-len is now 0, fast is
3/15, S10 680/700. colour/labels are the pre-existing fails. A small ground slip appeared (0->2 of 242: S10 f342
stands on one end, 24 deg steep) but the ground line still PASSes (>=97%).

**The three recipe fixes are applied and committed in `scripts/fit-t10d.mjs` (commit 251488b) and they WORK for
side/slope — do not revert them.** The only thing left is to calm the S03/S15 turn totals. src/shots currently hold
the typed6 orientations (side/slope correct). Best flags:
`node scripts/fit-t10d.mjs --wl 10 --wroll 0.05 --srate 23 --priorJ 0.05 --all-lvl --hardside --type out/t10d-typedN.txt`.
NOTE the fitter's chain depends on the shot files' CURRENT board channels (the prior + fallback read
`curByaw/curOff/boardRoll/boardPitch`), so **always `git checkout -- src/shots` back to the typed6/baseline state
before re-fitting**, or accept the new prior. out/ is gitignored; typed files live in out/ (typed5 = the bad 2*pi
attempt, typed6 = the current good one).

## Last session (53)
Applied the session-52 fix recipe, re-fit, typed, ran the replica and one full check. Order: baseline check (matched
handoff) -> read fit-t10d/steady-t10d/type-t10d + s03 -> applied fixes (a)(b)(c) -> first re-fit used a 2*pi lift
(typed5): S10 spin went to 1108/700 and S12/S14/S15 turn totals blew up (the 2*pi lift preserves side but does NOT
fold the yaw, so legs whose wth differ by ~170 become real 170-deg turns) -> **switched the lift to the closest
multiple of 180 with an odd-lift sign-flip** (typedSign negates that key's roll+pitch; the (psi+180,-phi,-theta)
equivalence keeps the physical orientation, hence side/slope) -> re-fit (typed6) + typed + boardScale fixes ->
replica: odd-len 0, fast 3/15, S10 680/700, but S03 91/90 and S15 311/270 -> full check confirmed side/slope PASS.

## What is done / what is half-done
DONE (committed 251488b): the three fitter fixes; re-fit + typed6 into s03/s04/s06/s07/s08/s09/s10/s12/s14/s15;
boardScale:=riderScale on s01/s09/s12/s13/s14 and dip removed on s07/s15 (odd-len 0); side 46/46 + slope 78/78 +
size/place/ground/boots PASS.
HALF-DONE: steady turn totals S03 (91/90) and S15 (311/270). The done-when also needs the neighbouring-frame strips
of S03/S04/S06/S07/S10/S12/S15 looked at (not yet done this session) and no regression elsewhere.

## Next step (the ONLY task: calm S03/S15, then finish T10d)
1. `git log --oneline | head` FIRST (external commits land mid-session). `git checkout -- src/shots` is NOT needed
   yet (src/shots already hold typed6). Run `node scripts/steady-t10d.mjs` to confirm the start (S03 91, S15 311,
   odd-len 0, fast 3). Do NOT run the slow full check until the replica is clean.
2. **Diagnose the two wind sources, then tune the fitter and re-type.** Both are turn-TOTAL (not per-frame fast)
   problems:
   - **S03 91/90 (1 over).** The f72->f77 leg is a 52-deg ROLL flip (f72 roll -0.30, f77 roll +0.57); the other legs
     sum to ~40. Session 43/44 called this flip "geometrically forced" but that was with the OLD quickScore — with
     the fixed world-yaw prefilter re-check whether a calmer candidate set exists. Levers: raise `--wroll` (penalise
     roll change more), or let the DP pick a smaller-|roll| candidate at f72/f77.
   - **S15 311/270 (41 over).** The board's yaw winds (profile: `node scripts/steady-t10d.mjs S15`; biggest legs
     f493-498 ~107 deg turning into the f498 END key, f502-504 ~65 deg takeoff, f511-513 ~39). The odd-lift
     sign-flips make the TYPED roll swing (e.g. f492 typed roll +0.52 -> f498 -0.75), adding turn. Levers: reduce
     the prior (priorW 0.15/0.4 pulls toward the jumpy baseline — consider a `--prior` scale or 0 for the retyped
     shots), raise `--wl`/`--wq` so the DP prefers calmer legs over box err, and/or re-examine whether the S15
     END-key candidates can sit closer to the neighbours.
   After ANY fitter change: `git checkout -- src/shots` (back to typed6 OR keep a clean baseline — be deliberate),
   re-fit to a NEW out/t10d-typedN.txt, `node scripts/type-t10d.mjs out/t10d-typedN.txt`, `node --check` every shot,
   `node scripts/steady-t10d.mjs` (totals all within TURN, fast <=15, odd-len 0). If a shot's side/slope must be
   re-confirmed, the full check is the ground truth (side 46/46, slope 78/78 must HOLD).
3. If the prior is the culprit, add a `--prior <v>` flag multiplying `ctx.priorW` (set where
   `ctx.priorW = inJumpWin(f) ? PRIORJ : (k.slope === undefined ? 0.4 : 0.15)`); keep PRIORJ for jumps.
4. When the replica is clean, run the FULL `node tools/film.mjs check`: steady must PASS and side/slope/size/place/
   ground/boots must NOT regress from this session (side 46/46, slope 78/78, size 94%, ground >=97%). colour/labels
   are pre-existing fails. Watch the ground slip (S10 342) — if it grows past 7/242 it becomes a real fail.
5. Done-when strips of NEIGHBOURING frames (look at each): `strip f51 f77` (S03), `strip f78 f119` (S04),
   `strip f135 f169` (S06), `strip f170 f211` (S07), `strip f317 f360` (S10), `strip f393 f454` (S12),
   `strip f488 f525` (S15) — the board swings like the original's, together with the rider; plus `compare --zoom
   rider` on a couple of shots. Confirm the S10 spin reads as a spin (typed6 advance ~310 deg over 345-360).
6. Tick T10d [x], rewrite this handoff, commit, task_complete. Then T14b (labels), T16 (closing map + S15 522-525
   rut), T17 (music), then the reviews T18-T22.

## The fix that works (session 53, committed — keep it)
Board world orientation = `Ry(rootYaw) * Euler YXZ(roll, boardYaw, pitch)` (board is a child of root; root only
yaws). Three fixes in `scripts/fit-t10d.mjs`:
- **(a) quickScore world-yaw**: `_R.makeRotationFromEuler(new THREE.Euler(roll, theta - rootYaw, pitch, "YXZ"))`
  (was `theta`). The refine seeds boardYaw = th - rootYaw, i.e. world yaw th; the prefilter must evaluate at the
  same world yaw or its side/slope/box disagree with the refine. (side is the only NON-mod-180 prefilter quantity.)
- **(b) use the refined world yaw `wth`**: every candidate carries `wth = rootYaw + descended boardYaw` (the grid
  `th` is only the seed; they differed by up to 72 deg). `wOf = c => c.wth ?? c.th` is used by the DP leg cost
  (turnedOP + legDelta), the chain-total turnedOP, the initial lift and the dense typing. The NO-CANDIDATES fallback
  candidate also sets `wth`.
- **(c) 180-lift with an odd-lift sign-flip**: `legDelta` lifts `(wth2-wth1)` by the multiple of 180 closest to the
  target advance (0 for a calm leg, the spin rate inside a jump). An ODD lift would flip the board's SIDE, so the
  typing records a per-chain-key branch sign `typedSign[i] = ±1` from `(TH_i - wth_i)/180` parity and the dense
  boardRoll/boardPitch are typed as `sign*roll` / `sign*pitch` (linear between keys). The equivalence
  `Euler(roll,yaw,pitch) ~ Euler(-roll,yaw+180,-pitch)` is the SAME physical board (2-fold symmetry about the
  normal), so side/slope/box survive the fold and the gate's mod-180 turn stays small. A pure 2*pi lift (typed5)
  preserves side but does NOT fold the yaw, so ~170-deg legs become real turns (S10 1108/700) — that is why the
  180-lift + flip is the right combination.

## Measured numbers
- keys.json targets (B=board box, slope, side): S03 51(13,top) 60(21,top) 66(27,top) 72(31,top) 77(END); S04
  78(-8) 84(-5) 90(-5) 102(-12) 108(END) 114(16) 119(5); S06 144(20) 150(END) 156(-15) 162(-3) 169(22); S07
  170(38,underside) 174(44,underside) 180(-9,top) 192(-20) 198(END) 204(17) 211(12,underside); S08 212(-26)
  222(-32) 231(40) 239(21); S09 240(21) 249(11) 258(11) 264(6); S10 273(13) 282(END) 291(-12) 300(-7) 309(-10)
  321(-12) 327(END) 333(14) 339(3) 348(-23) 354(14) 360(7) (345/351/357 board-box only); S12 393(END) 399(-45)
  405(-30) 414(-22) 426(-15,top) 444(-16,top) 450(END) 454(42); S14 464(16) 471(20) 477(31) 483(18) 487(19);
  S15 488(-22) 492(-7) 498(END) 501(END) 504(9) 507(1) 510(-1) 513(1) 516(6). EVERY slope/side key has a board box.
- **side keys inside the S10 jump: f354 underside, f360 top** (also slope f348 -23, f354 14, f360 7). typed6 keeps
  both (S10 side 46/46 passes). The spin advance over 345-360 is ~310 deg (reads as a spin; confirm on the strip).
- Odd-length fixes ALREADY APPLIED (boardScale := riderScale, odd-len 0): s01 boardScale 0.85, s09/s12/s14 boardScale
  = copy of riderScale, s13 boardScale 0.75, s07/s15 boardScale dip REMOVED. main.js: board.scale = boardScale,
  body.scale = riderScale, so the gate ratio = boardScale/riderScale. The dip removals can cost size at S07 204/211
  and S15 498/501/513 — the END-on reorientation in the dense tracks narrows them; size held at 94% this session.
- fitLock updates still owed after any re-type (offline-fitter consistency only, the page never reads them): s04
  fitLock O map boardYaw at 78/84/90 -> the new dense values; s15 fitLock boardYaw map at 488/492/498/501/504/507/
  510/513/516/525 (525 clamps to 516) and boardPitch {501:0.4} -> the new chain value. s03's fitLock is a root-yaw
  lock (yaw at f54), untouched.
- Shots whose steady already passes at baseline and have no fast frames — DO NOT retype their orientation: S01 (3),
  S02 (63), S05 (31), S11 (86; boardScale 1.12 fine), S13 (45). Retyped list: S03, S04, S06, S07, S08, S09, S10,
  S12, S14, S15.

## Rubric scores
Not reviewed (T10d is a motion task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The steady gate** (tools/film.mjs): TURNS reads board+body matrixWorld columns for f = 0..516; turned(a,b) =
  acos(clamp((max(x+y+z, y-x-z)-1)/2)) - a 180-deg turn about the board's OWN upright counts as ZERO. Failures: any
  shot total over TURN{S01 90, S02 90, S03 90, S04 300, S05 90, S06 220, S07 350, S08 180, S09 100, S10 700, S11 90,
  S12 270, S13 90, S14 100, S15 270}, or > 15 frames over 20 deg/frame (45 in 346-360), or > 15 frames with
  |ln(ratio/median)| > 0.15 (odd-len allowance = floor(0.03*517) = 15). steady-t10d.mjs replicates all of it offline
  (it reads the shot files, so type first to test a candidate); it matches the check exactly.
- **The ground gate**: samples every 2nd frame; onSnow(f) = f < 501 && not in a jump window (windows +-2:
  [[167,184],[346,360],[503,516]]); needs low within [-0.1, +0.02] and tilt <= 7 (tilt = asin(|sin(pitch)*cos(roll)|),
  EXACT, theta does not enter); inAir frames (a+4..b-3) need low >= 0.05. >=97% of 242 must fit. probe-t10d.mjs
  --all checks tilt + k. CURRENT: 2/242 off (S10 342 on one end) — still PASS, watch it.
- **The slope/side gates**: slope within 20 deg (circ180) or END keys end <= 35, at least 90% of 78 slope / 46 side
  frames. **SIDE is NOT invariant to a 180-deg yaw flip when roll != 0**; slope IS mod-180 invariant. Both now PASS.
- **Dense typing rule** (type-t10d.mjs): boardYaw/roll/pitch/off keyed at EVERY frame [shot.from, min(shot.to,516)];
  boardYaw = piecewise-linear theta_target - rootYaw; roll/pitch/off LINEAR between chain keys (clamped outside),
  with the typedSign branch applied to roll/pitch.
- T15 glitter/groove recipe, T14 glow recipe, fit-t10c notes, tool-gate notes: unchanged from session 48 (see git
  history of this file); board Euler order YXZ (yaw vertical / roll length / pitch nose-up); boardOff root-local;
  tracks keyed in FRAMES; every pose channel reset every applyShot; track() is monotone-clamped Hermite (no
  overshoot, 1.5x peak mid-leg, zero tangent at local extremes).
- `node scripts/fit-t10c.mjs` still re-fits boards per key independently; its fitLock notes still apply.

## Gotchas (carry forward every one that still applies)
- **External commits land mid-session**: `git log` at session start; a gate that did not exist at your baseline is
  that gate's task's work, not your regression - but never let a gate that PASSED at baseline fail.
- **`out/` is gitignored** - `git add out/...` fails; commit tracked files only (or `git add -f` if truly needed).
- Start Chrome only through `tools/film.mjs`; NEVER run two film.mjs commands in parallel; never pkill. NOTE: `pgrep
  -f "film.mjs check"` matches the waiting shell's own command line - wait differently.
- The offline fitters (fit-t10c/fit-t10d, probe-t10d) need the no-op document stub for the board canvas texture
  (copied in each).
- **Vector3.invert() is component-wise** - use Matrix4.invert() for camera inverses.
- quickScore (analytic) must agree with contact() (real geometry): endpoints are org +/- 0.6*BEXT*col0; BEXT ~0.44.
  quickScore's box cutoffs are the GATE's limits (centre 32 px = place median, size 0.75-1.33).
- The fitter's grid theta is the board-local yaw on top of rootYaw; the prefilter quantities are mod-pi invariant
  EXCEPT side. turnedOP/typing treat the chain theta as WORLD theta == the refined `wth`.
- S03's 72->77 roll flip was called geometrically forced in session 43/44 (OLD quickScore); re-check with the fixed
  prefilter before accepting it as the S03 turn-total cause.
- Screen-y reasoning about ground position is unreliable when the camera tilts up (S10): unproject (eval).
- A ribbon/line that straddles the camera plane projects as a band: always cut at the camera plane.
- pointCloud pools: `pc.used` live, `pc.n` cap; n > cap silently drops.
- effects read `mod.fx` and the rider tracks; changing a shot's rider pos track moves the groove/spray.
- Point sizes need uScale per frame; `window.__fx.dbg` exposes the pools for eval.
- T14: lit look lives in applyGlow (main.js) + withLabel/haloTexture (props.js) + goggleRimMat/ringMat.
- T10c: board canvas texture needs `tex.flipY = false`; the fit determines boardYaw only mod pi; pitch limit +/-0.125
  outside jumps; side physics -cos(yaw)*sin(roll)*dz dominates; ground trick NOT idempotent (reset rider.root.scale
  every applyShot); tricks off inside JUMP_FRAMES [[167,184],[346,360],[503,516]].
- Shot tracks are keyed in FRAMES; applyShot converts seconds to frames. Every rider pose channel is reset every
  applyShot; add new ones there or `repeat` fails. applyLight/applyGlow reset every light they touch.
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera, +PI/2 faces
  picture-right; lean + tips toward -x; headTurn + turns the face toward picture-right; arm pitch negative swings the
  arm FORWARD; armL is body-local x -0.17. Arm sides rotate with yaw. No elbow/ankle/knee.
- Changing lean at a key slides the fitted head/body ~0.74*Delta-lean world units; re-centre by hand.
- The fitter's numbers compensate whatever orientation the pose had; fitLock only constrains the offline fitter.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- keys.json box names can be wrong (S09/S10 "bell" at 327/333 are wreath balls; 264/300/345 bell clipped).
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; a decor tree between camera and rider
  hides the rider at far keys (S01); lifting a decor row +y exposes trunk cylinders (keep y <= 0.9).
- Each cut has its OWN camera; camera tracks need not be continuous between shots (S16->S17 must be).
- The S15 banner is clipped full-width at 498/501/522/525; 488-492 is a PAN.
- `node_modules/three` symlink exists for Node-side imports; gitignored.
- film.js: scene renders LINEAR into half-float; bloom bright pass threshold 1.1 knee 0.8; GLSL `half` reserved;
  makeRng() not mulberry32().
- three.js: `visible=false` objects do NOT cast shadows; shade casters with `f` switched off by shadeWindow().
- HEAD (session 25): goggle lens shallow visor in FRONT of the face, opacity ~0.16 + depthWrite false; NO strap over
  the crown; carved T = two dark capsules; eyes thin dashes.
- T11: snowman/bauble carry INNER groups at 0.72/0.83; measure a rendered box with eval before trusting dims.
- T12: bell STANDS SUNK IN A SNOW HEAP (track y 0.30); stocking toe points picture-LEFT; gold crown stays.
- T13: house roof thin brown tiles with snow on the UPPER slope only; banner digits gold MeshStandardMaterial.
- T05b: withLabel sets mesh.material.color to its third argument; golds warm because metalness <= 0.4.
- Stale stills lie; compare panels are HALF the sheet width; size/horizon gates sample ONLY keys.json key frames;
  scaling a group about its own origin does not move its projected box centre.
- The measured boxes, not the project.md size table, decide model scale.
- Montserrat 800 text metrics; the check's 90x160 10x10-cell Lab diff is the only unbiased colour reader; `still`
  only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN (use `strip f345 f360 --n 12` for
  NEIGHBOURING frames - T10d's done-when needs those); PIL means on reference/frames vs shots/still compare small
  regions.
- The edit tool is atomic: one non-matching oldText applies NOTHING. Split big edits; re-read exact text first.
  Multi-line tracks (s15) need block replacement, not line replacement.
- `tools/film.mjs eval "<js>"` runs the js in the page; a bare `const` at top level is a SyntaxError - wrap in an
  IIFE `(() => { ... })()`. The rider's board is `window.__film.objects.board` (NOT `.rider.board`); the camera is
  `window.__film.camera`; FPS = 30, W = 720, H = 1280.

## Known problems / blockers
- **T10d (in progress)**: side/slope FIXED (session 53); steady turn totals S03 91/90 + S15 311/270 remain (Next
  step 2); ground slipped to 2/242 (S10 342, still PASS). Done-when strips not yet looked at this session.
- **T14b**: `labels` FAIL - gift 66/72 card #f1ead9 vs #dbc3af; stocking 222/231 cuff #ece4d2 vs #cdb5ac; snowman
  108/114 scarf too low for the word; beanie 384/392 letters stay brown although info() glows; banner2027 513; plus
  seen: bell letters cut at 291, bell/wreath ribbons turn orange-red when lit, 2027 digits doubled at 522.
- **T05c**: colour mean 12.3 vs limit 10, worst f134 24.2 - owned by T19/T20/T21 (pose, decor density, framing).
- T15 residuals (accepted): S10 cloud ~half as dense as the original at 357-360; S03/S04 spray a touch softer/taller;
  S02 long rider shadow still missing (T19); S15 522-525 carved rut = T16 geometry groove.
- T14 residual: gift TAG CARD albedo ~225 unlit vs original ~205 - T05c/T14b/T19.
- T10c residuals accepted: S04 board tilt wobble 83-88/97-101 (T19); S02 deck-on read at 32-40; boot SOLE PADS read
  as black rectangles where the deck is seen from above (S07 204/211, S08 all, S12 393-450, S14 all, S02 36-40) -
  T19; board BRIGHT pink vs deep crimson - colour; S08 stocking near-black at 219-229; S15 497/516 framing - T21;
  S12 tree mass + hard shade band 424-454 - T19/T21.
- T05b residuals: f258 fir, S01 fir, S02 glow look, pants #efe6d8. T13: f456 house sign partly occluded (T21).
- T10b residuals: S03 f54 root y; S11 361 board floats 0.133; S06 169 board edge-on; stretched legs cover boot top.
- T12/T11/T10/T08/T06 residuals accepted: see the session-40 list.
- Seen on sheets: no trail lights/labels/greeting in S17 (T16); S16 526 object row vs groove (T16); S12
  near-foreground beanie at 420; inter-key nose swaps invisible at scale - accepted.