#!/usr/bin/env python3
"""Compact per-frame skyline delta for a shot (mine - orig, px in 1280 space).

Usage: python3 scripts/t15o-delta.py S01 [S03 ...]
Prints, per sky key frame: mean err, then 45 deltas as a compact string
('+5' = my sky ends 5px lower than the original => my trees are SHORTER there;
 '-5' = my trees reach HIGHER than the original; '.' = not measured).
Also prints the original line once per shot for reference.
"""
import json, sys
sys.path.insert(0, "scripts")
from importlib import import_module
sk = import_module("t15o-skyline")

KEYS = json.load(open("reference/keys.json"))

def shot_frames(s):
    return sorted(int(f) for f, k in KEYS["keys"].items() if k.get("sky") and sk.shot_of(int(f)) == s)

for s in sys.argv[1:]:
    print(f"=== {s}")
    for f in shot_frames(s):
        a = KEYS["keys"][str(f)]["sky"]
        b = sk.frame_line(f, "m")
        e = sk.err(a, b)
        row = "".join("." if a[i] < 0 else f"{b[i]-a[i]:+4d}" for i in range(45))
        print(f"f{f:3d} {e:5.1f}%  {row}")
        print("      orig: " + " ".join(f"{v:4d}" if v >= 0 else "   ." for v in a))
        print("      mine: " + " ".join(f"{v:4d}" for v in b))