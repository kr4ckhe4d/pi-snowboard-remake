# Handoff

## Current state (session 343 end)

**T20 is [x] DONE (this session, s343).** T19 was [x] since s341. The next session starts **T21**
(review S12 to S17) - the only `[ ]` task left before the final polish.

What happened this session (s343):
- Session-start state: working tree clean at s342's commit; S10 compare + rider zooms re-run on that
  code (out/compare-s10-s343.log, out/compare-s10-zoom*.log). No gate regressed at 333/348/351/354/
  357 (face, chest, posture, body, head, board, side, deck, steady all pass; the only `<<<` is the
  hands line at 354, 0.51 head widths, inside the hands gate's 15% allowance, and the rider hint at
  300 x1.21 which is pre-existing and inside the size window).
- **DISCOVERY: the pose CHANNELS in src/shots/s10.js are inert.** unifyRider (main.js:1377, runs
  whenever the rider is visible and chestAt has a row) overwrites body.position/quaternion and
  head.quaternion from the pose table (src/pose.js) + hem track (src/hemtrack.js) + CALM anchors
  (src/headcalm.js) + handsAt aims (src/riderdata.js HANDS/CHEST). Proved by render: headTurn 348
  1.35->1.05->0.5 and armR 354 -> [2.95,0,0] gave byte-identical sheets/hand numbers (the hand aim
  replaces the arm quaternion; CALM pins the head world rotation at every jump anchor 346-360).
  The s342 crouch/lean/arm/headTurn nudges therefore never changed the picture (posture 1.43 at
  348 identical before/after). My exploratory edits were REVERTED; s10.js is byte-identical to
  s342. **S10 pose work belongs in pose.js / hemtrack.js / headcalm.js / riderdata.js.**
- S10 spin verified on sheets: back of the hood at 349-351 with the arm up, hem at the boots (no
  white trouser column), front + glitter cloud at 360; strip S10 matches the original's beats.
- S11 compared + strip looked at: beanie sweeps in from the right and stands left, rider leans ~40
  deg right with one arm up, label lights ~380 in BOTH (the original 384 frame shows the lit
  Qwen4-Max - the small compare cell reads dark, the full frame does not); all gates pass; labels
  0.61-0.67 as clear as the original's.
- S09 re-compared for scoring: far row reads (snowman/banner/gift/bauble on the original's boxes at
  258, bell at the right at 264); deck hint lines at 240/249 (board roll shows less underside,
  lean gate passes); behind gate now counts the S09 banner x0.4 (3 of 62, PASS).
- Full check: out/check-s343-t20.log 69 PASS / 0 FAIL, exit 0. Only delta vs the s342 baseline
  (out/check-s342-t20-base.log) is the behind line 2->3 misses, still PASS.

## NEXT STEP (session 344)

1. T21: review S12 to S17 the way T19/T20 did - `compare Sxx` (+ `--zoom rider` where the rider
   matters), `strip Sxx`, look at every sheet; fix what keeps a rubric line below 4. Carried flags:
   (Claude) from f504 to f510 the original's head is in front of the 2027 banner, yours is hidden
   behind it; S14 keeps a tree-row band at the top during the 476-481 rise where the original is
   pure snow; S13 arms read horizontal where the original hangs them ~45 deg lower; S15 hop board
   y-59..-65 at 504/507 and the 513 board-off-feet stay until T15's spray masks them (T15 spray is
   final - do not re-open the S15 powder, see gotchas).
2. Remember the S10 lesson before touching pose: check whether the shot has a pose-table row /
   hem track / CALM anchors / HANDS rows that supersede the shot's channel tracks (S10 does;
   S16/S17 have no rider at all).
3. Full check at the end (timeout 240-400): baseline 69 PASS / 0 FAIL (out/check-s343-t20.log).
4. Score the rubric (capybara / things / snow+landscape / light+colour / motion+camera / effects /
   map+greeting / sound) for S12-S17 with one sentence per sub-5 line, write it into this handoff,
   tick T21.
5. Do NOT re-open S01-S11 (T19/T20 done); the residuals below are accepted.

## Rubric review S07-S11 (T20, DONE)

- S07: capybara 4 (poses read from every side; f186 the rider hides left of the cuff not behind it).
  things 4 (stocking crisp). snow/landscape 4. light/colour 4 (colour 3.9-7.6 per key). motion 4
  (jump + spin strips move alike). effects 4 (spray at the landing).
