# Handoff

## Current state (session 261 end)

**T41 is HALF-done ([~]). The wiring is COMPLETE and the page loads clean at S12; the full check
and the done-when frames are NOT yet run.** This session (s261) wired src/hillview.js (written and
node-verified in s260, commit 38dbc4d) into the page. Five files changed, all committed together:

1. **scene.js** - six edits: `import { SHADE_EW } from "./hillview.js";`; the `forest` handles right
   after `groundCut` (`{ h:{value:new THREE.Matrix3()}, on:{value:0}, ew:{value:SHADE_EW.map(([e,w])=>
   new THREE.Vector2(e,w))} }`); the three uniform assignments after `sh.uniforms.uBumpAmt`; the three
   declarations `uniform mat3 uForestH; uniform float uForestOn; uniform vec2 uForestEW[56];`; the
   forest-shade GLSL block inserted AFTER the T15n shade block (see the GLSL below); `forest` added to
   the buildScene return. The clones (ringMat, moundMat) share the same onBeforeCompile so they pick
   the handles up for free (main.js lines ~329/~456 assign `onBeforeCompile = ground.material.onBeforeCompile`).
2. **main.js** - `import { HILL_PRESENTS, rulePlace, forestMatrix, projectHill } from "./hillview.js";`;
   `forest` destructured from buildScene; the hill block inserted after the scenery loop and before
   `const scl = mod.scale || {}` (builds `hillScale`, runs rulePlace per HILL_PRESENTS, writes
   objects+extras position/visible, copies forestMatrix into forest.h, sets forest.on=1, else 0);
   the scale loop's `raw` now falls through scenS -> hillScale -> scl; the cloth condition accepts
   hillScale; the end reset loop skips `hillScale[name] !== undefined`; applyLight's
   `sun.shadow.intensity = tr(L.sunShadow, 0.5);` (tr already existed there); `window.__hill =
   { projectHill, rulePlace, forestMatrix, HILL_PRESENTS };` debug handle after `window.__contact`.
3. **background.js** - S12_TREES/S12_HILLS import dropped; `import { HILL_TREES, HILL_DOMES,
   updateHillDecor, hillTreeQuats } from "./hillview.js";`. The S12 branch now groups HILL_TREES by
   `(look, full, k%2)`, builds one InstancedMesh per part per group (partList = PARTS when full else
   ["fir","firIn","snow"]; castShadow false, receiveShadow true; `if (p==="fir"&&look==="sun")
   im.layers.enable(2);` frustumCulled false) + the 5 dome sphere meshes; stores
   `g.userData.hill = { trees, domes, zero }`. updateBackground: `if (g.userData.hill) {
   updateHillDecor(g, tf, camera); return; }` (the old hills/static code deleted).
