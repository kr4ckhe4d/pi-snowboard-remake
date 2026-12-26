# Handoff

## Current state (session 243 end)

**T37 is HALF DONE.** Steps 1, 3, 4, 5, 6, 7 are CODED, committed (cfb6efd, 95368ca) and verified on
the page (no console errors; stills f9/f200 looked at: mounds read as mounds, soft dents, a few
glints, no brown stain). Step 2 (the solver) is WRITTEN but **NEVER RUN**. Last full check:
`out/check-t37-r0b.log` = **64/67** - the three fails (shade 10/15, spray 17/20, colour mean 9.1
worst f9 18.3) are EXPECTED with the field still all-1: they are what the solver fixes. `backdrop`
already improved 70 -> **50** of 359 (cap for done-when: 45). Baseline was 67/67
(`out/check-t37-base.log`, backdrop 70, colour 8.9 worst 15.5).

## What is coded (all verified against the page)

- `src/snow-field.js` - GENERATED, all-zero data (factor 1) for S01-S15; frames = every 6 from the
  shot's first frame + last frame (S01 7 keys ... S10 16 keys, 108 frames total). Seeded by
  `out/gen-snow-field.mjs`; the solver rewrites it.
- `src/scene.js` - `snowFx` handles returned from buildScene `{ glint, lump, fieldTex, fieldAmt,
  keyA, keyB, keyW, fieldH, lensPV }` + a 1x1 zero fallback texture; ground shader: `vClip`
  varying from `gl_Position.xy/w` (8,8 when w<=0), the uniform cubic B-spline field (6x15 per key,
  `snowFieldKey`, mixed by uKeyW between uKeyA/uKeyB), `bandSlope` lumps as BRIGHTNESS after the
  field block, glints injected after `#include <opaque_fragment>` (ghash hash, 3x3 cells, radius
  1.3+3.4h^4 px through uLensPV); grain amplitudes 0.08/0.12 for the 180/90 per metre sizes.
