# Handoff

## Current state (session 480 end) — T99s PARTIAL: wiring + band/ribbon fixes done, sheets + check left

T99s (the golden bell of scenes 9 and 10, made again from measured shapes and colours) is `[~]`.
What is DONE and verified this session (s480), on top of s479's belldata.js + painted near bell:

1. **main.js wiring (all five items of the s479 handoff):**
   - line ~30: `import { makeBell, makeBellHollow } from "./models/bell.js";` plus
     `import { BELLDATA } from "./models/belldata.js";`
   - after the lips block (~line 957): `const bellHollow = makeBellHollow(); scene.add(bellHollow);`
   - lips build (~line 950): `lp.userData.w0` = max radius of the ring about (cx, cz) (for the
     bell 0.515);
   - lips loop (~line 2310): for name === "bell" and mod.id S09/S10
     `lp.scale.multiplyScalar((0.36 * 0.874) / lp.userData.w0); lp.position.y -= 0.42 * 0.874 * g.scale.y;`
     then a new block AFTER the lips loop: `bellHollow.visible = (mod.id === "S09" || mod.id === "S10")
     && !bellFar && g.visible && !mod.map;` and when visible position (g.x, 0, g.z),
     rotation.y = BELLDATA.turn * PI/180, scale = g.scale x .874. It sits after the sink so the
     disc matches the bell as drawn (the s479 handoff said "right after the bellFar switch"; the
     switch is at ~line 1583 and only defines bellFar, which the block uses).
   - contact loop (~line 2330): the bell's slot `u.w = 0` in S09/S10 (same guard as hidden/map).
   - after `applyGlow(t)` (~line 2380): `objects.bell.userData.near.userData.glowU.value =
     labelSlots[GLOW_NAMES.indexOf("bell")].g;`
   - applyGlow (~line 1415): the over-drive is now `1 + (L.drive === undefined ? 1.4 : L.drive) * g`
     (per-label knob; only the bell sets it).
2. **bell.js fixes:**
   - THE BIG ONE: the ribbon band and the strip below were `CylinderGeometry` centred on the
     origin and never moved to their spans - the band sat at y ~0 inside the rim and was
     INVISIBLE at f285 (only the side tails showed). Fixed with `bandGeo.translate(0,
     (R.from_height + R.to_height) / 2, 0)` (0.2645) and `geo.translate(0, (S.heights[0] +
     S.heights[1]) / 2, 0)` (0.1875). The vertex-colour loop reads local v.y, so the translate
     is what makes the border-line weights (ft) correct too.
   - the name label is `quiet` (5th withLabel arg true: no halo sprite, no label point light -
     the sprite washed the whole band orange at f285) and `turn.userData.label.drive = 0.35`
     (the global 1.4 over-drive bloomed the glyphs into a wide orange wash; the original's glow
     is a tight halo). drive 0.0 was tried: the letters went duller and the band gap too dark;
     0.35 matches the reference at the 8x crop.
3. Verified this session: page loads with ZERO console errors (f285, f274); stills render;
   probe out/t99s-probe.js at f285: hollow visible, pos (-0.128, 0, -1.943), rotY 0.1012 (5.8 deg),
   scale 1.483 (= 1.697 x .874), renderOrder -0.5; bell group scale 1.697, y -0.041 (sink);
   glow 1; lips bell w0 0.515 shrunk to scale 1.038 and sunk to y -0.623 (hidden under the snow).
   f274 crop: ribbon cold dark crimson with pale pink letters, band at the right height/width.
   f285 crop: band present with warm cream letters and a tight glow; no pale strip between rim
   and hollow; loops joined to the knot.

## What is LEFT (exact next step), in order

1. **RE-RENDER the stills - the ones on disk are stale:** shots/still/0285.jpg was rendered with
   drive 0.0 and 0291/0299 predate quiet+drive (f291/f299 are lit frames); 0268/0274 are fine but
   re-render anyway for one consistent set: `node tools/film.mjs still f268 f274 f285 f291 f299
   f540 f620 --samples 48` (~40 s each frame pair, one call).
