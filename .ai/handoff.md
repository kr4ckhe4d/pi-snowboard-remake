# Handoff

## Current state (session 346 end)

**T73 is [~] PARTIAL (s346): NO src/ code changed this session.** It was an analysis +
verification session: read the whole rider stack, settled the one ambiguous spec point
(the per-shot cloth factors), and built the harness that will verify the colour work.
Baseline confirmed at session start: out/check-t72-s345-base.log = 69 PASS / 0 FAIL exit 0,
code = 5c7835d + the s346 decisions commit (working tree clean at handoff).

What happened (s346):
- Read .ai/handoff.md, project.md, tasks.md (T73/T74 in full), reference/README.md; read
  src/headcalm.js, src/pose.js, src/hemtrack.js, src/riderdata.js, src/shadefill.js,
  src/models/capybara.js (all 1890 lines), src/main.js (applyLight, applyGlow, applyShot,
  rimGlow) and the gate probes in tools/film.mjs (GOGGLES, OUT/lens, JOINED, CLOTH, cloth
  rule: distance is in **Lab**, limit 13, medians of 19 key frames; S02 close-up limit 7).
- **THE ONE SPEC DECISION (decisions.md s346): T73 PART 8 / T74 PART 1 "factors by shot on
  colour AND fill of all three: a b c" = ONE SCALAR PER MATERIAL - jacket / hood / dark -
  applied to the material's colour AND its fill (emissive). NOT per-channel R/G/B.** The
  jacket sentence names exactly three colours before the triples; the boot sentence lists
  three coloured parts (upper+shaft, straps, dark). Rival reading per-channel: if cloth/boots
  fail the full check after a faithful implementation, retry per-channel and note it.
