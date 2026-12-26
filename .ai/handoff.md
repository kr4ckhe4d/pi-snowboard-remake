# Handoff

## Current state (session 154 end)

**T25 is [~] PARTIAL. `there` is FIXED and committed; `touch` is half done: the BOARD half PASSES,
the THINGS half does not, and the thing SINK regressed the `things` colour line (12 -> 14).**

Committed this session (36a7b64 -> HEAD):
- `there` fixes typed and verified with the head probe in ONE iteration (probe now 0 fails of 506,
  budget 6): S04 rider pos key 96 `[-0.45,0,-7.4] -> [0.37,0,-7.9]`; S06 pos 135
  `[0.3,0,-5.6] -> [-0.52,0,-5.6]` PLUS a new pos key 138 `[-0.22,0,-5.6]`; S15 cam look keys
  493 `[3.9,0.5,21.5]` and 494 `[4.6,0.4,19.5]` added between the 492 and 495 keys. The handoff's
  predicted heads were ~30 px off the actual (smoothstep hand-math vs the real Hermite `track`)
  but every frame is inside the 153.6 px cap; S15 495-497 unchanged exactly as predicted (the
  tangent at 495 stays a local extreme because look.x 4.6 at 494 < 4.8 at 495). DO NOT re-solve
  them; after any contact-shade change just re-run the probe (one-liner below) to confirm.
- Contact shade implemented: `src/scene.js` buildScene() creates `contact = { board: Vector4,
  boardRect: Vector4(halfLen, halfW, fade, active), things: [8 x Vector4(cx, cz, h, active)] }`,
  returned from buildScene; the groundMat.onBeforeCompile map_fragment hook got the contact block
  (board rectangle SDF: inside multiply (0.16,0.15,0.24), outside 0.7 exp(-d/0.06)+0.3
  exp(-d/0.22), times the jump fade; 8 thing slots: radial 0.8 exp(-d/(0.22h))+0.2 exp(-d/(0.6h))
  multiply (0.09,0.08,0.14), early-out at d > 2.4h). `src/main.js` writes them every applyShot:
  the board patch from rider.board's POST-TRICK world matrix in the T15 snow-effects block (the
  anchor is already computed there; axis = matrixWorld column 0 projected to xz; rect halfLen
  0.352 halfW 0.099; `contactFade` = clamp(1 - a/0.45, 0, 1) with `a` the ground trick's TARGET
  lowest point, hoisted from the T10b block; boardRect.w = 0 while the rider is out of the shot);
  the things after the position-reset loop (sink + spot 0.2h camera-ward). `window.__contact` is
  the debug handle for probes.
- Full check out/check-t25-s154-r1.log: 14 of 58 fail = touch, behind, extra, map, backdrop,
  **things**, skyline, pines, shade, alike, sharp, furrow, track, colour. `there` DROPPED OFF the
  fail list (fixed). `things` was ADDED (was exactly 12 = PASS cap at baseline): the sink moved
  every thing's box a few px down and flipped k-means pool entries (banner2026/snowman/bauble/
  stocking/bell/beanie/house entries all listed). touch: board 10 of 47 fail (budget 14 = PASS),
  things 27 of 31 (budget 9 = FAIL).

### The touch/things diagnosis (measured, do not re-measure from scratch)

