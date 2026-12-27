# Handoff

## Current state (session 356 end)

**T75 is [~] PARTIAL.** Done this session (two commits):
- The gift's "unexplained second child" is SOLVED and was never a bug: `makeMapThings` parents the
  S16/S17 map model under `objects[name]` (the 28.6 x 30.5 x 26.7 shell boxes and the nine
  spheres are `giftModel()` in src/models/mapthings.js) and hides it in every non-map shot via
  `userData.mapThing`. `Box3.setFromObject` ignores `.visible`, so the s355 probe saw it. Verified
  by eval at f54: children[1].visible === false, mapThing === true. The check tool walks meshes
  with visible filters everywhere, so no gate was ever affected. NO code change.
- src/models/bauble.js REWRITTEN to PART 3: R = .349 ball centred at y = R; an inner group `u`
  scaled by R holds cap/ring/name in parts of R above the centre (first version forgot the scale -
  the ball read 1.83 wide); ball map = canvas (v = .5 + lat/pi, u = .25 at +z) with the two green
  bands 31.7..14 and -23..-40.2 deg, gold edge lines .025, 20 motifs every 18 deg per band
  (snowflake .112 / dot .045 in turn, snowflake at front), 20 twigs above (.185/.115 at 42/40.5)
  and below (.11/.08 at -48.5), name-band flakes .17 at +/-74 and .10 at +96 (one side - invisible
  past the silhouette either way, logged in decisions); every motif stretched 1/cos(lat) via a
  context scale and drawn at the seam copies; cap TURNED open shell, 12 flutes 4.5 %, lower edge
  scalloped .095 (its open bottom hides inside the ball); ring torus .160/.0145 at 1.352
  rotation.y .2; name cylinder 1.012/.745/arc 1.94 at -.085 rotation.z = atan(.055/chord),
  withLabel "#ecc9a0", halo x (0.62,0.4,1); material roughness .50 clearcoat .10 noCut
  fillT .012 fillCol #4a2c34.
- src/models/beanie.js REWRITTEN to PART 4: B = .352; lean .15 about z .33 built in (lean ->
  upright -> part scaled B); brim TURNED CLOSED loop = the 10 given points + 3 invented inner-wall
  points (.78,.45 / .775,.10 / .80,-.02), 56 ribs .020 x chance(.5-1.4) per rib (kit ribDepths);
  crown TURNED open from y .60, radius .905(1-t^2.5)^.4545, 40 ribs .030 same way, open bottom
  hidden inside the brim; pompom half sizes .335/.30 at y 1.88 lumpy 3 %; knit bumpMap from
  kit.knitTexture (brim 24 ribs .012, crown 40 ribs .0132); name cylinder 1.028/.392/arc 2.42 at
  y .375, withLabel "#4a2218" lit setRGB(1.45,1.36,.92).
- ALL shot wiring landed: s03 place.gift = the 11-key measured track + scale.gift
  trackLinear([[50,.96],[51,.96],[54,.96],[55,1],[56,1],[57,1.08],[58,1.09],[60,1.145],[77,1.145]]);
  s04 place.snowman 16 keys + scale trackLinear([[78,.88],[96,.88],[98,.92],[100,.94],[102,.965],
  [108,1],[119,1]]); s06 place.bauble 17 keys + scale [[135,1],[153,1],[156,1.03],[157,1.05],
  [158,1.10],[159,1.13],[160,1.16],[169,1.16]]; s11 place.beanie 11 keys + scale [[361,1.12],
  [367,1.12],[369,1.06],[372,1],[392,1]]; scenery w gift .68 / snowman .80 in s04/s06/s07/s08 and
  in scenery.js SCENERY_W; main.js SINK_SHARE.bauble .075; BASE_SCALE = {} (the snowman's 1.3
  removed - the new model carries its world scale internally).
- Full check 69/69 PASS exit 0 (out/check-t75-s356.log; baseline out/check-t75-s356-base.log also
  69/69). By-shot place: S03 1.0, S04 1.1, S06 0.8, S11 0.3. rightside/sits/labels/sharp PASS.
  Versus baseline: bauble left the alike miss list (was 12.1); beanie ENTERED it at 6.7 vs the 6.5
  limit (worst at 392, crown shade: mine #70141e/#8e1332 vs original #5c182a/#6e1429 - too light
  and too red); things now reads "bauble: too little #577549 6% instead of 16%" (the green band
  cluster) where the baseline read "too little #83162e 11% instead of 25%" (crimson - fixed).
  alike miss count = 2 (bell 13.3 + beanie 6.7) = exactly the cap of 2: PASSES but zero margin.

## NOT DONE (the rest of T75)

The done-when's LOOK items: at f54, f60, f72, f96, f102, f114, f144, f163, f372, f384 the four
beside the original at 3x with boxes within 12 px, and nothing jumping between f51-60, f91-102,
f153-167, f363-372. No compare sheet or strip has been looked at yet this session.

## NEXT STEP (session 357) - finish T75 in this order

1. Beanie crown shade (the only line at its cap): try REMOVING `noCut` from crownMat in
   src/models/beanie.js - shadeFill then cuts the albedo and the shade side darkens toward the
   original's #5c182a; if alike still misses, darken the albedo instead (#3a031c -> ~#300216) or
   drop fillT. Re-run check; alike must end with bell only, or 2 misses with beanie under 6.5.
