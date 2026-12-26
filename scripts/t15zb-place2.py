#!/usr/bin/env python3
"""T15z-b2: place the passed things at their `far` boxes (per-frame tracks).

For every `far` box (frame f, thing n, box b) in S09-S14, solve a world place (x,0,z) and a
scale s so the object's projected screen box (exact projection from the dumped cameras,
clamped to the picture like tools/film.mjs MEASURE does) best matches b. Every far box gets
its OWN solution (the thing follows its moving far boxes with a place track; the original's
camera pans and mine does not, so a static thing cannot match them - see .ai/handoff.md).

The per-box solutions are printed as the track keys to type into the shot files:
  place: track([[f, [x, 0, z]], ...])            (track() interpolates arrays, clamps outside)
  scale: trackLinear([[shot0,0],..., [f0-2,0], [f0,s], [fL,s], [fL+2,0], ..., [shot1,0]])
    - trackLinear reads 1 OUTSIDE its key range, so the track must run to the shot ends.
  snowman carries BASE_SCALE 1.3 in main.js: the typed scale is s/1.3.

Inputs: out/t15zb-cams.json (camera dump), out/t15zb-objbox.json (scale-1 local bboxes).
"""
import json, math
import numpy as np

CAMS = json.load(open("out/t15zb-cams.json"))
OCCL = json.load(open("out/t15zb-occl2-s194.json"))
# T15z-b2 s194: the s193 solver knew nothing about the decor trees, so it parked the passed
# things behind the tree wall (44 of 62 far boxes invisible on the sheets, scripts/t15zb-occl.js).
# Per flagged box the audit gives the distance of the first tree hit along the centre ray; the
# re-solve may not place the thing farther than that occluder minus a margin.
DLIM = {}
for f, n, frac, occ in OCCL:
    if frac is not None and frac < 0.5:
        o = json.loads(occ)
        ds = o.get("d_tree")
        if ds: DLIM[(f, n)] = min(ds) - 3.0
OBJ = json.load(open("out/t15zb-objbox.json"))
KEYS = json.load(open("reference/keys.json"))["keys"]
W, H = 720, 1280
BASE = {"snowman": 1.3}
# the banner cloth scales about its OWN centre (clothParts group at y 1.36, main.js), not about
# the ground: y' = CY + (y - CY)*s
CY = {"banner2026": 1.36, "banner2027": 1.36}

MATS = {}
def proj(f):
    if f not in MATS:
        P = np.array(CAMS[str(f)]["p"]).reshape(4, 4).T
        Wm = np.array(CAMS[str(f)]["w"]).reshape(4, 4).T
        MATS[f] = P @ np.linalg.inv(Wm)
    return MATS[f]

def campos(f):
    return np.array(CAMS[str(f)]["w"]).reshape(4, 4).T[:3, 3]

def clamp_box(p):
    x1, y1, x2, y2 = p
    return [max(0.0, x1), max(0.0, y1), min(float(W), x2), min(float(H), y2)]

def yspan(n, s):
    mn, mx = OBJ[n]["min"][1], OBJ[n]["max"][1]
    cy = CY.get(n, 0.0)
    return cy + (mn - cy)*s, cy + (mx - cy)*s

def pbox_batch(f, cand, n):
    # cand: list of (s,x,z); returns list of clamped [x1,y1,x2,y2] projected
    M = proj(f)
    mn, mx = OBJ[n]["min"], OBJ[n]["max"]
    out = []
    for (s, x, z) in cand:
        y0, y1 = yspan(n, s)
        pts = np.array([(X, Y, Z) for X in (mn[0]*s + x, mx[0]*s + x)
                        for Y in (y0, y1)
                        for Z in (mn[2]*s + z, mx[2]*s + z)])
        h = np.empty((8, 4)); h[:, :3] = pts; h[:, 3] = 1
        clip = h @ M.T
        ndc = clip[:, :3] / clip[:, 3:4]
        X = (ndc[:, 0] + 1) / 2 * W; Y = (1 - ndc[:, 1]) / 2 * H
        out.append(clamp_box([X.min(), Y.min(), X.max(), Y.max()]))
    return out

def pbox(f, s, x, z, n):
    return pbox_batch(f, [(s, x, z)], n)[0]

