# Handoff

## Current state (session 469 end)

**T99o is [x] DONE. The board's reds, the light line on its edge and the hat's wool are in and
looked at; no code changed in s469 - the session was the look half only.**
What the code does (all typed in s468, commit c40ea65):
- src/models/capybara.js: BOARD_COLOURS (the 61 rows of reference/board-colours.json transcribed;
  boardColourRow interpolates, ends held); the picture (PIC_N 512, picSS, flakeCov, buildPicture,
  pictureTex with picCache for base/bright/s15, HALF-float Uint16Array DataTexture, NoColorSpace,
  LinearFilter); WALL_HIGH = invert([226,152,139]) constant; makeBoard's groups 0-8:mat2 (under) /
  9:mat1 (wall) / 10-18:mat0 (paint) / 19:mat1 / 20-21:mat2 with the material array
  [paint, wall, under] (wall and under are MeshBasicMaterial, fog false); the mesh's
  onBeforeRender writes wall.color = lerp(low, WALL_HIGH, t), t = clamp((ny+.05)/.2) of the
  normalized camera in board space, t=1 in S15; setBoardStyle (item 4 deck reds incl. S07/S08
  #5f0c37, S10 f349+ #703a40, S11 three windows; item 5 powder windows S03 f57+ / S08 <=f231 /
  S11 f365+; the underside row through invert; the wall LOW; the picture variant with +-1e-6
  windows 150-164 and 273-311); boardVariantTex parses "style#crimson[#pw]"; boardTexture lost the
  wall bands, the bottom band print and pzBot and gained the powder wash (1024 column fillRects
  over the deck band rows 256-419, rgba(217,207,216,o), o piecewise -.44:.42 -.18:.10 .20:.06
  .44:.22).
- src/models/beanie.js: HAT_TONE = {value:1} shared uniform (o.toneU); wool(): crown k*=uTone then
  red k, green as now, blue .034-.012*uTone+.10*k; pompom red k, green k(.60+.28a), blue
  k(.47+.45c); brim Q=k*uBrim.x, red Q, green Q(.68+.24q), blue Q(.50+.46q), q=exp(-max(0,Q-.15)/.25);
  crownBase carries toneU: HAT_TONE (its 14 shells inherit it).
- src/main.js: HAT_TONE_K = trackLinear([[361,1.25],[366,1.22],[368,1.14],[370,1.0],[372,0.95],
  [384,0.85],[393,0.8],[1000,0.8]]); HAT_TONE.value set next to the setBoardStyle call.
- scripts/make-plumesdata.mjs: T99o overlay replaces the S11 "ridge along the edge" last four rows;
  src/plumesdata.js regenerated.
Verified in s469: check 69/69 exit 0 (out/check-t99o-s469.log, run at session start on the same
tree - no code changed after it); all 34 done-when sheets looked at with the read tool (the 24
board + 6 hat left by s468 plus the four it did: board 52 60 72 77 128 158 169 172 176 180 198
222 262 290 330 351 357 360 372 384 392 470 480 500 507 510 513, hat 364 366 370 372 384 392
405). Findings: the underside hits the spec row at the pixel (f169 (168,74,97) vs row (168,70,95);
f510 centre (142,63,85) vs row(510) (142,62,85)); the powder wash renders (f222 green-band test);
the rim line lands where the camera is above the deck plane and reads LOW when below, per the
spec's camera-t formula; the deck-red windows and the powder windows land on every sheet that
carries one; the hat reads crimson crown / cream brim / white pompom with the TONE track dimming
at f384/f392 and back to red at f405 with the original. Nothing gross was found, so nothing was
changed (decisions.md has the line).

## Next step (in order)

1. **T99p in its OWN session** (the background trees' feet: dark uneven trunks + soft shade on the
   snow in scenes 3-15; the far presents f170-f179 during the first jump); done-when per the task
   text at tasks.md; check 69/69. The trees are src/background.js + src/models/tree.js +
   scripts/gen-background2.mjs; the far presents are src/shots/s07.js scenery + s06.js.
2. **T99q** is also in tasks.md (added from outside the loop mid-s468, commit 0dcc9bc): "far
   presents, tree line and track of scene 10, gate of scene 3, plume of scene 12, falling banner
   of scene 16" - read its text in tasks.md before T22; it is NOT the same plan as T99p.
3. **T22** final review last (README, credits, render --samples 48 --side, every acceptance check,
   then goal_complete).

## Carry-forward gotchas (still apply)

