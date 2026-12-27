# Handoff

## Current state (session 350 end)

**T73 is [x] DONE.** Build side (s348/s349) + the main.js drivers (s350) are all in and committed;
tree clean at handoff. Full check out/check-t73-s350.log = 69 PASS / 0 FAIL, exit 0. Per-shot colour
within +-0.4 of the s347 baseline everywhere (S05 12.8 -> 12.4 is the pre-existing pose residual,
T09/T21). The done-when sheets were looked at: compare f162 f192 f204 f211 f249 f309 f345 f450 f501
(moments-1/2/3.jpg) + compare f354 and compare f354 --zoom rider: heads look the same way with the
same outline, the hood ball stands off the shoulders with the soft dark crease, f354 leans away
with the arm up and the board's underside showing.

What landed this session (src/main.js only, one commit 8a1bf3a + the docs commit):
- import hiddenShare from riderdata.js; the T73 tables typed near the top (T73_F factor triples
  [jacket, hood, neck], T73_BROW per shot, T73_GOG [f,k,c,g], T73_ROLL, T73_EAR, plus t73Row -
  linear interpolation of every column of a key table, clamped, scratch _t73o).
- applyLight: S02 branch sets jacketMat color #242955 + emissive #34394e x .45 + specularIntensity 1
  and gives hood/neck/hoodRollMat the same tone + spec 1 (the t33Base save stays, unread). The else
  branch multiplies the init-saved t73 bases ({color, fillEm}) by the factor triple on colour AND
  fill, emissiveIntensity 1, specularIntensity .3 on all four; hoodRollMat follows the HOOD factor;
  factor-1 shots reproduce the old t15n2/T33 restore exactly.
- Init shadow loops honour userData.noRecv (both the mound loop and the T04 loop); the t73 bases
  and rider.earT73 are saved ONCE after the shadeFill loop, before any shot's factor can leak.
- applyRiderT73(mod, tf) runs right after applyGlow(t) inside applyShot (i.e. AFTER applyLight):
  brow strength from faceGeo.userData {wb,ws} rewrites the face colour attribute; goggleGlowMat
  color = k(1-.75c), k(.88+.32c), k(1.08+.10c)(1-.25g); goggleRimMat.opacity = .5 + .3*smooth01(
  (tf-205)/17); hoodRollMat.emissive += (.022,.082,.072)*tab (adds on top of applyLight's write -
  applyLight rewrites it every frame, so nothing accumulates); earSkinMat color AND fillEm scaled
  by (k^.8, k, k).
- Hidden mittens inside the rider-visible gate just before handsAt: arm.position.x = s*(.120 -
  .036*hid), arm.scale.setScalar(1 - .22*hid), hd.hid = hid passed into aimHands (it reads data.hid).

## NEXT STEP (session 351) - T74, the boots, trousers and board

T74 is the first open task. Read its entry in .ai/tasks.md in full (PART 1 boots rows + shafts +
straps, PART 2 trousers into the shafts, then the board and the leap parts below it). Order: look
first at f60 f84 f162 f204 f309 f330 f354 f435 f459 f501 f516 beside the original at 3x FROM THE
HEM DOWN (compare fN --zoom rider), then type every part before judging any check (the numbers
belong together), then the done-when sheets and a full check (timeout 240-400, write
out/check-t74-sNNN.log). The boot stand-in is `setBootStyle(rider, tall, cap)` - the tall variant
only f<50; T74 PART 1 is the SHORT boot (f50 on) which is what nearly all frames show.

Then T21 (review S12 to S17), T47 (contact ring grey slab under S12's high camera), T22 (final
review). Do not start them early.

## Carry-forward gotchas (still apply)

