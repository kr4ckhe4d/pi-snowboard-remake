# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T10d ("the board turns calmly") is **DONE** (session 55). The END-key size relax was implemented in
scripts/fit-t10d.mjs (ctx.endSoft; size band {0.55,1.8} at END keys of endsoft shots, centre limit
kept, err() box penalties untouched), s03+s15 were re-fit (prior = typed6) and re-typed ONLY, and the
full check now shows **steady PASS** (S03 45/90, S15 181/270, all totals within, fast 0, odd-len 0).
s15 fitLock boardYaw/boardPitch were re-locked to the typed7 chain. Log: out/check-t10d-s55-typed7.log.

**The next task is T14b (labels that read).** It is the first `[ ]` task whose dependencies are `[x]`
(T05c is `[ ]` but depends on T19-T21 which are not done; T14b is standalone). Read its entry in
.ai/tasks.md and the "Known problems" T14b line below for the exact lettering defects to fix.

## Last session (55)
Confirmed start state (clean tree at 42456a7, src/shots = typed6, baseline = out/check-t10d-s53-typed.log:
steady FAIL S03 91 + S15 311, everything else PASS except pre-existing colour/labels). Implemented the
END-key size relax in fit-t10d.mjs quickScore exactly per the session-54 recipe. Re-fit s03+s15
(`--all-lvl --hardside --wl 10 --wroll 0.05 --priorJ 0.05 --endsoft=s15`): S03 chain 45, S15 chain 181
(the relax took - f498/f501 went side-on, end 89/66). Typed via type-t10d.mjs (8 channels). Steady
replica clean. Full check: steady PASS, slope 76/78 (the 2 fails = the intended S15 END side-on),
side 45/46, size 94%, place/ground/boots/horizon/cuts/repeat/errors as baseline. Investigated the one
soft deviation (side 46->45, "51 S03 should show the top"): render rawDot at f51 = -0.0007, the board
is genuinely EDGE-ON there (top normal perpendicular to the line of sight), a degenerate borderline,
not a clear wrong side; chose NOT to hand-nudge the roll (would fight the box fit / chain); logged in
decisions.md. Looked at all seven done-when neighbouring strips (S03/S04/S06/S07/S10/S12/S15): the
board swings/spins with the rider like the original; the S15 side-on hop at 498-501 reads as a long
board where the original shows a foreshortened stub (the accepted cost of the calm chain). Re-locked
the s15 fitLock. Did NOT touch s04's fitLock O map (its boardYaw convention differs from the local
boardYaw track and s04 was not retyped this session - left as owed/offline-only).

## What is done / what is half-done
DONE: T10d fully (steady PASS, gates hold, strips looked at, s15 fitLock re-locked, decisions logged).
HALF-DONE / OWED: (1) s04 fitLock O-map boardYaw at 78/84/90 still holds pre-session-53 values
(offline-fitter consistency only, the page never reads it) - decide the convention (world vs local
yaw) before touching it; (2) the done-when strips of the UNCHANGED shots were looked at once this
session and read smooth, but a later polish pass may re-check them; (3) colour (T05c) and labels
(T14b) remain the only failing check lines, both owned elsewhere.

## Next step (the ONLY task next session: T14b)
T14b "Names you can read": `check` line `labels` fails on gift (66/72 pale letters on pale card),
snowman (108/114 word taller than the scarf), beanie (384/392 letters stay brown although info()
glows), banner2027 (513); plus seen: bell middle letters cut at 291, bell/wreath ribbons turn
orange-red when lit, 2027 digits doubled at 522. Read the T14b entry in .ai/tasks.md in full, then
`compare f66 --zoom gift` (and the other names) to see each defect large. The lit look lives in
applyGlow (main.js) + withLabel/haloTexture (props.js) + goggleRimMat/ringMat (capybara.js). Done
when: `check` passes `labels` and no other line gets worse; on the enlarged sheets of all nine names
every letter is whole and stands out as in the original.

