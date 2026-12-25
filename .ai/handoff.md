# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T10d ("the board turns calmly", the `steady` gate) is IN PROGRESS, [~]. **Session 51 got `steady` to PASS on the
offline replica for the first time** (all ten shot totals within TURN, 0 fast frames, odd-length 0), but typing
the dense tracks into `src/shots/` REGRESSED three gates that passed at baseline — **side 0->16/46, slope
3->20/78, size 94->88%** — so `src/shots/` was **REVERTED to baseline 0749ff0** (`git checkout 0749ff0 --
src/shots/`). A full check after the revert confirms NO regression: side 46/46, slope 3/78 (the END frames
393/498/501), size 94%, place/ground/boots/horizon/cuts/repeat all PASS; `steady` fails (the original jagged
sparse tracks: S03 561, S04 850, S06 762, S07 725, S08 247, S09 420, S10 2345, S12 1032, S14 271, S15 928;
fast 152; odd-len 90); `colour` 12.3/24.2 and `labels` fail (pre-existing, out of scope). Log:
`out/check-t10d-revert.log`.

**The fitter and the tools are improved and kept** (committed); only the shot files went back. The two bugs that
broke side/slope are diagnosed below in "Next step" — **do NOT re-type until both are fixed.**

Tooling on disk (all working, all committed):
- `scripts/fit-t10d.mjs` — the orientation-chain fitter. Session 50/51 additions: `--all-lvl`, `--hardside`
  (side / slope-20 / end-35 gate limits; a shared `gateLegal(c, ctx)` predicate applied **also AFTER the
  cross-level merge** when `refined.length > 1` — an illegal looser-level candidate must not survive next to a
  legal one or the DP trades side-correctness for a calmer leg; this fixed S08 f212 to top-side th 88),
  `--priorJ <w>` (0.05), nearSnow pitch clamp, merge dedup (th 0.04, roll 0.05, pitch 0.08) cap 34, DENSE
  boardRoll/boardPitch/boardOff (linear between chain keys). **Session 51 addition: spin legs now also cost
  their roll change** — `isSpin ? 3*(rate - sp.rate)**2 + WROLL*0.2*(droll*droll) : WQ*(a/df)**2 + WL*a +
  WROLL*droll*droll` (previously rate-only, so the S10 spin tumbled with a ~218 deg roll path and read 711 >
  700; the gentle roll penalty left the yaw-rate match leading and dropped S10 to 605). boardOff prints as
  [x,y,z] arrays.
- **CURRENT BEST FLAGS**: `node scripts/fit-t10d.mjs --wl 10 --wroll 0.05 --srate 23 --priorJ 0.05 --all-lvl
  --hardside --type out/t10d-typed4.txt` (~40 s). `--srate 23` (not 24) lowers the spin's over-rotation
  (endpoint theta 392 -> 330 deg). Run log `out/t10d-run11.log`, dense tracks `out/t10d-typed4.txt`. Chain
  totals all within TURN; replica S10 605/700, worst frames 357/35, 356/34, 355/33, 360/31 (all < 45).
- `scripts/steady-t10d.mjs` — offline replica of the `steady` line (turn totals, per-frame turns, fast/odd
  counts, median ratio). Reproduces the check's numbers EXACTLY. `node scripts/steady-t10d.mjs [S10]`. With
  the reverted (baseline) shots it reports the baseline numbers above.
- `scripts/type-t10d.mjs` — types a dense typed file into `src/shots/*.js` (comment/string-aware bracket
  balancing; handles multi-line s15 blocks, trailing comments/commas, skips s04's `fitLock` `boardYaw: O[2]`
  reference by requiring `track(` after the key). `node scripts/type-t10d.mjs [file.txt] [--dry]` (defaults to
  out/t10d-typed2.txt). All 10 shot files pass `node --check` after typing; frame ranges match shot spans.
- `scripts/probe-t10d.mjs` — poses the rider at any frame from src tracks (or `--typed`) and prints the board's
  tilt/low/k; `--all` scans every 2nd frame 0..516. CAVEAT: its `low` is PRE-trick/approximate; tilt + k-clamp
  are what it really checks.
