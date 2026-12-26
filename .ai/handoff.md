# Handoff

## Current state (session 264 end)

**T42 is NOT started (no code changes). The next task is T42** (Shot 12, 2 of 2: the track, behind-the-house,
the powder, two shadows) - see "Next step" below for the exact plan. After T42: T47 (grey contact-ring slab),
T19/T20 tree polish, T21, T44-T46, and finally T22.

What s264 did, in order (recon only):

1. Baseline `node tools/film.mjs check` -> **67/67 PASS** (`out/check-t42-base.log`). This is the state to beat.
2. Read `.ai/tasks.md` T42 in full + T47 + T44-T46; read `reference/shots/S12a.jpg` and `S12b.jpg`.
   What the sheets show (for the track/powder/way work): the track is a thin groove line with crumbs in the snow,
   winding from the 2026 gate past the beanie/bauble/gift/snowman/stocking/wreath to the house; at 405/414 a soft
   white powder cloud behind the board at the beanie bend; at 426-454 the high camera with the house left and the
   track line running in from the right edge to the house foot; the rider passes BEHIND the house at 432-444
   (head over the left roof half, chimney in front); at 454 he is at the house's left, board under him, track
   ending under it.
3. No source file was touched. `git status` clean at commit time except this handoff + the tasks NOTE.

## Next step (exact): T42, in this order

1. **ENDLESS LINE first** (smallest, affects all shots): the board's contact shade counts only the part of the
   distance TOWARDS the camera, so away from the camera it never fades -> a thin dark line right of the rider at
   414-450. Fix per the task: divide the way away from the camera by 0.05 and take the length of all three parts
   together (towards, away, across). Find it in src/main.js (the contact shade / `tr(sunShadow)`-adjacent code or
   the contact board block in the ground shader); the s263 bisect proved it is NOT a shadow map and NOT any
   ground-shader block (forest/contact board/contact things/T15n/field/lump/bump/grain), so it is CPU-side
   distance math. Compare S12 + one other shot after.
2. **HIS WAY keys** in src/shots/s12.js: new `pos` keys 417 (-2.41 0.03 -1.14) | 420 (-1.29 -0.03 -9.87) |
   423 (-0.43 -0.08 -18.51) | 429 (-0.76 -0.08 -22.88) | 432 (-1.47 -0.05 -22.49) | 435 (-2.01 0 -21.84) |
   438 (-2.18 0.07 -21.22) | 441 (-2.09 0.14 -20.81) | 447 (-2.15 0.055 -20.48) | 449 (-2.24 -0.05 -20.6);
   keep your 426/444/450 if they differ. `riderScale` and `boardScale` same track: 1 until 420, 426 0.85,
   429 1.021, 432 1.061, 435 1.037, 438 0.994, 441 0.875, 444 0.85, 454 0.85. Then `compare S12 --zoom rider`
   and stills f429 f432 f438 f447 (he must pass BEHIND the house: head over left roof half, chimney in front).
3. **TRACK**: build the band ONCE on the hill (src/hillview.js has rulePlace/projectHill + HILL tables; add a
   TRACK builder there or a new module), middle through the task's 58 x z spots (rows every 0.015 along the curve,
   12 columns across at -0.13 -0.085 -0.062 -0.045 -0.022 0 0.022 0.045 0.062 0.085 0.11 0.15, + is to the left
   of the way down); bring every point into the scene with T41's rule EVERY frame at y 0.012, rows out of sight
   y -50; the band ENDS under his board: length along the curve per frame, smooth between, minus 0.05:
   393 20.4 | 396 20.52 | 399 20.58 | 402 20.68 | 405 20.71 | 408 20.83 | 411 21.33 | 414 21.76 | 417 22.51 |
   420 23.03 | 423 23.69 | 426 24.24 | 429 24.46 | 432 24.66 | 438 24.78 | 444 24.87 | 450 24.92 | 454 24.92.
   Material: clone of the ground's WITHOUT the maps (field, shade and lumps stay in), vertex colours, polygon
   offset -2 -4, DoubleSide. Factor q<1 per column (12 values) by kind A-F (six 12-value rows in the task text);
   q<1 -> red q, green q^1.04, blue q^0.86. Kind by length along the curve mixed evenly between the task's
   spot list (0E 0.36B ... 21.23F, F to the end). CRUMBS: within 0.085 of the middle fading to both sides,
   multiply by 1 + strength*c; c = sparse bright lumps 0.03 long each with a small dark side away from the sun,
   over a finer grain 0.016; strengths A 0.1 B 0.06 C 0.05 D 0.1 E 0.16 F 0.2. The track must COVER/replace the
   thin dark endless line at 414-450 (it is the residual the line lives in). Verify with `compare S12`, stills
   f402 f417 f429 f435 f447, `strip S12` at the end.
