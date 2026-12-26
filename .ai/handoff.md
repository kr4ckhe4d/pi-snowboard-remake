# Handoff

## Current state (session 283 end)

**NO CODE WAS WRITTEN THIS SESSION.** T45 (the head) was picked and fully reconnoitred: the task
text, the current head code, the placement math, the shadefill mechanics and the reference frames
were all read, and the implementation plan below is settled. The working tree is at 0e9c34a (T50
done, check 68/68 = out/check-t50-s282-final.log). The next session writes the code.

### Task pick (settled, do not re-litigate)

- T15n2 and T18 sit at `[~]` but are STALE split parents (decisions s253 / s~4846): do not pick
  them as "first [~]".
- File-order rule governs (decisions s253): the first `[ ]` in file order whose deps are `[x]` is
  **T45** (tasks.md line ~3282). T46/T51/T52 come after it in the file. T51's "after T49 and T50"
  is satisfied but it is NOT first in file order.

### T45 in one paragraph

Rebuild the head in `src/models/capybara.js` (hood ball + variable-radius hem + cloth + crown
seam, face egg with brow shade + visor shadow line, pear muzzle with pressed T carried in an
albedo/emissiveMap canvas, bent clear visor shell + strap + thin rim + spark, dash eyes + happy
arches f502-525, dish ears + tuft, thick headphone shells + discs + rings) at the task's numbers,
lift the built head so its LOCAL box middle equals TODAY's middle, wire the rim cyan-glow track
and the per-frame switches in main.js, verify with the full check + the five frames large.

## T45 implementation plan (the next session's recipe)

### The box-middle rule (measured today, NOT the task's stale numbers)

- Measured in-page (head-local, all visible meshes): y -0.207..0.216, **middle 0.0045**, x
  +-0.202, z -0.2015..0.206. The task's "-0.191..0.216, middle 0.0125" is STALE (the -0.207 bottom
  is today's hoodRim tube; something moved since 26 Dec). The bottom of the box today = the hood
  rim tube (TubeGeometry), top = the tuft capsules.
- Placement pins the box middle: main.js pose table does `rider.head.position.copy(worldToLocal(
  tablePoint)).sub(rider.root.userData.cHead)` and unifyRider puts the middle on its ray;
  `riderCentres` caches `cHead = centreLocal(head)` once at init and `ud.torso = HEAD_Y - HIP_Y +
  cHead.y`. So: build the new head per spec, then LIFT it so the local box middle = 0.0045 again.
  Do the lift in CODE at init: put every head part in an inner group `headIn` (child of `head`),
  build at spec coords, measure the box of headIn's meshes in head space, then
  `headIn.position.y = 0.0045 - cy` and export the constant (`export const HEAD_LIFT` set during
  makeCapybara; updateNeckTube reads it).
- updateNeckTube (capybara.js ~line 1530) uses head-local ball constants: upper ring
  `y = -0.070 - 0.055*ca, dy = y - 0.005` and flap row `yF = -0.045 - 0.035*ca, dyF = yF - 0.005`,
  ball centre (0, 0.005, -0.03) r 0.175. With the lift: add HEAD_LIFT to y and yF, and dy stays
  `y - (0.005 + HEAD_LIFT)`. Everything else in updateNeckTube is body-space and unchanged.
  (The s281 neck-tube control points `_n6 = P3 + radial*0.012 - down*0.055` are LOAD-BEARING.)

### Where the head code lives

`src/models/capybara.js`: the head block runs from `// ---- head (T07): hood dome + rim...`
(~line 870) through the lens-fan block ending ~line 1191, then the `return { root, head, body,
board, arms, boots, legs, torso, goggleMat, goggleRimMat, ringMat, jacketMat, hoodMat, neckMat };`
(~line 1194). KEEP that return list (main.js applyLight reads hoodMat/neckMat/jacketMat; applyGlow
reads goggleMat/goggleRimMat/ringMat). Keep `head.rotation.order = "YXZ"`, `head.userData.face`
(faceMark), `head.userData.goggles` (the rim tube). The old pieces you REPLACE: EGG-based hoodRim
tube, face sphere + brow vertex colours, muzzle sphere r 0.095 + carve shell, eye capsules, ear
spheres, tuft capsules, headphone cylinders+torus rings, GOR rim outline + lens fan. `surfZ`,
`GOR`, `EGG`/`eggW`, the carve shell block and the old stubs go away WITH the new visor (the new
visor has its own z formula); EGG/eggW are still used by nothing else after the rebuild - check
before deleting (grep). `rbox` (rounded-box SDF) is reused for the new T.

