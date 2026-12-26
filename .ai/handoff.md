# Handoff

## Current state (session 260 end)

**T41 is HALF-done ([~]).** The page is still the OLD S12 (wall of trees + pale groove line).
What s260 added, committed 38dbc4d:

1. **`src/hillview.js` - written and VERIFIED in node** (`node out/t41-page-test.mjs`, pure node,
   no page): all 8 of the task's test rows reproduce to 3 decimals (393 beanie uv 251/783 -> place
   (-0.07, 0) scale 0.939; 399 bell 211/334 -> (-2.04,-18.53) 1.028; 405 beanie; 414 bell; 426
   house 91/696 -> (-1.8,-20.78) 1.171; 426 wreath 395/385 -> (1.85,-36.87) 1.124; 444 house; 454
   house 357/729 -> (-1.6,-20.25) 0.89), the 4 shade-homography rows reproduce, and
   rulePlace->forestMatrix round-trips. Exports: `F1` (640/tan(31.08 deg) = 1062), `projectHill(f,
   hx, hz)` -> {u, v, depth}, `rulePlace(f, camera, hx, hz, S, mode)` -> {p, s, on, u, v} (mode
   "present"|"tree"), `forestMatrix(f, camera)` -> THREE.Matrix3, `HILL_PRESENTS` (9 entries,
   beanie with its grow track), `HILL_TREES` (67 from mapTreeSource(): s = width/1.02, look dark
   when hx < 1.5 or key "582,6" else "sun", full on keys 258,26 / 325,22 / 413,20 / 582,6),
   `HILL_DOMES` (5), `SHADE_EW` (56 pairs), `updateHillDecor(g, tf, camera)`, `hillTreeQuats()`.
   HILL_CAM is the 21-key track() of the task text verbatim.
2. **Matrix3 orientation settled** (decisions s260): three's setValueM3 uploads elements WITHOUT
   transpose and Matrix3.set takes row-major arguments, so `new THREE.Matrix3().set(H[0..8])` with
   H the row-major flat homography makes the shader's `uForestH * vec3(x, z, 1)` the row-major
   product. Verified in the test's applyM3 (result[r] = sum_c te[3c+r]*v[c]). Do not transpose.
3. **Domes reading (A)** (decisions s260): rule scale applies to radius AND height - R = 1.35*R_h*
   s, scaleY = 1.35*H_h*s/0.7, posY = -0.3*scaleY, scale (R, scaleY, 0.4R), push horizontal.
4. **Hill banner cloth**: extend the scale loop's cloth foot-scale condition to hillScale entries
   too (decisions s260; not yet coded).

**scene.js is UNCHANGED** - s260's edit failed atomically (the T39 groundCut comment reads "the
closing map's end of the world - in S16 until f536 the snow stops at z 6.0 (nothing drawn beyond
it), so the sky begins right behind the trees", NOT "the end of the world of S16"). Re-do those
edits with the real anchors (lines ~128-131 groundCut, ~370-388 the T15n shade block ending
`float sh = 1.0 - keep; ... }`, ~478 the return, the uniform block after `uniform float
uBumpAmt;`, the onBeforeCompile assignments after `sh.uniforms.uBumpAmt = snowFx.bumpAmt;`).

## What is HALF-done (T41 - the whole wiring is the next step)

The module is done; wire it, in this order:

- **scene.js**: `import { SHADE_EW } from "./hillview.js";` + the forest handles after groundCut:
  `const forest = { h: { value: new THREE.Matrix3() }, on: { value: 0 }, ew: { value: SHADE_EW.map(
  ([e, w]) => new THREE.Vector2(e, w)) } };` + in groundMat.onBeforeCompile:
  `sh.uniforms.uForestH = forest.h; sh.uniforms.uForestOn = forest.on; sh.uniforms.uForestEW =
  forest.ew;` (the clones - ringMat, moundMat - pick them up for free) + declarations
  `uniform mat3 uForestH; uniform float uForestOn; uniform vec2 uForestEW[56];` + the fragment
  block AFTER the T15n shade block (the full GLSL is in .ai/decisions.md s260 and was drafted in
  s260: hl = uForestH * vec3(vWPos.x, vWPos.z, 1); fs = hl.z + 0.24*(hl.x+2); ft = clamp((fs -
  8.625)/0.25, 0, 55); bounded 56-loop picks feA/feB (no dynamic uniform indexing); fk = 1 -
  smoothstep(e-w, e+w, hl.x) mixed by ff; `diffuseColor.rgb *= mix(vec3(1.0), vec3(0.17, 0.28,
  0.42), fk * uForestOn);` gated by `if (uForestOn > 0.001)`) + `forest` in the return.
