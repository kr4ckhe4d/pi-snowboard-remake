# Handoff

## Current state (session 360 end)

**T76 is [~] PARTIAL.** Baseline at session start: full check 69/69 exit 0
(out/check-t76-base.log). Landed this session:

- **kit.js: Claude's two fixes (he sent them from outside the loop).** RIBBON now adds its
  computed `bulge` along N to every point (it was computed and thrown away - every ribbon was a
  flat strip), takes its normals from the finished surface (computeVertexNormals) instead of the
  flat N, and puts the three lengthwise folds near BOTH ends of a loop and near the start of a
  tail. TURNED gained the comment: a rib needs 8 sides of its own (brim 448, crown 320).
  CONSEQUENCE: the gift/snowman/beanie bows and the bell/wreath tails all changed shape slightly
  - the gift sheet (T75 done-when) has not been re-looked since.
- **src/models/bell.js REWRITTEN** to T76 PART 1: body TURNED 80 sides through the measured
  outline (closed at the bottom with a hidden (0,-.040) pole so the winding flip stays sane),
  dark ring under the rim, three raised torus lines (.140/.206/.522), clapper ball, velvet bow
  (two `cushion` pillows .238 x .182 with the .36+.64 u^.8 height share, knot, two RIBBON tails
  .140 wide tilt 1.5), two holly leaves (three points a side, folded along a lighter vein) + one
  dull berry, band cylinder r .336 h .165 theta 2.66 at y .325 tilted .0893 (.030 lower in
  front) with lighter edge lines, flat swallowtails x .235-.395 behind, name cylinder r .342
  theta 2.06 (textCanvas aspect (r*theta)/h), snow ring at the foot. Gold = painted 512x256
  picture (gradient + 5 dark patches + 1 red patch) with 26% of #54451f blended in, standard
  material roughness .85 metalness 0 - NO metalness/envMap (the old white sun spot is gone).
  FAR variant (rounder body + knob, bronze strip map AND emissiveMap, metalness .60 roughness
  .30, fillT .30 fillCol white, uv rewritten by height) in the SAME group: `g.userData.near` /
  `g.userData.far`, both x .874 and raised .036 (inner position.y), both marked
  `userData.nearFar`.
