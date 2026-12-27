# Handoff

## Current state (session 383 end)

**T47 is [~] PARTIAL - diagnosis only, no src change.** src/main.js is byte-identical to the s382
baseline (git clean at commit df16274); the baseline `check` is 69/69 exit 0 (out/check-t47-base.log).
What the session did: ran the whole attribution chain for the S12 house-foot ring as temporary
CODE edits + `still f444 --samples 48`, then reverted everything:

1. The s263 symptom named in T47 (flat grey-blue plate at (360,696) vs snow (188,181,193)) is
   **GONE**: at f444 that pixel (and (350,696)) renders identically with the ring hidden
   (`--query noring=1`) and is grey-blue in reference/frames/444.jpg too - it is the ground's own
   shadow band, not the ring. T42's wall-footprint re-cut of the house ring (rx .28 rz .24) removed
   the old slab.
2. What REMAINS (the real Done-when work): from S12's high camera the ring's top band reads as a
   flat grey-blue seam with discrete white cotton blobs at the house foot, where the original shows
   a continuous soft white snow skirt. Sheet out/t47-tri444.png = ring | noring | reference at 7x
   of (228,645)-(385,725). House ring = the vertexColors mesh with 873 verts, ring6 in out/t47-probe.js,
   screen box (238,666)-(360,709) at f444.
3. Attribution at f444 (260,702) - ring surface world (-1.837,-20.380,0.014), ground behind it
   (-1.837,-20.388,0.010) (out/t47-ray.js): ring grey (144,142,166), noring ground bright
   (202,186,197), reference (140,128,152). The grey SURVIVES: white vertex colours, flat-up normals,
   ringMat.map/normalMap = null, receiveShadow = false; it LIFTS a little (144->156) when the
   contact spot `ct` is killed on the ring only. With a PLAIN MeshStandardMaterial (onBeforeCompile
   = noop) the ring renders BRIGHT (206-226). So a block of the SHARED ground onBeforeCompile
   darkens the ring but not the ground at the same pixel, and no static reading of scene.js explains
   it (every block reads vWPos / vClip / shared uniform handles). The bisect is NOT finished: next
   step below.
4. The map-null change (ring's local-frame uv samples one 7x7 corner texel of the 256 normal map,
   repeat 70 - a real latent quirk) was PROVEN not the cause and was REVERTED; maps stay on.

**Open after T47: T83 (mauve rectangle f455-463), T22 (final review).** T83 is an independent bug
hunt; T22 closes the project (README, credits, render --samples 48 --side, all acceptance checks,
goal_complete).

## T47 next step (the bisect, exact strings)

Wrapper pattern (trackBand at src/main.js ~898 is the precedent): right after
`ringMat.vertexColors = true;` (main.js ~746) put

    const gOBC2 = ground.material.onBeforeCompile;
    ringMat.onBeforeCompile = sh => {
      gOBC2(sh);
      sh.fragmentShader = sh.fragmentShader.replace(KILL_A, "").replace(KILL_B, "");
    };

and `still f444 --samples 48`, sampling y702 x260-340 step 20 (bright ~200+ = killed block owns
the grey). Kill strings, all in src/scene.js inside the ground fragment:

- grain:  `diffuseColor.rgb *= 1.0 + g;`
- skin:   `diffuseColor.rgb *= e > 0.0 ? 1.0 + e * vec3(1.0, 1.0, 0.93) : 1.0 + e * vec3(1.06, 1.0, 0.84);`
- lumps:  `diffuseColor.rgb *= e > 0.0 ? 1.0 + e * vec3(0.45, 0.45, 0.42) : 1.0 + e * vec3(1.05, 1.02, 0.86);`
- forest: `diffuseColor.rgb *= mix(vec3(1.0), vec3(0.32, 0.42, 0.58), fk * uForestOn);`
- powder: `diffuseColor.rgb *= mix(vec3(1.0), vec3(0.36, 0.43, 0.62), pk);`
- field:  `diffuseColor.rgb *= mix(vec3(1.0), exp(logs), uFieldAmt);`
- ovals:  `if (sh > 0.0) diffuseColor.rgb *= mix(vec3(1.0), uShadeCol, sh);`
- contact (done, partial lift 144->156): `ct = max(ct, 0.6 * exp(-dd / (0.45 * th.z)));`
- glints live in the `#include <opaque_fragment>` replacement (screen space) - kill those too if
  kill-all still leaves grey.