scripts/t25-under-remake.js (and -rows.js) probe the REMAKE render at f108 the gate's way:
project the thing's vertices for its box, then row-MEDIAN luminance below the box bottom.
Findings at f108 (S04 snowman): the JS uniforms are correct (spot (0.53,-7.28) h1.00 w1 = foot +
0.2h camera-ward); the projected world foot is screen y 734, the spot y 737 (only ~3 px below the
foot - the camera is at y 0.56 looking nearly level, so 0.2 m of depth on the snow is ~4 px on
screen at 8 m); the gate's box bottom is 751 (~17 px BELOW the foot, because the 0.05h sink plus
the rounded bottom vertices push the lowest rendered pixel down), so the gate's near band
(rows 754-762) misses the shade disc (rows ~729-745) entirely - row medians there are flat
217-220. The dark rows 728-736 in the probe are inside the snowman's own box (knit base), not the
gate's band.
**Working hypothesis (unverified): REMOVE the sink.** Without it the box bottom sits at the foot
and the near band (foot+3..+11 px) lands exactly on the spot; that should fix most of the 27
things-touch fails AND restore `things` to 12 (the sink is what moved the boxes). The sink was
only ever a recipe detail ("let the things sink into the snow a little"); the gates do not
require it. If touch-things is still short after removing the sink, iterate the spot: push it
further camera-ward (0.2h -> 0.4-0.6 m or a fixed 0.2-0.4 m) and/or widen the radii (0.22h/0.6h
-> ~0.5/1.2 m) - at the grazing camera the on-screen band is what counts, not the world recipe.
Iterate on the check's touch line with scripts/t25-under-remake.js (fast, one frame) before
spending a full check; the full check is the referee.
Board half numbers to beat/keep (from check-t25-s154-r1.log): board fails now 0 (5/59), 9 (7/46),
72 (23/53), 77 (22/57), 78 (28/69), 291 (28/60), 315 (-12/44), 333 (17/37), 414 (11/35), 444
(13/27) = 10 <= 14 PASS. Things fails now 27; the worst o are bell 273/282/357 (61/61/62),
stocking 192/198 (63/57), snowman 108 (19), beanie 366-393 (47/35/46/47/31), house 450 (24).
The far bells 351-357 stand on windowed decor rises (not the ground plane): their shade cannot
land there from the ground shader; the things budget (9 of 31) absorbs them - do not chase them.

### there probe one-liner (unchanged, reuse)

`node tools/film.mjs eval "(async () => { const F = window.__film, V = F.camera.position.constructor, out = []; for (const f of [90,93,96,99,102,135,136,137,138,141,144,492,493,494,495,496,497,498]) { await F.seek(f/30, {samples:1}); const h = F.objects.head; h.updateWorldMatrix(true,true); const inv = h.matrixWorld.clone().invert(); const a = new V(1e9,1e9,1e9), z = new V(-1e9,-1e9,-1e9), v = new V(); h.traverse(m => { const p = m.isMesh && m.visible && m.geometry?.attributes.position; if (!p) return; for (let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); a.min(v); z.max(v);} }); const c = a.add(z).multiplyScalar(.5).applyMatrix4(h.matrixWorld); const s = c.project(F.camera); out.push(f+':'+Math.round((s.x+1)*360)+','+Math.round((1-s.y)*640)); } return out.join(' '); })()"`
Targets (gate line): S04 90:275,517 93:238,528 96:201,538 99:260,564 102:319,589; S06
135:261,535 136:283,527 137:305,520 138:326,512 144:341,543; S15 492:505,565 493:148,555
494:72,558 495:51,560 496:34,565 497:119,555 498:271,571. Cap 153.6 px, 6 misses.

### T25 done-when (unchanged)

check passes touch, there, slope, lean, ground, boots, place, between, front, seen, steady, face,
portrait, player; strip S01, compare S04 S06 and still f21 f84 f138 f300 f393 --samples 16 looked
at with one question: does anything hover? After ANY material/geometry change that touches a
thing's pixels run the FULL check and read the things line (chaotic k-means basins, sits at
exactly 12).

## What the next session does (in order)

