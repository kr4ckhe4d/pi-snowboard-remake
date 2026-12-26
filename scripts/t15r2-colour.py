#!/usr/bin/env python3
# T15r2 diagnostic: per-cell Lab difference (mine - original) on the 9x16 grid the check's
# `colour` gate uses (90x160 downscale, 10x10 cells, mean RGB -> Lab, euclid dist, /144).
# Usage: python3 scripts/t15r2-colour.py 560 618 660 [--stills shots/still]
import sys, math
import numpy as np
from PIL import Image

def lab_np(rgb):
    v = np.asarray(rgb, dtype=np.float64) / 255.0
    f = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    h = lambda t: np.where(t > 0.008856, np.cbrt(np.maximum(t, 1e-12)), 7.787 * t + 16 / 116)
    x = h((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047)
    y = h(0.2126 * r + 0.7152 * g + 0.0722 * b)
    z = h((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883)
    return np.stack([116 * y - 16, 500 * (x - y), 200 * (y - z)], axis=-1)

def cells(path):
    im = Image.open(path).convert("RGB").resize((90, 160), Image.LANCZOS)
    a = np.asarray(im, dtype=np.float64)
    out = np.zeros((16, 9, 3))
    for cy in range(16):
        for cx in range(9):
            blk = a[cy*10:cy*10+10, cx*10:cx*10+10]
            out[cy, cx] = blk.reshape(-1, 3).mean(0)
    return out

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    frames = [int(a) for a in args] or [560, 618, 660]
    for f in frames:
        A = cells(f"reference/frames/{f:03d}.jpg")   # original
        B = cells(f"shots/still/{f:04d}.jpg")        # mine
        la, lb = lab_np(A.reshape(-1, 3)), lab_np(B.reshape(-1, 3))
        la = la.reshape(16, 9, 3); lb = lb.reshape(16, 9, 3)
        d = lb - la
        e = np.linalg.norm(d, axis=-1)
        print(f"== f{f}: colour {e.mean():.2f}")
        # zone means (top/mid/low thirds like the check)
        for name, sl in [("top", slice(0, 5)), ("mid", slice(5, 10)), ("low", slice(10, 16))]:
            dz = d[sl].reshape(-1, 3).mean(0)
            print(f"   {name}: dL {dz[0]:+5.1f}  da {dz[1]:+5.1f}  db {dz[2]:+5.1f}   e {np.linalg.norm(d[sl],axis=-1).mean():5.2f}")
        # worst cells
        order = np.dstack(np.unravel_index(np.argsort(-e.ravel()), e.shape))[0]
        for cy, cx in order[:6]:
            print(f"   cell x{cx*80+40:4d} y{cy*80+40:4d}  e {e[cy,cx]:5.1f}  dL {d[cy,cx,0]:+5.1f} da {d[cy,cx,1]:+5.1f} db {d[cy,cx,2]:+5.1f}   orig L{la[cy,cx,0]:.0f} mine L{lb[cy,cx,0]:.0f}")
        # snow-only: cells far from the map content is hard offline; instead print the
        # histogram of dL over all cells
        dl = d[..., 0]
        print(f"   dL all cells: mean {dl.mean():+.1f}  min {dl.min():+.1f}  max {dl.max():+.1f}")

if __name__ == "__main__":
    main()