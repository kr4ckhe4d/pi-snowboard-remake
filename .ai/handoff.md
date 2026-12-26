# Handoff

## Current state (session 258 end)

**T18e is DONE ([x], out/check-t18e-r3.log: 67/67, errors none).** The closing map's furrow, light,
stars and names are complete (session 257) and this session finished its last two items:

1. **The rim beads are FIXED.** `buildRim` in src/trail.js no longer uses point sprites: the 5600
   lumps and 900 crumbs are two `InstancedMesh`es of yaw-only rotated, flat-shaded squashed
   icosahedra (`IcosahedronGeometry(1,0)`, scale (r, r*(0.7+0.35 rand), r)), material
   `MeshStandardMaterial` color #f5f1ee, roughness 1, flatShading, transparent, `userData.nofill`.
   Rim lumps sit at y = 0.012 + r*0.55 (ABOVE the furrow band - at r*0.3 the small lumps hid under
   the band and only the big ones showed, which was the second half of the beaded row); crumbs at
   y = r*0.25, sizes 0.003-0.010 (spec 0.004-0.014, deviated: at f522 the S15 camera is ~2 m away
   and the spec size read as scattered white balls). Per-frame gains in `update`: `rgain`
   0.65->1 and `cgain` 0.25->1 over f524-527 (the original's f522 foreground shows neither the
   bright lip nor the crumbs; they read from the S16 map distance on). `update` now sets
   `c.material.opacity` (no uniforms); the old LUMP_VERT/LUMP_FRAG/lumpTex are deleted.
   Why sprites failed (decisions s258): 2-4 px islands with gaps read as beaded rows, and their
   fragment wrote vec4(uColor*a, 1.0) under normal blending so every faded sprite edge blended to
   BLACK (dark rings). At the measured spread (~2 mm per side along the straight piece) the real
   lumps overlap ~10x and read as one crumbly continuous rope like the original's lip.
2. **The done-when frames were all looked at large beside the originals**: f522 (soft lip, crumbs
   gone, groove has dark+bright side - the dark band sits ~60-80 px right of the original's at that
   one blurred frame = S15 f522 camera-path residual, the paint is world-space and matched at
   f528/f560), f528 (crumbly rope on both edges, out/t18e-rim-rem6.png), f534, f541 (the end-z clip
   at 25.9 is off-frame below the gate - no visible cut edge; the trail winds to the gate like the
   original's), f560/f600 (previous session), f640 (names and stars faded in both, lit trail,
   greeting, banners). f541 side-by-sides in out/t18e-541-side.png / -clip2.png.

## What is HALF-done