### Parts at the task's numbers (head-local, before the lift)

- Hood ball: SphereGeometry(0.175) at (0, 0.005, -0.03), scale (1,1,1) (keeps updateNeckTube's
  ball exact). Cloth: hem curve = closed CatmullRom(centripetal) through the 10 right-half points
  (0,0.158,0.062,r0.0195) (0.060,0.149,0.067,0.0195) (0.112,0.113,0.073,0.0185) (0.148,0.056,
  0.075,0.017) (0.1605,-0.010,0.074,0.0155) (0.156,-0.075,0.079,0.0145) (0.130,-0.126,0.086,
  0.0130) (0.078,-0.163,0.096,0.0125) (0.030,-0.185,0.101,0.0120) (0,-0.198,0.103,0.0120) + the
  mirrored left half (x -> -x, reversed, endpoints excluded); hem = variable-radius tube (rings of
  10-12 pts, radius per point interpolated along the curve; frames: tangent T, outward N =
  normalize(P - curve centroid), B = T x N). Cloth band: for ~64 samples H along the hem:
  dir = normalize(H - ballC), B = ballC + dir*0.175, M = lerp(H,B,0.5) + dir*0.012; a 3-row
  ribbon (H, M, B) grid, hoodMat DoubleSide. Seam: thin tube r 0.0022 over the crown, meridian
  arc in the x=0 plane on the ball from ~30 deg to ~150 deg (front-top over the top to back-top),
  0.001 proud.
- Face: unit SphereGeometry(1, 40, 32) remapped per vertex: py = sy >= 0 ? 0.150*sy : 0.180*sy;
  px = sx * 0.1485 * (1 + 0.10*(1 - sy*sy)); pz = sz * 0.1275; mesh at (0, -0.005, 0.055).
  Vertex colours (multiply albedo, front-facing only where z > ~0.02): brow ramp - from head y
  0.015 (factor 1) to y 0.12 (factors r 0.20, g 0.35, b 1.06), hold above; plus the visor shadow
  line: distance in (x,y) from the vertex to the visor LOWER edge polyline shifted 0.013 DOWN
  (right half (0.163,0.036)(0.158,0.002)(0.136,-0.026)(0.105,-0.032)(0.070,-0.016)(0.035,0.010)
  (0,0.021), mirrored), band ~0.011 wide (full within ~0.003, gone by ~0.010), factor 0.58.
