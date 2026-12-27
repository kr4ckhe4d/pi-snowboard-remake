# Handoff

## Current state (session 345 end)

**T72 is [x] DONE (this session, s345).** Claude added T73 and T74 to the list mid-session, ABOVE
T21, so the open tasks in file order are: **T73** (Claude's tried rider head/neck/arms/jacket
numbers - the next one), **T74** (boots/trousers/board + the leap, after T73), **T21** (review
S12 to S17), T47 (contact-ring grey slab under S12's high camera) and T22 (final review).

What happened this session (s345):
- Session-start check out/check-t72-s345-base.log: 69 PASS / 0 FAIL exit 0 (code = 570a825, the
  T71 task-text commit). Baseline kept for the diff.
- Picked T72 (first open task). Built 4x/6x tree-window sheets beside the original first
  (out/t72/crop4x.py, windows L x0-70/y560-1000 and R x610-720/y300-1000; original ABOVE remake):
  the remake kept a smooth cap CONE on every top and a spiky bright-olive fringe halo.
- Tried my own cap twice (lump amplitude .26/.30 pinched down the height on the cone lathe, then a
  rounded-dome MAP_CAP table) - still read as a cone at 4x because the PROFILE was conical.
- MID-SESSION Claude appended tried numbers to T72 (grep -n -A 14 'T72 The closing' .ai/tasks.md)
  and said to use them instead; I reverted my fringe lean/root edit to T71's (his numbers specify
  only length and tips) and implemented his numbers EXACTLY in src/models/tree.js mapTreeGeometry:
  - TOP: the MAP_CAP lathe is DELETED; the top is ONE heap of seven balls (0 1.40 0 .150 | .07 1.36
    .075 .110 | -.095 1.37 .02 .105 | .035 1.37 -.095 .105 | .01 1.53 -.01 .105 | -.012 1.63 .008
    .070 | .004 1.70 0 .042) taken as one closed radial surface from C=(0,1.45,0): per direction
    the farthest ball surface (max far root of the seven quadratics), then x (1 + .10 noise);
    48x26 grid, winding checked against C. Shade per vertex:
    (.62 + .38 x min(1,(f1-f2)/.022)) x (.45 + .55 x min(1,max(0,(y-1.27)/.10))) x (1 + .12 noise),
    power 1.6, where f1-f2 is the gap to the SECOND farthest ball surface (dark crease between
    two lumps).
  - FRINGE: len .06-.12 (lowest ring) / .035-.075 (others), tip brightness .6-1.5; lean, root
    (.86-.97) and spread (+-0.7) stay T71's.
  - SHADE c is no longer one value: shade(up, mul, nz, t) with c = lerp(.16,.62, min(1,t/.30)) on
    b trees, lerp(.05,.25, min(1,t/.45)) without; the ring loop passes the row's t (1 on the two
    underneath rows).
  - b-tree outer half balls: ball(lb, .72, .36, 1) (was .80/.27) - snow blankets, not corn.
  - BALLS: radius .052, .040 above the edge, two on each of the lower four rings (k<4), the second
    2.9 rad further round.
- Looked at: out/t72/{560,594}-{L,R}-4x.jpg and out/t72/tree-{560,594}-6x.jpg beside the original -
  tops read as round lumps (no cone), the fringe hugs the rim as a tight dark band, b trees read as
  blankets with small scattered balls. The remake's ring lobes still read as smoother crescent
  "shingles" than the original's rounder petals at 6x (T71's lobes, closed) - accepted.
- Full check out/check-t72-s345.log: 69 PASS / 0 FAIL exit 0; deltas vs baseline only colour
  6.0 -> 6.1 and player 9.2 -> 9.3 s, both PASS; map/shade/shape/sits lines unchanged.

## NEXT STEP (session 346)

1. T73 (Claude's rider numbers are TYPED in .ai/tasks.md under T73 - the headcalm.js rows, the
   mittens limit now .16-.28 of the head's width; "The numbers belong together: in between, single
   checks may fail; put in the remaining parts first instead of bending a number"; look at f162
   f204 f211 f249 f309 f345 f354 f450 beside the original at 3x first). Then T74 (same rule, on
   top of T73; look at f60 f84 f162 f204 f309 f330 f354 f435 f459 f501 f516 from the hem down).
