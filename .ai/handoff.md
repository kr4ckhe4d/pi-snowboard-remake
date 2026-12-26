# Handoff

## Current state (session 171 end)

**T26 is [~] PARTIAL.** The ground + contact-patch half is DONE and CHECK-VERIFIED. The `calm` half is
designed and its ANCHORS ARE CAPTURED, but the slerp CODE is NOT written and check has not been re-run
since the (already-committed) ground edits.

What is committed and verified (session 170 + 171):
1. `src/main.js` ground trick (~line 633): `let a = w * h - 0.04 * (1 - w);` - the board's lowest point
   sits 0.04 BELOW the snow on the snow, untouched inside the jumps (w=1). The `if (a < -0.06) a = -0.06;`
   clamp is kept. Scales the rider about the CAMERA, so every projected box is unchanged.
2. `src/main.js` (~line 702) + `src/scene.js` (~line 95): contact patch `contact.boardRect.set(0.46, 0.20, ...)`.
3. `src/scene.js` (~line 191): contact shader's FIRST fade `exp(-dd / 0.10)` (second, 0.22, unchanged).
4. **Session 171 ran the FULL check** (`out/check-t26-s171.log`): fail set 12 -> 11. `ground` flipped to PASS
   exactly as predicted; `touch`, `there`, `steady`, `face`, `goggles`, `portrait`, `boots`, `player` ALL PASS.
   The ONLY remaining T26 done-when fail is **`calm`** (15 of 419 frames, limit 6): S07 195 196 199-203 (at 201: 160),
   S10 336 340 341 347 358 359 (at 359: 136), S15 496 497 (at 497: 59). No line that passed regressed.
5. **Session 171 captured the calm anchors**: `scripts/solve-calm.json` maps each of the 85 FACE frames to the
   head's camera-relative world quaternion `[x,y,z,w]` (= the calm gate's `T[f][15]`, i.e. c^-1 * headWorldQuat),
   captured via `film.mjs eval` seeking each frame at samples 1. All norms 1. (The file also holds frames 135/138 -
   NOT face frames, ignore them.) The 85 face frames were verified to equal the headTurn channel keys of every shot.

## What the next session does (the calm cure - the whole task now)

The cure (from the task + session 171's design, full reasoning in `.ai/decisions.md` session 171):
- **Anchors**: the 85 face-frame quaternions in `scripts/solve-calm.json`. The page must NOT read reference/ or
  fetch, so **convert them into a JS module** (e.g. `src/headcalm.js` exporting a plain object
  `{ frame: [x,y,z,w], ... }`). Do NOT ship a .json the page fetches.
- **Slerp target**: for a frame f, find the shot it is in (`shotOf(f)` from timeline.js) and that shot's face
  frames (sorted). If f is before the shot's first face frame or after its last, HOLD the nearest anchor
  (S06 135-143 hold T[144]; S15 511-525 hold T[510]). Else slerp the SHORT way between the two surrounding
  anchors at w=(f-kf0)/(kf1-kf0). Reuse the gate's own `between4` math (short-way quaternion slerp, tools/film.mjs
  line 327) - a plain Quaternion.slerp already takes the short way if you negate for dot<0 first.
- **Write to the head**: in `unifyRider` (src/models/capybara.js, ~line 984), JUST BEFORE its final
  head-position line (`const hp = ... applyQuaternion(rider.head.quaternion); rider.head.position.copy(...)`),
  set `rider.head.quaternion = qBody^-1 * camQuat * Q_target`. `qBody` is unifyRider's body world quaternion;
  `camQuat` must be passed in (applyShot has the camera - pass `camera.quaternion`, it is the world quaternion
  since the camera has no parent transform and `updateMatrixWorld` already ran at main.js line 427). Setting it
  there keeps the head CENTRE on X (the position line recomputes hp from the new quaternion), so `face`/`place`
  hold. The three channels headNod/headTurn/headTilt stay applied in applyShot (they feed unifyRider's
  Xh line-of-sight at the top) but their orientation effect is overridden by this write.
- **Why captured, not approximated**: measurement showed the body's camera-relative orientation moves by up to
  90 deg between face frames (S07 f195-203, S10 f340), so Q[kf] cannot be derived from the current frame.
