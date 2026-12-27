# Handoff

## Current state (session 354 end)

**T74 is [x] DONE.** Full check: **ALL 69 PASS / 0 FAIL** (out/check-t74-s354.log), no console errors.
That beats the s353 base (68/1): `alike` passes (2 of 8 misses = bauble+bell, the tolerated baseline;
the s353 stocking fillCol #4c0022 fixed its third miss) AND `cloth` passes (boots #3b4177 vs #314371).
Colour mean 6.0 / worst 13.6.

What this session did (one commit on top of f4601cc): the boot cloth regression was a **HUE** error,
not brightness. Claude's per-shot factor table (S07 2.4 / S08 2.1 / S09 2.1 / S10 1.52 / S14 1.55 /
S15 1.45 ...) was tuned on the OLD slipper boots; on the new T74 boots it over-brightened them (pooled
boot median 16 Lab, fail). Measured with out/t74/measure.py (replays the gate's dots()->pct(.5)->lab()
on the 19 cloth frames; it reproduced the check to the digit): the pooled error was R+9, G-3, B+13 -
a hue shift. A per-material SCALAR factor scales R,G,B together and cannot fix hue; every scalar cut I
tried lowered G (the weak channel) and made it worse (flat 11.4 -> reduced 12.4). The fix is the base
albedo in capybara.js: shortUpMat + shaftMat setRGB (0.011,0.018,0.058) -> **(0.011,0.020,0.040)**
(G up, B down). With **FLAT factors** (T74_BOOT_F kept, all 1.0; t74BootF's S12/S15 steps return
T74_ONE3) the pooled median is **6.5 Lab** and S08/S10 land within 2-6 of their per-shot targets.
Done-when 3x sheets looked at (compare f60 f204 f309 f354 f459 f501 f512 f516 --zoom rider ->
shots/compare/moments-rider-{1,2}.jpg): closed boot + shaft, trousers running into it, fat white
petal flakes, side-turn showing the far boot's back, and in the leap (f512/f516) the rider as large
and as far right as the original. Reasoning in .ai/decisions.md s354.

## NEXT STEP (session 355) - T75, then T76, then T21, T47, T22, in file order; do not start early

NOTE: T75/T76 were added from outside the loop DURING session 354 and sit BEFORE T21 in tasks.md, so
the loop's "first [ ] task" is T75. The s353 handoff's "T21 next" predates them.

T75 Gift, snowman, bauble and hat up close as measured (tasks.md line ~3811): rebuild the four models
new, each in its own file, keep the exported function names and `userData.label`; the old parts go.
Look first at f54 f60 f72 f96 f102 f114 f144 f163 f372 f384 beside the original at 3x (gift lid is a
pillow, snowman flat, bauble thin bands, hat a plain cone). T76 (line ~3830) follows and reuses T75's
helpers (TURNED, RIBBON, KNIT, MOTTLES): bell, wreath, stocking cuff, house new, at f273 f282 f291
f200 f315 f321 f327 f345 f366 f444 f454 f459.

T21 (as T19: look at the compare/strip sheets shot by shot and fix what they show). Carried notes:
- f504-f510 the original's head is IN FRONT of the 2027 banner, ours hidden behind it; S15 f503-507
  head behind the banner too (the banner is further away in the original).
- S14 476-481 the tree-row band sits at the top of the picture where the original is pure snow.
- S13 arms read horizontal where the original hangs them ~45 deg lower.
- S15 hop board y-59..-65 at 504/507 and the 513 board-off-feet stay until T15's spray masks them.
- S12 f426-454 the grey area has a hard straight edge (original: soft tree-shadow bands); S12 f426 a
  pale thin V line runs from him down-right (his track leaves a 10 px furrow).
- S16 f528 the cloth should reach edge-to-edge y 280-552 with matt gold letters and presents above;
  ours lies higher y 128-379 with white letters; from f534 on the two agree.
Do NOT re-open T74's boots/board: the albedo + flat-factor state is calibrated (pooled 6.5). If a
later change moves cloth, run out/t74/measure.py first - it is far faster than a full check.

## Carry-forward gotchas (still apply)

- **s354: the cloth gate's boot median is a HUE-sensitive pooled median (index 76 of 152 dots). A
  per-material SCALAR factor cannot fix a hue error; the albedo (capybara.js shortUpMat/shaftMat
  setRGB) is the hue lever. Current calibrated state: albedo (0.011,0.020,0.040) + FLAT factors.
  Do NOT re-inflate T74_BOOT_F without re-running out/t74/measure.py.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30 (probe with F.seek(N/30)). Boot
  factors are PER MATERIAL (up/shaft/dark), not per channel. The side-turn's far-boot test is world
  distance to camera.position; its sign flips with geometry (f174 +1.15, f198 -1.15) - both correct.**
- **s354: the check's `alike` gate allows 2 misses of 8 things; the s354 state has exactly 2
  (bauble+bell) = PASS. The stocking fillCol #4c0022 is what keeps stocking off the miss list.**
