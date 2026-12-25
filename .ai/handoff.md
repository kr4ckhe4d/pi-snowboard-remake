# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15d ("Light in the shade, colours of the things") is **PARTIAL** (session 67). The `black` gate PASSES
(shade fill, src/shadefill.js, out/check-t15d-run1.log). **Baseline triage is DONE** (session 67 step 1,
see "Baseline triage" below): the new-tool geometry gates fail identically without my diff -> T15g/T15h.
My open regressions vs the a0f7ea8 baseline: **skin** (PASS->FAIL: hood 21.2, muzzle 15.2), **labels**
(PASS->FAIL: beanie 392 x0.46, banner2027 513 x0.50), **S02 colour** (16.9->23.8, worst frame f49 25.3),
and **things** (was already FAIL 8/10 at baseline, fill made it 9/10 - T15d's done-when needs it to pass).
The albedo retune for things+skin is PLANNED (.ai/t15d-albedo-plan.txt has every new hex) but NOT applied.
Probe tooling is built and verified against the gate (scripts/probe-things.py + /tmp/probe-boxes-tpl.js
recipe + scripts/probe-skinbox.js + scripts/skin-sample.py). Remaining done-when: things PASS, labels PASS,
skin PASS (no baseline line may fail), S02 colour, shape notes + four object sheets (bell/wreath/gift/snowman).

## Baseline triage (DONE - do not redo)
`git checkout a0f7ea8 -- src/` (the tool commit; shadefill.js stays on disk but a0f7ea8's main.js does not
import it), full `node tools/film.mjs check`, then `git checkout f7cf00d -- src/` to restore. Result:
- place/between/shape/size/horizon/slope/posture: **byte-identical texts** at baseline and with my diff ->
  pure new-tool baseline. Owners: T15g (posture 33/67 head-too-small/build; slope S10 342/345 + S15 498/501)
  and T15h (horizon "above" S12 405-444 + S16 534-550; S16 543-550 camera drift = the y+800 place failures
  and the between/shape map failures; posture is T15g). DO NOT touch them inside T15d.
- Baseline PASSes that my fill broke: **skin** (hood #41377f->#524aab 21.2, muzzle #6d2a30->#8c4053 15.2;
  lens 7.3 + cheek 2.3 pass), **labels** (weakest x0.51 -> beanie x0.46 / banner2027 x0.50).
- Baseline FAILs: things 8/10 (wreath 24, gift 22, snowman 21, house 21, banner2027 19, beanie 17, bell 16,
  bauble 14 - the albedos were already too light BEFORE the fill; stocking passed, banner2026 passed),
  black (fill fixed it: 18 frames -> PASS), trees 12/13 (fill lifted needles a little: now 11/13, S02
  improved to pass via my sun/rim rig - T15e owns), snow x0.23 (T15f), colour 12.3/23.7 worst f134
  (T05c/T19-21 EXCEPT S02 16.9->23.8 which is my rig).
- Baseline log: out/check-t15d-baseline.json (the `text` field of `lines` has every rule message; the log
  stdout was not saved - read the json). Current-tree run1: out/check-t15d-run1.log.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
The full check costs ~6 min; the probes below cost ~4 min of rendering + seconds of Python and reproduce
the gates exactly:
1. Render the frame set (78 frames, samples 4 - same as check):
   `node tools/film.mjs still f0 f9 f21 f31 f51 f54 f57 f60 f66 f72 f77 f90 f96 f102 f108 f114 f120 f126 f134 f135 f138 f144 f150 f180 f186 f192 f198 f212 f222 f231 f239 f240 f249 f264 f272 f273 f282 f291 f300 f315 f321 f327 f333 f345 f348 f351 f354 f357 f360 f366 f372 f384 f392 f393 f399 f405 f414 f426 f435 f444 f450 f454 f455 f459 f463 f464 f471 f477 f483 f487 f498 f501 f504 f507 f513 f516 f522 f525 --samples 4`
   (bare numbers are SECONDS - always prefix `f`; `still` only overwrites listed frames).
2. Remake boxes for the things filter (samples 1, cheap): generate the eval script from
   /tmp/probe-boxes-tpl.js (template with FRAMES = the list above; if /tmp is gone, recreate: it walks
   each named object's vertices like MEASURE **including the frame-edge clamp** `x1=max(0,x1); y1=max(0,y1);
   x2=min(720,x2); y2=min(1280,y2); null when x2-x1<=1` - WITHOUT the clamp the probe misreads the clipped
   S03 gift entrance frames 51/54 and everything drifts from the gate), then
   `node tools/film.mjs eval "$(cat /tmp/probe-boxes.js)" > /tmp/things-boxes.json`.
3. `python3 scripts/probe-things.py shots/still /tmp/things-boxes.json` -> per-thing medians + Lab distance
   (verified vs run1: gift 21.1/21, snowman 26.7/27, bauble 20.8/20, stocking 15.3/16, bell 17.9/18,
   wreath 25.4/24, beanie 29.6/29, house 21.4/22, banner2026 5.7, banner2027 20.4/21).
4. Skin: `node tools/film.mjs eval "$(cat scripts/probe-skinbox.js)" > /tmp/skinbox.json` then
   `python3 scripts/skin-sample.py /tmp/skinbox.json shots/still` (32 near frames, four 8x8 spots, medians,
   Lab <= 12 each; current: hood 21.2 FAIL, lens 7.3, cheek 2.3, muzzle 15.2 FAIL).
5. Labels: `node tools/film.mjs compare f392 f513` prints the gate's own "lit label ... x0.46" lines.
Only re-render the frames whose things you changed between rounds (bell 264-360, wreath 315-477, etc.).

## The albedo retune (PLANNED, NOT APPLIED - this is the next work)
Recipe: rho = lin(pipe_inv(target_median)) / lin(pipe_inv(current_median)) per channel (pipe.py inv gives
the scene hex; decode both to LINEAR before dividing), new albedo = encode(lin(old_hex) x rho). Valid
because the shade fill's emissive is SCALE-INVARIANT: scaling a material's albedo by s leaves its shade
side at the fill level (emissive = color x FILL_T/lum is unchanged) and scales its lit side by exactly s
(verified in the fill algebra: lit = color x ((1-cut)E + k) = 4 x color when cut = k/4, E = FILL_LIT).
So: lit scales, shade does not -> for shade-heavy pixels expect UNDERShoot on the first round; iterate
2-3 rounds with the probe. All first-guess hexes are in **.ai/t15d-albedo-plan.txt** (copy of
out/t15d-albedo-plan.txt): gift paper #d8c092->#c28c77 + lid #e3d0a5->#cc9887; snowman balls #f5f3ef->#beabba
+ pom #f2ede4->#bca7b1 + knitCanvas default base #560b2d->#410521 (ONLY the snowman uses the default -
beanie/stocking override it); bauble #620f44/#3a6b3e/#c9b285; stocking #570f30->#540b2c + CUFF #efe8da->#e7c6c9;
bell gradient stops; wreath #47853f->#366739 + #74c25e->#599755; beanie RED #6c1036->#580724 + brim
#d2c9ba->#ae8686 + WHITE #f1ede6->#c89fa6 + pom #f6f2ea->#cca2a9; house WALL/GABLE/ROOF/SNOW/BRICK;
banner CRIMSON #510f2b->#3a0c26 (SHARED by 2026+2027 - banner2026 is at 5.7 and may overshoot past 14;
if so give banner2026 its own lighter crimson); hood #272a69->#242955; muzzle #50303f->#422a32.
**Hue cautions**: the full-rho bell gradient goes GREENISH (#d2edca - brass must stay champagne; the bell's
Lab error is da=-15.7 "too red" + dL=+7.4 "too dark", so temper rho toward e.g. 1+0.6(rho-1) and check the
`object bell` sheet); the snowman ball at full rho goes lavender (#beabba) - the original's snowman white
is neutral, temper and let the hat/scarf carry the mauve; beanie rho G=0.407 is very strong. The Lab
breakdown per thing (dL/da/db) is in the plan file. After each round: re-render the changed things' frames,
re-probe, correct the residual with the same recipe (rho composes: rho_total = rho1 x rho2).
Labels synergy: darkening the beanie crown/brim and the banner cloth ALSO restores the label contrast
(beanie 392, banner2027 513) - the glyph texture stays WHITE, only the backgrounds darken (T14b recipe).
Skin: after hood/muzzle darkening re-run the skin probe; if hood is still >12 the residual is the fill's
shade floor (indigo emissive, renders ~#20228c L*21 vs the original's softer shade) - then add a per-material
fill scale (userData.fillT in shadefill.js, e.g. 0.6 for hood/muzzle -> shade L* ~15, still above the
black gate's L<12) rather than darkening the albedo further. Keep the brow vertex colours and rim geometry
(spot-collision rules below) as they are. Do NOT touch the face albedo #7a514c unless lens/cheek need it
(they pass: 7.3 / 2.3).

## Last session (67)
1. Read handoff/project/tasks; git state matched (f7cf00d, clean).
2. Baseline triage via checkout-swap (above) - the geometry gates are baseline, byte-identical.
3. Built scripts/probe-things.py; found and fixed the MEASURE clamp replication (gift 12.7->21.1 = gate);
   rendered the 78-frame still set at samples 4; verified the probe against run1 for all 10 things.
4. Ran the skin probe (hood 21.2 / muzzle 15.2 fail) and computed the full albedo plan (.ai/t15d-albedo-plan.txt).
5. Committed the tooling + plan (eb5163f). NO source edits to models yet.

## What is done / what is half-done
DONE: shade fill (black gate) + wiring; S02 sun/rim rig (trees S02 improved, colour regressed); baseline
triage; probe tooling; albedo plan.
HALF-DONE (T15d remainder, in this order next session):
1. Apply the albedo plan (temper bell/snowman/beanie rho as noted), re-render the affected frames, iterate
   with probe-things.py until every thing <= 14 (target 0 over; 2 may miss but aim for none).
2. Skin: hood/muzzle via the same probe loop (albedo first, per-material fillT as fallback).
3. Labels: verify beanie 392 + banner2027 513 with `compare f392 f513` after the darkening; if still short,
   darken the brim/cloth backgrounds a touch more (NOT the glyph textures).
4. S02 colour 23.8 (my rig): `compare S02` against reference f32-49; lower rimInt (2.4 -> ~1.2) and/or dim
   sky.sunAmt/the glow in src/shots/s02.js before touching anything else; target: S02 <= ~17 and worst frame
   back to f134 (~23.7, T05c's).
5. Shapes (task text): bell slender with a wide flared rim standing ON THE SNOW (not a mound) with small
   holly - CAREFUL: the bell box matches the original at 272-300 within a few px, do not move it vertically;
   wreath of needles with bows/ribbon dark crimson also when lit; banner posts thin brown wood with a gold
   ball, not thick gold. Then look at `object bell/wreath/gift/snowman` sheets (done-when).
6. Full check: only the baseline-failing lines may fail (place/between/shape/size/horizon/slope/posture/
   trees/snow/colour); skin/labels/things/black must PASS; rewrite this file, commit, task_complete.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom,
never a coloured texture; (b) the surface behind the word is clearly darker than the glowing glyphs;
(c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from geometry.boundingBox.
The uniform halo sprite stays faint (0.1). The warm label PointLight stays at 0.05. Map labels (trail.js)
additionally carry material.color (1.9,1.5,1.05).

## Measured numbers
- Session-67 probe (current tree, samples-4 stills): things gift 21.1 / snowman 26.7 / bauble 20.8 /
  stocking 15.3 / bell 17.9 / wreath 25.4 / beanie 29.6 / house 21.4 / banner2026 5.7 / banner2027 20.4;
  skin hood 21.2 / lens 7.3 / cheek 2.3 / muzzle 15.2. Targets: things <= 14 each (2 misses allowed),
  skin <= 12 each. Original medians: gift #c08f87, snowman #9d6f7c, bauble #885753, stocking #854256,
  bell #ae907e, wreath #82635f, beanie #812c40, house #906665, banner2026 #8f3540, banner2027 #7d4149;
  skin hood #454684, lens #895860, cheek #c07e67, muzzle #673032.
- Fill constants: FILL_T 0.035, FILL_LIT 4.0, K_MAX 10. Fill shade renders ~sRGB 39 grey (L* ~16-21 by
  hue), i.e. above the black gate's L<12 - do not lower FILL_T globally without re-checking black.
- Run-1 (current tree): colour 12.8 worst f49 25.3; S02 23.8, S05 23.9; black PASS (worst f454 4.2 vs 5.2).

## Rubric scores
Not reviewed (T15d is a light/things task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The skin gate**: four 8x8 samples as parts of the measured head box around the face marker - hood
  [.04,-.53], "face behind the lens" [.04,-.27], cheek [-.2,0], muzzle [-.03,.13]; radius max(3,.03*w);
  32 near frames (scripts/probe-skinbox.js); medians, Lab <= 12 each. Spot-collision rules: rim top
  <= ~0.08 head-y, rim bottom >= +0.025 at |x| 0.07-0.11; brow vertex colours w = smoothstep(0,0.10,y)
  x clamp(z/0.15,0,1), multipliers (0.254,0.292,0.754).
- **The things gate**: middle 2/3 of each named box -> 16x16 mean, per-channel median over the thing's key
  frames (S16/S17 excluded, big() >= 40x30 on BOTH original and measured remake boxes, original areas use
  {...boxes,...covered}), Lab <= 14, at most 2 miss. probe-things.py replicates it.
- **The shade fill** (src/shadefill.js): uniform emissive k = FILL_T/lumLin(col), NO emissiveMap; albedo
  cut min(1, FILL_T/(mapLumAlpha x lum x FILL_LIT)); nofill via material.userData.nofill; skip materials
  whose emissive is already non-black. THREE.Color components are LINEAR; canvas texture bytes are sRGB.
  Scale-invariance: albedo x s => lit x s, shade unchanged (see retune section).
- **The black gate**: Lab L < 12 on the 360x640 downsample of every key frame; remake <= original + 4 in
  at most 8% of frames. The grade (ACES x1.1 then (c-0.5)x1.02+0.01) crushes scene-linear Y below ~0.057
  toward black; fill target 0.035 puts shade at L* ~18-20.
- **Albedo tuning**: scripts/pipe.py inv() gives the scene hex of a rendered hex (decode to linear before
  ratios); new_albedo = encode(lin(old) x rho).
- **The face gate**: head.userData.face Object3D; marker (0,0,0.198); 85/85 now.
- **The bodyTurn smoothing rule** (session 64): outlier = |bt - median(neighbours +-5 excl. self)| > 1.0;
  contiguous runs linearly interpolated. Stance 9/517.
- **The stance/ground/steady/slope/side/size gates**: as in session-64 handoff (git history of this file);
  board Euler order YXZ; boardOff root-local; tracks keyed in FRAMES; track() monotone-clamped Hermite;
  applyShot resets every pose channel; ground trick k=(H-a)/(H-h), a clamped max(w*h,-0.06).
- **Node-side canvas stub** for importing src/models: 2d stub needs measureText/fillText/fillRect/beginPath/
  moveTo/lineTo/stroke/save/restore/translate/rotate/createRadialGradient/createLinearGradient.
  trail.js/greeting.js browser-only.
- **Screen positions at a frame**: `node tools/film.mjs eval` with an IIFE; window.THREE not exposed - take
  constructors from f.camera.position.constructor. Body world forward = (0,0,1).
- **MEASURE clamps boxes to the frame** (x1=max(0,..), x2=min(720,..), null when degenerate) - any replica
  of it must clamp too, or clipped-entrance frames (gift 51/54, bell 327/333) read differently from the gate.

## Gotchas (carry forward every one that still applies)
- **The tool lands commits mid-session**: never let a gate that PASSED at baseline fail; the baseline is
  established by checkout-swap check runs (session 67's is done - out/check-t15d-baseline.json). `out/` is
  gitignored (logs and check.json stay local; .ai/ and scripts/ are tracked).
- **THREE.Color is linear; canvas pixels are sRGB** - one luminance function for both exploded the fill.
- **A mapped material's emissive must not ride a dark map per-texel**; keep the fill uniform.
- **The fill lifts every box-median**: after any global light change, re-tune the gated albedos with the
  probe scripts, not by eye.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change, before a full check.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean/boardYaw.**
- **type-head.mjs is idempotent** (strips the old block, anchor chain lean->armR->armL->yaw->pos).
- **Judge head direction from full-res crops, not the downscaled sheet**; trust the gate's numbers over your
  eye for marker position and colours.
- **A transparent material can only blend TOWARDS its own lit colour**: use an unlit MeshBasicMaterial tint
  or baked vertex colours for "darker behind glass". MeshBasicMaterial has NO emissive: main.js applyGlow
  must not touch .emissive on it (console error => errors gate).
- **Vertex colours multiply the material colour** (load-bearing for the brow).
- **V8 parser quirk**: template literal with nested `x${y}` inside `[[${...}]]` fails to parse.
- **The edit tool is atomic**: one non-matching oldText applies NOTHING.
- **The stance sign trap**: stance' = folded(boardYaw - bt); a bodyTurn bt must take the branch of boardYaw's
  OWN sign.
- **fitLock in src/shots is OFFLINE-ONLY** (scripts/type-t10d.mjs, fit-t02.mjs read it).
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.**
- **Small bright dots do not survive a cascaded gaussian**; COMP_FRAG add tinted warm.
- **A label's glyph texture must be WHITE**; over-driven material.color on the label mesh makes map names
  read pale gold. **Fade a bright dot string with opacity, not colour alone.**
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
  `still`/`compare`/`strip` frame args need the `f` prefix (bare numbers are seconds).
- **Vector3.invert() is component-wise** - use Matrix4.invert().
- Screen-y reasoning about ground position is unreliable when the camera tilts up: unproject.
- effects read `mod.fx` and the rider tracks; Point sizes need uScale per frame. Goggle spray anchor is
  head.localToWorld.
- Shot tracks keyed in FRAMES; every rider pose channel reset every applyShot; applyLight/applyGlow reset
  every light they touch (rim included). With `?film=1` the page must not run its own drawing loop. Never
  start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera;
  lean + tips toward -x; rider's LEFT is +x.
- Props with tracks starting mid-shot are CLAMPED parked at key 1. keys.json box names can be wrong.
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN camera
  (S16->S17 continuous); S15 banner clipped full-width at 498/501/522/525.
- Compare-sheet panel colours: judge from a full-res still crop, never the downscaled sheet alone.
- `tools/film.mjs eval "<js>"`: js is ONE argv token via "$(cat file)", wrapped in an async IIFE; bare
  top-level const is a SyntaxError.
- HEAD notes: head rotation order YXZ; faceMark (0,0,0.198) = head.userData.face; head nod/turn/tilt tracks
  keyed AT the 84 face frames only; T11 inner groups 0.72/0.83; T12 bell sunk in a snow heap (designed -
  the task now says it should stand on the snow, see shapes above); T13 house roof snow upper slope,
  banner digits gold; T05b golds warm.
- **S16->S17 the camera must be continuous.**
- The compressed course (~13.5 m vs ~30 m): only keyed boxes are gated - accept map-scale spreads.
- The T15 transient groove needs riderVisible AND a path point in front of the camera; at S15 522-525 the
  geometry groove owns that stretch.
- `still` only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN or an explicit
  range; stills in shots/still/ (4-digit), compare in shots/compare/, strips in shots/strip/. Size/horizon
  gates sample ONLY keys.json key frames.
- reference/frames are named 000.jpg..674.jpg (three digits, zero-padded).

## Known problems / blockers
- **T05c (pre-existing failing line)**: colour mean - owned by T19/T20/T21 EXCEPT S02 23.8 which session
  66's sun/rim change caused (fix inside T15d step 4 above).
- **The new-tool geometry gates are baseline** (byte-identical at a0f7ea8): T15g (posture, S10 342/345,
  S15 498/501 slope) and T15h (horizon above, S16 540-554 camera, between/shape on the map). Do not fix
  them inside T15d.
- **The remaining external gates**: trees (T15e - fill lifted needles: 11/13 vs 12/13), snow (T15f).
- Camera framing residuals: f333 wreath clips (T20); f459 arm covers house sign (T21); banner2027 sliver
  on the map (T21); S16 546 compressed (accepted); S16 526/531 grazing groove (accepted).
- Ornaments lose chroma in the full blur at 660-674: accepted.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller; S02 long
  rider shadow missing (T19). S10 by-shot place 7.3 (spin residual).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).