4. **POWDER** at the beanie bend REPLACES S12's `spray` (find `spray` in s12.js/effects.js): one cloud on the hill
   (T41 rule; heights/sizes in hill units x same factor), thrown f388-f405 at x z: 386 1.95 19.28 | 393 1.94 19.31 |
   396 1.92 19.34 | 399 1.88 19.39 | 402 1.8 19.45 | 405 1.72 19.48 | 408 1.56 19.52. 1500 soft puffs size
   0.020 x (0.6-1.4) growing to 1.9x, opacity 0.20 x (0.5-1), #fff0ec; each flies 11 frames x (0.7-1.3) in the
   direction 20 deg from +x towards -z, +-30, 0.02-0.24 far (random^1.4), parabola 0.04-0.27 high (far ones
   higher), fade in over first 0.08 and out over last 0.28 of flight. Plus 1200 sharp grains (0.0044, opacity
   0.55) and 180 (0.004, opacity 0.9) flying 1.5x as far. TWO particle pools need room for 4000 each. Pure
   function of t (src/rng.js seeds).
5. **BLUE SHADE** of the powder on the snow, hill coordinates: oval round (2.10 19.30), half axes 0.25 in x and
   0.14 in z (z + 0.15 (x - 2.10) instead of z), snow x (0.36 0.43 0.62) inside 0.45 of it, nothing outside 1.25;
   from f389 to f395, falls to 0.3 from f405 to f412, gone at f422. (Ground-shader block gated by frame range,
   like the T15n block in scene.js, or a decal mesh on the hill.)
6. **HOUSE ring footprint**: the house's contact ring follows roof/sills/porch -> grey pit at f444-463. Let it
   follow the walls: x -0.28..0.28, z -0.235..0.245 of the model (the ring's inner radius comes from the thing's
   outline AT LOAD - find where the house outline is built, src/main.js lips / models/house.js). NOTE: the
   ring's top-face-greys-from-high-view residual is T47's (s263 bisect: NOT shadow maps, NOT any ground-shader
   block; the vertex-colour ring at (-1.6,0,-20.4) IS it). Do the footprint change here; if a grey slab STILL
   shows at f435/444/454 after it, leave it for T47 and log it.
7. Finish: `strip S12`, then the snow solver for S12 (zero S12's `data` in src/snow-field.js to factors 1, keep a
   backup in out/, run scripts/solve-snow.mjs ~52 s, three rounds), then FULL check (timeout 300, foreground).
   Done-when: S12 colour <= 4 and the twelve frames f396 f402 f408 f411 f417 f423 f429 f432 f435 f438 f447 f454
   looked at large beside the original (PIL composite: original (0,0) + still (720,0) -> out/dwNNN.jpg).

## Verification state

- out/check-t42-base.log = session-264 baseline, 67/67 (same numbers as out/check-t41-r4.log: feet 7/95,
  behind 2/62, shade 1/15, soft 1/91, pines 3/15, colour mean 6.8 worst 14.7, S12 colour 4.2).
- out/check-t41-r4.log, out/solver-s263.log, out/snow-field-backup-s263.js still on disk.

## Carry-forward gotchas (still apply)

- **T41: shade edge = table edge - 1.6 with multiplier (0.32 0.42 0.58); ray-missing presents clamp at 160 m,
  off-picture ones wait; crouch 454 = 0.78; behind x0.4/x0.3 at 414/426 accepted. Do not "fix" the homography
  (exact), the /.z normalisation, or the Matrix3 row-major set() (no transpose - elements are column-major when
  reading). s = hz + 0.24*(hx+2); domes ignore the rule's p.y and stand on y 0 (posY = -0.3*scaleY, push 1.35x
  horizontal); hill trees cast no shadow; trees cull u < -500 or u > 1220; FULL_TREES (balls/lamps/trunks) = the
  four keys "258,26" "325,22" "413,20" "582,6" and it MATCHES.**
