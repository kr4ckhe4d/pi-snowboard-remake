# Handoff

## Current state (session 245 end)

**T37 is HALF DONE. The solver's root-cause bug is FIXED and committed; the field still UNDER-CORRECTS.**

Claude (outside the loop) found it: in `scripts/solve-snow.mjs` `build()` the two keys' B-spline
shares were **the wrong way round**. `segment()` returns `w` = the SECOND key's share, but the code
had `mixw = key === ka ? w : 1 - w`. Every sampled frame lands exactly on a key (w=0), so each key
was fitted to its NEIGHBOUR's picture, and the last key got no cells. `cellLogs`, `wFrom`, the
diagnostic, the shader (`mix(snowFieldKey(uKeyA..), snowFieldKey(uKeyB..), uKeyW)` = `(1-w)A + wB`)
and `main.js` `keyW` were all already right — only `build()` was swapped. **FIXED** to
`mixw = key === ka ? 1 - w : w`. Verified: round-1 medErr 0.116 -> 0.043, S11's bright runaway gone
(r5 med +0.26/178 clipped -> r6 med -0.00/0 clipped), spray 17/20 -> 6/20.

Recipe restored to the task's: `SNOW_IRLS` default `"irls"` = four solves/round, it0 unweighted,
it1-3 weights recomputed from the LAST solution, **one error per cell over the three channels
together** (`sqrt` of the sum of squares), not one per channel. `none`/`fixed` kept as references.

