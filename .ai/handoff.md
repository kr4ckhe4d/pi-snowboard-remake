# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T10d ("the board turns calmly") is IN PROGRESS, [~]. **Session 54 FIXED S03 offline and PROVED S15's
floor**: the fitter's candidate-keeping cap (one best per 30-deg theta sector x roll SIGN band)
monopolised each bucket by one roll value, which is what made S03's f72->f77 roll flip look
"geometrically forced"; splitting buckets by roll MAGNITUDE (<0.2 / <0.45 / >=0.45 rad) gives S03 a
smooth chain (legs 0/13/16/4/12 = **45 deg**, offline gate 45, fast 0, odd-len 0). **S15 is still
over: its floor is ~285-291 deg against the 270 limit while f498 is end-on** (proof in "Measured
numbers"), and every non-end-on orientation at f498 is rejected by the box-size prefilter (the
measured 132x82 stub box admits no other projection - the --dbg sector histogram shows box-size
killing all 12 theta sectors). src/shots still hold the typed6 orientations (session 53); nothing
was typed this session (a scratch typing of the S03/S15 dbg chains was reverted with
`git checkout -- src/shots`). Fitter changes are committed in ecc2cf1. Replica at session start:
S03 91/90, S15 311/270, fast 3/15, odd-len 0.

**The next step is ONE thing: let f498/f501 spend the gates' own failure budgets (slope line counts
an END key as "end <= 35" inside its 7-of-78 budget; S15 has NO side target at 492-516; the size
line has ~15 of 370 spare) by relaxing the fitter's size band at END keys, retype s03+s15 only,
run the full check, then the done-when strips.** Full recipe in "Next step". Do NOT refit all ten
shots with the new buckets (S10 regresses 680 -> 780/700, see Gotchas).

## Last session (54)
Confirmed the start with `node scripts/steady-t10d.mjs` (matched the old handoff exactly). Read
reference/shots/S03.jpg + S15a.jpg and board crops out/look/s03-board.jpg + s15-board.jpg: the
original S03 really does roll the board the other way at f77 (the flip is faithful, not a fitter
artifact), and the original S15 really does swing side-on (492) -> end-on stub (498-501) -> side-on
(504): ~160 deg of real yaw inside the shot, which is why the 270 cap sits below the faithful
swing. Diagnosed S03 as the keeping-cap monopoly (fixed). Tried a full 10-shot refit (run7):
S10 chain 680 -> 780 (f333 err 61.4, f339 err 80.4) so the refit was limited to s03+s15. Added to
the fitter (committed): `wth` in the --dbg candidate dump, 15-deg theta sectors at END keys,
`--endsoft[=s03,s15]` (bare = all shots) which sets ctx.endOn = null at END keys (no end rejection,
no end penalty in err, no end check in gateLegal), and a per-15-deg-sector rejection histogram in
--dbg (run once at f498: box-size kills every sector). Typed the dbg chains once to measure gates
(S03 45, S15 287, fast 0, odd-len 0 on the replica) and reverted. Proved the S15 floor by listing
every candidate family's wth and pairing them (below).

## What is done / what is half-done
DONE (committed ecc2cf1): fitter roll-magnitude buckets (S03 solved offline), wth in --dbg, 15-deg
END sectors, --endsoft, sector rejection histogram; decisions logged in .ai/decisions.md.
HALF-DONE: (1) S03's new chain is NOT typed into src/shots yet; (2) S15 needs the END-key size
relaxation + retype; (3) the full check has not been run this session; (4) the done-when
neighbouring-frame strips have not been looked at this session.

## Next step (the ONLY task: finish T10d)
1. `git log --oneline | head` FIRST (external commits land mid-session). src/shots must be typed6:
   check `grep -n "boardRoll" src/shots/s03.js` shows a dense track whose f72/f77 rolls are
   -0.30/+0.57 (typed6); if it shows a smooth chain (0.38/0.19/-0.06/-0.12/-0.22) someone typed it -
   that is the dbg2 chain, fine as a starting prior but re-fit anyway.