- Factor mechanics decided: per frame in applyLight (pure, from saved bases):
  color = base albedo x f; emissive = (shadefill's userData.fillEm) x f; S02 keeps its
  special case verbatim (#242955, emissive #34394e x .45, spec 1). "dark #171948" read as
  the NECK tube's cloth (jacket #1c2156 / hood #272c62 / neck-dark #171948 = the three);
  sleeves, mittens, thumbs, wrist rings MOVE to the jacket's cloth (they leave jacketDark).
- **Verification harness built (all in out/, git-ignored):** out/t73-pos.json = fresh CLOTH
  probe positions for the 19 cloth key frames (from out/check.json frames[].cloth);
  shots/still/{21,39,49,90,162,222,258,300,309,321,399,471,477,483,492,498,504,507,510}.jpg
  rendered with `still ... --samples 8` (one Chrome run); out/t73-sample.js = eval that seeks
  each frame and samples points (single-pixel, noisy); the python snippet in this session's
  history (8x8 crop median, like the gate's dots()) gave per-shot medians for mine AND the
  original at KEYS[f].cloth positions.
- **Findings from the harness:** the task's per-shot jacket targets ARE the original's
  medians at these frames (f21 orig (20,29,88) vs target S01 (23,30,87); f222 (49,45,116)
  vs S08 (48,47,116); f471/477/483 median (48,54,112) vs S14 (49,54,116)). My current
  per-shot jacket medians: S01 (103,92,142) - FAR over, S04 (38,36,99), S06 (54,51,107),
  S08 (104,95,143) - over, S09 (59,57,117), S10 (66,63,118), S12 (94,93,154) - over,
  S14 (89,66,127) - over, S15 (64,59,115). So the factors are real per-shot corrections and
  after implementing them the per-shot medians must come within 3-6 of the targets (the gate
  itself only checks the OVERALL Lab median <= 13 + S02 <= 7).
- **BOOT points in check.json are NOISY** (many land on snow/board/spray: f471 (203,192,196),
  f492 (150,59,108) = board): do NOT trust single-frame boot medians from them; T74's boot
  targets must be verified visually (3x sheets) or with better points.

## NEXT STEP (session 347) - implement T73, all ten parts, in this order

The numbers are TYPED in .ai/tasks.md under T73 (grep -n "T73 The rider" .ai/tasks.md, then
read the block). "The numbers belong together: in between, single checks may fail; put in the
remaining parts first instead of bending a number." Do ALL parts before judging a check.

1. **Data tables (cheap, do first):**
   - PART 1: src/headcalm.js CALM - set the 56 listed rows (frame x y z w); rows 45, 262, 330
     are NEW anchors (they do not exist now), all others replace existing values; every other
     row stays. The list is in tasks.md verbatim.
   - PART 2: src/pose.js - only columns headX headY headScale (1,2,3) of the listed rows
     (21 162 192 204 211 339 342 345 399 405 414 426 444 471 477 483 498; every row already
     exists). src/hemtrack.js HEM: 204 -.39 .87 | 211 -.15 .93 | 240 .08 1.05 (NEW) |
     291 .55 .385 | 300 .24 1.03 | 330 -.11 1.04 (NEW); plus PART 10's third column (degrees
     a): 350 18 | 351 22 | 352 36 | 353 46 | 354 48 | 356 42 | 357 14 | 358 10, others 0 -
     extend hemAt to return [dx, dy, a] (main.js passes it to unifyRider as hemXY; unifyRider
     must read hemXY[2]).
   - PART 9 tail: src/riderdata.js HANDS_S10 gets key 330 [126,605],[345,650],[252,551],161.
2. **capybara.js geometry/materials:** PART 3 hood (HEM roll table first four points
   [0 .137 .099 .0180 | .058 .128 .097 .0180 | .107 .098 .088 .0175 | .143 .047 .078 .0170],
   rest as is; everything of the hood behind z -.005 stretched backwards x1.22 with new
   normals; the roll gets its OWN material clone - same cloth - for PART 6's hood-roll light);
   PART 4 updateNeckTube rewrite (axis from hood-ball middle (0,.005,-0.03+HEAD_LIFT) to the
   lower ring's middle, not straight down; upper ring at .171 from the ball middle at angle
   A = 50deg + 5 x min(0, cos to body front) - 22 x (cos to face direction, not below 0)^2;
   flap row 10 deg further out at .150 so both lie INSIDE the ball; lower ring half axes .150
   (.012 less in front) across, .129 (.016 less in front) deep; first control point at .35 of
   the length; crease in the shade: vertex colours by row flap->shoulder .42 .42 .50 .62 .75
   .87 .95 1 1 1); PART 5 face (skin #865b56, muzzle (70,42,41), muzzle middle y -.074, face
   and muzzle receive no cast shadows, nose-T bar .0265 x .0060 stem .0052 x .038 middle
   -.072 inside x (.90 .87 .88) edge .0028 as is, EYES = flat dark bars .0205 x .0082 corners
   .0022 depth .005 at (.090,.034,.1535) turned .50 rad y then .21 rad outer-end-up, #4a3e40
   unlit no fill drawn AFTER the lens, arches after the lens too, BROW shade strength by frame
   - factors 1-.86/.89/.82 x strength x brow mask, per-shot table in tasks.md; implement as
   per-vertex masks cached at build + a per-frame rewrite of the colour attribute driven from
   main.js); PART 6 goggles (depth z = .2 sqrt(1-(x/.185)^2)+.004; VUP/VLO outlines from the
   task; strap from (.145,.042,.112); glass #9095b2->#9a9cbc, opacity .105+.18 x (x/.151);
   rim tube .0018 opacity .5 to f205 / .8 from f222; SECOND additive tube .0034 no depth write
   no shade fill whose colour = k(1-.75c), k(.88+.32c), k(1.08+.10c)(1-.25g) from the per-frame
   k/c/g table - KEEP ONLY THE GLOW'S MATERIAL in userData, not the mesh (joined counts
   objects); hood-roll emission (.022,.082,.072) x the 440-488 table on the roll's own
   material); PART 7 ears (group at (.126,.137,-.012) tilted -.3 x: ball .0265 half-deep at
   z -.010, ring .0235 tube .0088, flat ball .0190 quarter-deep at z .002 #1d0c0b; tuft = TWO
   plump sprouts (-.019,.190,-.030) +.80 r .0150 l .013 and (.018,.193,-.032) -.66 r .0138
   l .021; ears+tuft #765650 rough .8 darkened by the per-frame k table (green,blue x k, red
   x k^.8); headphones .012 further forward (z +.007), disc #cfc6c2); PART 8 cloth (colours +
   spec .3 + fillCol #4d4f76 + per-shot factors as decided above + lining cap radius .147
   #24100f rough .95 under the hem); PART 9 arms (shoulder y .438, x = .156 - .036 side - .036
   hidden; shoulder ball .066 28x20; sleeve radius table .049@-.232 ... .060@0, 28 segments;
   TWO folds at -.134/-.174 tube .0062 ring .0045 less; white stripes -.072/-.0955; wrist ring
   .0450 tube .0070 at -.215; mitten ball .052 at -.254, thumb .0215 at (.038,-.242,.024);
   ARM_REACH .257; HIDDEN MITTENS: hidden = 1 where a mitten is null in HANDS (up to f510), 0
   where shown, smooth between; arm direction goes over by that share to .80 down along the
   body and .60 away from the camera; arm shrinks to 1 - .22 x hidden); PART 10 jacket shear
   (shift every jacket point along the chest direction by (height above y .195) x lean, lean
   such that at the head's middle height it is -.03 + .115 x side, side = 0 up to |sin(chest
   angle)| .5 smoothly to 1 at .95; neck lower ring + axis go along; BIG AIR: hemtrack third
   column degrees a, head moves 1.15 x d x tan a away from camera, hem .15 x d x tan a, d =
   hem-to-head distance in the picture plane).
