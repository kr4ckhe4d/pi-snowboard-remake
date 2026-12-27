# Handoff

## Current state (session 482 end) — T99u DONE; only T99t (the last task) remains

T99u (the bell's seven small corrections) is `[x]`. What s482 did:

1. **All seven points typed as the task words them** (src/models/bell.js + the lips loop in
   src/main.js ~line 2333):
   - rim + the five raised rings: tori turned flat by their GEOMETRY (`rotateX(PI/2)`) before
     painting, so angle and upper side are no longer mixed up (the white broken lines); upper side
     where the normal y > -.15; rim right-fall and underside multiply the TABLE colour; nothing
     above 250 into invert (`IC250`).
   - ribbon band: rows of points at 0, .040, .046, .090, .098, .3, .888, .896, .950, .958, 1 (the
     cylinder's even rings are moved onto them before the span translate); outside colour only
     above .043 / below .953, line colours in the two lines, table "middle" between - the two light
     border lines now show.
   - tail cushions' middle lines end at x .335, height .280 - the notch shows at both ends.
   - name: height .174 (not a start height), middle at .2645; full glow again (halo, factor 1.4,
     no drive, quiet off).
   - hollow rebuilt: 192 steps round, 12 rings of points, innermost .12; outer edge
     .355 + .45 c^1.3 + (.008 + .06 c) x wave, c = max(0, cos angle), wave = .5 sin 9th + .3 sin
     21st + .2 sin 37th (phases zero); factor smoothstep (.117,.082,.078)@t.1 -> (.175,.138,.138)
     @t.7 laid over with a smoothstep to 1 between t .6 and t 1 - soft ragged shadow, not a plate.
   - snow ring (lips.bell) in S09/S10: .36 wide and .42 high at its OLD place, NO sinking (s481's
     sink removed - it left the white strip between rim and hollow).
2. **All five done-when pairs re-rendered at 48 samples and looked at** (`still f268 f274 f285 f291
   f299 --samples 48`, `python3 out/t99n-crop.py FRAME x0 y0 x1 y1`, plus 8x tail crops
   `out/t99u-tail-*.jpg`): rings fine even lines with no white or black dots; two light lines along
   the ribbon at every frame; notch in both tail ends; name cold at f268/274, glowing warm with its
   halo at f285/291/299; soft ragged hollow no wider than the rim at the sides; no white strip under
   the rim at f274/285/291.
3. **Full check 69/69 exit 0** (out/check-t99u-s482.log): diff vs the s481 baseline is noise only -
   sits 66/66 (ring crest 0.031 vs the gate's 0.0204 need at f285), S10 colour 3.6 -> 3.5, S09
   structure +0.01, player 8.7 -> 8.6 s; things 4, labels weakest x0.71, place p50 0.4/p90 1.3,
   size 99%, colour 4.4/11.4 all unchanged.

## What is LEFT (exact next step), in order — T99t, the last task

NOTE: out/remake.mp4 and out/side-by-side.mp4 on disk were rendered at the START of s482 from the
PRE-T99u code (the user held the final render until the bell fix landed). They are STALE - T99t
must re-render before anything else.

1. `node tools/film.mjs render --samples 48 --side` (timeout 600, ~160 s): out/remake.mp4 +
   out/side-by-side.mp4 from the final code.
2. `node tools/film.mjs check --final > out/check-final-s483.log 2>&1; tail -1 ...` (timeout 300):
   all 71 lines, exit 0.
3. Look at the sheets of all 17 shots with the read tool (`compare S01` ... `S17`; also `strip` if
   a shot looks off); repair ONLY what is broken - nothing new. The known accepted residuals (below)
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
- Things 4 - every detail of the table, crisp texts; the bell was rebuilt in T99s and corrected in
  T99s->T99u (rings, ribbon rows, notch, glow, hollow, ring).
- Snow and landscape 4; Light and colour 4; Motion and camera 4; Effects 4; Closing map and greeting 4;
  Sound 4 - as in the s476 notes.

## Carry-forward gotchas (still apply)

- **s482: the bell's snow ring in S09/S10 is .36 wide and .42 high AT ITS OLD PLACE - never sink it
  again (s481's sink left a white strip); its crest clears the sits gate (0.012 x scale) through
  the .42 height scale alone. The ribbon band's rows are the ten non-uniform heights (ROWS in
  bell.js) - a regenerated band must move the cylinder's even rings onto them BEFORE the span
  translate; the tail middle lines end at .335/.280; the name's middle is .2645 and it glows with
  the default factor 1.4 + halo (no drive, no quiet); the hollow is 192 x 12 with the ragged edge
  and the smoothstep factor; nothing above 250 goes into invert.**
- **s480: the ribbon band/strip cylinders are built about their own middle - they MUST be
  translated to their span (translate before reading v.y in the vertex-colour loop); the bell's
  body's dark right-side reflection reads light in MY render because of the film's bloom/DoF bleed
  (vertex colours proven faithful by out/t99s-proj.js + out/t99s-ray2.js - the ray must filter
  .visible along the PARENT chain or it hits the hidden far bell and the snowflake Points).**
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

- s482: the lit ribbon band reads a shade more orange than the original's muted salmon at
  f285-299 (the table's lit colours are followed); the hollow's shadow is a touch thinner and
  lighter than the original's pooled one (the factors are the table's); the tail's edge line reads
  fainter than the original's light outline; the f299 bell ~45 px right / ~1.1-1.2x big mid-exit
  (s481 track-depth residual, place passes S10 at 1.6%).
- s481: f268 - my holly leaves sit ~20 px lower/shorter at that angle (at f274/285/291 within
  ~10 px - the readings disagree, leaf placement not chased); f540/f620 - map bells tan-gold vs
  lighter brass.
- s480: the bell's dark red right-side reflection reads lighter/browner than the original's maroon
  band (bloom/DoF bleed; vertex colours proven faithful - decisions s480); the ribbon's bright
  border lines read ~3 px at 1x (they are the table's); the holly leaves sit a few px higher and
  read a shade brighter than the original's (at f274-291).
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

- **s482: out/check-t99u-s482.log (69/69), out/t99n-crop-268/274/285/291/299-*.jpg (the five
  done-when pairs, re-rendered after the fix), out/t99u-tail-274-0-590.jpg + -291-60-600.jpg (8x
  tail crops, ref above mine), out/render-s482.log (the STALE pre-T99u render log).**
- **s481: out/check-t99s-s481.log (69/69), out/t99s-proj.js, out/t99s-ray2.js, out/bell-pretty.json.**
- **s478: out/t99r-overlay.py (red = reference only, cyan = mine only, grey = match),
  out/t99n-crop.py (FRAME x0 y0 x1 y1, 4x, original above mine), out/t99r-patches.json.**
- **s476: out/render-s476.log, out/check-t22-final.log (71/71).**
- **Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t 2.8` (seek is ASYNC and takes
  SECONDS; --t takes SECONDS or fN; timeout 240). `still fN --samples N` (several frames in ONE
  call), `compare Sxx`, `strip`, `object <name>`, `check` ~90 s, `check --final` needs
  out/remake.mp4, timeout 300, write out/check-*.log. `render --samples 48 --side` ~160 s.**