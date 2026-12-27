# Handoff

## Current state (session 408 end)

**T90 is [x] DONE. headScale .952 is a BUILD-TIME h2.group.scale in makeCapybara (neckBall
center/radius scaled to match, before cHeadNew/vertsNew), the dead `* (h2on ? 1/0.952 : 1)` on the Dh
line in main.js is DELETED, and GLINT.place is tuned to [0.081,0.052,0.184] by per-frame min-norm eval
projection -> the glint core centroids are <=8 px of the original at f34/40/42/48 (measured with
out/t90-glint.py). compare S02 head size x1.00-1.05, place 0.7-1.5% (tol 2.5). Frames outside 32-49
are unchanged by construction (the scale/glint live behind h2on; the deleted Dh factor was 1 outside).
check 69/69 (out/check-t90-head.log). The close-up's LOOK is not yet alike - that is T90b, the next
task.**

T90b (the head close-up's paint + muzzle, refined) is [ ] and is the FIRST task next session. It is
split out of T90 because T90's contract gates are met but the 3x sheets still read a shade off: the
muzzle sits large/right with its T off-centre, the eye dash is washed light grey by the transparent
pane over the near-black eye, the hood is a darker/more saturated indigo than the original's warm
periwinkle, the face shading is flatter, and the far (+x) headphone cup peeks past the right silhouette
as a grey sliver. All five fixes and their order are in the T90b entry in .ai/tasks.md. head2.js
exists and is wired (T90); only its geometry constants (MUZZLE, the T) and paint constants (COLS.hood,
COLS.face, COLS.eye / the pane) and HEADPH.middle[0] need work. Do NOT touch place/size/glint or
anything outside frames 32-49.

## Next session's order (T90b)

1. Read the T90b entry in .ai/tasks.md and the head2.js constants it names (MUZZLE ~line 51, EYE
   ~55, COLS ~85-105, HEADPH ~70, GOG pane/band ~61-68). Open reference/objects close-ups and the
   3x sheets (out/t90-head.py 32 34 40 42 48 49) before changing anything.
2. Fix the biggest fault first (muzzle proportion + centred T), re-render the stills, re-sheet, then
   the eye dash, hood warmth, face shading, far-cup sliver. Probe pixels with PIL at eval-projected
   coordinates before rebuilding a part (the 3x LANCZOS sheets lie about small parts - s407).
3. After each change: `node tools/film.mjs compare S02` (head place <=2.5%, size x0.97-1.05) and
   `python3 out/t90-glint.py 34 40 42 48` (glint must stay <=8 px - it is independent of these edits
   but the muzzle/hood edits move the head box). Re-render the f31/f50/f57/f123/f250 stills to confirm
   they are untouched. Finish with `node tools/film.mjs check` (69/69) into out/check-t90b.log.

## Carry-forward gotchas (still apply)

- **s408: the glint place solve must use the per-frame min-norm deltas averaged over f34/42/48, NOT a
  global 4-frame lstsq - the global system is ill-conditioned and returns a nonsense huge delta.
  out/t90-glint-probe.js projects GLINT.place + 3 axis eps; out/t90-glint.py measures the pure-white
  core centroids (orig f34 (342.7,248.8), f40 (346.2,219.2), f42 (344.4,214.9), f48 (342.5,174.8)).**
- **s408: headScale .952 is on h2.group at BUILD time (before the cHeadNew/vertsNew caches and
  neckBallNew); never re-introduce a Dh factor for it - Dh is a no-op for the head (unifyRider slides
  the head middle along the sight ray and that point is invariant).**
- **s407: the 3x LANCZOS sheets LIE about small parts: the "dark headphone cup" was actually the
  grey disc. Probe pixels with PIL at eval-projected coordinates before rebuilding a part.**
- **s406: head2 paint is a ShaderMaterial - shadefill.js skips it (only isMeshStandard/Physical),
  lamps/fog never touch it. The tool's colour-swap gates exchange mesh.material for a moment and
  restore: never assign a material per picture in applyShot; only visibility flags and userData
  pointers change per frame.**
- **s405: the tool's head-box walk (MEASURE) skips any node with visible=false (groups included);
  capybara.js centreLocal/headVerts are ancestor-aware - keep them so, or the hidden variant leaks
  into the pin and the aim cache.**
- **s405: T90 data lives in generator override tables (T90_POSE/T90_CALM in make-t49-data.mjs,
  T90_HANDS in make-t15m-data.mjs) + one hand row in hemtrack.js; regenerate, never hand-edit
  src/pose.js / src/riderdata.js / the CALM block of headcalm.js.**
- **s404: k(f) separates the knobs - foot keys move the foot line only, tops keys scale heights only.
  Per-shot track/tree overrides live in scripts/gen-background2.mjs; reference/background2.json is
  READ-ONLY. footRef/topMax are recomputed from the overridden tracks by the generator - never
  hand-edit src/background-data2.js.**
- **s404: read original tree heights tip-to-PILLOW-BOTTOM (+~9 px over a leaf-bottom read); at
  f505/f522 the 2027 banner hides the tops in both pictures - judge S15 by visible mass + foot.**
- **s403: the foot clause is FOOT-ONLY (no tops compensation) for S04/S06/S09/S10/S11; the eval rig +
  the s402 O table is the record of the foot, not a grid visual.**
- **s402: laden fringe must emerge BELOW the pad underside (rooted at tier height inside the pad
  body, steep down); a base pillow covers the wood stub. The laden "0.215 wide at its foot" is a
  RADIUS (stubby cap).**
- **s401: footFix is a bump/track typed in scripts/gen-background2.mjs (FOOT_FIX), added in
  background.js updateBackground AND in main.js's trim block; footRef stays the json mean so the
  band stays rigid. NOTE a footFix track is clamped outside its keys - keep 0 keys at the shot edges.**
- **s400: BG2's `*Lin` triples are the unlit linear colours (T88 inversion); never feed the 0-255
  picture colours to a material. The old src/background-data.js (BG) is still imported by
  background.js as the fallback path; S01/S02 keep s0102bg.js.**
- **s400: k(f) for the band stretch MUST include the foot term. The small variant's `lumpW` numbers
  are pillow RADII, not full widths. The laden tree's `light` part is empty - skip empty parts.**
- **s399: the `stay` gate measures HORIZONTAL movement only. fpx in 1280-space = 640/tan(fov/2);
  keys.json `sky` rows are in 640-space; `horizon` is a fraction of picture height. Shot fovs:
  S03-S12,S14 = 36, S13 = 34, S15 = 40 (S02 = 30). The tree/hill band is RIGID and slides with the
  foot edge; do not re-derive footRef/topMax from keys.json rows.**
- **s398: src/sky-corners.js exports SKY_GRID; DO NOT run scripts/solve-sky.mjs. reference/sky.json's
  nine values are the open-sky FIELD, not pixels. The film's colour round inverts in closed form:
  srgb decode; saturation undo (1.05); contrast undo (1.02); ACES quadratic clipping at x = 7.2417;
  /1.1. uR is 0 for S01-S15.**
- **s397: paintedDigit tints with `source-atop`. The digit map is swapped per shot in main.js. The
  cloth is a DoubleSide vertexColors surface; cords carry userData.edgeLine AND plainHide.**
- **s396: compare sheets sample a FIXED SUBSET per shot - an off-sheet Done-when frame needs a
  single-still stack; out/t86-full.py is the full-frame side-by-side, out/t90-head.py the 3x head-crop.**
- **s396: judge per frame by original<->remake parity, never by one absolute picture-box number.**
- **s395: the generators carry override tables (T86_POSE/TYPED_POSE/TYPED_CALM in make-t49,
  T86_HANDS/T86_S10 in make-t15m). Any NEW hand-typed row in src/pose.js / src/riderdata.js must
  also go into the matching override table.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4 s; any hard [N,N]
  window at a shot's first frame must be widened. seek() IS async: await it inside eval.**
- **s393: N/30*30 lands on N or N+4e-14 - any hard [N,N] window needs the +-1e-6 epsilon.**
- **s392: the lilac core must be WIDE (v 0.32-0.68) with w 1.6 op 1.0; NO tail fade on trackTexLilac.**
- **s391/s390: trackLinear returns 1 OUTSIDE its key range. The `pose` gate passes with 3 misses, cap
  6. The `extra` line counts a rendered box >=1% of the screen where keys.json has no box.**
- **s389: thingH measured (gift .7363, snowman 1.2335, bauble .8817, stocking .7852, bell .8432,
  wreath 1.0693, beanie .8377, house .7987); scale = H/thingH is exact.**
- **s386: before bisecting a shader gate, MEASURE its input in JS first (out/t47-sim/sim.mjs).**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the
  `#include <color_fragment>` NAME with the body expanded.**
- **s382: compare's banner2027 box is NOT the visible-mesh projection; trust compare/check.**
- **s381: a pose/occlusion flag read on a compare sheet (0.5 scale) can be false - verify on a
  full-res still or an eval projection.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string in meshphysical;
  a raw texture2D() on an SRGB-tagged CanvasTexture is hardware-decoded.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping with cmp79.py.**
- **s376: clouds.js scratch regions are BASE = [0,3000,6000] per class; cloud point sizes are
  PIXELS; colours go into the linear scene buffer as-is.**
- **s375: the GLSL in src/scene.js (and clouds.js, furrows.js, bell.js, sky.js, head2.js) AND any
  .mjs generator lives inside JS strings/templates - a backtick anywhere in a shader or comment
  terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST - run it as the LAST step of any snow-skin/oval change.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; traverse probes must filter .visible
  along the parent chain and skip Sprites; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; `compare` and `still` take f-PREFIXED
  frames; still writes shots/still/NNNN.jpg. Reference frames are reference/frames/NNN.jpg with THREE
  digits (057.jpg), stills have four.**
- **s365: `alike` cap is 2 misses (wreath 10.3 + beanie 7.4 spend them).**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be cropped
  FULL RES before judging.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; noCut keeps the full albedo; materials that already have emissive are
  SKIPPED; MeshBasicMaterial is never touched; a mapped material's fill colour is frozen at init.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is a
  miss (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox.**
- **The `trees` gate: dark fir green above the snow per shot must be >= half the original's; the
  `forest` gate: 40 px cells, fir-green agreement >= 0.7, <= 3 shots may miss.**
- **The `skyline` gate compares keys.json `sky` columns per key frame (mean <= 7% of picture height
  per shot, <= 1 shot may miss) - passes with the S14 re-type (all 14 shots).**

## Still open

- **T90b** (next, [ ]): the head close-up look - muzzle proportion + centred T, eye dash tone under
  the pane, hood warmth, face shading, far-headphone sliver. See the T90b entry in .ai/tasks.md.
- **T91, T92** after it, then **T22**.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained.

## Residuals accepted, not tasks

- s408: the remake glint core is smaller than the original's (pure-white pixel count 37-54 vs 64-95;
  the pane/bloom wash) though its centroid is within 8 px; head size x1.05 at f32 (within the place
  gate); the far-cup sliver and the look gaps are T90b, not residuals.
- s407: head2.js was written blind; the pane fan / lining sliver / cup rotation were its first-render
  faults and are fixed; anything left in head2's LOOK is T90b's to verify.
- s404: f484 cluster x-offset (~60-80 px left), dome placement vs the original's mid-band trees, the
  missing right-edge foreground snow tree, spikier pillows than the original's; f466 middle trees read
  ~20-30% tall on a leaf-bottom read but match at f470/f483; S14 tops ramp 481->484 verified at f483.
- s403: f459 foot left at the json foot (~+6 on a grid read, within 12, never cleanly measured).
- s402: the laden middle-tier olive line is fainter than the original's green slab shadows at 4x; the
  dome-vs-SNOW edge is softer than the original's blurred edge (DoF).
- s401: the four footFix bumps are +-4-frame bumps.
- s400 (T89): backdrop 17 -> 18 misses and forest weakest 0.88 -> 0.80 (both within limits).
- s398 (T88): cloud puffs in a few places where the original has clear sky.
- s397 (T87): the rider reads a shade bigger/closer/more upright at 497/498/519; the lit-digit glow at
  524/525 a touch wider than the original's tight halo.
- s396: tree rows read bigger/closer at 123 129 189 200 250 252 268 494-496; S14 far dressing at
  467/469 and S07 189/200 far slivers; S15 494/495 the receding carve rut weaker; S09 268 right arm;
  S07 200 crouch; S15 503/509 digits a shade wider/brighter; the f522 mid-ground balls read bigger and
  glossier than the original's.
- s395/s394/s393/s392: S14 far dressing at 472/480/482/485; the f464-467 lines a shade wider/soft;
  fit residuals up to 7 px at non-probe targets; left-edge task points off by design; the S07 stocking
  hidden before 186; the pose gate's 3 misses.
- Earlier families (s380-s365) as in the previous handoffs: beanie alike 7.4, bauble cap, snowman box,
  boot medians, S07 keys dots, S09 far banner, S16 f540 doubled picture, house roof tiles, etc.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, the door steps and the ring bank are all
white-on-white; the original's foot there is a terrain drift our flat ground does not reproduce.
Raising the skirt was tried and REVERTED. The small white bumps at the wall EDGES at f454/f455 are the
side chain's receding far end; do not "fix" them by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t90-head.py** - the 3x head-crop side-by-side (x 40-400, y 60-420): `python3 out/t90-head.py
  34 40 ...` -> out/t90-headNNN.png (left original, right remake). out/t90-ref-032/039/049.png: the
  original head crops at 2x.
- **out/t90-glint.py** - the glint core-centroid measurement (orig vs remake, f34/40/42/48).
  **out/t90-glint-probe.js** - the eval probe projecting GLINT.place + 3 axis eps (feed to
  `node tools/film.mjs eval "$(cat out/t90-glint-probe.js)" --t T`).
- **out/t90-head.json / out/t90-colours.json / out/t90-scene2.json**: the start.json parts dumped for
  transcription (s406). out/t90-pose-row.txt / out/t90-hands-row.txt: the formatted S02 rows.
- **out/check-t90-base.log / -wire.log / -head.log**: the 69/69 record runs (base, after wiring, after
  the .952 scale + glint tune).
- **out/t93/probe.mjs**: per-tree bg instance projection; **out/t89-s401/**: sweep.mjs (foot mean),
  feet3.mjs, stack.py, grid.py (CONFOUNDED at the foot), probe-top.mjs; **out/t89/**: s10-band.png,
  tree-compare.png, f484 crops. **scripts/sky-delta.py** - T88 rig. **out/t86-full.py** - full-frame
  side-by-side.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (window.__dbg has { decorCache, bgCache,
  scene, camera, THREE, film, renderer, uTrim, uTrimCol }; window.__fx the effects handle). seek() is
  ASYNC; await it. __film.objects has head/body/board/bootL/bootR + the 10 things; the rider root is
  head.parent.parent. An eval script passed as `"$(cat file)"` must avoid backticks and bare `$`
  (bash); the tool wraps it as `(async () => (expr))()`.
- `still fN --samples N` (check uses 4), `compare Sxx`, `object <name>`, `check` ~2 min, timeout 300,
  write out/check-*.log. Reference crops: reference/frames/NNN.jpg.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames NOT in git.