- S08: capybara 4. things 4 (stocking + lit label match, window verified). snow 4. light/colour 4
  (6.3-6.8). motion 4 (reach-and-touch reads). effects 4 (sparkles around the lit label).
- S09: capybara 4 (small in the wide shot but pose/face/goggles read; body box x1.24 at 240).
  things 4 (stocking/banner/gift/bauble/snowman all present with labels; snowman stubbier and the
  banner ~65 px low than the original's). snow/landscape 4 (forest wall, broad blue shadow bands,
  round hills). light/colour 4 (5.3-6.4, structure 0.46-0.6). motion 4 (rightward travel + spray
  plume at 249; board roll shows less underside at 240/249). effects 4 (spray, groove line).
- S10: capybara 4 (the spin reads back/side/front; 354 the raised arm hides behind the hood because
  our reach is shorter than the original's, 348 the lens hides from the side). things 4 (bell,
  wreath, lit labels read; wreath label x0.99 clear at 333). snow/landscape 4 (spruce wall, powder,
  glitter cloud). light/colour 4 (4.9-8.4; sky top +8-9 L / +5-8 b over the original at 348-354).
  motion 4 (tuck + board turn + hem at the boots match; strips move alike). effects 4 (glitter
  cloud 349/360, spray at the landing).
- S11: capybara 4 (40-deg lean + raised arm read; 361 the lean reads a touch shallower). things 4
  (beanie knit + lit Qwen4-Max read; ribs smoother than the original's lumpy knit). snow/landscape 4
  (round hills, bauble-studded spruces, bell). light/colour 4 (sky top +7-11 L / +7-8 b at 361/366).
  motion 4 (sweep-in settles left, camera nearly still per the brief). effects 4 (spray behind the
  rider, sparkles on the lit label).

## Verification state

- out/check-s343-t20.log = 69 PASS / 0 FAIL, exit 0 (current code = s342 commit, tree clean).
- out/compare-s10-s343.log, out/compare-s10-zoom2.log, out/compare-s10-zoom3.log,
  out/compare-s11-s343.log, out/compare-s09-s343.log, out/strip-s10-s343.log,
  out/strip-s11-s343.log = this session's sheets' logs.
- shots/compare/S09-*.jpg, S10-*.jpg, S10-rider-*.jpg, S11-*.jpg and shots/strip/S10.jpg,
  shots/strip/S11.jpg = current code, this session.

## Carry-forward gotchas (still apply)

- **s343: S10 (and any shot with a pose-table row) pose is owned by src/pose.js + hemtrack.js +
  headcalm.js (CALM) + riderdata.js (HANDS/CHEST); the shot file's crouch/lean/arm/headTurn/board*
  tracks are inert there. handsAt REPLACES the arm quaternion wherever a HANDS target exists;
  CALM pins the head world rotation at anchor frames. Edit the tables, not the channels.**
- **s342: probe Box3 of an objects[name] wrapper MUST skip Sprites - the withLabel halo sprite is
  huge and invisible at glow 0; it made every projected box degenerate. out/s342-probe.js is the
  working recipe (meshes only). The banner2026 object is the CLOTH ALONE (posts/balls/heap are
  extras outside the measured box). On flat snow a standing object's foot projects no higher than
  the horizon (asymptote Y=384 at S09 f258): the original's S09 banner stands above the horizon on
  a rise - do not chase it with y-lifts or mounds.**
- **s342: the S09 far-row scale windows ([256,0],[258,s],[260,0]) hide the row outside its frame;
  keep the windows when changing the 258/264 values.**
- **s341: S02's rider shadow side is darker than the original by design (backlit + dark albedo, no
  per-object light masking in r187); the s02.js fill/sky/amb lift is the ceiling. Do not chase it
  further or raise rimInt toward 2.4 (that cost the gate before).**
- **s340: the spray gate is at its 3-frame cap (f345, f512, f514) and the plume n is FINAL at 700.
  Any S15 powder edit that adds white below the horizon in f512-516 fails spray; thickening the
  plume re-closes the f522 furrow dip. Full check after every S15 powder edit.**
- **s340: at map distance (f540-594) the post mound is ~3 px of same-coloured snow and the post tip
  reads a touch exposed vs the original's ~8 px bulge - ACCEPTED; do not grow the mound (the f504
  close read needs the flat cap).**
