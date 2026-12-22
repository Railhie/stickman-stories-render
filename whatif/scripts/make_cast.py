#!/usr/bin/env python3
"""Original Cone cast art matching approved v3 frames: wide bean head, thick ink,
dot eyes, Sam curly black hair + blue hoodie, Maya bob+headband+apron, crowd."""
import math, os, random
from PIL import Image, ImageDraw, ImageFilter
SS=2; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAST=os.path.join(ROOT,"assets","cast"); os.makedirs(CAST,exist_ok=True)
INK=(38,26,34,255); WHITE=(255,255,255,255)
FACES=["calm","shock","grin","angry","chew","smug"]
def S(v): return int(v*SS)
def bb(b): return [S(x) for x in b]
def pts(p): return [(S(x),S(y)) for x,y in p]
def ell(d,b,**k): d.ellipse(bb(b),**k)
def line(d,p,fill,w):
    d.line(pts(p),fill=fill,width=S(w),joint="curve")
    for x,y in (p[0],p[-1]): ell(d,[x-w/2,y-w/2,x+w/2,y+w/2],fill=fill)
def arc(d,b,a0,a1,fill,w): d.arc(bb(b),a0,a1,fill=fill,width=S(w))
def poly(d,p,**k): d.polygon(pts(p),**k)
def bean(cx=512,cy=732,rx=322,ry=300):
    out=[]
    for i in range(97):
        a=2*math.pi*i/96; x,y=math.cos(a),math.sin(a)
        out.append((cx+x*rx*(1+0.04*max(0,y)),cy+y*ry*(1-0.09*max(0,-y)**3-0.05*max(0,y)**3)))
    return out
def clip(base,mask_pts,draw_fn):
    layer=Image.new("RGBA",base.size,(0,0,0,0)); draw_fn(ImageDraw.Draw(layer))
    mask=Image.new("L",base.size,0); ImageDraw.Draw(mask).polygon(pts(mask_pts),fill=255)
    layer.putalpha(Image.composite(layer.getchannel("A"),Image.new("L",base.size,0),mask))
    base.alpha_composite(layer)
def face(d,f,cx=512):
    lx,rx,ey,by,my=cx-84,cx+84,772,694,874
    if f=="calm":
        line(d,[(lx-42,by+10),(lx+42,by-4)],INK,19); line(d,[(rx-42,by-4),(rx+42,by+10)],INK,19)
        for ex in(lx,rx): ell(d,[ex-15,ey-27,ex+15,ey+27],fill=INK)
        arc(d,[cx-34,my-26,cx+34,my+24],25,155,INK,13)
    elif f=="shock":
        line(d,[(lx-40,by-36),(lx+40,by-50)],INK,16); line(d,[(rx-40,by-50),(rx+40,by-36)],INK,16)
        for ex in(lx,rx):
            ell(d,[ex-35,ey-49,ex+35,ey+49],fill=WHITE,outline=INK,width=S(12))
            ell(d,[ex-11,ey-16,ex+11,ey+16],fill=INK)
        ell(d,[cx-23,my-28,cx+23,my+32],fill=(122,44,58,255),outline=INK,width=S(10))
        # sweat drop right
        poly(d,[(cx+330,620),(cx+368,700),(cx+330,730),(cx+292,700)],fill=(130,205,250,255),outline=INK,width=S(9))
    elif f=="grin":
        line(d,[(lx-40,by),(lx+40,by-14)],INK,17); line(d,[(rx-40,by-14),(rx+40,by)],INK,17)
        arc(d,[lx-43,ey-32,lx+43,ey+38],180,360,INK,19); arc(d,[rx-43,ey-32,rx+43,ey+38],180,360,INK,19)
        d.pieslice(bb([cx-68,my-70,cx+68,my+52]),0,180,fill=(122,44,58,255),outline=INK,width=S(11))
        line(d,[(cx-68,my-9),(cx+68,my-9)],INK,12)
        d.pieslice(bb([cx-30,my-2,cx+30,my+38]),0,180,fill=(240,130,140,255))
    elif f=="angry":
        line(d,[(lx-46,by-28),(lx+40,by+18)],INK,21); line(d,[(rx+46,by-28),(rx-40,by+18)],INK,21)
        for ex in(lx,rx): ell(d,[ex-13,ey-19,ex+13,ey+21],fill=INK)
        arc(d,[cx-38,my-2,cx+38,my+52],205,335,INK,13)
    elif f=="chew": # sad
        line(d,[(lx-48,by+18),(lx+42,by-30)],INK,19); line(d,[(rx+48,by+18),(rx-42,by-30)],INK,19)
        for ex in(lx,rx): ell(d,[ex-14,ey-20,ex+14,ey+24],fill=INK)
        arc(d,[cx-36,my+6,cx+36,my+58],205,335,INK,13)
        poly(d,[(cx+322,660),(cx+354,726),(cx+322,752),(cx+290,726)],fill=(130,205,250,255),outline=INK,width=S(8))
    else: # smug
        line(d,[(lx-42,by+16),(lx+42,by+2)],INK,18); line(d,[(rx-42,by+2),(rx+42,by+16)],INK,18)
        for ex in(lx,rx):
            arc(d,[ex-40,ey-30,ex+40,ey+34],180,360,INK,17)
            ell(d,[ex-12,ey+2,ex+12,ey+26],fill=INK)
        arc(d,[cx-10,my-30,cx+66,my+26],15,120,INK,13)
