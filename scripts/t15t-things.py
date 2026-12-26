#!/usr/bin/env python3
"""Offline replica of the `things` gate of tools/film.mjs (T15t).

Replicates window.MIX / mixAdd / mixSay (tools/film.mjs lines ~215-219):
  - per thing, every key frame f <= 516 outside S16/S17 where both the original
    box (reference/keys.json) and my measured box (out/t15t-boxes.json) pass the
    cut (min 40 px wide, 30 px high),
  - each box cropped, inner 80% drawn into a 20x20 canvas (BOX ~ the gate's
    canvas imageSmoothingQuality "high"; calibrated against the s198 check's
    house lines within 1-2 points), Lab colours, L halved,
  - groups(): the gate's 5-centroid k-means (init: pixel nearest the component
    median, then 97th-percentile farthest; 15 Lloyd rounds), clusters >= 12%,
  - lack: original cluster with my share < 0.5 * its share;
    extra: my cluster with original share (within tol=13 Lab of my centre)
    < 0.4 * my share.

Usage: python3 scripts/t15t-things.py [thing ...]   (default: all eight)
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
TOL = 13.0


def lab(arr):
    v = np.asarray(arr, dtype=np.float64) / 255.0
    f = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    h = lambda t: np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16 / 116)
    x = h((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047)
    y = h(0.2126 * r + 0.7152 * g + 0.0722 * b)
    z = h((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883)
    return np.stack([116 * y - 16, 500 * (x - y), 200 * (y - z)], axis=-1)


def px(path, box):
    """mixAdd's px(): cut box, inner 80% -> 20x20, -> [[L/2,a,b,r,g,b], ...]."""
    im = Image.open(path).convert("RGB")
    k = im.width / 720.0
    x0, y0, x1, y1 = max(0, box[0]), max(0, box[1]), min(720, box[2]), min(1280, box[3])
    w, h = x1 - x0, y1 - y0
    src = im.crop((round((x0 + .1 * w) * k), round((y0 + .1 * h) * k),
                   round((x0 + .9 * w) * k), round((y0 + .9 * h) * k))).resize((20, 20), Image.BOX)
    d = np.asarray(src, dtype=np.float64).reshape(-1, 3)
    L = lab(d)
    return np.concatenate([L[:, :1] / 2, L[:, 1:], d], axis=1)


def groups(A):
    """The gate's groups(): 5 centroids, 15 Lloyd rounds, keep >= 12%, by size."""
    med = np.median(A[:, :3], axis=0)
    d0 = np.linalg.norm(A[:, :3] - med, axis=1)
    c = [A[int(np.argmin(d0))].copy()]
    while len(c) < 5:
        dd = np.linalg.norm(A[:, :3][:, None, :] - np.array(c)[:, :3][None], axis=2).min(axis=1)
        order = np.argsort(dd)
        c.append(A[order[int(0.97 * len(order))]].copy())
    c = np.array(c)
    for _ in range(15):
        dd = np.linalg.norm(A[:, :3][:, None, :] - c[:, :3][None], axis=2)
        j = np.argmin(dd, axis=1)
        c = np.array([A[j == i].mean(axis=0) if (j == i).any() else c[i] for i in range(5)])
    dd = np.linalg.norm(A[:, :3][:, None, :] - c[:, :3][None], axis=2)
    j = np.argmin(dd, axis=1)
    out = []
    for i in range(5):
        l = A[j == i]
        if len(l) >= 0.12 * len(A):
            out.append((l, c[i]))
    out.sort(key=lambda t: -len(t[0]))
    return out


def hexof(l):
    m = np.median(l[:, 3:6], axis=0).astype(int)
    return "#%02x%02x%02x" % tuple(m)


def share(l, c):
    return round(100 * np.mean(np.linalg.norm(l[:, :3] - np.asarray(c)[:3], axis=1) < TOL))


def main():
    names = sys.argv[1:] or ["gift", "snowman", "bauble", "stocking", "bell", "wreath", "beanie", "house"]
    K = json.load(open(ROOT / "reference/keys.json"))
    mine = json.load(open(ROOT / "out/t15t-boxes.json"))
    total = 0
    for n in names:
        O, R = [], []
        frames = [f for f, k in K["keys"].items() if k.get("boxes", {}).get(n)]
        for f in frames:
            shot = next((s["id"] for s in K["shots"] if s["from"] <= int(f) <= s["to"]), "")
            if shot in ("S16", "S17"):
                continue
            ob, mb = K["keys"][f]["boxes"][n], (mine.get(f) or {}).get(n)
            if not mb:
                continue
            if min(ob[2] - ob[0], mb[2] - mb[0]) < 40 or min(ob[3] - ob[1], mb[3] - mb[1]) < 30:
                continue
            O.append(px(ROOT / "reference/frames" / f"{int(f):03d}.jpg", ob))
            R.append(px(ROOT / "shots/still" / f"{int(f):04d}.jpg", mb))
        if not O:
            print(f"{n}: no frames")
            continue
        O = np.concatenate(O)
        R = np.concatenate(R)
        go, gr = groups(O), groups(R)
        lack = [(hexof(l), share(O, c), share(R, c)) for l, c in go if share(R, c) < .5 * share(O, c)]
        extra = [(hexof(l), share(O, c), share(R, c)) for l, c in gr if share(O, c) < .4 * share(R, c)]
        lines = len(lack) + len(extra)
        total += lines
        print(f"{n}: {lines} lines  (O {len(O)} px, R {len(R)} px)")
        print("  orig clusters:", ", ".join(f"{hexof(l)} {share(O, c)}%" for l, c in go))
        print("  mine clusters:", ", ".join(f"{hexof(l)} {share(R, c)}%" for l, c in gr))
        for hx, o, r in lack:
            print(f"  LACK {hx}: mine {r}% instead of {o}%")
        for hx, o, r in extra:
            print(f"  EXTRA {hx}: mine {r}%, original only {o}%")
    print(f"total wrong-colour lines: {total} (cap 12)")


if __name__ == "__main__":
    main()