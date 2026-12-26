#!/usr/bin/env python3
"""Offline replica of tools/film.mjs window.alike for one thing.

d = mean over OUTLINE-masked cells of the symmetric nearest-neighbour (R=2) Lab distance
between the original picture (cut at the KEYS box) and the remake picture (cut at the
REMAKE box); per-frame d; the thing's score = MEDIAN over its gated frames; worst =
the two worst 25%-of-box quadrants of the MEDIAN frame.

usage: python3 scripts/alike-replica.py stocking 198 192 212 222 231 239 240
  stills are read from shots/still/NNNN.jpg (4 digits); remake boxes from out/check.json;
  original boxes from reference/keys.json; original pictures from reference/frames/NNN.jpg.
"""
import json, sys, math
import numpy as np
from PIL import Image

ROOT = "/home/nipuna/code/pi-snowboard-remake"
OUTLINE = {
    "gift": [2, 28, 20, 20, 25, 3, 45, 3, 52, 12, 60, 3, 78, 3, 80, 18, 98, 28, 98, 100, 3, 100],
    "snowman": [47, 1, 65, 1, 79, 15, 79, 30, 76, 45, 83, 50, 81, 62, 88, 75, 86, 92, 76, 100, 28, 100, 17, 92, 15, 75, 22, 62, 22, 50, 27, 45, 26, 28, 30, 15],
    "bauble": [37, 11, 66, 11, 66, 24, 85, 33, 97, 48, 100, 61, 97, 75, 85, 90, 66, 98, 50, 100, 34, 98, 15, 90, 3, 75, 0, 61, 3, 48, 15, 33, 37, 24],
    "stocking": [15, 0, 100, 0, 100, 33, 82, 33, 82, 90, 75, 100, 8, 100, 0, 85, 0, 70, 12, 58, 33, 56, 33, 33, 15, 33],
    "bell": [33, 5, 78, 2, 88, 20, 88, 45, 84, 53, 100, 53, 95, 68, 88, 75, 100, 95, 100, 100, 10, 100, 10, 92, 22, 75, 9, 68, 9, 55, 25, 53, 27, 48, 27, 18],
    "wreath": [0, 0, 100, 0, 100, 100, 0, 100],
    "beanie": [33, 2, 67, 2, 67, 17, 88, 32, 97, 55, 97, 64, 100, 66, 100, 95, 90, 100, 10, 100, 0, 95, 0, 66, 7, 64, 8, 50, 15, 32, 33, 18],
    "house": [13, 2, 31, 2, 31, 12, 50, 2, 98, 45, 98, 50, 91, 50, 91, 96, 62, 100, 38, 100, 5, 96, 5, 45, 0, 40, 13, 27],
}
ALIKE = {"gift": 7.5, "snowman": 10.5, "bauble": 12, "stocking": 8, "bell": 10.5, "wreath": 10, "beanie": 6.5, "house": 9.5}
N, R = 24, 2


def lab(r, g, b):
    def f(v):
        v /= 255
        return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    R_, G_, B_ = f(r), f(g), f(b)
    h = lambda t: math.cbrt(t) if t > .008856 else 7.787 * t + 16 / 116
    x = h((.4124 * R_ + .3576 * G_ + .1805 * B_) / .95047)
    y = h(.2126 * R_ + .7152 * G_ + .0722 * B_)
    z = h((.0193 * R_ + .1192 * G_ + .9505 * B_) / 1.08883)
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)]


def inside(poly, x, y):
    t = False
    j = len(poly) - 2
    i = 0
    while i < len(poly):
        if (poly[i + 1] > y) != (poly[j + 1] > y) and x < (poly[j] - poly[i]) * (y - poly[i + 1]) / (poly[j + 1] - poly[i + 1]) + poly[i]:
            t = not t
        j = i
        i += 2
    return t


def cells(img, box):
    x0, y0, x1, y1 = box
    im = img.crop((int(x0), int(y0), int(x1), int(y1))).resize((N * 8, N * 8), Image.BICUBIC)
    a = np.asarray(im).astype(float)
    out = []
    for j in range(N):
        for i in range(N):
            blk = a[j * 8:j * 8 + 8, i * 8:i * 8 + 8]
            c = blk.reshape(-1, 3).mean(0)
            out.append((c, lab(*c)))
    return out


def alike(orig_img, obox, mine_img, mbox, poly):
    mask = [inside(poly, (k % N + .5) * 100 / N, ((k // N) + .5) * 100 / N) for k in range(N * N)]
    A = cells(orig_img, obox)
    B = cells(mine_img, mbox)
    dist = lambda p, q: math.hypot(p[1][0] - q[1][0], p[1][1] - q[1][1], p[1][2] - q[1][2])
    def near(P, Q, k):
        x, y = k % N, k // N
        best = 1e9
        for j in range(max(0, y - R), min(N - 1, y + R) + 1):
            for i in range(max(0, x - R), min(N - 1, x + R) + 1):
                if (i - x) ** 2 + (j - y) ** 2 <= R * R + 1:
                    best = min(best, dist(P[k], Q[j * N + i]))
        return best
    part = [{"t": 0.0, "n": 0, "a": [0, 0, 0], "b": [0, 0, 0]} for _ in range(16)]
    t = n = 0.0
    for k in range(N * N):
        if not mask[k]:
            continue
        e = (near(A, B, k) + near(B, A, k)) / 2
        q = part[(k // N // 6) * 4 + (k % N // 6)]
        t += e
        n += 1
        q["t"] += e
        q["n"] += 1
        for i in range(3):
            q["a"][i] += A[k][0][i]
            q["b"][i] += B[k][0][i]
    hexs = lambda a, n: "#" + "".join(f"{round(v / n):02x}" for v in a)
    worst = sorted(({"x": i % 4 * 25, "y": (i // 4) * 25, "d": q["t"] / q["n"] if q["n"] > 8 else 0,
                     "a": hexs(q["a"], q["n"]) if q["n"] else "", "b": hexs(q["b"], q["n"]) if q["n"] else ""}
                    for i, q in enumerate(part)), key=lambda w: -w["d"])[:2]
    return t / n, worst


def main():
    thing = sys.argv[1]
    frames = [int(x) for x in sys.argv[2:]] or [192, 198, 212, 222, 231, 239, 240]
    chk = json.load(open(f"{ROOT}/out/check.json"))
    keys = json.load(open(f"{ROOT}/reference/keys.json"))
    boxes = {f["f"]: f["boxes"].get(thing) for f in chk["frames"]}
    ds = []
    for f in frames:
        ob = keys["keys"][str(f)]["boxes"].get(thing)
        mb = boxes.get(f)
        if not ob or not mb:
            print(f"f{f}: missing box")
            continue
        orig = Image.open(f"{ROOT}/reference/frames/{f:03d}.jpg")
        mine = Image.open(f"{ROOT}/shots/still/{f:04d}.jpg")
        d, worst = alike(orig, ob, mine, mb, OUTLINE[thing])
        ds.append((f, d))
        w = "; ".join(f"x {q['x']}-{q['x']+25}% y {q['y']}-{q['y']+25}% {q['b']} orig {q['a']} d{q['d']:.1f}" for q in worst)
        print(f"f{f}: d={d:.2f}  worst {w}")
    v = sorted(d for _, d in ds)
    print(f"median {v[len(v)//2]:.2f} (cap {ALIKE[thing]})  frames: " + " ".join(f"{f}:{d:.1f}" for f, d in ds))


if __name__ == "__main__":
    main()