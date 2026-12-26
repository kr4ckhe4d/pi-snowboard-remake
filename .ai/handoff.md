# Handoff

## Current state (session 208 end)

**T18 (First full film) is [~] PARTIAL - the review half is DONE, the fix half is split into T18a-T18e.**
Done this session: `render --draft` -> out/draft.mp4 (225 frames, 19 s, "with sound"); strips of all 17 shots
(shots/strip/S01..S17.jpg) and of all 16 joins (shots/strip/f29-f34.jpg ... f552-f557.jpg) rendered and **looked at
one by one**; the rubric scored honestly (below); the ten most visible differences listed with frame numbers (below);
the BIGGEST difference fixed and gate-verified; the rest split into T18a-T18e in .ai/tasks.md.

**The face fix (commit e3cd195, src/models/capybara.js):** the eye dashes stood 2.5 mm INSIDE the face sphere
(surface z 0.1486 at their xy, eyes were at 0.146) so every close-up showed a blank face; they are now
CapsuleGeometry(0.009, 0.026) at z 0.147 (proud of the face, behind the 12%-clear lens). The carved T groove was
thinned (bar half-extent 0.041->0.034 x 0.011->0.009, stem 0.011->0.0085 x 0.046->0.042, in BOTH the muzzle loop and
the carve-shell keep loop), its push 0.010->0.007 and its AO darkening 0.4->0.28. The goggle rim (the bright white
"wireframe" across the face) went opacity 0.55->0.40 and tube radius 0.004->0.0032. Verified: stills f121 (front
close-up) and f33 (S02 three-quarter) looked at - eyes read as two dark dashes, T thin, rim a faint line; full check
out/check-t18-s208-run1.log: **fail set identical to the session-207 baseline (skyline + colour only, 63 PASS)**,
so skin/goggles/face/labels/things/alike/ground/boots/steady all held.

## The rubric, scored from the 33 sheets (write new scores each review; all must reach >= 4)

- Capybara **3**: face now reads (eyes/T/rim fixed), but the muzzle still reads heavier/darker than the reference
  close-up, the S05 pose is upright with both arms out (original leans at the camera), and at f33 the trouser hems
  stop short of the boots (a gap shows snow between thigh and boot).
- Things **3**: all eight things present with crisp texts, but gift paper is brown where the original is beige-gold,
  the bauble's green bands dominate where the original is crimson-dominant, the bell body is pale cream where the
  original is warm brass, the snowman loses its twig arms and face at distance, the beanie's lit name washes to
  cream-on-white.
- Snow and landscape **3**: snow surface, groove, spray and glitter are good; but the tree rows read as dark cones
  with wide white spires and hanging pillows (original: green tiers, round caps, slender spires, gaps), and the
  rounded white hills the original puts on the horizon are missing in S03/S09/S13/S14.
- Light and colour **3**: time of day, contrast and DoF are close; shaded snow reads lavender-pink where the
  original's is blue-grey (S02, S12-S17), the sky top is a more saturated cyan, and S02's sun is a glow with no disc.
- Motion and camera **4**: every cut lands on its exact frame and the strips move like the original with no jitter;
  the board swings with the rider. Not 5: S05's upright ride and the S07 airborne board reading darker than the
  original's face.
- Effects **4**: fine-grain spray, crumbly groove, label halos all read; not 5: the S10 glitter column is sparser
  than the original's crisp grains (f348-360).
- Closing map and greeting **4**: the map reads with names and the greeting matches; not 5: the lit trail is a thick
  white pipe where the original's is a thin rut with a thin warm light, and the left tree column is sparse.
- Sound **4**: composed tune, 9/9 accent onsets within 4-13 ms, the run and the final chord verified by
  scripts/check-music.mjs; not 5: never judged by ear in this loop (levels/onsets only).

## The ten most visible differences to the original (frame numbers; 1 fixed, 2-10 are T18a-e / T19-T21)

1. **Rider face in close-ups** - blank face + white wire rim: f32-34, f120-134, f212-214, f455-463. FIXED this
   session (e3cd195). Residual: muzzle weight, f33 thigh-boot gap (T19).
2. **Tree rows = white-spike walls** instead of snow-laden spruces: S04 f78-119, S09 f240-272, S12 f401-454,
   S14 f464-487. -> T18a.
3. **Missing round white hills** on the horizon: S03 f50-77 right, S09 f240-268 right, S13 f455-463 right,
   S14 f464-470 left. -> T18b.
4. **Bauble green-dominant** bands vs the original's crimson-dominant: f135-156. -> T18d.
5. **Gift paper too brown**, snowflakes too large: f50-88. -> T18d.
6. **Bell body pale cream** vs warm brass: f273-291 and map f526-554. -> T18d.
7. **Shade snow lavender-pink / sky top saturated cyan**; S02 sun has no disc: S02 f32-49, S12 f401-454,
   S16-S17 f526-674. -> T18c.
8. **Beanie name washed out** (cream on white brim) vs dark brown: f369-392. -> T18d.
9. **S12 mid-field tree-shadow blobs too big/dark** (original: soft bands) and **S15 f488-493 dark tree mass at
   the right** where the original has a bright cluster + open snow: f401-454, f488-493. -> T18a/T18b.
10. **Map trail thick white pipe** vs thin rut + thin warm light; sparse left tree column: f555-674. -> T18e.
(Not in the ten because they are owned: S05 upright pose f120-134 = T19; S10 glitter f348-360 and S10 333 lean = T20;
S14 tree band at top f476-481 and S15 head-behind-banner f503-510 = T21.)

