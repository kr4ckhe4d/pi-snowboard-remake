# Handoff

## Current state (session 248 end)

**Two things happened this session.**

1. **Claude's glint fix (DONE, committed dc0176c, on its own).** Up close (f9 f200 f370, 16
   samples) the s246 world-disc glints read as rows of short flat dashes: a disc lying on the snow
   is torn apart by the lens blur because the snow is off the focused plane and every lens sample
   draws its disc at its own parallax. Claude's fix, now in `src/scene.js` (the glint block of the
   ground shader): the pixel being drawn is THIS sample's own `vClip.xy / vClip.w * (360, 640)`
   (the shifted projection divided per pixel); ONLY the glint's world point goes through the
   unshifted pair `uLensPV` (`gp = uLensPV * vec4(wp.x, 0, wp.y, 1)`, `if (gp.w <= 0) continue`,
   `gpx = gp.xy / gp.w * (360, 640)`); `dist = length(fpx - gpx)` in picture pixels against
   `rad = 1.3 + 3.4 h^4`, soft from 0.6 rad, brightness unchanged; the 3x3 cell loop and the
   density/9 m tests stay. Every sample then lights the same picture pixels -> one sharp round
   dot. Verified: f9/f200/f370 at 16 samples, lower half enlarged 2x (out/t38glint/before-*.png vs
   after-*.png): before = faint flat smears/dash clusters, after = single round dots 2-8 px
   (f370 clean rectangle: 32 round components, 0 dashes); full check 67/67
   (out/check-t38-glintfix.log): snow x1.48 (in band x0.4-x2.5; was x1.34 - the crisp dots add a
   few bright pixels), colour 7.5 worst 14.7, spray 3/20, shade 1/15, backdrop 37/359 - nothing
   that passed fails. The s243 version's mistake was sending BOTH points through the lens middle.
2. **T38: reconnaissance only, NO code.** The session ended with context full right after reading
   every file T38 touches. The full plan, with every number, is in "Next step" below. T38 is
   ticked `[~]` in tasks.md with a pointer here.

Session-start baseline check: out/check-t38-start.log, 67/67. An external commit 784e2e6 landed
mid-session (tasks T41/T42 added; `check`'s `stay` now leaves S12 out) - re-run a fresh baseline
before trusting any old log's per-line numbers.

## Next step (exact) - write T38's code from this plan

T38 = light + tree list/lean + the map tree's own look for S16 and S17. Do ONE of T38/T39/T18e
per session; T38 first. Steps, in order:

1. **LIGHT, one constant line in s16.js and s17.js (no tracks).** Replace s16's tracked `light`
   (the T15r2 548-ramp) and s17's constants with: `sunPos: [-9.4, 6.4, 3.0]`, `sunInt: 3.487`,
   `sunColor: "#ffdec9"`, `fillPos: [1.5, 4, 9]`, `fillInt: 1.10`, `fillColor: "#fff0e6"`,
   `skyInt: 0.479`, `skyColor: "#70b1ff"`, `hemiInt: 0.504`, `hemiColor: "#85bfff"`,
   `hemiGround: "#77a5dc"`, `ambInt: 0.148`, `ambColor: "#9ed2ff"`, plus `sunShadow: 0.95` and
   `skyShadow: 0.3` as SHOT values (applyLight already reads `L.sunShadow ?? 0.5` /
   `L.skyShadow ?? 1`; all other shots keep their values - S01-S15 have `skyShadow: 0`, sun
   default 0.5). NOTE: the old s16 ramp existed because "f540 reads the tree-shadow contrast
   across the snow; the higher S17 sun took its misses 1 -> 5" (T15r2) - if a gate (backdrop /
   shade / trees) regresses on S16 with the constant sun, say so in decisions and keep the
   constant (the task demands it); check what the miss count does.
