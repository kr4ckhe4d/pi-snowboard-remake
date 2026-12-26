# Handoff

## Current state (session 222 end)

**T18i is [~] PARTIAL; 66 of 67 checks pass** (out/check-t18i-run7.log; the one FAIL is `colour`,
worst frame 49 at 17.1 vs limit 17 - the baseline was exactly 17.0, zero margin). HEAD =
2cd7a92 "T18i s222 partial".

What landed in src/models/tree.js (+ background.js, s09.js, s11.js), all eight T18i points:
1. Bough-strip winding reversed for s < 0 (was s > 0) in BOTH strip calls -> both roof halves
   dark, the pale zigzag at f96 is gone (object tree + compare S04 looked at mid-session).
2. The `far` variant is OUT (treeGeometry(variant, lightsOut) now; background.js calls
   treeGeometry(+v, false)); near and far trees are the same geometry.
3. Curtain light at its LOWER edge (mix3(cRim0, cRim1, q), q=1 is the bottom).
4. Needle tufts: lower eight layers (i<8), two fans of 17 one-triangle needles per bough at
   0.97 and 0.74 of it (0.85 as long), +-1.3 rad fan (+-0.12 uneven), drop 0.10-0.75/unit,
   len (0.15+0.10R)*0.7-1.15, 0.013 wide root / point, vertex col 0.70 0.74 0.66 -> 2.3 2.55 2.1,
   uv 0.5 0.5 (sprig solid at centre - verified, tufts render), corners root-minus-side, root-plus-
   side, tip (front UP), separate rng stream `trng` (makeRng 73/29).
5. Pillows by q = k + 2i (i<3: q%3!=0; 3-7: q%2==0; 8-9: q%4!=0; above: all) - BUT with the
   scatter below; widths left at 1.05 x 0.72 low (recipe said 1.10 x 0.76 - NOT followed, it did
   not help streaks); second small pillow at 28% (recipe 10%).
6. Painted shade vertex colours on pillows 0.50 0.50 0.56 -> 0.97 0.95 0.96 (recipe 0.46/0.92 -
   the darker floor failed the spruce snow quarters), smooth sstep(-0.55, 0.70) on the unit ball
   before squeeze/droop; top cone plain 0.9; mats.snow.vertexColors = true.
7. Snowy-look firIn #a6aba2.
8. The two `bank` boxes out of s09.js/s11.js (decor arrays now empty).

Gate-forced deviations (full reasoning in .ai/decisions.md s222 - do NOT re-apply the recipe's
raw numbers blind):
- The q rule WITHOUT scatter forms horizontal pillow rings per layer: streaks dx/dy 1.3-1.6,
  6 misses. Kept the q rule but scattered pillows: angular +-0.5 rad about the bough, along the
  bough +-0.35 clamped 0.45..0.95, lift 0.25..0.75 of r; TOP layers i>=10 only +-0.10 around
  0.68 (wider pushed pillows past the bough tip -> spruce `notch` 18-19% vs 16 cap). Result:
  streaks 4 misses (cap 5).
- Glow look (S02 only): snow albedo #ffffff + emissiveIntensity 1.5 (was #d8d2dc + 0.5). The
  vertex shade multiplies EVERY look; S02's blurred hedge went 12-25 sRGB darker than the
  original's. pines S02 now misses on needles a7 b5 (within the 4-miss cap).

**Gate margins at run7 (carry forward):** colour mean 9.4 / worst f49 17.1 FAIL (cap 17);
streaks PASS 4 misses; spruce PASS but quarters 0.70 0.30 0.26 0.21 - q2/q3 sit EXACTLY on their
floors 0.30/0.26, any darkening of the snow fails it again; pines PASS 2 misses (S01 snow a2 b4,
S02 needles a7 b5); soft PASS 10/91 (AT cap); alike PASS bell 14.9 the only miss; things PASS
6 wrong; labels weakest x0.59; sits 66/66; trees/forest/skyline/stay/map PASS; errors none.

## Next session, in order

1. **Finish T18i** (only the colour f49 line and the look pass are left):
   - f49 analysis is done (decisions s222): the regression is ONE gate cell, mid-left (row 9
     col 0 of the 16x9 grid = the S02 LEFT hedge), 7.8 -> ~17 vs the baseline still; right-tree
     cells improved. The cell mixes the pre-existing S02 rider-framing residual (rider bigger
     than the original's = T09/T15n2 territory) with the hedge's tuft/shade texture.
   - Levers in order: (a) soften tuft vertex colours (tip 2.3 -> ~1.8, root 0.70 -> ~0.6) so the
     blur shows less mid-frequency contrast - verify tufts still read in `object tree` and the
     close shots; (b) look at s02.js decor: the left glow hedge's scale/position vs the original
     hedge in reference/frames/049.jpg (scripts/pick.py or the crop trick below); (c) try the
     shade floor 0.62 (tested on stills only, ~neutral, UNVERIFIED in a full check - but it buys
     spruce quarter margin, which is currently zero).
   - Baseline-compare trick: `git show 9076319:src/models/tree.js > src/models/tree.js` renders
     the pre-T18i tree (S02 does not use the background group, so for f49 only tree.js matters);
     render `still f49 --samples 4`, copy the jpg, restore. /tmp/f49-base.jpg held it this session
     (may be gone).
   - Then the done-when LOOK pass on the FINAL code: `object tree`, `compare S03 S04 S09 S10`
     opened and read (S04 was looked at mid-session on nearly-final code: no zigzag, tufts under
     spaced round pillows; S03/S09/S10 not yet re-looked at after the final edits). Confirm no
     band across S09 (banks gone).
   - Full `check` must end with colour passing (all 67) before ticking T18i [x].
2. Then T18b (stays [~] until T18h), T18h, T18c, T18g, T18e, T19-T22, and T18j (gift bow upright
   loops, stocking letters on the cuff, bell brass depth only with an alike-replica proof, wreath
   sprig definition).
3. Re-score the rubric at the next full review (last scored s208; T18f + T18i were meant to lift
   Things and the trees).

## Failed levers (do not retry blind)

- Low 526 camera; widening the contact-spot core; ring discard-in-shader; lumpy lips; wreath
  sink 7.5%; stocking toe growth; stocking fillCol #8a2a5e; wreath sprig tint; snow albedo
  brightening; bell metal darkening / bow #120105; snowman knit darkening (s221 list, all in
  decisions.md).
