# Handoff

## Current state (session 155 end)

**T25 is [x] DONE and committed (84729fb + the comment/notes commit that follows).** Full check
`out/check-t25-s155-r1.log`: 12 of 58 fail = behind, extra, map, backdrop, skyline, pines, shade,
alike, sharp, furrow, track, colour - EXACTLY the other-tasks' set (baseline s154 had those 12
plus touch and things). `touch` PASS (board 10 of 47, budget 14; things 9 of 31, budget 9 - at the
cap), `things` PASS 12 (at its cap), `there` 0 of 506. Done-when sheets looked at: strip S01,
compare S04-1/S04-2/S06-1/S06-2, stills shots/still/0021/0084/0138/0300/0393.jpg --samples 16:
nothing hovers; the board rect and the thing spots read as contact; the jump fade works (f169
airborne board has spray but no dark patch).

What session 155 changed (all in the working tree's HEAD):
- `src/main.js` things block: the SINK is REMOVED (was `g.position.y -= 0.02h / 0.05h`). The
  sink only moved the measured box down off the spot and had flipped `things` 12 -> 14. The spot
  offset is now 0.35 h camera-ward (was 0.2).
- `src/scene.js` ground-shader contact block, things half: `ct = max(ct, 0.92*exp(-dd/(0.85h)) +
  0.08*exp(-dd/(1.6h)))`, early-out `dd > 3.0h` (was 0.8/0.22h + 0.2/0.6h, early-out 2.4h).
  The BOARD half (rect 0.352 x 0.099, inside (0.16,0.15,0.24), outside 0.7exp(-d/0.06)+0.3exp(-d/0.22),
  fade by the ground trick's target height) is UNCHANGED and passes.
- New probe `scripts/t25-band.js`: the touch gate's things-band on the REMAKE render, gate-verbatim
  in CIE L* (NOT luma - `window.under` works in lab L*): project the thing's vertices for its box,
  near = MIN of row medians over rows boxBottom+3 .. +3+max(8,0.05w) (middle 40% width), far =
  median of row medians of rows +0.28w .. +0.4w, m = far - near. Placeholders `__F__` `__NAME__`
  `__O__` filled with sed; run `node tools/film.mjs eval "$(cat /tmp/band.js)"`.

Measured m / needed (0.5*o, o from the check log): snowman 108 22.6/9.5, stocking 192 35.1/31.5,
beanie 366 25.6/23.5, house 450 16.1/12.0 - PASS; bell 273 24.4/30.5 - FAIL, accepted (see below).
MARGINS ARE THIN (stocking 1.11x, beanie 1.09x, house 1.34x over needed): do not weaken or shrink
the spot without re-probing those five frames with t25-band.js.

The 9 things-touch fails sit at exactly the budget: the bells stand on windowed decor rises /
snow heaps (track y 0.25-0.30), not on the ground plane, so the ground-shader spot cannot land
there from the camera's angle; 273/282 and the far 351-357 are these. Do not chase them. If a
later change pushes things-touch to 10 of 31, re-run t25-band.js on the failing frames first and
widen the spot (core radius / offset), never remove it.

## What the next session does (in order)

1. T25 is done. Pick the first `[ ]` task in file order whose deps are `[x]`: T15n (shade / sky /
   S02 / backdrop / pines / colour), then T15o (skyline), T15z (behind / extra / track), T15t
   (alike + lettering), T15r (map / sharp / furrow). Read each task's notes and the handoff's
   gate-semantics section before starting.
2. `alike` 8/8 (cap 2) is the worst pre-existing line; its worst cells are per-cell colour
   mismatches of the PROPS in their boxes (gift 9.1/7.5, snowman 14.6/10.5, bauble 15.3/12,
   stocking 9.8/8, bell 13.7/10.5, wreath 13.3/10, beanie 8.5/6.5, house 13.3/9.5) - T15t owns it.
3. After ANY material/geometry change that touches a thing's pixels: FULL check and read BOTH the
   `things` line (sits at exactly 12 = cap; chaotic k-means basins flip entries) and the `touch`
   things half (sits at exactly 9 = cap). A full check is ~4-5 min: foreground, timeout 600,
   `node tools/film.mjs check > out/check-<tag>.log 2>&1; tail -1 out/check-<tag>.log`.

## Gate semantics that decide work (verified by reading tools/film.mjs)

- touch: per key frame f<=500, for the board (on-snow frames) and each thing with an uncut
  original box >=60 px: `under()` on the original box and on the remake's measured box; counted
  when the original o >= 12; fails when m < 0.5*o; board <=14 of 47, things <=9 of 31.
  `under()` THINGS works in CIE L* (window.lab), not luma, and on ROWS: near = MIN of the row
  medians over rows y+3 .. y+3+max(8,0.05w) below the box bottom (middle 40% of the width),
  far = median of row medians of rows y+0.28w .. y+0.4w. `under()` BOARD scans UP from below the
  box for the first row with a>28 && -12<b<32 (crimson bottom edge), near = median L of rows
  y+4..y+4+max(3,0.03w), far = rows y+0.33w..+0.17w below it, m = far-near.
  scripts/t25-under.py = the same on the ORIGINAL (near band L* 9-45, far 84-88, o 13-74);
  scripts/t25-band.js = the things half on the REMAKE (placeholder-driven);
  scripts/t25-under-remake.js / -rows.js = s154 diagnostics (uniform dump + row medians).
- there: head centre vs the straight line between key-frame head centres + keys.json `way`
  (493-497), every frame to 516, 153.6 px cap, 6 misses. PASS 0/506. `between` (9% cap, 9 misses)
  only measures names boxed at BOTH keys of a pair.
- things: per-thing colour shares in its box over all its key frames (pool = 20x20 LAB samples of
  the CENTRE 80% of each key frame box - the bottom 10% is EXCLUDED, which is why the spot's dark
  pixels at the foot mostly stay out of the pool); <= 12 wrong entries over 8 things. SITS AT
  EXACTLY 12: ANY pixel change anywhere in a thing's box can flip an entry.
- feet: per key frame (f <= 516, boot px >= 60): a = boot px not covered by body+legs / boot px
  >= 0.65, b = trouser px / boot px >= 0.12; at least 92% may show. The gate's regime needs the
  warm-up recipe for scripts/feet-probe.js (warm-up sweep OUTSIDE the probe, in the same eval,
  with `window.__NOWARM = 1`; hooks `window.__VP` re-solve trouser sy/sxz + torso sj;
  `__NOHOOK = 1` = shipped geometry - THIS is what measures the shipped config).
  scripts/feet-gate.js reads the fresh regime and ranks variants wrongly - never use it for
  marginal frames. feet-cover.js = occlusion breakdown.
- neck: WITH body.userData.neck: k/nm in [0.7,1.12] AND |c-nc| <= 0.2*nm. Clean.
- build: q0 = hem->head-middle / hw p85 in [1.05,1.3] (now 1.13); q1 p90 [0.6,0.85] (now 0.61);
  q2 boots p50 [0.24,0.42] (now 0.33). legs/build/neck read `body.userData.hem` (the JACKET hem
  mark), never the trouser.
- face: T within 0.13 of the head box + tilt 15, >= 88% overall AND <= 1/3 per shot. PASS 85/85.
- alike: per-thing cell-by-cell colour distance in its own box, <= 2 of 8 may miss (currently 8,
  T15t). portrait: 10.5 vs 11.2 PASS. skin/cloth/goggles/lens/stance/front/seen PASS.
- seen: things are HIDDEN during the visibility measurement (only snow/spray/trees count); the
  `front` gate counts things not in its ALLOW list - the rider passing BEHIND a thing there is
  safe for both.
- Gates that fail until their task runs (do not read as regressions): behind/extra/track (T15z),
  skyline (T15o), pines/shade/backdrop/colour-sky (T15n/T05c), alike/map/sharp/furrow (T15t/T15r),
  colour (T05c-ish).

### there probe one-liner (unchanged, reuse)

`node tools/film.mjs eval "(async () => { const F = window.__film, V = F.camera.position.constructor, out = []; for (const f of [90,93,96,99,102,135,136,137,138,141,144,492,493,494,495,496,497,498]) { await F.seek(f/30, {samples:1}); const h = F.objects.head; h.updateWorldMatrix(true,true); const inv = h.matrixWorld.clone().invert(); const a = new V(1e9,1e9,1e9), z = new V(-1e9,-1e9,-1e9), v = new V(); h.traverse(m => { const p = m.isMesh && m.visible && m.geometry?.attributes.position; if (!p) return; for (let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); a.min(v); z.max(v);} }); const c = a.add(z).multiplyScalar(.5).applyMatrix4(h.matrixWorld); const s = c.project(F.camera); out.push(f+':'+Math.round((s.x+1)*360)+','+Math.round((1-s.y)*640)); } return out.join(' '); })()"`
Targets (gate line): S04 90:275,517 93:238,528 96:201,538 99:260,564 102:319,589; S06
135:261,535 136:283,527 137:305,520 138:326,512 144:341,543; S15 492:505,565 493:148,555
494:72,558 495:51,560 496:34,565 497:119,555 498:271,571. Cap 153.6 px, 6 misses. After ANY
contact-shade change just re-run it (one iteration) to confirm `there` stays at 0 fails.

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
  t25-band.js (THINGS half on the REMAKE, gate-verbatim L*, placeholder-driven - USE THIS for any
  spot change), t25-under-remake.js / -rows.js (s154 diagnostics: uniform dump + row medians).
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
  - that is where the contact patch is written (it is). `window.__contact` is the debug handle.
- Screen mapping at the grazing cameras (why the spot had to grow): vertical world motion ~240 px/m
  at 8 m, depth-on-the-snow ~15-20 px/m at 8 m (17 px = 0.2 m at f108); the gate's near band is
  3..3+max(8,0.05w) px BELOW the measured box bottom, and the box bottom is a few px below the foot
  (rounded bottoms), so a spot centred AT the foot lands above the band - hence 0.35 h camera-ward.
- Out files: check-t25-s155-r1.log (session-155 check, current tree = HEAD), check-t25-s154-r1.log
  (s154), check-t25-s153-base.log (s153 start), check-t15y-s152-final.log (s152),
  t25-s04/s06/s15.jpg montages, shots/still/0021/0084/0138/0300/0393.jpg (s155 done-when stills),
  shots/compare/S04-1/S04-2/S06-1/S06-2.jpg + shots/strip/S01.jpg (s155 done-when sheets).