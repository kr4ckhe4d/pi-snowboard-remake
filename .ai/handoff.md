# Handoff

## Current state (session 441 end)

**T96b is [~] PARTIAL. ALL the code landed this session; the Done-when sheets are built but only
three were looked at; the full `check` was NOT run this session** (baseline at session start:
T95d 69/69, out/check-t95d-s439.log). What session 441 did (commit afea334):

- **src/clouds.js REWRITTEN** to the s440 design, one sheet mesh per PLUMES row (31 meshes in
  clouds.group): .01x.01 quad geometry (position +-0.005; the `stay` gate tracks only meshes
  whose world bbox height > .8 m, verified in tools/film.mjs STAY), frustumCulled false,
  renderOrder 6, transparent, depthWrite false, depthTest true, DoubleSide. Vertex shader:
  q = position.xy*100; offR = q*4.4*uHalf; rotate by slope (d=(1,s)/hyp, p=(-d.y,d.x);
  offI = offR.x*d + offR.y*p); X = uCenter + offI; ndc = (X/360-1, 1-Y/640);
  wp = uInvVP * vec4(ndc,-1,1); wp /= wp.w; rd = normalize(wp.xyz - uCamPos);
  **wpos = uCamPos + rd*uDepth** (THE BUG FIXED THIS SESSION: leaving wpos = wp.xyz put all
  four corners on the near plane = thin white streaks); snow-win: if (rd.y < -1e-6) and
  tg = -uCamPos.y/rd.y in (0, uDepth) then wpos = uCamPos + rd*tg, wpos.y += 0.03.
  Varyings vOffR/vOffI. Fragment: lump = clamp(.95*sqrt(RX*RY),12,70);
  q = (vOffI + uDrift*(uTime-uF0))/lump; z = uTime*0.05 + uSeed; n = fbm4(vec3(q,z))
  (4 octaves, amps 1/.5/.25/.125 over 1.875, **p.xy *= 2 per octave, z NOT scaled** - slow
  morph, no flicker); n2 = fbm4(q*2.6 + vec2(31.7,11.3), z); soft 0: cover = 1 -
  smoothstep(.45,1.2, r + 1.25(n-.5) + .35(n2-.5)), a = 1 - pow(1-min(S,.985),
  1.55*cover*(.45+1.1n)); soft 1: a = S*exp(-1.7 r r)*(.7+.6n); r = length(vOffR/uHalf),
  dxy = vOffI/uHalf. Tone: rise = (fbm4(q+L*.35) - fbm4(q-L*.35))/.7 with L = (-.707,-.707);
  tone = smoothstep(-.62,.62, bright - 3*rise - dot(dxy, side)); col = mix(shade, light,
  .06+.94*tone). Crumbs: three grids 5.5/8/17 px on ip = vOffI, radii .7-1.5/.9-2.2/1.2-3.4
  x grainScale, fill .05/.10/.14 x crumbs x S x (0.35+1.3*vnoise2(ip/46)) x grainScale x
  **rw = 1 - smoothstep(1.15,1.7,r) (rim gate ADDED beyond the design - ungated the specks
  scattered over the whole rectangle)**; centres jittered in the cell, round mask
  smoothstep(rad+.6, rad-.6); share `spots` dark #7d7488 else light; core > 0: kinds 0/1
  second fill .75/.50 x core x S x (1-smoothstep(.2,.7,r at the crumb)), light colour;
  composite crumb OVER body, discard A < .004. Colours: hex light x1.3 linear, triple lights
  linear as given, hex shade linear no gain. Shared uniform objects uInvVP/uCamPos/uTime/
  uDark across all 31 materials (one program); per-row uniforms incl. uSeed = 3.7 + idx*11.13
  (SMALL - the fbm z must stay inside hash precision). update() keeps main.js's call signature
  ({tf, mod, camera, riderOn, boardDepth}); uInvVP = camera.matrixWorld *
  camera.projectionMatrixInverse (the s431 order; applyShot updates the camera at its line
  ~1509 before clouds.update). Exports makeClouds() -> {group, update, rows}; window.__clouds
  still set in main.js.
- **src/effects.js**: the T42 hill-powder block (comment + uColor ternary + the whole
  `if (mod.hillView && tf >= 387 && tf <= 422)` block, old lines 610-682) DELETED; the
  hillview import removed (nothing else in effects.js used it); the pool-size comment at
  ~line 300 reworded. The S12 fan rows in plumesdata take its place.
