# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T10d ("the board turns calmly", the `steady` gate) is IN PROGRESS, [~]. Session 50 fixed the fitter so ALL TEN
chains are within their TURN limits and added the dense roll/pitch/off typing + a tilt/k probe. NOTHING has been
typed into `src/shots/` yet; the hardside slope/end extension needs a re-run; boardScale fixes, fitLock updates,
the replica, the full check and the done-when strips all remain.

Tooling on disk (all working, all committed):
- `scripts/fit-t10d.mjs` — the orientation-chain fitter. Session 50 additions: `--all-lvl` (merge level 0 AND 1
  candidates for EVERY key — the old ladder only relaxed when a key was EMPTY, which starved S07 f192/f204;
  level 1 uses the gate's own slope 20 / end 35 limits), `--hardside` (drop refined candidates failing the gate's
  own side / slope-20 / end-35 limits when a legal one exists; a key whose whole set fails keeps its best and
  spends one unit of the gate's 10% budget — S08 f222's tall box fits no slope steeper than ~-12), `--priorJ <w>`
  (prior weight inside jump windows, 0.05 chosen), a nearSnow pitch clamp (a jump-window key whose +-1 frame is
  on the snow gets pitch +-0.12 in descend — the ground gate reads tilt = asin(|sin(pitch)*cos(roll)|) <= 7 on
  every 2nd frame; S15 f500 with the old pitch -0.38 would read ~15 deg), merge dedup tightened to
  (th 0.04, roll 0.05, pitch 0.08) with a cap of 34 (a loose 0.15-rad roll window had collapsed the S14 f471
  -0.52 candidate and cost 40 deg), and DENSE typing of boardRoll/boardPitch/boardOff (LINEAR between chain
  keys — track()'s monotone Hermite peaks at 1.5x the leg average mid-leg, which is what pushes per-frame turns
  over 20 between keys; linear keeps every frame at or below the leg's average). boardOff now prints as
  [x,y,z] arrays (the old sparse print was NaN — a latent bug in the run3 typed file, never typed into src).
- **CURRENT BEST FLAGS**: `node scripts/fit-t10d.mjs --wl 10 --wroll 0.05 --srate 24 --priorJ 0.05 --all-lvl
  --hardside --type out/t10d-typed2.txt` (~40 s). Run log `out/t10d-run6.log`, dense tracks
  `out/t10d-typed2.txt` (boardYaw/roll/pitch/off keyed at EVERY frame of each shot, roll/pitch/off linear).
  Chain totals vs limits: S03 83/90, S04 144/300, S06 106/220, S07 202/350, S08 148/180, S09 70/100,
  S10 685/700, S12 257/270, S14 95/100, S15 173/270. NOTE: the hardside slope/end extension landed AFTER
  run6 — the next session must RE-RUN these flags (expect S08 f212 to take its top-side candidate #0
  th 88 roll 0.65 pitch 0.12 slope -23 err 25 instead of the underside th 128; re-check all ten totals after).
- `scripts/steady-t10d.mjs` — offline replica of the `steady` line (turn totals, per-frame turns, fast/odd
  counts). Verified to reproduce the check's numbers EXACTLY at baseline. `node scripts/steady-t10d.mjs [S10]`.
- `scripts/probe-t10d.mjs` — NEW session 50. Poses the rider at any frame from src tracks (or `--typed` from
  out/t10d-typed2.txt) and prints the board's tilt/low/k; `--all` scans every 2nd frame 0..516 and prints
  violations (tilt > 7 on onSnow frames, air-low, k outside (0.3,3]). CAVEAT: its `low` is PRE-trick and
  approximate — the gate measures post-trick (the ground trick puts the lowest point on the snow whenever k is
  in clamp, so low is ~0 there); tilt is trick-invariant, so tilt + the k-clamp are what the probe really
  checks. Baseline spot checks: s08 222 tilt 4 ok, s08 212 tilt 5 ok, s15 500 tilt 6 ok (pre-trick low -0.17,
  k 0.83 in clamp — the gate passes it, baseline ground is 0/242).
- `scripts/dump-t10d.mjs` — board-channel key frames vs keys.json.
- Baseline check (out/check-t10d-base.log, committed; re-run identical as base2): every line PASS except
  `steady` (T10d), `colour` 12.3/24.2 (T05c), `labels` (T14b). ground 0/242, side 0/46, slope 3/78 (the END
  frames 393/498/501), boots 259/259, place p50 1.8/p90 5.4, size 94%.
- Gate budget after the new chains: the three baseline slope fails are FIXED by the new END candidates
  (393 end 13, 498 end 2, 501 end 25 — all <= 35), so the slope line has 3 units of budget; only S08 f222
  (off 26) spends one -> slope passes. Side: S08 f212 (run6) spends one of four -> passes; the extended
  hardside should remove it.

## Last session
Session 50 = T10d continuation. Order: reproduced run3's S07 (398) -> found even the MINIMUM-total chain
through the old candidate set was 390 (the set, not the weights, was the constraint) -> --all-lvl (S07 floor
181) -> --hardside side-only (S07 202-231 with sides clean) -> priorJ/wroll sweeps (picked wroll 0.05, priorJ
0.05) -> S14 regressed 95->136 (loose merge dedup had collapsed a 7-deg roll candidate) -> dedup tightened,
S14 back to 95 -> dense roll/pitch/off + nearSnow clamp (S15 f501 pitch -0.38 -> -0.06) -> all ten within
TURN -> hardside extended to slope/end (NOT re-run yet) -> probe-t10d.mjs built and spot-checked. Context
filled before typing anything. Committed 14755c0 (fitter) + this handoff commit.

## Measured numbers
- keys.json targets for the retyped shots (B=board box, slope, side): S03 51(13,top) 60(21,top) 66(27,top)
  72(31,top) 77(END); S04 78(-8) 84(-5) 90(-5) 102(-12) 108(END) 114(16) 119(5); S06 144(20) 150(END)
  156(-15) 162(-3) 169(22); S07 170(38,underside) 174(44,underside) 180(-9,top) 192(-20) 198(END) 204(17)
  211(12,underside); S08 212(-26) 222(-32) 231(40) 239(21); S09 240(21) 249(11) 258(11) 264(6);
  S10 273(13) 282(END) 291(-12) 300(-7) 309(-10) 321(-12) 327(END) 333(14) 339(3) 348(-23) 354(14) 360(7)
  (345/351/357 board-box only); S12 393(END) 399(-45) 405(-30) 414(-22) 426(-15,top) 444(-16,top) 450(END)
  454(42); S14 464(16) 471(20) 477(31) 483(18) 487(19); S15 488(-22) 492(-7) 498(END) 501(END) 504(9)
  507(1) 510(-1) 513(1) 516(6). EVERY slope/side key has a board box, so the chain constrains them all.
- S07 sides exist ONLY at 170/174 (underside), 180 (top), 211 (underside). Its run6 chain: 170 th166 roll .19
  pitch .52 | 174 th166 roll -.21 | 180 th120 roll -.51 pitch -.20 (leg 75, 12.5/f, err 53.9 — the landing
  box is simply hard, every candidate err ~54) | 192 th100 roll -.33 | 198 th118 roll -.23 | 204 th110
  roll .36 | 211 th120 roll .72. RISK: the 180->192 leg crosses onSnow frames 187-191; at f188 the linear
  pitch -0.147 with roll -0.39 reads tilt ~7.8 -> rounds to 8 > 7. Run `probe --all --typed` after typing;
  if f188 fails, extend the nearSnow clamp to keys whose LEG crosses onSnow frames (clamp pitch at 180 —
  all its candidates are err ~54 anyway, so the fallback pose costs nothing) or nudge the chain.
- S08 f222: level 0 feasible set EMPTY (no orientation fits the tall box [4,768,201,927] at slope -32+-14);
  level 1's best is slope -6 (off 26) err 37.7 — unavoidable, spends 1 of the 3 slope budget units. The old
  baseline pose at 222 passes slope (probe: tilt 4) — if the budget ever matters, the fallback-to-current-pose
  path in the fitter is the way to recover it.
- S15 run6 chain: 488 th118 roll .27 pitch -.09 | 492 th102 roll -.52 | 498 th96 roll -.75 pitch -.10 (END,
  end 2) | 501 th108 roll -.47 pitch -.06 (END, end 25 — the nearSnow clamp) | 504 th118 roll .09 pitch .16
  (in-window, tilt free) | 507/510/513/516 roll ~.43-.54. Typed theta 298 282 276 288 298 298 298 278 280.
  Only 488 has a side target (underside, met).
- Baseline steady (replica == check): totals S03 561, S04 850, S06 762, S07 725, S08 247, S09 420, S10 2345,
  S12 1032, S14 271, S15 928; fast 152 frames (allowance 15); odd length 90 frames (allowance 15).
- Shots whose steady already passes and have no fast frames - DO NOT retype their orientation:
  S01 (3), S02 (63), S05 (31), S11 (86; its boardScale 1.12 is fine, |ln 1.12| = 0.113 < 0.15), S13 (45).
  Retype list: S03, S04, S06, S07, S08, S09, S10, S12, S14, S15.
- Odd-length fixes (boardScale := riderScale so ratio = 1): S01 ADD boardScale 0.85
  (track([[0, 0.85], [31, 0.85]]), riderScale is [[0,0.85],[31,0.85]]); S07 REMOVE the boardScale dip track
  (src/shots/s07.js ~line 76: `boardScale: track([[198, 1], [204, 1.4], [211, 1.4]])` + its 2-line comment);
  S09 ADD boardScale = copy of riderScale (track([[240, 0.75], [249, 0.83], [258, 0.88], [264, 0.97],
  [272, 1]])); S12 REPLACE the boardScale dip ([[438,1],[444,0.7],[450,0.55],[451,1],[454,1]]) with a copy of
  riderScale ([[393,1],[420,1],[426,0.8],[438,1],[444,0.69],[450,0.7],[454,0.7]]); S13 ADD boardScale 0.75
  (track([[455, 0.75]]), riderScale is [[455,0.75]]); S14 ADD boardScale = copy of riderScale
  ([[464,1],[471,0.92],[477,0.92],[483,1],[487,1]]); S15 REMOVE the boardScale dip block (~line 104,
  multi-line: 0.55@498, 0.74@501, 0.58@513 + 1s) + its comment. S10 has neither channel (ratio already 1).
  main.js: board.scale = boardScale, body.scale = riderScale, so the gate's ratio = boardScale/riderScale.
- The fitter sets boardScale = riderScale internally when fitting, so the box fits already account for the
  odd-length fix.
- fitLock updates needed after typing (offline-fitter consistency only, the page never reads them):
  s04 fitLock O map boardYaw at 78/84/90 (currently 3.73/2.61/2.72) -> the new dense values (run5 measured
  -0.009/0.041/0.091; RE-EXTRACT from the final typed file); s15 fitLock boardYaw map at
  488/492/498/501/504/507/510/513/516/525 (currently 5.26/4.46/-0.61/...) -> new dense values (525 clamps
  to the 516 value); s15 fitLock boardPitch {501: 0.4} -> the new chain value (run6: -0.06; re-extract).
  s02/s04/s15 fitLocks otherwise stay; s03's fitLock is a root-yaw lock (yaw at f54), untouched.

## Rubric scores
Not reviewed (T10d is a motion task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The steady gate** (tools/film.mjs): TURNS reads board+body matrixWorld columns for f = 0..516; turned(a,b)
  = acos(clamp((max(x+y+z, y-x-z)-1)/2)) - a 180-deg turn about the board's OWN upright counts as ZERO.
  Failures: any shot total over TURN{S01 90, S02 90, S03 90, S04 300, S05 90, S06 220, S07 350, S08 180,
  S09 100, S10 700, S11 90, S12 270, S13 90, S14 100, S15 270}, or > 15 frames over 20 deg/frame (45 in
  346-360), or > 15 frames with |ln(ratio/median)| > 0.15. steady-t10d.mjs replicates all of it offline.
- **The ground gate**: samples every 2nd frame; onSnow(f) = f < 501 && not in a jump window (windows +-2:
  [[167,184],[346,360],[503,516]]); needs low within [-0.1, +0.02] and tilt <= 7 (tilt = asin(|sin(pitch)*
  cos(roll)|) for the long-axis endpoints — EXACT, theta does not enter; the ground trick cannot change it);
  inAir frames (a+4..b-3) need low >= 0.05. The trick (k = H/(H-h), clamped (0.3,3]) puts low ~0 whenever in
  clamp — k out of clamp is the only way low fails. probe-t10d.mjs --all checks tilt + k.
- **The slope/side gates**: slope within 20 deg (circ180) or END keys end <= 35, at least 90% of 78 slope /
  46 side frames (3 and 4 units of budget). The fitter's hardside now enforces exactly these per candidate.
- **Dense typing rule (implemented)**: boardYaw/roll/pitch/off keyed at EVERY frame [shot.from, min(shot.to,
  516)]; boardYaw = piecewise-linear theta_target - rootYaw (theta_target through the lifted chain thetas,
  first key lifted closest to the current board world theta, each leg by the lift closest to 0, or to
  srate*frames inside the SPIN window {S10: 345-360}); roll/pitch/off LINEAR between chain keys (clamped
  outside). theta(f) at integer frames equals the calm target exactly; the root yaw's S-curves cancel by
  construction; linear roll/pitch keep per-frame turns at or below the leg average (max leg ~12.5 deg/frame
  outside the spin, spin legs ~32 < 45).
- **Side flips are cheap**: with a small roll, rotating theta past the camera's normal plane flips
  top<->underside - no 180-deg roll flip needed when consecutive keys want different sides.
- **Size slack**: size gate at 94% (limit 90%) - ~15 box failures tolerated; the boardScale-dip removals
  (S07 204/211 read small at scale 1; S15 498/501/513 were too wide) can cost boxes there; the END-on
  reorientation at 498/501 should narrow those boxes. VERIFY size/place after typing.
- T15 glitter/groove recipe, T14 glow recipe, fit-t10c notes, tool-gate notes: unchanged from session 48
  (see git history of this file); board Euler order YXZ (yaw vertical / roll length / pitch nose-up);
  boardOff root-local; tracks keyed in FRAMES; every pose channel reset every applyShot; track() is
  monotone-clamped Hermite (no overshoot, 1.5x peak mid-leg, zero tangent at local extremes).
- `node scripts/fit-t10c.mjs` still re-fits boards per key independently; its fitLock notes still apply.

## Gotchas (carry forward every one that still applies)
- **External commits land mid-session**: `git log` at session start; a gate that did not exist at your
  baseline is that gate's task's work, not your regression - but never let a gate that PASSED at baseline fail.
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

## Known problems / blockers
- **T10d (in progress)**: everything up to the re-run is done; see Next step. The S07 f188 tilt risk and the
  S08 f222 slope-budget spend are the two known gate-adjacent residuals (both pass or are fixable per the
  Measured section).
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
1. `git log --oneline | head` FIRST: external commits have landed mid-session three times; expect new
   gates/tasks. Then `node tools/film.mjs check` once (baseline: out/check-t10d-base.log) so you know the
   starting state.
2. **Finish T10d**:
   a. RE-RUN the fitter with the extended hardside: `node scripts/fit-t10d.mjs --wl 10 --wroll 0.05 --srate 24
      --priorJ 0.05 --all-lvl --hardside --type out/t10d-typed2.txt > out/t10d-run7.log 2>&1`. Review: all ten
      chain totals within TURN with margin; S08 f212 now top-side (candidate th 88 roll 0.65 pitch 0.12);
      slope/side/end per key from the log (the run prints slope/side/end/tilt/low per chain key). If a total
      jumped, sweep --wroll 0.05/0.1 or --wl 8/12 for that shot alone.
   b. Type into src/shots (s03 s04 s06 s07 s08 s09 s10 s12 s14 s15): replace the boardYaw/boardRoll/
      boardPitch/boardOff tracks with the DENSE lines from out/t10d-typed2.txt (s15's old tracks are
      multi-line - replace the whole block; s09's boardOff sits ABOVE its boardYaw; s08/s12 have comments
      between). Delete old waypoints/re-signs that only served the old angles. Keep every other channel
      (pos/yaw/lean/arms/...). Add a one-line comment per shot: T10d dense calm chain, fit-t10d flags.
   c. Apply the boardScale := riderScale fixes (exact tracks in Measured numbers) to s01/s07/s09/s12/s13/
      s14/s15.
   d. Update the fitLock boardYaw maps in s04/s15 (+ s15 boardPitch 501) to the new typed values (list in
      Measured numbers; re-extract from the final typed file).
   e. Verify offline: `node scripts/steady-t10d.mjs` - totals within TURN, fast <= 15, odd = 0. Then
      `node scripts/probe-t10d.mjs --all --typed` - fix any tilt > 7 / k-out-of-clamp (S07 f188 is the
      known risk; see Measured for the fix). Densify nothing further - roll/pitch/off are already dense.
   f. Full `node tools/film.mjs check`: steady must PASS; place/size/ground/side/slope/boots/glow/texts/
      player must not regress (colour 12.3/24.2 and labels are the pre-existing fails); slope should improve
      to 1/78 (S08 f222) and side to 0-1/46.
   g. Done-when sheets - strips of NEIGHBOURING frames: `strip f51 f77` (S03), `strip f78 f119` (S04),
      `strip f135 f169` (S06), `strip f170 f211` (S07), `strip f317 f360` (S10), `strip f393 f454` (S12),
      `strip f488 f525` (S15) - look at them: the board swings like the original's, together with the rider;
      plus `compare --zoom rider` on a couple of shots for place/size sanity.
   h. Tick T10d [x], rewrite this handoff, commit, task_complete.
3. Then T14b (labels), T16 (closing map + the S15 522-525 rut), T17 (music), then the reviews T18-T22.