2. Crops with `python3 out/t99n-crop.py FRAME x0 y0 x1 y1` (ref above mine, 4x) and LOOK at them
   with the read tool: f268 (380-720, 520-790), f274 (0-430, 310-800), f285 (40-450, 330-790),
   f291 (80-460, 360-790), f299 (0-720, 200-900 to find it; the bell is mid-exit there).
   f540/f620: look at the full stills (map bell, small) - "looks right too".
   Done-when: outlines of bow/leaves/ribbon/body/rim within 10 px; brass bright left with the dark
   red reflection right (the reflection reads lighter/browner than the original - ACCEPTED
   residual, decisions s480, do not chase per-pixel); no pale strip between rim and hollow; no
   gap loops/knot; ribbon cold dark at f274, warm at f285/f291; map bells ok.
3. Full `node tools/film.mjs check > out/check-t99s-s480.log 2>&1; tail -1 out/check-t99s-s480.log`
   (timeout 240, foreground): baseline was 69/69 at the end of T99r - no line that passed at the
   start of the session may fail. Watch especially `labels` (the bell's letters at f291 now carry
   drive 0.35 and no halo), `things` (the bell's box colours changed with the band back) and
   `colour`/`black` (the hollow darkens the snow under the bell in S09/S10).
4. If all hold: tick T99s `[x]`, then T99t is the last task (check --final, render --samples 48
   --side, look at all 17 sheets, README + handoff, goal_complete).

## Element -> frame map (verified s476 against reference/keys.json + audio/make-music.mjs)

capybara f60 (front three-quarter) / f351 (spin back); snowboard f150 top face, f174 plain crimson
underside; gift f66 (lit 62-87); snowman f105 (lit 102-119); bauble f144 (lit 142-169); stocking f222
(lit 217-234, touch); bell f284 (lit 284-302, boxes 272/273/282/291); wreath f333 (lit 323-339);
beanie f384 (lit 378-426); house f456 (sign always lit; lit window 423-465, boxes 455/459);
banner2026 f24 (S01 0-31, boxes 21/31); banner2027 f510 (digits lit 508-525); goggles/headphone cyan
f450-463; landscape f118/f240; snow texture f150/f339; closing map: sharp 555-634, names read
560-618, trail lights rise f559-598, defocus disc 636-642, greeting f648-674; sound: accent at every
lit moment, rising run 18.62-19.94 s (f559-598), final chord 21.2 s (f636).

## Rubric scores (final s476, all >= 4)

- Capybara 4 - same face/hood/goggles/clay look from every side; kept below 5 by the dark crescent
  beside the muzzle at strong yaw and the milky goggle veil at some angles.
- Things 4 - every detail of the table, crisp texts; the bell is being rebuilt now (T99s).
- Snow and landscape 4; Light and colour 4; Motion and camera 4; Effects 4; Closing map and greeting 4;
  Sound 4 - as in the s476 notes.

## Carry-forward gotchas (still apply)

- **s480: the ribbon band/strip cylinders are built about their own middle - they MUST be
  translated to their span (translate before reading v.y in the vertex-colour loop); the bell's
  label is quiet + drive 0.35; the body's dark right-side reflection reads light in MY render
  because of the film's bloom/DoF bleed (vertex colours proven faithful by out/t99s-proj.js +
  out/t99s-ray2.js - the ray must filter .visible along the PARENT chain or it hits the hidden
  far bell and the snowflake Points).**
- **s479: belldata.js keys are camelCase (widerInX, rightFall, fromTop...); bell.js reads those.
  The bell's painted parts must stay unlit (MeshBasicMaterial / raw ShaderMaterial - shadefill never
  touches them); the hollow is a SCENE mesh (renderOrder -0.5, MultiplyBlending, premultipliedAlpha,
  transparent:false, depthTest:false) that follows the bell's place/turn/scale at height 0 every
  frame, NOT a child of the bell group.**
- **s478: T99s builds the bell from measured painted colours: run every table colour through
  `invert` (src/models/body2.js) and in as vertex colours - the bell must NOT pick up scene light.**
- **s477: this film's snow is BLUE-white - sunlit snow has b - r up to ~35, shade ~49. A "plain
  sunlit snow" patch mask must NOT demand r >= b; use lum > 100, sat < 60, b - r < 45, g - r < 25
  and a window fully masked in BOTH pictures (out/t99r-patches.json carries the ten windows).**
