# Handoff

## Current state (session 262 end)

**T41 is still HALF-done ([~]). The wiring (s261) is complete and now VERIFIED once; this
session (s262) ran the verification, found and fixed the three regressions it showed, and
three edits sit ON DISK UNVERIFIED (no check run since the last one).**

What s262 did, in order:

1. `node tools/film.mjs check > out/check-t41-r1.log`: 66/67. The one fail is **feet** (8/95,
   new entry "454 S12 boots 64% trousers 0.18"; baseline 7/95 PASS, out/check-t18e-r3.log).
   behind went 1/62 -> 4/62 (banner2026 missing at 393/399, x0.4/x0.3 at 414/426); S12 colour
   5.2 -> 6.0 (per frame 435 6.8, 444 8.6, 450 10.6, 454 12). shade/soft/pines all carried
   S12 residuals.
2. Diagnosed the colour with out/t41-shade-probe.mjs + column profiles of the original frames
   vs stills: the shade HOMOGRAPHY is exact (house scene (-1.8,-20.8) -> hill (-2.09,20.49) at
   f426, depths positive everywhere); the task's edge table typed verbatim (e ~ -2.0..-2.9,
   w ~ 0.9-1.3, multiplier (0.17 0.28 0.42)) puts a half-plane band twice as wide and twice as
   dark as the original over the left half at 435-454 because our snow is flat while the
   original's forest stands on a ridge. F2 at S12 is 1758 (fov 40).
