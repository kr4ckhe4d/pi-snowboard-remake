# Handoff

## Current state (session 344 end)

**T71 is [x] DONE (this session, s344).** The open tasks left are **T72** (map-tree tops/fringe polish,
added this session), **T21** (review S12 to S17), T47 (contact-ring grey slab under S12's high camera)
and T22 (final review). AGENTS.md order = first open task: next session starts **T72** (or T21 if you
judge the review more urgent - T72 is the small one).

What happened this session (s344):
- Session-start check out/check-t71-s344-base.log: 69 PASS / 0 FAIL exit 0 (code = da53623, the T71
  task-text commit). Baseline kept for the diff.
- T71 implemented in full, every number typed from the task:
  - src/models/tree.js mapTreeGeometry + the "map" branch of lookMaterials: the shade's `up` is now
    the half-ball height AT the vertex (angle AND radius: outer f = (r/R - .80)/.27 x hf, inner
    f = (r/R - rr0)/.17 x hf2 x .8, `up` = the max, 0 where no ball stands); row factors .36 / .78 /
    1 for q 2..7 / falling to .6 at the inner end, underneath .18/.34; shade = (c + (1-c) min(1,
    up/.85)^1.1) x row x (1 + .10 noise), power 2.1, c .03 (.08 b), TINT table DELETED; roughness is
    a seeded lattice value-noise (hash lattice, quintic blend, octaves 15/34/70 = .55/.30/.15) with
    3% sideways and .016 up; lobes share the round .70-1.35 NORMALIZED to exactly one round, each
    hw = share/2 x (1.04-1.22), hf .65-1.2, rf .88-1.08; inner lobes any angle, hw .30-.52 rad,
    hf .5-1; the surface rises by up x hh with hh = (.072/.045) sqrt(R/.5) + .02 (NO x 1.5);
    needles #475038; EVERY crease gets 18 needles .05-.10 long, half width .007, .30 root to .75
    tip, rooted at .70-.90 of the ring radius and .035 + .25(1-share) above its lower edge, spread
    +-1.2 rad, standing up 10-60 deg; snow #d8d1cb fillT .028 fillCol #b4a294; ONE dark cone
    (r .42, h 1.5, middle .25 above ground - the second cone and the wood stub are gone, parts.wood
    is empty for the map look and mergeParts handles it).
  - src/shots/s16.js + s17.js: the map light line back to the task's (sunInt 3.487, fillInt 1.10,
    skyInt .479, hemiInt .504, ambInt .148, sunShadow .95, skyShadow .30; sunWobble .18 kept). The
    two files stay byte-identical on that line (s324 gotcha).
  - src/models/mapthings.js: gift ribbon down the front right (7 wide, .4 proud, (108,0,4)) + the
    lid cross ((104,0,14) both ways); the bow is FOUR flattened-ball loops (118/44/172/-6 deg,
    half lengths 9/9.4/7.6/6.6, half widths 5.2/5.4/4.6/3.6, .8 deep, middles .85 of the half
    length from the knot, dark fold at 1.15); snowman brim deep red (160,0,30)(118,0,26)(74,0,26),
    cap stays pink; bell holly = the task's broad outline from (1.8, 46.6), 1.4 thick, z 6, not
    turned; wreath R 23.6 with the tube RADIUS 8.6 (carried as T = 17.2 - see gotcha), tube in
    (58,72,38)(40,52,24)(30,38,18), 520 cones radius 1.35 length 3.2-6.2 at even random angles,
    k = .55 + .6(.5 - .32 cos a + .25 sin a); lights (250,246,206) r .75-1.15 on the middle line
    z 13; ribbon z 12.5, name 13.4, bows 12.2; beanie pompom 8.2 deep.