- **s469: judging whether a deck-band feature renders: paint it on the LIVE map canvas
  (map.image.getContext("2d")), set map.needsUpdate, renderer.render(scene, camera), then
  gl.readPixels(x, canvasHeight - y - 1, 1, 1) - the y is flipped. A green fillRect over canvas
  rows 256-419 proved the powder band renders at f222 while the tail read crimson; the tail face
  there is the underside (between-key camera pose), not a texture miss.**
- **s469: f222 (and other between-key frames of a fast turn) can show the tail's UNDERSIDE in mine
  where the original shows the tail deck-top under its spray plume; never call that a missing
  powder wash - probe the mid/nose deck first (washed mid-deck reads G ~69 where unwashed reads
  G ~0-5).**
- **s468: the board mesh's material array is [paint, wall, under] and the groups are strips
  0-8 -> under, 9 -> wall, 10-18 -> paint, 19 -> wall, 20-21 -> under. setBoardStyle returns early
  when the gates swap in the single ink material (no userData.under/wall). The wall's colour is
  written in the mesh's onBeforeRender when material === wall (it fires once per group, twice per
  frame, idempotent); do NOT move that colour into setBoardStyle (the camera is only known at
  render time).**
- **s468: the underside picture is a HALF-float DataTexture (Uint16Array, RGBAFormat, NoColorSpace,
  LinearFilter, 512 square, cached per variant in picCache; bright = frames 150-164 and 273-311
  with +-1e-6). Do NOT switch it to FloatType: linear filtering of 32F needs
  OES_texture_float_linear, 16F is core; the factors 0.35..1.7 fit half float.**
- **s468: boardVariantTex's cache key is "style#crimson" or "style#crimson#pw" (the crimson keeps
  its leading #; powder is the #pw suffix). The canvas's wall bands (9.2-10, 19-19.8), the bottom
  band print and pzBot are GONE - the underside and the wall are unlit materials and never sample
  those rows; do not re-add them.**
- **s468: HAT_TONE is ONE shared uniform object (beanie.js export); main.js sets its .value per
  frame from HAT_TONE_K (trackLinear with the sentinel key [1000,0.8] - trackLinear returns 1
  OUTSIDE its keys (s448), which is what the hat wants before f361). The crown's base and its 14
  shells share it through crownBase.toneU; the brim's and pompom's materials get a fresh
  {value:1}.**
- **s468: probing board colours: fractional points inside the keys box miss between the two films
  (the boards sit a few px apart); scan rows of the box for the red-dominant run
  (r > g+35 and r > bl+15) and compare means, or probe the underside centre against invert(row).
  The red-dominant mask is contaminated by the brown pole and the tan soles in S15 - pick points
  on a clean face run instead.**
- **s467: the flake point size is capped at 4.0 px in src/snow.js and min() is continuous at
  11.5 m; do NOT bring back a 26 px cap or switch to a smaller world-size constant - sub-pixel
  points past ~15 m wipe the far speck field and remove white fields (forbidden). The 7-9 px
  near blobs in S13 are glints (gmat, aSize*2095/z, uncapped) - a different system.**
- **s466: the opening pad grid (theta round, polar down) winds INWARD: the outward normal is -n and
  the pad shade reads -(n . lightFrom); with +n every pad stays at the dark share and reads as flat
  grey-lavender slabs. The tuft frost is the RAW amount above .6 (fr-.6), not normalised.**
- **s466: S01's trees are ONE vertexColour mesh per tree in a group whose matrix is decomposed from
  makeBasis(right*sx, up*D/2, out*sx) each frame; the yaw/lean loop skips S01; the shade ovals
  still read t.sx and t.foot. Scene 2 keeps the old spruce + cap + yaw. The baubles' distance is
  treeD - (py > 300 ? 2.1 : 1.3) in S01, treeD - 1 in S02; the gold cap rides on top as before.**
- **s466: the powder veil is one 256 canvas painted pixel by pixel (v = 1 - row/S); the placement
  rows T92.powder.rows still scale the plane and the old puff() helper survives only for cloudCanvas.**
- **s465: makePad's new mapping divides by p = (|u|^2.6+|v|^2.6)^(1/2.6); the centre grid point
  (u=v=0) is 0/0 - keep the `p > 0 ? m/p : 0` guard or the geometry goes NaN (the still render
  prints it as a console.error, exit 1, and shots/still still gets written).**
- **s465: GLINT.S02 = 0 turns the ground shader's round glint dots off in S02 (the `uGlintD > 0`
  gate in src/scene.js); src/snow.js already hides the twinkling Points in S02 (`glints.visible =
  !s2`), so the two together are the "fine grains only" of S02.**
