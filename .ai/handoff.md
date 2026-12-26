# Handoff

## Current state (session 239 end)

**T35 is PARTIAL, ticked `[~]`.** The tree recipe is fully implemented in `src/models/tree.js`
and every gate passes EXCEPT `backdrop`: check = 66/67 (73 of 359 bad, cap 71; baseline 69).
Last full check of this exact code state has NOT been run yet - the last three runs
(out/check-t35-r2/r3/r4.log) were of variants; the code on disk now equals the r1/r2 state
(mushroom-cap cushions, original hues, original firIn colours, factor ON). Run `node tools/film.mjs
check` once first and expect 73 of 359.

What T35 put in `src/models/tree.js` (all written from the task text, nothing copied):
- Baubles: ten per tree on rows BROWS = [9,8,7,6,5,4,3,2,1,5], at the recorded bough whose
  direction is nearest 0.4 + 2.4 b (+1.1 on variant 1); ball centre = tip + 0.045 outward +
  0.035 below; SphereGeometry(1,18,12) scaled 0.060; brown cap CylinderGeometry(0.014,0.017,0.02,8)
  in the **wood** part at cy+0.060. The bough loop records `{a, tip}` per row in `rowsB` (no
  extra rng draws - the seeded stream is unchanged except the old buried-bauble loop is gone, so
  the tiny lights moved; fine).
