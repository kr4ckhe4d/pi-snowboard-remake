# Handoff

## Current state (session 379 end)

**T79b is [x] DONE (T79a was already [x]). The parent T79 stays [~] ONLY because the loop guard
allows one tick per session: its whole Done-when was verified this session (both children's frames
plus the 12 parent-only frames looked at 3x, check 69/69), so the next session may tick it straight
away with no new work or fold the tick into its first task. `node tools/film.mjs check`
= 69/69 exit 0 twice this session: out/check-t79b-s379-base.log (before any change) and
out/check-t79b-s379-final.log (snow x1.32, soft 3/90, spray 2/20, all PASS).**
src/furrows.js stands as typed in s378 (8 PART 2 windows, strip meshes at y .006, MultiplyBlending +
premultipliedAlpha, renderOrder 1, EXT = 1.3 x (1+bumps), 1-2-1-low-passed top noise, 26/18 px end
fades, 130 px right on the two S09 banks). No code changed this session - only the looks, the task
ticks and this file. Open after T79: **T82 (first `[ ]`), T21, T47, T83, T22.**

What s379 did (committed):
1. Baseline check 69/69 first (out/check-t79b-s379-base.log).
2. Re-rendered ALL 13 T79b Done-when stills (the ones on disk predated the s378 noise fix) at
   --samples 8 and looked at every one at 3x with out/t79/cmp79.py (crops: 110 (20,660,300,160),
   118 (0,680,300,120), 172 (430,760,290,200), 182 (200,750,520,110), 252 (0,620,420,160),
   258 (0,620,420,160), 267 (0,660,420,100), 334 (0,760,200,200), 344 (0,840,260,140),
   348 (0,950,350,120), 351 (0,1030,400,140), 458 (0,720,220,100), 467 (0,710,180,90)):
   one sharp lower edge, soft bumpy top, in the same places everywhere. f182 and f351 were never
   looked at before s379; both read right (f351's top is scalloped like f348's = accepted family).
3. **The f110 dark smudge at (109-136, 692-715) is a CLOUD shade puff, not a furrow**: a temporary
   `clouds.group.visible = false` code edit + `still f110` makes the smudge and the wide grey wash
   under the powder vanish while the furrow stays the thin table line at y~725-732 (strength .45,
   heights 6-8 px, exactly what the table types). Edit reverted, still re-rendered, tree clean.
   Not fixed: any fill change re-rolls all 23 cloud windows against the 11 tuned T79a crops and the
   spray gate; logged as a residual.
4. Looked at the 12 parent-T79-only frames no child named (f72 f76 f150 f158 f206 f246 f261 f291
   f294 f332 f338 f357, crops in out/t79/c79-*.png): clouds and furrows sit where the original's
   sit, no white balls/jets/splinters anywhere; the remake reads sparser/patchier than the
   original's dense plumes at f150 f246 f291 f294 f332 (accepted spray-gate density residual,
   extended); f338's furrow band is tighter than the original's broader wash; f357's top reads
   SMOOTHER than the original's bumpy top (the other way round; same DoF look call).
5. Final check 69/69 exit 0. Ticked T79b [x]; the T79 [x] tick was refused by the guard (one tick
   per session) and reverted to [~] with a "already verified" note. decisions appended in
   .ai/decisions.md.

## Next step (next session)

**First tick T79 [x] (its Done-when is verified, no new work needed), then take T82** (first `[ ]`
in .ai/tasks.md: the near bell as polished gold with an equirectangular environment picture, the
wreath's name band in front, the stocking's cuff, the far bell's upside-down strip) - it is big;
split it if it does not fit one session (T82a/b).
T83 (the pre-existing hard mauve rectangle at f458 (45-85, 762-777), owned by nobody until then) is
a small adjacent task if a warm-up is wanted, but the loop rule is the first `[ ]`: T82. Before any
cloud/furrow polish remember the spray gate's 14-cell budget (512/514 own 2 of the 3 over-budget
frames): do not raise cloud gains without re-running check.

