# Handoff

## Current state (session 221 end)

**T18f is [x] DONE and ALL 67 CHECKS PASS** (out/check-t18f-s221-run5.log, HEAD after commit
"T18f s221: measured-colour batch ..."). This session's look batch, in order, each with a full
check (run1..run5, every one "all 67 checks pass"):

1. **Wreath needles** (src/models/wreath.js `needleTufts`): 1900 tufts x 9 one-triangle needles,
   fan +-1.1 rad, root 0.010 wide / point, len 0.088*(1-0.25|th|/1.1)*size(0.75..1.2), root
   vertex colour 0.42 0.50 0.36 / point 1.55 1.62 1.45 x brightness(0.75..1.35), material #32502d
   DoubleSide vertexColors; tuft roots at 0.70*TUBE around the tube except the back (|phi|<2.35),
   pointing outwards + lean +-0.7 along the ring. Nine pale-gold balls #8d8064 metal 0.5 rough
   0.22 at z = 1.12*TUBE at the recipe degrees/radii; loose snow balls same gold. Word band, flags
   and tag moved +0.075 forward (band apex z 0.215, letters 0.23 - no needle covers a letter);
   band/flags #1d000a. **alike wreath is no longer a miss** (was 11.1 of cap 10).
2. **Ribbon bows** (NEW src/models/bows.js `makeRibbonBow`): one swept-band recipe (40x8 grid,
   width W*(0.34+0.66 sin(pi t)^0.7), width dir (0,-sin b,cos b) orthogonalised, bulge 0.12 W
   mid, three folds 0.10 W in the first/last fifth, mirrored second loop, grooved knot ball,
   tails 0.45->1 width with a V-cut end pulled back along the tangent). Wired: gift (L .225 H
   .125 W .135 b .78, knot .048/.040/.044, tails .085 b 1.35, #36041a r .6, at (0,.612,.03);
   cord start moved to (0.005,.615,.035)); bell (loops seen from front, L .235 H .10 D .06 W .20
   b 1.4, knot .045/.055/.05, tails .13 b 1.35, #1a0207 r .75, at (0,.62,.07)); wreath (L .135 H
   .10 D .035 W .125 b 1.45, knot .026/.034/.030, tails .085 b 1.5, #120105 r .8, top at
   (0,CY+R,1.45*TUBE), bottom at (0,CY-R+0.10,1.45*TUBE)). things 7->5 wrong; bell alike
   15.5->14.9. The gift bow still reads as broad flat wings vs the original's upright loops =
   **T18j**.