2. **Sun wobble as a shot value.** film.js `lens(s, mod, tf)` calls
   `placeLight(sun, baseSun, 70, s.sj1, s.sj2, 0.021)` - make the 0.021 `mod.sunWobble ?? 0.021`
   and set `sunWobble: 0.09` in s16/s17 (the sky's 0.035 stays).
3. **The tree list + lean: new shared module `src/shots/map-trees.js`.**
   - Type the 73 entries from tasks.md T38 verbatim as `{ x, y, w, b }` pixels (720x1280 resting
     picture): left column 22, top row 3, right column 33, outside-the-picture 10 (the last ten
     never seen; they shade the left column and throw the long shadows; all cast shadows).
   - Unproject with S17's RESTING camera (the only camera the list is given for): pos
     `[0, 22.15, 26.5]`, look `[0, 12.83, 22.88]`, fov 40.85 (f = 640/tan(20.425 deg) = 1718.7 px).
     Ray through pixel (x, y) meets y = 0 -> foot0 (world). World width W = the ground chord
     between the rays of (x - w/2, y) and (x + w/2, y); model scale `s = W / 1.02` (the map tree's
     own width is 1.02), `sy = 0.84` (height x 0.84 on the map).
   - LEAN per entry: `off = 0.0014 * w * (x - 360, y - 650)` px; `h_px = w * 1.78 / 1.02`;
     `a2 = off / h_px` capped to length 0.8; camera-space axis `(a2.x, -a2.y, sqrt(1 - |a2|^2))`
     (the rest of the unit vector towards the camera) rotated by the resting camera's basis ->
     world axis; tilt quaternion = setFromUnitVectors((0,1,0), axis); foot1 = unproject of
     `(x - 0.15*off.x, y - 0.15*off.y)`. Store per entry: p = foot0, p1 = foot1, q = the tilt
     quaternion (x,y,z,w), s, sy, b.
   - Export `buildMapTreeDecor()` returning the decor entries
     `{ t: "tree", look: "map", nosh unset (all cast shadows), p, s, sy, b, lean: { p1, q } }`.
     Both s16.js and s17.js `decor:` become this list (the old ~47-entry "lit" lists GO -
     "The old trees of S16 and S17 go"). Cache the module result (pure function of the typed
     constants; the film stays a function of time).
4. **The map tree's own look in `src/models/tree.js`** (the other looks stay as they are):
   - `lookMaterials("map")`: snow std `#d9cdc8` vertexColors true; fir std `#6f7362`
     vertexColors true (no sprig texture - the fringe needles are plain triangles); firIn
     MeshBasicMaterial `#6b6e60`; bauble std `#5a0820`; light MeshBasicMaterial warm (like "lit"'s
     but its own value); wood std dark brown (a hidden stub, the inner body covers it).
     Give snow/fir the same userData fogKeep as the other looks; fillT small like "lit".
   - `mapTreeGeometry(b)` -> the six PARTS. Own units: width 1.02, height 1.78. Six snow layer
     cushions (height, radius, lobes): (0.20, 0.52, 11) (0.45, 0.50, 10) (0.70, 0.455, 9)
     (0.94, 0.39, 8) (1.16, 0.31, 6) (1.35, 0.22, 5). Per layer, per angle: lobe length
     0.82-1.08 (seeded per lobe), radius(theta) = r * (0.74 + (len - 0.74) * sin^2(pi*phi)) with
     phi the phase inside a lobe (notch at phi 0/1 = 0.74 r); cushion profile (share of radius q,
     height in units of u = 0.62 + 0.62*r): (0.10 0.30) (0.35 0.285) (0.58 0.235) (0.78 0.165)
     (0.92 0.085) (1.0 0) (0.97 -0.055) (0.80 -0.075) (0.45 -0.02) closed at q 0; notches sink
     0.085 (apply to v > 0 weighted by v/0.30 so the scalloped rim edge stays); painted vertex
     shade: top lerp(0.97, 0.72, q), below 0.46, then x (1 - 0.28*notch). Top: blunt cone y
     1.40-1.78, radius 0.17*(1-u)^0.68 (u 0 at 1.40), vertex colour ~0.95. Fringe under each
     layer rim: single triangles, count round(520*r/0.5) but 900 for the lowest layer, length
     0.07-0.13, roots at 0.80-1.0 of radius(theta) at y = h - ~0.04*u, direction outward +-0.8 rad
     and 0-45 deg down, width +-0.010, vertex colour (0.75 0.80 0.62) root to (1.6 1.68 1.25) tip
     x 0.7-1.35 (goes in the fir part). Inner body: cone 0.42 wide (r 0.21) 1.5 high at the
     centre (firIn). b trees: six balls r 0.042 `#5a0820` on layer rims + a chain of eight lamps
     r 0.014 (light part). BUILD THE WINDING OUTWARD (signed-volume check or computeVertexNormals
     then look): from above each layer must read as a ring of round lobes with notches.
   - Seed everything (makeRng/hash1) - the film is a pure function of time. GEO_CACHE key must
     include the b flag.
5. **main.js wiring.**
   - decorGroup: the instancing key and geometry pick must carry the map look and the b flag
     (e.g. key `${look}|${nosh}|${look === "map" ? (d.b ? 1 : 0) : i % 2}`; `geos = look === "map"
     ? mapTreeGeometry(d.b ? 1 : 0) : treeGeometry(+v, look === "lit")`); add a `sy` scale field
     (`tmpS.set(sc*sw, sc*(d.sy ?? 1), sc*sw)`).
   - Per-frame LEAN in S16: factor = clamp((pitchDeg - 30) / 38.8, 0, 1), pitchDeg from
     mod.cam.pos/look at tf0 (asin of -dir.y in degrees; 526 ~11 deg -> 0, 554 = 68.8 -> 1;
     S17 constant 1). In applyShot after `const dec = decorGroup(mod)`, call a hook that
     recomposes the instance matrices of entries with `lean`: pos = lerp(foot0, foot1, factor),
     quat = slerp(identity-with-yaw, qLean-with-yaw, factor) (yaw first, then tilt, so the up
     axis lands on the lean axis), scale as built. Store per entry the {im, k} list at build.
     TRAP from the task: a tree with a frame window `f` gets its matrix rewritten from the window
     code every frame (`w.im.setMatrixAt(w.k, on ? w.base : ZERO_M)`) - the base must carry the
     lean (build it leaned), or the top row stands upright at f554 and tips over at f555. No map
     tree has `f` in T38; T39 will add windows to the top row - then the base/lean interaction
     matters.
   - applyTreeShot: leave the looks list as is (map fir keeps its typed colour); fog near 25 for
     S16/S17 will haze the far columns slightly - accepted unless a gate complains.
6. **Verify (T38 Done-when).** `node tools/film.mjs check` (timeout 300, log out/check-t38-*.log):
   every line that passed at session start still passes; **S17's mean colour difference at least 1
   lower than today** - record today's per-shot colour FIRST (out/check-t38-glintfix.log /
   out/check.json) because the constant sun moves S16 too; stills f526 f546 f560 f600 (`still fN
   --samples 16`) looked at large beside reference/frames/NNN.jpg: long soft shadows from the left
   across the snow, both columns unbroken top to bottom, every tree a stack of scalloped snow
   layers with its tip pointing outward. Also glance compare S16/S17 and the 554/555 join (no
   shadow or lean pop). Then tick T38 [x], rewrite this handoff, commit.

