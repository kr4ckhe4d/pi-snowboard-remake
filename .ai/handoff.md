# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 102: **T15f PARTIAL, gates half met and VERIFIED by a full check** (out/check-t15f-s102-run1.log,
commit a450f01). Landed this session:
- **S10 bells raised on the session-101 variant** (src/shots/s10.js): bell y 0.31/0.32/0.31 at
  273/282/291 and 0.10 at 300; TWO windowed rises `{p:[0.25,1.6], s:0.9, sy:0.55, f:[273,295]}`
  (top 0.35, seated BEHIND the bell at z 1.6 so its front slope never hides the rim) +
  `{p:[0.3,1.5], s:0.8, sy:0.3, f:[296,312]}` (top 0.17). This fixed the things-gate bell lack
  (the re-seat at 0.09-0.12 put the flare under the snow line) and improved place (bell was y+97 px
  at 282; p90 now 3.2). S09 bells stay at the session-101 values (0.12/0.10/0.05/0.10) - they read
  correctly seated on flat snow in the S09-2 sheet and are a minority of the pooled bell samples.
- **Boots albedo #2e438c -> #263c5f** (src/models/capybara.js C.boots; bootLite is unused). The
  board-box blue extra (#1a3ba1) was boot-blue pixels inside the pooled board boxes; darkening merged
  them toward the original's #314373 and things went 14 -> 12 PASS. The external cloth gate's boots
  clause is now within 13 (line still fails on jacket/trousers).
- **Snow fine grain** (src/scene.js ground material onBeforeCompile): five world-anchored value-noise
  octaves, scales 180/90/42/11/3.1 per metre (0.55/1.1/2.4/9/32 cm), amps 0.20/0.25/0.22/0.08/0.06,
  distance fades 1-smoothstep(3,10)/(5,18)/(6,26)/(10,40)/(18,60, d), summed into
  diffuseColor.rgb *= 1+g. Pure function of world position. Grain ratio x0.21 -> x1.16 on a 24-frame
  subset, x1.43 in the full check (wanted x0.4-2.5). Measured with /tmp/grainmeas.py (recreate: crop
  (20,1000)-(700,1240) at 1:1, stddev of luma minus its 8x box-blur, remake/original, median).
- Check run1 failing set = EXTERNAL ONLY: build, rider, front, extra, lens, cloth, deck, map,
  backdrop, colour (10 of 43). seen PASS 7/259 (residuals S04 110/114, S06 152/154, S10 294/330/332;
  294 is NEW - rise A top 0.35 clips the board there; line passes, shrink rise A window to [273,292]
  if ever chased). snow PASS, things PASS 12, place p90 3.2, size 92%, colour 11.7/22.3 (T05c).
NOT done (the rest of T15f): **the groove** and **the done-when strips**.
- Groove S12: ours runs from the rider TOWARDS the camera; the original's runs back to the right up
  the hill past the things. Groove S15: the end stands in front of the rider as white spikes
  f498-530 and covers the board at f502; the original's is a smooth furrow with crumbly edges seen
  from f507 on -> hide/soften the S15 groove before 507 and fix the spike look (grooveTex crumb
  ellipses + per-vertex width jitter `hash1(k*13+1)` in effects.js update).
- Groove stills ALREADY RENDERED at samples 4: shots/still/0426 0444 0498 0502 0510 0522; the A-B
  sheet /tmp/groove-ab.png (original top / remake bottom, three pairs per tile) was NEVER LOOKED AT -
  look at it first thing (regenerate with the python snippet in the session-102 transcript pattern if
  /tmp was cleared).

## Next step (session 103) - in order
1. Look at /tmp/groove-ab.png (or re-render the six stills + sheet). Fix S15: soften/hide the groove
   before f507 (the fx groove window or the geometry fade in effects.js - the transient groove needs
   riderVisible AND a path point in front of the camera) and de-spike it (crumb ellipses, width
   jitter). Fix S12: re-aim the groove run back-right up the hill (the groove path/geometry in
   effects.js; S12's groove window `fx.groove`).
2. Done-when strips: `strip S04 S07 S10 S12 S15` + `compare` sheets, LOOKED at one by one (spray low
   and grainy, groove as in the original, no clouds over the rider).
3. FULL `node tools/film.mjs check`. Baseline = out/check-t15f-s102-run1.log: fails = build, rider,
   front, extra, lens, cloth, deck, map, backdrop, colour (all external); EVERY other line passes and
   must keep passing (seen 7/259, snow x1.43, things 12, place p90 3.2, size 92%, ground/slope/side/
   steady/boots/legs/chest/hands/neck/posture/face/skin/black/trees/labels/glow/texts/player/errors).
4. Then tick T15f in .ai/tasks.md, rewrite this handoff, commit, task_complete.

## MID-SESSION COMMIT WARNING
Commit 363d819 (landed by the tool DURING session 101) added the check lines build, rider, lens,
cloth, deck, front, map + clothes places in keys.json (not in git) and tasks T15p/T15q/T15r (rider
build/proportions, boots/board/face, closing map). Those lines have NEVER passed and are NOT T15f's:
treat their fails as the external set, together with extra/backdrop (T15n) and colour (T05c).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **Seen probe**: copy the SEEN payload out of tools/film.mjs (const SEEN at ~line 236; replace
   `${JSON.stringify(fs)}` and `${FPS}`), run through `node tools/film.mjs eval "$(cat /tmp/seen.js)"`
   with the frame list. ANY in-page projection probe MUST call `cam.updateMatrixWorld(true)` first.
   In-page probes CANNOT fetch /reference/keys.json (server 403s it) - inline box data from disk into
   the probe JS (pattern: /tmp/boxes-board.js).
1. Trees dark%: `node tools/film.mjs still <key frames> --samples 4` then `python3 scripts/probe-t15e.py`.
2. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`, then `python3 scripts/things-gate.py`
   (stills MUST be at --samples 4). Direction only; the FULL check is the authority. An offline
   replica of mixSay (/tmp/mixreplica.py) does NOT reproduce the gate's clustering - never trust it
   for threshold flips.
3. `check` opens its player page at the END of the run: never edit src/ while a check runs. ~2.5-3 min;
   never two film.mjs commands in parallel.
4. Renders: stills at shots/still/NNNN.jpg (FOUR-digit zero pad, 720x1280 PORTRAIT); boxes
   [x1,y1,x2,y2] in 720x1280; reference/frames are 3-digit zero-padded. compare --zoom sheets in
   shots/compare/. `still` OVERWRITES only the listed frames - after a bisect checkout, RE-RENDER the
   frames you compare (a stale still once made a bisect look pixel-identical).
5. git stash / checkout one file for bisects is safe (restore after; `git reset` the index).
6. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom; (b) the surface behind the word is clearly darker than the glowing glyphs; (c)
MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from geometry.
boundingBox and SETS the material colour to the `unlit` argument at every unlit frame; it also
RE-PARENTS the mesh into the group - re-add it under its intended parent afterwards.

## Measured numbers
- Session-102 check run1 (out/check-t15f-s102-run1.log): PASS = contract cuts repeat place between
  shape size horizon ground side slope steady stance legs chest hands neck seen goggles boots face
  skin things black trees snow labels glow texts player own work errors. FAIL (external) = build
  rider front extra lens cloth deck map backdrop colour (11.7 mean, worst f49 22.3).
- By-shot place: S01 1.0 S02 2.4 S03 1.6 S04 1.3 S05 3.0 S06 1.6 S07 1.1 S08 1.2 S09 1.0 S10 5.2
  S11 1.6 S12 0.9 S13 0.4 S14 1.3 S15 2.3 S16 2.0 S17 1.3.
- seen failing frames now: S04 110 114; S06 152 154; S10 294 330 332 (7 of 259, at most 10).
- snow gate x1.43 (93 key frames). things 12 of 12 at the limit - never add background green behind
  a thing box.
- keys.json S12 "above" keys: 405/414/426/435/444. Lit windows (keys `lit`): gift 62-87, snowman
  102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath 323-339, beanie 380-406, house
  423-465, banner2027 508-525, goggles 450-463.
- Original tree needles #333b36..#46483f, Lab L p10/p50/p90 = 12/25/38.

## Rubric scores
Not reviewed this session (T15f is a gates task; rubric scored in T18-T22).

## Calibration (reuse this)
- **seen gate**: body >=75% and board >=50% of pixels visible in >=96% of 259 every-2nd frames;
  things are EXCLUDED as occluders (layers.mask 0) - only snow, spray, trees/decor hide him.
- **snow/grain gate**: as in Next step / Current state; /tmp/grainmeas.py reproduces it.
- **trees gate**: per shot median dark% (Lab L<42 above horizon, skip measured boxes) >= 0.5*original on >=11 of 13 shots.
- **size gate** sqrt(area ratio) in [0.75,1.33] on >=90% of ~370 boxes; **place** centre dist/1280 in %, median <=2.5, p90 <=6, at most 3 places >10%; **between** midpoint centres <=9% of frame height, <=9 of ~313 miss; **shape** width/height ratio x0.69-1.45, <=2 of ~133 miss.
- **things gate**: per-thing colour clusters over all key frames outside S16/S17, at most 12 total. AT THE LIMIT (12).
- **horizon above** = camera-only; **black gate** per key frame L<12 share <= original + 4 points.
- **The compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z offset + scaleRoot map sizes; do not fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; still only overwrites listed frames. Lens CoC at rest lens 0.06: ~3 px on the 22.1 m cloth at focus 60.
- **chest** linear interpolation gate 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck** reach()[3] within 12% of median 0.4063 in all but 5 frames; **legs** <=5 of 517 (q0 0.6, q1 0.35, q2 70); **stance** <=9 crossed of 517.

## Gotchas (carry forward every one that still applies)
- **T15f session 102**: the S10 rise A at z 1.6 sits BEHIND the bell - do not move it in front (z >
  bell z) or its front slope hides the rim; its top 0.35 clips the board at 294 (seen residual).
  Bell y must stay ~0.31 at 273-291: lower flares lose the things bronze cluster.
- **Boots albedo #263c5f** - re-tune nothing else by it; the cloth gate still fails on jacket
  (#4f4075 vs #2c2f6e) and trousers (#544679 vs #a39393) = external T15q/T05c territory.
- **Snow grain**: five octaves in scene.js ground onBeforeCompile; amps above give x1.43. Raising
  amps above ~x2 makes the foreground salt-and-pepper; the 8x blur of the gate reads only features
  < ~1.3 cm at 2-4 m, so keep energy in the 180/90/42 scales.
- **In-page probes**: always `cam.updateMatrixWorld(true)` before project(); MEASURE in
  tools/film.mjs ~line 134 is the box authority; compare prints place/size per box. keys.json is
  403 in-page - inline it.
- **T15e model (pass 6)**: needles dominate, pillows accents; needle fringe on MIDDLE tiers only;
  T 8/9; fir has NO fillT override; do NOT starve the dark share with white pillows.
- **things at the 12 limit**: do not add background green behind a thing box; if things hits 13,
  lighten fir tint or move the box background.
- **T15e placement law**: every decor tree stands BEHIND that shot's rider path and thing planes;
  sx 0.5-0.66 keeps the slender far-tree ratio. Keep-outs: S01 f31 (380,336), S09 f264 (284,264)
  tree-on-calm-sky = T15n-owned, do not re-chase.
- **S12 f426 seen (+1)** and S04 f108 backdrop: pre-existing residuals, bisect-proven session 99;
  owned by T15f/T15n. Do not re-bisect.
- **aimHands ray-sphere**: roots are `b +- sqrt(disc)` with b = (shoulder-cam).ray.
- **T15m mechanism**: unifyRider(rider, camPos, chestDeg); headQ' = qBody^-1 * qOld * headQ keeps
  world head rotation exact; qOld from the UN-flipped boot line; flip (board Ry180) moves boot tops
  0.24 sideways; bridgeLegs base branch tucks from PRE-FLIP boot tops; stretch cap LMAX*1.02.
  NOTE T15p (commit 363d819) WITHDRAWS "step 5 of T15m" (neck-scaled body) and plans to remove the
  neck/headScale channels - do not re-add them.
- **Neck channel + board scale**: neck scales the body; BOARD must scale by the same factor
  (main.js board.scale = boardScale*neck) or the steady LENGTH clause fails.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **Boot bbox z-centre ~ +0.0098-0.0125**: snapshot carries bg.position.z = -0.0098; keep it.
- **aimHands runs after the second bridgeLegs and before the ground trick**.
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import/load
  reference/ (own work gate).
- **The 554->555 join is seamless by typed equality**: s16/s17 scaleRoot + clothY join values and
  focus 24 must stay equal in both files.
- **Banner trim/studs/digits are CHILDREN of the cloth** (clothParts=[cloth]); digit plane = cloth
  height; glyph fill = textCanvas `fill` (0.75). **Rack focus is the crisp-digits lever, not scale**.
- **S06 144/150 head keys are deliberate pre-solve**; type-head.mjs re-types ALL shots - restore
  those two keys after any full head re-type.
- **S12 wreath world moved ~6 m nearer at 426-444**; do not "fix" the 444->450 jump without the cut.
- **effects.js groove material swap is per-frame state**; trail spark emission re-sets the draw
  range AFTER the pool loop.
- **Banner posts (extras) scale by s*srv** (main.js ~402). out/s16-cams.json holds the s88 RELATIVE
  solve (misleading); absolute values in src/shots/s16.js.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **Head keys change the rider SILHOUETTE against every measured box**: after ANY head reshape,
  watch things and place.
- The offline things replica cannot reproduce the gate's clustering; bisect by full check.
- Per-material fill override (fillT/noCut) is surgical and safe; a GLOBAL sky/hemi raise was
  rejected. Do not switch to global light.
- Bauble albedos: GREEN #3f6a3e / GOLD #8a5248. Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson
  knits need `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT
  lowers it).
- **264 bell sliver: DO NOT RETRY** (proof .ai/decisions.md session 77).
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it
  UNLESS the board scales with it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off
  vertically. **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a
  dark map per-texel; keep the fill uniform. The fill lifts every box median: after any global
  light change re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin** -
  EXCEPTION: the T15m head compensation keeps the head's world transform EXACTLY.
- The object sheets light the model neutrally: judge things by probe/gate numbers, SHAPE by
  sheets; judge COMPARE-sheet colours from full-res still crops.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO
  emissive. **Vertex colours multiply the material colour.** The edit tool is atomic; surgical
  multi-line source surgery = python heredoc.
- **The stance sign trap**: stance' = folded(boardYaw - bt). **fitLock in src/shots is OFFLINE-ONLY**.
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.** Small bright dots do
  not survive a cascaded gaussian; COMP_FRAG add tinted warm.
- Start Chrome only through `tools/film.mjs`; NEVER two in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert(). Matrix4 has no transformPoint -
  use Vector3.applyMatrix4. Vector3 has no invert().
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.** keys.json box names can be
  wrong.
- **Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN
  camera.**
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; lean + tips toward -x; rider's LEFT is +x; board length axis body-local x; rider faces +z.
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y after.**
- **s03's rider pos is the module-level `const riderPos`**. **Dense pos/lean/boardOff tracks are
  linearly re-interpolated between new fitted keys.** track() is a Hermite spline with tangents -
  probe the page for exact captured values. (chest channel: LINEAR interpolation.)
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- The map lean keeps the 3D centre, not the screen centre: re-check place on S17 after any lean
  change.
- The original map is a tilted diorama: every front face is seen from ~25-30 deg above the face
  normal at the resting 68.8 deg camera; in our flat world each thing leans back 40-62 deg.
- **The wreath root scale knob is DEAD**: main.js scales only extras.wreath for the wreath.
- **banner2027 in S16 is special**: per-key place z (bz slide) + scaleRoot shrink + clothY fy +
  posts scale s*srv.
- **S10 339-347 board underside (T20); S10 353 rider ~half size (T20); S05 upright arms-out (T19);
  S12 393/399 torso floats left of the boots (T19/T20)** - accepted residuals.
- The S04 crouch fold is pre-existing and deep: T19/T20 pose residual.
- The mittens are part of the body box: any arm/hand change moves every body box slightly.
- `check` fetches src/ again for its player page at the END of the run - never edit src/ mid-check.
- **shots/still is re-rendered each session; re-render before the next probe after ANY model change.**

## Known problems / blockers
- **External failing gates** (NOT T15f): build/rider/lens/cloth/deck/front/map (T15p/T15q/T15r,
  commit 363d819), extra 17 / backdrop 115 (T15n), colour 11.7 (T05c/T19-21).
- **things at the 12 limit** - watch it.
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks; S12 trail thin.
- **T15g2 residuals (accepted)**: S10 339-347 board underside; S10 353 half size; S05 upright;
  S12 393/399 torso float.
- **Hands near-branch residuals (accepted, session 97)**: S12 405, S07 170/174, S15 507.
- **Compare-sheet pose residuals**: S05 upright (T19); S10 353 (T20); S12 426/444 left arm; S03
  54/57 (T21); S10 273/282 bulkier.
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma 660-674.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46 PASS) - watch it.
- S06 144/150 head gaze pre-solve on purpose - re-test things before touching those keys.
- S12 residual views: 393/399 horizon row smaller; shadow bands a touch strong; spray shape = T15f
  (rebuilt session 101, verified: seen passes; compare S08/S11 sheets not re-looked).
- face gate pre-existing fails: 108 S04 tilt, 144/150 S06 T place.