Plan: kill ALL of them on the ring at once -> expect bright -> then halve the list (3-4 renders) to
the owner. THEN the fix itself: the ring's top face must read as a soft white skirt from high
cameras (and keep its thin dark contact line from low ones). Options to weigh: a ring-only uniform
that lifts the ring's albedo where the owning block's strength is high; a view-dependent fade of the
ring's vertex colour in a ring-only wrapper (fade vColor toward 1 when dot(view,normal) is high, so
low cameras keep the contact line); or geometry (flatter/whiter band). Whatever lands must not move
sits/touch/alike: touch for things only flags TOO-WIDE dark (tcWide), so a brighter skirt is safe
there; the ring is outside every measured group. Verify with stills f435/f444/f454 + `compare S12`
(look at the sheets), then a FULL check (69 lines; nothing that passes may fail). Revert every debug
edit before the check; `git status` must show only out/ + .ai/.

## Still open

- **T47**: see above - bisect + fix the grey seam / cotton blobs at the house foot from S12's high
  camera; Done when: `compare S12` and stills f435/f444/f454 show a white snow skirt at the house
  foot like the original's, and `check` still passes all 69 lines.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING
  (present with furrows.js stashed and with sun shadows off; not the furrow strip); find the
  caster (contact/lips quad, T78 shade oval edge, board-shade end cap, shadow-casting mesh near
  the tail) and remove it without moving sits/touch/alike.
- **T22**: final review - README.md, credits, `render --samples 48 --side` from the last commit,
  every acceptance check of project.md, all shots and models looked at once more, then goal_complete.

## Carry-forward gotchas (still apply)

- **s383: `--query noring=1` hides EVERY lips group (applyShot reads location.search) - the clean
  way to attribute ring pixels without code edits; used for all ring-vs-ground diffs.**
- **s383: the ring's uv is the thing's LOCAL frame (pos/800, +-0.03 at the foot), so every ring
  samples one 7x7 corner texel of the 256 normal map (repeat 70): a real latent quirk, PROVEN not
  the cause of the S12 grey (maps off changed nothing); maps stay on.**
- **s383: patching src with python/sed replacements once left a dangling tail (`}; plain material`)
  -> SyntaxError before any render ("The page has errors and never set window.__film.ready"); after
  every debug edit, read the patched region back.**
- **s383: the ring's grey from high cameras survives white vertex colours, flat-up normals, no maps
  and receiveShadow=false, but a PLAIN material (onBeforeCompile noop) renders bright: a shared
  ground-OBC block owns it; bisect with a ring-only wrapper, strings above.**
- **s382: compare's banner2027 box is NOT the whole visible-mesh projection of objects.banner2027
  (out/probe531.js with step 5 read centre 322 at f531 where compare said x-3 of 360): trust
  compare/check for the gate, use the probe only for RELATIVE deltas (two probes, Jacobian).**
- **s381: a pose/occlusion flag read on a compare sheet (0.625 scale) can be false - verify on a
  full-res still or an eval projection (the S13/S14 "arms horizontal" flag died that way: mittens
  within 7 px of keys).**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string
  `vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;` in meshphysical;
  varyings go in at `#include <common>` and `#include <fog_vertex>`; a raw texture2D() on an
  SRGB-tagged CanvasTexture is hardware-decoded (WebGL2), so linear values come out.**
- **s380: bell boxes are measured with the eval projection snippet (traverse visible meshes,
  project every 7th vertex, px = (ndc*.5+.5)*720/1280); `compare` only prints a % - keep the
  snippet in out/ notes when re-fitting.**
- **s380: the task's typed bell numbers (width 1.06, leaf feet .800/lean .86) break the 12 px
  box budget; the measured box wins, deviations are commented in bell.js and in decisions.md.**
