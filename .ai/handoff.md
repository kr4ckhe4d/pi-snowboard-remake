# Handoff

## Current state (session 257 end)

**T18e is CODED and the gates pass (out/check-t18e-r2.log: 67/67, errors none), but it is
[~] PARTIAL: two visual items of its done-when are left.** What landed this session:

- `src/trail.js` REWRITTEN for T18e: the old two-humped 3D groove (`buildGroove`, `buildBulbs`,
  `buildGlitter`, `buildStars` 64 random, old labels) is GONE. In its place:
  - the PAINTED furrow: a flat band at y 0.012 (`buildFurrow`), vertex factors from the task's
    SECT table (piecewise linear over the knots -1.6..1.6), negative side = the side the sun comes
    from (`SUN_H = (-0.953, 0.304)`), the section mixed toward a faint line (0.90 inside / 1.02
    outside) by `along = |tangent . sunDir|`, windings get dark factors 0.62 / bright 0.35 of the
    way (`sb` blends straight 0.145 half-width against windings 0.062, detected by walking back
    from the path end to the bend), both edges wander 0.13 hw (correlated noise), DoubleSide,
    material color copied from the ground colour every frame (`trail.update(tf, camera, color)` -
    main.js passes `ground.material.color`).
  - the near end clipped per frame: `FURROW_END` track 28.4 until f537, 25.9@541, 24.4@546,
    24.15@550+, written as `uEndZ` + fragment discard on the band, the ribbons, the sparks and the
    rim (straight piece lengthened 4.6 by `extendPath(path, 4.6)`).
  - the rough rim (`buildRim`): 5600 lumps (#e6dddb-ish, 0.007-0.023 m) at 0.93-1.17 hw and 900
    crumbs (0.004-0.014 m, up to 3 hw, biased to the near end) along the straight piece only,
    window f519-f539 (`uOpacity`), custom Points shaders with `uFocal`/`uEndZ`.
  - three light ribbons with the task's colours/falls: core 0.045 (1 0.78 0.50)x1.6 fall 0.7,
    glow 0.12 (1 0.62 0.22)x1.3 fall 3.2, wide 0.28 (1 0.50 0.17)x0.42 fall 1.7.
  - 2100 sparks (`buildSparks`): 78% at 0.02+0.20 r^1.3, 22% at 0.2+0.55 r^1.5, left/right,
    y 0.04, sizes 0.028-0.063 (12% 0.075-0.105), colour (2.7 1.9 1.25), brightness
    0.45+0.55 max(0,sin(3 t+phase))^2, gated by uShare like before.
  - the ten STARS (`STARS` table, `buildStars`): Points billboards unprojected onto the snow with
    the resting camera, 64 px tip to tip (aSize = 64*dist/focal), appear over 4 frames from their
    frame, fade with FADE_OUT, breathe 0.72+0.28 sin(0.45 f+phase); fragment: round glow
    exp(-r*5)*0.4 + core exp(-r*9)*0.5 + 8 rays (4 long, 4 short 0.65) exp(-pe^2*120)*exp(-al/len*4.5),
    colour ramp (255 255 205)->(240 225 130) added x (1.9 1.75 1.0).
  - the NAMES (`labelTexture`/`buildLabels`): Montserrat weight 500 (`FONT_SANS`, added to
    loadFonts in text.js), letters #fff2d0 over the same letters blurred #ffcf78 (blur 17 px = a
    quarter of the cap, half strength, twice), plane grown by the glow margin so the ink fills the
    measured box; material colour (1.55 1.38 0.84) - SEE decisions s257 for the 0.84 deviation.
- `src/scene.js`: `snowFx.bumpAmt`/`snowFx.bumps` handles + the ground shader block after the
  grain block: 12 bumps (x, z, radius, k; brighter x(0.7 0.7 0.62), darker x(1.25 1.15 0.85),
  k (d . sun) exp(-|d|^2)) + a faint wave of 0.03 (sines of wavelength 3.4/4.6/5.8 m), gated by
  uBumpAmt.
- `src/main.js`: `MAP_BUMPS` written into snowFx.bumps at init; `snowFx.bumpAmt.value =
  (S16||S17) ? 1 : 0` per shot; `trail.update(tf0, camera, ground.material.color)`.
- `src/trail.js` exports `MAP_BUMPS` (the 12 bump pixels unprojected to world, radius px -> m).

## What is HALF-done (the [~] of T18e)

1. **The rim reads as two beaded rows at f528** (out/check-r2 passed anyway - `furrow` and `map`
   do not measure the rim). shots/still/0528.jpg: the lumps at 0.93-1.17 hw show as discrete dots
   ~10-15 px apart along both edges instead of the original's crumbly continuous snow edge
   (reference/frames/528.jpg). Suspects to try, one at a time: the crumbs (900, nearBias, up to
   3 hw) are the sparse outer dots - dim/thin them; the rim lumps may render as isolated dots
   because their screen size (uFocal*aSize/dist) is small at f528's distance while uFocal is the
   DEFAULT 1718 (never written per frame in update() - add `c.material.uniforms.uFocal.value =
   focal` there); lower uOpacity a little and widen the lateral jitter so rows stop reading as
   lines. Look at f522/f528/f534 after the change.
