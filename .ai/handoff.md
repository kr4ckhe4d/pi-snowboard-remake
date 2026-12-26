# Handoff

## Current state (session 251 end)

**T39 is PARTIAL.** The infrastructure for it is coded and committed (901598b); the shot files
still hold the OLD T38-era tracks, so S16/S17 look like the session-250 baseline. Baseline check
at session start: out/check-t39-start.log 67/67 (S16 colour 7.8, S17 6.8).

Done so far (all committed, page loads clean, `eval` smoke OK):
1. **src/scene.js**: `groundCut = { value: -1e9 }` exported from `buildScene()`; the ground
   shader gets `uniform float uCutZ` and discards `vWPos.z < uCutZ` when the cut is on
   (`if (uCutZ > -1.0e8 && vWPos.z < uCutZ) discard;` at the top of the map_fragment block).
   The ring and mound materials clone onBeforeCompile, so they share the handle.
2. **src/models/banner.js**: gold lines and studs tagged `userData.plainHide`; each ball tagged
   `userData.ball = side` (+-1); `g.userData.digits = digits` (the digit plane mesh).
3. **src/main.js**:
   - `applyLight`: `mod.snowTint` may be a FUNCTION of tf0 (returns a hex string) - used by the
     S16 ramp; `groundCut.value = mod.id === "S16" && tf0 <= 536 ? 6.0 : -1e9`.
   - scale loop: `mf = mod.mapScale (track or number, default 1)` multiplied into the eight
     presents in the ELSE branch only (`g.scale.setScalar((BASE_SCALE[name] || 1) * s * mf)`);
     banners/wreath keep their own tracks.
   - lean block: `g.rotation.y = (mod.yaw && mod.yaw[name]) || 0` (house +0.6, gift -0.5 on the
     map; reset to 0 elsewhere).
   - NEW map gate block right after the lean block (`const map = !!mod.map`): on the map -
     plainHide meshes hidden, mounds hidden, `ex.rotation.x = g.rotation.x`,
     `ex.position.copy(g.position)` (AFTER the lean shift - order matters), balls moved to the
     cloth's upper corners `(0.905*side, 1.36 + 0.21*fy, -0.03)`, posts scaled `(k,1,k)` from
     `mod.postThick`, cloth `emissive.setRGB(0.045,0,0.026)` + `emissiveIntensity = mod.clothEm`,
     digits scaled `mod.digitScale` + roughness 0.8 / metalness 0; else - everything reset
     (plainHide visible, mounds visible, balls back at (0.80*side, 1.625, -0.03), post scale 1,
     cloth emissive restored from `userData.fillEm`, intensity 1, digit roughness 0.45 /
     metalness 0.2, digit scale 1); `extras.wreath.visible = cast.has("wreath") && !map`.
   - AFTER `applyGlow(t)`: on map shots the digit colour is rewritten
     `L.mat.color.set("#ac9970").lerp(L.unlit, clamp((tf0-534)/20, 0, 1))` (applyGlow rewrites it
     every frame, so it must run after).

## Next step (exact) - finish T39

The numbers are in `.ai/tasks.md` T39 VERBATIM (camera table 526-554, presents table, gate
2027/2026 tracks, cloth heights, emissive/digit/post tracks, end-of-world hills + fir row, snow
tint). Read tasks.md T39 and `.ai/decisions.md` s251 FIRST (the readings of the ambiguous table
cells and the derived formulas). What is left, in order:

1. **src/shots/map-trees.js**:
   - the three TOP-ROW entries (`[258,26,104,1] [325,22,40,0] [413,20,56,0]`, the ones with
     y < 40) get `f: [537, 674]` on their decor entry (they appear at f537; the window code in
     main.js already zero-matrix them outside it, and the S17 wrapper builds its own win list so
     S17 keeps them on).
   - add `buildMapEndDecor()` / `mapEndDecor()`: hills `{ t:"hill", p:[x,6.6], s:r,
     sy:h/(0.7*r), f:[526,536] }` for the ten `x r h` entries, and firs
     `{ t:"tree", look:"map", b:1, p:[x,z], s:w/1.02, sy:h/(1.78*(w/1.02)), f:[526,536] }` for
     the eleven `x z w h` entries (upright = no lean field; native map-tree width 1.02, height
     1.78 measured from the geometry in s251).