- **main.js**: `import { HILL_PRESENTS, rulePlace, forestMatrix } from "./hillview.js";`;
  destructure `forest` from buildScene; in applyShot AFTER the scenery loop (which ends
  `scenS[name] = at.on ? at.s : 1; }`) and BEFORE the scale loop (`const scl = mod.scale || {}`):
  `const hillScale = {};` then if mod.hillView, for each HILL_PRESENTS entry run
  `rulePlace(tf0, camera, spec.hx, spec.hz, spec.S * (spec.grow ? spec.grow(tf0) : 1), "present")`,
  write objects+extras position, `g.visible = cast.has(name) && at.on`,
  `hillScale[name] = at.on ? at.s : 1`; then `forest.h.value.copy(forestMatrix(tf0, camera));
  forest.on.value = 1;` else `forest.on.value = 0` (every frame, pure function of time). Scale
  loop: `const raw = scenS[name] !== undefined ? scenS[name] : hillScale[name] !== undefined ?
  hillScale[name] : scl[name];` and the cloth condition
  `(m.userData.baseY ?? 1.36) * (scenS[name] !== undefined ? s : 1)` -> also s for hillScale
  entries (decisions s260). End reset loop: `if (!mod.place?.[name] && !scen[name] &&
  hillScale[name] === undefined)`. applyLight: `sun.shadow.intensity = tr(L.sunShadow, 0.5);`
  (tr already exists there). Optional: `window.__hill = { projectHill, rulePlace, forestMatrix,
  HILL_PRESENTS };` debug handle.