3. **main.js per-frame drivers:** per-shot cloth factors + brow strength + goggle glow k/c/g +
   rim opacity + hood-roll emission + ear/tuft k + hidden-mitten share: all pure functions of
   tf; put them in applyLight/applyGlow/applyShot where the existing per-shot material writes
   live (applyLight ~line 113 has the S02 special case; applyGlow ~938 the goggle glow).
4. **Look (required by done-when):** `compare f162 f192 f204 f211 f249 f309 f345 f450 f501`
   and `compare f354` (or stills at 3x) beside the original - heads look the same way with the
   same outline, hood ball stands off the shoulders with a soft dark crease, f354 leaning away
   with arm up. Fix what the eyes find; do NOT bend a typed number for one frame.
5. **Full check** (timeout 240-400, write out/check-t73-s347.log): everything the baseline
   passed must still pass. Expect cloth to move toward the targets; if cloth/boots FAIL, the
   per-channel factor reading is the fallback (decisions.md s346).

Then T74 (same file, boots/trousers/board/leap/stocking), then T21, T47, T22.

## Rubric reviews S01-S11 (T19/T20, DONE - kept for the scoring style T21 copies)

- S01-S06 (s341): capybara/things/snow+landscape/light+colour/motion+camera/effects all 4 with
  reasons in git history (c8e2205); S02 under-lit rider fixed with a scoped fill/sky/amb lift.
- S07: capybara 4. things 4. snow/landscape 4. light/colour 4. motion 4. effects 4.
- S08: capybara 4. things 4. snow 4. light/colour 4. motion 4. effects 4.
- S09: capybara 4. things 4 (snowman stubbier, banner ~65 px low). snow 4. light/colour 4. motion 4.
  effects 4.
- S10: capybara 4 (354 raised arm shorter than our reach, 348 lens hides from the side). things 4.
  snow 4. light/colour 4. motion 4. effects 4.
- S11: capybara 4. things 4. snow 4. light/colour 4. motion 4. effects 4.

## Verification state

- Baseline: out/check-t72-s345-base.log = out/check-t72-s345.log, 69 PASS / 0 FAIL exit 0.
- This session rendered NO new code state; the 19 stills in shots/still/ are the BASELINE code
  (they will be stale after T73 lands - re-render before reusing them for colour checks).
