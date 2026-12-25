# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T09 (Poses S01-S08) is `[~]` PARTIAL (session 27). New pose channels exist and are reset in
`applyShot` (src/main.js): `armL`/`armR` = [spread, pitch, twist] (spread opens the arm away from the
body via rotation.z = s*spread; pitch negative swings the arm forward; twist = rotation.y; rest hang =
[0.16,0,0]) and `headTurn` = head rotation.y (look direction). First-pass keys typed for S01-S08 from
the sheets, plus orientation corrections: S04 78-96 body faces the camera (yaw -0.25..-0.5) with
boardYaw 3.0 side-on and boardOff re-rotated (the old fit had body side-on / face away); S03 60-77 yaw
eased to ~-0.05..-0.35, headTilt flipped to +0.25..+0.3 (old -0.8 tilted the head the wrong way),
right arm bent with the mitten at the chest; S07 192 yaw -1.6 (left profile, face visible), spin
unwrapped -1.6/-3.2/-4.6/-5.4, air arms tucked (0.35) after the body read x1.5-1.66; S06 right arm
bent-raised (1.2,-0.5) not a straight stick, folds tightened; S08 left arm down at 222/231, headTilt
0.15/0.1 (old 0.62/0.57 tilted the head back); S01 riderScale 0.85 + boardOff y 0.075 (start-gate
rider read x1.38-1.46); S05 headScale 1.15-1.25 (head read x0.68-0.78). check at end: contract/cuts/
repeat/place(p50 1.9 p90 4.9)/size 94%/horizon/glow/texts/player/own-work/errors PASS; colour 13.4
FAIL (same pre-existing line as session start; worst f134 25.5 vs 25.0 start - the S05 headScale
nicked the already-failing line, logged in decisions.md).

## Last session
Session 27 = T09 partial: added the arm/headTurn channels, posed S01-S08, fixed four wrong
orientations the fitter had left (S04 78-96, S03 60-77, S07 spin, S08 headTilt), added S01 riderScale
and S05 headScale. Verified with compare --zoom rider on S01-S08 (sheets looked at for S01,S02,S03,
S04,S06,S07,S08) and two full checks. NOT verified yet: the strips (motion), the S01 sheet after the
last riderScale edit, the last S06/S07/S08 tweaks.

## Measured numbers
- check session-27 start: colour 13.4 FAIL worst f120 24.5; place p50 1.9 p90 4.7; size 95%.
- check session-27 end: colour 13.4 FAIL worst f134 25.5; place p50 1.9 p90 4.9; size 94%.
  Per shot: S01 19.1 S02 18.8 S03 14.5 S04 15.7 S05 24.7 S06 13.3 S07 12.2 S08 13.4 (S09-S17 unchanged).
- Size out-of-gate now ~22 boxes (tool line 94%): the 19 known from session 26 (3 mislabeled wreath-
  ball "bell", heads 126/134/204/361/498, bodies 204/211/309/361/240/315/321, boards 264/405/492/504)
  plus S07 170/174/192/198 body (airborne/spin framing reads, ~0.05-0.07 from the gate) and S02 body
  1.2-1.25 (camera framing, in gate). My sqrt-area reproduction of the gate is approximate; trust the
  tool line only.
- S02 body x+84..92 px / size 1.2-1.25 and S05 head y-72..-83: CAMERA framing residuals (rider too
  close / head too high), not pose. S02 place mean went 4.3 -> 5.8 after headTurn (head box centre
  shifts with the turn); still inside the place line.

## Rubric scores
Not reviewed (T09 is a pose task; the rubric is scored in T18-T21).

