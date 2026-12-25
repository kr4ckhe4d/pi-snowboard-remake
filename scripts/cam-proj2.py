#!/usr/bin/env python3
"""Project candidate decor trees through ANY shot's cameras, read from its shot file.

Same model as scripts/cam-proj.py (base on snow y=0, height 2*s, width 0.42*h) but the cam
pos/look tracks and fov are parsed from src/shots/<shot>.js with the same Hermite (Fritsch-
Carlson) interpolation as src/timeline.js track(), so the numbers are the rendered camera.

Usage: python3 scripts/cam-proj2.py S04 78 84 90 x,z,s [x,z,s ...]
       python3 scripts/cam-proj2.py S12 426 435 -4.5,-12,3.4 ...
Per key frame prints the pixel box and the 40px cell range of each tree.
"""
import math, re, sys

def parse_shot(shot):
    src = open(f"src/shots/s{shot[1:].lower()}.js").read()
    def grab(field):
        i = src.index(f"{field}: track(") + len(field) + len(": track(")
        depth, j = 1, i
        while depth:
            if src[j] == "[": depth += 1
            elif src[j] == "]": depth -= 1
            elif src[j] == ")": depth -= 1
            j += 1
        txt = re.sub(r",\s*([\]\)])", r"\1", src[i:j - 1])
        return __import__("json").loads(txt)
    m = re.search(r"fov:\s*([\d.]+)", src)
    return grab("pos"), grab("look"), float(m.group(1))

def hermite(keys, t):
    ts = [k[0] for k in keys]; vals = [k[1] for k in keys]
    n = len(keys)
    if t <= ts[0]: return list(vals[0])
    if t >= ts[-1]: return list(vals[-1])
    i = 0
    while i < n - 2 and t > ts[i + 1]: i += 1
    ta, tb = ts[i], ts[i + 1]
    h = tb - ta; u = (t - ta) / h
    def tangent(idx, c):
        if idx == 0: return (vals[1][c] - vals[0][c]) / (ts[1] - ts[0])
        if idx == n - 1: return (vals[n - 1][c] - vals[n - 2][c]) / (ts[n - 1] - ts[n - 2])
        a = (vals[idx][c] - vals[idx - 1][c]) / (ts[idx] - ts[idx - 1])
        b = (vals[idx + 1][c] - vals[idx][c]) / (ts[idx + 1] - ts[idx])
        if a * b <= 0: return 0.0
        return math.copysign(1, a + b) * min((abs(a) + abs(b)) / 2, 3 * min(abs(a), abs(b)))
    out = []
    for c in range(len(vals[0])):
        va, vb = vals[i][c], vals[i + 1][c]
        m0, m1 = tangent(i, c), tangent(i + 1, c)
        h00 = (1 + 2 * u) * (1 - u) ** 2; h10 = u * (1 - u) ** 2
        h01 = u * u * (3 - 2 * u); h11 = u * u * (u - 1)
        out.append(h00 * va + h10 * h * m0 + h01 * vb + h11 * h * m1)
    return out

def basis(P, L):
    fx, fy, fz = L[0] - P[0], L[1] - P[1], L[2] - P[2]
    n = math.sqrt(fx * fx + fy * fy + fz * fz); fx, fy, fz = fx / n, fy / n, fz / n
    rx, rz = -fz, fx
    n = math.hypot(rx, rz); rx, rz = rx / n, rz / n
    ux, uy, uz = -rz * fy, rz * fx - rx * fz, rx * fy
    return (fx, fy, fz), (rx, 0, rz), (ux, uy, uz)

def proj(P, B, x, y, z, VT, HT):
    f, r, u = B
    dx, dy, dz = x - P[0], y - P[1], z - P[2]
    zc = dx * f[0] + dy * f[1] + dz * f[2]
    if zc <= 0.1: return None
    xc = dx * r[0] + dz * r[2]
    yc = dx * u[0] + dy * u[1] + dz * u[2]
    return 360 + 360 * (xc / zc) / HT, 640 - 640 * (yc / zc) / VT

def main():
    args = sys.argv[2:]
    frames = [int(a) for a in args if "," not in a]
    trees = [tuple(map(float, a.split(","))) for a in args if "," in a]
    pos, look, fov = parse_shot(sys.argv[1])
    VT = math.tan(math.radians(fov / 2)); HT = VT * 720 / 1280
    for (x, z, s) in trees:
        h = 2.0 * s; w = 0.42 * h
        print(f"tree x={x} z={z} s={s} (h={h:.1f})")
        for f in frames:
            P = hermite(pos, f); L = hermite(look, f)
            B = basis(P, L)
            b = proj(P, B, x, 0, z, VT, HT); t = proj(P, B, x, h, z, VT, HT)
            if not b or not t:
                print(f"    {f}: behind camera"); continue
            r = proj(P, B, x + w / 2, 0, z, VT, HT)
            hw = abs(r[0] - b[0]) if r else 0
            x0, x1 = b[0] - hw, b[0] + hw
            y0, y1 = min(t[1], b[1]), max(t[1], b[1])
            print(f"    {f}: x{x0:5.0f}-{x1:5.0f} y{y0:5.0f}-{y1:5.0f}  cols {x0//40:.0f}-{x1//40:.0f} rows {y0//40:.0f}-{y1//40:.0f}")

if __name__ == "__main__":
    main()