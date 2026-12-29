# Chãos das cidades do Cooperativo: calçamento, água, gelo, lava e o desenho no meio de cada praça. Feitos por conta, no mesmo formato do escultor
import numpy as np,struct
R=np.random.default_rng(7)
def grade(w,h):y,x=np.mgrid[0:h,0:w].astype(float);return x,y
def hexc(c):return np.array([c>>16&255,c>>8&255,c&255],float)
def mist(a,b,k):k=np.clip(k,0,1)[...,None];return hexc(a)*(1-k)+hexc(b)*k if isinstance(a,int) else a*(1-k)+(hexc(b) if isinstance(b,int) else b)*k
def ruido(w,h,e,s=0):
    r=np.random.default_rng(100+s);gw,gh=max(1,round(w/e)),max(1,round(h/e));g=r.random((gh,gw));x,y=grade(w,h);x=x/w*gw;y=y/h*gh;X=x.astype(int);Y=y.astype(int);u=x-X;v=y-Y;u=u*u*(3-2*u);v=v*v*(3-2*v);a=lambda i,j:g[(Y+j)%gh,(X+i)%gw];return(a(0,0)*(1-u)+a(1,0)*u)*(1-v)+(a(0,1)*(1-u)+a(1,1)*u)*v
def fbm(w,h,e,s=0):return ruido(w,h,e,s)*.55+ruido(w,h,e/2,s+1)*.3+ruido(w,h,e/4,s+2)*.15
def voro(w,h,e,s=0,ay=.81):
    r=np.random.default_rng(300+s);gw,gh=round(w/e),round(h/(e*ay));px=r.random((gh,gw))*.72+.14;py=r.random((gh,gw))*.72+.14;pi=r.random((gh,gw));x,y=grade(w,h);x=x/w*gw;y=y/h*gh;X=x.astype(int);Y=y.astype(int);d1=np.full((h,w),9.);d2=d1.copy();ident=np.zeros((h,w))
    for j in(-1,0,1):
        for i in(-1,0,1):
            a=(X+i)%gw;b=(Y+j)%gh;d=np.hypot(X+i+px[b,a]-x,Y+j+py[b,a]-y);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));ident=np.where(m,pi[b,a],ident);d1=np.where(m,d,d1)
    return d1,d2,ident
def grava(n,c,alt=None,em=None,mask=None,k=247,rel=1.0,pe=0):
    h,w=c.shape[:2];o=np.zeros((h,w,9));o[...,:3]=np.clip(c,0,255);alt=np.zeros((h,w)) if alt is None else alt;gy,gx=np.gradient(np.pad(alt,1,mode='wrap'));gx=gx[1:-1,1:-1];gy=gy[1:-1,1:-1];o[...,3]=np.clip(128-gx*120*rel,25,230);o[...,4]=np.clip(194+gy*90*rel,25,230);o[...,5]=k;o[...,6]=0 if em is None else np.clip(em,0,255);o[...,7]=255 if mask is None else np.where(mask,255,0)
    with open(f'bin/{n}.bin','wb') as f:f.write(struct.pack('<4i',w,h,1,pe));f.write(np.rint(o).astype(np.uint8).tobytes())
    print(n,end=' ')
W,H=128,104
def laje(w,h,lw,lh,sh=.5,s=0):
    # fiadas de pedra: distância até a junta e um número por pedra
    x,y=grade(w,h);r=np.floor(y/lh);dx=(r*sh%1)*lw;u=(x+dx)%w;c=np.floor(u/lw);ex=np.minimum(u%lw,lw-1-u%lw);ey=np.minimum(y%lh,lh-1-y%lh);t=np.random.default_rng(500+s).random((int(h/lh)+2,int(w/lw)+2))[r.astype(int),c.astype(int)];return np.minimum(ex,ey),t