def unclamp_box(f, s, x, z, n):
    M = proj(f)
    mn, mx = OBJ[n]["min"], OBJ[n]["max"]
    y0, y1 = yspan(n, s)
    pts = np.array([(X, Y, Z) for X in (mn[0]*s + x, mx[0]*s + x)
                    for Y in (y0, y1)
                    for Z in (mn[2]*s + z, mx[2]*s + z)])
    h = np.empty((8, 4)); h[:, :3] = pts; h[:, 3] = 1
    clip = h @ M.T
    ndc = clip[:, :3] / clip[:, 3:4]
    X = (ndc[:, 0] + 1) / 2 * W; Y = (1 - ndc[:, 1]) / 2 * H
    return [X.min(), Y.min(), X.max(), Y.max()]

def score_box(f, p, b):
    d = math.hypot((p[0]+p[2]) - (b[0]+b[2]), (p[1]+p[3]) - (b[1]+b[3])) / 2 / H * 100
    k = math.sqrt(((p[2]-p[0])*(p[3]-p[1])) / ((b[2]-b[0])*(b[3]-b[1])))
    return (d/8.0)**2 + ((k-1.0)/0.6)**2, d, k

def solve(f, n, b):
    mn, mx = np.array(OBJ[n]["min"]), np.array(OBJ[n]["max"])
    span = mx - mn
    BX, BW, BH = b, (b[2]-b[0]), (b[3]-b[1])
    def sc_of(s, x, z):
        p = pbox(f, s, x, z, n)
        if p[2] - p[0] < 1 or p[3] - p[1] < 1:
            return 1e9, 99, 0
        u = unclamp_box(f, s, x, z, n)
        if u[0] < -0.1*W or u[2] > 1.1*W or u[1] < -0.1*H or u[3] > 1.1*H:
            return 1e9, 99, 0
        ku = math.sqrt(((u[2]-u[0])*(u[3]-u[1])) / (BW*BH))
        if ku < 0.5 or ku > 2:
            return 1e9, 99, 0
        return score_box(f, p, b)
    dl = DLIM.get((f, n))
    def ok_place(x, z):
        return dl is None or math.hypot(x - campos(f)[0], z - campos(f)[2]) <= dl
    best = None
    for s in np.arange(0.4, 2.6, 0.1):
        xs = np.arange(-30, 30, 1.0); zs = np.arange(-80, 8, 1.0)
        XG, ZG = np.meshgrid(xs, zs, indexing="ij")
        nx, nz = len(xs), len(zs)
        base = np.stack([XG.ravel(), np.zeros(nx*nz), ZG.ravel()], 1)
        c = []
        cy = CY.get(n, 0.0)
        ylo, yhi = cy + (mn[1] - cy)*s, cy + (mx[1] - cy)*s
        for ix in (0, 1):
            for iy in (0, 1):
                for iz in (0, 1):
                    # x/z from the unit box at this scale, y from the centre-scaled span
                    c.append(base + np.array([(mn[0] if ix else mx[0])*s, 0, (mn[2] if iz else mx[2])*s])
                             + np.array([0, ylo if iy else yhi, 0]))
        P = np.stack(c, 1)
        h = np.empty(P.shape[:2] + (4,)); h[:, :, :3] = P; h[:, :, 3] = 1
        clip = h.reshape(-1, 4) @ proj(f).T
        ndc = clip[:, :3] / clip[:, 3:4]
        SX = ((ndc[:, 0] + 1) / 2 * W).reshape(nx*nz, 8); SY = ((1 - ndc[:, 1]) / 2 * H).reshape(nx*nz, 8)
        xu1, yu1 = SX.min(1), SY.min(1); xu2, yu2 = SX.max(1), SY.max(1)
        clip_bad = (xu1 < -0.1*W) | (xu2 > 1.1*W) | (yu1 < -0.1*H) | (yu2 > 1.1*H)
        k_unc = np.sqrt(((xu2-xu1)*(yu2-yu1)) / (BW*BH))
        clip_bad = clip_bad | (k_unc < 0.5) | (k_unc > 2)
        x1 = np.maximum(0, SX.min(1)); y1 = np.maximum(0, SY.min(1))
        x2 = np.minimum(W, SX.max(1)); y2 = np.minimum(H, SY.max(1))
        cx = (x1+x2)/2; cy = (y1+y2)/2
        w = np.maximum(0.0, x2-x1); hg = np.maximum(0.0, y2-y1)
        d = np.hypot(cx - (BX[0]+BX[2])/2, cy - (BX[1]+BX[3])/2) / 2 / H * 100
        k = np.sqrt((w*hg) / (BW*BH))
        sc = np.where((w < 1) | (hg < 1), 1e9, (d/8.0)**2 + ((k-1.0)/0.6)**2)
        sc = np.where(clip_bad, 1e9, sc)
        dl = DLIM.get((f, n))
        if dl is not None:
            dc = np.hypot(XG.ravel() - campos(f)[0], ZG.ravel() - campos(f)[2])
            sc = np.where(dc > dl, 1e9, sc)
        i = int(np.argmin(sc))
        if best is None or sc[i] < best[0]:
            best = (sc[i], xs[i//nz], zs[i % nz], s)
    _, x, z, s = best
    step = 1.0
    while step > 0.02:
        improved = False
        for dx in (-step, 0, step):
            for dz in (-step, 0, step):
                for ds in (-step*0.15, 0, step*0.15):
                    if not ok_place(x+dx, z+dz):
                        continue
                    v = sc_of(s+ds, x+dx, z+dz)[0]
                    if v < best[0]:
                        best = (v, x+dx, z+dz, s+ds); improved = True
        if not improved:
            step *= 0.5
        else:
            _, x, z, s = best
    _, d, k = sc_of(s, x, z)
    return x, z, s, d, k, pbox(f, s, x, z, n)

shot = lambda f: "S%02d" % (9 if f <= 272 else 10 if f <= 360 else 11 if f <= 392 else 12 if f <= 454 else 13 if f <= 463 else 14)
SHOT0 = {"S09": 240, "S10": 273, "S11": 361, "S12": 393, "S13": 455, "S14": 464}
SHOT1 = {"S09": 272, "S10": 360, "S11": 392, "S12": 454, "S13": 463, "S14": 487}

far = []
for f in sorted(KEYS, key=int):
    fi = int(f)
    if 240 <= fi <= 487:
        for n, b in (KEYS[f].get("far") or {}).items():
            far.append((fi, n, b))

groups = {}
for f, n, b in far:
    groups.setdefault((shot(f), n), []).append((f, b))

print("== per far box: own best place+scale (track key) ==")
sols = {}
tot_bad = 0
for (sh, n), rows in sorted(groups.items()):
    print(f"\n{sh} {n}:")
    for f, b in rows:
        x, z, s, d, k, p = solve(f, n, b)
        sols[(sh, n, f)] = (x, z, s)
        ok = d <= 8 and 0.5 <= k <= 2
        tot_bad += 0 if ok else 1
        dist = math.hypot(x - campos(f)[0], z - campos(f)[2])
        print(f"  f{f} far={[round(v) for v in b]} -> x={x:6.2f} z={z:7.2f} s={s:.2f} (typed {s/BASE.get(n,1):.2f}) dist={dist:5.1f} pred={[round(v) for v in p]} d={d:4.1f}% k={k:.2f} {'OK' if ok else 'BAD'}")
print(f"\nTOTAL bad with per-box solutions: {tot_bad}/{len(far)} (cap 15)")

print("\n== typed tracks per shot+thing ==")
for (sh, n), rows in sorted(groups.items()):
    rows.sort()
    f0, fL = rows[0][0], rows[-1][0]
    pk = [[f, [round(sols[(sh, n, f)][0], 3), 0, round(sols[(sh, n, f)][1], 3)]] for f, _ in rows]
    # window: 0 before/after the far frames, ramped over two frames; trackLinear reads 1
    # OUTSIDE its key range so the track must reach the shot ends. At a shot edge the ramp
    # key would collide with the far key (or sit before the shot) - the cut hides it there.
    sk = []
    if f0-2 > SHOT0[sh]: sk += [[SHOT0[sh], 0], [f0-2, 0]]
    elif f0 > SHOT0[sh]: sk += [[SHOT0[sh], 0], [f0-1, 0]]
    sk += [[f, round(sols[(sh, n, f)][2]/BASE.get(n, 1), 3)] for f, _ in rows]
    if fL+2 < SHOT1[sh]: sk += [[fL+2, 0], [SHOT1[sh], 0]]
    elif fL < SHOT1[sh]: sk += [[fL+1, 0], [SHOT1[sh], 0]]
    print(f"\n  // {sh} {n}")
    print(f"  place: track({json.dumps(pk)}),")
    print(f"  scale: trackLinear({json.dumps(sk)}),")