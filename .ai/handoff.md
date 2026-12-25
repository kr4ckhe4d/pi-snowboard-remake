# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15 (snow effects) is **PARTIAL [~]**. Session 46 built the whole effect system and tuned it on stills, but did NOT
finish its done-when and did NOT re-run `check` after the wiring.

Built (all pure functions of t, seeds via hash1 + the shot tracks):
- **src/effects.js** (new): groove ribbon (canvas texture: shadowed centre band + subtle crumbly white edges, fades
  to the tail; width jittered per sample; stops at the jump windows via `samplePath` returning null), spray/burst/
  crumb/mist pools (soft round sprite, normal blending), glitter + label sparkles (four-point star sprite, additive),
  goggle star glint sprite. Point shader: `gl_PointSize = aSize * uScale / -mv.z`, uScale = 640/tan(fov/2).
- **main.js wiring** at the end of applyShot: `anchor` = board world position AFTER the ground trick
  (`rider.board.localToWorld`), `vel` = (pos(tf+1.5)-pos(tf-1.5))/0.1, `pathAt(fk)` = the rider pos track (ground
  events ask it for the take-off point because the velocity REVERSES in the air), `samplePath` re-runs the ground
  trick per past frame (h approximated as root.y + boardOff.y - 0.03, k clamped like the trick), `labels` from
  applyGlow (labelSlots: world pos + glow). `window.__fx = effects` is a debug handle (dbg: gmesh/pools/glint).
- **fx windows per shot**: s01 mist; s02 glint + light groove; s03/s04/s06/s10 spray + groove (s06 burst 167 ground,
  s10 burst 345 ground + glitter column 344-360); s07 burst 184 + spray; s08 spray; s11 burst 361 + spray; s12 fan
  spray + groove; s15 crumbs 503-508 + veil spray + groove.

Sheets looked at this session (compare): S03-2, S04-2, S06-2 spray at the right place and comparable size (remake a
touch softer/taller); S10-4 glitter column PRESENT but far too sparse vs the original at 351-360; S12-3 only frame
454 on the sheet (fan window 398-426 verified on the f405 still: fan rises up-right, ok); S15-3 veil + crumbs good.
Stills looked at: f40 glint on the lens (was too high, lowered to head-local (0.09,0.03,0.17)), f70, f108, f153,
f357, f405, f510.

## Last session
Session 46 = T15. Order: handoff/tasks -> baseline check (out/check-t15-base.log: colour pre-existing FAIL 12.2/24.2,
everything else PASS) -> read spray.jpg + frames 040/108/346 -> wrote effects.js + wiring + fx -> debug rounds:
red-material test proved the groove draws (projection dump showed it spans 277,772 -> 624,706 on screen; the far
samples clamp because the rider track starts at 78) -> glitter anchored to pathAt(te) instead of velocity
extrapolation -> spray made crumbly (size 0.16, turb, grains sub-window) and low (lift 0.9, grav 2.6, life 18) ->
compare S03/S04/S06/S10/S12/S15 sheets looked at -> last edit (glitter n 900, tw floor 0.55, size 0.12, off -0.4)
NOT re-sheetsed -> tasks/decisions/handoff/commit.

## Measured numbers
- Baseline check (session start) = out/check-t15-base.log: ground 0/242, slope 0/68, side 0/46, boots 259/259,
  place p50 1.1/p90 4.6, size 94%, horizon 94/94, glow/texts/player/own-work/errors PASS, colour pre-existing
  FAIL 12.2 mean / 24.2 worst f134. By-shot: S02 16.9, S05 22.5, S10 11.6, S12 10.7, S15 10.5.
- NO full check has been run since the effects wiring. FIRST THING next session: `node tools/film.mjs check` and
  compare against out/check-t15-base.log. Risks: (a) the S02 light change sunPos y 0.16 -> 0.30 (long-shadow test)
  may move S02's 16.9; (b) spray/groove white/dark pixels may move the colour gate either way; (c) player fps
  (particle CPU update) should be fine but confirm.

## Rubric scores
Not reviewed (T15 is an effects task; rubric scored in T18-T22).

## Calibration (reuse this)
- **T15 recipe**: spray windows in the shot files carry {f0,f1,n,life,size,push,lift,grav,lat,turb,op,seed};
  `grains` sub-window is automatic (size*0.3, push*1.7, n/2). Bursts take `ground: true` to emit at pathAt(te) on
  the snow. Glitter window: {f0,f1,n,life,spread,rise,colH,size,op,off,seed} - the column stands at pathAt(te)+off,
  height colH*pow(hash,1.3)*(0.25+0.75*u). Keep twinkle floor >= 0.5 or the column reads sparse.