2. Implement the END-key size relax in scripts/fit-t10d.mjs quickScore: where the size band is read
   (`if (sz < L.sizeLo || sz > L.sizeHi) return rej("box-size")`), for an END key
   (`typeof k.slope === "string"`) of an endsoft shot use `{ sizeLo: 0.55, sizeHi: 1.8 }` instead of
   the level's band (keep the centre limit). Keep err()'s box penalties as they are (an over-big
   side-on board should pay 30*log(s)^2 + the 0.75/1.33 range penalty - that is the honest signal);
   gateLegal checks only side/slope/end, so it needs no change. Expect f498/f501 side-on candidates
   with sz ~1.5-1.7 and err ~+5.
3. Re-fit ONLY the two shots (prior = whatever src/shots holds now):
   `node scripts/fit-t10d.mjs s03 s15 --all-lvl --hardside --wl 10 --wroll 0.05 --priorJ 0.05 --endsoft=s15 --type out/t10d-typed7.txt`
   Verify in the log: S03 chain <= ~50; S15 chain <= ~230 with f498/f501 end ~60-80 (side-on) and
   the legs ~38/18/16/45/9/19/34/27. If the DP still picks end-on at f498 (chain ~291), the relax
   did not take - check the candidate dump with `--dbg 498`.
4. Type and verify offline: `node scripts/type-t10d.mjs out/t10d-typed7.txt` (the file holds only
   s03+s15), `node --check src/shots/s03.js && node --check src/shots/s15.js`,
   `node scripts/steady-t10d.mjs`: totals ALL within TURN (S03 ~45, S15 ~205-230), fast <= 15,
   odd-len 0. Do not run the slow full check until the replica is clean.
5. Full `node tools/film.mjs check`. REQUIRED: steady PASS; side 46/46 (S15's only side target is
   f488 underside - the relax touches size only, so it must not move); slope >= 90% (expect 76/78 =
   97.4% PASS if both END keys go side-on: 2 of the 7 END failures); size >= 90% (expect ~24/370
   fails = 93.5%); place/ground/boots/horizon/cuts/repeat/errors NO WORSE than session start
   (place p50 1.8/p90 5.4, ground 240/242, boots 259/259; ground's 2/242 slip is S10 342 - if it
   grows past 7/242 it becomes a real fail). colour/labels are pre-existing fails.
6. If slope drops under 70/78 or size under 90%: spend less budget - relax only ONE END key (f501
   side-on + f498 end-on gives chain ~258, marginal; f498 side-on alone is 305, no) or, last
   resort, log S15 as unreachable-with-gates and split T10d (do not leave steady failing silently).
7. Done-when strips of NEIGHBOURING frames (look at each, one shot per run): `strip f51 f77 --n 12`
   (S03), `strip f78 f119` (S04), `strip f135 f169` (S06), `strip f170 f211` (S07),
   `strip f317 f360 --n 12` (S10 - confirm the spin reads as a spin), `strip f393 f454` (S12),
   `strip f488 f525 --n 12` (S15 - the board must swing with the rider; note and log the side-on
   hop residual at 498-501) plus `compare --zoom rider` on two or three shots.
8. fitLock updates still owed after the retype (offline-fitter consistency only, the page never
   reads them): s04 fitLock O map boardYaw at 78/84/90 -> the typed6 values (unchanged this
   session, but owed since session 53); s15 fitLock boardYaw map at 488/492/498/501/504/507/510/
   513/516/525 (525 clamps to 516) and boardPitch {501:0.4} -> the new chain values. s03's fitLock
   is a root-yaw lock (yaw at f54), untouched.
9. Tick T10d [x], rewrite this handoff, commit, task_complete. Then T14b (labels), T16 (closing
   map + S15 522-525 rut), T17 (music), then the reviews T18-T22.

