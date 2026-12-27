# Handoff

## Current state (session 475 end)

**T22 (final review) is IN PROGRESS, left [~].** What s475 did: baseline `check` 69/69 exit 0
(out/check-t22-base.log); **README.md written** (what it is, watch/render, how it was made,
layout, remake disclaimer); credits verified (assets/CREDITS.md lists the four OFL fonts;
`git ls-files | grep -c reference` = 0); ALL 17 shots re-compared this session (fresh sheets,
numbers inside every limit - worst per-frame colour S05 f120 10.8 and S15 f525 11.2, both under
the 17 cap) and the compare sheets looked at (S01-1, S02-1, S03-1, S03-2, S04-1, S05-1, S06-1,
S07-2, S08-1, S09-1, S10-4, S11-1, S12-2, S13-1, S14-1, S15-3, S16-2, S17-3); ALL 17 strips
regenerated and looked at (S01..S17); the 13 object sheets made; **a stage bug found and
fixed** (see gotchas s475): `object capybara` had shown a grey enveloping shell, now the rider
frames correctly from four sides; `object gift` looked at and good; all 13 object sheets
REGENERATED after the fix; `check` again 69/69 exit 0 (out/check-t22-s475.log); committed 5c2a6fb.

No code changed after out/check-t22-s475.log except nothing - the log is the current state.

## Done-when verified (do not redo)

- baseline and post-fix `check` 69/69 exit 0 (out/check-t22-base.log, out/check-t22-s475.log).
- README.md complete; CREDITS.md complete; nothing from reference/ in git.
- all 17 compare sheets and all 17 strips looked at on s475 (list above); object capybara and
  gift looked at post-fix.
- the s474/s473 verification set (T99q done-when sheets, tree lines, track, plume, S16 fall)
  stays verified from sessions 473/474 - do not redo.

## Next step (in order)

1. Look at the remaining 11 object sheets already on disk (regenerated post-fix on s475):
   shots/object/{board,snowman,bauble,stocking,bell,wreath,beanie,house,banner2026,banner2027,tree}.jpg.
2. `node tools/film.mjs render --samples 48 --side` from the final commit (675 frames; a 48-sample
   still measures ~2 s, so expect roughly 20-40 min; run in the foreground with a large timeout).
3. `node tools/film.mjs check --final` exit 0 (the --final lines need out/remake.mp4: 720x1280,
   675 packets, 30/1, plus a 22.5 s sound track, mean -26..-10 dB, peak <= -0.5 dB).
4. Finish this handoff: paste/verify the element->frame map and the rubric scores (drafts below),
   tick T22 [x], commit, then `goal_complete` with the evidence (check --final exit 0, fps,
   sheets reviewed).

## Element -> frame map (draft for the handoff, verify against keys.json while ticking)

capybara f60/f351 (front three-quarter / spin back); snowboard f150 top face, f174 plain crimson
underside; gift f66 (lit Qwen3.5); snowman f105 (lit); bauble f144 (lit); stocking f222 (lit,
touch); bell f284 (lit); wreath f333 (lit); beanie f384 (lit); house f456 (sign always lit);
banner2026 f24; banner2027 f510 (digits lit from 508); goggles/headphone cyan f455-463;
landscape f118/f240; snow texture f150/f339; closing map f570-629 (trail lights top to bottom,
names fade 558-627); greeting f648-674; sound: accent at every lit moment, rising run
18.62-19.94 s (f559-598), final chord 21.2 s (f636).

## Rubric scores (draft s475, all >= 4; finalize while ticking)

- Capybara 4 - same face/hood/goggles/clay look from every side; kept below 5 by the dark crescent
  beside the muzzle at strong yaw and the milky goggle veil at some angles.
- Things 4 - every detail of the table, crisp texts; kept below 5 by prints crisper than the
  original's DoF-soft ones and the beanie crown's chevrons heavier than its fine ribs.
- Snow and landscape 4 - soft lumps, glints, shade bands, laden spruces, round hills; kept below 5
  by needle masses crisper than the original's soft DoF sage masses.
- Light and colour 4 - same low sun, blue shade, DoF; kept below 5 by per-shot colour families
  (S05/S15 outliers) and the S01 foreground shade band.
- Motion and camera 4 - weight, carve, lean, strips match; kept below 5 by between-key divergence
  in the fast turns (S13/S14 keys) and the S12 pull-back starting ~4 frames late.
