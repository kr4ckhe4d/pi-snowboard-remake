#!/usr/bin/env python3
"""Project candidate S15 decor trees through the shot's cameras (from src/shots/s15.js).

Usage: python3 scripts/cam-proj.py x,z,s [x,z,s ...]   (base on snow, height 2*s)
Per key frame prints the pixel box and the 40px cell range, so a placement can be checked
against the original fir map without rendering.
"""
import math, sys

POS = {488: (-0.29, 1.05, 33.85), 492: (-0.29, 0.75, 27.4), 498: (-0.29, 0.67, 26.34),
       501: (-0.29, 0.84, 27.08), 504: (-0.23, 0.84, 28.58), 507: (-0.19, 0.84, 28.55),
       510: (-0.29, 0.97, 28.3), 513: (-0.29, 0.91, 28.3), 516: (-0.06, 0.84, 29.18),
       522: (-0.29, 0.97, 27.27), 525: (-0.29, 1.11, 26.13)}
LOOK = {488: (3.24, 0.3, 23.6), 492: (1.61, 0.64, 23.6), 498: (-0.29, 0.38, 16.34),
        501: (-0.29, 0.48, 17.09), 504: (-0.23, 0.62, 18.58), 507: (-0.19, 0.77, 18.55),
        510: (-0.29, 0.9, 18.3), 513: (-0.29, 0.98, 18.3), 516: (-0.06, 0.84, 19.18),
        522: (-0.29, 0.14, 17.31), 525: (-0.29, -0.01, 16.19)}
FR = [488, 492, 498, 501, 504, 507, 510, 513, 516, 522, 525]
VT = math.tan(math.radians(20))
HT = VT * 720 / 1280

def basis(f):
    P, L = POS[f], LOOK[f]
    fx, fy, fz = L[0] - P[0], L[1] - P[1], L[2] - P[2]
    n = math.sqrt(fx * fx + fy * fy + fz * fz); fx, fy, fz = fx / n, fy / n, fz / n
    rx, rz = -fz, fx                      # right = normalize(cross(f, up)), up=(0,1,0)
    n = math.hypot(rx, rz); rx, rz = rx / n, rz / n
    ux, uy, uz = ry0(fy, fz) , 0, 0       # placeholder, fixed below
    # u = cross(r, f) = (ry*fz - rz*fy, rz*fx - rx*fz, rx*fy - ry*fx), r=(rx,0,rz)
    ux, uy, uz = 0 * fz - rz * fy, rz * fx - rx * fz, rx * fy - 0 * fx
    return P, (fx, fy, fz), (rx, rz), (ux, uy, uz)

def ry0(a, b): return 0

def proj(f, x, y, z):
    P, (fx, fy, fz), (rx, rz), (ux, uy, uz) = basis(f)
    dx, dy, dz = x - P[0], y - P[1], z - P[2]
    zc = dx * fx + dy * fy + dz * fz
    if zc <= 0.1: return None
    xc = dx * rx + dz * rz
    yc = dx * ux + dy * uy + dz * uz
    return 360 + 360 * (xc / zc) / HT, 640 - 640 * (yc / zc) / VT

def main():
    trees = [tuple(map(float, a.split(","))) for a in sys.argv[1:]] or [(6, 14, 2.9)]
    for (x, z, s) in trees:
        h = 2.0 * s; w = 0.42 * h
        print(f"tree x={x} z={z} s={s} (h={h:.1f})")
        for f in FR:
            b, t = proj(f, x, 0, z), proj(f, x, h, z)
            if not b or not t:
                print(f"    {f}: behind camera"); continue
            r = proj(f, x + w / 2, 0, z)
            hw = abs(r[0] - b[0]) if r else 0
            x0, x1 = b[0] - hw, b[0] + hw
            y0, y1 = min(t[1], b[1]), max(t[1], b[1])
            print(f"    {f}: x{x0:4.0f}-{x1:4.0f} y{y0:4.0f}-{y1:4.0f}  cols {x0//40:.0f}-{x1//40:.0f} rows {y0//40:.0f}-{y1//40:.0f}")

if __name__ == "__main__":
    main()