# Handoff

## Current state (session 173 end)

**T27 is [~] PARTIAL - the recipe is implemented but NOTHING is verified yet.** No full check has
been run since the change. The working tree (uncommitted at handoff time -> commit it first:
`git add -A && git commit -m "T27 s173: ..."` if the commit below did not land) contains:

1. `src/hemtrack.js` (NEW): the 73 hem keys typed from keys.json (`[f, dx, dy]`, head widths from
   the head-box middle, + right + down) + `hemAt(f)` - per-shot linear interpolation between a
   shot's hem keys, hold before first / after last; shot ranges TO[] from keys.json shots from/to;
   null after S15. S16/S17 have no rider.
2. `src/models/capybara.js`:
   - `makeCapybara`: neck tube added after `body.userData.legs`: `body.userData.neckTube` - a
     10-ring x 32-point closed grid (BufferGeometry, indexed, DoubleSide jacket-cloth material,
     frustumCulled false).
   - `unifyRider(rider, camPos, chestDeg, follow, calmQ, camQuat, hemXY)` - NEW 7th param. The
     T15w2/T15y crouch machinery (SJ_MIN, drop, torsoEff, Lmin/Lmax, the head slide, the T15v2/w
     follow tilt) is DELETED. New body: X = P always (the line-of-sight point nearest the boot
     middle M); if `hemXY && camQuat`: H = X + right*dx*hw - up*dy*hw (hw = 0.404*sW, right/up =
     camera axes from camQuat), u = normalize(X-H), s = clamp((|X-H|/sW - 0.193)/0.255, 0.5,
     1.12), torso.scale = (1+0.03(1-s), s, 1+0.03(1-s)); else (no hem target) u = normalize(X-M),
     s = 1. Hip = X - u*(0.193 + (0.45-HIP_Y)*s)*sW; O = hip - u*HIP_Y*sW. Everything below
     (chest turn, calm head write, head place on X, `updateNeckTube(rider)` at the very end)
     unchanged. The hem mark (torso-local y -0.03) lands at H exactly when s is unclamped.
   - `updateNeckTube(rider)` (NEW, module level): every frame, body space - upper ring on the
     hood ball (head-space y = -0.085-0.06 cos a, ball r 0.175 @ (0,0.005,-0.03)), lower ring on
     the torso (0.180 sa*w, HIP_Y+0.147*s, 0.166 ca*w), 8 cubic rows in world space (leave hood
     straight down L/2; meet shoulders down + 0.3 outward, -0.45 L), both rings start at +z.
3. `src/main.js`: imports `hemAt` from ./hemtrack.js; passes `hemAt(tf)` as the 7th unifyRider
   argument (rider visible branch only).

Smoke test passed: page loads, seek at t = 0/4.5/11.5/15/17/20 clean, tube vertices all finite,
hem/neck marks present. **The full check has NOT been run.** Baseline before the change
(out/check-t27-base.log): fail set 10 = joined, hem, behind, extra, skyline, pines, alike, track,
spruce, colour; T27 owns joined + hem.

## What the next session does (exact order)

1. `node tools/film.mjs check > out/check-t27-s173.log 2>&1; tail -3 out/check-t27-s173.log`
   (foreground, timeout 600). Compare the fail set with the baseline; diff line-by-line against
   out/check-t27-base.log for regressions (`regressed` = anything that passed at baseline and
   fails now). joined + hem must flip to PASS (hem gate: 73 frames, <= 6 misses, opens <= 3).
2. Expected risk areas, in order: (a) **face/place/posture/rider/there/between** - the head now
   sits at P always; where the old slide fired (D < Lmin) the head MOVED - count how many frames
   used `eval` before/after if face regresses; the calm anchors are orientation-only so they stay
   valid, but head BOX place may shift. (b) **spin frames 346-362** - the follow tilt was removed:
   legs q2 / opens / hem there. (c) **feet/legs/build/cloth** - hem moved, torso scales with s;
   bridgeLegs tuck (`rider.body.position.y += tuckY`, LMAX = LEG_LEN*1.12 = 0.403) may now fire
   and shift the WHOLE body (head included) off X - if legs/boots/feet fail en masse, probe ud.tuck
   per frame first (`window.__dbg`), then raise LMAX or drop the tuck in the hem path. (d)
   **chest/hands** - O moved slightly.