- Muzzle: unit SphereGeometry(1, 64, 48) remapped: py = sy >= 0 ? 0.098*sy : 0.083*sy;
  px = sx * 0.079 * (1 + 0.10*(1 - sy*sy)); pz = sz * 0.057; mesh at (0, -0.08, 0.15). Groove:
  push vertices in 0.005*gw along the radial at the T footprint (soft), T = min(rbox(x, y+0.08...
  NOTE head y = py - 0.08: bar rbox(0, -0.034, hx 0.039, hy 0.009), stem rbox(0, -0.078, hx
  0.0095, hy 0.044) evaluated with hy = py - 0.08 + 0.08 = py... use head coords: d =
  min(rbox(x, py - 0.08, 0, -0.034, 0.039, 0.009), rbox(x, py - 0.08, 0, -0.078, 0.0095, 0.044)).
  Vertex colours: rim fade to (1.5, 1.75, 1.7) with smoothstep of rh = hypot(x, py-0.08+0.08)/
  0.0869 from 0.7 to 1.0 (rim fade ONLY - the T darkening lives in the map). Material:
  MeshStandardMaterial({ color: white, map: tex, emissiveMap: tex, roughness 0.9 }) with
  userData { noCut: true, fillT: 0.036, fillCol: "#744a50" }. tex = CanvasTexture(256x192,
  colorSpace SRGB): per pixel theta = py/H*PI, phi = px/W*2PI, sx = -cos(phi) sin(theta),
  sy = cos(theta), sz = sin(phi) sin(theta); head x = sx*0.079*(1+0.1(1-sy^2)), head y =
  (sy>=0?0.098:0.083)*sy - 0.08; d < 0 -> base*(0.71,0.69,0.73) in LINEAR then back to sRGB
  bytes; 0 <= d < 0.0045 -> base*(0.62,0.59,0.63); else base #3d282b. (shadefill: fillMat sets
  m.emissive = fillCol*k and three multiplies emissiveMap in the shader - the T stays dark in
  shade; fillCol overrides the hue; noCut keeps the albedo. The old carve shell and C.carve go.)
- Visor shell: grid over the outline (right half x y: (0,0.058)(0.045,0.064)(0.095,0.085)(0.125,
  0.088)(0.150,0.072)(0.163,0.036) upper; (0,0.021)(0.035,0.010)(0.070,-0.016)(0.105,-0.032)
  (0.136,-0.026)(0.158,0.002)(0.163,0.036) lower; mirrored), z = 0.2*sqrt(1 - (x/0.205)^2) +
  0.004 (depends on x only). Per-vertex colour+alpha: middle #6e5f85 alpha 0.26 -> ends #8a839d
  alpha 0.50 by |x|/0.163; geometry color attribute itemSize 4 + MeshBasicMaterial({ vertexColors,
  transparent, depthWrite false, side DoubleSide }). Rim: tube radius 0.0024 along the closed
  outline (at z(x)+0.001) with goggleRimMat re-coloured #cdbfd2, opacity 0.80 (keep its cyan
  emissive for the glow track). Straps: two ribbons 0.06 high (y) from each outline end to the
  headphone cup (curve (0.158,0.030,0.115)->(0.172,0.028,0.075)->(0.180,0.024,0.030), across =
  +-0.03 in y), same lens material family. Spark: white plane 0.005 x 0.0066 at (-0.128, 0.071,
  z(-0.128)+0.006), MeshBasicMaterial white, `head.userData.spark`, visible only f49-f134.
- Eyes: dashes CapsuleGeometry(0.007, 0.031) at (+-0.090, 0.032, ~0.152), rotation.z = PI/2 +
  s*0.192 (outer ends 11 deg higher), colour #4f4644 keep fillT 0.015; happy arches: half torus
  TorusGeometry(0.0165, 0.0052, 8, 16, PI) at (+-0.090, 0.030, ~0.152), same dark colour, visible
  ONLY f502-f525 (dashes hidden then). Store the lists on head.userData (eyeDash/eyeArch) for
  main.js.
- Ears #6a4438: dish = sphere r 0.026 scale (1,1,0.55) at (+-0.121, 0.143, -0.02) tilted ~-0.3
  about x; rim = torus (0.026, 0.0076) in the dish plane; hollow = sphere r ~0.014 scale
  (1,1,0.4) #2b1012 just in front of the dish centre. Tuft #6a4438: capsules r 0.0108 (cyl 0.028)
  at (-0.020,0.191,-0.026) rot.z +0.5, (0,0.195,-0.040) upright, (0.021,0.192,-0.026) rot.z -0.5.
- Headphones: shells = spheres r 0.0575 scale x 0.313 (0.036 thick) at (+-0.172, 0, -0.005)
  #a6abb6; discs = cylinders r 0.0385 h 0.006 rot.z PI/2 at (+-0.190, 0, -0.005) #8d95a3; rings =
  torus (0.0405, 0.005) rot.y PI/2 at (+-0.192, 0, -0.005) with ringMat (always glows a little:
  keep base emissiveIntensity 0.25). Head box x stays ~+-0.197 < 0.202.
- faceMark -> (0, -0.034, 0.198) inside headIn (the new T crossbar).

### main.js wiring

- applyGlow (~line 876): the goggle branch keeps `goggleMat.color` lerp from glowAt("goggles")
  (info().glow and the glow gate read glowAt from labels.js, NOT the materials - safe), but the
  RIM emissive becomes the task's track, smooth (smoothstep) between keys: 318 0 | 333 0.22 |
  346 0.38 | 361 0.42 | 378 0.30 | 392 0.18 | 449 0.05 | 456 1 | 463 1 | 465 0.75 | 471 0.65 |
  483 0.45 | 498 0.5 | 507 0.5 | 525 0.38 (value = emissiveIntensity on goggleRimMat; the ring
  keeps 0.25 + track*2.4 or just "a little" - decide by looking, the task says the ring ALWAYS
  glows a little and only the rim follows the track).