- NEW s222: pure q-rule pillow rings (streaks 6 misses); wider top-layer pillow jitter (spruce
  notch); glow snow albedo alone without emissive (vertex shade multiplies; white + 1.5 needed);
  tufts OFF (made f477/f504 streak cells WORSE - they add dy, not dx); shade flat 0.9 (made the
  hedge cells worse); pillow width 1.10/0.76 (no streak benefit).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- scripts/pines-replica.py (NEW s222): offline replica of the streaks dx/dy metric on stills
  (360x640 LANCZOS, fir mask, skip boxes from keys.json) - ratios track the gate within ~0.1-0.3;
  use it to bisect tree changes in ~1 min instead of a 2-min check.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, foreground, timeout 320, write to
  out/check-*.log. OTHER SESSIONS run checks in /tmp COPIES and commit here: `pgrep -fx "node
  tools/film.mjs check"` first and check /proc/<pid>/cwd; never run two in THIS folder; re-read
  git log AND the task texts after every commit batch.
- `node tools/film.mjs still fN fN --samples 4`; `strip S03`; `compare S03 [--zoom rider]`;
  `object gift|tree|...`; `eval "<js>" --t 2.0` (IIFE; window.__film.objects.<thing>;
  window.__film.rings; window.__dbg = { decorCache, scene, camera, THREE }). `--query "noring=1"`.
- Stills write to ./shots/still/ NNNN.jpg (4 digits); reference frames 3 digits under
  reference/frames/; compare sheets to shots/compare/Sxx-N.jpg (regenerated per run - always check
  mtimes before trusting an old sheet).
- scripts/pick.py: box-relative colour probe, original vs still, needs a fresh still.
- Offline gate replicas in scripts/ (alike-replica, colour-delta, colour-probe, touch-probe,
  things-gate + things-boxes, t15n2-*, t15r-map, t28-*, t29-spray, t15t-*, t15o-*, forest-loop,
  t15za-*, t15zb-*, pines-replica); check-music.mjs; spruce-gate.js; gen-backgrounds.mjs;
  t18b-strip-decor.mjs.
- track()/trackLinear() CLAMP to the first key outside the key range - relevant to any S16 ramp
  edit.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static
  tall decor back into a BG shot.
- bg group build must stay a pure function of time; instance jitter from hash1(i*13+7).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry
  out of it.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json
  STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes;
  scale->0 removes a thing from `extra`; trackLinear must span the shot end. A shot's
  `scale: { name: k }` multiplies BASE_SCALE about the base.
- window.__film = { ..., objects, rings: lips, info, stage, ... }; window.__dbg = { decorCache,
  scene, camera, THREE }.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X. S07 TURN budget
  minimal-turn chain; S08 232/234 ground misses.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` =
  [[banner2027,488,496]]; keys per-frame under keys['N'] (UNPADDED); frames 141/378 have no keys
  boxes; 526 has only banner2027; shot sheets reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b);
  reference/objects/<name>.jpg close-ups; reference/frames/NNN.jpg single frames (the colour
  gate's originals).
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick
  UNLIT frames for albedo probes (f327/f114/f150 are LIT).
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; spruce
  firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are CLOSE-look gate
  loads. NEW s222: the spruce gate's snow quarters are AT their floors (0.30/0.26) with the
  0.50/0.97 shade - treat any darkening of tree snow as a spruce fail; fir()'s snow threshold is
  relative to the tree's own 5th/97th L percentiles; stage background is #dfe3e6.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated pair.
- S12's tree group is STATIC in world (userData.static, no turn): new S12 hill goes in
  background.js's S12 branch as a world-space sphere.
- LIPS/RINGS: keep them out of the measured groups (separate groups); frustumCulled=false and
  receiveShadow=true; ring inner radius from the thing's lowest-quarter footprint at LOAD time;
  the ring shares ground.material (nofill). Ring recipe: width 0.12*(0.6+0.8 w1), height
  0.032*(0.55+0.9 w2), normals flattened to 30% horizontal, distance shrink s=min(1,10/d) about
  the foot, inner edge 0.97 of the outline, uv = world xz/800. Rings exposed as
  window.__film.rings for the sits ring clause.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time, let a
  check decide.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift
  body).
- NEW s222: vertex colours multiply into EVERY look's albedo - a "close-look" vertex tweak
  changes glow/dark/lit renders too; compensate per look or choose values all looks tolerate.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; S12 dome/wall residual
  accepted until T18h fits it (measurements in decisions s214).
- T15n2 `colour` was BLOCKED until T18c; the f526 framing residual FIXED at s220; the f126
  board-nose cell is T19.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207;
  T18 review + face fix s208; T18a tree rows s209; s210-s221 in decisions.md.
- s222: the T18i task text's claim that its recipe trial was "1 of 67 fails" did NOT reproduce;
  streaks/spruce/colour forced the documented deviations. The recipe's raw numbers (shade
  0.46/0.92, pillows 1.10/0.76, second pillow 10%, pure q rings) are closed as tried.