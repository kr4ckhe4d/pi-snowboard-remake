# Handoff

## Current state (session 481 end) — T99s DONE; only T99t (the last task) remains

T99s (the golden bell of scenes 9 and 10) is `[x]`. What s481 did on top of s480:

1. **The sits regression fixed.** s480 sank the bell's snow ring 0.62 below the snow in S09/S10
   (reading `snow_ring_in_scenes_9_and_10`'s height .42 as a sink); the `sits` gate reads the ring's
   crest and requires it >= 0.012 x the bell's scale for its close frames (272/273/282/291/300), so
   sits failed 5 of 40 at session start. Fix in the lips loop (src/main.js ~line 2320): the ring
   keeps s480's shrink to width .36 but is sunk only until its crest stands 0.03 above the snow
   (`lp.position.y -= Math.max(0, lp.userData.crest * lp.scale.y - 0.03)`; `crest` = max geometry y,
   stored in `lp.userData.crest` at build next to `w0`). The front half of the lip is darkened away
   by the hollow's multiply (transparent, depthTest off, drawn after the opaque ring) and the sides
   read as the soft snow edge the original has at the rim. Probe at f285: crest 0.03 vs need 0.0204,
   off 0.041 vs 0.255.
2. **All seven done-when pairs re-rendered and looked at** (`still f268 f274 f285 f291 f299 f540
   f620 --samples 48`, then `python3 out/t99n-crop.py FRAME x0 y0 x1 y1`, original above mine, read
   with the read tool): outlines of bow/ribbon/body/rim within a few px at f268/274/285/291; brass
   bright left with the dark red reflection right (accepted residual); ribbon cold dark crimson with
   pale letters at f274, warm cream letters with a tight glow at f285/f291; no pale strip between
   rim and hollow, no gap loops/knot; the thin ring lip shows NO white collar. f299: the bell
   mid-exit is the right model but sits ~45 px right and ~1.1-1.2x big of the original's - the whole
   S10 set reads slightly closer at that transition (trees and snowman too), place gate passes S10
   at 1.6% and T12 accepted the f300 bell box as clipped/biased: track-depth residual, logged.
   f540/f620: the map bells (no hollow, no ring on the map) look right.
3. **Full check 69/69 exit 0** (out/check-t99s-s481.log): the one line that failed at session start
   (sits) passes, every other line identical to session start (colour 4.4/11.4, labels weakest
   x0.71, things 4 wrong, place p50 0.4/p90 1.3, size 99%).

## What is LEFT (exact next step), in order — T99t, the last task

1. `node tools/film.mjs render --samples 48 --side` (timeout 600, ~160 s): out/remake.mp4 +
   out/side-by-side.mp4 from this session's code.
2. `node tools/film.mjs check --final > out/check-final-s482.log 2>&1; tail -1 ...` (timeout 300):
   all 71 lines, exit 0.
3. Look at the sheets of all 17 shots with the read tool (`compare S01` ... `S17`; also `strip` if a
   shot looks off); repair ONLY what is broken - nothing new. The known accepted residuals (below)
   are not misses.
4. README.md and .ai/handoff.md say how it stands now; tick T99t `[x]`; commit; call goal_complete
   with the evidence (check --final exit 0, fps, sheets looked at).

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
- Things 4 - every detail of the table, crisp texts; the bell was rebuilt in T99s (s479-s481).
- Snow and landscape 4; Light and colour 4; Motion and camera 4; Effects 4; Closing map and greeting 4;
  Sound 4 - as in the s476 notes.

## Carry-forward gotchas (still apply)

- **s481: the sits gate reads the bell ring's CREST (needs >= 0.012 x the bell's scale above y 0 in
  S09/S10) - never sink lips.bell below that; the hollow's multiply (transparent, depthTest off)
  darkens whatever the ring lip puts in the front half, which is what makes the thin lip invisible
  there.**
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

- s481: f268 - the bell's hollow reads wider/darker/flatter than the original's soft shadow (the
  table's rim factors .08-.12 are followed) and my holly leaves sit ~20 px lower/shorter at that
  angle (at f274/285/291 within ~10 px - the readings disagree, leaf placement not chased); f299 -
  my bell ~45 px right and ~1.1-1.2x big mid-exit (S10 set reads slightly closer at the transition,
  place passes 1.6%, T12 accepted f300 biased); f540/f620 - map bells tan-gold vs lighter brass.
- s480: the bell's dark red right-side reflection reads lighter/browner than the original's maroon
  band (bloom/DoF bleed; vertex colours proven faithful - decisions s480); the ribbon's bright
  border lines are ~3 px and read faint at 1x; the holly leaves sit a few px higher and read a shade
  brighter than the original's (at f274-291).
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

- **s481: out/check-t99s-s481.log (69/69), out/check-t99s-s481-start.log (sits failed at start),
  out/t99n-crop-285-40-330.jpg etc. (the seven pairs), out/s481-map-540.jpg / -620.jpg,
  out/s481-mine-285-foot.jpg / out/s481-ref-285-foot.jpg (foot crops), out/t99n-crop-299-2x.jpg.**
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