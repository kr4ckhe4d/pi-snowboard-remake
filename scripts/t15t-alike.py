#!/usr/bin/env python3
"""Offline replica of the `alike` gate of tools/film.mjs (T15t).

Replicates window.alike + the per-thing median aggregation of the check:
  - each thing, every key frame f <= 516 where the original box AND my box
    are "whole" (inside the picture, >= 70 px each way),
  - both pictures cropped to their own box, drawn into a 192x192 canvas
    (imageSmoothingQuality "high" -> PIL LANCZOS as the closest match),
  - 24x24 cells of 8x8 px, Lab colours, outline mask (ray-cast point in
    polygon, cells inside the thing's silhouette only),
  - symmetric nearest-cell distance within R=2 cells, mean over masked cells,
  - 16 quadrants of 6x6 cells for the "worst" report (n > 8 to count).

Inputs (all produced by tools/film.mjs, nothing here reads reference/ into
the film - measurement only):
  reference/keys.json        the original boxes
  reference/frames/NNN.jpg   the original pictures
  shots/still/NNNN.jpg       my renderings at --samples 4 (check's sample count)
  out/t15t-boxes.json        my measured boxes (scripts/t15t-dumpboxes.mjs
                             generates the eval expression; one eval call)

Usage:
  python3 scripts/t15t-alike.py            # all eight things, median table
  python3 scripts/t15t-alike.py gift bell  # a few things, per-frame detail
  python3 scripts/t15t-alike.py --expect   # compare medians with the s196 gate
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
N, R = 24, 2


def js_consts():
    """ALIKE caps and OUTLINE polygons, parsed from tools/film.mjs (no drift)."""
    src = (ROOT / "tools/film.mjs").read_text()
    m = re.search(r"const ALIKE = (\{[^}]*\});", src)
    alike = {k: float(v) for k, v in re.findall(r"(\w+):\s*([\d.]+)", m.group(1))}
    m = re.search(r"const OUTLINE = (\{.*?\});\n", src, re.S)
    outline = json.loads(re.sub(r"(\w+):", r'"\1":', m.group(1)))
    return alike, outline


def lab(arr):
    """Exact port of window.lab, vectorised over an (..., 3) RGB array."""
    v = arr / 255.0
    f = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    h = lambda t: np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16 / 116)
    x = h((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047)
    y = h(0.2126 * r + 0.7152 * g + 0.0722 * b)
    z = h((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883)
    return np.stack([116 * y - 16, 500 * (x - y), 200 * (y - z)], axis=-1)


def mask(poly):
    """window.alike's hit(): ray-cast point in polygon at cell centres."""
    px = [(k % N + 0.5) * 100 / N for k in range(N * N)]
    py = [((k // N) + 0.5) * 100 / N for k in range(N * N)]
    out = []
    for x, y in zip(px, py):
        t = False
        j = len(poly) - 2
        for i in range(0, len(poly), 2):
            if (poly[i + 1] > y) != (poly[j + 1] > y) and \
               x < (poly[j] - poly[i]) * (y - poly[i + 1]) / (poly[j + 1] - poly[i + 1]) + poly[i]:
                t = not t
            j = i
        out.append(t)
    return out


def cells(path, box):
    """window.alike's cells(): box crop drawn into 192x192, 24x24 cell means."""
    im = Image.open(path).convert("RGB")
    q = N * 8
    c = im.crop(tuple(box)).resize((q, q), Image.LANCZOS)
    a = np.asarray(c, dtype=np.float64).reshape(N, 8, N, 8, 3).mean(axis=(1, 3)).reshape(N * N, 3)
    return a, lab(a)


def near(P, Q, k):
    """Nearest Lab distance to a cell within R (circle (dx^2+dy^2 <= R^2+1))."""
    x, y = k % N, k // N
    best = 1e9
    for j in range(max(0, y - R), min(N - 1, y + R) + 1):
        for i in range(max(0, x - R), min(N - 1, x + R) + 1):
            if (i - x) ** 2 + (j - y) ** 2 <= R * R + 1:
                d = np.linalg.norm(P[k] - Q[j * N + i])
                best = min(best, d)
    return best


def alike(orig_path, ob, mine_path, mb, poly):
    A, Al = cells(orig_path, ob)
    B, Bl = cells(mine_path, mb)
    m = mask(poly)
    t = n = 0.0
    part = [{"t": 0.0, "n": 0, "a": np.zeros(3), "b": np.zeros(3)} for _ in range(16)]
    for k in range(N * N):
        if not m[k]:
            continue
        e = (near(Al, Bl, k) + near(Bl, Al, k)) / 2
        qi = (k // N // 6) * 4 + (k % N // 6)
        q = part[qi]
        t += e
        n += 1
        q["t"] += e
        q["n"] += 1
        q["a"] += A[k]
        q["b"] += B[k]
    def hexc(a, cnt):
        return "#" + "".join(f"{round(v / cnt):02x}" for v in a)
    worst = []
    for i, q in enumerate(part):
        d = q["t"] / q["n"] if q["n"] > 8 else 0.0
        worst.append({"x": i % 4 * 25, "y": i // 4 * 25, "d": d,
                      "a": hexc(q["a"], q["n"]) if q["n"] else "", "b": hexc(q["b"], q["n"]) if q["n"] else ""})
    worst.sort(key=lambda w: -w["d"])
    return {"d": t / n, "worst": worst[:2]}


def whole(b):
    return b and b[0] > 2 and b[1] > 2 and b[2] < 718 and b[3] < 1278 and b[2] - b[0] >= 70 and b[3] - b[1] >= 70


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    expect = "--expect" in sys.argv
    alike_caps, outline = js_consts()
    things = args or list(alike_caps)
    K = json.load(open(ROOT / "reference/keys.json"))
    mine = json.load(open(ROOT / "out/t15t-boxes.json"))
    s196 = {"gift": 9.3, "snowman": 13.0, "bauble": 15.2, "stocking": 10.0,
            "bell": 13.4, "wreath": 13.1, "beanie": 8.3, "house": 12.9}
    keys = sorted(int(f) for f in K["keys"])
    for n in things:
        fs = [f for f in keys if f <= 516 and whole(K["keys"][str(f)]["boxes"].get(n))
              and whole((mine.get(str(f)) or {}).get(n))]
        rows = []
        for f in fs:
            ob = K["keys"][str(f)]["boxes"][n]
            mb = mine[str(f)][n]
            r = alike(ROOT / f"reference/frames/{f:03d}.jpg", ob,
                      ROOT / f"shots/still/{f:04d}.jpg", mb, outline[n])
            rows.append({"f": f, **r})
        if not rows:
            print(f"{n:9s} no whole frames")
            continue
        ds = sorted(r["d"] for r in rows)
        med = ds[len(ds) // 2]
        mrow = min(rows, key=lambda r: abs(r["d"] - med))
        cap = alike_caps[n]
        verdict = "PASS" if med <= cap else "fail"
        print(f"{n:9s} median {med:5.2f}  cap {cap:4.1f}  {verdict}   frames " +
              " ".join(f"{r['f']}:{r['d']:.1f}" for r in rows))
        for w in mrow["worst"]:
            if w["d"]:
                print(f"          at {mrow['f']} worst x{w['x']}-{w['x']+25}% y{w['y']}-{w['y']+25}% "
                      f"d {w['d']:.1f}  mine {w['b']}  original {w['a']}")
        if expect:
            print(f"          gate s196 median {s196[n]:.1f}  (delta {med - s196[n]:+.2f})")


if __name__ == "__main__":
    main()