- **src/scene.js**: snowFx gains skinComb {1} / skinClump {0}; contact.boardLine gains
  tip {0}; wired sh.uniforms.uSkinComb/uSkinClump/uPinkTip; shader declares them; the skin
  block now does e *= uSkinComb then (if clump > .001) e += uSkinClump*(soft-.5) with
  soft = .62*vnoise(Q*2.2+3.7) + .38*vnoise(Q*5.1+9.1); the contact block does
  cp *= smoothstep(.52,.72,bestS) when uPinkTip > .5 (bestS 0 = picture-LEFT end of the
  16-point line, 1 = right; S11's nose tip is the right end at 361-392).
- **src/main.js**: SKIN.S11 gains comb: 0.45, clump: 0.75; the skin block writes
  snowFx.skinComb/skinClump (defaults 1/0 in the else branch); `contact.boardLine.tip.value =
  riderOn && mod.id === "S11" ? 1 : 0` each frame; the clouds comment reworded.
- **Sheets (out/t96b/, on disk)**: mksheets.py builds q-<a>-<b>.jpg (per frame: original above
  remake, the two frames side by side) + flick-<range>.jpg (remake-only crops on ONE fixed
  union crop box, 4 cols, 0.5 scale); sheet.py/same recipe crops round the ACTIVE plume union
  (centre +-2.2 half sizes from out/t96b/plumes.json, height = clamp(2.6*unionH, 440, 1280));
  p-<f>.jpg are single-frame org-over-rem crops. Stills for EVERY Done-when frame + all
  consecutive flicker frames are rendered in shots/still at --samples 8: f60 f108 f112 f145
  f150 f198 f214 f228 f246 f262 f285 f328 f339-f349 f372 f384 f396-f412 f458.
- **LOOKED AT (3 of 16)**: q-398-402 (S12 fan: soft body, position/size right, lit left,
  violet lower-right present but LIGHT - see residual), q-343-344 and q-345-346 (S10 burst:
  soft wash over boot/tail with front > 0, rim specks, no heaps). Pixel probe at f402:
  orig (620,600) = (154,162,181) dark slate = the plume's CAST SHADOW on the snow (the
  remake's own rider shadow matches orig at (640,640) = (147,145,169) vs (158,160,183));
  the row's shade colour [0.5,0.44,0.55] linear tops out near sRGB (200,190,205), so the
  remake's violet side is a lighter lavender wash - ACCEPTED residual, T96b does not model
  a plume shadow (decisions s441).

## Next step (in order)

1. **T96b (finish it)**: look at the REMAINING sheets with the read tool: q-60-108,
   q-112-145, q-150-198, q-214-228, q-246-262, q-285-328, q-339-340, q-341-342, q-347-348,
   q-372-384 (ridge + S11 pink tip + clumpy skin), q-406-410, q-458, then flick-339-349 and
   flick-396-412 (no flicker: bodies and specks must move smoothly frame to frame). For each:
   name the three biggest differences, fix the biggest if it is in clouds.js, re-render the
   affected stills (`node tools/film.mjs still fNN ... --samples 8`), rebuild sheets
   (`python3 out/t96b/mksheets.py`). Check the front > 0 rows cover his boots (f214 S08 front
   boot, f344 burst, f372 ridge) and the S11 skin reads clumpy with the pink band only near
   the nose at f372/f384.
2. Full `node tools/film.mjs check` (~90 s, foreground, timeout 400):
   `node tools/film.mjs check > out/check-t96b-s441.log 2>&1; tail -1 out/check-t96b-s441.log`
   - no line that passed at T95d (out/check-t95d-s439.log, 69/69) may fail; colour was already
     a pre-existing fail (12.2/12.3 vs 10) - it may not get much worse. NOTE: the skin/
     contact shader changes touch EVERY skin shot and every board shade (defaults keep them
     identical) - if `skin` or a shade gate moves, suspect uSkinComb/uSkinClump/uPinkTip
     defaults first. The clouds rewrite also removed the old Points system: `spray`/`extra`/
     `sits`/`stay` gates must not move.
3. Then T98 (board stays on the snow until f166 in scene 6), T97 (wool hat), T22.

## Carry-forward gotchas (still apply)

- **s441: the plume quad's world position is uCamPos + rd*uDepth (ray EXTENDED to the row's
  depth); the near-plane point wp.xyz is only a direction source. uInvVP = matrixWorld *
  projectionMatrixInverse. uSeed must stay small (fbm z precision).**
