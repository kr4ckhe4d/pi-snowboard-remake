# Handoff

## Current state (session 397 end)

**T87 is [x] DONE.** All seven of its items landed and the check is 69/69 (out/check-t87-a.log after
the cloth, out/check-t87-b.log after the cloud/balls/tables). The next tasks are **T88** (first `[ ]`),
then **T89**, then **T22** last.

T87 made the 2027 gate read as a CLOTH round two posts (bendable 160x16 displaced surface with
post bulge, crease, slanting folds and curled ends, painted brightness as vertex colours), replaced
the gold lines with two sewn gold CORDS and the eight studs with four rivets, made the S15 digits
FLAT PAINTED (white + an offset gradient pass, tinted #cda584) lighting from f508 with only a NARROW
glow (the wide yellow haze is gone), thickened the S15 posts 1.12x, made the S15 balls 1.16x polished
brass at |x| .845 y 1.645 over small crimson feet, applied the task's place/scale table and lens
.007, replaced the S15 sky cloud with a small four-ellipse pinkish cotton cloud at the upper left
from f496, and made the far balls glossy crimson domes (cream band + gold cap) with the task's extra
table rows.

## Done this session (s397), with the proof

1. **Baseline check** 69/69 (out/check-t87-base.log) before any change.
2. **Cloth** (src/models/banner.js makeClothGeo/clothZ/clothShade): single displaced DoubleSide
   surface, vertex colours; bbox stays 1.81 x 0.42 so place/size/alike/extra untouched (check a).
3. **Cords + rivets** replace lines/studs; cords carry plainHide (map) and are shown in every shot.
4. **Digits** paintedDigit() (source-atop tint, NOT multiply - it floods the transparent bg); main.js
   swaps the map for s15 and back to the bevel tex elsewhere; applyGlow drives banner2027 emissive at
   0.35*g and halo at 0.04*g (narrow). Lit handed to the label as linear (1.5,1.17,.47).
5. **Posts/balls/feet S15** in main.js via userData.ball/foot (makeBannerPosts is shared).
6. **place/scale table + lens .007** in src/shots/s15.js (scale spans 488-525; trackLinear returns 1
   outside its range).
7. **Cloud** (src/sky.js): four wavy ellipses about a fixed world direction (-0.170,0.290,-0.942);
   s15 cloud4 = 1 from f496. **Far balls** (src/scenery.js makeSceneryBall) domes at natural width 1
   (proportions /0.70), glossy #4c0526, cream band #b39a70, gold cap; table rows for f524/f522.
8. **Done-when sheets** built (out/t86-fullNNN.png) for f497 498 500 505 507 508 512 519 523 525;
   LOOKED at 497 498 505 508 519 524 525 plus S01 f010 (the 2026 gate is not worse) - the gate reads
   as cloth, no wide haze, far balls glossy, cloud at upper left.

## Next session's order

1. **T88** - nine-colour-per-frame sky (reference/sky.json -> src/sky-corners.js generator); blend
   cube roots, solve the round trip numerically, keep clouds/sun/flakes on top. Done-when: a small
   script compares picture vs original at open-sky points at the 16 listed frames, mean <= 4, none
   > 7; look at f40 57 80 105 150 222 285 372 459; check passes.
2. Then **T89** (hills as domes/balls, shaded, far snow edge, tree feet, laden trees; reference/
   background2.json -> src/background-data.js), then **T22** final review (goal_complete).

### What still differs at the T87 frames (for the record)

- The rider reads a shade BIGGER/CLOSER and more upright than the original at 497/498/519 (the
  T86/pose family, not T87); do not re-open it here.
- The lit digits' glow at 524/525 is still a touch WIDER/stronger than the original's tight halo;
  it is much narrower than before. Could push applyGlow's banner2027 emissive below 0.35 if wanted.
- The cloud is a little more separated/blobby than the original's soft single puff; the far balls sit
  a shade high at the tree line (scenery-placement family).

## Carry-forward gotchas (still apply)

- **s397: paintedDigit tints with `source-atop`, NOT `multiply` - multiply fills the transparent
  background and turns the whole digit plane into a solid board.** The digit map is swapped per shot
  in main.js (s15 -> userData.paint, else userData.bevel); keep both textures on the mesh.
- **s397: the cloth is a DoubleSide vertexColors surface; its curl bends BACKWARD in z so the x
  extent (and the measured box) stays 1.81.** Do not make the curl pull x inward.
- **s397: the cords carry userData.edgeLine AND plainHide; do NOT re-add an edgeLine hide-for-s15** -
  the cords are the s15 lines and must show.
- **s397: makeBannerPosts is shared by every gate; the S15 post-thickness / brass ball / crimson foot
  live in main.js (userData.ball / userData.foot), not in the model.**
- **s397: far balls are natural width 1 (SCENERY_W.ball); the dome's .70 x .625 proportions are scaled
  by 1/.70 at build so the px table still maps.**
- **s396: compare sheets sample a FIXED SUBSET per shot - S15-1..3 = 488/492/498/501/504/507/510/513/
  516/522/525. A Done-when frame off-sheet needs a single-still stack; out/t86-full.py is the
  full-frame side-by-side judging tool.**
- **s396: judge per frame by original<->remake parity, never by one absolute picture-box number.**
- **s395: the generators carry override tables (T86_POSE/TYPED_POSE/TYPED_CALM in make-t49,
  T86_HANDS/T86_S10 in make-t15m). Any NEW hand-typed row in src/pose.js / src/riderdata.js must also
  go into the matching override table or a re-run wipes it.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4 s; any hard [N,N] window
  at a shot's first frame must be widened. seek() IS async: await it inside eval.**
- **s393: N/30*30 lands on N or N+4e-14 - any hard [N,N] window needs the +-1e-6 epsilon (effects.js).**
- **s392: the lilac core must be WIDE (v 0.32-0.68) with w 1.6 op 1.0; NO tail fade on trackTexLilac.**
- **s391/s390: trackLinear returns 1 OUTSIDE its key range - every scale track must span the whole
  shot. The `pose` gate passes with 3 misses (S05 126/134, S15 513), cap 6 - do not chase them. The
  `extra` line counts a rendered box >=1% of the screen where keys.json has no box.**
- **s389: thingH measured (gift .7363, snowman 1.2335, bauble .8817, stocking .7852, bell .8432,
  wreath 1.0693, beanie .8377, house .7987); scale = H/thingH is exact.**
- **s388: judge a foot/skirt look with MEASURED heights; out/t72/crop2.py (4x) and stacked sheets are
  the judging tools. Attribute a blob with a temporary CODE gate + raycast before resizing.**
- **s386: before bisecting a shader gate, MEASURE its input in JS first (out/t47-sim/sim.mjs).**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the `#include
  <color_fragment>` NAME with the body expanded; two identical-parameter materials share one program.**
- **s382: compare's banner2027 box is NOT the visible-mesh projection; trust compare/check for the
  gate, use the probe only for RELATIVE deltas.**
- **s381: a pose/occlusion flag read on a compare sheet (0.625 scale) can be false - verify on a
  full-res still or an eval projection.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string in meshphysical; a
  raw texture2D() on an SRGB-tagged CanvasTexture is hardware-decoded.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping with cmp79.py.**
- **s376: clouds.js scratch regions are BASE = [0,3000,6000] per class in ONE set of Float32Arrays;
  cloud point sizes are PIXELS; colours go into the linear scene buffer as-is.**
- **s375: the GLSL in src/scene.js (and clouds.js, furrows.js, bell.js, sky.js) lives inside JS
  strings - a backtick anywhere in a shader comment terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST - run it as the LAST step of any snow-skin/oval change.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; any traverse probe must filter .visible
  along the parent chain and skip Sprites. The gates swap rider materials for single ink ones mid-seek
  - a code reading a rider mesh's material must tolerate a non-array; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; place/size boxes clamp v.y at 0 for the
  eight close things. `compare` and `still` take f-PREFIXED frames; still writes shots/still/NNNN.jpg.**
- **s365: `alike` cap is 2 misses (wreath 10.3 + beanie 7.4 spend them) - run check before believing a
  look win.**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be cropped
  FULL RES before judging. Vector3.applyMatrix4 DIVIDES by w - go world -> matrixWorldInverse ->
  projectionMatrix for NDC.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; noCut keeps the full albedo; materials that already have emissive are
  SKIPPED; a mapped material's fill colour is frozen at init from the first map.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is a
  miss (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox; the labels gate projects the label mesh's
  vertices and measures bright pixels INSIDE that projected box against the keys label box.**

## Still open

- **T88** (next), **T89**, **T22**: all NOT started.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, the door steps and the ring bank are all
white-on-white; the original's foot there is a terrain drift our flat ground does not reproduce.
Raising the skirt was tried and REVERTED. The small white bumps at the wall EDGES at f454/f455 are
the side chain's receding far end; do not "fix" them by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t86-full.py** - full-frame side-by-side: `python3 out/t86-full.py 497 508 ...` ->
  out/t86-fullNNN.png (original left, remake right). The tool for "stands where the original has
  him" on frames no compare sheet samples. RE-RENDER THE STILLS FIRST (s377).
- **out/t86-dips.py**, **out/t86-line.py**, **out/t86-where.py**, **out/t86-fit4.mjs**,
  **out/t86-sbs.py**, **out/t86-proj.mjs**, **out/t84-sits.js**, **out/t84-ray.js**,
  **out/t72/crop2.py**, **out/t79/cmp79.py**, **out/t47-sim/sim.mjs** - as in earlier handoffs.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (t is SECONDS at FPS=30; window.__dbg after
  main.js ~2487; window.__fx the effects handle). seek() is ASYNC - await it inside eval.
- `still fN --samples N` (check uses 4), `compare Sxx`, `object <name>`, `check` ~2 min timeout 300,
  write out/check-*.log. Reference crops: reference/frames/NNN.jpg.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

- s397 (T87): the rider reads a shade bigger/closer/more upright at 497/498/519 (pose family); the
  lit-digit glow at 524/525 a touch wider than the original's tight halo; the cloud a little more
  blobby than the original's soft puff; the far balls a shade high at the tree line.
- s396: tree rows read bigger/closer at 123 129 189 200 250 252 268 467 469 484 494-496 (T06/T89
  family); S14 far dressing at 467/469/484 and S07 189/200 far slivers; S15 494/495 the receding
  carve rut weaker; S09 268 right arm; S07 200 crouch; S15 503/509 digits a shade wider/brighter.
- s395/s394/s393/s392: S14 far dressing at 472/480/482/485; the f464-467 lines a shade wider/softler;
  fit residuals up to 7 px at non-probe targets; left-edge task points off by design; the S07 stocking
  hidden before 186; the pose gate's 3 misses.
- Earlier families (s380-s365) as in the previous handoff: beanie alike 7.4, bauble cap, snowman box,
  boot medians, S07 keys dots, S09 far banner, S16 f540 doubled picture, house roof tiles, etc.