# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15 (snow effects) is DONE [x]. This session (48) started **T10d "The board turns calmly"** (`steady` gate) and built
its tooling, but has NOT typed anything into the shots yet. Three new scripts exist and work:
- `scripts/steady-t10d.mjs` — offline replica of the `steady` line: recomputes the board's world orientation per
  frame from the shot tracks (Ry(rootYaw) * Euler YXZ(roll, yaw, pitch)) and the length ratio = boardScale/riderScale
  (the root scale, incl. the ground trick's k, cancels). It reproduces the check's numbers EXACTLY (verified).
  Usage: `node scripts/steady-t10d.mjs` (summary) / `... S10` (frame-by-frame yaw + turn + ratio).
- `scripts/fit-t10d.mjs` — the orientation-chain fitter (task's method): per key frame with a board box, enumerates
  (theta mod 180, roll, pitch, boardOff) candidates, pre-filters them analytically (slope/side/end/tilt/height/box
  proxy from the oriented bbox), refines the best ~12 per key against the REAL geometry (fit-t10c's descent +
  endOn term), then dynamic-programs the calmest chain per shot (cost = wq*(turned/frames)^2 + wl*turned; wq=1, wl=2
  defaults; --wq/--wl flags). `--type out/file.txt` prints the track strings. Board scale is set to riderScale in it.
  Ran on S03 only: chain is calm (legs <= 15 deg/frame) but total 101 > limit 90 because of a needless roll flip
  (-0.64 -> +0.64, a 73 deg leg) at the END key f77 — see Next step.
- `scripts/dump-t10d.mjs` — prints each shot's board-channel key frames vs keys.json.
Baseline check (out/check-t10d-base.log, session start): every line PASS except `steady` (T10d, this task),
`colour` 12.3/24.2 (T05c) and `labels` (T14b). NOTE: `slope` PASSES at baseline (3 of 78 off, allowance 7) — the
three END frames 393/498/501 are inside the allowance; fixing them is a bonus, not required.

## Last session
Session 48 = T10d start. Order: handoff -> baseline check -> read the steady gate in tools/film.mjs (TURNS/turned/
TURN/LIMIT, lines 201-204, 317-322) -> built steady-t10d.mjs and verified it against the check numbers -> measured
the root-yaw-only turn profile per shot and per frame -> mapped keys.json targets (box/slope/side per key) -> wrote
fit-t10d.mjs (two matrix bugs fixed: missing root translation + Vector3.invert() is component-wise) -> ran it on S03
(chain calm, total 101 > 90, roll flip at f77 to fix). Committed twice (63f8ccc replica, 6ec4d51 fitter). Context
filled before the full run / typing.

## Measured numbers
- Baseline steady (replica == check): totals S03 561, S04 850, S06 762, S07 725, S08 247, S09 420, S10 2345,
  S12 1032, S14 271, S15 928 (limits 90/300/220/350/180/100/700/270/100/270); fast 152 frames (allowance 15;
  worst S10 96 at 359, S15 88 at 503, S12 70 at 395); odd length 90 frames (allowance 15): S01 x1.18 32f,
  S07 x1.40 12f, S09 x1.33 16f, S12 x1.43 15f, S13 x1.33 9f, S15 x0.55 6f; median ratio 1.000.
- Shots whose steady totals ALREADY pass and have no fast frames — DO NOT retype their orientation:
  S01 (3 deg), S02 (63), S05 (31), S11 (86), S13 (45). S11's boardScale 1.12 is fine (|ln 1.12| = 0.113 < 0.15).
  Shots to retype: S03, S04, S06, S07, S08, S09, S10, S12, S14, S15.
- Root-yaw-only step totals per shot (sum |dyaw|/frame, no mod-180): S03 23, S04 83, S05 17, S06 260, S07 307,
  S08 23, S09 46, S10 589, S11 40, S12 294, S13 6, S14 40, S15 101. So the board must NOT simply follow the root
  yaw in S06/S07/S12 (their root totals exceed or near the board limits) — boardYaw has to cancel part of it.
- Root-yaw frames over 12 deg/frame (where boardYaw needs DENSE keys to cancel the S-curves): S06 152-155,
  159-160, 165-169; S07 179, 194-203; S10 336-337 and the whole spin 346-360 (f347 54 deg/f, f348 46 — over the
  45 spin limit even for the root alone!); S12 408-412; S15 496-498 (23/38/29 deg/f, NOT a spin window).
- keys.json targets (B=box, n/s=numeric/string slope, T/U=side): every slope/side key also has a board box.
  END ("points at the camera") keys: S03 77, S04 108, S06 150, S07 198, S10 282+327, S12 393+450, S15 498+501.
  Board-box-only keys (no slope/side): S10 315 (side top), S10 345/351/357, S11 361 (side top).
- Odd-length fixes (boardScale := riderScale): S01 ADD boardScale 0.85; S09 ADD = riderScale track (0.75-1);
  S13 ADD 0.75; S14 ADD = riderScale (0.92 dip); S07 REMOVE the 1.4 dip track; S12 REPLACE the dips with the
  riderScale track (0.69@444, 0.7@450-454); S15 REMOVE the dip track (0.55@498, 0.74@501, 0.58@513).
- S03 fitter run: f51 th106 roll-0.71 / f60 th106 roll-0.46 / f66 th102 roll-0.53 / f72 th102 roll-0.64 /
  f77 th90 roll+0.64 (the flip) — legs 0/14/6/7/74 deg, total 101. quickScore agrees with contact() (refined
  slopes 14/21/27/30, END end=2) — the analytic prefilter is trustworthy.

## Rubric scores
Not reviewed (T10d is a motion task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The steady gate** (tools/film.mjs lines 201-204, 317-322): TURNS reads the board matrixWorld columns
  (normalized) + |board col0|/|body col0| for f = 0..516; turned(a,b) = acos(clamp((max(x+y+z, y-x-z)-1)/2)) on the
  column dots — a 180 deg turn about the board's OWN upright axis counts as ZERO (both ends alike), a roll/pitch
  flip counts as 180. Failures: any shot total over TURN{...}, or > 15 frames over 20 deg/frame (45 in 346-360),
  or > 15 frames with |ln(ratio/median)| > 0.15. steady-t10d.mjs replicates all of it offline — iterate with it,
  run the real check only at the end.
- **T10d chain method (task text)**: list ALL (yaw 0-175, roll -60..60) pairs at pitch 0 fitting slope/side/box per
  key; DP the calmest chain per shot (cost (angle/frames)^2; half turn about the upright = no turn); type yaw so it
  runs on without pi jumps; remove waypoints/re-signs that only served the old angles. fit-t10d.mjs implements this
  with theta mod 180 (turned() is lift-invariant, so lifts don't matter for the DP; choose them at typing time to
  keep boardYaw = theta - rootYaw continuous between keys).
- **Dense-key rule for typing**: add boardYaw keys at EVERY frame where |rootYaw(f) - rootYaw(f-1)| > ~5 deg AND
  every frame of the three jump windows (167-184, 346-360, 503-516); value = theta_target(f) - rootYaw(f), with
  theta_target = unwrapped LINEAR interpolation of the chain thetas (linear = constant spin rate; the spin 346-360
  must be one monotonic ~360 deg turn at <= 30 deg/frame). Then theta(f) = rootYaw(f) + boardYaw(f) equals the calm
  target EXACTLY at every typed frame. track() is Hermite with clamped tangents: zero tangents at local extremes
  concentrate the rate 1.5x above the mean — that is why the root yaw alone hits 54 deg/f at S10 f347 and a linear
  theta cannot cancel it without dense keys.
- **Side flips are cheap**: with a small roll, rotating theta past the camera's normal plane flips top<->underside
  (the dot up*(cam-org) changes sign) — no 180 deg roll flip needed when consecutive keys want different sides.
- **Ground/height**: the ground trick auto-puts the lowest point on the snow (k = H/(H-h), clamped to (0.3, 3]);
  offline constrain |h| <= 0.35 (bbox-corner proxy) outside jumps, h >= 0.05 in air (f in [a+4, b-3]); jump-edge
  frames [a, a+3] and [b-2, b] are unmeasured — free. Pitch limit outside jumps +/-0.12 (tilt rounds to 7).
- **Size slack**: size gate at 94% (limit 90%) — ~15 more box failures tolerated, but the boardScale-dip removals
  (S07 204/211 read small at scale 1; S15 498/501/513 were too wide) can cost boxes there; the END-on reorientation
  at 498/501 should narrow those boxes naturally. VERIFY size/place after typing.
- T15 glitter/groove recipe, T14 glow recipe, fit-t10c notes, tool-gate notes: unchanged from the session-47
  handoff (see git history of this file); the board Euler order is YXZ (yaw about vertical / roll about length /
  pitch nose-up); boardOff is root-local; tracks keyed in FRAMES; every pose channel reset every applyShot.
- `node scripts/fit-t10c.mjs` still re-fits boards per key independently (25 s); its fitLock notes still apply.

## Gotchas (carry forward every one that still applies)
- **External commits land mid-session**: `git log` at session start; a gate that did not exist at your baseline is
  that gate's task's work, not your regression — but never let a gate that PASSED at baseline fail.
- Start Chrome only through `tools/film.mjs`; NEVER run two film.mjs commands in parallel; never pkill.
- The offline fitters (fit-t10c/fit-t10d) need the no-op document stub for the board canvas texture (copied in).
- **Vector3.invert() is component-wise** — use Matrix4.invert() for camera inverses (bit me once in quickScore).
- quickScore (analytic) must agree with contact() (real geometry): endpoints are org +/- 0.6*BEXT*col0 (col0 =
  board local x image, length BASE*riderScale); BEXT = max board-space |x|,|z| extent (~0.44); the tool's hl = BEXT.
- Board world (no trick) = T(pos) Ry(rootYaw) S(RIDER_BASE) T(boardOff) R(YXZ) S(riderScale); RIDER_BASE ~1.15.
- The root yaw track's S-curves (zero tangents at extremes) are the main source of fast board frames in the jumps;
  dense boardYaw keys cancel them exactly — measure with steady-t10d.mjs, not by eye.
- Screen-y reasoning about ground position is unreliable when the camera tilts up (S10): unproject (eval) instead.
- A ribbon/line that straddles the camera plane projects as a band: always cut at the camera plane (groove does).
- pointCloud pools: `pc.used` live, `pc.n` cap; n > cap silently drops.
- effects read `mod.fx` and the rider tracks; changing a shot's rider pos track moves the groove/spray with it.
- Point sizes need uScale per frame; `window.__fx.dbg` exposes the pools for eval.
- T14: lit look lives in applyGlow (main.js) + withLabel/haloTexture (props.js) + goggleRimMat/ringMat (capybara.js).
- T10c: board canvas texture needs `tex.flipY = false`; the fit determines boardYaw only mod pi; pitch limit
  +/-0.125 outside jumps; side physics -cos(yaw)*sin(roll)*dz dominates; ground trick NOT idempotent (reset
  rider.root.scale every applyShot); tricks off inside JUMP_FRAMES [[167,184],[346,360],[503,516]].
- Shot tracks are keyed in FRAMES; applyShot converts seconds to frames. Every rider pose channel is reset every
  applyShot; add new ones there or `repeat` fails. applyLight/applyGlow reset every light they touch.
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera, +PI/2 faces
  picture-right; lean + tips toward -x; headTurn + turns the face toward picture-right; arm pitch negative swings
  the arm FORWARD; armL is body-local x -0.17. Arm sides rotate with yaw. The rig has NO elbow/ankle/knee.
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
- HEAD (session 25): goggle lens shallow visor in FRONT of the face, opacity ~0.16 + depthWrite false; NO strap
  over the crown; carved T = two dark capsules; eyes thin dashes.
- T11: snowman/bauble carry INNER groups at 0.72/0.83; measure a rendered box with eval before trusting file dims.
- T12: bell STANDS SUNK IN A SNOW HEAP (track y 0.30); stocking toe points picture-LEFT; gold crown stays.
- T13: house roof thin brown tiles with snow on the UPPER slope only; banner digits gold MeshStandardMaterial.
- T05b: withLabel sets mesh.material.color to its third argument; golds warm because metalness <= 0.4.
- Stale stills lie; compare panels are HALF the sheet width; size/horizon gates sample ONLY keys.json key frames;
  scaling a group about its own origin does not move its projected box centre.
- The measured boxes, not the project.md size table, decide model scale.
- Montserrat 800 text metrics; the check's 90x160 10x10-cell Lab diff is the only unbiased colour reader; `still`
  only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN (use `strip f345 f360 --n 12`
  for NEIGHBOURING frames — T10d's done-when needs those); PIL means on reference/frames vs shots/still compare
  small regions.

## Known problems / blockers
- **T10d (in progress)**: fitter runs; S03 chain total 101 > 90 (roll flip at f77 — investigate why no
  negative-roll candidate survived the f77 filter: only 23 raw candidates passed the END<=25 filter there; maybe
  relax the box filter for END keys or widen the roll grid; raise wl). Then the other nine shots, dense frames,
  typing, boardScale fixes, check, strips.
- **T14b**: `labels` FAIL - gift 66/72 card #f1ead9 vs #dbc3af; stocking 222/231 cuff #ece4d2 vs #cdb5ac; snowman
  108/114 scarf too low for the word; beanie 384/392 letters stay brown although info() glows; banner2027 513;
  plus seen: bell letters cut at 291, bell/wreath ribbons turn orange-red when lit, 2027 digits doubled at 522.
- **T05c**: colour mean 12.3 vs limit 10, worst f134 24.2 - owned by T19/T20/T21 (pose, decor density, framing).
- T15 residuals (accepted): S10 cloud ~half as dense as the original at 357-360; S03/S04 spray a touch
  softer/taller; S02 long rider shadow still missing (T19); S15 522-525 carved rut = T16 geometry groove.
- T14 residual: gift TAG CARD albedo ~225 unlit vs original ~205 - T05c/T14b/T19.
- T10c residuals accepted: S04 board tilt wobble 83-88/97-101 (T19); S02 deck-on read at 32-40; boot SOLE PADS
  read as black rectangles where the deck is seen from above (S07 204/211, S08 all, S12 393-450, S14 all,
  S02 36-40) - T19; board BRIGHT pink vs deep crimson - colour; S08 stocking near-black at 219-229; S15 497/516
  framing - T21; S12 tree mass + hard shade band 424-454 - T19/T21.
- T05b residuals: f258 fir, S01 fir, S02 glow look, pants #efe6d8. T13: f456 house sign partly occluded (T21).
- T10b residuals: S03 f54 root y; S11 361 board floats 0.133; S06 169 board edge-on; stretched legs cover boot top.
- T12/T11/T10/T08/T06 residuals accepted: see the session-40 list.
- Seen on sheets: no trail lights/labels/greeting in S17 (T16); S16 526 object row vs groove (T16); S12
  near-foreground beanie at 420; inter-key nose swaps invisible at scale - accepted.

## Next step
1. `git log --oneline | head` FIRST: external commits have landed mid-session twice; expect new gates/tasks.
2. **Finish T10d**:
   a. Fix the S03 f77 roll flip (inspect `perKey` candidates at f77 with a --dbg print, or relax the END-key box
      filter / widen the roll grid / raise wl to ~4). Target: every shot's chain total <= TURN limit with margin
      (say <= 80% of it) and every leg <= ~12 deg/frame.
   b. Run `node scripts/fit-t10d.mjs --type out/t10d-typed.txt` for the ten shots (s03 s04 s06 s07 s08 s09 s10
      s12 s14 s15); review the chains (totals, legs, slopes/sides/ends match).
   c. ADD the dense-frame rule to the fitter's typing (or post-process): boardYaw keys at every frame with
      |d rootYaw| > 5 deg + every frame of the three jump windows, value = linear theta_target - rootYaw.
   d. Type into src/shots/sXX.js: replace boardYaw/boardRoll/boardPitch/boardOff tracks (boardRoll/Pitch/Off at the
      chain keys; keep existing extra keys only where they still make sense), apply the boardScale := riderScale
      fixes (list in Measured numbers), update s02/s04/s15 fitLocks' boardYaw entries if they exist (offline fitter
      only, but keep them consistent), remove waypoints/re-signs that only served the old angles (S02 35/44 stay -
      S02 is not retyped).
   e. Verify offline: `node scripts/steady-t10d.mjs` — totals within TURN, fast <= 15, odd = 0. Iterate on the
      fitter weights / dense frames until clean.
   f. Full `node tools/film.mjs check`: steady must PASS; place/size/ground/side/slope/boots/glow/texts/player must
      not regress (colour 12.3 and labels are the pre-existing fails); slope should improve (3 END frames fixed).
   g. Done-when sheets: strips of NEIGHBOURING frames `strip f51 f77` (S03), `strip f78 f119` (S04), `strip f135
      f169` (S06), `strip f170 f211` (S07), `strip f317 f360` (S10), `strip f393 f454` (S12), `strip f488 f525`
      (S15) — look at them: the board swings like the original's, together with the rider; plus compare --zoom
      rider on a couple of shots for place/size sanity.
   h. Tick T10d [x], rewrite this handoff, commit, task_complete.
3. Then T14b (labels), T16 (closing map + the S15 522-525 rut), T17 (music), then the reviews T18-T22.