- **s477: furrows.js TABLE - new rows go at the END (w.seed = 4177 + wi*6151 is automatic);
  fractional frame anchors are fine; a row is drawn only while w.id === mod.id and fr[0] <= tf <=
  fr[last].**
- **s477: src/pose.js is GENERATED - row edits go in scripts/make-t49-data.mjs override tables;
  a new shot's rows must PREPEND/APPEND via a merge; verify with git diff.**
- **s477: scripts/make-plumesdata.mjs loads reference/liftoff.json into LIFT_PLUME BEFORE the
  `const j =` formatter; in-place row edits go in overlay blocks before `const j =`; new rows ALWAYS
  at the END.**
- **s477: the ground shader's T99r lift sits between `#include <opaque_fragment>` and the glints;
  do not move it.**
- **s475: stage("capybara") once showed a grey shell: a fresh makeCapybara() leaves the seat
  ellipsoid at unit scale; stage fit box counts HIDDEN leg tubes (setFromObject does not skip
  invisible, s429).**
- **s474: a 2x sheet's pixel x is frame x*2 + x0: map object positions into FRAME coordinates
  before calling an offset a miss.**
- **s473: the BG2 band group is PER SHOT (bgCache in src/background.js, window.__dbg.bgCache).**
- **s472: the s10 scenery tables are typed with the FILE's natural widths; BASE_SCALE is EMPTY;
  SINK_SHARE applies to the NAMED objects of S10 only.**
- **s470: the strip material is a RAW ShaderMaterial writing LINEAR colour with CustomBlending +
  transparent:false ON PURPOSE; no backticks / ${ } inside GLSL strings (s375).**
- **s468: the board mesh's material array is [paint, wall, under]; setBoardStyle returns early when
  the gates swap in the single ink material; the underside picture is a HALF-float DataTexture.**
- **s467: the flake point size is capped at 4.0 px in src/snow.js.**
- **s466: the opening pad grid winds INWARD; GLINT.S02 = 0 turns the ground's round glint dots off.**
- **s465: makePad's mapping keeps the `p > 0 ? m/p : 0` guard.**
- **s461: the T77b board-shade line reads the SHOWN board; makeBoard2 returns a GROUP whose mesh is
  in userData.mesh; the OLD slab is bw.userData.mesh (the strip ray uses the OLD slab).**
- **s459: the strip end fades live in thingShadeB.z/.w; the track strip's material follows
  ground.material.color AND .map in applyLight.**
- **s458: the laden turn lives in TWO places: build2 (`ly` field) and updateBackground.**
- **s456: a wrapped array literal WITHOUT the comma at the wrap parses as a MEMBER ACCESS -
  node --check PASSES and only a runtime probe shows it.**
- **s453: in applyShot the board's world matrix is only final AFTER the ground trick.**
- **s448: trackLinear returns 1 OUTSIDE its key range; a "hidden until frame N" state must be
  anchored with explicit 0 keys.**
- **s446: the film's con step zeroes post-aces channels below ~.0098; calibrate by measuring.**
- **s445: gl_FragDepth is UNUSABLE in this GL. window.__film.seek(t) takes SECONDS and IS ASYNC;
  tools/film.mjs eval --t fN is the frame form.**
- **s437: __dbg entries hang JSON.stringify; a cold Chrome can take > 120 s - give eval calls
  timeout 240.**
- **s434: padBand's section multiplies shortArc's px by hw and runs in reverse; tubeRings' `closed`
  flag wraps the section.**
