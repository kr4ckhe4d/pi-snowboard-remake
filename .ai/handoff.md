# Handoff

## Current state (session 281 end)

**T50 (the clothes) is the open task, HALF IMPLEMENTED. The s280 clothes edits (jacket, furniture,
sleeves, trousers, clip plane) are IN and now VERIFIED (check 68/68, out/check-t50-s281-necks.log),
plus this session's `joined` fix (the neck tube became the collar). What remains: THE BOOTS REBUILD
(both variants + setBootStyle + the bs 0.9/0.026 sub-group), TROUSER_MG, bridgeLegs thick + pad
compensation, the main.js per-frame switches, then check + the done-when frames.**

### What is IN (s280 + s281, on disk, verified by the 68/68 check)

capybara.js:
- module level: `trouserClipPlane` exported (THREE.Plane, default constant 1e6); boot helpers
  `SHORT_ROWS` (outline table), `shortArc(h, t)`, `shortHW(z)`, `tubeRings(rings, m)`,
  `soleWall(poly, y0, y1, y2, mDark, mLine)`, `shortOutline(inflate)` - ALL PRESENT AND UNUSED
  until the boots rebuild wires them. C has the T50 hexes: seam #1e2247, zip #4d4f66,
  teeth #b9b8bf, cord #a3a3b2, band #c9c9d4.
- jacket: lathe prof [0.146,0.185][0.155,0.210][0.159,0.260][0.157,0.320][0.151,0.375][0.137,
  0.425][0.114,0.462][0.088,0.487][0.060,0.500], `jacketR(y)` helper, mesh scale z 0.86; four seam
  tori y 0.262/0.310/0.358/0.404 tube 0.00425 + deeper y 0.217 tube 0.0028, C.seam, z-scaled 0.86;
  hem torus r 0.1435 tube 0.017 y 0.192; hemCap sphere 0.150 scale (1,0.16,0.86) y 0.194;
  hemMark stays y 0.195 (hem gate). LOOK NOTE: the four seam tori read as fairly visible light-blue
  bands in the f42 still - judge at the done-when frames; if too loud, thin/darken (still T50).
- furniture: zip band C.zip w 0.0165 y 0.178-0.462 off 0.004; two tooth rows C.teeth x +-0.0035;
  silver puller 0.0185 x 0.050 from y 0.424; cords C.cord x +-0.040 y 0.372-0.424 w 0.0058 + silver
  aglets y 0.363; pockets w 0.0125 (+-0.056,0.303)->(+-0.104,0.241) + small puller; `surf()` =
  0.86 * sqrt(...).
- sleeves: arm.position.x +-0.146; shoulder ball r 0.066; sleeve lathe `sleeveProf` + `sleeveR(y)`;
  four fold tori y -0.024/-0.108/-0.142/-0.172 (tube 0.00375); two bands C.band h 0.0125 at
  y -0.052/-0.0755; wrist torus r 0.0385 tube 0.006 y -0.193; mitten ball r 0.0465 y -0.232 (mesh
  origin = centre); thumb r 0.0165. ARM_REACH 0.235. mittHw 0.2302 rounds to 0.23 - PASSES.
- trousers: leg lathe `legProf` (0.058 top, 0.068 mid, bulge 0.0735 @-0.324, 0.062 @-0.36) + inner
  cylinder r 0.044 y -LEG_LEN-0.02; knee pad GROUP (ball r 0.055 scale 0.81/1.09/0.5 + five rib
  capsules) at (0,-0.223,0.048) on `lg.userData.pad`; padMat/pantsMat clippingPlanes
  [trouserClipPlane] + clipShadows.
- neck tube (s281, THE JOINED FIX): lower ring `_nL[i].set(0.159 * sa * ts.x, HIP_Y + 0.147 * ts.y,
  0.137 * ca * ts.z)`; middle control points `_n4` = radial (applyQuaternion), `_n3` = P0 +
  down*L*0.5, `_n6` = P3 + _n4*0.012 - down*0.055 (was `_n4` = radial+0.3down normalized and
  `_n6` = P3 - _n4*L*0.45). The tube is now the collar filling the neck; DO NOT REVERT the inward
  dip - with it `joined` fails 6 frames at 0.59 (limit 0.6 / 5 misses). Flap row r=0 and upper ring
  unchanged.
