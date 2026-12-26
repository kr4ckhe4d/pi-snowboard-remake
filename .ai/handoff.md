# Handoff

## Current state (session 256 end)

**T40 is DONE and closed (67/67 twice: out/check-t40-r1.log before the cloth fix,
out/check-t40-r2.log after; errors none; S06 colour 7.3, place 1.1).** The S06 2026 banner
mid-ground is placed by the src/scenery.js helper and measured on the original's boxes:

- cloth box (out/t40-cloth.py mask) f144 [267,450,367,470] vs original [268,446,367,467];
  f150 [253,430,348,448] vs [251,426,350,445]; f156 [321,452,419,470] vs [323,448,417,466]
  (x within 2 px, y within 4 px). compare sheets shots/compare/S06-1.jpg / S06-2.jpg looked at:
  the gate stands in the mid-ground at 135/138/144/150/156 like the original, is hidden behind the
  rider at 162 in both, gone at 169 in both.
- Two bugs were closed this session (decisions s256): (1) the position reset loop at the END of
  applyShot (`for ... if (!mod.place?.[name]) objects[name].position.set(0,0,0)`, ~line 1080) ran
  AFTER the scenery block and wiped the helper's place - it now also skips `scen[name]`; (2) the
  cloth read ~32-35 px high because the scale loop scales clothParts about the cloth's OWN centre
  while the extras (posts) shrink toward the root - the cloth's `position.y` is now written EVERY
  frame in the banner branch of the scale loop as `(userData.baseY ?? 1.36) * (scenS[name] !==
  undefined ? s : 1)`, with `baseY` saved in banner.js next to `cloth.position.y = 1.36`. The
  unconditional write resets S15/S16/S17 (verified clothY 1.36 at t 6.0/16.6/18.0).
- The ~4 px y residual is model proportion (cloth centre 1.36 over a 1.58 post) vs the measured
  foot pixel. Do NOT chase it by moving T44's table or the shared banner model.
- ACCEPTED residual f165 (tail frame, outside the done-when): the gate is placed exactly per the
  table (cloth centre projects to (492,655), 100 px wide, eval-verified) but the remake's rider
  torso (to x ~503) and one background tree at 23.8 m (x ~520-542) cover all but a ~25 px sliver;
  the original shows it fully in its gap. Raycast evidence in decisions s256. Do not chase by
  moving the S06 tree row (skyline/stay/backdrop gates) or the rider at 165 (place/ground gates).

## Next step (exact)

1. **T18e** (the first `[ ]` task in tasks.md, ~line 2951): the closing map, 3 of 3 - the furrow,
   its light, the stars and the names. Read its full text (the paint recipe with the factor table
   and the half-widths 0.145/0.062 is typed there), look at f528, f560 and f600 large beside
   reference/frames/528.jpg 560.jpg 600.jpg before coding. The furrow is a painted flat band
   (y 0.012) with vertex colours; mind the winding (back faces come out navy) and the mirrored join
   where the band crosses the sun direction.
2. Then T41/T42 (S12 is the map's hill), T44 (the scenery helper is ready - its tables are the
   S04/S05/S07/S08/S11/S15 rows; `sceneryAt(spec, f, camera, naturalW)` + `SCENERY_W` in
   src/scenery.js), T45, T46, then T19-T21.
3. One task per session; check first (`node tools/film.mjs check`, ~2 min, timeout 300, log to
   out/check-*.log) - baseline now 67/67 (out/check-t40-r2.log).

## What is coded (relevant; this session)

- `src/main.js`: the reset-loop skip (`&& !scen[name]`, ~line 1080) and the cloth position write in
  the banner branch of the scale loop (~line 795).
- `src/models/banner.js`: `cloth.userData.baseY = cloth.position.y` (data only, no render change).
- Unchanged from s255 but load-bearing: `src/scenery.js` (helper + SCENERY_W), the `mod.scenery`
  block in main.js (~line 767), the S06 cast + scenery table in src/shots/s06.js.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify).
- In-page pixel reads: after `await window.__film.seek(t,{samples})`, read the #film canvas via
  drawImage into an OffscreenCanvas + getImageData. Frame joins: stills fN/fN+1 + numpy abs diff.
- `__film.extras` is NOT on the contract; find an extras group by traversing `window.__dbg.scene`
  and matching `position` to the object's (done in the f165 diagnosis).
- The T43 strip metric: `python3 out/t43-strip.py shots/still/0560.jpg` (darkest tenth of x0-60,
  y0-900; limit 65).
