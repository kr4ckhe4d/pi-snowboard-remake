# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T10d ("the board turns calmly", the `steady` gate) is IN PROGRESS, [~]. **Session 52 DIAGNOSED both typing bugs
to root cause (no fix applied yet; src/shots are still at baseline 0749ff0, so side 46/46, slope 3/78, size 94%,
place/ground/boots/horizon/cuts/repeat all PASS; steady/colour/labels fail as the pre-existing problem).** Baseline
check this session: `out/check-t10d-s52-base.log` (3 of 18 fail: steady, colour, labels). The only code change on
disk is the additive diagnostic in `scripts/fit-t10d.mjs` (commit 8c664c9): each refined candidate now carries `wth`
(the refined world yaw) and the chain report prints `wth` + `rootYaw`. **Nothing else changed; the fitter still types
with the buggy `th`.** Read "Next step" before touching anything — the fix is fully specified there.

Tooling on disk (all working, all committed): `scripts/fit-t10d.mjs` (orientation-chain fitter), `scripts/steady-t10d.mjs`
(offline replica of the `steady` line, reproduces check exactly), `scripts/type-t10d.mjs` (types a dense typed file into
src/shots), `scripts/probe-t10d.mjs` (tilt/k verifier), `scripts/dump-t10d.mjs`. CURRENT BEST FLAGS:
`node scripts/fit-t10d.mjs --wl 10 --wroll 0.05 --srate 23 --priorJ 0.05 --all-lvl --hardside --type out/t10d-typed5.txt`
(~40 s for all 10). NOTE the fitter's chain depends on the shot files' CURRENT board channels (the prior + fallback read
`curByaw/curOff/boardRoll/boardPitch`), so after you type once, re-running gives a DIFFERENT chain — always fit from the
baseline shot state, or accept the new prior.

## Last session
Session 52 = T10d diagnosis only. Order: baseline check (matches handoff) -> read film.mjs gates + fit-t10d.mjs +
steady-t10d.mjs + main.js applyShot + capybara.js board -> instrumented the fitter with `wth` -> ran S04 twice
(deterministic) and saw `wth` differ from the grid `th` by up to 72 deg -> analysed the session-51 regression log
`out/check-t10d-typed.log` (side 16/46, slope 20/78, size 88%) and run11's S10 chain -> pinned both bugs (below) and
the third quickScore mismatch. Context filled before the fix could be written. **The diagnosis below is verified by
numbers; trust it and implement it.**

## The two bugs, diagnosed (session 52)
**Board world orientation** = `Ry(rootYaw) * Euler YXZ(roll, boardYaw, pitch)` (board is a child of root; root only yaws).
`contact()` (fitter) and the tool's MEASURE compute slope/side/end from `board.matrixWorld` identically; the ground trick
(uniform scale about the camera) does NOT change orientation/slope/side/end, so contact() SHOULD match the render. The
regressions are NOT a contact-vs-render mismatch — they are two TYPING bugs:

**BUG 2 (slope 28-73 deg off at chain keys) — the typing uses the grid seed, not the refined orientation.** In the refine
loop (`fit-t10d.mjs` ~line 409) each candidate is seeded at `byaw = c.th - rootYaw` and `descend()` moves boardYaw to fit
the box/slope/side/prior, landing at refined boardYaw `p[0]`. The candidate stores `th: c.th` (the GRID theta) but the
ACTUAL refined orientation is at world yaw `wth = rootYaw + p[0]`. Measured: S04 f102 `th 148 wth 220` (72 deg apart),
f114 `th 88 wth 141` (53), f119 `th 60 wth 11` (-49). The dense typing (`dense.push([f, thetaAt(f) - rootYawAt(f)])`)
builds `thetaAt` from `chain[i].c.th`, so the typed orientation is rotated away from the refined one by `wth - th` —
exactly the 28-73 deg slope errors (e.g. S04 f84 rendered +73 vs target -5). **FIX: type/use `wth`, not `th`.**

