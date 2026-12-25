#!/usr/bin/env python3
"""Exact margin analysis: replicate groups() on base/T1 board dumps, locate the #202b6b dark
cluster, print exact o/r counts within tol 13 of its centroid, the centroid, and how the o-count
varies if the centroid moves by d in each Lab axis. usage: python3 scripts/dbg-margin.py <dumpA> <dumpB>"""
import json, sys
import numpy as np
sys.path.insert(0, 'scripts')
from importlib import util
spec = util.spec_from_file_location('tg', 'scripts/things-groups.py')
# things-groups.py runs at import; copy the functions instead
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

for path in sys.argv[1:]:
    o, r = json.load(open(path))
    OA, RA = np.array(o), np.array(r)
    gr = groups(r)
    # find the dark cluster: centroid L/2 < 15 and b < -25 (dark indigo)
    for c, ix in gr:
        if c[0] < 15 and c[2] < -25:
            cnt_o = np.count_nonzero(np.linalg.norm(OA[:, :3] - c, axis=1) < 13)
            cnt_r = np.count_nonzero(np.linalg.norm(RA[:, :3] - c, axis=1) < 13)
            print(f'{path}: dark centroid [{c[0]:.3f} {c[1]:.3f} {c[2]:.3f}] size {len(ix)}')
            print(f'  o {cnt_o} ({100*cnt_o/len(OA):.3f}%)  r {cnt_r} ({100*cnt_r/len(RA):.3f}%)')
            print(f'  rounded o {round(100*cnt_o/len(OA))} r {round(100*cnt_r/len(RA))}; extra fires iff o% < .4*r%: {100*cnt_o/len(OA) < .4*100*cnt_r/len(RA)}')
            # sensitivity: move centroid by +dL in L/2 axis, count o
            for dl in (-1.0, -0.5, 0, 0.5, 1.0):
                cc = c.copy(); cc[0] += dl
                co = np.count_nonzero(np.linalg.norm(OA[:, :3] - cc, axis=1) < 13)
                print(f'    centroid L/2 {dl:+.1f}: o {co} ({100*co/len(OA):.3f}%) rounded {round(100*co/len(OA))}')
            # boundary: how many original samples are within 13.5 of centroid (annulus density)
            d = np.linalg.norm(OA[:, :3] - c, axis=1)
            print(f'    o within 12: {np.count_nonzero(d<12)}  13: {np.count_nonzero(d<13)}  14: {np.count_nonzero(d<14)}  15: {np.count_nonzero(d<15)}')
            break