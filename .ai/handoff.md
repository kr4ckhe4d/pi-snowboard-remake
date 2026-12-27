# Handoff

## Current state (session 358 end)

**T75 is [~] PARTIAL.** The snowman size fail (the one hard fail of the s357 done-when sheets) is
FIXED and verified this session, on top of the s357 beanie/bauble hue work (d6a31a1/a22112f):

- src/models/snowman.js: PART 0.8124 -> **1.08** (the task's x1.33; comment explains). The model's
  absolute height becomes ~1.197 world units = the original's ~1.15-1.21 (measured from its boxes:
  f96 391 px @5.26 m, f114 262 px @9.08 m, focal 1969 px at fov 36). At PART 1.08 the visible model
  (1.1955 g-local top) BEATS the hidden map-child (1.2354 was the contaminated thingH... actually
  thingH now 1.2354 > visible 1.1955, so the map child STILL wins by 3% - ~1 px of extra sink;
  LEFT as-is, shared code untouched, residual accepted).
- Older fitted snowman tracks divided by 1.33 so their renders do NOT move (verified identical by
  probe): src/shots/s05.js scale .75 -> **.564**; src/shots/s09.js 1.2 -> **.902**; src/shots/s10.js
  .615/.692/.608 -> **.462/.520/.457**. Scenery S06/S07/S08 (w .80) self-compensate (rendered size
  = w_px x mpp, independent of natural width) - spot-check one frame if in doubt.