2. Bauble green band (things gate 6% vs 16%): look at `compare f144` (and f135) at 3x first. If
   the band renders outside the #577549 cluster (87,117,73 - a desaturated green), the albedo
   #10683c is too saturated/dark under this light: probe a rendered band pixel with eval at f144
   and move the albedo toward the cluster the way T05b did for the other reds/golds. Do NOT widen
   the bands (the task's latitudes are measured).
3. The done-when sheets: `node tools/film.mjs compare f54 f60 f72 f96 f102 f114 f144 f163 f372
   f384` (sheets in shots/compare/) and OPEN them with the read tool; name the three biggest
   differences per sheet, fix, compare again. `compare fN --zoom gift|snowman|bauble|beanie` for
   the close-ups (zoom names include the things; check `node tools/film.mjs` usage if not).
4. The between-frame strips: `strip f51 f60`, `strip f91 f102`, `strip f153 f167`,
   `strip f363 f372` (look at every frame: nothing jumps; the place tracks are Hermite through
   dense keys and the scale tracks trackLinear, so jumps would show as snaps at the keys).
5. Full check (~2 min, `node tools/film.mjs check > out/check-t75-s357.log 2>&1; tail -1 ...`,
   timeout 400) at the end; no line that passed at session 356's start (69/69) may fail. Then tick
   T75, rewrite handoff, commit, task_complete.

## Carry-forward gotchas (still apply)

- **s356: probes of F.objects[name] MUST filter `.visible` themselves (walk the parent chain) AND
  skip Sprites: Box3.setFromObject ignores .visible, and expandByObject recurses into children
  INCLUDING the label halo Sprite (it has geometry) - both gave garbage boxes in s355/s356. The
  hidden map model is a CHILD of every objects[name] by design (makeMapThings); the check tool
  walks visible meshes only.**
- **s356: bauble parts are in parts of R inside a group scaled by R; beanie parts in parts of B
  inside `part` scaled by B; both leans (gift .09 about z .30, beanie .15 about z .33) are built
  into the models. Track functions: track() (Hermite, clamped) for place arrays; trackLinear ONLY
  for scalars and INSIDE its key range - it returns 1 outside.**
- **s355: BASE_SCALE is now EMPTY; the snowman's world scale is internal (1 part = .8124).
  SINK_SHARE.bauble .075.**
- **s354: the cloth gate's boot median is a HUE-sensitive pooled median (index 76 of 152 dots). A
  per-material SCALAR factor cannot fix a hue error; the albedo (capybara.js shortUpMat/shaftMat
  setRGB) is the hue lever. Current calibrated state: albedo (0.011,0.020,0.040) + FLAT factors.
  Do NOT re-inflate T74_BOOT_F without re-running out/t74/measure.py.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30. Boot factors are PER MATERIAL.**
- **s354: the check's `alike` gate allows 2 misses of 8 things; the s356 state has exactly 2
  (bell+beanie) = PASS at the cap. The stocking fillCol #4c0022 is what keeps stocking off the
  miss list.**
- **s352: the trouser cut is a BODY-SPACE shader discard on pantsMat (uInvBody); updateTrouserCut
  runs from main.js after the rider is placed; bridgeLegs' 3rd arg is LEAN; the closing ball is
  lg.userData.ball scaled back in bridgeLegs.**
- **s351: white toe band strips use shortN/shortArc of SHORT_ROWS; the shaft group scales in y
  only; piping rings carry scale.set(1, 1.08, 1).**
- **s350: applyLight's else branch resets specularIntensity to .3 on the four cloth materials;
  applyRiderT73/T74 must stay AFTER applyLight+applyGlow; t73/t74/earT73 bases saved at init.**
- **s349: e2 = e1 x axis in updateNeckTube; neckMat #171948; shear group holds jacket/hem/collar/
  furn/arms; eyes renderOrder 2; noRecv honoured by init shadow loops.**
- **s347: T73 factors = per-material scalar on colour AND fill; Boot CLOTH points in check.json
  are noisy - verify boots by eye at 3x.**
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
  every new material unless noCut - the task's fillT/fillCol numbers assume it runs.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is
  a miss (cap 2).**
- **S12 forest wall CLOSED (s269); s262 shade calibration load-bearing.**
- **withLabel(group, mesh, unlit, lit): lit is a THREE.Color; gift passes
  new THREE.Color().setRGB(1.18,1.10,.84), beanie setRGB(1.45,1.36,.92); the labels gate projects
  userData.label.mesh's vertices - keep the mesh tight round the letters (beanie cylinder .392
  high for .25 capitals).**

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15; field AT solution for S12/S15/S01/S02 - do not re-run for their
  colour. solve-sky: ONLY=Sxx ROUNDS=n; S01 keys 0/9/21/31, S02 keys 32/49 are the T52 table;
  others frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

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
  bloom spike, gate-stand-in shadow, 2027 gate shadow, gift bow, house size, map wreath band, T64
  far grains, S15 band/plume residuals, f540 post-tip, f354 rust hem cap + dotted sleeve stripe,
  S07 f204 boots read bluer than the original's grey-blue at 1 frame, f531 S16 banner2027 6.3% off
  (baseline warning, unchanged), bell/wreath things clusters (pre-existing).