1. T25 (the [~] task): remove (or shrink to 0) the sink in main.js's things block; probe
   scripts/t25-under-remake.js at f108 (and f366 beanie, f272 bell, f450 house) for the row
   medians below the box bottom; if the band now darkens, run the FULL check (foreground, timeout
   600) and read touch + things + every line that passed at session start (baseline =
   out/check-t25-s154-r1.log minus things/touch: the 12 other fails are other tasks' set). If
   touch-things is still > 9 fails, iterate the spot camera-ward offset/radii (one probe per
   change), then the full check again. Then the done-when sheets (strip S01, compare S04 S06,
   stills f21 f84 f138 f300 f393 --samples 16) and tick [x].
2. Then, in file order: T15n (shade/sky/S02/backdrop/pines/colour), T15o (skyline), T15z
   (behind/extra/track), T15t (alike + lettering), T15r (map/sharp/furrow).
3. `alike` 8/8 (cap 2) is the worst pre-existing line; its worst cells are per-cell colour
   mismatches of the PROPS in their boxes (gift 9.1/7.5, snowman 14.6/10.5, bauble 15.3/12,
   stocking 9.8/8, bell 13.7/10.5, wreath 13.3/10, beanie 8.5/6.5, house 13.3/9.5) - T15t owns it.

## Gate semantics that decide work (verified by reading tools/film.mjs)

- there: head centre vs the straight line between key-frame head centres + keys.json `way`
  (493-497), every frame to 516, 153.6 px cap, 6 misses. `between` (9% cap, 9 misses) only
  measures names boxed at BOTH keys of a pair - it never constrains the rider at S04 93-99 /
  S06 135-138 (the original has only covered.head there).
- touch: per key frame f<=500, for the board (on-snow frames only) and each thing with an uncut
  original box >=60 px: `under()` on the original box and on the remake's measured box; counted
  when the original o >= 12; fails when m < 0.5*o; board needs <=14 of 47, things <=9 of 31.
  `under()` board: scan UP from below the box for the first row with a>28 && -12<b<32 (the
  crimson board bottom edge), near = median L of rows y+4..y+4+max(3,0.03w), far = median L of
  rows y+0.33w..+0.17w below it, m = far-near. Things: near = MIN of the ROW MEDIANS over rows
  y+3..y+3+max(8,0.05w), far = median of row medians of rows y+0.28w..y+0.4w (rows, not columns -
  scripts/t25-under-remake-rows.js replicates it). scripts/t25-under.py = the same on the
  ORIGINAL (near band L 9-45, far 84-88, o 13-74).
- things: per-thing colour shares in its box over all its key frames (pool = 20x20 LAB samples of
  the centre 80% of each key frame box); <= 12 wrong entries over 8 things. BASE SITS AT EXACTLY
  12: ANY pixel change anywhere in a thing's box can flip an entry (chaotic k-means basins).
  After ANY material/geometry change that touches a thing's pixels, run the FULL check and read
  the things line - do not trust replicas.
- feet: per key frame (f <= 516, boot px >= 60): a = boot px not covered by body+legs / boot px
  >= 0.65, b = trouser px / boot px >= 0.12; at least 92% may show. The gate's regime needs the
  warm-up recipe for scripts/feet-probe.js (warm-up sweep OUTSIDE the probe, in the same eval,
  with `window.__NOWARM = 1`; hooks `window.__VP` re-solve trouser sy/sxz + torso sj;
  `__NOHOOK = 1` = shipped geometry - THIS is what measures the shipped config; or pass
  __VP = {marginHi: 0.05, Lhi: 0.2}). scripts/feet-gate.js reads the fresh regime and ranks
  variants wrongly - never use it for marginal frames. feet-cover.js = occlusion breakdown.
- neck: WITH body.userData.neck: k/nm in [0.7,1.12] AND |c-nc| <= 0.2*nm. Clean.
- build: q0 = hem->head-middle / hw p85 in [1.05,1.3] (now 1.13); q1 p90 [0.6,0.85] (now 0.61);
  q2 boots p50 [0.24,0.42] (now 0.33). The crouch frames are the LOW tail, so percentiles have
  room. legs/build/neck read `body.userData.hem` (the JACKET hem mark), never the trouser.
- face: T within 0.13 of the head box + tilt 15, >= 88% overall AND <= 1/3 per shot. PASS 85/85.
- alike: per-thing cell-by-cell colour distance in its own box, <= 2 of 8 may miss (currently 8
  miss, T15t). portrait: 10.5 vs 11.2. skin/cloth/goggles/lens/stance/front/seen PASS.
- seen: things are HIDDEN during the visibility measurement (only snow/spray/trees count); the
  `front` gate counts things not in its ALLOW list (snowman 88-104, bauble 134-156 etc.) - the
  rider passing BEHIND a thing there is safe for both.
- Gates that fail until their task runs (do not read as regressions): behind/extra/track (T15z),
  skyline (T15o), pines/shade/backdrop/colour-sky (T15n/T05c), alike/map/sharp/furrow (T15t/T15r),
  colour (T05c-ish), touch (T25, things half).

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-solve
  after ANY head-affecting geometry change (scripts/solve-head.mjs FULL + scripts/type-head.mjs;
  NEVER --only before typing). The sj remap does NOT move the head (head slide untouched).
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set;
  watch face/portrait/place/skin/neck/things/lean/slope/there/touch.
- The chest rule's board half-flip (phi > TOE_MAX 80 deg, fix 28 deg) rotates rider.board -
  sensitive to the body origin O and the jacket axis u. Any u change can toggle it.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes; jacket keeps #242955;
  boot albedo #182545 with fillT 0.045 / fillCol #3a3f5e; stocking knit albedo #40001c with
  fillT 0.015 / fillCol #8a3a56 (s151) and cuff #cdb5ac fillT 0.012 - do not brighten any of them.
- shadefill: fillT raises the albedo cut; a mapped material with a raised fillT and no noCut goes
  indigo in shade (session 142). fill colour for mapped materials = the map's mean colour unless
  userData.fillCol overrides it; the fill is an emissive floor, strongest in shade.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202};
  S08 232/234 ground misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve; the HEAD solve has no such baseline.
