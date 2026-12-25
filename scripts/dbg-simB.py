#!/usr/bin/env python3
"""Fix-B simulation v2: brighten a fraction f of the darkest samples of each dump's remake dark
ball by +d (L/2 units), re-run groups(), print the FULL lack/extra row lists for board and body
(so we see every row that could flip), plus the board dark cluster's exact o/r counts.
usage: python3 scripts/dbg-simB.py <boardDump> <bodyDump>"""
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

def share(l, c):
    return int(np.floor(100 * np.count_nonzero(np.linalg.norm(np.array([p[:3] for p in l]) - np.array(c), axis=1) < 13) / len(l) + .5))

def rows(o, r):
    OA, RA = np.array(o), np.array(r)
    go, gr = groups(o), groups(r)
    lack = [(share(o, c), share(r, c)) for c, ix in go if share(r, c) < .5 * share(o, c)]
    extra = [(share(o, c), share(r, c), len(ix)) for c, ix in gr if share(o, c) < .4 * share(r, c)]
    return lack, extra, gr

def dark_ball(R):
    for c, ix in groups(list(R)):
        if c[0] < 15 and c[2] < -25:
            return c, np.nonzero(np.linalg.norm(R[:, :3] - c, axis=1) < 13)[0]
    return None, None

bd, yd = sys.argv[1], sys.argv[2]
o, r = json.load(open(bd))
bo, br = json.load(open(yd))
R0, RB0 = np.array(r), np.array(br)
lack0, extra0, _ = rows(o, r)
lackb0, extrab0, _ = rows(bo, br)
print(f'baseline board: lack {lack0} extra {extra0}')
print(f'baseline body:  lack {lackb0} extra {extrab0}')

cb, ballb = dark_ball(R0)
cy, bally = dark_ball(RB0)
print(f'board dark centroid {cb.round(3)} ball {len(ballb)}; body dark centroid {cy.round(3)} ball {len(bally)}')
ob = ballb[np.argsort(R0[ballb, 0], kind='stable')]
oy = bally[np.argsort(RB0[bally, 0], kind='stable')]

for f in (0.4, 0.7, 1.0):
    for d in (0.0, 0.5, 1.0, 2.0):
        R = R0.copy(); R[ob[:int(len(ob) * f)], 0] += d
        RB = RB0.copy(); RB[oy[:int(len(oy) * f)], 0] += d
        lack, extra, gr = rows(o, list(R))
        lackb, extrab, _ = rows(bo, list(RB))
        # board dark cluster exact counts
        dk = None
        for c, ix in gr:
            if c[0] < 15 and c[2] < -25:
                dk = c
        if dk is not None:
            co = np.count_nonzero(np.linalg.norm(np.array(o)[:, :3] - dk, axis=1) < 13)
            cr = np.count_nonzero(np.linalg.norm(np.array(list(R))[:, :3] - dk, axis=1) < 13)
            cnt = f'o{co}({100*co/len(o):.2f}%) r{cr}({100*cr/len(R):.2f}%)'
        else:
            cnt = 'no dark cluster'
        print(f'f{f} d{d}: board lack {lack} extra {extra} | {cnt} | body lack {lackb} extra {extrab}')