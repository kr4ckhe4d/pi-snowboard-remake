# Handoff

## Current state (session 217 end)

**T18f is [~] PARTIAL, committed.** Check out/check-t18f-s217-run3.log: **1 of 67 fail: `alike`**
(stocking 8.5 vs 8 at median frame 198, bell 15.6, wreath 10.3 - 3 misses, cap 2; snowman now
PASSES). Everything else PASSES incl. **colour** (mean 9.5, worst f49 17 AT its cap - f126 fixed),
sits, front, labels, touch, things (8 wrong cap 12), place, size, ground, boots, steady...
Landed and gate-verified this session (run3 = current disk state):
- **S05 snowman in frame at the right size**: s05.js place track now z -7.5 across the sweep with
  denser keys [120,[0.5]], [124,[-0.91]], [126,[-0.97]], [128,[-1.5]], [134,[-2.4]] plus
  `scale: { snowman: 0.75 }` (about the base; sink/lips follow). f126 colour 17.7 -> 16.4, every
  S05 frame <= 16.7. The remaining f126 worst cell (x120 y1080) is the **board nose** (rider
  framing) = T19, not T18f.
- **Snowman alike PASSES**: hat crown+brim knit base #2e0215 -> the scarf's #7c364f with 340
  seeded white snow flecks (knitCanvas has no fleck option - the flecks are painted on the canvas
  with makeRng(3107) in snowman.js); AND the name tag cylinder radius 0.29 -> 0.305: at 0.29 the
  tag sat INSIDE the scarf torus (front bulge z 0.295 at the centre line) and the depth test ate
  the glyph band, so the lit name at 108/114 read as a dim halo wash (this was a big alike cell
  error AND a look bug). Check other tags for the same trap before believing any "dim label".
- **Stocking leg/ankle grew left** (leg cyl r 0.27/0.29 at x 0.02, ankle scale x 1.15 at 0.05,
  leg flake decals to x 0.10/0.08): the 192/222 alike cells were catching pale background
  through a too-narrow leg. The toe did NOT grow (see failed levers). BOXES UNCHANGED (toe and
  cuff still the extremes) so place/size/sits did not move.

## Failed levers this session (do not retry blind)

- Stocking **toe** leftward growth (FOOT.s[0] 0.42 / p -0.075): fixed 192/222 but broke the f240
  cell (x0-25 y75-100 mauve vs deep crimson) and moved the median to 240. Reverted; FOOT is back
  at { s: [0.38,0.2,0.165], p: [-0.045,0.2,0] }.
- Stocking **fillCol #8a2a5e** (less green, more blue) for the 198 shade cells: gate went 8.5 ->
  9.2 (run4, out/check-t18f-s217-run4.log). Reverted to #8a3a56 (which also sits inside the
  things gate's #883a59 shade cluster - the two gates pull OPPOSITE ways on that fill: things
  wants its G ~58, the 198 alike cells want G ~36; a flat fill cannot do both).
- Wreath **sprig tint** blue-weighted lift (0.62/0.62 base): moved the 327 mid cell ~nothing
  (B stayed 62 vs 92) - those cells are ribbon/text dominated, not needle dominated. Reverted.
