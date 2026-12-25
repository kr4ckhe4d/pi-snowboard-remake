# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T03d is `[~]` PARTIAL (session 12). The size gate went 72% -> 84% (311/370 in x0.75-x1.33); the place LINE
still passes (median 1.9, p90 4.5; limits 2.5/6). Three global stand-in changes, all committed:
- `src/models/capybara.js`: rider rig scaled **1.15** about the board (`root.scale.setScalar(RIDER_SCALE)`),
  fixing head (median 0.84->0.96) and body (0.90->1.02); board **rebuilt with rocker** - deck Box(0.55,0.045,0.21)
  + two tip Boxes(0.22,0.045,0.21) rotated `z = s*0.6` (ends turned up), ~0.95 long - fixing the flat side-on
  board group (20 boxes) and keeping spin frames from reading too big.
- `src/models/props.js`: **snowman** `g.scale.setScalar(1.3)` (3->6 in range). House/wreath scaling was tried
  then REVERTED (uniform scale broke shots where they were already right).

The residual 59 out-of-range boxes are PER-SHOT, not global, so 90% is not reachable by a global rescale:
spin/flyby boards read too big (orientation), the rider reads small in S04/S05/S07/S11/S15-early/S10-333 and
big in S10-309/S12/S13/S15-late (opposite directions), S17 house/wreath + banner2027 are map-scale, and 3 bell
boxes (S09 264, S10 327/333) are mislabeled wreath balls (unfixable). Scaling also pushed S02/S05 by-shot place
to ~4-5 (was <=1.1) because the taller head rises above the snow-pinned root; a track re-fit cannot lower it.
The residual is split into **T03d2**.

Session 12 work, all committed:
- rider scale + board rocker + snowman (above); `.ai/tasks.md` T03d ticked `[~]` with a note and T03d2 added;
  `.ai/decisions.md` records why each change and why house/wreath were reverted.

## Last session
Session 12 (this one): T03d as above (partial). Baseline at session start: size 72%, place passing (0.6/2.4),
S15 488/492 panned (T03e done). Now: size 84%, place passing (1.9/4.5), S02/S05 by-shot place regressed.

## Measured numbers
- check: place PASS (median 1.9, p90 4.5, 370 boxes, 0 missing); size 84% (limit 90); colour 20.4 (limit 10,
  worst 282 at 33.4); repeat 0.00; player 60 fps; console clean.
- Size by object (in/n): board 63/83 med 1.06, head 74/86 med 0.96, body 73/87 med 1.02, snowman 6/6,
  house 7/9, wreath 14/16, banner2026 16/17, banner2027 10/15, bell 13/16 (3 are wreath balls), gift 9/9,
  bauble 6/6, beanie 10/10, stocking 10/10.
- Place by shot (session 12): S01 2.5 S02 4.2 S03 1.9 S04 1.9 S05 4.9 S06 1.8 S07 2.2 S08 2.5 S09 2.2
  S10 ~2.6 S11 1.3 S12 ~0.8 S13 ~2.7 S14 1.6 S15 ~2.6 S16 1.7 S17 1.5. (S02/S05 regressed from the rig scale.)
- Furthest size still out: S10 327/333 bell x7.7/x9.5 (wreath balls), S15 513 board x2.27, S04 108 board
  x2.21, S10 327 board x1.99, S15 498 board x1.97, S06 150 board x1.96, S12 450 board x1.95, S15 510/513
  head x1.59/1.64, S12 426-454 house x1.5-1.7 (house NOT scaled now - these are from before revert? recheck),
  S17 560/594 house x0.52 wreath x0.60 banner2027 x0.74.

