# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 109: **T15p PARTIAL — the ISOLATION the handoff-108 asked for is DONE and the GOGGLES gate is
fixed (probe: 3 misses = the 3-frame budget, thin-margined). The full check has NOT been re-run since
the goggle edit, and the done-when compare sheets are still unlooked. posture / place / between remain
and are root-caused to the rig-derived head riding too high; they need a head-place re-solve that has
no mechanism yet (see Next step).** Committed this session (0027f47):
- **Isolation (the recipe from handoff 108, executed):** `git checkout 48dab2f -- src/` (= LEG_LEN 0.25,
  the only src diff 107->108), full check -> `out/check-t15p-s109-iso107.log` (14 FAIL), restored with
  `git checkout HEAD -- src/ && git reset -q`. Verdict: **place / between / goggles fail IDENTICALLY at
  0.25** (same far-lists and same 7 goggle frames) -> they are **session-106/107 residuals T15p owns**,
  not LEG_LEN side effects. **posture 9->12 and things 12->13** between the runs -> **LEG_LEN side
  effects**. **neck 14 at 0.25 vs 2 at 0.31** -> LEG_LEN must stay >= ~0.30; neck PASSED at session
  start (run1), so lowering it would regress a passing line. **Decision: keep LEG_LEN 0.31** (neck 2/5,
  legs 4/5, build pass, rider/lens/cloth pass — no regression vs session start).
- **Goggles fix (capybara.js ~line 596, `RIM_SY`/`RIM_CY`):** the rim outline read x1.35-1.64 as HIGH
  as the original's in the front views. The outline is now scaled 0.71 about its own vertical centre
  (y 0.062 — preserves the rim box centre and the width), surfZ re-read at the scaled y so the rim
  still hugs the face; the lens fan follows automatically (built from rimCurve). Probe
  (`/tmp/gog.js`, 14 frames, samples 1): misses **f357 x0.54 (permanent — the original's rim stretches
  with the view, ours cannot), f450 x1.30, f471 x1.36** = 3 = budget. **Thin-margined:** s=0.80 gives
  [357,450,471], s=0.64 flips to [66,134,357] (too short side) — every uniform scale gives exactly 3.
  If the full check says 4, fine-tune RIM_SY in 0.66-0.72; a 3D reshape (deeper rim so it stretches
  from below) was rejected as lens-gate risk.
- **posture/place/between root cause (confirmed by compare S05):** the head is RIG-DERIVED —
  unifyRider puts the middle of the head on the camera ray through the pre-unify head place (0, HEAD_Y,
  0); HEAD_Y 0.638 + LEG_LEN 0.31 raised it while the pos keys were solved for the old rig. S05 compare:
  board 1.9-4.2% off (right) but head y-174/-230/-158 px (too high), body y-76/-98. posture median 1.52
  vs original 1.38 (9 misses at LEG_LEN 0.25, 12 at 0.31 — the 8 common misses are HEAD_Y residuals,
  the 4 extra at 0.31 are tuck frames). Lowering HEAD_Y trades neck for posture (neck median =
  torso+0.03 falls) and thins build [0]; **solve-head/type-head solve head ROTATION only — there is no
  head-PLACE mechanism.** This is the remainder.

## Next step (session 110)
1. **FULL check (~3 min, never while editing src/)** with the current src (LEG_LEN 0.31 + RIM_SY 0.71).
   Confirm: goggles <= 3 (probe says 3, thin — if 4, fine-tune RIM_SY), and no line that passed at
   session start (out/check-t15p-s108-run1.log) fails now. Expect the same 15-fail set minus goggles.
2. **Done-when sheets (STILL UNLOOKED, required for T15p):** `compare S02 S05 S10 S15 --zoom rider`
   rendered and LOOKED at: head ~half the body, hem at the boots with the cream sliver, boots muted
   blue not black, no swells between keys. LEG_LEN 0.31 lengthened the visible trousers on the ~10
   stretched frames — confirm the sliver still reads.