- **s379: the remake's clouds read sparser/patchier than the original's dense plumes at f150
  f246 f291 f294 f332 (as at f285/f328) - the spray gate's budget owns it; do not raise cloud
  gains without re-running check. The spray gate counts 20 px cells below horizon+45 where the
  remake is > 4 L brighter than the original (outside the thing boxes); S15 authored powder owns
  frames 512/514 (2 of the 3 allowed over-budget frames).**
- **s379: attribute a suspicious blob with a temporary CODE edit + `still` (e.g. group.visible =
  false), never an in-page toggle; revert and re-render the still afterwards.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187 (a
  console.error otherwise - zero errors is a hard rule); with the fragment's alpha 1 the
  premultiplied factor pair (DST_COLOR, ONE_MINUS_SRC_ALPHA) gives exactly dst * src.**
- **s378: a strip's 73 samples sit ~4 px apart on the long windows; any per-sample noise of a
  period under ~8 px aliases into a sawtooth on a shader edge - low-pass it (1-2-1 pass) or
  stretch it.**
- **s378: eval's canvas drawImage reads a STALE buffer within one task; to bisect "what draws
  this pixel", use a temporary CODE edit plus `still`, or stash/unstash - never in-page toggles.**
- **s378: the f458 rectangle (45-85, 762-777) is pre-existing geometry (T83); do not blame the
  furrows for it and do not "fix" it inside furrows.js.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping with cmp79.py -
  stale stills made healthy clouds look absent for a whole sub-session.**
- **s376: clouds.js scratch regions are BASE = [0, 3000, 6000] per class in ONE set of
  Float32Arrays; never index the scratch by a per-class counter again.**
- **s376: the cloud point sizes are PIXELS and the colours go into the linear scene buffer as-is
  (hex via THREE.Color = sRGB->linear, then x1.3 for the hex lights); compose() applies exposure
  + ACES + sRGB afterwards. No lighting, no fog on the cloud material.**
- **s376: a puff's ray ALWAYS stops at its snow hit (y .015) when the ray runs down into the
  snow - do not re-add a `tg < dist` condition.**
- **s375: the GLSL in src/scene.js (and clouds.js, furrows.js, bell.js onBeforeCompile strings)
  lives inside JS strings - a backtick anywhere in a shader comment terminates the template and
  the page dies with a SyntaxError before any render.**
- **s375: the board-shade line fade in src/scene.js uLineOn uses the TRUE distance `best` to the
  nearest of the 16 points (not the perpendicular bestD); do not revert - that is the string
  fault.**
- **s374: scripts/solve-snow.mjs is FAST (~61 s) - run it in the foreground as the LAST step of
  any snow-skin/oval change.**
- **s373: T78 ovals are written at the END of applyShot and ONLY for shots in T78_OVALS.**
- **s372: roundedBox(w,h,d,r,bev) = ExtrudeGeometry whose bevel grows the shape plane: solid is
  (w+2bev, h+2bev, d).**
- **s372: the S15 keys cloth dots sample our wide silver strap torus - per-shot S15 keys-dot
  medians are meaningless; use blue-filter region medians.**
- **s366: objects.beanie (and every thing group) carries a HIDDEN map-model subtree with
  MeshBasicMaterial meshes at absurd coordinates - any traverse probe must filter .visible along
  the parent chain and skip Sprites.**
- **withLabel(group, mesh) RE-PARENTS the mesh into group - pass the group that must keep it.**
- **s360: the map-things child reset re-shows every direct child of every object from its init
  visibility; any new near/far variant pair must set userData.nearFar on both.**
- **s359: TURNED's normals include the rib gradient; a rib function must be defined at th - eps
  and per-rib indices wrap modulo n twice, or NaN normals -> black bloom tiles.**
- **s358: the snowman's world scale is internal (PART 1.08); BASE_SCALE is EMPTY. thingH uses
  Box3.setFromObject which IGNORES .visible. Sink drop = (k-1)*thingH*s.**
- **s356: probes of F.objects[name] MUST filter .visible (walk the parent chain) AND skip Sprites.**
- **s355: SINK_SHARE.bauble .075, snowman .085, bell .03, stocking .045, wreath .09; the sink
  block at the end of applyShot enlarges by 1/(1-share) about the base and lowers by
  (k-1)*thingH*s.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30.**
