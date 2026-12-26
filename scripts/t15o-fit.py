#!/usr/bin/env python3
"""Fit one static set of trees and hills per shot to the `skyline` gate.

The gate (tools/film.mjs window.skyline) reads, per key frame, the 45-column outline where the
sky ends (45 values ~ y in the 1280 picture; -1 = not measured). A tree is a cone of the model's
outline (r(y) = 0.47 (1 - y/2)^0.82 + 0.012 at scale s = h/2, width scale sx); a hill is the
sphere decorGroup builds (scale s, sy, centre y -0.3 s sy, so the top is 0.7 s sy). This script
projects both through the real camera of every key frame (out/t15o-cams.json, dumped with
`node tools/film.mjs eval`), takes the highest silhouette point per column, and coordinate-descends
the object parameters against the original line of keys.json.

Usage:
  python3 scripts/t15o-fit.py S03                 # fit, print decor entries
  python3 scripts/t15o-fit.py S03 --trees 6 --hills 3 --restarts 4 --seed 3
Output: JSON list of {t, p, s, sx?} / {t, p, s, sy} entries for the shot's decor array.
"""
import json, sys, math, argparse
import numpy as np

RNG = np.random.default_rng(0)
KEYS = json.load(open("reference/keys.json"))
CAMS = json.load(open("out/t15o-cams.json"))
SHOTS = [("S01", 0, 31), ("S02", 32, 49), ("S03", 50, 77), ("S04", 78, 119), ("S05", 120, 134),
         ("S06", 135, 169), ("S07", 170, 211), ("S08", 212, 239), ("S09", 240, 272), ("S10", 273, 360),
         ("S11", 361, 392), ("S12", 393, 454), ("S13", 455, 463), ("S14", 464, 487), ("S15", 488, 525),
         ("S16", 526, 554), ("S17", 555, 674)]
YS = np.linspace(0.0, 2.0, 41)          # model-space heights sampled per tree
RAD = 0.47 * (1 - YS / 2) ** 0.82 + 0.012
TH = np.linspace(0.0, math.pi, 73)      # hill upper arc
NOBJ = None


def shot_of(f):
    for s, a, b in SHOTS:
        if a <= f <= b:
            return s


def project(pts, cam):
    """pts (N,3) world -> (N,2) px720, px1280."""
    P = np.asarray(cam["p"]).reshape(4, 4)
    V = np.asarray(cam["v"]).reshape(4, 4)
    M = P @ V
    h = np.hstack([pts, np.ones((len(pts), 1))]) @ M.T
    w = h[:, 3]
    ok = w > 1e-6
    ndc = h[:, :3] / np.where(ok, w, 1)[:, None]
    px = np.stack([(ndc[:, 0] + 1) * 360, (1 - ndc[:, 1]) * 640], 1)  # 720/1280 space: *360? no:
    px[:, 0] = (ndc[:, 0] + 1) * 360  # 720 wide -> (ndc+1)/2*720 = (ndc+1)*360
    px[:, 1] = (1 - ndc[:, 1]) * 640  # 1280 tall -> (1-ndc)/2*1280 = (1-ndc)*640
    return px, ok


def tree_cols(x, z, h, sx, cam):
    """-> (cols, tops1280) for the cone silhouette."""
    s = h / 2
    pts = []
    for ym, r in zip(YS, RAD):
        y = ym * s
        pts.append((x - r * sx, y, z))
        pts.append((x + r * sx, y, z))
    pts.append((x, h, z))
    pts = np.array(pts)
    px, ok = project(pts, cam)
    if not ok.all():
        return np.array([], int), np.array([])
    n = len(YS)
    L, R = px[0:2 * n:2, 0], px[1:2 * n:2, 0]
    TY = px[0:2 * n:2, 1]                       # row1280 per ym (left/right edges share the row)
    tipx = px[-1, 0]
    cc = (np.arange(45) * 16 + 8).astype(float)
    lo = np.minimum(L[0], R[0])
    hi = np.maximum(L[0], R[0])
    cov = (cc >= lo) & (cc <= hi)
    tops = np.full(45, np.nan)
    # bisection on each edge per column
    for side in (0, 1):
        E = L if side == 0 else R
        sel = cov & (cc <= tipx) if side == 0 else cov & (cc >= tipx)
        idx = np.where(sel)[0]
        if not len(idx):
            continue
        a = np.zeros(len(idx))
        b = np.full(len(idx), 1.0)
        for _ in range(18):
            m = (a + b) / 2
            ym = m * 2
            # interpolate edge px at model height ym
            e = np.interp(ym, YS, E)
            if side == 0:
                go_right = e < cc[idx]
            else:
                go_right = e > cc[idx]
            a = np.where(go_right, m, a)
            b = np.where(go_right, b, m)
        ym = (a + b) / 2
        tops[idx] = np.interp(ym, YS, TY)
    good = cov & ~np.isnan(tops)
    return np.where(good)[0], tops[good]


