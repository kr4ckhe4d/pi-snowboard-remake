#!/usr/bin/env python3
# T18i: offline replica of tools/film.mjs window.pines dx/dy (the `streaks` gate metric):
# inside fir-green cells, |dL| sideways (dx) against |dL| up-down (dy). Usage:
#   python3 scripts/pines-replica.py shots/still/0345.jpg [more.jpg ...]
# prints ratio = dx/dy per picture (gate wants <= 1.25 x the original's ratio).
import json, sys
import numpy as np
from PIL import Image

KEYS = json.load(open("reference/keys.json"))["keys"]
C = 20

def lab(a):
    a = a.astype(np.float64) / 255.0
    f = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    R, G, B = f[..., 0], f[..., 1], f[..., 2]
    h = lambda t: np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16 / 116)
    x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047)
    y = h(0.2126 * R + 0.7152 * G + 0.0722 * B)
    z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883)
    return 116 * y - 16, 500 * (x - y), 200 * (y - z)

def ratio(path, f):
    im = Image.open(path).convert("RGB").resize((360, 640), Image.LANCZOS)
    d = np.asarray(im)
    L, A, B = lab(d)
    fir = ((L < 46) & (np.abs(A) < 16)) | ((L < 60) & (A < -5) & (B > -4))
    n = fir.reshape(32, C, 18, C).sum(axis=(1, 3))
    if str(f) in KEYS:
        for box in list(KEYS[str(f)].get("boxes", {}).values()) + list((KEYS[str(f)].get("covered") or {}).values()):
            if not box:
                continue
            x0, y0, x1, y1 = [v / 2 for v in box]
            c0, c1 = int((x0 - 8) // C), int((x1 + 8) // C)
            r0, r1 = int((y0 - 8) // C), int((y1 + 8) // C)
            for rr in range(max(0, r0), min(31, r1) + 1):
                for cc in range(max(0, c0), min(17, c1) + 1):
                    n[rr, cc] = 0
    good = n >= 0.15 * C * C
    g = good.astype(np.int8)
    up = np.vstack([np.zeros((1, 18), int), g[:-1]])
    dn = np.vstack([g[1:], np.zeros((1, 18), int)])
    lf = np.hstack([np.zeros((32, 1), int), g[:, :-1]])
    rt = np.hstack([g[:, 1:], np.zeros((32, 1), int)])
    cnt = good & ((up + dn + lf + rt) >= 3)
    mask = np.kron(cnt, np.ones((C, C), bool))
    dX = np.zeros_like(L)
    dX[:, :357] = np.abs(L[:, 3:] - L[:, :357])
    dY = np.zeros_like(L)
    dY[:637] = np.abs(L[3:, :] - L[:637, :])
    return dX[mask].sum(), dY[mask].sum(), int(mask.sum())

for p in sys.argv[1:]:
    f = int(p.split("/")[-1].split(".")[0])
    dx, dy, n = ratio(p, f)
    print(f"{p}  cells {n}  dx {dx:.0f} dy {dy:.0f}  ratio {dx / max(1, dy):.2f}")