- **Why anchoring on FACE frames satisfies the calm gate** (which anchors on the shot's `keys`, a superset):
  the non-face calm keys (S07 186, S15 513/516) land ON the face-frame slerp arcs / held ends, so the gate's
  sub-segment slerps match (apart4 -> 0). Verified by measurement.
- Then re-run `node tools/film.mjs check` (foreground, timeout 600) and confirm `calm` passes and NOTHING else
  regressed (watch face/place/size/posture/portrait). Then the done-when stills:
  `node tools/film.mjs still f82 f118 f208 f246 f332 f338 f459 --samples 16` and LOOK at them: does the board
  lie in the snow? If calm lands and nothing regressed, tick T26 [x].

## THE #1 GOTCHA (forest gate vs dark sky) - read before touching any mod.sky top

`tools/film.mjs` `firs()` counts a pixel as fir when `(L<46 & |a|<16) or (L<60 & a<-5 & b>-4)`. **A very dark
sky top renders L<46 with |a|<16 and is read as FIR**, inflating the forest mask at up-look frames. RULE:
**every mod.sky top must RENDER to L>=46** - verify with `python3 -c` using scripts/t15n2-pipe.py
`pipeline(hex2lin(hex))` + `lab()` BEFORE typing a top. S15 settled at `#386084` (L46.3).

## Gate semantics (carry forward)

- calm (T26 target): head turns the short way between key frames, <= 30 deg off, 6 may miss of 419. The gate's
  key frames are keys.json `shots[].keys` filtered f<=516; it measures `T[f][15]` = c^-1*headWorldQuat.
- ground (T26, NOW PASSING): board lowest point 0.015..0.1 BELOW the snow wherever on the snow, <= 7 deg steep
  along its length, higher only in the jumps; >= 97% of 242 frames. touch: contact shade >= 50% as strong as the
  original's in 70% of board frames / 60% of thing frames.
- backdrop: calm() median Lab of 48x48 window at keys.json calm points (359), miss = Lab > 10, need <= 71.8 (s169: 70 PASS).
- trees: per shot median of scan.dark; miss = median < half original's; 2 misses allowed (S01, S03 use them).
  forest: fir-mask Dice per shot, miss = k<0.7, budget 3, FLOOR 0.5 - S03 0.67, S10 0.54, S15 0.63 are the 3
  misses; keep S15>=0.5. trees/forest/pines skip S16/S17; skyline includes all.
- things: per thing over key frames EXCEPT S16/S17, middle 80% of box, 5 clusters, tol 13; <= 12 wrong.
- cloth: jacket/trousers/boots rendered medians over 18 frames, each <= 13. Replica t15n2-cloth.py.
- colour: 90x160 downscale, 144 cells of 80x80, Lab dist; mean <= 10 AND worst frame <= 17. s171: mean 10.7,
  worst f126 18.5. **BLOCKED cross-task (decisions.md s170): residual is rider pose / tree saturation / camera
  framing / thing placement, owned by T26/T27/T28/T15o/T15z. Do NOT chase it under T15n2 alone. T15n2 LAST.**
- shade (T15n FINAL): 2/14 miss (S01 b, S05 quarter+edges); cap 3. black: <= 4 of 117. earth/shade gates skip
  S16/S17 AND only frames < 510.
- map gate = 6 subchecks: above, shade 618 <= 17%, groove 560 <= 12, glow 618 >= 3, gold 618 >= 10.5, fine 660
  ratio 0.7-1.5. Probe: scripts/t15r-map.py. sharp: edge ratio >= 0.55, <= 4 misses; S16 frames ALL measured.
- furrow: across() L-range at 8 FURROW points f522-540 (ALL S16), cap 1. The one miss is spent: f530. Do not chase.
- Failing at s171 (11): joined, hem, calm, behind, extra, skyline, pines, alike, track, spruce, colour. Owned by
  T27 (joined, hem), T15z (behind, extra, track), T15o (skyline), T28 (pines, spruce), T15t (alike), T15n2 (colour, LAST).

## Calibration / gotchas (carry forward + NEW from s171)

- NEW (s171): the calm anchors are the head's CAMERA-RELATIVE world quaternion at the 85 face frames, in
  scripts/solve-calm.json. The head channels (headNod/headTurn/headTilt) are keyed AT the face frames in every shot
  (verified). unifyRider's head-position line must run AFTER the quaternion write so the centre stays on X.
- NEW (s171): `between4`/`apart4` (tools/film.mjs line 327) are the gate's short-way slerp / angle; reuse their
  math. A THREE.Quaternion.slerp with a dot<0 negate is equivalent.
- (s170) the ground trick's target `a` is the POST-TRICK lowest point; `contactFade = clamp(1 - a/0.45)` is 1 on
  the snow (a=-0.04) and falls off in jumps. The contact patch is a rectangle in the ground shader oriented along
  the board's horizontal length axis; it is 0.46/0.20 with first fade 0.10.
- (s169) the map's light is a package - far-side sun [-6,7.5,-7] + rose sunColor + dark shade rig + rose snowTint
  + x1.28 side rows + dark lit fir. Changing ONE re-opens the edge columns. Elevation 9 REVERTED.
- (s169) decor `nosh: true` = castShadow OFF only; it does NOT remove the snow pillows.
- (s169) applyLight (src/main.js) accepts track functions for sunPos, sunInt, skyInt, hemiInt, fillInt, ambInt
  (helper `tr(v, d)`); mod.snowTint tints the ground per shot; mod.bloom is a [uB1,uB2] pair.
- (s168) the furrow windows (f522-540) read tree-shadow contrast: S16 keeps the default low sun ([-6,2.2,3.5], 6.7)
  until 541 and ramps to the map sun by 548; do not "simplify" to one sun.
- (s168) the additive glow ribbon over bright snow CLIPS to a flat white rope at x1.7; the gold [0.8,0.52,0.15]*1.8
  fall 0.8 keeps glow 4.7; do not steepen the fall. BOKEH_FRAG must stay a weighted (gaussian) kernel.
- (s166) the groove extension direction must be straight +z (constant world x), NOT the unprojected end tangent.
- (s166) S16/S17 lens 0.005; the blur at 633-645 is the separate mod.blur track (s17.js). Blur tops out at 0.42.
- (s165) sky reach is per-shot `mod.sky.reach` (src/sky.js uReach); DEFAULTS.reach 0.12.
- (s164) decorCache RAYCAST is blind to INSTANCED trees; wall trees frozen at baseline sx.
- (s163) tree SHADOWS and mod.shade fir stand on some "snow far" calm points and are NOT in decorCache.
- (s162) offline gate replicas: t15n2-dark.py, t15n2-things.py, t15n2-probe.py, t15n2-cloth.py, t15n2-skyfit.py,
  t15n2-pipe.py, t15n2-reachfit.py, t15r-map.py, t15r2-colour.py, t15r2-rowfit.py.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } in main.js for raycasts/evals.