- **T41 wiring: scene.js forest uniforms + shade GLSL after the T15n block; main.js hill block + hillScale in the
  scale/cloth/reset loops + tr(sunShadow) + window.__hill; background.js groups HILL_TREES by (look, full, k%2)
  with GROUP-LOCAL instance indices (quaternion still global k); s12.js hillView + 399/450/454 cam keys (task's
  numbers - do not move) + sunShadow track.**
- **T47: the ring (`lips`) is shared by every shot; its geometry bakes the foot centre; lp.scale = thing scale *
  min(1,10/d); vertex colour ringBright 0.12 inner -> 1 outer; normals keep 30% horizontal. Change nothing there
  without the sits/touch/alike gates.**
- **T40: the banner cloth's position.y is written EVERY frame by the scale loop; the end-of-applyShot reset loop
  skips scen AND hill names - keep it.**
- **T43 stay drift: `stay` reads 1 miss (S16 at 537, cap 2); S12 is left out of `stay`. NEVER put static tall decor
  back into a BG shot.**
- **T39: place values must be functions/tracks; map block ORDER: extras copy position AFTER the lean shift, digit
  colour AFTER applyGlow(t). f530 right gate post just outside the frame edge: ACCEPTED.**
- **T38: per-shot state lives on the wrapper `e`, never on the entry object `d`.**
- **T37: the fragment's drawn pixel comes from vClip/w; only the glint's world point goes through uLensPV.
  bandSlope's difference quotient is in NOISE CELLS (divide by 0.24).**
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out. One-change-at-a-
  time in the alike loop; a fill floor's HUE tints any albedo on the same material; toneMapped:false decal materials
  flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be GREEN. The T41 "sun"
  look #808462 is olive - the task's measured table; if a tree gate calls it red-brown, adjust the look, not the gate.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; the contact line's five underside points use local
  (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027, 488,496]]; frames
  141/378 have no keys boxes; 526 only banner2027; sheets reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b);
  reference/objects/<name>.jpg; reference/frames/NNN.jpg ZERO-PADDED TO THREE DIGITS. keys.json f399 horizon 0.15.
  keys.json far boxes (the `behind` gate) live under each key frame's `far`: S12 bell 393-414, bauble 399-414,
  banner2026 393/399/414/426, gift 405/414, snowman 414/426/450, stocking 426/444/450; 435/454 empty, 420 missing.
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath 323-339,
  beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick UNLIT frames.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are CLOSE-look gate
  loads. The map look is used ONLY by the map trees; S01-S15 never read it. T41 adds the "sun" look for the hill's
  right trees (S12 only); applyTreeShot does NOT scale "sun".
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for labels/things;
  THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM saturated pair.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner radius from the
  thing's outline AT LOAD; uv = world xz/800. Rings carry a CLONE of the ground material + a vertex-colour dark line
  - keep the clone's onBeforeCompile. uShadeCol is a SHARED handle written by setShade(id,col). MOUNDs (T37) work
  the same way. THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time.
- Vertex colours multiply into EVERY look's albedo - compensate per look. ExtrudeGeometry UVs are world x/y.
  The `touch` gate has TWO clauses; do not "fix" touch by touching tree or rider code.
- T18g specifics (all verified, do not reopen): JOINED probe inks head RED / body BLUE; `furn` stays in the
  torso-reparent list; strip() z = surf(q)+off; the lathe is 24-segment faceted - keep ribbon offsets >= 0.003;
  the neck tube rows order is load-bearing.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0; boot straps share C.strap at roughness 0.55,
  cords at 0.7. Any color filter on jacket furniture must use the RENDERED hex.
- Skin gate SPOTS are offsets from the T anchor in head-box fractions. In S02 the hood renders the jacket's tone
  by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the map - a change
  there moves S01/S02/S15/S16/S17 at once.
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in userData) and an albedo
  cut; `fillT: 0` kills the fill. Materials with userData.nofill are skipped (line 69). shadeFill is IDEMPOTENT.
- GEO_CACHE in tree.js is keyed variant|lightsOut (and map|b) - geometry edits need a reload.
- T40: the S06 gate's foot pixel is at or above the horizon in the original; the fy0 deviation in scenery.js is the
  fix - do not revert it.

