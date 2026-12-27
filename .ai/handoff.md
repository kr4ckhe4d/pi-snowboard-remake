# Handoff

## Current state (session 357 end)

**T75 is [~] PARTIAL.** Committed this session (d6a31a1, on top of the outside-loop 3004ae9 which
only edits T76's spec lines):
- src/models/beanie.js: crownMat `noCut` REMOVED and fillCol "#580026" -> "#580030" (albedo stays
  #3a031c, fillT .015). Verified with a Python replica of the `alike` gate (NEW tool:
  out/t75/alike.py + out/t75/outline.json; usage `python3 out/t75/alike.py 392 "[68,542,308,828]"`
  = frame + the remake's own 2D box, from the eval recipe in s356 handoff): d at f392 6.55 (noCut
  off, old fillCol) -> 6.05 (#58002c) -> 5.96 (#580030, kept). The gate said 6.7 before; the two
  worst quadrants at f392 are the crown's lit left edge (#902242 vs original #a6113f - our R 22
  low, G 18 high; NOT fixable by material: it is mask/box-edge contamination, our box is 25 px
  narrower) and the shade (#691020 vs #5c182a). Cycle log: fillCol #58003a + albedo G=0 made it
  WORSE (d 8.66) - the fill's blue dominates the shade; do not repeat.
- src/models/bauble.js: band fillStyle "#10683c" -> "#255b44" (measured: the task's albedo renders
  the band (56,133,59) - too saturated for the gate's #577549 cluster (87,117,73); #255b44 renders
  (72,117,70) at f144 vs original (77,117,68)). Tried #2d5544 (worse: G over-dropped, shareInC
  4.8 -> 4.0) and reverted. The band's PIXEL COUNT is still ~half the original's (tight green share
  10-13% vs 18-20%) and the gate's pooled share was 6% vs 16% at baseline; whether #255b44 lifts
  the share over the .5x flag is UNVERIFIED (no full check since the edit). Band latitudes are the
  task's measured ones - do NOT widen.
- DONE-WHEN sheets looked at so far: gift f54/f60/f72 (moments-gift-1.jpg): reads like the original
  (paper, flakes, ribbon, card, lid, snow ring all there; boxes 0.2-0.7% off, <= 5 px). Residuals
  accepted: bow loops flatter than the original's plump ones, card a touch larger/more tilted,
  front ribbon band wider. Snowman f96/f102/f114 (moments-snowman-1.jpg): NOT ok - see below.
  Bauble f135/f144 zoom looked at (shape/colour/name all right). Beanie f392 box 0.2% off.

## NOT DONE (the rest of T75)

1. **SNOWMAN TOO SMALL - the one hard fail of the done-when sheets.** compare f96 f102 f114
   --zoom snowman (out/t75/cmp-snowman.log): snowman box y+56 px size x0.74 (f96), y+41 x0.75
   (f102), y+36 x0.77 (f114) - boxes must be within 12 px and the size must read 1. Facts for the
   fix: src/models/snowman.js has PART = 0.8124 (part.scale.setScalar(PART), position.y =
   .0929*PART); s04 scale track trackLinear [[78,.88],[96,.88],[98,.92],[100,.94],[102,.965],
   [108,1],[119,1]]; observed/track = .841/.777/.77 - NOT constant, so BOTH the internal scale and
   the track are off: solve a constant internal factor m (PART * m) AND per-frame track corrections
   so every S04 frame 90-119 reads size ~1 and y within 12 px (scaling about the base lifts the box
   centre by (m-1)*H/2, which is what eats the y offset). The map snowman is a DIFFERENT model
   (src/models/mapthings.js) - untouched. scenery w snowman .80 in s04/s06/s07/s08 is the thing's
   own width, independent. Watch the sits gate (SINK_SHARE.snowman .085, share under snow is scale
   invariant) and re-run compare f96 f102 f114 + strip S04 after.
2. The remaining done-when sheets: `compare f372 f384 --zoom beanie`, `compare f163 --zoom bauble`
   (f144 done), open them with the read tool, name the three biggest differences, fix, re-compare.
3. The between-frame strips, every frame looked at: `strip f51 f60`, `strip f91 f102`,
   `strip f153 f167`, `strip f363 f372`. Nothing may jump (place tracks are Hermite through dense
   keys, scale tracks trackLinear - a snap would show AT the keys).
4. Full check (~2 min, `node tools/film.mjs check > out/check-t75-s357.log 2>&1; tail -1`,
   timeout 400). NO line that passed at the s357 baseline (69/69, out/check-t75-s357-base.log) may
   fail. The beanie/bauble edits have NOT been through a full check yet - alike must keep bell +
   beanie = 2 misses (cap) with beanie under 6.5 if possible, things must keep <= 12 misses.
5. Then tick T75, rewrite this handoff, commit, task_complete.

## Carry-forward gotchas (still apply)

- **s357: the alike gate can be replicated offline: out/t75/alike.py (24x24 masked grid, Lab shift
  distance R=2, 4x4 quadrant means) + out/t75/outline.json; the remake's own 2D box comes from the
  eval recipe below (project visible meshes, y<0 -> 0 for things). It reads ~0.1-0.2 below the
  gate's number. Point samples of crown pixels LIE about the fill model (ACES + grading + mask
  edges); trust the replica's quadrant means.**
