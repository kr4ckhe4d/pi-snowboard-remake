# Handoff

## Current state (session 203 end)

**T15t (the eight things and the lettering) is [x] DONE.** The eight per-thing moments sheets
(`shots/compare/moments-<thing>-1.jpg`, regenerated this session: gift 60/66, snowman 96/108,
bauble 144/150, stocking 222/231, bell 282/291, wreath 327/459, beanie 392/399, house 444/455)
were looked at with the read tool and the three biggest residuals per thing are written in
`.ai/decisions.md` under "Session 203". No geometry was edited this session, so the s202 run3
full check (`out/check-t15t-s202-run3.log`, exit 1: 6 of 65 fail = cloth, map, skyline, soft,
spray, colour - all other tasks') is the check state for the tick; a redundant re-run was
skipped on purpose (tree identical, `git status` clean at HEAD 61bd280 + the tasks/handoff/
decisions commits).

alike replica medians (gate-agreed): beanie 5.95, gift 7.05, house 9.12, stocking 7.59,
bauble 11.58, snowman 10.12; wreath 10.80 [10] and bell 13.37 [10.5] are the two allowed
alike misses (wreath silhouette-boundary bound per s201, bell worst cells holly/ribbon rows).
things 11/12, labels PASS x0.51, size 97%, place PASS.

**T15z (parent) is still [~] but every child (T15z-a/b/b2/b3) is [x] and its Done-when gates
(smooth, behind, extra, track, front, seen, things) all PASS in run3; its "compare S09 S12 S14
looked at" was done in s191/s192.** Next session: tick T15z [x] after confirming nothing moved
(a read of run3 suffices if the tree is unchanged), then take **T29** (the last new checks:
soft, spray, cloth, map x2) as the main work - it is the first open task with no blockers.
T15n2 (colour mean) stays blocked behind T19/T29; T15o skyline stays unreachable; do not
reopen behind (1/62 S12 banner2026 f399 accepted) / extra / track / smooth.

## T15t residuals (written down in decisions s203 - do not re-derive)

Per thing, three biggest look-level residuals from the looked-at sheets (gates pass or are the
two allowed misses, so none of these is gate-blocking):
- gift: wire-loop bow + small knuckle vs full satin bow with tails over the lid; snowflakes
  clustered opaque white at the foot vs sparse pale ones spread over the face; tag cord is a dot
  and the tag flat-front vs hanging from a visible cord, leaning.
- snowman: smile two faint dots vs six-dot coal arc + bigger eyes; twigs thin pale-tan straight
  vs darker brown diagonal three-finger forks; scarf tail short/narrow vs long with snowflake,
  and the original f96's magenta ribbon loops at the body's sides are absent; shade lavender-grey
  vs warm white. (f114 replica read 13.4, median unaffected.)
- bauble: olive-khaki sparse bands vs fresher green with dense gold sprig/snowflake/dot rows;
  bands+name straight vs the original's ~6 deg lean (bands bow down, name tilts up-right);
  lit shoulder crimson brighter/more magenta, cap gold yellower with bigger ring and no zigzag
  edge, ball sits higher on the snow (not nestled).
- stocking: bulbous foot with heel bulge + notch vs flat slab foot continuous with the leg;
  cuff pill-shaped corduroy with dim cream glyphs vs straight fleece band with seam + glowing
  white text; strong vertical ribs; foot floats above the snow at f231.
- bell: porcelain-pale body vs polished warm gold; paper-like notched-flag bow vs plush velvet
  bow with full loops + hanging tails; holly flat bright green without berries vs jagged dark
  leaves + red berries; mouth = flat scallops + pale clapper ball vs fine engraved band + dark
  mouth.
- wreath: ribbon thin/low/notched/gold glyphs vs wider upper-middle banner, straight ends, white
  glyphs; bows flat patches merged in the ring vs 3D bows proud top+bottom; snow balls matte
  yellow scattered vs shiny champagne hugging the base; needles darker/spikier.
- beanie: smooth hard pompom sphere vs fluffy fuzzy ball; cuff fine corduroy ribs + dim cream
  glyphs vs chunky knit + glowing white; crown high-contrast regular stripes vs soft cable knit
  with snow crumbs.
- house: roof slopes flat white-grid/grey vs snow over pinkish-brown fish-scale tiles; sign dim
  orange + flat unglowed windows/walls vs glowing white sign, warm glowing snow-capped windows,
  gingerbread grain; at f444 front-on vs the original's 3/4 from the left, chimney more central.

## The labels gate gotchas (re-read s202, do not re-prove)

- film.mjs `lettering()` crops MY frame at MY label mesh's projected box (LABELBOX) and the
  original's at the keys box; `dark = r.dark > max(15, 2*o.dark)` fails with "has dark lettering,
  it does not glow".
- The tag's canvas ASPECT controls what share of that box the glyphs cover: at aspect 4.83 the
  height cap binds and the glyphs covered 55% of the canvas width, so dark scarf margins inside
  the projected box flooded the crop -> labels FAILED at snowman 108/114. At aspect 3.21 the
  glyphs cover ~83% and it PASSES (x0.51). Keep glyph share ~0.8+: aspect <= ~(height*fill)*w96/
  (96*0.88*height) i.e. recompute before widening any tag.
- Any geometry that rises into the tag's projected box (the scarf tail's top edge) also floods
  the crop with dark knit: keep the tail top below tag bottom (tail y 0.27 vs tag bottom 0.44
  local).