3. Iterate on the gates with `compare Sxx` / `compare Sxx --zoom rider` / `still fXXX --samples 16`
   (look at the sheets!). The done-when also wants `compare S05 S07 S10 S12` and
   `still f124 f174 f258 f330 f338 f355 --samples 16` looked at: no gap at the neck, no hoop.
4. When joined + hem pass with no regressions: run the FULL check again, tick T27 [x], rewrite
   handoff, commit, task_complete.
5. If the neck tube reads wrong (twist, spike, hole): the ring parameterisation starts at +z for
   both rings; the cubic control lengths are 0.5 L / 0.45 L with 0.3 outward - tune those.

## THE #1 GOTCHA (forest gate vs dark sky) - read before touching any mod.sky top

`tools/film.mjs` `firs()` counts a pixel as fir when `(L<46 & |a|<16) or (L<60 & a<-5 & b>-4)`.
**A very dark sky top renders L<46 with |a|<16 and is read as FIR**, inflating the forest mask at
up-look frames. RULE: **every mod.sky top must RENDER to L>=46** - verify with `python3 -c` using
scripts/t15n2-pipe.py `pipeline(hex2lin(hex))` + `lab()` BEFORE typing a top. S15 settled at
`#386084` (L46.3).

## Gate semantics (carry forward)

- joined (T27): silhouette width (head+body meshes only, boots/legs hidden) at the thinnest place
  of the head-middle->hem line (s 0.25..0.85 of it, +-3 hw scans) >= 0.6 head widths; <= 5 misses
  of 259; median wanted 0.7-0.9. Baseline: 186 misses, median 0.53.
- hem (T27): the hem MARK's projection vs keys.json hem at the 73 keys, <= 0.25 hw off, <= 6
  misses; PLUS opens: hem +y (the jacket axis u) tipped towards the camera by asin > 25 deg in
  <= 3 frames (349-360 excluded). Baseline: 19 misses + 11 opens.
- neck (T15y): k = reach()[3] = |head-hem|/|body.y| within [0.55, 1.12] of its 85th pct; with
  body.userData.neck present ALSO |c - nc| <= 0.2*nm where c = reach()[4] = collar->head/|body.y|.
  NEW RIG FACT: c = 0.193 identically (hip formula + neck offset both scale with s) - the collar
  clause should pass trivially; k = 0.193+0.255*s_clamped.
- build: neckHw [1.05,1.3] at p85 of build()[0] = |head-hem|/hw (hw = measured head-box x-width
  * sc(body) ~ 0.392*sW_world); legHw [0.6,0.85] p90 of soles->hem; bootHw [0.24,0.42] p50; alone
  <= 5 frames. Baseline passed with hem-to-head 1.13 / soles-to-hem 0.61 / boots 0.33.
- legs: reach()[0] = |H-M|/|X-H| <= 0.9, [1] beside <= 0.7, [2] board-upright angle <= 100 (and
  > 0.35); <= 8 misses of 517.
- calm (T26, PASSING): head.quaternion = qBody^-1 * camQuat * calmAt(tf) written in unifyRider
  BEFORE the head-position line; 99 anchors in src/headcalm.js. T27 did NOT change head geometry
  or orientation intent -> anchors stay valid; RE-CAPTURE only if head geometry/orientation
  changes (flow in the old handoff, kept below).
- ground (PASSING): board lowest point 0.015..0.1 BELOW the snow outside jumps (a = w*h -
  0.04*(1-w)), >= 97% of 242; touch: contact shade share.
- backdrop: calm() median Lab at 359 keys, <= 71.8 misses. trees/forest/pines skip S16/S17.
- things: per thing over key frames EXCEPT S16/S17, middle 80% of box, 5 clusters, tol 13, <= 12.
- cloth: jacket/trousers/boots medians over 18 frames each <= 13 apart. Replica t15n2-cloth.py.
- colour: mean <= 10 AND worst <= 17. s172: 10.7/18.5. **BLOCKED cross-task (decisions s170):
  residual owned by T27/T28/T15o/T15z. T15n2 LAST.**
- shade: 2/14 miss, cap 3; black <= 4 of 117; earth/shade skip S16/S17 and frames >= 510.
- map gate 6 subchecks (probe scripts/t15r-map.py); sharp edge ratio >= 0.55 <= 4 misses; furrow
  cap 1 miss (f530 spent, do not chase).
- Failing at baseline s173 (10): joined, hem (T27), behind, extra, track (T15z), skyline (T15o),
  pines, spruce (T28), alike (T15t), colour (T15n2, LAST).