2. **src/shots/s16.js** - replace `cam`, `place`, `scale`, `scaleRoot`, `clothY` with the T39
   tables and add: `map: true`, `yaw: { house: 0.6, gift: -0.5 }`, `mapScale` track (the flight
   factor 0.58..1), `clothEm` track ([[526,0.15],[530,0.35],[534,0.45],[541,0.5],[554,0.12]]),
   `digitScale` track ([[526,1.29],[534,1.33],[537,1.33],[541,1.2],[546,1.05],[554,0.86]]),
   `postThick` track (1.1 at 526 -> 1.6 at 554), `snowTint` function (rgb(217,213,211) to f534,
   16 frames to (216,204,204) = #d8cccc), `sky: { top: "#5a6a7d", hor: "#5a6a7d", cloudAmt: 0 }`
   (plain for the whole shot - decisions s251), `decor: [...mapTreeDecor(), ...mapEndDecor()]`.
   Presents: constant places (gift 0.113 11.049 / snowman -0.970 12.534 / bauble 0.616 13.999 /
   stocking -1.386 15.423 / bell 1.122 0.05 16.785 / wreath -1.852 18.199 / beanie 1.617 19.356 /
   house -2.085 20.449) and constant scales (0.829 / 0.678 / 0.847 / 0.973 / 0.952 / 1.009 /
   1.385; wreath 1.10 via a scaleRoot track that folds in the flight factor). Gates: place +
   scaleRoot + clothY tracks exactly per the task tables (2026 size 0.591 holds to 541). Keep
   lens 0.005, bloom, the constant light line, sunWobble 0.09, lean, focus track, snow 1.02.
3. **src/shots/s17.js**: same presents places/scales as constants (house 1.385 replaces the old
   1.9; wreath 1.10 into scaleRoot), banners at the 554 constants (place -0.248 -0.420 23.761 /
   -0.317 -0.42 10.086; scaleRoot 0.623 / 0.739; clothY 1.36 / 1.105), `yaw`, `map: true`,
   clothEm 0.12, digitScale 0.86, postThick 1.6 (numbers, not tracks - main.js accepts both).
   Keep the resting camera, light, focus 24, blur, bloom, lean.
4. `node tools/film.mjs check > out/check-t39-r1.log 2>&1; tail -1` (foreground, timeout 300).
   Baseline 67/67 - no line that passed at session start may fail. Then the done-when: stills
   f526 f528 f530 f534 f541 f550 large beside reference/frames/NNN.jpg (sky, hills and slim firs
   behind the gate, plain crimson cloths with gold digits that do not glow, every present within
   a finger's width of its place) and f554 vs f555 (same picture, nothing jumps; the 554 camera
   in the table MUST equal S17's resting camera pos [0,22.15,26.5] look [0,12.83,22.88]).
5. Compare S16 sheets and look at them; fix the biggest differences; commit per working step.

Likely residuals to expect (do not panic-fix): the EOW firs' silhouette vs the original's (the
s/sy formulas are the measured convention, not a guarantee); the snow-edge line at z 6.0 at
f526-536 (hard discard edge - the hills cover most of it); colour of the plain sky.

## What is coded (relevant; unchanged elsewhere from s250)

- `src/shots/map-trees.js` - the 67-entry map tree list (T38), `buildMapTreeDecor()`, cached
  `mapTreeDecor()`; BOTH s16 and s17 currently use it as their whole decor. Entries are read-only
  shared objects; per-shot state (yawQ, imList, win) lives on the wrapper `e = { d }` in main.js.
- `src/models/tree.js` - looks snowy/dark/glow/lit/map; `mapTreeGeometry(b)` keyed `map|b`;
  native map-tree width 1.02 (snow cushion), height 1.78 (snow top above y 0); GEO_CACHE means
  geometry edits need a page reload.
- `src/main.js` - decorGroup (leaned base matrices, b flag, sy, windows), `applyMapLean(mod,
  factor)` pitch ramp (0 at 30 deg, 1 at 68.8; S17 holds 1), the T39 blocks above.
- `src/film.js` - `placeLight(..., mod?.sunWobble ?? 0.021)`.
- `src/shots/s16.js` / `s17.js` - STILL the s250 state (old cam/place/scale/scaleRoot/clothY
  tracks, constant light, mapTreeDecor()). T39 replaces the tracks as listed above.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify).
- In-page pixel reads: after `await window.__film.seek(t, {samples})`, read the #film canvas via
  drawImage into an OffscreenCanvas + getImageData. Frame joins: stills fN/fN+1 + numpy abs diff.
- NEVER JSON.stringify scene/camera (circular). Object.keys on a Map returns [] - use Array.from.
- Raycasts: THREE ignores ancestor visible; `rc.params.Points.threshold = 1e-6`; `rc.camera = camera`.
- To patch a shared uniform handle for ONE test: defineProperty get/set, restore after.
- Offline gate replicas in scripts/ (alike-replica, colour-delta, solve-shade, solve-sky, t18g-*,
  pines-replica, ...); out/t35-pts.py runs ~0.5-1 ABOVE the gate's sampler - trust a full check.
- check.json conventions: skyline y in 360x640 space; forest masks 18x32 cells of 40 px over
  720x1280; the backdrop rule's printed list is a MEDIAN PER (shot, cell) GROUP; spray counts
  20x20 cells (36x64) where MINE is > 87 L AND > 4 L brighter than the original.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.

## Carry-forward gotchas (still apply)

- **T39 map block ORDER**: extras copy `g.position` AFTER the lean shift (same block order as
  written), and the digit colour runs AFTER `applyGlow(t)`; moving either breaks the join or the
  colour.
- **T39 windows**: the top-row trees and the EOW row ride the decor `f` windows; `w.base` is the
  LEANED matrix - keep it leaned; the EOW firs have NO lean field (upright).
- **T38 map trees: the shared decor array is wrapped per decorGroup call** - per-shot state lives
  on the wrapper `e`, never on the entry object `d`. S16's decor is a NEW array (spread) whose
  entry objects are shared with S17's - entries stay read-only.
- **T38 lean: the base instance matrix is LEANED** (factor 1).
- **T38 fringe droop is 0.45-PI/4 on purpose** (steep end of the task's 0-45 range); do not
  "fix" it back to 0 - horizontal fringe starbursts from above.
- **T37 glints (s248): the fragment's drawn pixel comes from vClip/w; only the glint's world
  point goes through uLensPV.**
- **bandSlope's difference quotient is in NOISE CELLS (divide by 0.24), NOT metres.**
- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static
  tall decor back into a BG shot.
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN (the greener-albedo lever was tried twice and REVERTED).
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; the contact line's five underside points use
  local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027,488,496]];
  frames 141/378 have no keys boxes; 526 only banner2027; sheets reference/shots/Sxx.jpg (S10/S12/
  S15/S17 a/b); reference/objects/<name>.jpg; reference/frames/NNN.jpg ZERO-PADDED TO THREE DIGITS.
  The gates sample the reference frames live; the solver reads them from disk, NEVER from the page.
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath
  323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick UNLIT frames.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are
  CLOSE-look gate loads. The skirt's spec numbers are DEVIATED (s240).
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM saturated pair.
- S12's tree group is STATIC in world (userData.static); the S12 HILL turns - keep that split.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner
  radius from the thing's outline AT LOAD; uv = world xz/800. Rings carry a CLONE of the ground
  material (ringMat, vertexColors on, shared onBeforeCompile) + a vertex-colour dark line - keep
  the clone's onBeforeCompile. The clone's colour is synced from the ground every shot in
  applyLight. uShadeCol is a SHARED handle written by setShade(id, col) from mod.shadeCol.
  MOUNDs (T37) work the same way (moundMat, nofill set explicitly, colour synced).
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift body).
- Vertex colours multiply into EVERY look's albedo - compensate per look.
- The `touch` gate has TWO clauses - the board clause and the things wide-patch clause. Do not
  "fix" touch by touching tree or rider code.
