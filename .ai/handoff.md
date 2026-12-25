# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 103: **T15f PARTIAL - the groove half is DONE and sheet-verified; the done-when strips, the
compare sheets and the FULL check are owed.** Landed this session (all verified by re-rendered stills
+ the A-B sheet + the S04-S07-S10 strip):
- **Root cause of the "white spikes in front of the rider" (f498-530): NOT the transient groove.**
  Probe at t=16.6 s (effects gmesh invisible, no Points near the board) proved the fan was the
  **trail.js map groove** (T16 geometry): `group.visible = tf >= 496` put its berms at point-blank
  range under the S15 rider. Now `tf >= 507` + groove opacity fade `smooth01((tf-508)/4)` (the
  original's furrow is seen from ~507 on, clear at 512-525; reference 507 is smooth snow).
- **effects.js groove upgrades**: window support `G.f0/G.f1`; minimum centre spacing 0.25 m
  (dense centres + wide ribbon = degenerate quads = the spike fan at f498 even pre-window);
  smooth width undulation instead of the hash sawtooth (`wk` jitter `0.12*sin(k*0.9+1.7) +
  0.08*hash`, width growth 0.7 -> 0.5, j0/j1 +-0.05 smooth); grooveTex softened (band alphas
  0.62/0.85 -> 0.42/0.50, crumb ellipses rounder r*1.15 and fainter) so it reads as a smooth
  furrow with crumbly edges; **`G.curve`**: hand-authored world offsets from the board, blended in
  over 8 frames (`smooth01((tf - cv.f0)/8)`), for runs the rider path cannot express.
- **s12.js**: groove now `{ w: 0.12, step: 0.8, warm: true, spark: 26, curve: { f0: 420, p:
  [[0,0],[1.6,0.45],[3.0,0.8],[4.2,0.95],[5.2,0.9],[6.0,0.75],[6.6,0.35],[7.0,-0.3]] } }` - the
  original's S12 trail runs back to the RIGHT and up the hill past the things (reference 426/444),
  not down the path behind the board. Camera looks -z through 426-454 so +x = picture-right,
  +z = towards camera. Stills 426/444 show the thin line right of rider/house as in the original.
- **s15.js**: groove `{ w: 0.5, f0: 507 }`.
- **trail.js**: window 507 + fade (above) + groove material `onBeforeCompile` per-pixel view-depth
  softening: `varying float vD` from `project_vertex`, fragment mixes diffuse towards
  `(0.86,0.88,0.95)` by `(1 - smoothstep(6,12,vD)) * 0.75` - at map distance (vD 22-27 m) the
  session-61 rut/berm colours are UNTOUCHED, at the S15 close views the deep blue wave becomes a
  soft grey-blue channel.
- **Verified**: stills 426 444 498 502 510 518 522 re-rendered (samples 4); A-B sheet
  /tmp/groove-ab.png (7 columns, original top / remake bottom) LOOKED at: spike fan gone at
  498/502/510, smooth snow like the original, furrow present and faded in at 518/522; strip
  shots/strip/S04-S07-S10.jpg LOOKED at: spray low and grainy at the cutting edge, no cloud over
  the rider, groove subtle as in the original.
- NOT done: strips S12/S15 looked at (shots/strip/S12-S15.jpg is RENDERED but UNLOOKED; per-shot
  S12.jpg/S15.jpg on disk are stale), the compare sheets, and the FULL check.

## Next step (session 104) - in order
1. Look at shots/strip/S12-S15.jpg (or re-run `strip S12` and `strip S15` separately), then
   `compare S04 S07 S10 S12 S15` sheets, LOOKED at one by one: spray low and grainy, groove as in
   the original, no clouds over the rider. Fix what the sheets show biggest.
2. FULL `node tools/film.mjs check` (~3 min, never in parallel). Baseline =
   out/check-t15f-s102-run1.log PLUS the two lines of external commit cb257e0 (landed mid-session
   103: `forest` and `spruce`, task T15s) which have NEVER passed and are NOT T15f's: fails =
   build rider front extra lens cloth deck map backdrop colour forest spruce (ALL external,
   T15p/T15q/T15r/T15n/T05c/T15s); EVERY other line passes and must keep passing
   (seen 7/259, snow x1.43, things 12 of 12, place p90 3.2, size 92%, ground 242/242, slope, side,
   steady, stance, boots 259/259, legs, chest, hands, neck, posture, face, skin, black, trees,
   labels, glow, texts, player, errors). WATCH: things (the S12 curve line passes near the house/
   wreath boxes - a thin cluster inside a thing box could push 12 -> 13), seen (groove windows
   changed), snow (grain untouched but re-measure x in 0.4-2.5).
3. If the check is gate-identical to the baseline: tick T15f `[x]` in .ai/tasks.md, rewrite this
   handoff, commit, task_complete done.

## Known residual (accepted, log if chased)
- **S15 517-525 furrow direction**: our map trail runs crosswise in the 522 view; the original's
  furrow recedes under the banner (camera azimuth vs course axis). Proven the 522 band is the
  trail groove, not the transient one (/tmp/522-notransient.jpg identical with s15 groove f0 600).
  Owner family: T16 (the 522-525 rut, T15 note 47) + T21 (camera azimuth). Do NOT re-bisect.
- S10 rise A top 0.35 clips the board at 294 (seen residual, line passes 7<=10); shrink rise A
  window to [273,292] in s10.js if ever chased.

## MID-SESSION COMMIT WARNING
Commit 363d819 (landed by the tool DURING session 101) added the check lines build, rider, lens,
cloth, deck, front, map + clothes places in keys.json and tasks T15p/T15q/T15r. Commit cb257e0
(landed by the tool DURING session 103, parent of 752d5c5) added the check lines `forest` and
`spruce` + task T15s (forest compares 40 px cells of both pictures, maps in out/check.json;
spruce measures stage("tree") width/top-sixth/white share). Those lines have NEVER passed and are
NOT T15f's: treat their fails as the external set, together with extra/backdrop (T15n) and
colour (T05c). LIMIT.things is now 13 with thingsMiss 12 - same 12-miss budget as before.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **Seen probe**: copy the SEEN payload out of tools/film.mjs (const SEEN at ~line 236; replace
   `${JSON.stringify(fs)}` and `${FPS}`), run through `node tools/film.mjs eval "$(cat /tmp/seen.js)"`
   with the frame list. ANY in-page projection probe MUST call `cam.updateMatrixWorld(true)` first.
   In-page probes CANNOT fetch /reference/keys.json (server 403s it) - inline box data from disk.
   The camera is NOT parented into the scene: walk up from `__film.objects.board` to find the scene.
1. Trees dark%: `node tools/film.mjs still <key frames> --samples 4` then `python3 scripts/probe-t15e.py`.
2. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`, then `python3 scripts/things-gate.py`
   (stills MUST be at --samples 4). Direction only; the FULL check is the authority.
3. `check` opens its player page at the END of the run: never edit src/ while a check runs.
   ~2.5-3 min; never two film.mjs commands in parallel.
4. Renders: stills at shots/still/NNNN.jpg (FOUR-digit zero pad, 720x1280 PORTRAIT); reference/
   frames are THREE-digit (0426 does NOT exist, use 426.jpg). boxes [x1,y1,x2,y2] in 720x1280.
   compare --zoom sheets in shots/compare/. `still` OVERWRITES only the listed frames - re-render
   after any change before comparing. `strip S04 S07` makes one combined sheet per invocation.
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
  423-465, banner2027 508-525, goggles 450-463. keys.json boxes at 522/525: banner2027 full-width
  band (y 198-407 / 106-411), horizon 0.385/0.345.
- Original tree needles #333b36..#46483f, Lab L p10/p50/p90 = 12/25/38.

## Rubric scores
Not reviewed this session (T15f is a gates task; rubric scored in T18-T22).

## Calibration (reuse this)
- **seen gate**: body >=75% and board >=50% of pixels visible in >=96% of 259 every-2nd frames;
  things are EXCLUDED as occluders (layers.mask 0) - only snow, spray, trees/decor hide him.
- **snow/grain gate**: crop (20,1000)-(700,1240) at 1:1, stddev of luma minus its 8x box-blur,
  remake/original, median, wanted x0.4-2.5 (/tmp/grainmeas.py reproduces it).
- **trees gate**: per shot median dark% (Lab L<42 above horizon, skip measured boxes) >= 0.5*original on >=11 of 13 shots.
- **size gate** sqrt(area ratio) in [0.75,1.33] on >=90% of ~370 boxes; **place** centre dist/1280 in %, median <=2.5, p90 <=6, at most 3 places >10%; **between** midpoint centres <=9% of frame height, <=9 of ~313 miss; **shape** width/height ratio x0.69-1.45, <=2 of ~133 miss.
- **things gate**: per-thing colour clusters over all key frames outside S16/S17, at most 12 total. AT THE LIMIT (12).
- **horizon above** = camera-only; **black gate** per key frame L<12 share <= original + 4 points.
- **The compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z offset + scaleRoot map sizes; do not fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; still only overwrites listed frames. Lens CoC at rest lens 0.06: ~3 px on the 22.1 m cloth at focus 60.
- **chest** linear interpolation gate 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck** reach()[3] within 12% of median 0.4063 in all but 5 frames; **legs** <=5 of 517 (q0 0.6, q1 0.35, q2 70); **stance** <=9 crossed of 517.

## Gotchas (carry forward every one that still applies)
- **T15f session 103**: trail.js group window is 507 (NOT 496 - 496 put the map groove berms at
  point-blank range as a white spike fan under the S15 rider f498-502); groove opacity fades
  508-512; the groove material's uSoft mix is per-pixel via onBeforeCompile (vD varying from
  project_vertex) and leaves map distance untouched - do not "simplify" it to a vertex-colour edit.
- **effects.js groove**: min centre spacing 0.25 m prevents degenerate quad fans; `G.curve` offsets
  are in the shot's world axes at solve time (S12 camera looks -z through 426-454); the curve
  blends in over 8 frames from cv.f0 so the switch does not pop; before cv.f0 the path trail stands.
- **T15f session 102**: the S10 rise A at z 1.6 sits BEHIND the bell - do not move it in front (z >
  bell z) or its front slope hides the rim; its top 0.35 clips the board at 294 (seen residual).
  Bell y must stay ~0.31 at 273-291: lower flares lose the things bronze cluster.
- **Boots albedo #263c5f** - re-tune nothing else by it; the cloth gate still fails on jacket
  (#4f4075 vs #2c2f6e) and trousers (#544679 vs #a39393) = external T15q/T05c territory.
- **Snow grain**: five octaves in scene.js ground onBeforeCompile; amps give x1.43. Raising amps
  above ~x2 makes the foreground salt-and-pepper; the gate's 8x blur reads only features < ~1.3 cm
  at 2-4 m, so keep energy in the 180/90/42 scales.
- **In-page probes**: always `cam.updateMatrixWorld(true)` before project(); camera is NOT in the
  scene graph (walk up from objects.board); keys.json is 403 in-page - inline it.
- **T15e model (pass 6)**: needles dominate, pillows accents; needle fringe on MIDDLE tiers only;
  T 8/9; fir has NO fillT override; do NOT starve the dark share with white pillows.
- **things at the 12 limit**: do not add background green behind a thing box; if things hits 13,
  lighten fir tint or move the box background.
- **T15e placement law**: every decor tree stands BEHIND that shot's rider path and thing planes;
  sx 0.5-0.66 keeps the slender far-tree ratio. Keep-outs: S01 f31 (380,336), S09 f264 (284,264).
- **S12 f426 seen (+1)** and S04 f108 backdrop: pre-existing residuals, bisect-proven session 99.
- **aimHands ray-sphere**: roots are `b +- sqrt(disc)` with b = (shoulder-cam).ray.
- **T15m mechanism**: unifyRider(rider, camPos, chestDeg); headQ' = qBody^-1 * qOld * headQ keeps
  world head rotation exact; qOld from the UN-flipped boot line; flip (board Ry180) moves boot tops
  0.24 sideways; bridgeLegs base branch tucks from PRE-FLIP boot tops; stretch cap LMAX*1.02.
  T15p (commit 363d819) WITHDRAWS "step 5 of T15m" (neck-scaled body) - do not re-add neck/headScale.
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
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma 660-674;
  S15 517-525 camera azimuth vs course (T21) shows as the crosswise furrow at 522.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46 PASS) - watch it.
- S06 144/150 head gaze pre-solve on purpose - re-test things before touching those keys.
- S12 residual views: 393/399 horizon row smaller; shadow bands a touch strong.
- face gate pre-existing fails: 108 S04 tilt, 144/150 S06 T place.