def head(name,f,skin,hair,hairc):
    im=Image.new("RGBA",(S(1024),S(1024)),(0,0,0,0)); d=ImageDraw.Draw(im)
    bp=bean(); poly(d,bp,fill=skin,outline=INK,width=S(17))
    # warm lower tone
    def tone(ld):
        for y in range(760,1024):
            ld.line([(0,S(y)),(S(1024),S(y))],fill=(255,196,160,int(55*(y-760)/264)))
    clip(im,bp,tone); d=ImageDraw.Draw(im)
    if hair=="curly":
        def curls(ld):
            rnd=random.Random(7)
            for i in range(15):
                t=i/14; x=512-320+640*t; y=566-74*math.sin(math.pi*t)+rnd.uniform(-8,8)
                r=78-20*abs(t-.5)*2
                ell(ld,[x-r,y-r,x+r,y+r],fill=hairc)
            for i in range(11):
                t=i/10; x=512-270+540*t; y=612-44*math.sin(math.pi*t)
                ell(ld,[x-56,y-56,x+56,y+56],fill=hairc)
        clip(im,bp,curls); d=ImageDraw.Draw(im)
        # curl ink bumps on crown
        for i in range(9):
            t=i/8; x=512-290+580*t; y=528-56*math.sin(math.pi*t)
            arc(d,[x-44,y-38,x+44,y+50],180,360,INK,10)
    elif hair=="bob":
        def bob(ld):
            ld.rectangle(bb([176,470,250,900]),fill=hairc); ld.rectangle(bb([774,470,848,900]),fill=hairc)
            ld.pieslice(bb([182,464,842,760]),180,360,fill=hairc)
            ld.rectangle(bb([182,560,842,640]),fill=hairc)
        clip(im,bp,bob); d=ImageDraw.Draw(im)
        arc(d,[210,470,814,730],198,342,(246,201,69,255),30)  # yellow headband
    elif hair=="bun":
        ell(d,[452,392,572,512],fill=hairc,outline=INK,width=S(12))
        def cap(ld): ld.pieslice(bb([182,464,842,760]),180,360,fill=hairc); ld.rectangle(bb([182,545,842,610]),fill=hairc)
        clip(im,bp,cap); d=ImageDraw.Draw(im)
    elif hair=="cap":
        def cap(ld): ld.pieslice(bb([182,464,842,760]),180,360,fill=hairc); ld.rectangle(bb([182,545,842,615]),fill=hairc)
        clip(im,bp,cap); d=ImageDraw.Draw(im)
    elif hair=="long":
        def lg(ld):
            ld.rectangle(bb([176,470,262,960]),fill=hairc); ld.rectangle(bb([762,470,848,960]),fill=hairc)
            ld.pieslice(bb([182,464,842,760]),180,360,fill=hairc); ld.rectangle(bb([182,545,842,625]),fill=hairc)
        clip(im,bp,lg); d=ImageDraw.Draw(im)
    poly(d,bp,outline=INK,width=S(15))
    face(d,f)
    im=im.resize((1024,1024),Image.LANCZOS); im.save(os.path.join(CAST,f"{name}_{f}.png"))
