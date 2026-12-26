# Handoff

## Current state (session 254 end)

**T43 is DONE.** The four causes of the pale-green-star map trees are coded in `src/models/tree.js`,
map branch only (half-circle lobes, notch sink/darken, piecewise shade, inner cone RADIUS 0.42 in
#24272a, needles #3c4038 with no lifted fill, droop -6..48 deg). The done-when metric - strip x
0-60, y 0-900 of f560, darkest tenth mean brightness - reads 60.5 at 48 samples (61.0 at 24), limit
65, was 108.6 at session start, original 37.3 as measured by out/t43-strip.py. f560 and f600 were
looked at large beside the original in column composites (out/s254-cols-560.jpg, -600.jpg): round
white cushions, dark gaps, dark-green under-fringe like the original's, no pale green fringe. Full
check 67/67 twice (out/check-t43-start.log = baseline, out/check-t43-r1.log, out/check-t43-final.log);
S16 colour 6.2 -> 5.9, S17 6.3 -> 5.8, `map` PASS; `object tree` (close snowy look) re-sheetsed and
unchanged. Session-start baseline and final both 67/67.

## Next step (exact)

Next task by the AGENTS.md rule (first open task in file order): **T40 - the 2026 banner mid-ground
in S06** (tasks.md, the task right after T43). At f144-f156 the original still shows the 2026 banner
small in the mid-ground ahead; the remake does not draw it in S06 at all (`objects.banner2026.visible`
false at t=5.0). Put it in S06's cast at its mid-ground place as a per-shot track (the cloth and its
posts/balls/mounds are shared models - a per-shot track only), so `compare S06` shows it where the
original has it. Done when: compare S06 shows the banner in the mid-ground at 144-156 like the
original, the place/extra/skyline lines still pass and a full check shows no line that passed before
failing. Look at reference/frames/144.jpg f150.jpg f156.jpg large first.

After T40, in file order: T18e (the furrow/light/stars/names of the closing map), T41/T42 (S12 is
the map's hill), T44 (passed presents in the background), T45 (his head), T46 (the stocking), then
the T19-T21 reviews.
NOTE: the [~] markers on T15n2 (line ~1761) and T18 (line ~2351) are STALE split parents, not live
partials (T15n2's blocker was fixed by T31; T18's remainder is T18e). Do not pick them as "first [~]".

## What is coded (relevant; unchanged this session except tree.js map branch)

- `src/models/tree.js` - looks snowy/dark/glow/lit/map; `mapTreeGeometry(b)` keyed `map|b` (GEO_CACHE:
  geometry edits need a page reload). T43 map branch: lobe `shareAt(phi) = 0.74 + 0.30 c^0.7` with
  `c = sqrt(1-(2 phi - 1)^2)`, `radiusAt = r * len * shareAt`, `notchAt = min(1, (1-c)*1.3*shareAt)`;
  cushion y sinks `0.085 * not * min(1, v/0.30)` for v>0; vertex shade piecewise over q (0.97 to
  0.78, 0.90 at 0.92, 0.72 at rim, 0.46 for v<0) times `1 - 0.28*not*not`; inner cone
  `ConeGeometry(0.42, 1.5, 20)` translated +0.05 (middle 0.8) in firIn `#24272a` (MeshBasic, unlit);
  fir `#3c4038` with `userData.fillT = 0`; fringe droop `rng.range(-6deg, 48deg)`. Native map-tree
  width 1.02, height 1.78; MAP_LAYERS lobes 11/10/9/8/6/5.
- `src/shots/map-trees.js` - the 67-entry map tree list (T38) + `TOP_ROW` window [537,674] +
  `mapEndDecor()`: ten hills `{t:"hill", p:[x,6.6], s:r, sy:h/(0.7*r), f:[526,536]}` and eleven slim
  upright firs `{t:"tree", look:"map", b:1, p:[x,z], s:w/1.02, sy:h/(1.78*s), f:[526,536]}` (NO lean).
- `src/shots/s16.js` - `map:true`, yaw, flight (mapScale 0.58..1), present places as `() => [x,y,z]`
  functions, gate size/clothY tracks, `scaleRoot`, clothEm/digitScale/postThick tracks, snowTint
  function, plain sky #5a6a7d, camera table 526..554, decor spread of mapTreeDecor()+mapEndDecor().
- `src/shots/s17.js` - the 554 constants (same present places/scales, gates at rest), `map:true`,
  clothEm 0.12, digitScale 0.86, postThick 1.6, decor mapTreeDecor() (no EOW - gone by f555).
- `src/main.js` - decorGroup (leaned base matrices, b flag, sy, windows, `f` windows zero the
  matrix outside; per-shot state on the wrapper `e = { d }`), applyMapLean, the T39 map gate block
  (plainHide lines/studs, mound hide, postThick, balls at cloth corners, cloth emissive base
  (0.32,0,0.032) x clothEm, digits AFTER applyGlow, extras copy g.position AFTER the lean shift),
  mapScale factor on presents (ELSE branch only), per-thing yaw, snowTint function support,
  groundCut (uCutZ 6.0 in S16 to f536). The `place` loop calls `tr(tf0)` - place values MUST be
  functions or tracks, never bare arrays.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify).