**BUT the r6 run (out/solve-snow-r6.log, check out/check-t37-r6.log) still misses:** cell metric
round-3 S01 12.57 (Claude expects ~4), S13 14.67 (~3.3); check 64/67 with **backdrop 50 -> 63
(WORSE — done-when needs <=45)**, colour mean 8.9 worst f9 17.8, shade 9/15, spray 6/20. The field
is reverted to all-1 (the recipe's start); the r6 field is saved `out/snow-field-r6.js` for analysis
but is NOT the answer. **Do not trust the r6 field; the under-correction must be solved first.**

## The remaining problem, measured (what the next session attacks)

The ground correction is not landing where the backdrop gate samples. Concretely: S01 f9 x200 y1120
(backdrop "snow near") goes `#ded5d6 -> #ddced1` under r6 — a ~1% change, and it shifts AWAY from the
blue-dominant original `#99a3be`. Yet the S01 field med is -0.32. Resolution: the field med is the
median over ALL control points including the unconstrained SKY rows (which stay near 0); the ground
rows go dark but the FOREGROUND/mid rows the backdrop samples stay near-flat. gamma is NOT the
missing factor — measured 0.42-0.66 on bright cells (out/t37-gamma.mjs). So suspect the SPATIAL
distribution of the correction: the smoothness (second differences 1.0, key-difference 1.5) + the
0.02 pull leave the sparse mid rows and the foreground near 0 while the dense lower rows absorb the
darkening. Measure before changing weights (the handoff's old "Next step 3" still stands).

Ideas to try (measure first, one at a time): (a) dump the r6 field's control-point grid per row and
see where the darkening actually lands vs where the backdrop cells are; (b) check whether the
backdrop-sampled locations fall in mask cells the solver keeps (>=0.97 ground) at all; (c) whether
more than three rounds or a weaker pull / different key-difference weight lets the foreground catch
up; (d) whether the target for the foreground is being outvoted by the dense lower rows. Do NOT
loosen the clip / 1.35 gain / 0.12 scale blindly — Claude's numbers were tried together; the open
question is the spatial balance and possibly the round count.

## What is coded (verified against the page, carried from s243/s244 — unchanged this session)

- `src/snow-field.js` - GENERATED, all-zero data (factor 1) for S01-S15; frames = every 6 from the
  shot's first frame + last frame (S01 7 keys ... S10 16 keys, 108 frames total). The solver
  rewrites it. Every rendered frame lands exactly on a key frame, so the field at the sampled frames
  is ONE key's control points (w = 0 or 1), never a mix.
- `src/scene.js` - `snowFx` handles `{ glint, lump, fieldTex, fieldAmt, keyA, keyB, keyW, fieldH,
  lensPV }` + 1x1 zero fallback; ground shader `vClip` from `gl_Position.xy/w` (8,8 when w<=0), the
  uniform cubic B-spline field (6x15 per key, `snowFieldKey`, mixed by uKeyW between uKeyA/uKeyB),
  `bandSlope` lumps as BRIGHTNESS after the field block, glints after `#include <opaque_fragment>`.
  Field block `diffuseColor.rgb *= mix(vec3(1.0), exp(logs), uFieldAmt)`, `fuv = ((vClip.x+1)*1.5,
  (1-vClip.y)*6)` - matches the solver's cellUV. Grain amplitudes 0.08/0.12.
- `src/main.js` - LUMP/GLINT per-shot tables; one DataTexture per shot (6 x 15*nKeys, RGBA float,
  nearest) built at init from SNOW_FIELD (layout key->col->row->ch into row-major (key*15+row)*6+col);
  applyLight writes sun.shadow.intensity = L.sunShadow ?? 0.5, sky.shadow.intensity = L.skyShadow ?? 1,
  snowFx.lump/glint/field*/keyA/keyB/keyW (segment of tf0 between frames, linear, clamped) - **applyLight
  REWRITES fieldAmt to 1 on EVERY seek**; `tf0 = t*FPS = f` exactly, so keyW lands on the solver's keys.
  applyShot captures `snowFx.lensPV` after updateMatrixWorld (UNSHIFTED pair); `moundMat` ground clone
  without maps, `userData.nofill = true`, swapped onto `userData.mound` meshes, colour synced;
  `window.__snow = { fieldTex: Map, frames: Map, fx: snowFx }`.
- `src/models/banner.js` - gate-post heaps are mounds (SphereGeometry 0.15, folded waves, scale
  (1.25,0.78,1.15), y=max(y,0), normals 0.58 up + 0.42 own); `userData.mound = true`.
- `src/shades.js` - ONLY the S02 hand-typed list survives (the contract); the rest deleted.
- `src/shots/s01..s15.js` - `skyShadow: 0`. S16/S17 keep 1 until T38.

## The solver - scripts/solve-snow.mjs (runs ~52 s)

Mask pass (texture switch 0 / log 0.15, NOT fieldAmt) + 3 rounds x (render + solve + write) + 3
metric renders, all through `tools/film.mjs eval`; reads/writes src/snow-field.js + out/t37-orig.json.
`solveShot` = exact per-channel banded Cholesky (channels decouple mod 3; row = the LARGER index of a
pair). Row format: cells (16 unknowns via the 4x4 B-spline weights of the two keys around the frame),
second differences across (4x15) and down (6x13) w 1.0, key-difference w 1.5, pull 0.02 to the shot
median. Target per cell per channel: `cl + 1.35*log(0.98*orig/yours)`, clamp [-2.5,1.5]; clip [-1.6,0.9].
IRLS (`irls`, the default): it0 unweighted, it1-3 weights `1/(1+(err/0.12)^2)` with err = the LAST
solution's cross-channel (root-sum-of-squares) error vs the target. **The mix swap is FIXED (s245).**

## Next step (exact)

1. Diagnose the under-correction (see "The remaining problem" above). Start by dumping the r6 field's
   control points per row (out/snow-field-r6.js) and comparing where the darkening lands against where
   the backdrop cells / mask cells are. `node out/t37-direct-test.mjs structure S01 12` still works but
   NOTE it carries the SAME mix swap bug in its own copy of build() - fix that copy or ignore its
   solution column until then.
2. Once the field reaches Claude's numbers (S01 ~4, S05 ~8, others 2.4-4 after round 3): restore the
   all-1 field, `node scripts/solve-snow.mjs > out/solve-snow-r7.log 2>&1` (foreground, timeout 900),
   then `node tools/film.mjs check > out/check-t37-r7.log 2>&1` - done-when needs backdrop <= 45 AND
   colour mean <= 7.5 AND shade/spray/snow/colour-back-to-pass (baseline 64/67 minus the three expected
   fails must all pass again). Anything else that fails is a regression - debug there, not the solver.
3. Then the six done-when stills f9 f108 f150 f200 f370 f506 looked at large beside the original
   (`node tools/film.mjs still fN --samples 16`, read the jpgs): same white, same soft shade, small
   crisp dents, a few sharp glints, no brown stain, mounds instead of plates.
4. Then tick T37 and move to T38 (read its full text in tasks.md; the closing map is T38/T39/T18e).

## Diagnostic tools (in out/, git-ignored but ON DISK for the next session)

- `out/t37-orig.json` - the original's cells (108 frames, 12 MB); the solver regenerates it from
  out/t37-orig.py if missing. `out/t37-mask.json` + `out/t37-yours-r0.json` - the mask shares and the
  all-1 render's cells (regenerate with out/t37-diag.mjs, ~30 s).
- `out/t37-diag.mjs` - baseline metric + per-shot log-ratio/target distributions. `out/t37-direct-test.mjs`
  - offline exact solve (modes `<shot>`, `balance`, `structure <shot> <frame>`) - **carries the mix swap
  bug in its build() copy; fix before trusting its solution column.** `out/t37-gamma.mjs` (s245) - the
  per-shot display response gamma (bright cells ~0.42-0.66). `out/t37-mask-probe.js`, `out/t37-resp-probe.js`.
- Fields/logs: `out/snow-field-r5.js` (no-IRLS, diverged), `out/snow-field-r6.js` (mix-fixed IRLS,
  under-corrects), `out/solve-snow-r5.log`, `out/solve-snow-r6.log`, `out/check-t37-start.log` (64/67),
  `out/check-t37-r6.log`, `out/t37-diag.log`.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, foreground, timeout 300, write to out/check-*.log.
- `node tools/film.mjs still fN --samples N` (shots/still/NNNN.jpg); `compare Sxx [--zoom rider]`;
  `strip Sxx`; `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with
  JSON.stringify; 180 s per run); `check --query notrees=1`.
- In-page pixel reads: after `await window.__film.seek(t, {samples})`, read the #film canvas via
  drawImage into an OffscreenCanvas + getImageData. ~12 ms per seek at samples 4 - a whole 108-frame
  pass fits in ONE eval call.
- NEVER put `window.__dbg` (or scene/camera) into a JSON.stringify - circular/huge, the eval dies.
  `Object.keys` on a Map returns [] - use Array.from(m.keys()).
- Raycasts: THREE ignores `object.visible` on ancestors; `rc.params.Points.threshold = 1e-6`;
  `rc.camera = camera`. To remove geometry for a test ZERO THE INSTANCE MATRICES - never group.visible.
- `window.__dbg = { decorCache, bgCache, scene, camera, THREE }`; `window.__film = { seek, camera,
  objects, rings, info, stage, time, ... }`; `window.__snow` (field textures + fx, this task).
- Joined-gate iteration without a full check: `node tools/film.mjs eval "$(cat
  scripts/t18g-joined-all-eval.js)" --t 0` (~100 s). `CLOTH=1 node tools/film.mjs check`.
- Offline gate replicas in scripts/ (alike-replica, colour-delta, solve-shade, solve-sky, t18g-*,
  pines-replica, ...); out/t35-pts.py (4-point backdrop replica, runs ~0.5-1 ABOVE the gate's sampler -
  trust a full check for the final call); out/t37-orig.py (the solver's original cells).
- check.json conventions: skyline y in 360x640 space; forest masks 18x32 cells of 40 px over
  720x1280; the backdrop rule's printed list is a MEDIAN PER (shot, cell) GROUP; the spray gate counts
  20x20 cells (36x64) where MINE is > 87 L AND > 4 L brighter than the original.

## Carry-forward gotchas (still apply)

- **bandSlope's difference quotient is in NOISE CELLS (divide by 0.24), NOT metres**: the metre
  quotient grows with f and every folded lump term sat on the +-0.35 clamp. Cell quotient: snow x1.12,
  lump sum mean exactly 0, clamp never hit. Do not "fix" it back.
- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static tall
  decor back into a BG shot. bg group build must stay a pure function of time.
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material;
  toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be GREEN
  (the gate side is satisfied - pines 2 of 15 - but the look wants green; the greener-albedo lever was
  tried twice and REVERTED; with T37's field in place it is worth ONE retry with a full check).
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; the contact line's five underside points use local
  (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027,488,496]];
  frames 141/378 have no keys boxes; 526 only banner2027; sheets reference/shots/Sxx.jpg (S10/S12/S15/S17
  a/b); reference/objects/<name>.jpg; reference/frames/NNN.jpg ZERO-PADDED. The gates sample the
  reference frames live; the solver reads them from disk (out/t37-orig.py) but NEVER from the film page.
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath
  323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick UNLIT frames.
- Tree model: recipe in tasks.md T18a; spruce firTip/quarter/notch pin the CLOSE model; fir albedo
  #8d918a and rims 2.9 are CLOSE-look gate loads. The skirt's spec numbers are DEVIATED (s240).
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM saturated pair.
- S12's tree group is STATIC in world (userData.static); the S12 HILL turns - keep that split.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner radius
  from the thing's outline AT LOAD; uv = world xz/800. Rings carry a CLONE of the ground material
  (`ringMat`, vertexColors on, shared onBeforeCompile) + a vertex-colour dark line - keep the clone's
  onBeforeCompile. The clone's colour is synced from the ground every shot in applyLight. uShadeCol is
  a SHARED handle written by setShade(id, col) from mod.shadeCol. MOUNDs (T37) work the same way
  (moundMat, nofill set explicitly, colour synced).
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift body).
- Vertex colours multiply into EVERY look's albedo - compensate per look.
- The `touch` gate has TWO clauses - the board clause and the things wide-patch clause. Do not "fix"
  touch by touching tree or rider code.
- T18g specifics (all verified, do not reopen): the JOINED probe inks head RED / body BLUE; head-set
  includes hood, rim tube, face, muzzle, carve shell, eyes, ears, tuft, cups, rings, goggle rim, stubs,
  lens. `furn` must stay in the torso-reparent list. strip() z = surf(q)+off; the lathe is 24-segment
  faceted - keep ribbon offsets >= 0.003. The neck tube rows: 0 flap (ball+0.006), 1 ring (ball+0.012),
  2-8 cubic, 9 jacket - do not reorder without redoing the _ni skip condition.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0 (mat() converts); boot straps share
  C.strap at roughness 0.55, the cords at 0.7. Any color filter on jacket furniture must use the
  RENDERED hex, or match on geometry (cord ribbons: BufferGeometry with 20 positions in `furn`).
- Skin gate SPOTS are offsets from the T anchor in head-box fractions: hood [0.04,-0.53], face behind
  lens [0.04,-0.27], cheek [-0.2,0], muzzle [-0.09,0.1], T [0,0.13]. In S02 the hood renders the
  jacket's tone (#242955 + emissive #34394e @0.45) by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the map -
  a change there moves S01/S02/S15/S16/S17 at once. (T37's mounds changed all of them.)
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in userData)
  and an albedo cut; a per-shot material override must save and restore that state. Materials with
  userData.nofill are skipped (line 69).
- GEO_CACHE in tree.js is keyed variant|lightsOut only - geometry edits need a page reload.
- The bright star at x345 y150 in S02 is the GOGGLE glint, not the sun: the T18c disc nudge
  [0.082,0.169,-0.982] is CLOSED and reversed (s02.js tracks the sun right).
- The old S02 shade list is CLOSED: the seven hand-typed blobs + shadeCol are the contract; T37 KEEPS
  them (the only ellipses left) and the field comes on top. solve-shade.mjs is unused.
- bridgeLegs' two branches both read `mgLong`; TROUSER_MG { S02: 0.012, S05: 0.012 } default 0.05.
- The FEET probe standalone (out/t36-feet.js) disagrees with check's own FEET run on several frames -
  trust a full check for feet/spray verdicts.
- T37 SPECIFICS (s244/s245): the mask switch goes through the texture, never fieldAmt (applyLight
  rewrites it every seek); cell rows have exactly 16 non-zeros (frames land on keys); the channel block
  of the solve system decouples mod 3; banded storage needs row = the LARGER index; gamma (display
  response to the field log) is ~0.42-0.66 measured at bright cells; **build()'s key shares were the
  mix swap (s245, FIXED) - segment()'s w is the SECOND key's share.**

## Failed / closed levers (do not retry blind)

- T37 s245: the r6 IRLS field (mix fixed) UNDER-CORRECTS - backdrop 50 -> 63, S01 cell metric 12.57 vs
  ~4; the ground correction does not land on the backdrop-sampled foreground/mid rows. Reverted; the
  spatial balance / round count is the open question (measure first). The no-IRLS variant (r5) DIVERGES
  (S02/S11/S15 run away, fields hit the clip) - superseded by the mix fix anyway. The s244 IRLS
  per-iteration flatness and the s244 fieldAmt-toggle mask (zero cells) and the Map+Jacobi-CG (never
  converges) are all closed.
- T36: uniform mg 0.012 on the long legs = feet 9-10 of 95; cuff tapers 0.45/0.50 REVERTED. The
  per-shot TROUSER_MG is the answer (decisions s241).
- T35 backdrop: greener SPRIG_COLS + fir lift = backdrop 73 -> 74, REVERTED (s239). Plump cushion =
  73 -> 74, REVERTED. applyTreeShot off changes nothing. S09 needle factor 0.9 -> 1.0 REVERTED. Skirt
  on the shared trng stream: closed (s240). x0.72 on BG S09 entries 1/7 is the passing value.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split (T34's corners are the answer);
  t15n2 global refit worsens S01/S09/S10; shade fit gamma 1 and 0.4 both wrong (floor 0.55 passed); do
  NOT reopen the shade SHAPE. The old T37 shade re-fit was REPLACED: the new T37 deletes every
  shades.js ellipse except S02's under a picture-space snow field.
- A STATIC S12 dome; the camera-hung turn track IS the answer (T18h done, dome closed).
- s225-s228 lists: low 526 camera; ring discard-in-shader; lumpy lips; wreath sink 7.5%; stocking toe
  growth; fillCol #8a2a5e; snow albedo brightening; bell metal darkening; snowman knit darkening; pillow
  rings; tufts OFF; shade flat 0.9; stocking "mean of corner normals" SKIPPED; snow/cuff/knit albedos
  pinned (cuff #c9b0b6); no new blind levers in s224.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- T34: do not chase S08/S01 per-shot colour with more solver rounds (decisions s238).
- s243: the metre-quotient bandSlope (the handoff plan's literal code) - see gotchas; REVERTED to the
  cell quotient in the same session.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals ACCEPTED
  (decisions s225). The dome is DONE.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove the old f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop budget
  (accepted old misses, s240 list). S09 f249 sky-low accepted.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; T18a tree rows s209; s210-s241 in decisions.md; s242 = T37 reconnaissance;
  s243 = T37 steps 1+3+4+5+6+7 coded, solver written unrun; s244 = mask fix + exact solve + IRLS
  runaway; s245 = the mix swap found (Claude) + fixed + verified, recipe restored, but the field still
  under-corrects (backdrop 63) - the spatial balance is the open blocker.

## Next task (exact)

See "Next step (exact)" above: diagnose the under-correction (where the darkening lands vs where the
backdrop/mask cells are), fix the spatial balance or round count, re-run the solver from all-1, full
check (backdrop <= 45, colour <= 7.5, shade/spray/snow/colour pass), then the six done-when stills,
then tick T37 and start T38.