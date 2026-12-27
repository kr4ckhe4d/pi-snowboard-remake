# Handoff

## Current state (session 478 end) — T99r DONE, the film's last small round begins at T99s

T99r (snow brightness, rider rows S06/S09, scene 9 groove out + two furrows rows, scene 6 flank +
liftoff puff light/side) is `[x]` and fully verified:

1. **Snow brightness.** src/scene.js `snowFx.snowLow`/`snowHigh` uniforms wired as `uSnowLow`/
   `uSnowHigh` in the ground material's onBeforeCompile (declared in the fragment `#include <common>`,
   blend inserted in the `#include <opaque_fragment>` replacement BETWEEN the include and the glints:
   `l = dot(gl_FragColor.rgb, (.2126,.7152,.0722))`, `f = mix(low, high, smoothstep(.29,.41,l))`,
   `f = mix(f, min(f, (1.055,1.045,1.055)), smoothstep(.45,.56,l))`, `gl_FragColor.rgb *= f`).
   Ring/mound/track-strip clones share the onBeforeCompile. src/main.js `SNOW_BRIGHT` table per shot.
2. **Rider rows.** scripts/make-t49-data.mjs `T99R_POSE` applied AFTER T98_POSE: rows 135-142
   PREPEND to S06 and 266-272 APPEND to S09 (merge, so untouched rows cannot change); pose.js
   regenerated, git diff only the POSE_S06/POSE_S09 lines.
3. **Scene 9.** s09.js `fx: { groove: ... }` block OUT (it was the only fx entry; effects.js hides
   absPool + skips the carve when fx.groove is absent). New furrows rows at the END of the TABLE:
   `scene9_line` and `scene6_flank`, typed row-for-row from reference/last-round.json.
4. **Scene 6 flank / liftoff puff.** scripts/make-plumesdata.mjs loads reference/liftoff.json into
   `LIFT_PLUME` BEFORE the `const j =` formatter with the T99r overlay (light [1.12,.89,.84],
   side [1.6,.55]); plumesdata.js differs in exactly that one row.

**Verified this session (s478):** the remaining done-when pairs with red/cyan luminance overlays
(out/t99r-overlay.py: red = reference only, cyan = mine only, grey = match) plus the 4x stacked
crops - f137/f142 and f266/268/270/272: head+board fringes a few frame px, inside the 15 px limit;
f242/254/262: one thin faint line, no dark band; f167/168/169: shaded bank behind the board, soft
edges, no hard upright edge. Full `check` 69/69 exit 0 (out/check-t99r.log); diff vs the pre-change
baseline (out/check-t99r-base.log, 69/69) shows only absorbed-list growth inside PASS lines
(touch 8->9, feet 6->7, backdrop 15->14 places, bell hex on things/alike); no line that passed
fails. Snow gates hold: snow x1.28 (base x1.34), spray 3 over = the known f345/f512/f514 budget,
stay 2/2, ground 242/242, colour 4.4 mean / 11.2 worst.

## Done-when verified (do not redo)

- Snow-colour gate: 10/10 patches within 4 levels (s477; out/t99r-patches.json).
- All done-when pairs looked at: f135/137/138/140/142 and f266/268/270/272 (head+board inside
  15 px), f242/254/262 (thin faint line, no band), f167/168/169 (shaded bank, no hard edge).
- Furrows rows verified row-for-row against reference/last-round.json; pose.js rows verified;
  plumesdata diff = one row's light+side.
- `check` 69/69 exit 0 after all four items (out/check-t99r.log).

## Next step (exact): T99s, the golden bell of scenes 9 and 10

Read the task text in .ai/tasks.md (T99s) in full, then reference/bell.json (read only). Plan:

1. Write src/models/belldata.js with the numbers from reference/bell.json (tables: profile, brass,
   rim, raised_rings, engraved, bow, leaves, berries, ribbon, name, hollow, clapper,
   snow_ring_in_scenes_9_and_10). Everything painted: colours of the finished picture, through
   `invert` of src/models/body2.js, in as vertex colours; no light, no fog; one group turned 5.8
   degrees about y towards the camera.