- `src/shades.js` - ONLY the S02 hand-typed list survives (the contract); everything else deleted.
- `src/main.js` - LUMP and GLINT per-shot tables; one DataTexture per shot (6 x 15*nKeys, RGBA
  float, nearest) built at init from SNOW_FIELD (data layout key->col->row->ch into texture
  row-major (key*15+row)*6+col); applyLight writes sun.shadow.intensity = L.sunShadow ?? 0.5,
  sky.shadow.intensity = L.skyShadow ?? 1, snowFx.lump/glint/field*/keyA/keyB/keyW (segment of tf0
  between frames, linear, clamped); applyShot captures `snowFx.lensPV = projectionMatrix *
  matrixWorldInverse` right after updateMatrixWorld (the UNSHIFTED pair - film.js lens() shifts
  afterwards, next applyShot's updateProjectionMatrix restores); `moundMat` = ground material clone
  without maps, onBeforeCompile shared, `userData.nofill = true` set EXPLICITLY (clone may not
  carry userData), swapped onto `userData.mound` meshes of the extras, colour synced in applyLight;
  `window.__snow = { fieldTex: Map, frames: Map, fx: snowFx }` debug handle.
- `src/models/banner.js` - the gate-post heaps are mounds: SphereGeometry(0.15, 28, 18), folded
  waves [0.16,4,0.7]/[0.10,10,2.1]/[0.05,21,4.0] radial, scale (1.25,0.78,1.15), y = max(y,0),
  normals blended 0.58 up + 0.42 own; `userData.mound = true`.
- `src/shots/s01..s15.js` - `skyShadow: 0` (ten shots got a new `light: { skyShadow: 0 }` object;
  S02/S07/S09/S12/S14 got the key inside their existing light). S16/S17 keep 1 until T38.

## The solver - written, unrun

`scripts/solve-snow.mjs` (+ `out/t37-orig.py`, whose `out/t37-orig.json` is ALREADY generated:
108 frames, 12 MB, linear cell averages + Lab + the L>45/chroma<36 criterion). It does: mask pass
(one eval: fills every fieldTex buffer with mask logs (log 0.15, 0, log 0.15), then per frame two
seeks - fieldAmt 0 and 1 - per-pixel ground test in LINEAR light, ground share per 20x20 cell);
then three rounds of (render pass -> per-shot least squares -> clip [-1.6,0.9] -> write
src/snow-field.js); then a final render + the mean Lab distance per shot. Details all in the file's
header comment: cells = ground share >= 0.97 AND original ok; target = log(currentFactorAtCell) +
1.35*log(orig*0.98 / yours); rows = cells (16 unknowns via the 4x4 B-spline weights of the two
keys), second differences across (4x15) and down (6x13) weight 1.0, neighbouring keys weight 1.5,
pull 0.02 to the shot median; CG on the normal equations (CSR, Jacobi), four IRLS solves weighted
1/(1+(err/0.12)^2).

**NEXT STEP, exactly:** `node scripts/solve-snow.mjs` in the FOREGROUND (timeout 900 s; five render
passes of 108 in-page seeks at samples 4 - measured ~12 ms per seek, so each pass is ~10-20 s -
plus the CG). It reads/writes src/snow-field.js and out/t37-orig.json; nothing else. Then
`node tools/film.mjs check > out/check-t37-r1.log 2>&1` and look: done-when needs backdrop <= 45
AND colour mean <= 7.5 AND everything the baseline passed to pass again (shade and spray and
colour must come back with the field). Then the six done-when stills f9 f108 f150 f200 f370 f506
looked at large beside the original (`node tools/film.mjs still fN --samples 16`, read the jpgs).
Expected cell Lab distances if the solver behaves: S01 4.0, S02 3.9, S03 3.0, S04 3.4, S05 7.9,
S06 3.3, S07 2.5, S08 2.8, S09 3.6, S10 3.0, S11 3.4, S12 3.0, S13 3.3, S14 2.4, S15 3.1.

If the solver misbehaves, in order: (1) inspect the written data - every value must be inside
[-1.6, 0.9] and the shots' medians near 0 while the field is all-1; (2) a render pass's JSON must
have 108 entries of 6912 numbers (mask pass: 2304 shares); (3) the CG residual - if a shot's fit
is wild, its cell rows may be too few (check the mask: ground share >= 0.97 cells should be the
open snow, a few hundred per frame); (4) do NOT loosen the clip or the IRLS weight - the task's
numbers were tried together.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, foreground, timeout 300, write to out/check-*.log.
- `node tools/film.mjs still fN --samples N` (shots/still/NNNN.jpg); `compare Sxx [--zoom rider]`;
  `strip Sxx`; `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with
  JSON.stringify; 180 s per run); `check --query notrees=1`.
- In-page pixel reads: after `await window.__film.seek(t, {samples})`, read the #film canvas via
  drawImage into an OffscreenCanvas + getImageData. MEASURED: ~12 ms per seek at samples 4 - a
  whole 108-frame pass fits in ONE eval call.
- NEVER put `window.__dbg` (or scene/camera) into a JSON.stringify - it is circular/huge and the
  eval dies with a confusing TypeError. `Object.keys` on a Map returns [] - use Array.from(m.keys()).
- Raycasts: THREE ignores `object.visible` on ancestors; `rc.params.Points.threshold = 1e-6`;
  `rc.camera = camera`. To remove geometry for a test ZERO THE INSTANCE MATRICES - never group.visible.
- `window.__dbg = { decorCache, bgCache, scene, camera, THREE }`; `window.__film = { seek, camera,
  objects, rings, info, stage, time, ... }`; `window.__snow` (field textures + fx, this task).
- Joined-gate iteration without a full check: `node tools/film.mjs eval "$(cat
  scripts/t18g-joined-all-eval.js)" --t 0` (~100 s). `CLOTH=1 node tools/film.mjs check`.