2. T21 (review S12 to S17 the way T19/T20 did - compare + --zoom rider + strip, look at every
   sheet, fix what keeps a rubric line below 4, score S12-S17 with one sentence per sub-5 line).
   Carried flags: (Claude) from f504 to f510 the original's head is in front of the 2027 banner,
   yours is hidden behind it; S15 at f503-507 the head is behind the 2027 banner (original: in
   front, banner further away); S12 at f426-454 the grey area has a hard straight edge (original:
   soft bands of tree shadows) and at f426 a pale thin line runs down-right-up like a V (his
   track, soft furrow ~10 px); S14 keeps a tree-row band at the top during the 476-481 rise where
   the original is pure snow; S13 arms read horizontal where the original hangs them ~45 deg lower;
   S15 hop board y-59..-65 at 504/507 and the 513 board-off-feet stay until T15's spray masks them
   (T15 spray is final - do not re-open the S15 powder); S16 first frames: at f528 the original's
   cloth reaches edge to edge y 280-552 with matt gold letters and no posts in sight, yours lies
   higher y 128-379 with white letters (from f534 the two agree).
   Remember the S10 lesson before touching pose: check whether the shot has a pose-table row / hem
   track / CALM anchors / HANDS rows that supersede the shot's channel tracks.
3. Then T47, then T22.
4. Full check at the end (timeout 240-400): baseline 69 PASS / 0 FAIL (out/check-t72-s345-base.log
   = out/check-t72-s345.log, both 69/69). NOTE: T73/T74 change the rider model - re-check place /
   size / ground / boots / slope / side after them; Claude tried them on the s345 state with all
   checks passing, so the typed numbers should land clean.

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

- out/check-t72-s345-base.log = session-start baseline, 69 PASS / 0 FAIL exit 0.
- out/check-t72-s345.log = end of session, 69 PASS / 0 FAIL exit 0 (tree clean after commit).
- Sheets on disk from this session: out/t72/{560,594}-{L,R}-4x.jpg, out/t72/tree-{560,594}-6x.jpg,
  out/t72/tree-{594,560}-8x{,-b,-c}.jpg; shots/still/0560.jpg, 0594.jpg are the current code.

## Carry-forward gotchas (still apply)

- **s345: T72 replaced the cap lathe with the seven-ball heap and Claude's blanket numbers are the
  spec for the b trees (c .16->.62 within .30, half balls .72/.36, balls .052 two-per-lower-ring).
  Do NOT revive MAP_CAP or the lathe, and do not re-tune the cap shade by eye - Claude tried it.**
- **s344: T71's wreath "tube RADIUS is 8.6 (17 thick)" is the TorusGeometry TUBE RADIUS - carry it
  as T = 17.2 in the code (the old code used T*0.5 as the radius and T*0.46 as the leaf-root
  offset). Setting T = 8.6 halved the tube and the wreath read as a sparse thin hoop.**
- **s344: the map tree's shade/lobes/noise/tufts are T71's (half-ball `up`, power 2.1, no TINT,
  lattice noise, 18-needle tufts in every crease). The T69b/T69b2 percentile chasing is superseded:
  if the f594 windows drift, the LOOK decides per T71/T72 - do not re-tune percentiles, and do not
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
- out/t69b-pct.py <remake.jpg> [orig.jpg] = the f594 tree-window brightness percentiles (L 0-70 /
  y 560-1000, R 610-720 / y 300-1000). out/t72/crop4x.py 560 594 = labelled 4x tree-window sheets
  (original ABOVE remake); the 6x/8x one-tree crops are inline python in this session's history -
  windows (594: 610,260,720,480) and (560: 0,560,70,780).
- reference/keys.json is ONE huge line - never grep raw; use python json. shots/ and
  reference/frames/ are NOT in git; compare sheets on disk can be stale - check mtimes before
  trusting one.

## Residuals accepted, not tasks

- S16/S17 map trees (T71+T72): the remake's ring lobes read as smoother crescent "shingles" than
  the original's rounder petals at 6x (T71's lobes, closed); a few tree tops keep a faint swirl
  facet at 6x; the f594 L-window p30 reads warm (115,104,82) vs the original's (85,90,112) and
  p50/p70 sit 15-30 over - the spec's own #475038 needles + #b4a294 fill (T71/T72 LOOK passed;
  do not re-tune percentiles). The wreath's bows read as two balls at 6x (s302 shape, T71 only
  moved their z); the wreath's leaf fringe is spikier than the original's clumpy foliage.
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