- OLD BOOT LOOP STILL ON DISK (bootMat/soleMat/strapMat/buckleMat, clog shoes with white strap
  plates) - the rebuild replaces it whole (recipe below). The old loop's materials have no other
  user (grepped): C.strap is used only by the old boot straps now (cords use C.cord).

main.js:
- `renderer.localClippingEnabled = true`; `trouserClipPlane` imported; plane written every frame
  after the ground trick, before applyLight (normal = -body up, constant = hemWorld.dot(up) -
  0.010) when rider.root.visible. `_clipUp/_clipP` scratches exist.

## NEXT SESSION, in this order

1. **Boots rebuild** - replace the whole old boot loop in capybara.js (from `const bootMat =
   mat(C.boots, 0.65);` through the `board.add(bgOuter); boots[...] = bgOuter; }` closing brace)
   with the two variants. Structure per boot: `bgOuter` (exported as bootL/bootR, position
   (s*0.16, 0.044, 0), inner `bg` group scale 1 - BOOT_SCALE 0.632 GONE, table is post-scale) ->
   `bs` sub-group with `bs.scale.z = 0.9; bs.position.z = 0.026` -> three groups: short, tall, cap.
   Collect mesh lists: `bgOuter.userData.variants = { short: [...], tall: [...], cap: [...] }`
   (every Mesh under each group). Export
   `export function setBootStyle(rider, tall, cap)` that for bootL/bootR sets every mesh's
   `.visible` (gates read each MESH's visible flag, NOT the group's): tall meshes = tall; short
   meshes = !tall; cap meshes = cap.
   - **Short boot (f >= 50)**, y from the sole underside 0: upper = tubeRings over SHORT_ROWS, each
     ring M=15 points t = j/14*PI, point [shortArc(h,t)[0]*hw, shortArc(h,t)[1], z]; material
     DoubleSide `new THREE.MeshStandardMaterial()` + `color.setRGB(0.008,0.016,0.043)` (LINEAR),
     userData noCut, fillT 0.030, fillCol "#303f60". Sole = soleWall(shortOutline(0), 0, 0.020,
     0.030, mat("#1b1c22",0.9), mat("#989ba8",0.8)). Shaft = cylinder r 0.055 y 0.070-0.114 at
     (0, *, -0.040) + collar torus r 0.050 tube 0.0125 y 0.115 z -0.040, material "#172139" noCut
     fillT 0.030 fillCol #303f60. Tongue roll: cylinder r 0.0145 len 0.050 axis x (rotation.z =
     PI/2) at (0, 0.119, 0.016), C.strap. Two pale straps z 0.008/0.046: band over the top arc
     (t 0.18PI..0.82PI) using shortHW(z) at z +-0.0112, offset +0.0068, C.strap rough 0.55; small
     buckle box "#4a4f5e" on the outer side (x = s*(hw+0.008), y ~0.070). Cap group (f455-508
     only): loft rows z >= 0.063 (add a row at 0.063), arc truncated at y <= 0.067, material
     setRGB(0.300,0.310,0.370) noCut fillT 0.030 DoubleSide. ("edge leans back" nuance dropped -
     constant y 0.067 edge; log if it reads wrong.)
   - **Tall boot (f < 50)**: sole #2b2928 0.034 high: soleWall over the bottom footprint
     superellipse-ish polygon hw 0.094 / z -0.105..0.122 (upper bottom + 0.010) y 0..0.034 (one
     band, no white line) + 22 notch lugs (small boxes) standing 0.010 beyond. Upper: tubeRings over
     y 0.030..0.122 (7 steps), per step hw lerp 0.084->0.064, zc lerp 0.0085->-0.015, hl lerp
     0.1035->0.065, M=16 points u: [hw*se(cos u), y, zc + hl*se(sin u)] with se(v)=sign(v)*|v|^0.8;
     material "#171e48" noCut fillT 0.012 fillCol "#22306e" DoubleSide. Collar: torus r 0.066 tube
     0.0165 y 0.140, rotation.x = PI/2 + 0.07 (front 0.010 lower), scale z ~1.05, tall material.
     Two straps "#7d7a84" at y 0.103/0.071, 0.023 high, 0.005 proud: ribbon over theta =
     s*48deg +- 36deg (0 = toe +z, outward = s*x): x = s*(hw+0.005)*sin(theta), z =
     (hl+0.005)*cos(theta), two y rows. Square buckle 0.028 x 0.026 at the strap middle: plate
     "#4a3f42" + four frame bars "#c9c6c6" + a bar, group rotation.y = s*48deg, +z facing outward.
   - Keep BOOT_TOP = 0.125 (new collar top 0.1275 sits just above it). bootHw gate: short box
     height 0.1275/0.404 = 0.316, tall 0.158/0.404 = 0.39 - both within [0.24,0.42]. The box centre
     shifts +0.027 in z (towards the toe) - common to both boots, boot LINE unchanged; watch
     legs/stance. Set the materials' userData (noCut/fillT/fillCol) INSIDE makeCapybara (shadeFill
     runs at init after it and reads userData then; it is idempotent).