- `scripts/dump-t10d.mjs` — board-channel key frames vs keys.json.
- Baseline check: `out/check-t10d-s51-base.log` (start of session) and `out/check-t10d-revert.log` (after the
  revert) — identical: every line PASS except `steady` (T10d), `colour` (T05c), `labels` (T14b).

## Last session
Session 51 = T10d. Order: baseline check (3 of 18 fail: steady/colour/labels) -> re-ran the fitter (run7) ->
found + fixed the hardside-after-merge bug (S08 f212 top-side, commit 09f825e) -> built scripts/type-t10d.mjs,
typed run8 (commit c0b6d43) -> replica showed S10 711 > 700 -> added the spin-leg roll penalty -> run10/run11
(--srate 23) -> replica "all within limits", odd-len 90 -> applied boardScale := riderScale in s01/s09/s12/
s13/s14 + dip removals s07/s15 -> replica odd-len 0, fast 0 (commit 6e9deb3) -> FULL CHECK: **steady PASS** but
**side 16/46, slope 20/78, size 88% REGRESSED** -> diagnosed the lift/side bug (eval at f51: rendered worldYaw
-60 vs intended th 120) and the slope mismatch (28-73 deg, not 180-flips) -> **reverted src/shots to 0749ff0**
-> re-checked: baseline restored, no regression. Context filled before a fix could be attempted.

## Measured numbers
- keys.json targets for the retyped shots (B=board box, slope, side): S03 51(13,top) 60(21,top) 66(27,top)
  72(31,top) 77(END); S04 78(-8) 84(-5) 90(-5) 102(-12) 108(END) 114(16) 119(5); S06 144(20) 150(END)
  156(-15) 162(-3) 169(22); S07 170(38,underside) 174(44,underside) 180(-9,top) 192(-20) 198(END) 204(17)
  211(12,underside); S08 212(-26) 222(-32) 231(40) 239(21); S09 240(21) 249(11) 258(11) 264(6);
  S10 273(13) 282(END) 291(-12) 300(-7) 309(-10) 321(-12) 327(END) 333(14) 339(3) 348(-23) 354(14) 360(7)
  (345/351/357 board-box only); S12 393(END) 399(-45) 405(-30) 414(-22) 426(-15,top) 444(-16,top) 450(END)
  454(42); S14 464(16) 471(20) 477(31) 483(18) 487(19); S15 488(-22) 492(-7) 498(END) 501(END) 504(9)
  507(1) 510(-1) 513(1) 516(6). EVERY slope/side key has a board box, so the chain constrains them all.
- **The side failures with the dense tracks were at CHAIN KEYS** (S03 51/60/66/72, S04 78/114, S06 169, S07
  180, S08 231/239, S10 291/309/315/333) — i.e. exactly where the fitter's hardside should have guaranteed
  side. Confirms the lift (not the candidate choice) is what flips them.
- **The slope failures were 28-73 deg off** (150 S06 63, 204 S07 -70 vs +17, 84 S04 +73 vs -5, 72 S03 +3 vs
  +31, 222/212/231 S08, 488 S15, 399/414/405 S12, 273 S10) — NOT 180-flips (slope is mod 180), so this is a
  contact()-vs-render mismatch, separate from the lift bug.
- Odd-length fixes (boardScale := riderScale so the gate ratio = 1) — **these were correct and are what made
  odd-len 0; re-apply them when re-typing**: S01 ADD boardScale 0.85 (track([[0,0.85],[31,0.85]])); S07 REMOVE
  the boardScale dip (s07 ~line 76 `boardScale: track([[198,1],[204,1.4],[211,1.4]])` + comment); S09 ADD
  boardScale = copy of riderScale (track([[240,0.75],[249,0.83],[258,0.88],[264,0.97],[272,1]])); S12 REPLACE
  the dip ([[438,1],[444,0.7],[450,0.55],[451,1],[454,1]]) with a copy of riderScale
  ([[393,1],[420,1],[426,0.8],[438,1],[444,0.69],[450,0.7],[454,0.7]]); S13 ADD boardScale 0.75
  (track([[455,0.75]])); S14 ADD boardScale = copy of riderScale ([[464,1],[471,0.92],[477,0.92],[483,1],
  [487,1]]); S15 REMOVE the boardScale dip block (~line 104, multi-line 0.55@498/0.74@501/0.58@513 + comment).
  S10 has neither channel (ratio already 1). main.js: board.scale = boardScale, body.scale = riderScale, so
  the gate ratio = boardScale/riderScale. NOTE: the dip removals alone cost size (S07 204/211, S15 498/501/513
  read small/wide) — the END-on reorientation in the dense tracks is what was supposed to narrow them, so size
  must be re-checked once orientation is correct.