3. **Head-place re-solve for posture/place/between** (the T15p remainder). Two candidate mechanisms,
   pick one: (a) a per-shot head-PLACE offset added to `rider.body.position.y` BEFORE unifyRider in
   applyShot (shifts the camera ray, hence the head's screen place, without moving the final body or
   the board — unifyRider overwrites body.position with O); solve the offset per failing frame in-page
   (seek, project the head box, nudge). (b) re-solve the pos keys with the rig constants updated (the
   offline fitters still carry head 0.58 / LEG_LEN 0.165 / boot top 0.185). Watch the face gate (12-miss
   budget, currently 3) and build [0] (1.15, band 1.05-1.3) and neck (2/5).
4. **things 13->12** by pulling one albedo back (pre-existing fail at session start, not a regression;
   the 13th cluster appeared between LEG_LEN 0.25 and 0.31 — the cream trousers showing more).
5. Then tick T15p if its done-when gates all pass, OR log the remainder per the split rule.

Known risks, in order: the goggle scale is thin-margined (3/3); the head-place re-solve touches the
face/build/neck budgets at once; LEG_LEN 0.31 has thin margins (legs 4/5, build[1] 0.82 vs 0.85, 77
frames with q0 in (0.55,0.6]).

## Known residual (accepted, log if chased)
- **S15 517-525 furrow direction**: owner family T16 + T21. Do NOT re-bisect (proof /tmp/522-notransient.jpg).
- **neck 2 misses (f281/f282, +13%)**: the S10 crouch peak; the original genuinely folds over a
  slid-out board (reference 282). Inside the 5-miss budget. Do NOT chase without re-testing legs q0.
- **goggles f357 x0.54**: permanent miss (view-dependent stretch our flat rim cannot reproduce).
- **seen 6/259**: S04 110, S06 152 154, S10 294 332, S11 366. Limit 10.
- **S10 glitter at 349/351 weaker/younger**; **S10 bell dome at 273-295** smooth dome (things-gate
  compromise); **S10 rise A top 0.35 clips the board at 294**; **S15 511-516 hop grains scattered**;
  S06 144/150 head keys deliberate pre-solve; S12 426 seen (+1); S04 f108 backdrop; **S10 f357 legs tear**.