- T18g specifics (all verified, do not reopen): the JOINED probe inks head RED / body BLUE;
  head-set includes hood, rim tube, face, muzzle, carve shell, eyes, ears, tuft, cups, rings,
  goggle rim, stubs, lens. `furn` must stay in the torso-reparent list. strip() z = surf(q)+off;
  the lathe is 24-segment faceted - keep ribbon offsets >= 0.003. The neck tube rows: 0 flap
  (ball+0.006), 1 ring (ball+0.012), 2-8 cubic, 9 jacket - do not reorder without redoing
  the _ni skip condition.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0 (mat() converts); boot straps
  share C.strap at roughness 0.55, the cords at 0.7. Any color filter on jacket furniture must
  use the RENDERED hex, or match on geometry (cord ribbons: BufferGeometry with 20 positions in furn).
- Skin gate SPOTS are offsets from the T anchor in head-box fractions: hood [0.04,-0.53], face
  behind lens [0.04,-0.27], cheek [-0.2,0], muzzle [-0.09,0.1], T [0,0.13]. In S02 the hood renders
  the jacket's tone (#242955 + emissive #34394e @0.45) by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the
  map - a change there moves S01/S02/S15/S16/S17 at once. T39's gate tracks touch the shared
  banner model - the posts/balls/mounds are extras, the cloth is measured; the plainHide/mound/
  ball/clothEm handling is per-shot in main.js so the world shots keep today's look.
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; a per-shot material override must save and restore that state
  (the map cloth override does: restore from userData.fillEm, intensity 1).
  Materials with userData.nofill are skipped (line 69).
