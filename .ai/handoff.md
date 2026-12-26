# Handoff

## Current state (session 342 end)

**T20 is [~] PARTIAL (this session, s342). T19 was ticked [x] this session (s341 left the marker
unticked although its commit and handoff said done).** The next session finishes T20.

What happened this session (s342):
- Session-start check out/check-s342-t20-base.log: 69 PASS / 0 FAIL, exit 0 (code as s341 left it).
- T19 marker in tasks.md flipped to [x] (missed by s341; logged in decisions).
- S07 and S08 compared (`compare S07`, `compare S08`, sheets looked at): both read >=4 on every
  rubric line. Residuals accepted, not tasks: S07 f186 the stocking sweep frames the rider to the
  LEFT of the cuff where the original hides him behind it (stocking box is gated and matches, the
  hide is camera framing); S07 f170 head reads x1.17 (hint line only, size gate passes); S08 label
  lit window verified against keys (lit [217,234], both panels lit at 222/231) - no change.
- S09 (the outside flag): the far row (snowman, banner2026, gift, bauble) stood 50-80 px low and the
  banner 1.7x wide. Re-solved every key against the original's screen boxes with the real camera
  matrices (probe out/s342-probe.js; solver in out/ history, values typed in src/shots/s09.js):
  snowman [-2.3,0,-15.8] scale 1.2; banner2026 [1.77,0,-71.7] scale 2.58; gift [3.57,0,-36.4]
  scale 1.7; bauble [6.05,0,-16.0] scale 0.96 and 264 [-1.68,0,-13.5] scale 1.455. Verified on
  fresh 258/264 stills: snowman, gift and bauble land on the original's boxes; the banner cloth
  matches in width (100 px) and height but sits ~65 px LOW - on flat snow a standing foot projects
  no higher than the horizon and the original's banner (entirely above horizon 0.30) stands on a
  rise. ACCEPTED as residual (a mound or y-lift would float it or risk sits/extra).
- S10 pose nudges typed into src/shots/s10.js but **compare NOT re-run after them** (the one thing
  the next session must do first):
  * crouch 333 0.8->0.68, lean 333 -0.06->0.12, armL/armR 333 swept down (the original's ~40 deg
    forward carve crouch; head/body boxes matched at 0.1/1.2% before, so watch them after).
  * spin tuck: crouch 348 0.42 / 351 0.55 / 354 0.62 (old 0.55-0.7 left the long white trouser
    column the outside flag named; posture at 348 was 1.43 vs the original's 1.23 - the tuck is
    also the posture fix).
  * headTurn 348 1.35 / 351 1.5 / 354 -1.35 (old +1.91 at 351 turned the head a further 109 deg
    off the body yaw and showed the headphone cup + a muzzle sliver from behind; keys: 351 face
    "away", chest 170).
  * Board channels (boardYaw/Roll/Pitch) and everything else in S10 untouched.
- S11 NOT yet compared. Full check NOT re-run since the s09/s10 edits.

## NEXT STEP (session 343)

1. `node tools/film.mjs compare S10` + `compare S10 --zoom rider` and look: the gates that must
   stay passing at 333/348/351/354/357 are face, chest, posture, body, head, board, side, deck,
   steady. Revert ANY nudge that regresses a gate (they are small independent keys in s10.js);
   keep the ones that land. Then look at the spin: back of hood at 349-352, hem at the boots.
2. `compare S11` + `strip S11`, look, fix what keeps a rubric line below 4 (the task text also
   carries the S10 333 lean note and the S09 flags - both addressed above, re-verify on the sheets).
3. Full check `node tools/film.mjs check > out/check-s343-t20.log 2>&1; tail -1 out/check-s343-t20.log`
   (timeout 240): 69 PASS / 0 FAIL is the baseline (out/check-s342-t20-base.log).
4. Score the rubric (capybara / things / snow+landscape / light+colour / motion+camera / effects)
   for S07-S11 with one sentence per sub-5 line, write it into this handoff, tick T20.
5. Do NOT re-open S01-S06 (T19 done) or the S02 light lift.

## Rubric review S07-S11 (T20, in progress - S07/S08 scored, S09/S10/S11 open)

- S07: capybara 4 (poses read from every side; f186 the rider hides left of the cuff not behind it).
  things 4 (stocking crisp). snow/landscape 4. light/colour 4 (colour 3.9-7.6 per key). motion 4
  (jump + spin strips move alike). effects 4 (spray at the landing).
- S08: capybara 4. things 4 (stocking + lit label match, window verified). snow 4. light/colour 4
  (6.3-6.8). motion 4 (reach-and-touch reads). effects 4 (sparkles around the lit label).
- S09/S10/S11: not scored yet.

## Verification state

- out/check-s342-t20-base.log = session start (s341 code), 69 PASS / 0 FAIL, exit 0.
- After the s09/s10 edits the page was smoke-tested only (seek 333/351 returns S10, no errors).
- shots/compare/S07-*.jpg, S08-1.jpg, S09-*.jpg, S10-*.jpg = current code except S10 (predates the
  pose nudges); shots/still/0258.jpg, 0264.jpg = after the S09 row edit, before nothing else.

## Carry-forward gotchas (still apply)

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
- `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `check` authoritative ~2 min, timeout 240-400, write out/check-*.log.
- reference/keys.json is ONE huge line - never grep raw; use python json. shots/ and
  reference/frames/ are NOT in git; compare sheets on disk can be stale - check mtimes before
  trusting one.

## Residuals accepted, not tasks

- S09 far banner ~65 px low at f258 (flat-snow horizon asymptote vs the original's rise); S09
  snowman/bauble widths read stubbier than the original's far silhouettes (one model per thing,
  uniform scale only); S07 186 stocking sweep frames the rider left of the cuff; S07 170 head x1.17.
- S02 rider shadow side a few points darker (s341); S05 head tilts back a touch; S06 pop a few
  frames nuance.
- the dark-band value floor (+14..+23 B, s327); the R p50-70 lobe-tint + wedge-penumbra gap
  (s328/s334); the cap/widened scallops read smoother/more moulded than the original's lumpy ones;
  the bloom spike at the bell's gold at f582; the gate-stand-in shadow's blue slab left of the
  groove at f526-540; the 2027 gate's shadow reads fainter at sunWobble 0.18; the gift bow is a
  compact two-lobe mass; the house reads a few percent larger at 6x; the map wreath's band reads
  ~+15% brighter; T64's far grains read 0 in ours (CLOSED); s339/s340: the S15 band's dark wall
  ~20 px left of the original's, the patch bank shade edge, the apron skirt a touch flatter/whiter,
  the plume bank ~15-30 brighter in column means though its character matches, the f540 post-tip
  exposure and ~3 px map-distance mound.