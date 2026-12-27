# Handoff

## Current state (session 359 end)

**T75 is [x] DONE.** Full check 69/69 exit 0 (out/check-t75-s359-final.log), nothing that passed
at the s357 baseline fails. What landed this session on top of the s358 snowman-size fix:

- **Scarf end re-pathed** (src/models/snowman.js endPath `[[.372,.232],[.340,.248],[.300,.268],
  [.245,.290],[.185,.300],[.140,.302]]`): the end now starts BELOW the name band (scarf y .383-.533,
  right edge ~.35) and "Qwen3.6" reads clear at f96, the end emerging from under the band's right
  edge like the original's. Boxes re-verified: f96 .98/x+4y+10, f102 .99/-1/+4, f114 1.02/+1/+5 -
  all within the 12 px done-when. Tassels (y .10-.15) and snowflake (y .288) untouched.
- **Buttons**: the original's f96 belly shows THREE dots (out/t75/belly96-orig.png looked at) -
  the task's three stand, no fourth added.
- **TURNED now shades its ribs** (src/models/kit.js): the normal tilts along the rib gradient
  (dS/du x dS/dth of r = R(u) f(th), which equals r times the plain normal at f = 1, so winding/
  `rightside` is untouched). Before this, ribs changed the silhouette but never the shading - the
  beanie crown/brim read smooth, the bauble cap flutes invisible. All ribbed users (beanie brim/
  crown, bauble cap, snowman body/hat rim/dome) improved; snowman f96 sheet re-looked, hat shows
  rib stripes now, boxes unchanged.
- **Two follow-on bugs fixed**: (1) beanie's ribDepths indexed ch[-1] -> NaN when the new finite
  difference probed th - eps at the seam (th < 0, floor -1); the NaN vertices put BLACK RECTANGLE
  bloom tiles over S11 (seen in still f372). Index now wrapped `((floor % n) + n) % n`. (2) pompom
  lumps .03/.02 -> .06/.04 so it reads fluffy like the original's.
- **Done-when sheets looked at**: beanie f372/f384 (three differences named - smooth crown, smooth
  brim, smooth pompom - all three fixed; the hat now reads knit at 3x; lit label x1.44 as clear),
  bauble f163 (cap flutes now shade; pattern renders ~6-8% lower/wider than the task's latitudes
  predict at the pass-by camera - accepted residual, see below), snowman f96/102/114 (scarf fix
  verified).
- **Strips f51-f60, f91-f102, f153-f167, f363-f372 looked at one by one**: entrance/pass/exit
  progressions and size growth continuous in the remake, nothing jumps.
- **Beanie alike gate went 6.7 -> 7.5** (limit 6.5; miss cap 2 kept with bell 13.3, line PASS).
  The rib valleys darken the lit crown; the original has contrast (bright lit crown, dark shade)
  that a scalar cannot restore: albedo raise to #4a0620/#62082a made the replica WORSE
  (f392 6.9 -> 8.3), rib depth .030 -> .022 made none (6.90 vs 6.91). Task numbers kept; the
  regression is the accepted price of the hat looking like knit. The replica's dominant term is
  the left box column (remake pale brim/snow strip vs the original's crimson - box-tightness
  artefact, not a hue problem).

## Next step

**T76** (the only model task left before the review tasks T72/T21/T47/T22): bell, wreath, the
stocking's cuff and the house up close, as measured. Read its PART lines in .ai/tasks.md and the
reference close-ups + frames f273/f282/f291/f200/f315/f321/f327/f345/f366/f444/f454/f459 FIRST.
It uses T75's kit (TURNED/RIBBON/knitTexture/mottleTexture). Remember the s359 TURNED change: any
rib function it passes must tolerate th slightly negative and wrap any per-rib chance index.

## Carry-forward gotchas (still apply)

- **s359: TURNED's normals include the rib gradient. A rib function must be defined at th - eps
  (the seam probes negative th) and any per-rib array index must wrap modulo n twice, or NaN
  normals -> black bloom tiles (this hit S11 once already).**
- **s359: the beanie's alike is 7.5 on purpose (knit ribs); do not "fix" it with albedo - tested,
  it makes it worse. The alike replica's left-column pale strip is a box artefact, ignore it.**
- **s358: the snowman's world scale is internal (PART 1.08 in snowman.js); BASE_SCALE is EMPTY.
  Any future rescale of the snowman must divide the s05/s09/s10 tracks with it. The gate's box for
  a thing clips world y<0 to 0 (snow line), so a sunk thing's box bottom sits at the snow line and
  only its top reacts to scale.**
- **s358: thingH (main.js init) uses Box3.setFromObject which IGNORES .visible - every thing's
  thingH is contaminated by its hidden map-child (snowman: 1.2354 vs visible 1.1955). The sink
  drop = (k-1)*thingH*s; a ~3% contamination reads as ~1 px. Do not "fix" it globally without
  re-checking gift/bauble/beanie boxes.**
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
  larger/more tilted + front ribbon band wider (s357 sheet), house size, map wreath band, T64
  far grains, S15 band/plume residuals, f540 post-tip, f354 rust hem cap + dotted sleeve stripe,
  S07 f204 boots read bluer than the original's grey-blue at 1 frame, f531 S16 banner2027 6.3% off
  (baseline warning, unchanged), bell/wreath things clusters (pre-existing), remake trees read
  denser/closer than the original's in S04 (pre-existing).