#!/usr/bin/env python3
"""T15z-b: place the passed things at their `far` boxes.

For every `far` box (frame f, thing n, box b) in S09-S14, solve for a static world place (x,z)
and scale s such that the object's projected screen box (exact projection from the dumped
cameras) best matches b. Then, per shot+thing, pick ONE static (x,z,s) minimising the gate error
over all of that thing's far frames in that shot (the thing stands still on the snow).
Prints solved place+size beside the wanted far box and the predicted box.

Inputs: out/t15zb-cams.json (camera dump), out/t15zb-objbox.json (unit bboxes).
"""
import json, math
import numpy as np

CAMS = json.load(open("out/t15zb-cams.json"))
OBJ = json.load(open("out/t15zb-objbox.json"))
KEYS = json.load(open("reference/keys.json"))["keys"]
W, H = 720, 1280

MATS = {}
def proj(f):
    if f not in MATS:
        P = np.array(CAMS[str(f)]["p"]).reshape(4, 4).T
        Wm = np.array(CAMS[str(f)]["w"]).reshape(4, 4).T
        MATS[f] = P @ np.linalg.inv(Wm)
    return MATS[f]

def corners(minv, maxv, s, x, z):
    xs = (minv[0]*s + x, maxv[0]*s + x)
    ys = (minv[1]*s, maxv[1]*s)
    zs = (minv[2]*s + z, maxv[2]*s + z)
    return [(X, Y, Z) for X in xs for Y in ys for Z in zs]

def pbox(f, s, x, z, n):
    return pbox_batch(f, [(s, x, z)], n)[0]

def pbox_batch(f, cand, n):
    # cand: list of (s,x,z); returns list of [x1,y1,x2,y2] projected
    M = proj(f)
    mn, mx = OBJ[n]["min"], OBJ[n]["max"]
    out = []
    for (s, x, z) in cand:
        pts = np.array(corners(mn, mx, s, x, z))
        h = np.empty((8, 4)); h[:, :3] = pts; h[:, 3] = 1
        clip = h @ M.T
        ndc = clip[:, :3] / clip[:, 3:4]
        X = (ndc[:, 0] + 1) / 2 * W; Y = (1 - ndc[:, 1]) / 2 * H
        out.append([X.min(), Y.min(), X.max(), Y.max()])
    return out