- Offline gate replicas in scripts/ (alike-replica, colour-delta, solve-shade, solve-sky, t18g-*,
  pines-replica, ...); out/t35-pts.py (4-point backdrop replica, runs ~0.5-1 ABOVE the gate's
  sampler - trust a full check for the final call); out/t37-orig.py (the solver's original cells).
- check.json conventions: skyline y in 360x640 space; forest masks 18x32 cells of 40 px over
  720x1280; the backdrop rule's printed list is a MEDIAN PER (shot, cell) GROUP; the spray gate
  counts 20x20 cells (36x64) where MINE is > 87 L AND > 4 L brighter than the original (so with
  skyShadow 0 and an all-1 field spray fails until the field darkens the shade again).

## Carry-forward gotchas (still apply)

- **bandSlope's difference quotient is in NOISE CELLS (divide by 0.24), NOT metres**: the metre
  quotient grows with f and every folded lump term sat on the +-0.35 clamp (snow gate x4.24, spray
  17/20). Cell quotient: snow x1.12, lump sum mean exactly 0, clamp never hit (measured in node).
  Do not "fix" it back.
- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static
  tall decor back into a BG shot. bg group build must stay a pure function of time.
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material;
  toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN (the gate side is satisfied - pines 2 of 15 - but the look wants green; the greener-albedo
  lever was tried twice and REVERTED (backdrop 73->74); with T37's field in place it is worth ONE
  retry with a full check afterwards - the field may absorb what blocked it before).
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; the contact line's five underside points use
  local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` =
  [[banner2027,488,496]]; frames 141/378 have no keys boxes; 526 only banner2027; sheets
  reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg;
  reference/frames/NNN.jpg ZERO-PADDED (000.jpg..674.jpg). The gates sample the reference frames
  live; the solver reads them from disk (out/t37-orig.py) but NEVER from the film page
  (403 + `stolen` tracking).
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick
  UNLIT frames.
- Tree model: recipe in tasks.md T18a; spruce firTip/quarter/notch pin the CLOSE model; fir albedo
  #8d918a and rims 2.9 are CLOSE-look gate loads. The skirt's spec numbers are DEVIATED (s240).
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated pair.
- S12's tree group is STATIC in world (userData.static); the S12 HILL turns - keep that split.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner
  radius from the thing's outline AT LOAD (quarter for six things, the snow-line triangle cut for
  bauble/snowman - T36); uv = world xz/800. Rings carry a CLONE of the ground material
  (`ringMat`, vertexColors on, shared onBeforeCompile) + a vertex-colour dark line - keep the
  clone's onBeforeCompile. The clone's colour is synced from the ground every shot in applyLight.
  uShadeCol is a SHARED handle written by setShade(id, col) from mod.shadeCol. MOUNDs (T37) work
  the same way (moundMat, nofill set explicitly, colour synced).
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift body).
- Vertex colours multiply into EVERY look's albedo - compensate per look.
- The `touch` gate has TWO clauses - the board clause and the things wide-patch clause. Do not
  "fix" touch by touching tree or rider code.
- T18g specifics (all verified, do not reopen): the JOINED probe inks head RED / body BLUE; head-set
  includes hood, rim tube, face, muzzle, carve shell, eyes, ears, tuft, cups, rings, goggle rim,
  stubs, lens. `furn` must stay in the torso-reparent list. strip() z = surf(q)+off; the lathe is
  24-segment faceted - keep ribbon offsets >= 0.003. The neck tube rows: 0 flap (ball+0.006),
  1 ring (ball+0.012), 2-8 cubic, 9 jacket - do not reorder without redoing the _ni skip condition.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0 (mat() converts); boot straps
  share C.strap at roughness 0.55, the cords at 0.7. Any color filter on jacket furniture must
  use the RENDERED hex, or match on geometry (cord ribbons: BufferGeometry with 20 positions in
  `furn`).
- Skin gate SPOTS are offsets from the T anchor in head-box fractions: hood [0.04,-0.53], face
  behind lens [0.04,-0.27], cheek [-0.2,0], muzzle [-0.09,0.1], T [0,0.13]. In S02 the hood renders
  the jacket's tone (#242955 + emissive #34394e @0.45) by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the
  map - a change there moves S01/S02/S15/S16/S17 at once. (T37's mounds changed all of them.)
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; a per-shot material override must save and restore that state.
  Materials with userData.nofill are skipped (line 69).
- GEO_CACHE in tree.js is keyed variant|lightsOut only - geometry edits need a page reload.
- The bright star at x345 y150 in S02 is the GOGGLE glint, not the sun: the T18c disc nudge
  [0.082,0.169,-0.982] is CLOSED and reversed (s02.js tracks the sun right).
- The old S02 shade list is CLOSED: the seven hand-typed blobs + shadeCol are the contract; T37
  KEEPS them (the only ellipses left) and the field comes on top. solve-shade.mjs is unused.
- bridgeLegs' two branches both read `mgLong`; TROUSER_MG { S02: 0.012, S05: 0.012 } default 0.05.
- The FEET probe standalone (out/t36-feet.js) disagrees with check's own FEET run on several
  frames - trust a full check for feet/spray verdicts.

## Failed / closed levers (do not retry blind)

- T36: uniform mg 0.012 on the long legs = feet 9-10 of 95; cuff tapers 0.45/0.50 REVERTED. The
  per-shot TROUSER_MG is the answer (decisions s241).
- T35 backdrop: greener SPRIG_COLS + fir lift = backdrop 73 -> 74, REVERTED (s239). Plump cushion
  = 73 -> 74, REVERTED. applyTreeShot off changes nothing. S09 needle factor 0.9 -> 1.0 REVERTED.
  Skirt on the shared trng stream: closed (s240). x0.72 on BG S09 entries 1/7 is the passing value.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split (T34's corners are the
  answer); t15n2 global refit worsens S01/S09/S10; shade fit gamma 1 and 0.4 both wrong (floor
  0.55 passed); do NOT reopen the shade SHAPE. The old T37 shade re-fit was REPLACED: the new T37
  deletes every shades.js ellipse except S02's under a picture-space snow field.
- A STATIC S12 dome; the camera-hung turn track IS the answer (T18h done, dome closed).
- s225-s228 lists: low 526 camera; ring discard-in-shader; lumpy lips; wreath sink 7.5%;
  stocking toe growth; fillCol #8a2a5e; snow albedo brightening; bell metal darkening; snowman
  knit darkening; pillow rings; tufts OFF; shade flat 0.9; stocking "mean of corner normals"
  SKIPPED; snow/cuff/knit albedos pinned (cuff #c9b0b6); no new blind levers in s224.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- T34: do not chase S08/S01 per-shot colour with more solver rounds (decisions s238).
- s243: the metre-quotient bandSlope (the handoff plan's literal code) - see gotchas; REVERTED to
  the cell quotient in the same session.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals
  ACCEPTED (decisions s225). The dome is DONE.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove the old
  f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget (accepted old misses, s240 list). S09 f249 sky-low accepted.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s241 in decisions.md; s242 = T37
  reconnaissance; s243 = T37 steps 1+3+4+5+6+7 coded, solver written unrun.

## Next task (exact)

1. `node scripts/solve-snow.mjs` (foreground, timeout 900). If it dies, read its stdout/stderr and
   the notes above; the mask pass and render passes are one eval call each (~10-20 s), the CG is
   in-process. It writes src/snow-field.js three times and prints the per-shot cell Lab distances.
2. `node tools/film.mjs check > out/check-t37-r1.log 2>&1` - need backdrop <= 45, colour mean
   <= 7.5, and shade/spray/snow/colour-back-to-pass (the baseline's 67). Anything else that fails
   is a regression from steps 1/3/4/5/6/7 - debug there, not in the solver.
3. The six done-when stills f9 f108 f150 f200 f370 f506 beside the original, looked at large.
4. Then tick T37 and move to T38 (read its full text in tasks.md; the closing map in three parts
   T38/T39/T18e).