- NEVER JSON.stringify scene/camera (circular). Object.keys on a Map returns [] - use Array.from.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.

## Carry-forward gotchas (still apply)

- **T40 (s256): the banner cloth's position.y is written EVERY frame by the scale loop**
  (baseY * s for scenery banners, baseY * 1 elsewhere). Any future per-shot cloth height must go
  through that write or it will leak between shots. The end-of-applyShot position reset loop skips
  scen names - keep it that way or the helper's place dies again.
- **T43 stay drift (s254, accepted)**: `stay` reads 1 miss (S16 at 537, cap 2, PASS) where s253 read
  0. At f537 the EOW window [526,536] closes and the top-row window [537,674] opens (both designed
  in T39); the probe counts 4 of the changing meshes as visible in both cameras (probe data
  out/t43-stay-cur.json, probe source out/t43-stay.js). Mechanism unresolved - the tracked feet and
  world heights do not depend on the lobe profile. If stay ever reaches 2, start there; do NOT
  "fix" it by moving the windows (they are T39's 536/537 join).
- **T43 fringe residual (accepted)**: the remake's under-fringe needles read a touch denser and
  spikier than the original's soft green edge; lobe counts are the task's typed 11/10/9/8/6/5 and
  the fringe count per layer is T38's formula. Do not thin them without re-reading the T43 text.
- **T39 residual (s253, accepted)**: the original's f530 shows the 2027 gate's RIGHT post leaning
  into the frame bottom-right; the remake's post lands just outside that edge (out/s253-pole-530.jpg).
  Unmeasured extra, not in the done-when; at f541/f550 the remake's posts read right. If you ever
  "fix" it, re-check f526-f532 AND f541/f550 - moving posts is a shared-model change.
- **T39 map cloth emissive**: base (0.32,0,0.032) x clothEm (decisions s252). The task's
  (0.045,0,0.026) renders the cloth near-black in the map light. Do NOT revert without re-checking
  the `black` gate and the "plain crimson cloths" done-when.
- **T39 place values must be functions/tracks** (main.js calls `tr(tf0)`); constant places use
  `() => [x,y,z]`.
- **T39 map block ORDER**: extras copy `g.position` AFTER the lean shift, and the digit colour runs
  AFTER `applyGlow(t)`; moving either breaks the join or the colour.
- **T39 windows**: the top-row trees and the EOW row ride the decor `f` windows; `w.base` is the
  LEANED matrix - keep it leaned; the EOW firs have NO lean field (upright). S17's frames 555-674
  are all inside the top-row window [537,674], so S17 keeps them on.
- **T38 map trees: the shared decor array is wrapped per decorGroup call** - per-shot state lives on
  the wrapper `e`, never on the entry object `d`. S16's decor is a NEW array (spread) whose entry
  objects are shared with S17's - entries stay read-only.
- **T38 lean: the base instance matrix is LEANED** (factor 1).
- **T37 glints (s248): the fragment's drawn pixel comes from vClip/w; only the glint's world point
  goes through uLensPV.**
- **bandSlope's difference quotient is in NOISE CELLS (divide by 0.24), NOT metres.**
- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static tall
  decor back into a BG shot.
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material;
  toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be GREEN.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; the contact line's five underside points use local
  (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027,488,496]];
  frames 141/378 have no keys boxes; 526 only banner2027; sheets reference/shots/Sxx.jpg (S10/S12/
  S15/S17 a/b); reference/objects/<name>.jpg; reference/frames/NNN.jpg ZERO-PADDED TO THREE DIGITS.
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath
  323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick UNLIT frames.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are
  CLOSE-look gate loads. The skirt's spec numbers are DEVIATED (s240). The map look is used ONLY by
  the map trees (map-trees.js list + mapEndDecor firs): S01-S15 never read it and the solver does
  NOT need a re-run for map-look changes.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM saturated pair.
- S12's tree group is STATIC in world (userData.static); the S12 HILL turns - keep that split.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner radius
  from the thing's outline AT LOAD; uv = world xz/800. Rings carry a CLONE of the ground material + a
  vertex-colour dark line - keep the clone's onBeforeCompile. uShadeCol is a SHARED handle written by
  setShade(id,col). MOUNDs (T37) work the same way.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift body).