- out/t73-pos.json, out/t73-sample.js, out/t73-crop21.png, out/t73-crop222.png on disk.

## Carry-forward gotchas (still apply)

- **s346: T73 factors = per-material scalar on colour AND fill (decisions.md); "dark #171948"
  = neck tube cloth; mittens/thumbs/wrist rings move to the jacket's cloth; S02 untouched.
  Boot CLOTH points in check.json are noisy (snow/board) - verify T74 boots by eye at 3x.**
- **s345: T72 replaced the cap lathe with the seven-ball heap and Claude's blanket numbers are the
  spec for the b trees (c .16->.62 within .30, half balls .72/.36, balls .052 two-per-lower-ring).
  Do NOT revive MAP_CAP or the lathe, and do not re-tune the cap shade by eye - Claude tried it.**
- **s344: T71's wreath "tube RADIUS is 8.6 (17 thick)" is the TorusGeometry TUBE RADIUS - carry it
  as T = 17.2 in the code. The map tree's shade/lobes/noise/tufts are T71's; the T69b percentile
  chasing is superseded - if the f594 windows drift, the LOOK decides per T71/T72.**
- **s344: mapthings colours are SEEN triples (0-255) backgraded through bg(); paint() applies bg()
  itself - never pre-backgrade (s332). The map look's parts.wood is EMPTY now.**
- **s343: S10 (and any shot with a pose-table row) pose is owned by src/pose.js + hemtrack.js +
  headcalm.js (CALM) + riderdata.js (HANDS/CHEST); the shot file's crouch/lean/arm/headTurn/
  board* tracks are inert there. handsAt REPLACES the arm quaternion wherever a HANDS target
  exists; CALM pins the head world rotation at anchor frames. Edit the tables, not the channels.**
- **s342: probe Box3 of an objects[name] wrapper MUST skip Sprites. The banner2026 object is the
  CLOTH ALONE. On flat snow a standing object's foot projects no higher than the horizon.**
- **s342: the S09 far-row scale windows ([256,0],[258,s],[260,0]) hide the row outside its frame;
  keep the windows when changing the 258/264 values.**
- **s341: S02's rider shadow side is darker than the original by design; the s02.js fill/sky/amb
  lift is the ceiling. Do not chase it further or raise rimInt toward 2.4.**
- **s340: the spray gate is at its 3-frame cap (f345, f512, f514) and the plume n is FINAL at 700.
  Any S15 powder edit that adds white below the horizon in f512-516 fails spray; thickening the
  plume re-closes the f522 furrow dip. Full check after every S15 powder edit.**
- **s340: at map distance (f540-594) the post mound is ~3 px of same-coloured snow - ACCEPTED.**
- **s339: in the powder pools the per-sprite op is DEAD once n saturates alpha; the COUNT is the
  lever. s339: s15 group children are [0] band, [1] patch, [2] apron, [3] clumps.**
- **s338: T64's levers live in src/trail.js update() behind kb (0 until f634); uOffK is DEAD.**
- **s337: the defocus disc is ~15 px; do NOT grow spark sprites under kb; fix grain by strength/
  density. `flat` is a reserved GLSL keyword - the PT_FRAG falloff variable is `disc`.**
- **s332: paint() applies bg() itself - paint callbacks return DISPLAY 0-255.**
- **s330: bell bow = flat extruded plates, holly IN FRONT at z 8; cone top 36.5. House porch block
  12.6x23x7 at y 11.5, posts z 31.6 IN FRONT of the block front face z 30.7.**
- **s329: redFix() is per call site, not in bg(). Gift bow final geometry 150/30 deg, 0.5L middles,
  knot (0,34.6,7); gift card at z 19.**
- **s324: the map light line lives in s16 AND s17 - keep identical. The map gate measures trail/
  groove/gold/names/blur at 560/618/660, NOT trees; the colour gate has NO colour cells at
  S16/S17.**
