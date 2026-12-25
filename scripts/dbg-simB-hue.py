#!/usr/bin/env python3
"""Hue-sweep simulation for the things board-extra fix (T15p s118+).
Shifts the darkest f fraction of the remake board dark-ball by (dL/2, da, db) in Lab, re-runs
groups(), prints the dark cluster centroid + exact o/r counts + the extra verdict.
The o count is hypersensitive to the centroid's distance from the ORIGINAL dark cluster
(#363a6d, dump coords [13.245, 13.64, -30.29]) because that cluster is dense inside the 13
tolerance: at distance ~10.7 o=1845 (FAIL, extra), at ~5.6 o=~2900 (PASS).
Measured rendered centroid moves (scripts/dbg-margin.py on the dbg dumps):
  t1   (fillT 0.02, no fillCol):        [10.478 19.831 -38.635]  o1845 r4770  extra
  fixb (fillT 0.028, no fillCol):       [12.026 18.892 -39.671]  o1819 r4993  extra (b WRONG way)
  fixc (fillT 0.028 + fillCol #363a6d): see dbg-margin on out/dbg-mix-board-fixc.json - o fell to
  4%: #363a6d is MORE magenta/blue than the boot albedo in Lab (a 13.6/b -30.3 vs a 7.0/b -25.2),
  the opposite of what the ball needs (a -6, b +10). The fillCol must be NEUTRALER than #1d2d53
  (e.g. a dark slate ~#3a3d4c..#4a4d63: a ~2-6, b ~-8..-16), brighter is fine (fixb/fixc lifted L).
usage: python3 scripts/dbg-simB-hue.py out/dbg-mix-board-t1.json
"""
import json, sys
import numpy as np

def groups(A):
    P = np.array([p[:3] for p in A])
    m = np.median(P, axis=0)
    dd = np.linalg.norm(P - m, axis=1)
    c = [list(A[int(np.argmin(dd))])]
    while len(c) < 5:
        C = np.array([p[:3] for p in c])
        d = np.linalg.norm(P[:, None, :] - C[None, :, :], axis=2).min(axis=1)
        order = np.argsort(d, kind='stable')
        c.append(A[order[int(.97 * len(order))]])
    for t in range(15):
        C = np.array([p[:3] for p in c])
        dist = np.linalg.norm(P[:, None, :] - C[None, :, :], axis=2)
        j = np.argmin(dist, axis=1)
        lab = [list(np.nonzero(j == i)[0]) for i in range(5)]
        c = [(P[ix].mean(axis=0) if len(ix) else C[i]) for i, ix in enumerate(lab)]
    C = np.array([p[:3] for p in c])
    dist = np.linalg.norm(P[:, None, :] - C[None, :, :], axis=2)
    j = np.argmin(dist, axis=1)
    lab = [list(np.nonzero(j == i)[0]) for i in range(5)]
    c = [(P[ix].mean(axis=0) if len(ix) else C[i]) for i, ix in enumerate(lab)]
    out = [(c[i], lab[i]) for i in range(5) if len(lab[i]) >= .12 * len(A)]
    out.sort(key=lambda q: -len(q[1]))
    return out

o, r = json.load(open(sys.argv[1]))
R0 = np.array(r)
gr = groups(r)
dc = next(c for c, ix in gr if c[0] < 15 and c[2] < -25)
ball = np.nonzero(np.linalg.norm(R0[:, :3] - dc, axis=1) < 13)[0]
order = ball[np.argsort(R0[ball, 0], kind='stable')]
ORIG = np.array([13.245, 13.64, -30.29])
print(f'ball {len(ball)} centroid {dc.round(3)} dist-to-orig {np.linalg.norm(dc - ORIG):.2f}')
for f in (0.4, 0.55, 0.7):
    for (dL, da, db) in ((0.0, -6, 10), (0.0, -8, 12), (0.5, -6, 10), (0.0, -4, 8), (0.0, -10, 14)):
        R = R0.copy()
        ix = order[:int(len(order) * f)]
        R[ix, 0] += dL; R[ix, 1] += da; R[ix, 2] += db
        for c, ix2 in groups(list(R)):
            if c[0] < 15 and c[2] < -25:
                co = np.count_nonzero(np.linalg.norm(np.array(o)[:, :3] - c, axis=1) < 13)
                cr = np.count_nonzero(np.linalg.norm(R[:, :3] - c, axis=1) < 13)
                so = round(100 * co / len(o)); sr = round(100 * cr / len(R))
                print(f'f{f} d({dL},{da},{db}): centroid [{c[0]:.2f} {c[1]:.2f} {c[2]:.2f}] '
                      f'dist {np.linalg.norm(c - ORIG):.2f} o{so}% r{sr}% extra={so < 0.4 * sr}')
                break