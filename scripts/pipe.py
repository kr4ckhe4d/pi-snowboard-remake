#!/usr/bin/env python3
"""pipe.py: the film post pass, forward and backward (T05 calibration).

Forward:  scene hex (sRGB 0-255, what three.js Color parses) -> rendered sRGB 0-255.
Inverse:  target rendered sRGB -> the scene hex that renders as it (ignores bloom, as the
          handoff calibration did).

Chain (src/film.js COMP_FRAG): c *= 1.1; aces; (c-0.5)*1.02+0.5; sat 1.05 around luma; sRGB.
aces(x) = x*(2.51x+0.03)/(x*(2.43x+0.59)+0.14), per channel.
three.js Color parses hex as sRGB and stores linear-srgb, so the scene hex is sRGB-encoded.

usage: pipe.py fwd RRGGBB [RRGGBB...]      scene hex -> rendered
       pipe.py inv RRGGBB [RRGGBB...]      rendered target -> scene hex
"""
import sys

def s2l(c):  # srgb 0..1 -> linear
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def l2s(c):  # linear 0..1 -> srgb 0..1
    return c * 12.92 if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055

LUM = (0.2126, 0.7152, 0.0722)

def aces(x):
    return min(max((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0), 1.0)

def iaces(y):  # invert aces per channel; y in 0..1 -> x
    a, b, c = 2.43 * y - 2.51, 0.59 * y - 0.03, 0.14 * y
    if abs(a) < 1e-9:
        return -c / b if abs(b) > 1e-9 else 0.0
    disc = b * b - 4 * a * c
    if disc < 0:
        disc = 0.0
    r1 = (-b + disc ** 0.5) / (2 * a)
    r2 = (-b - disc ** 0.5) / (2 * a)
    cand = [r for r in (r1, r2) if -1e-6 <= r <= 1.0 + 1e-6]
    if cand:
        return min(cand, key=lambda r: abs(aces(r) - y))
    return 0.0 if (r1 + r2) < 0 else 1.0

def fwd(hexstr):
    hexstr = hexstr.lstrip("#")
    v = [int(hexstr[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [s2l(x) for x in v]
    c = [x * 1.1 for x in c]
    c = [aces(x) for x in c]
    c = [(x - 0.5) * 1.02 + 0.5 for x in c]
    l = sum(c[i] * LUM[i] for i in range(3))
    c = [l + (c[i] - l) * 1.05 for i in range(3)]
    c = [min(max(l2s(min(max(x, 0.0), 1.0)), 0.0), 1.0) for x in c]
    return tuple(round(x * 255) for x in c)

def inv(rgb):
    # rgb: rendered 0..255 (sRGB-encoded) -> scene hex
    c = [s2l(x / 255) for x in rgb]
    l = sum(c[i] * LUM[i] for i in range(3))
    c = [l + (c[i] - l) / 1.05 for i in range(3)]
    c = [(x - 0.5) / 1.02 + 0.5 for x in c]
    c = [iaces(x) / 1.1 for x in c]
    return tuple(max(0, min(255, round(l2s(min(max(x, 0.0), 1.0)) * 255))) for x in c)

if __name__ == "__main__":
    mode = sys.argv[1]
    for h in sys.argv[2:]:
        if mode == "fwd":
            r = fwd(h)
            print(h, "->", "#%02x%02x%02x" % r, r)
        else:
            rgb = (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
            r = inv(rgb)
            print(h, "->", "#%02x%02x%02x" % r, r, "roundtrip", "#%02x%02x%02x" % fwd("#%02x%02x%02x" % r))