# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15 (snow effects) is **DONE [x]**. Session 47 finished it: S10 glitter rebuilt, groove camera-plane fix, S02 sunPos
reverted, all six done-when sheets re-looked with the final code, full check run twice (out/check-t15-run1.log,
out/check-t15-run2.log). Two FAIL lines are NEW GATES from external commits that landed mid-session and mid-T15:
`steady` (commit aa22cdc, task **T10d** "the board turns calmly") and `labels` (commit 38b7b59, task **T14b** "names
you can read"); plus the pre-existing colour FAIL. Every line that passed at session start still passes.

effects.js now: groove ribbon (stops at the camera plane AND at the jump windows), spray/burst/crumb/mist pools
(soft round sprite), glitter pool (CRISP round grains, normal blending, white, cap 1600, fixed world anchor `at`),
label sparkles (stars), goggle glint. All pure functions of t.

## Last session
Session 47 = T15 finish. Order: handoff -> baseline check (run1: colour 12.3, S02 18.0 = sunPos regression, steady
FAIL as predicted, rest PASS) -> reverted s02 sunPos y 0.30->0.16 -> looked at reference 346/350/352/354/357/360:
the S10 cloud is crisp round grains at the LEFT EDGE, not stars at the take-off point -> eval proved pathAt(345)
projects to (43%,100%) at f354 and the solved snow point [-7.55,-36.93] holds x 7.8-8.3% at 350-360 (mean distance
45.4 m, so grains ~0.07 m) -> rebuilt glitter (grainTex, `at`, spread widens with u, n 1500/1600 cap, window
348-360 life 24, size 0.07, burst life 12) over four compare S10 rounds until the sheet agreed -> S12 strip showed a
full-screen band: eval showed groove tail samples behind the camera (NDC y -120%) -> camera-plane break in the
groove loop + S12 groove w 0.22 step 0.8 -> f446/f454 full-res stills clean (the "wide band" in thumbnails was
mostly the shade edge) -> S03 strip, S04-2, S06-2, S15-3 re-looked (no regression from the global cut) -> final
check (run2) -> tasks/decisions/handoff/commit. Mid-session external commits aa22cdc (steady/T10d) and 38b7b59
(labels/T14b) landed; run2 shows their gates failing on their own lines.

## Measured numbers
- run1 (session start, wiring in place, before the sunPos revert): colour 12.3/24.2 with S02 18.0; steady FAIL;
  slope PASS 3/78; everything else PASS.
- run2 (final, out/check-t15-run2.log): repeat 0.00; place p50 1.1/p90 4.6; size 94%; horizon 94/94; ground 0/242;
  side 0/46; slope 3/78; boots 259/259; glow/texts/player 60 fps/own work/errors PASS; colour FAIL 12.3/24.2
  (pre-existing; S02 back to 16.9, S15 10.8 vs baseline 10.5 = the veil/crumb whites); steady FAIL (T10d: totals
  S10 2345 deg etc., 152/517 frames over 20 deg, length x0.55 at 498 / x1.43 at 452); labels FAIL (T14b: gift 66/72,
  snowman 108/114, stocking 222/231, beanie 384/392, banner2027 513 - causes named in the task text).
- Glitter eval at f357: 802 particles, all in frame, mean distance 45.4 m, mean size 0.039 (before the 0.07 tune).

## Rubric scores
Not reviewed (T15 is an effects task; rubric scored in T18-T22).

## Calibration (reuse this)
- **T15 glitter recipe v2 (session 47)**: window {f0,f1,n,life,spread,colH,size,op,at:[x,z],seed}. `at` = fixed
  world point on the snow when the column is not at the take-off point; solve it by unprojecting the wanted screen
  NDC onto y=0 at the shot's mid frame with eval, then check its projection across the window. Grain size in metres
  must match the REAL camera distance (eval meanD first): at 45 m, 0.07 m reads 2-6 px. rr widens with u as
  (0.12+1.5u)*(0.35+0.65h)*spread*2; py = 0.05 + colH*(0.15+0.85h)*(0.3+0.7u); crisp grainTex, normal blending,
  white; keep the twinkle floor >= 0.7. The 345 ground burst must stay short (life ~12) or it leaves a soft blob
  mid-frame through the whole jump.
- **T15 groove**: stops at the camera plane (dot(sample-cam, forward) < 0.2) and at jump windows; per-shot w/step by
  camera distance: side/close shots 0.5-0.6 with step 2.4, S12's high dive 0.22/0.8 (the original's S12 trail is a
  thin ~5 px line). y = 0.015; it sinks into the snow lumps at close range - do not raise y to fight that.
- **T14 glow recipe (do not regress)**: applyGlow in main.js is the only place that writes label colour/halo/light
  and the goggle/ring emissives; glowAt ramps stay 2; the label light stays offset 0.28 m towards the camera;
  LIT #ffcf80, boost (1 + 1.4 g); halo sprite additive at tag z +0.02.
