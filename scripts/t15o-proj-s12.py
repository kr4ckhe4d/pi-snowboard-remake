#!/usr/bin/env python3
"""Attribute each S12 fir-map `more` (extra) cell to the decor trees covering it.

For each forest frame: recompute the remake fir map from the still (as forest-loop.py does),
derive the `more` set (mine fir, original has none within +-1 cell), project every decor tree
cone through the solved camera, and print which trees cover which extra cells. Trees that
cover many extra cells across frames are the decor entries to move/remove for the forest gate.

Usage: python3 scripts/t15o-proj-s12.py [frame ...]
"""
import json, math, sys
import numpy as np
from PIL import Image

DATA = json.load(open("out/t15o-s12-data.json"))
CHECK = json.load(open("out/check.json"))
KEYS = json.load(open("reference/keys.json"))
FOV = math.radians(DATA["fov"])
FRAMES = [int(a) for a in sys.argv[1:]] or [393, 399, 405, 414, 426, 435, 444, 450, 454]


def lab(r, g, b):
    def f(v):
        v /= 255.0
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    R, G, B = f(r), f(g), f(b)
    h = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047)
    y = h(0.2126 * R + 0.7152 * G + 0.0722 * B)
    z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883)
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)]


def fir_map(path, skip):
    im = Image.open(path).convert("RGB")
    px = im.resize((360, 640), Image.BOX).load()
    out = []
    C = 20
    for r in range(32):
        row = []
        for c in range(18):
            n = cov = 0
            for y in range(r * C, r * C + C):
                for x in range(c * C, c * C + C):
                    if any(b[0] - 8 <= x * 2 <= b[2] + 8 and b[1] - 8 <= y * 2 <= b[3] + 8 for b in skip):
                        cov += 1
                    q = lab(*px[x, y])
                    if (q[0] < 46 and abs(q[1]) < 16) or (q[0] < 60 and q[1] < -5 and q[2] > -4):
                        n += 1
            row.append(-1.0 if cov > 0.3 * C * C else n / (C * C))
        out.append(row)
    return [[v >= 0.12 if v >= 0 else False for v in row] for row in out]


def skip_of(f):
    k = KEYS["keys"].get(str(f), {})
    bs = list(k.get("boxes", {}).values()) + list(k.get("covered", {}).values())
    return [b for b in bs if b]


def near(M, y, x):
    return any(0 <= y + j < len(M) and 0 <= x + i < len(M[0]) and M[y + j][x + i]
               for j in (-1, 0, 1) for i in (-1, 0, 1))


def view_matrix(eye, target):
    f = np.array(target) - np.array(eye)
    f /= np.linalg.norm(f)
    up = np.array([0, 1, 0.0])
    s = np.cross(f, up); s /= np.linalg.norm(s)
    u = np.cross(s, f)
    return np.array([s, u, -f])


def project_cells(P, R, eye):
    d = P - np.array(eye)
    cam = d @ R.T
    z = -cam[:, 2]
    ok = z > 0.1
    halfH = math.tan(FOV / 2)
    halfW = halfH * (720 / 1280)
    x_ndc = (cam[:, 0] / np.where(ok, z, 1)) / halfW
    y_ndc = (cam[:, 1] / np.where(ok, z, 1)) / halfH
    px = (x_ndc + 1) / 2 * 720
    py = (1 - y_ndc) / 2 * 1280
    fx, fy = px * 0.5, py * 0.5
    col = (fx // 20).astype(int)
    row = (fy // 20).astype(int)
    inside = ok & (fx >= 0) & (fx < 360) & (fy >= 0) & (fy < 640)
    return set(zip(row[inside].tolist(), col[inside].tolist()))


def tree_points(t):
    x, z = t["p"]
    s, dy = t["s"], t["y"]
    pts = []
    for yi in np.linspace(0, 1, 16):
        yw = 2.0 * yi * s + dy
        r = (0.47 * (1 - yi) ** 0.82 + 0.012) * s
        for th in np.linspace(0, 2 * math.pi, 16, endpoint=False):
            pts.append([x + r * math.cos(th), yw, z + r * math.sin(th)])
    pts.append([x, dy + 2 * s, z])
    return np.array(pts)


def main():
    agg = {}
    for f in FRAMES:
        O = [[c == "#" for c in r] for r in CHECK["forest"][str(f)]["original"]]
        B = fir_map(f"shots/still/{f:04d}.jpg", skip_of(f))
        more = {(y, x) for y in range(32) for x in range(18) if B[y][x] and not near(O, y, x)}
        eye = DATA["cams"][str(f)]["pos"]
        R = view_matrix(eye, DATA["cams"][str(f)]["look"])
        for i, t in enumerate(DATA["decor"]):
            if t["t"] != "tree":
                continue
            cells = project_cells(tree_points(t), R, eye)
            a = agg.setdefault(i, {"more": 0, "fir": 0, "per": {}})
            fm = len(cells & more)
            ff = sum(1 for c in cells if B[c[0]][c[1]])
            a["more"] += fm
            a["fir"] += ff
            a["per"][f] = (fm, ff)
    print("tree  p  s  y  look | total_more total_fir match_ratio  (per-frame more/fir)")
    rows = []
    for i, a in agg.items():
        t = DATA["decor"][i]
        ratio = a["more"] / max(1, a["fir"])
        rows.append((a["more"], i, t, a, ratio))
    for more_n, i, t, a, ratio in sorted(rows, reverse=True):
        if more_n == 0:
            continue
        per = " ".join(f"{f}:{v[0]}/{v[1]}" for f, v in sorted(a["per"].items()) if v[0] or v[1])
        print(f"[{i:2d}] p={t['p']} s={t['s']} y={t['y']} look={t['look']} | more={a['more']:4d} fir={a['fir']:4d} ratio={ratio:.2f}  {per}")


if __name__ == "__main__":
    main()