## Next session

Pick **T18a** (the tree rows): it is the biggest remaining visible difference and touches the shared tree model or
the decor rows. Then T18b, T18c, T18d, T18e in order of the list. Each has its Done when in .ai/tasks.md. When all
of T18a-e and T19-T21 are done and every rubric line reaches 4, T22 is the final review. One-change-at-a-time and a
full check after each change: the gates below are tight, several residuals are behind PASSING gates (backdrop,
things, alike, labels, map) - move them with measured replicas or with `compare` numbers, not by eye alone.

## Measurement loop (carried forward, still apply)

- `CLOTH=1 node tools/film.mjs check` - authoritative, prints per-frame soft + spray counts and verifies cloth
  (foreground, timeout 600). `pgrep -fx "node tools/film.mjs check"` first (a parallel session may run one; never
  two at once). Plain `check` (no --final) is T18's bar; `--final` adds the video+sound gates (T22's).
- `node tools/film.mjs still fN fN --samples 4` writes shots/still/NNNN.jpg; `--samples 16` for looks.
- `node tools/film.mjs strip S03` / `strip f300 f345 [--n N]` - motion sheets (original above, remake below);
  `compare S03 [--zoom rider]` - side-by-side cut-outs with numbers.
- `python3 scripts/check-music.mjs` - the T17 music gate; `node audio/make-music.mjs` regenerates music.wav
  (deterministic, byte-identical).
- Offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, t29-spray.py, t15t-alike.py, t15t-things.py,
  t15t-grid.py, t15o-*.py, forest-loop.py, t15za-*.py, t15zb-*.py. /tmp/letters.py and t15r-map.py `wide` are NOT
  exact - trust the gate.

## Carry-forward gotchas (still apply)

- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out of the tag's
  projected box. Under brighter surroundings a DARK band reads as "dark lettering" - the labels `dark` metric is
  local-contrast based.
- alike: per thing MEDIAN Lab over whole-frame cells in the OUTLINE silhouette, at most 2 of 8 may miss (bell 13.6 /
  wreath 10.3 are the accepted misses). things 9 wrong colours of 12 (snowman #7c364f accepted). labels PASS x0.51.
  behind 1/62 (S12 banner2026 f399 accepted, do NOT re-solve).
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material.
- toneMapped:false decal materials flood their cells with their own hue at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes; scale->0 removes a thing
  from `extra`; trackLinear must span the shot end. Track band darkness limited by DEFOCUS; trackTex only for the
  abs pool.
- window.__dbg = { decorCache, scene, camera, THREE }; window.__film.objects.<thing> world group; place tracks are
  CAMERA-relative.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change. **The s208 face fix moved
  the eye/rim/T geometry but NOT head.userData.face (the marker) nor the head box, so no re-solve was needed; if a
  later change moves the marker, re-run it.**
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; grazing cameras: vertical world motion
  ~240px/m. S07 TURN budget minimal-turn chain; S08 232/234 ground misses.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once, verify logs with
  ps before trusting; a check started by another session may run in a COPY and write no files here; re-read git log
  at start; start Chrome only through tools/film.mjs; never kill by name.
- reference/ is UNTRACKED (68M); keys.json frames are 720x1280 PORTRAIT; `absent` = [[banner2027, 488,496]];
  reference/frames NNN.jpg (3 digits), stills shots/still/NNNN.jpg (4 digits).
- S01 decor is LOAD-BEARING for the spray gate: the dark-look left wall tree (-2.7,-12.5) and the two s0.5 dark
  spruces at (1.34,-11.4)/(-1.0,-11.44) cover the gate's right/middle clusters; keep their tops below the banner
  (y~490). Do not revert.
- Greeting/stroke metric is mask AREA / edges: thinner or no halo is better for line 1; line 2 has no lower bound.
  Trail lit ribbon: wide = L half-max width; glow = mean b* of rings 2-12 minus ring 32; use a narrow bright + wide
  DIM saturated-yellow pair to get thin wide AND glow >= 3 (current state, do not undo without re-checking map).
- Music facts: ffmpeg volumedetect mean IS per-channel RMS; onset picker needs VALUE-FIRST NMS; the peak/RMS gain
  stage divides by 2*N (a sqrt(2) bug lived there once); the player's 25 ms in / 0.45 s out fades keep the loop clean.
- Air moments of the ride: frames 167-184, 346-361, 503-516 (music whoosh/thud sit there).

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; T15o `skyline` UNREACHABLE (7 of 14 shots,
  S03 14.4%); T15n2 `colour` (mean 10.7-10.9 vs 10, worst f126 18.2) BLOCKED - both stay allowed fails in any check.
  T18c is the only sanctioned attack on the colour mean (via shade/sky temperature, replicas first).
- S03 skyline unreachable; S12 mid-row push-back committed; decor tree rows load-bearing; f452-454 S12 tail gap
  intentional.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for labels/things;
  raised S08/S10 sun not retryable without a label-safe fix.
- Wreath/bauble/snowman look residuals written in decisions s203 (T15t closed, do not reopen the bauble band
  POSITIONS - s201 measured them at the gate; T18d only re-opens the green SHARE and the other props).
- 168/169 spray misses accepted (2 <= sprayMiss 3); 24/28/30 fixed by S01 decor (do not revert).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close in decisions s206; T17 music decisions in
  decisions s207; T18 review + face fix in decisions s208.