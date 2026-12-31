"""New Year's Day start screen (night, fireworks).
Run from the repo root: python3 tools/art/newyear.py assets/img/px"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(__file__))
from art3 import *
NIGHT = ['#140f2e', '#1f1740', '#2c1a4a', '#4a2560', '#7a3a6a']
COL = ['#ff7d8e', '#ffd77a', '#7fd6b4', '#8ac8f0', '#ffc24b']

def burst(p, ok, cx, cy, r, c, w, h):
    n = 12 if r < 14 else 18
    for k in range(n):
        a = k * math.tau / n
        for q in range(3, r + 1, 2):
            x, y = round(cx + math.cos(a) * q), round(cy + math.sin(a) * q + (q / r) ** 2 * 3)
            if 0 <= x < w and 0 <= y < h and ok(x, y): p[x, y] = H('#ffffff' if q >= r - 1 else c)

def night(day, shows, stars=70):
    im = day.convert('RGB'); w, h = im.size; p = im.load()
    ground = 312 if h > 300 else 82            # everything below this line is railway and soil, left alone
    # The sky is dithered, so flood through every colour in the sky and cloud ramps.
    sky_ = {p[x, y] for y in range(0, 235) for x in range(w)}
    seen, todo = set(), [(x, 0) for x in range(w)]
    while todo:
        x, y = todo.pop()
        if (x, y) in seen or not (0 <= x < w and 0 <= y < ground - 20) or p[x, y] not in sky_: continue
        seen.add((x, y)); todo += [(x+1, y), (x-1, y), (x, y+1), (x, y-1)]
    top = 290
    for y in range(ground):
        for x in range(w):
            if (x, y) in seen:
                t = min(.999, y / top) * 4; i = int(t)
                p[x, y] = H(NIGHT[i+1] if (t - i) * 16 > B[y % 4][x % 4] + .5 else NIGHT[i])
            else:
                r, g, b = p[x, y]
                if r > 235 and g > 170 and b < 190: continue      # lit windows stay lit
                p[x, y] = (int(r * .42 + 14), int(g * .36 + 8), int(b * .5 + 30))
    ok = lambda x, y: (x, y) in seen
    R = random.Random(27)
    for _ in range(stars):
        x, y = R.randrange(w), R.randrange(240)
        if ok(x, y): p[x, y] = H('#fff3d6')
    for s in shows: burst(p, ok, *s, w, h)
    return im

if __name__ == '__main__':
    o = sys.argv[1]
    day = start('day')
    shows = [(26, 22, 17, COL[0]), (168, 40, 20, COL[1]), (98, 14, 11, COL[2]), (14, 120, 12, COL[3]), (184, 128, 13, COL[2]),
             (52, 226, 20, COL[1]), (142, 232, 23, COL[0]), (98, 205, 13, COL[3]), (178, 196, 10, COL[4]), (16, 190, 10, COL[2])]
    night(day, shows).save(f'{o}/start-newyear.png')