- **src/models/wreath.js REWRITTEN** to T76 PART 2: R .285 TUBE .106 CY .366; 2100 tufts x 7
  kinked needles (vertex colours .3 foot / 1.7 tip x .65-1.45 per tuft), dark core torus .72
  tube; gold balls at the measured degrees, 1.42 tubes in front, two at 1.1 R; upper bow (no
  tails) + lower bow with tails at .80 R under the middle; band strip .138 high following
  bandY/bandZ (ends .052 higher, right .012 higher, bulge to camera) with dark fold-backs and
  swallowtails to x .445; bent name strip x -.375..370; snow ring .012; loose balls moved to
  makeWreathLoose at the measured (x z r). FAR variant: olive needles (colour AND fillCol x
  .95 .52 .72), brighter band (#38021a x 2.0 1.5 1.6), bows #5c0630 at the band ends, red foot
  ball; no name/ring bows/folded ends. Same near/far + nearFar marking.
- **main.js**: the T44 dress line is replaced by the near/far switch (bellFar = S11 or S10 tf0
  >= 338; wreathFar = S12/S13/S14; extras.wreath hidden when wreathFar). THE GOTCHA THAT COST
  AN HOUR: the map-things child reset (`g.children.forEach(c => c.visible = ...base[i]...)`,
  main.js ~1787) re-shows every DIRECT child of every object from its init visibility - it now
  skips `userData.nearFar`. Verified by eval: f273 near bell / f345 far bell / f320 near wreath /
  f444 far wreath, page clean.
- **NOT started**: house.js rewrite (T76 PART 4), stocking cuff (PART 3), SINK_SHARE bell .04 ->
  .03, ALL shot tracks (s10 bell place/scale + wreath per-frame places, s13 house track + scale
  .93, hillview hz 20.44, s09/s16/s17 bell scale compensation), no compare sheets, no full check
  since the swap - the bell/wreath boxes will read off until the tracks are fitted.

## Next step (T76 continued, in this order)

1. **s10.js tracks.** bell place: 273 [-.004,0,-.61] | 282 [-.148,0,-2.0] | 291 [-.071,0,-1.78]
   (y 0; keep 293..360 as they are). bell scale: multiply the OLD trackLinear by 0.95/0.874 =
   1.08696 (the task's 345-on sizes 1.39/1.31/3.26/2.60/4.80/1.535 ARE old x 1.087, so one
   factor covers the whole track; write the numbers out). wreath place: the task's per-frame
   table 309..345 (every frame given, type them all into track()).
2. **s09.js bell scale** trackLinear x 1.087 (262/264/272 -> 1.141/1.116/1.142); **s16/s17 bell
   sz entries** x 1.087 as well (map bell keeps its fitted screen size).
3. **SINK_SHARE bell 0.04 -> 0.03** in main.js.
4. **house.js rewrite** (T76 PART 4, W = .557, model scale .557, raised .085, lean .10 about
   z .22 built in like beanie/gift) and **stocking.js cuff** (PART 3: box .76 x .219 x .30
   rounded .040, MOTTLES bump, #b3a3a2 fillT .06, two seams of 30 stitches #8f7f7c at +- .081;
   wool #26001a fillT .014 fillCol #4c0022). Then **s13.js** house track 455/457/459/460/461/
   462/463 = (-1.598,-20.378)/(-1.591,-20.416)/(-1.604,-20.414)/(-1.536,-20.188)/(-1.19,
   -19.684)/(-1.164,-19.684)/(-0.982,-19.265) y 0 + `scale: { house: 0.93 }`; **hillview.js**
   house hz 20.49 -> 20.44.
5. **Measure and fit**: `compare f273 f282 f291 f200 f315 f321 f327 f345 f366 f444 f454 f459`
   (sheets land in shots/compare/), boxes within 12 px at the done-when frames; adjust place y /
   scale tracks where off (the spec gives x z and the 345-on sizes only; y and the 273-342
   scales are mine to fit, as T75's snowman track was divided by 1.33). Look at the sheets and
   NAME three differences each before fixing. Stills for the names lighting: f276 (bell), f324
   (wreath), f456 (house), f189 (cuff).
6. Full check (~2 min, timeout 400, out/check-t76-*.log): nothing that passed at the s360
   baseline (out/check-t76-base.log, 69/69) may fail. The alike gate's miss cap is 2 and bell is
   on it - watch it.

## Carry-forward gotchas (still apply)

- **s360: the map-things child reset in main.js (~1787) re-shows every direct child of every
  object from its init visibility; any new near/far variant pair must set userData.nearFar on
  both or the switch is overwritten every frame. On mod.map ALL direct children are hidden
  anyway (the mapthings models take over).**
- **s360: RIBBON's bulge is real now (band stands .10 of its width proud, normals from the
  surface). If a bow looks puffed or the gift sheet changed, that is the fix working, not a
  regression - judge against the reference, not against the old flat strips.**
- **s359: TURNED's normals include the rib gradient. A rib function must be defined at th - eps
  (the seam probes negative th) and any per-rib array index must wrap modulo n twice, or NaN
  normals -> black bloom tiles (this hit S11 once already). A ribbed body needs 8 sides per rib.**
- **s359: the beanie's alike is 7.5 on purpose (knit ribs); do not "fix" it with albedo - tested,
  it makes it worse. The alike replica's left-column pale strip is a box artefact, ignore it.**
- **s358: the snowman's world scale is internal (PART 1.08 in snowman.js); BASE_SCALE is EMPTY.
  Any future rescale of the snowman must divide the s05/s09/s10 tracks with it. The gate's box for
  a thing clips world y<0 to 0 (snow line), so a sunk thing's box bottom sits at the snow line and
  only its top reacts to scale.**
- **s358: thingH (main.js init) uses Box3.setFromObject which IGNORES .visible - every thing's
  thingH is contaminated by its hidden map-child (snowman: 1.2354 vs visible 1.1955). The sink
  drop = (k-1)*thingH*s; a ~3% contamination reads as ~1 px. Do not "fix" it globally without
  re-checking gift/bauble/beanie boxes. (For the bell the far variant now also enters thingH.)**
- **s356: probes of F.objects[name] MUST filter `.visible` themselves (walk the parent chain) AND
  skip Sprites: Box3.setFromObject ignores .visible, and expandByObject recurses into children
  INCLUDING the label halo Sprite. The hidden map model is a CHILD of every objects[name] by design
  (makeMapThings); the check tool walks visible meshes only.**
- **s356: bauble parts are in parts of R inside a group scaled by R; beanie parts in parts of B
  inside `part` scaled by B; both leans (gift .09 about z .30, beanie .15 about z .33) are built
  into the models. Track functions: track() (Hermite, clamped) for place arrays; trackLinear ONLY
  for scalars and INSIDE its key range - it returns 1 outside.**
- **s355: SINK_SHARE.bauble .075, snowman .085. The sink block at the end of applyShot enlarges by
  1/(1-share) about the base and lowers by (k-1)*thingH*s - scale invariant share.**
- **s354: the cloth gate's boot median is a HUE-sensitive pooled median; the albedo
  (capybara.js shortUpMat/shaftMat setRGB) is the hue lever. Current calibrated state: albedo
  (0.011,0.020,0.040) + FLAT factors. Do NOT re-inflate T74_BOOT_F without re-running
  out/t74/measure.py.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30. Boot factors are PER MATERIAL.**
- **s354: the check's `alike` gate allows 2 misses of 8 things; the stocking fillCol #4c0022 keeps
  stocking off the miss list.**
- **s352: the trouser cut is a BODY-SPACE shader discard on pantsMat (uInvBody); updateTrouserCut
  runs from main.js after the rider is placed; bridgeLegs' 3rd arg is LEAN; the closing ball is
  lg.userData.ball scaled back in bridgeLegs.**
- **s351: white toe band strips use shortN/shortArc of SHORT_ROWS; the shaft group scales in y
  only; piping rings carry scale.set(1, 1.08, 1).**
- **s350: applyLight's else branch resets specularIntensity to .3 on the four cloth materials;
  applyRiderT73/T74 must stay AFTER applyLight+applyGlow; t73/t74/earT73 bases saved at init.**
- **s349: e2 = e1 x axis in updateNeckTube; neckMat #171948; shear group holds jacket/hem/collar/
  furn/arms; eyes renderOrder 2; noRecv honoured by init shadow loops.**
- **s347: T73 factors = per-material scalar on colour AND fill; Boot CLOTH points in check.json are
  noisy - verify boots by eye at 3x.**
- **s345: T72 cap is the seven-ball heap; do NOT revive MAP_CAP/lathe.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius, carry T=17.2; mapthings colours are
  SEEN triples backgraded through bg(); paint() applies bg() itself.** (NOTE: the T76 wreath
  replaces the S10 wreath model; the MAP wreath is a mapthings model, untouched.)
- **s343: S10 pose owned by pose.js + hemtrack.js + headcalm.js + riderdata.js; edit the tables.**
- **s342: probe Box3 of objects[name] wrapper MUST skip Sprites; banner2026 object = CLOTH ALONE.**
- **s341: S02 rider shadow side darker by design; s02.js fill lift is the ceiling.**
- **s340: spray gate at 3-frame cap; plume n FINAL 700; full check after every S15 powder edit.**
- **s339: powder pools - COUNT is the lever; s15 group children [0] band [1] patch [2] apron [3]
  clumps.**
- **s338: T64 levers in trail.js update() behind kb; uOffK DEAD.**
- **s337: defocus disc ~15 px; `flat` is a reserved GLSL keyword.**
- **s332: paint() applies bg() itself - callbacks return DISPLAY 0-255.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; idempotent; MeshBasicMaterial not filled; shadeFill runs at init
  AFTER makeCapybara; userData.fillEm remembers the fill's emissive. shadeFill ALSO cuts albedo of
  every new material unless noCut.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is
  a miss (cap 2).**
- **S12 forest wall CLOSED (s269); s262 shade calibration load-bearing.**
- **withLabel(group, mesh, unlit, lit): lit is a THREE.Color; gift passes
  new THREE.Color().setRGB(1.18,1.10,.84), beanie setRGB(1.45,1.36,.92); the labels gate projects
  userData.label.mesh's vertices - keep the mesh tight round the letters.**

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15; field AT solution for S12/S15/S01/S02 - do not re-run for their
  colour. solve-sky: ONLY=Sxx ROUNDS=n; S01 keys 0/9/21/31, S02 keys 32/49 are the T52 table;
  others frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t75/snowprobe.js / snowprobe2.js**: snowman box probes (MEASURE-walk replica + in-page
  scale sweep). out/t75/alike.py + outline.json = the alike-gate replica, usage
  `python3 out/t75/alike.py 392 "[22,530,340,847]"`; it reads ~0.1-0.2 below the gate's number at
  s357 state (s359 remeasured: replica 6.9 vs gate 7.5). out/t75/beaniebox.js = the remake-box
  probe (visible meshes, sprites skipped) for f392/f393.
- **out/t74/measure.py**: replays the cloth gate's dots()/pct(.5)/lab() on the 19 cloth frames.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; t is SECONDS at FPS=30). THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>; window.__rig.rider.
  Filter visible meshes yourself and skip Sprites (see gotchas).
- `still fN --samples N` (f-prefix REQUIRED; sheets/still/NNNN.jpg, 720x1280, ONE remake frame);
  `compare Sxx [--zoom rider]` or `compare f60 f66 --boxes` (sheets land in shots/compare/, not in
  git); `compare fN fM --zoom <thing>`; `strip Sxx` or `strip f51 f60`; `object <name>`;
  `check` authoritative ~2 min, timeout 400, write out/check-*.log. Reference frames for crops:
  `reference/frames/NNN.jpg` (THREE-digit zero pad, e.g. 096.jpg).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - never grep raw; use python json (boxes live under
  keys[N].boxes; the bauble's gated boxes exist ONLY at 135/138/144/150 + map frames). shots/ and
  reference/frames/ NOT in git.
- Gated box frames for T76 things (from keys.json): bell 264/272 (S09), 273/282/291/300/327/333
  (S10 near), 345/348/351/354/357/360 (S10 far), 534-546+ (S16); wreath 315/321/327 (S10),
  426-463 (S12/S13), 464-477 (S14), 534+ (S16); house 426-459 (S12/S13), 534+ (S16); stocking
  186-240 (S07-S09).

## Residuals accepted, not tasks

- Beanie alike 7.5 (ribs; see Current state), beanie crown ribs a touch coarser than the
  original's, bauble f163 pattern ~6-8% low/wide + darker than the original's sun-lit ball + ring
  upright vs the original's tilted (no gated box at f163; gated f135-150 pass), bauble text
  smaller than the original's at the pass-by.
- Snowman box ~5% NARROW than the original's at every frame (arms/shape; the task's arm endpoints
  are typed). thingH map-child contamination ~1 px extra sink. Boot per-shot medians S06 11.3 /
  S12 12.8 off target; S09/S15 boot dots partly snow/banner (noisy gate points). Pooled 6.5, 3x
  reads right.
- S16/S17 map trees, wreath bows/leaf fringe, S09 far banner ~65 px low, S09 snowman stubbier, S07
  186 stocking sweep, S07 170 head x1.17, S02 rider shadow side, S05 head tilt, S06 pop, S10 354
  raised arm length, S10 348 goggle lens hides, S11 361/366 sky top, dark-band floor, cap scallops,
  bloom spike, gate-stand-in shadow, 2027 gate shadow, gift bow loops flatter + card slightly
  larger/more tilted + front ribbon band wider (s357 sheet), house size (old model - T76 replaces
  it), map wreath band, T64 far grains, S15 band/plume residuals, f540 post-tip, f354 rust hem cap
  + dotted sleeve stripe, S07 f204 boots read bluer than the original's grey-blue at 1 frame,
  f531 S16 banner2027 6.3% off (baseline warning, unchanged), bell/wreath things clusters
  (pre-existing), remake trees read denser/closer than the original's in S04 (pre-existing).