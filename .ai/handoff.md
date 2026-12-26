# Handoff

## Current state (session 255 end)

**T40 is PARTIAL — the code is on disk but the page does not place the banner yet; one runtime
bug is unresolved.** T40 = the 2026 banner mid-ground in S06. What is coded this session:

- `src/scenery.js` (NEW): the general helper Claude's T44 text asks for ("table in, position and
  scale out", reused by T44 for S04/S05/S07/S08/S11/S15). `sceneryAt(spec, f, camera, naturalW)`
  accepts the table itself or a `{ w, table }` spec. Per frame: linear interpolation of the
  entries (frame, foot x, foot y, width px of 720x1280); shown from 0.6 frames before the first
  entry to 0.6 after the last, otherwise `p = [0, -80, 0]` (far below the snow) and `on: false`;
  the camera ray through the foot pixel, depth `min(ray/snow meet, 24 m)`; `size = w * mpp(d) /
  naturalW` with `mpp = d * 2 tan(fov/2) / 1280`. TWO deliberate deviations recorded in the file:
  (a) a ray that does not meet the snow within 24 m (the S06 gate's foot sits at or above the
  horizon in the original - it stands on a far rise) keeps the height it has at the cap instead of
  flattening to y 0, otherwise the whole gate lands behind the rider's head; (b) `SCENERY_W` map
  (banner 1.81, snowman 0.86, gift 0.74, bell 0.70, ball 1).