def hill_cols(x, z, s, sy, cam):
    cy = -0.3 * s * sy
    pts = np.stack([x + s * np.cos(TH), cy + s * sy * np.sin(TH), np.full(len(TH), z)], 1)
    px, ok = project(pts, cam)
    if not ok.all():
        return np.array([], int), np.array([])
    order = np.argsort(px[:, 0])
    pxs, rows = px[order, 0], px[order, 1]
    cc = np.arange(45) * 16 + 8
    tops = np.full(45, np.nan)
    for c in range(45):
        m = (pxs >= c * 16) & (pxs <= c * 16 + 16)
        if m.sum() >= 1:
            tops[c] = rows[m].min()
        else:
            j = np.searchsorted(pxs, cc[c])
            j = min(max(j, 1), len(pxs) - 1)
            if pxs[j - 1] <= cc[c] <= pxs[j]:
                t = (cc[c] - pxs[j - 1]) / max(1e-6, pxs[j] - pxs[j - 1])
                tops[c] = rows[j - 1] + t * (rows[j] - rows[j - 1])
    good = ~np.isnan(tops)
    return np.where(good)[0], tops[good]


def hill_ok(hill, frames):
    """A hill is a dome: its top stays below row 60 in every frame (s183: the original S01 domes
    reach y~90-125) and it is 100-800 px wide. (s181: caps against dome-walls.)"""
    x, z, s, sy = hill
    for f in frames:
        px, ok = project(np.array([[x - s, -0.3 * s * sy, z], [x + s, -0.3 * s * sy, z],
                                   [x, 0.7 * s * sy, z]]), CAMS[str(f)])
        if not ok.all():
            return False
        if px[:, 1].min() < 60:
            return False
        w = abs(px[1, 0] - px[0, 0])
        if w < 100 or w > 800:
            return False
    return True


def line_of(objs, cam):
    line = np.full(45, 936.0)
    for o in objs:
        cols, tops = tree_cols(*o["tree"], cam) if o["kind"] == "tree" else hill_cols(*o["hill"], cam)
        for c, t in zip(cols, tops):
            line[c] = min(line[c], t)
    return np.clip(line, 0, 936)


def err(objs, frames, origs, per=None):
    tot = 0.0
    for f, line in zip(frames, (line_of(objs, CAMS[str(f)]) for f in frames)):
        o = origs[f]
        e = [min(25, abs(line[c] - o[c]) / 12.8) for c in range(45) if o[c] >= 0]
        tot += sum(e) / len(e)
        if per is not None:
            per[f] = sum(e) / len(e)
    return tot / len(frames)


