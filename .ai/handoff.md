# Handoff

## Current state (session 215 end)

**T18f is [~] PARTIAL, committed 6c93531.** Done this session (smoke-rendered at f57/f96/f144/
f282/f357, page loads clean, but **NO full check has run since the edits**):
- **Sink** (`sits` fix): `SINK_SHARE` in main.js {gift .035, snowman .085, bauble .08, stocking
  .045, bell .04, beanie .045, house .04}; applied in applyShot AFTER the position reset and
  BEFORE the contact-spot block: `g.scale.multiplyScalar(k)`, `g.position.y -= (k-1)*thingH*S`
  with k = 1/(1-share). Measured share = k-1 (gift 3.6%, snowman 9.3%, bauble 8.7%, stocking
  4.7%, bell 4.2%, beanie 4.7%, house 4.2%) - all above the gate floors, all < 20%. place/size
  do not move: MEASURE clamps y<0 to the snow line for the seven names.
- **Snow lips**: separate `lips{}` groups (26 instanced half-buried lumps each, w 0.09-0.14,
  h 0.035-0.055, ring from the thing's lowest-quarter footprint), transform copied from the
  thing each frame and lifted back to the snow line (`lp.position.y = g.position.y + drop`).
  They are NOT inside F.objects[name] on purpose: MEASURE and sits walk every drawn mesh under
  the object group and a lip would widen every measured box by ~20%. Still read a bit egg-like
  at f57/f96 in the s215 stills (pre-last-tweak); re-look after the next render.
- **Far bell 345-360 re-solved on the snow plane** (was lifted y 0.63-0.86 on "windowed
  rises", sits -16 to -104%): s10.js place keys + scale track retyped from the ray-plane solve
  (numbers in decisions s215). Screen boxes land within a few px of the original's at every
  key (verified by projection eval). **WATCH**: the 351 (z -44.5) and 357 (z -78.6) solves put
  the bell beyond/inside the S10 bg tree line - look at the S10 strip/stills for trunk
  intersection; if ugly, the fallback is to nudge those two keys laterally only within a few
  metres and re-verify the box projection with the same eval method (/tmp/solve-bell2.js
  pattern).
- **Model look edits on disk, NOT yet looked at**: gift.js (roundedBox extruded bevel, paper
  #7d7161/#8a7c68 beige-gold, cream flakes, broad flat torus bow loops + tails lying on the
  lid, unlit letters #6d0d24), snowman.js (dark twigs #2e2018 thinner, dome hat + high stripe +
  pompom 1.05, scarf #6e1228 thicker + tail in FRONT at z 0.31, eyes 0.015, 5-dot smile on the
  head surface), bauble.js (CRIMSON #5c0a1e, GREEN #3a6238 - the green is a GUESS: the things
  gate wants the band to render #577549 and flags my old olive #9ea462 as extra; iterate by
  sampling the rendered band pixel against reference/frames/144.jpg, do not trust the albedo
  numbers, the pipeline is not multiplicative).
- **NOT started**: bell.js (polished brass: metalness 0.3->~0.5, roughness 0.4->~0.3, big dark
  red bow LOOPS + tails, ornament lines), stocking.js (cuff WHITE wool #c9b0b6->~#d9d2c8, one
  foot - drop the heel+fillet spheres, widen FOOT.s to ~[0.40,0.21,0.17], finer knit ribs),
  beanie.js (brim whiter #c2b2a8->~#cfc8bd). House needs only its sink (done).

## Next session, in order

1. **Finish T18f**: the three model files above, then `node tools/film.mjs check` (foreground,
   timeout 300, write out/check-t18f-sNNN.log). Target: `sits` PASSES (it was the ONLY failing
   line at s214: 39/52) and nothing that passed fails - especially `place`, `size`, `touch`
   (the bell move changes the 351/354/357 contact shades - they were 3 of 11 things-misses and
   may improve), `things` (bauble green/crimson + snowman scarf move its clusters), `alike`
   (bell 14.1 and wreath 10.3 are the 2 accepted misses; the bell brass/bow must not push a
   third thing over), `labels`. Then `compare S03 S04 S06 S08 S10 S11` looked at: nothing
   hovers, each thing has its lip. Re-look the lips at f57/f96 and tune if egg-like.
2. Then **T18h** (S12 dome) - constraints and method in the task text; fit offline with eval
   projections, then compare S12 + full check; watch skyline at f393 and forest k (weakest
   0.76). T18b stays [~] until T18h lands.
3. Then T18c (shade/sky; colour PASSES but worst f49 17.0 AT cap 17 - any change that lifts
   S02 fails colour), T18g, T18e, then T19-T22. T19 also owns the ungated S05 snowman absence.

## The rubric (scored s208; re-score at next full review, all must reach >= 4)

- Capybara 3 (muzzle weight, S05 pose, f33 thigh-boot gap -> T19/T18g), Things 3 (T18f/T18d),
  Snow and landscape 3 (S12 dome = T18h), Light and colour 3 (T18c), Motion 4, Effects 4,
  Map 4 (T18e), Sound 4.

## Gate margins and baseline facts (carry forward)

- Start check s214 (out/check-t18-s214-base.log / -run1.log): 1 of 67 fail = sits (39/52).
  NO check has run since - the first check of the next session is the verification.
- trees gate: cap 2; 1 miss (S01 12 vs 29.3 - old decor, accepted, do NOT chase). pines: cap 4;
  1 miss (S01 - same accepted shot). forest: 0 misses, weakest 0.76 (cap 3, floor 0.5, limit
  0.7). skyline: PASS all 14 (S12 gated only at f393, mean cap 7%). stay PASS. streaks PASS.
  spruce PASS. black PASS (1 miss S02 6% vs 2%, cap 4). colour PASS mean 9.5 / worst f49 17.0
  AT cap. behind 1/62 (S12 banner2026 f399 9% - accepted, do NOT re-solve). alike 2/8 (bell
  14.1 / wreath 10.3 accepted). soft 6/91; shade 2/14; 168/169 spray misses accepted; S01 decor
  load-bearing for the spray gate (do not revert); S01/S02/S16/S17 stay fog-free by the recipe.
- Music: scripts/check-music.mjs 9/9. Air moments: frames 167-184, 346-361, 503-516.
- things gate at s214: 6 wrong (cap 12): snowman too little #7c364f 3% vs 16%; bauble too
  little #83162e 11% vs 25%, #577549 4% vs 16%, extra #9ea462 22%; wreath too little #781634
  7% vs 19%, extra #41531f 28%. The s215 bauble/snowman albedo edits aim at these; verify.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~90 s, foreground, timeout 300-320, write to
  out/check-*.log; `pgrep -fx "node tools/film.mjs check"` first - other sessions may run
  checks in /tmp COPIES and COMMIT HERE (s215 saw two, cwd /tmp/...scratchpad); never run two
  checks in THIS folder; re-read git log at start.
- `node tools/film.mjs still fN fN --samples 4` (16/48 for looks); `strip S03`;
  `compare S03 [--zoom rider]`; `object tree|gift|...`; `eval "<js>" --t 2.0` for raycasts and
  projections (`window.__dbg = { decorCache, scene, camera, THREE }` set at main.js end;
  bg groups by `o.isGroup && o.userData.turn`; S12's group has `userData.static`). Stills write
  to ./shots/still/NNNN.jpg (4 digits).
- Offline gate replicas: t15n2-*.py, t15r-map.py, t28-*.py, t29-spray.py, t15t-*.py, t15o-*.py,
  forest-loop.py, t15za-*.py, t15zb-*.py; scripts/check-music.mjs; scripts/spruce-gate.js;
  scripts/gen-backgrounds.mjs, scripts/t18b-strip-decor.mjs. out/check.json holds per-frame
  skyline/forest/shade maps - read them before guessing.
- Color-pick loop for the things gate: render a still, sample the same pixel region in your
  still and reference/frames/NNN.jpg with PIL, compare mean RGB, adjust the albedo in the
  direction of (target/current) - two rounds max, then let the gate decide.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of all tracked tall meshes: NEVER put
  static tall decor back into a BG shot.
- bg group build must stay a pure function of time: camY from mod.cam.pos(shotFrom)[1]; instance
  jitter from hash1(i*13+7).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry
  out of the tag's projected box. Under brighter surroundings a DARK band reads as "dark
  lettering".
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material. toneMapped:false decal materials flood their cells with their own hue at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN (G-R ~ +16) to read as fir.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json
  STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes;
  scale->0 removes a thing from `extra`; trackLinear must span the shot end (the s10 bell scale
  track now ends [360, 1.412]).
- window.__dbg = { decorCache, scene, camera, THREE }; window.__film.objects.<thing> world group.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; grazing cameras:
  vertical world motion ~240px/m. S07 TURN budget minimal-turn chain; S08 232/234 ground misses.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames are 720x1280 PORTRAIT; `absent` =
  [[banner2027,488,496]]; reference/frames NNN.jpg (3 digits); shot sheets reference/shots/Sxx.jpg
  (S10/S12/S15/S17 come as a/b); reference/objects/<name>.jpg close-ups.
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; the `far` variant
  is the distance spec; spruce firTip/quarter/notch still pin the CLOSE model; `streaks` kept at
  bay by the 0.34-out/0.94-up normals + reversed roofP/curtain windings; fir albedo #8d918a and
  rims 2.9 are CLOSE-look gate loads - the distance rim lives in the `far` geometry only.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; raised S08/S10 sun not retryable without a label-safe fix.
- Wreath/bauble/snowman look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated-yellow pair.
- Two other sessions may run film.mjs against copies AND commit here: verify logs with ps/git
  before trusting; regenerate compare sheets yourself before judging.
- S12's tree group is STATIC in world (userData.static, no turn): any new S12 hill goes in
  background.js's S12 branch as a world-space sphere (scale (s, s*sy, s*0.8), y -s*sy*0.3,
  fogKeep, nofill) - do not hang it on the camera.
- LIPS: keep them out of the measured groups (separate scene groups); their InstancedMesh is
  frustumCulled=false and receiveShadow=true; the lip ring radius comes from the thing's
  lowest-quarter footprint at LOAD time - if a thing's envelope changes, the lip follows
  automatically.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; S12 dome/wall residual
  accepted until T18h fits it (measurements in decisions s214 - do not re-derive).
- T15n2 `colour` was BLOCKED until T18c - colour now PASSES (9.5/17.0), so T18c is polish, not
  a gate cure, unless f49 moves.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s215 in decisions.md.
- The fir distance question is CLOSED by s213 (far variant); do not reopen the close
  albedo/rim. T18a is CLOSED (s214): do not reopen the tree model for the look-at clauses.