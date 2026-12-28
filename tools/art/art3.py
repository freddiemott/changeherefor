from art2 import *
HT=152
def flag(d,x,y,c1='#a83a4a',c2='#fff3d6'): rect(d,x,y-10,x,y,'#5a4a50');rect(d,x+1,y-10,x+7,y-6,c1);rect(d,x+1,y-8,x+7,y-8,c2)
def phone(d,x,y): rect(d,x,y-15,x+8,y,'#c03040');rect(d,x+1,y-17,x+7,y-16,'#c03040');rect(d,x+1,y-14,x+7,y-13,'#fff3d6');rect(d,x+2,y-11,x+6,y-2,'#a8d0d8');[d.line([x+2,q,x+6,q],fill=H('#c03040')) for q in(y-8,y-5)];d.line([x+4,y-11,x+4,y-2],fill=H('#c03040'))
def person(d,x,y,c,h='#7a4a3a'): rect(d,x,y-9,x+2,y-7,h);rect(d,x-1,y-6,x+3,y-3,c);rect(d,x,y-2,x,y,'#1a1426');rect(d,x+2,y-2,x+2,y,'#1a1426')
def oak(d,x,y,r=11):
    rect(d,x-1,y-r*2,x+1,y,'#6a4a3a')
    for a,b,k in((0,-r*2-4,r),(-r+2,-r-6,r-3),(r-2,-r-6,r-3)): d.ellipse([x+a-k,y+b-k,x+a+k,y+b+k],fill=H('#3f7a4e'))
    R=random.Random(x+7)
    for _ in range(r*3): a=x+R.randrange(-r,r);b=y-R.randrange(r,r*3);d.rectangle([a,b,a+1,b],fill=H('#8aba6a'))