- Effects 4 - spray/bursts/glints/lit labels with halos; kept below 5 by plumes reading a shade
  brighter/whiter than the original's in a few shots.
- Closing map and greeting 4 - line-for-line map, light run, names, greeting; kept below 5 by the
  original's own banner hold/jump not reproduced on purpose.
- Sound 4 - own tune on the pulse grid with accents, run and final chord; kept below 5 by the
  melody being simpler than a real song's.

## Carry-forward gotchas (still apply)

- **s475: stage("capybara") showed a featureless grey shell: a fresh makeCapybara() leaves the seat ellipsoid (body.userData.seat, pantsMat) at unit scale - applyShot sets that scale every frame (T74 part 2 / s417: about 0.125 x 0.05 x 0.106 at rest) - and the stage fit box counted the HIDDEN leg tubes (setFromObject does not skip invisible, s429), so the stage camera framed the model ~2.6x small. Fixed in src/main.js stage(): the capybara branch gives the seat its resting size and the fit box is built from visible meshes only. A fresh capybara on the stage still shows the rig's DEFAULT pose (legs hanging under the board) because applyShot never runs on the stage - not a regression. Probes: out/t22-stageprobe.js, out/t22-boxprobe.js.**
- **s474: the row-profile needle-green base probe (out/t99q-footline.py) is a CROSS-CHECK only:
  its per-film mask bias contradicts the visually verified tree-line reads (f118/f150/f375 came out
  11-27 px off the handoff's bands, f388 -46 against a visual ~-13). Judge the tree line on the
  Z=1 grid sheets with the probed foot line, as s473; never on the probe alone.
- **s474: a 2x sheet's pixel x is frame x*2 + x0 (same for y): map object positions into FRAME
  coordinates - or probe with a colour mask - before calling an offset a miss. The f336 "bauble
  50 px off" was exactly this misread; the red-mask probe showed ~6 px.
- **s473: the BG2 band group is PER SHOT** (bgCache in src/background.js, exposed as
  window.__dbg.bgCache, visibility gated at main.js ~2212). A traverse for the first
  userData.bg2 group returns the WRONG shot's group (its foot track clamps to a constant -0.65
  outside its own range). Probe per shot: bgCache.get(SHOT[frame]); out/t99q-footprobe.js carries a
  FRAMES_HERE + SHOT map to sed-substitute.
- **s473: the tree-line (foot) judgement is full-res only.** A dark-run column probe over both
  films is contaminated by the white-pillow steps INSIDE the tree mass (f324 ref reads 413 inside
  against its true base ~530) - the s457 family. Judge on Z=1 band crops with the 10 px grid plus
  the probed foot line (out/t99q-sheet.py), never on the 2x sheets or a probe alone.
- **s473: footFix is NOT in the footRef mean** (gen-background2.mjs), so FOOT_FIX rows move only
  the footFix line of their shot; the foot/tops tracks and footRef stay.