## The fix that works (T10d, session 55 - keep it)
scripts/fit-t10d.mjs: quickScore reads ctx.endSoft (END key + endsoft shot) and widens the size band
to {0.55,1.8} at those keys only (centre limit L.centre kept); err()'s box penalties (30*log(s)^2 +
the 0.75/1.33 range term) are untouched so an over-big side-on board still pays; gateLegal checks only
side/slope/end so it needed no change. Combined with --endsoft=s15 (ctx.endOn=null at S15 END keys)
this let the DP choose side-on f498/f501 (sz ~1.5-1.7, spending 2 of the slope line's 7-failure budget
and ~2 of the size line's spare) instead of the ~285-deg end-on swing. Roll-magnitude keeping buckets
(session 54) keep S03's chain calm. Do NOT refit all ten shots (S10 regresses 680->780/700).

## Measured numbers
- Session-55 full check (out/check-t10d-s55-typed7.log): contract/cuts/repeat/place/size/horizon/
  ground/side/slope/steady/boots/glow/texts/player/own-work/errors PASS; colour FAIL 12.3/24.2 and
  labels FAIL are the only fails (both pre-existing, owned by T05c/T14b). steady: S03 45 S15 181.
  slope 76/78 (fails = f498 89deg, f501 66deg, the intended S15 END side-on). side 45/46 (fail =
  f51 S03, edge-on borderline). size 94%. place p50 1.1 / p90 4.6. ground 2/242 (S10 342). boots 259/259.
- keys.json S15 END keys f498/f501 have side NONE and slope "END"; S15's only side target in the whole
  shot is f488 underside. S03 f51 slope 13 side top.
- TURN limits: S01 90 S02 90 S03 90 S04 300 S05 90 S06 220 S07 350 S08 180 S09 100 S10 700 S11 90
  S12 270 S13 90 S14 100 S15 270. Chains now: S03 45 S15 181 (others unchanged: S04 155 S06 145
  S07 245 S08 164 S09 53 S10 680 S12 137 S14 95).
- Steady replica = scripts/steady-t10d.mjs (matches check exactly). Fast limit 20 deg/frame (45 in
  346-360), allowance 15; odd-len allowance 15.

## Rubric scores
Not reviewed (T10d is a motion task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The steady gate** (tools/film.mjs): TURNS reads board+body matrixWorld columns for f = 0..516;
  turned(a,b) = acos(clamp((max(x+y+z, y-x-z)-1)/2)) - a 180-deg turn about the board's OWN upright
  counts as ZERO; a 180 roll about the long axis reads 90. Failures: any shot total over TURN, or
  > 15 frames over 20 deg/frame, or > 15 frames with |ln(ratio/median)| > 0.15.
- **The ground gate**: samples every 2nd frame; onSnow(f) = f < 501 && not in a jump window
  (windows +-2: [[167,184],[346,360],[503,516]]); needs low within [-0.1, +0.02] and tilt <= 7
  (tilt = asin(|sin(pitch)*cos(roll)|), EXACT, theta does not enter); inAir frames (a+4..b-3) need
  low >= 0.05. >=97% of 242 must fit.
- **The slope/side gates**: slope within 20 deg (circ180) or END keys end <= 35, at least 90% of 78
  slope / 46 side frames => 7 slope and 4 side failures are free. SIDE is NOT invariant to a 180-deg
  yaw flip when roll != 0; slope IS mod-180 invariant. side = dot(board up-axis, camera-board origin)
  > 0 ? top : underside - a board exactly edge-on (dot ~0) is a degenerate borderline (S03 f51).
- **The size gate**: 90% of 370 boxes within x0.75-x1.33 => ~15 failures free (22 used now).
- **The labels gate** (T14b): measures lettering clarity in 14 key frames with a lit name; >= x0.5 in
  the weaker half of the word, and letters must not stay dark when info() glows.
- **Dense typing rule** (type-t10d.mjs): boardYaw/roll/pitch/off keyed at EVERY frame [shot.from,
  min(shot.to,516)]; boardYaw = piecewise-linear theta_target - rootYaw; roll/pitch/off LINEAR between
  chain keys (clamped outside), with the typedSign branch applied to roll/pitch.
- T15 glitter/groove recipe, T14 glow recipe, fit-t10c notes, tool-gate notes: unchanged from session
  48 (see git history of this file); board Euler order YXZ (yaw vertical / roll length / pitch
  nose-up); boardOff root-local; tracks keyed in FRAMES; every pose channel reset every applyShot;
  track() is monotone-clamped Hermite.
- `node scripts/fit-t10c.mjs` still re-fits boards per key independently; its fitLock notes still
  apply. fit-t10d does NOT read fitLock.

## Gotchas (carry forward every one that still applies)
- **The keeping cap monopolises buckets**: one best candidate per (sector x sign) hid roll diversity;
  roll-MAGNITUDE buckets (<0.2/<0.45/>=0.45) fixed it. 15-deg theta sectors at END keys keep the
  end 25-35 candidates alive. If a chain leg looks geometrically forced, suspect the cap and --dbg.
- **Do NOT refit all ten shots with the new buckets without re-verifying S10** (780/700 regression).
  Refit s03+s15 only when needed; the other eight keep their typed6 chains.
- **f498 admits end-on orientations only inside the size band 0.7-1.45**; a side-on board there
  projects sz ~1.5-1.7 and spends the size/slope budgets. The END-key size relax (ctx.endSoft) is what
  lets the chain choose side-on; keep it.
- **The odd-lift sign-flip pays only when the raw yaw delta is near +/-180**; on ~80-deg legs it adds
  per-frame turn instead of saving it. typedSign negates roll AND pitch on an odd lift so side survives.
- **A board exactly edge-on (side dot ~0) is a degenerate borderline**: S03 f51 rawDot -0.0007 counts
  as "underside" though the top normal is perpendicular to the view. Do not hand-nudge a roll to chase
  a 1-frame borderline; it fights the box fit / chain.
- **External commits land mid-session**: `git log` at session start; a gate that did not exist at your
  baseline is that gate's task's work, not your regression - but never let a gate that PASSED at
  baseline fail.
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
- **T14b (next)**: `labels` FAIL - gift 66/72 card #f1ead9 vs #dbc3af (letters white #fffee6 on a dull
  tan card); stocking 222/231 cuff #ece4d2 vs #cdb5ac; snowman 108/114 scarf too low for the word;
  beanie 384/392 letters stay brown although info() glows; banner2027 513; plus seen: bell letters cut
  at 291, bell/wreath ribbons turn orange-red when lit (#d53729/#d65830; wreath original #6a001d), 2027
  digits doubled at 522.
- **T05c**: colour mean 12.3 vs limit 10, worst f134 24.2 - owned by T19/T20/T21 (the named frames are
  pose/decor/framing, not materials; T05b exhausted colour-only fixes).
- **T15 residuals (accepted)**: S10 cloud ~half as dense as the original at 357-360; S03/S04 spray a
  touch softer/taller; S02 long rider shadow still missing (T19); S15 522-525 carved rut = T16.
- **T14 residual**: gift TAG CARD albedo ~225 unlit vs original ~205 - T05c/T14b/T19.
- **T10c/T10 residuals accepted**: S04 board tilt wobble 83-88/97-101 (T19); S02 deck-on read at 32-40;
  boot SOLE PADS read as black rectangles where the deck is seen from above (T19); board BRIGHT pink vs
  deep crimson - colour; S08 stocking near-black at 219-229; S15 497/516 framing - T21; S12 tree mass +
  hard shade band 424-454 - T19/T21. S15 side-on hop at 498-501 (long board vs original's stub) is the
  accepted cost of the calm chain.
- **T05b residuals**: f258 fir, S01 fir, S02 glow look, pants #efe6d8. T13: f456 house sign partly
  occluded (T21). T10b residuals: S03 f54 root y; S11 361 board floats 0.133; S06 169 board edge-on;
  stretched legs cover boot top.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (convention ambiguous, page never
  reads it).
- Seen on sheets: no trail lights/labels/greeting in S17 (T16); S16 526 object row vs groove (T16);
  S12 near-foreground beanie at 420; inter-key nose swaps invisible at scale - accepted.