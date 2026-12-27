# Handoff

## Current state (session 355 end)

**T75 is [~] PARTIAL.** Done this session (one commit): `src/models/kit.js` NEW (PART 0 helpers:
TURNED = centripetal curve through (r,y) outline, 72 sides, shared seam normals, rib factor,
edge scallop, self signed-volume flip so closed shells wind outside; RIBBON = width along
(0,-sin tilt,cos tilt) square to the path, bulge .10 w, 3 lengthwise folds near the knot gone
after 1/3, loop share .38+.62 sin(pi t)^.55, tail .42->full at 2/3 + notch .55 w in last fifth,
DoubleSide film; knitTexture(seed,ribs) = KNIT bump picture; mottleTexture(seed,spots) = MOTTLES).
`src/models/gift.js` REWRITTEN to the task's numbers (box .66x.455x.60 mid y .2075, pillow lid
.712x.116x.652 mid y .492, whole x .955, lean .09 about z .30 built into the model, 17 flake
decals .0015 proud at the given shares, ribbon bands .094 .003 proud on 4 sides + crossing on the
lid, bow = 2 RIBBON loops .098 tilt .60 + 2 RIBBON tails .105 tilt 1.15 + knotted ball, card
.498x.237x.010 at (.0075 .344 .340) roll .1468 lean -.05 with border+hole texture, name .172
#5e0634 lit setRGB(1.18,1.10,.84), cord tube r .0036). `src/models/snowman.js` REWRITTEN (parts
x .8124 raised .0929 parts, fig turned -.19 about y; one TURNED body uneven 1 %, head ellipsoid
.197/.170/.190 at .636; hat group y .635 rot.x -.47 rot.z +.21: TURNED rim 44 ribs 1 %, dome
from the (1-((y-.085)/.222)^2.15)^.49 formula 40 ribs .8 %, two wavy snow stripes, lumpy pompom;
scarf group y .458 rot.x +.10 rot.z -.13: closed TURNED ring (9 given points + 3 invented inner
wall points .10/.09/.115 so the shell closes), name cylinder r .2555 h .150 arc 1.74; hanging end
= sweepBand rectangle .184x.013 (local helper in snowman.js) + 8 tassels + pink flake decal; coal
eyes/mouth/buttons on the head/body surfaces, carrot cone, 8 twig segments). Page seeks clean at
f51/f60/f96/f114 with NO exceptions.