**BUG 1 (side flips) — the lift is an odd multiple of 180.** The typing lifts the chain theta by `legDelta`'s
`d + k*Math.PI` (closest to the target). An ODD k flips the board's side, because side is NOT invariant to a 180 yaw flip
when roll != 0 (verified: S10 f360 chain th 118 side top, typed theta 298 = 118+180 -> renders underside, target top).
The equivalence is `(psi, phi, theta) ~ (psi+180, -phi, -theta)` (roll AND pitch both flip sign), so a 180 lift preserves
the orientation ONLY if roll and pitch are also negated. **FIX: lift by multiples of 2*pi** so `TH == wth (mod 360)` at
every key — that preserves side, slope, box and the whole orientation. (A 2*pi lift also keeps the non-spin legs at
`TH_i == wth_i`, since the nearest 2*pi multiple to a <180 leg difference is 0.)

**THIRD mismatch (fix together with BUG 2): `quickScore` evaluates at the wrong world yaw.** It builds
`R = Euler(roll, theta, pitch)` inside `M = T(pos) Ry(rootYaw) S T(off) R`, so the prefilter's side/slope/box are at world
yaw `rootYaw + theta`, while the refine seeds world yaw `theta`. **FIX: `Euler(roll, theta - rootYaw, pitch)`** so the
prefilter and the refine agree at world yaw `theta`. (side is the only NON-mod-180 prefilter quantity, so this mainly
fixes side candidate proposal; slope/box/end/tilt/height are mod-180 and were already fine.)

**Consequence for the prior:** with quickScore fixed the seeds sit at the right world yaw, so `descend` should only make
SMALL adjustments and `wth ≈ th`. If `wth - th` is still large after the fix, the `priorQ` pull (toward the jumpy baseline,
weight 0.15 non-jump / `PRIORJ` in jumps) is fighting the box fit — reduce `priorW` or drop the prior for the retyped
shots (T10d wants a calm chain, not the old jumpy pose).

## Next step
1. `git log --oneline | head` FIRST (external commits land mid-session). Then `node tools/film.mjs check` once — it must
   show steady/colour/labels failing and everything else passing (baseline `out/check-t10d-s52-base.log`). Do NOT type
   until the fix below is in AND verified.
2. **Apply the three fixes to `scripts/fit-t10d.mjs`:**
   a. quickScore: `_R.makeRotationFromEuler(new THREE.Euler(roll, theta - rootYaw, pitch, "YXZ"))` (was `theta`).
   b. DP leg cost + `legDelta` calls + the chain-total `turnedOP` + the typing: use `c.wth` (fall back `c.wth ?? c.th`;
      also set `wth` on the NO-CANDIDATES fallback candidate ~line 470).
   c. Lifts by 2*pi: in `legDelta` change `d + k * Math.PI` to `d + k * 2 * Math.PI` (widen the k range to -3..3), and in
      the initial-lift IIFE change `chain[0].c.th + k * Math.PI` to `(chain[0].c.wth ?? chain[0].c.th) + k * 2 * Math.PI`
      (and start `best` from `wth`). Keep the spin `target` logic; with 2*pi lifts the S10 spin advance becomes the sum of
      the wth leg differences — MEASURE it (step 3) and if the spin is too weak to read as a spin on the strip, special-case
      S10: for the jump legs only, let the lift be an odd multiple of 180 AND negate that leg's roll AND pitch (the
      `(psi+180,-phi,-theta)` equivalence) so the side/slope survive; verify f354 (underside) and f360 (top) still pass.
3. Re-run the fitter (flags above) -> `out/t10d-typed5.txt`. Check the chain report: `wth` should now track a calm path and
   the per-leg `leg` rates stay under the limits. Then verify OFFLINE before typing:
   - steady: type into the shots (step 4) and run `node scripts/steady-t10d.mjs` (totals within TURN, fast <= 15, odd = 0).
   - side/slope: build a small in-page probe (the pieces are ready): parse the typed boardYaw/boardRoll/boardPitch/boardOff
     from the typed file (dense, every frame); ONE `tools/film.mjs eval` js that loops the board-box key frames, and per
     frame `await window.__film.seek(f/30,{samples:1})`, set `window.__film.objects.board.rotation.set(roll,yaw,pitch)` and
     `.position` to the typed boardOff, `updateWorldMatrix(true,true)`, then read side/slope with the tool's formulas
     (`m=board.matrixWorld.elements`; side = `m[4]*(cam.x-m[12])+m[5]*(cam.y-m[13])+m[6]*(cam.z-m[14])>0`; slope from the
     +/-0.6*hl long-axis endpoints projected by `window.__film.camera`). Compare to keys.json side/slope at every key with a
     target. FPS = 30, W=720 H=1280. This catches side/slope regressions WITHOUT a full check. (contact()==render is
     expected now; the probe is the confirmation.)