- VERIFIED: probe out/t75/snowprobe.js (replicates the gate's MEASURE walk + in-page scale sweep):
  f96 size .975 dx4 dy10 | f102 .992/-1/4 | f108 .992/0/3 | f114 1.022/1/5 - all within the 12 px
  done-when, size reads 1. `compare f96 f102 f114 --zoom snowman` (out/t75/cmp-snowman-after.log):
  0.8%/0.3%/0.4% off, sizes x.98/x.99/x1.02; sheet moments-snowman-1.jpg LOOKED AT: size, place,
  hat, scarf, arms, face all match the original now. probe2 (out/t75/probe2-*.log): S05 f126,
  S09 f258, S10 f309 boxes byte-identical before/after.
- The s357 handoff's "observed/track not constant" was WIDTH noise (our box ~5% narrow vs the
  original's, height ratio ~.77 everywhere is the reliable signal) - a CONSTANT internal factor
  fixes all four frames. The sits share stays ~6% (< SINK_SHARE .085), scale invariant.

## NOT DONE (the rest of T75)

1. **SCARF END OVER THE TEXT - diagnosed, fix NOT applied.** On the remake the hanging end of the
   scarf covers the right third of "Qwen3.6" (reads "Qwen? 6"); the original's text is fully clear
   and its end starts BELOW the text band, on his left (compare out/t75/scarf96.png vs
   out/t75/scarf96-orig.png). Cause: endPath top (.410,.222) with sweepBand's hardcoded x .16 puts
   the end's top INSIDE the label band (scarf y .458 +/- .075 = .383-.533) and in front of it in
   screen space (end centreline radius .2736 at 36 deg vs the label arc +/-50 deg; the ring's
   z-tilt .13 drops the band's right edge to ~.35). PLANNED EDIT (one line, snowman.js endPath):
   [[.372,.232],[.340,.248],[.300,.268],[.245,.290],[.185,.300],[.140,.302]] - keep x .16, width
   .184, thick .013, the 8 tassels (y .10-.15) and the snowflake (y .288) as they are; the end
   then emerges from under the band's right edge like the original's and clears the glyphs
   (centred ~.408-.508). Verify with `still f96 --samples 24` + a crop of the scarf, then the
   compare sheet. If the end still clips the "6", nudge its x from .16 to .20 (sweepBand's x
   constant AND the tassel/flake x offsets that read 0.16 + 0.862*o).
2. **Buttons count, unverified.** out/t75/belly96-orig.png vs belly96-rem.png were generated but
   NOT looked at: the original's f96 belly seems to show FOUR dark dots, the remake three (the task
   typed three at y .320/.219/.110). Look, then either accept (task numbers win) or add a fourth
   button just below the band (~y .345, in front of bodyRadius) if the original really has it.
3. The remaining done-when sheets: `compare f372 f384 --zoom beanie`, `compare f163 --zoom bauble`
   (f144 done in s357), open with the read tool, name the three biggest differences, fix, re-compare.
4. The between-frame strips, every frame looked at: `strip f51 f60`, `strip f91 f102`,
   `strip f153 f167`, `strip f363 f372`. Nothing may jump (place tracks Hermite through dense keys,
   scale tracks trackLinear - a snap would show AT the keys).
5. Full check (~2 min, `node tools/film.mjs check > out/check-t75-s358.log 2>&1; tail -1`,
   timeout 400). NO line that passed at the s357 baseline (69/69, out/check-t75-s357-base.log) may
   fail. alike must keep bell + beanie = 2 misses (cap) with beanie under 6.5 if possible (s357
   replica said 5.96 at f392); things <= 12 misses. The snowman PART change has NOT been through a
   full check - the size gate should IMPROVE (the three x0.74 boxes were below its x0.75 floor).
6. Then tick T75, rewrite this handoff, commit, task_complete.

## Carry-forward gotchas (still apply)

- **s358: the snowman's world scale is internal (PART 1.08 in snowman.js); BASE_SCALE is EMPTY.
  Any future rescale of the snowman must divide the s05/s09/s10 tracks with it. The gate's box for
  a thing clips world y<0 to 0 (snow line), so a sunk thing's box bottom sits at the snow line and
  only its top reacts to scale.**
- **s358: thingH (main.js init) uses Box3.setFromObject which IGNORES .visible - every thing's
  thingH is contaminated by its hidden map-child (snowman: 1.2354 vs visible 1.1955). The sink
  drop = (k-1)*thingH*s; a ~3% contamination reads as ~1 px. Do not "fix" it globally without
  re-checking gift/bauble/beanie boxes.**
- **s357: the alike gate can be replicated offline: out/t75/alike.py (24x24 masked grid, Lab shift
  distance R=2, 4x4 quadrant means) + out/t75/outline.json; usage `python3 out/t75/alike.py 392
  "[68,542,308,828]"`. It reads ~0.1-0.2 below the gate's number. Point samples of crown pixels LIE
  about the fill model; trust the replica's quadrant means.**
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

- **out/t75/snowprobe.js**: the snowman box probe (exact MEASURE-walk replica + in-page scale sweep
  emulating PART*m); `node tools/film.mjs eval "$(cat out/t75/snowprobe.js)"`. snowprobe2.js =
  S05/S09/S10/scenery frames. out/t75/alike.py + outline.json = the alike-gate replica.
- **out/t74/measure.py**: replays the cloth gate's dots()/pct(.5)/lab() on the 19 cloth frames;
  print per-frame boot dot classes, per-shot and pooled medians and pooled Lab distance (limit 13).
  Render the frames first with `still f21 f39 ... f510 --samples 4`. FAR faster than a full check.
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
- reference/keys.json is ONE huge line - never grep raw; use python json. shots/ and
  reference/frames/ NOT in git. The snowman has gated boxes ONLY at f96/102/108/114.

## Residuals accepted, not tasks

- Snowman box ~5% NARROW than the original's at every frame (arms/shape; the task's arm endpoints
  are typed - widening deviates from the spec for a non-gated aesthetic). thingH map-child
  contamination ~1 px extra sink. Boot per-shot medians S06 11.3 / S12 12.8 off target (hue/
  contamination a scalar cannot fix); S09/S15 boot dots partly snow/banner (noisy gate points).
  Pooled is 6.5, 3x reads right.
- S16/S17 map trees, wreath bows/leaf fringe, S09 far banner ~65 px low, S09 snowman stubbier, S07
  186 stocking sweep, S07 170 head x1.17, S02 rider shadow side, S05 head tilt, S06 pop, S10 354
  raised arm length, S10 348 goggle lens hides, S11 361/366 sky top, dark-band floor, cap scallops,
  bloom spike, gate-stand-in shadow, 2027 gate shadow, gift bow loops flatter + card slightly
  larger/more tilted + front ribbon band wider (s357 sheet), house size, map wreath band, T64
  far grains, S15 band/plume residuals, f540 post-tip, f354 rust hem cap + dotted sleeve stripe,
  S07 f204 boots read bluer than the original's grey-blue at 1 frame, f531 S16 banner2027 6.3% off
  (baseline warning, unchanged), bell/wreath things clusters (pre-existing).