**NOT DONE (the whole rest of T75):** bauble.js and beanie.js are still the OLD models (exports
untouched, they still load); NO shot wiring at all (s03/s04/s06/s11 place+scale tables, scenery w
gift .68 / snowman .80 in s04/s06/s07/s08/s11, main.js SINK_SHARE.bauble .08->.075 and
BASE_SCALE.snowman 1.3 REMOVED - with the new snowman's internal .8124 the 1.3 would double-scale
it; the task's "1 part = .8124 units" is world scale); no compare sheets looked at; no check run.

## THE OPEN BUG - identify it before anything else

`F.objects.gift` (my new makeGift) has TWO children: [0] = the lean chain (correct), [1] = an
unexplained Group(11) whose children are Group(7) + NINE white SphereGeometry(1,14,10)/(1,10,8)
meshes at LOCAL y 33..44 + Group(3); Group(7) holds white ~30-unit shell boxes (walls .8 thick,
BoxGeometry(28.6,30.5,26.7,segs 1,4,1) etc). Parentage verified by uuid (`c1.parent === g` true,
chain Mesh->Group(7)->Group(11)->GIFT->SCENE). Box3.setFromObject(gift) is therefore ~40 units and
every place/size/alike measurement of the gift is garbage until this is gone. It is NOT in gift.js
(only one SphereGeometry there, the knot). Suspects not yet checked: who else parents to
objects.gift at init or first seek (the lips/rings block, contact spots, mapshadow stand-ins,
background/s0102bg groups, mapthings); and whether the OLD code shows the same (run the probe
under `git stash` first - if pre-existing it is a probe artefact of __film.objects, not my bug).
Probe recipe used: eval seek(2.0), then
`F.objects.gift.children.map(c=>[c.type,c.children.length])` and the uuid chain; also
`o.geometry.parameters` + `o.position` per child. Local y 40 with world scale 1.04 means the
parent chain does NOT shrink it - so look for a group ADDED to the gift, not a scale.

## NEXT STEP (session 356) - finish T75 in this order

1. Kill the gift's second child (see above).
2. PART 3 bauble.js + PART 4 beanie.js from tasks.md (numbers all there; notes: ball r R=.349
   centred at y=R so its bottom sits on the snow, cap/name/ring y's are parts of R above the
   CENTRE; cap 12 flutes 4.5 % + lower edge scalloped .095; ring torus .160/tube .0145 at 1.352
   turned .2; bands 14..31.7 deg and -23..-40.2 deg with gold edge lines .025, 20 motifs every 18
   deg alternating snowflake .112/dot .045, snowflake exactly in front (sphere u .25 = +z), twigs
   above/below, name-band flakes .17 at +/-74 deg and .10 at 96 deg, all motifs wider by
   1/cos(lat); material roughness .50 clearcoat .10 fillT .012 fillCol #4a2c34 noCut; beanie B =
   .352: brim TURNED 56 ribs .020 x chance(.5-1.4) per rib, crown from y .60 h 1.10 radius
   .905(1-t^2.5)^.4545 40 ribs .030, pompom halves .335/.30 at y 1.88 lumpy 3 %, name cylinder
   r 1.028 h .392 arc 2.42 at y .375 TIGHT round the letters (capitals .25) - the labels gate
   projects userData.label.mesh and dark cloth inside the box reads as lettering; lean .15 about
   the front edge z .33 built into the model like the gift's).
3. Wire: s03 place.gift = track through [51 .20 -3.85 | 52 .09 -3.96 | 53 -.01 -4.07 | 54 -.122
   -4.23 | 55 -.35 -5.06 | 56 -.35 -5.20 | 57 -.437 -5.71 | 58 -.45 -5.80 | 59 -.445 -5.86 | 60
   -.447 -5.90 | 77 -.455 -5.91] + scale trackLinear([[50,.96],[51,.96],[54,.96],[55,1],[56,1],
   [57,1.08],[58,1.09],[60,1.145],[77,1.145]]); s04 snowman place + scale [[78,.88],[96,.88],
   [98,.92],[100,.94],[102,.965],[108,1],[119,1]]; s06 bauble place + scale [[135,1],[153,1],
   [156,1.03],[157,1.05],[158,1.10],[159,1.13],[160,1.16],[169,1.16]]; s11 beanie place + scale
   [[361,1.12],[367,1.12],[369,1.06],[372,1],[392,1]] (full x z tables in tasks.md PART 1-4).
   track() (Hermite, clamped) for place; trackLinear ONLY for scalars and INSIDE its key range -
   it returns 1 outside. scenery w: gift .68, snowman .80 (and scenery.js SCENERY_W defaults).
4. Probe the four boxes against keys.json at f54/60/96/144/372, then `compare` sheets at the
   done-when frames at 3x and LOOK at them; fix shapes/poses; then full check (~2 min, log to
   out/check-t75-s356.log).

## Carry-forward gotchas (still apply)

- **s355: the gift's second child bug above blocks every gift measurement. Do the probe before
  tuning anything on the gift.**
- **s355: BASE_SCALE.snowman 1.3 MUST go when the new snowman lands (internal .8124 = world scale
  per part); SINK_SHARE.bauble .075. trackLinear returns 1 outside its key range - never use it
  for place tracks (arrays) or outside-range scalars.**
- **s354: the cloth gate's boot median is a HUE-sensitive pooled median (index 76 of 152 dots). A
  per-material SCALAR factor cannot fix a hue error; the albedo (capybara.js shortUpMat/shaftMat
  setRGB) is the hue lever. Current calibrated state: albedo (0.011,0.020,0.040) + FLAT factors.
  Do NOT re-inflate T74_BOOT_F without re-running out/t74/measure.py.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30. Boot factors are PER MATERIAL.**
- **s354: the check's `alike` gate allows 2 misses of 8 things; the s354 state has exactly 2
  (bauble+bell) = PASS. The stocking fillCol #4c0022 is what keeps stocking off the miss list.**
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
  new THREE.Color().setRGB(1.18,1.10,.84); the labels gate projects userData.label.mesh's vertices
  - keep the mesh tight round the letters.**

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
- `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]` or
  `compare f60 f204 ... --zoom rider` (sheets land in shots/compare/, not in git);
  `compare f60 f66 --boxes`; `strip Sxx`; `object <name>`; `check` authoritative ~2 min, timeout
  240-400, write out/check-*.log.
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
  S07 f204 boots read bluer than the original's grey-blue at 1 frame.