2. Rebuild ONLY the `near` group in src/models/bell.js (its scale .874 stays); the far bell stays.
   Body turned from "profile" with a smooth curve, 144 steps round; brass table blended between
   points (over angle with a smoothstep), nearest value outside; dark lid (60,38,32) below; rim +
   five fine raised rings as thin tori; engraved thin lines .002 in front (dark + light beside);
   bow loops as cushions (edge outline, middle line "thick" in front, quarter-circle round between,
   thinner .45 and darker .42 near the knot, full from x .12/.11), velvet dark->light with light
   from upper left, soft folds out from the knot (a fifth lighter and darker), knot behind the
   loops' inner ends wide enough that no gap shows, tails hang down darker just below the knot;
   two holly leaves (flat cushions, light edge + veins) behind the bow, two berries in front of the
   knot; ribbon strip with two light border lines + short darker strip below + notched tail behind,
   every point two colours unlit/lit blended 0..1 by the name's glow (the number applyGlow in
   src/main.js sets); foot only in scenes 9/10: hollow disc multiplying the snow like src/furrows.js
   strips (no depth test, after the ground and before the things), a SCENE mesh not a bell part,
   taking the bell's place/turn/scale every frame at height 0; clapper shows a little under the rim;
   in scenes 9/10 the bell's snow ring (`lips.bell`) shrinks under the bell and the round contact
   spot is off.
3. Verify with the done-when pairs (original above mine, 4x): f268 (x 380-720, y 520-790),
   f274 (0-430, 310-800), f285 (40-450, 330-790), f291 (80-460, 360-790), f299 - outline of bow,
   leaves, ribbon, body and rim within 10 px; brass bright left with dark red reflection right; no
   pale strip between rim and hollow; no gap between loops and knot; ribbon cold and dark at f274,
   warm at f285/f291; f540 and f620 map bell looks right; `check` 69/69.
   Stills for those frames: render with `node tools/film.mjs still f268 f274 f285 f291 f299 f540
   f620 --samples 48` (stills are 4-digit shots/still/NNNN.jpg), crops with
   `python3 out/t99n-crop.py FRAME x0 y0 x1 y1`, overlays with `python3 out/t99r-overlay.py FRAME
   x0 y0 x1 y1 Z`.

After T99s: T99t (final film: `check --final` all 71, `render --samples 48 --side`, look at all 17
sheets, README + handoff, then goal_complete).

## Element -> frame map (verified s476 against reference/keys.json + audio/make-music.mjs)

capybara f60 (front three-quarter) / f351 (spin back); snowboard f150 top face, f174 plain crimson
underside; gift f66 (lit 62-87); snowman f105 (lit 102-119); bauble f144 (lit 142-169); stocking f222
(lit 217-234, touch); bell f284 (lit 284-302, boxes 282/291); wreath f333 (lit 323-339); beanie f384
(lit 380-406); house f456 (sign always lit; lit window 423-465, boxes 455/459); banner2026 f24
(S01 0-31, boxes 21/31); banner2027 f510 (digits lit 508-525); goggles/headphone cyan f450-463
(keys.json lit.goggles - the s475 draft's 455-463 was wrong); landscape f118/f240; snow texture
f150/f339; closing map: sharp 555-634, names read 560-618 (src/shots/s17.js T65), trail lights rise
f559-598 with the music run, defocus disc 636-642, greeting f648-674 (there is NO name-fade track in
src - the s475 draft line was wrong); sound: accent at every lit moment, rising run 18.62-19.94 s
(f559-598), final chord 21.2 s (f636).

## Rubric scores (final s476, all >= 4)

- Capybara 4 - same face/hood/goggles/clay look from every side; kept below 5 by the dark crescent
  beside the muzzle at strong yaw and the milky goggle veil at some angles.
- Things 4 - every detail of the table, crisp texts; kept below 5 by prints crisper than the
  original's DoF-soft ones, the beanie crown's chevrons heavier than its fine ribs and the house
  roof's tile/snow ratio browner than the original's (s476 note).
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

- **s478: T99s builds the bell from measured painted colours: run every table colour through
  `invert` (src/models/body2.js) and in as vertex colours on unlit geometry - the bell must NOT
  pick up scene light; the hollow is a scene mesh (furrows-strip style multiply, no depth test,
  after ground before things) that follows the bell's place/turn/scale at height 0 every frame,
  NOT a child of the bell group (else the snow ring grows with it).**
- **s477: this film's snow is BLUE-white - sunlit snow has b - r up to ~35, shade ~49. A "plain
  sunlit snow" patch mask must NOT demand r >= b; use lum > 100, sat < 60, b - r < 45, g - r < 25
  and a window fully masked in BOTH pictures (out/t99r-patches.json carries the ten windows).**
- **s477: furrows.js TABLE - new rows go at the END (w.seed = 4177 + wi*6151 is automatic);
  fractional frame anchors (239.4, 166.6, 169.6) are fine - update() interpolates between rows and a
  trailing strength-0 row fades the strip out; a row is drawn only while w.id === mod.id and
  fr[0] <= tf <= fr[last].**
- **s477: src/pose.js is GENERATED - row edits go in scripts/make-t49-data.mjs override tables
  (T86/T90/TYPED/T91/T98/T99R_POSE, applied in that order); a new shot's rows must PREPEND/APPEND via
  a merge so untouched rows cannot change; verify with git diff that only the intended POSE_ lines
  move and the other generated files stay byte-identical.**
- **s477: scripts/make-plumesdata.mjs loads reference/liftoff.json into LIFT_PLUME BEFORE the
  `const j =` formatter (the s461 in-place rule); the table-end block only reads LIFT_PLUME. In-place
  row edits still go in overlay blocks before `const j =`; new rows ALWAYS at the END.**
- **s477: the ground shader's T99r lift sits between `#include <opaque_fragment>` and the glints and
  multiplies gl_FragColor.rgb (linear, pre-ACES); the ring/mound/track-strip clones share the
  onBeforeCompile. Do not move it after the glints (the glints would get lifted too) and do not put
  it before the include (outgoingLight is not written yet).**
- **s475: stage("capybara") once showed a grey shell: a fresh makeCapybara() leaves the seat
  ellipsoid (body.userData.seat, pantsMat) at unit scale - applyShot sets that scale every frame
  (~0.125 x 0.05 x 0.106 at rest) - and the stage fit box counted the HIDDEN leg tubes
  (setFromObject does not skip invisible, s429). Fixed in src/main.js stage(): seat resting size +
  visible-only fit box. A fresh capybara on the stage still shows the rig's DEFAULT pose (legs
  hanging) because applyShot never runs on the stage - not a regression.**