- **s465: the sole's dark notch bars share one `isNotch` flag with the .0035 geometric inset; the
  bar mul is .45 on all three lower rows (the wall rows were 1, the y<0.004 row 0.8) so the bar is
  one even dark bar; do not let the 0.8 bottom tint back into the notch rows.**
- **s461: the T77b board-shade line reads the SHOWN board: `b2g = tf < 32 ? bw.userData.b2s1 :
  tf < 50 ? bw.userData.b2s2 : null; mesh = b2g ? b2g.userData.mesh : bw.userData.mesh`.
  makeBoard2 (src/models/body2.js) returns a GROUP whose mesh is in its userData.mesh; the old
  slab is bw.userData.mesh directly. The hillView strip (main.js ~2166) still uses the OLD slab
  on purpose (s412). For tf >= 50 the SHOWN board is bw.userData.mesh (makeBoard, the material
  array) - b2s1/b2s2 (makeBoard2, single ink material) only wear for tf < 50.**
- **s461: plumesdata.js is GENERATED - in-place row edits go in an overlay block in
  scripts/make-plumesdata.mjs BEFORE `const j =`; new rows ALWAYS go at the END (uSeed =
  3.7 + idx * 11.13). T99j's overlay re-types the six pre-346 frames of S10 "burst, on the snow";
  T99o's re-types the S11 ridge's last four rows in place.**
- **s461: the S02 grains are now .9-1.8 px radius (src/snow.js grad) and the fifth SHADE_BLOBS.S02
  oval is the blue shade under the whole board; the grains read SHADE_BLOBS.S02 as uniforms, so
  the two changes couple. S01 now has an SKIN row (K .45, comb .5, clump .09) - S01/S02/S16/S17
  no longer "keep the old grain" (only S02, S16, S17 do).**
- **s460: the S12 stills 0424-0454 in shots/still/ are POST-solve-snow; the S13 stills 0455-0463
  and all sheets/zooms predate it but SNOW_ONLY=S12 keeps the other shots' field entries, so they
  are still valid. Re-render anything you judge after a solve-snow run. The 21 T99j stills
  (0003-0342 subset) were rendered AFTER the T99j code change. The 31 T99o done-when stills
  (0052-0513 subset) were rendered at 12 SAMPLES in s468 (0222 re-rendered at 24 in s469) - tone
  is converged at 12; re-render at 48 only if a judgement ever needs it.**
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
- **s455: my tree needles are crisper than the original's soft DoF masses even in untouched shots;
  the sharpness residual is a model family, not a per-shot lens miss.**
- **s454: the ground shader's uniforms live in the COMPILED program (onBeforeCompile), not on
  material.uniforms - probe with a temporary window.__tX handle next to __dbg in main.js.**
- **s454: before calling a dark band on the snow an artifact, look at the WHOLE frame.**
- **s453: in applyShot the board's world matrix is only final AFTER the ground trick - anything
  reading the board's placed place must sit below it; a ray from the camera is
  point = camera.position + dir * t.**
- **s453: the touch gate's "dark patch BESIDE the board" list carries 60 13, 144 21, 315 14,
  392 16, 444 11, 483 16, 487 11 and the missing-dark-line list now 84, 204, 309, 315, 342,
  498 (s461: was 13 misses including 0/9/21/31/32/211/339 - the T99j rows fixed seven of them);
  do not weaken the rider shadow to fix a gate miss.**
- **s452: withLabel's 5th argument `quiet` zeroes the halo sprite and skips the shared labelLight;
  the sparkle grains orbit 0.16-0.36 m from the label - do not zero them for quiet labels.
  The wreath's label is quiet since s461.**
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
- **The `trees`/`forest`/`skyline` gates as in earlier handoffs.**
- **tools/film.mjs eval takes ONE expression (wraps the argument in parens): probes as
  `(async () => { ... })()`. window.__dbg carries scene/camera/THREE/renderer/film; window.__film
  has seek/objects/rings; window.__rig carries {modules, rider}; __fountain/__clouds/__furrows/
  __fx are debug handles. A Raycaster over the scene needs `rc.camera = camera`. Dynamic
  `import("/src/<mod>.js")` in an eval gives the live module. The eval harness SEEKS to --t
  before running - probe with --t 0 when a specific shot is broken.**

## Residuals accepted, not tasks