- S05 120/134 carry the upright-vs-lean POSE residual (T19's colour clause), face fully visible;
  with the sj remap the jacket reads as a compressed ball there - the pose, not the rig, is the fix.
  The white band at the hem in those frames is part of the same compression read, not a mesh bug.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen without re-probing.
- Boot toes point along the board's LOCAL Z (rig convention the gates accept). The board's LENGTH
  axis is its LOCAL X (L 0.88, width 0.22 on local Z, deck origin at the centre, mesh +0.032 y).
- T15w3 portrait cells 32/39 (hood rim over cheek), 339 S10, 204 S07: scripts/portrait-score.py
  ranks variants; the remake box must be RE-MEASURED per pose variant; face gate |x-w0|,|y-w1| <= 0.13.
- scripts/: feet-probe.js (THE feet gate replica, recipe above), things-pool.py (pool/colour
  measurement, NOT a gate substitute), feet-cover.js, feet-occ.js, feet-span.js, feet-diag.js
  (stale-canvas bug in its a/b columns), feet-gate.js (fresh regime only), size-probe.mjs,
  solve-head.mjs, type-head.mjs, solve-lean.mjs, portrait-score.py, spruce-probe.js, spruce-gate.js,
  cam-proj2.py, forest-loop.py, t25-under.py (the gate's under() on ORIGINAL frames),
  t25-under-remake.js / t25-under-remake-rows.js (NEW s154: the same on the REMAKE render at one
  frame - row medians below the thing box + the uniform/spot projection; reuse, do not rebuild):
  reuse, do not rebuild.
- TWO other sessions may run film.mjs against copies AND commit to this repo: never run two checks
  at once, guard with `pgrep -fx "node tools/film.mjs check"`, verify with
  `ps -eo pid,etime,command | grep "[f]ilm.mjs"` before trusting a log; re-read `git log` at session
  start; start Chrome only through tools/film.mjs; never kill by name. A FULL check takes ~4-5 min;
  run it in the foreground with a timeout of 600 s, never background+sleep.
- reference/ is UNTRACKED (68M): a git worktree of an old commit cannot run the check. To test an old
  src state, check out just the changed src files from that commit, run, restore. The film page gets
  HTTP 403 on /reference (only the /__bench page may read it), so eval-probes cannot fetch reference
  pixels - measure originals in Python instead.
- The spruce is settled: wide 0.52 (ceiling 0.62), line/quarter/swing all in range. Any future
  silhouette change re-probe with scripts/spruce-gate.js AND re-check trees/forest.
- The crouch channel (CROUCH_DROP/CROUCH_FOLD) does NOT reach the body transform: unifyRider
  overwrites body.position and body.quaternion every frame.
- The ground trick (T10b) scales rider.root about the CAMERA by k = (H-a)/(H-h); the walk that
  finds h runs on matrices refreshed by unifyRider's `rider.root.updateMatrixWorld(true)`; the
  effects block at the end of applyShot refreshes again (post-trick) and computes the board anchor
  - that is where the contact patch must be written (it is).
- Out files: check-t25-s154-r1.log (session-154 check, current tree), check-t25-s153-base.log
  (session-153 start), check-t15y-s152-final.log (s152 verification), t25-s04/s06/s15.jpg
  montages of the original, shots/still/0021/0084/0138/0300.jpg (s154 contact-shade stills).