Nothing of T18e. The next task in file order is **T41** (shot 12 is the map's hill, 1 of 2), then
T42, T44, T45, T46, then T19-T21. T44's scenery helper is ready (`sceneryAt(spec, f, camera,
naturalW)` + `SCENERY_W` in src/scenery.js). T41/T42's numbers are in .ai/tasks.md (the hill camera
track, the projection rule, the presents table, the trees/hills/shade tables).

## Verification state

- `node tools/film.mjs check` = 67/67 (out/check-t18e-r3.log) after the rim rebuild and the crumb/
  rim gains. Baseline at session start was 67/67 (out/check-t18e-r2.log, session 257).
- Probe tools: `python3 out/t18e-ring.py <imgs>` and `... gold <imgs>` (map name-yellow metric).
- Stills on disk from this session: shots/still/0522, 0528, 0534, 0541, 0640.jpg (24 samples).

## Next step (exact)

1. T41: read .ai/tasks.md's T41 block in full (hill camera track, projection rule, presents table,
   trees, five domes, shade table, the three camera keys), look at f393 f399 f405 f414 f426 f435
   f450 large beside reference/frames/NNN.jpg, implement in src/shots/s12.js + background-data /
   scene ground shader for the forest shade, re-run the S12 snow solver at the end.
2. Then T42 in a later session (track band, powder, his way behind the house, endless line fix,
   house ring) - do NOT start it here.

## What is coded (relevant; this session)

- `src/trail.js` only: `buildRim` rewritten (instanced lumps + crumbs, gains), `update` rim block,
  the sprite shaders/lumpTex deleted. Read the header comment of buildRim before touching it.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify).
- In-page pixel reads: after `await window.__film.seek(t,{samples})`, read the #film canvas via
  drawImage into an OffscreenCanvas + getImageData. `window.__trail` is the trail group (debug).
- The T43 strip metric: `python3 out/t43-strip.py shots/still/0560.jpg` (limit 65).
- NEVER JSON.stringify scene/camera (circular). Object.keys on a Map returns [] - use Array.from.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.

## Carry-forward gotchas (still apply)

- **T18e (s258): the rim is instanced 3D lumps, NOT point sprites** - sprites read as beaded rows
  with black-ringed edges; do not revert. The lumps sit above the furrow band (y 0.012 + r*0.55);
  albedo #f5f1ee (the spec's #e6dddb renders under the field snow on the ridge's side facets);
  crumbs 0.003-0.010 with the f524-527 gain ramps (the original's f522 foreground has no crumbs).
- **T18e (s257): the names' material colour is (1.55 1.38 0.84), NOT the task's (1.55 1.38 1.05)**
  - the recipe's blue renders `gold` 10.0 < the gate's 10.5 (ACES desaturates over-driven
    highlights); 0.84 renders 14.3 vs the original's 14.0-14.1. Do not revert without re-checking.
- **T18e (s257): the star sprite is 64 px tip to tip but the rays taper exp(-al/len*4.5)** - the
  original's visible spikes span ~35-45 px at f600 (they breathe); fatter rays read as thick bars.
- **T18e (s257): the furrow band's colour is the GROUND colour copied every frame** (third arg of
  trail.update); the SECT factors multiply it. The band, ribbons, sparks and rim all discard
  beyond uEndZ (FURROW_END track) - keep the discard when editing those shaders (the rim lumps no
  longer discard: their window f519-539 ends before the end-z track moves at f541).
- **T18e (s257): the painted furrow's dark side renders ~8 L lighter than the original's shaded
  wall (ACES) - ACCEPTED**; do not chase it by darkening the SECT table without re-reading the
  mapGroove/furrow gates (cap 12 and across x0.5).
- **T40 (s256): the banner cloth's position.y is written EVERY frame by the scale loop** (baseY * s
  for scenery banners). The end-of-applyShot position reset loop skips scen names - keep it.
- **T43 stay drift (s254, accepted)**: `stay` reads 1 miss (S16 at 537, cap 2). Do NOT "fix" by
  moving the T39 windows.
- **T39 residuals (accepted)**: f530 right gate post just outside the remake's frame edge; map
  cloth emissive base (0.32,0,0.032) x clothEm - do not revert to the task's (0.045,0,0.026).
- **T39 place values must be functions/tracks**; map block ORDER: extras copy position AFTER the
  lean shift, digit colour AFTER applyGlow(t).
- **T38 map trees: per-shot state lives on the wrapper `e`, never on the entry object `d`.**
- **T37 glints: the fragment's drawn pixel comes from vClip/w; only the glint's world point goes
  through uLensPV.**
- **bandSlope's difference quotient is in NOISE CELLS (divide by 0.24), NOT metres.**
- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static
  tall decor back into a BG shot.
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; the contact line's five underside points use
  local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11).
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027,488,
  496]]; frames 141/378 have no keys boxes; 526 only banner2027; sheets reference/shots/Sxx.jpg
  (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg; reference/frames/NNN.jpg ZERO-PADDED TO
  THREE DIGITS.
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick UNLIT
  frames.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are
  CLOSE-look gate loads. The skirt's spec numbers are DEVIATED (s240). The map look is used ONLY
  by the map trees (map-trees.js list + mapEndDecor firs): S01-S15 never read it.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated pair.
- S12's tree group is STATIC in world (userData.static); the S12 HILL turns - keep that split.
  (T41 replaces the S12 hill with the map hill's own camera - re-read what that split meant.)
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner
  radius from the thing's outline AT LOAD; uv = world xz/800. Rings carry a CLONE of the ground
  material + a vertex-colour dark line - keep the clone's onBeforeCompile. uShadeCol is a SHARED
  handle written by setShade(id,col). MOUNDs (T37) work the same way.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift body).
- Vertex colours multiply into EVERY look's albedo - compensate per look.
- The `touch` gate has TWO clauses. Do not "fix" touch by touching tree or rider code.
- T18g specifics (all verified, do not reopen): JOINED probe inks head RED / body BLUE; `furn`
  stays in the torso-reparent list; strip() z = surf(q)+off; the lathe is 24-segment faceted -
  keep ribbon offsets >= 0.003; the neck tube rows order is load-bearing.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0; boot straps share C.strap at
  roughness 0.55, cords at 0.7. Any color filter on jacket furniture must use the RENDERED hex.
- Skin gate SPOTS are offsets from the T anchor in head-box fractions. In S02 the hood renders the
  jacket's tone by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the
  map - a change there moves S01/S02/S15/S16/S17 at once. T39's gate tracks touch the shared
  banner model.
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; `fillT: 0` kills the fill. Materials with userData.nofill are
  skipped (line 69) - the furrow band AND the rim lumps carry nofill.
- GEO_CACHE in tree.js is keyed variant|lightsOut (and map|b) - geometry edits need a page reload.
- **T40 (s255/s256): the S06 gate's foot pixel is at or above the horizon in the original**; the
  fy0 deviation in scenery.js is the fix - do not revert it.

## The solver - scripts/solve-snow.mjs (runs ~52 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. T18e touched S16/S17 snow shading via uBumpAmt
(S16/S17 only) - no S01-S15 light changed, so NO re-run was needed (also not in session 258).
T41 ends with a snow solver run for S12 (about 2.2 for its cells) per its task text.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- `out/t18e-ring.py` - trail ring/groove/glow replica + `gold` metric; `out/t18e-star-{orig,rem}.jpg`,
  `out/t18e-bot-{orig,rem}.jpg`; `out/t18e-rim-{orig,rem,rem2..rem6}.png` - the f528 edge crops that
  found the bead bugs; `out/t18e-541-side.png`, `out/t18e-541-clip2.png`, `out/t18e-522-bottom3.png`.
- `out/check-t18e-r3.log` (67/67, session 258), `out/check-t18e-r2.log` (67/67), `out/check-t18e-base.log`.
- `out/t40-cloth.py`, `out/t43-strip.py`, `out/t43-stay.js` + `out/t43-stay-cur.json`,
  `out/t37-orig.json`, `out/check-t40-r2.log`, `out/check-t43-final.log`, `out/s253-*`,
  `out/t37stills/`, `out/t38glint/`.

## Failed / closed levers (do not retry blind)

- T18e rim point sprites: CLOSED (s258) - sprites cannot read as the continuous crumbly lip; the
  instanced-lump version is the answer; do not retry sprites or per-sprite focal fixes.
- T38 map tree picture width: CLOSED; the left-column f560 gap is an accepted residual (s250).
- T38 fringe droop at 0-20 deg: CLOSED. T37 glints both variants CLOSED.
- T35 backdrop: greener SPRIG_COLS + fir lift REVERTED; plump cushion REVERTED.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task
  texts (the T40/T44/T18e numbers are measurements/recipes, allowed).
- s229: vertical-only sky gradient cannot give S10's warm/cool split.
- A STATIC S12 dome; the camera-hung turn track WAS the answer (T18h done, dome closed) - but T41
  replaces the S12 hill wholesale with the map hill + its own camera track; re-read T18h's note
  before deleting anything there.
- T34: do not chase S08/S01 per-shot colour with more solver rounds (s238).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside the remake's frame edge: ACCEPTED residual (s253).
- T43 stay 0->1 drift: accepted (s254).
- T40: the per-frame world place TRACK floats the gate's post - CLOSED by the scenery helper;
  the ~4 px cloth-y residual and the f165 occlusion sliver are ACCEPTED (s256).

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind` (T41 re-frames S12 anyway).
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; s210-s241 in decisions.md; s242 = T37 reconnaissance; s246 = T37
  closed (67/67); s250 = T38 CODED and closed; s252 = T39 code COMPLETE; s253 = T39 CLOSED;
  s254 = T43 CLOSED; s256 = T40 CLOSED (67/67); s257 = T18e CODED; s258 = T18e CLOSED (67/67).