- **s472: the s10 scenery tables are typed with the FILE's natural widths (snowman 0.72 in
  scene10 - NOT the 0.80 of S06/S08/SCENERY_W; per-table w is the established pattern, S05 even
  types gift w 0.74). Do not "unify" them. BASE_SCALE is EMPTY (always 1) - the scenery scale is
  the direct formula; the SINK_SHARE sink (gift .035, snowman .085, stocking .045) applies to the
  NAMED objects of S10 (they are in cast), the bauble PROP does not sink (not in objects' visible
  set - bauble is not in S10's cast).**
- **s472: out/t99q-typed.txt holds the generated text of every far-things table (five scenery
  rows, the two track10 rows, plume12 as P0/P1) - copy from it, do not re-type by hand; verify
  with a row-for-row script against the JSON after typing.**
- **s472: the track10 furrow rows live at the END of the furrows TABLE (w.seed = 4177 + wi*6151 -
  new rows get new seeds; the rows above keep theirs). The s10 fx.groove world curve is gone -
  effects.js hides its absPool when fx.groove is absent (s07-style `fx: {}`).**
- **s471: the firIn rim is wavy (0.02..0.09 above the snow) and firIn's foot carries the luminance
  floor 0.0018 - do not raise the floor (0.016 read L 101, the rim then reads grey not dark) and
  do not flatten the rim back to 0.0 (that is the straight black cut edge the sheets failed).**
- **s471: T99N_FN (the t99n value noise) lives at the top of the T99p block in src/models/tree.js
  and is pasted into BOTH the vertex and the fragment common; the vertex shader of every patched
  part now carries it. No backticks / ${ } inside (s375).**
- **s471: out/t99p-sheet.py makes the T99p done-when pairs (`feet FRAME XC YFOOT` = 290 px window,
  foot line in the middle, 3x, original above; `gift FRAME` = x0-480 y560-900, 3x).**
- **s470: the tree-foot patch and the shade strips are NEW systems - when judging a tree frame,
  the dark band under a tree may be the STRIP (a vertical quad multiplying the snow and the
  tree's own bottom 9 px) and not a missing shade; the strips are skipped entirely where STRIP_K
  is 0 (S07/S08) or absent (S12, S16, S17, S01, S02) and hang on the BG2 trees only.**
- **s470: the strip material is a RAW ShaderMaterial (no three chunks): it writes LINEAR colour
  into the half-float sceneRT (film.js renders every frame there, never straight to screen for
  the film), has no fog/tone-mapping chunks by design. Do not "fix" its colour space or add
  toneMapped handling; do not put backticks or ${ } inside STRIP_VS/STRIP_FS (s375).**
- **s470: three r187 disables blending only when `blending === NormalBlending &&
  transparent === false` (WebGLState.setMaterial) - the strips use CustomBlending with
  transparent:false ON PURPOSE (task's spec); blendSrcAlpha/blendDstAlpha default to the colour
  factors (src alpha 1.0 leaves dst alpha untouched).**
- **s469: judging whether a deck-band feature renders: paint it on the LIVE map canvas
  (map.image.getContext("2d")), set map.needsUpdate, renderer.render(scene, camera), then
  gl.readPixels(x, canvasHeight - y - 1, 1, 1) - the y is flipped.**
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
- **s466: the opening pad grid (theta round, polar down) winds INWARD: the outward normal is -n
  and the pad shade reads -(n . lightFrom); with +n every pad stays at the dark share and reads as
  flat grey-lavender slabs. The tuft frost is the RAW amount above .6 (fr-.6), not normalised.**
- **s466: S01's trees are ONE vertexColour mesh per tree in a group whose matrix is decomposed
  from makeBasis(right*sx, up*D/2, out*sx) each frame; the yaw/lean loop skips S01; the shade
  ovals still read t.sx and t.foot. Scene 2 keeps the old spruce + cap + yaw. The baubles'
  distance is treeD - (py > 300 ? 2.1 : 1.3) in S01, treeD - 1 in S02; the gold cap rides on top
  as before.**
- **s466: the powder veil is one 256 canvas painted pixel by pixel (v = 1 - row/S); the placement
  rows T92.powder.rows still scale the plane and the old puff() helper survives only for
  cloudCanvas.**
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
  T99o's re-types the S11 ridge's last four rows in place; T99q's re-types the two S12 fan
  rows in place (it reads reference/far-things.json plume12 directly).**
- **s461: the S02 grains are now .9-1.8 px radius (src/snow.js grad) and the fifth SHADE_BLOBS.S02
  oval is the blue shade under the whole board; the grains read SHADE_BLOBS.S02 as uniforms, so
  the two changes couple. S01 now has an SKIN row (K .45, comb .5, clump .09) - S01/S02/S16/S17
  no longer "keep the old grain" (only S02, S16, S17 do).**
- **s460: the S12 stills 0424-0454 in shots/still/ are POST-solve-snow; the S13 stills 0455-0463
  and all sheets/zooms predate it but SNOW_ONLY=S12 keeps the other shots' field entries, so they
  are still valid. Re-render anything you judge after a solve-snow run. The 21 T99j stills
  (0003-0342 subset) were rendered AFTER the T99j code change. The 31 T99o done-when stills
  (0052-0513 subset) were rendered at 12 SAMPLES in s468 (0222 re-rendered at 24 in s469) - tone
  is converged at 12; re-render at 48 only if a judgement ever needs it. The T99p done-when
  stills (the 14 feet + 8 gift frames) were re-rendered at 12 samples AFTER the s471 rim fix.
  The 37 T99q stills (this session's set) are at 12 samples AFTER the s473 edits.**
- **s459: the strip end fades live in thingShadeB.z (end fade, metres) / .w (start ramp, metres,
  > 0 only for the ninth strip = the rider's body); the loop cuts at t > 1 (no tail past B). The
  ninth strip's A/B/k are written per frame in main.js next to the rider's (slot 7). The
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
  updateBackground (the per-frame tmpE line reads t.ly). (s470: the shade-ellipse block that also
  read treeYaw is GONE - the strips carry their own facing; `ly` still lives in both places.)**
- **s457: the band's k-stretch couples tops to foot: k = 1 - (tops/fpx + tan foot - tan footRef)/
  (tan topMax - tan footRef). Changing a foot track moves footRef (its mean) AND every top.
  Re-measure tops after any foot change. (s473: footFix rows are NOT in that mean - they move
  only the rendered foot, not footRef/tops.)**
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
  392 16, 444 11, 483 16, 487 11 and the missing-dark-line list now 84, 204, 309, 315, 342, 498
  (s461: was 13 misses including 0/9/21/31/32/211/339 - the T99j rows fixed seven of them);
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
  are SKIPPED; MeshBasicMaterial is never touched (and neither is a raw ShaderMaterial -
  fillMat checks isMeshStandardMaterial/isMeshPhysicalMaterial); a mapped material's fill colour
  is frozen at init.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot is a miss
  (cap 2); stay SKIPS things, so thing scale windows are safe. It un-rotates every moved mesh by
  the MEDIAN bearing turn of the meshes present in both frames (the band turn), so band members
  that turn with the band do not trip it. Scenery props are marked thingPart and skipped (s472:
  the new S10 bauble prop carries it from the scenProps builder).**
- **The `trees`/`forest`/`skyline` gates as in earlier handoffs.**
- **tools/film.mjs eval takes ONE expression (wraps the argument in parens): probes as
  `(async () => { ... })()`. window.__dbg carries scene/camera/THREE/renderer/film/bgCache;
  window.__film has seek/objects/rings; window.__rig carries {modules, rider};
  __fountain/__clouds/__furrows/__fx are debug handles. A Raycaster over the scene needs
  `rc.camera = camera`. Dynamic `import("/src/<mod>.js")` in an eval gives the live module. The
  eval harness SEEKS to --t before running - probe with --t 0 when a specific shot is broken.**

## Residuals accepted, not tasks

- s474 -> T99q done: (a) at f388 the ref's right-band tree base reads ~12-14 px lower than mine
  while the left band and the bell align - per-shot row-depth/placement family, a uniform footFix
  shift cannot fix a per-column difference; (b) at f456 the tree line reads 5-12 px high (needle-mask
  probe 12) - at the 12 px limit, accepted; (c) the S12 plume at 400-409 reads a shade brighter/
  whiter than the original's at the same area; (d) carried: the ref's S10 objects read DoF-blurred
  where mine are crisp at the same depth, and the original's S16 banner hold/jump is not reproduced.
- s473 -> T99q in progress: the ref's S10 objects read DoF-blurred where mine are crisp at the
  same depth (per-shot focus family, as S03/S12); the original's S16 banner hold/jump is not
  reproduced on purpose (done-when wants an even fall).
- s472 -> T99q: nothing judged beyond the above (no done-when sheets made in s472).
- s471 -> T99p done: (a) the snowman sliver at f172-174 stays hidden behind my left-edge tree
  where the original shows a 0-30 px sliver (the rows are the task's measurements; my foreground
  tree occludes the few visible px); (b) the gate at f178 sits behind my rider, lower in picture
  than the original's at that instant (jump framing family); (c) the far banner2026 cloth reads
  shorter than the original's at 178-184 (banner aspect = T13/T16 family, verified close-up);
  (d) the things gate now carries a 5th entry (the trunk foot's dark plum inside the bauble box,
  7%, line PASSes at cap 12) - the trunk foot is what the original shows, only darker.
- s470 -> T99p (superseded by s471: the items are judged and fixed): the strips hang on the BG2
  trees only and the near decor trees carry no snow band - the original carries none under its
  near trees either (f84 snow below the rim L 183-220), accepted.
- s469 -> T99o done: (a) the original's underside carries its own rim highlight and soft spatial
  gradient that the unlit spec model does not reproduce; (b) at f60 my deck reads ~+15 brighter in
  the red-mask mean and my rim line is pinker/thinner than the original's tan line; (c) the hat's
  brim reads tan-cream where the original's is whiter cream; (d) the beanie tag's text reads dark
  maroon on mine vs dark brown on the original; (e) at f222 the original's tail deck-top carries a
  spray plume mine lacks; (f) my prints are crisper and my pompom rounder than the original's.
- s467 -> T99n done: (a) the near specks read brighter on snow than the original's faintest
  specks; (b) the remake's flake density in the sky reads a touch sparser at S10 f333/f342;
  (c) the 7-9 px near glints of S13 match the original's own sparkles.
- s466 -> T99m done: (a) the needle mass reads darker and crisper than the original's soft DoF
  sage masses; (b) the white top reads as a cleaner spire; (c) the pads are a shade flatter;
  (d) the right tree's pads hug the picture's right edge.
- s465 -> T99k done: (a) the pad's quilt ridges read softer and wider; (b) the sole's 19 dark bars
  read finer; (c) the strap/buckle and trouser fold families as before.
- s462 -> T99j done: (a) the shade under the board is softer and thinner in a few frames; (b) the
  wreath's needles read spikier and brighter; (c) f40 snow grains read a shade rounder.
- s460 -> T99i done: the S13 churn reads fluffier/whiter; the house reads larger at 429-463.
- s458 -> T99h done: the laden green reads a shade darker; needles crisper.
- s457 -> T99g done: the f478 half-exited wreath sliver is absent; silhouette-top runs of +-30-150
  px at f474 and f482-487; behind still 12 of 62.
- s455 -> T99f done: needle tones +-10-21 per-shot light families; needles crisper everywhere.
- s454 -> T99e done: the thing/rider strips read thinner and harder-edged; the S12 furrow reads as
  a line with a white ridge; my S12 slope reads a shade brighter in the open snow.
- s452 -> T99d done: my glow spread is tighter; the wreath band read salmon at f333; per-shot
  framing family; the labels gate weakest x0.56.
- s451 -> T99c done: the laden green reads a shade darker; cushions popcorn-like; at f491 the
  original's trees are defocused while mine are in focus.
- s450 -> T99b done: the S12 shade bands read softer and a shade lighter in a few mid-k places.
- s449 -> T99 done: the S08 211 -> 212 cut still jumps the stocking scale 0.917 -> 1.
- s447 -> T97 done: the crown's chevrons read heavier than the reference's fine ribs.
- s446 -> the hat's lit side cannot track the reference's f367->f384 dimming with one static light.
- s445 -> T96c done: the fountain's core is a touch sparser; the remake's S13 rider reads larger.
- s444 -> T98 done: the f166/f167 hood-top offset is the per-shot rider-size family.
- s442 -> T96b done: wash magnitudes at f108/f198/f246/f285/f339/f406-410/f340; the f402 violet
  wash lighter than the original's.
- s440 -> per-row side vectors are measured asymmetries, not a global light direction.
- s439 -> at f150 (S06) the remake's board/boot yaw turns the strapped instep away from the
  camera; at f66/f225 the pads read stubbier and the boot smaller.
- s438 -> at f350-352 the original's fountain column is soft out-of-focus blobs.
- s436 -> the S12 (<418) boots read saturated navy; the remake's S12 pull-back starts ~4 frames
  later.
- s435 -> the soleDarkMat #241a1a renders a mid-brown slab; at some angles the trouser reads as one
  fused mass; the feet gate passes with 6 bad of 88: 211, 426, 435, 444, 483, 516.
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
- PRE-EXISTING: the rider reads ~1.1-1.18x large at the S01/S02 keys; at f42 the jacket silhouette
  sits ~8 px right; banner2026 at f0 projects ~35 px higher; S12 393-397 the rider reads
  larger/closer; S10 by-shot place 3.6%; S15 517/523 the rider is out of picture in BOTH films.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white;
do not "fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **s475: out/check-t22-base.log and out/check-t22-s475.log (69/69 each), out/t22-stageprobe.js, out/t22-boxprobe.js; the 13 shots/object/*.jpg sheets were ALL regenerated after the stage fix (only capybara and gift looked at so far); the 17 shots/strip/S*.jpg strips and the 17 shots/compare/S*.jpg compare sheets were regenerated on s475 and looked at.**
- **s474: out/t99q-footline.py (row-profile needle-base probe, cross-check only),
  out/t99q-sheet-tline-0388/0456.jpg (Z=1 grid + red line re-reads of the two tree-line frames),
  out/t99q-sheet-bauble-0336.jpg and -bauble2-0336.jpg (zooms; the first had a window outside the
  720-wide picture and reads black - x1 must stay <= 720), out/check-t99q-s474.log (69/69).
- **s473: out/t99q-sheet.py (usage: `python3 out/t99q-sheet.py FRAME x0 y0 x1 y1 Z g|− redY|− [tag]`
  -> out/t99q-sheet[-tag]-NNNN.jpg, ref above mine, grid every 10 px when `g`, red foot line on MY
  panel when redY), out/t99q-footprobe.js (per-shot foot-line probe; sed-substitute FRAMES_HERE and
  read the SHOT map), out/t99q-sheet-*.jpg + out/t99q-zoom-0300/0324.jpg (made + partly looked at),
  out/t99q-ref-fall-strip.jpg (ref 526-534 banner strip), out/t99q-stills-{1,2,3}.log,
  out/check-t99q-s473-base.log (69/69 at session start), out/t99q-bg2-before.js,
  out/t99q-plumes-before.js (the pre-regeneration backups for the diffs).**
- **s472: out/t99q-typed.txt (the generated text of every far-things table: five scene10 scenery
  rows, the scene3 row, the two track10 rows, plume12 as P0/P1), out/check-t99q-base.log.**
- **s471: out/t99p-sheet.py (the done-when pair maker), out/t99p-feet-*.jpg, out/t99p-gift-*.jpg
  (all looked at), out/check-t99p-s471.log and -s471b.log (69/69), out/t99p-band84-{ref,mine,
  mine2}.jpg, out/t99p-probe1.js.**
- **s470: shots/still/0058.jpg (the f58 smoke still). out/check-t99p-base.log.**
- **s469: out/t99o-green222.js, out/t99o-mat222.js, out/t99o-pw222.js, out/t99o-tail222.jpg,
  out/check-t99o-s469.log (69/69).**
- **s468: out/t99o-sheet.py (usage: python3 out/t99o-sheet.py board|hat FRAMES...; box + 25 px,
  3x, original above mine, missing keys clamped/interpolated), out/t99o-{board,hat}-NNN.jpg,
  out/check-t99o-{base,}.log.**
- **s467: out/t99n-flakes.py, out/t99n-crop.py (usage: python3 out/t99n-crop.py FRAME x0 y0 x1 y1
  -> out/t99n-crop-FRAME-x0-y0.jpg, 4x, original above remake), out/t99n-crop-*.jpg,
  out/check-t99n.log (69/69).**
- **s466: out/t99m-sheet.py, out/t99m-*.jpg, out/check-t99m-{base,}.log.**
- **s465: out/t99k-sheet.py, out/t99k-*.jpg, out/check-t99k-{base,}.log.**
- **s462: out/check-t99j-s462.log, out/t99j-f40-rim-{my,ref}.jpg.**
- **s461: out/t99j-sheet.py + out/t99j-{003..342}.jpg + out/check-t99j-s461-{base,}.log.**
- **s460: out/check-t99i-s460{,b}.log, out/solve-snow-s460.log, out/stills-s460.log,
  out/t99i-*.jpg.**
- **s459: out/t99i-sheet.py + sheets; out/check-t99i-base.log; out/plumesdata.before.js.**
- **s458: out/t99h/. s457: out/t99g-sheet.py, out/t99g-line.py, out/t99g-treeprobe.js,
  out/t99g-*.jpg, check logs. s456: out/t99g-scenery.mjs + .txt, out/t99g-smoke.js,
  out/t99g-probe2.js, check log. s455: out/t99f-sheet.py, out/t99f-needles.py, out/t99f-*.jpg,
  check logs. s454: out/t99e-sheet.py, out/t99e-*.jpg, out/t99e-probe10.js, check logs.
  s453: out/t99e-z2-424.jpg, out/t99e-half-424.jpg, out/t99e-scene.bak.js, check logs.
  s452: out/t99d/. s451: out/t99c/. s450: out/t99b-*.**
- **Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t 2.8` (seek is ASYNC and takes
  SECONDS; --t takes SECONDS or fN; timeout 240). `still fN --samples N` (several frames in ONE
  call), `compare Sxx`, `strip`, `object <name>`, `check` ~90 s, timeout 240, write
  out/check-*.log.**
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; keys exist only at measured key frames.
  shots/ and reference/frames NOT in git.