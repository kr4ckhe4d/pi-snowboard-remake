# Handoff

## Current state (session 385 end)

**T47 is [~] PARTIAL. The s384 ring wrapper was INERT and is now half-rebuilt; the gate still misbehaves and needs a marker bisect.**

What was proven this session (all with temporary marker renders, since reverted except the fix):
- The grey seam at f444 (260,702) was NEVER fixed by s384: ring on = (145,148,167), ring off
  (`--query noring=1`, out/t47-s385-444-noring.jpg) = (202,186,197). The s384 vColor patch
  targeted `diffuseColor.rgb *= vColor;` - the BODY of r187's color_fragment chunk - which only
  exists AFTER three resolves `#include`s, i.e. after onBeforeCompile; and in r187 the body is
  `diffuseColor *= vColor;` inside an `#if` anyway. The replace was a silent no-op from day one.
  The field-grade fade in the same wrapper DID match (that line is a literal in scene.js's OBC
  chunk at src/scene.js:571) but fading the field alone leaves the dark inner vertex colour.
- The fragment patch DOES reach the draw: a constant-red mix (`mix(vColor.rgb, vec3(3,0,0), 1.0)`)
  paints the ring band red at f444 y698-706 (scan for pure red with g<45 and b<45 and r>100;
  crimson sign/walls are false positives of a looser mask).
- The GATE is the remaining fault: the raw factor `dot(normalize(vViewPosition), viewMatrix[1].xyz)`
  used as the mix factor gives pink pixels => the fragment reads d ~ 0.35-0.5 where the true
  fragment-to-camera elevation sin at f444 is 0.93 (JS: cam y 4.54, foot (-1.837,-20.380,0.014)).
  With the gate in place (old form AND the new world-elevation form) the ring band does not lift:
  (260,702) stays ~145. So some piece of BOTH gate expressions reads wrong inside the ring's
  compiled fragment. Suspect the `vWPos` varying in the ring fragment (gOBCr writes it in the
  vertex at `#include <begin_vertex>`); not proven.

What is IN src/main.js now (commit 6cf74ee):
- ring wrapper block (~line 747-800): T47W = `smoothstep(0.35, 0.7, normalize(cameraPosition - vWPos).y)`
  used for (a) the field fade `uFieldAmt * (1.0 - T47W)` and (b) the vColor mix, now patched at
  `#include <color_fragment>` with the chunk body expanded:
  `diffuseColor.rgb *= mix(vColor.rgb, vec3(1.0 - 0.18*(1.0-smoothstep(0.02,0.16,vFo))
  + 0.16*smoothstep(0.08,0.38,vFo)*(1.0-smoothstep(0.55,0.98,vFo))), T47W);`
  (skirt profile: contact x0.82 inner, pile x1.16 at vFo ~0.4, neutral outer - the original foot
  reads contact-dark / white pile / open snow: row means at f444 L118-127 / L143-148 / L150+).
- vertex: bank sink gate now `vec4 t47wp = modelMatrix * vec4(position,1.0); float t47wv =
  smoothstep(0.35, 0.7, normalize(cameraPosition - t47wp.xyz).y); transformed.y *= mix(1.0, 0.12, t47wv);`
- `ringMat.customProgramCacheKey = () => "t47ring";` before the ring geometry loop (~line 852):
  r187's acquireProgram caches in a GLOBAL programsMap under a key computed BEFORE onBeforeCompile,
  so identical-parameter materials share one program and the first compile wins. The unique key
  makes the ring's own program unavoidable. Kept although the collision was NOT this bug's cause.
- No debug red left in the file; comments updated (s385 notes).

Baseline state at session start: check 69/69 exit 0 (out/check-t47-s385-base.log). f060 (S03, low
camera) rendered BIT-IDENTICAL before and after every wrapper edit so far (out/t47-s385-060-before.jpg
vs shots/still/0060.jpg, max abs diff 0.0) - the low cameras are untouched by the wrapper as long
as the gate stays 0 there; re-verify after the gate fix.

## T47 next step (exact)

1. Bisect the gate with visible markers (one still per marker, `still f444 --samples 4`, read
   pixels; ALSO render a low-camera frame e.g. f060 with the same marker to see it read 0):
   a. replace the profile mix with `diffuseColor.rgb = vec3(smoothstep(0.35, 0.7, normalize(cameraPosition - vWPos).y), 0.4, 0.4);`
      and read (260,702): R/G ratio = the gate value lit; if G,B dominate => gate ~0 => the
      expression reads wrong;
   b. same with `normalize(cameraPosition - vWPos).y` raw (no smoothstep) as R and 0.4 G/B;
   c. same with the old view-ray dot form; and d. with `vViewPosition` replaced by a varying you
      write yourself in the vertex from `modelMatrix * position` (rule out the vWPos varying).
   Whichever expression reads 0.93 at f444 and ~0.1-0.2 at f060 becomes T47W (fragment) and the
   vertex sink gate.
