#!/usr/bin/env python3
"""T15z-a: fit the abs track curves so every gate place sees a screen-horizontal dark band.

dips() (tools/film.mjs line 193) averages Lab L over 8 columns of a 40x92 window and wants a
~5-row dark band with bright bands above and below: the groove must run near-HORIZONTAL on
screen at each gate place, and its band must cover the window. This script fits the world
control points of each segment (Catmull-Rom, same formula as effects.js curveCenters) against
the cameras dumped by `node tools/film.mjs eval` (out/t15za-cams.json).

Per gate residual: (mean y - gate y)/6, slope/0.08, coverage shortfall. Levenberg-Marquardt
with numerical Jacobian, per-control-point bounds around the typed start.
"""
import json
import sys
import numpy as np

CAMS = json.load(open("out/t15za-cams.json"))
MATS = {}


def proj(f):
    if f not in MATS:
        P = np.array(CAMS[str(f)]["p"]).reshape(4, 4).T
        W = np.array(CAMS[str(f)]["w"]).reshape(4, 4).T
        MATS[f] = P @ np.linalg.inv(W)
    return MATS[f]


def project(f, pts):
    M = proj(f)
    pts = np.asarray(pts, float)
    N = len(pts)
    h = np.empty((N, 4))
    h[:, 0] = pts[:, 0]
    h[:, 1] = 0.015
    h[:, 2] = pts[:, 1]
    h[:, 3] = 1
    clip = h @ M.T
    ndc = clip[:, :3] / clip[:, 3:4]
    return (ndc[:, 0] + 1) / 2 * 720, (1 - ndc[:, 1]) / 2 * 1280


def cr_dense(p, step=0.05):
    # same Catmull-Rom as effects.js curveCenters, resampled by arc length at `step` metres so
    # the projection has dense samples near each gate (12-per-span alone leaves ~35 px gaps)
    n = len(p)
    at = lambda i: p[max(0, min(n - 1, i))]
    dense = []
    for i in range(n - 1):
        p0, p1, p2, p3 = at(i - 1), at(i), at(i + 1), at(i + 2)
        for k in range(24):
            u = k / 24
            u2, u3 = u * u, u * u * u
            dense.append((
                0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
                0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3),
            ))
    dense.append(tuple(p[-1]))
    dense = np.array(dense)
    cum = np.concatenate([[0], np.cumsum(np.hypot(np.diff(dense[:, 0]), np.diff(dense[:, 1])))])
    total = cum[-1] or 1e-6
    m = max(8, int(total / step))
    s = np.linspace(0, total, m)
    out = np.empty((m, 2))
    j = 0
    for i in range(m):
        while j < len(cum) - 2 and cum[j + 1] < s[i]:
            j += 1
        f = (s[i] - cum[j]) / max(1e-9, cum[j + 1] - cum[j])
        out[i] = dense[j] + (dense[j + 1] - dense[j]) * f
    return out


def gate_stats(p, f, gx, gy):
    sx, sy = project(f, cr_dense(p))
    sel = np.abs(sx - gx) <= 20
    if sel.sum() < 2:
        # nearest point: give the solver a gradient back towards the window
        j = int(np.argmin(np.abs(sx - gx)))
        return dict(mean_y=float(sy[j]), slope=0.0, cov=0.0, n=0, near=(float(sx[j]), float(sy[j])))
    xs, ys = sx[sel], sy[sel]
    A = np.vstack([xs, np.ones_like(xs)]).T
    coef, *_ = np.linalg.lstsq(A, ys, rcond=None)
    # coverage: the curve's own extent across the window, but only the part that is near the
    # band (a steep leg crossing the window must not count as coverage)
    band = np.abs(ys - ys.mean()) <= 6
    if band.sum() >= 2:
        xb = xs[band]
        cov = (xb.max() - xb.min()) / 32.0
    else:
        cov = (xs.max() - xs.min()) / 32.0
    return dict(mean_y=float(ys.mean()), slope=float(coef[0]), cov=float(min(cov, 1.0)), n=int(sel.sum()))


def residuals(p, seg):
    p = np.asarray(p).reshape(-1, 2)
    r = []
    for (f, gx, gy) in seg["gates"]:
        st = gate_stats(p, f, gx, gy)
        w = seg.get("weight", {}).get((f, gx), 1.0)
        if st["n"] == 0:
            r += [8.0 * w, 0.0, 2.0 * w]
            continue
        r.append((st["mean_y"] - gy) / 6.0 * w)
        r.append(st["slope"] / 0.08 * w)
        r.append(max(0.0, 1.0 - st["cov"]) * 1.5 * w)
    # keep the control points apart (a near-duplicate pair makes a cusp in the ribbon) and
    # gently near the typed start
    d = np.hypot(np.diff(p[:, 0]), np.diff(p[:, 1]))
    r += list(np.maximum(0.0, 0.5 - d) * 2.0)
    r += list((p - np.array(seg["p"])) .ravel() * 0.25)
    return np.array(r)


