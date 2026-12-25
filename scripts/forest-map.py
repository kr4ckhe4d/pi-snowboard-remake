#!/usr/bin/env python3
"""Read out/check.json forest maps; print per-shot k and the maps of chosen frames.

Usage:
  python3 scripts/forest-map.py                 # summary: per-shot k over key frames
  python3 scripts/forest-map.py S15 488 510     # maps of given frames for a shot
"""
import json, sys

SHOTS = [("S01",0,31),("S02",32,49),("S03",50,77),("S04",78,119),("S05",120,134),
         ("S06",135,169),("S07",170,211),("S08",212,239),("S09",240,272),("S10",273,360),
         ("S11",361,392),("S12",393,454),("S13",455,463),("S14",464,487),("S15",488,525),
         ("S16",526,554),("S17",555,674)]
SKIP = {"S02","S16","S17"}

def shot_of(f):
    for s,a,b in SHOTS:
        if a <= f <= b: return s
    return "?"

def near(M, y, x):
    for j in (-1,0,1):
        for i in (-1,0,1):
            yy, xx = y+j, x+i
            if 0 <= yy < len(M) and 0 <= xx < len(M[0]) and M[yy][xx]:
                return True
    return False

def frame_stats(A, B):
    a = ha = b = hb = 0
    for y in range(len(A)):
        for x in range(len(A[0])):
            if A[y][x]:
                a += 1
                if near(B, y, x): ha += 1
            if B[y][x]:
                b += 1
                if near(A, y, x): hb += 1
    u = ha/max(1,a); v = hb/max(1,b)
    k = 2*u*v/max(1e-6,u+v) if (u+v) > 0 else 0
    return a, ha, b, hb, u, v, k

def main():
    d = json.load(open("out/check.json"))
    forest = d["forest"]
    frames = sorted(int(k) for k in forest)
    # per-shot aggregation like the gate (sum over frames, filter n>=40)
    per = {}
    for f in frames:
        s = shot_of(f)
        if s in SKIP: continue
        A = [[c == "#" for c in r] for r in forest[str(f)]["original"]]
        B = [[c == "#" for c in r] for r in forest[str(f)]["yours"]]
        st = frame_stats(A, B)
        e = per.setdefault(s, {"a":0,"ha":0,"b":0,"hb":0,"frames":[]})
        e["a"] += st[0]; e["ha"] += st[1]; e["b"] += st[2]; e["hb"] += st[3]
        e["frames"].append((f, st[6]))
    print(f"{'shot':5} {'k':>5} {'a':>5} {'ha':>5} {'b':>5} {'hb':>5}  worst frames")
    for s in sorted(per):
        e = per[s]
        u = e["ha"]/max(1,e["a"]); v = e["hb"]/max(1,e["b"])
        k = 2*u*v/max(1e-6,u+v)
        worst = sorted(e["frames"], key=lambda t: t[1])[:4]
        flag = "  <-- MISS" if (e["a"] >= 40 and k < 0.7) else ""
        print(f"{s:5} {k:5.2f} {e['a']:5} {e['ha']:5} {e['b']:5} {e['hb']:5}  {worst}{flag}")
    if len(sys.argv) >= 3:
        shot = sys.argv[1]
        for fs in sys.argv[2:]:
            f = int(fs)
            A = forest[str(f)]["original"]; B = forest[str(f)]["yours"]
            print(f"\n--- f{f} ({shot_of(f)})  original | yours  (18 cols x 32 rows, 40px cells; cols 0-17 = x 0..720)")
            print("    " + "".join(str((x//10)%10) for x in range(18)))
            for y in range(32):
                mark = ""
                print(f"{y:3d} {A[y]} | {B[y]}")

if __name__ == "__main__":
    main()