# Handoff

## Current state (session 284 end)

**T45 (the head) is DONE.** The head was rebuilt in `src/models/capybara.js` per the plan the
session-283 handoff carried: everything lives in an inner group `headIn` (child of `head`), built
at the task's numbers, then lifted at init so the middle of the head's local box equals 0.0045
(measured on the old head; the lift is exported as `HEAD_LIFT` and added by `updateNeckTube` to
its two hood-ball ring rows). `main.js` wires the rim cyan-glow track (`RIM_TRACK` + `rimGlow`,
smoothstep between the task's keys, drives `goggleRimMat.emissiveIntensity`) and the per-frame
switches (spark visible f49-134; dash eyes swap to the happy arches f502-525 via
`head.userData.spark/eyeDash/eyeArch`). `applyGlow` now lerps `goggleMat.color` from WHITE (the
shell's tint lives in its vec4 vertex colours) to cyan with the gate's g; the ring keeps
0.25 + g*2.4.

`check` = **68/68** (out/check-t45-s284b.log; colour 6.5, worst 13.5). The five done-when frames
(f122 f174 f222 f498 f508) were looked at large beside the original on out/t45-sheet.png: hood,
visor, ears, tuft, cups, muzzle and T read alike; f508's arches switch is code-verified (the sheet
crop is too small to see the arches individually - they are the same dark material as the dashes).

### What the look pass corrected (decisions s284 - do not "restore the task's numbers")

- visor shell alpha = 0.12 + 0.18*t over |x|/0.163 (the task's 0.26/0.50 rendered a milky mask);
  tint hues stay #6e5f85 -> #8a839d in a vec4 vertex colour on a MeshBasicMaterial (opacity 1).
- brow shade hue from the MEASURED ratio behind the lens (original #895860 vs cheek #c07e67):
  factors (1-0.62wb, 1-0.67wb, 1-0.15wb), wb = smoothstep(-0.02, 0.08, head-y). The task's
  literal (0.20 0.35 1.06) rendered pink.
- muzzle base albedo #4a2927 (the skin gate's muzzle median #8a473f pins it; #3d282b too dark,
  #5a3a34 rendered #a56051 = too light); the T's factors (0.71/0.62 sets) multiply the sRGB BYTES
  of a 512x384 canvas.
- **the emissiveMap is a SEPARATE white-based canvas carrying the T's picture.** With the dark
  albedo map as emissiveMap, the shade fill (emissive * emissiveMap) multiplied down to ~0 and the
  muzzle's shaded side rendered BLACK (probed: f122 (420,700) = (44,0,0) with the map, (221,212,208)
  without). Keep the two canvases separate.
- straps: +-0.02 high ribbons at opacity 0.22 on a curve (0.155,0.030,0.100)->(0.170,0.028,0.065)
  ->(0.178,0.024,0.020) per side (the task's 0.06-high at 0.45 rendered as grey sails).
- ears: dish + rim torus + hollow r 0.011 at z -0.008 (#2b1012); tuft three capsules per table.

## NEXT SESSION

T46 (the stocking, tasks.md ~line 3300) is the first `[ ]` in file order with deps `[x]` (T15n2
and T18 stay stale `[~]`, do not pick them - decisions s253). Its text: boot outline table, wool
#2e001a noCut fillT 0.014 fillCol #66002e, knit bumps + two cables, cuff 0.76x0.219x0.30 #c6b6bc
with seams, name 0.742 wide #5e0036 unlit / warm-white lit (255,254,237) dark to f216 lit
f217-235 dark from f237, three snowflakes. The cuff albedo pin #c9b0b6 in the gotchas below is
the OLD cuff - T46's text supersedes it (it says the original's cuff is white fleece, not a pink
plate); the stocking's SHAPE is T46's, the cuff luminance/knit fill pair stays load-bearing for
labels/things unless T46's numbers replace them. Verify with the full check + f198 f212 f222 f239
large.

## What is done (history, newest first)

- s284: T45 DONE - head rebuilt, look-corrected, check 68/68, five frames looked at.
- s283: T45 recon only - plan written, no code.
- s282: T50 DONE - boots rebuild, TROUSER_MG, bridgeLegs thick, per-frame switches; 68/68.
- s281: T50 joined regression fixed (neck tube = collar); 68/68.
- s280: T50 half - jacket/furniture/sleeves/trousers/clip plane.
- s279: T50 recon; s278: T49 DONE; s277: spray sources proven; s276: NaN fixed; s275: placement;
  s274: pose data layer; s273: T49 recon.

## Verification state

- Baseline: out/check-t45-s284b.log = 68/68 PASS (s284). Previous baseline out/check-t50-s282-final.log
  was also 68/68 - no line that passed at s282 start fails now.
- Stills on disk (24-48 samples): shots/still/0122 0174 0222 0498 0508 (POST-T45) plus the older
  0009 0031 0039 0040 0049 0078 0084 0180 0264 0309 0426 0459 0487 (PRE-T45, regenerate before use).
- out/t45-sheet.png = the five done-when pairs; out/t45-0122.jpg etc = full-frame pairs.

## Carry-forward gotchas (still apply)

- **T45: HEAD_LIFT is measured at init (target 0.0045) - never hardcode a lift; the neck tube's
  upper ring and flap row add it. The head's local box must stay x ~+-0.197, y middle 0.0045 or
  the whole placement moves. Keep `head.userData.face/goggles/spark/eyeDash/eyeArch` - the gates
  and main.js read them. The visor shell's material is `goggleMat` (applyGlow tints it); the rim
  is `goggleRimMat` (head.userData.goggles, its bbox is the goggles gate); never set a dark map as
  emissiveMap on a filled material.**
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
  labels/things; THE OLD CUFF ALBEDO #c9b0b6 is superseded by T46's #c6b6bc fleece (s284 note) -
  keep the luminance/fill pair unless the render disagrees.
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
- Skin gate SPOTS are offsets from the T anchor in head-box fractions; its medians (32 key frames,
  at most 12 apart) PIN the face/hood/muzzle/T albedos: face #7a514c, hood #2e3362, muzzle base
  #4a2927 (s284), T floor via the sRGB-byte factors. In S02 the hood renders the jacket's tone by
  design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the
  map. They carry thingPart (stay skips them).
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; `fillT: 0` kills the fill. Materials with userData.nofill are
  skipped. shadeFill is IDEMPOTENT. MeshBasicMaterial is NOT filled. `noCut` keeps the full
  albedo; `fillCol` overrides the fill's hue at the same fillT luminance. shadeFill runs at init
  AFTER makeCapybara - set userData before returning from makeCapybara. fillMat EARLY-RETURNS if
  the material already has emissive > 1e-4 (goggle rims/rings keep their own light). A mapped
  material's emissiveMap MULTIPLIES the fill per texel - keep dark pictures out of it (s284).
- T43 stay drift: `stay` reads 1 miss (S16 at 537, cap 2).
- The spray gate: S01 f24/28/30 white band = the DECOR domes' white flanks + plain ground snow,
  fixed by the S01 dome pull-back + SHADE_BLOBS ellipse (spray levers, do not strengthen further);
  S10 f345 = the take-off burst plume, halved, tolerated by sprayMiss 3. Do not reopen.

## The solver - scripts/solve-snow.mjs (runs ~55 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. The field is AT its solution for S12 (s268). Do not
run it again for S12's colour. scripts/solve-head.mjs (T15 head channels) was deliberately NOT
re-run for T49/T45 (decisions s278/s284); only touch it if a head gate goes red on a specific
frame - and for head colour prefer the skin gate's medians over re-solving.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/probe-joined-gate.js = the check's OWN joined probe (run via `node tools/film.mjs eval
  "$(cat out/probe-joined-gate.js)" --t 1.4`); out/probe-joined3/4.js, out/probe-neck.js.
- out/check-t45-s284b.log (68/68 current), out/check-t45-s284.log (67/68, skin), out/check-t50-*.log.
- out/t45-sheet.png (five done-when pairs), out/t45-0122.jpg / t45-0174.jpg / t45-0498.jpg (full pairs),
  out/t45-crop.png (enlarged head).
- out/tallboot-ref.png, out/cap-0459/0487.png; out/t49/full-*.jpg; out/spray-forensics.py + out/refL.json;
  out/probe-spray*.js; out/probe-ray2.js.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300-400, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg (4-digit pad; accepts MANY frames in one call);
  `compare Sxx [--zoom rider]`; `strip Sxx [--n 12]` -> shots/strip/Sxx.jpg; `object gift`;
  `object head` (four yaw views of the head - the fastest way to see head changes);
  `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify; seek = window.__film.seek;
  FPS = 30; rider root = s.children[12], NOT window.__rig.rider for scene indexing).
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
  already drawn). Raycast probes: the first hits are ~0.06 m from the camera (camera-hung helpers)
  - filter `distance > 1`.
- Dynamic `await import('/src/scenery.js')` / `('/src/shots/s15.js').default` / `('/src/pose.js')`
  works in eval.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules/three - out/*.mjs tests and scripts/*.mjs can import src
  modules and three (r187). (Models need `document` - they cannot be built in plain node.)
- Side-by-side composites: PIL paste original (0,0) + still (720,0) into out/*.jpg; a contact sheet
  of five half-size pairs in ONE png reads in a single tool call (out/t45-sheet.png pattern).
- check's colour grid replicated in python (out/s268 cell maps).

## Failed / closed levers (do not retry blind)

- s284: the task's literal visor alpha / brow hue / muzzle albedo / emissiveMap=albedo look was
  rendered and rejected by the gates and the eye - the corrected values above are what passes.
  Do not "restore the task's numbers" without re-running check.
- s283: T45 task pick settled by the file-order rule (T45 first); T15n2/T18 stale [~] not pickable.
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