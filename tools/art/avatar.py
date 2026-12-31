"""The station mouse as a profile picture (Ko-fi, Instagram). Safe to crop to a circle.
Run: python3 tools/art/avatar.py out.png"""
import sys
from art import *
im = Image.new('RGB', (32, 32), H('#7a5a48')); d = ImageDraw.Draw(im)
sky(im, ['#4f9cc8', '#78b8d8', '#a0d0e0', '#c8e4e4'], 27)
for x, y, w in ((3, 9, 6), (23, 5, 6)):
    d.rectangle([x, y, x + w, y + 1], fill=H('#fff3d6')); d.rectangle([x + 2, y - 1, x + w - 2, y], fill=H('#fff3d6'))
d.rectangle([0, 26, 31, 26], fill=H('#d8cfd0')); d.rectangle([0, 27, 31, 28], fill=H('#6b5a63'))
for x in range(0, 32, 5): d.rectangle([x, 28, x + 2, 29], fill=H('#3a2a35'))
spr(im, MOUSE, MP, 8, 6)
im.resize((1024, 1024), 0).save(sys.argv[1])