- **External failing gates (NOT T15p's):** front/deck + S15 504/514 banner-in-front (T15q),
  map/sharp/furrow (T15r/T16), backdrop/extra/things-colour (T15n), forest/spruce (T15s), colour
  mean 11.9/25.2 (T05c/T19-21). things 13 is a s106-108 residual (pre-existing at session start).
- **bell 327/330/333 "not in the picture"** in place/between: PRE-EXISTING at baseline (2 and 6, within
  limits then; now inside the 6/10 counts). Do not chase.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **T15p gate probes**: `node scripts/probe-t15p.mjs <build|rider|lens|cloth|reach> > /tmp/p-X.js`
   then `node tools/film.mjs eval "$(cat /tmp/p-X.js)" > /tmp/p-X.json`. build/rider/lens/cloth/reach as
   before. camera = `window.__film.camera` (NOT parented); `cam.updateMatrixWorld(true)` before
   project(); `await window.__film.seek(t/30,{samples:1})` first; `import('three')` works in-page.
   keys.json is 403 in-page - inline it. A 517-frame eval round is ~1-2 s. **GOGGLES probe: /tmp/gog.js
   (this session) seeks the 14 goggle frames and returns rim box + head box; score against the
   keys.json ratios in the table below.** To inspect unifyRider internals, temporarily stash on window
   at the end of unifyRider (src/models/capybara.js ~line 913) and stash cr in applyShot (src/main.js
   ~line 490) - REMOVE before commit.
1. Trees dark%: stills --samples 4 then `python3 scripts/probe-t15e.py`.
2. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`, then `python3 scripts/things-gate.py`.
3. `check` opens its player page at the END of the run: never edit src/ while a check runs. ~3 min;
   never two film.mjs commands in parallel.
4. Renders: stills at shots/still/NNNN.jpg (FOUR-digit zero pad, 720x1280 PORTRAIT); reference/frames
   are THREE-digit. boxes [x1,y1,x2,y2] in 720x1280. `strip Sxx` renders ONLY that shot; compare groups
   by shot.
5. git stash / checkout one file for bisects is safe (restore after; `git reset` the index).
6. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom;
(b) the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial
labels need an emissive drive. withLabel sizes the halo from geometry. boundingBox and SETS the
material colour to the `unlit` argument at every unlit frame; it also RE-PARENTS the mesh into the
group - re-add it under its intended parent afterwards.

## Measured numbers
- **Session-109 isolation (out/check-t15p-s109-iso107.log, LEG_LEN 0.25):** PASS build rider lens cloth
  legs(1/5) posture(9/10) things(12/12) size98% steady stance chest hands seen skin face black trees
  snow labels glow texts player own work errors. FAIL(14) place between neck front extra goggles deck map
  backdrop forest sharp furrow spruce colour. place far-list and between-list IDENTICAL to run1 except
  S05 head percentages; goggles same 7 frames.
- **Session-108 check (out/check-t15p-s108-run1.log, LEG_LEN 0.31 = session-start state):** PASS build
  rider lens cloth neck(2/5) legs(4/5) size98% steady stance chest hands seen skin face black trees snow
  labels glow texts player own work errors. FAIL(15) place between posture front extra goggles deck map
  backdrop things forest sharp furrow spruce colour. neck 2/5 (f281/f282 x1.13); legs 4/5 (f66/f67 q0
  0.60, f357 q2 72, f493 q0 0.60); build hem->head 1.15 / soles->hem 0.82 / boots 0.33; by-shot place
  S05 8.2 S10 5.4 S02 3.5.
- Baseline (out/check-t15f-s105-run2.log): PASS place between ... ; FAIL(12 external) build rider front
  extra lens cloth deck map backdrop forest spruce colour.
- **goggles ratios (keys.json original, head-width units):** rim h/w and w/w per frame -
  9: 0.295/0.750, 66: 0.369/0.766, 126: 0.305/0.797, 134: 0.337/0.809, 180: 0.299/0.753, 222:
  0.326/0.724, 357: 0.490/0.859, 450: 0.313/0.727, 471: 0.300/0.769, 477: 0.338/0.768, 483:
  0.341/0.786, 498: 0.318/0.812, 501: 0.319/0.789, 507: 0.304/0.770. Gate bands: h/w in [0.769,1.3],
  w/w in [0.833,1.2], centre <= 0.12 hw. Our rim at RIM_SY 0.71: h/w 9:1.28 66:0.90 126:1.01 134:0.84
  180:0.98 222:1.15 357:0.54 450:1.30 471:1.36 477:1.29 483:1.19 498:1.03 501:0.95 507:1.05.
- snow gate x1.40 (93 key frames). things 13/12-at-limit. keys.json S12 "above" keys 405/414/426/435/444.
  Lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath
  323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463. Shot ranges: S01 0-31
  S02 32-49 S03 50-77 S04 78-119 S05 120-134 S06 135-169 S07 170-211 S08 212-239 S09 240-272 S10
  273-360 S11 361-392 S12 393-454 S13 455-463 S14 464-487 S15 488-525 S16 526-554 S17 555-674.
- Original tree needles #333b36..#46483f, Lab L p10/p50/p90 = 12/25/38.

## Rubric scores
Not reviewed since session 104 (T15f is a gates task; rubric scored in T18-T22).

## Calibration (reuse this)
- **seen gate**: body >=75% and board >=50% of pixels visible in >=96% of 259 every-2nd frames; things
  EXCLUDED as occluders (layers.mask 0).
- **snow/grain gate**: crop (20,1000)-(700,1240) at 1:1, stddev of luma minus its 8x box-blur,
  remake/original, median, wanted x0.4-2.5 (/tmp/grainmeas.py reproduces it).
- **trees gate**: per shot median dark% (Lab L<42 above horizon, skip measured boxes) >= 0.5*original
  on >=11 of 13 shots.
- **size gate** sqrt(area ratio) in [0.75,1.33] on >=90% of ~370 boxes; **place** centre dist/1280 in %,
  median <=2.5, p90 <=6, at most 3 places >10%; **between** midpoint centres <=9% of frame height,
  <=9 of ~313 miss; **shape** width/height ratio x0.69-1.45, <=2 of ~133 miss.
- **things gate**: per-thing colour clusters over all key frames outside S16/S17, at most 12 total.
- **horizon above** = camera-only; **black gate** per key frame L<12 share <= original + 4 points.
- **The compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z offset + scaleRoot map
  sizes; do not fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; still only overwrites listed frames.
- **chest** linear interpolation gate 45 deg/90%; **hands** >=85% within 0.35 head-widths; **neck**
  reach()[3] within 12% of its median in all but 5 frames - reach()[3] is hem->head over the BODY world
  scale; with the T15p build + LEG_LEN 0.31 the constant is ~0.4640; stretched frames (D>Lmax) give
  D/sW - LEG_LEN + 0.03. **legs** <=5 of 517 (q0 0.6, q1 0.35, q2 70); **stance** <=26 crossed.
- **build gate** (film.mjs BUILD probe): [c.dist(H)/hw, H.dist(S)/hw, bootBoxH*sc/hw, sc(head)/sc(body),
  headPx]; hw = head LOCAL box width x sc(body); kit() caches the head/boot LOCAL boxes once per page.
  Medians: [0] in 1.05-1.3, [1] p90 in 0.6-0.85, [2] in 0.24-0.42; [3] within 5% of its median in all
  but 5 frames. **boxOf(bootL) cancels bootL's own matrixWorld - put boot scale on an inner group.**
- **rider gate**: head box area-ratio sqrt in [0.75,1.33] at the 85 uncut key frames (4 misses); between
  keys, headPx vs the GEOMETRIC interpolation of the key headPx within x1.2 (8 misses).
- **lens gate**: rim vertices' max signed distance OUTSIDE the head-mesh screen hull, in hull widths,
  at the 14 side views (limit 0.07, 2 misses). Head hull excludes the rim and transparent materials.
- **cloth gate**: jacket/trousers/boots Lab-median distance <= 13 at the 18 cloth frames; a material's
  render is ~x1.4-1.7 ABOVE its albedo, so a gated albedo sits BELOW its target render hex (jacket
  #242955 for #2c2f6e, boots #1d2d53 for #314373); fillT lowers the shade floor further.
- **goggles gate**: rim box vs keys.json rim box, centre/width/height in head-box widths; bands h [0.769,
  1.3], w [0.833,1.2], centre 0.12; 3 misses allowed of the 14 goggle frames.
- **posture gate**: headOver = [(cx_h-cx_b)/s, (cy_b-cy_h)/s], s = sqrt(head box area); |ours - original|
  <= 0.4 head sizes on >=85% of the 67 frames (<=10 misses); original median 1.38 up.

## Gotchas (carry forward every one that still applies)
- **T15p s109 (NEW)**: **the head's screen place is RIG-DERIVED** - unifyRider puts the head middle on
  the camera ray through the pre-unify head place, so pos keys + rig constants set it and there is NO
  head-place channel (solve-head/type-head solve nod/turn/tilt only). A pre-unify offset on
  rider.body.position.y shifts the ray (head screen place) without moving the final body/board.
  **goggles RIM_SY is thin-margined (3/3 at every scale tried)**; f357 is a permanent miss.
  **Isolation recipe works**: checkout the older src, full check, diff logs, restore.
- **T15p s108**: **LEG_LEN is double-edged** - raising it lowers reach on stretched frames (neck good)
  but moves the hem UP (legs q0 up: 77 frames in (0.55,0.6] at 0.31) and raises posture/things misses
  (tuck frames). Do not raise further without re-probing legs. The head at P is LEG_LEN-independent for
  place BUT bridgeLegs' tuck (LMAX = LEG_LEN*1.12) writes body.position.y BEFORE unify reads the head.
  The hem marker (body.userData.hem at body-local 0.195) is the gate's reference - do NOT move it. The
  build channel scales rider.root; unifyRider's sW reads rider.root.scale.x; boot scale lives on an
  INNER group under the exported bootL; the CLOTH trouser sample point moves with the boot box top;
  surfZ bulges are inside-only; the offline fitters still carry OLD rig constants (head 0.58 / LEG_LEN
  0.165 / boot top 0.185) - update before re-fitting.
- **T15p s107**: boot scale on inner group; boots albedo #1d2d53 + fillT 0.02 (cloth 8.0); unifyRider sW
  reads root.scale; jacket #242955 + fillT 0.02 (cloth 6.9); trousers cream #efe6d8 (cloth 11.9 tight).
  The skin gate (hood #454684 etc.) is separate - do not touch the hood albedo for the jacket's sake.
- **T15f s105**: trail groove jitter must stay CORRELATED (smoothstep value noise, 0.8 m); groove fade-in
  517-521; s07/s11 bursts faint traces (op 0.2, life 7, ground:true).
- **T15f s104**: burst windows use `f:` - a NEW emitter window must name its centre like the loop it
  joins; white grains need grainTex powder mass + wider scatter; glitter `at` is a WORLD point.
  Bursts without `ground: true` rise in front of the board (seen fails).
- **T15f s103**: trail.js group window is 507 (NOT 496); groove opacity fades 517-521; uSoft per-pixel.
- **effects.js groove**: min centre spacing 0.25 m; `G.curve` offsets in shot world axes at solve time.
- **T15f s102**: S10 rise A at z 1.6 sits BEHIND the bell - do not move it in front. Bell y ~0.31 at
  273-291.
- **Boots albedo history**: #263c5f -> #2e4070 (too bright) -> #1d2d53 (pass). bootLite #5467a5 UNUSED.
- **Snow grain**: five octaves in scene.js ground onBeforeCompile; amps give x1.40.
- **In-page probes**: always `cam.updateMatrixWorld(true)` before project(); camera = __film.camera (not
  in the scene graph); keys.json is 403 in-page - inline it; `import('three')` works in-page;
  canvas.toDataURL() after an awaited seek gives a frame for a/b sheets.
- **T15e model (pass 6)**: needles dominate, pillows accents; needle fringe on MIDDLE tiers only; T 8/9;
  fir has NO fillT override; do NOT starve the dark share with white pillows.
- **things at the 12 limit (now 13)**: do not add background green behind a thing box.
- **T15e placement law**: every decor tree stands BEHIND that shot's rider path and thing planes; sx
  0.5-0.66. Keep-outs: S01 f31 (380,336), S09 f264 (284,264).
- **aimHands ray-sphere**: roots are `b +- sqrt(disc)` with b = (shoulder-cam).ray.
- **T15m mechanism**: unifyRider(rider, camPos, chestDeg); headQ' = qBody^-1 * qOld * headQ keeps world
  head rotation exact; qOld from the UN-flipped boot line; flip (board Ry180) moves boot tops 0.24
  sideways; bridgeLegs base branch tucks from PRE-FLIP boot tops; stretch cap LMAX*1.02. T15p WITHDREW
  the neck-scaled body - do not re-add neck/headScale. unifyRider also SETS head.position - the head is
  NOT rigidly at HEAD_Y after unify.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **Boot bbox z-centre ~ +0.0098-0.0125**: bgOuter.position.z = -0.0098; keep it.
- **aimHands runs after the second bridgeLegs and before the ground trick**.
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import/load
  reference/ (own work gate).
- **The 554->555 join is seamless by typed equality**: s16/s17 scaleRoot + clothY join values and focus
  24 must stay equal in both files.
- **Banner trim/studs/digits are CHILDREN of the cloth** (clothParts=[cloth]); digit plane = cloth
  height; glyph fill = textCanvas `fill` (0.75). Rack focus is the crisp-digits lever, not scale.
- **S06 144/150 head keys are deliberate pre-solve**; type-head.mjs re-types ALL shots - restore those
  two keys after any full head re-type.
- **S12 wreath world moved ~6 m nearer at 426-444**; do not "fix" the 444->450 jump without the cut.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **Head keys change the rider SILHOUETTE against every measured box**: after ANY head reshape, watch
  things and place.
- The offline things replica cannot reproduce the gate's clustering; bisect by full check.
- Per-material fill override (fillT/noCut) is surgical and safe; a GLOBAL sky/hemi raise was rejected.
- Bauble albedos: GREEN #3f6a3e / GOLD #8a5248. Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson knits
  need `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT lowers it).