- `node scripts/fit-t10c.mjs` re-fits boards (25 s); `--tracks` HALF-WIRED. Read per-term --dbg, never the total.
- The fit determines boardYaw only mod pi; route legs around camera-facing stubs through the complement arc.
- Pitch limit +/-0.125 outside jumps; tilt rounded, fails > 7. Side physics: -cos(yaw)*sin(roll)*dz dominates.
- Ground trick NOT idempotent: reset rider.root.scale to RIDER_BASE every applyShot; the trick is off inside
  JUMP_FRAMES [[167,184],[346,360],[503,516]] (w=1 -> k=1).
- Tool gates: onSnow = f<501 outside JUMPS +-2; ground EVERY 2ND frame, yaw-invariant; slope/side on key frames only
  (+ the ten camera-facing string-slope keys); S02 has NO side target; glow gate reads __film.info().glow with
  2-frame ramps; `steady` (T10d) reads board matrix columns every frame; `labels` (T14b) reads lettering in 14
  key frames against the original's clarity.
- Montserrat 800 text metrics; the check's 90x160 10x10-cell Lab diff is the only unbiased colour reader; `still`
  only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN; compare panels are HALF the sheet
  width; PIL means on reference/frames vs shots/still compare small regions.

## Gotchas (carry forward every one that still applies)
- **External commits land mid-session** (aa22cdc steady/T10d, 38b7b59 labels/T14b both arrived while T15 was open):
  `git log` at session start; a gate that did not exist at your baseline is that gate's task's work, not your
  regression - but never let a gate that PASSED at baseline fail.
- **Screen-y reasoning about ground position is unreliable when the camera tilts up**: the tilted-up S10 camera puts
  the snow at y~62% at ~45 m. Unproject (eval) instead of eyeballing distances; measure particle meanD before
  tuning sizes.
- A ribbon/line that straddles the camera plane projects as a band across the whole screen: always cut at the
  camera plane (groove does now; keep it for any future trail geometry).
- pointCloud pools: `pc.used` is the live count, `pc.n` is the cap (eval reads geo.drawRange.count); n > cap silently
  drops particles.
- The glitter column and ground bursts need a correct anchor: pathAt inside a jump window is IN THE AIR; a fixed
  world `at` is right when the original's effect is not at the take-off point (S10). Measure, then choose.
- effects read `mod.fx` and the rider tracks; if you change a shot's rider pos track the groove/spray follow.
- Point sizes need uScale per frame (fov differs per shot). `window.__fx.dbg` exposes gmesh/pools for eval
  debugging (gmesh is a Mesh: .geometry, pools have .geo).
- **T14**: the lit look lives in applyGlow (main.js), withLabel/haloTexture (props.js), goggleRimMat/ringMat
  (capybara.js); the label light is ONE shared PointLight offset towards the camera.
- **T10c**: board Euler order YXZ; board channel values are the session-41/42 fit + session-43/44 waypoints; any
  re-sign must be verified with a check; fitLocks hold the track for the offline fitter only.
- The board canvas texture needs `tex.flipY = false` (capybara.js boardTexture).
- Start Chrome only through `tools/film.mjs`; NEVER run two film.mjs commands in parallel; never pkill.
- With `?film=1` the page must not run its own drawing loop.
- A `covered` box is a rough guide; a CLIPPED box counts but its centre is biased inward.
- Shot tracks are keyed in FRAMES; applyShot converts seconds to frames.
- Every rider pose channel is reset every applyShot; add new ones there or `repeat` fails.
- applyLight must reset every light it touches each applyShot; applyGlow resets the label light (intensity 0).
- Never start Audio.play() at page load; the page must never request a missing file.
- `check`'s glow boundaries need ramp = 2.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera, +PI/2 faces
  picture-right; lean + tips toward -x; headTurn + turns the face toward picture-right; arm pitch negative swings
  the arm FORWARD; armL is body-local x -0.17.
- Arm sides rotate with yaw: project local +/-x through the yaw before assigning.
- The rig has NO elbow/ankle/knee; riderScale pivots at the body centre; headScale does not move the head centre.
- Changing lean at a key slides the fitted head/body ~0.74*Delta-lean world units; re-centre by hand.
- boardOff is root-local: re-rotate by -(new-old) yaw when yaw changes.
- The fitter's numbers compensate whatever orientation the pose had; fitLock only constrains the offline fitter.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- keys.json box names can be wrong (S09/S10 "bell" at 327/333 are wreath balls; 264/300/345 bell clipped).
- Stand-in/real prop origins: bell bottom rides at track y 0.30 on a decor heap; wreath/beanie/house sit on y 0.
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; a decor tree between camera and rider
  hides the rider at far keys (S01); lifting a decor row +y exposes trunk cylinders (keep y <= 0.9).
