# Handoff

## Current state (session 153 end)

**T25 is [~] PARTIAL: analysis done, NO source change yet.** This session measured everything and
computed the fixes; nothing was typed, so the tree is exactly session 152's (d09dcb2) plus
scripts/t25-under.py (the gate's `under()` replicated in Python for the original frames) and
out/t25-s04.jpg / out/t25-s06.jpg / out/t25-s15.jpg (original montages) / out/check-t25-s153-base.log.

Baseline (out/check-t25-s153-base.log): 14 of 58 fail = there, touch (T25) + behind, extra, track
(T15z) + skyline (T15o) + pines, shade, backdrop, colour (T15n/T05c-ish) + alike, map, sharp,
furrow (T15t/T15r). Everything else passes, incl. lean, slope, ground, boots, place, between,
front, seen, steady, face, portrait, player 60. S01 boardYaw 1.55 / boardPitch 0.115 (s148) still
typed: lean PASS (1 miss of 64), slope PASS (the 2 allowed = S15 498/501 end-on). Do NOT re-solve
them; verify they still pass after the contact patch.

### T25 `there` - measured, fixes computed (unverified)

The gate (tools/film.mjs ~line 472) interpolates the head-box centre (720x1280, `covered.head`
counts) between consecutive key frames PLUS keys.json `way` waypoints (only 493-497 exist), and
compares the remake's head centre (TURNS T[14] = `(s.x+1)*360, (1-s.y)*640` of NDC = full res) at
EVERY frame; >12% of picture height (153.6 px) fails, 6 may. Eval probe one-liner (head bbox centre
projected): `node tools/film.mjs eval "(async () => { const F = window.__film, V = F.camera.position.constructor, out = []; for (const f of [90,93,96,99,102,135,136,137,138,141,144,492,493,494,495,496,497,498]) { await F.seek(f/30, {samples:1}); const h = F.objects.head; h.updateWorldMatrix(true,true); const inv = h.matrixWorld.clone().invert(); const a = new V(1e9,1e9,1e9), z = new V(-1e9,-1e9,-1e9), v = new V(); h.traverse(m => { const p = m.isMesh && m.visible && m.geometry?.attributes.position; if (!p) return; for (let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); a.min(v); z.max(v);} }); const c = a.add(z).multiplyScalar(.5).applyMatrix4(h.matrixWorld); const s = c.project(F.camera); out.push(f+':'+Math.round((s.x+1)*360)+','+Math.round((1-s.y)*640)); } return out.join(' '); })()"`

Measured remake -> target (gate line): S04 90:245,522->275,517 ok; 93:17,533->238,528; 96:-165,555
->201,538; 99:106,556->260,564; 102:320,579->319,589 ok. S06 135:598,552->261,535; 136:565->283;
137:535->304; 138:505,536->326,512; 141:416->334 ok; 144:351,536->341,543 ok. S15 492:517,567->505
ok; 493:428,567->148,555; 494:235,570->72,558; 495:11->51 ok; 496:47->34 ok; 497:239->119 ok;
498:274->271 ok.

Computed fixes (smoothstep track math by hand; VERIFY with the probe after typing):
- S04 (src/shots/s04.js rider.pos): key 96 [-0.45,0,-7.4] -> [0.37,0,-7.9]. The original's rider at
  93-99 is BEHIND the snowman (place snowman 96 = [0.55,0,-7.48], screen box [112,444,421,835]);
  the remake's rider at x-0.45 is 1 m left of it = off-screen. Predicted heads with the new key:
  93:243 94:227 95:194 97:221 98:238 99:271 (all within 153 px). Safety: front gate allows the
  snowman in front at 88-104 (FRONT in film.mjs); seen hides things so the rider stays visible;
  between/place/size/shape do not measure the rider at 93-99/96 (original has no rider box there,
  only covered.head); posture/rider size likewise.
- S06 (src/shots/s06.js rider.pos): key 135 [0.3,0,-5.6] -> [-0.52,0,-5.6] AND add key 138
  [-0.22,0,-5.6] (the bauble is at [-0.3,0,-4.85] stationary 135-156; the original's rider comes
  out from behind it left-to-right: head 261->326->341). Predicted: 135:258 136:273 137:313
  138:327 141:357 (144 unchanged, passes). front allows the bauble 134-156.
- S15 (src/shots/s15.js): the head sweep 505->148->72->51->34->119->271 over 492-498 is mostly a
  CAMERA pan (look x 1.61@492 -> 4.8@495 -> 0.58@497); the remake's pan is too slow at the start
  (493:428). 493-497 are NOT key frames (no place/horizon/extra gate there) so the cam look track
  is free between 492 and 495: ADD look keys at 493 and 494 (first guess [3.9,0.5,21.5] and
  [4.6,0.4,19.5], then iterate with the probe). Watch 495/496/497 after the change (they pass now
  with 40/13/120 px margin; pushing the pan further left moves them left too). Rider pos keys at
  493-497 may also be pulled left if the look keys alone are not enough - but try look first; the
  banner2027 (z 23.6, x -0.29) must stay OUT of frame at 493-496 (T03e) - panning RIGHT pushes it
  further out, panning left would bring it in.

### T25 `touch` - recipe understood, implementation planned (not started)

Gate (film.mjs ~485): per key frame f<=500, for the board (on-snow frames only) and each thing with
an uncut original box >=60 px: `under()` on the original box and on the remake's measured box;
counted when the original o >= 12; fails when m < 0.5*o; board needs <=14 fails of 47, things <=9
of 31. `under()` (board): scan UP from below the box for the first row with a>28 && -12<b<32
(the crimson board bottom edge), near = median L of rows y+4..y+4+max(3,0.03w), far = median L of
rows y+0.33w..+0.17w below it, m = far-near. Things: near = min over rows y+3..y+3+max(8,0.05w),
far = median of rows y+0.28w..y+0.4w. scripts/t25-under.py replicates it on the original: the
original's near band (the few px right below the board's bottom edge) is L 9-45 - a dark WARM
contact edge hugging the edge - far ~84-88; o per frame 13-74 (the fail list in the baseline log
gives m vs o for all 47 board + 29 thing frames). The remake today measures m 0-4.
So: dark snow must start AT the object's screen-bottom edge and fade within ~0.1-0.3 m beyond it
(4-14 px below the edge at 4-7 m depth is 0.08-0.3 m of snow). The task recipe: board rectangle
0.8 L x 0.9 W at the board's place and direction, inside multiply albedo (0.16,0.15,0.24), outside
fade 0.7 exp(-d/0.06)+0.3 exp(-d/0.22), gone at height 0.45 in a jump; things: foot shifted
0.2 h TOWARDS THE CAMERA, multiply (0.09,0.08,0.14), fade 0.8 exp(-d/(0.22 h))+0.2 exp(-d/(0.6 h));
sink things 0.02 h (bauble, snowman 0.05 h). An outside trial passed touch 40/47 + 26/31 with
player 60. My px<->world estimate says the literal rectangle edge (0.45 W = 0.099 m ~ the board's
half width) leaves the measured band at fade 0.08-0.6 - i.e. possibly too little dark right at the
edge; if the first check shows m still short, widen the rectangle (e.g. 1.0 W, or shift its centre
0.05-0.1 m camera-ward) or lengthen the 0.06 fade - iterate on the touch line, do not guess.
Implementation: src/scene.js groundMat.onBeforeCompile already has vWPos and a map_fragment hook
(the grain block) - add the contact multiply there; uniforms created in buildScene() and returned
so main.js can write them each frame; in src/main.js applyShot AFTER the T10b ground trick
(lines ~569-597, whose walk already computes the board's lowest point h - reuse it for the jump
fade strength = clamp(1-h/0.45,0,1)) write the board patch from rider.board's post-trick world
matrix (centre xz, horizontal length axis, halfLen = 0.4*len, halfW = 0.45*wid); for the things
write one vec4 (cx, cz, h, active) per visible cast object (main.js `objects`, visibility set at
line ~387 from mod.cast; positions from mod.place at ~389-391 - add the sink there:
position.y -= 0.02*h, 0.05*h for bauble/snowman; centre = foot + 0.2*h towards camera.position in
xz). Skip banners. GLSL: loop the thing slots with an active flag and an early-out on distance.
Perf: player needs >=50 fps at samples 1 - keep the loop cheap (exp only when active and near).