- Looked at: 4x tree windows at f560 AND f594 (out/t71/*-4x-d.jpg) - white heaps of small separate
  lumps with dark gaps and green needles between them, beside the original; the five presents at 6x
  (out/t71/gift-*-6x*.jpg) each read like the original's (wreath after the T fix: plump dark ring);
  full frames out/t71/full-594-c.jpg.
- f594 percentiles (out/t69b-pct.py): L (115,104,82)(129,138,167)(145,149,174) vs original
  (85,90,112)(112,117,136)(129,132,151); R (130,139,170)(159,155,154)(208,188,179) vs
  (122,121,137)(152,154,166)(205,193,193). The task says do not tune past its numbers ("the LOOK
  decides"); the LOOK passed, so these are ACCEPTED residuals (T72 owns the look levers that remain).
- Full check out/check-t71-s344.log: 69 PASS / 0 FAIL exit 0; the only delta vs the baseline is
  colour 6.1 -> 6.0 and the player line 9.2 -> 9.3 s. shape/sits/things/map lines byte-identical.

## NEXT STEP (session 345)

1. T72 (small): the map trees' smooth cap cone and spiky rim fringe vs the original's lumpy tops
   and tight dark fringe. Levers: MAP_CAP lump amplitude (0.13 over three angular modes) and the
   fringe needle length/lean in mapTreeGeometry. Do NOT re-open the T71 shade/lobes/needles numbers.
2. Then T21 (review S12 to S17 the way T19/T20 did - compare + --zoom rider + strip, look at every
   sheet, fix what keeps a rubric line below 4, score S12-S17 with one sentence per sub-5 line).
   Carried flags: (Claude) from f504 to f510 the original's head is in front of the 2027 banner,
   yours is hidden behind it; S14 keeps a tree-row band at the top during the 476-481 rise where the
   original is pure snow; S13 arms read horizontal where the original hangs them ~45 deg lower; S15
   hop board y-59..-65 at 504/507 and the 513 board-off-feet stay until T15's spray masks them
   (T15 spray is final - do not re-open the S15 powder). Also look at the S16/S17 tree tops and
   fringe while reviewing (T72's frames) and at the five presents at 6x once more.
3. Remember the S10 lesson before touching pose: check whether the shot has a pose-table row / hem
   track / CALM anchors / HANDS rows that supersede the shot's channel tracks (S10 does; S16/S17
   have no rider at all).
4. Full check at the end (timeout 240-400): baseline 69 PASS / 0 FAIL (out/check-t71-s344.log).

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

- out/check-t71-s344-base.log = session-start baseline, 69 PASS / 0 FAIL exit 0.
- out/check-t71-s344.log = end of session, 69 PASS / 0 FAIL exit 0 (tree clean after commit).
- Sheets on disk from this session: out/t71/full-594-c.jpg, out/t71/gift-{gift,snowman,bell,wreath,
  beanie}-6x*.jpg, out/t71/{560,594}-{L,R}-4x-*.jpg; shots/still/0560.jpg, 0594.jpg are the current
  code (re-rendered after the last edit - the wreath T fix; check ran after that too).

## Carry-forward gotchas (still apply)

- **s344: T71's wreath "tube RADIUS is 8.6 (17 thick)" is the TorusGeometry TUBE RADIUS - carry it
  as T = 17.2 in the code (the old code used T*0.5 as the radius and T*0.46 as the leaf-root
  offset). Setting T = 8.6 halved the tube and the wreath read as a sparse thin hoop (first attempt,
  looked wrong at 6x).**
- **s344: the map tree's shade/lobes/noise/tufts are now T71's (half-ball `up`, power 2.1, no TINT,
  lattice noise, 18-needle tufts in every crease). The T69b/T69b2 percentile chasing is superseded:
  if the f594 windows drift, the LOOK decides per T71 - do not re-tune percentiles, and do not
  revive TINT or the cool fill.**
- **s344: mapthings colours are SEEN triples (0-255) backgraded through bg(); paint() applies bg()
  itself - never pre-backgrade (s332). The gift's ribbons are children of the rotated box (the bow
  and the name card are not). The map look's parts.wood is EMPTY now (mergeParts handles it).**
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
  middles, knot (0,34.6,7); gift card at z 19. (s344: the gift bow is now FOUR loops - this line
  is history.)**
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
- out/t69b-pct.py <remake.jpg> [orig.jpg] = the f594 tree-window brightness percentiles (L 0-70 /
  y 560-1000, R 610-720 / y 300-1000). 4x/6x beside-the-original sheets: crop both pictures with
  PIL and paste original beside/above remake (out/t71 has this session's).
- reference/keys.json is ONE huge line - never grep raw; use python json. shots/ and
  reference/frames/ are NOT in git; compare sheets on disk can be stale - check mtimes before
  trusting one.

## Residuals accepted, not tasks

- S16/S17 map trees (T71, s344): the f594 L-window p30 reads warm (115,104,82) vs the original's
  (85,90,112) and p50/p70 sit 15-30 over - the spec's own #475038 needles + #b4a294 fill; the
  smooth cap cone on the tree tops and the spiky olive rim fringe vs the original's lumpy tops and
  tight fringe are T72's. The wreath's bows read as two balls at 6x (s302 shape, T71 only moved
  their z); the wreath's leaf fringe is spikier than the original's clumpy foliage.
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
  compact four-lobe mass; the house reads a few percent larger at 6x; the map wreath's band reads
  ~+15% brighter; T64's far grains read 0 in ours (CLOSED); s339/s340: the S15 band's dark wall
  ~20 px left of the original's, the patch bank shade edge, the apron skirt a touch flatter/whiter,
  the plume bank ~15-30 brighter in column means though its character matches, the f540 post-tip
  exposure and ~3 px map-distance mound.