def fit(shot, ntree, nhill, restarts, seed, init=None):
    global RNG
    RNG = np.random.default_rng(seed)
    frames = sorted(int(f) for f, k in KEYS["keys"].items() if k.get("sky") and shot_of(int(f)) == shot)
    origs = {f: np.array(KEYS["keys"][str(f)]["sky"], float) for f in frames}
    best, bestv = None, 1e9
    for r in range(restarts):
        objs = []
        if init and r == 0:
            for o in init:
                if o["t"] == "tree":
                    objs.append({"kind": "tree", "tree": [o["p"][0], o["p"][1], 2 * o["s"], o.get("sx", 0.7)]})
                elif hill_ok([o["p"][0], o["p"][1], o["s"], o.get("sy", 0.55)], frames):
                    objs.append({"kind": "hill", "hill": [o["p"][0], o["p"][1], o["s"], o.get("sy", 0.55)]})
        for i in range(ntree):
            objs.append({"kind": "tree", "tree": [RNG.uniform(-8, 8), RNG.uniform(-35, -8), RNG.uniform(2.5, 12), RNG.uniform(0.5, 0.9)]})
        for i in range(nhill):
            for _try in range(40):
                # s181: hills constrained to the original's domes (world top ~6-10 m, s 3-9,
                # sy 1.5-3.0); the old s 3-30 / sy 0.4 range let the fit build ramp walls.
                h = [RNG.uniform(-20, 20), RNG.uniform(-90, -15), RNG.uniform(3, 9), RNG.uniform(1.5, 3.0)]
                if hill_ok(h, frames):
                    break
            objs.append({"kind": "hill", "hill": h})
        v = err(objs, frames, origs)
        steps = {"tree": [2.0, 0.5, 1.2, 0.15], "hill": [3.0, 6.0, 4.0, 0.3]}
        for _pass in range(2):
          for p in range(4):
            for o in objs:
                for st in (4.0, 1.5, 0.5, 0.15):
                    d = steps[o["kind"]][p] * st
                    for sgn in (1, -1):
                        cur = o["tree"] if o["kind"] == "tree" else o["hill"]
                        old = cur[p]
                        cur[p] = old + sgn * d
                        # s181: keep trees and hills at realistic sizes. A tree is a cone of the
                        # model outline (base half-width 0.47 s sx); sx above ~1.05 turns it into a
                        # wall and the fit builds a ramp instead of discrete trees. Hills above s 9 /
                        # sy 3.2 become dome-walls filling the sky. Clamp to the original's ranges.
                        if o["kind"] == "tree":
                            if not (1.0 <= cur[2] <= 13.0) or not (0.35 <= cur[3] <= 1.05):
                                cur[p] = old
                                continue
                        if o["kind"] == "hill":
                            if not (3.0 <= cur[2] <= 9.0) or not (1.2 <= cur[3] <= 3.2) or not hill_ok(cur, frames):
                                cur[p] = old
                                continue
                        tv = err(objs, frames, origs)
                        if tv < v:
                            v, old = tv, cur[p]
                        else:
                            cur[p] = old
        if v < bestv:
            bestv, best = v, objs
    return frames, best, bestv


def emit(objs):
    out = []
    for o in objs:
        if o["kind"] == "tree":
            x, z, h, sx = o["tree"]
            out.append({"t": "tree", "p": [round(x, 1), round(z, 1)], "s": round(h / 2, 2), "sx": round(sx, 2), "nosh": True})
        else:
            x, z, s, sy = o["hill"]
            out.append({"t": "hill", "p": [round(x, 1), round(z, 1)], "s": round(s, 1), "sy": round(sy, 2)})
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("shot")
    ap.add_argument("--trees", type=int, default=6)
    ap.add_argument("--hills", type=int, default=3)
    ap.add_argument("--restarts", type=int, default=3)
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--verbose", action="store_true")
    ap.add_argument("--init", default=None, help="JSON list of objects to start from")
    a = ap.parse_args()
    frames, objs, v = fit(a.shot, a.trees, a.hills, a.restarts, a.seed,
                          json.loads(a.init) if a.init else None)
    print(f"# {a.shot}: fit error {v:.2f}% over frames {frames}")
    if a.verbose:
        origs = {f: np.array(KEYS["keys"][str(f)]["sky"], float) for f in frames}
        per = {}
        err(objs, frames, origs, per)
        for f in frames:
            line = line_of(objs, CAMS[str(f)])
            o = origs[f]
            print(f"  f{f} {per[f]:.1f}%")
            print("    orig:", " ".join(f"{v2:4.0f}" if v2 >= 0 else "   ." for v2 in o))
            print("    fit :", " ".join(f"{v2:4.0f}" for v2 in line))
    print(json.dumps(emit(objs)))


if __name__ == "__main__":
    main()