- (s161) shadefill contract - shadefill.fillMat writes m.emissive and records userData.fillEm; applyLight restores
  fillEm outside S02, never zero intensity.
- (s160) sky gradient smoothstep(0.0, uReach, d.y). Default hor #c9c2c1.
- (s159) three r187 has NO per-object light masking; layer lights are dead.
- Sky dome = unlit ShaderMaterial (src/sky.js), per-shot mod.sky {top,hor,reach,cloud,cloudAmt,sunDir,sunCol,sunAmt};
  only S02 has sunAmt>0.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change; NEVER --only
  before typing. LEAN solve only on bc44908 baseline. NOTE: the calm write changes head orientation but NOT the
  head solve's inputs, so the solve need NOT be re-run for calm - but DO re-run it if you change head geometry.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234 ground misses
  baseline-own. Spin follow gain 0.35 keeps q2 8-44 (cap 70). Boot toes along board LOCAL Z, board LENGTH = LOCAL X.
- Crouch channel does NOT reach body transform (unifyRider overwrites). Ground trick (T10b) scales rider.root about
  the CAMERA by k=(H-a)/(H-h); window.__contact debug handle. Grazing cameras: vertical world motion ~240 px/m at
  8 m; touch near band 3..3+max(8,0.05w) px below box bottom; contact spot 0.35 h camera-ward.
- Spruce settled (wide 0.52, ceiling 0.62); re-probe with spruce-gate.js after silhouette changes.
- scripts/: solve-shade.mjs (FINAL), t15n2-* , t15r-map.py, t15r2-colour.py, t15r2-rowfit.py, t15n2-raycast-run.js,
  feet-probe.js, things-pool.py, spruce-gate.js, cam-proj2.py, forest-loop.py, t25-*, solve-head/type-head/solve-lean,
  portrait-score.py, forest-map.py. NEW s171: scripts/capture-calm.mjs (the anchor capture, writes scripts/solve-calm.json).
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at start; start
  Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check. Page gets HTTP 403 on /reference; out/ is
  fetchable. shots/ and out/ are gitignored. reference/frames are named NNN.jpg (3 digits, no padding beyond: 560.jpg).
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`