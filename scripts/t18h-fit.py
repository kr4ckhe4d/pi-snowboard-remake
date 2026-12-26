#!/usr/bin/env python3
# T18h: fit S12's near right hill (the dome) by projecting candidates against the frames.
# Reads out/s12-cams.json (camera matrixWorld + projectionMatrix per frame, from the page).
import json, math, sys
import numpy as np

cams = {c["f"]: c for c in json.load(open("out/s12-cams.json"))}

def view(f):
    e = np.array(cams[f]["e"]).reshape(4, 4).T  # matrixWorld (column-major -> T)
    return np.linalg.inv(e)

def proj(f, P):
    """world point -> (u, v) in 0..1 frame coords"""
    v = view(f) @ np.array([P[0], P[1], P[2], 1.0])
    M = np.array(cams[f]["p"]).reshape(4, 4).T @ v
    w = M[3]
    if w <= 0: return None
    ndc = M[:3] / w
    return ((ndc[0] + 1) / 2, (1 - ndc[1]) / 2)

S12_TREES = [
    (-9.5, -54, 4.6), (-12.5, -60, 5), (-8.5, -66, 5), (-16, -66, 5.5), (-12, -75, 5.5),
    (-7, -80, 5.5), (-4.5, -92, 6), (-9, -95, 6.5),
    (-10.5, -108, 8), (-7, -112, 9.5), (-4, -110, 9), (-1.5, -118, 7.5), (6.2, -112, 7.5),
    (11, -122, 8), (15, -116, 8.5), (20, -112, 9), (24, -118, 10),
    (4.9, -9.5, 3.8), (9.5, -30, 4.6),
]

def tree_top(f, x, z, s):
    r = proj(f, (x, 2 * s, z))
    return r

if __name__ == "__main__":
    if sys.argv[1] == "trees":
        for f in [393, 399, 405, 414, 426, 444]:
            print(f"--- frame {f}")
            for (x, z, s) in S12_TREES:
                r = tree_top(f, x, z, s)
                if r is None or not (0 <= r[0] <= 1):
                    continue
                # horizontal extent of the crown: s*0.48*2? crown half width ~0.47*s
                l = proj(f, (x - 0.47 * s, 2 * s * 0.75, z))
                rt = proj(f, (x + 0.47 * s, 2 * s * 0.75, z))
                us = [q[0] for q in (l, rt) if q]
                print(f"  tree x{x:6.1f} z{z:6.1f} s{s:4.1f}: top u{r[0]:.2f} v{r[1]:.2f}"
                      f"  u[{min(us):.2f},{max(us):.2f}]")
    else:
        # dome candidate: x z s sy ; sphere centre y = -0.3*s*sy, radii (s, s*sy, 0.8*s)
        x, z, s, sy = map(float, sys.argv[2:6])
        for f in [393, 399, 405, 414, 426, 444]:
            pts = []
            for ai in range(72):
                a = ai / 72 * 2 * math.pi
                for ei in range(0, 25):
                    el = ei / 24 * math.pi / 2
                    px = x + s * math.cos(el) * math.cos(a)
                    py = -0.3 * s * sy + s * sy * math.sin(el)
                    pz = z + 0.8 * s * math.cos(el) * math.sin(a)
                    q = proj(f, (px, py, pz))
                    if q: pts.append(q)
            if not pts:
                print(f"--- frame {f}: behind camera")
                continue
            us = [p[0] for p in pts]
            # top edge per 1/45 column
            tops = []
            for ci in range(45):
                lo, hi = ci / 45, (ci + 1) / 45
                sel = [p[1] for p in pts if lo <= p[0] < hi]
                tops.append(min(sel) if sel else None)
            vis = [t for t in tops if t is not None]
            print(f"--- frame {f}: u[{min(us):.2f},{max(us):.2f}] topv min{min(vis):.2f}"
                  f" | tops45: " + " ".join("--" if t is None else f"{t:.2f}" for t in tops))