- s469 -> T99o done: (a) the original's underside carries its own rim highlight and soft spatial
  gradient that the unlit spec model does not reproduce (f510 ref face runs (130,32,70)..(181,107,134)
  while mine sits exactly on row(510) (142,63,85)); (b) at f60 my deck reads ~+15 brighter in the
  red-mask mean and my rim line is pinker/thinner than the original's tan line (spec HIGH =
  invert([226,152,139]) is the contract); (c) the hat's brim reads tan-cream where the original's
  is whiter cream (the spec's Q formula is the contract); (d) the beanie tag's text reads dark
  maroon on mine vs dark brown on the original (pre-existing, T99d family); (e) at f222 the
  original's tail deck-top carries a spray plume mine lacks (spray family; the spray gate's budget
  is exactly used at f345/f512/f514 - s442); (f) my prints are crisper and my pompom rounder than
  the original's soft masses (model family, pre-existing).
- s467 -> T99n done: (a) the near specks read brighter on snow (+25..+80 peak) than the original's
  faintest specks (+6..+10) - the task scoped the fix to the size law, not the flake alpha;
  (b) the remake's flake density in the sky reads a touch sparser than the original's at S10
  f333/f342 (the cap changes size only; adding flakes would add white fields); (c) the 7-9 px
  near glints of S13 match the original's own 7-9 px sparkles in the same region.
- s466 -> T99m done: (a) the needle mass reads darker and crisper than the original's soft DoF
  sage masses and the dark inside shows between the whorls (s455 model family); (b) the white top
  reads as a cleaner spire than the original's soft snow bullet at f12/f26/f31; (c) the pads are a
  shade flatter and their rows sparser than the original's overlapping pillows; (d) the right
  tree's pads hug the picture's right edge where the original's column sits a few px left of it.
- s465 -> T99k done: (a) the pad's quilt ridges read softer and wider than the original's crisp
  thin lines (the spec's own .09/.05 brightness over the .0045-wide ridge); (b) the sole's 19 dark
  bars read finer than the original's chunkier lugs; (c) the strap/buckle family and the trouser
  fold family as before.
- s462 -> T99j done: (a) S04 f78/f90 and S07 f211 the shade under the board is softer and thinner
  than the original's mauve band (the touch gate's six missing dark lines, the task's own
  try-out count); (b) the wreath's needles read spikier and brighter than the original's soft
  masses and its bows flatter (model family, pre-existing); (c) f40 the remake's snow grains read
  a shade rounder than the original's specks (near-flake disc family = T99n, now capped).
- s460 -> T99i done: the S13 churn reads fluffier/whiter than the original's smooth grey-mauve
  band; the house reads larger at 429-463 (s454 family).
- s458 -> T99h done: the laden green still reads a shade darker/more saturated than the
  original's soft sage; needles crisper than the original's soft DoF masses; the laden trees'
  shade ellipses keep treeYaw while the trees turn by `ly`.
- s457 -> T99g done: the f478 half-exited wreath sliver of the original is absent; silhouette-top
  runs of +-30-150 px at f474 and f482-487; behind still 12 of 62 (cap 15).
- s455 -> T99f done: needle tones +-10-21 per-shot light families; needles crisper than the
  original's everywhere (model family).
- s454 -> T99e done: the thing/rider strips read thinner and harder-edged laterally than the
  original's wide DoF-soft shadows; the S12 furrow reads as a line with a white ridge; my S12
  slope reads a shade brighter in the open snow; per-shot S12 framing families.
- s452 -> T99d done: my glow spread is tighter than the original's bloom bleed; the wreath band
  read salmon at f333 (the quiet lit colour of s461 should ease it - re-check if a sheet shows
  it); per-shot framing family; the labels gate weakest x0.56.
- s451 -> T99c done: the laden green reads a shade darker; cushions popcorn-like; at f491 the
  original's trees are defocused while mine are in focus.
- s450 -> T99b done: the S12 shade bands read softer and a shade lighter in a few mid-k places.
- s449 -> T99 done: the S08 211 -> 212 cut still jumps the stocking scale 0.917 -> 1.
- s447 -> T97 done: the crown's chevrons read heavier than the reference's fine ribs.
- s446 -> the hat's lit side cannot track the reference's f367->f384 dimming with one static light.
- s445 -> T96c done: the fountain's core is a touch sparser; the remake's S13 rider reads larger
  than the original's.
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

- **s469: out/t99o-green222.js (the green-band paint + gl.readPixels test), out/t99o-mat222.js
  (material array / groups / map pixel probe), out/t99o-pw222.js (first canvas probe),
  out/t99o-tail222.jpg (8x tail stack), out/t99n-crop-222-0-740.jpg, out/t99n-crop-510-336-750.jpg,
  out/check-t99o-s469.log (69/69).**
