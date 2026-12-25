import json, math
K = json.load(open('reference/keys.json'))
H, W = 1280, 720
# real heights (rider upright on board = 1); body = rider without board ~0.95
REAL = {'gift':0.8,'snowman':1.05,'bauble':0.9,'stocking':0.8,'bell':1.3,'wreath':0.85,'beanie':0.8,'house':0.9,'body':0.95}
FOV = {'S01':34,'S02':30,'S03':36,'S04':36,'S05':30,'S06':36,'S07':38,'S08':32}
def focal(fov): return (H/2)/math.tan(math.radians(fov)/2)
for s in K['shots'][:8]:
    f = focal(FOV[s['id']])
    print(f"== {s['id']} fov {FOV[s['id']]} f={f:.0f}")
    for k in s['keys']:
        e = K['keys'][str(k)]
        hor = e.get('horizon')
        th = math.atan((hor*H - H/2)/f) if hor is not None else None
        hs = []
        for n,b in e['boxes'].items():
            rw = REAL.get(n)
            if rw and hor is not None and b[3]-b[1] > 4:
                hs.append((n, round((b[3]-hor*H)/(b[3]-b[1])*rw, 2), round(f*rw/(b[3]-b[1]),1)))
        print(f"  f{k} hor={hor} pitch={math.degrees(th):.1f}deg  heights/dist: {hs}")
