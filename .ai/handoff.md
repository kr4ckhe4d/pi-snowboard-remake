# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T10d ("the board turns calmly", the `steady` gate) is IN PROGRESS, [~]. Session 49 finished the fitter tooling and
got 9 of the 10 chains within their TURN limits. NOTHING has been typed into `src/shots/` yet; the boardScale
fixes, the replica verification, the full check and the done-when strips all remain.

Tooling on disk (all working):
- `scripts/steady-t10d.mjs` — offline replica of the `steady` line (turn totals, per-frame turns, fast/odd
  counts). Verified to reproduce the check's numbers EXACTLY at baseline. `node scripts/steady-t10d.mjs [S10]`.
- `scripts/fit-t10d.mjs` (v2 this session) — the orientation-chain fitter. Now has: a 3-level prefilter
  relaxation ladder (LV[]: f426's far camera left an EMPTY feasible set at level 0; level 1/2 loosen
  slope/height/box limits, and a last resort refines the currently typed pose so the chain never crashes),
  diversity buckets by 30-deg theta sector AND roll sign (theta buckets alone dropped every negative roll at
  END keys - the old f77 flip), `--dbg [f]` printing every refined candidate plus a rejection-reason histogram
  of the raw grid, a roll-continuity term (WROLL) and a total term (WL) in the DP leg cost, a rate-target cost
  for the S10 spin legs (a 180-deg flip about the board's upright is NO turn to the gate, so a plain
  (angle/frames)^2 cost hides the spin; spin legs cost 3*(rate-srate)^2 and the typed lift takes the lift
  closest to srate*frames), and dense typing: boardYaw keyed at EVERY frame of the shot with value =
  piecewise-linear theta_target - rootYaw, so theta(f) equals the calm chain target exactly at every integer
  frame; boardRoll/boardPitch/boardOff stay at the chain keys. Flags: --wq --wl --wroll --srate --type --dbg.
- `scripts/dump-t10d.mjs` — board-channel key frames vs keys.json.
- BEST WEIGHTS: `--wl 10 --wroll 0.1 --srate 24`. Run log `out/t10d-run3.log`, typed tracks
  `out/t10d-typed.txt` (dense boardYaw + sparse roll/pitch/off per shot). Chain totals vs limits there:
  S03 80/90, S04 196/300, S06 143/220, **S07 398/350 FAIL**, S08 164/180, S09 74/100, S10 677/700,
  S12 256/270, S14 95/100, S15 187/270. (Earlier weight sweeps: wl 6/16 or wroll 0.4 made S07 worse;
  srate 26 made S10 732 > 700.)
