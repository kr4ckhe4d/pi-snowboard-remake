# Handoff

## Current state (session 460 end)

**T99i is [x] DONE this session (the only tick: the harness refuses two). `check` is 69/69 twice:
before the snow solve (out/check-t99i-s460.log) and after it (out/check-t99i-s460b.log = the new
baseline). T83 and T85 have their Done-whens VERIFIED (crops in out/, line in decisions.md s460)
but stay [ ] - the one-task-per-session rule; tick them first next session after a one-glance
re-look at out/t99i-t83-*.jpg and out/t99i-t85-*.jpg. Working tree clean after this commit.**

What session 460 did (all eight T99i items were already typed in s459, commit 1f6c0d8):
1. `check` run first: 69/69, gate lines identical to the s459 baseline except improvements
   (touch beside-board 8 -> 7 with f414/f463 gone and f444 added, snow texture x1.52 -> x1.35,
   S13 colour 3.5 -> 3.6).
2. The look finished: the seven S12 sheets (out/t99i-sheet-424/430/436/442/448/451/454.jpg) and
   zoom-455/zoom-463 looked at, plus full-width sheets 458/461/463. S12: the furrow runs behind
   the house and comes out between house and rider at every one of them, no edge of strip or ring
   anywhere, the thrown snow reads as a bright streak left of him at f448 and crescents at
   f451/f454. S13: the board lies on churn along its whole length at 455/458/461/463, no clean
   snow under it.
3. `SNOW_ONLY=S12 node scripts/solve-snow.mjs` run AFTER the look (s374 order): 22 s, S12 mean Lab
   distance 1.62 (out/solve-snow-s460.log); the eight S12 stills re-rendered (shots/still/0424..
   0454, samples 8); full check re-run 69/69 with S12 colour 3.1 -> 3.0 and touch 444 overreach
   27 -> 24, nothing else moved.
4. T83 settled: 4x crops of (20,700)-(160,830) at f455/458/461/463 (out/t99i-t83-*.jpg) show soft
   white powder and grey-mauve churn left of the board's tail like the original's - the hard mauve
   parallelogram is gone in all four. T85 settled: full-res crops of f430/f444/f454
   (out/t99i-t85-*.jpg) show no edge between ground, ring and strip; the one line stands in
   .ai/decisions.md s460 together with the residual judgements (a)/(b)/(c) and the solve order.
5. New task T99n added (flake size law, after T99m before T22) for residual (b).

## Next step (in order)

1. Tick **T83** and **T85** (their NOTEs say what was verified; re-look at the four t83 crops and
   the three t85 crops, then tick both in one commit - they are look-only tasks, no code change).
