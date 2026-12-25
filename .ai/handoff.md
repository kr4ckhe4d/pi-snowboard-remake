# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15j is **partial** (session 80) but its CORE LINE NOW PASSES. The `things` gate PASSES at the FULL
check with **11 wrong (limit 12)**, down from 16 at session start (out/check-t15j-s80-run4.log). The rig
change session 79 asked for has landed: a per-material fill override in `src/shadefill.js`
(`userData.fillT` lowers the emissive floor, `userData.noCut` keeps the albedo so sun+sky shape a lit
side and the self-shadow stays dark), exposed as `props.js matShaded()` and set inline on the stocking
knit+cuff, beanie crown, snowman hat/scarf, banner cloth and the bauble ball (bauble clearcoat 0.7->0.25
too). banner2027 and the stocking/beanie bright extras are gone; the shaded sides read dark; the stocking
now reads the original's deep wine crimson.

**The ONLY remaining T15j done-when item is `skin`** (hood #4e4c95 vs #454684, muzzle 14 apart) - an
EXTERNAL pre-existing fail owned by T15l/T15c (the rider's face). The handoff/decisions forbid chasing it
under T15j. So T15j stays `[~]` purely because of that external gate; **its own colour work is complete.**
Next session: do NOT re-grind T15j. Treat its things work as done and move to the next actionable task
(T15k `legs` or T15l `goggles`/skin/face, both external-marker tasks), OR if you want more `things`
margin, only the thin lacks below (all <=1 over, none worth a full check on their own).

`legs` and `goggles` are NEW external gates that FAIL for missing `body.userData.hem` / `head.userData.goggles`
(owned by T15k / T15l). `place/between/shape/size/horizon/trees/snow/colour` are pre-existing fails owned by
T15h/T15e/T15f/T05c/T19-21. No line that PASSED at session start now fails.

## What session 80 changed (do not revert)
- **src/shadefill.js**: `fillMat` now reads `m.userData.fillT` (override of FILL_T for the emissive floor
  AND the cut) and `m.userData.noCut` (cut=0, albedo kept). Default behaviour for unmarked materials is
  UNCHANGED, so colour/black/snow were untouched.
- **src/models/props.js**: added `matShaded(color, rough, metal, fillT=0.012)` (mat + noCut + fillT).
- **stocking.js**: knit parts use a `knitMat()` factory (noCut + fillT 0.012); CRIMSON `#40001c` (bluer so
  the main cluster lands near the original's #6e001c); cuff material noCut + fillT (its shaded side is the
  original's mauve #873857 source).
- **beanie.js**: crown material noCut + fillT; RED `#3d0012`.
- **snowman.js**: `snowKnit(map, extra)` factory (noCut + fillT) on crown/brim/scarf/tail.
- **banner.js**: cloth uses `matShaded(CRIMSON26/27, 0.85)`.
- **bauble.js**: ball material noCut + fillT, clearcoat 0.7->0.25, clearcoatRoughness 0.25->0.4, roughness
  0.32->0.4; albedos kept at batch-1 (CRIMSON #480328 / GREEN #4a7a48 / GOLD #985a52 - darkening them
  REGRESSED, reverted).

## Why the rig override works (the diagnosis session 79 left - now solved)
The crimson/glass things rendered as ONE uniform bright cluster because the shade fill floored them at
FILL_T and the albedo cut (cut~0.85-1 for dark albedo) removed the albedo, so the sun could not shape a
lit side and there was no shaded side. `noCut` keeps the albedo (sun shapes the lit side, self-shadow stays
dark) and a low `fillT` floors the shade lower (dark) instead of at the bright fill. That gives the
dark-valley + lit spread the gate reads as two clusters. A GLOBAL sky/hemi raise was the alternative
(option b) but was rejected: it is global and risks colour/black/snow.

## Next step (session 81)
T15j's own work is done. Pick the next actionable task. If you instead want `things` margin (it is 11/12,
thin), the residual lacks are: stocking mauve #883a59 (3% vs 26%), snowman #7c364f (2% vs 16%), bauble
olive #577549 + gold extra, wreath fir #5d553c (12% vs 31%), bell bronze #847165 (16% vs 33%), board
#65556f/#363a6d, banner2026 tan #a45254 (11% vs 28% - the digit AREA caps it). None is worth a full check
alone; the bauble (4 misses) and banner2026 tan are the two with real headroom. Do NOT chase `skin`.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json` (boxes are geometry-only - colour edits do NOT
   change them, reuse /tmp/things-boxes.json for albedo-only work). Stills MUST be at `--samples 4`.
   `python3 scripts/things-gate.py [--all]` (2 s). /tmp/frame-list.txt = the 99 key frames outside S16/S17.
2. **The replica DISAGREES with the real gate on hex clustering** (replica 11-14 vs real 13-15 across
   runs). Use the replica ONLY for per-thing direction AFTER re-rendering that thing's own frames
   (mixing stale stills corrupts it); the FULL check `node tools/film.mjs check` is the authority for
   every accept/reject.
3. Per-thing frame lists: stocking 186,192,198,212,222,231,239,240; beanie 366,372,384,392,393,399,405,414;
   bauble 135,138,144,150; snowman 96,102,108,114; wreath 315,321,327,426,435,444,450,454,455,459,463,464,471,477;
   bell 272,273,282,291,300,345,348,351,354,357,360; banner2026 0,9,21,31,51,54,57,60,66,72,77,90,102,108;
   banner2027 498,501,504,507,516,522,525.
4. Look at renders: crop the thing's box (orig vs remake) with PIL and open with read. FRAMES are 720x1280
   PORTRAIT; boxes [x1,y1,x2,y2]. Pose/camera loops: compare/strip/still/object/eval; never two film.mjs in
   parallel.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom;
(b) the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels
need an emissive drive. withLabel sizes the halo from geometry.boundingBox. NOTE withLabel SETS the
material colour to the `unlit` argument at every unlit frame - to change an unlit digit/label colour you
must change the withLabel unlit argument, not just the material in the factory.

## Measured numbers
- Full check session 80 (out/check-t15j-s80-run4.log): PASS ground(0/242)/side/slope/steady/stance/posture/
  boots/face(85)/black/labels(weakest x0.57)/glow/texts/player(60)/own work/errors/**things(11)**;
  FAIL place/between/shape/size/horizon/**legs/goggles/skin** (external)/trees/snow/colour(12.0, worst f49
  24.3). 11 of 30 fail (was 12 at session start - things moved FAIL->PASS).
- By-shot colour session 80: S01 17.5 S02 22.5 S03 12.7 S04 15.2 S05 20.5 S06 11.4 S07 11.2 S08 11.8
  S09 10.9 S10 11.2 S11 9.5 S12 10.2 S13 14.7 S14 8.3 S15 9.8 S16 11.8 S17 10.6 (S02/S05 = T19).

## Rubric scores
Not reviewed (T15j is a colour task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The size gate** = sqrt(remake box area / original box area), in [0.75,1.33] on >=90% of the 370
  measured boxes; **place** = centre distance / 1280 in %, median <=2.5, p90 <=6, at most 3 places >10%.
- **keys.json boxes are "the visible part only"**; `covered` boxes are not counted. MEASURE is geometry-based.
- **The things gate**: per thing k-means-ish colour groups (5 clusters, seed = median-nearest pixel then
  97th-percentile farthest, 15 Lloyd rounds, clusters >=12% kept, sorted by size) of the middle 80% of the
  box over ALL key frames outside S16/S17; pixels [L/2,a,b,r,g,b]; lack = original group with remake share
  < 0.5*original; extra = remake group with original share < 0.4*remake; tol 13; at most 12 total. check
  renders key frames at 4 samples - match that in stills. **Trust the FULL check, not the replica.**
- **The shade fill** (src/shadefill.js): uniform emissive k = fillT/lum(fill colour), NO emissiveMap; fill
  colour = own colour or the map's MEAN; mapped materials also get albedo cut by fillT/(mapLum*lum*4)
  UNLESS userData.noCut. `userData.fillT` overrides FILL_T (0.035) per material. Dark unmapped albedo with
  no fill reads as the fill (cannot be darkened by albedo); with noCut+low fillT the albedo survives and
  sun/sky shape it.
- **The black gate**: Lab L < 12 on the downsample of every key frame; remake <= original + 4 in at most 8%
  of frames. **The skin gate**: four 8x8 samples around the face marker, Lab <= 12 each.
- **The labels gate**: letters() dark > max(15, 2*o.dark) or clear ratio < 0.5 fails.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; `still` only overwrites listed frames.

## Gotchas (carry forward every one that still applies)
- **NEW (session 80)**: the per-material fill override (fillT/noCut) is surgical and safe for
  colour/black/snow; a GLOBAL sky/hemi raise was rejected for those gates. Do not switch to global light.
- **NEW**: the things replica's hex clustering disagrees with the real gate; only the FULL check accepts.
  Re-render a thing's OWN frames before trusting the replica for it.
- **NEW**: bauble albedos darkening REGRESSED (crimson then lacks, dark-brown extra); keep batch-1 albedos
  and rely on clearcoat 0.25 + noCut.
- **NEW**: stocking knit wants a BLUER crimson (#40001c) so its main cluster lands near #6e001c; a pinker /
  brighter knit reads as an extra cluster.
- albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson knits need
  `hi: "255,30,50"`-class red highlights (white lifts the map mean and reads pink); keep stripe bands thin.
- banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e); the digit AREA (not brightness)
  caps the tan cluster.
- frames are 720x1280 portrait; boxes [x1,y1,x2,y2].
- **The shade fill floors shaded surfaces; clusters darker than the floor are unreachable** (now lowered
  per-material via fillT).
- **`legs` (T15k) and `goggles` (T15l) gates FAIL for missing userData markers - external, not a regression.**
- **264 bell sliver: DO NOT RETRY.** Proof in .ai/decisions.md session 77.
- **applyShot runs ONCE PER LENS SAMPLE: reset every channel it reads or writes on every call.**
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off vertically.
- **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail; references:
  out/check-t15g-start.log, out/check-t15j-s79.log, out/check-t15j-s80-run4.log.
- **THREE.Color is linear; canvas pixels are sRGB.** **A mapped material's emissive must not ride a dark map
  per-texel**; keep the fill uniform. **The fill lifts every box median**: after any global light change
  re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin.**
- **The object sheets light the model neutrally**: judge things by probe/gate numbers, SHAPE by sheets;
  judge COMPARE-sheet colours from full-res still crops.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO emissive.
- **Vertex colours multiply the material colour.**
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
- **T15j (this task)**: things PASSES (11/12); stays [~] only for the external `skin` gate. Do not re-grind.
- **T05c (pre-existing failing line)**: colour mean 12.0, worst f49 24.3 (S02 rider) - owned by T19/T20/T21
  EXCEPT S02. S02 also reads: rider ~1.5x too big, head turn wrong, rider too dark, sun/long shadow missing.
- **T15k (external)**: the `legs` gate - add body.userData.hem, derive the body from the board, re-solve
  stance + face after. `goggles` (T15l) likewise needs head.userData.goggles.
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