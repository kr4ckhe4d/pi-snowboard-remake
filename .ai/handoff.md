# Handoff

## Current state (session 459 end)

**T99i is [~] PARTIAL - all eight items are typed and syntax-smoke-tested; the look and the
check are left. Nothing is verified by `check` yet this session.**

Done this session (commit 1f6c0d8):
1. Item 1 (S13 churn): scripts/make-plumesdata.mjs carries a T99i overlay - the S13
   "under the board" row is re-numbered IN PLACE (light #756f7c, shade #5a5561, bright 0,
   crumbs .3, spots .1, soft .5, frames with slope) and the two S13 banks + the five S12
   thrown-snow rows are appended at the END of the table (a row's noise seed is its index,
   uSeed = 3.7 + idx * 11.13 - never insert above). `node scripts/make-plumesdata.mjs`
   regenerated src/plumesdata.js (39 rows; the generator was idempotent before the overlay).
   BAND_REACH S13 in main.js is now [[455,24,.9],[459,24,.9],[462,24,1],[463,27,1]].
2. Item 2 (furrow): hillview.js - TRACK_SPOTS tail re-measured (12 points after (-1.34,20.05),
   last (-2.52,20.92)); TRACK_SHIFT_AT tail [23,-.06],[23.6,-.052],[23.82,-.045],[24.05,0];
   TRACK_KIND_AT + [23.85,"F"],[24.15,"G"] and the buildTrackData past-the-end fallback now
   takes the LAST kind (was hard-coded "F"); TRACK_FAC gains G and the whole-table *0.965 loop
   is GONE (the colour-follow is the real fix); TRACK_CRUMB G .1; updateTrackBand's end fade is
   .25 before f434 and .08 from f434 on. main.js - TRACK_END 438:24.78, 441:24.86, 444:24.94,
   450:25.0, 454:25.0; the strip material follows ground.material.color AND .map every frame in
   applyLight, and its vertex shader reads the map at u = x/800+.5, v = .5-z/800 through
   mapTransform from the WORLD position (#include <uv_vertex> patch under #ifdef USE_MAP - the
   vertices move every frame so there is no uv attribute).