3. **Gift**: paper base #877a67 (linear x 0.93 1.27 1.16), lid #7b675b (x 0.65 0.75 0.73);
   body texture repeat 1/0.66 x 1/0.48 offset 0.5 so the WHOLE canvas lands on the face (the old
   cropped middle band was why flakes read cut); five whole flake decals (0.099 = 0.15 of box
   width, #efe6cf planes at z 0.304) at face fractions (0.05,0.30)(0.16,0.71)(0.30,0.93)
   (0.82,0.64)(0.94,0.80) from upper left + four flat on the lid top (y 0.5665, z +-0.26/0.27,
   x +-0.09/0.26); tag letters unlit #55001b.
4. **Measured colours**: bauble GREEN #285835 (linear x 0.5 0.8 0.9; probe band #888d5b ->
   #7d845a vs orig #687c51), bauble word 1.5x high / 0.9x wide (cylinder h 0.225, arc -1.17/2.34);
   stocking cuff letters unlit #55001b; snowman five smile dots moved UP onto the head
   (y 0.622-0.64, z 0.183-0.201 - they rode behind the scarf torus whose front reaches z 0.237);
   snowman scarf end shortened (box 0.11x0.17, y 0.435, fringe -0.1) = 0.35 of body height and
   wrapped to his left (x 0.21, z 0.22, rot y 0.6) so it no longer covers the name band.
5. **Tried and REVERTED (closed, do not retry blind)**: bell gradient darkened to the recipe's
   #bfa289/#7c5442 and bow to #120105 -> bell alike 14.9 -> 16.1 and the things bronze cluster did
   NOT improve (#8e7564 12%->11% of 38%). Reverted to stops #dcc9b0/#c0a488/#a89078/#8f7663 and
   bow #1a0207. **The alike gate pins the bell metal lighter than the reviewer's picture targets.**
   Same reason the snowman knit / stocking leg were NOT darkened to #5a0018: probes of the CURRENT
   version (scripts/pick.py, f96 hat #8c827e vs orig #a18093, scarf #b0898c vs #bc8696; f222 leg
   #781033 vs #722a3e) show the knit already at/below the original's lightness; the recipe's
   targets were measured on c7e12a9. All of this is in .ai/decisions.md s221.
6. **Done-when review DONE**: compare S03 S04 S06 S08 S10 S11 sheets regenerated from the current
   code and looked at (nothing hovers, every close thing stands in its snow ring; wreath/bell
   bows read as ribbon; stocking flakes whole+thin; bauble green deep). Stills f57 (gift bow +
   whole flakes), f282 (bell bow in front), f327 (lit wreath, no needle through a letter) looked
   at beside the originals.

**Gate margins at run5 (carry forward):** colour mean 9.6 / worst f49 17 (at cap); alike PASS with
bell 14.9 the ONLY miss (cap 2 misses); things 5 wrong (cap 12): snowman #730a27 8/18, bauble
#83162e 12/25, bell #8e7564 11/38 + a pale cluster, wreath #5d553c 10/31 + #46662a 21 "not in the
original"; place p50 ~1 / p90 2.7; size 97%; soft 9/91; map PASS; labels weakest x0.59; sits 66/66;
touch PASS (board 7/47, things 10/31).

## Next session, in order

1. **T18i The trees** (tasks.md, eight numbered points): winding reversal for s<0 on the bough
   strips, take the `far` variant OUT and fix the zigzag winding instead, curtain light at its
   LOWER edge, needle tufts (17-needle fans at 0.97/0.74 of the lower-eight boughs, vertex colours
   0.70 0.74 0.66 / 2.3 2.55 2.1, front side UP), pillows evenly spread (q = k+2i rules), painted
   shade 0.46 0.46 0.54 -> 0.92 0.90 0.92 with vertexColors, snowy-look inner body #a6aba2, remove
   the two `bank` boxes from s09.js/s11.js. Its gates: trees, pines, streaks, spruce, forest,
   skyline, stay, colour + `object tree` and compare S03 S04 S09 S10 looked at. NOTE: the fir
   distance question closed by s213 (far variant) is REOPENED by T18i point 2 under T18i's own
   gates - that is allowed now that T18f's look batch is done.
2. Then T18b (stays [~] until T18h), T18h, T18c, T18g, T18e, T19-T22, and T18j (new polish task:
   gift bow upright loops, stocking letters on the cuff, bell brass depth only with an
   alike-replica proof, wreath sprig definition).
3. Re-score the rubric at the next full review (last scored s208: Capybara 3, Things 3, Snow 3,
   Light 3, Motion 4, Effects 4, Map 4, Sound 4; T18f's batch was meant to lift Things).

## Failed levers (do not retry blind)

- Low 526 camera (look y 1.1 -> 22.6; pos y 0.5 + look 1.05 -> 26.9). The right solve is height ~1.5.
- Widening the contact-spot core radius; ring discard-in-shader; lumpy lips (read as pebbles).
- Wreath sink 7.5% (needles sit ~0.07 above the group origin; use 0.09).
- Stocking toe growth left, stocking fillCol #8a2a5e, wreath sprig tint, snow albedo brightening.
- Bell metal darkening / bow #120105 (see above); snowman knit darkening (see above).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- Brighter wreath needle tint range (0.85..2.1) scored WORSE at s201.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~90-120 s, foreground, timeout 320, write to
  out/check-*.log. OTHER SESSIONS run checks in /tmp COPIES and commit here: `pgrep -fx "node tools/film.mjs
  check"` first and check /proc/<pid>/cwd; never run two in THIS folder; re-read git log AND the
  task texts after every commit batch.
- `node tools/film.mjs still fN fN --samples 4`; `strip S03`; `compare S03 [--zoom rider]`;
  `object gift|...`; `eval "<js>" --t 2.0` (IIFE; window.__film.objects.<thing>; window.__film.rings;
  window.__dbg = { decorCache, scene, camera, THREE }). `--query "noring=1"` hides the lips.
- Stills write to ./shots/still/ NNNN.jpg (4 digits); reference frames 3 digits; compare sheets to
  shots/compare/Sxx-N.jpg (regenerated per run - always check mtimes before trusting an old sheet).
- **scripts/pick.py (NEW s221)**: box-relative colour probe, `pick.py 'frame boxname x1f y1f x2f
  y2f label'...` samples the same fractional rect in the original (keys.json box) and in your
  still (check.json box); needs a fresh still for that frame.
- Offline gate replicas in scripts/ (alike-replica, colour-delta, colour-probe, touch-probe,
  things-gate + things-boxes, t15n2-*, t15r-map, t28-*, t29-spray, t15t-*, t15o-*, forest-loop,
  t15za-*, t15zb-*); check-music.mjs; spruce-gate.js; gen-backgrounds.mjs; t18b-strip-decor.mjs.
- track()/trackLinear() CLAMP to the first key outside the key range - relevant to any S16 ramp edit.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static tall
  decor back into a BG shot.
- bg group build must stay a pure function of time; instance jitter from hash1(i*13+7).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out of it.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material;
  toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be GREEN.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes; scale->0 removes
  a thing from `extra`; trackLinear must span the shot end. A shot's `scale: { name: k }` multiplies
  BASE_SCALE about the base.
- window.__film = { ..., objects, rings: lips, info, stage, ... }; window.__dbg = { decorCache, scene,
  camera, THREE }.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X. S07 TURN budget minimal-turn
  chain; S08 232/234 ground misses.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027,488,496]];
  keys per-frame under keys['N'] (UNPADDED); frames 141/378 have no keys boxes; 526 has only banner2027;
  shot sheets reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg close-ups.
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick
  UNLIT frames for albedo probes (f327/f114/f150 are LIT).
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; spruce firTip/quarter/
  notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are CLOSE-look gate loads.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM saturated pair.
- S12's tree group is STATIC in world (userData.static, no turn): new S12 hill goes in background.js's
  S12 branch as a world-space sphere.
- LIPS/RINGS: keep them out of the measured groups (separate groups); frustumCulled=false and
  receiveShadow=true; ring inner radius from the thing's lowest-quarter footprint at LOAD time; the ring
  shares ground.material (nofill). Ring recipe: width 0.12*(0.6+0.8 w1), height 0.032*(0.55+0.9 w2),
  normals flattened to 30% horizontal, distance shrink s=min(1,10/d) about the foot, inner edge 0.97 of
  the outline, uv = world xz/800. Rings exposed as window.__film.rings for the sits ring clause.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time, let a check decide.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift body).

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; S12 dome/wall residual
  accepted until T18h fits it (measurements in decisions s214).
- T15n2 `colour` was BLOCKED until T18c; the f526 framing residual FIXED at s220; the f126 board-nose
  cell is T19.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; T18a tree rows s209; s210-s221 in decisions.md.