- **s352: trouser cut is a BODY-SPACE shader discard; updateTrouserCut runs after the rider is placed.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius. paint() applies bg() itself.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; noCut keeps the full albedo; materials that already have emissive
  are SKIPPED entirely. A mapped material's fill colour is frozen at init from the first map.
  clone() may NOT carry userData (moundMat sets nofill explicitly at main.js ~981); ringMat has
  no nofill tag - if a fill ever matters for it, that is where to look.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame
  is a miss (cap 2).**
- **withLabel halo is sized from the mesh boundingBox; the labels gate projects userData.label
  mesh's vertices and measures bright pixels INSIDE that projected box against the keys label box.**
- **Bisect trick that works (s362): Object.defineProperty(obj, "visible", {get:()=>false,
  set:()=>{}}) survives applyShot's per-frame visibility resets; re-seek inside the same eval.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; place/size boxes clamp v.y at 0 for
  the eight close things (NOT the wreath). calibrate px/m before converting a px box error to
  model units.**
- **s363: `compare` and `still` take f-PREFIXED frames; `still` writes shots/still/NNNN.jpg. The
  compare sheet file is moments-<zoom>-1.jpg and OVERWRITTEN by the next compare.**
- **s364: ExtrudeGeometry bevelSize grows the slab OUTWARD. The wreath's `sits` lower bound is
  -0.5%. keys `lit` for the wreath is [323,339] - the name glows at 327 ON PURPOSE.**
- **s365: a canvas picture's canvas axes map to a BoxGeometry face as u->local x, v->local z.
  `alike` cap is 2 misses and wreath 10.3 + beanie 7.4 spend them - run check before believing
  a look win.**
- **s365: the touch gate's boardShade must not be lab-red itself or it moves the measured edge.**
- **s367: `Vector3.applyMatrix4` DIVIDES by w - go world -> matrixWorldInverse -> projectionMatrix
  for NDC. applyShot REWRITES contact.boardLine every seek - judge by stills, not canvas copies.**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be
  cropped FULL RES (out/t79/cmp79.py, or NEAREST 6x) before judging.**
- **s366: the gates swap rider materials for single ink ones mid-seek - any code reading a rider
  mesh's material must tolerate a non-array. The board mesh is a Material ARRAY [paint, wall].**
- **s375: `node tools/film.mjs eval "<js>"` wraps words[0] in `(async () => (EXPR))()` - words[0]
  must be ONE expression; write statements as `(() => { ...; return x; })()`. THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>; window.__rig.rider;
  window.__contact; window.__clouds; window.__furrows. NOTE: THREE.Vector3.project takes the
  CAMERA, not its projectionMatrix (passing the matrix dies with "reading 'elements'").**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t47-probe.js** - projects every ring mesh (vertexColors && 873 verts) to screen at any t;
  house ring = ring6 (world (-1.58,0,-20.67), screen box (238,666)-(360,709) at f444).
- **out/t47-ray.js** - raycasts given pixels, returns the first hits' world xz/y and material tag
  ('vc' = ring, 'plain' = ground): the ring-vs-ground world coords behind one pixel.
- **out/t47-tri444.png** - ring | noring | reference at 7x of (228,645)-(385,725), f444.
- **out/t47-444-{ring,noring,white,flatn,fixed}.png** - the attribution renders (coloured, ring
  hidden, white vertex colours, flat-up normals, maps off).
- **out/probe531.js** - the s382 banner/control pixel-box probe (one expression, JSON out);
  copy it for any per-object box at any t with `--t N/30`.
- **out/t79/cmp79.py** - 3x NEAREST crop-compare: `python3 out/t79/cmp79.py <frame> <x> <y> <w> <h>`
  writes out/t79/c79-<frame>.png (original left / remake right). ONE file per frame. RE-RENDER
  THE STILL FIRST.