## Still open

T79 ([~], verified - tick first), T82, T21, T47, T83 (the f458 rectangle), T22.

## Carry-forward gotchas (still apply)

- **s379: the remake's clouds read sparser/patchier than the original's dense plumes at f150 f246
  f291 f294 f332 (as at f285/f328) - the spray gate's budget owns it; do not raise cloud gains
  without re-running check.**
- **s379: attribute a suspicious blob with a temporary CODE edit + `still` (e.g. group.visible =
  false), never an in-page toggle; revert and re-render the still afterwards.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187 (a
  console.error otherwise - zero errors is a hard rule); with the fragment's alpha 1 the
  premultiplied factor pair (DST_COLOR, ONE_MINUS_SRC_ALPHA) gives exactly dst * src.**
- **s378: a strip's 73 samples sit ~4 px apart on the long windows; any per-sample noise of a
  period under ~8 px aliases into a sawtooth on a shader edge - low-pass it (1-2-1 pass) or
  stretch it. The typed "19 and 7 pixels" is honoured at 0.75/0.25 + blur.**
- **s378: eval's canvas drawImage reads a STALE buffer within one task (all reads return the
  frame composited before the eval): to bisect "what draws this pixel", use a temporary CODE
  edit (red factor, shadow off, group hidden) plus `still`, or stash/unstash - never in-page
  toggles.**
- **s378: the f458 rectangle (45-85, 762-777) is pre-existing geometry (T83); do not blame the
  furrows for it and do not "fix" it inside furrows.js.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping with cmp79.py -
  stale stills made healthy clouds look absent for a whole sub-session (and in s379 the 13 T79b
  stills on disk predated the noise fix and were re-rendered first).**
- **s377: the spray gate counts 20 px cells below horizon+45 where the remake is > 4 L brighter
  than the original (outside the thing boxes); hex light colours stay at x1.3 or it fails. The
  S15 authored powder owns frames 512/514 (17 cells each, 2 of the 3 allowed over-budget frames).**
- **s376: clouds.js scratch regions are BASE = [0, 3000, 6000] per class (shade/light/grains) in
  ONE set of Float32Arrays - placeDepth adds BASE[cls]; never index the scratch by a per-class
  counter again.**
- **s376: the cloud point sizes are PIXELS (gl_PointSize = aSize, canvas is 720x1280 at
  pixelRatio 1) and the colours go into the linear scene buffer as-is (hex via THREE.Color =
  sRGB->linear, then x1.3 for the hex lights; the S10 burst/drift triples are already linear);
  compose() applies exposure + ACES + sRGB afterwards. No lighting, no fog on the cloud material.**
- **s376: a puff's ray now ALWAYS stops at its snow hit (y .015) when the ray runs down into the
  snow, at any distance - do not re-add a `tg < dist` condition (that floated puffs in front of
  the jacket).**
- **s375: the GLSL in src/scene.js lives inside JS TEMPLATE LITERALS - a backtick anywhere in a
  shader comment terminates the template and the page dies with "SyntaxError: missing ) after
  argument list" before any render. clouds.js and furrows.js keep the same rule.**
- **s375: the board-shade line fade in src/scene.js uLineOn uses the TRUE distance `best` to the
  nearest of the 16 points (not the perpendicular bestD) so the shade cannot run on past the
  line's ends; the normal component gives only the sign. Do not revert to bestD - that is the
  string fault (f118 f236 f291 f332 f462).**
- **s374: scripts/solve-snow.mjs is FAST (~61 s all 3 rounds) - run it in the foreground; it only
  writes src/snow-field.js and reuses out/t37-orig.json. Run it as the LAST step of any
  snow-skin/oval change.**
- **s374: the close-range snow (S10/S11, f330 f375 f378) reads a touch more directional than the
  original's at 3x - ACCEPTED skin residual, inside the snow gate. Do not re-type K/A without
  re-running check.**
- **s373: T78 ovals are written at the END of applyShot and ONLY for shots in T78_OVALS - a shot
  outside the table must NOT call setShadeOvals.**