Done when (unchanged): check passes touch, there, slope, lean, ground, boots, place, between,
front, seen, steady, face, portrait, player; strip S01, compare S04 S06 and
still f21 f84 f138 f300 f393 --samples 16 looked at with one question: does anything hover?
After ANY material/geometry change that touches a thing's pixels run the FULL check and read the
things line (chaotic k-means basins, sits at exactly 12).

## What the next session does (in order)

1. T25 (the [~] task): type the three rider-track fixes (S04 pos 96; S06 pos 135 + new 138; S15
   look 493/494), verify with the eval probe above (targets in the `there` section), then build
   the contact shade per the `touch` section, then the FULL check (~4-5 min, foreground, timeout
   600) and iterate touch/there until both pass and nothing that passed at baseline fails; then
   the done-when sheets (strip S01, compare S04 S06, stills). If S15's look keys fight the banner
   or 495-497, fall back to pulling the rider pos keys at 493/494 left instead (head targets are
   the only constraint; 495-497 have margin).
2. Then, in file order: T15n (shade/sky/S02/backdrop/pines/colour), T15o (skyline), T15z
   (behind/extra/track), T15t (alike + lettering), T15r (map/sharp/furrow).
3. `alike` 8/8 (cap 2) is the worst pre-existing line; its worst cells are per-cell colour
   mismatches of the PROPS in their boxes (gift 9.1/7.5, snowman 14.6/10.5, bauble 15.3/12,
   stocking 9.8/8, bell 13.7/10.5, wreath 13.3/10, beanie 8.5/6.5, house 13.3/9.5) - T15t owns it.