- **s339: in the powder pools the per-sprite op is DEAD once n saturates alpha; the COUNT is the
  lever.**
- **s339: s15 group (window.__film s15snow, position.count === 45451) children are [0] band,
  [1] patch, [2] apron, [3] clumps. Hide-test: seek samples 2, hide, re-seek, drawImage the region.**
- **s338: T64's levers live in src/trail.js update() behind kb (0 until f634); uOffK is DEAD for
  far grains.**
- **s337: the defocus disc is ~15 px; do NOT grow spark sprites under kb; fix grain by strength/
  density.**
- **s337: `flat` is a reserved GLSL keyword - the PT_FRAG falloff variable is `disc`.**
- **s332: paint() applies bg() itself - paint callbacks return DISPLAY 0-255. Double-bg() turns
  things black.**
- **s330: bell bow = flat extruded plates, holly IN FRONT of the bow at z 8; cone top 36.5. House
  porch block 12.6x23x7 at y 11.5, posts z 31.6 IN FRONT of the block front face z 30.7.**
- **s329: redFix() is per call site, not in bg(). Gift bow final geometry 150/30 deg, 0.5L
  middles, knot (0,34.6,7); gift card at z 19.**
- **s324: the map light line lives in s16 AND s17 - keep identical. The map gate measures trail/
  groove/gold/names/blur at 560/618/660, NOT trees; the colour gate has NO colour cells at
  S16/S17.**
- **s315: on the map the gates cast NO shadow of their own; the upright stand-ins cast until f542,
  the old small ones from f543 (SHADOW_S in S16, 1 in S17). T66a's camera table/fov/mapSize are
  TYPED and verified.**
- **s312: patch mesh = position.count === 45451; the powder throws MUST stay above the draw-range/
  needsUpdate loop in effects.js update().**
- **s309: the rightside rule flags FrontSide shapes with negative signed volume AND DoubleSide
  shapes whose stored normals point against the winding.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; idempotent; MeshBasicMaterial not filled; shadeFill runs at init
  AFTER makeCapybara.**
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
- `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]`; `strip Sxx` (original
  ABOVE, remake below); `object <name>`; `check` authoritative ~2 min, timeout 240-400, write
  out/check-*.log.
- reference/keys.json is ONE huge line - never grep raw; use python json. shots/ and
  reference/frames/ are NOT in git; compare sheets on disk can be stale - check mtimes before
  trusting one.

## Residuals accepted, not tasks

- S09 far banner ~65 px low at f258 (flat-snow horizon asymptote vs the original's rise); S09
  snowman/bauble widths read stubbier than the original's far silhouettes (one model per thing,
  uniform scale only); S09 behind gate counts banner2026 x0.4 at 258 (3 of 62, PASS); S09 240/249
  board roll shows less underside than the original.
- S07 186 stocking sweep frames the rider left of the cuff; S07 170 head x1.17; S02 rider shadow
  side a few points darker (s341); S05 head tilts back a touch; S06 pop a few frames nuance.
- S10 354 the original's raised right arm is longer than our fixed reach (ARM_REACH 0.235 shared
  with the sleeve geometry; the aim parks the mitten at the sphere top where the hood hides it);
  S10 348 the goggle lens hides from the side view (head orientation is the original's measured
  CALM anchor - a model/material nuance); S10 300 head x1.21 (hint only).
- S11 361/366 sky top +7-11 L / +7-8 b over the original (same sky-top family as S01, not to be
  touched per T05b).
- the dark-band value floor (+14..+23 B, s327); the R p50-70 lobe-tint + wedge-penumbra gap
  (s328/s334); the cap/widened scallops read smoother/more moulded than the original's lumpy ones;
  the bloom spike at the bell's gold at f582; the gate-stand-in shadow's blue slab left of the
  groove at f526-540; the 2027 gate's shadow reads fainter at sunWobble 0.18; the gift bow is a
  compact two-lobe mass; the house reads a few percent larger at 6x; the map wreath's band reads
  ~+15% brighter; T64's far grains read 0 in ours (CLOSED); s339/s340: the S15 band's dark wall
  ~20 px left of the original's, the patch bank shade edge, the apron skirt a touch flatter/whiter,
  the plume bank ~15-30 brighter in column means though its character matches, the f540 post-tip
  exposure and ~3 px map-distance mound.