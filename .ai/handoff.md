# Handoff

## Current state (session 384 end)

**T47 is [~] PARTIAL - the ring half is FIXED and in; verification of the Done-when sheets is left.**
src/main.js carries the fix (ring-only wrapper after `ringMat.vertexColors = true;`, ~line 747):
- fragment: the field grade is scaled by `(1.0 - T47W)` and `diffuseColor.rgb *= vColor;` is patched
  to `mix(vColor.rgb, vec3(1.0 + 0.25 * pow(1.0 - vFo, 1.3)), T47W)` - the dark inner contact line
  fades to a soft skirt ramp from a high camera;
- vertex: `transformed.y *= mix(1.0, 0.12, t47wv)` sinks the bank from above, `vFo = aFo;` carries
  the radial parameter (new `aFo` attribute on every ring geometry);
- `T47W = smoothstep(0.35, 0.7, dot(normalize(vViewPosition), viewMatrix[1].xyz))` (vertex uses the
  same expression on `-modelViewMatrix*position`);
- house bank geometry: uniform round the ring (`w = 0.11`, `h = hBase * fall`, hBase 0.045) - the
  3/7/13 wave read as discrete crests from above.
The grey seam at f444 (260,702) 142 vs snow 202 is GONE (out/t47-s384-tri-fix7.png left vs ref right:
no seam, no plate, no ring-side blobs) and **check is 69/69 exit 0** (out/check-t47-s384b.log).
src/models/house.js is BASELINE GEOMETRY + comments only (git diff = comment block): the foot lump
chain was tried (fix5-fix7) and reverted because it failed `sits` (see T84).

Attribution proven this session (all with temporary ?kill= wrappers, since reverted):
- the seam was the FIELD block of the shared ground OBC darkening the RING x~0.5 while the ground at
  the same pixel stays neutral: kill=field lifts (260,702) 142->211; kill=glint / forest,powder /
  ovals change nothing; ct alone +16; grain,skin,lumps +7. Same kill changes NOTHING on the ground
  at that pixel (noring 202 both ways) and the ground's field over all of S12 is near-neutral
  (full-image kill diff = a few /255 scattered);
- kill=field ALONE on the ring is WRONG: the ring reads as a hard white plate (out/t47-s384-tri-kfield.png
  middle) - the field darkening was hiding its silhouette;
- the ring's vClip ndc equals the true-pixel ndc (fcoord test, max diff 14/255); a gcoord-style test
  on the ground moved 567k px at f444 (mean 22/255) but that wrapper also caught the trackBand/mound/
  s15fx clones, so it is NOT proof about the ground -> T85;
- the cotton blobs are the HOUSE MODEL's nine foot lumps, not the ring (present with noring=1) -> T84.

## T47 next step (the rest of the Done-when)

1. `compare S12` (look at the sheet), `still f435 --samples 48`, `still f454 --samples 48` with the
   CURRENT code; crop the house foot at 7x (box (228,645)-(385,725) at f444; find the foot in the
   f435/f454 frames) beside reference/frames/435.jpg and 454.jpg. The ring skirt must read soft and
   continuous there too; the cotton LUMPS will still be there (T84 owns them) - judge the ring part.
2. Glance the ring skirt from the other high view: `still f285` or the S09 pan frames (bell foot) -
   T47W fades every ring from high cameras; make sure no foot shows a halo or a missing contact line.
3. Low cameras must be untouched: `compare S03` or `still f060 --samples 48` foot crops (T47W = 0
   below the fade window, so the ring is bit-identical to baseline there; verify once).
4. Then tick T47 and run the full check once more (it passed at 69/69 at session end).
If the skirt reads too subtle from f435/f454, raise the ramp lift 0.25 -> 0.32 or widen the fade to
smoothstep(0.3, 0.65, ...) - one still per change, look, then compare + check.

## Still open