2. **The done-when frames f522, f541, f640 were NOT looked at** (f528 looked, f560/f600 looked and
   fixed). Render them (`still f522 f541 f640 --samples 24`) and compare with
   reference/frames/NNN.jpg large: f541 tests the end-z clip mid-climb (25.9), f640 the blur +
   name/star fade (628-634).
3. Then tick T18e [x] (nothing else is left in it).

## Verification state

- `node tools/film.mjs check` = 67/67 (out/check-t18e-r2.log) AFTER the name colour and star
  fragment fixes. Baseline at session start was also 67/67 (out/check-t18e-base.log).
- Probe tools: `python3 out/t18e-ring.py <imgs>` (trail rings/groove/glow) and
  `python3 out/t18e-ring.py gold <imgs>` (the map gate's name-yellow metric: original 618 = 14.1,
  original 600 = 14.0, remake 600 now 14.3). Crops out/t18e-bot-{orig,rem}.jpg,
  out/t18e-star-{orig,rem}.jpg.
- Cross-section profiles (y=1000 at f560): original snow 83 / lip 88-91 / trough 61-63 / shoulder
  85-92; remake 83 / 87 / 70 / 84 - the painted dark side renders ~8 L lighter than the original's
  shaded wall (ACES); ACCEPTED (decisions s257), gates pass with it.

## Next step (exact)

