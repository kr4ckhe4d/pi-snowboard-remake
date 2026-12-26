# Handoff

## Current state (session 192 end)

**T15z-b `extra` is DONE: 17 -> 0 (PASS).** Full check out/check-t15zb-s192b.log: fail set 9 -> 8
(behind, cloth, map, skyline, alike, soft, spray, colour), 57 PASS; no line that passed at session
start fails. The three surgical `extra` fixes all use `scale` tracks (the `stay` gate skips every
`F.objects` mesh, so scaling a thing to 0 is safe and never trips `stay`):
- `src/shots/s04.js`: `scale.gift = trackLinear([[78,1],[89,1],[90,0],[119,0]])` - keys.json has no
  gift box 90-119, so the gift scales to 0 at 90 and leaves the picture.
- `src/shots/s15.js`: `scale.banner2027 = trackLinear([[488,0],[497,0],[498,1]])` - absent [488,496].
- `src/shots/s09.js`: the around-rider cluster windowed to the frames keys.json actually shows it:
  snowman+banner2026 visible 254-262, bell 262+ (keeps fitted size 1.027/1.051 at 264/272),
  stocking 240-250, bauble 254-266; scale 0 elsewhere. Stills f240/f258 looked at: 240 shows
  stocking+gift only, 258 shows the far row (snowman left, banner, gift, bauble right) with
  bell+stocking hidden - matches the original.

**T15z-b `behind` is NOT done (60/62 bad, cap <=15) and is SPLIT to T15z-b2.** The mechanism does not
exist: each shot must cast + place each passed thing at a static world place+scale whose projection
matches its `far` box(es). Solver BUILT this session: `scripts/t15zb-place.py` (+ inputs
`out/t15zb-cams.json` camera dump via `eval`, `out/t15zb-objbox.json` unit bboxes; output
`out/t15zb-place.txt` = solved place+size per far box AND best static place+scale per shot+thing).
KEY FINDING: one static place per shot+thing = 24/62 bad (cap 15). The original's camera pans as the
rider passes things (a far box jumps, e.g. bauble 258 right -> 264 left), mine does not, so a still
thing cannot track a thing's MOVING far boxes within a shot. To reach <=15: (a) give a thing a
per-frame `place` track that follows its far boxes (compensates my camera; faithful on screen, but
the thing slides in world coords - must re-check `front`/`seen`/`stay`/`things`), or (b) re-solve the
shot cameras to pan like the original (risky: place/size/horizon are fitted to the rider). Prefer (a),
starting from the static values in out/t15zb-place.txt.

## What the next session does (T15z-b2: `behind`)

Owns the `behind` line (tasks.md T15z-b2). 62 `far` boxes S09-S14, cap <=15 bad (>=75% within 8% of
picture height AND size x0.5-x2). Current 60 bad: S09 3 (258 snowman/gift 10% off, 264 bauble 40%),
S10-S14 the rest are "missing" (those shots do not cast the passed things at all). Steps:
1. Run scripts/t15zb-place.py to refresh out/t15zb-place.txt (needs the camera dump; re-dump with the
   `eval` one-liner recorded in decisions s192 if frames change).
2. For each shot S09-S14 add the passed things to `cast` and a `place` (+`scale`) entry at the solved
   static values; then, where a thing's far boxes diverge within the shot, add per-frame keys so the
   thing follows them (option (a)).
3. Verify with `node tools/film.mjs check` (behind must drop to <=15) and `compare S09 S12 S14`; watch
   `front`/`seen`/`stay`/`things`/`colour` for regressions (a sliding thing can stand in front of the
   rider or add dark/coloured pixels).
Do NOT regress: ground, touch, furrow, map, smooth, track, trees, backdrop, forest, extra (all passing).

## Blocked / not to re-prove (carry forward)

- T15o `skyline`: UNREACHABLE (s186/187 Path C). Do NOT spend a session re-proving.
- T15n2 `colour` (mean <=10 AND worst <=17): BLOCKED behind T19 (S05 pose, f126) and T29 (S16 map,
  f526); mean 11.0 needs the top ~25 frames down. Its other lines pass.
- The backdrop cannot be reduced by removing decor trees (load-bearing for trees/dark share). The
  "reduce backdrop <71 to afford S03" plan is a dead end (s184/186).
- S03 skyline unreachable; do NOT re-try static decor on S03 without close-left-tree parallax. (s187)
  S12 mid-row push-back committed; do NOT re-try.

## Gate semantics (carry forward)

- behind (T15z-b2): 62 `far` boxes S09-S14, cap <=15 bad (>=75% within 8% of picture height AND size
  x0.5-x2). Mechanism + solver as above.