- Baseline check run twice this session (out/check-t10d-base.log = committed, out/check-t10d-base2.log =
  re-run, PASS/FAIL lines identical): every line PASS except `steady` (T10d), `colour` 12.3/24.2 (T05c),
  `labels` (T14b). `slope` PASSES at baseline (3 of 78 off, allowance 7: END frames 393/498/501 - fixing
  them via the chain's END candidates is a bonus).

## Last session
Session 49 = T10d continuation. Order: handoff -> baseline re-check (identical) -> fitter upgrades
(relaxation ladder after S12 f426 crashed with 0 candidates; roll-sign buckets; --dbg) -> found f77's negative
roll is geometrically infeasible (box) while f72's positive roll is infeasible (slope/side), so the S03
72->77 roll flip is FORCED and benign (typed path crosses roll 0 at ~11 deg/frame; chain total 80 <= 90) ->
S10 spin fixed by the rate-target leg cost (typed theta now ramps 0->88->174->262->340->420 over 345->360,
24-34 deg/frame, monotonic) -> weight sweep -> 9/10 within limits, S07 left. Committed e13b409. Context filled
before typing anything.

## Measured numbers
- keys.json targets for the retyped shots (B=board box, slope, side): S03 51(13,top) 60(21,top) 66(27,top)
  72(31,top) 77(END); S04 78(-8) 84(-5) 90(-5) 102(-12) 108(END) 114(16) 119(5); S06 144(20) 150(END)
  156(-15) 162(-3) 169(22); S07 170(38,underside) 174(44,underside) 180(-9,top) 192(-20) 198(END) 204(17)
  211(12,underside); S08 212(-26) 222(-32) 231(40) 239(21); S09 240(21) 249(11) 258(11) 264(6);
  S10 273(13) 282(END) 291(-12) 300(-7) 309(-10) 321(-12) 327(END) 333(14) 339(3) 348(-23) 354(14) 360(7)
  (345/351/357 board-box only); S12 393(END) 399(-45) 405(-30) 414(-22) 426(-15,top) 444(-16,top) 450(END)
  454(42); S14 464(16) 471(20) 477(31) 483(18) 487(19); S15 488(-22) 492(-7) 498(END) 501(END) 504(9)
  507(1) 510(-1) 513(1) 516(6). EVERY slope/side key has a board box, so the chain constrains them all.
- S07 sides exist ONLY at 170/174 (underside), 180 (top), 211 (underside); 192/198/204 have NO side. Its
  chain legs are 32/51/113/62/96/83: the 113 (180->192) and 96 (198->204) are NOT side-forced and should be
  calmable; err at 180/192 is high (55/50) with roll running to +1.06 at 180 - the fit struggles there
  (free pitch in the jump window, box fit at the landing). The 174->180 underside->top flip is natural via
  pitch (nose-up in air -> flat on landing), not theta.
- Baseline steady (replica == check): totals S03 561, S04 850, S06 762, S07 725, S08 247, S09 420, S10 2345,
  S12 1032, S14 271, S15 928; fast 152 frames (allowance 15); odd length 90 frames (allowance 15):
  S01 x1.18 32f, S07 x1.40 12f, S09 x1.33 16f, S12 x1.43 15f, S13 x1.33 9f, S15 x0.55 6f; median ratio 1.000.
- Shots whose steady already passes and have no fast frames - DO NOT retype their orientation:
  S01 (3), S02 (63), S05 (31), S11 (86; its boardScale 1.12 is fine, |ln 1.12| = 0.113 < 0.15), S13 (45).
  Retype list: S03, S04, S06, S07, S08, S09, S10, S12, S14, S15.
- Odd-length fixes (boardScale := riderScale so ratio = 1): S01 ADD boardScale 0.85 (riderScale 0.85 track);
  S07 REMOVE the boardScale dip track (src/shots/s07.js ~line 76, [[198,1],[204,1.4],[211,1.4]]);
  S09 ADD boardScale = copy of the riderScale track ([[240,0.75],[249,0.83],[258,0.88],[264,0.97],[272,1]]);
  S12 REPLACE the boardScale dip ([[438,1],[444,0.7],[450,0.55],[451,1],[454,1]]) with a copy of riderScale
  ([[393,1],[420,1],[426,0.8],[438,1],[444,0.69],[450,0.7],[454,0.7]]); S13 ADD boardScale 0.75 (single-key
  riderScale [[455,0.75]]); S14 ADD boardScale = copy of riderScale ([[464,1],[471,0.92],[477,0.92],[483,1],
  [487,1]]); S15 REMOVE the boardScale dip track (~line 104: 0.55@498, 0.74@501, 0.58@513 + 1s). S10 has
  neither channel (ratio already 1).
- Root-yaw-only step totals (board must NOT simply follow root in S06/S07/S12): S03 23, S04 83, S06 260,
  S07 307, S08 23, S09 46, S10 589, S12 294, S14 40, S15 101. Root frames over 12 deg/frame (dense keys
  needed - now handled by the fitter's dense typing): S06 152-155/159-160/165-169; S07 179/194-203;
  S10 336-337 + spin 346-360; S12 408-412; S15 496-498.
- The fitter sets boardScale = riderScale internally when fitting, so the box fits already account for the
  odd-length fix.

## Rubric scores
Not reviewed (T10d is a motion task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The steady gate** (tools/film.mjs lines ~201-204, ~317-322): TURNS reads board+body matrixWorld columns
  for f = 0..516; turned(a,b) = acos(clamp((max(x+y+z, y-x-z)-1)/2)) - a 180-deg turn about the board's OWN
  upright counts as ZERO, a roll/pitch flip counts as 180. Failures: any shot total over TURN{S01 90, S02 90,
  S03 90, S04 300, S05 90, S06 220, S07 350, S08 180, S09 100, S10 700, S11 90, S12 270, S13 90, S14 100,
  S15 270}, or > 15 frames over 20 deg/frame (45 in 346-360), or > 15 frames with |ln(ratio/median)| > 0.15.
  steady-t10d.mjs replicates all of it offline - iterate with it, run the real check only at the end.
- **Dense typing rule (implemented)**: boardYaw keyed at EVERY frame [shot.from, min(shot.to, 516)] with
  theta_target - rootYaw; theta_target = piecewise-linear through the lifted chain thetas (first key lifted
  closest to the current board world theta, each leg by the lift closest to 0, or to srate*frames inside the
  SPIN window {S10: 345-360}). theta(f) at integer frames is then EXACTLY the calm target; the root yaw's
  S-curves cancel by construction. Frames outside the dense range clamp (track clamps) - board follows root.
- **Side flips are cheap**: with a small roll, rotating theta past the camera's normal plane flips
  top<->underside - no 180-deg roll flip needed when consecutive keys want different sides.
- **Ground/height**: ground trick auto-puts the lowest point on the snow (k = H/(H-h), clamped (0.3,3]);
  offline |h| <= 0.35 outside jumps (L1 0.5, L2 0.8), h >= 0.05 in air (f in [a+4, b-3]); jump-edge frames
  [a,a+3]/[b-2,b] unmeasured - free. Pitch limit +/-0.12 outside jumps (in-jump +/-2.6).
- **Size slack**: size gate at 94% (limit 90%) - ~15 box failures tolerated; the boardScale-dip removals
  (S07 204/211 read small at scale 1; S15 498/501/513 were too wide) can cost boxes there; the END-on
  reorientation at 498/501 should narrow those boxes. VERIFY size/place after typing.
- T15 glitter/groove recipe, T14 glow recipe, fit-t10c notes, tool-gate notes: unchanged from session 48
  (see git history of this file); board Euler order YXZ (yaw vertical / roll length / pitch nose-up);
  boardOff root-local; tracks keyed in FRAMES; every pose channel reset every applyShot.
- `node scripts/fit-t10c.mjs` still re-fits boards per key independently; its fitLock notes still apply.

## Gotchas (carry forward every one that still applies)
- **External commits land mid-session**: `git log` at session start; a gate that did not exist at your
  baseline is that gate's task's work, not your regression - but never let a gate that PASSED at baseline fail.
- Start Chrome only through `tools/film.mjs`; NEVER run two film.mjs commands in parallel; never pkill.
  NOTE: `pgrep -f "film.mjs check"` matches the waiting shell's own command line - wait differently.
- The offline fitters (fit-t10c/fit-t10d) need the no-op document stub for the board canvas texture (copied in).
- **Vector3.invert() is component-wise** - use Matrix4.invert() for camera inverses.
- quickScore (analytic) must agree with contact() (real geometry): endpoints are org +/- 0.6*BEXT*col0;
  BEXT ~0.44. quickScore's box cutoffs are now the GATE's limits (centre 32 px = place median, size 0.75-1.33)
  - they used to be tighter (24 px) and that is what killed S03 f77's negative rolls.
- Board world (no trick) = T(pos) Ry(rootYaw) S(RIDER_BASE) T(boardOff) R(YXZ) S(riderScale); RIDER_BASE ~1.15.
- The root yaw track's S-curves (zero tangents at extremes) are the main source of fast board frames in the
  jumps; dense boardYaw keys cancel them exactly - measure with steady-t10d.mjs, not by eye.
- The edit tool is atomic: one non-matching oldText applies NOTHING. Split big edits; re-read exact text first.
- S03's 72->77 roll flip is geometrically forced (f72 has no positive-roll candidate: slope/side filters;
  f77 has no negative-roll: box filters). Benign: typed path crosses roll 0 at ~11 deg/frame, total 80 <= 90.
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

## Known problems / blockers
- **T10d (in progress)**: S07 chain 398 > 350 (see Last session / Measured for the analysis and the untried
  ideas: zero the prior at inJumpWin keys, let 174's underside come from pitch, check what the T10c typed
  pose's err is at 180/192 as a floor). Then typing + boardScale + replica + check + strips.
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
1. `git log --oneline | head` FIRST: external commits have landed mid-session twice; expect new gates/tasks.
2. **Finish T10d**:
   a. Fix the S07 chain to <= ~300 (limit 350). Untried ideas: set priorW 0 (or 0.05) for inJumpWin keys so
      the old T10c pose stops dragging the landing fit; compare err at 180/192 against the err of the
      CURRENTLY typed pose (a floor: if the current pose's err is similar, the box at those keys is simply
      clipped/hard and the chain must live with it - then cut the total elsewhere, e.g. the 198->204->211
      legs where 204/211 sides are underside/top with no side at 204); try --wroll 0.05 and --wl 20 for S07
      alone; last resort, fit S07 by hand from the T10c typed values plus a monotonic half-turn 186-207.
   b. Re-run `node scripts/fit-t10d.mjs --wl 10 --wroll 0.1 --srate 24 --type out/t10d-typed.txt` for all ten
      shots; review chains: totals within TURN with margin, legs <= ~12 deg/frame (spin <= ~30), slope/side/
      end match at every key (the log prints them per key).
   c. Type into src/shots/sXX.js (s03 s04 s06 s07 s08 s09 s10 s12 s14 s15): replace the boardYaw track with
      the DENSE track from out/t10d-typed.txt; replace boardRoll/boardPitch/boardOff with the chain-key
      tracks; delete old waypoints/re-signs that only served the old angles (S02 35/44 stay - S02 is not
      retyped; s11 untouched). Keep every other channel (pos/yaw/lean/arms/...).
   d. Apply the boardScale := riderScale fixes (list in Measured numbers) to s01/s07/s09/s12/s13/s14/s15.
   e. Update the fitLock boardYaw maps in s04/s15 to the new typed values at their locked frames (offline
      fitter consistency only; s02's fitLock stays).
   f. Verify offline: `node scripts/steady-t10d.mjs` - totals within TURN, fast <= 15, odd = 0. If fast frames
      remain from the sparse boardRoll/boardPitch Hermite between chain keys, densify roll/pitch too (linear
      interpolation of the chain values at every frame - add to the fitter's typing if so).
   g. Full `node tools/film.mjs check`: steady must PASS; place/size/ground/side/slope/boots/glow/texts/
      player must not regress (colour 12.3/24.2 and labels are the pre-existing fails); slope should improve
      to 0/78 (the three END frames get their END candidates).
   h. Done-when sheets - strips of NEIGHBOURING frames: `strip f51 f77` (S03), `strip f78 f119` (S04),
      `strip f135 f169` (S06), `strip f170 f211` (S07), `strip f317 f360` (S10), `strip f393 f454` (S12),
      `strip f488 f525` (S15) - look at them: the board swings like the original's, together with the rider;
      plus `compare --zoom rider` on a couple of shots for place/size sanity.
   i. Tick T10d [x], rewrite this handoff, commit, task_complete.
3. Then T14b (labels), T16 (closing map + the S15 522-525 rut), T17 (music), then the reviews T18-T22.