- **s441: the plume sheets are MESHES with .01x.01 geometry - the `stay` gate tracks only
  meshes whose world bbox height exceeds .8 m and skips meshes under F.objects; `extra`/`sits`
  read only named F.objects boxes. Do not "fix" stay by moving the meshes.**
- **s440: identity baselines must be a worktree at the CURRENT HEAD commit** (`git worktree add
  out/wt-head <commit>`, `ln -s ../../reference reference` inside, run the worktree's own
  tools/film.mjs, remove with `--force` after). Never use another run's worktree (/tmp/wt-pre).
- **s439: padBand's taper is a circular plan-cap, 34 % at the free side end and 6 % at the top
  end; a smoothstep shrink over 34 % at BOTH ends makes lens stubs whose pair gap reads 2.5x
  the reference's.** The pads' arc length (0.0633) is correct as the task's shares give it.
- **s438: out/t96-grid.py OUT SCALE [Y0 Y1] f1 f2 ... = 3-column grid, ORIGINAL left / REMAKE
  right per panel, frames row-major; remake read from shots/still/NNNN.jpg (re-render first).**
- **s438: the fountain's veil/grain counts: veil 2409 slots first, grains after, MAX 9000 caps
  the grains (peak emission ~5k). The grains' q lattice must extend 220 px LEFT of the sheet.**
- **s437: __dbg carries scene/camera/THREE/renderer/film handles - JSON.stringify of its entries
  hangs the page. Read named fields only. And a cold Chrome can take > 120 s: give eval calls
  timeout 240.**
- **s436: bridgeLegs3's rim tuck is min(0.02, max(0.008, L*0.25)) - NOT s434's .06 sink.**
- **s435: a standalone FEET-mimicking probe reported DIFFERENT trousers numbers from the
  check's own FEET. Trust `check`'s feet line.**
- **s434: padBand's section multiplies shortArc's px by hw and runs in reverse; tubeRings'
  `closed` flag wraps the section - only the pads pass it. Probe winding with
  out/t95c-padprobe.mjs (signed volume), never by eye.**
- **s434: the old lathes (rider.legs.legL/R) are hidden in BOTH windows; legs2 = tf<50,
  legs3 = tf>=50.**
- **s433: bridgeLegs3 replaces bridgeLegs at tf>=50 for BOTH calls; the old bridge's tuck must
  NOT run at tf>=50. Frames 0-49 keep the old path.**
- **s432: degenerating the S02 bleed band while its ramp is 0 makes `stay` count its first
  full-size frame as a mid-shot appearance. Keep the plane at full size from the shot's first
  frame with its neutral M = 1 canvas.**
- **s431: GLSL ES rejects vec4(vec2, float) - only three components; write vec4(ndc, z, 1.0).**
- **s431: inverse(projection * view) = matrixWorld * inverse(projection); the other order makes
  every unprojected ray miss and the draw call emits NOTHING with no console error.**
- **s431: SHADE_BLOBS.S02 carries 8 ovals; SHADE_MAX is 16 and the grain shader in snow.js
  reads only the first 8.**
- **s430: an A/B with a per-vertex shade ZEROED in the source is the cheapest way to own a dark
  band; pair it with a raycast probe that filters `h.object.isMesh` AND walks the visible chain.**
- **s429: three r187's `Box3.setFromObject`/`expandByObject` does NOT skip invisible nodes.**
- **s428: `compare <frames> --zoom rider` writes shots/compare/Sxx-rider-N.jpg and OVERWRITES
  it on every run - rename after each batch.**
- **s427: the old rider BODY parts (jacketOld, arms, old board slab) are hidden at tf<50; the
  HEAD (headIn) IS visible at tf<32 and again at tf>=50.**
- **s426: stills are 4-digit shots/still/NNNN.jpg, reference frames 3-digit NNN.jpg.**
- **s425: the T42 band's tail collapse makes zero-area triangles; the card interpolates the
  varyings BEYOND their corners - every corner input must be clamped in the fragment.**
- **s424: glitter grains must hug the snow (y <= 0.016) at S02's ~4 deg elevation.**
- **s423: the gate table's width/clothHeight are FACE dims; measure the cloth with a
  FULL-VERTEX projection, never the 8 bbox corners.**
- **s422: paintMat's VSH reads aMul/aMask; ANY geometry under it must carry them or renders
  BLACK.**
- **s421: COLS1.jacket/COLS1.mitten must keep topW 0, edgeStrength2 0, rimStrength 0.**
- **s419: aimHands puts the egg exactly at _at only when the egg offset equals the reach.**
- **s416: the T91c visibility block in applyShot must stay AFTER the pose block.**
- **s414: body.userData.hands must name the VISIBLE variant's mittens; never a material per
  frame.**