- **s474: the row-profile needle-green base probe (out/t99q-footline.py) is a CROSS-CHECK only;
  judge the tree line on the Z=1 grid sheets with the probed foot line, never on the probe alone.**
- **s474: a 2x sheet's pixel x is frame x*2 + x0 (same for y): map object positions into FRAME
  coordinates - or probe with a colour mask - before calling an offset a miss.**
- **s473: the BG2 band group is PER SHOT (bgCache in src/background.js, window.__dbg.bgCache).
  A traverse for the first userData.bg2 group returns the WRONG shot's group. Probe per shot:
  bgCache.get(SHOT[frame]); out/t99q-footprobe.js carries a FRAMES_HERE + SHOT map to sed-substitute.**
- **s473: the tree-line (foot) judgement is full-res only; a dark-run column probe over both films
  is contaminated by white-pillow steps INSIDE the tree mass. Judge on Z=1 band crops (out/t99q-sheet.py).**
- **s473: footFix is NOT in the footRef mean (gen-background2.mjs): FOOT_FIX rows move only the
  footFix line of their shot; the foot/tops tracks and footRef stay.**
- **s472: the s10 scenery tables are typed with the FILE's natural widths (snowman 0.72 in scene10,
  gift w 0.74 in S05) - do not "unify". BASE_SCALE is EMPTY; SINK_SHARE applies to the NAMED objects
  of S10 only (the bauble PROP does not sink).**
- **s472: out/t99q-typed.txt holds the generated text of every far-things table - copy from it, do
  not re-type by hand; verify row-for-row against the JSON after typing.**
- **s472: the track10 furrow rows live at the END of the furrows TABLE (w.seed = 4177 + wi*6151;
  new rows get new seeds). The s10 fx.groove world curve is gone - effects.js hides its absPool when
  fx.groove is absent.**
- **s471: the firIn rim is wavy (0.02..0.09 above the snow) and firIn's foot carries the luminance
  floor 0.0018 - do not raise the floor and do not flatten the rim back to 0.0.**
- **s471: T99N_FN (t99n value noise) lives at the top of the T99p block in src/models/tree.js and
  is pasted into BOTH vertex and fragment common of every patched part. No backticks / ${ } inside
  (s375).**
