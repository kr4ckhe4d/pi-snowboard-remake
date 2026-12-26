# Handoff

## Current state (session 279 end)

**T50 (the clothes) is the open task, RECON ONLY - NO CODE CHANGED YET.** Baseline confirmed this
session: `node tools/film.mjs check` = **68/68 PASS** (out/check-t50-s279-base.log; feet 6/95
tolerated by T49, spray green). The whole of T50's interpretation work is below (the boot-units
decision, the clipping plane, the per-frame switches) - read it before touching capybara.js.

NEXT SESSION: implement T50 in this order (all numbers are in .ai/tasks.md T50 block, lines
~3224-3272; the interpretations below are settled - do not re-litigate them):
1. **capybara.js jacket**: lathe profile -> [0.146,0.185] [0.155,0.210] [0.159,0.260] [0.157,0.320]
   [0.151,0.375] [0.137,0.425] [0.114,0.462] [0.088,0.487] [0.060,0.500], mesh scale z 0.92 -> 0.86;
   four thin dark seam tori at y 0.262/0.310/0.358/0.404 (tube ~0.004, radius = jacketR(y), z-scaled
   0.86, a shade darker than the jacket - "you hardly see them"); one deeper seam torus at y 0.217
   (tube ~0.0028); hem torus -> radius 0.1435 tube 0.017 at y 0.192 (was 0.168/0.024 at 0.195);
   KEEP hemCap + hemMark at y 0.195 (the hem gate passes at 0.195 - do not move the mark).
