#!/usr/bin/env python3
# T15r2: unproject the 40 tree boxes of map.json onto the snow with the S17 camera, and diff
# against the decor tree list of src/shots/s17.js: which boxes have no tree near them, and
# what world height/width each box implies (s = H / model height).
import json, re, math
import numpy as np

P = np.array([0.0, 22.15, 26.5]); Lk = np.array([0.0, 12.83, 22.88])
FOV = math.radians(40.85); W, Hh = 720, 1280
TANA = math.tan(FOV / 2); ASPECT = W / Hh
f = (Lk - P); f /= np.linalg.norm(f)
zc = -f; xc = np.cross([0, 1, 0], zc); xc /= np.linalg.norm(xc); yc = np.cross(zc, xc)

def ray(px, py):
    ndx = 2 * px / W - 1; ndy = 1 - 2 * py / Hh
    cx, cy = ndx * TANA * ASPECT, ndy * TANA
    d = xc * cx + yc * cy + zc * (-1)
    d /= np.linalg.norm(d)
    return d

def ground(px, py):
    d = ray(px, py)
    t = -P[1] / d[1]
    return P + t * d

def project(w):
    v = w - P
    d = -(v @ zc)
    ndx = (v @ xc) / d / (TANA * ASPECT); ndy = (v @ yc) / d / TANA
    return (ndx + 1) / 2 * W, (1 - ndy) / 2 * Hh

def height_for(gx, gz, py):
    lo, hi = 0.05, 6.0
    for _ in range(40):
        m = (lo + hi) / 2
        _, yy = project(np.array([gx, m, gz]))
        if yy > py: lo = m      # too low -> projected too far down
        else: hi = m
    return (lo + hi) / 2

m = json.load(open("reference/map.json"))
boxes = m["trees"]
print("check: banner2027 ->", np.round(project(np.array([-0.29, 0, 23.6]))), " gift ->", np.round(project(np.array([0.12, 0, 11.24]))))
rows = []
for a, b, p, q in boxes:
    g = ground((a + p) / 2, q); gx, gz = g[0], g[2]
    h = height_for(gx, gz, b)
    wpx = p - a
    rows.append((b, q, a, p, gx, gz, h, wpx))
# my decor trees from s17.js
src = open("src/shots/s17.js").read()
dec = [(float(x), float(z), float(s)) for x, z, s in re.findall(r'p: \[(-?[\d.]+), (-?[\d.]+)\], s: ([\d.]+)', src)]
dec = [(x, z, s) for x, z, s in dec if x < -2.5 or x > 2.5]   # side rows only
print("my side trees:", len(dec))
for b, q, a, p, gx, gz, h, wpx in sorted(rows, key=lambda r: -r[1]):
    near = min(dec, key=lambda d: math.hypot(d[0] - gx, d[1] - gz))
    dist = math.hypot(near[0] - gx, near[1] - gz)
    flag = "" if dist < 1.2 else "  <== NO TREE"
    print(f"box y{b:4d}-{q:4d} x{a:3d}-{p:3d}  world x{gx:+5.2f} z{gz:5.2f}  H {h:4.2f} w {wpx:3d}px   nearest s={near[2]:.2f} at ({near[0]:+.2f},{near[1]:.2f}) d{dist:4.2f}{flag}")