- Per-frame switches next to the tf switches (~line 1139, where setBootStyle is called):
  `const tf = t * FPS` exists; add spark visible = tf >= 49 && tf <= 134; eyeDash visible =
  !(tf >= 502 && tf <= 525); eyeArch visible = tf >= 502 && tf <= 525. Write MESH .visible flags
  (the box scans read per-mesh flags).
- Nothing else moves: no change to pose.js, unifyRider, bridgeLegs, the board or the boots.

### Verify (the done-when)

1. `node tools/film.mjs check` (timeout 300-400, log to out/check-t45-sNNN.log): must stay 68/68
   (baseline out/check-t50-s282-final.log). Watch: skin (5 components <= 12), portrait (<= 11.2),
   goggles (rim box), face (85), joined/neck/hem, rider/build, feet, repeat 0.
2. `still f122 f174 f222 f498 f508 --samples 48` and LOOK beside reference/frames/NNN.jpg
   (f174 side view: visor wraps to the cups; f498/f508: front). Also `object head` and
   `compare S03 --zoom rider`.
3. If the face gate or portrait moves: nudge faceMark y/z (it is only the marker) or the brow/
   shadow-line bands; do NOT re-solve the head channels unless a face frame is red (solve-head is
   expensive; the task's numbers were tried on 26-Dec code and passed all gates then).

### Interpretations already decided (write any new one in decisions.md)

- "half width 0.1485 and 10% wider halfway down" = silhouette px = sx * base * (1+0.10*(1-sy^2))
  (max 0.1634 at mid, tapering to the poles); same form for the muzzle (0.079 base).
- The cloth "bulging out by 0.012 from the hem back to the ball" = the 3-row ribbon hem -> mid
  (+0.012 along dir) -> ball point B = ballC + dir*0.175.
- The T's floor/edge factors live in the muzzle's colour map (which doubles as emissiveMap);
  vertex colours carry ONLY the rim fade. The old carve shell is gone.
- Lift target 0.0045 (measured today), NOT the task's 0.0134 (stale 26-Dec middle 0.0125).

## NEXT SESSION

Write T45 from the plan above. Start by reading src/models/capybara.js lines 840-1200 and main.js
lines 860-900 + 1130-1160, then replace the head block. Commit in small steps (hood+face, muzzle,
visor+eyes+ears+cups, wiring), check after the wiring step at least once mid-way if time allows.

## What is done (history, newest first)

- s283: T45 recon only - no code; plan above; baseline confirmed clean tree at 0e9c34a.
- s282: T50 DONE - boots rebuild, TROUSER_MG, bridgeLegs thick, per-frame switches; check 68/68.
- s281: T50 joined regression fixed (neck tube = collar); 68/68.
- s280: T50 half - jacket/furniture/sleeves/trousers/clip plane.
- s279: T50 recon; s278: T49 DONE; s277: spray sources proven; s276: NaN fixed; s275: placement;
  s274: pose data layer; s273: T49 recon.

## Verification state

- Baseline: out/check-t50-s282-final.log = 68/68 PASS (s282). Nothing has changed on disk since.
- Stills on disk (16 samples): shots/still/0009 0031 0039 0040 0049 0078 0084 0180 0264 0309 0426
  0459 0487.jpg (all PRE-T45).

## Carry-forward gotchas (still apply)

- **T45 settled interpretations above; the box-middle lift is measured at init in code (target
  0.0045) and exported as HEAD_LIFT for updateNeckTube. Do not use the task's 0.0134.**
- **T50 settled interpretations (decisions s279-s282): the boot outline table is in bgOuter
  (post-BOOT_SCALE) units; BOOT_TOP 0.125 stays; "linear colour X" = THREE.Color().setRGB(X)
  linear; hemMark y 0.195 while the hem RING is at y 0.192 r 0.1435 tube 0.017; the clip plane is
  world-space on the trouser materials, normal = body up NEGATED, constant = hem.dot(up) - 0.010,
  written every frame after the ground trick; boot type / knee pads / leg thickness / toe cap
  switch by frame (tf < 50 = S01+S02 exactly, cap 455-508); the variant switch writes MESH
  .visible; mittHw 0.2302 rounds to 0.23 and passes. THE NECK TUBE'S MIDDLE CONTROL POINTS ARE
  LOAD-BEARING (s281): _n6 = P3 + radial*0.012 - down*0.055. Do not widen the jacket prof or the
  neck's inward dip.**
- **T49 system (DONE, do not reopen): props are NOT in window.__film.objects - no gate sees them
  except the stay scan, from which they are skipped via thingPart. scenProps Map built at init from
  SHOT_MODULES; every prop group gets thingPart. The scenery block of applyShot hides ALL props at
  the start of every frame (keep that line). BASE_SCALE = { snowman: 1.3 }; SCENERY_W values ARE
  the rendered natural widths INCLUDING BASE_SCALE. The bell dress line hides the dress only when
  mod.id === "S11". sceneryAt(spec, f, camera, naturalW): spec may be { w, table, hold }; hold =
  window end; past the last entry the place HOLDS. S15's seven props carry hold: 525.**
- **The `stay` gate: any visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m
  mid-shot while in frame is a miss (cap 2). Skips meshes under F.objects and userData.thingPart.
  S16@537 is the one accepted miss.**
- **The board/deck/pose math is closed: the board Euler YXZ in the channels (capybara.js); the T49
  placement writes board.QUATERNION directly; boot toes along board LOCAL Z; the contact line's
  five underside points use local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11). HIPS 0.072
  (HIP_X), boots splay 0.16, board 0.27 x 0.030, 72 tanh rings. T50/T45 changes clothes/head ONLY
  - do not touch placement, board shape or the boot-toe rule.**
