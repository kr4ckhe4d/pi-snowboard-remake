# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15j is **partial** (session 78): the `things` gate (32 wrong at baseline, at most 12). Session 78 built an
offline replica of the gate and applied a batch-1 albedo retune of nine model files; the replica went
28 -> **18** misses. The full `check` has NOT been re-run since the batch-1 edits - the first job of the
next session is to finish batch 2 on the replica, then run the full check once.
MID-SESSION an external commit landed: **3d88b17 "Film tool: body, legs and boots are one piece in every
frame; task T15k"** - tools/film.mjs gained a new `legs` line (LIMIT.legs 0.6 / legsBeside 0.35 /
legsDown 70 / legsMiss 5) that measures `body.userData.hem` against the boots, and tasks.md gained **T15k**
(recipe in its task text; `userData.hem` does NOT exist in capybara.js yet, so `legs` will FAIL on the next
check - that is T15k's, NOT a regression of yours). My commit d248591 sits on top of it. Baseline logs
(out/check-t15i-s77-base.log and its two gate-identical twins) predate the tool change: everything except
the new `legs` line still means what it meant there.

## What session 78 changed (do not revert)
1. **New tooling (reuse, do not rebuild)**:
   - `scripts/things-boxes.mjs` - extracts the tool's own MEASURE verbatim from tools/film.mjs and prints
     an eval payload measuring every key frame's remake boxes. Run:
     `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval "$(cat /tmp/measure-all.js)" > /tmp/things-boxes-raw.json && mv /tmp/things-boxes-raw.json /tmp/things-boxes.json`
   - `scripts/things-gate.py` - exact offline replica of mixAdd+mixSay (same seeds, 97th-pct seed 2, 15
     Lloyd rounds, >=12% cluster filter, tol 13 on [L/2,a,b], Math.round shares, lack r<0.5o, extra o<0.4r,
     S16/S17 excluded, body+board counted as things, middle-80% 20x20 samples). 2 s per round.
     `python3 scripts/things-gate.py [--all]`. Shares land within ~+-4 points of the gate (LANCZOS vs the
     browser's filter): keep a margin (target <=10, not 12).
   - `/tmp/frame-list.txt` - the 99 key frames outside S16/S17 as `still` args. Stills must be rendered at
     `--samples 4` (the check's own count) into shots/still (still only overwrites listed frames).
2. **Batch-1 albedo edits** (all in src/models/, colour-only, geometry untouched):
   - canvas.js: `knitCanvas` gained `hi` (rib-HIGHLIGHT rgb triple, default "255,255,255") and `stripe`
     (default "#b78ba4"). Crimson knits must pass a RED highlight (`hi: "255,60,80"`) - a white highlight
     lifts the map's mean and with it the shade fill's hue, reading pink.
   - capybara.js: jacket #212668->#2e2c48, jacketDark #1c215e->#262440, board #952355->#6e1743, board
     roughness 0.5->0.68. HOOD untouched (skin gate passes on it).
   - banner.js: CRIMSON26 #380a20->#300011, CRIMSON27 #2b091e->#200008.
   - stocking.js: CRIMSON #4e0625->#3d0012 + knit hi red. CUFF untouched (passes).
   - beanie.js: brim base #7c1a36->#b8ab9e, rims CREAM #cfc4b8 (was #902244), pompom #e0d7cf (was
     #932245), crown knit hi red. (The old WHITE constant is gone - the brim/pompom were CRIMSON here,
     which is why the gate never saw the original's cream #e4d4cb cluster.)
   - snowman.js: snow #946d8a->#a79aa2 (was mauve - the source of the extra #633b67), pompom #e0d7cf,
     hat/scarf knit hi red + stripe "#e8e0d6" (was mauve #b78ba4).
   - bell.js: gold gradient stops -> #dcc9b0/#c0a488/#a89078/#8f7663 (pale bronze; the old yellow stops
     rendered the extra #d6bf61).
   - wreath.js: ring #295032->#2e382a, sprigs #45764b->#3a4234, BOW #6e0c21->#55082b, RIBBON
     #55081a->#4a0624, balls #938177/metal0.3 -> #c2ab84/rough0.55/metal0.05 (both makeWreath and
     makeWreathLoose; the old tan metal ball was the extra #9c6b58).
   - bauble.js: GREEN #293323->#4a7a48.
   - house.js: WALL #573328->#5a3a36, GABLE #4e2c22->#523430, ROOF #45261d->#6b4a3c, SNOW
     #9e98b8->#a396a0.
3. Reference objects looked at: bell, wreath, beanie, stocking, bauble, snowman, house, board + a remake
   f327 wreath crop (the remake ribbon/bow read orange-red and the balls tan).

## Next step (session 79) - finish T15j
Replica after batch 1 = 18 (gate would read ~20): banner2026 lack #b1665f 4/27; board lack #80738a 10/21,
#612d4b 6/13, #35396b 6/13; snowman lack #874e65 4/13, #60051f 4/13; bauble lack #5b7a4c 3/15 + extra
#8fa357 11; stocking lack #873857 1/25, #4e0015 0/30 + extra #8e0320 58; bell lack #711629 4/11; wreath
lack #5b543b 12/30; beanie lack #560017 1/35 + extra #9f0411 39; banner2027 lack #5d0115 5/48, #a16d53
3/19 + extra #930529 60. body and gift PASS now.
Batch 2 targets (edit -> re-render ONLY the affected frames at --samples 4 -> replica):
- **stocking** (3): one cluster #8e0320 58%; the original spreads #4e0015 30 / #6e001c 23 / #873857 25
  (the last a lit mauve, G=56). #3d0012 is too dark - the fill floor swamps the spread. Try a mid albedo
  (~#4a0018) and/or stronger knit rib contrast; check where #873857's G comes from (lit side + sky).
- **beanie** (2): crown one cluster #9f0411 39% vs #560017 35 + #880021 27 - darken RED (~#2a0006) and/or
  deepen the rib shadows for tonal spread. Cream brim/pompom now PASS - do not touch.
- **banners** (4): cloth still too light (#930529/#8a1743 vs #5d0115/#760123) BUT the tan clusters
  #b1665f (2026) / #a16d53 (2027) - gold digits/line blurred over the cloth at 20 px - died with the
  darker cloth. Lift the digit/line gold (banner.js GOLD #c29f33, digit mat #ceb16e) so the tan returns
  while the cloth stays dark.
- **bauble** (2): GREEN #4a7a48 renders #8fa357 (too light/yellow) -> darker olive ~#3a5a38.
- **snowman** (2): hat/scarf crimson fell to 4% (#60051f and #874e65 each need >=6.5): run `--all` to see
  the clusters; the white stripes may now dominate the box - lighten/resize them or lift the knit crimson.
- **wreath** (1): fir #5b543b 12% vs 30 - darken sprigs toward neutral (~#333b2e); keep the green readable
  (rubric) - do not go below the fir looking dead.
- **bell** (1): ribbon #711629 4% vs 11 - lift RIBBON #330407 / BOW #25040c a touch.
- **board** (3, lowest priority): the three lacks are SHADE tones inside the box (#80738a gray-mauve =
  shaded snow/white pattern blur, #612d4b plum, #35396b blue-purple = shaded board under sky light); the
  extras are fixed. Try roughness 0.8 or a desaturated crimson; each lack is one miss - leave if stuck.
When the replica reads <=10: full `check` tee'd to out/check-t15j-s79.log. Verify things <=12 AND skin,
labels, glow, black still PASS AND no baseline PASS line fails - EXCEPT the new `legs` line (T15k, expected
FAIL) and the pre-existing fails (place/between/shape/size/horizon/trees/snow/colour). Watch: per-shot
colour numbers (baseline list below), labels weakest x0.52 (the beanie brim is now cream - contrast
changed), black (darker albedos), skin (hood untouched - should hold).
Then the done-when sheets: `compare f108 f222 f291 f327 f384 f477` - look at every part of every thing
beside the original. Then tick T15j, rewrite this handoff, commit, task_complete.
T15k (the new external `legs` gate) is a SEPARATE task - do not start it unless T15j closes; its recipe is
in its tasks.md text (add body.userData.hem, derive the body from the board, re-solve stance + face after).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Things loop: things-boxes.mjs + things-gate.py + stills @4 samples (see Current state). Full check only
   at milestones - the replica is 2 s.
2. Page-side boxes: /tmp/probe-boxes.js (MEASURE clamp template); `node tools/film.mjs eval "$(cat file)"`.
3. Remake boxes offline: `node scripts/fit-props.mjs s09:bell:1` (3rd field = freeY).
4. Pose loop: `node tools/film.mjs compare Sxx --zoom rider`; stills: `still f273 f282 --samples 8` then
   crop with PIL and LOOK with read. Posture tables /tmp/posture-*.py; letters /tmp/letters*.py.
5. FPS = 30; still/compare/strip frame args need the `f` prefix; never two film.mjs in parallel; tee FULL
   check logs. Sheets land in shots/compare/, shots/object/, shots/still/.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom;
(b) the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels
need an emissive drive. withLabel sizes the halo from geometry.boundingBox. Uniform halo sprite stays
faint (0.1); warm label PointLight 0.05. Map labels carry material.color (1.9,1.5,1.05). The labels gate's
`dark` metric is also sensitive to DEPTH-OF-FOCUS blur in front of the word (session 72).

## Measured numbers
- Baseline gate (out/check-t15i-s77-base.log, gate-identical twins check-t15g2-s75-run2 / -t15i-s76-run1):
  PASS contract/cuts/repeat/ground(0/242)/side(2/46)/slope(0/80)/steady(max 68)/stance(9/517)/posture
  (3/67, median 1.30)/boots(259/259)/face(85/85)/skin/black/labels(weakest x0.52)/glow/texts/player(60)/
  own work/errors; FAIL place(median 1.2, p90 5.1, 32 >10%)/between(36)/shape(15)/size(88%)/horizon(7)/
  things(32)/trees(11/13)/snow(x0.23)/colour(12.6, worst f49 31.9). The NEW `legs` line will FAIL on the
  next check (T15k owns it; body.userData.hem missing).
- Things replica: baseline 28, post-batch-1 18 (list in Next step).
- Posture row budget (dist, 0.4 fails): misses 170 S07 0.54, 507 S15 0.43, 498 S15 0.40; borderline 357
  S10 0.40, 204 S07 0.39, 90 S04 0.39, 291 S10 0.39, 102 S04 0.36, 333 S10 0.35, 444 S12 0.32.
- Steady: max step 68 deg (S15 497->498); fast frames budget 15 of 517. LENGTH clause = board vs body in
  WORLD units (killed the hip-hang equalisation, session 75).
- Fill constants: FILL_T 0.035, FILL_LIT 4.0, K_MAX 10 (src/shadefill.js). The fill sets a floor of about
  L*20 on every shaded surface - the original's stocking shadow #4e0015 is L*13.8, reachable only inside
  tol 13. Black gate margin depends on FILL_T - do not lower it globally without re-checking black.
- By-shot colour (baseline): S01 17.8 S02 28.7 S03 13.0 S04 15.5 S05 22.1 S06 11.9 S07 11.6 S08 12.2
  S09 11.0 S10 11.8 S11 10.6 S12 10.5 S13 15.2 S14 8.5 S15 10.5 S16 12.2 S17 10.6 (S02/S05 = T19).

## Rubric scores
Not reviewed (T15j is a colour task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The size gate** = sqrt(remake box area / original box area), in [0.75, 1.33] on >=90% of the 370
  measured boxes; **place** = centre distance / 1280 in %, median <=2.5, p90 <=6, at most 3 places >10%.
- **keys.json boxes are "the visible part only"**; `covered` boxes are not counted. MEASURE is
  geometry-based (projects mesh vertices, clamps to frame; decor/occlusion/shadows never change it).
- **The things gate**: per thing k-means-ish colour groups (5 clusters, seed = median-nearest pixel then
  the 97th-percentile farthest, 15 Lloyd rounds, clusters >=12% kept, sorted by size) of the middle 80%
  of the box over ALL key frames outside S16/S17 (body and board count as things); pixels are
  [L/2, a, b, r, g, b]; lack = original group with remake share < 0.5 * original share; extra = remake
  group with original share < 0.4 * remake share; tol 13; at most 12 total. check renders its key frames
  at 4 samples - match that in stills.
- **The shade fill** (src/shadefill.js): uniform emissive k = FILL_T/lum(fill colour), NO emissiveMap;
  fill colour = own colour or the map's MEAN colour; mapped materials also get their albedo cut by
  FILL_T/(mapLum*lum*4) (clamped 1 - a very dark mapped albedo loses its albedo and reads as the fill).
- **The black gate**: Lab L < 12 on the downsample of every key frame; remake <= original + 4 in at most
  8% of frames. **The skin gate**: four 8x8 samples around the face marker, Lab <= 12 each.
- **The labels gate**: letters() dark > max(15, 2*o.dark) or clear ratio < 0.5 fails.
- **The posture gate**: headOver = head-box centre minus board-box centre / sqrt(head box area); >=85%
  within 0.4. Original median 1.36, remake 1.30.
- **The slope/side/steady gates**: slope = board screen angle mod 180, "points at the camera" passes at
  end <= 35 deg; side = which face we see; steady = per-frame step <= 20 (45 in 346-360) + per-shot turn
  totals + board vs body length x0.86-1.16 IN WORLD UNITS.
- **The crouch**: CROUCH_DROP 0.10 body-local per unit + CROUCH_FOLD 0.45 rad/unit hip pivot.
- **The NEW legs gate** (commit 3d88b17): body.userData.hem (middle of the hem opening, +y up into the
  jacket) vs the middle of the boots, in parts of the head-to-hem distance (<=0.6), lateral offset off the
  jacket axis (<=0.35), hem angle off the board upright (<=70 deg); <=5 misses. Needs the hem marker added
  (T15k). TURNS now also carries reach() per frame.
- **mod.focus / mod.lens**: number or FUNCTION (tf in frames, cam) - a track object is NOT accepted.
- **Node-side canvas stub** for importing src/models exists (measureText/fillText/fillRect/paths/
  gradients). **Screen positions at a frame**: eval with an IIFE (one argv token via "$(cat file)");
  window.THREE not exposed; FPS = 30. MEASURE clamps boxes to the frame (null when degenerate).

## Gotchas (carry forward every one that still applies)
- **NEW (session 78)**: rendered hue tracks albedo hue (render G/R ~= albedo G/R); the original's crimsons
  render G=0-5, so crimson ALBEDOS need G=0-2, not 6-40. White rib highlights in knitCanvas lift the map
  mean and the fill hue -> crimson knits need `hi: "255,60,80"`.
- **NEW**: the shade fill floors every shaded surface at ~L*20; clusters darker than that are unreachable.
- **NEW**: the things replica's shares are +-4 points off the gate - keep margin.
- **NEW**: commit 3d88b17 (external) added the `legs` gate + T15k; `legs` FAILs until T15k adds
  body.userData.hem - not your regression.
- **264 bell sliver: DO NOT RETRY.** Proof in .ai/decisions.md session 77 (remake 264 camera pins the bell
  at D~9 m where it is ~166 px; gates pass at 264).
- **applyShot runs ONCE PER LENS SAMPLE: reset every channel it reads or writes on every call.**
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when the centre is
  off vertically.
- **Mirror trap in the bell bow**: rotation.y = pi + sign-flipped rotation.z sends the outer end UP.
- **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail; references:
  out/check-t15g-start.log (OLD things gate), out/check-t15g1-s73-final2.log, out/check-t15g2-s75-run2.log,
  out/check-t15i-s76-run1.log, out/check-t15i-s77-base.log.
- **THREE.Color is linear; canvas pixels are sRGB.** **A mapped material's emissive must not ride a dark
  map per-texel**; keep the fill uniform. **The fill lifts every box median**: after any global light
  change re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin** (crouch,
  fold, riderScale, headScale). Camera-about-body scales do NOT move projected boxes.
- **The object sheets light the model neutrally**: judge things by probe/gate numbers, SHAPE by sheets;
  judge COMPARE-sheet colours from full-res still crops.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO
  emissive. **Vertex colours multiply the material colour.**
- **The edit tool is atomic**; surgical multi-line source surgery = python heredoc.
- **The stance sign trap**: stance' = folded(boardYaw - bt).
- **fitLock in src/shots is OFFLINE-ONLY**; --freepose ignores it too.
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.**
- **Small bright dots do not survive a cascaded gaussian**; COMP_FRAG add tinted warm.
- **A label's glyph texture must be WHITE**; fade a bright dot string with opacity.
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert().
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.** keys.json box names can be wrong.
- **Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN camera.**
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera;
  lean + tips toward -x; rider's LEFT is +x; board length axis body-local x; rider faces +z.
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y after.**
- **s03's rider pos is the module-level `const riderPos`** - type-freepose.py rewrites the const's track.
- **Dense pos/lean/boardOff tracks are linearly re-interpolated between new fitted keys.**
- **A worktree renders need reference/ symlinked in.**
- **The s11 rider's z and the focus are coupled through autofocus** - RE-MEASURE focusDist if it moves.
- **A crouch track's values are bounded by the posture budget, not by the sheet.**
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- `still` only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN; size/horizon
  gates sample ONLY keys.json key frames.
- reference/frames are named 000.jpg..674.jpg. **fit-t02.mjs plain mode refits board channels per key
  independently - breaks `steady`; use --recenter or --freepose.**
- **The compressed course (~13.5 m vs ~30 m): only keyed boxes are gated - accept map-scale spreads.**

## Known problems / blockers
- **T05c (pre-existing failing line)**: colour mean 12.6, worst f49 31.9 (S02 rider) - owned by
  T19/T20/T21 EXCEPT S02. S02 also reads: rider ~1.5x too big, head turn wrong, rider too dark, sun/long
  shadow missing (T19).
- **T15k (NEW, external)**: the `legs` gate - rider hangs apart from the board; recipe + trial notes in its
  tasks.md text (hem marker, derive body from board, re-solve stance 63 frames + face 17/85 after).
- **T15i residuals (accepted)**: 264 sliver height (proof above); 272 size x0.79; 327/333 far specks "not
  in the picture" (fitter cannot reach a 25 px speck).
- **T15g2 residuals (accepted)**: posture misses 170/507/498; borderline 357/204/90/291 at 0.39-0.40;
  S10 339-347 board underside where the original shows the deck (T20); S10 353 rider ~half size (T20);
  S10 348 board x1.46; S05 upright arms-out (T19); S12 393/399 torso floats left of the boots (T19/T20).
- **The remaining external gates**: T15h (horizon above S12 405-444 + S16 534-550, S16 camera drift, map
  lean-back ~30 deg, trail core ~6 px), T15e (spruces rebuilt from branches + trees shares), T15f (snow
  grain x0.23, spray low+grains, S12 groove direction, S15 furrow). T05c stays blocked until T19-T21.
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513 banner2027
  digit overlapped (T21); S16 546 compressed (accepted); S16 526/531 grazing groove (accepted); ornaments
  lose chroma at 660-674 (accepted).
- **T15 residuals (accepted)**: S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller; S02 long
  rider shadow missing (T19). S09 bell visible at the right edge 240-258 where the original shows none
  (pre-existing, ungated). S09 264 rider reads prone on the bell heap (T20).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it.