If the map tree geometry turns out too big for one session: split T38 in tasks.md (T38a light+list
+lean with the EXISTING model, T38b the map look) and finish T38a.

## What is coded (relevant to T38; unchanged elsewhere from s246)

- `src/scene.js` - ground shader: field (vClip undivided, /w per pixel), bandSlope lumps as
  brightness (cell quotient), glints (s248: projected test - fragment pixel from vClip, glint
  through uLensPV, `gp.w <= 0` skip, world discs GONE). `snowFx` handles incl. `lensPV` (the
  UNSHIFTED pair, captured in applyShot after updateProjectionMatrix - verified correct).
- `src/main.js` - applyLight reads L.sunShadow/L.skyShadow/sunInt/sunPos/sunColor/hemi*/fill*/
  skyInt/amb*/rim; decorGroup instancing per (look,nosh,variant) with the `f` window code
  (`w.base` matrices); applyShot runs applyLight + decor + windows + applyTreeShot per sample;
  `window.__dbg = { decorCache, bgCache, scene, camera, THREE }`.
- `src/models/tree.js` - looks snowy/dark/glow/lit; PARTS = wood fir firIn snow bauble light;
  GEO_CACHE keyed `variant|lightsOut` (geometry edits need a page reload); treeGeometry(variant,
  lightsOut); lookMaterials(look); applyTreeShot(scene, id) with TREE_SHOT per shot.
