#!/usr/bin/env python3
"""Measure the spruce band of compare-sheet halves or full stills.

top    = first row where non-sky pixels cover >8% of the width (tree silhouette top,
         snow clumps included, since they are not sky)
bot    = last row with tree-ish pixels (green / dark / red) >2% (tree base at the snow)

usage: measure-skyline.py IMG "x0,x1,y0,y1,LABEL" ["x0,x1,y0,y1,LABEL" ...]
"""
import sys
from PIL import Image
import numpy as np


def band(cell):
    a = np.asarray(cell.convert("RGB")).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    sky = (b - r > 20) & (b > 150)
    nonsky = ~sky
    green = (g > r + 12) & (g > b + 8) & (g > 60)
    dark = (np.maximum(np.maximum(r, g), b) < 110)
    red = (r > g + 30) & (r > b + 30)
    treeish = green | dark | red
    H, W = nonsky.shape
    nfrac = nonsky.mean(axis=1)
    tfrac = treeish.mean(axis=1)
    rows_n = [i for i in range(H) if nfrac[i] > 0.08]
    rows_t = [i for i in range(H) if tfrac[i] > 0.02]
    if not rows_n or not rows_t:
        return None
    return rows_n[0] / H, rows_t[-1] / H


def main():
    img = Image.open(sys.argv[1]).convert("RGB")
    for spec in sys.argv[2:]:
        x0, x1, y0, y1, label = spec.split(",")
        res = band(img.crop((int(x0), int(y0), int(x1), int(y1))))
        if res is None:
            print(f"{label}: none")
            continue
        t, b = res
        print(f"{label}: top {t:.3f} bot {b:.3f} h {b - t:.3f}")


main()