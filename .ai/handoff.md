# Handoff

## Current state (session 250 end)

**T38 IS DONE and committed.** The closing map's three parts 1-of-3 are coded and verified:

1. **LIGHT**: the constant map line sits in BOTH `src/shots/s16.js` and `src/shots/s17.js`
   (`sunPos [-9.4, 6.4, 3.0]`, `sunInt 3.487`, `#ffdec9`, fill `(1.5,4,9) 1.10 #fff0e6`,
   `skyInt 0.479 #70b1ff`, `hemiInt 0.504 #85bfff` over `#77a5dc`, `ambInt 0.148 #9ed2ff`,
   `sunShadow 0.95`, `skyShadow 0.3`) plus `sunWobble: 0.09`; film.js `lens()` now reads
   `mod?.sunWobble ?? 0.021`. The old s16 sun ramp (T15r2) is gone; no gate regressed on S16.
2. **TREES**: new `src/shots/map-trees.js` types the 67 verbatim entries (22 left + 3 top +
   32 right + 10 outside - the old handoff's "73 / right 33" was a mis-count; the tasks.md list is
   the contract), unprojects them with S17's resting camera (f = 640/tan(20.425 deg) = 1718.7 px),
   `s = chord/1.02`, `sy 0.84`, and the lean (off = 0.0014 w (x-360, y-650), a2 capped 0.8,
   camera-space axis (ax, -ay, sqrt(1-|a2|^2)) through the resting basis, foot1 = foot - 0.15 off).
   Both shots' `decor:` are `mapTreeDecor()`; the old ~47-entry "lit" lists are gone.
