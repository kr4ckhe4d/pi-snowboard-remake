import json, math
K = json.load(open('reference/keys.json'))
H, W = 1280, 720
# standing things: (real height, height of box bottom above snow)
REAL = {'gift':(0.8,0.0),'snowman':(1.05,0.0),'bauble':(0.9,0.0),'stocking':(0.8,0.0),
        'bell':(1.3,0.0),'wreath':(0.85,0.0),'beanie':(0.8,0.0),'house':(0.9,0.0),
        'body':(0.93,0.07)}
FOV = {'S01':34,'S02':30,'S03':36,'S04':36,'S05':30,'S06':36,'S07':38,'S08':32}
def focal(fov): return (H/2)/math.tan(math.radians(fov)/2)

def res(h, D, yb, yt, Hw, y0, f, phi):
    c, s = math.cos(phi), math.sin(phi)
    ycb, zcb = (y0-h)*c + D*s, (h-y0)*s + D*c
    yct, zct = (y0+Hw-h)*c + D*s, (h-y0-Hw)*s + D*c
    return 640 - f*ycb/zcb - yb, 640 - f*yct/zct - yt

def solve(h, D, yb, yt, Hw, y0, f, phi):
    e = 1e-5
    for it in range(300):
        r0 = res(h, D, yb, yt, Hw, y0, f, phi)
        rh = res(h+e, D, yb, yt, Hw, y0, f, phi); rd = res(h, D+e, yb, yt, Hw, y0, f, phi)
        J = [[(rh[0]-r0[0])/e, (rd[0]-r0[0])/e], [(rh[1]-r0[1])/e, (rd[1]-r0[1])/e]]
        det = J[0][0]*J[1][1]-J[0][1]*J[1][0]
        if abs(det) < 1e-14: break
        dh = (-r0[0]*J[1][1] + r0[1]*J[0][1])/det
        dd = (-r0[1]*J[0][0] + r0[0]*J[1][0])/det
        h += dh; D += dd
        if abs(dh)+abs(dd) < 1e-10: break
    return h, D, max(abs(x) for x in res(h, D, yb, yt, Hw, y0, f, phi))

for s in K['shots'][:8]:
    f = focal(FOV[s['id']])
    print(f"== {s['id']}")
    for k in s['keys']:
        e = K['keys'][str(k)]
        hor = e.get('horizon')
        phi = math.atan((640 - hor*H)/f)
        out = []
        for n, b in e['boxes'].items():
            if n not in REAL: continue
            Hw, y0 = REAL[n]
            h, D, err = solve(0.8, 5.0, b[3], b[1], Hw, y0, f, phi)
            out.append(f"{n}: h={h:.2f} D={D:.2f} err={err:.2f}px")
        print(f"  f{k} phi={math.degrees(phi):.1f}  " + " | ".join(out))
