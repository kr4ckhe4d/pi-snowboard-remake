# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15d ("Light in the shade, colours of the things") is **PARTIAL** (session 66). The `black` gate
PASSES (out/check-t15d-run1.log: "no picture has large black areas"; all 18 formerly failing frames
re-rendered at 0.0-4.2% against limits orig+4, worst f454 4.2 vs 5.2). The shade fill works
(src/shadefill.js + wiring). BUT the fill lifted every box-median and two skin spots, and the S02
sun/rim change hurt S02 colour, and the tool commit a0f7ea8 landed MID-SESSION adding new gates
(between, shape, posture, camera pitch where no horizon is seen, places halfway between keys) and
tasks T15g/T15h - so place/size/slope/horizon/shape/between/posture now fail and nobody has yet
established their baseline under the new tool. Run-1 fails: place (p90 8.2, 38 over 10%), between
41/313, shape 15/133, size 88%, horizon 7/108 (546 S16 + S12 405-426 "above the picture"), slope
4/80, posture 33/67 (head 1.76 head sizes over board vs original 1.38), skin (hood #524bad 22 too
light, muzzle #8b4052 15 too light), things 9/10 (ALL too light: beanie 29, snowman 27, wreath 24,
house 22, banner2027 21, gift 21, bauble 20, bell 18, stocking 16), trees 11/13, snow x0.23,
colour 12.8 worst f49 25.3 (S02 23.8, S05 23.9), labels (beanie 392 x0.46, banner2027 513 x0.50).
Passes: contract, cuts, repeat, ground, side, steady, stance, boots, face 85/85, black, glow,
texts, player 60, own work, errors.

## Last session (66)
1. Read handoff; baseline check = handoff state (20 PASS / 5 FAIL under the OLD tool, out/
   check-t15c-final.log).
2. Mapped the black pixels of all 18 failing frames (still samples 4 + numpy Lab L<12 mask in
   shots/black/): the whole rider in S02/S05, the dark-look fir needles + house walls + rider in
   S12, the stocking + rider in S08, trees in S04/S06/S07/S10. Original shade levels measured:
   S02 shade jacket [30,31,88] (L* ~15), S12 needles [45..82,49..83,60..101] (L* 20-30), S01 trees
   [16,30,15] (L* 12-16), stocking body [84,0,23].
3. Built src/shadefill.js: every MeshStandard/Physical material that is not snow and not already
   emissive gets emissive = own colour x k with k = FILL_T/lumLin(col) (FILL_T 0.035 scene-linear
   Y, K_MAX 10 - "larger for dark colours"), and the albedo cut by min(1, FILL_T/(mapLum x lum x
   FILL_LIT)), FILL_LIT 4.0, so the sunlit side lands where it was. mapLum = alpha-weighted mean
   linear luminance of the texture (canvas bytes are sRGB, decoded with lin()).
4. Wiring: main.js shadeFill on rider/objects/extras at load and inside decorGroup; nofill markers
   on ground (scene.js), decor banks/hills and shade casters (main.js), tree snow pillows
   (tree.js), trail groove (trail.js); materials with emissive (windows, goggle rim/rings, house
   sign) skip themselves. applyGlow overwrites label glyph emissive/colour every frame, so labels
   are unaffected by the fill at build time.
5. S02 (src/shots/s02.js): sky.sunDir [0.11,0.13,-0.985] (glow in picture right at x ~627 behind
   the backlit tree), light.sunPos [0.4,0.5,-3.4] (backlight, elevation 8 deg), NEW rim light
   (scene.js buildScene: DirectionalLight on layers.set(1); rider meshes layers.enable(1) in
   main.js so only the rider sees it): rimColor #ff8a5e rimInt 2.4 rimPos [2.6,1.1,-2.6]; right
   decor tree moved [2.8,-10] -> [1.3,-10] so the glow stands behind it.
6. Two fill bugs found and fixed by in-page probes (tools/film.mjs eval + JSON of material
   color/emissive/fillK): (a) lumY double-decoded THREE.Color components (already linear) as sRGB
   -> dark colours 12x too dark -> k clamped and albedo cut to 0 -> washed-out lit sides and
   still-black firs; split into lumSrgb (canvas) / lumLin (Color). (b) mapLum averaged the
   transparent pixels of the needle canvas as black.