## The fix that works (session 54, committed ecc2cf1 - keep it)
scripts/fit-t10d.mjs, on top of the session-53 fixes (quickScore Euler y = theta - rootYaw; every
leg/typing quantity uses the refined world yaw `wth` via wOf(); lift by the closest multiple of 180
with an odd-lift roll+pitch sign-flip carried by typedSign):
- keeping buckets are now `(theta sector) * 3 + roll sign band) * 3 + roll magnitude band` with
  sector = 30 deg (15 deg at END keys), cap 30 kept per level, post-merge dedup cap 48. The
  magnitude bands are what fixed S03; the 15-deg END sectors exist so the end 25-35 candidates are
  not monopolised by the end-2 candidate (they turned out to be box-infeasible at f498, but keep
  them - they matter at f501).
- `--endsoft[=s03,s15]` (bare = all shots): ctx.endOn = null at END keys of those shots, so the
  prefilter does not reject on `end`, err() adds no end penalty and gateLegal does not check end.
  The END keys then spend the slope line's "end <= 35" budget (2 of 7 failures at S15).
- `--dbg` prints each candidate's `wth` and, per key, a rejection histogram by 15-deg theta sector.

## Measured numbers
- keys.json targets (B=board box, slope, side): S03 51(13,top) 60(21,top) 66(27,top) 72(31,top)
  77(END,top); S15 488(-22,underside) 492(-7,side NONE) 498(END,side NONE) 501(END,side NONE)
  504(9,NONE) 507(1,NONE) 510(-1,NONE) 513(1,NONE) 516(6,NONE) - **S15's only side target in the
  whole shot is f488 underside**. Other shots unchanged from session 53 (see git history of this
  file for the full list).
- S15 candidate wth families (session-54 --dbg, prior = typed6): f488 206/213 (roll +0.35..+0.52,
  underside) and 34/38 (roll -0.39/-0.40, underside); f492 160-172 (roll +0.5..+0.66 underside /
  -0.31..-0.39 top) and 138/148 (roll -0.64/-0.65 top) and -10..-17 (roll -0.35..-0.66 underside,
  +0.06/+0.16 top); f498 END-ONLY 87-92 (roll +0.34..+0.44 or -0.75..-0.81, top, end 1-2, err 22);
  f501 64-71 (roll -0.38..+0.33) and 111-116 (roll -0.27..-0.51); f504 -5..8 (top, roll -0.38..+0.45)
  and 161-173 (top -0.03..+0.10 / underside +0.30..+0.40); f507 1/9/15 (top) and 160-188 and -10/-14;
  f510 27-33 (top, roll 0.22-0.40), 52-53, 108-114 (roll -0.5), 139-158 (underside 0.55-0.60), 208;
  f513 62-68 (roll 0.33-0.41) and 100-104 (only 6 candidates survive hardside); f516 37, 110-124,
  148+, 166, 0-32.
- S15 floor with f498 end-on: legs 38 (f488->f492) + 82 (f492->f498) + 25 (f498->f501) + 53
  (f501->f504) + 87 (tail f504->f516) = 285; the typed chain shows NO per-frame overshoot (chain
  287 -> gate 287), so gate ~= chain. The odd-lift flip cannot shorten these legs (it only pays when
  the raw yaw delta is near +/-180; these are ~80).
- S03 new chain (dbg2, measured then reverted): f51 wth 106 roll 0.38 / f60 113 0.19 / f66 106 -0.06
  / f72 104 -0.12 / f77 108 -0.22 (end 20, slope 6, top, err 32.6): legs 0/13/16/4/12 = 45.
- Steady gate replica = scripts/steady-t10d.mjs (matches check exactly; `node scripts/steady-t10d.mjs
  S15` prints the per-frame profile). TURN limits: S01 90 S02 90 S03 90 S04 300 S05 90 S06 220
  S07 350 S08 180 S09 100 S10 700 S11 90 S12 270 S13 90 S14 100 S15 270; fast limit 20 deg/frame
  (45 in 346-360), allowance 15; odd-len allowance 15.