2. **capybara.js neck tube**: updateNeckTube's lower ring `_nL[i].set(0.180*sa*ts.x, HIP_Y+0.147*ts.y,
   0.166*ca*ts.z)` -> 0.159 across / 0.137 front-back (y 0.372 stays). This is the armpit-spike fix.
3. **capybara.js jacket furniture**: zip band 0.0165 wide #4d4f66 y 0.178-0.462 + two rows of teeth
   #b9b8bf + silver puller 0.0185 x 0.050 hanging from y 0.424; cords #a3a3b2 at x +-0.040, middle
   y 0.398, 0.052 long, 0.0058 thick, silver ends at y 0.363; pockets 0.0125 wide from (+-0.056,
   0.303) to (+-0.104, 0.241) with a small puller at the upper end. All via the existing strip()
   ribbon on the new (slimmer) lathe - surf() reads the new prof automatically.
4. **capybara.js sleeves**: arm.position.x +-0.17 -> +-0.146; shoulder ball r 0.066; sleeve radius
   0.058 at the shoulder narrowing to 0.041 from 0.18 below; four folds (0.0011 deep, 0.0075 wide)
   at 0.024/0.108/0.142/0.172 below the shoulder; two flat bands #c9c9d4 0.0125 high ending 0.052
   and 0.0755 below the shoulder; wrist ring r 0.0385 tube 0.006 at 0.193 below; mitten ball r
   0.0465 at 0.232 below (KEEP the mitten mesh origin = its centre - the hands gate reads it;
   ARM_REACH 0.235 stays); thumb r 0.0165.
5. **capybara.js trousers**: rebuild the leg mesh as a tapered tube (lathe or parametric) radius
   0.068: -0.010 at the very top, -0.009 from ~85% down, +0.0055 bulge at 90%, -0.006 at the end,
   no folds; below the end a narrow piece r 0.044 standing 0.055 deep in the boot. Mark the trouser
   materials (pantsMat + pad material) for clipping. Knee pads: ONLY f<50 - reposition to 62% of the
   leg length below the hip (local y -0.223), keep their 0.12 world height when the leg is folded
   (compensate scale.y = 1/sy in bridgeLegs; store the pad on lg.userData.pad), S01 rotated 4 deg,
   S02 24 deg from the leg's front towards -x; hide them from f50 on.
6. **capybara.js boots - THE UNITS DECISION (settled, do not re-derive)**: the outline table is in
   **bgOuter units (post-BOOT_SCALE)** - build the new boot at the table sizes directly (set the
   inner bg group's scale to 1, or build inside bgOuter), NOT in bg units under BOOT_SCALE 0.632
   (that would give bootHw 0.20 and FAIL the build gate; the table sizes give 0.316, within
   [0.24,0.42]; the current boot reads 0.33). Keep BOOT_TOP = 0.125 (the new collar top 0.1275 sits
   just above it - the trouser ends at the collar). Build ALL boot parts at the table coordinates
   inside one sub-group `bs`, then bs.scale.z = 0.9 and bs.position.z = 0.026 ("0.90 times as long,
   moved 0.026 towards the toe"). Short boot (f>=50): loft the outline table (z/halfWidth/height,
   cross-section cosine^0.72 across, sine^0.74 up from y 0.030); upper linear colour (0.008,0.016,
   0.043) via THREE.Color().setRGB (LINEAR - not sRGB hex) with noCut, fillT 0.030, fillCol
   #303f60; shaft r 0.055 y 0.070-0.114 + collar ring r 0.050 tube 0.0125 at y 0.115, both at
   z -0.040, #172139 same fill; sole #1b1c22 to y 0.020 + white line #989ba8 to 0.030 along the
   outline; tongue roll r 0.0145 len 0.050 at y 0.119 z 0.016; two pale straps at z 0.008/0.046,
   0.0224 wide, 0.0068 proud, buckle #4a4f5e on the outer side. White toe cap f455-f508 ONLY:
   linear (0.300,0.310,0.370), in front of z 0.063 (edge leans back), up to y 0.067 - toggle by
   frame like the boot type. Tall boot (f<50): sole #2b2928 0.034 high, 22 notches round its edge
   standing out 0.010 beyond the upper; upper y 0.030-0.122, half width 0.084 bottom / 0.064 top,
   z -0.095..0.112 bottom / -0.080..0.050 top, cross-section between ellipse and box (superellipse
   n~2.5); #171e48 noCut fillT 0.012 fillCol #22306e; padded collar y 0.114-0.158 bulging 0.009,
   0.010 lower in front; two straps #7d7a84 at y 0.103/0.071, 0.023 high, round ends, 0.005 proud,
   arc +-36 deg centred 48 deg from the toe towards the board's end (outwards = +x for the right
   boot, -x for the left); square buckle 0.028 x 0.026, frame #c9c6c6 with a bar on plate #4a3f42.
   Build BOTH variants per boot (groups inside bgOuter), toggle visibility by frame in applyShot.
7. **capybara.js exports**: TROUSER_MG -> { S01: 0.020, S02: 0.040, S05: 0.012 } (S05 unchanged);
   bridgeLegs gains a 4th arg `thick` (default 1) multiplied into sxz (leg thickness S01 1.3,
   S02 1.15, else 1); export a setBootStyle(rider, { tall, cap }) or let main.js toggle the groups
   it can reach (export the boot variant groups on rider.boots).
8. **main.js**: `renderer.localClippingEnabled = true` next to the renderer setup; in applyShot,
   AFTER unifyRider/placement and BEFORE the render, write the world-space clipping plane for the
   trouser materials: normal = the body's up axis (world), constant = -(hemWorld.dot(up) - 0.010)
   (keep normal.p + constant <= 0, i.e. everything below the hem plane 0.010 under the hem mark);
   pure function of time (read hemMark.matrixWorld + body quaternion each frame). Then the per-frame
   switches by frame tf: tf < 50 -> tall boots visible, knee pads visible, thick = 1.3 (S01) / 1.15
   (S02); tf >= 50 -> short boots, no pads, thick 1; the white toe cap only 455 <= tf <= 508.
9. **Verify**: `node tools/film.mjs check` (feet MUST go green: a >= 0.65 and b >= 0.12 everywhere
   except noTrousers [198,201,204,208,333,336,339] / hidden [342,345]); compare S05/S09/S12/S14
   (the six frames that failed feet: 126 240 354 435 444 483); then the done-when frames f9 f31
   f39 f49 f78 f84 f180 f264 f309 f426 f459 f487 rendered at 24 samples and LOOKED AT large beside
   reference/frames (composite with PIL into out/t50/): smooth jacket, no armpit spikes, no trousers
   above the hem, straps and soles as there. Also glance S01/S02 (tall boots) and one other shot
   (the jacket/neck change is shared).

WHAT THE VISUAL PASS SAW (out/t49/full-0180.jpg, full-0084.jpg, reference f78/f180): the remake's
jacket is LONGER and FLARES (hem below the boot collars, boots poke out as small dark clogs with a
white strap plate), a white trouser bag shows between hem and boots, the sleeves start too wide.
The original: smooth slim jacket, hem at the boot collar, chunky dark-blue boots with pale straps
and a white sole line, a thin cream trouser strip between hem and boot.

## The spray gate: proven sources and the accepted state (do not reopen)

- S01 f24/28/30 white band = the DECOR domes' white flanks + plain unshaded ground snow where the
  original carries its blue mid-ground shade band; NOT the mist, NOT snowAir, NOT the rider
  (scene-remove probes, s277). Fixed by: S01 near domes to z -36 ([1.6,-36], [-3.4,-36], [6,-36]),
  SHADE_BLOBS S01 ellipse [2.0,-28.5,0,2.0,4.6,0.55] (src/shades.js; blend in src/scene.js ~line
  400; SHADE_COL_DEFAULT [0.345,0.46,0.69]; a shot may tint with mod.shadeCol, pattern in s02.js).
- S10 f345 = the take-off burst plume; halved in s10.js (n 120, ng 150, life 4, size 0.09, op 0.11,
  soft n 36 op 0.06). Now 15 fields, one over the 14 limit, tolerated by sprayMiss 3.
- If spray ever goes red again, these three levers are the place; the gate counts 20px cells with
  L>87 where the original is >4 darker, rows from ceil((y0+45)/20), excluding named-thing boxes
  (+-20px) of the frame's MEASURE boxes and the nearest keys.json key frame; CLOTH=1 prints counts.

## What is done (history, newest first)

- s279: T50 recon only - baseline 68/68 re-confirmed, the boot-units + clipping + switch
  interpretations settled (above), no code changed.
- s278: T49 verified DONE (no code change): full check 68/68, done-when frames + strips looked at,
  solve-head skipped by decision. Composites out/t49/, stills shots/still/0021..0360 (24 samples).
- s277: spray forensics (dome flanks + missing S01 shade band; S10 burst plume); dome pull-back,
  S01 shade ellipse, S10 burst halved (f573147).
- s276: NaN fixed (Quaternion.multiply was given an Euler; _peq.setFromEuler scratch in
  poseBoardEdge + placement block of main.js); pose PASS (98/98), ground/deck/feet PASS; effects
  flight() side throw + burstVel + window-driven side/soft passes; s06 burst passes spray (169
  gone); s10 burst tuned 94->33; s01 mist op 0.035 n 90 size 0.16.
- s275: placement code in main.js (poseAt placement, boot toe rule, edge anchor, poseBoardEdge).
- s274: data layer src/pose.js (poseAt monotone cubic Hermite), headcalm CALM jump/heads rows +
  half-frame room, CHEST/HANDS_S10 + HEM S10 from keys.json; scripts/make-t49-data.mjs.
- s273: T49 recon, baseline out/check-t49-s275-base.log (67 PASS + pose FAIL 76/98).

## Verification state

- out/check-t50-s279-base.log = 68/68 PASS THIS SESSION (feet 6/95 tolerated: 126 S05 87%/0.10,
  240 S09 83%/0.04, 354 S10 75%/0.09, 435 S12 65%/0.07, 444 S12 56%/0.08, 483 S14 60%/0.25).
  build line: hem to head 1.15, soles to hem 0.73, boots 0.33. cloth: jacket #453c7d/#2b2e6d,
  trousers #ad9a91/#a49393, boots #504c7a/#314371.
- Stills on disk (24 samples): shots/still/0021 0024 0028 0030 0066 0084 0102 0114 0156 0180 0181
  0185 0192 0194 0196 0198 0201 0204 0231 0300 0333 0341-0360 0393.jpg. Composites: out/t49/
  full-*.jpg. Strips: shots/strip/S07.jpg S10.jpg.

## Carry-forward gotchas (still apply)

- **T50's own rules (this session's decisions, recorded in .ai/decisions.md s279): the boot outline
  table is in bgOuter (post-BOOT_SCALE) units - build at the table sizes, BOOT_TOP 0.125 stays;
  "linear colour X" = THREE.Color().setRGB(X) in linear space, NOT an sRGB hex; the hemMark stays
  at y 0.195 (hem gate) while the hem RING moves to y 0.192 r 0.1435 tube 0.017; the clip plane is
  world-space on the trouser materials, normal = body up, at hemMark - 0.010, written every frame
  (renderer.localClippingEnabled = true); boot type / knee pads / leg thickness / toe cap switch by
  frame (tf < 50 = S01+S02 exactly); the new boot's box centre shifts +0.027 in z (towards the
  toe) - watch the legs/stance gates (the shift is common to both boots, so the boot LINE direction
  is unchanged).**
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
  (0,0.015,+-0.11). The NaN was multiply(Euler), not the placement logic. HIPS 0.072 (HIP_X),
  boots splay 0.16, board 0.27 x 0.030, 72 tanh rings, round-full plan from 0.325. T50 changes
  clothes ONLY - do not touch placement, board shape or the boot-toe rule.**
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
  full albedo (no cut); `fillCol` overrides the fill's hue at the same fillT luminance.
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

- out/check-t50-s279-base.log (68/68 THIS SESSION), out/check-t49-s278-base.log,
  out/check-t49-s276c.log, out/check-t49-s276d.log (CLOTH per-frame), out/check-t49-s275-base.log /
  s273-base (baselines); out/t49/full-*.jpg (done-when composites); out/spray-forensics.py +
  out/refL.json; out/probe-spray*.js; out/probe-ray2.js.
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
- decisions.md s200-s279 carry the whole history; s273 = T49 recon; s274 = T49 data layer;
  s275 = T49 placement + NaN open; s276 = NaN fixed, pose green, spray sole red;
  s277 = spray sources proven + half-fix; s278 = T49 verified DONE, solve-head skipped;
  s279 = T50 recon, boot-units + clipping interpretations settled, no code yet.