- **s373: three.js copies material.normalScale into uniforms every frame; receiveShadow DOES
  change program parameters (avoid toggling it - sun.shadow.intensity = 0 was used for S09).**
- **s372: roundedBox(w,h,d,r,bev) = ExtrudeGeometry whose bevel grows the shape plane: solid is
  (w+2bev, h+2bev, d). gift.js carries the corrected numbers.**
- **s372: the S15 keys cloth dots sample our wide silver strap torus - per-shot S15 keys-dot
  medians are meaningless; use blue-filter region medians (PART 0 table: S07 97 109 148, S08 76
  80 130, S10 61 63 109, S15 55 68 111).**
- **s371: the beanie tag solve - span/cap/width-fill are over-constrained on a brim-glued tag;
  the probe curve was the only truth.**
- **s370: the original's board shade is a tight dark core (L~30-55, ~4-8 px) PLUS a per-frame
  mauve band (depth 2-90 px, darkness 20-34 L). Do not collapse it to one smoothstep reach.**
- **s370: out/t77/band.py re-measures [frame, depth, strength] on the ORIGINAL; gate16.py and
  prof16.py run the gate replica / profile with out/t77/box77b.json's box for BOTH images.**
- **s369: the touch gate's budgets are 20% (tcDark/tcMat/tcWide) and 40% (tcBad), NOT zero.**
- **s368: the touch gate anchors on the lowest lab-red (a>20, L<60) pixel per column; the shade
  core must render deep crimson lab-red.**
- **s368: the shade line is the lower convex hull of all projected board vertices; a crimson-only
  pixel mask underestimates the silhouette. BOARD_SHADE entries tables can hold ONE entry (S02).**
- **s367: `Vector3.applyMatrix4` DIVIDES by w - go world -> matrixWorldInverse -> projectionMatrix
  for NDC. applyShot REWRITES contact.boardLine every seek - judge by stills, not canvas copies.**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be
  cropped FULL RES (out/t79/cmp79.py, out/t77/cmp.py pattern, or NEAREST 6x) before judging.**
- **s366: the gates swap rider materials for single ink ones mid-seek - any code reading a rider
  mesh's material must tolerate a non-array. The board mesh is a Material ARRAY [paint, wall];
  swap paint.map via userData.paint; the board group's userData.mesh is the single mesh.**
- **s366: objects.beanie (and every thing group) carries a HIDDEN map-model subtree with
  MeshBasicMaterial meshes at absurd coordinates - any traverse probe must filter .visible along
  the parent chain and skip Sprites.**
- **withLabel(group, mesh) RE-PARENTS the mesh into group - pass the group that must keep it.**
- **s360: the map-things child reset re-shows every direct child of every object from its init
  visibility; any new near/far variant pair must set userData.nearFar on both.**
- **s359: TURNED's normals include the rib gradient; a rib function must be defined at th - eps
  and per-rib indices wrap modulo n twice, or NaN normals -> black bloom tiles. The beanie's
  alike is 7.4-7.5 on purpose (knit ribs).**
- **s358: the snowman's world scale is internal (PART 1.08); BASE_SCALE is EMPTY. thingH uses
  Box3.setFromObject which IGNORES .visible - every thing's thingH is contaminated by its hidden
  map-child. Sink drop = (k-1)*thingH*s.**
- **s356: probes of F.objects[name] MUST filter .visible (walk the parent chain) AND skip Sprites.**
- **s356: bauble parts in parts of R under a scaled group; beanie in parts of B; both leans are
  built into the models. track() (Hermite, clamped) for place arrays; trackLinear ONLY for
  scalars and INSIDE its key range.**
- **s355: SINK_SHARE.bauble .075, snowman .085, bell .03, stocking .045, wreath .09; the sink
  block at the end of applyShot enlarges by 1/(1-share) about the base and lowers by
  (k-1)*thingH*s.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30. Boot factors are PER
  MATERIAL. Cloth albedo (capybara.js setRGB) is the hue lever.**