- In-page pixel reads: after `await window.__film.seek(t,{samples})`, read the #film canvas via
  drawImage into an OffscreenCanvas + getImageData. Frame joins: stills fN/fN+1 + numpy abs diff.
- The T43 strip metric: `python3 out/t43-strip.py shots/still/0560.jpg` (darkest tenth of x0-60,
  y0-900; limit 65).
- NEVER JSON.stringify scene/camera (circular). Object.keys on a Map returns [] - use Array.from.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.

## Carry-forward gotchas (still apply)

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
- The bright star at x345 y150 in S02 is the GOGGLE glint, not the sun.
- The old S02 shade list is CLOSED: the seven hand-typed blobs + shadeCol are the contract; T37 KEEPS them.
- bridgeLegs' two branches both read `mgLong`; TROUSER_MG { S02: 0.012, S05: 0.012 } default 0.05.
- The FEET probe standalone disagrees with check's own FEET run - trust a full check.
- T37 SPECIFICS (s244/s245): the mask switch goes through the texture, never fieldAmt; cell rows have
  exactly 16 non-zeros; banded storage needs row = the LARGER index; gamma ~0.42-0.66 at bright cells.

## The solver - scripts/solve-snow.mjs (runs ~52 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes - T38/T39/T43 touch S16/S17 only, so it did NOT need a
re-run.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- `out/t43-strip.py` - the T43 metric (strip x0-60 y0-900 darkest tenth; limit 65).
- `out/t43-stay.js` + `out/t43-stay-cur.json` - the stay diagnostic probe and its f534-540 output
  (which meshes change presence between which frames, with feet and world heights).
- `out/s254-cols-560.jpg`, `out/s254-cols-600.jpg` - original|remake column composites (T43 sign-off).
- `out/t37-orig.json` - the original's cells (108 frames); the solver regenerates it if missing.
- `out/check-t43-start.log`, `out/check-t43-r1.log`, `out/check-t43-final.log` (67/67),
  `out/check-t39-s253-start.log`, `out/check-t39-final.log`. `out/s253-signoff-*.jpg`,
  `out/s253-pole-530.jpg`. `out/t37stills/`, `out/t38glint/` from earlier sessions.

## Failed / closed levers (do not retry blind)

- T38 map tree picture width: the contract's `s = W/1.02` vs the original's ~1.6x wider trees -
  CLOSED; the left-column f560 gap is an accepted residual (decisions s250).
- T38 fringe droop at 0-20 deg: green starburst rings from above - CLOSED. (T43's -6..48 deg is the
  task's own range and passes; do not reopen.)
- T37 s246/s248 glints: both variants CLOSED; the s248 split test is the answer.
- T35 backdrop: greener SPRIG_COLS + fir lift REVERTED; plump cushion REVERTED; skirt on the shared
  trng stream closed; x0.72 on BG S09 entries 1/7 is the passing value.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split; do NOT reopen the shade SHAPE.
- A STATIC S12 dome; the camera-hung turn track IS the answer (T18h done, dome closed).
- T34: do not chase S08/S01 per-shot colour with more solver rounds (decisions s238).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside the remake's frame edge: ACCEPTED residual (s253), do not chase.
- T43 stay 0->1 drift: accepted (s254); the probe data is the starting point, not a fix.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals ACCEPTED.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove the old f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; s210-s241 in decisions.md; s242 = T37 reconnaissance; s246 = T37 closed
  (67/67); s250 = T38 CODED and closed (67/67); s252 = T39 code COMPLETE; s253 = T39 CLOSED (67/67);
  s254 = T43 CLOSED (67/67), metric 60.5 and both sign-off frames looked at.