- **S12 late left forest wall: CLOSED BY DECISION (s269). The s262 shade calibration (edge -1.6,
  multiplier (0.32 0.42 0.58)) is what took S12 from 6.0 to 4.2.**
- **T42 band: the tail collapse targets the HIGHEST visible row; rows 0..529 gate-side chain is
  the TRUE track. Groove darkening fades with camera distance (fadeDark). Crumb fa/fc RELATIVE to
  the centreline (aCen). GLSL `hill` is vec2. r187 vColor is vec4. The band mesh is found in-page
  by material.polygonOffset === true && side === 2. eval's seek is window.__film.seek; FPS = 30.
  TRACK_END (main.js) = task table minus 0.05; curve L = 25.002. Raycast face.a/b/c ARE vertex
  ids.**
- **T41: shade edge = table edge - 1.6 with multiplier (0.32 0.42 0.58); ray-missing presents
  clamp at 160 m; crouch 454 = 0.78; behind x0.4/x0.3 at 414/426 accepted. Do not "fix" the
  homography, the /.z normalisation, or the Matrix3 row-major set(). s = hz + 0.24*(hx+2); domes
  ignore the rule's p.y and stand on y 0; hill trees cast no shadow; trees cull u < -500 or u >
  1220; FULL_TREES = the four keys "258,26" "325,22" "413,20" "582,6". Hill-tree looks: left
  column "dark", right "sun".**
- **T47: the ring (`lips`) is shared by every shot; its geometry bakes the foot centre;
  lp.scale = thing scale * min(1,10/d); vertex colour ringBright 0.12 inner -> 1 outer; normals
  keep 30% horizontal. The HOUSE override (cx 0, cz 0.005, rx 0.28, rz 0.24) is s265's. The lips
  follow EVERY named visible thing - in S11 that includes the background bell (lips.bell) and in
  S04 the background gift; those collars were LOOKED AT in s272 and read clean.**