2. **TROUSER_MG** -> `{ S01: 0.020, S02: 0.040, S05: 0.012 }`. **bridgeLegs** gains a 4th arg
   `thick = 1` multiplied into `sxz` in BOTH branches; after each `lg.scale.set(sxz, sy, sxz)` add
   `if (lg.userData.pad) lg.userData.pad.scale.y = 1 / sy;` (keeps the pad 0.12 high when folded).
3. **main.js per-frame switches** after `const tf = t * FPS;`: `const tall = tf < 50;`
   `setBootStyle(rider, tall, tf >= 455 && tf <= 508);` pads: `pad.visible = tall; pad.rotation.y =
   mod.id === "S01" ? -4 * DEG : mod.id === "S02" ? -24 * DEG : 0;` (DEG exists in main.js);
   `const thick = tall ? (mod.id === "S01" ? 1.3 : mod.id === "S02" ? 1.15 : 1) : 1;` and pass
   `thick` as the 4th arg to BOTH bridgeLegs calls. Import setBootStyle.
4. **Verify**: `node tools/film.mjs check` (feet MUST go green: a >= 0.65 and b >= 0.12 everywhere
   except noTrousers [198,201,204,208,333,336,339] / hidden [342,345]); compare S05/S09/S12/S14
   (the six frames that failed feet at baseline: 126 240 354 435 444 483); then done-when frames
   f9 f31 f39 f49 f78 f84 f180 f264 f309 f426 f459 f487 at 24 samples, LOOKED AT large beside
   reference/frames (composite with PIL into out/t50/): smooth jacket, no armpit spikes, no trousers
   above the hem, straps and soles as there. Glance S01/S02 (tall boots, pads, thick legs) and one
   other shot.

WHAT THE VISUAL PASS SAW (out/t49/full-0180.jpg, reference f78/f180, and again f42/f320 in s281):
the old remake's jacket is LONGER and FLARES, boots poke out as small dark clogs with a white strap
plate, a white trouser bag shows between hem and boots. The original: smooth slim jacket, hem at the
boot collar, chunky dark-blue boots with pale straps and a white sole line, a thin cream trouser
strip between hem and boots. The new jacket/sleeves/neck address the first; the boots are the
remaining piece.

## The spray gate: proven sources and the accepted state (do not reopen)

- S01 f24/28/30 white band = the DECOR domes' white flanks + plain unshaded ground snow where the
  original carries its blue mid-ground shade band; NOT the mist, NOT snowAir, NOT the rider
  (scene-remove probes, s277). Fixed by: S01 near domes to z -36, SHADE_BLOBS S01 ellipse
  [2.0,-28.5,0,2.0,4.6,0.55] (src/shades.js; blend in src/scene.js ~line 400; SHADE_COL_DEFAULT
  [0.345,0.46,0.69]; a shot may tint with mod.shadeCol, pattern in s02.js).