- **s352: trouser cut is a BODY-SPACE shader discard; updateTrouserCut runs after the rider is
  placed.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius. paint() applies bg() itself -
  callbacks return DISPLAY 0-255.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0
  kills fill; userData.nofill skips; shadeFill runs at init AFTER makeCapybara; MeshBasicMaterial
  not filled. Materials that already have emissive are SKIPPED entirely; very dark materials get
  k>1, clamped cut = 1, albedo zero unless fillT is set small. A mapped material's fill colour is
  frozen at init from the first map - the board paint carries an explicit fillCol.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame
  is a miss (cap 2).**
- **withLabel halo is sized from the mesh boundingBox; the labels gate projects userData.label
  mesh's vertices and measures bright pixels INSIDE that projected box against the keys label box.**
- **Bisect trick that works (s362): Object.defineProperty(obj, "visible", {get:()=>false,
  set:()=>{}}) survives applyShot's per-frame visibility resets; re-seek inside the same eval.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; a raised model must keep its foot
  lumps sunk. place/size boxes clamp v.y at 0 for the eight close things (NOT the wreath).
  calibrate px/m before converting a px box error to model units.**
- **s363: `compare` and `still` take f-PREFIXED frames; `still` writes shots/still/NNNN.jpg. The
  compare sheet file is moments-<zoom>-1.jpg and OVERWRITTEN by the next compare.**
- **s364: ExtrudeGeometry bevelSize grows the slab OUTWARD - keep 0.02 (and it grows the SHAPE
  PLANE by bev). The wreath's `sits` lower bound is -0.5%. A knit texture tiles per boot UV.
  keys `lit` for the wreath is [323,339] - the name glows at 327 ON PURPOSE.**
- **s365: a canvas picture's canvas axes map to a BoxGeometry face as u->local x, v->local z.
  `alike` cap is 2 misses and wreath 10.3 + beanie 7.4 spend them - run check before believing a
  look win.**
- **s365: the touch gate's boardShade must not be lab-red itself or it moves the measured edge.**
- **s375: `node tools/film.mjs eval "<js>"` wraps words[0] in `(async () => (EXPR))()` - words[0]
  must be ONE expression (no top-level `;` or `return`): write statements as
  `(() => { ...; return x; })()`. THREE from window.__dbg.THREE; window.__dbg.{scene,camera,film};
  F.objects.<name>; window.__rig.rider; window.__contact; window.__clouds; window.__furrows.**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t79/lab.py** - s378: Lab L/A/B of boxes in reference/frames/NNN.jpg vs shots/still/NNNN.jpg
  (edit the BOXES dict); the fast band-depth check for furrow tuning.
- **out/t79/white.py** - s377's conservative replica of the spray gate's white() over the 20
  SPRAY frames (`python3 out/t79/white.py [frames]`).
- **out/t79/cmp79.py** - 3x NEAREST crop-compare: `python3 out/t79/cmp79.py <frame> <x> <y>
  <w> <h>` (or `--full`) writes out/t79/c79-<frame>.png (original left / remake right) from
  reference/frames/NNN.jpg over shots/still/NNNN.jpg. ONE file per frame - re-run per crop.
  RE-RENDER THE STILL FIRST (s377/s379). Crops used in s379 are listed in "What s379 did".
- **out/t78/cropsnow.py** - 3x NEAREST snow crop-compare (T78 look tool).
- **out/t77fix/cmp.py** - before/after of the s375 string fix. **out/t77/cmp.py** - crops
  original over remake at 3x from out/t77/box77b.json (board frames).
- **out/t77/band.py, gate.py, gate16.py, prof16.py** - board shade measurement/replica/profile.
- **out/t74/measure.py** - replays the cloth gate's dots()/pct()/lab() for the 19 cloth frames.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (t is SECONDS at FPS=30; the js must be
  ONE word - `(() => { ... })()`); remember the stale-buffer trap for pixel reads (s378).