- The fitter sets boardScale = riderScale internally when fitting, so the box fits already account for the
  odd-length fix.
- fitLock updates needed after typing (offline-fitter consistency only, the page never reads them): s04 fitLock
  O map boardYaw at 78/84/90 (currently 3.73/2.61/2.72) -> the new dense values; s15 fitLock boardYaw map at
  488/492/498/501/504/507/510/513/516/525 (525 clamps to the 516 value); s15 fitLock boardPitch {501: 0.4} ->
  the new chain value. s03's fitLock is a root-yaw lock (yaw at f54), untouched.
- Shots whose steady already passes at baseline and have no fast frames - DO NOT retype their orientation:
  S01 (3), S02 (63), S05 (31), S11 (86; boardScale 1.12 is fine, |ln 1.12| = 0.113 < 0.15), S13 (45).
  Retype list: S03, S04, S06, S07, S08, S09, S10, S12, S14, S15.

## Rubric scores
Not reviewed (T10d is a motion task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The steady gate** (tools/film.mjs): TURNS reads board+body matrixWorld columns for f = 0..516; turned(a,b)
  = acos(clamp((max(x+y+z, y-x-z)-1)/2)) - a 180-deg turn about the board's OWN upright counts as ZERO.
  Failures: any shot total over TURN{S01 90, S02 90, S03 90, S04 300, S05 90, S06 220, S07 350, S08 180,
  S09 100, S10 700, S11 90, S12 270, S13 90, S14 100, S15 270}, or > 15 frames over 20 deg/frame (45 in
  346-360), or > 15 frames with |ln(ratio/median)| > 0.15 (odd-len allowance = floor(0.03*517) = 15). steady-
  t10d.mjs replicates all of it offline. The gate measures frames 0..516 only (S16/S17 excluded).
- **The ground gate**: samples every 2nd frame; onSnow(f) = f < 501 && not in a jump window (windows +-2:
  [[167,184],[346,360],[503,516]]); needs low within [-0.1, +0.02] and tilt <= 7 (tilt = asin(|sin(pitch)*
  cos(roll)|), EXACT, theta does not enter); inAir frames (a+4..b-3) need low >= 0.05. The trick (k = H/(H-h),
  clamped (0.3,3]) puts low ~0 whenever in clamp. probe-t10d.mjs --all checks tilt + k.
- **The slope/side gates**: slope within 20 deg (circ180) or END keys end <= 35, at least 90% of 78 slope /
  46 side frames (3 and 4 units of budget). **SIDE is NOT invariant to a 180-deg yaw flip when roll != 0**
  (the deck's facing depends on the full mod-360 yaw combined with the roll); slope IS mod-180 invariant.
- **Dense typing rule (implemented in type-t10d.mjs)**: boardYaw/roll/pitch/off keyed at EVERY frame
  [shot.from, min(shot.to, 516)]; boardYaw = piecewise-linear theta_target - rootYaw (theta_target through the
  lifted chain thetas, first key lifted closest to the current board world theta, each leg by the lift closest
  to 0, or to srate*frames inside the SPIN window {S10: 345-360}); roll/pitch/off LINEAR between chain keys
  (clamped outside). **THE LIFT IS THE BUG**: legDelta picks the lift closest to 0, which is an ODD multiple of
  180 whenever the short-way turn was negative, and that flips side (see Next step).
- **Side flips are cheap**: with a small roll, rotating theta past the camera's normal plane flips
  top<->underside - no 180-deg roll flip needed when consecutive keys want different sides.
- **Size slack**: size gate at 94% (limit 90%) - ~15 box failures tolerated; the boardScale-dip removals can
  cost boxes there; VERIFY size/place after typing.
- T15 glitter/groove recipe, T14 glow recipe, fit-t10c notes, tool-gate notes: unchanged from session 48
  (see git history of this file); board Euler order YXZ (yaw vertical / roll length / pitch nose-up);
  boardOff root-local; tracks keyed in FRAMES; every pose channel reset every applyShot; track() is
  monotone-clamped Hermite (no overshoot, 1.5x peak mid-leg, zero tangent at local extremes).
- `node scripts/fit-t10c.mjs` still re-fits boards per key independently; its fitLock notes still apply.

## Gotchas (carry forward every one that still applies)
- **External commits land mid-session**: `git log` at session start; a gate that did not exist at your
  baseline is that gate's task's work, not your regression - but never let a gate that PASSED at baseline fail.
- **`out/` is gitignored** - `git add out/...` fails; commit tracked files only (or `git add -f` if truly
  needed, but prefer not to).
- Start Chrome only through `tools/film.mjs`; NEVER run two film.mjs commands in parallel; never pkill.
  NOTE: `pgrep -f "film.mjs check"` matches the waiting shell's own command line - wait differently.
- The offline fitters (fit-t10c/fit-t10d, probe-t10d) need the no-op document stub for the board canvas
  texture (copied in each).
- **Vector3.invert() is component-wise** - use Matrix4.invert() for camera inverses.
- quickScore (analytic) must agree with contact() (real geometry): endpoints are org +/- 0.6*BEXT*col0;
  BEXT ~0.44. quickScore's box cutoffs are the GATE's limits (centre 32 px = place median, size 0.75-1.33).
- The fitter's grid theta is the board-local yaw on top of rootYaw, but every prefilter quantity is mod-pi
  invariant, so world coverage is complete; refined poses carry world theta = grid th (descend seeds
  boardYaw = th - rootYaw). turnedOP/typing treat the chain th as WORLD theta - consistent, no bug.
- S03's 72->77 roll flip is geometrically forced (f72 has no positive-roll candidate: slope/side filters;
  f77 has no negative-roll: box filters). Benign: typed path crosses roll 0 at ~11 deg/frame.
- Screen-y reasoning about ground position is unreliable when the camera tilts up (S10): unproject (eval).
- A ribbon/line that straddles the camera plane projects as a band: always cut at the camera plane.
- pointCloud pools: `pc.used` live, `pc.n` cap; n > cap silently drops.
- effects read `mod.fx` and the rider tracks; changing a shot's rider pos track moves the groove/spray.
- Point sizes need uScale per frame; `window.__fx.dbg` exposes the pools for eval.
- T14: lit look lives in applyGlow (main.js) + withLabel/haloTexture (props.js) + goggleRimMat/ringMat.
- T10c: board canvas texture needs `tex.flipY = false`; the fit determines boardYaw only mod pi; pitch limit
  +/-0.125 outside jumps; side physics -cos(yaw)*sin(roll)*dz dominates; ground trick NOT idempotent (reset
  rider.root.scale every applyShot); tricks off inside JUMP_FRAMES [[167,184],[346,360],[503,516]].
- Shot tracks are keyed in FRAMES; applyShot converts seconds to frames. Every rider pose channel is reset
  every applyShot; add new ones there or `repeat` fails. applyLight/applyGlow reset every light they touch.
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera,
  +PI/2 faces picture-right; lean + tips toward -x; headTurn + turns the face toward picture-right; arm pitch
  negative swings the arm FORWARD; armL is body-local x -0.17. Arm sides rotate with yaw. No elbow/ankle/knee.
- Changing lean at a key slides the fitted head/body ~0.74*Delta-lean world units; re-centre by hand.
- The fitter's numbers compensate whatever orientation the pose had; fitLock only constrains the offline fitter.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- keys.json box names can be wrong (S09/S10 "bell" at 327/333 are wreath balls; 264/300/345 bell clipped).
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; a decor tree between camera and
  rider hides the rider at far keys (S01); lifting a decor row +y exposes trunk cylinders (keep y <= 0.9).
- Each cut has its OWN camera; camera tracks need not be continuous between shots (S16->S17 must be).
- The S15 banner is clipped full-width at 498/501/522/525; 488-492 is a PAN.
- `node_modules/three` symlink exists for Node-side imports; gitignored.
- film.js: scene renders LINEAR into half-float; bloom bright pass threshold 1.1 knee 0.8; GLSL `half`
  reserved; makeRng() not mulberry32().
- three.js: `visible=false` objects do NOT cast shadows; shade casters with `f` switched off by shadeWindow().
- HEAD (session 25): goggle lens shallow visor in FRONT of the face, opacity ~0.16 + depthWrite false; NO
  strap over the crown; carved T = two dark capsules; eyes thin dashes.
- T11: snowman/bauble carry INNER groups at 0.72/0.83; measure a rendered box with eval before trusting dims.
- T12: bell STANDS SUNK IN A SNOW HEAP (track y 0.30); stocking toe points picture-LEFT; gold crown stays.
- T13: house roof thin brown tiles with snow on the UPPER slope only; banner digits gold MeshStandardMaterial.
- T05b: withLabel sets mesh.material.color to its third argument; golds warm because metalness <= 0.4.
- Stale stills lie; compare panels are HALF the sheet width; size/horizon gates sample ONLY keys.json key
  frames; scaling a group about its own origin does not move its projected box centre.
- The measured boxes, not the project.md size table, decide model scale.
- Montserrat 800 text metrics; the check's 90x160 10x10-cell Lab diff is the only unbiased colour reader;
  `still` only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN (use
  `strip f345 f360 --n 12` for NEIGHBOURING frames - T10d's done-when needs those); PIL means on
  reference/frames vs shots/still compare small regions.
- The edit tool is atomic: one non-matching oldText applies NOTHING. Split big edits; re-read exact text
  first. Multi-line tracks (s15) need block replacement, not line replacement.
- `tools/film.mjs eval "<js>"` runs the js in the page; a bare `const` at top level is a SyntaxError - wrap in
  an IIFE `(() => { ... })()`. The rider's board is `window.__film.objects.board` (NOT `.rider.board`).

## Known problems / blockers
- **T10d (in progress)**: steady PASSES on the replica with the dense chains, but typing them regresses
  side/slope/size (two bugs, see Next step). src/shots reverted to baseline; fitter + tools kept and improved.
- **T14b**: `labels` FAIL - gift 66/72 card #f1ead9 vs #dbc3af; stocking 222/231 cuff #ece4d2 vs #cdb5ac;
  snowman 108/114 scarf too low for the word; beanie 384/392 letters stay brown although info() glows;
  banner2027 513; plus seen: bell letters cut at 291, bell/wreath ribbons turn orange-red when lit, 2027
  digits doubled at 522.
- **T05c**: colour mean 12.3 vs limit 10, worst f134 24.2 - owned by T19/T20/T21 (pose, decor density, framing).
- T15 residuals (accepted): S10 cloud ~half as dense as the original at 357-360; S03/S04 spray a touch
  softer/taller; S02 long rider shadow still missing (T19); S15 522-525 carved rut = T16 geometry groove.
- T14 residual: gift TAG CARD albedo ~225 unlit vs original ~205 - T05c/T14b/T19.
- T10c residuals accepted: S04 board tilt wobble 83-88/97-101 (T19); S02 deck-on read at 32-40; boot SOLE
  PADS read as black rectangles where the deck is seen from above (S07 204/211, S08 all, S12 393-450, S14
  all, S02 36-40) - T19; board BRIGHT pink vs deep crimson - colour; S08 stocking near-black at 219-229;
  S15 497/516 framing - T21; S12 tree mass + hard shade band 424-454 - T19/T21.
- T05b residuals: f258 fir, S01 fir, S02 glow look, pants #efe6d8. T13: f456 house sign partly occluded (T21).
- T10b residuals: S03 f54 root y; S11 361 board floats 0.133; S06 169 board edge-on; stretched legs cover
  boot top.
- T12/T11/T10/T08/T06 residuals accepted: see the session-40 list.
- Seen on sheets: no trail lights/labels/greeting in S17 (T16); S16 526 object row vs groove (T16); S12
  near-foreground beanie at 420; inter-key nose swaps invisible at scale - accepted.

## Next step
1. `git log --oneline | head` FIRST: external commits have landed mid-session several times; expect new
   gates/tasks. Then `node tools/film.mjs check` once (baseline: out/check-t10d-revert.log) so you know the
   starting state. It should show steady/colour/labels failing and everything else passing.
2. **Finish T10d — FIX THE TWO TYPING BUGS FIRST, then re-type.** Do NOT type the dense tracks as-is; they
   regress side/slope/size.
   a. **Bug 1 (side) — the lift flips side.** The typing lifts theta_target by the SHORTEST rotation (legDelta,
      closest to 0), an ODD multiple of 180 whenever the short-way turn was negative. Board side is NOT
      invariant to a 180 yaw flip when roll != 0, and the fitter's contact()/hardside measured side at c.th
      (the [0,180) representative), so its guarantee does not hold at the lifted theta that gets typed. FIX
      OPTIONS (pick one, verify with a side probe before typing): (i) make the lift preserve side - choose the
      per-leg lift so theta_target stays == c.th (mod 360), i.e. prefer even multiples of 180 and only break
      that when continuity demands, then re-check the steady totals (an even-lift leg can turn further, but
      turned() charges 180 as zero so calm legs are unaffected); or (ii) make the fitter side-aware of the
      lift - after the DP fixes the chain and the lifts, re-evaluate each key's side at the LIFTED theta and
      reject/repair candidates whose side is wrong there; or (iii) type boardYaw = c.th - rootYaw with the
      mod-360 representative the fitter used and unwrap ONLY by multiples of 360 (never 180) - accept that a
      few legs then turn the "long way" visually and re-check the steady totals. Whichever: add a side check to
      the offline loop (extend steady-t10d.mjs or a small probe) that compares the typed orientation's side at
      every side-target key against keys.json BEFORE the full check.
   b. **Bug 2 (slope) — contact() slope != rendered slope.** Slope was off by 28-73 deg at chain keys (not
      180-flips). contact() is supposed to match the rendered matrixWorld (it fits the boxes that pass
      place/size). Find why the orientation it fits does not reproduce the rendered slope: likely the world
      orientation composition (Ry(rootYaw) * Euler YXZ(roll, boardYaw, pitch)) or the rootYaw/camera used in
      contact() differs from main.js. Cross-check contact()'s slope/side/box against the rendered values at a
      few chain keys with `tools/film.mjs eval` (read board.matrixWorld, decompose YXZ, project the long axis)
      and reconcile. Do NOT type until contact() and the render agree on slope at chain keys.
   c. Once (a)+(b) are fixed and verified offline, RE-RUN the fitter (`--wl 10 --wroll 0.05 --srate 23
      --priorJ 0.05 --all-lvl --hardside --type out/t10d-typed4.txt`), re-type with scripts/type-t10d.mjs into
      s03/s04/s06/s07/s08/s09/s10/s12/s14/s15, apply the boardScale := riderScale fixes (exact tracks in
      Measured numbers), update the fitLock boardYaw maps in s04/s15 (+ s15 boardPitch 501).
   d. Verify offline: `node scripts/steady-t10d.mjs` (totals within TURN, fast <= 15, odd = 0) AND a side/slope
      probe at the key frames. Then `node scripts/probe-t10d.mjs --all --typed` (S07 f188 tilt risk). Then the
      full `node tools/film.mjs check`: steady must PASS and side/slope/size/place/ground/boots must NOT
      regress from baseline (side 46/46, slope 3/78, size 94%); colour/labels are the pre-existing fails.
   e. Done-when sheets - strips of NEIGHBOURING frames: `strip f51 f77` (S03), `strip f78 f119` (S04),
      `strip f135 f169` (S06), `strip f170 f211` (S07), `strip f317 f360` (S10), `strip f393 f454` (S12),
      `strip f488 f525` (S15) - the board swings like the original's, together with the rider; plus
      `compare --zoom rider` on a couple of shots.
   f. Tick T10d [x], rewrite this handoff, commit, task_complete.
3. Then T14b (labels), T16 (closing map + the S15 522-525 rut), T17 (music), then the reviews T18-T22.