7. Full check run 1 (out/check-t15d-run1.log) under the NEW tool (a0f7ea8 landed mid-session):
   black PASS; the regressions listed above; S16 543-550 places read y+700..+811 px ("not in the
   picture" at 550) - NOT yet triaged: my diff touches no position, so suspect the new tool's
   sampling, but prove it (stash test) before touching anything.

## What is done / what is half-done
DONE: the shade fill (black gate) + its wiring + the S02 sun/rim rig.
HALF-DONE (T15d remainder): skin hood/muzzle re-tune after fill; things albedos (9 medians too
light - the fill's +0.035 Y on every material moved them all up; darken albedos toward the
original medians: wreath #81645f, gift #bf8f85, snowman #9f707e, house #8e6564, banner2027
#7a4048, beanie #822d41, bell #ad8f7e (bell now #b27066: too red AND too light), bauble #90615b,
stocking #854158); labels contrast (beanie brim, banner cloth behind the digits) after fill;
S02 colour (23.8: dim the sun glow / rim / tree before anything else there); the task's shape
notes (bell slender with wide flared rim standing on the snow with small holly; wreath of needles,
bows dark crimson also when lit; banner posts thin brown wood with a gold ball, not thick gold)
and the four `object` sheets (bell, wreath, gift, snowman) NOT looked at yet.
Owned elsewhere (do NOT fix inside T15d's pass): colour mean (T05c/T19-T21, but S02 23.8 IS mine);
trees (T15e); snow (T15f); posture gate + rider build + big jump (T15g); S12 cameras / no-horizon
pitch (T15h); between/shape gates (read the new task entries first).

## Next step (the ONLY task next session)
T15d remainder, in this order:
1. Triage the new-tool failures: `git stash` (keep src/shadefill.js! it is untracked - stash only
   tracked mods) then `node tools/film.mjs check` -> the fails that remain there are the new
   tool's baseline (place/size/slope/horizon/between/shape/posture); the delta is yours. Also
   render stills f543 f546 f550 and look before believing the S16 y+800. Read T15g/T15h in
   .ai/tasks.md (external commit a0f7ea8) and leave posture to T15g.
2. Skin: the fill lifted the hood and muzzle spots. Re-run scripts/probe-skinbox.js + skin-sample
   .py loop (handoff calibration of session 65) and re-darken hood/muzzle albedo with the pipe
   inverse (scripts/pipe.py inv) until the four spots are <= 12 again; keep the brow vertex
   colours and the rim geometry (spot-collision rules) as they are.
3. Things: darken the nine albedos toward the original medians (the fill adds ~+0.035 scene Y
   uniformly, so each albedo comes down roughly by that share); measure with the check's
   scan.named areas (out/check.json) between runs, not by eye.
4. Labels: beanie brim and the banner cloth behind the digits lost local contrast to the fill -
   darken those backgrounds (T14b recipe: the surface behind the word clearly darker than the
   glyphs); re-run labels.
5. S02: colour 23.8 - lower rimInt (2.4 -> ~1.2), dim sky.sunAmt or the glow, look at compare S02
   against reference f32-49 before touching more.
6. Shapes + sheets (done-when): bell/wreath/banner-post shapes per the task text, then `object
   bell/wreath/gift/snowman` sheets looked at; watch the place/size gates on the bell (its box
   matches the original at 272-300 within a few px - do not move it vertically).
7. Full check; only gates that fail at step 1's stashed baseline may fail; rewrite this file,
   commit, task_complete.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom, never a coloured texture; (b) the surface behind the word is clearly darker than the
glowing glyphs; (c) MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo
from geometry.boundingBox. The uniform halo sprite stays faint (0.1). The warm label PointLight
stays at 0.05. Map labels (trail.js) additionally carry material.color (1.9,1.5,1.05).

## Measured numbers
- Session-66 check run 1 (out/check-t15d-run1.log, NEW tool a0f7ea8): black PASS; skin hood
  #524bad/lens #945758/cheek #c17d6a/muzzle #8b4052 vs #454684/#895860/#c07e67/#673032; things 9
  off (beanie #a67580, snowman #c7b3ad, wreath #b39270, house #b6957c, banner2027 #b6555d, gift
  #e0c4ac, bauble #a38e79, bell #b27066, stocking #96656b); colour 12.8 worst 25.3 f49; S02 23.8,
  S05 23.9, S16 place 23.2.
- Black frames after fill (samples 4, numpy mask): f32/39/49/90/120/126/134/135/138/170/174/222/
  351 0.0%; f426 3.1, f435 3.2, f444 3.6, f450 3.6, f454 4.2 (limits orig+4: 5.3/5.9/5.8/5.7/5.2).
- Fill constants: FILL_T 0.035, FILL_LIT 4.0, K_MAX 10. Lit side lands within ~+10 sRGB of
  pre-fill on mid albedos (f120 lit jacket [96,90,188] vs pre-fill [88,77,155], face [177,107,97]
  vs [163,94,79], snow unchanged).

## Rubric scores
Not reviewed (T15d is a light/things task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The skin gate** (tools/film.mjs SPOTS/scan): four 8x8 samples as parts of the measured head box
  around the face marker - hood [.04,-.53], "face behind the lens" [.04,-.27], cheek [-.2,0],
  muzzle [-.03,.13]; radius max(3, .03*w); only the 32 near frames (list in
  scripts/probe-skinbox.js); medians, Lab distance <= 12 each. Spot-collision rules: the rim top
  must stay <= ~0.08 head-y, the rim bottom >= +0.025 at |x| 0.07-0.11; brow vertex colours
  w = smoothstep(0,0.10,y)*clamp(z/0.15,0,1), multipliers (0.254,0.292,0.754).
- **The shade fill** (src/shadefill.js): uniform emissive k = FILL_T/lumLin(col) (NO emissiveMap -
  a per-texel dark map keeps the fill dark); albedo cut min(1, FILL_T/(mapLumAlpha x lum x
  FILL_LIT)); nofill via material.userData.nofill; skip materials whose emissive is already
  non-black. THREE.Color components are LINEAR (never apply the sRGB decode to them); canvas
  texture bytes are sRGB. mapLum must weight by alpha.
- **The black gate**: Lab L < 12 on the 360x640 downsample of every key frame; remake <= original
  + 4 in at most 8% of frames. The grade (ACES x1.1 then (c-0.5)x1.02+0.01) crushes scene-linear
  Y below ~0.057 to pure black, so the fill target 0.035 + albedo x shade puts shade at L* ~18-20.
- **Albedo tuning**: scripts/pipe.py inv() gives the scene-linear value of a rendered hex;
  new_albedo = old_albedo x scene(target)/scene(current) per channel.
- **The face gate**: head.userData.face Object3D; marker (0,0,0.198); 85/85 now.
- **The bodyTurn smoothing rule** (session 64): outlier = |bt - median(neighbours +-5 excl. self)|
  > 1.0; contiguous runs linearly interpolated. Stance 9/517.
- **The stance/ground/steady/slope/side/size gates**: as in session-64 handoff (git history of this
  file); board Euler order YXZ; boardOff root-local; tracks keyed in FRAMES; track() monotone-
  clamped Hermite; applyShot resets every pose channel; ground trick k=(H-a)/(H-h), a clamped
  max(w*h,-0.06).
- **Node-side canvas stub** for importing src/models: 2d stub needs measureText/fillText/fillRect/
  beginPath/moveTo/lineTo/stroke/save/restore/translate/rotate/createRadialGradient/
  createLinearGradient. trail.js/greeting.js browser-only.
- **Screen positions at a frame**: `node tools/film.mjs eval` with an IIFE; window.THREE not
  exposed - take constructors from f.camera.position.constructor. Body world forward = (0,0,1).

## Gotchas (carry forward every one that still applies)
- **The tool lands commits mid-session** (this one: a0f7ea8 added between/shape/posture gates +
  stricter place/slope/horizon sampling + tasks T15g/T15h): never let a gate that PASSED at
  baseline fail; establish the new tool's baseline with a stashed-tree check run before blaming
  your own diff. `out/` is gitignored.
- **THREE.Color is linear; canvas pixels are sRGB** - one luminance function for both exploded
  the fill (session 66 bug a).
- **A mapped material's emissive must not ride a dark map per-texel** (emissiveMap x dark texels
  = dark fill); keep the fill uniform (session 66 bug b family).
- **The fill lifts every box-median** (things/labels/skin medians are box/spot medians, not albedos):
  after any global light change, re-tune the gated albedos with the probe scripts, not by eye.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change, before
  a full check.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean/boardYaw.**
- **type-head.mjs is idempotent** (strips the old block, anchor chain lean->armR->armL->yaw->pos).
- **Judge head direction from full-res crops, not the downscaled sheet**; trust the gate's numbers
  over your eye for marker position and colours.
- **A transparent material can only blend TOWARDS its own lit colour**: use an unlit
  MeshBasicMaterial tint or baked vertex colours for "darker behind glass". MeshBasicMaterial
  has NO emissive: main.js applyGlow must not touch .emissive on it (console error => errors gate).
- **Vertex colours multiply the material colour** (load-bearing for the brow).
- **V8 parser quirk**: template literal with nested `x${y}` inside `[[${...}]]` fails to parse.
- **The edit tool is atomic**: one non-matching oldText applies NOTHING.
- **The stance sign trap**: stance' = folded(boardYaw - bt); a bodyTurn bt must take the branch of
  boardYaw's OWN sign.
- **fitLock in src/shots is OFFLINE-ONLY** (scripts/type-t10d.mjs, fit-t02.mjs read it).
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.**
- **Small bright dots do not survive a cascaded gaussian**; COMP_FRAG add tinted warm.
- **A label's glyph texture must be WHITE**; over-driven material.color on the label mesh makes
  map names read pale gold.
- **Fade a bright dot string with opacity, not colour alone.**
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert().
- Screen-y reasoning about ground position is unreliable when the camera tilts up: unproject.
- effects read `mod.fx` and the rider tracks; Point sizes need uScale per frame. Goggle spray
  anchor is head.localToWorld.
- Shot tracks keyed in FRAMES; every rider pose channel reset every applyShot; applyLight/applyGlow
  reset every light they touch (rim included now). With `?film=1` the page must not run its own
  drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; lean + tips toward -x; rider's LEFT is +x.
- Props with tracks starting mid-shot are CLAMPED parked at key 1. keys.json box names can be wrong.
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN
  camera (S16->S17 continuous); S15 banner clipped full-width at 498/501/522/525.
- Compare-sheet panel colours: judge from a full-res still crop, never the downscaled sheet alone.
- `tools/film.mjs eval "<js>"`: js is ONE argv token via "$(cat file)", wrapped in an async IIFE;
  bare top-level const is a SyntaxError.
- HEAD notes: head rotation order YXZ; faceMark (0,0,0.198) = head.userData.face; head nod/turn/
  tilt tracks keyed AT the 84 face frames only; T11 inner groups 0.72/0.83; T12 bell sunk in a
  snow heap (designed); T13 house roof snow upper slope, banner digits gold; T05b golds warm.
- **S16->S17 the camera must be continuous.**
- The compressed course (~13.5 m vs ~30 m): only keyed boxes are gated - accept map-scale spreads.
- The T15 transient groove needs riderVisible AND a path point in front of the camera; at S15
  522-525 the geometry groove owns that stretch.
- `still` only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN or an
  explicit range; stills in shots/still/ (4-digit), compare in shots/compare/, strips in
  shots/strip/. Size/horizon gates sample ONLY keys.json key frames.
- reference/frames are named 000.jpg..674.jpg (three digits, zero-padded).

## Known problems / blockers
- **T05c (pre-existing failing line)**: colour mean - owned by T19/T20/T21 EXCEPT S02 23.8 which
  session 66's sun/rim change caused (fix inside T15d step 5).
- **New-tool gates without a baseline**: place/between/shape/size/horizon/slope/posture - triage
  with the stashed-tree check run (Next step 1); posture is likely T15g's, the S12 no-horizon
  pitch T15h's.
- **The remaining external gates**: trees (T15e - fill lifted needles a little: 11/13 vs 12/13),
  snow (T15f).
- Camera framing residuals: f333 wreath clips (T20); f459 arm covers house sign (T21); banner2027
  sliver on the map (T21); S16 546 compressed (accepted); S16 526/531 grazing groove (accepted).
- Ornaments lose chroma in the full blur at 660-674: accepted.
- T15 residuals (accepted): S10 cloud ~half as dense at 357-360; S03/S04 spray softer/taller;
  S02 long rider shadow missing (T19). S10 by-shot place 7.3 (spin residual).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (page never reads it).