- **s315: on the map the gates cast NO shadow of their own; the upright stand-ins cast until f542,
  the old small ones from f543 (SHADOW_S in S16, 1 in S17). T66a's camera table/fov/mapSize are
  TYPED and verified.**
- **s312: patch mesh = position.count === 45451; the powder throws MUST stay above the
  draw-range/needsUpdate loop in effects.js update().**
- **s309: the rightside rule flags FrontSide shapes with negative signed volume AND DoubleSide
  shapes whose stored normals point against the winding.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; idempotent; MeshBasicMaterial not filled; shadeFill runs at init
  AFTER makeCapybara. userData.fillEm remembers the fill's emissive for per-shot restores.**
- **The `stay` gate: visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m mid-shot
  while in frame is a miss (cap 2); skips F.objects + thingPart.**
- **S12 forest wall CLOSED by decision (s269); s262 shade calibration load-bearing.**

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287)
  and S01/S02 (s289) - do not re-run for their colour. solve-sky: ONLY=Sxx ROUNDS=n; S01 keys
  0/9/21/31, S02 keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; THREE from window.__dbg.THREE;
  window.__dbg.{scene,camera,film}; window.__fx.dbg = the point pools; window.__trail.path is the
  UNEXTENDED trail). F.objects.<name> = wrapper. NOTE: the eval tool ALREADY seeks to --t before
  the expression; a second internal seek with a wrong/NaN t corrupts the frame (s342).
- Camera matrices for screen-space solves: out/s342-cam.js pattern (matrixWorldInverse +
  projectionMatrix; f_px = 640*pj[5]); screen box = project the 8 bbox corners of the MESHES only.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- `still fN --samples N` (f-prefix REQUIRED; multiple frames in ONE call: `still f21 f39 ...`);
  `compare Sxx [--zoom rider]`; `compare f60 f66 --boxes`; `strip Sxx`; `object <name>`;
  `check` authoritative ~2 min, timeout 240-400, write out/check-*.log.
- Cloth-gate replica: scripts/t15n2-cloth.py (reads out/t15n2-cloth-pos.json + shots/still/);
  for T73 use out/t73-pos.json instead (fresh positions). out/t69b-pct.py, out/t72/crop4x.py as
  before.
- reference/keys.json is ONE huge line - never grep raw; use python json. shots/ and
  reference/frames/ are NOT in git; compare sheets on disk can be stale - check mtimes.

## Residuals accepted, not tasks

- S16/S17 map trees (T71+T72): ring lobes read as smoother crescent "shingles" at 6x; a few tree
  tops keep a faint swirl facet at 6x; the f594 L-window p30 reads warm; the wreath's bows read as
  two balls at 6x; the wreath's leaf fringe is spikier than the original's clumpy foliage.
- S09 far banner ~65 px low at f258; S09 snowman/bauble widths stubbier; S09 behind gate reads
  banner2026 x0.4 at 258 (PASS); S09 240/249 board roll shows less underside.
- S07 186 stocking sweep frames the rider left of the cuff; S07 170 head x1.17; S02 rider shadow
  side a few points darker; S05 head tilts back a touch; S06 pop a few frames nuance.
- S10 354 the original's raised right arm is longer than our fixed reach; S10 348 the goggle lens
  hides from the side; S10 300 head x1.21 (hint only).
- S11 361/366 sky top +7-11 L / +7-8 b over the original.
- the dark-band value floor; the R p50-70 lobe-tint + wedge-penumbra gap; the cap/widened scallops
  read smoother than the original's lumpy ones; the bloom spike at the bell's gold at f582; the
  gate-stand-in shadow's blue slab left of the groove at f526-540; the 2027 gate's shadow reads
  fainter; the gift bow is a compact four-lobe mass; the house reads a few percent larger at 6x;
  the map wreath's band reads ~+15% brighter; T64's far grains read 0 in ours; s339/s340 S15 band
  wall/patch edge/apron/plume residuals; the f540 post-tip exposure and ~3 px map-distance mound.