- **s352: the trouser cut is a BODY-SPACE shader discard on pantsMat (uInvBody), not the world
  trouserClipPlane - the plane is inert; updateTrouserCut is called from main.js after the rider is
  placed. Shadows are NOT clipped by the discard. bridgeLegs' 3rd arg is LEAN (hemAt[2]/30 clamped).
  The closing ball at each leg's lower end is `lg.userData.ball`, scaled back in bridgeLegs.**
- **s351: white toe band strips use shortN/shortArc of SHORT_ROWS; the shaft group scales in y only
  (origin at the shaft's bottom, boot-local y 0.046), piping rings carry scale.set(1, 1.08, 1).**
- **s350: applyLight's else branch resets specularIntensity to .3 on the four cloth materials;
  applyRiderT73/T74 must stay AFTER applyLight+applyGlow; t73/t74/earT73 bases saved at init before
  any factor runs.**
- **s349: e2 = e1 x axis in updateNeckTube; neckMat #171948; shear group holds jacket/hem/collar/
  furn/arms; eyes renderOrder 2; noRecv honoured by init shadow loops.**
- **s347: T73 factors = per-material scalar on colour AND fill; Boot CLOTH points in check.json are
  noisy - verify boots by eye at 3x.**
- **s345: T72 cap is the seven-ball heap; do NOT revive MAP_CAP/lathe.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius, carry T=17.2; mapthings colours are
  SEEN triples backgraded through bg(); paint() applies bg() itself.**
- **s343: S10 pose owned by pose.js + hemtrack.js + headcalm.js + riderdata.js; edit the tables.**
- **s342: probe Box3 of objects[name] wrapper MUST skip Sprites; banner2026 object = CLOTH ALONE.**
- **s341: S02 rider shadow side darker by design; s02.js fill lift is the ceiling.**
- **s340: spray gate at 3-frame cap; plume n FINAL 700; full check after every S15 powder edit.**
- **s339: powder pools - COUNT is the lever; s15 group children [0] band [1] patch [2] apron [3]
  clumps.**
- **s338: T64 levers in trail.js update() behind kb; uOffK DEAD.**
- **s337: defocus disc ~15 px; `flat` is a reserved GLSL keyword.**
- **s332: paint() applies bg() itself - callbacks return DISPLAY 0-255.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.
  (The s354 boot albedo G/R = 1.8, safely above.)**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; idempotent; MeshBasicMaterial not filled; shadeFill runs at init
  AFTER makeCapybara; userData.fillEm remembers the fill's emissive for per-shot restores.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is
  a miss (cap 2).**
- **S12 forest wall CLOSED (s269); s262 shade calibration load-bearing.**

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15; field AT solution for S12/S15/S01/S02 - do not re-run for their
  colour. solve-sky: ONLY=Sxx ROUNDS=n; S01 keys 0/9/21/31, S02 keys 32/49 are the T52 table;
  others frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t74/measure.py**: replays the cloth gate's dots()/pct(.5)/lab() on the 19 cloth frames from
  shots/still/*.jpg; prints per-frame boot dot classes (boot/snow/dark), per-shot and pooled medians
  and the pooled Lab distance (limit 13). Render the frames first with
  `still f21 f39 ... f510 --samples 4`. FAR faster than a full check for cloth iteration.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; t is SECONDS at FPS=30). THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>; window.__rig.rider is the
  rider handle.
- `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]` or
  `compare f60 f204 ... --zoom rider` (sheets land in shots/compare/, not in git); `compare f60 f66
  --boxes`; `strip Sxx`; `object <name>`; `check` authoritative ~2 min, timeout 240-400, write
  out/check-*.log. Cloth-gate replica: out/t74/measure.py (this session) / scripts/t15n2-cloth.py.
- out/t74/: reference crops refz-{204,354,435,459,501,512,516}.png and ref-*.png (bottom halves) -
  the T74 look targets; measure.py + main.js.bak-s354 also live here.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - never grep raw; use python json. shots/ and reference/frames/
  NOT in git.

## Residuals accepted, not tasks

- Boot per-shot medians S06 11.3 / S12 12.8 off target (hue/contamination a scalar cannot fix);
  S09/S15 boot dots partly snow/banner (noisy gate points). Pooled is 6.5, 3x reads right.
- S16/S17 map trees, wreath bows/leaf fringe, S09 far banner ~65 px low, S09 snowman stubbier, S07
  186 stocking sweep, S07 170 head x1.17, S02 rider shadow side, S05 head tilt, S06 pop, S10 354
  raised arm length, S10 348 goggle lens hides, S11 361/366 sky top, dark-band floor, cap scallops,
  bloom spike, gate-stand-in shadow, 2027 gate shadow, gift bow, house size, map wreath band, T64
  far grains, S15 band/plume residuals, f540 post-tip, f354 rust hem cap + dotted sleeve stripe,
  S07 f204 boots read bluer than the original's grey-blue at 1 frame.