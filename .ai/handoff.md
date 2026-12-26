# Handoff

## Current state (session 282 end)

**T50 (the clothes) is DONE and verified: full check 68/68 (out/check-t50-s282-final.log).** The
whole clothes pass is in - jacket (soft barrel + seams + rolled hem), furniture (zip/teeth/puller/
cords/pockets), sleeves (shoulders 0.146, folds, bands, wrist ring, mitten), trousers (tapered leg
+ inner boot piece + knee-pad group + world-space clip plane), the neck tube as the collar (the
s281 joined fix), and THIS SESSION the boots rebuild + the per-frame switches.

### What the boots rebuild is (on disk, verified)

capybara.js module level keeps the T50 helpers: `trouserClipPlane`, `SHORT_ROWS`, `shortArc(h,t)`,
`shortHW(z)`, `tubeRings(rings,m)`, `soleWall(poly,y0,y1,y2,mDark,mLine)`, `shortOutline(inflate)`.
C has the T50 hexes (seam/zip/teeth/cord/band). `BOOT_SCALE` (0.632) is now UNUSED (the table is in
the exported group's units); `BOOT_TOP` 0.125 stays (the short collar top 0.1275 sits just above).

Inside makeCapybara the old clog loop is REPLACED by: per boot, `bgOuter` (exported bootL/bootR at
(s*0.16, 0.044, 0)) -> inner `bg` (scale 1) -> `bs` (scale.z 0.9, position.z 0.026) -> three groups
`gShort` / `gTall` / `gCap`, every mesh collected into
`bgOuter.userData.variants = { short, tall, cap }`.
- SHORT (f >= 50): upper = tubeRings over SHORT_ROWS (15 pts/ring, t = j/14*PI), material
  MeshStandardMaterial DoubleSide + color.setRGB(0.008,0.016,0.043) linear, noCut, fillT 0.030,
  fillCol #303f60; sole = soleWall(shortOutline(0), 0, 0.020, 0.030, #1b1c22, #989ba8); shaft
  cylinder r 0.055 y 0.070-0.114 at z -0.040 + collar torus r 0.050 tube 0.0125 y 0.115 (#172139,
  same fill); tongue roll r 0.0145 len 0.050 axis x at (0,0.119,0.016) C.strap; two pale strap bands
  (strapBand closed rectangular tube over t 0.18PI..0.82PI, w 0.0112, proud 0.0068) at z 0.008/0.046
  + small buckle #4a4f5e on the outer side. READS LIKE THE REFERENCE f84.
- TALL (f < 50, S01/S02): sole #2b2928 (soleWall over a 24-pt superellipse polygon hw 0.094 /
  z -0.105..0.122, y 0..0.034) + 22 small lug boxes (0.010) round the edge; upper = tubeRings over
  7 y steps (hw 0.084->0.064, zc 0.0085->-0.015, hl 0.1035->0.065, 17 pts, se(v)=sign|v|^0.8),
  #171e48 noCut fillT 0.012 fillCol #22306e DoubleSide; a rounded FOOT bulge (sphere r 0.085 scale
  1.0/0.55/1.12 at y 0.050) merges the sole into a foot; collar torus r 0.066 tube 0.0165 y 0.140
  rot.x PI/2+0.07 scale.z 1.05 at z -0.015; two strap ribbons (#7d7a84) at y 0.103/0.071 over
  theta 12..84 deg (0 = toe +z, outward = s*x) + a small square buckle (plate #4a3f42 + light frame
  #c9c6c6 + a prong) at the strap middle, group rotation.y = s*48deg.
- CAP (f455-508): loft over the toe rows (z >= 0.063 + a row at 0.063), full arc offset 0.0025
  proud, setRGB(0.300,0.310,0.370) noCut fillT 0.030 DoubleSide.
- `export function setBootStyle(rider, tall, cap)` writes each MESH's .visible (short = !tall, tall
  = tall, cap = cap) - the gates read per-mesh flags, NOT the group's.
- `TROUSER_MG = { S01: 0.020, S02: 0.040, S05: 0.012 }`; `bridgeLegs(rider, useBase, mgLong, thick
  = 1)` multiplies thick into sxz in BOTH branches and sets `lg.userData.pad.scale.y = 1/sy` after
  each scale.set (pad keeps 0.12 high when folded).

main.js: imports setBootStyle; `renderer.localClippingEnabled = true`; after `const tf = t * FPS`:
`const tall = tf < 50; setBootStyle(rider, tall, tf >= 455 && tf <= 508);` pads visible = tall with
rotation.y -4/-24 deg in S01/S02; `thick = tall ? (S01 1.3 : S02 1.15 : 1) : 1` passed as the 4th
arg to BOTH bridgeLegs calls; the trouser clip plane is still written every frame after the ground
trick (normal = -body up, constant = hemWorld.dot(up) - 0.010).

## NEXT SESSION

T50 is DONE. The open tasks are T45 (the head), T46 (the stocking), T51 (shot 15), T52 (the
opening's trees/hills/sky/blue shade) and the T19-T22 review tasks. Pick the first `[ ]` whose
dependencies are `[x]` per AGENTS.md. T51 says "do it after T49 and T50" - both are now done, so it
is unblocked. T52 owns the opening redo; the s277 dome pull-back and S01 shade ellipse are
spray-gate levers only, do not polish S01's background further.

RESIDUAL (accepted, do not reopen): the TALL boot (S01/S02 only, f < 50) reads as a tapered mass
with a rounded foot bulge rather than the reference's round boot - the task's pinned cross-section
table (hw 0.084->0.064, hl 0.1035->0.065) IS a taper. The foot bulge + small lugs + small square
buckle were the accepted compromise (decisions s282). The short boot (the majority of frames)
matches the reference. Do not widen the jacket prof or the neck's inward dip (both break gates).

## What is done (history, newest first)

- s282: T50 DONE - boots rebuild (both variants + cap + setBootStyle), TROUSER_MG, bridgeLegs thick
  + pad compensation, main.js per-frame switches; check 68/68; done-when frames looked at.
- s281: T50 - joined regression fixed (neck tube = collar); check 68/68.
- s280: T50 half - jacket/furniture/sleeves/trousers/clip plane.
- s279: T50 recon; s278: T49 DONE; s277: spray sources proven + half-fix; s276: NaN fixed, pose
  green; s275: placement; s274: pose data layer; s273: T49 recon.

## Verification state

- out/check-t50-s282-final.log = 68/68 PASS (THIS SESSION, after the boot edits). feet PASSES (4 of
  95 below the per-frame threshold, line at >=92%); build boots 0.40 (limit [0.24,0.42]); boots
  259/259; ground 242/242; joined median 0.74; cloth boots #3f497d vs #314371 (within 13).
- Stills on disk (16 samples): shots/still/0009 0031 0039 0040 0049 0078 0084 0180 0264 0309 0426
  0459 0487.jpg. Crops: out/tallboot-ref.png (the reference tall boot), out/cap-0459/0487.png.
- Baselines: out/check-t50-s281-necks.log (68/68), out/check-t50-s282-base.log (68/68 pre-boot-
  polish).

## Carry-forward gotchas (still apply)

- **T50 settled interpretations (decisions s279-s282): the boot outline table is in bgOuter
  (post-BOOT_SCALE) units - build at the table sizes, BOOT_TOP 0.125 stays, BOOT_SCALE unused;
  "linear colour X" = THREE.Color().setRGB(X) linear, NOT an sRGB hex; hemMark stays y 0.195 while
  the hem RING is at y 0.192 r 0.1435 tube 0.017; the clip plane is world-space on the trouser
  materials, normal = body up NEGATED, constant = hem.dot(up) - 0.010, written every frame after the
  ground trick; boot type / knee pads / leg thickness / toe cap switch by frame (tf < 50 = S01+S02
  exactly, cap 455-508); the variant switch writes MESH .visible; mittHw 0.2302 rounds to 0.23 and
  passes - do not shrink the mitten. THE NECK TUBE'S MIDDLE CONTROL POINTS ARE LOAD-BEARING (s281):
  _n6 = P3 + radial*0.012 - down*0.055; reverting to the old inward 0.45 L dip fails `joined` at 6
  frames. Do not widen the jacket prof (the task's table is pinned).**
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
- The spray gate: S01 f24/28/30 white band = the DECOR domes' white flanks + plain ground snow,
  fixed by the S01 dome pull-back + SHADE_BLOBS ellipse (spray levers, do not strengthen further -
  over-darkening trips `soft`); S10 f345 = the take-off burst plume, halved, tolerated by
  sprayMiss 3. Do not reopen.

## The solver - scripts/solve-snow.mjs (runs ~55 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. The field is AT its solution for S12 (s268). Do not
run it again for S12's colour. scripts/solve-head.mjs (T15 head channels) was deliberately NOT
re-run for T49 (decisions s278); only touch it if a head gate or the skin/face rule ever goes red
on a specific frame.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/probe-joined-gate.js = the check's OWN joined probe (run via `node tools/film.mjs eval
  "$(cat out/probe-joined-gate.js)" --t 1.4`); out/probe-joined3/4.js, out/probe-neck.js.
- out/check-t50-s282-final.log (68/68 THIS SESSION), out/check-t50-s282-base.log,
  out/check-t50-s281-necks.log, out/check-t49-s278-base.log and older baselines.
- out/tallboot-ref.png (reference tall boot crop), out/cap-0459/0487.png; out/t49/full-*.jpg;
  out/spray-forensics.py + out/refL.json; out/probe-spray*.js; out/probe-ray2.js.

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
- Side-by-side composites: PIL paste original (0,0) + still (720,0) into out/*.jpg.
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
  test. The s277 levers now PASS; do not strengthen them further.
- s278: re-running solve-head.mjs FULL for T49: SKIPPED by decision - head channels still fit.
- s281: the s280 jacket slimming's `joined` regression: FIXED via the neck tube as collar (NOT via
  widening the jacket - the task's table is pinned). Do not retry widening the jacket prof.
- s282: the tall boot's cone read: the pinned table IS a taper; the foot bulge + small lugs + small
  square buckle are the accepted compromise. Do not redesign the tall boot or widen its table.