- S10 f345 = the take-off burst plume; halved in s10.js. Now 15 fields, one over the 14 limit,
  tolerated by sprayMiss 3.
- If spray ever goes red again, these three levers are the place; the gate counts 20px cells with
  L>87 where the original is >4 darker, rows from ceil((y0+45)/20), excluding named-thing boxes
  (+-20px) of the frame's MEASURE boxes and the nearest keys.json key frame; CLOTH=1 prints counts.

## What is done (history, newest first)

- s281: T50 - `joined` regression from the s280 jacket slimming FIXED (neck tube = collar; recipe
  and verification in decisions.md s281); check 68/68; stills f42/f180/f202/f320 looked at; boots
  not started.
- s280: T50 half in - jacket/furniture/sleeves/trousers/clip-plane edits; smoke render clean.
- s279: T50 recon only - baseline 68/68; boot-units + clipping + switch interpretations settled.
- s278: T49 verified DONE: full check 68/68; 37 done-when frames + strips looked at; solve-head
  skipped by decision.
- s277: spray forensics; dome pull-back, S01 shade ellipse, S10 burst halved (f573147).
- s276: NaN fixed; pose PASS 98/98; ground/deck/feet PASS; effects flight()/burstVel/window bursts.
- s275: placement code in main.js (poseAt placement, boot toe rule, edge anchor, poseBoardEdge).
- s274: data layer src/pose.js (poseAt monotone cubic Hermite), headcalm rows, CHEST/HANDS_S10 +
  HEM S10 from keys.json.
- s273: T49 recon, baseline out/check-t49-s275-base.log.

## Verification state

- out/check-t50-s281-necks.log = 68/68 PASS (THIS SESSION, after the neck fix). Baseline at s280
  start was also 68/68 with feet tolerated 6/95 (126 S05 87%/0.10, 240 S09 83%/0.04, 354 S10
  75%/0.09, 435 S12 65%/0.07, 444 S12 56%/0.08, 483 S14 60%/0.25); the s280 edits did not move
  feet (s281 check: feet still PASS with those tolerated? - the s281 log says 68/68, so yes).
  build line: hem to head 1.15, soles to hem 0.73, boots 0.33. joined median 0.71 -> 0.73.