- Materials: bauble `#46001e` roughness 0.30 in ALL four looks + `userData.fillT = 0.006`
  (shadefill's 0.035 lifts the dark red). `lookMaterials` saves `fir.userData.baseCol`,
  `firIn.userData.baseCol`, `fir.userData.baseEmInt` at the end.
- Cushions (pillow()): per-vertex vertical squash - upper half x1.25, lower half x0.5 - blended
  back to 1.0/1.0 by `tb = sstep(1.0, 1.4, y0)`; rim droop 0.40 d^2 (was 0.30); unevenness
  0.035 + 0.025 (was 0.06 + 0.05); main radius (0.16 R + 0.043) x (0.72-1.2) (was 0.15/0.040);
  top 13 balls 0.025 + 0.0030 j (was 0.030 + 0.0032 j). The old overall sy squeeze (0.72/1.0)
  is still applied ON TOP of the per-vertex squash (do NOT set sy = 1.0 - measured worse).
- Needle skirts: inside pillow(), every cushion with y < 1.55 gets 44 single-triangle needles
  (half width 0.011, roots 0.45-0.8 r out and 0.05-0.38 r below the centre, azimuth +-1.7 rad
  round outward, drop 0.15-1.3, length 0.55-1.05 r, vertex colour (0.6,0.65,0.55) -> (2.0,2.3,1.75)
  each x 0.7-1.25) into parts.fir with uv 0.5,0.5. The step-4 normal override (0.34 out / 0.94
  up) was MOVED after the top block so the skirts get the same normals as the strips.
- Inner body canvas: ground #1a1f18, 1500 strokes in #12160f #3a4136 #5f665a (was #393f36 /
  2600 / #292f27...). The firIn MATERIAL colours are unchanged (#a6aba2 / #8f9690 / #cfd4ca) -
  the render is darker than baseline now; see levers below.
- Per shot: `export const TREE_SHOT = { S03:[25,900,0.76], S04:[25,900,0.58], S05:[12,420,1.15],
  S06:[25,900,0.95], S07:[14,560,1.1], S09:[25,900,0.9], S10:[12,480,0.8], S11:[18,700,1.05] }`
  and `applyTreeShot(scene, id)`: sets scene.fog.near/far and scales fir colour by the RATIO of
  new to last factor (treeK, so a shadefill albedo cut in between is not undone), firIn colour
  absolutely from baseCol, fir emissiveIntensity from baseEmInt. Called in main.js applyShot
  (line ~828, guarded by `?notrees=1` URL param - a bisect handle, keep or drop) and reset with
  id null inside stage() so the spruce gate always measures the filled base colours.

Gate state at this code (from out/check-t35-r1/r2.log, both 73 of 359): spruce PASS with BETTER
margin (outline 0.040, quarters 0.71 0.33 0.40 0.27-0.28 vs floors 0.64/0.30/0.26/0.18, swing
0.14), streaks PASS 3 of 14 (was 4), pines PASS 2 of 14, trees PASS, forest PASS 0.78, black
PASS, colour PASS 9.0 worst 15.5, stay 1 miss. ONLY backdrop fails.

## The one open problem: backdrop 73 vs cap 71

The four new misses are ALL "sky low" calm cells (verified by diffing the printed group frame
lists base vs r2): **S01 f31 (median x632 y332), S04 f90 (x668 y368), S09 f240 + f249 (x308
y316)**. Working hypothesis: the new crown is taller/denser at mid height (per-vertex 1.25 top
on top of the old sy, plus the skirt fringe reaching ~1.8 r sideways at low drop) and covers
low sky the original leaves open there; at baseline those points showed my calibrated sky
within 10. Note the printed list in the log is TRUNCATED (median per shot+cell group) - the
full per-point list is not persisted anywhere; out/t35-base-pts.txt and out/t35-r1-pts.txt are
the partial diffs already extracted.

Next session, in order:
1. `node tools/film.mjs check > out/check-t35-r5.log 2>&1` - confirm 73 of 359 and the same four
   groups (S01 sky low gains 31, S04 sky low gains 90, S09 sky low gains 240 249).
2. Look at what covers those four points NOW: `node tools/film.mjs still f31 f90 f249 --samples
   16` and crop reference/frames/031.jpg, 096.jpg(=f90? use 090), 249.jpg beside shots/still at
   the point (x632 y332 / x668 y368 / x308 y316). Name the covering part (cushion top / skirt
   needle / bauble / firIn gap).
3. Trim the crown silhouette at mid height until those four points open again, WITHOUT losing
   the T35 look at f54 f96 f126 f300 (the done-when stills). Candidate levers, in order of
   how little they cost the look: (a) skirt azimuth/drop - raise the drop range so the fringe
   hangs under the cushion instead of sideways (spec says drop 0.15-1.3; a bias like 0.5-1.5 is
   a documented deviation, write it in decisions); (b) cushion top reach - the per-vertex 1.25
   on top of sy is what makes the crown taller than baseline; blending tb from 0.8 instead of
   1.0 at the bottom rows is a deviation to log; (c) per-shot decor scale of the S09 row (the
   S09 row already reads denser than the original's - a T06 residual).
   Do NOT touch: spruce albedo/rim 2.9 (close-look loads), the sky corner field, shade blobs
   (T37 owns those), tree placement windows (forest/stay/skyline).
4. When backdrop <= 71: run check, then the four done-when stills f54 f96 f126 f300 large
   (samples 24+) beside reference/frames/*.jpg and LOOK at them: dark red balls hang free at
   the tips, cushions with green needles looking out below them. Then tick T35 [x].
5. NEW tasks from outside the loop landed mid-session (commit b99683c, included in my commit
   c24f24f): T38 and T39 (the closing map in three parts, light/snow/trees and flight/presents/
   gates) and a rewritten T18e (map part 3: furrow, light, stars, names). They come after T35-
   T37 in tasks.md order; read their texts before planning past T37.
6. Known look residuals to judge then (decide, do not blindly chase): my needles read
   red-brown-grey where the original's read green (measured patch f96: orig Lab 39/-3.9/5.8 vs
   mine 34/+4.2/4.5) - the greener-albedo lever was tried and REVERTED because backdrop went
   73->74; if a future lever opens the crown it may be worth retrying WITH the check deciding.
   The baubles read brighter/cherry than the original's deep wine (orig patch Lab 19/41/12.5 vs
   mine 29/39/18) - spec numbers are #46001e @0.30, leave them unless a gate says otherwise.

## Failed / closed levers (do not retry blind)

- T35 backdrop: greener SPRIG_COLS (#3a4238/#566154/#768172, tip #98a494) + fir #8b9789/#586556
  and firIn colour lift (#e8e8e8 / #d9d9d9 / Color(1.5,1.5,1.45)) = backdrop 73 -> 74, REVERTED
  (s239). Plump cushion (sy = lerp(1.0, sy, tb), i.e. sy 1.0 below height 1.0) = 73 -> 74,
  REVERTED. applyTreeShot off (`?notrees=1`) changes nothing (factor+fog innocent).
- The bright star at x345 y150 in S02 is the GOGGLE glint, not the sun: the T18c disc nudge
  [0.082,0.169,-0.982] is CLOSED and reversed (s02.js tracks the sun right). Do not put the S02
  sun disc back to the left or to x345.
- The old S02 shade list is CLOSED: the seven hand-typed blobs + shadeCol are the contract;
  solve-shade.mjs skips S02 forever.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task
  texts. Do not look for or copy code from anywhere on this machine.
- s232: cord "invisibility" CLOSED (probe bug); a raycast through a curved ribbon's world-AABB
  centre MISSES the ribbon.
- s231/s230: neck-tube ring push without the flap row; face-sphere widening; leg widen 1.3;
  hemCap deeper than (1,0.16,0.92)@0.194; 2-point strip() polylines sink - all closed.
- s229: vertical-only sky gradient cannot give S10's warm/cool split (T34's corners are the
  answer); t15n2 global refit worsens S01/S09/S10; shade fit gamma 1 and 0.4 both wrong (floor
  0.55 passed); do NOT reopen the shade SHAPE - but T37 MAY re-fit STRENGTHS/geometry of the
  non-S02 shots under the fixed renderer.
- A STATIC S12 dome; the camera-hung turn track IS the answer (T18h done, dome closed).
- s225-s228 lists: low 526 camera; ring discard-in-shader; lumpy lips; wreath sink 7.5%;
  stocking toe growth; fillCol #8a2a5e; snow albedo brightening; bell metal darkening; snowman
  knit darkening; pillow rings; tufts OFF; shade flat 0.9; stocking "mean of corner normals"
  SKIPPED; snow/cuff/knit albedos pinned (cuff #c9b0b6); no new blind levers in s224.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- T34: do not chase S08/S01 per-shot colour with more solver rounds (decisions s238); the
  unfitted ML/MR corners' median-ratio fallback is the accepted design.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, foreground, timeout 300, write to
  out/check-*.log. Last good full set: 67/67 (out/check-t34-r1.log). This session: 66/67 with
  backdrop 73 (out/check-t35-r1/r2.log). After every commit batch re-read git log AND the task
  texts.
- `node tools/film.mjs still fN --samples N` (writes shots/still/NNNN.jpg, 720x1280);
  `compare Sxx [--zoom rider]` (writes shots/compare/Sxx-N.jpg - LOOK at them with read);
  `strip Sxx`; `object gift|tree|...`; `eval "<js>" --t 2.0` (ONE expression; wrap multi-statement
  in an async IIFE; a string return prints RAW); `check --query notrees=1` skips applyTreeShot.
- **In-page pixel reads work**: after `await window.__film.seek(t, {samples})`,
  `document.querySelector("canvas").getContext("webgl2").readPixels(x, H-1-y, 1, 1, ...)` -
  origin bottom-left, H=1280. Chunked reads: picture row = y0 + h - 1 - chunkRow.
- **THREE's Raycaster ignores object.visible** - filter ancestors yourself;
  `rc.params.Points.threshold = 1e-6`; `rc.camera = camera` or halo Sprites throw.
- `window.__dbg = { decorCache, scene, camera, THREE }`; `window.__film = { seek, camera,
  objects, rings, info, stage, time, ... }`. The sky dome = the BackSide SphereGeometry radius
  480 in the scene; its material.uniforms are the sky's handles.
- Joined-gate iteration without a full check: `node tools/film.mjs eval "$(cat
  scripts/t18g-joined-all-eval.js)" --t 0` (~100 s).
- `CLOTH=1 node tools/film.mjs check` prints the board/things lines.
- Offline gate replicas in scripts/ (alike-replica, colour-delta, colour-probe, touch-probe,
  things-gate + things-boxes, t15n2-*, t15r-map, t28-*, t29-spray, t15t-*, t15o-*, forest-loop,
  t15za-*, t15zb-*, pines-replica, t18h-fit, solve-shade, solve-sky, t18g-joined-*,
  t18g-*-eval, t34-corner-probe); check-music.mjs; spruce-gate.js; gen-backgrounds.mjs;
  t18b-strip-decor.mjs. NEW this session: out/t35-crop96.png, out/t35-crop54.png,
  out/t35-crop399.png, out/t35-crop0.png (orig-left / mine-right crops used for the look
  passes), out/t35-base-pts.txt / out/t35-r1-pts.txt (truncated backdrop point diffs).
- check.json conventions: skyline y in 360x640 space; forest masks 18x32 cells of 40 px over
  720x1280; PIL sky masks (B-R>14) LEAK into shaded white domes - trust check.json. The backdrop
  rule's printed list is a MEDIAN PER (shot, cell) GROUP - use the group frame lists to diff
  runs, not the point lists.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static
  tall decor back into a BG shot. A windowed hill sink reads as ONE stay miss (cap 2) - S12.
- bg group build must stay a pure function of time; instance jitter from hash1(i*13+7).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry
  out.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN (the gate side is satisfied anyway - pines 2 of 14 - but the look wants green; see the
  open problem's residual note).
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json
  STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes;
  scale->0 removes a thing from `extra`; trackLinear must span the shot end. A shot's
  `scale: {name:k}` multiplies BASE_SCALE about the base. A shot's `focus: tf => ...` track
  takes FRAMES. `applyShot(mod, tf0)` gets FRAMES (tf0 = t*30); sky/sun tracks are functions of
  it.
- Sky: gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46 (S15 lesson)
  - the corner field replaces the gradient in the listed shots; after ANY sky-corners change look
  at the rendered tops (the solver's Lab numbers say how close they are to the original's).
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change; the
  neck tube is body. T33's hood/neck EMISSIVE is a material tone, not geometry.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; the contact line's
  five underside points use local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` =
  [[banner2027,488,496]]; keys per-frame under keys['N'] (UNPADDED); frames 141/378 have no
  keys boxes; 526 only banner2027; sheets reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b);
  reference/objects/<name>.jpg; reference/frames/NNN.jpg. keys.json carries NO per-point calm
  colours - the gates sample the reference frames live; out/t15n2-dy.json holds d.y per
  (frame, calm name).
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick
  UNLIT frames.
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; spruce
  firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are CLOSE-look gate
  loads. The spruce gate's snow quarters now sit at 0.71 0.33 0.40 0.27 (floors 0.64/0.30/0.26/
  0.18) after the T35 cushions - margin recovered, keep it. Any further darkening or shrinking
  of tree snow is a spruce fail.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated pair.
- S12's tree group is STATIC in world (userData.static); the S12 HILL turns - keep that split.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner
  radius from lowest-quarter footprint at LOAD; uv = world xz/800. Rings carry a CLONE of the
  ground material (`ringMat`, vertexColors on, shared onBeforeCompile) + a vertex-colour dark
  line - keep the clone's onBeforeCompile. The clone's colour is synced from the ground every
  shot in applyLight (main.js `if (ringMat) ringMat.color.copy(ground.material.color)`).
  uShadeCol is a SHARED handle (scene.js `shadeCol`, default (0.345,0.46,0.69)) written by
  setShade(id, col) from mod.shadeCol - per-shot tints go through mod.shadeCol.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time, let a
  check decide.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift
  body).
- Vertex colours multiply into EVERY look's albedo - compensate per look.
- The `touch` gate has TWO clauses - the board clause (thin line: line 1-3% / left 7-10% / side
  4-10%) and the things wide-patch clause. Do not "fix" touch by touching tree or rider code.
- T18g specifics (all verified, do not reopen): the JOINED probe inks head RED / body BLUE and
  measures the union run between head middle and hem; head-set includes hood, rim tube, face,
  muzzle, carve shell, eyes, ears, tuft, cups, rings, goggle rim, stubs, lens. `furn` must stay
  in the torso-reparent list. strip() z = surf(q)+off; the lathe is 24-segment faceted - keep
  ribbon offsets >= 0.003. The neck tube rows: 0 flap (ball+0.006), 1 ring (ball+0.012), 2-8
  cubic, 9 jacket - do not reorder without redoing the _ni skip condition.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0 (mat() converts); boot straps
  share C.strap at roughness 0.55, the cords at 0.7. Any color filter on jacket furniture must
  use the RENDERED hex, or match on geometry (cord ribbons: BufferGeometry with 20 positions in
  `furn`).
- Skin gate SPOTS are offsets from the T anchor in head-box fractions: hood [0.04,-0.53], face
  behind lens [0.04,-0.27], cheek [-0.2,0], muzzle [-0.09,0.1], T [0,0.13] - keep those surfaces
  where they are after any head reshape. NOTE: in S02 the hood renders the jacket's tone
  (#242955 + emissive #34394e @0.45) - the skin gate's S02 hood samples sit under that tone by
  design (T33); if the skin gate ever fails on S02 hood, the fix is in the T33 numbers.
- Banner extras (posts/balls/heaps) are NOT measured (cloth only); shared by every shot and the
  map - a change there moves S01/S02/S15/S16/S17 at once.
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; a per-shot material override (like T33's hood/neck) must save and
  restore that state or the fill dies in other shots. T35's applyTreeShot uses a RATIO delta on
  the fir colour for the same reason (fillDone cuts the shared cached material once).
- GEO_CACHE in tree.js is keyed variant|lightsOut only - geometry edits need a page reload, and
  a flag that changes geometry must enter the key or the cache lies.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals
  ACCEPTED (decisions s225). The dome is DONE - do not reopen it.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it and T18c's shade kept it
  fixed. At T35 the worst frame is f49 at 15.5, inside the 17 limit, mean 9.0. Do not re-prove
  the old f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget at T34 (69 of 359). The T35 budget is 73; the four NEW ones are listed in the open
  problem above and are the work, do not confuse them with the accepted old ones.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s238 in decisions.md; s239 = T35
  partial (recipe in, backdrop 73, hue/plump levers reverted).