- (s201) moving a name is safe on a THICK dark scarf/tag; thin scarves leave bright background in
  the box; `unlit` colour only affects unlit frames; stocking cuff #cdb5ac + S08 default sun +
  multiplier 1.4 + knit fill (0.015/#8a3a56) are load-bearing.

## The measurement loop (unchanged, plus one new tool)

- `python3 scripts/t15t-alike.py [things...]` / `scripts/t15t-things.py` - offline replicas. Need
  `shots/still/NNNN.jpg` at --samples 4 (`node tools/film.mjs still f135 f138 ... --samples 4`,
  frames are fNNN) and `out/t15t-boxes.json`; RE-DUMP boxes after ANY geometry change
  (`node scripts/t15t-dumpboxes.mjs` then `node tools/film.mjs eval "$(cat out/t15t-boxes-input.js)"
  --t f0 > out/t15t-boxes.json`; never `>` its stdout).
- `python3 scripts/t15t-grid.py <thing> [frames...]` dumps the full 24x24 cell grid (original hex /
  mine / per-cell d, masked cells as dots); `python3 -c` PIL crops beside reference/frames/NNN.jpg.
- Per-thing frame lists: gift 51 54 57 60 66 72 77; snowman 96 102 108 114; bauble 135 138 144
  150; stocking 186 192 198 212 222 231 239 240; bell 264 272 273 282 291 300 327 333 345 348
  351 354 357 360; wreath 315 321 327 426 435 444 450 454 455 459 463 464 471 477; beanie 366
  372 384 392 393 399 405 414; house 426 435 444 450 454 455 459. Replica keeps only frames where
  BOTH boxes are whole: wreath = 321/327, snowman 4, bauble 4.
- Replica median = ds[len//2] (upper median). One-change-at-a-time: s202's bauble v4 changed seven
  things at once and jumped 12.0 -> 16.1 (the red fill floor + darker GREEN were the poison);
  v5 = v4 minus those two reverted = 11.58.
- Gate vs replica: gate ~= replica + 0.0-0.03.

## What the next session does

1. Tick T15z [x] (verify run3 still covers its gates; tree unchanged -> read-only), commit.
2. Take **T29** (shadows/spray/cloth/map): five small things, one commit each. `soft`: sun shadow
   at half strength (`light.shadow.intensity`) - trial from outside came to 12 frames, colour mean
   -0.2; 10 may stay; contact shade of `touch` stays. `spray`: fine 1-3 px grains close to the
   board + thin haze, NO big soft discs (f24-31, f154, f168/169, f345-351, f512-514); do not
   remove spray (f104 f199 f232 f285 f357 f399 f453 f459 need it). `cloth`: S02 jacket emissive
   #4a3644 -> the original's one navy #23215b for hood/sleeves/jacket. `map`: lit trail 22 px wide
   at half brightness -> 8 px (18 at f640) with faint peach glow + sparks; greeting strokes too fat
   (subtitle 9.5 vs 4.7, title 12.1 vs 9.1) - the 7-wide `strokeText` outline is the cause.
   Done when: check passes soft, spray, cloth, map, touch, shade, trees, backdrop, player; compare
   S01 S02 S06 S10 + stills f24 f40 f168 f349 f513 f618 f660 --samples 16 looked at.
3. Levers that worked across s198-s203: measure box-vs-content ratio FIRST; per-material fillT/
   fillCol on shadefill (but a fill floor whose hue differs from a band's albedo tints the band);
   halo shrunk to the glyph rows; motif/sprig sizes halved when they merge into rings at high
   latitude; scale about the snow root fixes size AND place centre bias; one-change-at-a-time.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) is the accepted permanent residual of `behind` (1/62): do NOT re-solve.
- T15o `skyline`: UNREACHABLE. T15n2 `colour` (mean <=10): BLOCKED behind T19/T29; mean ~10.9-12.
- S03 skyline unreachable; S12 mid-row push-back committed; decor tree rows load-bearing;
  f452-454 S12 tail gap intentional; see decisions s194-s196.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair (0.015/#8a3a56) are
  load-bearing for `labels` and `things`; the cuff hue #c9b0b6 is label-safe at same luminance.
- The raised S08 sun and any raised S10 sun: do NOT retry without a label-safe fix first (s199/s200).
- Gift bow pink #8x3b4x vs #812541: light-derived; the gift passes alike anyway.
- House f444 x0-25 y25-50 bright lavender cell: unidentified after two attempts; house passes.
- Wreath vivid greens / brighter needle tints / darker bows / clamped-needle box fixes: measured
  worse or boundary-bound (s201 decisions).
- Bauble: GREEN #3a6a2a (12.61), red fill floor #7a2030 + fillT 0.02 (16.10 with the rest of v4),
  clearcoat >0.05 frosts the ball (s201).

## Gate semantics (carry forward)

- alike: per thing MEDIAN over whole-frame cell-by-cell Lab distances with a 2-cell shift inside
  the thing's OUTLINE silhouette; at most 2 of 8 may miss. Wreath outline = the full box square.
- things: per thing over all its key frames, 20x20 BOX crops of the inner 80%, 5-centroid k-means;
  <= 12 lines total (now 11).
- labels: 14 key frames; my frame cropped at MY glyph box, original's at the keys box; floor x0.5.
- behind (CLOSED 1/62), extra (CLOSED 0), track/smooth (CLOSED): do not reopen.
- Failing under the CURRENT tool that are OTHER tasks': cloth (T15n2), map + soft + spray (T29),
  skyline (T15o), colour (T15n2/T19/T29).

## Calibration / gotchas (carry forward)

- (s203) T15t is closed; its per-thing look residuals are in decisions s203. T15z parent is
  tickable (children done, gates pass in run3).
- (s202) labels gate crops at the tag's PROJECTED box: keep glyphs ~83% of the canvas width
  (aspect cap) and keep other geometry out of the tag box (tail top below tag bottom).
- (s202) one-change-at-a-time in the alike loop; a seven-change commit mis-attributes the damage.
- (s202) a fill floor's HUE tints any albedo on the same material (red fill -> gold bands).
- (s201) measure the drawn box against the original box BEFORE touching colours; scale about the
  snow root fixes size and place centre bias together.
- (s201) tag `unlit` colour only affects unlit frames (applyGlow lerps to LIT *2.4).
- (s200) toneMapped:false decal materials write their raw colour through post: at alpha ~1 they
  flood every cell they cover with their own hue.
- (s200) under the warm sun (R/G ~1.39) an albedo with G/R below ~1.4 renders red-brown; G/R ~2
  albedos lose the lit-side value - mid G/R + darker value.
- (s200) t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout into it.
- (s199) /tmp/letters.py (offline label probe) disagrees with the gate - do not use it.
- (s199) under this rig's sun a tan/kraft albedo renders ~1.3-1.5x lighter than its sRGB bytes.
- (s198) things replica filter = BOX; alike replica filter = LANCZOS. Different gates, do not unify.
- (s197) alike replica needs my boxes per frame: re-dump out/t15t-boxes.json after geometry change;
  stills MUST be --samples 4.
- (s196) S12 banner2026 group on the y-from-0 deep track ON PURPOSE; f393 HIDDEN behind the decor
  wall is accepted.
- (s195) compare sheets can be STALE after track retypes; check mtimes.
- (s194) occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7; mix rule: retype a
  whole (shot,thing) group only when all far frames solve gate-OK front.
- (s193) place tracks use track(); scale windows use trackLinear.
- (s192) `stay` skips F.objects meshes; scale->0 removes a thing from `extra`.
- (s191) track band darkness limited by DEFOCUS; trackTex only for the abs pool.
- (s185) out/t15o-s12-data.json STALE; prefer scripts/t15o-attr.py.
- (s182) removing a pure-extra tree is cleaner than pushing it back.
- (s179) stills ~1 s each at --samples 4 once Chrome is warm.
- (s176) treeGeometry's rng stream is global: value-only edits keep it intact.
- (s174) s10.js `focusDist`+`focus` pin: ANY head-position change re-blurs every shot without it.
- (s169) mod.snowTint tints the ground; mod.bloom is [uB1,uB2]; decor `nosh:true` = castShadow OFF.
- (s168) furrow windows f522-540 read tree-shadow contrast; S16/S17 lens 0.005.
- (s165) sky reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s161) window.__dbg = { decorCache, scene, camera, THREE }; window.__film.objects.<thing> gives
  the world group (getWorldPosition) - place tracks are CAMERA-relative, world != place.
- (s160) sky gradient smoothstep(0.0,uReach,d.y); sky dome = unlit ShaderMaterial.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change.
- S07 TURN budget minimal-turn chain; S07 dip {-6deg,197..202}; S08 232/234 ground misses baseline.
  Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler YXZ. Grazing cameras: vertical
  world motion ~240px/m.
- THE #1 GOTCHA (forest gate vs dark sky): every mod.sky top must RENDER to L>=46.
- (s162) offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, notch-probe.js,
  t15o-*.py, forest-loop.py, t15za-*.py, t15zb-*.py, t15t-alike.py + t15t-dumpboxes.mjs,
  t15t-things.py, t15t-grid.py (s202).
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min
  foreground timeout 600.
- reference/ is UNTRACKED (68M); a worktree without the symlinked reference/ cannot run check.
  reference/frames named NNN.jpg (3 digits); stills shots/still/NNNN.jpg (4 digits). keys.json
  frames are 720x1280 PORTRAIT; `absent` list only [[banner2027,488,496]].