- **s350: the else branch of applyLight MUST reset specularIntensity to .3 on all four cloth
  materials (S02's 1 leaks otherwise); hoodRollMat follows the HOOD factor and S02's tone (before
  s348 it WAS hoodMat); applyRiderT73 must stay AFTER applyLight+applyGlow (the roll glow adds on
  top, never accumulates); t73/earT73 bases are saved at init before any factor runs.**
- **s349: e2 = e1 x axis (NOT axis x e1) in updateNeckTube. neckMat is #171948 (the dark cloth);
  the factor triple's third value applies to it. goggleGlowMat hoisted with `let`; only the
  material returned. The shear group holds jacket/hem/collar/furn/arms; hemMark + hemCap stay on
  body. aimHands reads data.hid; riderdata exports hiddenShare. f354's rust hem mass = the PART 8
  lining cap (#24100f) in the warm sun - the task's number, left as is; the dotted band on the
  raised arm at 354 = the PART 9 sleeve stripes edge-on, left as is.**
- **s348: the collar is hoodMat and hoodMat's definition is up next to jacketMat. hoodRollMat =
  hoodMat.clone() made pre-shadeFill (r187 Material.copy deep-copies userData, so the clone carries
  fillT/fillCol and shadeFill fills it separately - main.js saves its t73 base). stretchBack
  anchored at z=-0.005. hemCap liningMat #24100f radius .147 (no factor). Hood ball back 1.22
  stretched; pose headScale table carries 17 frames. Eyes transparent + renderOrder 2; face/muzzle
  userData.noRecv honoured by the init shadow loop. VSH = new VLO reversed.**
- **s347: T73 factors = per-material scalar on colour AND fill; "dark #171948" = neck tube cloth;
  S02 untouched except the explicit #242955 + spec 1. Boot CLOTH points in check.json are noisy -
  verify T74 boots by eye at 3x.**
- **s345: T72 cap is the seven-ball heap; do NOT revive MAP_CAP/lathe.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius, carry T=17.2. mapthings colours are
  SEEN triples backgraded through bg(); paint() applies bg() itself.**
- **s343: S10 pose owned by pose.js + hemtrack.js + headcalm.js + riderdata.js; edit the tables,
  not channels.**
- **s342: probe Box3 of objects[name] wrapper MUST skip Sprites. banner2026 object = CLOTH ALONE.**
- **s341: S02 rider shadow side darker by design; s02.js fill lift is the ceiling.**
- **s340: spray gate at 3-frame cap; plume n FINAL 700; full check after every S15 powder edit.**
- **s339: powder pools - COUNT is the lever; s15 group children [0] band [1] patch [2] apron [3]
  clumps.**
- **s338: T64 levers in trail.js update() behind kb; uOffK DEAD.**
- **s337: defocus disc ~15 px; `flat` is a reserved GLSL keyword.**
- **s332: paint() applies bg() itself - callbacks return DISPLAY 0-255.**
- **s330/s329/s324/s315/s312/s309:** as in earlier handoffs (house porch, gift bow, map light line
  in s16+s17, map gates cast no shadow, patch mesh position.count 45451, rightside rule).
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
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

- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; the eval tool ALREADY seeks to --t before the
  expression; a second internal seek with a wrong/NaN t corrupts the frame). THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; window.__fx.dbg = point pools;
  window.__trail.path unextended. F.objects.<name> = wrapper.
- `still fN --samples N` (f-prefix REQUIRED; multiple frames in ONE call); `compare Sxx [--zoom
  rider]`; `compare f60 f66 --boxes`; `strip Sxx`; `object <name>`; `check` authoritative ~2 min,
  timeout 240-400, write out/check-*.log. Cloth-gate replica: scripts/t15n2-cloth.py (reads
  out/t73-pos.json + shots/still/).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - never grep raw; use python json. shots/ and
  reference/frames/ NOT in git.

## Residuals accepted, not tasks

- S16/S17 map trees, wreath bows/leaf fringe, S09 far banner ~65 px low, S09 snowman stubbier, S07
  186 stocking sweep, S07 170 head x1.17, S02 rider shadow side, S05 head tilt, S06 pop, S10 354
  raised arm length, S10 348 goggle lens hides, S11 361/366 sky top, dark-band floor, cap scallops,
  bloom spike, gate-stand-in shadow, 2027 gate shadow, gift bow, house size, map wreath band, T64
  far grains, S15 band/plume residuals, f540 post-tip, f354 rust hem cap + dotted sleeve stripe
  (both the task's own numbers).