- Vertex colours multiply into EVERY look's albedo - compensate per look.
- The `touch` gate has TWO clauses. Do not "fix" touch by touching tree or rider code.
- T18g specifics (all verified, do not reopen): JOINED probe inks head RED / body BLUE; `furn` stays
  in the torso-reparent list; strip() z = surf(q)+off; the lathe is 24-segment faceted - keep ribbon
  offsets >= 0.003; the neck tube rows order is load-bearing.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0; boot straps share C.strap at
  roughness 0.55, cords at 0.7. Any color filter on jacket furniture must use the RENDERED hex.
- Skin gate SPOTS are offsets from the T anchor in head-box fractions. In S02 the hood renders the
  jacket's tone by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the map -
  a change there moves S01/S02/S15/S16/S17 at once. T39's gate tracks touch the shared banner model.
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in userData)
  and an albedo cut; `fillT: 0` kills the fill (k = ft/lum = 0). A per-shot material override must
  save and restore that state. Materials with userData.nofill are skipped (line 69).
- GEO_CACHE in tree.js is keyed variant|lightsOut (and map|b) - geometry edits need a page reload.
- **T40 (s255/s256): the S06 gate's foot pixel is at or above the horizon in the original** (it
  stands on a far rise); a helper that flattens a capped ray to y 0 hides the gate behind the
  rider's head at 144/150. The fy0 deviation in scenery.js is the fix - do not revert it.

## The solver - scripts/solve-snow.mjs (runs ~52 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes - T40 touched S06 scenery placement only (no lights),
so it did NOT need a re-run this session.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- `out/t40-cloth.py` - the S06 cloth-band mask measurement (args: frame paths; y window 330-560 by
  default, pass 560 900 for the f165 tail); `out/t40-165-cols.jpg`, `out/t40-165-zoom.jpg` - the
  f165 original/remake crops; `out/t40-fit.mjs`, `out/t40-fit2.mjs` - the superseded offline fits.
- `out/t43-strip.py`, `out/t43-stay.js` + `out/t43-stay-cur.json`, `out/s254-cols-560.jpg`,
  `out/s254-cols-600.jpg`, `out/t37-orig.json`, `out/check-t40-r1.log`, `out/check-t40-r2.log`
  (67/67), `out/check-t43-final.log` (67/67), `out/check-t39-final.log`, `out/s253-signoff-*.jpg`,
  `out/s253-pole-530.jpg`, `out/t37stills/`, `out/t38glint/`.

## Failed / closed levers (do not retry blind)

- T38 map tree picture width: the contract's `s = W/1.02` vs the original's ~1.6x wider trees -
  CLOSED; the left-column f560 gap is an accepted residual (decisions s250).
- T38 fringe droop at 0-20 deg: green starburst rings from above - CLOSED. (T43's -6..48 deg is the
  task's own range and passes; do not reopen.)
- T37 s246/s248 glints: both variants CLOSED; the s248 split test is the answer.
- T35 backdrop: greener SPRIG_COLS + fir lift REVERTED; plump cushion REVERTED; skirt on the shared
  trng stream closed; x0.72 on BG S09 entries 1/7 is the passing value.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task texts.
  (NOTE: Claude's T40/T44 texts are not code - they are measurements and a recipe; the helper in
  src/scenery.js is written from the recipe, which AGENTS.md allows: "the numbers may be typed into
  the code".)
- s229: vertical-only sky gradient cannot give S10's warm/cool split; do NOT reopen the shade SHAPE.
- A STATIC S12 dome; the camera-hung turn track IS the answer (T18h done, dome closed).
- T34: do not chase S08/S01 per-shot colour with more solver rounds (decisions s238).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside the remake's frame edge: ACCEPTED residual (s253), do not chase.
- T43 stay 0->1 drift: accepted (s254); the probe data is the starting point, not a fix.
- **T40 (s255): the per-frame world place TRACK with a free root y (v2 fit) floats the gate's post
  foot against the sky at f144/150 - CLOSED by Claude ("never at 46 m in the air" / "always stands
  on the snow"); the scenery helper with the fy0 deviation replaces it.**
- **T40 (s256): the ~4 px cloth-y residual vs the table and the f165 occlusion sliver are ACCEPTED
  (decisions s256); do not chase with the table, the shared banner model, the S06 tree row or the
  rider at 165.**

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals ACCEPTED.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove the old f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; s210-s241 in decisions.md; s242 = T37 reconnaissance; s246 = T37 closed
  (67/67); s250 = T38 CODED and closed (67/67); s252 = T39 code COMPLETE; s253 = T39 CLOSED (67/67);
  s254 = T43 CLOSED (67/67); s255 = T40 PARTIAL; s256 = T40 CLOSED (67/67, out/check-t40-r2.log).