4. When offline side/slope/steady are clean, TYPE: `node scripts/type-t10d.mjs out/t10d-typed5.txt` into
   s03/s04/s06/s07/s08/s09/s10/s12/s14/s15, then apply the boardScale := riderScale fixes (exact tracks in "Measured
   numbers" below) and update the fitLock boardYaw maps in s04/s15 (+ s15 boardPitch 501). `node --check` every shot.
5. Full `node tools/film.mjs check`: steady must PASS and side/slope/size/place/ground/boots must NOT regress from baseline
   (side 46/46, slope 3/78, size 94%). colour/labels are the pre-existing fails.
6. Done-when sheets — strips of NEIGHBOURING frames: `strip f51 f77` (S03), `strip f78 f119` (S04), `strip f135 f169` (S06),
   `strip f170 f211` (S07), `strip f317 f360` (S10), `strip f393 f454` (S12), `strip f488 f525` (S15) — the board swings
   like the original's, together with the rider; plus `compare --zoom rider` on a couple of shots. LOOK at each sheet.
7. Tick T10d [x], rewrite this handoff, commit, task_complete.
3'. Then T14b (labels), T16 (closing map + the S15 522-525 rut), T17 (music), then the reviews T18-T22.

## Measured numbers
- keys.json targets for the retyped shots (B=board box, slope, side): S03 51(13,top) 60(21,top) 66(27,top) 72(31,top)
  77(END); S04 78(-8) 84(-5) 90(-5) 102(-12) 108(END) 114(16) 119(5); S06 144(20) 150(END) 156(-15) 162(-3) 169(22);
  S07 170(38,underside) 174(44,underside) 180(-9,top) 192(-20) 198(END) 204(17) 211(12,underside); S08 212(-26)
  222(-32) 231(40) 239(21); S09 240(21) 249(11) 258(11) 264(6); S10 273(13) 282(END) 291(-12) 300(-7) 309(-10)
  321(-12) 327(END) 333(14) 339(3) 348(-23) 354(14) 360(7) (345/351/357 board-box only); S12 393(END) 399(-45)
  405(-30) 414(-22) 426(-15,top) 444(-16,top) 450(END) 454(42); S14 464(16) 471(20) 477(31) 483(18) 487(19);
  S15 488(-22) 492(-7) 498(END) 501(END) 504(9) 507(1) 510(-1) 513(1) 516(6). EVERY slope/side key has a board box.
- **side keys inside the S10 jump: f354 underside, f360 top** (also slope f348 -23, f354 14, f360 7). The spin must keep
  those two sides — this is why the S10 lift needs care (see Next step 2c).
- **The session-51 side failures were at CHAIN KEYS** (S03 51/60/66/72, S04 78/114, S06 169, S07 180, S08 231/239, S10
  291/309/315/333) and the **slope failures at S04 78/84/90, S07 204, S08 212/222/231, S12 399/405/414, S15 488, S10 273,
  S06 150, S03 72** — all chain keys, exactly where `wth != th` (slope) and the odd lift (side) bite.
- Odd-length fixes (boardScale := riderScale so the gate ratio = 1) — **correct, made odd-len 0; re-apply when re-typing**:
  S01 ADD boardScale 0.85 (track([[0,0.85],[31,0.85]])); S07 REMOVE the boardScale dip (~line 76); S09 ADD boardScale =
  copy of riderScale (track([[240,0.75],[249,0.83],[258,0.88],[264,0.97],[272,1]])); S12 REPLACE the dip with a copy of
  riderScale ([[393,1],[420,1],[426,0.8],[438,1],[444,0.69],[450,0.7],[454,0.7]]); S13 ADD boardScale 0.75
  (track([[455,0.75]])); S14 ADD boardScale = copy of riderScale ([[464,1],[471,0.92],[477,0.92],[483,1],[487,1]]); S15
  REMOVE the boardScale dip block (~line 104). S10 has neither channel. main.js: board.scale = boardScale, body.scale =
  riderScale, so the gate ratio = boardScale/riderScale. NOTE the dip removals alone cost size (S07 204/211, S15
  498/501/513 read small/wide) — the END-on reorientation in the dense tracks is what narrows them, so re-check size once
  orientation is correct. The fitter sets boardScale = riderScale internally, so its box fits already account for this.
- fitLock updates after typing (offline-fitter consistency only, the page never reads them): s04 fitLock O map boardYaw at
  78/84/90 -> the new dense values; s15 fitLock boardYaw map at 488/492/498/501/504/507/510/513/516/525 (525 clamps to the
  516 value); s15 fitLock boardPitch {501: 0.4} -> the new chain value. s03's fitLock is a root-yaw lock (yaw at f54),
  untouched.
- Shots whose steady already passes at baseline and have no fast frames — DO NOT retype their orientation: S01 (3), S02
  (63), S05 (31), S11 (86; boardScale 1.12 is fine, |ln 1.12| = 0.113 < 0.15), S13 (45). Retype list: S03, S04, S06, S07,
  S08, S09, S10, S12, S14, S15.

## Rubric scores
Not reviewed (T10d is a motion task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The steady gate** (tools/film.mjs): TURNS reads board+body matrixWorld columns for f = 0..516; turned(a,b) =
  acos(clamp((max(x+y+z, y-x-z)-1)/2)) - a 180-deg turn about the board's OWN upright counts as ZERO. Failures: any shot
  total over TURN{S01 90, S02 90, S03 90, S04 300, S05 90, S06 220, S07 350, S08 180, S09 100, S10 700, S11 90, S12 270,
  S13 90, S14 100, S15 270}, or > 15 frames over 20 deg/frame (45 in 346-360), or > 15 frames with |ln(ratio/median)| >
  0.15 (odd-len allowance = floor(0.03*517) = 15). steady-t10d.mjs replicates all of it offline (it reads the shot files,
  so type first to test a candidate). The gate measures frames 0..516 only (S16/S17 excluded).
- **The ground gate**: samples every 2nd frame; onSnow(f) = f < 501 && not in a jump window (windows +-2:
  [[167,184],[346,360],[503,516]]); needs low within [-0.1, +0.02] and tilt <= 7 (tilt = asin(|sin(pitch)*cos(roll)|),
  EXACT, theta does not enter); inAir frames (a+4..b-3) need low >= 0.05. The trick (k = H/(H-h), clamped (0.3,3]) puts low
  ~0 whenever in clamp. probe-t10d.mjs --all checks tilt + k.
- **The slope/side gates**: slope within 20 deg (circ180) or END keys end <= 35, at least 90% of 78 slope / 46 side frames
  (3 and 4 units of budget). **SIDE is NOT invariant to a 180-deg yaw flip when roll != 0**; slope IS mod-180 invariant.
- **Dense typing rule** (type-t10d.mjs): boardYaw/roll/pitch/off keyed at EVERY frame [shot.from, min(shot.to, 516)];
  boardYaw = piecewise-linear theta_target - rootYaw; roll/pitch/off LINEAR between chain keys (clamped outside). The lift
  and the theta source are what session 52 must fix (Next step 2).
- **Size slack**: size gate at 94% (limit 90%) - ~15 box failures tolerated; the boardScale-dip removals can cost boxes
  there; VERIFY size/place after typing.
- T15 glitter/groove recipe, T14 glow recipe, fit-t10c notes, tool-gate notes: unchanged from session 48 (see git history
  of this file); board Euler order YXZ (yaw vertical / roll length / pitch nose-up); boardOff root-local; tracks keyed in
  FRAMES; every pose channel reset every applyShot; track() is monotone-clamped Hermite (no overshoot, 1.5x peak mid-leg,
  zero tangent at local extremes).
- `node scripts/fit-t10c.mjs` still re-fits boards per key independently; its fitLock notes still apply.

## Gotchas (carry forward every one that still applies)
- **External commits land mid-session**: `git log` at session start; a gate that did not exist at your baseline is that
  gate's task's work, not your regression - but never let a gate that PASSED at baseline fail.
- **`out/` is gitignored** - `git add out/...` fails; commit tracked files only (or `git add -f` if truly needed).
- Start Chrome only through `tools/film.mjs`; NEVER run two film.mjs commands in parallel; never pkill. NOTE: `pgrep -f
  "film.mjs check"` matches the waiting shell's own command line - wait differently.
- The offline fitters (fit-t10c/fit-t10d, probe-t10d) need the no-op document stub for the board canvas texture (copied in
  each).
- **Vector3.invert() is component-wise** - use Matrix4.invert() for camera inverses.
- quickScore (analytic) must agree with contact() (real geometry): endpoints are org +/- 0.6*BEXT*col0; BEXT ~0.44.
  quickScore's box cutoffs are the GATE's limits (centre 32 px = place median, size 0.75-1.33).
- The fitter's grid theta is the board-local yaw on top of rootYaw; the prefilter quantities are mod-pi invariant EXCEPT
  side, and session 52 found quickScore evaluated side/slope/box at world yaw rootYaw+theta while the refine seeds world
  yaw theta (fixed in Next step 2a). turnedOP/typing must treat the chain theta as WORLD theta == the refined `wth`.
- S03's 72->77 roll flip is geometrically forced (f72 has no positive-roll candidate: slope/side filters; f77 has no
  negative-roll: box filters). Benign: typed path crosses roll 0 at ~11 deg/frame.
- Screen-y reasoning about ground position is unreliable when the camera tilts up (S10): unproject (eval).
- A ribbon/line that straddles the camera plane projects as a band: always cut at the camera plane.
- pointCloud pools: `pc.used` live, `pc.n` cap; n > cap silently drops.
- effects read `mod.fx` and the rider tracks; changing a shot's rider pos track moves the groove/spray.
- Point sizes need uScale per frame; `window.__fx.dbg` exposes the pools for eval.
- T14: lit look lives in applyGlow (main.js) + withLabel/haloTexture (props.js) + goggleRimMat/ringMat.
- T10c: board canvas texture needs `tex.flipY = false`; the fit determines boardYaw only mod pi; pitch limit +/-0.125
  outside jumps; side physics -cos(yaw)*sin(roll)*dz dominates; ground trick NOT idempotent (reset rider.root.scale every
  applyShot); tricks off inside JUMP_FRAMES [[167,184],[346,360],[503,516]].
- Shot tracks are keyed in FRAMES; applyShot converts seconds to frames. Every rider pose channel is reset every
  applyShot; add new ones there or `repeat` fails. applyLight/applyGlow reset every light they touch.
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera, +PI/2 faces
  picture-right; lean + tips toward -x; headTurn + turns the face toward picture-right; arm pitch negative swings the arm
  FORWARD; armL is body-local x -0.17. Arm sides rotate with yaw. No elbow/ankle/knee.
- Changing lean at a key slides the fitted head/body ~0.74*Delta-lean world units; re-centre by hand.
- The fitter's numbers compensate whatever orientation the pose had; fitLock only constrains the offline fitter.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- keys.json box names can be wrong (S09/S10 "bell" at 327/333 are wreath balls; 264/300/345 bell clipped).
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; a decor tree between camera and rider hides the
  rider at far keys (S01); lifting a decor row +y exposes trunk cylinders (keep y <= 0.9).
- Each cut has its OWN camera; camera tracks need not be continuous between shots (S16->S17 must be).
- The S15 banner is clipped full-width at 498/501/522/525; 488-492 is a PAN.
- `node_modules/three` symlink exists for Node-side imports; gitignored.
- film.js: scene renders LINEAR into half-float; bloom bright pass threshold 1.1 knee 0.8; GLSL `half` reserved;
  makeRng() not mulberry32().
- three.js: `visible=false` objects do NOT cast shadows; shade casters with `f` switched off by shadeWindow().
- HEAD (session 25): goggle lens shallow visor in FRONT of the face, opacity ~0.16 + depthWrite false; NO strap over the
  crown; carved T = two dark capsules; eyes thin dashes.
- T11: snowman/bauble carry INNER groups at 0.72/0.83; measure a rendered box with eval before trusting dims.
- T12: bell STANDS SUNK IN A SNOW HEAP (track y 0.30); stocking toe points picture-LEFT; gold crown stays.
- T13: house roof thin brown tiles with snow on the UPPER slope only; banner digits gold MeshStandardMaterial.
- T05b: withLabel sets mesh.material.color to its third argument; golds warm because metalness <= 0.4.
- Stale stills lie; compare panels are HALF the sheet width; size/horizon gates sample ONLY keys.json key frames; scaling
  a group about its own origin does not move its projected box centre.
- The measured boxes, not the project.md size table, decide model scale.
- Montserrat 800 text metrics; the check's 90x160 10x10-cell Lab diff is the only unbiased colour reader; `still` only
  overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN (use `strip f345 f360 --n 12` for NEIGHBOURING
  frames - T10d's done-when needs those); PIL means on reference/frames vs shots/still compare small regions.
- The edit tool is atomic: one non-matching oldText applies NOTHING. Split big edits; re-read exact text first. Multi-line
  tracks (s15) need block replacement, not line replacement.
- `tools/film.mjs eval "<js>"` runs the js in the page; a bare `const` at top level is a SyntaxError - wrap in an IIFE
  `(() => { ... })()`. The rider's board is `window.__film.objects.board` (NOT `.rider.board`); the camera is
  `window.__film.camera`; FPS = 30, W = 720, H = 1280.

## Known problems / blockers
- **T10d (in progress)**: both typing bugs diagnosed to root cause (session 52, above); the fix is specified in Next step
  but NOT yet applied. src/shots at baseline; fitter has the additive `wth` diagnostic committed (8c664c9).
- **T14b**: `labels` FAIL - gift 66/72 card #f1ead9 vs #dbc3af; stocking 222/231 cuff #ece4d2 vs #cdb5ac; snowman 108/114
  scarf too low for the word; beanie 384/392 letters stay brown although info() glows; banner2027 513; plus seen: bell
  letters cut at 291, bell/wreath ribbons turn orange-red when lit, 2027 digits doubled at 522.
- **T05c**: colour mean 12.3 vs limit 10, worst f134 24.2 - owned by T19/T20/T21 (pose, decor density, framing).
- T15 residuals (accepted): S10 cloud ~half as dense as the original at 357-360; S03/S04 spray a touch softer/taller; S02
  long rider shadow still missing (T19); S15 522-525 carved rut = T16 geometry groove.
- T14 residual: gift TAG CARD albedo ~225 unlit vs original ~205 - T05c/T14b/T19.
- T10c residuals accepted: S04 board tilt wobble 83-88/97-101 (T19); S02 deck-on read at 32-40; boot SOLE PADS read as
  black rectangles where the deck is seen from above (S07 204/211, S08 all, S12 393-450, S14 all, S02 36-40) - T19; board
  BRIGHT pink vs deep crimson - colour; S08 stocking near-black at 219-229; S15 497/516 framing - T21; S12 tree mass + hard
  shade band 424-454 - T19/T21.
- T05b residuals: f258 fir, S01 fir, S02 glow look, pants #efe6d8. T13: f456 house sign partly occluded (T21).
- T10b residuals: S03 f54 root y; S11 361 board floats 0.133; S06 169 board edge-on; stretched legs cover boot top.
- T12/T11/T10/T08/T06 residuals accepted: see the session-40 list.
- Seen on sheets: no trail lights/labels/greeting in S17 (T16); S16 526 object row vs groove (T16); S12 near-foreground
  beanie at 420; inter-key nose swaps invisible at scale - accepted.