- **T40: the banner cloth's position.y is written EVERY frame by the scale loop; the end-of-
  applyShot reset loop skips scen AND hill names - keep it. The S06 gate's foot pixel is at or
  above the horizon in the original; the fy0 deviation in scenery.js is the fix. The same cap
  applies in S07/S11.**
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
  are CLOSE-look gate loads. The map look is used ONLY by the map trees. GEO_CACHE in tree.js is
  keyed variant|lightsOut (and map|b) - geometry edits need a reload.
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
  (T50's trousers-clipping plane must not move the touch shade line.)
- T18g specifics (all verified, do not reopen): JOINED probe inks head RED / body BLUE; `furn`
  stays in the torso-reparent list; strip() z = surf(q)+off; the lathe is 24-segment faceted -
  keep ribbon offsets >= 0.003; the neck tube rows order is load-bearing.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0; boot straps share C.strap at
  roughness 0.55, cords at 0.7. Any color filter on jacket furniture must use the RENDERED hex.
- Skin gate SPOTS are offsets from the T anchor in head-box fractions. In S02 the hood renders
  the jacket's tone by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the
  map. They carry thingPart (stay skips them).
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; `fillT: 0` kills the fill. Materials with userData.nofill are
  skipped. shadeFill is IDEMPOTENT. MeshBasicMaterial is NOT filled. `noCut` keeps the full
  albedo; `fillCol` overrides the fill's hue at the same fillT luminance. shadeFill runs at init
  AFTER makeCapybara - set userData before returning from makeCapybara. fillMat EARLY-RETURNS if
  the material already has emissive > 1e-4 (goggle rims/rings keep their own light).
- T43 stay drift: `stay` reads 1 miss (S16 at 537, cap 2).
- The spray gate: S01 f24/28/30 white band = the DECOR domes' white flanks + plain ground snow,
  fixed by the S01 dome pull-back + SHADE_BLOBS ellipse (spray levers, do not strengthen further);
  S10 f345 = the take-off burst plume, halved, tolerated by sprayMiss 3. Do not reopen.

## The solver - scripts/solve-snow.mjs (runs ~55 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. The field is AT its solution for S12 (s268). Do not
run it again for S12's colour. scripts/solve-head.mjs (T15 head channels) was deliberately NOT
re-run for T49 (decisions s278); only touch it if a head gate goes red on a specific frame - and
for T45 prefer nudging faceMark/bands over re-solving.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/probe-joined-gate.js = the check's OWN joined probe (run via `node tools/film.mjs eval
  "$(cat out/probe-joined-gate.js)" --t 1.4`); out/probe-joined3/4.js, out/probe-neck.js.
- out/check-t50-s282-final.log (68/68 baseline), out/check-t50-s282-base.log,
  out/check-t50-s281-necks.log, out/check-t49-s278-base.log and older baselines.
- out/tallboot-ref.png (reference tall boot crop), out/cap-0459/0487.png; out/t49/full-*.jpg;
  out/spray-forensics.py + out/refL.json; out/probe-spray*.js; out/probe-ray2.js.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300-400, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg (4-digit pad; accepts MANY frames in one call);
  `compare Sxx [--zoom rider]`; `strip Sxx [--n 12]` -> shots/strip/Sxx.jpg; `object gift`;
  `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify; seek =
  window.__film.seek; FPS = 30; rider root = s.children[12], NOT window.__rig.rider for scene
  indexing).
- In-page: `window.__film.objects`, `window.__film.rings`, `window.__film.info()`,
  `window.__dbg = { decorCache, bgCache, scene, camera, THREE }` (an OBJECT at runtime). The
  RIDER's root group is a top-level scene child (index 12 at S01) NOT in __film.objects; the head
  is found by `o.userData.face && o.userData.goggles`. extras and the lips groups are top-level
  non-objects groups; scenProps groups are top-level too; decor group idx 57 at S01.
- Box3.setFromObject returns WORLD-space coords - do NOT applyMatrix4 the group's matrixWorld to
  its corners again. camera.matrixWorld-Inverse may be stale after manual moves.
- Pixel sampling inside one eval: `document.querySelector('canvas').getContext('webgl2')` then
  `gl.readPixels(x, H-1-y, 1, 1, ...)` - ALWAYS AFTER a fresh `await window.__film.seek(t,
  {samples:1})` in the SAME eval task (and seek to a DIFFERENT frame first when the frame was
  already drawn).
- Dynamic `await import('/src/scenery.js')` / `('/src/shots/s15.js').default` / `('/src/pose.js')`
  works in eval.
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
- s235: T33/T34 code copied from outside was taken back; every line is written from the task
  texts.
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
- s281: the s280 jacket slimming's `joined` regression: FIXED via the neck tube as collar (NOT
  via widening the jacket - the task's table is pinned). Do not retry widening the jacket prof.
- s282: the tall boot's cone read: the pinned table IS a taper; the foot bulge + small lugs +
  small square buckle are the accepted compromise. Do not redesign the tall boot or widen its
  table.
- s283: T45 task pick settled by the file-order rule (T45 first); T15n2/T18 stale [~] not
  pickable. No code yet - the plan above is the whole session's output.