## Gate semantics that decide work (verified by reading tools/film.mjs)

- there: head centre vs the straight line between key-frame head centres + keys.json `way`
  (493-497), every frame, 153.6 px cap, 6 misses. `between` (9% cap, 9 misses) only measures names
  boxed at BOTH keys of a pair - it never constrains the rider at S04 93-99 / S06 135-138.
- touch: see above; LIMIT.touch 0.5, touchFrom 12, touchShare 0.7.
- feet: per key frame (f <= 516, boot px >= 60): a = boot px not covered by body+legs / boot px >=
  0.65, b = trouser px / boot px >= 0.12; at least 92% may show (<= 7 of 96). HEAD is a child of
  body => counts as body coverage. The gate's regime needs the warm-up recipe for
  scripts/feet-probe.js (warm-up sweep OUTSIDE the probe, in the same eval, with
  `window.__NOWARM = 1`; hooks `window.__VP` re-solve trouser sy/sxz + torso sj;
  `__NOHOOK = 1` = shipped geometry - THIS is what measures the shipped config, because the probe's
  default __VP margin 0.02 is stale: shipped is 0.05 on legs L > 0.20; or pass
  __VP = {marginHi: 0.05, Lhi: 0.2}). scripts/feet-gate.js reads the fresh regime and ranks variants
  wrongly - never use it for marginal frames. feet-cover.js = occlusion breakdown (which group
  covers the boots), WORKS: paint then SEEK again.
- things: per-thing colour shares in its box over all its key frames (mixAdd pools 20x20 LAB samples
  of the centre 80% of each key frame box; original box from keys.json, remake box measured); <= 12
  wrong entries (lack: remake share < .5x original's; extra: original share < .4x remake's) over 8
  things. Rider pixels inside a thing's box count. BASE SITS AT EXACTLY 12: ANY pixel change anywhere
  in a thing's box can flip an entry (chaotic k-means basins; session 150's 2-5 pool pixels at
  f231/239/240 flipped it). After ANY material/geometry change that touches a thing's pixels, run
  the FULL check and read the things line - do not trust replicas.
- neck: WITH body.userData.neck: k/nm in [0.7,1.12] AND |c-nc| <= 0.2*nm. Clean.
- build: q0 = hem->head-middle / hw p85 in [1.05,1.3] (now 1.13); q1 p90 [0.6,0.85] (now 0.61);
  q2 boots p50 [0.24,0.42] (now 0.33). The crouch frames are the LOW tail, so percentiles have room.
- legs/build/neck read `body.userData.hem` (the JACKET hem mark), never the trouser: trouser
  sy/sxz/margin changes cannot move them. cloth samples trousers "halfway between the hem and the
  top of each boot" - a margin that shortens the stub can move that sample (cloth PASSes now).