- `still fN --samples N` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` / `compare fN fM
  --boxes`; `object <name>`; `check` authoritative ~2 min, timeout 400, write out/check-*.log.
  Reference crops: reference/frames/NNN.jpg (THREE digits: 375.jpg exists, 054.jpg does not).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

- s379: the remake's clouds read sparser/patchier than the original's dense plumes at f150 f246
  f291 f294 f332 (as at f285/f328 from s377) - the spray gate's 14-cell budget with 512/514 owning
  2 of the 3 over-budget frames leaves no room for more density. Do not raise the cloud gains
  without re-running check.
- s379: the dark smudge at (109-136, 692-715) at f110 is a lone cloud shade puff of the S04
  behind-the-tail window where the original has bright powder mottling (hide-clouds bisect proof);
  a fill fix would re-roll all 23 cloud windows against the tuned T79a crops - left as typed.
- s379: f338's furrow band is tighter than the original's broader soft wash; f357's furrow top
  reads smoother than the original's bumpy top (f172 f344 f348 f351 read bumpier) - all inside the
  DoF look call, left as typed.
- s378: the furrow bands read a touch bumpier on top and a touch grainier in the fade than the
  original's at 3x on the closest windows (f172 f348); the original's snow there is softer from
  its own DoF. Inside the look call after the 1-2-1 pass; do not re-open without a new look.
- s378: the hard mauve rectangle at f458 (45-85, 762-777) is pre-existing = T83, not accepted
  silently; it stays until T83 owns it.
- s377: at f285 and f328 the clouds read weaker/sparser than the original's full-frame plumes -
  the spray gate's 14-cell budget with 512/514 owned by the S15 powder leaves no room for more
  density. Do not raise the cloud gains without re-running check.
- s377: the two hard white dots near the rider at f66 are snow.js flakes (projection proof),
  not clouds; the original has flakes too.
- Beanie alike 7.4 (ribs), bauble f163 cap reads a shade smaller/narrower at 3x, snowman box
  ~5% narrow, thingH contamination ~1 px, boot per-shot medians: S06/S12 off AND S10/S15
  blue-side medians 15-19 Lab low in G, S07 keys dots absent, S07 186 stocking sweep, S09 far
  banner ~65 px low, S10 354 raised arm, S11 361/366 sky top, S15 band/plume, f540 post-tip,
  f354 rust hem, remake trees denser in S04, bell/wreath things clusters, S13 stocking-over-far-
  wreath visual overlap, bell head palmette ornament missing, bell band wings flat at 180 deg,
  bell gold one step light, wreath alike 10.1, wreath needle granularity and top bow loops
  slightly angular, stocking cuff still a little plate-like, far bell one step pale butter at 3x
  + knob lacks the bright specular core + skirt reads pale (T82 item 4), S16 f540 y+13..+19 on
  house/bell/wreath (f540 is a doubled picture - compare f539/f541), house roof tiles a touch
  coarser than the original's feathery scallops.
- s374: at the three closest snow shots (f330 f375 f378, S10/S11) the remake's mottle reads a
  touch more directional than the original's - the accepted close-range skin residual, inside
  the snow gate (x1.32), all snow/soft/shade gates PASS. Left as typed.
- s366: board deck prints sparser than the original's dense flower clusters at f374; board middle
  medians up to ~15 off the PART 1 table under a crude mask.
- s367: the remake board's side wall reads pinker than the original's cream-brown at 3x.
- s368: at f77 the shade's mid zone reads a touch bluer/pinker than the original's mauve.
- s370: the contact band renders a step paler and pinker on some frames; at f158 the remake's
  powder cloud (s377 clouds) now sits over the band's middle like the original's does.
- s369: touch residuals INSIDE budget, left: f444 f450 tcDark (S12 dive); the 6-7 tcMat frames
  (108 144 384 392 463 483 487); the 13 tcBad; wreath 455 tcWide.
- s371: the beanie cap renders ~54 px at f372 vs the original's ~45-49.