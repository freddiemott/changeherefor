"""Pixel badges: the station mouse dressed for each verdict. Run from the repo root:
  python3 tools/art/badges.py assets/img/px"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art import *
def rect(d,a,b,c,e,col): d.rectangle([a,b,c,e],fill=H(col))
K='#1a1426'
def base(bg,bg2,scarf='#ffc24b'):
    im=Image.new('RGB',(32,32),H(K));d=ImageDraw.Draw(im)
    rect(d,1,1,30,30,bg)
    for y in range(20,31):
        for x in range(1,31):
            if (x+y)%2==0 or y>25: im.putpixel((x,y),H(bg2))
    spr(im,MOUSE[3:],dict(MP,a=scarf),6,12)
    return im,d
def tourist():
    im,d=base('#e0596b','#c43f55')
    rect(d,8,10,21,11,'#f3e6d6');rect(d,10,6,19,10,'#f3e6d6');rect(d,10,9,19,9,'#1f6fb0');rect(d,7,11,22,12,'#f3e6d6')   # sun hat
    for x in range(7,23): d.point((x,13),fill=H(K))
    rect(d,12,23,19,28,K);rect(d,13,24,18,27,'#6a7a94');rect(d,14,24,17,27,'#c8e8f0');rect(d,15,25,16,26,K);rect(d,17,22,18,22,'#ffc24b')  # camera
    rect(d,23,21,28,28,K);rect(d,24,22,27,27,'#fff3d6');rect(d,25,24,26,25,'#c03040');rect(d,24,18,24,20,K);rect(d,27,18,27,20,K);rect(d,24,18,27,18,K)  # tote
    return im
def daytripper():
    im,d=base('#f0944a','#d87830','#0f6b6b')
    rect(d,10,8,18,11,'#3f7a4e');rect(d,8,12,20,12,'#2f5a4a');rect(d,10,11,18,11,'#ffc24b');rect(d,17,5,17,8,'#e0596b');rect(d,18,5,18,6,'#e0596b')  # walking hat
    rect(d,4,21,8,29,K);rect(d,4,22,7,28,'#a83a4a');rect(d,4,25,7,25,'#7a2838')  # rucksack
    rect(d,17,22,28,29,K);rect(d,18,23,27,28,'#fff3d6');d.line([19,27,22,24,25,26,26,24],fill=H('#0f6b6b'));rect(d,21,23,21,28,'#d8c8b0');rect(d,24,23,24,28,'#d8c8b0');d.point((26,24),fill=H('#c03040'))  # map
    return im
def commuter():
    im,d=base('#f6dc6a','#e0bf48','#fff3d6')
    rect(d,10,4,18,10,K);rect(d,11,5,17,8,'#3a3450');rect(d,11,9,17,9,'#a83a4a');rect(d,7,11,21,12,K)  # bowler
    rect(d,14,23,15,28,'#a83a4a');d.point((13,23),fill=H('#a83a4a'));d.point((16,23),fill=H('#a83a4a'))  # tie
    rect(d,20,23,29,29,K);rect(d,21,24,28,28,'#a86a3a');rect(d,21,26,28,26,'#7a4628');rect(d,24,25,25,27,'#ffc24b');rect(d,23,21,26,22,K);rect(d,24,22,25,22,'#e0bf48')  # briefcase
    rect(d,4,17,4,29,K);rect(d,3,17,5,18,K);rect(d,3,19,5,26,'#3a3450')  # umbrella
    return im
def operator():
    im,d=base('#7fd6b4','#5cb896')
    rect(d,9,6,20,11,K);rect(d,10,7,19,9,'#0f6b6b');rect(d,10,10,19,10,'#ffc24b');rect(d,14,7,15,8,'#ffd77a');rect(d,12,11,22,12,K)  # cap
    rect(d,10,23,18,28,'#0f6b6b');rect(d,14,23,14,28,K);[d.point((12,y),fill=H('#ffc24b')) for y in(24,26)];[d.point((16,y),fill=H('#ffc24b')) for y in(24,26)]
    rect(d,24,13,25,29,K);rect(d,23,8,30,15,K);rect(d,24,9,29,14,'#3f9a5a');rect(d,26,10,27,13,'#c8f0c8')  # green flag
    return im
def beck():
    im,d=base('#0a4650','#06343c','#fff3d6')
    for x,y in((4,5),(27,4),(25,10),(5,12)): d.point((x,y),fill=H('#ffc24b'));[d.point(p,fill=H('#ffd77a')) for p in((x-1,y),(x+1,y),(x,y-1),(x,y+1))]
    # gold star crown
    for y,a,b in((3,14,15),(4,14,15),(5,13,16),(6,9,20),(7,10,19),(8,11,18),(9,11,18),(10,10,19),(11,10,12)): rect(d,a,y,b,y,'#ffc24b')
    rect(d,17,11,19,11,'#ffc24b')
    for a in(10,15): rect(d,a,17,a+3,20,K);rect(d,a+1,18,a+2,19,'#c8e8f0')   # glasses
    d.point((14,18),fill=H(K))
    rect(d,2,23,17,30,K);rect(d,3,24,16,29,'#fff3d6');d.line([4,28,8,28,11,25,15,25],fill=H('#c03040'));d.line([4,25,7,25,10,28,15,28],fill=H('#1f6fb0'));rect(d,9,26,10,27,K)  # drawing
    for i in range(6): rect(d,19+i,27-i,20+i,28-i,'#ffc24b')
    rect(d,18,28,19,29,K);rect(d,25,20,26,21,'#e0596b')  # pencil
    return im
def bonus():
    im,d=base('#ffc24b','#e0a030','#0f6b6b')
    rect(d,9,6,20,11,K);rect(d,10,7,19,9,'#0f6b6b');rect(d,10,10,19,10,'#ffc24b');rect(d,12,11,22,12,K)
    rect(d,15,21,30,29,K);rect(d,16,22,29,28,'#fff3d6');rect(d,16,25,16,25,K);rect(d,29,25,29,25,K);d.line([19,25,21,27,26,23],fill=H('#2f8a5a'));d.line([19,24,21,26,26,22],fill=H('#2f8a5a'))
    return im
def miss():
    im,d=base('#6a5a78','#54465f','#8a8296')
    rect(d,8,4,21,8,'#c8cdd8');rect(d,11,2,18,4,'#c8cdd8');rect(d,8,8,21,8,'#9aa0b0')
    for x,y in((5,11),(9,10),(20,10),(24,12),(26,17),(4,18),(25,23)): rect(d,x,y,x,y+1,'#7ab0e0')
    rect(d,12,20,12,20,'#7ab0e0')
    rect(d,11,17,13,17,K);rect(d,15,17,17,17,K)  # sad brows
    return im
def crown():
    """The prize for finishing a line: the mouse in a crown and robe, on a clear background so the page can put the line's colour behind."""
    im=Image.new('RGBA',(24,28),(0,0,0,0));pal=dict(MP,a='#c03040',w='#fff3d6')
    for j,r in enumerate(MOUSE[3:]):
        for i,c in enumerate(r):
            if c in pal: im.putpixel((3+i,9+j),H(pal[c])+(255,))
    d=ImageDraw.Draw(im)
    rect(d,6,4,17,10,K);rect(d,7,7,16,9,'#ffc24b')                                   # band
    for x in (7,11,12,16): rect(d,x,5,x,7,'#ffc24b')
    for x in (6,11,17): rect(d,x,3,x+(x==11),4,'#ffe9a8')
    d.point((9,8),fill=H('#c03040'));d.point((14,8),fill=H('#c03040'));rect(d,11,8,12,8,'#1f6fb0')
    return im
if __name__=='__main__':
    o=sys.argv[1]
    for f in(tourist,daytripper,commuter,operator,beck,bonus,miss): f().save(f'{o}/badge-{f.__name__}.png')
    crown().save(f'{o}/mouse-crown.png')