- `src/main.js`: `import { sceneryAt }`; after the extras-visible loop a `mod.scenery` block sets
  each thing's position (object AND extras), `g.visible = cast.has(name) && at.on`, and `scenS[name]
  = at.s`; the per-shot scale loop reads `scenS[name]` before `mod.scale[name]` (the banner branch
  then scales clothParts/extras by it, as for S16/S17).
- `src/shots/s06.js`: `cast` now `["rider", "bauble", "banner2026"]`; the earlier per-frame place
  TRACK was REMOVED and replaced by `scenery: { banner2026: { w: 1.81, table: [[135,355,566,106],
  [138,348,556,100],[144,319,538,102],[150,302,514,97],[156,371,537,98],[159,456,579,99],
  [162,490,632,100],[165,492,730,100]] } }` (T44's S06 row, from outside the loop).

**THE BUG (exact, verified with eval):** at t=4.8/5.0/5.5 the page reports
`objects.banner2026.visible` true (latest run) but `position (0,0,0)` and `scale.x 1`; the stills
show no banner. The served modules ARE the new ones (checked in-page with fetch: main.js contains
"sceneryAt", s06.js "scenery:", scenery.js "Array.isArray"). A position of exactly (0,0,0) from the
scenery block happens only if `camera.position` is (0,0,0) when the block runs (then d = 0 and
p = 0), OR the block does not run at all (then visible would come from the cast loop and the
position from nothing) - the two runs disagreed about `visible` (false, then true) which points at
the Chrome module cache being inconsistent BETWEEN runs (film.mjs profile dir persists: line ~76
kills old Chrome by profile). NEXT SESSION, FIRST: re-run the eval
`node tools/film.mjs eval "(async()=>{await window.__film.seek(5.0,{samples:1});const o=window.__film.objects.banner2026;return JSON.stringify({vis:o.visible,pos:o.position.toArray().map(x=>+x.toFixed(2)),sc:+o.scale.x.toFixed(3)});})()" --t 5.0`
- if pos is still (0,0,0): add a temporary `window.__dbg.push(["scen", tf0, camera.position.toArray(), at.p, at.on, at.s])`
  inside the main.js scenery block, read `window.__dbg` after a seek, and see whether the block
  runs at all and with what tf0/camera. Note tf0's unit there (frames) and that the block sits
  AFTER `camera.lookAt`/`updateMatrixWorld` (~line 745) and AFTER the extras reset loop.
- if the block runs with a good camera: the bug is downstream (something resets the position);
  grep for other `position.set` on objects between the block and the render.
- Chrome cache suspicion: if the eval keeps disagreeing with the disk, restart is not possible
  (never kill by name) - instead check with the in-page fetch trick what module text the page
  really has, and prefer trusting the fetch test over the eval symptom.

**WHAT THE FIXED PLACEMENT SHOULD PRODUCE (computed, out/t40-fit2.mjs + hand):** with the fy0 cap
deviation the cloth boxes land on the original's measured boxes: f144 ~[268,446,368,468] (original
[268,446,368,468]), f150 ~[251,426,351,446] vs [251,426,351,446], f156 ~[323,448,418,466] vs
[323,448,418,466], f135 ~[333,476,408,496]; at f159-165 the helper puts the gate close and low on
the snow (feet 579/632/730 meet the snow within 24 m at f159/162/165: ~47 m capped, ~18 m at 165);
from f166.6 it is hidden below the snow. The foot pixel at f144/150/156 sits AT the horizon, so the
capped root y (~0.4-0.8 m) puts the post foot at the horizon line - invisible, reads as the far rise
the original's gate stands on. If it ever reads as floating, look at the mound only.

**Done-when status:** NOT verified. No `check` run this session; no `compare S06` yet. The place
track version was measured earlier (stills out of date now): the v2 box-fit track put the boxes on
the original's but floated the root 0.3-0.9 m (post foot against the sky) - Claude rejected that
("never at 46 m in the air"); the scenery helper is the accepted replacement ("keep the better of
the two in S06" - the helper with the fy0 deviation is the better one, by the computation above).

## Next step (exact)

1. Diagnose the (0,0,0) bug as above (one eval + one temporary __dbg push in the main.js scenery
   block, then remove the push).
2. `node tools/film.mjs still f144 f150 f156 f165 --samples 12` and measure the cloth runs with the
   mask script pattern in out/ (r>80, r-g>45, r-b>35, runs >60 px wide, y 330-560): remake should
   read ~[268,446,368,468] / [251,426,351,446] / [323,448,418,466] like the original; then LOOK at
   the stills beside reference/frames/144.jpg 150.jpg 156.jpg.
3. `node tools/film.mjs compare S06` (banner visible in the mid-ground at 144-156 like the
   original), then a FULL `node tools/film.mjs check > out/check-t40-r1.log 2>&1; tail -1
   out/check-t40-r1.log` (timeout 300): every line that passed at the session start must still
   pass. Session-start baseline for this session was NOT taken (no check was run at session start);
   take the last full check as the reference: out/check-t43-final.log 67/67 (s254).
4. Gate notes for the banner in S06: keys.json has NO banner2026 box or far/covered entry in S06,
   so the `extra` line only counts it if the remake's cloth box is >= 1% of the frame (it is ~0.3%
   - safe); `place`/`behind`/`things` do not measure it in S06; `stay` tracks trees/hills only.
5. If T40 closes: tick it, then T18e is next by file order (the closing map furrow/light/stars/
   names), then T41/T42, T44 (the helper is ready for its tables), T45, T46, then T19-T21.

## What is coded (relevant; this session)

- `src/scenery.js` - the helper (above). `SCENERY_W` exported.
- `src/main.js` - the `mod.scenery` block (~line 765-779) and `scenS` in the scale loop (~line 790).
- `src/shots/s06.js` - cast + scenery table; NO banner place track any more.
- `out/t40-fit.mjs`, `out/t40-fit2.mjs` - the two offline fits (v1 static-per-frame with free root
  y; v2 per-frame exact box). Superseded by the helper but keep the numbers.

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
- **T40 (this session): the S06 gate's foot pixel is at or above the horizon in the original** (it
  stands on a far rise); a helper that flattens a capped ray to y 0 hides the gate behind the
  rider's head at 144/150. The fy0 deviation in scenery.js is the fix - do not revert it without
  re-reading the boxes above.

## The solver - scripts/solve-snow.mjs (runs ~52 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes - T38/T39/T43/T40 touch S16/S17/S06 scenery only, so it
did NOT need a re-run this session.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- `out/t40-fit.mjs`, `out/t40-fit2.mjs` - the S06 banner fits (v1, v2 with free root y) and the
  camera matrices they used.
- `out/t43-strip.py`, `out/t43-stay.js` + `out/t43-stay-cur.json`, `out/s254-cols-560.jpg`,
  `out/s254-cols-600.jpg`, `out/t37-orig.json`, `out/check-t43-start.log`, `out/check-t43-r1.log`,
  `out/check-t43-final.log` (67/67), `out/check-t39-s253-start.log`, `out/check-t39-final.log`,
  `out/s253-signoff-*.jpg`, `out/s253-pole-530.jpg`, `out/t37stills/`, `out/t38glint/`.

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

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals ACCEPTED.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove the old f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; s210-s241 in decisions.md; s242 = T37 reconnaissance; s246 = T37 closed
  (67/67); s250 = T38 CODED and closed (67/67); s252 = T39 code COMPLETE; s253 = T39 CLOSED (67/67);
  s254 = T43 CLOSED (67/67); s255 = T40 PARTIAL (helper + wiring on disk, runtime bug open, no
  check run).