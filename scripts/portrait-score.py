#!/usr/bin/env python3
"""Replica of the portrait gate's alike() metric (tools/film.mjs) for offline variant scoring.

usage: portrait-score.py ORIG.jpg ORGBOX REMAKE.jpg REMBOX   (boxes: x0,y0,x1,y1 in 720x1280 px)
prints the cell-by-cell distance d like the gate's `portrait` line.
"""
import sys, math
from PIL import Image
import numpy as np

HEAD = [0, 36, 8, 33, 12, 20, 16, 10, 26, 9, 40, 1, 60, 1, 74, 9, 84, 10, 88, 20, 92, 33, 100, 36, 100, 62, 92, 62, 88, 75, 78, 90, 60, 100, 42, 100, 22, 90, 12, 75, 8, 62, 0, 62]
N, R = 24, 2

def lab(r, g, b):
    def f(v):
        v = v / 255
        return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    R_, G_, B_ = f(r), f(g), f(b)
    h = lambda t: math.cbrt(t) if t > .008856 else 7.787 * t + 16 / 116
    x = h((.4124 * R_ + .3576 * G_ + .1805 * B_) / .95047)
    y = h(.2126 * R_ + .7152 * G_ + .0722 * B_)
    z = h((.0193 * R_ + .1192 * G_ + .9505 * B_) / 1.08883)
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)]

def hit(x, y):
    t = False
    j = len(HEAD) - 2
    i = 0
    while i < len(HEAD):
        if (HEAD[i + 1] > y) != (HEAD[j + 1] > y) and x < (HEAD[j] - HEAD[i]) * (y - HEAD[i + 1]) / (HEAD[j + 1] - HEAD[i + 1]) + HEAD[i]:
            t = not t
        j = i
        i += 2
    return t

def cells(path, box):
    im = Image.open(path).convert("RGB")
    q = N * 8
    c = im.crop(box).resize((q, q), Image.LANCZOS)
    a = np.asarray(c, dtype=np.float64)
    blk = a.reshape(N, 8, N, 8, 3).mean(axis=(1, 3))  # j,i,rgb
    out = []
    for j in range(N):
        for i in range(N):
            s = blk[j, i]
            out.append((lab(s[0], s[1], s[2]), s))
    return out

def score(o_path, o_box, r_path, r_box):
    A, B = cells(o_path, o_box), cells(r_path, r_box)
    dist = lambda p, q: math.hypot(p[0][0] - q[0][0], p[0][1] - q[0][1], p[0][2] - q[0][2])
    def near(P, Q, k):
        best = 1e9
        x, y = k % N, k // N
        for j in range(max(0, y - R), min(N - 1, y + R) + 1):
            for i in range(max(0, x - R), min(N - 1, x + R) + 1):
                if (i - x) ** 2 + (j - y) ** 2 <= R * R + 1:
                    best = min(best, dist(P[k], Q[j * N + i]))
        return best
    t = n = 0
    for k in range(N * N):
        x, y = (k % N + .5) * 100 / N, (k // N + .5) * 100 / N
        if hit(x, y):
            t += (near(A, B, k) + near(B, A, k)) / 2
            n += 1
    return t / n

if __name__ == "__main__":
    a = sys.argv[1:]
    print(f"{score(a[0], tuple(map(float, a[1:5])), a[5], tuple(map(float, a[6:10]))):.2f}")