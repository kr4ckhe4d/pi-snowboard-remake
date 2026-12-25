# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 111: **T15p PARTIAL — build [1] ROOT-CAUSED and the fix CHOSEN but NOT YET APPLIED.**
The session produced the analysis + fast probe infrastructure (committed); no rendering change yet
(src differs from 1a039d6 only by a flag-gated diag stash in unifyRider + the new probe gates —
`window.__DIAG` is unset in normal runs, the page renders identically to session 110 run2).

**The build [1] analysis (all measured with /tmp/p-diag.json, 517 frames):**
- Gate statistic: p90 = s[floor(0.9*517)] = s[465] (0-indexed) of build()[1] over frames 0..516.
  Current s[465] = 0.598 < 0.6. **466 frames are < 0.6; the gate needs <= 465 — it fails by ONE
  frame.** [1] distribution: p10 0.453, p50 0.471, p90 0.598, p95 0.650, max 0.827.
- **Branch mix: 318 SHORT (D < Lmin, leg = legMin = 0.5*LEG_LEN*sW), 199 MID (leg = D - torsoW),
  0 STRETCHED.** headLift shrank D (min 0.412, p50 0.655, max 0.925 vs Lmin ~0.60-0.75) so 62% of
  frames fell to the short-branch floor: short [1] p50 0.466 / p90 0.473 (a tight cluster), mid
  p50 0.552 / p90 0.673. The p90 = 0.598 is set by a MID frame.
