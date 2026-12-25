# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15j is **partial** (session 79). `things` went 32 (baseline) -> **16** at the full check
(out/check-t15j-s79.log), `colour` 12.6 -> 12.1. The bell now PASSES its gate; the banner tan clusters
lifted (banner2026 #b1665f 10%, banner2027 #a16d53 8%); the snowman improved (2 -> 1 miss). Two batch-2
edits REGRESSED at the gate and were REVERTED: the stocking mid-albedo (#4a0018) and the bauble dark
olive (#3a5a38).

**The remaining 16 misses are BLOCKED BY THE LIGHTING RIG, not by albedo.** Do not keep grinding albedo
on them - it does not work (see "Why albedo cannot close T15j" below). The misses: stocking 3, beanie 2,
snowman 1, bauble 3, wreath 1, bell 1, banner2026 1, banner2027 2, board 2. To close T15j (things <= 12,
and its done-when also needs `skin`, which is a pre-existing external fail) the rig must change.

`legs` and `goggles` are NEW external gates (commits landed mid-project) and FAIL for missing
`body.userData.hem` / `head.userData.goggles` - owned by T15k / a new task, NOT regressions of yours.
`skin` FAILS pre-existing (hood #4e4c95 vs #454684, muzzle 14 apart): session 79's diff is 7 thing-model
files only (capybara/main/scene untouched), so skin failed at session start too - it is not yours.

## What session 79 changed (do not revert)
Batch-2 albedo edits, all colour-only in src/models/, verified against the full check:
- **bell.js**: BOW #25040c->#360a16, RIBBON #330407->#450a1a (more blue, lands the ribbon on the
  original's #711629). The bell now passes the things gate. KEEP.
- **banner.js**: GOLD #c29f33->#c99b7e, digit material colour + withLabel unlit #ceb16e->#d6a793
  (DESATURATED tan-rose, not yellow-gold - the original's blurred digits read #b1665f/#a16d53);
  cloth roughness 0.62->0.85 (cuts the sun specular that read the cloth light). The tan clusters lifted.
  KEEP. (Plateaued at 10%/8% - the digit AREA, not brightness, is the limit; see Next step.)
- **snowman.js**: crown stripe [[90,122]]->[[104,118]] (thinner), knit hi "255,60,80"->"255,30,50"
  (less green) on crown/brim/scarf/tail. Improved 2 -> 1 miss. KEEP.
- **beanie.js**: RED #3d010a->#2a0006, crown ribs 1.3->1.6. Neutral at the gate (2 misses either way);
  kept. The cream brim/pompom PASS - do not touch.
- **wreath.js**: sprigs #3a4234->#333b2e. Neutral (1 miss either way); kept.
- **stocking.js** and **bauble.js**: REVERTED to the batch-1 values (CRIMSON #3d0012 / ribs 0.45;
  GREEN #4a7a48) after they regressed.

## Why albedo cannot close T15j (the diagnosis - read before touching these)
The gate wants, per thing, several colour clusters matching the original's. The remake's crimson/glass
things render as ONE uniform bright cluster because:
1. **They are FULLY LIT with no shaded side.** The stocking (S07/S08), beanie crown and snowman
   hat/scarf get sun all over; there is no part sitting at the shade-fill floor. The original has a dark
   self-shadowed knit side (#4e0015/#6e001c/#560017/#60051f) AND a sky-lit mauve lit side (#873857/
   #874e65). Albedo is uniform, so it cannot produce "dark shadow + blue-mauve lit" at once - only
   lighting (a shaded side + sky light on the lit side) can.
2. **The shade fill floors and desaturates.** shadefill.js adds a uniform emissive = map-mean x k and
   cuts the mapped albedo by (1-cut); for a dark knit cut is large, so the albedo variation (and any
   shading) is washed out to the fill's uniform colour (#8e0320/#90020d). Raising FILL_T's floor or
   lowering it does not create a shaded side either.
3. **The banner cloth is fill-floored** (unmapped dark albedo -> cut=1 -> reads as the fill, luminance
   fixed at FILL_T), so it cannot be darkened toward #5d0115 by albedo; only less specular / bloom or a
   global fill change moves it.
4. **The bauble is glass** (MeshPhysicalMaterial clearcoat 0.7): reflections lift/desaturate the whole
   ball, so a darker olive only widened the extra (#8f8a50).
Verified empirically: lightening the stocking albedo made it ONE brighter cluster (4 misses); darkening
the bauble made its extra worse (3 misses). Both reverted.

## Next step (session 80) - the rig change that T15j actually needs
The task's own rule: "When all parts of a thing are too light or too dark, change the light, not the
paint." Try, in this order, re-running `python3 scripts/things-gate.py` (2 s) after each and a full check
only at milestones:
1. **Give the crimson family a shaded side + sky-lit mauve.** Options: (a) a per-object fill reduction -
   mark the stocking/beanie/snowman-hat/bauble materials `userData.nofill` (fillMat skips them) but add a
   SMALL custom emissive so shade does not go to pure black, then let sun+sky shape them; or (b) raise the
   scene's sky/hemisphere light a little so lit crimson picks up blue (mauve) - re-check colour/black/
   snow after, it is global. Measure on the stocking first (frames 186-240), then the beanie (366-414).
2. **Banner tan**: the digit AREA caps the cluster (~10-13%). The original's tan is 27%/19%, so its digits
   are thicker/bigger. Thicken the digit glyph (textCanvas weight/height) or add a gold underline band
   WITHOUT moving the cloth box (the measured object is the cloth; digits are in clothParts). Careful:
   geometry changes move place/size - re-check those.
3. **Bauble**: reduce the clearcoat (0.7 -> ~0.3) or roughness up so reflections stop lifting the bands;
   or accept 2-3 misses (it is glass in the original too).
4. **board** (2 misses, lowest priority): the lacks are shade tones inside the box; leave if stuck.
When things reads <= 12 at the replica with margin (target <= 10): full check tee'd to
out/check-t15j-s80.log, verify things <= 12 AND skin/labels/glow/black unchanged AND no baseline PASS
line fails (EXCEPT the external legs/goggles and pre-existing skin/place/between/shape/size/horizon/
trees/snow/colour). Then the done-when sheets `compare f108 f222 f291 f327 f384 f477`. T15j's done-when
also lists `skin`, which is an external pre-existing fail - note it, do not chase it under T15j.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json` (boxes are geometry-only - colour edits do NOT
   change them, so reuse the existing /tmp/things-boxes.json for albedo-only work). Stills MUST be at
   `--samples 4` (the check's own count). `python3 scripts/things-gate.py [--all]` (2 s; shares +-4 pts
   off the gate - keep margin). /tmp/frame-list.txt = the 99 key frames outside S16/S17.
2. Per-thing frame lists (for minimal re-renders): stocking 186,192,198,212,222,231,239,240; beanie
   366,372,384,392,393,399,405,414; bauble 135,138,144,150; snowman 96,102,108,114; wreath
   315,321,327,426,435,444,450,454,455,459,463,464,471,477; bell 272,273,282,291,300,345,348,351,354,357,360;
   banner2026 0,9,21,31,51,54,57,60,66,72,77,90,102,108; banner2027 498,501,504,507,516,522,525.
3. Look at renders: crop the thing's box (orig vs remake) with PIL and open with read. FRAMES ARE
   720x1280 PORTRAIT; boxes are [x1,y1,x2,y2] in that space. /tmp/cmp-<thing>.png holds last session's crops.
4. Pose/camera loops unchanged: compare/strip/still/object/eval; never two film.mjs in parallel.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom;
(b) the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial
labels need an emissive drive. withLabel sizes the halo from geometry.boundingBox. NOTE withLabel SETS
the material colour to the `unlit` argument at every unlit frame - to change an unlit digit/label colour
you must change the withLabel unlit argument, not just the material in the factory.

## Measured numbers
- Full check session 79 (out/check-t15j-s79.log): PASS ground(0/242)/side(2/46)/slope(0/80)/steady(max 68)/
  stance(9/517)/posture(3/67,1.30)/boots(259/259)/face(85/85)/black/labels(weakest x0.53)/glow/texts/
  player(60)/own work/errors; FAIL place(32 >10%)/between(36)/shape(15)/size(88%)/horizon(7)/
  **things(16)**/trees(11/13)/snow(x0.23)/colour(12.1, worst f49 24.3) + external legs/goggles + skin.
- Things replica session 79 final: 17 (full check 16 before the bauble revert; ~15 after). Per-thing at
  the full check: stocking 3, bauble 3, beanie 2, banner2027 2, board 2, snowman 1, wreath 1, bell 1,
  banner2026 1.
- By-shot colour session 79: S01 17.7 S02 22.5 S03 12.8 S04 15.2 S05 20.5 S06 11.3 S07 11.2 S08 12.0
  S09 11.0 S10 11.2 S11 9.6 S12 10.2 S13 14.7 S14 8.3 S15 10.2 S16 11.9 S17 10.5 (S02/S05 = T19).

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
  group with original share < 0.4 * remake share; tol 13; at most 12 total. check renders key frames at
  4 samples - match that in stills. The cluster hexes differ between the replica and the browser gate
  (LANCZOS vs filter, seeds) - trust the full check.
- **The shade fill** (src/shadefill.js): uniform emissive k = FILL_T/lum(fill colour), NO emissiveMap;
  fill colour = own colour or the map's MEAN colour; mapped materials also get their albedo cut by
  FILL_T/(mapLum*lum*4) (clamped 1 - a very dark mapped albedo loses its albedo and reads as the fill).
  For a dark UNMAPPED albedo cut=1: the surface reads as the fill, luminance fixed at FILL_T (~L*20),
  hue = albedo hue - darkening the albedo further does nothing.
- **The black gate**: Lab L < 12 on the downsample of every key frame; remake <= original + 4 in at most
  8% of frames. **The skin gate**: four 8x8 samples around the face marker, Lab <= 12 each.
- **The labels gate**: letters() dark > max(15, 2*o.dark) or clear ratio < 0.5 fails.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; `still` only overwrites listed frames.

## Gotchas (carry forward every one that still applies)
- **NEW (session 79)**: albedo CANNOT add a shaded side or sky-lit mauve - the crimson/glass things are
  fully lit and uniform; only a rig change (per-object fill / more sky) closes them. Do not re-grind
  albedo on stocking/beanie/snowman/bauble/banner-cloth.
- **NEW**: rendered hue tracks albedo/map-mean hue; the original's crimsons render G=0-5 in shade but
  G~56 on the sky-lit side. Crimson knits need `hi: "255,30,50"`-class red highlights (white lifts the
  map mean and reads pink); a white stripe band lifts the knit map mean and washes the whole hat via the
  fill - keep stripe bands thin.
- **NEW**: banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e), not yellow-gold, to
  match the original's blurred #b1665f/#a16d53; the digit AREA (not brightness) caps the tan cluster.
- **NEW**: the bauble is glass (clearcoat 0.7) - reflections lift the bands; darker albedo widens the
  extra. Reduce clearcoat or accept.
- **NEW**: frames are 720x1280 portrait; boxes [x1,y1,x2,y2].
- **The shade fill floors every shaded surface at ~L*20; clusters darker than that are unreachable.**
- **The things replica's shares are +-4 points off the gate - keep margin; trust the full check.**
- **`legs` (T15k) and `goggles` gates FAIL for missing userData markers - external, not your regression.**
- **264 bell sliver: DO NOT RETRY.** Proof in .ai/decisions.md session 77.
- **applyShot runs ONCE PER LENS SAMPLE: reset every channel it reads or writes on every call.**
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off vertically.
- **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail; references:
  out/check-t15g-start.log, out/check-t15g2-s75-run2.log, out/check-t15i-s76-run1.log,
  out/check-t15i-s77-base.log, out/check-t15j-s79.log.
- **THREE.Color is linear; canvas pixels are sRGB.** **A mapped material's emissive must not ride a dark
  map per-texel**; keep the fill uniform. **The fill lifts every box median**: after any global light
  change re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin.**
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
- **T15j (this task)**: things 16 > 12, BLOCKED by the rig (see Why albedo cannot close T15j / Next step).
  Its done-when also needs `skin` (external pre-existing fail) - note it, do not chase under T15j.
- **T05c (pre-existing failing line)**: colour mean 12.1, worst f49 24.3 (S02 rider) - owned by
  T19/T20/T21 EXCEPT S02. S02 also reads: rider ~1.5x too big, head turn wrong, rider too dark, sun/long
  shadow missing (T19).
- **T15k (external)**: the `legs` gate - add body.userData.hem, derive the body from the board, re-solve
  stance + face after (recipe in its tasks.md text). `goggles` gate likewise needs head.userData.goggles.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks.
- **T15g2 residuals (accepted)**: posture misses 170/507/498; borderline 357/204/90/291; S10 339-347 board
  underside (T20); S10 353 rider ~half size (T20); S10 348 board x1.46; S05 upright arms-out (T19);
  S12 393/399 torso floats left of the boots (T19/T20).
- **The remaining external gates**: T15h (horizon above S12 405-444 + S16 534-550, S16 camera drift, map
  lean-back ~30 deg, trail core ~6 px), T15e (spruces rebuilt from branches + trees shares), T15f (snow
  grain x0.23, spray low+grains, S12 groove direction, S15 furrow). T05c stays blocked until T19-T21.
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513 banner2027
  digit overlapped (T21); S16 546 compressed (accepted); S16 526/531 grazing groove (accepted); ornaments
  lose chroma at 660-674 (accepted).
- **T15 residuals (accepted)**: S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller; S02 long
  rider shadow missing (T19). S09 bell visible at the right edge 240-258 (pre-existing, ungated). S09 264
  rider reads prone on the bell heap (T20).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it.