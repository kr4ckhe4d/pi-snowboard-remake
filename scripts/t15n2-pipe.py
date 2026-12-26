#!/usr/bin/env python3
# T15n2 sky calibration: the render pipeline as a transfer function on the sky shader's linear
# output, so we can invert it and solve for the per-shot mod.sky top/hor that land the rendered
# sky on the original's calm-point colours. Pipeline (src/film.js COMP_FRAG, sky has no bloom):
#   typed sRGB hex -> [three colour mgmt: sRGB->linear] -> col (shader, linear)
#   compose: c*=1.1 ; aces ; (c-0.5)*1.02+0.5 ; sat 1.05 ; sRGB encode
import math

def _s2l(v):
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4

def _l2s(v):
    return v * 12.92 if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055

def hex2lin(h):
    h = h.lstrip("#")
    return tuple(_s2l(int(h[i:i + 2], 16) / 255.0) for i in (0, 2, 4))

def lin2hex(c):
    return "#" + "".join(f"{max(0,min(255,round(_l2s(max(0.0,min(1.0,v)))*255))):02x}" for v in c)

def _aces(x):
    return max(0.0, min(1.0, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)))

def pipeline(lin):
    """linear shader colour -> rendered sRGB 0..255 triple (no bloom; sky is dark)."""
    c = [v * 1.1 for v in lin]                 # exposure 1.1
    c = [_aces(v) for v in c]
    c = [(v - 0.5) * 1.02 + 0.5 for v in c]    # contrast 1.02
    l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    c = [l + (v - l) * 1.05 for v in c]        # saturation 1.05
    return tuple(_l2s(max(0.0, v)) * 255.0 for v in c)

def pipeline_hex(h):
    return pipeline(hex2lin(h))

# ---- Lab (same formula as the probe / tools/film.mjs)
def lab(r, g, b):
    R, G, B = _s2l(r / 255.0), _s2l(g / 255.0), _s2l(b / 255.0)
    h = lambda t: math.cbrt(t) if t > 0.008856 else 7.787 * t + 16 / 116
    x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047)
    y = h(0.2126 * R + 0.7152 * G + 0.0722 * B)
    z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883)
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)]

def lab_d(a, b):
    return math.dist(lab(*a), lab(*b))

if __name__ == "__main__":
    import sys
    # validate: pipeline(typed top) vs rendered sky-high at high-d.y points
    for h in ["#7892a6", "#586e80", "#93a7b4", "#647fa4"]:
        print(h, "->", tuple(round(v) for v in pipeline_hex(h)), "lab", [round(v,1) for v in lab(*pipeline_hex(h))])