- GEO_CACHE in tree.js is keyed variant|lightsOut (and map|b) - geometry edits need a page reload.
- The bright star at x345 y150 in S02 is the GOGGLE glint, not the sun: the T18c disc nudge
  [0.082,0.169,-0.982] is CLOSED and reversed (s02.js tracks the sun right).
- The old S02 shade list is CLOSED: the seven hand-typed blobs + shadeCol are the contract; T37
  KEEPS them (the only ellipses left) and the field comes on top. solve-shade.mjs is unused.
- bridgeLegs' two branches both read `mgLong`; TROUSER_MG { S02: 0.012, S05: 0.012 } default 0.05.
- The FEET probe standalone (out/t36-feet.js) disagrees with check's own FEET run on several
  frames - trust a full check for feet/spray verdicts.
- T37 SPECIFICS (s244/s245): the mask switch goes through the texture, never fieldAmt (applyLight
  rewrites it every seek); cell rows have exactly 16 non-zeros (frames land on keys); the channel
  block of the solve system decouples mod 3; banded storage needs row = the LARGER index; gamma
  (display response to the field log) is ~0.42-0.66 at bright cells; build()'s key shares were the
  mix swap (s245, FIXED) - segment()'s w is the SECOND key's share; the vClip perspective divide
  was the second cause (s245, FIXED).

## The solver - scripts/solve-snow.mjs (runs ~52 s, CORRECT)