- **out/t79/lab.py** - Lab L/A/B of boxes in reference vs still. **out/t79/white.py** - spray-gate
  replica. **out/t78/cropsnow.py** - snow crops. **out/t77/band.py, gate.py, gate16.py, prof16.py** -
  board shade. **out/t74/measure.py** - cloth gate replay. **out/t21-*.png** - s381 side-by-sides
  and the s382 stacked compare crops (cmp531-cloth, cmp426-fixB, cmp444-fixB, cmp454-fixB).
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (t is SECONDS at FPS=30; the js must be
  ONE word - `(() => { ... })()`); remember the stale-buffer trap for pixel reads (s378).
- `still fN --samples N [--query noring=1]` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` /
  `compare fN fM --boxes`; `object <name>`; `check` authoritative ~2 min, timeout 400, write
  out/check-*.log. Reference crops: reference/frames/NNN.jpg (THREE digits).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

- s383: none new (no src change); the T47 grey seam and cotton blobs are the open task, not a residual.
- s382: S16 f531 right post + gold ball peek at the frame edge (worst cell 22.2 at x680 y760)
  where the original's posts sit just outside; S14 tree band at the top 476-481 (fix C accept);
  the S12/S13 house cream walls + white lattice roof (T82); S12 merged tree-shade region;
  map things ~15% small/high on the S16 climb leg.
- s381: S14 bauble text side at 483; S14 tree row denser than the original's at 464-471;
  S15 f525 digits-zone colour 7.8; S16 f528 things ~15% small/high and one wide groove vs two
  ruts; S17 left tree column sparser at 560 and names a shade brighter.
- s380: bell gold one step lighter/more saturated yellow than the original's deeper copper-gold,
  with soft (not crisp) reflection bands; bow loops a shade angular; tails narrower than the
  original's; name text proportionally larger; f291's name unlit where the original's is lit
  (pre-existing lit window); no embossed little-bell row (task removed it); the red streak on the
  right is the intended env-patch reflection.
- s380: stocking cuff whiter/stucco-coarser than the original's soft pink fleece, hard grey right
  side; f189 framing residual (pre-existing, gates PASS).
- s380: wreath band end tabs blockier than the original's notched flags, band a shade higher/wider;
  f327 lit halo stronger (pre-existing T14b); needles feathery-darker (pre-existing).
- s380: far bell one step lighter, knob lacks the dark copper core, rim copper a touch orange.
- s379: clouds sparser/patchier than the original at f150 f246 f291 f294 f332 (spray gate budget);
  the f110 dark smudge is a cloud shade puff; f338 furrow band tighter, f357 top smoother.
- s378: furrow bands a touch bumpier/grainier at 3x on f172 f348 (DoF look call); the f458 hard
  mauve rectangle is T83.
- s377: f285/f328 clouds weaker (budget); the two hard white dots at f66 are snow.js flakes.
- Beanie alike 7.4 (ribs), bauble f163 cap a shade smaller/narrower, snowman box ~5% narrow,
  thingH contamination ~1 px, boot per-shot medians S06/S12 off AND S10/S15 blue-side 15-19 Lab
  low in G, S07 keys dots absent, S07 186 stocking sweep, S09 far banner ~65 px low, S10 354
  raised arm, S11 361/366 sky top, S15 band/plume, f540 post-tip, f354 rust hem, remake trees
  denser in S04, bell/wreath things clusters, S13 stocking-over-far-wreath visual overlap, bell
  head palmette ornament missing, bell band wings flat at 180 deg, wreath alike 10.1, wreath
  needle granularity and top bow loops slightly angular, far bell per s380 above, S16 f540
  y+13..+19 on house/bell/wreath (f540 is a doubled picture - compare f539/f541), house roof
  tiles a touch coarser than the original's feathery scallops.
- s374: at f330 f375 f378 the close snow mottle reads a touch more directional (accepted skin
  residual, inside the snow gate x1.32).
- s366: board deck prints sparser than the original's flower clusters at f374; s367: board side
  wall pinker; s368: f77 shade mid zone bluer/pinker; s370: contact band a step paler/pinker on
  some frames; s369: touch residuals inside budget (f444 f450 tcDark; 6 tcMat; 13 tcBad; wreath
  455 tcWide); s371: beanie cap ~54 px at f372 vs 45-49.