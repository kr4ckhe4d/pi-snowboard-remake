# Handoff

## Current state (session 252 end)

**T39 is PARTIAL - the code is COMPLETE and committed; only the final visual sign-off of three
done-when frames remains.** Everything is written: map-trees.js (top-row window + mapEndDecor),
s16.js (all T39 tables), s17.js (554 constants), and the map cloth emissive fix. `check` is 67/67
(out/check-t39-r2.log): S16 colour 7.8 -> 6.2, S17 6.8 -> 6.3, `black` gate back to 2/117 (the S16
f526/f531 near-black is gone), place S16 0.7% / S17 0.1%, 554/555 join mean |diff| 1.11 (seamless,
same as the T38 baseline). Baseline at session start was out/check-t39-start.log 67/67.

What was done this session (all committed):
1. **src/shots/map-trees.js**: `TOP_ROW` set of the three far-end entries (`258,26,104,1`
   `325,22,40,0` `413,20,56,0`) get `f: [537, 674]` on their decor entry (matched by exact tuple so
   the outside entries [140,-60]/[20,-40] and the right column's [582,6]/[680,10] are never caught);
   added `buildMapEndDecor()` / cached `mapEndDecor()`: ten hills `{t:"hill", p:[x,6.6], s:r,
   sy:h/(0.7*r), f:[526,536]}` and eleven slim upright firs `{t:"tree", look:"map", b:1, p:[x,z],
   s:w/1.02, sy:h/(1.78*s), f:[526,536]}` (NO lean field - upright). Numbers verbatim from the task.
2. **src/shots/s16.js** REWRITTEN: `map:true`, `yaw:{house:0.6,gift:-0.5}`, `flight` track (mapScale
   0.58..1), constant present places as `() => [x,y,z]` functions (main.js calls `tr(tf0)` - plain
   arrays would throw), constant present scales, `scaleRoot` (wreath `tf => 1.10*flight(tf)`; the two
   gate size tracks), `clothY` gate tracks, `clothEm`/`digitScale`/`postThick` tracks, `snowTint`
   function (rgb(217,213,211) -> #d8cccc over f534..f550), `sky:{top:hor:"#5a6a7d",cloudAmt:0}`,
   camera table (526..554, 554 = S17 rest), gate place tracks, `decor:[...mapTreeDecor(),
   ...mapEndDecor()]`. Kept lens 0.005, bloom, light line, sunWobble 0.09, lean, focus track, snow 1.02.
3. **src/shots/s17.js** REWRITTEN: same present places/scales as constants, banners + wreath at the
   554 constants (scaleRoot wreath 1.10 / 2026 0.739 / 2027 0.623; clothY 1.105 / 1.36), `map:true`,
   yaw, clothEm 0.12, digitScale 0.86, postThick 1.6, `decor: mapTreeDecor()` (no EOW - gone by f555).
4. **src/main.js**: map cloth emissive base changed from the task's (0.045,0,0.026) to **(0.32,0,0.032)**
   with clothEm still the multiplier - see decisions s252. Without it the map cloth rendered
   near-black (the world albedo #200008 under the map light's NdotL ~0.26 on the +z face); the bright
   digits on the same face proved the face IS lit, so it was the albedo, not shadow.

## Next step (exact) - finish T39

Only the done-when sign-off: `still f530 f541 f550 --samples 24`, open each large beside
reference/frames/NNN.jpg, confirm sky/hills/slim firs behind the gate, plain crimson cloths with matt
gold digits, presents within a finger's width. f526/f528/f534/f554/f555 are ALREADY looked at and
correct (f528 shows sky + white hills + slim firs + the small 2026 gate behind the bright crimson
2027 cloth, matching the original). If f530/f541/f550 look right, tick T39 `[x]`, run a final
`node tools/film.mjs check > out/check-t39-final.log 2>&1; tail -1`, commit, done. After T39: T18e
(3 of 3), then T40, T41/T42 as listed - one of T39/T18e/T40 per session, in that order.

Likely residuals (do not panic-fix): the map cloth at f526/f560 (clothEm 0.15/0.12) is a darker
crimson than the original's lit cloth - the task's emissive ramp cannot make it bright at f526
without blowing out f541; the EOW firs' silhouette vs the original's (s/sy are the measured
convention); the snow-edge line at z 6.0 (hard discard edge, hills cover most of it).

## What is coded (relevant; unchanged elsewhere from s251)

- `src/shots/map-trees.js` - the 67-entry map tree list (T38) + `TOP_ROW` windows + `mapEndDecor()`
  (hills + EOW firs). Entries are read-only shared objects; per-shot state (yawQ, imList, win) lives
  on the wrapper `e = { d }` in main.js. `f` is read-only data on `d`, fine to share.
- `src/models/tree.js` - looks snowy/dark/glow/lit/map; `mapTreeGeometry(b)` keyed `map|b`; native
  map-tree width 1.02, height 1.78. GEO_CACHE means geometry edits need a page reload.
- `src/main.js` - decorGroup (leaned base matrices, b flag, sy, windows, `f` windows zero the matrix
  outside), applyMapLean (pitch ramp 0@30deg .. 1@68.8, S17 holds 1), the T39 map gate block (map
   cloth emissive base now (0.32,0,0.032) x clothEm, plainHide/mound/ball/clothEm, digit colour after
   applyGlow), mapScale factor on the presents (ELSE branch only), per-thing yaw, snowTint function
   support, groundCut (uCutZ 6.0 in S16 to f536).
- The `place` loop calls `tr(tf0)` - every place value MUST be a function or track, never a bare array.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify).
- In-page pixel reads: after `await window.__film.seek(t,{samples})`, read the #film canvas via
  drawImage into an OffscreenCanvas + getImageData. Frame joins: stills fN/fN+1 + numpy abs diff.
- NEVER JSON.stringify scene/camera (circular). Object.keys on a Map returns [] - use Array.from.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.

## Carry-forward gotchas (still apply)

- **T39 map cloth emissive**: base (0.32,0,0.032) x clothEm (decisions s252). The task's (0.045,0,0.026)
  renders the cloth near-black in the map light. Do NOT revert to the task value without re-checking
  the `black` gate and the done-when's "plain crimson cloths".
- **T39 place values must be functions/tracks** (main.js calls `tr(tf0)`); constant places use
  `() => [x,y,z]`.
- **T39 map block ORDER**: extras copy `g.position` AFTER the lean shift, and the digit colour runs
  AFTER `applyGlow(t)`; moving either breaks the join or the colour.
- **T39 windows**: the top-row trees and the EOW row ride the decor `f` windows; `w.base` is the
  LEANED matrix - keep it leaned; the EOW firs have NO lean field (upright). S17's frames 555-674 are
  all inside the top-row window [537,674], so S17 keeps them on.
- **T38 map trees: the shared decor array is wrapped per decorGroup call** - per-shot state lives on
  the wrapper `e`, never on the entry object `d`. S16's decor is a NEW array (spread) whose entry
  objects are shared with S17's - entries stay read-only.
- **T38 lean: the base instance matrix is LEANED** (factor 1). Fringe droop 0.45-PI/4 on purpose.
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
  CLOSE-look gate loads. The skirt's spec numbers are DEVIATED (s240).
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
  and an albedo cut; a per-shot material override must save and restore that state. Materials with
  userData.nofill are skipped (line 69).
- GEO_CACHE in tree.js is keyed variant|lightsOut (and map|b) - geometry edits need a page reload.
- The bright star at x345 y150 in S02 is the GOGGLE glint, not the sun.
- The old S02 shade list is CLOSED: the seven hand-typed blobs + shadeCol are the contract; T37 KEEPS them.
- bridgeLegs' two branches both read `mgLong`; TROUSER_MG { S02: 0.012, S05: 0.012 } default 0.05.
- The FEET probe standalone disagrees with check's own FEET run - trust a full check.
- T37 SPECIFICS (s244/s245): the mask switch goes through the texture, never fieldAmt; cell rows have
  exactly 16 non-zeros; banded storage needs row = the LARGER index; gamma ~0.42-0.66 at bright cells.

## The solver - scripts/solve-snow.mjs (runs ~52 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes - T38/T39 touch S16/S17 only, so it did NOT need a re-run.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- `out/t37-orig.json` - the original's cells (108 frames); the solver regenerates it if missing.
- `out/check-t39-start.log` (67/67 baseline), `out/check-t39-r1.log`, `out/check-t39-r2.log` (67/67,
  the current state). `out/t37stills/`, `out/t38glint/` from earlier sessions.

## Failed / closed levers (do not retry blind)

- T38 map tree picture width: the contract's `s = W/1.02` vs the original's ~1.6x wider trees - CLOSED;
  the left-column f560 gap is an accepted residual (decisions s250).
- T38 fringe droop at 0-20 deg: green starburst rings from above - CLOSED.
- T37 s246/s248 glints: both variants CLOSED; the s248 split test is the answer.
- T35 backdrop: greener SPRIG_COLS + fir lift REVERTED; plump cushion REVERTED; skirt on the shared
  trng stream closed; x0.72 on BG S09 entries 1/7 is the passing value.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split; do NOT reopen the shade SHAPE.
- A STATIC S12 dome; the camera-hung turn track IS the answer (T18h done, dome closed).
- T34: do not chase S08/S01 per-shot colour with more solver rounds (decisions s238).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals ACCEPTED.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove the old f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; s210-s241 in decisions.md; s242 = T37 reconnaissance; s246 = T37 closed
  (67/67); s250 = T38 CODED and closed (67/67); s251 = T39 infrastructure coded; s252 = T39 code
  COMPLETE (67/67), only f530/f541/f550 sign-off left.