- Stills on disk (24 samples, PRE-boot-rebuild): shots/still/0021 0024 0028 0030 0042 0066 0084
  0102 0114 0156 0180 0181 0185 0192 0194 0196 0198 0201 0202 0204 0231 0300 0320 0333 0341-0360
  0393.jpg. Composites: out/t49/full-*.jpg, out/t50/newtop-*.jpg, out/t50/orig*.jpg,
  out/t50/joined-*.png (the gate's red/blue view). Strips: shots/strip/S07.jpg S10.jpg.

## Carry-forward gotchas (still apply)

- **T50's settled interpretations (decisions s279/s280/s281): the boot outline table is in bgOuter
  (post-BOOT_SCALE) units - build at the table sizes, the inner bg scale is now 1, BOOT_TOP 0.125
  stays; "linear colour X" = THREE.Color().setRGB(X) linear, NOT an sRGB hex; hemMark stays y 0.195
  while the hem RING is at y 0.192 r 0.1435 tube 0.017; the clip plane is world-space on the trouser
  materials, normal = body up NEGATED, constant = hem.dot(up) - 0.010, written every frame after the
  ground trick (renderer.localClippingEnabled = true, materials clipShadows); boot type / knee pads /
  leg thickness / toe cap switch by frame (tf < 50 = S01+S02 exactly, cap 455-508); the variant
  switch must write MESH .visible (gates read per-mesh flags); the new boot's box centre shifts
  +0.027 in z - common to both boots, boot LINE unchanged; mittHw 0.2302 rounds to 0.23 and passes -
  do not shrink the mitten. THE NECK TUBE'S MIDDLE CONTROL POINTS ARE LOAD-BEARING (s281): _n6 =
  P3 + radial*0.012 - down*0.055; reverting to the old inward 0.45 L dip fails `joined` at 6
  frames.**
- **T49 system (DONE, do not reopen): props are NOT in window.__film.objects - no gate sees them
  except the stay scan, from which they are skipped via thingPart (do not remove that mark or stay
  fails with 4). scenProps Map built at init from SHOT_MODULES (key `Sxx|name`); every prop group
  gets thingPart at build. The scenery block of applyShot hides ALL props at the start of every
  frame (keep that line), then per entry: NAMED branch sets position/extras/scenS; PROP branch sets
  visible = at.on and scale = (BASE_SCALE[name] || 1) * at.s. BASE_SCALE = { snowman: 1.3 };
  SCENERY_W values ARE the rendered natural widths INCLUDING BASE_SCALE. The bell dress line
  (objects.bell.userData.dress) hides the dress only when mod.id === "S11". sceneryAt(spec, f,
  camera, naturalW): spec may be { w, table, hold }; hold = window end; past the last entry the
  place HOLDS at the last entry. S15's seven props carry hold: 525.**
- **The `stay` gate: any visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m
  mid-shot while in frame is a miss (cap 2). Skips meshes under F.objects and userData.thingPart.
  S16@537 is the one accepted miss. Do NOT put static tall decor back into a BG shot.**
- **The board/deck/pose math is closed: the board Euler YXZ in the channels (capybara.js); the T49
  placement writes board.QUATERNION directly (camera * Euler(roll,turn,pitch,YZX)); boot toes along
  board LOCAL Z; the contact line's five underside points use local (0,0.015,0), (+-0.24,0.015,0),
  (0,0.015,+-0.11). HIPS 0.072 (HIP_X), boots splay 0.16, board 0.27 x 0.030, 72 tanh rings,
  round-full plan from 0.325. T50 changes clothes ONLY - do not touch placement, board shape or the
  boot-toe rule.**
- **S12 late left forest wall: CLOSED BY DECISION (s269). The s262 shade calibration (edge -1.6,
  multiplier (0.32 0.42 0.58)) is what took S12 from 6.0 to 4.2 - re-widening or re-darkening is
  the 6.0 lesson again.**
- **T42 band: the tail collapse targets the HIGHEST visible row; rows 0..529 gate-side chain is
  the TRUE track - do NOT cull it, do NOT "fix" the homography. Groove darkening fades with camera
  distance (fadeDark, full <= 25 m, 0 >= 60 m); crumbs stay. Crumb fa/fc RELATIVE to the centreline
  (aCen). GLSL `hill` is vec2. r187 vColor is vec4. The band mesh is found in-page by
  material.polygonOffset === true && side === 2. eval's seek is window.__film.seek; FPS = 30.
  TRACK_END (main.js) = task table minus 0.05; curve L = 25.002. Raycast face.a/b/c ARE vertex
  ids.**
- **T41: shade edge = table edge - 1.6 with multiplier (0.32 0.42 0.58); ray-missing presents
  clamp at 160 m, off-picture ones wait; crouch 454 = 0.78; behind x0.4/x0.3 at 414/426 accepted.
  Do not "fix" the homography (exact), the /.z normalisation, or the Matrix3 row-major set().
  s = hz + 0.24*(hx+2); domes ignore the rule's p.y and stand on y 0; hill trees cast no shadow;
  trees cull u < -500 or u > 1220; FULL_TREES = the four keys "258,26" "325,22" "413,20" "582,6".
  Hill-tree looks: left column "dark", right "sun".**
- **T47: the ring (`lips`) is shared by every shot; its geometry bakes the foot centre;
  lp.scale = thing scale * min(1,10/d); vertex colour ringBright 0.12 inner -> 1 outer; normals
  keep 30% horizontal. The HOUSE override (cx 0, cz 0.005, rx 0.28, rz 0.24) is s265's. The lips
  follow EVERY named visible thing - in S11 that includes the background bell (lips.bell) and in
  S04 the background gift; those collars were LOOKED AT in s272 and read clean - change nothing
  there without the sits/touch/alike gates.**
- **T40: the banner cloth's position.y is written EVERY frame by the scale loop; the end-of-
  applyShot reset loop skips scen AND hill names - keep it. The S06 gate's foot pixel is at or
  above the horizon in the original; the fy0 deviation in scenery.js is the fix - do not revert.
  The same cap applies in S07/S11 (feet at/above the horizon stand at the cap height).**
- **T39: place values must be functions/tracks; map block ORDER: extras copy position AFTER the
  lean shift, digit colour AFTER applyGlow(t). f530 right gate post just outside the frame edge:
  ACCEPTED.**
- **T38: per-shot state lives on the wrapper `e`, never on the entry object `d`.**
- **T37: the fragment's drawn pixel comes from vClip/w; only the glint's world point goes through
  uLensPV. bandSlope's difference quotient is in NOISE CELLS (divide by 0.24).**
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry
  out. One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN.
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` =
  [[banner2027, 488,496]]; frames 141/378 have no keys boxes; 526 only banner2027; sheets
  reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg;
  reference/frames/NNN.jpg (3-digit zero-pad below 100 only: 084.jpg, 522.jpg NOT 0522.jpg);
  keys.json f399 horizon 0.15. keys.json far boxes (the `behind` gate) live under each key
  frame's `far`. T49's numbers are the pose rows of keys.json.
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick
  UNLIT frames.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9
  are CLOSE-look gate loads. The map look is used ONLY by the map trees; S01-S15 never read it.
  GEO_CACHE in tree.js is keyed variant|lightsOut (and map|b) - geometry edits need a reload.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6. (T46 will redo the stocking's SHAPE - the
  cuff albedo pin stays unless T46's text says otherwise.)
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated pair.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner
  radius from the thing's outline AT LOAD; uv = world xz/800. Rings carry a CLONE of the ground
  material + a vertex-colour dark line - keep the clone's onBeforeCompile. uShadeCol is a SHARED
  handle written by setShade(id,col). MOUNDs (T37) work the same way. THE ALIKE GATE IS THE
  CONTRACT for thing albedos; change ONE thing albedo at a time.
- Vertex colours multiply into EVERY look's albedo - compensate per look. ExtrudeGeometry UVs are
  world x/y. The `touch` gate has TWO clauses; do not "fix" touch by touching tree or rider code.
  (T50's trousers-clipping plane must not move the touch shade line: touch reads the board's foot,
  not the legs.)
- T18g specifics (all verified, do not reopen): JOINED probe inks head RED / body BLUE; `furn`
  stays in the torso-reparent list; strip() z = surf(q)+off; the lathe is 24-segment faceted -
  keep ribbon offsets >= 0.003; the neck tube rows order is load-bearing.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0; boot straps share C.strap at
  roughness 0.55, cords at 0.7. Any color filter on jacket furniture must use the RENDERED hex.
  (T50's cords/straps are new furniture - use the task's rendered hexes: cords #a3a3b2, bands
  #c9c9d4, straps #7d7a84, buckle frame #c9c6c6.)
- Skin gate SPOTS are offsets from the T anchor in head-box fractions. In S02 the hood renders
  the jacket's tone by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the
  map - a change there moves S01/S02/S15/S16/S17 at once. They carry thingPart (stay skips them).
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; `fillT: 0` kills the fill. Materials with userData.nofill are
  skipped (line 69). shadeFill is IDEMPOTENT. MeshBasicMaterial is NOT filled. `noCut` keeps the
  full albedo (no cut); `fillCol` overrides the fill's hue at the same fillT luminance. shadeFill
  runs at init AFTER makeCapybara - set userData before returning from makeCapybara.
- T43 stay drift: `stay` reads 1 miss (S16 at 537, cap 2).
- T19-T22 review tasks and T45/T46/T47/T51/T52 are open; T51 says "do it after T49 and T50".
  T52 owns the opening's trees/hills/sky/blue shade redo - the s277 dome pull-back and shade
  ellipse are spray-gate levers only, do not polish S01's background further.
- Outside commits can land mid-session (they touch tasks.md and sometimes tools/film.mjs): if the
  tool changed while you worked, re-run check against the current tool before declaring parity.

## The solver - scripts/solve-snow.mjs (runs ~55 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. The field is AT its solution for S12 (s268). Do not
run it again for S12's colour. The solver reads src/snow-field.js in memory, renders S01-S15 field
frames itself through tools/film.mjs eval, and REWRITES src/snow-field.js - do not edit the file
while it runs. scripts/solve-head.mjs (T15 head channels) was deliberately NOT re-run for T49
(decisions s278); only touch it if a head gate or the skin/face rule ever goes red on a specific
frame.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/probe-joined-gate.js = the check's OWN joined probe, extracted from tools/film.mjs (REACH +
  BUILD + the JOINED template with FPS 30) and run standalone via `node tools/film.mjs eval
  "$(cat out/probe-joined-gate.js)" --t 1.4` (~2.5 min, 257 frames): reproduces the gate's joined
  numbers EXACTLY on a fresh page - use it to verify a joined fix without a full check.
  out/probe-joined3.js = per-slice width profile + colour breakdown at the thinnest slice;
  out/probe-joined4.js = the gate's red/blue view as PNG crops (out/t50/joined-*.png);
  out/probe-neck.js = neck tube rings + torso scale + tube pixel extent.
- out/check-t50-s281-necks.log (68/68 THIS SESSION), out/check-t50-s281-base.log (67/68, joined
  6 frames), out/check-t50-s280-base.log, out/check-t49-s278-base.log and older baselines;
  out/t49/full-*.jpg; out/spray-forensics.py + out/refL.json; out/probe-spray*.js;
  out/probe-ray2.js.
- out/check-t44-s272b.log, out/check-t48-s269-base.log (67/67, S12 4.1), out/solver-s268.log,
  out/snow-field-backup-s268.js, out/zero-s12.mjs, out/t44-*.jpg, out/t48-*.js.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300-400, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg (4-digit pad; accepts MANY frames in one call);
  `compare Sxx [--zoom rider]`; `strip Sxx [--n 12]` -> shots/strip/Sxx.jpg; `object gift`;
  `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify; seek =
  window.__film.seek; FPS = 30; rider root = s.children[12], NOT window.__rig.rider for scene
  indexing - __rig.rider is an inner group with no top-level index).