1. Fix the rim beads (item 1 above), look at f528 (and f522/f534).
2. Look at f522/f541/f640 beside the originals (item 2).
3. `node tools/film.mjs check` (timeout 300, log out/check-t18e-r3.log) - must stay 67/67.
4. Tick T18e [x], commit.
Then T41/T42 (S12 is the map's hill), T44 (scenery helper ready: `sceneryAt(spec, f, camera,
naturalW)` + `SCENERY_W` in src/scenery.js; tables are the S04/S05/S07/S08/S11/S15 rows), T45,
T46, then T19-T21. One task per session.

## What is coded (relevant; this session)

- `src/trail.js` (rewritten, ~700 lines - read it top to bottom before touching it; the header
  comment lists every piece), `src/scene.js` (bump block + handles), `src/main.js` (4 lines:
  import, bumps init, bumpAmt, update arg), `src/text.js` (Montserrat 500 load job).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify).
- In-page pixel reads: after `await window.__film.seek(t,{samples})`, read the #film canvas via
  drawImage into an OffscreenCanvas + getImageData. Frame joins: stills fN/fN+1 + numpy abs diff.
- The T43 strip metric: `python3 out/t43-strip.py shots/still/0560.jpg` (limit 65).
- NEVER JSON.stringify scene/camera (circular). Object.keys on a Map returns [] - use Array.from.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.

## Carry-forward gotchas (still apply)

- **T18e (s257): the names' material colour is (1.55 1.38 0.84), NOT the task's (1.55 1.38 1.05)**
  - the recipe's blue renders `gold` 10.0 < the gate's 10.5 (ACES desaturates over-driven
    highlights); 0.84 renders 14.3 vs the original's 14.0-14.1. Do not revert to 1.05 without
    re-checking the `map` line.
- **T18e (s257): the star sprite is 64 px tip to tip but the rays taper exp(-al/len*4.5)** - the
  original's visible spikes span ~35-45 px at f600 (they breathe); fatter rays read as thick bars.
- **T18e (s257): the furrow band's colour is the GROUND colour copied every frame** (third arg of
  trail.update); the SECT factors multiply it. The band, ribbons, sparks and rim all discard
  beyond uEndZ (FURROW_END track) - keep the discard when editing those shaders.
- **T40 (s256): the banner cloth's position.y is written EVERY frame by the scale loop** (baseY * s
  for scenery banners). The end-of-applyShot position reset loop skips scen names - keep it.
- **T43 stay drift (s254, accepted)**: `stay` reads 1 miss (S16 at 537, cap 2). Probe data
  out/t43-stay-cur.json. Do NOT "fix" by moving the T39 windows.
- **T43 fringe residual (accepted)**: lobe counts are the task's typed 11/10/9/8/6/5.
- **T39 residuals (accepted)**: f530 right gate post just outside the remake's frame edge; map
  cloth emissive base (0.32,0,0.032) x clothEm - do not revert to the task's (0.045,0,0.026).
- **T39 place values must be functions/tracks**; map block ORDER: extras copy position AFTER the
  lean shift, digit colour AFTER applyGlow(t).
- **T38 map trees: per-shot state lives on the wrapper `e`, never on the entry object `d`.**
- **T37 glints: the fragment's drawn pixel comes from vClip/w; only the glint's world point goes
  through uLensPV.**
- **bandSlope's difference quotient is in NOISE CELLS (divide by 0.24), NOT metres.**
- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static
  tall decor back into a BG shot.
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; the contact line's five underside points use
  local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027,488,
  496]]; frames 141/378 have no keys boxes; 526 only banner2027; sheets reference/shots/Sxx.jpg
  (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg; reference/frames/NNN.jpg ZERO-PADDED TO
  THREE DIGITS.
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick UNLIT
  frames.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are
  CLOSE-look gate loads. The skirt's spec numbers are DEVIATED (s240). The map look is used ONLY
  by the map trees (map-trees.js list + mapEndDecor firs): S01-S15 never read it.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated pair.
- S12's tree group is STATIC in world (userData.static); the S12 HILL turns - keep that split.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner
  radius from the thing's outline AT LOAD; uv = world xz/800. Rings carry a CLONE of the ground
  material + a vertex-colour dark line - keep the clone's onBeforeCompile. uShadeCol is a SHARED
  handle written by setShade(id,col). MOUNDs (T37) work the same way.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift body).
- Vertex colours multiply into EVERY look's albedo - compensate per look.
- The `touch` gate has TWO clauses. Do not "fix" touch by touching tree or rider code.
- T18g specifics (all verified, do not reopen): JOINED probe inks head RED / body BLUE; `furn`
  stays in the torso-reparent list; strip() z = surf(q)+off; the lathe is 24-segment faceted -
  keep ribbon offsets >= 0.003; the neck tube rows order is load-bearing.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0; boot straps share C.strap at
  roughness 0.55, cords at 0.7. Any color filter on jacket furniture must use the RENDERED hex.
- Skin gate SPOTS are offsets from the T anchor in head-box fractions. In S02 the hood renders the
  jacket's tone by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the
  map - a change there moves S01/S02/S15/S16/S17 at once. T39's gate tracks touch the shared
  banner model.
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; `fillT: 0` kills the fill. Materials with userData.nofill are
  skipped (line 69) - the furrow band carries nofill.
- GEO_CACHE in tree.js is keyed variant|lightsOut (and map|b) - geometry edits need a page reload.
- **T40 (s255/s256): the S06 gate's foot pixel is at or above the horizon in the original**; the
  fy0 deviation in scenery.js is the fix - do not revert it.

## The solver - scripts/solve-snow.mjs (runs ~52 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. T18e touched S16/S17 snow shading via uBumpAmt
(S16/S17 only) - no S01-S15 light changed, so NO re-run was needed this session.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- `out/t18e-ring.py` - trail ring/groove/glow replica + `gold` metric (args: image paths; first
  arg "gold" switches mode); `out/t18e-bot-{orig,rem}.jpg`, `out/t18e-star-{orig,rem}.jpg` - the
  f560 bottom and f600 star crops; `out/check-t18e-base.log` (67/67), `out/check-t18e-r1.log`
  (1 fail: map gold), `out/check-t18e-r2.log` (67/67).
- `out/t40-cloth.py`, `out/t43-strip.py`, `out/t43-stay.js` + `out/t43-stay-cur.json`,
  `out/t37-orig.json`, `out/check-t40-r2.log`, `out/check-t43-final.log`, `out/s253-*`,
  `out/t37stills/`, `out/t38glint/`.

## Failed / closed levers (do not retry blind)

- T38 map tree picture width: CLOSED; the left-column f560 gap is an accepted residual (s250).
- T38 fringe droop at 0-20 deg: CLOSED. T37 glints both variants CLOSED.
- T35 backdrop: greener SPRIG_COLS + fir lift REVERTED; plump cushion REVERTED.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task
  texts (the T40/T44/T18e numbers are measurements/recipes, allowed).
- s229: vertical-only sky gradient cannot give S10's warm/cool split.
- A STATIC S12 dome; the camera-hung turn track IS the answer (T18h done, dome closed).
- T34: do not chase S08/S01 per-shot colour with more solver rounds (s238).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside the remake's frame edge: ACCEPTED residual (s253).
- T43 stay 0->1 drift: accepted (s254).
- T40: the per-frame world place TRACK floats the gate's post - CLOSED by the scenery helper;
  the ~4 px cloth-y residual and the f165 occlusion sliver are ACCEPTED (s256).
- **T18e (s257): the painted furrow's dark side renders ~8 L lighter than the original's shaded
  wall (ACES) - ACCEPTED, gates pass; do not chase it by darkening the SECT table without
  re-reading the mapGroove/furrow gates (cap 12 and across x0.5).**

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals
  ACCEPTED.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; s210-s241 in decisions.md; s242 = T37 reconnaissance; s246 = T37
  closed (67/67); s250 = T38 CODED and closed; s252 = T39 code COMPLETE; s253 = T39 CLOSED;
  s254 = T43 CLOSED; s256 = T40 CLOSED (67/67); s257 = T18e CODED, gates 67/67, rim beads +
  f522/f541/f640 look left.