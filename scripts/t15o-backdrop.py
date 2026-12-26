#!/usr/bin/env python3
"""Offline replica of the check `backdrop` gate (tools/film.mjs window.calm + rule).

The gate, per key frame with `calm` points, compares the median colour of a 48 px box
centred on each calm point between the original frame and the remake still, in Lab; a point
misses when the distance exceeds 10. The whole film must keep at least 80% of its calm points
within 10 (currently 70 of 359 miss, limit 71 - very tight).

Only the remake side changes when we edit decor, so this renders nothing itself: it reads the
remake still (shots/still/NNNN.jpg, from `node tools/film.mjs still fNNN`) and the original
(reference/frames/NNN.jpg) and reports the per-shot miss count. Use it to keep a decor swap from
flipping a calm point before committing to a full check.

Usage:
  python3 scripts/t15o-backdrop.py S03            # every calm frame of S03
  python3 scripts/t15o-backdrop.py S03 51 60 77   # named frames
  python3 scripts/t15o-backdrop.py all            # every shot, table
"""
import json, sys, os
from PIL import Image
import numpy as np

SHOTS = [("S01",0,31),("S02",32,49),("S03",50,77),("S04",78,119),("S05",120,134),
         ("S06",135,169),("S07",170,211),("S08",212,239),("S09",240,272),("S10",273,360),
         ("S11",361,392),("S12",393,454),("S13",455,463),("S14",464,487),("S15",488,525),
         ("S16",526,554),("S17",555,674)]
KEYS = json.load(open("reference/keys.json"))["keys"]
LIMIT = 10.0


def shot_of(f):
    for s, a, b in SHOTS:
        if a <= f <= b:
            return s
    return "?"


def lab(rgb):
    r, g, b = [v / 255.0 for v in rgb]
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    R, G, B = f(r), f(g), f(b)
    h = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047)
    y = h(0.2126 * R + 0.7152 * G + 0.0722 * B)
    z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883)
    return np.array([116 * y - 16, 500 * (x - y), 200 * (y - z)])


def mid(im, x, y):
    """The gate's mid(): 48 px box centred (x,y) -> 16x16, per-channel median."""
    k = im.width / 720.0
    box = im.crop((int(round((x - 24) * k)), int(round((y - 24) * k)),
                   int(round((x + 24) * k)), int(round((y + 24) * k)))).resize((16, 16), Image.LANCZOS)
    a = np.asarray(box).reshape(-1, 3)
    return [int(np.median(a[:, j])) for j in range(3)]


def frame_points(f):
    A = Image.open(f"reference/frames/{f:03d}.jpg").convert("RGB")
    B = Image.open(f"shots/still/{f:04d}.jpg").convert("RGB")
    out = []
    for name, x, y in KEYS[str(f)]["calm"]:
        o, m = mid(A, x, y), mid(B, x, y)
        d = float(np.linalg.norm(lab(o) - lab(m)))
        out.append((name, x, y, o, m, d))
    return out


def shot_frames(s):
    lo = hi = None
    for ss, a, b in SHOTS:
        if ss == s:
            lo, hi = a, b
    return sorted(int(f) for f in KEYS if KEYS[f].get("calm") and lo <= int(f) <= hi)


def main():
    mode = sys.argv[1]
    if mode == "all":
        tot = miss = 0
        for s, _, _ in SHOTS:
            fs = shot_frames(s)
            sm = sn = 0
            for f in fs:
                for _, _, _, _, _, d in frame_points(f):
                    sn += 1
                    if d > LIMIT:
                        sm += 1
            tot += sn
            miss += sm
            flag = ""
            print(f"{s:4s} {sn:3d} pts  {sm:2d} miss")
        print(f"\ntotal {miss} of {tot} miss (limit 71, PASS at 70)")
        return
    frames = [int(x) for x in sys.argv[2:]] if len(sys.argv) > 2 else shot_frames(mode)
    sm = sn = 0
    for f in frames:
        if not os.path.exists(f"shots/still/{f:04d}.jpg"):
            print(f"f{f}: no still")
            continue
        pts = frame_points(f)
        fm = sum(1 for p in pts if p[5] > LIMIT)
        sn += len(pts)
        sm += fm
        worst = max(pts, key=lambda p: p[5])
        print(f"f{f} ({shot_of(f)}): {fm}/{len(pts)} miss, worst {worst[0]} at x{worst[1]} y{worst[2]} "
              f"d={worst[5]:.1f} mine={tuple(worst[4])} orig={tuple(worst[3])}")
    print(f"\n{mode}: {sm} of {sn} miss (d > {LIMIT})")


if __name__ == "__main__":
    main()