3. **MAP TREE MODEL**: `src/models/tree.js` gains look `"map"` (snow #d9cdc8, fir #6f7362 no
   sprig texture, firIn #6b6e60 basic, bauble #5a0820, warm lamps) and `mapTreeGeometry(b)` -
   six scalloped cushion layers (notch sink 0.085 weighted v/0.30, painted shade, blunt top cone,
   inner cone, fringe; GEO_CACHE key `map|b`), fringe droop biased to 26-45 deg of the task's
   0-45 range (the one in-spec deviation: horizontal fringe reads as a green starburst from above,
   the original's hides under the rim - compared f600 both ways).
4. **main.js**: decorGroup keys carry the map b flag (`look|nosh|b`), an `sy` scale field
   (`tmpS.set(sc*sw, sc*(d.sy ?? 1), sc*sw)`), the base instance matrix is built LEANED (the
   window code rewrites from `w.base`, so a windowed tree keeps its lean - T39's top-row windows
   will need this), and `applyMapLean(mod, factor)` recomposes per applyShot with
   `factor = clamp((pitch-30)/38.8, 0, 1)` from the shot's own cam pos/look (S17 constant 1).

**Verification**: `node tools/film.mjs check` 67/67 twice (out/check-t38-s250-r1.log, -r2.log after
the fringe bias). Baseline at session start: out/check-t38-s250-base.log 67/67 with S16 colour 9.1
/ S17 9.8. Now: S16 7.8, S17 6.8 (the T38 gate wanted S17 >= 1 lower), mean 7.5 -> 7.1, structure
S17 0.38 -> 0.51. 554/555 join: mean |diff| 1.16/255 (stills f554/f555 at 16 samples). Stills
f526 f546 f560 f600 looked at large beside reference/frames/NNN.jpg: long soft shadows from the
left across the snow in all four; both columns read top to bottom; every tree a stack of scalloped
snow layers with its tip pointing outward; compare S17 sheets looked at.

**Accepted residual (decisions s250)**: at f560 the left column has one ~70 px gap (y ~120-190):
the two x=2 entries lean their crowns half outside the picture while the original shows their mass
in frame. The contract's `s = W/1.02` puts the picture width at w px; the original's own trees read
~1.6x wider, which would fill the gap but contradicts the typed, tried formula. Left as is.

## Next step (exact) - T39 "The closing map, 2 of 3"

T39 is the first `[ ]` task and its full numbers are in tasks.md (camera table 526-554, presents,
the two gates' tracks, the end-of-the-world behind the 2026 gate until f536, S16 snow tint ramp).
Read tasks.md T39 and `.ai/project.md` first; do ONE of T39/T18e/T40 per session, T39 first.
Start with a fresh baseline check (the gates' per-line numbers move with every change):
`node tools/film.mjs check > out/check-t39-start.log 2>&1; tail -1 out/check-t39-start.log`.
Notes carried from T38 that T39 must respect:
- S16's `light` is now a CONSTANT (no tracks) and `sunWobble: 0.09`; if T39 needs a light ramp it
  would undo T38 - the task says the gates' emissive tracks are for the CLOTH, not the sun.
- The map trees' lean factor ramps with pitch; T39's new S16 cameras (the table in tasks.md) are
  steeper/higher than today's s16 cam track - the pitch ramp uses the shot's own cam pos/look, so
  it follows automatically. The 554 camera in the T39 table must equal S17's resting camera
  (pos [0,22.15,26.5], look [0,12.83,22.88]) or the join pops.
- T39 adds frame windows `f` to decor (the top row appears at f537): the window code writes
  `w.im.setMatrixAt(w.k, on ? w.base : ZERO_M)` and `w.base` is now the LEANED matrix - keep it
  that way (build leaned, as T38 does).
- The presents/gates in T39 stand at map places; S16's `place`/`scale`/`scaleRoot`/`clothY`
  tracks today hold the OLD fitted values - T39 replaces them with its own table.

## What is coded (relevant to T39; unchanged elsewhere from s250)

- `src/shots/map-trees.js` - the 67-entry list, `buildMapTreeDecor()` (pure), `mapTreeDecor()`
  (cached). Entries: `{ t:"tree", look:"map", b, p:[x,z], sy:0.84, s, lean:{ p1:[x,z], q:[..] } }`.
  Both s16 and s17 share the cached array; decorGroup wraps entries per call (`e = { d }`), so
  per-shot state (yawQ, imList, win) lives on the wrapper - never on the shared entry.
- `src/models/tree.js` - looks snowy/dark/glow/lit/map; PARTS wood fir firIn snow bauble light;
  `treeGeometry(variant, lightsOut)` keyed `variant|lightsOut`, `mapTreeGeometry(b)` keyed `map|b`
  (geometry edits need a page reload); `lookMaterials(look)` (map: fir fillT 0.05);
  `applyTreeShot` still loops only snowy/dark/glow/lit (map keeps its typed colour); TREE_SHOT
  has no S16/S17 entry -> fog near 25 far 900 on both map shots (accepted, gate silent).
- `src/main.js` - decorGroup: key `${look}|${nosh}|${look==="map" ? (d.b?1:0) : i%2}`,
  `geos = look==="map" ? mapTreeGeometry(v==="1"?1:0) : treeGeometry(+v, look==="lit")`, sy scale,
  `e.yawQ` per entry, leaned base matrix, `g.userData.lean`; `applyMapLean(mod, factor)` +
  `lerpN`; called in applyShot right after `decorGroup(mod)` with the pitch from `p`/`l`.
- `src/film.js` - `placeLight(sun, ..., mod?.sunWobble ?? 0.021)`; sky wobble stays 0.035.
- `src/shots/s16.js` / `s17.js` - constant map light + `sunWobble: 0.09` + `decor: mapTreeDecor()`.
  s16 still holds the old cam/place/scale/clothY/focus tracks (T39 replaces cam/place/scale/...);
  s17 holds the resting camera and the 555-560 banner ramps.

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

- **T38 map trees: the shared decor array is wrapped per decorGroup call** - per-shot state
  (yawQ, imList, win, i) lives on the wrapper `e`, never on the entry object `d`.
- **T38 lean: the base instance matrix is LEANED** (factor 1). Window code (`w.base`) must keep
  the lean; T39's top-row windows ride on that.
- **T38 fringe droop is 0.45-PI/4 on purpose** (the task's 0-45 range, steep end); do not "fix"
  it back to 0 - horizontal fringe starbursts from above (compared f600).
- **T37 glints (s248): the fragment's drawn pixel comes from vClip/w (this sample's shifted
  projection); only the glint's world point goes through uLensPV.** The world disc (s246) smears
  into flat dashes under lens blur; the s243 test sent both points through the lens middle.
- **bandSlope's difference quotient is in NOISE CELLS (divide by 0.24), NOT metres.** Do not
  "fix" it back.
- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static
  tall decor back into a BG shot. bg group build must stay a pure function of time.
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN (the gate side is satisfied - pines 2 of 15 - but the look wants green; the greener-albedo
  lever was tried twice and REVERTED).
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
  applyLight. uShadeCol is a SHARED handle written by setShade(id, col) from mod.shadeCol. MOUNDs
  (T37) work the same way (moundMat, nofill set explicitly, colour synced).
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
  map - a change there moves S01/S02/S15/S16/S17 at once. T39's gate tracks (posts x1.1/x1.6,
  cloth height) touch the shared banner model - the posts/balls are extras, the cloth is measured.
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; a per-shot material override must save and restore that state.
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
Re-run it ONLY if a light in S01-S15 changes - T38's light changed S16/S17 ONLY, so it did NOT
need a re-run; T39 likewise touches S16/S17 only.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- `out/t37-orig.json` - the original's cells (108 frames); the solver regenerates it from
  out/t37-orig.py if missing. `out/t37-mask.json`, `out/t37-yours-r0.json` (out/t37-diag.mjs).
- `out/t37-redproof.mjs`, `out/t37-gamma.mjs`, `out/t37-diag.mjs`, `out/t37-direct-test.mjs`
  (its own build() copy may carry the OLD mix swap - fix before trusting it).
- s246 glint diagnostics: `out/t37-still-dotcount.js`, `out/t37stills/glintmap.js`,
  `out/t37stills/f9-mats.json`, `out/t37stills/replicate.mjs` (Node replica of the glint loop -
  NOTE: it replicates the s243 two-point test; update or ignore for s248), `out/t37stills/f*-orig-fg.png`.
- s248: `out/t38glint/before-{0009,0200,0370}.png` + `after-*.png` (2x lower-half crops of the
  three done-when frames at 16 samples - the glint fix's evidence).
- Fields/logs: `out/snow-field-r5.js` (no-IRLS, diverged), `out/snow-field-r6.js` (mix-fixed,
  shader NOT fixed), `out/solve-snow-r5/r6/r7.log`, `out/check-t37-*.log`, `out/check-t38-start.log`,
  `out/check-t38-glintfix.log` (67/67), `out/check-t38-s250-base.log` (67/67, S16 9.1 / S17 9.8),
  `out/check-t38-s250-r1.log` + `-r2.log` (67/67, S16 7.8 / S17 6.8).

## Failed / closed levers (do not retry blind)

- T38 map tree picture width: the contract's `s = W/1.02` (w px in picture) vs the original's
  ~1.6x wider trees - the 1.6x lever is CLOSED as a deviation (typed, tried formula wins); the
  left-column gap it causes is an accepted residual (decisions s250).
- T38 fringe droop at 0-20 deg: green starburst rings from above - CLOSED (26-45 deg is the answer).
- T37 s246/s248 glints: the per-fragment projected test with BOTH points through uLensPV (paw
  prints) and the world disc (flat dashes) - both CLOSED; the s248 split test is the answer.
- T37 s245: r6 IRLS UNDER-CORRECTED; no-IRLS r5 DIVERGED; Map+Jacobi-CG never converges; the
  s244 IRLS per-iteration flatness and the fieldAmt-toggle mask closed. The current solver is correct.
- T36: uniform mg 0.012 on the long legs = feet 9-10 of 95; cuff tapers REVERTED; per-shot
  TROUSER_MG is the answer (decisions s241).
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
  s246 = T37 closed (67/67); s248 = glint fix + T38 recon; s250 = T38 CODED and closed (67/67).

## Next task (exact)

T39 "The closing map, 2 of 3: the flight up, the presents and the two gates" - the first `[ ]`
task; its numbers (S16 camera table 526-554, presents table, gate 2027/2026 tracks, end-of-world
until f536, snow tint ramp) are in tasks.md verbatim. Then T18e (3 of 3), then T40/T41/T42 as
listed. One of T39/T18e/T40 per session, in that order.