## The solver - scripts/solve-snow.mjs (runs ~52 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. T42 ends with another run for S12's cells (zero S12's field to
factors 1 first, backup in out/). Last run: s263, S12 cells 2.92 (out/solver-s263.log).

## Diagnostic tools (in out/, git-ignored but ON DISK)

- `out/check-t42-base.log` (67/67, the s264 baseline), `out/check-t41-r4.log`, `out/solver-s263.log`,
  `out/snow-field-backup-s263.js`.
- `out/dwNNN.jpg` - done-when composites for the nine T41 frames (all looked at); shots/strip/S12.jpg.
- `out/crop435-line.png`, `out/crop444-housebase*.png`, `out/crop459-housebase*.png`, `out/crop444-wreath*.png`
  - zoom crops behind the residuals.
- `out/t41-page-test.mjs` (node) - hillview.js verification, ALL OK. `out/t41-shade-probe.mjs` + shade JSONs.
  GOTCHA: THREE Matrix3.elements is COLUMN-major; the probe's mul() reads rows as [e[r], e[3+r], e[6+r]].

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify).
- In-page: `window.__film.objects`, `window.__film.rings`, `window.__film.info()`, `window.__dbg = { decorCache,
  bgCache, scene, camera, THREE }`, `window.__hill` (projectHill, rulePlace, forestMatrix, HILL_PRESENTS),
  `window.__trail`. NEVER JSON.stringify scene/camera (circular).
- Pixel column sampling inside one eval: `document.querySelector('canvas').getContext('webgl2')` then
  `gl.readPixels(x, H-1-y, 1, 1, ...)` right after `await seek(t,{samples:1})` works (same task, before composite).
  Patch a shader block in-page with `mat.onBeforeCompile = sh => { orig(sh); sh.fragmentShader = ...replace(...) };
  mat.needsUpdate = true;` (verified working). To pin a uniform: `Object.defineProperty(handle,'value',{configurable:true,get:...,set:...})`.
  GOTCHA: a traverse that assigns `sun = o` inside the loop keeps the LAST match - pin EVERY directional light's
  shadow.intensity, or match by position (-6,2.2,3.5) is the S12 sun.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules/three - out/*.mjs tests can import src modules.
- Side-by-side composites: PIL paste original (0,0) + still (720,0) into out/dwNNN.jpg.

## Failed / closed levers (do not retry blind)

- T18e rim point sprites: CLOSED. T38 map tree picture width: CLOSED. T38 fringe droop: CLOSED. T37 glints: CLOSED.
- T35 backdrop: greener SPRIG_COLS + fir lift REVERTED; plump cushion REVERTED.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split.
- A STATIC S12 dome; the camera-hung turn track WAS the answer (T18h) - T41 replaced the S12 hill wholesale.
- T34: do not chase S08/S01 per-shot colour with more solver rounds (s238).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside the remake's frame edge: ACCEPTED (s253). T43 stay 0->1 drift: accepted.
- T40: the per-frame world place TRACK floats the gate's post - CLOSED; ~4 px cloth-y residual + f165 sliver ACCEPTED.
- s262: the task's literal shade edge + (0.17 0.28 0.42) on flat snow: CLOSED (calibrated).
- s262: waiting for ray-missing presents: CLOSED (160 m clamp).
- **s263: the thin dark line's cause is NOT the shadow maps and NOT any ground-shader block (bisect closed); it is
  T42's track territory. The grey slab at the house foot IS the ring (T47). The unlit ribbon text is the model's
  colour. All three: logged, not to be re-diagnosed.**

## Blocked / not to re-prove (carry forward)

- S12 banner2026 size x0.4/x0.3 at 414/426: ACCEPTED residual of `behind`. Do not chase.
- S12 f454 soft-shadow fields and the wide soft mid band at 426: T42/T21 territory. Do not pre-chase.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18 review + face fix
  s208; s210-s241 in decisions.md; s242 = T37 recon; s246 = T37 closed; s250 = T38; s252/s253 = T39; s254 = T43;
  s256 = T40; s257/s258 = T18e; s259-s262 = T41; s263 = T41 closed + T47 opened; s264 = T42 recon only.