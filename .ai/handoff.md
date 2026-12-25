# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 101: **T15f PARTIAL and UNVERIFIED** (no `check` run at all this session; only a page smoke
test: seek f110/194/266/306/380 clean, no console errors). What landed in src/ (commit 991ca4d):
- **S09/S10 bell heaps out of the sight line** (the seen-gate mound fix): the s 1.8 domes (S09
  `{p:[2.18,-0.33], sy:0.37}`, S10 `{p:[0.2,2.0], sy:0.25, f:[273,312]}`) stood BETWEEN camera and
  board at the failing frames (board 0-16% visible). Replaced by small windowed rises under the
  bell's own place: S09 `{t:"hill", p:[2.3,-0.25], s:0.9, sy:0.3, f:[240,258]}` (top 0.19), S10
  `{t:"hill", p:[0.3,1.5], s:0.8, sy:0.3, f:[273,312]}` (top 0.17); NO heap at S09 264-272 or
  S10 296-312 (flat snow, as the original frames 266/282 show). Bell rims re-seated on the snow:
  S09 bell y 0.12/0.10/0.05/0.10 at 240/258/264/272; S10 0.12/0.11/0.10/0.09 at 273/282/291/300.
  Hand-geometry says the new rises clear every sight line to the board at 262-312 (rise laterally
  or depth-off the grazing ray); the OLD domes covered it because r 1.8 spans the whole corridor.
- **Spray rebuilt** (src/effects.js): new crisp pool `sprayGrain` (grainTex, 600 cap); each spray
  window now emits (a) few soft puffs into `spray` clamped to n<=90, size<=0.14, lift<=0.5,
  grav default 4.2, op<=0.32, grow 0.5, life<=9 and (b) a grain field (size 0.055, push*1.3,
  lift 0.55, grav 5.5, op 0.85, life<=10) - low, grainy, gone in 5-8 frames like
  reference/objects/spray.jpg, instead of one soft cloud over the rider. s07/s11: burst life 26->10,
  spray life 22->8 with the low-grav params. s04/s06/s08/s10/s12/s15 windows still carry long
  `life` values in the shot files but effects.js clamps them (life<=9/<=10) - retune the files for
  clarity if convenient.
- Diagnosis done for the rest: **snow x0.23** needs fine grain in the ground material (recipe
  below); **groove** S12 direction + S15 spikes/delay untouched (no stills looked at yet).

## Next step (session 102) - in order
1. **Verify what landed**: `node tools/film.mjs compare S09 S10` - the re-seated bells moved their
   boxes DOWN about 0.22-0.35 world (~6-7% at S10 273-291 where f=1970 and D~5-7 m, ~5% at S09 272);
   place must stay p90<=6 with <=3 places >10% and size in band. If the bell place breaks: raise the
   bell y back partway AND give it a taller windowed rise (variant: S10 two rises
   `{p:[0.25,1.75], s:0.9, sy:0.55, f:[273,295]}` top 0.35 + `{p:[0.3,1.5], s:0.8, sy:0.3, f:[296,312]}`,
   bell y 0.30-0.32 at 273-291, 0.10 at 300; hand-geometry checked clear of all sight lines).
   Then a seen probe on the old failing frames (below) to confirm 262-312 + 110-114/152/194-196/
   232-238/330-332/374-384 now pass (body >=75%, board >=50%).
2. **Snow grain** (scene.js `buildScene` ground material): add `onBeforeCompile` - vertex varying
   vWPos = (modelMatrix*vec4(position,1)).xyz; fragment: three world-anchored value-noise octaves
   (hash from floor(p), smooth interp) at scales vWPos.xz*42 (~2.4 cm), *11 (~9 cm), *3.1 (~32 cm),
   each with its own distance fade (e.g. smoothstep(6,26,d), (10,40,d), (18,60,d)), sum * ~0.16
   into diffuseColor.rgb *= 1+g. Pure function of world pos -> no flicker; distance fade -> no
   aliasing sparkle far away. The gate: median over ~93 key frames of grain = stddev of (fine -
   8x-box-blur) luma in the 680x240 crop at (20,1000)-(700,1240) of the 720x1280 frame (1:1),
   remake/original, wanted x0.4-2.5, now x0.23. Measure with `window.scan` on stills of the gate's
   key frames or just the full check; iterate amp until ~x1.0 with margin.
