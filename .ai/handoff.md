# Handoff

## Current state (session 361 end)

**T76 is [~] PARTIAL.** Baseline at session start: full check 69/69 exit 0
(out/check-t76-base.log, s360). Landed THIS session (committed):

- **src/shots/s10.js**: bell place keys 273/282/291 -> task's [-.004,0,-.61] / [-.148,0,-2.0] /
  [-.071,0,-1.78] (y 0; 293..360 untouched). bell scale trackLinear x 0.95/0.874 = 1.08696 written
  out (273 1.639 ... 360 1.535; the task's 345-on 1.39/1.31/3.26/2.60/4.80/1.535 match). wreath
  place REPLACED by the task's full per-frame table 309..345 (every frame typed, y 0).
- **src/shots/s09.js**: bell scale non-zero keys x 1.087 (262 1.141 / 264 1.116 / 272 1.142; the 0
  windows stay 0).
- **src/main.js**: SINK_SHARE.bell 0.04 -> 0.03.
- **src/models/house.js REWRITTEN** to T76 PART 4 (W=.557, w(x)=x*W, y from snow): walls 1 x .85 x
  .66 gable to 1.055 #3e2220 w/ MOTTLES bump; gable prism; roof slabs ridge y1.135 eaves x.632
  y.668 with an 8-row oval-tile canvas (#5b3a34/#74503f on white); snow rolls ridge .052 / eaves
  .047 / front+back barge .057; gingerbread board #4a2822 .02-.108 below roof line w/ 6 scallops;
  icing lines; arched gable window .150x.165 y.705; sign #30040f .995x.205 y.508 + name .895
  #f3dfc0; icing .620/.398 + 10 lamps y.362; two windows .172x.205 x -.33/.335 y.205 (frame
  #b4a8ac + cross, pane #a88458 emissive #c89a58 x.62) + sill/cap; door .215x.345 #26120f + middle
  line + posts + porch gable + snow roll .0265 + wreath .052 + red bow + two steps; chimney .195x.20
  x -.305 to y1.17 brick #4e1e1a + 5 dark lines + snow cap .235x.085 + hollow + 4 drips; snow lumps
  at the foot. Lean .10 about the front foot z .22 built in (lean/upright/model groups like gift).
  **The raise .085 is NOT applied** (built base at y 0; fit via place/compare if the box reads off).
- **src/models/stocking.js cuff**: rounding .035->.040, curl bump -> mottleTexture bumpScale .15,
  CUFF #c6b6bc->#b3a3a2, fillT .012->.06, seams 22->30 stitches, WOOL #2e001a->#26001a. (curlCanvas
  now unused - harmless.)
- **src/shots/s13.js**: house track -> the task's 7 keys 455/457/459/460/461/462/463 (y 0) +
  `house: 0.93` in the scale block.
- **src/hillview.js**: house hz 20.49 -> 20.44.

## BUG to fix first (introduced by the house rewrite)

`still f456` shows a **black rectangle with single-pixel coloured fringes (magenta/cyan/red/blue/
yellow) in the sky, upper-right of the house** (~x395-555, y295-475 of 720x1280), plus a stray small
orange square at ~(590,365). The house itself renders correctly at centre. A probe of
objects.house child bboxes found NOTHING in that screen region, so it is not a house-child bbox
there - isolate by bisection: (1) temporarily `return g` early in makeHouse (empty) and re-render
f456 - if the box persists it is NOT the house; (2) else comment out the tag/withLabel, then the
lamps, then the roof tile texture, re-rendering each time. Suspects: a mesh added with a broken
material/texture, or the label halo. Fix before judging the done-when.

## Next step (T76 continued, in this order)

1. Fix the f456 black box (above).
2. **Fit the house raise/lean**: `compare f456 f454 f444` and stills; if the house box reads high/
   low, add an inner `model.position.y` (the task's .085 raise) or adjust s13 place y. Done-when
   boxes within 12 px at f444/f454/f459.
3. **Look at the four done-when sets at 3x** and fix the biggest differences, naming three each:
   bell f273/f282/f291/f345/f366, wreath f315/f321/f327, cuff f189/f200, house f444/f454/f459
   (`compare f273 f282 ...` sheets land in shots/compare/; stills f276 bell, f324 wreath, f456
   house, f189 cuff for the names/lighting).
4. **s16/s17**: do NOT scale the bell sz (the mapthings bell is independent - see decisions). Only
   if a compare shows the S16/S17 house/wreath/bell boxes off (house.js envelope changed) fit them.
5. Full check (~2 min, timeout 400, out/check-t76-*.log): nothing that passed at the s360 baseline
   (out/check-t76-base.log, 69/69) may fail. Watch the house/stocking/bell/wreath box gates and the
   alike/labels gates.

## Carry-forward gotchas (still apply)

- **s360: the map-things child reset in main.js (~1787) re-shows every direct child of every object
  from its init visibility; any new near/far variant pair must set userData.nearFar on both. The
  bell/wreath near+far inner groups already do.**
- **s360: RIBBON's bulge is real now (band stands .10 of its width proud, normals from the surface).
  Judge bows against the reference, not against old flat strips.**
- **s359: TURNED's normals include the rib gradient; a rib function must be defined at th - eps and
  per-rib indices wrap modulo n twice, or NaN normals -> black bloom tiles. A ribbed body needs 8
  sides per rib.**
- **s359: the beanie's alike is 7.5 on purpose (knit ribs); do not "fix" with albedo.**
- **s358: the snowman's world scale is internal (PART 1.08); BASE_SCALE is EMPTY. thingH uses
  Box3.setFromObject which IGNORES .visible - every thing's thingH is contaminated by its hidden
  map-child (bell's far variant now also enters thingH). Sink drop = (k-1)*thingH*s.**
- **s356: probes of F.objects[name] MUST filter .visible (walk the parent chain) AND skip Sprites.
  The hidden map model is a CHILD of every objects[name].**
- **s356: bauble parts in parts of R under a scaled group; beanie in parts of B; both leans (gift
  .09 about z .30, beanie .15 about z .33) are built into the models. track() (Hermite, clamped) for
  place arrays; trackLinear ONLY for scalars and INSIDE its key range.**
- **s355: SINK_SHARE.bauble .075, snowman .085, bell .03 (this session). The sink block at the end
  of applyShot enlarges by 1/(1-share) about the base and lowers by (k-1)*thingH*s.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30. Boot factors are PER MATERIAL.
  Cloth albedo (capybara.js setRGB) is the hue lever; do not re-inflate T74_BOOT_F without
  out/t74/measure.py.**
- **s352: trouser cut is a BODY-SPACE shader discard; updateTrouserCut runs after the rider is
  placed.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius (mapthings wreath, untouched by T76).
  paint() applies bg() itself - callbacks return DISPLAY 0-255.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; shadeFill runs at init AFTER makeCapybara; MeshBasicMaterial not
  filled. shadeFill ALSO cuts albedo of every new material unless noCut.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is a
  miss (cap 2).**
- **withLabel(group, mesh, unlit, lit): lit is a THREE.Color; the labels gate projects
  userData.label.mesh's vertices - keep the mesh tight round the letters.**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; t is SECONDS at FPS=30). THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>. Filter visible meshes
  yourself and skip Sprites.
- `still fN --samples N` (f-prefix REQUIRED; sheets/still/NNNN.jpg, 720x1280); `compare Sxx` /
  `compare fN fM --boxes` (sheets in shots/compare/, not in git); `object <name>`; `check`
  authoritative ~2 min, timeout 400, write out/check-*.log. Reference crops: reference/frames/NNN.jpg
  (three-digit zero pad).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.
- Gated box frames for T76 things: bell 264/272 (S09), 273/282/291/300/327/333 (S10 near),
  345/348/351/354/357/360 (S10 far), 534-546+ (S16); wreath 315/321/327 (S10), 426-463 (S12/S13),
  464-477 (S14), 534+ (S16); house 426-459 (S12/S13), 534+ (S16); stocking 186-240 (S07-S09).

## Residuals accepted, not tasks

- Beanie alike 7.5 (ribs), bauble f163 pattern, snowman box ~5% narrow, thingH contamination ~1 px,
  boot per-shot medians S06/S12 off, S07 186 stocking sweep, S09 far banner ~65 px low, S10 354
  raised arm, S11 361/366 sky top, gift bow loops flatter + card larger, house size (T76 replaces),
  map wreath band, T64 far grains, S15 band/plume, f540 post-tip, f354 rust hem, remake trees denser
  in S04, bell/wreath things clusters (pre-existing).