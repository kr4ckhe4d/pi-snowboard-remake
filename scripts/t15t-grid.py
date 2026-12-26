#!/usr/bin/env python3
"""Dump the full 24x24 alike cell grid for one thing/frame (both crops side by side)."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from importlib import util
spec = util.spec_from_file_location("alike_mod", ROOT / "scripts/t15t-alike.py")
mod = util.module_from_spec(spec)
spec.loader.exec_module(mod)

import json
thing = sys.argv[1]
frames = [int(x) for x in sys.argv[2:]] or None
K = json.load(open(ROOT / "reference/keys.json"))
mine = json.load(open(ROOT / "out/t15t-boxes.json"))
alike_caps, outline = mod.js_consts()
poly = outline[thing]
keys = sorted(int(f) for f in K["keys"])
fs = frames or [f for f in keys if f <= 516 and mod.whole(K["keys"][str(f)]["boxes"].get(thing))
                and mod.whole((mine.get(str(f)) or {}).get(thing))]
for f in fs:
    ob = K["keys"][str(f)]["boxes"][thing]
    mb = mine[str(f)][thing]
    A, Al = mod.cells(ROOT / f"reference/frames/{f:03d}.jpg", ob)
    B, Bl = mod.cells(ROOT / f"shots/still/{f:04d}.jpg", mb)
    m = mod.mask(poly)
    print(f"=== {thing} f{f}  box orig {ob} mine {mb}")
    print("     " + "".join(f"{i%25:3d}" for i in range(24)) + "   (x cell)")
    for y in range(24):
        rowo, rowb, rowd = [], [], []
        for x in range(24):
            k = y * 24 + x
            if not m[k]:
                rowo.append("  ."); rowb.append("  ."); rowd.append(" .")
                continue
            d = (mod.near(Al, Bl, k) + mod.near(Bl, Al, k)) / 2
            def hx(a):
                return "%02x%02x%02x" % tuple(int(round(v)) for v in a)
            rowo.append(hx(A[k])); rowb.append(hx(B[k])); rowd.append(f"{d:4.0f}")
        print(f"y{y:02d}O " + " ".join(rowo))
        print(f"   M " + " ".join(rowb))
        print(f"   d " + " ".join(rowd))