def clothes(name,base,kind,accent=(255,255,255,255)):
    im=Image.new("RGBA",(S(1024),S(640)),base+(255,)); d=ImageDraw.Draw(im)
    rnd=random.Random(hash(name)%999)
    for i in range(90): # painted variation
        x,y=rnd.randrange(1024),rnd.randrange(640)
        c=tuple(min(255,int(v*1.12)) if i%2 else int(v*0.88) for v in base)
        d.rectangle(bb([x,y,x+rnd.randrange(40,150),y+rnd.randrange(14,50)]),fill=c+(255,))
    # shading sides (wrap: front centre 512)
    for x in range(0,1024,8):
        k=1-0.28*abs(x-512)/512; d.rectangle(bb([x,0,x+8,640]),fill=tuple(int(v*k) for v in base)+(255,))
    if kind=="hoodie":
        # hood behind neck, zip, kangaroo pocket, cuffs shading, drawstrings
        d.pieslice(bb([392,-90,632,150]),0,180,fill=(24,74,140,255),outline=INK,width=S(10))
        line(d,[(512,30),(512,640)],(18,60,110,255),14)
        for x in(470,554): line(d,[(x,70),(x-8,190)],WHITE,13); ell(d,[x-22,182,x+6,214],fill=WHITE,outline=INK,width=S(6))
        poly(d,[(392,470),(632,470),(668,610),(356,610)],fill=(38,104,180,255),outline=INK,width=S(11))
        line(d,[(392,470),(440,540)],INK,10); line(d,[(632,470),(584,540)],INK,10)
        d.rectangle(bb([0,596,1024,640]),fill=(24,74,140,255))
    elif kind=="apron":
        poly(d,[(392,120),(632,120),(700,640),(324,640)],fill=(255,244,220,255),outline=INK,width=S(11))
        line(d,[(430,120),(470,20)],(255,244,220,255),26); line(d,[(594,120),(554,20)],(255,244,220,255),26)
        d.rectangle(bb([360,330,664,372]),fill=(246,201,69,255),outline=INK,width=S(8))
        poly(d,[(452,450),(572,450),(560,560),(464,560)],outline=INK,width=S(9))
        ell(d,[492,240,532,280],fill=(217,95,67,255),outline=INK,width=S(7))
    else:
        d.pieslice(bb([412,-70,612,110]),0,180,fill=accent,outline=INK,width=S(9))
        d.rectangle(bb([0,592,1024,640]),fill=tuple(int(v*0.7) for v in base)+(255,))
        for x in range(90,1024,170): ell(d,[x,470,x+34,504],fill=(255,255,255,255))
    # ink top/bottom
    d.rectangle(bb([0,0,1024,9]),fill=INK); d.rectangle(bb([0,631,1024,640]),fill=INK)
    im=im.resize((1024,640),Image.LANCZOS); im.save(os.path.join(CAST,f"{name}_clothes.png"))
CASTS=[
 ("sam",(255,252,248),"curly",(32,26,38,255),(47,111,178),"hoodie"),
 ("maya",(255,240,226),"bob",(40,28,36,255),(46,138,132),"apron"),
 ("crowd1",(255,240,226),"long",(40,28,36,255),(217,95,67),"top"),
 ("crowd2",(196,138,102),"curly",(30,24,32,255),(106,168,79),"top"),
 ("crowd3",(255,228,204),"bun",(90,52,34,255),(154,95,160),"top"),
 ("crowd4",(160,104,72),"cap",(28,24,30,255),(232,177,60),"top"),
 ("crowd5",(255,240,226),"cap",(70,44,30,255),(63,127,154),"top"),
]
for name,skin,hair,hairc,base,kind in CASTS:
    for f in FACES: head(name,f,skin+(255,),hair,hairc)
    clothes(name,base,kind)
print("cast done",sorted(os.listdir(CAST))[:5],len(os.listdir(CAST)))
