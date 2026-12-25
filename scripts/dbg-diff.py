#!/usr/bin/env python3
"""Analyse the changed remake samples between two dbg dumps (board thing).
usage: python3 scripts/dbg-diff.py out/dbg-mix-board-base.json out/dbg-mix-board-t1.json
For each changed sample (remake side): frame, base RGB, new RGB, and whether it fell INTO or OUT OF
the dark-indigo cluster (distance in [L/2,a,b] to the dark centroid, tol 13). Also per-frame counts
and the effect on the dark-cluster share(o,c) margins."""
import json, sys
import numpy as np

pathA, pathB = sys.argv[1], sys.argv[2]
oA, rA = json.load(open(pathA))
oB, rB = json.load(open(pathB))
OA, RA = np.array(oA), np.array(rA)
OB, RB = np.array(oB), np.array(rB)
print('shapes', OA.shape, RA.shape, OB.shape, RB.shape)
assert np.array_equal(OA, OB), 'original side differs!'

# dark cluster centroid from the base remake side: samples near #202b6b
# #202b6b -> find samples with median rgb close to it
def hexlab(p):  # p = [L/2,a,b,r,g,b] -> approximate Lab from L/2,a,b (gate stores L/2)
    return p[:3]

# locate dark cluster: use things-groups centroid of the #202b6b kept cluster on remake base
# quick: samples whose rgb median ~ (0x20,0x2b,0x6b)
rgbm = RA[:, 3:6]
d = np.linalg.norm(rgbm - np.array([0x20, 0x2b, 0x6b]), axis=1)
dark = d < 40
print('dark-ish samples base remake:', dark.sum())
cdark = RA[dark, :3].mean(axis=0)
print('dark centroid [L/2,a,b]:', cdark)

diff = np.linalg.norm(RB[:, :6] - RA[:, :6], axis=1) > 1e-9
idx = np.nonzero(diff)[0]
print('changed samples:', len(idx))
frames = {}
for i in idx:
    frames.setdefault(i // 400, []).append(i)
for f in sorted(frames):
    print(f'  frame {f}: {len(frames[f])}')

into = outof = 0
rows = []
for i in idx:
    da = np.linalg.norm(RA[i, :3] - cdark)
    db = np.linalg.norm(RB[i, :3] - cdark)
    ta, tb = da < 13, db < 13
    if tb and not ta:
        into += 1
    elif ta and not tb:
        outof += 1
    rows.append((i // 400, i % 400, RA[i, 3:6], RB[i, 3:6], ta, tb, da, db))
print('fell INTO dark cluster:', into, ' fell OUT OF:', outof)
# show a sample of changed rows grouped by base colour family
import collections
fam = collections.Counter()
for f, s, ca, cb, ta, tb, da, db in rows:
    fam[(tuple(ca), tuple(cb))] += 1
for (ca, cb), n in fam.most_common(15):
    print(f'  {n:3d}  base rgb {ca} -> new rgb {cb}')
# the o-share margin: count ORIGINAL samples within 13 of the dark centroid (base vs new remake centroid)
cB = RB[:, :3]
# recompute remake dark centroid as in groups(): use membership by tol around cdark for speed
for name, R in (('base', RA), ('new', RB)):
    cd = R[np.linalg.norm(R[:, :3] - cdark, axis=1) < 13, :3].mean(axis=0)
    oshare = np.count_nonzero(np.linalg.norm(OA[:, :3] - cd, axis=1) < 13)
    rshare = np.count_nonzero(np.linalg.norm(R[:, :3] - cd, axis=1) < 13)
    print(f'{name}: dark centroid {cd.round(2)}  o {oshare} ({100*oshare/len(OA):.2f}%)  r {rshare} ({100*rshare/len(R):.2f}%)')