#!/usr/bin/env python3
"""rows.py: compare pixel bands of a remake still against the original frame.

usage: rows.py STILL.jpg ORIG.jpg [band-rows...]   e.g. rows.py shots/still/0009.jpg
       reference/frames/009.jpg 850 1150
Prints, per 140-row band (or per given row ranges): mean RGB of both and remake-minus-original.
Also a left/right split for a given range (for the S01 shade band).
"""
import sys
from PIL import Image

def mean(img, x0, x1, y0, y1):
    px = img.crop((x0, y0, x1, y1)).resize((1, 1), Image.BILINEAR).getpixel((0, 0))
    return px

def main():
    still, orig = sys.argv[1], sys.argv[2]
    a = Image.open(still).convert("RGB")
    b = Image.open(orig).convert("RGB")
    print("size", a.size, b.size)
    ranges = []
    args = sys.argv[3:]
    if len(args) >= 2:
        ranges = [(int(args[i]), int(args[i + 1])) for i in range(0, len(args), 2)]
    else:
        ranges = [(y, y + 140) for y in range(0, 1280, 140)]
    for y0, y1 in ranges:
        for name, img in (("remake", a), ("orig  ", b)):
            pass
        ra = mean(a, 0, 720, y0, y1)
        rb = mean(b, 0, 720, y0, y1)
        la = mean(a, 0, 360, y0, y1)
        lb = mean(b, 0, 360, y0, y1)
        raa = mean(a, 360, 720, y0, y1)
        rbb = mean(b, 360, 720, y0, y1)
        print("rows %4d-%4d  all remake %s orig %s  d %+d%+d%+d | L d %+d%+d%+d | R d %+d%+d%+d" % (
            y0, y1, ra, rb, ra[0] - rb[0], ra[1] - rb[1], ra[2] - rb[2],
            la[0] - lb[0], la[1] - lb[1], la[2] - lb[2],
            raa[0] - rbb[0], raa[1] - rbb[1], raa[2] - rbb[2]))

if __name__ == "__main__":
    main()