- extra (T15z-b, DONE): cap 2, now 0. stay skips F.objects, so scale->0 windows are safe.
- track (T15z-a, DONE): 22 places, cap 8 misses (5 recorded). dips() = tools/film.mjs line 193;
  replica scripts/t15za-dips.py. abs mechanism: `G.abs` segments drawn by a 2-mesh pool in effects.js
  with trackTex; grooveTex (shared carve) untouched.
- smooth (T15z-a, DONE): PASS (s12 off [414,425]); cap 1 frame over 240 px.
- skyline (T15o, open): FAIL if >4 shots over 7% OR any over 11%. Replica scripts/t15o-skyline.py.
- backdrop (real check 70/359 PASS, cap 71, REAL margin 1): calm() medians of 48px regions, Lab dist
  <=10. scripts/t15o-backdrop.py. Tree pixels on a calm spot flip it.
- forest (PASS 3/14): scripts/forest-loop.py. trees (PASS 13/13): scripts/t28-darkshare.py. pines
  (PASS 3/15): scripts/t28-pines.py - replica UNFAITHFUL for S12.
- stay (s179): skips F.objects AND userData.thingPart AND flat meshes; LIMIT 2 frames, now 0.
- spruce (PASS): notch-probe scripts/notch-probe.js before any full check after touching tree.js.
- joined/hem/neck/build/legs/feet/calm/ground/touch/slope/side/boots/steady/seen/front/player/
  things/shape/chest/there/touch/snow/sharp/horizon/place/size/furrow/labels/glow/lean/lens/
  stance/shape/extra: all passing at s192.
- Failing under the CURRENT tool that are OTHER tasks' (do NOT fix inside T15z-b2 unless it owns
  them): cloth, soft, spray, map (T29); alike (T15t); colour (T15n2/T19/T29); skyline (T15o);
  behind (T15z-b2 owns it).

## Calibration / gotchas (carry forward)

- (s192) `trackLinear` returns 1 OUTSIDE its key range - a scale/visibility track must run to the shot
  end or the value snaps back to 1. For banners read the CLOTH part scale (`userData.clothParts[i].scale`)
  to verify; `g.scale` stays 1 (it carries scaleRoot).
- (s192) `stay` skips every F.objects mesh, so scaling/moving a THING never trips `stay` (only decor
  trees/hills do). Scale->0 is the clean way to remove a thing from `extra` at some frames.
- (s192) the `behind` far boxes of one thing MOVE within a shot (original camera pans); a static thing
  cannot match them (24/62 best). See T15z-b2 options (a)/(b).
- (s191) track band darkness is limited by DEFOCUS (rider focus 7 m vs band 18 m, ~6 px CoC); trackTex
  core sized for that; do not lighten without re-running scripts/t15za-dips.py. trackTex is ONLY for
  the abs pool; grooveTex is the shared carve - changing one does not change the other.
- (s190/189) dips() screen-horizontal requirement + camera-scatter forensics in decisions s189/s190.
- (s188) T15z split: T15z-a (track+smooth, DONE s191) / T15z-b (extra, DONE s192) / T15z-b2 (behind).
- (s185) out/t15o-s12-data.json STALE; prefer scripts/t15o-attr.py.
- (s182) removing a pure-extra tree is cleaner than pushing it back for forest.
- (s179) stills ~1 s each at --samples 4 once Chrome is warm; render a shot's keys in one call.
- (s176) treeGeometry's rng stream is global: value-only edits keep it intact.
- (s174) s10.js `focusDist`+`focus` pin: ANY head-position change re-blurs every shot without it.
- (s169) the map's light is a package; decor `nosh:true` = castShadow OFF only; applyLight accepts
  track functions; mod.snowTint tints the ground; mod.bloom is [uB1,uB2].
- (s168) furrow windows f522-540 read tree-shadow contrast; S16/S17 lens 0.005; mod.blur separate.
- (s165) sky reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } (camera = WORLD matrix).
- (s160) sky gradient smoothstep(0.0,uReach,d.y); default hor #c9c2c1. Sky dome = unlit ShaderMaterial.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6deg,197..202}; S08 232/234
  ground misses baseline-own. Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler
  order YXZ. Crouch channel does NOT reach body transform. Grazing cameras: vertical world motion
  ~240px/m.
- THE #1 GOTCHA (forest gate vs dark sky): every mod.sky top must RENDER to L>=46 (S15 settled at
  #386084).
- (s162) offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, notch-probe.js,
  t15o-skyline.py / t15o-fit.py, forest-loop.py, t15o-backdrop.py, t15o-proj-s12.py, t15o-delta.py,
  t15o-attr.py, t15za-dips.py, t15za-fit.py, t15zb-place.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground
  timeout 600 (`node tools/film.mjs check > out/check.log 2>&1; tail -1 out/check.log`).
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked
  reference/. Page gets HTTP 403 on /reference; out/ is fetchable. shots/ and out/ are gitignored.
  reference/frames named NNN.jpg (3 digits); stills shots/still/NNNN.jpg (4 digits).