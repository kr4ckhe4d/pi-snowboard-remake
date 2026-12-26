# Handoff

## Current state (session 263 end)

**T41 is DONE and ticked [x]. Nothing is half-done. The next task is T42** (Shot 12, 2 of 2: the track,
behind-the-house, the powder, two shadows), then T47 (new, the grey contact-ring slab), T19/T20 tree polish,
T21, T44-T46, and finally T22.

What s263 did, in order:

1. Full check after the three s262 edits (`out/check-t41-r3.log`): **67/67 PASS**, feet back to 7/95 (454 gone),
   S12 colour 4.2, behind 2/62, shade/soft/pines/colour as baseline.
2. Looked at the four done-when composites that were on disk unviewed: `out/dw405.jpg`, `dw435.jpg`, `dw444.jpg`,
   `dw454.jpg` (stills regenerated after the crouch edit, so they carry all three s262 edits). Every present within
   a finger's width at all four; right trees sunlit green under thick snow without balls; domes behind the trees at
   454; no pale line in the remake. Three residuals found there (below).
3. `strip S12` looked at: runs evenly, nothing jumps or pops (hill trees move every frame, the strip is clean).
4. S12's snow field zeroed to factors 1 (backup `out/snow-field-backup-s263.js`), `scripts/solve-snow.mjs` run
   (52 s, three rounds): S12 cells 2.92, other shots 2.4-3.6 (`out/solver-s263.log`). Final check
   `out/check-t41-r4.log`: **67/67**, S12 colour 4.2, colour mean 6.8 worst 14.7 - nothing moved.
5. T41 ticked, T47 added, decisions logged, committed 9d7725f.

## The three residuals of the s263 look (do NOT re-chase inside a later task that does not own them)

- **Grey slab at the house foot in S12** (dw435/444/454, still f444 pixel (360,696) = (119,122,146) against snow
  (188,181,193) either side): it IS the contact ring (`lips` in src/main.js - clone of the ground material with
  vertex colours). Proven: hiding the vertex-coloured mesh at (-1.6,0,-20.4) removes it; hiding the ground mesh
  flattens the pixel; NOT a shadow (every directional light's shadow.intensity pinned to 0 -> unchanged); NOT any
  ground-shader block (forest / contact board / contact things / T15n / field / lump / bump / grain each patched off
  via onBeforeCompile -> unchanged; the patch mechanism verified by blacking the forest multiplier). Low cameras see
  the ring edge-on so it never showed before T41's high camera. Shared system + sits/touch/alike gates ride it ->
  **new task T47**. Do not fix it inside T42/T19.
- **Thin dark straight line right of the rider at 414-450** (the "endless line"): ~6-12 px wide, ~27 L darker than
  equal-brightness snow on both sides, world-continuous across it (no mesh crack), a ray from it toward the sun hits
  nothing, and none of the shadow maps or the ground-shader blocks above cause it (same bisect as the slab). It
  stays T42's accepted residual - T42 paints the real track over/instead of it. Diagnosis is CLOSED, do not re-run.
- **Unlit wreath/stocking ribbon text reads white-legible in S12** where the original's ribbon is plain (dw435/444/
  454). `info().glow` reads 0 at 435/454 -> the model's unlit text colour from T12/T14, not a T41 reset bug.
  Residual for a label-polish pass; the `labels` and `glow` gates pass.

## Verification state

- out/check-t41-r4.log = the last full check, 67/67 (baseline to beat: 67/67, out/check-t18e-r3.log). S12 colour
  4.2 (done-when <=5). feet 7/95, behind 2/62 (banner2026 x0.4/x0.3 at 414/426 ACCEPTED), shade 1/15 (S05),
  soft 1/91 (f9), pines 3/15, colour mean 6.8 worst 14.7 (f126).
- out/solver-s263.log = the S12 snow solver run (S12 cells 2.92). src/snow-field.js now carries the NEW S12 fit
  (max |log| 1.6 again, cells 2.92); the pre-zero field is out/snow-field-backup-s263.js.
- out/dwNNN.jpg = the nine done-when composites (all looked at); shots/strip/S12.jpg = the strip (looked at).

## Next step (exact): T42

1. Read T42 in .ai/tasks.md in full (the track spots, the powder, the two shadows, the key frames f402 f408 f417
   f429 f432 f438 f447). It re-keys the rider and ends with another solver run for S12's cells.
2. The track T42 paints must cover/replace the thin dark line above; the powder replaces S12's `spray` at the beanie
   bend (f398-414) with one cloud rising behind the board and drifting right, in hill units via the T41 rule.
3. One change at a time: `compare S12`, `compare S12 --zoom rider`, stills at the named frames, `strip S12` at the
   end; then the solver (from factors 1 for S12's cells, three rounds) and a full check (timeout 300, foreground).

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

Re-run it ONLY if a light in S01-S15 changes. T41 changed S12's light AND shade and s263 re-solved S12's cells from
factors 1 (2.92). T42 ends with another run for S12's cells. Zeroing one shot's field: replace its `data: [...]`
array with zeros (regex the `S12: { frames: [...], data: [` block up to `] },`), keep a backup in out/.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- `out/check-t41-r3.log`, `out/check-t41-r4.log` (67/67), `out/solver-s263.log`, `out/snow-field-backup-s263.js`.
- `out/dwNNN.jpg` - done-when composites for the nine frames; `out/crop435-line.png`, `out/crop444-housebase*.png`,
  `out/crop444-wreath*.png`, `out/crop459-housebase*.png` - the zoom crops behind the residuals above.
- `out/t41-page-test.mjs` (node) - hillview.js verification, ALL OK. `out/t41-shade-probe.mjs` + shade JSONs.
  GOTCHA: THREE Matrix3.elements is COLUMN-major; the probe's mul() reads rows as [e[r], e[3+r], e[6+r]].
- `out/check-t41-r1.log`, `out/check-t41-r2.log`, `out/compare-s12-t41*.txt`.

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
  s256 = T40; s257/s258 = T18e; s259-s262 = T41; s263 = T41 closed + T47 opened.