- Snow albedo brightening: NOT tried again (handoff s216: gate-bound at #aca0ae).

## Next session, in order

1. **Finish T18f alike** - ONE of the two must land (bell stays an accepted miss; misses cap 2):
   a. Stocking 8.5 vs 8 (median frame 198; cited cells x0-25 y50-75 #993e59 vs #972560 and
      x0-25 y75-100 #98576d vs #842456 - my left column is pink-mauve where the original is
      deep blue-crimson). Untried levers: diagnose WHERE the lit-side G ~47-88 comes from (the
      knit albedo CRIMSON #42002a has G 0, fill is only 0.015 linear luminance - so something
      else lifts G: probe with a fillT=0 render via eval, or read shadefill.js to the end);
      the cuff/text are pinned; do NOT touch S08 sun (pinned).
   b. Or wreath 10.3 vs 10 (median 327; cited cells are ribbon+text dominated: my lit ribbon
      reads warm #8e533e vs the original's mauve #87605c). Untried levers: RIBBON albedo #2e0010
      slightly up/blue (#30001c-ish), or the wreath halo/glyph size (the original's lit glyphs
      are big and WHITE - mine gold and thinner); LIT colour is GLOBAL (labels gate) - risky.
   c. Then the Done-when remainder, still open: `compare S03 S04 S06 S08 S10 S11` looked at
      (nothing hovers, each thing has its snow lip) and the lips re-looked at f57/f96 (tune the
      lip lumps if still egg-like).
2. Then **T18h** (S12 dome) - constraints in the task text; T18b stays [~] until it lands.
3. Then T18c (shade/sky; colour worst f49 17.0 AT cap), T18g, T18e, then T19-T22. T19 also owns
   the S05 rider pose, the snowman-absence look and the f126 board-nose cell.

## The rubric (scored s208; re-score at next full review, all must reach >= 4)

- Capybara 3 (muzzle weight, S05 pose, f33 thigh-boot gap -> T19/T18g), Things 3 (T18f/T18d),
  Snow and landscape 3 (S12 dome = T18h), Light and colour 3 (T18c), Motion 4, Effects 4,
  Map 4 (T18e), Sound 4.

## Gate margins and baseline facts (carry forward)

- run3 (out/check-t18f-s217-run3.log) = current disk: 1 of 67 fail = alike (stocking 8.5/8,
  bell 15.6/10.5, wreath 10.3/10; cap 2). colour PASS 9.5 mean / worst f49 17 AT cap.
  things PASS 8 wrong: snowman too little #a37888 8/18; bauble not-in-original #a1aa6a 19;
  stocking too little #883a59 9/26; bell too little #8e7564 13/38 + not-in-original #891f30 24,
  #a35c57 21; wreath too little #781634 7/19 + extra #3f531e 27.
- trees gate: cap 2; 1 miss (S01 accepted, do NOT chase). pines: cap 4; 1 miss (S01). forest:
  0 misses, weakest 0.76 (cap 3). skyline: PASS all 14 (S12 gated only at f393, cap 7%).
  stay/streaks/spruce/black/behind(1/62 S12 banner2026 f399 9% accepted)/soft 6/91/shade 2/14/
  168-169 spray accepted. behind 1/62 accepted.
- Music: scripts/check-music.mjs 9/9. Air moments: frames 167-184, 346-361, 503-516.
- THE ALIKE METRIC (read it in tools/film.mjs ~line 208/581 before guessing): a thing's score is
  the MEDIAN over its gated frames of a per-frame d; d = mean over the OUTLINE polygon cells of
  the SYMMETRIC nearest-neighbour (R=2 cells) Lab distance between the original picture (cut at
  the ORIGINAL box) and the remake picture (cut at the REMAKE box); the "worst" list = the two
  worst 25%-of-box quadrants OF THE MEDIAN FRAME. Cells include background inside the box where
  the silhouette leaves gaps - a narrow leg or a high hat lets pale background into cells and
  reads as a colour error. ALIKE caps: gift 7.5, snowman 10.5, bauble 12, stocking 8, bell 10.5,
  wreath 10, beanie 6.5, house 9.5; alikeMiss 2.
- **scripts/colour-delta.py** (new this session): exact PIL replica of the colour gate metric
  (90x160, 10x10 cell means -> Lab -> euclid, sum/144; verified 17.7 = the gate's f126 number).
  Use it to iterate S05-class colour fixes in ~20 s instead of a 2-min check.
- Colour-pick loop for cells: sample the same box-relative region in your still and
  reference/frames/NNN.jpg with PIL (get the boxes from out/check.json frames[].boxes; the
  ORIGINAL picture is cut at the KEYS box, the remake at its own box - they differ by a few px).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~90-120 s, foreground, timeout 320, write to
  out/check-*.log; `pgrep -fx "node tools/film.mjs check"` first - other sessions may run checks
  in /tmp COPIES and COMMIT HERE (s217 saw two in /tmp nv17/nv18); never run two checks in THIS
  folder; re-read git log at start.
- `node tools/film.mjs still fN fN --samples 4` (8/16 for looks); `strip S03`;
  `compare S03 [--zoom rider]`; `object tree|gift|...`; `eval "<js>" --t 2.0` for raycasts and
  projections (`window.__dbg = { decorCache, scene, camera, THREE }`; window.__film.objects.<thing>
  world group; use an IIFE `(() => {...})()` - bare `const` fails eval). Stills write to
  ./shots/still/ NNNN.jpg (4 digits), reference frames are 3 digits.
- Offline gate replicas: t15n2-*.py, t15r-map.py, t28-*.py, t29-spray.py, t15t-*.py, t15o-*.py,
  forest-loop.py, t15za-*.py, t15zb-*.py; scripts/check-music.mjs; scripts/spruce-gate.js;
  scripts/gen-backgrounds.mjs, scripts/t18b-strip-decor.mjs; scripts/colour-delta.py.
  out/check.json holds per-frame skyline/forest/shade maps and boxes - read them before guessing.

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
  [360, 1.412]). A shot's `scale: { name: k }` multiplies BASE_SCALE about the base (sink and lips
  follow automatically) - used for the S05 snowman.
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
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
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
  was not gate-tuned regressed alike/labels/colour; s217 added three more failed levers above.
  Change ONE thing albedo at a time and let a check decide.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; S12 dome/wall residual
  accepted until T18h fits it (measurements in decisions s214 - do not re-derive).
- T15n2 `colour` was BLOCKED until T18c - colour mean PASSES (9.5); f49 17.0 AT cap is T18c;
  the f126 board-nose cell is T19.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s217 in decisions.md.
- The fir distance question is CLOSED by s213 (far variant); do not reopen the close
  albedo/rim. T18a is CLOSED (s214): do not reopen the tree model for the look-at clauses.