- **T47**: above - Done-when sheets (f435/f444/f454 + compare S12) re-looked with current code, then tick.
- **T84** (new): house foot lumps -> continuous soft skirt, sits-safe (chain recipe + material knobs
  in the task text; the chain FAILED sits at flat 0.42: house needs >= 3% of vertices under y 0 at
  450/454/455/459; nofill #cfcfda too dark in shade; ROOF_SNOW+fill blows to ~240 vs original ~200-215).
- **T85** (new): the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained; the T47 wrapper works around it.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING
  (present with furrows.js stashed and with sun shadows off; not the furrow strip); find the caster
  (contact/lips quad, T78 shade oval edge, board-shade end cap, shadow-casting mesh near the tail)
  and remove it without moving sits/touch/alike.
- **T22**: final review - README.md, credits, `render --samples 48 --side` from the last commit,
  every acceptance check of project.md, all shots and models looked at once more, then goal_complete.

## Carry-forward gotchas (still apply)

- **s384: `vColor` is a read-only input in the fragment shader - patch the `diffuseColor.rgb *= vColor;`
  line (the colour_fragment body), never assign vColor ("l-value required" kills the shader and the
  page draws nothing).**
- **s384: the ring's field darkening (x0.5 on the ring, x1.0 on the ground at the same pixel) is
  UNEXPLAINED; the ring-only view-fade wrapper (T47W) works around it. Do not "fix" the shared field
  block for it - the ground's field is near-neutral where the ring's is dark and the gates are fitted
  against the current state.**
- **s384: house lump chain (flat 0.42 caps) FAILS sits (house >= 3% of vertices under y 0 at
  450/454/455/459); the nofill soft-snow lump material goes too dark in shade; ROOF_SNOW + shadefill
  blows out. See T84 for the levers.**
- **s384: `--query noring=1` hides EVERY lips group (applyShot reads location.search) - the clean
  way to attribute ring pixels without code edits.**
- **s384: the ring's uv is the thing's LOCAL frame (pos/800), so every ring samples one 7x7 corner
  texel of the 256 normal map (repeat 70): a real latent quirk, PROVEN not the cause of the S12 grey
  (maps off changed nothing); maps stay on.**
- **s383: patching src with python/sed replacements once left a dangling tail (`}; plain material`)
  -> SyntaxError before any render ("The page has errors and never set window.__film.ready"); after
  every debug edit, read the patched region back.**
- **s382: compare's banner2027 box is NOT the whole visible-mesh projection of objects.banner2027
  (out/probe531.js with step 5 read centre 322 at f531 where compare said x-3 of 360): trust
  compare/check for the gate, use the probe only for RELATIVE deltas (two probes, Jacobian).**
- **s381: a pose/occlusion flag read on a compare sheet (0.625 scale) can be false - verify on a
  full-res still or an eval projection.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string
  `vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;` in meshphysical;
  varyings go in at `#include <common>` and `#include <fog_vertex>`; a raw texture2D() on an
  SRGB-tagged CanvasTexture is hardware-decoded (WebGL2), so linear values come out.**
- **s380: bell boxes are measured with the eval projection snippet (traverse visible meshes,
  project every 7th vertex, px = (ndc*.5+.5)*720/1280); `compare` only prints a % - keep the
  snippet in out/ notes when re-fitting.**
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
  compare sheet file is moments-<zoom>-1.jpg and OVERWRITTEN by the next compare.**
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

- **out/t47-px.py** - prints RGB of 10 fixed pixels from any still(s): `python3 out/t47-px.py a.jpg:label b.jpg:label`.
- **out/t47-tri444.png / t47-s384-tri-{kfield,fix,fix2..fix7,noring-fix4}.png** - 7x crops (228,645)-(385,725)
  of the house foot, stack order as named (ring|noring|ref, fix|ref, noring|fix4...).
- **out/t47-444-{ring,noring,white,flatn,fixed,kfield,kglint,kfield-noring,gcoord-noring,fcoord,fix..fix7}.jpg|png**
  - the attribution and fix renders at f444.
- **out/t47-probe.js** - projects every ring mesh (vertexColors && 873 verts) to screen at any t;
  house ring = ring6 (world (-1.58,0,-20.67), screen box (238,666)-(360,709) at f444).
- **out/t47-ray.js** - raycasts given pixels, returns the first hits' world xz/y and material tag.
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
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

- s384: none new beyond the open tasks (the ring skirt at f444 reads soft and continuous but a
  shade brighter than the original's in the crest band - inside the look call; the house cotton
  lumps are T84, the field ndc question T85).
- s383: the T47 grey seam (now fixed in s384) and cotton blobs (now T84).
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