- Session-start gate numbers (out/check-t10d-s53-typed.log): side 46/46, slope 78/78, size 94%,
  place p50 1.8/p90 5.4, ground 240/242 (slip = S10 342 on one end), boots 259/259, horizon, cuts,
  repeat 0.00, errors none; steady FAIL (S03 91 + S15 311); colour/labels pre-existing FAIL.
- Shots whose steady passes at typed6 and must NOT be retyped: S01 (3), S02 (63), S05 (31),
  S11 (86), S13 (45) plus the eight retyped ones whose chains stay: S04 155/300, S06 145/220,
  S07 245/350, S08 164/180, S09 53/100, S10 680/700, S12 137/270, S14 95/100. Only s03 and s15 are
  re-fit and re-typed this round.

## Rubric scores
Not reviewed (T10d is a motion task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The steady gate** (tools/film.mjs): TURNS reads board+body matrixWorld columns for f = 0..516;
  turned(a,b) = acos(clamp((max(x+y+z, y-x-z)-1)/2)) - a 180-deg turn about the board's OWN upright
  counts as ZERO; a 180 roll about the long axis reads 90. Failures: any shot total over TURN, or
  > 15 frames over 20 deg/frame, or > 15 frames with |ln(ratio/median)| > 0.15. The per-frame sum
  over a leg is a LOWER bound for the leg's folded distance (metric triangle inequality), so a chain
  total is a lower bound for the gate total - use it to prove floors.
- **The ground gate**: samples every 2nd frame; onSnow(f) = f < 501 && not in a jump window
  (windows +-2: [[167,184],[346,360],[503,516]]); needs low within [-0.1, +0.02] and tilt <= 7
  (tilt = asin(|sin(pitch)*cos(roll)|), EXACT, theta does not enter); inAir frames (a+4..b-3) need
  low >= 0.05. >=97% of 242 must fit. probe-t10d.mjs --all checks tilt + k. CURRENT: 2/242 off.
- **The slope/side gates**: slope within 20 deg (circ180) or END keys end <= 35, at least 90% of 78
  slope / 46 side frames => 7 slope failures and 4 side failures are free. SIDE is NOT invariant to a
  180-deg yaw flip when roll != 0; slope IS mod-180 invariant.
- **The size gate**: 90% of 370 boxes within x0.75-x1.33 => ~15 failures free (22 used now).
- **Dense typing rule** (type-t10d.mjs): boardYaw/roll/pitch/off keyed at EVERY frame
  [shot.from, min(shot.to,516)]; boardYaw = piecewise-linear theta_target - rootYaw; roll/pitch/off
  LINEAR between chain keys (clamped outside), with the typedSign branch applied to roll/pitch.
- T15 glitter/groove recipe, T14 glow recipe, fit-t10c notes, tool-gate notes: unchanged from
  session 48 (see git history of this file); board Euler order YXZ (yaw vertical / roll length /
  pitch nose-up); boardOff root-local; tracks keyed in FRAMES; every pose channel reset every
  applyShot; track() is monotone-clamped Hermite.
- `node scripts/fit-t10c.mjs` still re-fits boards per key independently; its fitLock notes still
  apply. fit-t10d does NOT read fitLock.

## Gotchas (carry forward every one that still applies)
- **The keeping cap monopolises buckets**: one best candidate per (sector x sign) hid the roll
  diversity inside a band and created S03's "forced" flip; the 15-deg END sectors hide the end 25-35
  theta range behind the end-2 candidate. If a chain leg looks geometrically forced, suspect the cap
  first and --dbg the key.
- **Do NOT refit all ten shots with the new buckets without re-verifying S10**: run7 gave S10
  780/700 (f333 err 61.4, f339 err 80.4 - the cap change trades box fit for calm at the jump keys).
  Refit s03+s15 only; the other eight keep their typed6 chains.
- **f498 admits end-on orientations only inside the size band 0.7-1.45** (all 12 theta sectors die on
  box-size); a side-on board there projects sz ~1.5-1.7 and spends the size gate's budget. S15's
  slope gate counts f498/f501 as END frames inside its 7-failure budget; side-on spends 2.
- **The odd-lift sign-flip pays only when the raw yaw delta is near +/-180**; on ~80-deg legs it adds
  per-frame turn instead of saving it.
- **External commits land mid-session**: `git log` at session start; a gate that did not exist at
  your baseline is that gate's task's work, not your regression - but never let a gate that PASSED
  at baseline fail.
- **`out/` is gitignored** - `git add out/...` fails; commit tracked files only.
- Start Chrome only through `tools/film.mjs`; NEVER run two film.mjs commands in parallel; never
  pkill. `pgrep -f "film.mjs check"` matches the waiting shell's own command line - wait differently.
- The offline fitters (fit-t10c/fit-t10d, probe-t10d) need the no-op document stub for the board
  canvas texture (copied in each).
- **Vector3.invert() is component-wise** - use Matrix4.invert() for camera inverses.
- quickScore (analytic) must agree with contact() (real geometry): endpoints are org +/- 0.6*BEXT*col0;
  BEXT ~0.44. quickScore's box cutoffs are the GATE's limits (centre 32 px = place median, size
  0.75-1.33); the prefilter ladder (LV) widens them per level and --all-lvl merges 0+1.
- The fitter's grid theta is the board-local yaw on top of rootYaw; the prefilter quantities are
  mod-pi invariant EXCEPT side. turnedOP/typing treat the chain theta as WORLD theta == the refined
  `wth`; the grid `th` is only the seed and can differ by up to 72 deg.
- The fitter's chain depends on the shot files' CURRENT board channels (prior + fallback read
  curByaw/curOff/boardRoll/boardPitch); be deliberate about what src/shots holds before re-fitting.
- Screen-y reasoning about ground position is unreliable when the camera tilts up (S10): unproject
  (eval). A ribbon/line that straddles the camera plane projects as a band: always cut at the
  camera plane. pointCloud pools: `pc.used` live, `pc.n` cap; n > cap silently drops.
- effects read `mod.fx` and the rider tracks; changing a shot's rider pos track moves the
  groove/spray. Point sizes need uScale per frame; `window.__fx.dbg` exposes the pools for eval.
- T14: lit look lives in applyGlow (main.js) + withLabel/haloTexture (props.js) + goggleRimMat/
  ringMat. T10c: board canvas texture needs `tex.flipY = false`; the fit determines boardYaw only
  mod pi; pitch limit +/-0.125 outside jumps; side physics -cos(yaw)*sin(roll)*dz dominates; ground
  trick NOT idempotent (reset rider.root.scale every applyShot); tricks off inside JUMP_FRAMES.
- Shot tracks are keyed in FRAMES; applyShot converts seconds to frames. Every rider pose channel is
  reset every applyShot; add new ones there or `repeat` fails. applyLight/applyGlow reset every
  light they touch. With `?film=1` the page must not run its own drawing loop. Never start
  Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera, +PI/2 faces picture-right; lean + tips toward -x; headTurn + turns the face toward
  picture-right; arm pitch negative swings the arm FORWARD; armL is body-local x -0.17. Arm sides
  rotate with yaw. No elbow/ankle/knee. Changing lean at a key slides the fitted head/body ~0.74*
  Delta-lean world units; re-centre by hand. The fitter's numbers compensate whatever orientation
  the pose had; fitLock only constrains the offline fitters.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it. keys.json box names can
  be wrong (S09/S10 "bell" at 327/333 are wreath balls; 264/300/345 bell clipped).
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; a decor tree between
  camera and rider hides the rider at far keys (S01); lifting a decor row +y exposes trunk cylinders
  (keep y <= 0.9). Each cut has its OWN camera; camera tracks need not be continuous between shots
  (S16->S17 must be). The S15 banner is clipped full-width at 498/501/522/525; 488-492 is a PAN.
- `node_modules/three` symlink exists for Node-side imports; gitignored. film.js: scene renders
  LINEAR into half-float; bloom bright pass threshold 1.1 knee 0.8; GLSL `half` reserved; makeRng()
  not mulberry32(). three.js: `visible=false` objects do NOT cast shadows; shade casters with `f`
  switched off by shadeWindow().
- HEAD (session 25): goggle lens shallow visor in FRONT of the face, opacity ~0.16 + depthWrite
  false; NO strap over the crown; carved T = two dark capsules; eyes thin dashes. T11: snowman/
  bauble carry INNER groups at 0.72/0.83; measure a rendered box with eval before trusting dims.
  T12: bell STANDS SUNK IN A SNOW HEAP (track y 0.30); stocking toe points picture-LEFT; gold crown
  stays. T13: house roof thin brown tiles with snow on the UPPER slope only; banner digits gold
  MeshStandardMaterial. T05b: withLabel sets mesh.material.color to its third argument; golds warm
  because metalness <= 0.4.
- Stale stills lie; compare panels are HALF the sheet width; size/horizon gates sample ONLY
  keys.json key frames; scaling a group about its own origin does not move its projected box centre.
  The measured boxes, not the project.md size table, decide model scale. Montserrat 800 text
  metrics; the check's 90x160 10x10-cell Lab diff is the only unbiased colour reader; `still` only
  overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN (use
  `strip f345 f360 --n 12` for NEIGHBOURING frames); PIL means on reference/frames vs shots/still
  compare small regions.
- The edit tool is atomic: one non-matching oldText applies NOTHING. Split big edits; re-read exact
  text first. Multi-line tracks (s15) need block replacement, not line replacement.
- `tools/film.mjs eval "<js>"` runs the js in the page; a bare `const` at top level is a SyntaxError
  - wrap in an IIFE `(() => { ... })()`. The rider's board is `window.__film.objects.board` (NOT
  `.rider.board`); the camera is `window.__film.camera`; FPS = 30, W = 720, H = 1280.

