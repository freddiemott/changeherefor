"""Pixel-art helpers. Rebuild every scene from the repo root with:
  python3 tools/art/art3.py assets/img/px
Needs Pillow. No TfL roundel, livery or lettering: keep it that way."""
from PIL import Image, ImageDraw
import random
H=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
def sky(im,cols,h):
    p=im.load();n=len(cols)-1
    for y in range(h):
        t=y/(h-1)*n;i=min(int(t),n-1);f=t-i
        for x in range(im.width):p[x,y]=H(cols[i+1] if f*16>B[y%4][x%4]+.5 else cols[i])
def spr(im,rows,pal,x,y,flip=False):
    for j,r in enumerate(rows):
        r=r[::-1] if flip else r
        for i,c in enumerate(r):
            if c in pal and 0<=x+i<im.width and 0<=y+j<im.height: im.putpixel((x+i,y+j),H(pal[c]))
MOUSE=["......kkkkkk........",".....kttttttk.......","....kttttyyttk......","..kkkkkkkkkkkkkk....",".kppkggggggkppk.....",".kpppkgggggkpppk....",".kkppkgggggkppkk....","...kkggggggggk......","...kggkgggkgggk.....","...kggkgggkggggk....","...kgggggggggnnk....","....kgggwwwwwkk.....","...kakaaaaaakk......","..kggkaaaaakgk......","..kgkggwwwggkgk.....","..kkkgwwwwwgkkk.....","k..kggwwwwwggk......","kk.kggwwwwwggk......",".kkkgggwwwgggk......","...kkppkkkppkk......"]
MP=dict(k='#1a1426',g='#b9a7a0',p='#f0a39a',t='#0f6b6b',y='#ffc24b',n='#e0596b',w='#f3e6d6',a='#ffc24b')
def train(d,x,y,cars=3,w=62):
    for c in range(cars):
        X=x-c*(w+3)
        d.rectangle([X,y,X+w,y+25],fill=H('#1a1426'));d.rectangle([X+1,y+1,X+w-1,y+24],fill=H('#0f6b6b'))
        d.rectangle([X+1,y+1,X+w-1,y+3],fill=H('#2a9a8e'));d.rectangle([X+1,y+17,X+w-1,y+19],fill=H('#fff3d6'))
        d.rectangle([X+1,y+22,X+w-1,y+24],fill=H('#0a4650'))
        for k in range(4):
            a=X+5+k*(13 if c==0 else 14)
            if k==2: 
                d.rectangle([a,y+5,a+9,y+22],fill=H('#0a4650'));d.rectangle([a+1,y+6,a+4,y+14],fill=H('#ffd77a'));d.rectangle([a+6,y+6,a+8,y+14],fill=H('#ffd77a'))
            else:
                d.rectangle([a,y+6,a+9,y+14],fill=H('#1a1426'));d.rectangle([a+1,y+7,a+8,y+13],fill=H('#ffd77a'))
                if (k+c)%2: d.rectangle([a+3,y+10,a+6,y+13],fill=H('#7a4a4a'));d.rectangle([a+4,y+8,a+5,y+9],fill=H('#7a4a4a'))
        for q in(8,16,w-18,w-10): d.rectangle([X+q,y+25,X+q+5,y+29],fill=H('#1a1426'));d.rectangle([X+q+2,y+26,X+q+3,y+27],fill=H('#8a8296'))
    X=x+w
    d.rectangle([X-6,y+5,X,y+14],fill=H('#1a1426'));d.rectangle([X-5,y+6,X-1,y+13],fill=H('#a8e0e0'));d.rectangle([X-3,y+18,X,y+21],fill=H('#ffc24b'))
def ground(im,d,y,seed,w):
    R=random.Random(seed)
    d.rectangle([0,y,w,y+3],fill=H('#6b5a63'))
    for x in range(0,w,7): d.rectangle([x,y+2,x+3,y+4],fill=H('#3a2a35'))
    d.line([0,y,w,y],fill=H('#d8cfd0'))
    cols=['#4a3240','#3b2838','#2d2031','#211a2a']
    h=im.height
    for yy in range(y+5,h):
        t=(yy-y-5)/max(1,96)*3
        for x in range(w):
            i=min(3,int(t)+(1 if (t%1)*16>B[yy%4][x%4]+6 else 0));im.putpixel((x,yy),H(cols[i]))
    for _ in range(int(w*(h-y)/330)):
        x=R.randrange(w);yy=R.randrange(y+9,max(y+10,h-2));c=R.choice(['#6a4b55','#5a3f4c','#8a6a5a']);s=R.randrange(1,4);d.rectangle([x,yy,x+s,yy+s//2],fill=H(c))
def hills(im,base,amp,col,seed):
    import math
    for x in range(im.width):
        h=int(base-amp*(math.sin((x+seed)/31)+.5*math.sin((x+seed*2)/13)))
        for y in range(h,im.height): im.putpixel((x,y),H(col))
def tree(d,x,y,c1,c2,s=1):
    d.rectangle([x-1,y-6,x+1,y],fill=H('#2a1c2a'))
    for a,b,r in((0,-13,7*s),(-5,-9,5*s),(5,-9,5*s)): d.ellipse([x+a-r,y+b-r,x+a+r,y+b+r],fill=H(c1))
    for a,b in((-3,-17),(0,-18),(-6,-12),(3,-15),(-1,-14)): d.rectangle([x+a,y+b,x+a+2,y+b],fill=H(c2))
def house(d,x,y,wall,roof):
    d.rectangle([x,y-18,x+24,y],fill=H(wall))
    for i in range(10): d.line([x-2+i,y-18-i,x+26-i,y-18-i],fill=H(roof))
    d.rectangle([x+18,y-31,x+21,y-22],fill=H('#5a3040'));d.rectangle([x+17,y-32,x+22,y-31],fill=H('#2a1c2a'))
    d.rectangle([x+3,y-14,x+9,y-8],fill=H('#ffd77a'));d.line([x+6,y-14,x+6,y-8],fill=H(wall));d.rectangle([x+14,y-11,x+20,y],fill=H('#0f6b6b'))
def burrow(im,d,x,y):
    d.ellipse([x-34,y-20,x+34,y+18],fill=H('#17111f'));d.rectangle([x-34,y+2,x+34,y+18],fill=H('#17111f'))
    d.rectangle([x-34,y+16,x+34,y+18],fill=H('#8a6a5a'))
    d.line([x+18,y-18,x+18,y-11],fill=H('#6a4b55'))
    for r,c in((9,'#3a2628'),(5,'#6b4430')): d.ellipse([x+18-r,y-8-r,x+18+r,y-8+r],fill=H(c))
    d.rectangle([x+16,y-10,x+20,y-6],fill=H('#ffc24b'))
    spr(im,MOUSE,MP,x-16,y-4)
    for i in range(7): d.line([x+14+i,y+15-i//1,x+25,y+15-i],fill=H('#ffc24b'))
    d.point([(x+20,y+13),(x+23,y+11)],fill=H('#c98a20'))
def save(im,n): im.resize((im.width*4,im.height*4),0).save(n)
W=195