- **T14 glow recipe (do not regress)**: applyGlow in main.js is the only place that writes label colour/halo/light
  and the goggle/ring emissives; glowAt ramps stay 2; the label light stays offset 0.28 m towards the camera;
  LIT #ffcf80, boost (1 + 1.4 g); halo sprite additive at tag z +0.02.
- `node scripts/fit-t10c.mjs` re-fits boards (25 s); `--tracks` HALF-WIRED. Read per-term --dbg, never the total.
- The fit determines boardYaw only mod pi; route legs around camera-facing stubs through the complement arc.
- Pitch limit +/-0.125 outside jumps; tilt rounded, fails > 7. Side physics: -cos(yaw)*sin(roll)*dz dominates.
- Ground trick NOT idempotent: reset rider.root.scale to RIDER_BASE every applyShot (already done); the trick is
  off inside JUMP_FRAMES [[167,184],[346,360],[503,516]] (w=1 -> k=1).
- Tool gates: onSnow = f<501 outside JUMPS +-2; ground EVERY 2ND frame, yaw-invariant; slope/side on key frames
  only; S02 has NO side target; glow gate reads __film.info().glow with 2-frame ramps.
- Montserrat 800 text metrics; the check's 90x160 10x10-cell Lab diff is the only unbiased colour reader; `still`
  only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN; PIL means on reference/frames vs
  shots/still compare small regions.

## Gotchas (carry forward every one that still applies)
- **T15 (session 46)**: effects read `mod.fx` and the rider tracks; if you change a shot's rider pos track the
  groove/spray follow automatically. The glitter column and ground bursts need `pathAt` (velocity reverses in the
  air). The groove stops where `samplePath` returns null (jump windows); samples before the shot's first key CLAMP
  (the ribbon folds - acceptable, it is short). Point sizes need uScale per frame (fov differs per shot).
  `window.__fx.dbg` exposes gmesh/pools for eval debugging (project vertices with cam.position.constructor).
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
- **T15 open items (the next session's work)**: (1) S10 glitter column too sparse on the S10-4 sheet at 351-360 -
  tuned but NOT re-sheetsed; look at compare S10 again and at stills f351/f354/f357; if still weak, raise n and the
  twinkle floor or widen `off` into frame. (2) Full `check` NOT run since the wiring - run it FIRST and compare to
  out/check-t15-base.log; if S02 colour regressed from the sunPos y 0.30 change, revert to 0.16 (the long-shadow
  attempt is optional polish, the shadow is still missing either way - the shadow camera at a ~9 deg sun needs
  diagnosis: shadow map bounds +-16 around the focus may clip a 10 m shadow, or the grazing angle + normalBias eats
  it; a test with sunPos y 0.3 should have shown it - it was never looked at). (3) S02's missing long rider shadow
  stays open until diagnosed. (4) S12 fan verified only on f405; glance the S12 strip. (5) The spray plumes read a
  touch softer/taller than the original on S03/S04 - acceptable, only touch if the sheets disagree after the check.
- T14 residual: gift TAG CARD albedo ~225 unlit vs original ~205 - T05c/T19.
- Colour mean 12.2 vs limit 10, worst f134 24.2 - T05c via T15/T19/T20/T21.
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
0. **An external commit aa22cdc landed mid-session-46 and added tool gates `turn`/`spin`/`length`/`endOn`
   (task T10d, "the board turns calmly") and a new task entry in .ai/tasks.md.** out/check-t15-base.log PREDATES
   them: the next `check` run will show those lines for the first time; a failing new gate is T10d's work (board
   turn-rate between frames, board length between frames), not necessarily a T15 regression. T15 [~] is still the
   task to finish first (partial-first rule), but expect the new lines in every check from now on.
1. Run `node tools/film.mjs check` FIRST; compare every line to out/check-t15-base.log (colour pre-existing
   12.2/24.2; S02 was 16.9). Fix any regression the effects caused (suspects: S02 sunPos y 0.30, spray whites,
   groove darks, player fps).
2. Finish T15's done-when: re-look compare S10 (glitter density), S12 (fan on the strip), S15; confirm repeat
   passes (it is in check); then tick T15 [x] only if all six sheets agree.
3. Then T16 (closing map and greeting), T17 (music), then the reviews T18-T22.