- face: T within 0.13 of the head box + tilt 15, >= 88% overall AND <= 1/3 per shot. PASS 85/85.
- alike: per-thing cell-by-cell colour distance in its own box, <= 2 of 8 may miss (currently 8 miss,
  T15t). portrait: 10.5 vs 11.2. skin/cloth/goggles/lens/stance/front/seen PASS.
- Gates that fail until their task runs (do not read as regressions): behind/extra/track (T15z),
  skyline (T15o), pines/shade/backdrop/colour-sky (T15n/T05c), alike/map/sharp/furrow (T15t/T15r),
  colour (T05c-ish), there/touch (T25).

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-solve
  after ANY head-affecting geometry change (scripts/solve-head.mjs FULL + scripts/type-head.mjs;
  NEVER --only before typing). The sj remap does NOT move the head (head slide untouched).
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set;
  watch face/portrait/place/skin/neck/things/lean/slope/there/touch.
- The chest rule's board half-flip (phi > TOE_MAX 80 deg, fix 28 deg) rotates rider.board - sensitive
  to the body origin O and the jacket axis u. Any u change can toggle it.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes; jacket keeps #242955;
  boot albedo #182545 with fillT 0.045 / fillCol #3a3f5e; stocking knit albedo #40001c with
  fillT 0.015 / fillCol #8a3a56 (s151) and cuff #cdb5ac fillT 0.012 - do not brighten any of them.
- shadefill: fillT raises the albedo cut; a mapped material with a raised fillT and no noCut goes
  indigo in shade (session 142). fill colour for mapped materials = the map's mean colour unless
  userData.fillCol overrides it; the fill is an emissive floor, strongest in shade.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202}; S08
  232/234 ground misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve; the HEAD solve has no such baseline.
- S05 120/134 carry the upright-vs-lean POSE residual (T19's colour clause), face fully visible;
  with the sj remap the jacket reads as a compressed ball there - the pose, not the rig, is the fix.
  The white band at the hem in those frames is part of the same compression read, not a mesh bug.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen without re-probing.
- Boot toes point along the board's LOCAL Z (rig convention the gates accept).
- T15w3 portrait cells 32/39 (hood rim over cheek), 339 S10, 204 S07: scripts/portrait-score.py
  ranks variants; the remake box must be RE-MEASURED per pose variant; face gate |x-w0|,|y-w1| <= 0.13.
- scripts/: feet-probe.js (THE feet gate replica, recipe above; __NOHOOK=1 = shipped geometry),
  things-pool.py (pool/colour measurement, NOT a gate substitute - reads 0 stocking entries where
  the gate reads 1-2), feet-cover.js, feet-occ.js, feet-span.js, feet-diag.js (stale-canvas bug in
  its a/b columns), feet-gate.js (fresh regime only), size-probe.mjs, solve-head.mjs, type-head.mjs,
  solve-lean.mjs, portrait-score.py, spruce-probe.js, spruce-gate.js, cam-proj2.py, forest-loop.py,
  t25-under.py (NEW s153: the gate's under() on original frames; also the `there` probe one-liner
  above): reuse, do not rebuild.
- TWO other sessions may run film.mjs against copies AND commit to this repo: never run two checks
  at once, guard with `pgrep -fx "node tools/film.mjs check"`, verify with
  `ps -eo pid,etime,command | grep "[f]ilm.mjs"` before trusting a log; re-read `git log` at session
  start; start Chrome only through tools/film.mjs; never kill by name. A FULL check takes ~3-5 min;
  run it in the foreground with a timeout of 600 s, never background+sleep.
- reference/ is UNTRACKED (68M): a git worktree of an old commit cannot run the check. To test an old
  src state, check out just the changed src files from that commit, run, restore. The film page gets
  HTTP 403 on /reference (only the /__bench page may read it), so eval-probes cannot fetch reference
  pixels - measure originals in Python instead.
- The spruce is settled: wide 0.52 (ceiling 0.62), line/quarter/swing all in range. Any future
  silhouette change re-probe with scripts/spruce-gate.js AND re-check trees/forest.
- The crouch channel (CROUCH_DROP/CROUCH_FOLD) does NOT reach the body transform: unifyRider
  overwrites body.position and body.quaternion every frame.
- Out files: check-t25-s153-base.log (session-153 start = current tree), check-t15y-s152-final.log
  (s152 verification), check-t15y-s151-r2.log, diag-* stills sets from s151, t25-s04/s06/s15.jpg
  montages of the original.