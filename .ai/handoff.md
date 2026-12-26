# Handoff

## Current state (session 216 end)

**T18f is [~] PARTIAL, committed after this handoff.** Check out/check-t18f-s216-run4.log:
**2 of 67 fail: `alike`, `colour`** (was 1 of 67 = sits at s214; sits/front/labels/touch/things/
place/size all PASS now). Landed and gate-verified this session:
- **sits PASS**: the s215 sink (SINK_SHARE main.js) + snow lips + the S07 stocking 186 key
  y 0.1->0 (it floated -7%; s07.js place track now y 0 there). SINK_SHARE beanie/house lowered to
  the sits floor 0.03 (their alike cells were 0.1 over with the bigger sink):
  {gift .035, snowman .085, bauble .08, stocking .045, bell .04, beanie .03, house .03}.
- **front PASS**: S06 bauble place leg now goes BEHIND the rider: keys [156,[-0.3,0,-4.85]],
  [157,[0.5,0,-5.5]], [160,[0.9,0,-5.6]], [162,[1.25,0,-5.4]], [166,[2.6,0,-4.6]] (the old leg
  crossed in front at 158/160, 20-37% hide; 157/160/162/166 carry no gated boxes).
- **labels PASS** (beanie brim restored, see below). **things 9 wrong cap 12 PASS**, **place**,
  **size**, **touch** PASS.
- **Model look edits on disk, sheet-looked (object sheets regenerated this session)**:
  bell.js: gold metalness 0.5 / roughness 0.3 (polished), bow = two plump torus loops
  (TorusGeometry(0.068,0.058) scale 1.35,0.9,0.6 at +-0.115,0.645) + wide notched tails at
  (+-0.06,0.585,0.11) rot z +-1.3, knot y 0.62, holly fan 3 leaves len .21/.24/.21 base y 0.625
  rot.x -0.55 (above the knot); stocking.js: ONE foot (heel+fillet spheres deleted),
  FOOT.s [0.38,0.2,0.165] p [-0.045,0.2,0], white flakes rgba(250,246,244,0.85), knit repeat (2,2);
  snowman.js: dome hat kept, twig forks two short uneven (0.05/0.065, rot 0.62/-0.5);
  gift.js: rounded boxes + broad flat torus bow loops (tube 0.046) + tails on the lid;
  beanie.js: brim ribs 1.4.