def fit(seg, iters=80):
    p0 = np.array(seg["p"], float)
    bound = seg.get("bound", 1.2)
    lo, hi = (p0 - bound).ravel(), (p0 + bound).ravel()
    p = p0.ravel().copy()
    lam = 1e-2
    r = residuals(p, seg)
    for _ in range(iters):
        J = np.zeros((len(r), p.size))
        for i in range(p.size):
            d = 0.02
            pp = p.copy(); pp[i] += d
            pm = p.copy(); pm[i] -= d
            J[:, i] = (residuals(pp, seg) - residuals(pm, seg)) / (2 * d)
        JTJ = J.T @ J
        JTr = J.T @ r
        moved = False
        for _ in range(40):
            try:
                step = np.linalg.solve(JTJ + lam * np.eye(p.size), -JTr)
            except np.linalg.LinAlgError:
                lam *= 10
                continue
            pn = np.clip(p + step, lo, hi)
            rn = residuals(pn, seg)
            if np.sum(rn ** 2) < np.sum(r ** 2):
                p, r, moved = pn, rn, True
                lam = max(lam * 0.4, 1e-7)
                break
            lam *= 5
        if not moved:
            break
    return p.reshape(-1, 2), r


def report(name, seg, p):
    print(f"  {name}:")
    for (f, gx, gy) in seg["gates"]:
        st = gate_stats(p, f, gx, gy)
        if st["n"] == 0:
            print(f"    f{f} x{gx} y{gy}: NO CURVE IN WINDOW (nearest {st['near'][0]:.0f},{st['near'][1]:.0f})")
            continue
        print(f"    f{f} x{gx} y{gy}: mean_y {st['mean_y']:6.1f} (want {gy})  slope {st['slope']:+.3f}  cov {st['cov']:.2f}")


SEGS = {
    "S09": dict(
        p=[[-2.6, -12.5], [-2.0, -9.18], [-1.26, -3.88], [0.44, -4.5], [3.25, -5.35], [6.0, -6.6], [8.75, -7.85]],
        gates=[(258, 100, 590), (258, 300, 582), (264, 60, 555)],
        weight={(264, 60): 3.0},
    ),
    "S09m": dict(
        p=[[-2.4, -7.5], [-1.26, -3.88], [0.44, -4.5], [3.25, -5.35], [6.0, -6.6], [8.75, -7.85]],
        gates=[(258, 100, 590), (258, 300, 582)],
    ),
    "S09b": dict(
        p=[[-3.4, -10.6], [-2.0, -9.18], [-0.4, -8.2]],
        gates=[(264, 60, 555)],
    ),
    "S10": dict(
        p=[[-6.5, -12.6], [-3.71, -9.55], [-2.4, -8.63], [-0.2, -7.18], [0.81, -8.43], [1.78, -11.0], [2.88, -13.63], [4.2, -17.0], [5.2, -19.5]],
        gates=[(300, 60, 592), (300, 200, 598), (342, 450, 545), (342, 620, 515), (345, 400, 555), (345, 600, 528)],
    ),
    "S14A": dict(
        p=[[-2.6, -24.28], [1.14, -22.92], [2.03, -22.48], [6.2, -20.6], [9.0, -19.4]],
        gates=[(471, 560, 560), (471, 680, 564)],
    ),
    "S14B": dict(
        p=[[-2.78, -26.25], [-1.08, -25.67], [0.62, -25.09], [2.32, -24.51], [4.91, -23.45], [7.5, -22.39], [10.1, -21.33]],
        gates=[(477, 120, 342), (477, 300, 350), (477, 600, 366)],
    ),
    "S14C": dict(
        p=[[-2.07, -25.53], [-0.73, -26.2], [0.61, -26.87], [1.95, -27.54], [3.5, -29.0]],
        gates=[(483, 60, 360), (483, 200, 355)],
    ),
    "S15": dict(
        p=[[-3.75, 18.25], [-2.07, 17.25], [1.29, 15.25], [2.13, 14.75], [7.0, 11.5], [10.0, 9.6]],
        gates=[(504, 560, 712), (504, 660, 708)],
        weight={(504, 560): 3.0},
    ),
}

if __name__ == "__main__":
    which = sys.argv[1:] or list(SEGS)
    out = {}
    for name in which:
        seg = SEGS[name]
        print(f"{name}: typed")
        report(name, seg, np.array(seg["p"], float))
        p, r = fit(seg)
        print(f"{name}: fitted (residual norm {np.sum(r**2):.3f})")
        report(name, seg, p)
        print("  p = " + json.dumps([[round(float(a), 3), round(float(b), 3)] for a, b in p]))
        out[name] = [[round(float(a), 3), round(float(b), 3)] for a, b in p]
    json.dump(out, open("out/t15za-fit.json", "w"), indent=1)