## Calibration / gotchas (carry forward + NEW from s173)

- NEW (s173): unifyRider's 7th arg hemXY - main.js passes hemAt(tf); the offline fitters
  (scripts/fit-t02.mjs etc.) call unifyRider WITHOUT it -> they get the fallback (u = X-M, s = 1)
  with the NEW hip formula (X - u*0.418*sW) - if a fitter misbehaves, that is why.
- NEW (s173): the ground trick scales rider.root about the camera AFTER unifyRider; the neck tube
  lives under body so it scales with it; tube geometry is recomputed from clean matrices every
  seek (pure function of time holds).
- NEW (s173): bridgeLegs tuck shifts body.position.y AFTER unifyRider (moves head off X!) when the
  hip->boot span > LEG_LEN*1.12 = 0.403; with the new hips this may fire differently - probe
  ud.tuck before blaming anything else.
- (s172) calm re-capture flow (only if head geometry/orientation changes):
  `node scripts/capture-calm.mjs` -> `cp out/solve-calm.json scripts/solve-calm.json` ->
  `node scripts/capture-calm2.mjs` -> `python3 scripts/make-headcalm.py` (asserts 99 anchors) ->
  full check (calm must stay PASS).
- (s170) ground trick target `a` is POST-TRICK; contactFade = clamp(1 - a/0.45); contact patch
  0.46/0.20, first fade 0.10.
- (s169) the map's light is a package - changing ONE re-opens the edge columns. decor `nosh: true`
  = castShadow OFF only.
- (s169) applyLight accepts track functions (tr(v, d)); mod.snowTint tints the ground; mod.bloom
  is [uB1,uB2].
- (s168) furrow windows f522-540 read tree-shadow contrast; S16 keeps the default low sun until
  541, ramps to the map sun by 548.
- (s168) additive glow ribbon clips at x1.7; gold [0.8,0.52,0.15]*1.8 fall 0.8 keeps glow 4.7.
- (s166) groove extension is straight +z; S16/S17 lens 0.005; mod.blur separate (tops 0.42).
- (s165) sky reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s164) decorCache RAYCAST is blind to INSTANCED trees.
- (s163) tree SHADOWS and mod.shade fir stand on some "snow far" calm points, NOT in decorCache.
- (s162) offline gate replicas: t15n2-dark.py, t15n2-things.py, t15n2-probe.py, t15n2-cloth.py,
  t15n2-skyfit.py, t15n2-pipe.py, t15n2-reachfit.py, t15r-map.py, t15r2-colour.py, t15r2-rowfit.py.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } in main.js.
- (s161) shadefill contract - shadefill.fillMat writes m.emissive, records userData.fillEm;
  applyLight restores fillEm outside S02, never zero intensity.
- (s160) sky gradient smoothstep(0.0, uReach, d.y); default hor #c9c2c1.
- (s159) three r187 has NO per-object light masking.
- Sky dome = unlit ShaderMaterial (src/sky.js), per-shot mod.sky {top,hor,reach,cloud,cloudAmt,
  sunDir,sunCol,sunAmt}; only S02 has sunAmt>0.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry
  change; NEVER --only before typing. The calm write does NOT change the solve's inputs.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234
  ground misses baseline-own. Spin follow gain was 0.35 (REMOVED in s173 - see above). Boot toes
  along board LOCAL Z, board LENGTH = LOCAL X. Board Euler order YXZ.
- Crouch channel does NOT reach body transform (unifyRider overwrites). Grazing cameras: vertical
  world motion ~240 px/m at 8 m; touch near band 3..3+max(8,0.05w) px below box bottom; contact
  spot 0.35 h camera-ward.
- Spruce settled (wide 0.52, ceiling 0.62); re-probe with spruce-gate.js after silhouette changes.
- scripts/: solve-shade.mjs (FINAL), t15n2-*, t15r-map.py, t15r2-colour.py, t15r2-rowfit.py,
  t15n2-raycast-run.js, feet-probe.js, things-pool.py, spruce-gate.js, cam-proj2.py, forest-loop.py,
  t25-*, solve-head/type-head/solve-lean, portrait-score.py, forest-map.py, capture-calm*.mjs,
  make-headcalm.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log
  at start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min
  foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check. Page gets HTTP 403 on
  /reference; out/ is fetchable. shots/ and out/ are gitignored. reference/frames named NNN.jpg.
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`