def pbox_grid(f, n, ss, xs, zs):
    # vectorised over (x,z) for each s; returns (bestscore, x, z, s)
    M = proj(f)
    mn, mx = np.array(OBJ[n]["min"]), np.array(OBJ[n]["max"])
    span = mx - mn
    best = None
    for s in ss:
        XG, ZG = np.meshgrid(xs, zs, indexing="ij")
        nx, nz = len(xs), len(zs)
        base = np.stack([XG.ravel(), np.zeros(nx*nz), ZG.ravel()], 1)
        c = []
        for ix in (0, 1):
            for iy in (0, 1):
                for iz in (0, 1):
                    c.append(base + (mn + span*np.array([ix, iy, iz]))*s)
        P = np.stack(c, 1)
        h = np.empty(P.shape[:2] + (4,)); h[:, :, :3] = P; h[:, :, 3] = 1
        clip = h.reshape(-1, 4) @ M.T
        ndc = clip[:, :3] / clip[:, 3:4]
        SX = ((ndc[:, 0] + 1) / 2 * W).reshape(nx*nz, 8); SY = ((1 - ndc[:, 1]) / 2 * H).reshape(nx*nz, 8)
        x1, y1, x2, y2 = SX.min(1), SY.min(1), SX.max(1), SY.max(1)
        cx = (x1+x2)/2; cy = (y1+y2)/2
        d = np.hypot(cx - (BX[0]+BX[2])/2, cy - (BX[1]+BX[3])/2) / 2 / H * 100
        k = np.sqrt(((x2-x1)*(y2-y1)) / (BW*BH))
        sc = (d/8.0)**2 + ((k-1.0)/0.6)**2
        i = int(np.argmin(sc))
        return_best = (sc[i], xs[i//nz], zs[i % nz], s)
        if best is None or return_best[0] < best[0]:
            best = return_best
    return best

def gate(f, s, x, z, n, b):
    p = pbox(f, s, x, z, n)
    d = math.hypot((p[0]+p[2]) - (b[0]+b[2]), (p[1]+p[3]) - (b[1]+b[3])) / 2 / H * 100
    k = math.sqrt(((p[2]-p[0])*(p[3]-p[1])) / ((b[2]-b[0])*(b[3]-b[1])))
    return d, k, p

def score_box(f, p, b):
    d = math.hypot((p[0]+p[2]) - (b[0]+b[2]), (p[1]+p[3]) - (b[1]+b[3])) / 2 / H * 100
    k = math.sqrt(((p[2]-p[0])*(p[3]-p[1])) / ((b[2]-b[0])*(b[3]-b[1])))
    return (d/8.0)**2 + ((k-1.0)/0.6)**2, d, k

BX = BW = BH = 0
def solve(f, n, b):
    global BX, BW, BH
    BX, BW, BH = b, (b[2]-b[0]), (b[3]-b[1])
    ss = np.arange(0.5, 2.3, 0.1)
    xs = np.arange(-22, 22, 1.0)
    zs = np.arange(-45, 8, 1.0)
    sc, x, z, s = pbox_grid(f, n, ss, xs, zs)
    def score(s, x, z):
        return score_box(f, pbox(f, s, x, z, n), b)[0]
    best = (sc, x, z, s)
    step = 1.0
    while step > 0.02:
        improved = False
        for dx in (-step, 0, step):
            for dz in (-step, 0, step):
                for ds in (-step*0.15, 0, step*0.15):
                    v = score(s+ds, x+dx, z+dz)
                    if v < best[0]:
                        best = (v, x+dx, z+dz, s+ds); improved = True
        if not improved:
            step *= 0.5
        else:
            _, x, z, s = best
    p = pbox(f, s, x, z, n)
    _, d, k = score_box(f, p, b)
    return x, z, s, d, k, p

far = []
for f in sorted(KEYS, key=int):
    fi = int(f)
    if 240 <= fi <= 487:
        for n, b in (KEYS[f].get("far") or {}).items():
            far.append((fi, n, b))

shot = lambda f: "S%02d" % (9 if f <= 272 else 10 if f <= 360 else 11 if f <= 392 else 12 if f <= 454 else 13 if f <= 463 else 14)

groups = {}
for f, n, b in far:
    groups.setdefault((shot(f), n), []).append((f, b))

print("== per far box: own best place+size ==")
own = {}
for (sh, n), rows in sorted(groups.items()):
    print(f"\n{sh} {n}:")
    for f, b in rows:
        x, z, s, d, k, p = solve(f, n, b)
        own[(sh, n, f)] = (x, z, s)
        ok = "OK" if (d <= 8 and 0.5 <= k <= 2) else "bad"
        print(f"  f{f} far={[round(v) for v in b]} -> x={x:6.2f} z={z:7.2f} s={s:.2f} pred={[round(v) for v in p]} d={d:4.1f}% k={k:.2f} {ok}")

def joint(rows, n, seed):
    # coordinate-descent over (x,z,s) minimising a soft gate violation summed over far frames
    def tot(x, z, s):
        t = 0
        for f, b in rows:
            d, k, _ = gate(f, s, x, z, n, b)
            t += max(0.0, d-6.0)**2 + (max(0.0, 0.6-k)+max(0.0, k-1.8))**2*4
        return t
    x, z, s = seed
    best = (tot(x, z, s), x, z, s)
    step = 2.0
    while step > 0.05:
        improved = False
        for dx in (-step, 0, step):
            for dz in (-step, 0, step):
                for ds in (-step*0.2, 0, step*0.2):
                    v = tot(x+dx, z+dz, s+ds)
                    if v < best[0]-1e-9:
                        best = (v, x+dx, z+dz, s+ds); improved = True
        if not improved:
            step *= 0.5
        else:
            _, x, z, s = best
    return best

print("\n== best STATIC place+scale per shot+thing (joint) ==")
tot_bad = 0; tot = 0
for (sh, n), rows in sorted(groups.items()):
    seeds = [own[(sh, n, f)] for f, _ in rows]
    best = None
    for sd in seeds:
        r = joint(rows, n, sd)
        if best is None or r[0] < best[0]:
            best = r
    _, cx, cz, cs = best
    bad = sum(1 for f, b in rows if not (gate(f, cs, cx, cz, n, b)[0] <= 8 and 0.5 <= gate(f, cs, cx, cz, n, b)[1] <= 2))
    tot_bad += bad; tot += len(rows)
    print(f"{sh} {n}: x={cx:6.2f} z={cz:7.2f} s={cs:.2f}  bad {bad}/{len(rows)}")
print(f"\nTOTAL bad if one static per shot+thing: {tot_bad}/{tot} (cap 15)")