## Calibration (how the colours were chosen - reuse this)
`python3 scripts/pipe.py inv <rendered hex>` gives the scene hex that renders as it (ignores bloom);
`fwd` goes the other way. Chain: exposure 1.1 -> per-channel ACES fit -> contrast 1.02 -> sat 1.05 ->
sRGB (src/film.js COMP_FRAG). Per-shot `sky.top` hexes in the shot files are scene hexes: keep in sync
if film.js post knobs change. Snow albedo is a WEAK lever alone; sunInt moves sunlit snow predictably.
`scripts/rows.py STILL.jpg ORIG.jpg y0 y1 ...` prints band means (left/right deltas only).
Row depth from a sheet: a tree base at r px BELOW the horizon means D = camHeight*1758/r px;
crown height px = 2*s*1758/D; crown width px = 0.62*sx*height.

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room). **Never run two
  film.mjs commands in parallel** (a second run hangs while the first runs).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box IS counted but its
  centre is biased inward; some place error is unavoidable, don't chase below ~2%.
- **A covered box is trimmed where the rider hides it: only the centre row is true - never its centre-x or height.**
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot` (yaw, lean, boardRoll, boardYaw, boardPitch,
  headTilt, headTurn, armL, armR, boardOff, boardScale, riderScale, headScale). Add new ones there too
  or `repeat` will fail.
- **applyLight must reset every light position it touches (sun AND sky) each applyShot**: film.js lens()
  re-derives the wobble base from the positions, and a position left from placeLight() drifts between
  shots (this caused repeat 1.70 in session 18).
- Never start `Audio.play()` at page load; the page must never request a missing file (>=400 = page error).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- S16/S17 look steeply down (up to 68.8 deg): up vector (0,1,0) is still fine.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera,
  +PI/2 faces picture-right; lean + tips toward -x; headTilt + tips head top toward -x (picture-left);
  headTurn + turns the face toward picture-right; arm pitch negative swings the arm FORWARD.
- **The rig has NO elbow**: bent arms are approximated by spread+pitch. Measured original body boxes
  are narrow (w/h 0.46-0.98): straight T-pose arms read x1.4-1.7 and blow the size gate. "Mittens
  forward at the hip" = spread 0.3-0.75 + pitch -0.8..-1.0; "arms folded in front" = spread 0.12-0.35
  + pitch -1.2..-1.25 (fold spread >0.3 makes the upper arms tilt out and widen the box).
- **Changing a shot's root yaw requires re-rotating the local boardOff by -(new-old) yaw** to keep the
  world pivot (done for S04 78/90; check S03/S07/S08 if you touch their yaw again).
- `compare` prints per-box dx/dy and size; By-shot place in `check` is the MEAN over the shot's boxes.
- **The size gate and the horizon gate sample ONLY the keys.json key frames**; horizon is computed
  geometrically from the camera (not pixels), so sky/snow/tree colours never affect it.
- **Scaling a group about its own origin does not move its projected box centre.**
- **riderScale moves the boots whenever rk != 1** (fix boardOff y to ~0.5275-0.495*rk, i.e. +0.075 at
  rk 0.85); headScale does not.
- **A board with negative boardOff y sinks under the snow plane.** Keep boardOff y >= -0.02 on snow.
- **The fitter will use any free channel to fake sizes.** Lock pose channels you have set by eye in fitLock.
- The fitter's yaw is untrustworthy (S04 78-90 was body/board swapped; S03 60-77 face-away; S07 192):
  read facing from the sheets - goggle/muzzle visibility decides front vs back.
- RULE: whatever the fitters print must be typed into the shot files with a key at EVERY fitted frame.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- `keys.json` box names can be wrong (S09/S10 "bell" are wreath balls - never fixable by geometry;
  S09 264 bell 19.7% off and S10 327/333 bell are that mislabel - do not chase).
- Stand-in prop origins: bell bottom y 0.26; wreath/beanie/house sit on y 0. Real stand-in heights:
  beanie 0.79, house 0.78, wreath 0.86, banner cloth 1.81x0.42 centred y 1.36, tree 2.0 at s=1.
- **T03d: rider rig scaled 1.15 (capybara.js RIDER_SCALE); board has rocker tips.**
- **The original is NOT one consistent world**: use PER-SHOT scale (`scale` field) and per-shot
  `riderScale`/`headScale`; now also per-shot `snow` albedo and `sky`/`light`.
- DECOR: per-shot arrays `decor` drawn by `decorGroup`; `d.y` sinks (or with +y lifts), `d.sx` narrows,
  `d.f` frame window, `d.nosh` stops shadow casting, `t: "bank"` snow box, `t: "hill"` sphere,
  `t: "tree"` looks snowy/dark/glow (NO `d.c`). Instanced meshes per (look|nosh|variant), frustumCulled
  false; `d.f` windows work by zeroing instance matrices (userData.win entries with `.set`).
- **Lifting a decor row with +y makes the cones show their SUNLIT sides and exposes the brown trunk
  cylinders floating above the snow at diving camera angles (S12 f450): keep rows at y <= ~0.9 or sink
  them (trunk is inside the first tier cone only when y is small).**
- Each cut has its OWN camera; camera tracks need not be continuous between shots (S16->S17 must be).
- The S15 banner is clipped full-width at 498/501/522/525; S15 488-492 is a PAN (banner out of picture).
- `node_modules/three` symlink exists for Node-side three imports; gitignored.
- `scripts/solve-t03f.mjs` needs a plain cloth box stand-in (props.js makeBanner needs a DOM canvas).
- **Compare sheets on disk can be STALE.** Regenerate compare/strip after visual changes; `still` is ground truth.
- **Original tree bases sit ON the horizon line in every sheet** EXCEPT S09 f240-249, where the near
  row's bases are ~120 px BELOW it. For ROWS calibrate from top-span AND width in the same frame pair.
- Rider stand-in facts (T08): boot sole bottom body-local y -0.008 (top of sole 0.018, blue boot mass
  centre 0.085), deck top root 0.049 (board mesh y 0.032), head group at body-local 0.74, jacket lathe
  hem 0.27 / neck 0.645, arm groups at +-0.17 y 0.54.
- **T04/film.js**: scene renders LINEAR into a half-float target; post shader tone maps; stage() is
  unaffected. Light wobble re-renders shadow maps every drawing (48-sample seek ~0.3 s).
- **Reference frames are 3-digit padded**: reference/frames/060.jpg; `still` outputs are 4-digit.
- GLSL: `half` is a reserved word; `mulberry32()` returns a FUNCTION - use `makeRng()`.
- **three.js: `visible=false` objects do NOT cast shadows**; shade casters are visible meshes off-screen.
- **Shade-band geometry**: sun base dir (-0.85,0.31,0.495), elevation ~18 deg: shadow edge of a straight
  wall runs at dx/dz = -1.72 in world; a wall can never shade "left shaded, right sunlit" in a near
  foreground band (S01 foreground, S12 450-454 near band: proven by construction - T05b/T15 own those).
- **Shade casters with `f` are switched off outside the window by shadeWindow() in applyShot.**
- **Decor trees cast shadows by default**: set `nosh: true` where the original's trees stand lit.
- **The colour gate compares 90x160 downsampled Lab means in 144 cells**; zone strings top/mid/low are
  remake-minus-original per third of the picture height. Lab: L+ brighter, a+ = MORE RED (a- green),
  b+ = MORE YELLOW (b- blue). Use rows.py on stills to steer per band.
- **eval after seek shows the light positions RESET by applyShot, not the ones the drawing used**.
- **S02's sun glow**: the sky shader's halo must stay tight (pow 80 disc + pow 4 flat wash).
- tools/film.mjs was changed OUTSIDE this loop at 20:22 on session 21 (commit 1aedfd9); the loop never
  edits the tool.
- **Tree model balance (session 24, do not regress)**: cap = 45% of the layer (i=0: 50%) at r*0.85;
  shoulder pillows 0.26-0.34 r; second ring only on i<=2 at yTop-0.55h; baubles 0.045-0.07; fir tint
  #c9dcd0 over the #5d8a62 needle canvas.
- **S03: do NOT enlarge or close the S03 tree row** - the sheet-matched bigger row cost colour
  14.6 -> 15.7 (f54 25.4). Session-23 values stand.
- **S14: one row of 8 trees at z -46..-51 s 4.3-4.5**; **S11 row x -12..6**; **S09 sx 0.7-0.9**.
- **The original's tree look changes with distance**: close green-dominant, far white spires; the 45%
  cap + shoulder pillow is the compromise; do not "fix" it toward either extreme again.
- **S15's 498-525 horizon row is partly hidden behind the banner cloth** - matches the original; do not
  "fix" it by raising the row.
- **HEAD (session 25, do not regress)**: goggle lens stays a shallow eye-band visor clearly in FRONT of
  the face, opacity ~0.16 + depthWrite false; hood rim hole wide (torus 0.12/0.026); NO strap over the
  crown; carved T = two dark capsules; eyes thin dark dashes.
- **BOARD (session 26, do not regress)**: span 0.88, width 0.22, rocker `4.0*(|x|-0.26)^2` (~0.145
  side-on height = the measured silhouette). Texture v-bands fixed by sectionPoints() order (bottom 8,
  right rim 3, top 8, left rim 3); repaint bands if the section order changes.
- **Pose channels (session 27, do not regress)**: armL/armR/headTurn as above; spread>~0.9 on a
  body-facing-camera shot widens the body box past the size gate unless the original's arms are
  really extended (S02/S05 are - the original shows horizontal arms there).

## Known problems / blockers
- Colour mean 13.4 vs T05b's <= 12; worst f134 25.5 vs 17. Named owners:
  - S05 24.7: close-up in the original, full body here = camera (T09 left the camera alone; a dolly-in
    would fix head y-72..-83 and size x0.68-0.78 but was NOT done - headScale only partly covers it).
  - S02 18.8: rider reads x+84..92 px / size 1.2-1.25 = camera too close (framing, T09-adjacent);
    top-right glow wash = bloom (T05b); missing long rider shadow (T15).
  - S01 19.1: foreground shade band rows ~750-1280 too dark/full-width (T15 spray / T05b).
  - S04 15.7: top L+9..12 white canopy vs original darker forest (colour-only T05b) + giant pillow
    rolls (T19).
  - S12 10.5: 435-454 dive shade (T05b/T15). S13 16.3: props/banner colours (T11-T13).
  - S03 14.5: f54 entering gift (T11); row size/position residual (camera-owning pass).
- T09 residuals (accepted, to finish next session): strips S01-S08 not looked at; S01 sheet not
  re-looked after riderScale 0.85; S06/S07/S08 last arm/yaw tweaks not sheet-verified; S03 body/head
  x-35..-52 px at 72/77 (~0.1 world, root-position fit residual); S07 170/174/192/198 body and S02
  body size reads are framing, borderline in gate.
- T08 residuals (accepted): board-off-feet f351/f510 = T10/T15; board tip curl banana-like front-on;
  knee-pad ribs ladder-like at close range (T19).
- T06 residuals (accepted): S09 crowns not the original's lush wall; S04 giant pillow rolls; S03 row
  residual; S16 framing = T16; close-range trees a touch whiter (T05b/T19).
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); S16 526 object row vs groove (T16); S15 502-511 board detached under boots (T10/T15);
  S12 near-foreground beanie at 420 (placement).

## Next step
1. Finish T09: run `strip S01`..`strip S08` and compare motion with the originals (look at them);
   re-look `compare S01 --zoom rider` after the riderScale; sheet-verify the last S06/S07/S08 tweaks;
   fix whatever the strips show (arms snapping, wrong-side faces). Then tick T09.
2. If S02/S05 framing still reads wrong after strips, a small per-shot camera dolly is the remaining
   lever (it moves place; re-run check and keep the place line passing).
3. Whatever the task: run `node tools/film.mjs check` at start and end; colour must not exceed 13.4
   mean and no NEW failing line; player >= 50; size >= 90%.
4. If you touch the board, remember the session-26 dimension tie-in; the head, the session-25 balance;
   and the pose-channel reset list above.