- In-page: `window.__film.objects`, `window.__film.rings`, `window.__film.info()`,
  `window.__dbg = { decorCache, bgCache, scene, camera, THREE }` (an OBJECT at runtime - it is
  an array only before init finishes; do not call .slice on it). The RIDER's root group is a
  top-level scene child (index 12 at S01) NOT in __film.objects; extras and the lips groups are
  top-level non-objects groups; scenProps groups are top-level too; decor group idx 57 at S01.
- Box3.setFromObject returns WORLD-space coords - do NOT applyMatrix4 the group's matrixWorld to
  its corners again. camera.matrixWorld-Inverse may be stale after manual moves.
- Pixel sampling inside one eval: `document.querySelector('canvas').getContext('webgl2')` then
  `gl.readPixels(x, H-1-y, 1, 1, ...)` - ALWAYS AFTER a fresh `await window.__film.seek(t,{samples:1})`
  in the SAME eval task (and seek to a DIFFERENT frame first when the frame was already drawn).
- Dynamic `await import('/src/scenery.js')` / `('/src/shots/s15.js').default` / `('/src/pose.js')`
  works in eval - use it to call sceneryAt / poseAt with the live camera instead of guessing.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules/three - out/*.mjs tests and scripts/*.mjs can import src
  modules and three (r187). (Models need `document` - they cannot be built in plain node.)
- Side-by-side composites: PIL paste original (0,0) + still (720,0) into out/*.jpg (the done-when
  script is out/t49-composite.py).
- check's colour grid replicated in python (out/s268 cell maps).

## Failed / closed levers (do not retry blind)

- s269: the S12 wall as a code task: CLOSED BY DECISION. s268: closing S12's colour with the
  snow field: CLOSED. Re-widening or re-darkening the s262 forest shade band: CLOSED (the 6.0
  lesson).
- T18e rim point sprites: CLOSED. T38 map tree picture width: CLOSED. T38 fringe droop: CLOSED.
  T37 glints: CLOSED.
- T35 backdrop: greener SPRIG_COLS + fir lift REVERTED; plump cushion REVERTED.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split.
- A STATIC S12 dome; the camera-hung turn track WAS the answer (T18h) - T41 replaced the S12 hill
  wholesale.
- T34: do not chase S08/S01 per-shot colour with more solver rounds (s238).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside the remake's frame edge: ACCEPTED (s253). T43 stay 0->1 drift:
  accepted.
- T40: the per-frame world place TRACK floats the gate's post - CLOSED; ~4 px cloth-y residual +
  f165 sliver ACCEPTED.
- s262: the task's literal shade edge + (0.17 0.28 0.42) on flat snow: CLOSED (calibrated).
- s262: waiting for ray-missing presents: CLOSED (160 m clamp).
- s263: the thin dark line's cause was the contact shade's missing away-part (FIXED in s265);
  the grey slab at the house foot IS the ring (T47); the unlit ribbon text is the model's colour.
- s265: the crumb mask with ABSOLUTE hill coords: CLOSED (aCen relative coords in).
- s266: band mirror lever CLOSED (order kept); band groove softness = scene shadow, T21/T47;
  .visible hide tests INVALID; raycast face.a/b/c are vertex ids.
- s267: the vertex-order continuity kill and any row-cull of the gate-side chain: CLOSED.
- s272: world-space hold for the S15 props (props rising with the camera at 523-525): CLOSED -
  a pure function of time cannot know the last frame's camera; screen hold + accepted residual.
- s276: the task's literal side-burst sizes (S06 size 0.24/op 0.4) render as cotton balls and
  trip the spray gate; the tuned-down values (size 0.1/op 0.22) pass at S06.
- s277/s278: the S01 spray white is NOT the mist and NOT the rider (proven by scene-remove
  probes); hiding via `visible=false` or index-based removal after a re-add gives FALSE "no
  change" readings - capture references first and re-seek to another frame before the frame under
  test. The s277 levers now PASS; do not strengthen them further (over-darkening trips `soft`).
- s278: re-running solve-head.mjs FULL for T49: SKIPPED by decision - head channels still fit.
- s281: the s280 jacket slimming's `joined` regression: FIXED via the neck tube as collar (NOT via
  widening the jacket - the task's table is pinned). Do not retry widening the jacket prof.

## Blocked / not to re-prove (carry forward)

- S12 late left forest wall: ACCEPTED RESIDUAL (s269 decision). Do not pre-chase.
- S12 banner2026 size x0.4/x0.3 at 414/426: ACCEPTED residual of `behind`. Do not chase.
- S12 f454 soft-shadow fields and the wide soft mid band at 426: T42/T21 territory. Do not
  pre-chase.
- S15 f523-525 held-prop height residual (~60-140 px on 20-46 px blobs, 3 frames): ACCEPTED
  (s272). Do not pre-chase; it closes with the shot's cut to S16.
- S05 f132 gift sliver (~16 px, one frame at the window end): ACCEPTED (s272). Do not pre-chase.
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- S10 f345 spray at 15 (one over the 14 limit, within sprayMiss 3): ACCEPTED s278. Do not chase
  below 14 unless the whole spray rule goes red again.
- decisions.md s200-s281 carry the whole history; s273 = T49 recon; s274 = T49 data layer;
  s275 = T49 placement + NaN open; s276 = NaN fixed, pose green, spray sole red;
  s277 = spray sources proven + half-fix; s278 = T49 verified DONE, solve-head skipped;
  s279 = T50 recon, boot-units + clipping interpretations settled; s280 = T50 half implemented
  (jacket/furniture/sleeves/trousers/clip plane in); s281 = T50 joined fixed (neck tube = collar),
  boots still open.