## Known problems / blockers
- **T10d (in progress)**: S03 solved offline (chain 45) but NOT typed; S15 steady unresolved -
  floor ~285-291 proven with f498 end-on, budget-spending plan (END-key size relax) in Next step;
  done-when strips not looked at this session; full check not run this session.
- **T14b**: `labels` FAIL - gift 66/72 card #f1ead9 vs #dbc3af; stocking 222/231 cuff #ece4d2 vs
  #cdb5ac; snowman 108/114 scarf too low for the word; beanie 384/392 letters stay brown although
  info() glows; banner2027 513; plus seen: bell letters cut at 291, bell/wreath ribbons turn
  orange-red when lit, 2027 digits doubled at 522.
- **T05c**: colour mean 12.3 vs limit 10, worst f134 24.2 - owned by T19/T20/T21.
- T15 residuals (accepted): S10 cloud ~half as dense as the original at 357-360; S03/S04 spray a
  touch softer/taller; S02 long rider shadow still missing (T19); S15 522-525 carved rut = T16.
- T14 residual: gift TAG CARD albedo ~225 unlit vs original ~205 - T05c/T14b/T19.
- T10c residuals accepted: S04 board tilt wobble 83-88/97-101 (T19); S02 deck-on read at 32-40;
  boot SOLE PADS read as black rectangles where the deck is seen from above (S07 204/211, S08 all,
  S12 393-450, S14 all, S02 36-40) - T19; board BRIGHT pink vs deep crimson - colour; S08 stocking
  near-black at 219-229; S15 497/516 framing - T21; S12 tree mass + hard shade band 424-454 -
  T19/T21.
- T05b residuals: f258 fir, S01 fir, S02 glow look, pants #efe6d8. T13: f456 house sign partly
  occluded (T21). T10b residuals: S03 f54 root y; S11 361 board floats 0.133; S06 169 board
  edge-on; stretched legs cover boot top.
- T12/T11/T10/T08/T06 residuals accepted: see the session-40 list.
- Seen on sheets: no trail lights/labels/greeting in S17 (T16); S16 526 object row vs groove (T16);
  S12 near-foreground beanie at 420; inter-key nose swaps invisible at scale - accepted.