#!/usr/bin/env python3
"""things-groups.py: offline replica of tools/film.mjs's mixSay groups()/share() on a DUMP of the
gate's own MIX arrays (from scripts/dbg-film.mjs with DBG_TAG set: out/dbg-mix-<thing>-<tag>.json,
a [originalSamples, remakeSamples] pair of 6-vectors [L/2, a, b, r, g, b]).
usage: python3 scripts/things-groups.py out/dbg-mix-board-base.json [out/dbg-mix-board-t1.json ...]
Prints, per side: the kept clusters (>=12%) of both sides with hex, size, share(o,c), share(r,c),
and the lack/extra verdicts (lack: o-group with r% < .5*o%; extra: r-group with o% < .4*r%).
This is the ONLY faithful offline replica of the things gate (PIL resampling in things-gate.py is
NOT faithful); it needs the check's own samples, hence the dump.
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


def share(l, c):
    return int(np.floor(100 * np.count_nonzero(np.linalg.norm(np.array([p[:3] for p in l]) - np.array(c), axis=1) < 13) / len(l) + .5))


def hexof(l):
    A = np.array(l)
    return '#' + ''.join(f'{int(sorted(A[:, k].tolist())[len(A) >> 1]):02x}' for k in (3, 4, 5))


for path in sys.argv[1:]:
    o, r = json.load(open(path))
    OA, RA = np.array(o), np.array(r)
    go, gr = groups(o), groups(r)
    lack = [(hexof(OA[ix]), share(o, c), share(r, c)) for c, ix in go if share(r, c) < .5 * share(o, c)]
    extra = [(hexof(RA[ix]), share(o, c), share(r, c)) for c, ix in gr if share(o, c) < .4 * share(r, c)]
    print(f'=== {path}')
    print('  original:', [(hexof(OA[ix]), len(ix)) for c, ix in go])
    print('  remake:  ', [(hexof(RA[ix]), len(ix), f'o{share(o, c)}%', f'r{share(r, c)}%') for c, ix in gr])
    print('  lack:', lack, ' extra:', extra)