## Rubric scores
Not reviewed (T03d is geometry/places, not a review task).

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box (touching a picture
  edge) IS counted but its centre is biased inward; some place error is unavoidable, don't chase below ~2%.
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot` (yaw, lean, boardRoll, boardYaw, boardPitch,
  headTilt, boardOff). Add new ones there too or `repeat` will fail.
- Never start `Audio.play()` at page load; the page must never request a missing file (>=400 = page error).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- S16/S17 look steeply down (68.8 deg, not straight down): up vector (0,1,0) is still fine.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera,
  +PI/2 faces picture-right; lean + tips toward -x; headTilt + tips head top toward -x.
- `compare` prints per-box dx/dy (remake minus original, px) and size; By-shot place in `check` is the MEAN
  over all boxes of the shot; the GATE is overall median <=2.5 and p90 <=6.
- `node_modules/three` symlink exists for Node-side three imports (fit scripts); gitignored.
- fit-t02.mjs parameter order: [x,y,z, yaw, lean, boardYaw, boardPitch, boardRoll, headTilt, box, boy, boz];
  shot ids as argv. fitLock can lock any of those names per frame (box/boy/boz = boardOff). fit-props.mjs
  takes `id:prop` argv pairs. solve-t03b.mjs: ANCH worlds at the top.
- The fitter's yaw is untrustworthy (symmetric silhouettes): S13/S14/S15 lock yaw with `fitLock` by eye.
  In S15 boardYaw is ALSO locked by eye.
- The fitter's y limit is [-0.1, 2.6]; S12-S14 lock y=0; S15 needs y free but the fitter fits y ~0.
- The fitter can fall into a local minimum when the current track is far from the good basin; seed the
  tracks with the analytic prediction first (azimuth from box centre x and camera yaw, distance from body
  box height: d = 1757 * bodyRealHeight / boxHeight) and re-run.
- RULE: whatever the fitters print must be typed into the shot files with a key at EVERY fitted frame for
  EVERY declared channel, or interpolation silently replaces it.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- `keys.json` box names can be wrong (S09/S10 "bell" are wreath balls - never fixable by geometry).
- Stand-in prop origins: bell bottom y 0.26; wreath/beanie/house sit on y 0. Real stand-in heights: beanie
  0.79, house 0.78, wreath 0.86, banner cloth 1.81x0.42 centred y 1.36 (posts at x +-0.95, balls to y 1.87 -
  the posts are `extras`, never in the measured box), tree 1.95 at s=1. Snowman now scaled 1.3.
- **T03d: the rider rig is scaled 1.15 (capybara.js RIDER_SCALE) and the board has rocker tips.** The size
  gate compares sqrt(remake area / original area); size is LINEAR. Global rider scale fixes head/body medians
  but raises the head above the snow-pinned root, regressing S02/S05 place - do not "fix" S02/S05 by lowering
  the rider (board must stay on snow); it needs per-shot scale or camera work (T03d2).
- **The original is NOT one consistent world**: things read different sizes in different shots, so a GLOBAL
  prop scale (house/wreath) breaks some shots while fixing others. Use PER-SHOT scale for map props (T03d2).
- DECOR: per-shot arrays `decor` drawn by `decorGroup` in main.js; `d.y` sinks, `d.f` = frame window.
- Each cut has its OWN camera; camera tracks need not be continuous between shots (but S16->S17 must be).
- The S15 banner is clipped full-width at 498/501/522/525 - banner-only camera solves are degenerate there.
- The map world (13.5 m course) is shorter than the original's (~30 m implied); objects read small for the
  map scale (S17 house x0.52, wreath x0.60) - that is T03d2's map-scale work, do not "fix" the course scale.
- s15 camera path is deliberately bumpy (per-key solves); if you smooth it, re-check every banner box.
- S15 488-492 is a PAN (camera yaws ~19-26.5 deg right, banner out of picture); the rider world track follows
  (x ~3 m at 488-492). Don't "correct" it back toward the course axis.
- At 488/492 a yaw >= ~17.6/26.5 deg is the minimum that clears the banner posts; keep ~1.5 deg margin.

## Known problems / blockers
- T03d2 (residual size): per-shot rider scale for S04/S05/S07/S11/S15-early/S10-333 (small) and
  S10-309/S12/S13/S15-late (big); spin-board pitch/yaw orientation (S04 108, S06 150, S10 327-357, S12 450,
  S15 498/510/513); map-scale S17 house/wreath + banner2027; re-fit S02/S05 place. Target size >= 90%.
- T03f: camera pitch of S15/S16 + skyline of S09-S11 (added from outside the loop) - a NEW `horizon` check
  line; read it before assuming the place numbers above are the whole story.
- Seen on sheets, later tasks: flat dark tree cones vs snow-laden spruces (T06); grey-brown snow/sky (T05);
  no groove/spray behind the board (T15/T16); no trail lights/labels/greeting yet in S17 (T14/T16); rider
  stand-in poses (T08/T10); S16 526 shows the object row where the original shows the groove (T16).

## Next step
T03d2 (residual size gate): add per-shot rider scale and spin-board orientation fixes, map-scale S17
house/wreath/banner2027, re-fit S02/S05 place; run `node tools/film.mjs check` and read the per-box sizes;
target size >= 90% with the place line still passing and no previously-passing by-shot place failing.
Check the new `horizon` line (T03f) status first so you know which lines already pass.