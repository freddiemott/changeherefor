from art import *
import math
SK=dict(morning=['#6fa8c8','#9cc8d4','#d8dcc8','#f6d8a8','#f8b88a'],day=['#4f9cc8','#78b8d8','#a0d0e0','#c8e4e4','#e4eee0'],dusk=['#2a2a5a','#5a3f7a','#a8588a','#e87a78','#ffb27a'],night=['#0c1430','#14204a','#1e2c5c','#2c3a6a','#3c4a78'])
def rect(d,a,b,c,e,col): d.rectangle([a,b,c,e],fill=H(col))
def cloud(d,x,y,w,c='#fff3d6'):
    rect(d,x,y,x+w,y+4,c);rect(d,x+5,y-3,x+w-9,y,c);rect(d,x+10,y-6,x+w-18,y-3,c)
def semi(d,x,y,wall,roof,tudor,lit='#ffd77a'):
    # 1930s semi pair, 58 wide: hipped roof, gabled bays, central chimney
    rect(d,x+2,y-26,x+56,y,wall)
    for i in range(14): rect(d,x-1+i,y-27-i,x+59-i,y-27-i,roof)
    for i in range(0,14,3): d.line([x+1+i,y-27-i,x+57-i,y-27-i],fill=H('#7a3a34'))
    rect(d,x+26,y-50,x+32,y-38,'#8a4a3c');rect(d,x+25,y-51,x+33,y-50,'#5a2c2c')
    for q in(26,29,32): rect(d,x+q-1,y-54,x+q,y-52,'#c87850')
    for bx in(x+5,x+37):
        for i in range(9): rect(d,bx-2+i,y-27-i,bx+18-i,y-27-i,'#f3e6d6')
        for i in range(-1,8): d.point([(bx-2+i,y-28-i),(bx+18-i,y-28-i)],fill=H('#3a2430'))
        if tudor:
            for q in(4,8,12): d.line([bx+q,y-27,bx+q,y-31 if q!=8 else y-35],fill=H('#3a2430'))
        rect(d,bx-1,y-26,bx+17,y-1,'#f3e6d6' if tudor else '#b8604a')
        for wy in(y-24,y-11):
            rect(d,bx,wy,bx+16,wy+8,'#3a2430')
            for q in(1,6,11): rect(d,bx+q,wy+1,bx+q+4 if q<11 else bx+15,wy+7,lit);d.line([bx+q,wy+3,bx+q+4,wy+3],fill=H('#fff3d6'))
        rect(d,bx,y-14,bx+16,y-13,roof)
    for q,c in((24,'#0f6b6b'),(30,'#a83a4a')): rect(d,x+q,y-12,x+q+4,y,c);d.point([(x+q+1,y-10),(x+q+3,y-10)],fill=H('#ffd77a'))
def hedge(d,x0,x1,y,s=5):
    R=random.Random(x0+99)
    for x in range(x0,x1,3):
        h=s+R.randrange(3);rect(d,x,y-h,x+2,y,'#2f5a4a');d.point((x+R.randrange(3),y-h+1),fill=H('#6fa870'))