Mask pass (texture switch 0 / log 0.15, NOT fieldAmt) + 3 rounds x (render + solve + write) + 3
metric renders, all through `tools/film.mjs eval`; reads/writes src/snow-field.js + out/t37-orig.json.
Re-run it ONLY if a light in S01-S15 changes - T38/T39 touch S16/S17 only, so it did NOT need a
re-run.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- `out/t37-orig.json` - the original's cells (108 frames); the solver regenerates it from
  out/t37-orig.py if missing. `out/t37-mask.json`, `out/t37-yours-r0.json` (out/t37-diag.mjs).
- `out/t37-redproof.mjs`, `out/t37-gamma.mjs`, `out/t37-diag.mjs`, `out/t37-direct-test.mjs`
  (its own build() copy may carry the OLD mix swap - fix before trusting it).
- s246 glint diagnostics: `out/t37-still-dotcount.js`, `out/t37stills/glintmap.js`,
  `out/t37stills/f9-mats.json`, `out/t37stills/replicate.mjs` (NOTE: it replicates the s243
  two-point test; update or ignore for s248), `out/t37stills/f*-orig-fg.png`.
- s248: `out/t38glint/before-{0009,0200,0370}.png` + `after-*.png`.
- Fields/logs: `out/snow-field-r5.js`, `out/snow-field-r6.js`, `out/solve-snow-r5/r6/r7.log`,
  `out/check-t37-*.log`, `out/check-t38-*.log`, `out/check-t39-start.log` (67/67 baseline).

## Failed / closed levers (do not retry blind)

- T38 map tree picture width: the contract's `s = W/1.02` vs the original's ~1.6x wider trees -
  the 1.6x lever is CLOSED; the left-column f560 gap is an accepted residual (decisions s250).
- T38 fringe droop at 0-20 deg: green starburst rings from above - CLOSED.
- T37 s246/s248 glints: both variants CLOSED; the s248 split test is the answer.
- T37 s245: r6 IRLS UNDER-CORRECTED; no-IRLS r5 DIVERGED; Map+Jacobi-CG never converges.
- T36: uniform mg 0.012 on the long legs = feet 9-10 of 95; per-shot TROUSER_MG is the answer.
- T35 backdrop: greener SPRIG_COLS + fir lift REVERTED; plump cushion REVERTED; applyTreeShot off
  changes nothing; S09 needle factor REVERTED; skirt on the shared trng stream closed; x0.72 on BG
  S09 entries 1/7 is the passing value.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split; t15n2 global refit worsens
  S01/S09/S10; shade fit gamma 1 and 0.4 both wrong (floor 0.55 passed); do NOT reopen the shade SHAPE.
- A STATIC S12 dome; the camera-hung turn track IS the answer (T18h done, dome closed).
- s225-s228 lists: low 526 camera; ring discard-in-shader; lumpy lips; wreath sink 7.5%; stocking
  toe growth; fillCol #8a2a5e; snow albedo brightening; bell metal darkening; snowman knit
  darkening; pillow rings; tufts OFF; shade flat 0.9; stocking "mean of corner normals" SKIPPED;
  snow/cuff/knit albedos pinned (cuff #c9b0b6); no new blind levers in s224.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- T34: do not chase S08/S01 per-shot colour with more solver rounds (decisions s238).
- s243: the metre-quotient bandSlope - see gotchas; REVERTED to the cell quotient.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals ACCEPTED.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove the old f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget (accepted old misses, s240 list). S09 f249 sky-low accepted.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; T18a tree rows s209; s210-s241 in decisions.md; s242 = T37 reconnaissance;
  s243 = T37 steps coded; s244 = mask fix + exact solve; s245 = the TWO root causes fixed;
  s246 = T37 closed (67/67); s248 = glint fix + T38 recon; s250 = T38 CODED and closed (67/67);
  s251 = T39 infrastructure coded, shot tracks still to write.

## Next task (exact)

Finish T39 (see "Next step" above): map-trees.js windows + mapEndDecor, then the s16/s17 tables,
then check + the six done-when frames + the 554/555 join. After T39: T18e (3 of 3), then T40,
T41/T42 as listed. One of T39/T18e/T40 per session, in that order.