- **s356: probes of F.objects[name] MUST filter `.visible` themselves (walk the parent chain) AND
  skip Sprites: Box3.setFromObject ignores .visible, and expandByObject recurses into children
  INCLUDING the label halo Sprite. The hidden map model is a CHILD of every objects[name] by design
  (makeMapThings); the check tool walks visible meshes only.**
- **s356: bauble parts are in parts of R inside a group scaled by R; beanie parts in parts of B
  inside `part` scaled by B; both leans (gift .09 about z .30, beanie .15 about z .33) are built
  into the models. Track functions: track() (Hermite, clamped) for place arrays; trackLinear ONLY
  for scalars and INSIDE its key range - it returns 1 outside.**
- **s355: BASE_SCALE is now EMPTY; the snowman's world scale is internal (PART .8124 - see the
  snowman fail above). SINK_SHARE.bauble .075.**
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
  SEEN triples backgraded through bg(); paint() applies bg() itself.**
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

- **out/t75/alike.py**: the alike-gate replica (see gotchas). out/t75/outline.json holds the
  beanie/bauble polygons extracted from tools/film.mjs.
- **out/t74/measure.py**: replays the cloth gate's dots()/pct(.5)/lab() on the 19 cloth frames;
  print per-frame boot dot classes, per-shot and pooled medians and pooled Lab distance (limit 13).
  Render the frames first with `still f21 f39 ... f510 --samples 4`. FAR faster than a full check.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; t is SECONDS at FPS=30). THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>; window.__rig.rider.
  Filter visible meshes yourself and skip Sprites (see gotchas).
- `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]` or
  `compare f60 f66 --boxes` (sheets land in shots/compare/, not in git);
  `compare fN fM --zoom <thing>`; `strip Sxx` or `strip f51 f60`; `object <name>`;
  `check` authoritative ~2 min, timeout 400, write out/check-*.log.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - never grep raw; use python json. shots/ and
  reference/frames/ NOT in git.

## Residuals accepted, not tasks

- Boot per-shot medians S06 11.3 / S12 12.8 off target (hue/contamination a scalar cannot fix);
  S09/S15 boot dots partly snow/banner (noisy gate points). Pooled is 6.5, 3x reads right.
- S16/S17 map trees, wreath bows/leaf fringe, S09 far banner ~65 px low, S09 snowman stubbier, S07
  186 stocking sweep, S07 170 head x1.17, S02 rider shadow side, S05 head tilt, S06 pop, S10 354
  raised arm length, S10 348 goggle lens hides, S11 361/366 sky top, dark-band floor, cap scallops,
  bloom spike, gate-stand-in shadow, 2027 gate shadow, gift bow loops flatter + card slightly
  larger/more tilted + front ribbon band wider (s357 sheet), house size, map wreath band, T64
  far grains, S15 band/plume residuals, f540 post-tip, f354 rust hem cap + dotted sleeve stripe,
  S07 f204 boots read bluer than the original's grey-blue at 1 frame, f531 S16 banner2027 6.3% off
  (baseline warning, unchanged), bell/wreath things clusters (pre-existing).