- **s468: out/t99o-sheet.py (usage: python3 out/t99o-sheet.py board|hat FRAMES...; box + 25 px,
  3x, original above mine, missing keys clamped/interpolated), out/t99o-{board,hat}-NNN.jpg (all
  34), out/stills-t99o-{smoke,1,2}.log (the 31 stills at 12 samples), out/check-t99o-base.log +
  out/check-t99o.log (69/69 both, gate diff empty), out/g-base.txt + out/g-new.txt.**
- **s467: out/t99n-flakes.py (blob detector: 15x15 box-mean background, thr 4, blob bbox <= 10,
  y-window args y0/y1; usage python3 out/t99n-flakes.py FILE...), out/t99n-crop.py (usage
  python3 out/t99n-crop.py FRAME x0 y0 x1 y1 -> out/t99n-crop-FRAME-x0-y0.jpg, 4x, original above
  remake), out/t99n-crop-{424-220-690,436-0-620,436-600-380,455-0-540,455-250-620,169-190-580,
  060-340-660}.jpg, out/check-t99m-base.log + out/check-t99m.log (s466 baseline 69/69) and
  out/check-t99n.log (69/69, gate-line diff empty).**
- **s466: out/t99m-sheet.py (the nine done-when sheets: whole at 0.5 x 360x1000 stacked, zoom at
  1.5 x 660x1320 stacked, original above mine), out/t99m-whole-{000,006,012,018,026,031}.jpg,
  out/t99m-zoom-{000,012,031}.jpg, out/check-t99m-base.log and out/check-t99m.log.**
- **s465: out/t99k-sheet.py (2x stacked original/remake crops x 40-680 y 480-980 + the two scene-1
  pictures), out/t99k-sheet-{033,036,041,046,048}.jpg, out/t99k-s1-{010,024}.jpg,
  out/check-t99k-base.log and out/check-t99k.log.**
- **s462: out/check-t99j-s462.log (69/69, exit 0) + out/t99j-f40-rim-my.jpg / -ref.jpg.**
- **s461: out/t99j-sheet.py (per-frame 3x sheets, board box + 30 px margin and 90 px below from
  keys.json, wreath frames crop the wreath box; usage: python3 out/t99j-sheet.py 3 9 ...) +
  out/t99j-{003..342}.jpg + out/check-t99j-s461-base.log and out/check-t99j-s461.log.**
- **s460: out/check-t99i-s460.log + out/check-t99i-s460b.log, out/solve-snow-s460.log,
  out/stills-s460.log, out/t99i-t85-{430,444,454}.jpg, out/t99i-t83-{455,458,461,463}.jpg.**
- **s459: out/t99i-sheet.py + out/t99i-sheet-424..463.jpg + out/t99i-zoom-455/458/461/463.jpg;
  out/check-t99i-base.log; out/plumesdata.before.js.**
- **s458: out/t99h/ - sheets, probes, check logs. s457: out/t99g-sheet.py, out/t99g-line.py,
  out/t99g-treeprobe.js, out/t99g-*.jpg, check logs. s456: out/t99g-scenery.mjs + .txt,
  out/t99g-smoke.js, out/t99g-probe2.js, check log. s455: out/t99f-sheet.py, out/t99f-needles.py,
  out/t99f-*.jpg, check logs. s454: out/t99e-sheet.py, out/t99e-*.jpg, out/t99e-probe10.js,
  check logs. s453: out/t99e-z2-424.jpg, out/t99e-half-424.jpg, out/t99e-scene.bak.js, check
  logs. s452: out/t99d/ - measure.py, boxes.js, myboxes.json, sheets, check logs. s451: out/t99c/
  - newfn.js, tree.bak.js, probe1.js, sheets, masks, check logs. s450: out/t99b-sheet.py,
  out/t99b-*.jpg/.png, out/t99b-proj.js + .json, check logs.**
- **Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t 2.8` (seek is ASYNC and takes
  SECONDS; --t takes SECONDS or fN; timeout 240). `still fN --samples N` (several frames in ONE
  call), `compare Sxx`, `strip`, `object <name>`, `check` ~90 s, timeout 240, write
  out/check-*.log.**
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; keys exist only at measured key frames
  (the T99o done-when list has 11 board frames and 2 hat frames with NO key - out/t99o-sheet.py
  interpolates/clamps them). shots/ and reference/frames NOT in git.