- **264 bell sliver: DO NOT RETRY** (proof .ai/decisions.md session 77).
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it UNLESS
  the board scales with it (the build channel scales BOTH - safe).
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off
  vertically. Hill decor top = 0.7 * s * sy; a prop standing on it needs y ~ top - 0.05.
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a dark
  map per-texel; keep the fill uniform. The fill lifts every box median: after any global light change
  re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin** -
  EXCEPTION: the T15m head compensation keeps the head's world transform EXACTLY. (T15p DID move the
  head origin +0.06 - the face gate may drift; budget is 12 misses, currently 3.)
- The object sheets light the model neutrally: judge things by probe/gate numbers, SHAPE by sheets;
  judge COMPARE-sheet colours from full-res still crops.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO
  emissive. Vertex colours multiply the material colour. The edit tool is atomic; surgical multi-line
  source surgery = python heredoc.
- **The stance sign trap**: stance' = folded(boardYaw - bt). **fitLock in src/shots is OFFLINE-ONLY**.
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.** Small bright dots do not
  survive a cascaded gaussian; COMP_FRAG add tinted warm.
- Start Chrome only through `tools/film.mjs`; NEVER two in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert(). Matrix4 has no transformPoint - use
  Vector3.applyMatrix4. Vector3 has no invert().
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.** keys.json box names can be wrong.
- **Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN camera.**
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera;
  lean + tips toward -x; rider's LEFT is +x; board length axis body-local x; rider faces +z.
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y after.**
- **s03's rider pos is the module-level `const riderPos`**. **Dense pos/lean/boardOff tracks are
  linearly re-interpolated between new fitted keys.** track() is a Hermite spline with tangents - probe
  the page for exact captured values. (chest channel: LINEAR interpolation; T15p build: trackLinear.)
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- The map lean keeps the 3D centre, not the screen centre: re-check place on S17 after any lean change.
- The original map is a tilted diorama: every front face is seen from ~25-30 deg above the face normal
  at the resting 68.8 deg camera; in our flat world each thing leans back 40-62 deg.