- **s413: board canvas colours must go through pc() in body2.js; thickness .019.**
- **s412: the new board hangs as board2s1/board2s2; the OLD slab is board.userData.mesh.**
- **s412: body2.js exports invert/paintMat/bakedGeo/flatMul/flatMask/makeJacket2/makeArm2/
  jacketPaint/ARM/makeLeg2/makeBoot2/trouserPaint/placeLegs2 - reuse them.**
- **s409: riderCentres must keep using cHeadOld for the new head too.**
- **s407: the 3x LANCZOS sheets LIE about small parts: probe pixels with PIL at eval-projected
  coordinates before rebuilding a part.**
- **s406: head2 paint is a ShaderMaterial - shadefill.js skips it.**
- **s405: the tool's head-box walk skips visible=false nodes.**
- **s404: per-shot track/tree overrides live in scripts/gen-background2.mjs;
  reference/background2.json is READ-ONLY.**
- **s399: the `stay` gate measures HORIZONTAL movement only; the tree/hill band is RIGID.**
- **s398: src/sky-corners.js exports SKY_GRID; DO NOT run scripts/solve-sky.mjs.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4; seek() IS async.**
- **s393: N/30*30 lands on N or N+4e-14 - hard [N,N] windows need +-1e-6 epsilon.**
- **s389: thingH measured; scale = H/thingH is exact.**
- **s386: before bisecting a shader gate, MEASURE its input in JS first.**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the include NAME.**
- **s382: compare's banner2027 box is NOT the visible-mesh projection; trust compare/check.**
- **s381: a pose/occlusion flag read on a compare sheet (0.5 scale) can be false - verify
  full-res.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping.**