2. **T99j** - the next `[ ]` task (board shade in scenes 1/2/4/7/10, calm snow of scene 1, the
   wreath's name). Read its block in .ai/tasks.md in full; its numbers are typed as given.
   Baseline for "no line that passed may fail": out/check-t99i-s460b.log (69/69).
3. Then T99k, then T99m, then T99n, then T22 last.
3. Reminder for any task that touches S12 snow or SKIN: solve-snow (SNOW_ONLY=S12) runs LAST,
   then re-render the S12 stills and re-check (s374).

## Carry-forward gotchas (still apply)

- **s460: the S12 stills 0424-0454 in shots/still/ are POST-solve-snow; the S13 stills 0455-0463
  and all sheets/zooms predate it but SNOW_ONLY=S12 keeps the other shots' field entries, so they
  are still valid. Re-render anything you judge after a solve-snow run.**
- **s459: the strip end fades live in thingShadeB.z (end fade, metres) / .w (start ramp, metres,
  > 0 only for the ninth strip = the rider's body); the loop cuts at t > 1 (no tail past B).
  The ninth strip's A/B/k are written per frame in main.js next to the rider's (slot 7). The
  house's k is per-frame too (HOUSE_SHADE_K); its A/B/w stay in scene.js's THING_SHADE.**
- **s459: the track strip's material follows ground.material.color AND .map in applyLight (next
  to ringMat/moundMat); its map uv comes from the world position in the vertex shader
  (#include <uv_vertex> patch, #ifdef USE_MAP) because the vertices move every frame. TRACK_FAC
  no longer carries the *0.965.**
- **s459: the ring has NO T47W and NO customProgramCacheKey any more; its onBeforeCompile is the
  ground's and vertexColors=true gives it its own program. If a grey slab ever returns at
  f426-f444, the s385/s386 history is in git (commit before 1f6c0d8).**
- **s459: plumesdata.js is GENERATED - edit scripts/make-plumesdata.mjs (its T99i overlay fixes
  "under the board" in place and appends the new rows at the END) and regenerate; new rows
  ALWAYS go at the end (uSeed = 3.7 + idx * 11.13 - inserting above re-noises every later row).**
- **s459: SKIN S12 exists; solve-snow must run LAST after any snow-skin change or the field
  double-counts it (s374). It was run for S12 in s460.**
- **s458: the laden top cone is WIDER (radius .241 at its base) and its needle side faces the
  camera's right: the S14/S15 band silhouette and the forest gate moved (forest 0.87 -> 0.90).
  A future change to the laden top or to the `ly` turn must re-run check and look at
  f472/f484/f488 sheets again; the forest/skyline gates are the ones it touches.**
- **s458: the laden turn lives in TWO places: build2 (the `ly` field on each BG2 tree entry) and
  updateBackground (the per-frame tmpE line reads t.ly). The shade-ellipse block in build2 still
  uses treeYaw on purpose.**
- **s457: the band's k-stretch couples tops to foot: k = 1 - (tops/fpx + tan foot - tan footRef)/
  (tan topMax - tan footRef). Changing a foot track moves footRef (its mean) AND every top.
  Re-measure tops after any foot change.**
- **s457: the per-column topmost-non-sky probe conflates DoF blur, objects and horizontal gaps -
  never judge the band or a tree's height with it alone; use band crops at full res or the
  tree-top projection probe (out/t99g-treeprobe.js, needs --t fN).**
- **s457: S14 keys are 464/471/477/483/487 and S13's 455/459/463: between-key frames of the fast
  turn diverge from the original's camera; a prop placed between keys cannot be matched by world
  position alone.**
- **s456: a wrapped array literal WITHOUT the comma at the wrap parses as a MEMBER ACCESS -
  node --check PASSES and only a runtime probe shows it.**
- **s456: T99f's S11 laden marks and the S13/S14 foot rows live in scripts/gen-background2.mjs;
  `node scripts/gen-background2.mjs` regenerates src/background-data2.js. TOPS_FIX is EMPTY.**
- **s456: the behind gate sits at 12 of 62 (cap 15) with the mislabeled-ball misses baked in;
  only 3 misses of budget left.**
- **s456: footRef is the MEAN of the foot track - changing a foot track moves every tree's height
  anchor and the `small` classification.**
- **s455: the gate lines touch/things/track/pines absorb small luminance and sharpness shifts
  with large margin - read them as absorbed, not regressions, unless the cap is near.**
- **s455: a green-dominant pixel mask over the top of the frame is contaminated by the wreath and
  laden trees; judge needle tone on sheets or restrict the region.**
- **s455: my tree needles are crisper than the original's soft DoF masses even in untouched
  shots; the sharpness residual is a model family, not a per-shot lens miss.**
- **s454: the ground shader's uniforms live in the COMPILED program (onBeforeCompile), not on
  material.uniforms - probe with a temporary window.__tX handle next to __dbg in main.js.**
- **s454: before calling a dark band on the snow an artifact, look at the WHOLE frame.**
- **s453: in applyShot the board's world matrix is only final AFTER the ground trick - anything
  reading the board's placed place must sit below it; a ray from the camera is
  point = camera.position + dir * t.**
- **s453: the touch gate's "dark patch BESIDE the board" list carries S12 f414 - the original has
  a shadow there; do not weaken the rider shadow to fix a gate miss.** (s460: f414 is gone from
  the miss list now, f444 took its place - the budget is the same 7.)
- **s452: withLabel's 5th argument `quiet` zeroes the halo sprite and skips the shared labelLight;
  the sparkle grains orbit 0.16-0.36 m from the label - do not zero them for quiet labels.**
- **s451: after splicing/replacing a geometry function, PROBE the geometry before judging a
  render (bbox/vertex counts per part).**
- **s450: the S12 forest shade is the slope-shade TABLE (src/slopeshadedata.js -> uShadeTex). A
  change to the geometric shade of S12 requires re-running solve-snow afterwards.**
- **s450: the T99b bands are soft violet gradients; on a 0.5-scale stacked sheet they read as
  "no shadow" even when the numbers match - judge at FULL resolution.**
- **s448: trackLinear returns 1 OUTSIDE its key range; a "hidden until frame N" state must be
  anchored with explicit 0 keys (HOUSE_SHADE_K is safe: S12 owns uForestOn and runs 393-454).**
- **s446: the film's con step zeroes post-aces channels below ~.0098; calibrate by measuring
  deciles, never by hand-computing the pipeline.**
- **s445: gl_FragDepth is UNUSABLE in this GL. window.__film.seek(t) takes SECONDS and IS ASYNC;
  tools/film.mjs eval --t fN is the frame form. seek() clamps a shot's FIRST frame drawing to
  shot.from/30 + 1e-4.**
- **s443: the ground trick's jump window w = min(smooth01(tf-164.5), 1-smooth01(tf-185.5)) for
  [167,184]; re-tune S06 lift-off by measuring with out/t98-low.js, never by eye.**
- **s442: the spray gate's three-over budget is exactly used by f345/f512/f514; any new white
  field or veil frame needs a check re-run against these caps.**
- **s441: the plume quad's world position is uCamPos + rd*uDepth; the plume sheets are MESHES
  with .01x.01 geometry.**
- **s437: __dbg entries hang JSON.stringify; a cold Chrome can take > 120 s - give eval calls
  timeout 240.**
- **s434: padBand's section multiplies shortArc's px by hw and runs in reverse; tubeRings'
  `closed` flag wraps the section - only the pads pass it.**
- **s432: degenerating the S02 bleed band while its ramp is 0 makes `stay` count its first
  full-size frame as a mid-shot appearance.**
- **s431: GLSL ES rejects vec4(vec2, float). inverse(projection * view) = matrixWorld *
  inverse(projection). SHADE_BLOBS.S02 carries 8 ovals; SHADE_MAX is 16.**
- **s429: three r187's Box3.setFromObject/expandByObject does NOT skip invisible nodes.**
- **s426: stills are 4-digit shots/still/NNNN.jpg, reference frames 3-digit NNN.jpg.**
- **s425: the T42 band's tail collapse makes zero-area triangles; clamp every corner input in
  the fragment.**
- **s422: paintMat's VSH reads aMul/aMask; ANY geometry under it must carry them or renders
  BLACK.**
- **s412: the new board hangs as board2s1/board2s2; the OLD slab is board.userData.mesh (the
  strip ray uses the OLD slab - keep it that way).**
- **s407: the 3x LANCZOS sheets LIE about small parts: probe pixels with PIL at eval-projected
  coordinates before rebuilding a part. Judge head heights and soft shade bands at FULL res.**
- **s404: per-shot track/tree overrides live in scripts/gen-background2.mjs;
  reference/background2.json is READ-ONLY.**
- **s399: the `stay` gate measures HORIZONTAL movement only; the tree/hill band is RIGID.**
- **s398: src/sky-corners.js exports SKY_GRID; DO NOT run scripts/solve-sky.mjs.**
- **s393: N/30*30 lands on N or N+4e-14 - hard [N,N] windows need +-1e-6 epsilon.**
- **s389: thingH measured; scale = H/thingH is exact.**
- **s386: before bisecting a shader gate, MEASURE its input in JS first.**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the include NAME.**
- **s382: compare's banner2027 box is NOT the visible-mesh projection; trust compare/check.**
- **s381: a pose/occlusion flag read on a compare sheet (0.5 scale) can be false - verify
  full-res.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping.**
- **s376: fountain/furrows scratch regions are BASE = [0,3000,6000]; point sizes are PIXELS.**
- **s375: GLSL in src/*.js AND any .mjs generator lives inside JS strings - a backtick anywhere
  in a shader or comment terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST - run it as the LAST step of any snow-skin/oval change.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; traverse probes must filter
  .visible along the parent chain and skip Sprites; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; `compare`/`still` take f-PREFIXED
  frames; still writes shots/still/NNNN.jpg. Render is 720x1280 portrait.**
- **s365: `alike` cap is 2 misses. s367: a 6 px shader feature is invisible in 360x640 JPEG
  sheets.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0
  kills fill; userData.nofill skips; noCut keeps full albedo; materials already having emissive
  are SKIPPED; MeshBasicMaterial is never touched; a mapped material's fill colour is frozen at
  init.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot is a miss
  (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox.**
- **The `trees`/`forest`/`skyline` gates as in earlier handoffs.**
- **tools/film.mjs eval takes ONE expression (wraps the argument in parens): probes as
  `(async () => { ... })()`. window.__dbg carries scene/camera/THREE/renderer/film; window.__film
  has seek/objects/rings; window.__rig carries {modules, rider}; __fountain/__clouds/__furrows/
  __fx are debug handles. A Raycaster over the scene needs `rc.camera = camera`. Dynamic
  `import("/src/<mod>.js")` in an eval gives the live module. The eval harness SEEKS to --t
  before running - probe with --t 0 when a specific shot is broken.**

## Residuals accepted, not tasks

- s460 -> T99i done: the S13 churn under the board reads white-pink and fluffy against the
  original's smooth grey-mauve band at f455-463 (the row's colours are the task's; the fluff is
  its crumbs/spots grains plus the rider reading larger); the near flakes at 3-6 m read as ~8-15 px
  discs against the original's 2-4 px specks (T99n owns the size law); my house reads larger/closer
  at 429-463 (s454 family); the S12 thrown-snow streak at f448 reads weaker than the original's
  plume (the crescents at 451/454 carry the done-when).
- s459 -> T99i partial (now done): see above; the s459 residual list is superseded by the s460 line.
- s458 -> T99h done: the laden green still reads a shade darker/more saturated than the
  original's soft sage; my needles read sharper than the original's soft DoF masses; at
  f494/f500 the far laden trees read sharper/closer; my white tip reads a touch longer and
  pointier; the laden trees' shade ellipses keep treeYaw while the trees turn by `ly`.
- s457 -> T99g done: the f478 half-exited wreath sliver of the original is absent;
  silhouette-top runs of +-30-150 px at f474 and f482-487; behind still 12 of 62 (cap 15).
- s455 -> T99f done: needle tones +-10-21 per-shot light families; needles crisper than the
  original's everywhere (model family).
- s454 -> T99e done: the thing/rider strips read thinner and harder-edged laterally than the
  original's wide DoF-soft shadows; the S12 furrow reads as a line with a white ridge; my S12
  slope reads a shade brighter in the open snow; per-shot S12 framing families.
- s452 -> T99d done: my glow spread is tighter than the original's bloom bleed; the wreath band
  reads salmon at f333; per-shot framing family; the labels gate weakest x0.56.
- s451 -> T99c done: the laden green reads a shade darker; cushions popcorn-like; at f491 the
  original's trees are defocused while mine are in focus.
- s450 -> T99b done: the S12 shade bands read softer and a shade lighter in a few mid-k places.
- s449 -> T99 done: the S08 211 -> 212 cut still jumps the stocking scale 0.917 -> 1.
- s447 -> T97 done: the crown's chevrons read heavier than the reference's fine ribs.
- s446 -> the hat's lit side cannot track the reference's f367->f384 dimming with one static
  light.
- s445 -> T96c done: the fountain's core is a touch sparser; the remake's S13 rider reads
  larger than the original's.
- s444 -> T98 done: the f166/f167 hood-top offset is the per-shot rider-size family.
- s442 -> T96b done: wash magnitudes at f108/f198/f246/f285/f339/f406-410/f340; the f402 violet
  wash lighter than the original's.
- s440 -> per-row side vectors are measured asymmetries, not a global light direction.
- s439 -> at f150 (S06) the remake's board/boot yaw turns the strapped instep away from the
  camera; at f66/f225 the pads read stubbier and the boot smaller.
- s438 -> at f350-352 the original's fountain column is soft out-of-focus blobs.
- s436 -> the S12 (<418) boots read saturated navy where the original's read grey-blue; the
  remake's S12 pull-back starts ~4 frames later.
- s435 -> the soleDarkMat #241a1a renders a mid-brown slab; at some angles the trouser reads as
  one fused mass; the feet gate passes with 6 bad of 88 (limit 7.04): 211, 426, 435, 444, 483,
  516 - do not add jacket coverage over the boots without re-checking.
- s434 -> the ankle pad's 2.1-rad arc is centred on the toe; from rear-side frames only its
  rounded ends read.
- s432 -> the f44 y738-750 field's spread reads sd 18.9 against the wanted 10.
- s431 -> the remake's S02 background trees read sharper than the original's blurred masses.
- s430 -> the dark crescent beside the muzzle on strong-yaw frames.
- s429 -> the headphone ring glows cyan at f58/f66/f125; the goggle lens veil reads milky.
- s428 -> the original keeps a brighter teal goggle/hood rim at f470 than the spec .30.
- s427 -> the old jacket keeps its two drawcords and the zip puller.
- s426 -> the old string dots sit over the snow.
- s424 -> f38's lower glitter-crop band reads smoother; two pre-existing fixed bright dots.
- s423 -> the sun glow keeps +16/255 at 80-140 px; scene-1 powder fan clumpier.
- s421 -> at f42 the right gradient / hem-roll salmon reads ~1.3x stronger.
- PRE-EXISTING: the rider reads ~1.1-1.18x large at the S01/S02 keys; at f42 the jacket
  silhouette sits ~8 px right; banner2026 at f0 projects ~35 px higher; S12 393-397 the rider
  reads larger/closer; S10 by-shot place 3.6%; S15 517/523 the rider is out of picture in BOTH
  films.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white;
do not "fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **s460: out/check-t99i-s460.log + out/check-t99i-s460b.log (69/69, the new baseline),
  out/solve-snow-s460.log, out/stills-s460.log, out/t99i-t85-{430,444,454}.jpg (full-res ground/
  ring/strip crops), out/t99i-t83-{455,458,461,463}.jpg (4x tail-left crops).**
- **s459: out/t99i-sheet.py (full-width rows 400-1000 sheets, original above) +
  out/t99i-sheet-424..463.jpg + out/t99i-zoom-455/458/461/463.jpg (3x board crops);
  out/check-t99i-base.log (69/69 baseline of s459); out/plumesdata.before.js (pre-overlay
  generator output).**
- **s458: out/t99h/ - sheets, probes, check logs.**
- **s457: out/t99g-sheet.py, out/t99g-line.py, out/t99g-treeprobe.js, out/t99g-*.jpg, check logs.**
- **s456: out/t99g-scenery.mjs + .txt, out/t99g-smoke.js, out/t99g-probe2.js, check log.**
- **s455: out/t99f-sheet.py, out/t99f-needles.py, out/t99f-*.jpg, check logs.**
- **s454: out/t99e-sheet.py, out/t99e-*.jpg, out/t99e-probe10.js, check logs.**
- **s453: out/t99e-z2-424.jpg, out/t99e-half-424.jpg, out/t99e-scene.bak.js, check logs.**
- **s452: out/t99d/ - measure.py, boxes.js, myboxes.json, sheets, check logs.**
- **s451: out/t99c/ - newfn.js, tree.bak.js, probe1.js, sheets, masks, check logs.**
- **s450: out/t99b-sheet.py, out/t99b-*.jpg/.png, out/t99b-proj.js + .json, check logs.**
- **Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t 2.8` (seek is ASYNC and takes
  SECONDS; --t takes SECONDS or fN; timeout 240). `still fN --samples N` (several frames in ONE
  call), `compare Sxx`, `strip`, `object <name>`, `check` ~90 s, timeout 240, write
  out/check-*.log.**
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; keys exist only at measured key
  frames. shots/ and reference/frames NOT in git.