- **s429: three r187's Box3.setFromObject/expandByObject does NOT skip invisible nodes.**
- **s426: stills are 4-digit shots/still/NNNN.jpg, reference frames 3-digit NNN.jpg.**
- **s422: paintMat's VSH reads aMul/aMask; ANY geometry under it must carry them or renders BLACK.**
- **s412: the new board hangs as board2s1/board2s2; the OLD slab is board.userData.mesh.**
- **s407: the 3x LANCZOS sheets LIE about small parts: probe pixels with PIL before rebuilding.**
- **s389: thingH measured; scale = H/thingH is exact.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string (far bell only).**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping.**
- **s375: GLSL in src/*.js AND any .mjs generator lives inside JS strings - a backtick anywhere in
  a shader or comment terminates the template and the page dies.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; traverse probes must filter .visible
  along the parent chain and skip Sprites; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; `compare`/`still` take f-PREFIXED
  frames; still writes shots/still/NNNN.jpg. Render is 720x1280 portrait.**
- **s365: `alike` cap is 2 misses; a 6 px shader feature is invisible in 360x640 JPEG sheets.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: MeshBasicMaterial and raw ShaderMaterials are never touched; materials already having
  emissive are SKIPPED.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot is a miss
  (cap 2); stay SKIPS things.**
- **The `trees`/`forest`/`skyline` gates as in earlier handoffs.**
- **tools/film.mjs eval takes ONE expression (wraps the argument in parens); window.__dbg carries
  scene/camera/THREE/renderer/film/bgCache; window.__film has seek/objects/rings; __fountain/
  __clouds/__furrows/__fx are debug handles. A Raycaster over the scene needs `rc.camera = camera`.
  The eval harness SEEKS to --t before running - probe with --t 0 when a specific shot is broken.**
- **reference/keys.json is ONE huge line - use python json.**
- **Chrome only through tools/film.mjs; never kill by name; leave nothing running between checks.**

## Residuals accepted, not tasks (condensed carry-forward)

- s480: the bell's dark red right-side reflection reads lighter/browner than the original's maroon
  band (bloom/DoF bleed of bright neighbours; vertex colours proven faithful - decisions s480);
  the ribbon's bright border lines are ~3 px and read faint at 1x; the holly leaves sit a few px
  higher and read a shade brighter than the original's.
- s478: at f142/f266-272 my boots read sole-print where the original shows strap/side; the
  scene6_flank ridge sits ~25-90 px right of the original's flank left edge.
- s477: at f15 the original has a bright sunlit mid-ground field where mine is flat lavender.
- s476/s475/s474: f388 ref right-band tree base ~12-14 px lower; f456 tree line 5-12 px high; S10
  objects DoF-blurred where mine are crisp; the original's S16 banner hold/jump not reproduced;
  f172-174 snowman sliver hidden; f178 gate behind the rider; far banner2026 cloth reads shorter at
  178-184; the things gate carries a 5th entry (trunk foot dark plum, line PASSes).
- s470/s469: underside rim highlight not reproduced; f60 deck ~+15 brighter; hat brim tan-cream;
  beanie tag dark maroon; f222 tail plume; prints crisper, pompom rounder.
- s467/s466/s465/s462/s460/s458/s457/s455/s454/s452/s451/s450/s449/s447/s446/s445/s444/s442/s440/
  s439/s438/s436/s435/s434/s432/s431/s430/s429/s428/s427/s426/s424/s423/s421: as in the s476 and
  earlier handoffs (needle tones, pad quilts, sole bars, churn fluff, laden green, wreath needles,
  shade bands, banner hold, wash magnitudes, etc.).
- PRE-EXISTING: the rider reads ~1.1-1.18x large at the S01/S02 keys; f42 jacket ~8 px right;
  banner2026 at f0 ~35 px high; S12 393-397 rider larger; S10 by-shot place 3.6%; S15 517/523 the
  rider out of picture in BOTH films.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white;
do not "fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **s480: out/t99s-probe.js (hollow/lips/glow state), out/t99s-proj.js (vertex -> screen probe),
  out/t99s-ray2.js (parent-chain-visible raycast), out/t99s-bandleft-285.jpg +
  out/t99s-band-285.jpg (6x/8x band crops recipe in the command history).**
- **s479: out/t99s-nan*.js (NaN probes), out/t99s-cush.js (cushion math replica), out/bell-pretty.json.**
- **s478: out/t99r-overlay.py (red = reference only, cyan = mine only, grey = match),
  out/t99n-crop.py (FRAME x0 y0 x1 y1, 4x, original above mine), out/t99r-patches.json.**
- **s476: out/render-s476.log, out/check-t22-final.log (71/71).**
- **Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t 2.8` (seek is ASYNC and takes
  SECONDS; --t takes SECONDS or fN; timeout 240). `still fN --samples N` (several frames in ONE
  call), `compare Sxx`, `strip`, `object <name>`, `check` ~90 s, `check --final` needs
  out/remake.mp4, timeout 300, write out/check-*.log. `render --samples 48 --side` ~160 s.**