2. With the gate fixed: re-render stills f435 f444 f454 f285 f060 (--samples 48), foot crops with
   `HB=<box> python3 out/t47-foot.py <frame> <zoom>` (remake top / reference bottom; boxes: f435
   187,626,300,706 zoom 7; f444 228,645,385,725 zoom 7; f454 259,672,482,752 zoom 6 - house screen
   boxes from out/t47-housebox.js eval, rule x1-2, y2-63, x2+20, y2+17), ring-band crops
   (out/t47-foot-444-band.png recipe), f285 bell foot, and confirm (260,702) lifts toward ~200 with
   a soft contact line below it. The cotton lumps at the wall corners are T84's - judge the ring.
3. `compare S12` sheet + `check` (69 lines, timeout 240, out/check-t47-s385-*.log). Then tick T47.
4. If the skirt reads too subtle once the gate works: raise the pile peak 0.16 -> 0.24 or widen the
   contact fade 0.16 -> 0.22 - one still per change, look, then compare + check.

## Still open

- **T47**: above.
- **T84**: house foot lumps -> continuous soft skirt, sits-safe (chain recipe + material knobs in
  the task text; the chain FAILED sits at flat 0.42: house needs >= 3% of vertices under y 0 at
  450/454/455/459; nofill #cfcfda too dark in shade; ROOF_SNOW+fill blows to ~240 vs original ~200-215).
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained; note the ring's field now fades with T47W, the ground's does not.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING;
  find the caster and remove it without moving sits/touch/alike.
- **T22**: final review - README.md, credits, `render --samples 48 --side` from the last commit,
  every acceptance check of project.md, all shots and models looked at once more, then goal_complete.

## Carry-forward gotchas (still apply)

- **s385: r187's color_fragment chunk is `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
  diffuseColor *= vColor; #endif` and is resolved AFTER onBeforeCompile - patch the
  `#include <color_fragment>` NAME with the body expanded; a replace on the chunk BODY never
  matches (that is what made the s384 wrapper inert).**
- **s385: r187 calls onBeforeCompile(parameters) where parameters.fragmentShader/vertexShader are
  the unresolved shader strings; the program cache key is computed BEFORE that call and
  acquireProgram caches in a GLOBAL programsMap under it - two materials with identical parameters
  share one program and the first compile wins; customProgramCacheKey differentiates (ringMat
  now carries "t47ring").**
- **s385: to prove a fragment patch reaches the draw, mix to vec3(3,0,0) with factor 1.0 and scan
  the still for pure red (g<45, b<45, r>100); crimson/brown need the tight mask. Canvas drawImage
  readback in eval returns [0,0,0] - use stills, not eval pixels.**
- **s385: the view-ray dot gate and the vWPos gate both read wrong in the ring fragment at f444
  (raw ~0.4 vs true 0.93); do not trust either until the marker bisect says so.**
- **s384: `--query noring=1` hides EVERY lips group (applyShot reads location.search) - the clean
  way to attribute ring pixels without code edits.**
- **s384: the ring's uv is the thing's LOCAL frame (pos/800), so every ring samples one 7x7 corner
  texel of the 256 normal map (repeat 70): a real latent quirk, PROVEN not the cause of the S12
  grey (maps off changed nothing); maps stay on.**
- **s383: patching src with python/sed replacements once left a dangling tail
  (`}; plain material`) -> SyntaxError before any render ("The page has errors and never set
  window.__film.ready"); after every debug edit, read the patched region back.**
- **s382: compare's banner2027 box is NOT the whole visible-mesh projection of objects.banner2027;
  trust compare/check for the gate, use the probe only for RELATIVE deltas (two probes, Jacobian).**
- **s381: a pose/occlusion flag read on a compare sheet (0.625 scale) can be false - verify on a
  full-res still or an eval projection.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string
  `vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;` in meshphysical;
  varyings go in at `#include <common>` and `#include <fog_vertex>`; a raw texture2D() on an
  SRGB-tagged CanvasTexture is hardware-decoded (WebGL2), so linear values come out.**
- **s380: bell boxes are measured with the eval projection snippet (traverse visible meshes,
  project every 7th vertex, px = (ndc*.5+.5)*720/1280); `compare` only prints a %.**
- **s379: the remake's clouds read sparser/patchier than the original's dense plumes at f150 f246
  f291 f294 f332 - the spray gate's budget owns it; do not raise cloud gains without re-running
  check. The spray gate counts 20 px cells below horizon+45 where the remake is > 4 L brighter than
  the original (outside the thing boxes); S15 authored powder owns frames 512/514.**
- **s379: attribute a suspicious blob with a temporary CODE edit + `still` (e.g. group.visible =
  false), never an in-page toggle.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187 (a
  console.error otherwise - zero errors is a hard rule).**
- **s378: a strip's 73 samples sit ~4 px apart on the long windows; any per-sample noise of a
  period under ~8 px aliases into a sawtooth on a shader edge - low-pass it (1-2-1 pass) or
  stretch it.**
- **s378: eval's canvas drawImage reads a STALE buffer within one task; to bisect "what draws
  this pixel", use a temporary CODE edit plus `still`, or stash/unstash - never in-page toggles.**
- **s378: the f458 rectangle (45-85, 762-777) is pre-existing geometry (T83); do not blame the
  furrows for it and do not "fix" it inside furrows.js.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping with cmp79.py -
  stale stills made healthy clouds look absent for a whole sub-session.**
- **s376: clouds.js scratch regions are BASE = [0, 3000, 6000] per class in ONE set of Float32Arrays.**
- **s376: the cloud point sizes are PIXELS and the colours go into the linear scene buffer as-is
  (hex via THREE.Color = sRGB->linear, then x1.3 for the hex lights); compose() applies exposure
  + ACES + sRGB afterwards. No lighting, no fog on the cloud material.**
- **s376: a puff's ray ALWAYS stops at its snow hit (y .015) when the ray runs down into the snow.**
- **s375: the GLSL in src/scene.js (and clouds.js, furrows.js, bell.js onBeforeCompile strings)
  lives inside JS strings - a backtick anywhere in a shader comment terminates the template and
  the page dies with a SyntaxError before any render.**
- **s375: the board-shade line fade in src/scene.js uLineOn uses the TRUE distance `best` to the
  nearest of the 16 points (not the perpendicular bestD); do not revert - that is the string fault.**
- **s374: scripts/solve-snow.mjs is FAST (~61 s) - run it in the foreground as the LAST step of
  any snow-skin/oval change.**
- **s373: T78 ovals are written at the END of applyShot and ONLY for shots in T78_OVALS.**
- **s372: roundedBox(w,h,d,r,bev) = ExtrudeGeometry whose bevel grows the shape plane: solid is
  (w+2bev, h+2bev, d). ExtrudeGeometry bevelSize grows the slab OUTWARD.**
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
  clone() may NOT carry userData (moundMat sets nofill explicitly); ringMat has no nofill tag.**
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
  compare sheet file is moments-<zoom>-1.jpg and OVERWRITTEN by the next compare; `compare Sxx`
  writes shots/compare/Sxx-1..3.jpg.**
- **s364: the wreath's `sits` lower bound is -0.5%. keys `lit` for the wreath is [323,339] - the
  name glows at 327 ON PURPOSE.**
- **s365: a canvas picture's canvas axes map to a BoxGeometry face as u->local x, v->local z.
  `alike` cap is 2 misses and wreath 10.3 + beanie 7.4 spend them - run check before believing
  a look win.**
- **s365: the touch gate's boardShade must not be lab-red itself or it moves the measured edge.**
- **s367: `Vector3.applyMatrix4` DIVIDES by w - go world -> matrixWorldInverse -> projectionMatrix
  for NDC. applyShot REWRITES contact.boardLine every seek - judge by stills, not canvas copies.**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be
  cropped FULL RES (out/t79/cmp79.py, or NEAREST 6-7x) before judging.**
- **s366: the gates swap rider materials for single ink ones mid-seek - any code reading a rider
  mesh's material must tolerate a non-array. The board mesh is a Material ARRAY [paint, wall].**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t47-foot.py** - `HB=x1,y1,x2,y2 python3 out/t47-foot.py <frame> <zoom>`: 7x crop of the
  house foot, remake top / reference bottom -> out/t47-foot-<frame>.png.
- **out/t47-housebox.js** - eval (pass with "$(cat ...)") projecting the house group's visible
  meshes to a screen box at --t; boxes at f435/f444/f454: [189,589,280,689] / [230,558,365,708] /
  [261,523,462,735].
- **out/t47-px.py** - prints RGB of 10 fixed pixels from any still(s).
- **out/t47-s385-444-noring.jpg** - f444 with the lips hidden (the (260,702) 202 reference).
- **out/t47-s385-060-before.jpg / -285-before.jpg** - pre-gate-fix low/other stills for diffs.
- **out/t47-probe.js / out/t47-ray.js** - ring projection probe / raycast hits with material tag.
- **out/probe531.js** - the s382 banner/control pixel-box probe (one expression, JSON out).
- **out/t79/cmp79.py** - 3x NEAREST crop-compare: `python3 out/t79/cmp79.py <frame> <x> <y> <w> <h>`
  writes out/t79/c79-<frame>.png (original left / remake right). ONE file per frame. RE-RENDER
  THE STILL FIRST.
- **out/t79/lab.py** - Lab L/A/B of boxes in reference vs still. **out/t78/cropsnow.py** - snow crops.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (t is SECONDS at FPS=30; the js must be
  ONE word - `(() => { ... })()`); remember the stale-buffer trap for pixel reads (s378).
- `still fN --samples N [--query "a=1&b=2"]` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` /
  `compare fN fM --boxes`; `object <name>`; `check` authoritative ~2 min, timeout 400, write
  out/check-*.log. Reference crops: reference/frames/NNN.jpg (THREE digits).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running (two parallel
  film.mjs runs worked once at 12:59 but do not rely on it).
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

- s385: none new beyond the open tasks (the ring skirt profile is in but not yet visible until
  the gate bisect lands; the house cotton lumps are T84, the field-ndc question T85).
- s384: the ring skirt at f444 read soft and continuous but a shade brighter than the original's
  crest band - inside the look call (superseded: the wrapper was inert, so this note is moot).
- s383: the T47 grey seam (still open) and cotton blobs (now T84).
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