- **ALBEDOS THE GATES BIND (restored to s214 tuned values where a guess broke a gate)**:
  gift RIBBON #40051d, paper #8c6d60 / lid #96766a; snowman snow #aca0ae, scarf #7c364f (knit +
  tail canvas), hat crown/brim base = knitCanvas DEFAULT (#2e0215, no base arg); stocking
  CUFF #c9b0b6, knit hi "140,10,45", fillT 0.015 fillCol #8a3a56; beanie brim base #c2b2a8
  ribs 1.4; house roof tileCanvas base #8f7f7b, strokes 0.55/0.5 alpha, dusting 0.5/0.25,
  scallops #d9d0da, strip color #b6abb6, SNOW #8f8498 (the old pale #c6bfcc rendered a lit white
  slope #dacfd2 against the original's mauve #86717d alike cell at 444). Do NOT brighten these
  again without a check: every brighter variant pushed alike/labels/colour over (run1-run3 logs).
- **S05 snowman brought INTO frame** (the original has it at the left through 120-134; its
  absence was the f126 colour delta): s05.js place track now [120,[0.8,0,-4.5]],[124,[-0.1,...]],
  [128,[-0.9,...]],[134,[-1.9,...]]; eval ndc -0.76 at 126. BUT it reads too BIG and too CLOSE:
  f126 colour went 17.1 -> **17.7** (limit 17). The original's snowman at 126 is about HALF our
  apparent width and sits lower-left; compare crops /tmp/snow126.png method (crop (0,480,240,900)
  of shots/still/0126.jpg vs reference/frames/126.jpg).

## Next session, in order

1. **Finish T18f** (all in the two failing lines + the look clauses):
   a. **f126 colour (17.7, cap 17)**: make the S05 snowman smaller/farther - raise its z to about
      -7..-9 across the sweep (keep ndc x ~-0.8 at 126: x ~-0.5..-0.7 at that depth) and check the
      apparent width ~half of run4's; verify with a still f126 crop against reference/frames/126.jpg
      BEFORE a full check. Optionally snowman snow albedo #d8d2da now (the snowman is in S05's
      frame; run2's mean was 9.5 with it) - only if the crop shows the body too grey.
   b. **alike snowman 10.7 vs 10.5**: worst cells at 114 are hat/arm zone (#794f48/#886075);
      try the snow-body albedo or a slightly larger holly-free hat; 0.2 over.
   c. **alike stocking 8.9 vs 8**: cells at 192/222 (lit foot #8c4f63 vs #691430, shade pair);
      color-pick loop: render still f192, sample the same region in reference/frames/192.jpg,
      move CRIMSON or the fill pair toward the target, max two rounds. 0.9 over.
   d. bell 15.6 + wreath 10.3 are the TWO accepted alike misses - do not chase them further.
   e. Then the Done-when remainder: `compare S03 S04 S06 S08 S10 S11` looked at (nothing hovers,
      each thing has its snow lip) and the lips re-looked at f57/f96 (still egg-like at s215;
      tune the lip lumps if needed).
2. Then **T18h** (S12 dome) - constraints in the task text; T18b stays [~] until it lands.
3. Then T18c (shade/sky; colour worst f49 17.0 AT cap), T18g, T18e, then T19-T22. T19 also owns
   the S05 rider pose and the snowman-absence look (now half-fixed by the track move).

## The rubric (scored s208; re-score at next full review, all must reach >= 4)

- Capybara 3 (muzzle weight, S05 pose, f33 thigh-boot gap -> T19/T18g), Things 3 (T18f/T18d),
  Snow and landscape 3 (S12 dome = T18h), Light and colour 3 (T18c), Motion 4, Effects 4,
  Map 4 (T18e), Sound 4.

## Gate margins and baseline facts (carry forward)

- run4 (out/check-t18f-s216-run4.log): 2 of 67 fail = alike (snowman 10.7/10.5, stocking 8.9/8,
  bell 15.6/10.5, wreath 10.3/10 - cap 2 misses), colour (mean 9.5/10, worst f126 17.7/17).
  Everything else PASS incl. sits (0/52), front, labels, touch, things (9 wrong cap 12), place,
  size. Earlier runs: run1 5 fail (front,sits,alike,colour,labels), run2 4, run3 3.
- trees gate: cap 2; 1 miss (S01 accepted, do NOT chase). pines: cap 4; 1 miss (S01). forest:
  0 misses, weakest 0.76 (cap 3). skyline: PASS all 14 (S12 gated only at f393, cap 7%).
  stay/streaks/spruce/black/behind(1/62 S12 banner2026 f399 9% accepted)/soft 6/91/shade 2/14/
  168-169 spray accepted. behind 1/62 accepted. alike misses bell+wreath accepted.
- Music: scripts/check-music.mjs 9/9. Air moments: frames 167-184, 346-361, 503-516.
- things gate at run4: 9 wrong (cap 12): snowman too little #730a27/#a37888/#7c364f + not-in-
  original #ad1f2a 22%; bauble not-in-original #a1aa6a 19%; stocking too little #883a59 9% vs 26%;
  bell too little #8e7564 13% vs 38%; wreath #781634 6% vs 19% + extra #40531e 27%. (The bauble
  green #3a6238 still renders an olive-ish extra cluster #a1aa6a - the pixel-iteration against
  reference/frames/144.jpg was NOT done; sample the rendered band pixel vs the reference, the
  pipeline is not multiplicative, do not trust albedo numbers.)

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~90-120 s, foreground, timeout 300-320, write to
  out/check-*.log; `pgrep -fx "node tools/film.mjs check"` first - other sessions may run checks in
  /tmp COPIES and COMMIT HERE; never run two checks in THIS folder; re-read git log at start.
- `node tools/film.mjs still fN fN --samples 4` (16/48 for looks); `strip S03`;
  `compare S03 [--zoom rider]`; `object tree|gift|...` (regenerates shots/object/<name>.jpg,
  original left remake right at 0/45/90/180); `eval "<js>" --t 2.0` for raycasts and projections
  (`window.__dbg = { decorCache, scene, camera, THREE }`; window.__film.objects.<thing> world
  group; use an IIFE `(() => {...})()` - bare `const` fails eval). Stills write to ./shots/still/
  NNNN.jpg.
- Offline gate replicas: t15n2-*.py, t15r-map.py, t28-*.py, t29-spray.py, t15t-*.py, t15o-*.py,
  forest-loop.py, t15za-*.py, t15zb-*.py; scripts/check-music.mjs; scripts/spruce-gate.js;
  scripts/gen-backgrounds.mjs, scripts/t18b-strip-decor.mjs. out/check.json holds per-frame
  skyline/forest/shade maps - read them before guessing.
- Color-pick loop: render a still, sample the same pixel region in your still and
  reference/frames/NNN.jpg with PIL, compare mean RGB, adjust the albedo toward (target/current) -
  two rounds max, then let the gate decide.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of all tracked tall meshes: NEVER put
  static tall decor back into a BG shot.
- bg group build must stay a pure function of time: camY from mod.cam.pos(shotFrom)[1]; instance
  jitter from hash1(i*13+7).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out
  of the tag's projected box. Under brighter surroundings a DARK band reads as "dark lettering".
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material.
  toneMapped:false decal materials flood their cells with their own hue at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN (G-R ~ +16) to read as fir.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json
  STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes;
  scale->0 removes a thing from `extra`; trackLinear must span the shot end (s10 bell scale ends
  [360, 1.412]).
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
  labels/things; raised S08/S10 sun not retryable without a label-safe fix. THE CUFF ALBEDO IS
  PINNED AT #c9b0b6 (s216 proved #d9d2c8 falls labels to x0.39).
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
- THE ALIKE GATE IS THE CONTRACT for thing albedos: every "look" brightening tried at s216 that
  was not gate-tuned (paper, cuff, brim, scarf, snow) regressed alike/labels/colour. Change ONE
  thing albedo at a time and let a check decide; the s214-tuned values listed above are the
  safe baseline.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; S12 dome/wall residual
  accepted until T18h fits it (measurements in decisions s214 - do not re-derive).
- T15n2 `colour` was BLOCKED until T18c - colour mean PASSES (9.5); the f126 worst is T18f's own
  snowman-in-frame sizing (next session step 1a), f49 17.0 at cap is T18c.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s216 in decisions.md.
- The fir distance question is CLOSED by s213 (far variant); do not reopen the close
  albedo/rim. T18a is CLOSED (s214): do not reopen the tree model for the look-at clauses.