- **The wreath root scale knob is DEAD**: main.js scales only extras.wreath for the wreath.
- **banner2027 in S16 is special**: per-key place z (bz slide) + scaleRoot shrink + clothY fy + posts
  scale s*srv.
- **S10 339-347 board underside (T20); S10 353 rider ~half size (T20); S05 upright arms-out (T19);
  S12 393/399 torso floats left of the boots (T19/T20)** - accepted residuals.
- The S04 crouch fold is pre-existing and deep: T19/T20 pose residual.
- The mittens are part of the body box: any arm/hand change moves every body box slightly.
- `check` fetches src/ again for its player page at the END of the run - never edit src/ mid-check.
- **shots/still is re-rendered each session; re-render before the next probe after ANY model change.**

## Known problems / blockers
- **T15p's remaining blockers: the FULL check with the goggle fix (thin 3/3), the unlooked done-when
  sheets, and the head-place re-solve for posture/place/between (no mechanism yet - see Next step 3).
  things 13 needs an albedo pull-back (pre-existing at session start).**
- **External failing gates** (NOT T15p's to own): front/deck + S15 504/514 banner-in-front (T15q),
  map/sharp/furrow (T15r/T16), backdrop/extra/things-colour (T15n), forest/spruce (T15s), colour mean
  11.9/25.2 (T05c/T19-21).
- **T05c (pre-existing)**: colour mean owned by T19/T20/T21 EXCEPT S02.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks; S12 trail thin.
- **T15g2 residuals (accepted)**: S10 339-347 board underside; S10 353 half size; S05 upright; S12
  393/399 torso float.
- **Hands near-branch residuals (accepted, session 97)**: S12 405, S07 170/174, S15 507.
- **Compare-sheet pose residuals**: S05 upright (T19); S10 353 (T20); S12 426/444 left arm; S03 54/57
  (T21); S10 273/282 bulkier.
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma 660-674; S15
  517-525 camera azimuth vs course (T21) shows as the crosswise furrow at 522.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46 PASS) - watch it.
- S06 144/150 head gaze pre-solve on purpose - re-test things before touching those keys.
- S12 residual views: 393/399 horizon row smaller; shadow bands a touch strong.
- face gate pre-existing fails: 108 S04 tilt, 144/150 S06 T place.