- `src/shots/s16.js` / `s17.js` - TODAY still hold the old tracked s16 light and the ~47-entry
  "lit" decor lists; T38 replaces both. s17 cam pos [0,22.15,26.5] look [0,12.83,22.88] fov 40.85
  (pitch 68.8), focus 24, lens 0.005, bloom [0.16,0.12], snowTint #d8cccc, blur track 633-645.
- `src/film.js` - lens(s, mod, tf, aperture=0.05): camera translateX/Y by the lens point, P[8]/P[9]
  compensated at fd, sub-pixel shift; `placeLight(sun, baseSun, 70, sj1, sj2, 0.021)` and sky
  0.035 - the sun one becomes `mod.sunWobble ?? 0.021` in T38; sun.shadow.intensity = 0.5 at init
  (applyLight overwrites per shot).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify).
- In-page pixel reads: after `await window.__film.seek(t, {samples})`, read the #film canvas via
  drawImage into an OffscreenCanvas + getImageData.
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
  (ball+0.006), 1 ring (ball+0.012), 2-8 cubic, 9 jacket - do not reorder without redoing the
  _ni skip condition.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0 (mat() converts); boot straps
  share C.strap at roughness 0.55, the cords at 0.7. Any color filter on jacket furniture must
  use the RENDERED hex, or match on geometry (cord ribbons: BufferGeometry with 20 positions in furn).
- Skin gate SPOTS are offsets from the T anchor in head-box fractions: hood [0.04,-0.53], face
  behind lens [0.04,-0.27], cheek [-0.2,0], muzzle [-0.09,0.1], T [0,0.13]. In S02 the hood renders
  the jacket's tone (#242955 + emissive #34394e @0.45) by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the
  map - a change there moves S01/S02/S15/S16/S17 at once.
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
- T37 SPECIFICS (s244/s245): the mask switch goes through the texture, never fieldAmt (applyLight
  rewrites it every seek); cell rows have exactly 16 non-zeros (frames land on keys); the channel
  block of the solve system decouples mod 3; banded storage needs row = the LARGER index; gamma
  (display response to the field log) is ~0.42-0.66 at bright cells; build()'s key shares were the
  mix swap (s245, FIXED) - segment()'s w is the SECOND key's share; the vClip perspective divide
  was the second cause (s245, FIXED).

## The solver - scripts/solve-snow.mjs (runs ~52 s, CORRECT)

Mask pass (texture switch 0 / log 0.15, NOT fieldAmt) + 3 rounds x (render + solve + write) + 3
metric renders, all through `tools/film.mjs eval`; reads/writes src/snow-field.js + out/t37-orig.json.
Re-run it ONLY if a light in S01-S15 changes - T38's light changes touch S16/S17 ONLY, so it does
NOT need a re-run for T38.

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
  shader NOT fixed), `out/solve-snow-r5/r6/r7.log`, `out/check-t37-*.log`, `out/check-t38-start.log`
  (67/67), `out/check-t38-glintfix.log` (67/67).

## Failed / closed levers (do not retry blind)

- T37 s246/s248 glints: the per-fragment projected test with BOTH points through uLensPV (paw
  prints) and the world disc (flat dashes) - both CLOSED; the s248 split test is the answer.
  The behind-camera dp.w guard was NOT the s246 cause (harmless to keep in s248).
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
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; T18a tree rows s209; s210-s241 in decisions.md; s242 = T37 reconnaissance;
  s243 = T37 steps coded; s244 = mask fix + exact solve; s245 = the TWO root causes fixed;
  s246 = T37 closed (67/67); s248 = Claude's glint fix committed (dc0176c, 67/67) + T38 recon only.

## Next task (exact)

T38 "The closing map, 1 of 3: its light, its snow and its trees" - ticked [~], recon only; the
full plan with every number is in "Next step" above; tasks.md holds the verbatim tree list, the
lean rule and the map-tree model spec. Then T39 (2 of 3), T18e (3 of 3), T40/T41/T42 optional or
as listed. One of T38/T39/T18e per session, in that order.