3. **Groove**: look at stills f426/f444 (S12) and f510/f522 (S15) beside reference/frames same
   numbers. S12: ours runs from the rider towards the camera; the original's runs back to the right
   up the hill past the things. S15: the groove end stands in front of the rider as white spikes
   f498-530 and covers the board at f502; the original's is a smooth furrow with crumbly edges seen
   from f507 on -> hide/soften the S15 groove before 507 and fix the spike look (grooveTex crumb
   ellipses + per-vertex width jitter `hash1(k*13+1)` in effects.js update).
4. Done-when strips: S04, S07, S10, S12, S15 (`strip` + compare), then FULL `check`; no line that
   passed at the session-101 baseline may fail (baseline = a check run at commit 363d819 with my
   edits reverted, OR accept the known external set below + the NEW gates' fails as external).
5. Then tick T15f, handoff, commit.

## MID-SESSION COMMIT WARNING
Commit 363d819 (landed by the tool DURING session 101) added new check lines `build`, `rider`,
`lens`, `cloth`, `deck`, `front`, `map`, clothes places in keys.json (not in git), and tasks
T15p/T15q/T15r (rider build/proportions, boots/board/face, closing map). Those lines have NEVER
passed and are NOT T15f's: treat their fails as the external set. Run `check` early and record the
new failing set in out/check-t15f-s102-base.log before editing anything else.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **Seen probe** (needed this session): copy the `SEEN` payload out of tools/film.mjs (const SEEN
   at ~line 236; replace `${JSON.stringify(fs)}` and `${FPS}`), run through
   `node tools/film.mjs eval "$(cat /tmp/seen.js)"` with the failing frame list
   (110 112 114 152 154 194 196 232 234 236 238 262 264 266 268 270 272 296 304 306 308 310 312
   330 332 374 376 378 380 382 384). It paints body red / board+boots blue and returns
   [f, bodyFrac, boardFrac]. ANY in-page projection probe MUST call `cam.updateMatrixWorld(true)`
   first - the tool's MEASURE does and a bare `Vector3.project(F.camera)` after seek uses a stale
   matrixWorldInverse (session 101's first bell probe was 4x off because of it).
1. Trees dark%: `node tools/film.mjs still <key frames> --samples 4` then `python3 scripts/probe-t15e.py`.
2. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`, then `python3 scripts/things-gate.py`
   (stills MUST be at --samples 4). Direction only; the FULL check is the authority.
3. `check` opens its player page at the END of the run: never edit src/ while a check runs. ~2.5 min;
   never two film.mjs commands in parallel.
4. Renders: stills at shots/still/NNNN.jpg (720x1280 PORTRAIT); boxes [x1,y1,x2,y2] in 720x1280;
   reference/frames are 3-digit zero-padded. compare --zoom sheets in shots/compare/.
5. git stash / checkout one file for bisects is safe (restore after).
6. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom; (b) the surface behind the word is clearly darker than the glowing glyphs; (c)
MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from geometry.
boundingBox and SETS the material colour to the `unlit` argument at every unlit frame; it also
RE-PARENTS the mesh into the group - re-add it under its intended parent afterwards.

## Measured numbers
- Session-100 check (pre-363d819 gates): trees/black/things(12/12 at the limit)/labels/skin PASS;
  failing = seen 31, extra 17, backdrop 115, snow x0.23, colour 11.8 worst 22.7 f49. Logs
  out/check-t15e-s100-run1.log. After commit 363d819 the new lines (build/rider/lens/cloth/deck/
  front/map) join the failing set as EXTERNAL (T15p/T15q/T15r).
- seen failing frames (session 100): S04 110 112 114; S06 152 154; S07 194 196; S08 232-238;
  S09 262-272; S10 296 304 306 308 310 312 330 332; S11 374-384 (31 of 259, at most 10).
- snow gate: median x0.23 of remake/original grain over 93 key frames, wanted x0.4-2.5.
- keys.json S12 "above" keys: 405/414/426/435/444. Lit windows (keys `lit`): gift 62-87, snowman
  102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath 323-339, beanie 380-406, house
  423-465, banner2027 508-525, goggles 450-463.
- Original tree needles #333b36..#46483f, Lab L p10/p50/p90 = 12/25/38.

## Rubric scores
Not reviewed this session (T15f is a gates task; rubric scored in T18-T22).

## Calibration (reuse this)
- **seen gate**: body >=75% and board >=50% of pixels visible in >=96% of 259 every-2nd frames;
  things are EXCLUDED as occluders (layers.mask 0) - only snow, spray, trees/decor hide him.
- **snow/grain gate**: as in Next step 2. **trees gate**: per shot median dark% (Lab L<42 above
  horizon, skip measured boxes) >= 0.5*original on >=11 of 13 shots.
- **size gate** sqrt(area ratio) in [0.75,1.33] on >=90% of ~370 boxes; **place** centre dist/1280
  in %, median <=2.5, p90 <=6, at most 3 places >10%; **between** midpoint centres <=9% of frame
  height, <=9 of ~313 miss; **shape** width/height ratio x0.69-1.45, <=2 of ~133 miss.
- **things gate**: per-thing colour clusters over all key frames outside S16/S17, at most 12 total,
  BACKGROUND behind a box counts. AT THE LIMIT (12): never add background green behind a thing box.
- **horizon above** = camera-only; **black gate** per key frame L<12 share <= original + 4 points.
- **The compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z offset + scaleRoot
  map sizes; do not fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; still only overwrites listed
  frames. Lens CoC at rest lens 0.06: ~3 px on the 22.1 m cloth at focus 60.
- **chest** linear interpolation gate 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck**
  reach()[3] within 12% of median 0.4063 in all but 5 frames; **legs** <=5 of 517 (q0 0.6, q1 0.35,
  q2 70); **stance** <=9 crossed of 517.

## Gotchas (carry forward every one that still applies)
- **T15f session 101**: the bell heaps and spray params above are UNVERIFIED - first thing next
  session is compare S09 S10 + the seen probe. The re-seated bells move boxes DOWN; if place
  breaks use the taller-rise variant in Next step 1.
- **In-page probes**: always `cam.updateMatrixWorld(true)` before project(); MEASURE in
  tools/film.mjs ~line 134 is the box authority; compare prints place/size per box.
- **T15e model (pass 6)**: needles dominate, pillows accents; needle fringe on MIDDLE tiers only;
  T 8/9; fir has NO fillT override; do NOT starve the dark share with white pillows.
- **things at the 12 limit** (bauble box leaks tree green): do not add background green behind a
  thing box; if things hits 13, lighten fir tint or move the box background.
- **T15e placement law**: every decor tree stands BEHIND that shot's rider path and thing planes;
  sx 0.5-0.66 keeps the slender far-tree ratio. Keep-outs: S01 f31 (380,336), S09 f264 (284,264)
  tree-on-calm-sky = T15n-owned, do not re-chase.
- **S12 f426 seen (+1)** and S04 f108 backdrop: pre-existing residuals, bisect-proven session 99;
  owned by T15f/T15n. Do not re-bisect.
- **aimHands ray-sphere**: roots are `b +- sqrt(disc)` with b = (shoulder-cam).ray (the old `-b`
  version aimed sphere-branch arms at the camera).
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
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail; refs:
  out/check-t15h4-s93-run1.log, out/check-t15m-s97-run1.log, out/check-t15e-s99-run2.log,
  out/check-t15e-s100-base.log, out/check-t15e-s100-run1.log. PLUS 363d819 (session 101): new
  gates never passed - external.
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
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.** keys.json box names can
  be wrong.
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
- **External failing gates** (NOT T15f): seen (until verified this session), extra 17 / backdrop
  115 (T15n), snow x0.23 (T15f - this session), colour 11.8 (T05c/T19-21), and the NEW lines
  build/rider/lens/cloth/deck/front/map + clothes places (T15p/T15q/T15r, commit 363d819).
- **things at the 12 limit** - watch it.
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks; S12 trail thin.
- **T15g2 residuals (accepted)**: S10 339-347 board underside; S10 353 half size; S05 upright;
  S12 393/399 torso float.
- **Hands near-branch residuals (accepted, session 97)**: S12 405, S07 170/174, S15 507.
- **Compare-sheet pose residuals**: S05 upright (T19); S08 212/239 (T15f spray - retuned this
  session, verify); S10 353 (T20); S12 426/444 left arm; S03 54/57 (T21); S10 273/282 bulkier.
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma 660-674.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46 PASS) - watch it.
- S06 144/150 head gaze pre-solve on purpose - re-test things before touching those keys.
- S12 residual views: 393/399 horizon row smaller; shadow bands a touch strong; spray shape = T15f.
- face gate pre-existing fails: 108 S04 tilt, 144/150 S06 T place.