def dome(d,x,y,st='#d8c8b8',sh='#a89a98',le='#6a8a94'):
    # St Paul's, centred on x, base y
    rect(d,x-34,y-24,x+34,y,st);rect(d,x-34,y-25,x+34,y-24,sh)
    for q in range(-31,33,6): rect(d,x+q,y-19,x+q+2,y-10,sh);rect(d,x+q,y-7,x+q+2,y-1,sh)
    for s in(-1,1):
        t=x+s*28;rect(d,t-5,y-42,t+5,y-24,st);rect(d,t-2,y-38,t+2,y-29,sh);rect(d,t-3,y-47,t+3,y-42,st);rect(d,t-1,y-52,t+1,y-47,'#ffc24b')
    rect(d,x-17,y-32,x+17,y-24,st);rect(d,x-15,y-46,x+15,y-32,st)
    for q in range(-14,15,4): rect(d,x+q,y-44,x+q+1,y-34,sh)
    rect(d,x-16,y-47,x+16,y-46,sh)
    d.pieslice([x-14,y-65,x+14,y-29],180,360,fill=H(le))
    for q in(-9,-4,1,6): d.line([x+q,y-47,x+q//2,y-63],fill=H('#8aaab0'))
    rect(d,x-3,y-72,x+3,y-64,st);rect(d,x-1,y-76,x+1,y-72,'#ffc24b');rect(d,x,y-81,x,y-76,'#ffc24b');rect(d,x-2,y-79,x+2,y-79,'#ffc24b')
def bigben(d,x,y,st='#c89a68',sh='#8a6448'):
    rect(d,x,y-62,x+13,y,st)
    for q in(2,5,8,11): d.line([x+q,y-58,x+q,y],fill=H(sh))
    for q in range(y-54,y,9): rect(d,x,q,x+13,q,sh)
    rect(d,x-2,y-78,x+15,y-62,st);rect(d,x-2,y-79,x+15,y-78,'#ffc24b');rect(d,x-2,y-62,x+15,y-61,sh)
    d.ellipse([x+1,y-76,x+12,y-65],fill=H('#fff3d6'));d.line([x+6,y-71,x+6,y-74],fill=H('#1a1426'));d.line([x+6,y-71,x+9,y-70],fill=H('#1a1426'))
    for i in range(7): rect(d,x-1+i//2,y-80-i,x+14-i//2,y-80-i,'#5a6a74')
    rect(d,x+3,y-91,x+10,y-87,'#ffc24b')
    for i in range(12): rect(d,x+4+i//4,y-92-i,x+9-i//4,y-92-i,'#5a6a74')
    rect(d,x+6,y-107,x+7,y-103,'#ffc24b')
def spire(d,x,y,h,c,l): 
    for i in range(h): w=int(1+i*13/h);rect(d,x-w,y-h+i,x+w,y-h+i,c);d.point((x-w//3,y-h+i),fill=H(l))
    for q in range(y-h+14,y,7): w=int(1+(q-y+h)*13/h);d.line([x-w,q,x+w,q],fill=H(l))
def egg(d,x,y,h,c,l):
    for i in range(h):
        t=i/h;w=int(12*math.sin(min(1,.12+t*1.05)*math.pi*.62)**.8);rect(d,x-w,y-h+i,x+w,y-h+i,c)
        for q in range(-w,w+1):
            if (q+i)%8==0 or (q-i)%8==0:d.point((x+q,y-h+i),fill=H(l))
def blocks(d,y,seed,cols,win,lo,hi,W=W,p=.4):
    R=random.Random(seed);x=-4
    while x<W:
        w=R.randrange(10,20);h=R.randrange(lo,hi);rect(d,x,y-h,x+w,y,R.choice(cols))
        for a in range(x+3,x+w-2,4):
            for b in range(y-h+4,y-2,6):
                if R.random()<p: rect(d,a,b,a+1,b+2,win)
        x+=w+1
def terrace(d,x,y,n,lit='#ffd77a'):
    # Georgian stock-brick terrace
    for k in range(n):
        X=x+k*17;rect(d,X,y-44,X+16,y,'#b88a5a' if k%2 else '#a87850');rect(d,X,y-45,X+16,y-44,'#f3e6d6');rect(d,X,y-14,X+16,y,'#f3e6d6')
        rect(d,X,y-44,X,y,'#7a5440');rect(d,X+13,y-53,X+17,y-45,'#8a5a44')
        for q in(13,16): rect(d,X+q,y-56,X+q+1,y-54,'#d08858')
        for wy,h in((y-40,5),(y-30,8)):
            for q in(3,10): rect(d,X+q,wy,X+q+3,wy+h,'#3a2430');rect(d,X+q+1,wy+1,X+q+2,wy+h-1,lit if (k+q+wy)%3 else '#8ab0b8')
        rect(d,X+3,y-10,X+6,y,['#a83a4a','#1f3a5a','#0f6b6b','#2f5a3a'][k%4]);d.pieslice([X+2,y-13,X+7,y-8],180,360,fill=H(lit))
        rect(d,X+10,y-10,X+13,y-3,'#3a2430');rect(d,X+11,y-9,X+12,y-4,lit)
        for q in range(8,17,2): d.line([X+q,y-3,X+q,y],fill=H('#1a1426'))
def pub(d,x,y,lit='#ffd77a'):
    rect(d,x,y-48,x+42,y,'#8a4a3c');rect(d,x,y-50,x+42,y-48,'#f3e6d6');rect(d,x+15,y-56,x+27,y-50,'#8a4a3c');rect(d,x+18,y-54,x+24,y-51,'#f3e6d6')
    for wy in(y-43,y-31):
        for q in(4,14,24,34): rect(d,x+q,wy,x+q+5,wy+7,'#f3e6d6');rect(d,x+q+1,wy+1,x+q+4,wy+6,lit)
    rect(d,x-1,y-20,x+43,y,'#14493f');rect(d,x-1,y-20,x+43,y-15,'#0d332e');
    for q in range(8,35,3): rect(d,x+q,y-18,x+q+1,y-17,'#ffc24b')
    for q in(3,24): rect(d,x+q,y-12,x+q+13,y-4,'#ffd77a');d.line([x+q+6,y-12,x+q+6,y-4],fill=H('#14493f'));d.line([x+q,y-9,x+q+13,y-9],fill=H('#14493f'))
    rect(d,x+18,y-12,x+22,y,'#a83a4a')
    for q in(6,30,38): d.ellipse([x+q-2,y-24,x+q+2,y-20],fill=H('#e0596b'));d.point((x+q,y-23),fill=H('#ffc24b'))
    rect(d,x+44,y-34,x+52,y-33,'#1a1426');rect(d,x+46,y-32,x+53,y-23,'#ffc24b');rect(d,x+47,y-31,x+52,y-24,'#1f3a5a')
def plane(d,x,y): 
    rect(d,x-1,y-24,x+1,y,'#a89a80');d.point([(x,y-18),(x-1,y-9),(x,y-4)],fill=H('#6a5a50'));rect(d,x-6,y-1,x+6,y,'#5a4a50')
    for a,b,r in((0,-32,10),(-8,-26,7),(8,-26,7)): d.ellipse([x+a-r,y+b-r,x+a+r,y+b+r],fill=H('#3a6a4a'))
    R=random.Random(x)
    for _ in range(22): d.point((x+R.randrange(-12,13),y-R.randrange(22,41)),fill=H('#7ab070'))
def lamp(d,x,y): rect(d,x,y-22,x,y,'#1a1426');rect(d,x-2,y-28,x+2,y-23,'#ffd77a');rect(d,x-2,y-29,x+2,y-29,'#1a1426');rect(d,x-1,y-3,x+1,y,'#1a1426')
def cab(d,x,y):
    rect(d,x+6,y-13,x+22,y-7,'#1a1426');rect(d,x+1,y-8,x+31,y-3,'#1a1426');rect(d,x+8,y-12,x+13,y-8,'#a8d0d8');rect(d,x+15,y-12,x+20,y-8,'#a8d0d8');rect(d,x+11,y-15,x+16,y-14,'#ffc24b')
    for q in(6,24): d.ellipse([x+q,y-5,x+q+5,y],fill=H('#3a3040'));d.point((x+q+2,y-2),fill=H('#c8cdf0'))
    rect(d,x+30,y-7,x+31,y-5,'#ffd77a')
FOX=["o.......oo..","oo.....oooo.","ooo...oookoo",".wo...ooooow","..oooooooww.","..oooooow...","..oooooow...","..o.o..o.o..","..k.k..k.k.."]
FP=dict(o='#d8743a',w='#fff3d6',k='#1a1426')
def strata(im,d,y,seed):
    R=random.Random(seed);h=im.height
    rect(d,0,y,W,y+2,'#a8a0a0');rect(d,0,y+3,W,y+5,'#5a5058')
    cols=['#7a5a48','#6a4e48','#5e5a68','#4c4a5e','#3c3a50']
    for yy in range(y+6,h):
        t=(yy-y-6)/100*4;i=min(4,int(t))
        for x in range(W): 
            c=min(4,i+(1 if (t%1)*16>B[yy%4][x%4]+7 else 0));im.putpixel((x,yy),H(cols[c]))
    for _ in range((h-y)*W//380):
        x=R.randrange(W);yy=R.randrange(y+8,h);rect(d,x,yy,x+R.randrange(1,4),yy,R.choice(['#8a6a58','#4a3a44','#7a7488']))
def pipe(d,y,x0,x1): rect(d,x0,y,x1,y+3,'#4a7a70');d.line([x0,y+1,x1,y+1],fill=H('#7ab0a0'));[rect(d,q,y-1,q+3,y+4,'#365a54') for q in range(x0+10,x1,34)]
def sewer(d,x,y,r=9):
    d.ellipse([x-r-3,y-r-3,x+r+3,y+r+3],fill=H('#a85a44'))
    for a in range(0,360,24): d.line([x+int((r)*math.cos(math.radians(a))),y+int(r*math.sin(math.radians(a))),x+int((r+3)*math.cos(math.radians(a))),y+int((r+3)*math.sin(math.radians(a)))],fill=H('#6a3430'))
    d.ellipse([x-r,y-r,x+r,y+r],fill=H('#17111f'));d.chord([x-r,y-r,x+r,y+r],25,155,fill=H('#4a7a5a'))
def pot(d,x,y): rect(d,x+1,y-7,x+4,y-6,'#d08858');rect(d,x+2,y-5,x+3,y-5,'#d08858');d.ellipse([x-1,y-5,x+6,y+1],fill=H('#c87850'));rect(d,x,y-2,x+5,y-2,'#1a1426')
def bone(d,x,y): rect(d,x,y,x+8,y+1,'#f3e6d6');[d.point(p,fill=H('#f3e6d6')) for p in((x-1,y-1),(x-1,y+2),(x+9,y-1),(x+9,y+2))]
def ammon(d,x,y): d.ellipse([x-5,y-5,x+5,y+5],fill=H('#a8a0b0'));d.ellipse([x-3,y-3,x+3,y+3],outline=H('#5a5468'));d.point((x,y),fill=H('#5a5468'));
def tunnel(d,y,h):
    rect(d,0,y-3,W,y+h+3,'#2a2438')
    for x in range(0,W,12): rect(d,x,y-3,x+1,y+h+3,'#5a5468')
    rect(d,0,y,W,y+h,'#17111f')
    for x in range(8,W,24): rect(d,x,y+2,x+3,y+2,'#ffd77a')
    rect(d,0,y+7,W,y+7,'#3a3450')
    rect(d,0,y+h-2,W,y+h,'#8a8296')
def start(sk='morning'):
    im=Image.new('RGB',(W,422));d=ImageDraw.Draw(im);sky(im,SK[sk],300)
    cloud(d,8,46,38);cloud(d,146,28,34);cloud(d,120,176,50,'#f8e4c0')
    # distant city: where you're heading
    blocks(d,276,5,['#a898b0'],'#c8b8c0',4,14,p=0);d.pieslice([140,255,152,270],180,360,fill=H('#a898b0'));rect(d,145,250,146,256,'#a898b0');rect(d,164,244,167,276,'#a898b0');spire(d,182,276,34,'#a898b0','#b8a8bc')
    hills(im,277,4,'#8aa08a',12)
    semi(d,-12,312,'#c8705a','#a8503c',True);semi(d,56,312,'#f3e6d6','#8a4a3c',False);semi(d,124,312,'#c8705a','#a8503c',True);
    hedge(d,0,W,314,4)
    rect(d,0,314,W,341,'#6a7a5a');hedge(d,0,W,322,3)
    train(d,98,312);rect(d,162,341,W,341,'#fff3d6')
    # signal
    rect(d,180,306,181,341,'#1a1426');rect(d,177,296,184,308,'#1a1426');rect(d,179,298,182,301,'#3a3040');rect(d,179,303,182,306,'#6fe0a0')
    strata(im,d,346,3);rect(d,0,342,W,345,'#6b5a63');rect(d,0,342,W,342,'#d8cfd0')
    for x in range(0,W,7): rect(d,x,344,x+3,346,'#3a2a35')
    burrow(im,d,142,384);pot(d,86,408);bone(d,20,412)
    return im
def street(sk='morning'):
    im=Image.new('RGB',(W,132));d=ImageDraw.Draw(im);sky(im,SK[sk],76)
    cloud(d,120,30,34);blocks(d,76,2,['#90a8b8','#a0b4c0'],'#c8d8dc',20,40,p=.3)
    terrace(d,-3,76,4);pub(d,68,76);terrace(d,144,76,4);plane(d,132,76);lamp(d,126,76);cab(d,18,78)
    spr(im,FOX,FP,112,69)
    strata(im,d,77,6);pipe(d,85,0,120);sewer(d,150,88,5);pot(d,176,91)
    tunnel(d,95,34);train(d,98,99);return im
def skyline(sk='dusk',h=112,W2=W):
    im=Image.new('RGB',(W,h));d=ImageDraw.Draw(im);sky(im,SK[sk],h)
    n=sk=='night';win='#ffd77a' if sk in('dusk','night') else '#d8e8e8'
    if n:
        R=random.Random(4);[im.putpixel((R.randrange(W),R.randrange(60)),H('#fff3d6')) for _ in range(40)];d.ellipse([92,8,104,20],fill=H('#fff3d6'))
    else: cloud(d,60,20,36,'#ffd8b8' if sk=='dusk' else '#fff3d6')
    far={'dusk':['#8a5080','#9a5a86'],'night':['#28305a','#303a66'],'day':['#90b0c0','#a0bcc8'],'morning':['#a8a8b8','#b8b0b8']}[sk]
    blocks(d,h,7,far,win,24,50,p=.35)
    egg(d,52,h,62,'#5a7a94' if not n else '#2c4468','#8ab0c0');spire(d,176,h,96,'#7a98ac' if not n else '#34507a','#b8d0d8')
    near={'dusk':['#5a3f68','#6a4870'],'night':['#1c2444','#222c50'],'day':['#6a8494','#7890a0'],'morning':['#7a7a90','#888498']}[sk]
    blocks(d,h,12,near,win,10,24,p=.5)
    if n: dome(d,112,h,'#a898a0','#5a5070','#4a6478');bigben(d,14,h,'#a87e58','#5a4448')
    else: dome(d,112,h);bigben(d,14,h)
    if sk=='day': pass
    return im
def results():
    im=Image.new('RGB',(W,190));im.paste(skyline('morning'),(0,0));d=ImageDraw.Draw(im)
    strata(im,d,112,9);sewer(d,30,128,6);pipe(d,122,60,W);bone(d,70,132);pot(d,110,135);ammon(d,176,134)
    # tiled platform
    rect(d,0,141,W,189,'#2a2438');rect(d,0,144,W,186,'#f3e6d6')
    for y in range(148,186,5): d.line([0,y,W,y],fill=H('#d8c8b8'))
    for x in range(0,W,6): d.line([x,144,x,186],fill=H('#d8c8b8'))
    rect(d,0,149,W,152,'#0f6b6b');rect(d,0,144,W,145,'#ffd77a')
    train(d,118,155);rect(d,0,185,W,189,'#8a8296');rect(d,0,185,W,185,'#ffc24b')
    return im