- build[0] = 1.1491 CONSTANT on every frame (k0 = torsoW + (HIP_Y-0.195)*sW = (HEAD_Y + cHead.y -
  0.195)*sW = 0.464*sW; both branches give k = k0). reach[3] (neck) = the same constant / sW ->
  **neck 0 misses at LEG_LEN 0.31** (run2 said 2/5 — stale; the headLift re-solve removed the
  stretched frames that missed). **legs is 1/517** (357 q2 75.4 > 70; the handoff's "4/5: 66,67,
  357,493" is STALE — 66/67/493 pass now). q0 = reach[0]: p50 0.269, p90 0.389, **max 0.596**
  (frames 515 .596, 516 .593, 513 .582, 514 .581, 512 .549, 32 .522 — all MID branch); limit 0.6.
- Identity: **[1] ≈ 1.149*q0 + m**, m = (M-S)·u/hw ≈ bootHw/2 ≈ 0.165 (verified: q0 p50 0.269 ->
  0.474 vs [1] p50 0.471). So build[1] and the legs q0 limit fight over the SAME hem height.
- **tuck != 0 on 185 frames (111 short, 74 mid; min -0.260, short p50 -0.047)** — bridgeLegs pulls
  the body (and hem) DOWN when the hip-to-boot-top span > LMAX = LEG_LEN*1.12 = 0.347. tuck frames
  are the lowest [1] (357 .377, 54 .401, 195/194/196 .41, 55 .412...). Any hem lift is partially
  cancelled by tuck deepening (hip rises -> span grows -> |tuckY| grows).
- Rider gate head-box ratios (probe /tmp/p-rider.json, stride-sampled): range 0.811 (126) - 1.24
  (49), **0 misses** vs band [0.75, 1.33] (check's "126 x0.73" is its exact-box clipping bias).
  ~7-8% margin at both ends -> a ~1% head-depth change is safe.

**Rejected build levers (full reasoning in .ai/decisions.md session 111):**
- per-frame leg floor / uniform leg offset (mid OR short): [0] band [1.05,1.3] (median) caps the
  short-branch lift at 0.099*hw, and the neck 12%-of-median clause caps a branch-SPLIT lift too
  (bimodal reach[3]: mid frames would sit +9-15% off the short-branch median). 318 frames stay
  < 0.6 -> p90 unmoved. DEAD END.
- HEAD_Y lower (lifts mid [1], k0/neck uniform): raises q0 +9.4% everywhere -> q0 max 0.596 ->
  ~0.65 crosses the 0.6 legs limit on 512-516 + 32 (legs 1 -> 6/5 FAIL). Also moves Xh on crouch
  frames (fold pivot HIP_Y*(1-cos fold)) -> headLift tracks need re-solving. REJECTED.
- slide the head further along the ray with leg = |X-M| - torsoW (k0-preserving, head screen place
  untouched): tilts the jacket axis u = (X-M)/|X-M| by atan(delta-slide/D) = 2-6 deg on short-branch
  frames (visible lean change vs the original on the sheets). REJECTED (keep as fallback if LEG_LEN
  shows a worse side effect).
- **CHOSEN: LEG_LEN 0.31 -> ~0.42** (capybara.js line 43, "TEMP T15p test" comment). Effects:
  legMin = 0.5*LEG_LEN*sW rises 0.155 -> 0.21 (*sW) -> short [1] += 0.136 -> p50 ~0.60; Lmin rises
  with it (more frames short, all at the higher floor — continuous: slide = 0 at D = Lmin in BOTH
  branches, and leg is continuous there too); **head screen place = Xh projection in every branch
  -> place/between/posture/headLift tracks stay VALID (no re-solve)**; k0 has no LEG_LEN -> build[0]
  1.149 and neck 0/517 invariant; q0 short 0.269 -> ~0.39 (limit 0.6), mid q0 max 0.596 unchanged;
  LMAX = LEG_LEN*1.12 = 0.347 -> 0.47 -> tuck fires less/deeper-less (further [1] lift on the 185
  tuck frames); head depth on short frames changes ~1% (rider margin verified above).
  RISKS to re-probe after: legs q2 (357 at 75.4 already misses, tilt grows it; frames near 70 may
  cross), stance, the jacket tilt (+2-6 deg short-branch — LOOK at the done-when sheets), knee-pad/
  rib compression (lg.scale.y = L/LEG_LEN shrinks ~1.35x: pads at -0.075*scale sit closer to the
  hip), and whether 0.42 is enough (iterate 0.38-0.46 by probe; target p90 >= 0.62 for margin).
  NOTE: the offline fitters still carry OLD rig constants (head 0.58 / LEG_LEN 0.165 / boot top
  0.185) — update before any re-fit (not needed for this fix).

**Session 111 also built (committed, reusable):**
- `scripts/probe-t15p.mjs` gates: **diag** (per-frame __diag rig numbers + reach() + build() for
  0..516 — needs the stash), **goggles** (rim box + head box + face anchor at the 14 goggle frames;
  score offline against keys.json per gogglesSay: width ratio m[2]/o[2] in [1/1.2, 1.2], height
  m[3]/o[3] in [1/1.3, 1.3], centre <= 0.12 hw, 3 misses of 14), **skin** (SPOTS sampled off the
  live canvas at the 35 face-near frames — the remake side of the skin gate).
- TEMP `window.__DIAG` stash at the end of unifyRider (src/models/capybara.js, just before the
  `const hp =` line): { M, X, Xh, hip, u, D, Lmin, Lmax, leg, torsoW, sW, tuck } — **REMOVE before
  the final fix commit** (it is flag-gated and harmless, but the handoff recipe says keep src clean).

## Next step (session 112)
1. **Apply the build fix**: `export const LEG_LEN = 0.42;` (capybara.js ~line 43; update the
   comment). Then `node scripts/probe-t15p.mjs diag > /tmp/p-diag.js && node tools/film.mjs eval
   "$(cat /tmp/p-diag.js)" > /tmp/p-diag.json` (~2 s) and check: build()[1] p90 >= 0.62 (target
   ~0.65-0.70; s[465] >= 0.6 is the hard line), reach[0] max <= 0.6, build()[0] median in
   [1.05, 1.3] (should stay 1.149), reach[3] misses <= 5 (should stay 0), tuck count down. Iterate
   LEG_LEN (0.38/0.42/0.46) by probe — it is a one-constant change. Also run the `rider` probe
   (head-box ratios must stay 0 misses) and `lens` (rim outside hull, 0.07/2 misses).
2. **Goggles (5/14, budget 3).** `node scripts/probe-t15p.mjs goggles > /tmp/p-gog.js && node
   tools/film.mjs eval "$(cat /tmp/p-gog.js)" > /tmp/p-gog.json`, score the 14 frames against the
   keys.json ratios (original rim h/w and w/w per frame, in the handoff "Measured numbers"). Run2
   fails: 9 x1.31 too high; 126 0.12 hw too low; 134 0.24 too low; 357 x0.71 + 0.11 too high; 471
   x1.46. The rim is a child of the head; the head's DEPTH changed with headLift -> parallax
   between the forward rim and the deep head-box centre moved. RIM_SY = 0.71 (capybara.js ~line
   601, rim outline scaled 0.71 about y 0.062) was thin-margined (3/3 at the OLD depth): re-tune
   RIM_SY and/or the rim outline z/y with the probe; the lens gate passed at run2 — keep watching.
3. **Skin (face 12 too light, muzzle 12 too dark).** `node scripts/probe-t15p.mjs skin > /tmp/p-skin.js
   && node tools/film.mjs eval "$(cat /tmp/p-skin.js)" > /tmp/p-skin.json`; compare medians to the
   original (run2): hood #454684, face-behind-lens #895860, cheek #c07e67, muzzle #8a473f, T #5a2429
   (Lab distance <= 12 each). Remake now: face #a27679, muzzle #7e444d, cheek #b87b6a (passes, ~8.5
   — do NOT darken it away), hood #4e4b95 (passes), T #5c191c (passes). Face albedo C.face #7a514c
   and muzzle C.muzzle #422a32 (capybara.js line 20); the face carries a vertex-colour brow ramp
   (~lines 433-445) and the muzzle a rim-fade vertex colour — the face spot is behind the lens
   (lens blends toward its own colour) and the cheek shares the face albedo, so prefer vertex-colour
   / lens tweaks over a uniform face-albedo change. Muzzle render needs ~+12 R, -14 B -> albedo
   ~#482c29 as a first guess. The view angle on the face changed with the headLift depth change —
   that is why run1 (pre-headLift) passed.
4. **FULL check** after the three fixes (never while editing src/; ~3 min): target = run2 fail set
   minus build/goggles/skin (the rest are external: front/deck/map/backdrop/forest/alike/sharp/
   furrow/spruce/colour).
5. **Done-when sheets**: `compare S02 S05 S10 S15 --zoom rider`, rendered and LOOKED at (head ~half
   the body, hem at the boots with the cream sliver, boots muted blue, no swells — AND check the
   jacket tilt after the LEG_LEN change). Then T15p can be ticked if every done-when line passes:
   build rider lens cloth neck goggles skin face hands chest stance steady legs posture place
   between size.
6. **Remove the TEMP __DIAG stash** from unifyRider before the final commit (recipe in handoff
   "Probe workflow" if a later session needs it again).
7. S15 495 between-misses (27-28%) are pos-track interpolation (session 109 mechanism (b)); between
   passes anyway (6-7 <= 9) — leave.

## Known residual (accepted, log if chased)
- **S15 517-525 furrow direction**: owner family T16 + T21. Do NOT re-bisect (proof /tmp/522-notransient.jpg).
- **neck**: 0 misses at LEG_LEN 0.31 post-headLift (the 281/282 S10-crouch misses of the old handoff
  are gone — no stretched frames left). If a fix reintroduces stretched frames, re-check.
- **goggles f357**: permanent miss family (view-dependent stretch our flat rim cannot reproduce).
- **seen 6/259**: S04 110, S06 152 154, S10 294 332, S11 366. Limit 10.
- **S10 glitter at 349/351 weaker/younger**; **S10 bell dome at 273-295** smooth dome (things-gate
  compromise); **S10 rise A top 0.35 clips the board at 294**; **S15 511-516 hop grains scattered**;
  S06 144/150 head keys deliberate pre-solve; S12 426 seen (+1); S04 f108 backdrop; **S10 f357 legs tear**.
- **External failing gates (NOT T15p's):** front/deck + S15 504/514 banner-in-front (T15q),
  map/sharp/furrow (T15r/T16), backdrop/extra (T15n), forest/spruce (T15s), alike (T15t, new line
  from commit 0227602), colour mean (T05c/T19-21).
- **bell 327/330/333 "not in the picture"** in place/between: PRE-EXISTING at baseline. Do not chase.
- **S15 495 whole-rider between misses (27-28%)**: pos-track interpolation; between passes anyway.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
0. **headLift solve recipe (session 110)**: re-add the __diag stash in unifyRider (session 111 put
   it back — see Current state); probe seeks each head key frame and computes y(L) = projection(Xh +
   base*L) where base = head.localToWorld(0,-1,0) - head.localToWorld(0,0,0), Xh = stashed
   pre-unify head centre AT THE CURRENT TYPED lift (anchor Xh0 = Xh - base*Lcur); bisect L; then
   TYPE and SECANT-correct on the typed map (the map is not affine). /tmp/measure-dy.js measures
   dy = proj(X).y - keys head centre y over the 87 head frames (KEEP). keys.json is 403 in-page -
   inline the boxes (probe-t15p.mjs reads it offline and injects what a probe needs).
   **The chosen LEG_LEN fix does NOT need a re-solve (head screen place is rig-independent).**
1. **T15p gate probes**: `node scripts/probe-t15p.mjs <build|rider|lens|cloth|reach|diag|goggles|skin>
   > /tmp/p-X.js` then `node tools/film.mjs eval "$(cat /tmp/p-X.js)" > /tmp/p-X.json`. camera =
   `window.__film.camera` (NOT parented); `cam.updateMatrixWorld(true)` before project();
   `await window.__film.seek(t/30,{samples:1})` first; `import('three')` works in-page.
   The `diag` gate needs `window.__DIAG = true` (it sets it itself) + the stash in unifyRider.
2. Trees dark%: stills --samples 4 then `python3 scripts/probe-t15e.py`.
3. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`, then `python3 scripts/things-gate.py`.
4. `check` opens its player page at the END of the run: never edit src/ while a check runs. ~3 min;
   never two film.mjs commands in parallel.
5. Renders: stills at shots/still/NNNN.jpg (FOUR-digit zero pad, 720x1280 PORTRAIT); reference/frames
   are THREE-digit. boxes [x1,y1,x2,y2] in 720x1280. `strip Sxx` renders ONLY that shot; compare
   groups by shot. compare --zoom rider does NOT print posture; the check does.
6. git stash / checkout one file for bisects is safe (restore after; `git reset` the index).
7. In-page solvers: seek per frame; project with cam.updateMatrixWorld(true) + Matrix4.invert().
   `window.__film` does NOT expose the shot modules (no in-page channel override found in session
   110 — grep __film at src/main.js ~line 812 if you need one; adding a modules export to the
   contract is allowed, it is our page).

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom;
(b) the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial
labels need an emissive drive. withLabel sizes the halo from geometry. boundingBox and SETS the
material colour to the `unlit` argument at every unlit frame; it also RE-PARENTS the mesh into the
group - re-add it under its intended parent afterwards.

## Measured numbers
- **Session-111 diag (/tmp/p-diag.json, LEG_LEN 0.31 + headLift typed):** branches short 318 / mid
  199 / stretched 0; D min 0.412 p50 0.655 max 0.925; sW min 0.862 p50 1.150 max 1.782; tuck != 0
  on 185 (min -0.260); build[0] 1.1491 everywhere; [1] p10 0.453 p50 0.471 p90 0.598 p95 0.650 max
  0.827; q0 p50 0.269 p90 0.389 max 0.596 (515/516/513/514/512/32); q1 max < 0.35; q2 > 70: only
  357 (75.4); reach[3] median 0.4640, 0 misses; rider ratios 0.811-1.24, 0 misses.
- **Session-110 run2 (out/check-t15p-s110-run2.log):** FAIL(14) build front extra goggles deck map
  skin backdrop forest alike sharp furrow spruce colour; PASS the rest (place between posture
  things(10/12) rider seen lens cloth boots face black trees snow labels glow texts player own work
  errors, legs 1/517, neck PASS, stance 13/517). build says soles->hem p90 0.60. goggles 5/14 (9
  x1.31, 126 0.12 low, 134 0.24 low, 357 x0.71+0.11 high, 471 x1.46). skin face #a27679 (12 light),
  muzzle #7e444d (12 dark).
- Session-110 run1 (before headLift): FAIL(15) incl. place/between/posture; goggles 2/14 (357 x0.54,
  471 x1.35). Session-108 run1 / session-109 iso107 / session-105 baseline: see git history of out/
  logs (baseline FAIL(12) = build rider front extra lens cloth deck map backdrop forest spruce
  colour).
- **goggles ratios (keys.json original, head-width units):** rim h/w and w/w per frame -
  9: 0.295/0.750, 66: 0.369/0.766, 126: 0.305/0.797, 134: 0.337/0.809, 180: 0.299/0.753, 222:
  0.326/0.724, 357: 0.490/0.859, 450: 0.313/0.727, 471: 0.300/0.769, 477: 0.338/0.768, 483:
  0.341/0.786, 498: 0.318/0.812, 501: 0.319/0.789, 507: 0.304/0.770. Gate bands: h/w in [0.769,
  1.3], w/w in [0.833,1.2], centre <= 0.12 hw.
- snow gate x1.40 (93 key frames). keys.json S12 "above" keys 405/414/426/435/444.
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
- **size gate** sqrt(area ratio) in [0.75,1.33] on >=90% of ~370 boxes; **place** centre dist/1280 in
  %, median <=2.5, p90 <=6, at most 3 places >10%; **between** midpoint centres <=9% of frame
  height, <=9 of ~313 miss; **shape** width/height ratio x0.69-1.45, <=2 of ~133 miss.
- **things gate**: per-thing colour clusters over all key frames outside S16/S17, at most 12 total.
- **horizon above** = camera-only; **black gate** per key frame L<12 share <= original + 4 points.
- **The compressed course (~13.5 m vs ~30 m)**: per-thing scale ramps + banner z offset + scaleRoot
  map sizes; do not fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; still only overwrites listed frames.
- **chest** linear interpolation gate 45 deg/90%; **hands** >=85% within 0.35 head-widths (targets
  are head-box RELATIVE in both gate and aimHands - head moves do not break it); **neck**
  reach()[3] within 12% of its median in all but 5 frames - reach()[3] = k/sW = HEAD_Y + cHead.y -
  0.195 = 0.4640 (a CONSTANT at LEG_LEN 0.31 post-headLift: k0 has no LEG_LEN and no frame is
  stretched; only a rig change to HEAD_Y/cHead.y/0.195 moves it, or a branch-split leg lift which
  makes it bimodal); **legs** <=5 of 517 (q0 0.6, q1 0.35, q2 70; now 1/517 = 357 q2 75.4); **stance**
  <=26 crossed.
- **build gate** (film.mjs BUILD probe): [c.dist(H)/hw, H.dist(S)/hw, bootBoxH*sc/hw, sc(head)/
  sc(body), headPx]; hw = head LOCAL box width x sc(body); kit() caches the head/boot LOCAL boxes
  once per page. Gate statistics: [0] median in [1.05,1.3] (neckHw, now constant 1.149), [1] **p90 =
  s[floor(0.9*517)] = s[465]** in [0.6,0.85] (legHw) over ALL frames (TURNS runs 0..516), [2] median
  in [0.24,0.42] (0.33), [3] within 5% of its median in all but 5 frames (1.000 everywhere).
  **boxOf(bootL) cancels bootL's own matrixWorld - put boot scale on an inner group.**
- **rider gate**: head box area-ratio sqrt in [0.75,1.33] at the 85 uncut key frames (4 misses; probe
  shows 0 misses, ratios 0.811-1.24); between keys, headPx vs the GEOMETRIC interpolation of the key
  headPx within x1.2 (8 misses).
- **lens gate**: rim vertices' max signed distance OUTSIDE the head-mesh screen hull, in hull
  widths, at the 14 side views (limit 0.07, 2 misses). Head hull excludes the rim and transparent
  materials.
- **cloth gate**: jacket/trousers/boots Lab-median distance <= 13 at the 18 cloth frames; a
  material's render is ~x1.4-1.7 ABOVE its albedo, so a gated albedo sits BELOW its target render
  hex (jacket #242955 for #2c2f6e, boots #1d2d53 for #314373); fillT lowers the shade floor further.
- **goggles gate**: rim box vs keys.json rim box, centre/width/height in head-box widths; bands h
  [0.769,1.3], w [0.833,1.2], centre 0.12; 3 misses allowed of the 14 goggle frames.
- **posture gate**: headOver = [(cx_h-cx_b)/s, (cy_b-cy_h)/s] with the BOARD box as the second
  point (film.mjs line ~301: headOver uses b.head and b.board), s = sqrt(head box area);
  |ours - original| <= 0.4 head sizes on >=85% of the 67 frames (<=10 misses).
- **skin gate**: medians of hood/face-behind-lens/cheek/muzzle/T over the face-near key frames
  (SPOTS at head-box-relative [.04,-.53], [.04,-.27], [-.2,0], [-.09,.1], [0,.13] from the face
  anchor; 8x8 mean of a 2r box, r = max(3, .03*headW)), at most 12 Lab apart from the original
  (run2: face #a27679 vs #895860, muzzle #7e444d vs #8a473f fail; originals: hood #454684, face
  #895860, cheek #c07e67, muzzle #8a473f, T #5a2429).

## Gotchas (carry forward every one that still applies)
- **T15p s111 (NEW)**: **build [1] p90 = s[465] — the gate fails by ONE frame (466 < 0.6, need
  <= 465)**, and **[1] ≈ 1.149*q0 + 0.165** — the build gate and the legs q0 limit fight over the
  same hem height; q0 max is 0.596 (frames 512-516, 32, all MID branch). **62% of frames are in the
  SHORT branch** (leg = legMin floor) because headLift shrank D — the short cluster ([1] ~0.47) is
  what keeps p90 down. **k0 = (HEAD_Y + cHead.y - 0.195)*sW = 0.464*sW has no LEG_LEN** — build[0]
  and neck are LEG_LEN-invariant while no frame is stretched. **tuck (185 frames, min -0.26) pulls
  the hem down and partially cancels any lift**; LMAX = LEG_LEN*1.12 so a bigger LEG_LEN also
  reduces tuck. **The head's screen place = Xh's projection in EVERY branch** (mid/stretched X = P,
  short X slides ALONG the ray through Xh) — rig changes that only move leg/hem do NOT invalidate
  the typed headLift tracks; changes that move Xh (HEAD_Y, crouch fold pivot HIP_Y) do.
- **T15p s110**: **headLift's typed-lift -> screen-y map is NOT affine** (the body rotation
  follows D, so the base vector moves with the lift): solve in-page on the stashed Xh, then
  SECANT-correct on the typed values (two typed rounds + one secant step got all 87 frames to
  <=12 px). **The head's screen place is rig-derived** - unifyRider puts the head middle on the
  camera ray through the pre-unify head place; headLift shifts that ray; the mid-branch leg
  (= D - torsoW), hips and jacket axis follow, the board does not. **Rig-constant changes that move
  Xh (HEAD_Y, HIP_Y via the fold pivot) invalidate the typed headLift tracks** - re-solve after.
- **T15p s109**: **goggles RIM_SY is thin-margined (3/3 at every uniform scale at the old head
  depth)**; f357 is a permanent miss. **Isolation recipe works**: checkout the older src, full
  check, diff logs, restore.
- **T15p s108**: **LEG_LEN is double-edged** (pre-headLift context: stretched frames existed then;
  now there are none) - the hem marker (body.userData.hem at body-local 0.195) is the gate's
  reference - do NOT move it. The build channel scales rider.root; unifyRider's sW reads
  rider.root.scale.x; boot scale lives on an INNER group under the exported bootL; the CLOTH
  trouser sample point moves with the boot box top; surfZ bulges are inside-only; the offline
  fitters still carry OLD rig constants (head 0.58 / LEG_LEN 0.165 / boot top 0.185) - update
  before re-fitting.
- **T15p s107**: boot scale on inner group; boots albedo #1d2d53 + fillT 0.02 (cloth 8.0);
  unifyRider sW reads root.scale; jacket #242955 + fillT 0.02 (cloth 6.9); trousers cream #efe6d8
  (cloth 11.9 tight). The skin gate (hood #454684 etc.) is separate - do not touch the hood albedo
  for the jacket's sake.
- **T15f s105**: trail groove jitter must stay CORRELATED (smoothstep value noise, 0.8 m); groove
  fade-in 517-521; s07/s11 bursts faint traces (op 0.2, life 7, ground:true).
- **T15f s104**: burst windows use `f:` - a NEW emitter window must name its centre like the loop it
  joins; white grains need grainTex powder mass + wider scatter; glitter `at` is a WORLD point.
  Bursts without `ground: true` rise in front of the board (seen fails).
- **T15f s103**: trail.js group window is 507 (NOT 496); groove opacity fades 517-521; uSoft per-pixel.
- **effects.js groove**: min centre spacing 0.25 m; `G.curve` offsets in shot world axes at solve time.
- **T15f s102**: S10 rise A at z 1.6 sits BEHIND the bell - do not move it in front. Bell y ~0.31 at
  273-291.
- **Boots albedo history**: #263c5f -> #2e4070 (too bright) -> #1d2d53 (pass). bootLite #5467a5 UNUSED.
- **Snow grain**: five octaves in scene.js ground onBeforeCompile; amps give x1.40.
- **In-page probes**: always `cam.updateMatrixWorld(true)` before project(); camera = __film.camera
  (not in the scene graph); keys.json is 403 in-page - inline it (probe-t15p.mjs injects it);
  `import('three')` works in-page; canvas.toDataURL() after an awaited seek gives a frame for a/b sheets.
- **T15e model (pass 6)**: needles dominate, pillows accents; needle fringe on MIDDLE tiers only;
  T 8/9; fir has NO fillT override; do NOT starve the dark share with white pillows.
- **things at the 10-12 zone**: do not add background green behind a thing box.
- **T15e placement law**: every decor tree stands BEHIND that shot's rider path and thing planes; sx
  0.5-0.66. Keep-outs: S01 f31 (380,336), S09 f264 (284,264).
- **aimHands ray-sphere**: roots are `b +- sqrt(disc)` with b = (shoulder-cam).ray; targets are
  head-box relative (gate and aimHands both) - head movement does not break the hands gate.
- **T15m mechanism**: unifyRider(rider, camPos, chestDeg); headQ' = qBody^-1 * qOld * headQ keeps
  world head rotation exact; qOld from the UN-flipped boot line; flip (board Ry180) moves boot tops
  0.24 sideways; bridgeLegs base branch tucks from PRE-FLIP boot tops; stretch cap LMAX*1.02.
  T15p WITHDREW the neck-scaled body - do not re-add neck/headScale. unifyRider also SETS
  head.position - the head is NOT rigidly at HEAD_Y after unify.
- **applyShot resets head/body Euler every call**; any NEW derived transform needs the same audit.
- **Boot bbox z-centre ~ +0.0098-0.0125**: bgOuter.position.z = -0.0098; keep it.
- **aimHands runs after the second bridgeLegs and before the ground trick**.
- **riderdata.js is GENERATED** - edit scripts/make-t15m-data.mjs; the page must never import/load
  reference/ (own work gate).
- **The 554->555 join is seamless by typed equality**: s16/s17 scaleRoot + clothY join values and
  focus 24 must stay equal in both files.
- **Banner trim/studs/digits are CHILDREN of the cloth** (clothParts=[cloth]); digit plane = cloth
  height; glyph fill = textCanvas `fill` (0.75). Rack focus is the crisp-digits lever, not scale.
- **S06 144/150 head keys are deliberate pre-solve**; type-head.mjs re-types ALL shots - restore
  those two keys after any full head re-type.
- **S12 wreath world moved ~6 m nearer at 426-444**; do not "fix" the 444->450 jump without the cut.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **Head keys change the rider SILHOUETTE against every measured box**: after ANY head reshape,
  watch things and place.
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
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a
  dark map per-texel; keep the fill uniform. The fill lifts every box median: after any global light
  change re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin** -
  EXCEPTION: the T15m head compensation keeps the head's world transform EXACTLY; and (session 111)
  a LEG_LEN change does NOT move the head's screen place at all.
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
  linearly re-interpolated between new fitted keys.** track() is a Hermite spline with tangents -
  probe the page for exact captured values. (chest channel: LINEAR interpolation; T15p build and
  headLift: trackLinear, which returns 1 OUTSIDE its key range - type boundary keys.)
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- The map lean keeps the 3D centre, not the screen centre: re-check place on S17 after any lean change.
- The original map is a tilted diorama: every front face is seen from ~25-30 deg above the face
  normal at the resting 68.8 deg camera; in our flat world each thing leans back 40-62 deg.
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
- **T15p's remaining blockers: build [1] (fix chosen: LEG_LEN ~0.42, NOT yet applied), goggles
  5/14 (parallax after the head-depth change; RIM_SY ~0.71 thin-margined), skin face/muzzle 12
  apart (view angle on the face changed with the headLift depth change).** Everything else in
  T15p's done-when passes.
- **External failing gates** (NOT T15p's to own): front/deck + S15 504/514 banner-in-front (T15q),
  map/sharp/furrow (T15r/T16), backdrop/extra (T15n), forest/spruce (T15s), alike (T15t), colour
  mean (T05c/T19-21).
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