3. Item 3 (strips): scene.js THING_SHADE is NINE slots, rows carry fadeEnd/fadeStart;
   thingShadeB = Vector4(bx, bz, fadeEnd, fadeStart); the shader loop runs i < 9, cuts at
   t > 1 (ends at B, straight across), endFade = 1 - smoothstep(Ls - B.z, Ls, sAlong),
   startFade = smoothstep(0, B.w, sAlong) when B.w > 0 (the ninth strip keeps no along fall).
   House A (-2.06,20.365) B (-1.74,20.34) w .12; its k is per-frame in main.js
   (HOUSE_SHADE_K trackLinear [[393,.35],[428,.35],[440,.55],[454,.55]]). Rider B = ground
   point + (.42,-.079), fade .10; the NINTH strip (rider's body) A = gp + (.13,-.026),
   B = gp + (.32,-.06), w .085, k .75 of the rider's, fades .06/.06. The fade lengths are
   METRES (decisions.md s459) - the t reading would alias.
4. Item 4: SKIN gains S12 { K .55, A [.10,.08,.06,.06,.06,.05], comb .5, clump .11 }; the two
   comments that listed S12 among the "keep the old grain" shots are fixed.
5. Item 5: the ring's T47W is gone from the fragment part (field grade + colour mix) AND the
   vertex part (bank sink); the customProgramCacheKey "t47ring" went with it (the ring's
   onBeforeCompile is now the ground's; vertexColors gives it its own program anyway).
6. Item 6: BAND_REACH S12 = [[393,6,1],[399,31,1],[405,9,1],[414,6,1],[426,6,.5],[436,16,.5],
   [444,30,.45],[450,38,.45],[454,42,.45]]; BOARD_SHADE S12 438 [.50,10,.45,16], 447 [.40,41,.8,60],
   450 [.40,44,.8,60], 454 [.40,49,.8,60].
7. Item 7: the five S12 plume rows (streak behind the head + four crescents) are at the END of
   plumesdata.js via the generator overlay.
8. Item 8: snow.js flake fade smoothstep(3.0, 6.0, dist) (was 0.4-2.6).

Verified: node --check on all five edited files; eval smoke at f444 (camera reads back);
11 stills rendered (f424 f430 f436 f442 f448 f451 f454 f455 f458 f461 f463, samples 8);
sheets out/t99i-sheet-NNN.jpg (full-width, rows 400-1000, original above) and
out/t99i-zoom-455/458/461.jpg (3x, box (30,600,390,880)). LOOKED AT: sheet-455, zoom-458,
zoom-461. NOT run: `check` (baseline out/check-t99i-base.log = 69/69 at session start).

An external commit (ff5751b) added task T99m (the three firs and the powder of scene 1,
after T99k) to .ai/tasks.md mid-session; the T99i [~] tick was applied on top of it.

## Next step (in order)

1. `node tools/film.mjs check > out/check-t99i.log 2>&1; tail -1 out/check-t99i.log`
   (timeout 240, foreground). Compare against out/check-t99i-base.log (69/69): no line that
   passed at session start may fail. The gates this task touches: touch, things, track, colour
   (S12/S13), snow, behind. Expect the strip/ring/plume changes to move colour and touch.
2. Finish the done-when LOOK: the seven S12 sheets (out/t99i-sheet-424/430/436/442/448/451/454)
   and the zooms 455/463 not yet looked at. Done-when: S13 - the board lies on churned snow
   along its whole length, no clean snow under it; S12 - the furrow runs behind the house and
   comes out between house and rider, no edge of strip or ring visible, the thrown snow stands
   as a bright crescent left of him from f449 on; sheets 400 px+ wide, original above.
3. Candidate diffs seen at f458/f461 (NOT yet fixed, judge at full res before acting):
   (a) my churn under the board reads WHITE-PINK and fluffy where the original's is a smooth
   grey-mauve band hugging the board's edge (the row's colours are the task's; the difference
   may be the crumbs/spots grains or my rider reading larger - the per-shot family);
   (b) the near flakes at 3-6 m read as ~10 px round bokeh dots where the original shows 2-4 px
   specks (item 8 only moved the fade window; the size law 0.022*2095/z is the old one);
   (c) my house reads larger/closer at 455-463 (pre-existing per-shot family, s454).
4. SKIN S12 changed the snow skin: as the LAST step run
   `SNOW_ONLY=S12 node scripts/solve-snow.mjs` (s374: fast; it rewrites src/snow-field.js),
   then re-render the S12 stills and re-check. Do NOT run it before the look is done.
5. T83 done-when (settled by this task): stills f455 f458 f461 f463 at 3x show clean snow left
   of the board's tail like the original's (the hard mauve parallelogram at (45-85,762-777) is
   gone in the renders I have - confirm at 3x) and check passes everything it passed before.
   T85 done-when: stills f430 f444 f454 show no edge between ground, ring and strip; write one
   line about it in .ai/decisions.md. If both hold, tick T83 and T85 in the same commit.
6. Then tick T99i [x], rewrite this handoff, commit, task_complete. After T99i: T99j, then
   T99k, then T99m (new), then the T83/T85 look tasks are done, then T22 last.

## Carry-forward gotchas (still apply)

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
- **s459: SKIN S12 exists now - solve-snow (SNOW_ONLY=S12) must run LAST after any snow-skin
  change or the field double-counts it; it was NOT run this session.**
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
- **s457: HEAD moved mid-session twice more since (ff5751b added T99m during s459): before
  ticking .ai/tasks.md, re-read the working tree and edit on top.**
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
  a shadow there; do not weaken the rider shadow to fix a gate miss.**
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

- s459 -> T99i partial: the churn under the S13 board reads white-pink and fluffy against the
  original's smooth grey-mauve band at f458/f461 (the row's colours are the task's; the rider
  reads larger - per-shot family); the 3-6 m flakes read as ~10 px bokeh dots against the
  original's 2-4 px specks (item 8 moved only the fade window); my house reads larger/closer at
  429-463 (s454 family); the S12 look is unjudged this session.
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
- s445 -> T96c done: the S13 "under the board" plume read a grey-mauve smudge (T99i replaced
  the row - re-judge); the fountain's core is a touch sparser; the remake's S13 rider reads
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

- **s459: out/t99i-sheet.py (full-width rows 400-1000 sheets, original above) +
  out/t99i-sheet-424..463.jpg + out/t99i-zoom-455/458/461.jpg (3x board crops);
  out/check-t99i-base.log (69/69 baseline); out/plumesdata.before.js (pre-overlay generator
  output).**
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
  call), `compare Sxx`, `strip`, `object <name>`, `check` ~90 s, timeout 400, write
  out/check-*.log.**
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; keys exist only at measured key
  frames. shots/ and reference/frames NOT in git.