4. **background-data.js** - the S12_HILLS and S12_TREES exports deleted (the file now ends at the BG
   object's `};`). Only background.js imported them; the scripts keep their own copies.
5. **s12.js** - `hillView: true` after `id`; the `groove` deleted from fx (spray kept); `sunShadow:
   trackLinear([[393,0.5],[414,0.5],[426,0.3],[435,0.12],[454,0.12]])` added to light; the cam pos/look
   keys 399/450/454 updated to (0.12 2.348 7.18)/(-1.54 2.474 -13.55)/(-1.59 2.026 -14.23) and
   (0.12 1.046 2.353)/(-1.54 0.883 -18.595)/(-1.59 0.592 -19.33) (match out/t41-page-test.mjs SPOS/SLOOK);
   the whole `place` and `scale` blocks deleted.

**Verified this session:** `node out/t41-page-test.mjs` ALL OK (8 test rows + 4 homography + round-trips;
67 trees, 9 presents, 56 ew). `node tools/film.mjs eval ... --t 14.2` returns shot S12, hillTrees 67,
hillDomes 5, house at (-1.8,-0.03,-20.78) (the rule's place; y is the sink). A `still f426 --samples 6`
(shots/still/0426.jpg) RENDERS the hill: forest shade dark on the left, snow-capped trees top-left,
house/wreath/stocking/snowman/2026-banner placed, rider on the snow. The new forest GLSL compiles (the
shade band is visible). NO console-error gate was run yet.

## What is HALF-done (the whole verification is the next step)

- **Run `node tools/film.mjs check > out/check-t41-r1.log 2>&1; tail -3 out/check-t41-r1.log`** (timeout
  300, foreground). Done-when: everything it passed before still passes (baseline 67/67, out/check-t18e-r3.log);
  **S12 colour <= 5** (baseline 5.2 - it must come DOWN); the nine frames f393 f399 f405 f414 f420 f426
  f435 f444 f454 looked at LARGE beside reference/frames/NNN.jpg (presents within a finger's width, sunlit
  green trees WITHOUT balls on the right, long soft shadows from the left from f417, domes behind the trees,
  NO pale line); `strip S12` runs evenly (nothing jumps or pops).
- **RISK (carry from s260): the three camera keys move the picture, so the RIDER's fitted pos keys may miss
  place at 399/450/454.** If place regresses there, refit the rider under the new cameras (prior tasks did
  exactly this); T42 re-keys him anyway but T41 must not regress place. The horizon gate improves with the
  new keys (f399 0.055->0.021, f450 0.025->0.013, f454->0.026, all < 0.06).
- **Investigate the far presents at f426:** the eval showed banner2026 at (24,0,-127) and snowman at
  (14,-91) - placed but very far - while beanie and bell WAIT at (0,-60,900). The house (-1.8,-20.78) and
  the rule are right, so this may be correct (those presents are out of the hill camera's view / the ray is
  shallow at f426) OR a bug. Compare against the original f426 and the place/behind gates before changing
  anything; do NOT "fix" the rule (it is node-verified).
- **At the very end run the snow solver for S12** (scripts/solve-snow.mjs, ~52 s, from factors 1, three
  rounds) per the task text - S12's light changes here (sunShadow track), so run it for S12's cells
  (~2.2 for its cells). T42 ends with another run.

## Two implementation decisions this session (log, do not re-litigate)

- **Hill trees use GROUP-LOCAL instance indices, not the global k the s260 sketch wrote.** background.js
  groups HILL_TREES by (look, full, k%2); each group's InstancedMesh has count = members.length, and each
  tree entry stores `k` = its index WITHIN the group (updateHillDecor's `im.setMatrixAt(t.k, ...)` then
  addresses the group's own slot). The quaternion still uses the GLOBAL index (`q: quats[m.k]`). This is
  the clean pattern (matches instanceTrees); the global-index + count=67 reading would leave degenerate
  zero slots. Verified rendering correct at f426.
- **The forest GLSL normalises the homography by its third component** (`vec2 hill = hl.xy / hl.z;`),
  matching out/t41-rule.mjs applyM (`/w`) and the page test's applyM3 (`out[0]/out[2]`). The s260 shorthand
  "fs = hl.z + ..." / "smoothstep(..., hl.x)" meant the NORMALISED hill coords (hill.x = hx, hill.y = hz);
  the committed block uses `fs = hill.y + 0.24*(hill.x+2)` and `smoothstep(fe-fw, fe+fw, hill.x)`. The
  bounded 56-loop picks feA/feB by `if (i==i0)` / `if (i==i0+1)` (GLSL ES 1.00 allows only loop-index
  uniform access). Do not "fix" the division or the transpose (decisions s260: Matrix3 is row-major, no
  transpose).

## Verification state

- No full check run this session (only eval + one still). Baseline to beat: 67/67 (out/check-t18e-r3.log);
  S12 colour 5.2, place 0.6%, behind 1/62 bad (S12 banner2026 399 9% - accepted residual; the hill rule
  should improve it).
- out/t41-page-test.mjs = the hillview.js verification (node). ALL OK. out/t41-rule.mjs = the offline recon
  rule + homography. Do not re-derive; hillview.js IS the port.

## Next step (exact)

1. `node tools/film.mjs check > out/check-t41-r1.log 2>&1; tail -3 out/check-t41-r1.log`. Read the S12
   colour, place, behind, horizon, steady, slope, side lines first.
2. `node tools/film.mjs compare S12` and stills f393 f399 f405 f414 f426 f435 f444 f454 beside
   reference/frames/NNN.jpg; fix the biggest difference per sheet (one change at a time).
3. `node tools/film.mjs strip S12` (runs evenly?).
4. Full check again; then the S12 snow solver.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify).
- In-page: `window.__film.objects` (the things), `window.__film.rings`, `window.__dbg = { decorCache,
  bgCache, scene, camera, THREE }`, `window.__hill`, `window.__trail`. NEVER JSON.stringify scene/camera
  (circular). Object.keys on a Map returns [] - use Array.from.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules/three - out/*.mjs tests can import src modules directly.

## Carry-forward gotchas (still apply)

- **T41 (s261): the wiring is done and renders; hillview.js is verified - do not re-derive, do not
  transpose the Matrix3, do not remove the homography's /.z. s = hz + 0.24*(hx+2); domes ignore the rule's
  p.y and stand on y 0 (posY = -0.3*scaleY, push 1.35x horizontal); hill trees cast no shadow; presents
  wait at (0,-60,900); trees cull u < -500 or u > 1220.**
- **T41 (s260/s259): the rule and homography were verified in out/t41-rule.mjs and out/t41-page-test.mjs.**
- **T18e (s258): the rim is instanced 3D lumps, NOT point sprites.** Lumps above the furrow band
  (y 0.012 + r*0.55); albedo #f5f1ee; crumbs 0.003-0.010 with the f524-527 gain ramps.
- **T18e (s257): the names' material colour is (1.55 1.38 0.84).** The star sprite is 64 px tip to tip,
  rays taper exp(-al/len*4.5). The furrow band's colour is the GROUND colour copied every frame; the band,
  ribbons, sparks and rim all discard beyond uEndZ (FURROW_END) - keep the discard.
- **T40 (s255/s256): the banner cloth's position.y is written EVERY frame by the scale loop** (baseY * s
  for scenery AND hill banners). The end-of-applyShot position reset loop skips scen AND hill names - keep it.
- **T43 stay drift (s254, accepted)**: `stay` reads 1 miss (S16 at 537, cap 2). Do NOT "fix". The STAY
  probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static tall decor back into
  a BG shot. S12 is left out of `stay` (film.mjs ~line 606).
- **T39 residuals (accepted)**: f530 right gate post just outside the remake's frame edge; map cloth
  emissive base (0.32,0,0.032) x clothEm. T39 place values must be functions/tracks; map block ORDER:
  extras copy position AFTER the lean shift, digit colour AFTER applyGlow(t).
- **T38 map trees: per-shot state lives on the wrapper `e`, never on the entry object `d`.**
- **T37 glints: the fragment's drawn pixel comes from vClip/w; only the glint's world point goes through
  uLensPV.** bandSlope's difference quotient is in NOISE CELLS (divide by 0.24), NOT metres.
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material;
  toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be GREEN.
  (The T41 "sun" look #808462 is olive - the task's measured table; if a tree gate calls it red-brown,
  adjust the look, not the gate.)
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; the contact line's five underside points use local
  (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027,488,496]];
  frames 141/378 have no keys boxes; 526 only banner2027; sheets reference/shots/Sxx.jpg (S10/S12/S15/S17
  a/b); reference/objects/<name>.jpg; reference/frames/NNN.jpg ZERO-PADDED TO THREE DIGITS. keys.json f399
  horizon is 0.15.
- S12 keys.json: boxes beanie at 393/399/405/414, house+wreath at 426/435/444/450/454, rider
  head/body/board at 393-414 + 426-454; `far` boxes bell 393-414, bauble 399-414, banner2026
  393/399/414/426, gift 405/414, snowman 414/426/450, stocking 426/444/450 (the `behind` gate).
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath
  323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick UNLIT frames.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are
  CLOSE-look gate loads. The map look is used ONLY by the map trees; S01-S15 never read it. T41 adds the
  "sun" look for the hill's right trees (S12 only); applyTreeShot does NOT scale "sun".
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM saturated pair.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner radius
  from the thing's outline AT LOAD; uv = world xz/800. Rings carry a CLONE of the ground material + a
  vertex-colour dark line - keep the clone's onBeforeCompile. uShadeCol is a SHARED handle written by
  setShade(id,col). MOUNDs (T37) work the same way. THE ALIKE GATE IS THE CONTRACT for thing albedos;
  change ONE thing albedo at a time.
- Vertex colours multiply into EVERY look's albedo - compensate per look. ExtrudeGeometry UVs are world
  x/y. The `touch` gate has TWO clauses; do not "fix" touch by touching tree or rider code.
- T18g specifics (all verified, do not reopen): JOINED probe inks head RED / body BLUE; `furn` stays in
  the torso-reparent list; strip() z = surf(q)+off; the lathe is 24-segment faceted - keep ribbon offsets
  >= 0.003; the neck tube rows order is load-bearing.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0; boot straps share C.strap at
  roughness 0.55, cords at 0.7. Any color filter on jacket furniture must use the RENDERED hex.
- Skin gate SPOTS are offsets from the T anchor in head-box fractions. In S02 the hood renders the
  jacket's tone by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the map - a
  change there moves S01/S02/S15/S16/S17 at once.
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in userData) and
  an albedo cut; `fillT: 0` kills the fill. Materials with userData.nofill are skipped (line 69). shadeFill
  is IDEMPOTENT (fillDone), so shared look materials filled by two groups are safe.
- GEO_CACHE in tree.js is keyed variant|lightsOut (and map|b) - geometry edits need a page reload.
- T40: the S06 gate's foot pixel is at or above the horizon in the original; the fy0 deviation in
  scenery.js is the fix - do not revert it.

## The solver - scripts/solve-snow.mjs (runs ~52 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. T41 changes S12's light (sunShadow track) - run the solver
for S12's cells at the end of T41 (about 2.2 for its cells). T42 ends with another run.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- `out/t41-page-test.mjs` - the hillview.js verification (node, ALL OK). `out/t41-rule.mjs` - offline recon.
- `out/t18e-ring.py`, `out/t43-strip.py`, `out/t43-stay.js`, `out/t40-cloth.py`, `out/s253-*`,
  `out/t37stills/`, `out/t38glint/`, `out/check-*.log`.

## Failed / closed levers (do not retry blind)

- T18e rim point sprites: CLOSED. T38 map tree picture width: CLOSED. T38 fringe droop: CLOSED. T37 glints: CLOSED.
- T35 backdrop: greener SPRIG_COLS + fir lift REVERTED; plump cushion REVERTED.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split.
- A STATIC S12 dome; the camera-hung turn track WAS the answer (T18h) - T41 replaces the S12 hill wholesale
  with the map hill + its own camera track; the turn-track code is gone from S12 now.
- T34: do not chase S08/S01 per-shot colour with more solver rounds (s238).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside the remake's frame edge: ACCEPTED residual (s253). T43 stay 0->1 drift: accepted.
- T40: the per-frame world place TRACK floats the gate's post - CLOSED by the scenery helper; the ~4 px
  cloth-y residual and the f165 occlusion sliver are ACCEPTED (s256).

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; T41 re-frames S12 and the hill rule
  may cure it - do not pre-chase.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18 review +
  face fix s208; s210-s241 in decisions.md; s242 = T37 recon; s246 = T37 closed; s250 = T38; s252/s253 = T39;
  s254 = T43; s256 = T40; s257/s258 = T18e; s259 = T41 recon; s260 = T41 hillview.js; s261 = T41 wiring done.