- **s376: fountain/furrows scratch regions are BASE = [0,3000,6000]; point sizes are PIXELS.**
- **s375: GLSL in src/*.js AND any .mjs generator lives inside JS strings - a backtick anywhere
  in a shader or comment terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST - run it as the LAST step of any snow-skin/oval change.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; traverse probes must filter
  .visible along the parent chain and skip Sprites; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; `compare`/`still` take f-PREFIXED
  frames; still writes shots/still/NNNN.jpg. Render is 720x1280 portrait.**
- **s365: `alike` cap is 2 misses. s367: a 6 px shader feature is invisible in 360x640 JPEG
  sheets.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles
  GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0
  kills fill; userData.nofill skips; noCut keeps full albedo; materials already having emissive
  are SKIPPED; MeshBasicMaterial is never touched; a mapped material's fill colour is frozen at
  init.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot is a miss
  (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox.**
- **The `trees`/`forest`/`skyline` gates as in earlier handoffs.**
- **tools/film.mjs eval takes ONE expression (it wraps the argument in parens): write probes as
  `(async () => { ... })()`. window.__dbg carries scene/camera/THREE/renderer/film for probes;
  window.__film has seek/objects/rings; window.__rig carries {modules, rider}; window.__fountain
  and window.__clouds / __furrows are debug handles. A Raycaster over the scene needs
  `rc.camera = camera`. To get a PNG out of an eval: OffscreenCanvas + convertToBlob + btoa.**
- **out/t92-sheet.py: `python3 out/t92-sheet.py OUT stack|side SCALE [X0 Y0 X1 Y1] f1 f2 ...` -
  original above/left, remake below/right; remake read from shots/still/NNNN.jpg (re-render
  first).**

## Residuals accepted, not tasks

- s441 -> T96b is [~]: ~14 Done-when sheets + both flicker grids not looked at; full check not
  run; the f402 violet wash is lighter than the original's (the original's dark slate is the
  plume's cast shadow on the snow, unmodelled); the remake's burst wash at f344 is thinner
  than the original's dense spray; the remake's S12 pull-back and rider-size residuals below
  stand.
- s440 -> T96b design proven on f402; per-row side vectors are measured asymmetries, not a
  global light direction (row 0 lights upper-right under this convention - trust the sheet).
- s439 -> at f150 (S06) the remake's board/boot yaw turns the strapped instep away from the
  camera where the original's shows it; at f66/f225 the remake's pads read a touch stubbier and
  its boot reads smaller at f225 (per-shot rider-size residual).
- s438 -> at f350-352 the original's fountain column is soft out-of-focus blobs while the
  remake's grains read sharper; the remake's column at f352 reaches ~100 px lower; at f348 the
  furrows shadow wedge starts ~20-70 px right of the original's; the veil reads smoother.
- s436 -> the S12 (<418) boots read saturated navy where the original's read grey-blue; the
  remake's S12 pull-back starts ~4 frames later; the remake's board shows crisp snowflake/
  pinstripe pattern where the original's reads plainer at some angles.
- s435 -> the soleDarkMat #241a1a renders a mid-brown slab where the original's sole reads
  near-black; at some angles the trouser reads as one fused mass (f84/142); the trouser bulge
  reads rounder/larger at f441/496.
- s435 -> the feet gate passes with 6 bad of 88 (limit 7.04): 211, 426, 435, 444, 483, 516.
  Do not add jacket coverage over the boots without re-checking.
- s434 -> the ankle pad's 2.1-rad arc is centred on the toe, so from rear-side frames only its
  rounded ends read; the spec's arc is kept.
- s432 -> the f44 y738-750 field's spread reads sd 18.9 against the wanted 10: the field
  straddles the hard fir-to-skirt edge at row ~738.
- s431 -> the remake's S02 background trees read sharper than the original's blurred masses;
  the tree foot line sits ~10 px lower.
- s430 -> the dark crescent beside the muzzle on strong-yaw frames.
- s429 -> the headphone ring glows cyan at f58/f66/f125; the goggle lens veil reads milky; the
  T relief reads crisper. `joined` flags 2 of 257 frames (cap 5).
- s428 -> the original keeps a brighter teal goggle/hood rim at f470 than the spec .30.
- s427 -> the old jacket keeps its two drawcords and the zip puller; the f129 toothed zip.
- s426 -> the old string dots sit over the snow.
- s424 -> f38's lower glitter-crop band reads smoother; two pre-existing fixed bright dots at
  f38 (~152,952)/(~180,973).
- s423 -> the sun glow keeps +16/255 at 80-140 px; scene-1 powder fan clumpier; scene-1/2 trees
  darker/greener.
- s421 -> at f42 the right gradient / hem-roll salmon reads ~1.3x stronger.
- PRE-EXISTING: the rider reads ~1.1-1.18x large at the S01/S02 keys; at f42 the jacket
  silhouette sits ~8 px right; banner2026 at f0 projects ~35 px higher and ~33 px taller;
  S12 393-397 the rider reads larger/closer than the original's mid-pull-back; S10 by-shot
  place 3.6% (bell out of picture at 327/333).

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white;
do not "fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **s441: out/t96b/mksheets.py (q-*.jpg pairs + flick-*.jpg grids), out/t96b/sheet.py,
  out/t96b/plumes.json (dump of src/plumesdata.js), out/t96b/p-*.jpg single-frame crops,
  out/t96b/q-*.jpg, out/t96b/flick-339-349.jpg, out/t96b/flick-396-412.jpg,
  out/t96b/probe1.js (the corner-unproject probe).**
- **s440: out/t96b/ref-066/104/344/347/372/378/384/402-*.jpg (original plume crops);
  src/plumesdata.js + scripts/make-plumesdata.mjs (committed).**
- **s439: out/t95d/sheet.py, sheet-*.jpg, padprobe.mjs, wt-head-*.jpg,
  check-t95d-base.log and check-t95d-s439.log (69/69).**
- **s438: out/t96-grid.py, sheet-j1/j2/grooves.jpg, cmp-lip.png, veilcalc.mjs,
  check-t96-s438.log (69/69).**
- **s437: out/t96/ref-full-344-361.jpg, ref-348-groove.jpg, ref-346-shadow.jpg,
  ref-350/357-fountain.jpg, check-t96-base.log and check-t96-wip.log (69/69).**
- **s436: out/t95c/jump-340-361.jpg + jump-392-418.jpg, cut-393-400.jpg,
  rm-354/360/372/381.jpg, check-t95c-s436.log (69/69).**
- **s435: out/t95c-legbox.js + .json, out/t95c-legs-sheet.py, out/t95c-probe-feet5.js,
  check-t95c-s435b/c/s436.log.**
- **s434: out/t95c-padprobe.mjs, out/t95c-probe-legs.js, out/t95c-probe-hem.js.**
- **Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t 2.8` (seek is ASYNC; --t
  takes SECONDS or fN; timeout 240). `still fN --samples N` (several frames in ONE call),
  `compare Sxx`, `strip`, `object <name>`, `check` ~90 s, timeout 400, write out/check-*.log.**
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; keys exist only at measured key
  frames. shots/ and reference/frames NOT in git.