3. THREE EDITS (committed together as s262 partial):
   - **src/scene.js** shade GLSL: `float fe = mix(feA.x, feB.x, ff) - 1.6;` and the multiplier
     `vec3(0.32, 0.42, 0.58)` instead of `(0.17 0.28 0.42)`. Homography, s parameterisation,
     w, smoothstep and the 56-loop stay the task's.
   - **src/hillview.js** rulePlace: a present whose picture point is INSIDE the frame but whose
     ray misses the snow or caps is now CLAMPED at t = 160 (like trees/hills) instead of waiting
     at (0,-60,900); the off-picture clause (u <-170 / >890, v <-20 / >1400) still waits. The
     original shows the far 2026 gate at the horizon at 393-426, so waiting lost it.
   - **src/shots/s12.js** crouch track: `[454, 0.9]` -> `[454, 0.78]` (the new low camera folded
     the hem over the boots: feet 64% of 65%; head-board read 1.10 vs the original's 1.17).
4. Verified edits 1+2 with `compare S12` (out/compare-s12-t41r2.txt) and the full
   `check > out/check-t41-r2.log`: S12 colour 4.2 (done-when <=5), per frame 5 / 4.2 / 1.9 /
   2.1 / - / 5.1 / 4.9 / 5 / 5.3 / 5; behind 2/62; shade 1/15 (S12 off); soft 1/91 (f454 off);
   pines S12 needles off; colour mean 6.8 worst 14.7; everything else as baseline EXCEPT feet
   still 8/95 (edit 3 came after that check and is unverified).
5. Looked at five of the nine done-when frames large (composites out/dwNNN.jpg = original left
   / remake right, stills shots/still/NNNN.jpg at samples 12): 393, 399, 414, 420, 426 - every
   present within a finger's width, no pale line, tree row + domes read. 405/435/444/454
   composites are on disk, NOT looked at yet.

## What is HALF-done (the exact remainder of T41)

1. **Full check** `node tools/film.mjs check > out/check-t41-r3.log 2>&1; tail -3 ...`
   (foreground, timeout 300). Expect: feet back to 7/95 PASS (454 off the list), S12 colour
   ~4.2, behind 2/62, no other line moved vs out/check-t41-r2.log. If feet still fails at 454,
   the next lever is lean 0.08 -> 0.02 or boardYaw at 454 (do NOT move the camera keys - they
   are the task's numbers).
2. **Look at out/dw405.jpg, dw435.jpg, dw444.jpg, dw454.jpg** (already on disk; regenerate the
   stills first if a code edit happens). Done-when clauses to name per frame: every present
   within a finger's width, the right trees sunlit green under thick snow WITHOUT balls, from
   f417 on long soft shadows from the left, the domes behind the trees, no pale line.
3. **`node tools/film.mjs strip S12`** and look: runs evenly, nothing jumps or pops (the hill
   moves every frame; the strip is the place to catch a pop).
4. **The snow solver for S12** (scripts/solve-snow.mjs, ~52 s, from factors 1, three rounds -
   about 2.2 for its cells): S12's light changed in T41 (sunShadow track) and the shade changed
   in s262, so run it for S12's cells at the very end, then one last check.
5. Then tick T41 [x] and hand on to T42 (the track, behind-the-house, powder, the endless line -
   T42 also re-keys the rider and runs the solver again).

## Three decisions of s262 (log, do not re-litigate; written in .ai/decisions.md)

- **The shade edge/multiplier are calibrated, not the task's literals.** fe - 1.6 and
  (0.32 0.42 0.58): measured against reference/frames/426-454 column profiles. The task's
  literals give S12 colour 6.0 and a band L 28-60 where the original is L 50-150. Do not
  revert without re-measuring the columns; the homography, s, w, smoothstep and the 56-loop
  stay exactly the task's.
- **Ray-missing presents clamp at 160 m; off-picture presents still wait.** behind is 2/62:
  banner2026 at 414/426 read x0.4/x0.3 AS LARGE (flat snow puts the ray hit 2-3x farther than
  the original's slope); their positions match, so the done-when place clause holds. ACCEPTED.
- **crouch 454 = 0.78** (feet + posture). Unverified until step 1.

Residuals accepted and NOT to re-chase in T41: the wide soft mid-frame band at 426 (original
L ~142 across y 400-600 vs remake ~160) is tree-shadow/groove territory (T42/T21); the thin
dark contact line right of the rider at 414-450 is T42's "endless line"; slender tree
silhouettes = tree-model polish (T19/T20); bauble visible at 393 where keys lists no bauble
(`extra` passes, original shows a small gold-red thing at (345,385)).

## Verification state

- out/check-t41-r2.log = the last full check (66/67, feet). out/check-t41-r1.log = pre-fix.
  Baseline to beat: 67/67 out/check-t18e-r3.log. S12 colour 4.2 vs the done-when's 5.
- out/t41-page-test.mjs (node) = hillview.js verification, ALL OK (8 task rows + 4 homography
  rows). hillview.js IS the port - do not re-derive.
- out/t41-shade-probe.mjs reads out/shade-ew.json + out/shade-mNNN.json (captured with
  `film.mjs eval` calling window.__hill.forestMatrix(f, camera) and writing the JSON to a
  file). GOTCHA: THREE Matrix3.elements is COLUMN-major; the probe's mul() must read rows as
  [e[r], e[3+r], e[6+r]].

## Next step (exact)

1. check -> out/check-t41-r3.log; read feet, S12 colour, behind, shade, soft first.
2. look at dw405/dw435/dw444/dw454 (regenerate stills if code moved); fix the biggest visible
   difference per frame, one change at a time, re-compare.
3. strip S12.
4. full check again; then the S12 snow solver; one final check.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify).
- In-page: `window.__film.objects`, `window.__film.rings`, `window.__dbg = { decorCache,
  bgCache, scene, camera, THREE }`, `window.__hill` (projectHill, rulePlace, forestMatrix,
  HILL_PRESENTS), `window.__trail`. NEVER JSON.stringify scene/camera (circular).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules/three - out/*.mjs tests can import src modules.
- Side-by-side composites: PIL paste original (0,0) + still (720,0) into out/dwNNN.jpg.

## Carry-forward gotchas (still apply)

- **T41 (s262): shade edge = table edge - 1.6 with multiplier (0.32 0.42 0.58); ray-missing
  presents clamp at 160 m, off-picture ones wait; crouch 454 = 0.78; behind x0.4/x0.3 at
  414/426 accepted. Do not "fix" the homography (exact), the /.z normalisation, or the Matrix3
  row-major set() (no transpose - and remember elements are column-major when reading them).
  s = hz + 0.24*(hx+2); domes ignore the rule's p.y and stand on y 0 (posY = -0.3*scaleY, push
  1.35x horizontal); hill trees cast no shadow; trees cull u < -500 or u > 1220; FULL_TREES
  (balls/lamps/trunks) = the four keys "258,26" "325,22" "413,20" "582,6" and it MATCHES
  (balls render at 393).**
- **T41 (s261 wiring): scene.js forest uniforms + shade GLSL after the T15n block; main.js hill
  block + hillScale in the scale/cloth/reset loops + tr(sunShadow) + window.__hill;
  background.js groups HILL_TREES by (look, full, k%2) with GROUP-LOCAL instance indices
  (quaternion still global k); background-data.js has no S12_TREES/S12_HILLS; s12.js hillView
  + 399/450/454 cam keys (task's numbers - do not move) + sunShadow track, no place/scale.**
- **T41 (s260/s259): the rule and homography were verified in out/t41-rule.mjs and
  out/t41-page-test.mjs.**
- **T18e (s258): the rim is instanced 3D lumps, NOT point sprites.** Lumps above the furrow band
  (y 0.012 + r*0.55); albedo #f5f1ee; crumbs 0.003-0.010 with the f524-527 gain ramps.
- **T18e (s257): the names' material colour is (1.55 1.38 0.84).** The star sprite is 64 px tip
  to tip. The furrow band's colour is the GROUND colour copied every frame; the band, ribbons,
  sparks and rim all discard beyond uEndZ (FURROW_END).
- **T40 (s255/s256): the banner cloth's position.y is written EVERY frame by the scale loop**
  (baseY * s for scenery AND hill banners); the end-of-applyShot reset loop skips scen AND hill
  names - keep it.
- **T43 stay drift (s254, accepted)**: `stay` reads 1 miss (S16 at 537, cap 2). The STAY probe's
  `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static tall decor back
  into a BG shot. S12 is left out of `stay`.
- **T39 residuals (accepted)**: f530 right gate post just outside the frame edge; map cloth
  emissive base (0.32,0,0.032) x clothEm. T39 place values must be functions/tracks; map block
  ORDER: extras copy position AFTER the lean shift, digit colour AFTER applyGlow(t).
- **T38 map trees: per-shot state lives on the wrapper `e`, never on the entry object `d`.**
- **T37 glints: the fragment's drawn pixel comes from vClip/w; only the glint's world point goes
  through uLensPV.** bandSlope's difference quotient is in NOISE CELLS (divide by 0.24).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry
  out. One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN. The T41 "sun" look #808462 is olive - the task's measured table; if a tree gate calls
  it red-brown, adjust the look, not the gate.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; the contact line's five underside points use
  local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027,
  488,496]]; frames 141/378 have no keys boxes; 526 only banner2027; sheets
  reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg;
  reference/frames/NNN.jpg ZERO-PADDED TO THREE DIGITS. keys.json f399 horizon is 0.15.
  keys.json far boxes (the `behind` gate) live under each key frame's `far`: S12 bell 393-414,
  bauble 399-414, banner2026 393/399/414/426, gift 405/414, snowman 414/426/450, stocking
  426/444/450; 435/454 empty, 420 missing entirely.
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick
  UNLIT frames.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9
  are CLOSE-look gate loads. The map look is used ONLY by the map trees; S01-S15 never read it.
  T41 adds the "sun" look for the hill's right trees (S12 only); applyTreeShot does NOT scale
  "sun".
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated pair.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner
  radius from the thing's outline AT LOAD; uv = world xz/800. Rings carry a CLONE of the ground
  material + a vertex-colour dark line - keep the clone's onBeforeCompile. uShadeCol is a
  SHARED handle written by setShade(id,col). MOUNDs (T37) work the same way. THE ALIKE GATE IS
  THE CONTRACT for thing albedos; change ONE thing albedo at a time.
- Vertex colours multiply into EVERY look's albedo - compensate per look. ExtrudeGeometry UVs
  are world x/y. The `touch` gate has TWO clauses; do not "fix" touch by touching tree or rider
  code.
- T18g specifics (all verified, do not reopen): JOINED probe inks head RED / body BLUE; `furn`
  stays in the torso-reparent list; strip() z = surf(q)+off; the lathe is 24-segment faceted -
  keep ribbon offsets >= 0.003; the neck tube rows order is load-bearing.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0; boot straps share C.strap at
  roughness 0.55, cords at 0.7. Any color filter on jacket furniture must use the RENDERED hex.
- Skin gate SPOTS are offsets from the T anchor in head-box fractions. In S02 the hood renders
  the jacket's tone by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and
  the map - a change there moves S01/S02/S15/S16/S17 at once.
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; `fillT: 0` kills the fill. Materials with userData.nofill are
  skipped (line 69). shadeFill is IDEMPOTENT (fillDone).
- GEO_CACHE in tree.js is keyed variant|lightsOut (and map|b) - geometry edits need a reload.
- T40: the S06 gate's foot pixel is at or above the horizon in the original; the fy0 deviation
  in scenery.js is the fix - do not revert it.

## The solver - scripts/solve-snow.mjs (runs ~52 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. T41 changes S12's light (sunShadow track) AND the
shade (s262) - run the solver for S12's cells at the end of T41 (about 2.2 for its cells).
T42 ends with another run.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- `out/t41-page-test.mjs` - the hillview.js verification (node, ALL OK). `out/t41-rule.mjs` -
  offline recon. `out/t41-shade-probe.mjs` + `out/shade-ew.json` + `out/shade-mNNN.json` - the
  shade map probe (column-major!).
- `out/dwNNN.jpg` - done-when composites (original | remake) for the nine frames;
  `out/crop393*.jpg`, `out/crop399.jpg` - zoom crops.
- `out/check-t41-r1.log`, `out/check-t41-r2.log`, `out/compare-s12-t41.txt`,
  `out/compare-s12-t41r2.txt`. `out/t18e-ring.py`, `out/t43-strip.py`, `out/t43-stay.js`,
  `out/t40-cloth.py`, `out/s253-*`, `out/t37stills/`, `out/t38glint/`, `out/check-*.log`.

## Failed / closed levers (do not retry blind)

- T18e rim point sprites: CLOSED. T38 map tree picture width: CLOSED. T38 fringe droop: CLOSED.
  T37 glints: CLOSED.
- T35 backdrop: greener SPRIG_COLS + fir lift REVERTED; plump cushion REVERTED.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task
  texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split.
- A STATIC S12 dome; the camera-hung turn track WAS the answer (T18h) - T41 replaced the S12
  hill wholesale with the map hill + its own camera track.
- T34: do not chase S08/S01 per-shot colour with more solver rounds (s238).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside the remake's frame edge: ACCEPTED residual (s253). T43 stay
  0->1 drift: accepted.
- T40: the per-frame world place TRACK floats the gate's post - CLOSED by the scenery helper;
  the ~4 px cloth-y residual and the f165 occlusion sliver are ACCEPTED (s256).
- **s262: the task's literal shade edge + (0.17 0.28 0.42) on flat snow: CLOSED (calibrated).**
- **s262: waiting for ray-missing presents: CLOSED (160 m clamp; behind read them missing).**

## Blocked / not to re-prove (carry forward)

- S12 banner2026 size x0.4/x0.3 at 414/426: ACCEPTED residual of `behind` (positions match;
  the flat snow ray hit is 2-3x farther than the original's slope). Do not chase.
- S12 f454 soft-shadow fields and the wide soft mid band at 426: T42/T21 territory (endless
  line, track, tree shadows). Do not pre-chase in T41.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the
  backdrop budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; s210-s241 in decisions.md; s242 = T37 recon; s246 = T37 closed;
  s250 = T38; s252/s253 = T39; s254 = T43; s256 = T40; s257/s258 = T18e; s259 = T41 recon;
  s260 = T41 hillview.js; s261 = T41 wiring done; s262 = T41 verification pass 1.