#!/usr/bin/env python3
"""Session 151 diagnostic: reproduce the gate's `things` colour pool for one thing.

Samples the same 20x20 LAB grid the gate's mixAdd samples (centre 80% of each key frame box,
original box from keys.json, remake box from out/check.json) from a directory of remake stills,
runs the gate's 5-centre grouping, and prints lack/extra entries plus per-cluster numbers.
Usage: python3 scripts/things-pool.py stocking out/diag-it1
"""
import json, sys, numpy as np
from PIL import Image

name = sys.argv[1] if len(sys.argv) > 1 else "stocking"
dirp = sys.argv[2] if len(sys.argv) > 2 else "out/diag-it1"
W = {"stocking": [186, 192, 198, 212, 222, 231, 239, 240]}.get(name)
K = json.load(open("reference/keys.json"))["keys"]
D = json.load(open("out/check.json"))
RB = {r["f"]: (r.get("boxes") or {}).get(name) for r in D["frames"]}
if W is None:
    W = sorted(int(f) for f in K if name in (K[f].get("boxes") or {}))
    W = [f for f in W if f < 500]


def srgb_to_lab(arr):
    a = arr.reshape(-1, 3)
    a = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = (a @ M.T) / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[:, 1] - 16, 500 * (f[:, 0] - f[:, 1]), 200 * (f[:, 1] - f[:, 2])], 1)


def sample(path, box):
    b = [max(0, box[0]), max(0, box[1]), min(720, box[2]), min(1280, box[3])]
    w, h = b[2] - b[0], b[3] - b[1]
    if min(w, h) < 30:
        return None
    im = Image.open(path).convert("RGB").crop((int(round(b[0] + .1 * w)), int(round(b[1] + .1 * h)), int(round(b[0] + .9 * w)), int(round(b[1] + .9 * h))))
    im = im.resize((20, 20), Image.Resampling.BOX)
    a = np.asarray(im, dtype=np.float64) / 255.0
    return np.concatenate([srgb_to_lab(a) / 2, a.reshape(-1, 3) * 255], 1)


def groups(A, kk=5):
    d3 = lambda X, q: np.hypot(X[:, 0] - q[0], X[:, 1] - q[1], X[:, 2] - q[2])
    m = np.median(A[:, :3], 0)
    c = [A[int(np.argmin(d3(A, m)))]]
    for _ in range(kk - 1):
        md = np.min(np.stack([d3(A, q) for q in c], 1), 1)
        c.append(A[np.argsort(md)[int(np.floor(.97 * len(A)))]])
    C = np.stack(c)
    for _ in range(15):
        Dm = np.stack([d3(A, q) for q in C], 1)
        lab = np.argmin(Dm, 1)
        C = np.stack([A[lab == i].mean(0)[:3] if np.any(lab == i) else C[i] for i in range(kk)])
    Dm = np.stack([d3(A, q) for q in C], 1)
    lab = np.argmin(Dm, 1)
    res = [(A[lab == i], C[i]) for i in range(kk) if np.sum(lab == i) >= .12 * len(A)]
    res.sort(key=lambda x: -len(x[0]))
    return res


hexof = lambda l: "#%02x%02x%02x" % tuple(np.median(l[:, 3:6], 0).astype(int))
share = lambda A, c: 100 * np.sum(np.hypot(*(A[:, :3] - c).T) < 13) / len(A)

O, R = [], []
for f in W:
    o, r = sample(f"reference/frames/{f:03d}.jpg", K[str(f)]["boxes"][name]), sample(f"{dirp}/{f:04d}.jpg", RB[f])
    if o is None or r is None:
        continue
    O.append(o); R.append(r)
O, R = np.concatenate(O), np.concatenate(R)
bad = 0
print(f"== {name} pool {len(O)} px from {dirp}")
for l, c in groups(R):
    o, r = share(O, c), share(R, c)
    tag = "EXTRA" if o < .4 * r else ""
    bad += bool(tag)
    print(f"  remk {hexof(l)} size {len(l)/len(R)*100:4.0f}%  r={r:3.0f} o={o:3.0f} {tag}")
for l, c in groups(O):
    o, r = share(O, c), share(R, c)
    tag = "LACK" if r < .5 * o else ""
    bad += bool(tag)
    print(f"  orig {hexof(l)} size {len(l)/len(O)*100:4.0f}%  o={o:3.0f} r={r:3.0f} {tag}")
print(f"entries for {name}: {bad}")