- **s470: the tree-foot patch and the shade strips are NEW systems - the dark band under a tree may
  be the STRIP (a vertical quad multiplying snow + the tree's own bottom 9 px), not missing shade;
  strips are skipped where STRIP_K is 0 (S07/S08) or absent (S12, S16, S17, S01, S02) and hang on
  the BG2 trees only. The strip material is a RAW ShaderMaterial writing LINEAR colour into the
  half-float sceneRT with CustomBlending + transparent:false ON PURPOSE; no fog/tone-mapping chunks,
  no colour-space "fix"; no backticks / ${ } inside STRIP_VS/STRIP_FS (s375).**
- **s470: three r187 disables blending only when blending === NormalBlending && transparent ===
  false (WebGLState.setMaterial).**
- **s469: judging whether a deck-band feature renders: paint it on the LIVE map canvas, set
  map.needsUpdate, renderer.render, then gl.readPixels(x, canvasHeight - y - 1, 1, 1) - y is flipped.**
- **s469: f222 (and other between-key frames of a fast turn) can show the tail's UNDERSIDE in mine
  where the original shows the tail deck-top under its spray plume; probe the mid/nose deck first
  (washed mid-deck reads G ~69 where unwashed reads G ~0-5).**
- **s468: the board mesh's material array is [paint, wall, under], groups: strips 0-8 -> under,
  9 -> wall, 10-18 -> paint, 19 -> wall, 20-21 -> under. setBoardStyle returns early when the gates
  swap in the single ink material. The wall's colour is written in the mesh's onBeforeRender (it
  fires once per group, idempotent) - do NOT move it into setBoardStyle. The underside picture is a
  HALF-float DataTexture (Uint16Array, RGBAFormat, NoColorSpace, LinearFilter, 512 square, cached
  per variant; bright = frames 150-164 and 273-311 +-1e-6); do NOT switch to FloatType (linear
  filtering of 32F needs OES_texture_float_linear). boardVariantTex cache key "style#crimson[#pw]";
  the canvas's wall bands/bottom print/pzBot are GONE - do not re-add.**
- **s468: probing board colours: scan rows of the keys box for the red-dominant run
  (r > g+35 and r > bl+15) and compare means, or probe the underside centre against invert(row);
  the red-dominant mask is contaminated by the brown pole and tan soles in S15.**
- **s468: HAT_TONE is ONE shared uniform object (beanie.js export); main.js sets .value per frame
  from HAT_TONE_K (trackLinear with sentinel key [1000,0.8]; trackLinear returns 1 OUTSIDE keys).
  The crown's base and its 14 shells share crownBase.toneU; brim/pompom get fresh {value:1}.**
- **s467: the flake point size is capped at 4.0 px in src/snow.js and min() is continuous at 11.5 m;
  do NOT bring back a 26 px cap - sub-pixel points past ~15 m wipe the far speck field. The 7-9 px
  near blobs in S13 are glints (gmat, aSize*2095/z, uncapped) - a different system.**
- **s466: the opening pad grid winds INWARD: the outward normal is -n and the pad shade reads
  -(n . lightFrom). The tuft frost is the RAW amount above .6 (fr-.6), not normalised. S01's trees
  are ONE vertexColour mesh per tree in a group whose matrix is decomposed from makeBasis(right*sx, up*D/2, out*sx) each frame; the yaw/lean loop skips S01; the baubles' distance is treeD - (py > 300 ? 2.1 : 1.3) in S01, treeD - 1 in S02.**
- **s466: the powder veil is one 256 canvas painted pixel by pixel; T92.powder.rows still scale the
  plane and the old puff() helper survives only for cloudCanvas.**
- **s465: makePad's mapping divides by p = (|u|^2.6+|v|^2.6)^(1/2.6); keep the `p > 0 ? m/p : 0`
  guard or the geometry goes NaN. GLINT.S02 = 0 turns the ground shader's round glint dots off in
  S02 (the `uGlintD > 0` gate in src/scene.js); src/snow.js hides the twinkling Points in S02.**
- **s465: the sole's dark notch bars share one `isNotch` flag with the .0035 geometric inset; the
  bar mul is .45 on all three lower rows - do not let the 0.8 bottom tint back into the notch rows.**
- **s461: the T77b board-shade line reads the SHOWN board (b2g = tf < 32 ? b2s1 : tf < 50 ? b2s2 :
  null; mesh = b2g ? b2g.userData.mesh : bw.userData.mesh). makeBoard2 returns a GROUP whose mesh is
  in userData.mesh; the OLD slab is bw.userData.mesh (the strip ray uses the OLD slab - keep it).
  For tf >= 50 the SHOWN board is bw.userData.mesh (makeBoard, the material array).**
- **s461: plumesdata.js is GENERATED - in-place row edits go in an overlay block in
  scripts/make-plumesdata.mjs BEFORE `const j =`; new rows ALWAYS go at the END (uSeed =
  3.7 + idx * 11.13). T99j's overlay re-types the six pre-346 frames of S10; T99o's the S11 ridge's
  last four rows in place; T99q's the two S12 fan rows in place; T99r's the liftoff puff's light/side.**
- **s460: the S12 stills 0424-0454 are POST-solve-snow; the S13 stills 0455-0463 and all
  sheets/zooms predate it but SNOW_ONLY=S12 keeps the other shots' field entries. The 21 T99j, 31
  T99o (12 samples), 14 T99p feet + 8 gift and 37 T99q stills are listed in git history; tone is
  converged at 12 - re-render at 48 only if a judgement needs it.**
- **s459: the strip end fades live in thingShadeB.z (end fade m) / .w (start ramp m); the loop cuts
  at t > 1. The ninth strip's A/B/k are written per frame in main.js (slot 7); the house's k is
  per-frame too (HOUSE_SHADE_K); its A/B/w stay in scene.js THING_SHADE. The track strip's material
  follows ground.material.color AND .map in applyLight; its map uv comes from world position in the
  vertex shader (#include <uv_vertex> patch). TRACK_FAC no longer carries *0.965.**
- **s459: the ring has NO T47W and NO customProgramCachekey; its onBeforeCompile is the ground's and
  vertexColors=true gives it its own program. If a grey slab returns at f426-f444, the s385/s386
  history is in git (commit before 1f6c0d8).**
- **s458: the laden top cone is WIDER (radius .241 at base) and its needle side faces the camera's
  right (forest 0.87 -> 0.90). The laden turn lives in TWO places: build2 (`ly` field) and
  updateBackground (the per-frame tmpE line reads t.ly).**
- **s457: the band's k-stretch couples tops to foot: changing a foot track moves footRef (its mean)
  AND every top; footFix rows are NOT in that mean.**
- **s457: the per-column topmost-non-sky probe conflates DoF blur, objects and horizontal gaps -
  never judge the band or a tree's height with it alone.**
- **s457: S14 keys are 464/471/477/483/487 and S13's 455/459/463: between-key frames of the fast
  turn diverge from the original's camera; a prop placed between keys cannot be matched by world
  position alone.**
- **s456: a wrapped array literal WITHOUT the comma at the wrap parses as a MEMBER ACCESS - node
  --check PASSES and only a runtime probe shows it.**
- **s456: T99f's S11 laden marks and the S13/S14 foot rows live in scripts/gen-background2.mjs;
  `node scripts/gen-background2.mjs` regenerates src/background-data2.js. TOPS_FIX is EMPTY.**
- **s456: the behind gate sits at 12 of 62 (cap 15) with the mislabeled-ball misses baked in; only
  3 misses of budget left. footRef is the MEAN of the foot track.**
- **s455: the gate lines touch/things/track/pines absorb small luminance and sharpness shifts with
  large margin - read them as absorbed unless the cap is near. A green-dominant pixel mask over the
  top of the frame is contaminated by the wreath and laden trees.**
- **s455: my tree needles are crisper than the original's soft DoF masses even in untouched shots;
  the sharpness residual is a model family, not a per-shot lens miss.**
- **s454: the ground shader's uniforms live in the COMPILED program (onBeforeCompile), not on
  material.uniforms - probe with a temporary window.__tX handle. Before calling a dark band on the
  snow an artifact, look at the WHOLE frame.**
- **s453: in applyShot the board's world matrix is only final AFTER the ground trick; a ray from
  the camera is point = camera.position + dir * t.**
- **s453: the touch gate's "dark patch BESIDE the board" list carries 60 13, 144 21, 315 14, 392 16,
  444 11, 483 16, 487 11 and the missing-dark-line list 84, 204, 309, 315, 342, 498; do not weaken
  the rider shadow to fix a gate miss.**
- **s452: withLabel's 5th argument `quiet` zeroes the halo sprite and skips the shared labelLight;
  the sparkle grains orbit 0.16-0.36 m from the label - do not zero them for quiet labels. The
  wreath's label is quiet.**
- **s451: after splicing/replacing a geometry function, PROBE the geometry before judging a render
  (bbox/vertex counts per part).**
- **s450: the S12 forest shade is the slope-shade TABLE (src/slopeshadedata.js -> uShadeTex); a
  change to S12's geometric shade requires re-running solve-snow afterwards. The T99b bands are soft
  violet gradients - judge at FULL resolution.**
- **s448: trackLinear returns 1 OUTSIDE its key range; a "hidden until frame N" state must be
  anchored with explicit 0 keys.**
- **s446: the film's con step zeroes post-aces channels below ~.0098; calibrate by measuring
  deciles, never by hand-computing the pipeline.**
- **s445: gl_FragDepth is UNUSABLE in this GL. window.__film.seek(t) takes SECONDS and IS ASYNC;
  tools/film.mjs eval --t fN is the frame form. seek() clamps a shot's FIRST frame drawing to
  shot.from/30 + 1e-4.**
- **s443: the ground trick's jump window w = min(smooth01(tf-164.5), 1-smooth01(tf-185.5)) for
  [167,184]; re-tune S06 lift-off by measuring with out/t98-low.js, never by eye.**
- **s442: the spray gate's three-over budget is exactly used by f345/f512/f514; any new white field
  or veil frame needs a check re-run against these caps.**
- **s441: the plume quad's world position is uCamPos + rd*uDepth; the plume sheets are MESHES with
  .01x.01 geometry.**
- **s437: __dbg entries hang JSON.stringify; a cold Chrome can take > 120 s - give eval calls
  timeout 240.**
- **s434: padBand's section multiplies shortArc's px by hw and runs in reverse; tubeRings' `closed`
  flag wraps the section - only the pads pass it.**
- **s432: degenerating the S02 bleed band while its ramp is 0 makes `stay` count its first
  full-size frame as a mid-shot appearance.**
- **s431: GLSL ES rejects vec4(vec2, float). inverse(projection * view) = matrixWorld *
  inverse(projection). SHADE_BLOBS.S02 carries 8 ovals; SHADE_MAX is 16.**
- **s429: three r187's Box3.setFromObject/expandByObject does NOT skip invisible nodes.**
- **s426: stills are 4-digit shots/still/NNNN.jpg, reference frames 3-digit NNN.jpg.**
- **s425: the T42 band's tail collapse makes zero-area triangles; clamp every corner input in the
  fragment.**
- **s422: paintMat's VSH reads aMul/aMask; ANY geometry under it must carry them or renders BLACK.**
- **s412: the new board hangs as board2s1/board2s2; the OLD slab is board.userData.mesh (the strip
  ray uses the OLD slab - keep it that way).**
- **s407: the 3x LANCZOS sheets LIE about small parts: probe pixels with PIL at eval-projected
  coordinates before rebuilding a part. Judge head heights and soft shade bands at FULL res.**
- **s404: per-shot track/tree overrides live in scripts/gen-background2.mjs; reference/background2.json
  is READ-ONLY.**
- **s399: the `stay` gate measures HORIZONTAL movement only; the tree/hill band is RIGID.**
- **s398: src/sky-corners.js exports SKY_GRID; DO NOT run scripts/solve-sky.mjs.**
- **s393: N/30*30 lands on N or N+4e-14 - hard [N,N] windows need +-1e-6 epsilon.**
- **s389: thingH measured; scale = H/thingH is exact.**
- **s386: before bisecting a shader gate, MEASURE its input in JS first.**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the include NAME.**
- **s382: compare's banner2027 box is NOT the visible-mesh projection; trust compare/check.**
- **s381: a pose/occlusion flag read on a compare sheet (0.5 scale) can be false - verify full-res.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping.**
- **s376: fountain/furrows scratch regions are BASE = [0,3000,6000]; point sizes are PIXELS.**
- **s375: GLSL in src/*.js AND any .mjs generator lives inside JS strings - a backtick anywhere in
  a shader or comment terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST - run it as the LAST step of any snow-skin/oval change.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; traverse probes must filter .visible
  along the parent chain and skip Sprites; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; `compare`/`still` take f-PREFIXED
  frames; still writes shots/still/NNNN.jpg. Render is 720x1280 portrait.**
- **s365: `alike` cap is 2 misses. s367: a 6 px shader feature is invisible in 360x640 JPEG sheets.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; noCut keeps full albedo; materials already having emissive are
  SKIPPED; MeshBasicMaterial and raw ShaderMaterials are never touched (fillMat checks
  isMeshStandardMaterial/isMeshPhysicalMaterial); a mapped material's fill colour is frozen at init.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot is a miss
  (cap 2); stay SKIPS things, so thing scale windows are safe. It un-rotates every moved mesh by the
  MEDIAN bearing turn of the meshes present in both frames. Scenery props are marked thingPart and
  skipped.**
- **The `trees`/`forest`/`skyline` gates as in earlier handoffs.**
- **tools/film.mjs eval takes ONE expression (wraps the argument in parens): probes as
  `(async () => { ... })()`. window.__dbg carries scene/camera/THREE/renderer/film/bgCache;
  window.__film has seek/objects/rings; window.__rig carries {modules, rider};
  __fountain/__clouds/__furrows/__fx are debug handles. A Raycaster over the scene needs
  `rc.camera = camera`. Dynamic `import("/src/<mod>.js")` in an eval gives the live module. The
  eval harness SEEKS to --t before running - probe with --t 0 when a specific shot is broken.**
- **reference/keys.json is ONE huge line - use python json; keys exist only at measured key frames.**
- **Chrome only through tools/film.mjs; never kill by name; leave nothing running between checks.**

## Residuals accepted, not tasks (condensed carry-forward)

- s478: at f142/f266-272 my boots read sole-print where the original shows strap/side (board
  orientation family); the scene6_flank ridge sits ~25-90 px right of the original's flank left
  edge, which hides under the original's own plume (thinner in mine); the bell bow/ribbon offsets in
  the S09 overlays are the old near-bell model - T99s owns them.
- s477: at f15 the original has a bright sunlit mid-ground field (and its shade band has gone) where
  mine is flat lavender - the accepted S01 shade-band / lighting-layout residual; a per-pixel lift
  cannot create it. The done-when's f15 patch is the foreground field instead (decisions s477).
- s476/s475/s474: f388 ref right-band tree base ~12-14 px lower; f456 tree line 5-12 px high (at the
  12 px limit); S12 plume 400-409 a shade brighter; ref S10 objects DoF-blurred where mine are
  crisp; the original's S16 banner hold/jump not reproduced; f172-174 snowman sliver hidden behind
  the left-edge tree; the f178 gate sits behind the rider; the far banner2026 cloth reads shorter at
  178-184; the things gate carries a 5th entry (trunk foot dark plum inside the bauble box, line
  PASSes).
- s470/s469: the original's underside rim highlight and soft gradient not reproduced; at f60 my deck
  reads ~+15 brighter in the red-mask mean and my rim line pinker/thinner; the hat brim reads
  tan-cream vs whiter cream; the beanie tag dark maroon vs dark brown; at f222 the original's tail
  deck-top carries a spray plume mine lacks; my prints crisper, pompom rounder.
- s467: near specks brighter on snow than the original's faintest; remake flake density a touch
  sparser at S10 f333/f342; the 7-9 px near glints of S13 match.
- s466: needle mass darker/crisper than the soft DoF sage masses; white top a cleaner spire; pads a
  shade flatter; right tree's pads hug the picture's right edge.
- s465: pad quilt ridges softer/wider; sole's 19 dark bars finer; strap/buckle and trouser fold
  families as before.
- s462: shade under the board softer/thinner in a few frames; wreath needles spikier/brighter; f40
  snow grains a shade rounder.
- s460: S13 churn fluffier/whiter; house reads larger at 429-463.
- s458: laden green a shade darker; needles crisper. s457: f478 half-exited wreath sliver absent;
  silhouette-top runs +-30-150 px at f474/f482-487; behind 12 of 62.
- s455: needle tones +-10-21 per-shot light families; needles crisper everywhere.
- s454: thing/rider strips thinner and harder-edged; S12 furrow reads as a line with a white ridge;
  S12 slope a shade brighter in the open snow.
- s452: glow spread tighter; wreath band read salmon at f333; per-shot framing family; labels gate
  weakest x0.56.
- s451: laden green a shade darker; cushions popcorn-like; at f491 ref trees defocused, mine in focus.
- s450: S12 shade bands softer and a shade lighter in a few mid-k places.
- s449: S08 211 -> 212 cut still jumps the stocking scale 0.917 -> 1.
- s447: crown chevrons heavier than the reference's fine ribs.
- s446: the hat's lit side cannot track the reference's f367->f384 dimming with one static light.
- s445: fountain core a touch sparser; remake S13 rider reads larger.
- s444: f166/f167 hood-top offset is the per-shot rider-size family.
- s442: wash magnitudes at f108/f198/f246/f285/f339/f406-410/f340; f402 violet wash lighter.
- s440: per-row side vectors are measured asymmetries, not a global light direction.
- s439: at f150 the remake's board/boot yaw turns the strapped instep away from the camera; at
  f66/f225 the pads read stubbier and the boot smaller.
- s438: at f350-352 the original's fountain column is soft out-of-focus blobs.
- s436: S12 (<418) boots read saturated navy; the remake's S12 pull-back starts ~4 frames later.
- s435: soleDarkMat #241a1a renders a mid-brown slab; at some angles the trouser reads as one fused
  mass; feet gate passes with 6 bad of 88: 211, 426, 435, 444, 483, 516.
- s434: the ankle pad's 2.1-rad arc is centred on the toe; from rear-side frames only its rounded
  ends read.
- s432: the f44 y738-750 field's spread reads sd 18.9 against the wanted 10.
- s431: the remake's S02 background trees read sharper than the original's blurred masses.
- s430: the dark crescent beside the muzzle on strong-yaw frames.
- s429: the headphone ring glows cyan at f58/f66/f125; the goggle lens veil reads milky.
- s428: the original keeps a brighter teal goggle/hood rim at f470 than the spec .30.
- s427: the old jacket keeps its two drawcords and the zip puller. s426: the old string dots sit over
  the snow. s424: f38's lower glitter-crop band reads smoother; two pre-existing fixed bright dots.
- s423: the sun glow keeps +16/255 at 80-140 px; scene-1 powder fan clumpier.
- s421: at f42 the right gradient / hem-roll salmon reads ~1.3x stronger.
- PRE-EXISTING: the rider reads ~1.1-1.18x large at the S01/S02 keys; at f42 the jacket silhouette
  sits ~8 px right; banner2026 at f0 projects ~35 px higher; S12 393-397 the rider reads
  larger/closer; S10 by-shot place 3.6%; S15 517/523 the rider is out of picture in BOTH films.
- s476 (object sheets): the house roof's tile/snow ratio reads brown-tile-dominant on the stage and
  at top-down angles where the original's reads white-snow-dominant; at every in-film grazing angle
  the pattern family matches and compare reads inside limits - accepted. The wreath's thin dark
  skirt arc under the ring is the sits-gate piece (src/models/wreath.js ~320), hidden in film -
  stage-only artifact.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white;
do not "fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **s478: out/t99r-overlay.py (usage: python3 out/t99r-overlay.py FRAME x0 y0 x1 y1 [Z]; red =
  reference only, cyan = mine only, grey = match), out/t99r-probe142.py (face/board masks - the
  bauble edge contaminates them, overlays are the better judge), out/t99r-ovl-{142,266,268,270,272}.jpg.**
- **s477: out/t99r-patches.json (the ten snow patches), out/t99r-contact.jpg (10-frame contact
  sheet), out/t99r-f15-left.jpg, out/t99n-crop-{135,137,138,140,142}-80-440.jpg,
  -{266,268,270,272}-200-520.jpg, -{242,254,262}-0-540.jpg, -{167,168,169}-240-660.jpg (the
  done-when pairs, original above mine, 4x), out/t99r-stills.log, out/check-t99r-base.log (69/69
  pre-change baseline), out/check-t99r.log (69/69 post-change). Stills for f15..f600 (25 frames, 48
  samples) in shots/still/.**
- **s476: out/render-s476.log, out/check-t22-final.log (71/71), out/final-f{60,222,333,456,510,600,660}.jpg.**
- **s475: out/check-t22-base.log and out/check-t22-s475.log (69/69 each), out/t22-stageprobe.js,
  out/t22-boxprobe.js; shots/object/*.jpg (14 sheets); shots/strip/S*.jpg; shots/compare/S*.jpg.**
- **s474: out/t99q-footline.py, out/t99q-sheet-tline-0388/0456.jpg, -bauble-0336.jpg, -bauble2-0336.jpg.**
- **s473: out/t99q-sheet.py (usage: `python3 out/t99q-sheet.py FRAME x0 y0 x1 y1 Z g|− redY|− [tag]`
  -> out/t99q-sheet[-tag]-NNNN.jpg, ref above mine, 10 px grid, red foot line), out/t99q-footprobe.js.**
- **s472: out/t99q-typed.txt (generated text of every far-things table).**
- **s467: out/t99n-crop.py (usage: python3 out/t99n-crop.py FRAME x0 y0 x1 y1, 4x, original above
  remake), out/t99n-flakes.py.**
- **Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t 2.8` (seek is ASYNC and takes
  SECONDS; --t takes SECONDS or fN; timeout 240). `still fN --samples N` (several frames in ONE
  call), `compare Sxx`, `strip`, `object <name>`, `check` ~90 s, `check --final` needs
  out/remake.mp4, timeout 300, write out/check-*.log. `render --samples 48 --side` ~160 s for 675
  frames.**