SHEEP=["..www...",".wwwwwkk","wwwwwwkk",".wwwww..",".k..k..."]
DOG=["......oo.","o.....ook","oooooooo.",".oooooo..",".o.o.o.o."]
PIG=["..gg...",".ggggo.","gggggg.",".ggg...","..o.o.."]
CAT=["k....k.k","k....kkk","k..kkkkk",".kkkkkk.",".k.k.k.k"]
def country(im,d,y):
    cloud(d,24,18,38);cloud(d,128,30,44)
    hills(im,y-26,6,'#9ac08a',20);hills(im,y-14,5,'#7aae72',66)
    d=ImageDraw.Draw(im)
    for q in range(0,W,17): d.line([q,y-9,q+10,y-20],fill=H('#6a9e66'))
    # church
    rect(d,132,y-30,166,y-6,'#c8b8a0');[rect(d,130+i,y-31-i,168-i,y-31-i,'#8a5a48') for i in range(9)];rect(d,120,y-46,133,y-6,'#d8c8b0');[rect(d,120+i//2,y-47-i,133-i//2,y-47-i,'#6a7a84') for i in range(14)]
    rect(d,125,y-41,128,y-35,'#3a3040');[rect(d,q,y-22,q+3,y-13,'#5a7a90') for q in(140,149,158)]
    # country station
    rect(d,8,y-24,70,y,'#b8604a');[rect(d,4+i,y-25-i,74-i,y-25-i,'#5a6a74') for i in range(9)]
    for q in(18,56): rect(d,q,y-42,q+5,y-32,'#8a4a3c');rect(d,q-1,y-43,q+6,y-42,'#5a2c2c')
    for q in(13,24,48,59): rect(d,q,y-19,q+6,y-9,'#fff3d6');rect(d,q+1,y-18,q+5,y-10,'#ffd77a');d.line([q+3,y-18,q+3,y-10],fill=H('#fff3d6'))
    rect(d,36,y-19,43,y,'#0f6b6b');rect(d,2,y-24,76,y-22,'#fff3d6');[d.point((q,y-21),fill=H('#fff3d6')) for q in range(2,77,2)]
    oak(d,96,y,10);oak(d,184,y,11);spr(im,SHEEP,dict(w='#fff3d6',k='#3a3040'),142,y-5);spr(im,SHEEP,dict(w='#fff3d6',k='#3a3040'),160,y-7)
    for q in range(78,W,8): rect(d,q,y-5,q+1,y,'#d8c8b0')
    rect(d,78,y-4,W,y-4,'#d8c8b0')
def suburb(im,d,y):
    cloud(d,16,14,38);cloud(d,140,22,34)
    blocks(d,y-34,5,['#a8b0c0'],'#c8d0d8',4,12,p=0);d.pieslice([96,y-52,108,y-38],180,360,fill=H('#a8b0c0'));spire(d,76,y-34,26,'#a8b0c0','#b8c0cc')
    hills(im,y-34,3,'#8ab088',12);d=ImageDraw.Draw(im)
    semi(d,-12,y,'#c8705a','#a8503c',True);semi(d,56,y,'#f3e6d6','#8a4a3c',False);semi(d,124,y,'#c8705a','#a8503c',True)
    hedge(d,0,48,y,4);hedge(d,112,126,y,4);hedge(d,180,W,y,4);spr(im,CAT,dict(k='#1a1426'),100,y-4);person(d,52,y,'#c03040')
def shopfront(d,x,y,w,c,aw,win='#ffd77a',brick='#b86a50'):
    rect(d,x,y-46,x+w,y,brick);rect(d,x,y-48,x+w,y-46,'#f3e6d6');rect(d,x,y-46,x,y,'#6a3a34')
    n=2 if w<30 else 3
    for r in(y-42,y-30):
        for k in range(n): q=x+4+k*((w-6)//n);rect(d,q,r,q+5,r+8,'#f3e6d6');rect(d,q+1,r+1,q+4,r+7,'#8ab0b8' if (k+r)%2 else win);d.line([q+1,r+4,q+4,r+4],fill=H('#f3e6d6'))
    rect(d,x,y-19,x+w,y-15,c);[rect(d,x+5+k*3,y-17,x+6+k*3,y-17,'#fff3d6') for k in range((w-10)//3)]
    for k in range(w+1): rect(d,x+k,y-14,x+k,y-10-(1 if k%4>1 else 0),aw if k%6<3 else '#fff3d6')
    rect(d,x+2,y-9,x+w-9,y-1,win);d.line([x+2,y-4,x+w-9,y-4],fill=H('#c98a40'));[rect(d,x+4+k*4,y-6,x+5+k*4,y-5,q) for k,q in zip(range((w-13)//4),['#c03040','#3f7a4e','#d8743a','#fff3d6','#5a4a90'])];rect(d,x+w-6,y-10,x+w-2,y,c)
    rect(d,x+w-6,y-55,x+w-1,y-48,'#8a4a3c');[rect(d,x+w-6+q,y-58,x+w-5+q,y-56,'#d08858') for q in(0,3)]
def high(im,d,y):
    cloud(d,60,10,40);cloud(d,150,20,30)
    for x,w,c,a,b in((-4,34,'#14493f','#3f7a4e','#b86a50'),(31,32,'#a83a4a','#c03040','#c89a68'),(64,36,'#1f3a5a','#4a7ab0','#b86a50'),(131,32,'#5a3a6a','#8a5aa0','#c89a68'),(164,34,'#a8602a','#d8943a','#b86a50')): shopfront(d,x,y,w,c,a,brick=b)
    # corner tower of a Victorian town hall
    rect(d,102,y-56,129,y,'#c8705a');rect(d,102,y-57,129,y-56,'#f3e6d6');rect(d,109,y-68,122,y-57,'#c8705a');[rect(d,109+i,y-69-i,122-i,y-69-i,'#4a7a70') for i in range(7)];d.ellipse([111,y-66,120,y-57],fill=H('#fff3d6'));d.line([115,y-62,115,y-65],fill=H('#1a1426'));d.line([115,y-62,118,y-62],fill=H('#1a1426'))
    for r in(y-51,y-36): [ (rect(d,q,r,q+5,r+10,'#f3e6d6'),rect(d,q+1,r+1,q+4,r+9,'#8ab0b8')) for q in(105,113,121)]
    d.pieslice([109,y-18,122,y-4],180,360,fill=H('#f3e6d6'));rect(d,109,y-11,122,y,'#f3e6d6');rect(d,112,y-12,119,y,'#5a3a2a')
    person(d,40,y,'#ffc24b');person(d,84,y,'#0f6b6b','#d8a080');person(d,146,y,'#c03040');lamp(d,99,y);spr(im,DOG,dict(o='#8a5a3a',k='#1a1426'),88,y-5)
def tower(d,x,y,w,h,c,c2,win,bal=None):
    rect(d,x,y-h,x+w,y,c);rect(d,x+w-3,y-h,x+w,y,c2)
    for q in range(y-h+4,y-3,6):
        for k in range(x+3,x+w-5,5): rect(d,k,q,k+2,q+3,win if (k*7+q*3)%5 else '#ffd77a')
        if bal: rect(d,x-1,q+4,x+4,q+4,bal)
def crane(d,x,y,h,c='#d8a030'):
    rect(d,x,y-h,x+1,y,c);rect(d,x-14,y-h,x+30,y-h+1,c);d.line([x,y-h-7,x-13,y-h],fill=H(c));d.line([x,y-h-7,x+28,y-h],fill=H(c));rect(d,x,y-h-7,x+1,y-h,c);rect(d,x-14,y-h+2,x-9,y-h+5,'#6a7a84');d.line([x+22,y-h+2,x+22,y-h+18],fill=H('#3a3040'));rect(d,x+20,y-h+18,x+24,y-h+20,'#c03040')
def stadium(d,x,y):
    rect(d,x,y-20,x+66,y,'#e8ecec');rect(d,x,y-21,x+66,y-19,'#a8b8c0')
    for k in range(0,66,8): d.line([x+k,y-20,x+k+4,y-31],fill=H('#fff3d6'));d.line([x+k+4,y-31,x+k+8,y-20],fill=H('#fff3d6'))
    rect(d,x+2,y-32,x+64,y-31,'#c8d4d8');[rect(d,x+k,y-14,x+k+4,y-5,q) for k,q in zip(range(4,62,8),['#c03040','#0f6b6b','#ffc24b','#5a4a90']*2)]
def towers(im,d,y):
    cloud(d,8,16,34);cloud(d,96,10,38)
    blocks(d,y,21,['#a8c0cc','#b4ccd4'],'#d8e8ec',16,34,p=.3)
    crane(d,54,y,66);tower(d,8,y,22,60,'#c86a50','#a05040','#a8d0d8','#fff3d6');tower(d,33,y,18,44,'#e8dcc8','#c0b09a','#7ab0c0');tower(d,136,y,20,68,'#4a90a0','#3a7080','#c8e8ec');tower(d,159,y,24,52,'#e0a050','#b87a3a','#a8d0d8','#fff3d6');tower(d,185,y,20,62,'#6a7a94','#54647c','#c8dce8')
    stadium(d,64,y);crane(d,132,y,72,'#c84838')
    for q in(58,132,156): oak(d,q,y,5)
def stall(d,x,y,c,goods):
    rect(d,x,y-14,x,y,'#6a4a3a');rect(d,x+22,y-14,x+22,y,'#6a4a3a')
    for k in range(-2,26): rect(d,x+k,y-18,x+k,y-13-(1 if k%4>1 else 0),c if k%8<4 else '#fff3d6')
    rect(d,x+1,y-7,x+21,y-1,'#a87850');rect(d,x+1,y-7,x+21,y-7,'#7a5440')
    for k,g in enumerate(goods*3): 
        if 2+k*3<20: rect(d,x+2+k*3,y-9,x+4+k*3,y-8,g)
def east(im,d,y):
    cloud(d,118,10,36);cloud(d,8,22,28);blocks(d,y,14,['#98b4c4','#a8c0cc'],'#d8e8ec',22,46,p=.3)
    terrace(d,-3,y,3);pub(d,51,y);
    # brick warehouse with painted wall
    rect(d,106,y-52,150,y,'#a85a44');[rect(d,106,q,150,q,'#8a4636') for q in range(y-48,y,6)];rect(d,106,y-54,150,y-52,'#6a3a34')
    for r in(y-46,y-32): [(rect(d,q,r,q+8,r+9,'#3a3040'),rect(d,q+1,r+1,q+3,r+8,'#a8d0d8'),rect(d,q+5,r+1,q+7,r+8,'#a8d0d8')) for q in(110,124,138)]
    d.ellipse([110,y-20,124,y-6],fill=H('#ffc24b'));rect(d,128,y-20,146,y-15,'#0f6b6b');rect(d,130,y-13,144,y-9,'#e0596b');rect(d,114,y-15,115,y-14,'#1a1426');rect(d,119,y-15,120,y-14,'#1a1426');rect(d,115,y-10,119,y-10,'#1a1426')
    terrace(d,151,y,3)
    stall(d,108,y,'#3f7a4e',['#c03040','#d8743a','#8aba6a']);stall(d,136,y,'#c03040',['#5a4a90','#ffc24b','#e0596b']);person(d,132,y,'#ffc24b');person(d,163,y,'#4a7ab0','#5a3a2a');spr(im,FOX,FP,94,y-8);lamp(d,170,y)
def city(im,d,y):
    cloud(d,8,20,28);cloud(d,140,8,34);blocks(d,y,7,['#90b0c4','#a0bccc'],'#d8e8ec',28,54,p=.35)
    egg(d,38,y,66,'#5a88a4','#a8d0dc')
    # curved-top glass tower
    for i in range(62): w=9+int(4*(1-i/62)) ;rect(d,166-w,y-i,166+w,y-i,'#7ab0c0');
    for q in range(154,180,4): d.line([q,y-60,q,y],fill=H('#a8d0dc'))
    [rect(d,155,q,177,q,'#5a90a4') for q in range(y-56,y,7)]
    # stone bank with columns
    rect(d,-2,y-28,24,y,'#e8dcc8');[rect(d,-2+i*2,y-29-i,24-i*2,y-29-i,'#d8c8b0') for i in range(7)];[rect(d,q,y-24,q+2,y-3,'#b8a890') for q in(2,8,14,20)]
    dome(d,102,y);cab(d,34,y+1);person(d,74,y,'#1a1426');person(d,79,y,'#3a4a6a','#d8a080');person(d,146,y,'#1a1426');rect(d,144,y-11,150,y-10,'#1a1426');phone(d,184,y);spr(im,PIG,dict(g='#8a90a8',o='#d8743a'),62,y-4);spr(im,PIG,dict(g='#a8a0b0',o='#d8743a'),132,y-4)
def west(im,d,y):
    cloud(d,80,8,36);cloud(d,4,16,28)
    # stone department store with flags
    rect(d,-4,y-50,62,y,'#e8dcc8');rect(d,-4,y-52,62,y-50,'#c8b8a0');[flag(d,q,y-52,c) for q,c in((6,'#c03040'),(28,'#0f6b6b'),(50,'#1f3a5a'))]
    for q in range(0,60,10): rect(d,q,y-46,q+1,y-18,'#fff3d6');rect(d,q+3,y-45,q+8,y-34,'#7ab0c0');rect(d,q+3,y-31,q+8,y-20,'#7ab0c0');rect(d,q+3,y-39,q+8,y-39,'#e8dcc8')
    rect(d,-4,y-17,62,y-14,'#14493f')
    for q in(0,16,38,52): rect(d,q,y-12,q+11,y-1,'#ffd77a');rect(d,q+3,y-8,q+5,y-1,'#c03040');rect(d,q+7,y-7,q+9,y-1,'#5a4a90')
    rect(d,29,y-12,36,y,'#3a3040')
    # theatre
    rect(d,64,y-58,128,y,'#c8705a');[rect(d,64+i*2,y-59-i,128-i*2,y-59-i,'#f3e6d6') for i in range(9)];rect(d,64,y-58,128,y-56,'#f3e6d6')
    for q in(69,82,95,108,120): d.pieslice([q,y-52,q+6,y-44],180,360,fill=H('#ffd77a'));rect(d,q,y-48,q+6,y-36,'#ffd77a');rect(d,q+3,y-51,q+3,y-36,'#c8705a')
    rect(d,68,y-31,124,y-17,'#1a1426');[ (d.point((q,y-32),fill=H('#ffd77a' if q%4 else '#e0596b')),d.point((q,y-16),fill=H('#ffd77a' if q%4 else '#e0596b'))) for q in range(68,125,2)]
    for r,c in((y-28,'#ffc24b'),(y-22,'#fff3d6')): [rect(d,q,r,q+3,r+2,c) for q in range(74,118,6)]
    [rect(d,q,y-13,q+7,y,'#8a3040') for q in(72,84,100,112)];[rect(d,q+6,y-7,q+6,y-6,'#ffc24b') for q in(72,84,100,112)]
    # half-timbered shop
    rect(d,130,y-44,168,y,'#f3e6d6')
    for g in(130,149): [rect(d,g+i,y-45-i,g+19-i,y-45-i,'#f3e6d6') for i in range(10)];[d.point([(g+i,y-45-i),(g+19-i,y-45-i)],fill=H('#3a2430')) for i in range(10)]
    for q in range(130,169,6): rect(d,q,y-44,q,y,'#3a2430')
    [rect(d,130,q,168,q+1,'#3a2430') for q in(y-45,y-30,y-15)];[rect(d,q,r,q+4,r+7,'#ffd77a') for q in(137,149,161) for r in(y-40,y-26)];[rect(d,q,y-11,q+9,y-1,'#ffd77a') for q in(133,155)];rect(d,146,y-12,151,y,'#a83a4a')
    rect(d,170,y-54,W,y,'#e0d0b8');rect(d,170,y-56,W,y-54,'#c8b8a0');[rect(d,q,r,q+5,r+9,'#7ab0c0') for q in(174,184) for r in(y-49,y-35)];rect(d,170,y-18,W,y-14,'#5a3a6a');rect(d,173,y-12,190,y-1,'#ffd77a')
    cab(d,96,y+1);phone(d,133,y);person(d,64,y,'#e0596b');person(d,150,y,'#0f6b6b');person(d,156,y,'#ffc24b','#d8a080');spr(im,PIG,dict(g='#8a90a8',o='#d8743a'),20,y-4)
# buried finds
def coin(d,x,y): d.ellipse([x,y-3,x+4,y+1],fill=H('#ffc24b'));d.point((x+2,y-1),fill=H('#c98a20'))
def chest(d,x,y): rect(d,x,y-8,x+13,y,'#8a5a3a');rect(d,x,y-5,x+13,y-5,'#ffc24b');rect(d,x+6,y-6,x+7,y-3,'#ffc24b');[coin(d,x+q,y-8) for q in(1,5,8)]
def bottle(d,x,y): rect(d,x,y-6,x+3,y,'#4a9a80');rect(d,x+1,y-10,x+2,y-7,'#4a9a80');d.point((x+1,y-4),fill=H('#a8e0c8'))
def skull(d,x,y): rect(d,x,y-6,x+7,y-2,'#f3e6d6');rect(d,x+1,y-7,x+6,y,'#f3e6d6');rect(d,x+1,y-5,x+2,y-4,'#1a1426');rect(d,x+5,y-5,x+6,y-4,'#1a1426');rect(d,x+3,y-1,x+4,y,'#1a1426')
def mosaic(d,x,y): 
    for i in range(16):
        for j in range(5): d.point((x+i,y-j),fill=H(['#c87850','#f3e6d6','#4a7a90'][(abs(i-8)+j)%3]))
    rect(d,x-1,y+1,x+16,y+1,'#a8a0a0')
def helmet(d,x,y): d.pieslice([x,y-9,x+11,y+5],180,360,fill=H('#c98a40'));rect(d,x+4,y-13,x+8,y-9,'#c03040');rect(d,x+1,y-3,x+3,y+1,'#c98a40')
def barrel(d,x,y): rect(d,x,y-9,x+8,y,'#a86a3a');rect(d,x-1,y-7,x+9,y-2,'#a86a3a');[rect(d,x-1,q,x+9,q,'#5a4a50') for q in(y-7,y-2)]
def cellar(d,x,y,n=3): rect(d,x,y-15,x+n*12+4,y,'#17111f');d.arc([x,y-19,x+n*12+4,y-7],180,360,fill=H('#a85a44'));rect(d,x-1,y+1,x+n*12+5,y+1,'#a85a44');[barrel(d,x+4+k*12,y) for k in range(n)]
def bike(d,x,y): d.ellipse([x,y-7,x+7,y],outline=H('#c8cdd0'));d.ellipse([x+11,y-7,x+18,y],outline=H('#c8cdd0'));d.line([x+3,y-3,x+8,y-9,x+14,y-3,x+8,y-3,x+6,y-9],fill=H('#c03040'))
def roots(d,x,y): 
    for a,b in((-9,9),(-4,14),(2,11),(8,8)): d.line([x,y,x+a//2,y+b//2,x+a,y+b],fill=H('#a87850'))
def worm(d,x,y): [d.point((x+i,y+(1 if i%4<2 else 0)),fill=H('#e08a8a')) for i in range(9)]
def hole(im,d,x,y,flip=False):
    # the mouse, tucked in a little arch 26 wide
    d.ellipse([x-14,y-24,x+14,y+2],fill=H('#17111f'));rect(d,x-14,y-11,x+14,y,'#17111f');rect(d,x-14,y+1,x+14,y+1,'#8a6a5a');spr(im,MOUSE,MP,x-10,y-20,flip)
TOP=dict(country=country,suburb=suburb,high=high,towers=towers,east=east,city=city,west=west)
def finds(im,d,k,a,b):
    # a..b is the soil band (about 30 tall)
    m=a+13;lo=b-4
    if k=='country': roots(d,96,a);worm(d,24,m);ammon(d,60,lo-4);worm(d,150,lo);hole(im,d,176,lo+1);bone(d,120,lo-2)
    if k=='suburb': chest(d,20,lo);worm(d,64,m);bone(d,86,lo);hole(im,d,126,lo+1);roots(d,176,a);coin(d,160,lo)
    if k=='high': pipe(d,a+4,58,W);bottle(d,18,lo);bottle(d,25,lo);hole(im,d,48,lo+1,True);pot(d,92,lo);sewer(d,128,b-10,7);coin(d,160,lo);skull(d,176,lo)
    if k=='towers': pipe(d,a+4,0,120);bike(d,24,lo);bottle(d,72,lo);ammon(d,100,lo-3);hole(im,d,152,lo+1);coin(d,182,lo)
    if k=='east': cellar(d,54,a+17,3);sewer(d,122,a+14,7);bone(d,18,lo);skull(d,104,lo);hole(im,d,166,lo+1,True);bottle(d,34,lo)
    if k=='city': mosaic(d,58,lo);helmet(d,90,lo);pot(d,112,lo);coin(d,124,lo);hole(im,d,28,lo+1);sewer(d,156,a+14,8);skull(d,176,lo)
    if k=='west': pipe(d,a+4,74,W);cellar(d,4,a+17,4);sewer(d,88,b-11,7);hole(im,d,128,lo+1,True);pot(d,154,lo);ammon(d,178,lo-4)
def scene(k,under,sk='day'):
    im=Image.new('RGB',(W,HT));d=ImageDraw.Draw(im);sky(im,SK[sk],82);y=82
    if under:
        TOP[k](im,d,y);d=ImageDraw.Draw(im);strata(im,d,y+1,ord(k[0]));finds(im,d,k,y+6,113);tunnel(d,116,35)
    else:
        y=80;TOP[k](im,d,y);d=ImageDraw.Draw(im)
        c={'country':('#7aae72','#8aba6a'),'suburb':('#6a8a5a','#7a9e68')}.get(k,('#8a7a78','#9a8a86'))
        rect(d,0,y+1,W,115,c[0])
        if k in('country','suburb'): hedge(d,0,W,y+9,3)
        else:
            rect(d,0,y+1,W,y+9,'#a85a44');[rect(d,q,y+1+r*3,q,y+3+r*3,'#7a4034') for r in range(3) for q in range((r%2)*4,W,8)];rect(d,0,y+1,W,y+1,'#d8c8b0')
        strata(im,d,118,ord(k[0]));rect(d,0,116,W,119,'#6b5a63');rect(d,0,116,W,116,'#d8cfd0');[rect(d,x,118,x+3,120,'#3a2a35') for x in range(0,W,7)]
        finds(im,d,k,121,HT+1)
    return im
def spritetrain():
    im=Image.new('RGBA',(195,31),(0,0,0,0));d=ImageDraw.Draw(im);train(d,132,0,3);return im
def arrive():
    im=results();im.paste(skyline('day'),(0,0));d=ImageDraw.Draw(im)
    rect(d,0,144,W,186,'#f3e6d6')
    for y in range(148,186,5): d.line([0,y,W,y],fill=H('#d8c8b8'))
    for x in range(0,W,6): d.line([x,144,x,186],fill=H('#d8c8b8'))
    rect(d,0,149,W,152,'#0f6b6b');rect(d,0,144,W,145,'#ffd77a');rect(d,0,185,W,189,'#8a8296');rect(d,0,185,W,185,'#ffc24b')
    hole(im,d,150,139);return im
def arrive_gold():
    """The arrival at night, in gold, with fireworks. Only shown for a perfect 700."""
    im=arrive();p=im.load()
    night=['#140f2e','#1a1426','#2c1a4a','#4a2560'];gold=['#5a3410','#8a5a1c','#d89a2c','#ffc24b','#ffe9a8']
    # Flood the daytime sky from the top so buildings, which are gilded instead, keep their edges.
    SKY={H(c) for c in ('#4f9cc8','#78b8d8','#a0d0e0','#c8e4e4','#fff3d6')}   # the day sky and its cloud
    top=lambda c:c in SKY
    seen=set();q=[(x,0) for x in range(W)]
    while q:
        x,y=q.pop()
        if (x,y) in seen or not(0<=x<W and 0<=y<110) or not top(p[x,y]): continue
        seen.add((x,y));q+=[(x+1,y),(x-1,y),(x,y+1),(x,y-1)]
    for y in range(114):
        for x in range(W):
            if (x,y) in seen: t=y/110*3;i=min(2,int(t));p[x,y]=H(night[i+1] if (t-i)*16>B[y%4][x%4]+.5 else night[i])
            else:
                c=p[x,y];l=(c[0]*3+c[1]*6+c[2])/2550*4;i=min(3,int(l));p[x,y]=H(gold[i+1] if l-i>.5 else gold[i])
    R=random.Random(7);import math
    for _ in range(34):
        x,y=R.randrange(W),R.randrange(70)
        if (x,y) in seen: p[x,y]=H('#fff3d6')
    for cx,cy,r,c in((62,24,17,'#ff7d8e'),(97,17,13,'#ffd77a'),(142,30,18,'#7fd6b4'),(24,58,9,'#ffd77a')):
        for k in range(14):
            a=k*math.tau/14
            for d_ in range(3,r+1,2):
                x,y=round(cx+math.cos(a)*d_),round(cy+math.sin(a)*d_+(d_/r)**2*2)
                if (x,y) in seen: p[x,y]=H('#ffffff' if d_>=r-1 else c)
    return im
def home():
    im=start('day');return im
if __name__=='__main__':
    import os,sys
    o=sys.argv[1];os.makedirs(o,exist_ok=True)
    for k in('country','suburb','high','towers','east'): scene(k,False).save(f'{o}/{k}.png')
    for k in('suburb','high','east','city','west'): scene(k,True).save(f'{o}/{k}-under.png')
    spritetrain().save(f'{o}/train.png');arrive().save(f'{o}/arrive.png');arrive_gold().save(f'{o}/arrive-gold.png');home().save(f'{o}/start.png')
    m=Image.new('RGBA',(20,20));[m.putpixel((i,j),H(MP[c])+(255,)) for j,r in enumerate(MOUSE) for i,c in enumerate(r) if c in MP];m.save(f'{o}/mouse.png')