- **background.js**: drop the S12_TREES/S12_HILLS import; import { HILL_TREES, HILL_DOMES,
  updateHillDecor, hillTreeQuats } from "./hillview.js" (PARTS, treeGeometry, lookMaterials,
  treeYaw are already imported). The S12 branch: build one InstancedMesh per part per (look, full,
  k%2) group of HILL_TREES (parts = PARTS when full else ["fir","firIn","snow"]; geos =
  treeGeometry(+variant, false); castShadow false; receiveShadow true; `if (p === "fir" && look ===
  "sun") im.layers.enable(2);` frustumCulled false) + the 5 dome sphere meshes (SphereGeometry(1,
  24, 16), MeshStandardMaterial snowColor*mod.snow, roughness 1, userData {nofill, fogKeep},
  receiveShadow true); store `g.userData.hill = { trees: HILL_TREES.map((e, k) => ({ ims, k, e, q:
  hillTreeQuats()[k] })), domes: HILL_DOMES.map(e => ({ m, e })), zero: new THREE.Matrix4().makeScale(0,
  0, 0) }` (ims = the group's part meshes array); keep shadeFill(g). updateBackground: replace the
  `g.userData.hills` block and the `g.userData.static` return with
  `if (g.userData.hill) { updateHillDecor(g, tf, camera); return; }` (delete the dead S12 hills/
  static code). Delete the S12_TREES/S12_HILLS exports from background-data.js.
- **s12.js**: delete the `place` and `scale` blocks and fx.groove (keep fx.spray - T42 replaces it
  with powder; `fx: { spray: [...] }` stays); cam pos keys 399 (0.12 2.348 7.18), 450 (-1.54
  2.474 -13.55), 454 (-1.59 2.026 -14.23); look keys 399 (0.12 1.046 2.353), 450 (-1.54 0.883
  -18.595), 454 (-1.59 0.592 -19.33); light gets
  `sunShadow: trackLinear([[393, 0.5], [414, 0.5], [426, 0.3], [435, 0.12], [454, 0.12]])`
  (trackLinear reads 1 outside [393,454] but S12 is exactly those frames); add `hillView: true`.
  The horizon gate improves: f399 0.055 -> 0.021, f450 0.025 -> 0.013, f454 -> 0.026 (all < 0.06).
- **check**: `node tools/film.mjs check > out/check-t41-r1.log 2>&1; tail -3 out/check-t41-r1.log`
  (timeout 300, foreground). Done-when: everything it passed before still passes; S12 colour <= 5
  (baseline 5.2 - it must come DOWN; the hill trees + shade + presents change the picture);
  f393 f399 f405 f414 f420 f426 f435 f444 f454 looked at large beside reference/frames/NNN.jpg
  (presents within a finger's width, sunlit green trees without balls on the right, long soft
  shadows from the left from f417, domes behind the trees, no pale line); strip S12 runs evenly.
- RISK: the three camera keys move the picture, so the RIDER's fitted pos keys may miss place at
  some S12 frames (399/450/454). If place regresses, refit the rider under the new cameras (prior
  tasks did exactly this); T42 re-keys him anyway but T41 must not regress place.
- At the very end run the snow solver for S12 (scripts/solve-snow.mjs, ~52 s, from factors 1,
  three rounds) per the task text - S12's own light changes here (sunShadow track), so run it for
  S12's cells (~2.2 for its cells).

## Verification state

- No check run this session (no page change yet - the module is node-verified only). Baseline:
  67/67 (out/check-t18e-r3.log). S12 colour 5.2, place 0.6%, behind 1/62 bad (S12 banner2026 399
  9% - accepted residual; the hill rule should improve it).
- out/t41-page-test.mjs = the page-module verification (node). ALL OK as of 38dbc4d.
- out/t41-rule.mjs = the offline recon rule + homography. Do not re-derive; hillview.js IS the port.

## Next step (exact)

1. scene.js: the six edits listed above (read the file first; the anchors are in s260 decisions).
2. main.js / background.js / background-data.js / s12.js as listed.
3. `node tools/film.mjs compare S12` and stills f393/f399/f405/f414/f426/f435/f444/f454 beside
   the originals; fix the biggest difference per sheet; then full check; then the S12 snow solver.

## What is coded (relevant; this session)

- src/hillview.js (new, committed 38dbc4d) - see Current state.
- (s259, committed b7f13f0, unchanged): src/shots/map-trees.js mapTreeSource(); src/models/tree.js
  "sun" look in lookMaterials (fir #808462 sprigTex 0.30, firIn #979c73 baseTex, snow #cbcbca,
  fillCol #545940; applyTreeShot does NOT scale "sun" - its fir stays at base, fine).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify).
- In-page pixel reads: after `await window.__film.seek(t,{samples})`, read the #film canvas via
  drawImage into an OffscreenCanvas + getImageData. `window.__trail` is the trail group (debug).
- The T43 strip metric: `python3 out/t43-strip.py shots/still/0560.jpg` (limit 65).
- NEVER JSON.stringify scene/camera (circular). Object.keys on a Map returns [] - use Array.from.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules/three (a dir with the r187 build) - out/*.mjs tests can
  import src modules directly (out/t41-page-test.mjs is the pattern).

## Carry-forward gotchas (still apply)

- **T41 (s260): hillview.js is verified - do not re-derive or transpose the Matrix3 (decisions
  s260). s = hz + 0.24*(hx+2); domes ignore the rule's p.y and stand on y 0; hill trees cast no
  shadow; presents wait at (0,-60,900); trees cull u < -500 or u > 1220.**
- **T41 (s259): the rule and the homography were verified in out/t41-rule.mjs; hillview.js is the
  port and passes the same rows.**
- **T18e (s258): the rim is instanced 3D lumps, NOT point sprites** - sprites read as beaded rows
  with black-ringed edges; do not revert. The lumps sit above the furrow band (y 0.012 + r*0.55);
  albedo #f5f1ee; crumbs 0.003-0.010 with the f524-527 gain ramps.
- **T18e (s257): the names' material colour is (1.55 1.38 0.84), NOT (1.55 1.38 1.05)** - do not
  revert without re-checking the gold gate.
- **T18e (s257): the star sprite is 64 px tip to tip but the rays taper exp(-al/len*4.5).**
- **T18e (s257): the furrow band's colour is the GROUND colour copied every frame** (third arg of
  trail.update); the SECT factors multiply it. The band, ribbons, sparks and rim all discard
  beyond uEndZ (FURROW_END track) - keep the discard when editing those shaders.
- **T18e (s257): the painted furrow's dark side renders ~8 L lighter than the original's shaded
  wall (ACES) - ACCEPTED**.
- **T40 (s255/s256): the banner cloth's position.y is written EVERY frame by the scale loop**
  (baseY * s for scenery banners - T41 extends this to hill banners). The end-of-applyShot
  position reset loop skips scen names - keep it (T41 adds the hill names to that skip).
- **T43 stay drift (s254, accepted)**: `stay` reads 1 miss (S16 at 537, cap 2). Do NOT "fix".
- **T39 residuals (accepted)**: f530 right gate post just outside the remake's frame edge; map
  cloth emissive base (0.32,0,0.032) x clothEm.
- **T39 place values must be functions/tracks**; map block ORDER: extras copy position AFTER the
  lean shift, digit colour AFTER applyGlow(t).
- **T38 map trees: per-shot state lives on the wrapper `e`, never on the entry object `d`.**
- **T37 glints: the fragment's drawn pixel comes from vClip/w; only the glint's world point goes
  through uLensPV.**
- **bandSlope's difference quotient is in NOISE CELLS (divide by 0.24), NOT metres.**
- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static
  tall decor back into a BG shot. (T41 replaces S12's hill with the map hill's own camera; the
  stay gate already leaves S12 out - film.mjs line ~605.)
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN. (The T41 "sun" look #808462 is olive - it is the task's measured table; if a tree gate
  calls it red-brown, adjust the look, not the gate.)
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; the contact line's five underside points use
  local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027,488,
  496]]; frames 141/378 have no keys boxes; 526 only banner2027; sheets reference/shots/Sxx.jpg
  (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg; reference/frames/NNN.jpg ZERO-PADDED TO
  THREE DIGITS. keys.json f399 horizon is 0.15 (Claude fixed it).
- S12 keys.json: boxes beanie at 393/399/405/414, house+wreath at 426/435/444/450/454, rider
  head/body/board at 393-414 + 426-454; `far` boxes bell 393-414, bauble 399-414, banner2026
  393/399/414/426, gift 405/414, snowman 414/426/450, stocking 426/444/450 (the `behind` gate).
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick UNLIT
  frames.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are
  CLOSE-look gate loads. The skirt's spec numbers are DEVIATED (s240). The map look is used ONLY
  by the map trees (map-trees.js list + mapEndDecor firs): S01-S15 never read it. T41 adds the
  "sun" look for the hill's right trees (S12 only).
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated pair.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner
  radius from the thing's outline AT LOAD; uv = world xz/800. Rings carry a CLONE of the ground
  material + a vertex-colour dark line - keep the clone's onBeforeCompile. uShadeCol is a SHARED
  handle written by setShade(id,col). MOUNDs (T37) work the same way. (T41's forest uniform rides
  the same onBeforeCompile, so clones get it for free.)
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
  skipped (line 69) - the furrow band AND the rim lumps carry nofill. shadeFill is IDEMPOTENT
  (fillDone), so shared look materials filled by two groups are safe.
- GEO_CACHE in tree.js is keyed variant|lightsOut (and map|b) - geometry edits need a page reload.
- **T40 (s255/s256): the S06 gate's foot pixel is at or above the horizon in the original**; the
  fy0 deviation in scenery.js is the fix - do not revert it.

## The solver - scripts/solve-snow.mjs (runs ~52 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. T41 changes S12's light (sunShadow track) - run the
solver for S12's cells at the end of T41 (about 2.2 for its cells). T42 ends with another run.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- `out/t41-page-test.mjs` - the hillview.js verification (node, ALL OK at 38dbc4d).
- `out/t41-rule.mjs` - the offline recon rule + homography (node). `node out/t41-rule.mjs`.
- `out/t18e-ring.py` - trail ring/groove/glow replica + `gold` metric; `out/t18e-rim-*.png`;
  `out/t18e-541-side.png`, `out/t18e-541-clip2.png`, `out/t18e-522-bottom3.png`.
- `out/check-t18e-r3.log` (67/67, session 258), `out/check-t18e-r2.log` (67/67).
- `out/t40-cloth.py`, `out/t43-strip.py`, `out/t43-stay.js` + `out/t43-stay-cur.json`,
  `out/t37-orig.json`, `out/check-t40-r2.log`, `out/check-t43-final.log`, `out/s253-*`,
  `out/t37stills/`, `out/t38glint/`.

## Failed / closed levers (do not retry blind)

- T18e rim point sprites: CLOSED (s258) - the instanced-lump version is the answer.
- T38 map tree picture width: CLOSED; the left-column f560 gap is an accepted residual (s250).
- T38 fringe droop at 0-20 deg: CLOSED. T37 glints both variants CLOSED.
- T35 backdrop: greener SPRIG_COLS + fir lift REVERTED; plump cushion REVERTED.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task
  texts (the T40/T44/T18e/T41 numbers are measurements/recipes, allowed).
- s229: vertical-only sky gradient cannot give S10's warm/cool split.
- A STATIC S12 dome; the camera-hung turn track WAS the answer (T18h) - T41 replaces the S12 hill
  wholesale with the map hill + its own camera track; the turn-track code stays for nothing in
  S12 any more (delete with the S12 branch).
- T34: do not chase S08/S01 per-shot colour with more solver rounds (s238).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside the remake's frame edge: ACCEPTED residual (s253).
- T43 stay 0->1 drift: accepted (s254).
- T40: the per-frame world place TRACK floats the gate's post - CLOSED by the scenery helper;
  the ~4 px cloth-y residual and the f165 occlusion sliver are ACCEPTED (s256).

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind` (T41 re-frames S12 anyway;
  the hill rule may cure it - do not pre-chase).
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; s210-s241 in decisions.md; s242 = T37 reconnaissance; s246 = T37
  closed (67/67); s250 = T38 CODED and closed; s252 = T39 code COMPLETE; s253 = T39 CLOSED;
  s254 = T43 CLOSED; s256 = T40 CLOSED (67/67); s257 = T18e CODED; s258 = T18e CLOSED (67/67);
  s259 = T41 recon (rule verified); s260 = T41 hillview.js written + node-verified (38dbc4d),
  wiring NOT started.