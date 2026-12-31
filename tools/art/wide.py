"""Wide versions of every scene, for computers: the phone scene in the middle, mirrored copies (without the
mouse) running out to both sides, and a train long enough to leave the screen.
Run from the repo root after art3.py and newyear.py: python3 tools/art/wide.py assets/img/px/wide"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import art2, art3
from PIL import Image, ImageDraw, ImageOps
from art3 import train
from newyear import night, COL
N = 11                                   # tiles across; the middle one is the phone scene
MID = 195 * (N // 2)
def tile(mid, side):
    im = Image.new('RGB', (195 * N, mid.height)); flip = ImageOps.mirror(side)
    for i in range(N): im.paste(mid if i == N // 2 else side if (i - N // 2) % 2 == 0 else flip, (195 * i, 0))
    return im
def bare(fn, *names):
    """Run fn with some sprites switched off (the mouse, the train)."""
    old = {}
    for mod in (art2, art3):
        for n in names:
            if hasattr(mod, n): old[mod, n] = getattr(mod, n); setattr(mod, n, lambda *a, **k: None)
    try: return fn()
    finally:
        for (mod, n), v in old.items(): setattr(mod, n, v)
def save(im, path): im.quantize(256, dither=0).save(path, optimize=True)
if __name__ == '__main__':
    o = sys.argv[1]; os.makedirs(o, exist_ok=True)
    for ks, under in ((('country', 'suburb', 'high', 'towers', 'east'), False), (('suburb', 'high', 'east', 'city', 'west'), True)):
        for k in ks: save(tile(art3.scene(k, under), bare(lambda: art3.scene(k, under), 'hole', 'dome')), f'{o}/{k}{"-under" if under else ""}.png')
    for n, f in (('arrive', art3.arrive), ('arrive-gold', art3.arrive_gold)): save(tile(bare(f, 'train'), bare(f, 'train', 'hole', 'dome', 'bigben', 'spire')), f'{o}/{n}.png')
    base = tile(bare(lambda: art2.start('day'), 'train'), bare(lambda: art2.start('day'), 'train', 'burrow'))
    shows = [(MID + x, y, r, COL[(i + c) % 5]) for i in range(-5, 6) for c, (x, y, r) in enumerate(((26 + i * 195, 150, 17), (150 + i * 195, 205, 23), (92 + i * 195, 182 + 9 * (i % 3), 13), (60 + i * 195, 226, 18)))]
    for n, im in (('start', base), ('start-newyear', night(base, shows, 700))):
        train(ImageDraw.Draw(im), MID + 98, 312, 20); save(im, f'{o}/{n}.png')
    t = Image.new('RGBA', (1040, 31), (0, 0, 0, 0)); train(ImageDraw.Draw(t), 1040 - 63, 0, 17); t.save(f'{o}/train.png')