- Each cut has its OWN camera; camera tracks need not be continuous between shots (S16->S17 must be).
- The S15 banner is clipped full-width at 498/501/522/525; 488-492 is a PAN.
- `node_modules/three` symlink exists for Node-side imports; gitignored.
- film.js: scene renders LINEAR into half-float; bloom bright pass threshold 1.1 knee 0.8; GLSL `half` reserved;
  makeRng() not mulberry32().
- three.js: `visible=false` objects do NOT cast shadows; shade casters with `f` switched off by shadeWindow().
- Decor trees cast shadows by default: nosh: true where the original's trees stand lit.
- HEAD (session 25): goggle lens shallow visor in FRONT of the face, opacity ~0.16 + depthWrite false; NO strap
  over the crown; carved T = two dark capsules; eyes thin dashes.
- BOARD (session 26/43): span 0.88, width 0.22, rocker 4.0*(|x|-0.26)^2; use normals to decide which face shows.
- T11: snowman/bauble carry INNER groups at 0.72/0.83; measure a rendered box with eval before trusting file dims.
- T12: bell STANDS SUNK IN A SNOW HEAP (track y 0.30); stocking toe points picture-LEFT; ribbon ends horizontal
  swallowtail ExtrudeGeometry; gold crown stays.
- T13: house roof thin brown tiles with snow on the UPPER slope only; banner digits gold MeshStandardMaterial.
- T05b: withLabel sets mesh.material.color to its third argument; golds warm because metalness <= 0.4; tree fir
  desaturated grey-green.
- Stale stills lie; compare panels are HALF the sheet width; size/horizon gates sample ONLY keys.json key frames;
  scaling a group about its own origin does not move its projected box centre.
- The measured boxes, not the project.md size table, decide model scale.

## Known problems / blockers
- **T10d (next)**: `steady` FAIL - board turn totals S03 561/S04 850/S06 762/S07 725/S08 247/S09 420/S10 2345/
  S12 1032/S14 271/S15 928 deg (limits in the task); 152/517 frames over 20 deg (worst S10 96 at 359, S15 88 at
  503, S12 70 at 395); length x1.18 S01 9, x1.40 S07 204, x1.33 S09 240, x1.43 S12 452, x1.33 S13 455, x0.55 S15
  498 (the boardScale dips). The task's method (list all fitting yaw/roll pairs per key, dynamic-program the
  calmest chain, type without pi jumps) is written down there; strips must be of NEIGHBOURING frames.
- **T14b**: `labels` FAIL - gift 66/72 card #f1ead9 vs #dbc3af; stocking 222/231 cuff #ece4d2 vs #cdb5ac; snowman
  108/114 scarf too low for the word; beanie 384/392 letters stay brown although info() glows; plus seen: bell
  letters cut by something at 291, bell/wreath ribbons turn orange-red when lit, 2027 digits doubled at 522.
- **T15 residuals (accepted)**: S10 cloud ~half as dense as the original at 357-360; S03/S04 spray a touch
  softer/taller; S02 long rider shadow still missing (T19); S15 522-525 carved rut = T16 geometry groove.
- T14 residual: gift TAG CARD albedo ~225 unlit vs original ~205 - T05c/T14b/T19.
- Colour mean 12.3 vs limit 10, worst f134 24.2 - T05c via T19/T20/T21.
- T10c residuals accepted: S04 board tilt wobble 83-88/97-101; S02 deck-on read at 32-40; boot SOLE PADS read as
  black rectangles where the deck is seen from above (S07 204/211, S08 all, S12 393-450, S14 all, S02 36-40) - T19;
  board BRIGHT pink vs deep crimson - colour; S08 stocking near-black at 219-229; S15 497/516 framing - T21; S12
  tree mass + hard shade band 424-454 - T19/T21.
- T05b residuals: f258 fir, S01 fir, S02 glow look, pants #efe6d8. T13: f456 house sign partly occluded (T21).
- T10b residuals: S03 f54 root y; S11 361 board floats 0.133; S06 169 board edge-on; stretched legs cover boot top.
- T12/T11/T10/T08/T06 residuals accepted: see the session-40 list.
- Seen on sheets: no trail lights/labels/greeting in S17 (T16); S16 526 object row vs groove (T16); S12
  near-foreground beanie at 420; inter-key nose swaps invisible at scale - accepted.

## Next step
1. `git log --oneline | head` FIRST: external commits have landed mid-session twice; expect new gates/tasks.
2. **T10d** is the next task (first `[ ]` with no unfinished deps; T14b and T05c wait behind it or interleave as
   their gates dictate): pass `steady` with the dynamic-programming chain method, then neighbouring-frame strips of
   S03/S04/S06/S07/S10/S12/S15.
3. Then T14b (labels), T16 (closing map + the S15 522-525 rut), T17 (music), then the reviews T18-T22.