# ---------- vila ----------
d1,d2,i=voro(W,H,9.2,1);g=1-np.clip((d2-d1)/.20,0,1);n=fbm(W,H,18,3);c=mist(0xc8b494,0x94806c,i*.8+(n-.5)*.7)*(.86+.26*i)[...,None];folha=fbm(W,H,9,9)>.66;c=mist(c,0x5c7438,(g>.55)*.85);c=mist(c,0x5c4c40,((g>.25)&(g<=.55))*.55);lf=(ruido(W,H,2.1,20)>.93);c=mist(c,0xe08c30,(lf&(i>.4))*.95);c=mist(c,0xb84c24,(lf&(i<=.4))*.9);grava('cal_v',c,(1-g)*(1-.6*d1*d1)*1.5)
x,y=grade(W,H);b=((x//8+y//4)%2).astype(int);u=np.where(b==0,x%16,(x+8)%16);ex=np.minimum(x%8,y%4);t=np.random.default_rng(3).random((40,40))[(y//4).astype(int),(x//8+(y//4%2)*.5).astype(int)];e,t=laje(W,H,8,4,.5,2);c=mist(0xc4744c,0x8c4834,t);c=mist(c,0x5c342c,(e<1)*.8);grava('mos_v',c,(e>=1)*.8)
x,y=grade(W,H);s=(np.sin(y/104*2*np.pi*13)+1)/2;n=fbm(W,H,10,31);c=mist(0x6c4830,0x9c6c44,s*.7+(n-.5)*.7);grava('campo_v',c,s*1.6+n*.6)
def agua(n,a,b,cl,es,s,k=212,em=0,ex=1.):
    d1,d2,i=voro(W,H,17,s,.72);l=np.clip(1-(d2-d1)/.13,0,1);d3,d4,_=voro(W,H,31,s+4,.7);l2=np.clip(1-(d4-d3)/.07,0,1);f=fbm(W,H,34,s+7);c=mist(a,b,f*1.25-.12);c=mist(c,cl,l*.62*ex);c=mist(c,es,l2*.35*ex);grava(n,c,l*.5,np.full((H,W),em)+l*em,k=k,rel=.5)
agua('agua_v',0x3c84ac,0x245c84,0x7cc0d8,0xc8f0f4,3)
agua('agua_p',0x34c4c8,0x1c8cac,0x8cf0e4,0xf4fffc,11,k=236)
# lava: casca escura boiando no claro
d1,d2,i=voro(W,H,21,17,.8);cr=np.clip((d2-d1)/.24,0,1);f=fbm(W,H,20,41);c=mist(0xffd060,0xf46c1c,np.clip(cr*1.1+f*.5-.2,0,1));ca=(cr>.62)&(f>.42);c=mist(c,0x8c2c18,ca*.8);c=mist(c,0x4c1c18,(ca&(cr>.9))*.75);grava('lava_f',c,ca*1.,np.where(ca,30,120+100*(1-cr)),k=225,rel=.6)
# gelo: claro, com riscos de patim e rachas
f=fbm(W,H,40,51);d1,d2,i=voro(W,H,43,53,.7);l=np.clip(1-(d2-d1)/.035,0,1);c=mist(0xb4dcf4,0x84b8e0,f*1.3-.15);c=mist(c,0xf4fcff,l*.9);r=np.zeros((H,W))
for q in range(9):
    a=R.random()*3.14;ox,oy=R.random()*W,R.random()*H
    for z in np.linspace(-26,26,110):xx=int(ox+np.cos(a)*z+np.sin(z*.09)*6)%W;yy=int(oy+np.sin(a)*z*.7+np.cos(z*.08)*4)%H;r[yy,xx]=1
c=mist(c,0xe8f6ff,r*.75);c=mist(c,0x5c94c4,(np.roll(l,1,0)>.6)*.35);grava('gelo_l',c,l*.4,k=240)
# ---------- porto ----------
f=fbm(W,H,26,61);x,y=grade(W,H);on=np.sin((y+4*np.sin(x/128*2*np.pi*2)+7*f)*2*np.pi/8.667);c=mist(0xf4dca4,0xdcb878,f*1.1-.1+.16*on);p=ruido(W,H,1.6,71);c=mist(c,0xfff4d0,(p>.94)*.8);c=mist(c,0xb48c5c,(p<.05)*.6);co=ruido(W,H,3.2,75)>.955;c=mist(c,0xf4908c,co*.7);C=np.tile(c,(2,2,1));grava('piso_10',C,np.tile(on*.35+f,(2,2)))
f=fbm(W,H,22,81);c=mist(0xd8b078,0xb08850,f);p=ruido(W,H,2.4,83);c=mist(c,0xf0d8a4,(p>.90)*.7);grava('trilha_10',c,f*2)
d1,d2,i=voro(W,H,17,21,.78);g=1-np.clip((d2-d1)/.085,0,1);n=fbm(W,H,12,23);c=mist(0xfcf4e4,0xe0ccac,i*.75+(n-.5)*.7);c=mist(c,0xb89c78,g*.85);grava('cal_p',c,(1-g)*1.1)
x,y=grade(W,H);X=(x%16)-7.5;Y=((y%13)-6)*16/13;l1=np.abs(X)+np.abs(Y);rr=np.hypot(X,Y);c=np.broadcast_to(hexc(0xf8f8fc),(H,W,3)).copy();az=hexc(0x2c6cc0);cl=hexc(0x7cb4ec);c[(l1>7)&(l1<9.5)]=az;c[rr<4.2]=cl;c[rr<2.6]=az;c[rr<1.1]=hexc(0xf4c850);c[l1>13]=az;j=((x%16)<1)|((y%13)<1);c[j]=c[j]*.72+hexc(0xb0a898)*.28;t=np.random.default_rng(8).random((10,10))[(y//13).astype(int),(x//16).astype(int)];c=c*(.92+.10*t)[...,None];grava('mos_p',c,(~j)*.5)
e,t=laje(W,H,26 if False else 32,6.5,.5,9);x,y=grade(W,H);v=np.sin(x*.5+t*30)*.5+.5;n=fbm(W,H,7,91);c=mist(0xc09058,0x8c6038,t*.7+(n-.5)*.8);c=mist(c,0x503424,(y%6.5<1)*.9);c=mist(c,0x503424,(e<.8)*.5);pr=((x+(np.floor(y/6.5)*.5%1)*32)%32<3)&((x+(np.floor(y/6.5)*.5%1)*32)%32>=2)&(np.abs(y%6.5-3.5)<1);c=mist(c,0x3c2c28,pr*.8);grava('deck_p',c,(y%6.5>=1)*.9)
# ---------- brasa alta ----------
def hexa(w,h,e,ay=.8125):
    x,y=grade(w,h);nx=round(w/e);ny=round(h/(e*.866*ay)/2)*2;x=x/w*nx;y=y/h*ny;m=np.full((h,w),9.);m2=m.copy();ii=np.zeros((h,w));t=np.random.default_rng(12).random((ny,nx));Y=np.floor(y).astype(int);X=np.floor(x).astype(int)
    for j in(-1,0,1):
        for i in(-1,0,1):
            a=Y+j;b=X+i;cx=b+.5+(a%2)*.5;cy=a+.5;d=np.hypot(cx-x,(cy-y)*.866);q=d<m;m2=np.where(q,m,np.minimum(m2,d));ii=np.where(q,t[a%ny,b%nx],ii);m=np.where(q,d,m)
    return m2-m,ii
g,i=hexa(W,H,16);j=np.clip(1-g/.13,0,1);n=fbm(W,H,12,101);c=mist(0x7c7484,0x504858,i*.8+(n-.5)*.7);f=fbm(W,H,30,103);br=(j>.55)&(f>.60);c=mist(c,0x2c2630,(j>.35)*.85);c=mist(c,0xff8c34,br*.95);grava('cal_f',c,(1-j)*1.2,np.where(br,190,0))
x,y=grade(W,H);u=x%16;v=y%13;c=np.broadcast_to(hexc(0x6c5c5c),(H,W,3)).copy();lo=((u+v*16/13)%8<3)|((u-v*16/13)%8<3);c[lo]=hexc(0x98847c);bo=(u<1)|(v<1);c[bo]=hexc(0x2c2428);re=((np.abs(u-3)<1.1)|(np.abs(u-13)<1.1))&((np.abs(v-3)<1)|(np.abs(v-10)<1));c[re]=hexc(0xd8a058);n=fbm(W,H,14,111);c=mist(c,0xa8542c,(n>.60)*.45);grava('mos_f',c,lo*.5+re*.8)
# ---------- cidade dos livros ----------
x,y=grade(W,H);X=(x%32)-15.5;Y=((y%26)-12.5)*32/26;l1=np.abs(X)+np.abs(Y);n=fbm(W,H,22,121);v=np.abs(np.sin((x*.7+y+n*40)*.16));c=mist(0xf0f0f8,0xc4c8dc,n*.8);c=mist(c,0xa4a8c4,(v<.07)*.5);d=l1<8;c2=mist(0x6c84b8,0x4c5c94,n);c=np.where(d[...,None],c2,c);j=(np.abs(l1-8)<.8)|((x%32)<1)|((y%26)<1)|((((x+16)%32)<1)&(l1>8))|((((y+13)%26)<1)&(l1>8));c=mist(c,0x8488a8,j*.75);grava('cal_l',c,(~j)*.7)
e,t=laje(W,H,8,6.5,.5,33);c=mist(0x8c9cc4,0x5c6c9c,t);c=mist(c,0xe8f0fc,(e<1)*.75);grava('mos_l',c,(e>=1)*.7)
# ---------- o desenho no meio da praça ----------
def roseta(n,w,fn):
    h=int(w*13/16);x,y=grade(w,h);X=(x-w/2+.5)/(w/2);Y=(y-h/2+.5)/(h/2);r=np.hypot(X,Y);a=np.arctan2(Y,X);c,alt,em=fn(X,Y,r,a,w,h);grava(n,c,alt,em,mask=r<1,pe=h//2)
def f_v(X,Y,r,a,w,h):
    n=fbm(w,h,14,131);k=np.floor(r*13);seg=np.floor((a/(2*np.pi)+.5)*(6+k*5)+k*.5);t=np.random.default_rng(5).random((20,120))[k.astype(int)%20,seg.astype(int)%120];fr=((a/(2*np.pi)+.5)*(6+k*5)+k*.5)%1;j=((r*13)%1<.14)|(np.minimum(fr,1-fr)*r*6/(6+k*5)*2*w/12<.55);cores=[0xc8b08c,0xb8785c,0xc8b08c,0xc8b08c,0xd89c4c,0xc8b08c,0xb8785c];c=np.zeros((h,w,3))
    for q in range(7):c[(k%7)==q]=hexc(cores[q])
    c=c*(.80+.26*t+.14*(n-.5))[...,None];fo=np.abs(np.cos(a*4))**3*.36+.36;fl=(np.abs(r-fo)<.035)&(r>.3);c=mist(c,0x8c4428,fl*.9);c=mist(c,0x5c4438,j*.75);return c,(~j)*1.,None
def f_p(X,Y,r,a,w,h):
    c=np.broadcast_to(hexc(0xfcf8f0),(h,w,3)).copy();az=hexc(0x2468b8);cl=hexc(0x78b4e8);ou=hexc(0xf0c050);an=(a+np.pi/2)
    def pt(nn,R0,off,larg):q=(an+off)%(2*np.pi/nn);q=np.minimum(q,2*np.pi/nn-q);return r*np.cos(q)*1+r*np.sin(q)*larg<R0
    c[(r>.80)&(r<.97)]=az;q=(a*16/np.pi)%2;c[(r>.84)&(r<.93)&(q<1)]=hexc(0xfcf8f0);c[pt(8,.66,np.pi/8,2.2)]=cl;m=pt(4,.76,0,3.2);c[m]=az;lado=((an%(np.pi/2))<np.pi/4);c[m&lado]=hexc(0x4c94dc);m=pt(4,.58,np.pi/4,3.0);c[m&~pt(4,.76,0,3.2)]=ou;c[r<.13]=ou;c[r<.07]=az;j=((np.floor((X+2)*w/2)%16<1)|(np.floor((Y+2)*h/2)%13<1));c[j]=c[j]*.80;n=fbm(w,h,16,141);return c*(.90+.16*n)[...,None],(~j)*.5,None
def f_f(X,Y,r,a,w,h):
    n=fbm(w,h,12,151);c=mist(0x6c6470,0x443c4a,n);em=np.zeros((h,w));an=lambda R0,e:np.abs(r-R0)<e;fe=hexc(0x8c5c44)
    c[an(.93,.05)|an(.62,.035)|an(.26,.03)]=fe;br=an(.87,.012)|an(.57,.012)
    for k in range(8):
        t=k*np.pi/4;u=X*np.cos(t)+Y*np.sin(t);v=-X*np.sin(t)+Y*np.cos(t);c[(np.abs(v)<.035)&(u>.28)&(u<.90)]=fe;br|=((np.abs(v)<.012)&(u>.28)&(u<.60));t+=np.pi/8;u=X*np.cos(t)-0+Y*np.sin(t)-.75;v=-X*np.sin(t)+Y*np.cos(t);br|=((np.hypot(u,v)<.075)&(np.hypot(u,v)>.050))|((np.abs(v)<.012)&(np.abs(u)<.10))
    c[br]=hexc(0xffa040);em[br]=200;rb=((a*12/np.pi)%2<.22)&an(.93,.025);c[rb]=hexc(0xf0c078);return c,(~br)*.8,em
def f_l(X,Y,r,a,w,h):
    n=fbm(w,h,26,161);c=mist(0xf4f4fc,0xccd0e4,n);az=hexc(0x5470ac);cl=hexc(0x94a8d4);ou=hexc(0xe8c060);c[(r>.90)&(r<.985)]=az;c[(np.abs(r-.88)<.010)|(np.abs(r-.60)<.010)]=ou
    for k in range(12):
        t=k*np.pi/6;u=X*np.cos(t)+Y*np.sin(t);v=-X*np.sin(t)+Y*np.cos(t);g=.075;m=(np.abs(u-.74)<.10)&(np.abs(v)<g);c[m]=[hexc(q) for q in(0xb84c58,0x4c78b4,0x58986c,0xd8a448)][k%4];c[m&(np.abs(v)<.010)]=hexc(0xf8f0d8);c[(np.abs(np.abs(u-.74)-.10)<.010)&(np.abs(v)<g+.01)]=hexc(0x4c5070)
    q=(a+np.pi/2)%(np.pi/4);q=np.minimum(q,np.pi/4-q);m=(r*np.cos(q)+r*np.sin(q)*2.4<.54);c[m]=cl;c[m&(((a+np.pi/2)%(np.pi/4))<np.pi/8)]=az;c[r<.15]=ou;c[r<.115]=hexc(0xf8f4e8);j=np.abs(np.abs(X)-.0)<0;return c,None,None
roseta('ros_v',208,f_v);roseta('ros_p',176,f_p);roseta('ros_f',176,f_f);roseta('ros_l',224,f_l);print()
