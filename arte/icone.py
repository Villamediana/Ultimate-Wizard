# ícone do app: o Nico com a chama na mão, dentro do túnel de tijolos
# uso: ./elenco icone && python3 icone.py mago     (ou menino)
import sys;sys.path.insert(0,'.')
import numpy as np,saida as s
from PIL import Image
G=90;V=60;yy,xx=np.mgrid[0:G,0:G].astype(float);BY=np.array([0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]).reshape(4,4)/16-.47;by=np.tile(BY,(23,23))[:G,:G]
def h(a,b):
    v=np.sin(a*127.1+b*311.7)*43758.5453;return v-np.floor(v)
def tunel(cx,cy,luz=(255,150,70),frio=(70,64,150),raio=30,torce=.8,n=9):
    X=xx-cx;Y=yy-cy;d=np.hypot(X,Y)+.01;prof=np.log(d/3.0)*2.55;row=np.floor(prof);fr=prof-row;A=(np.arctan2(Y,X)/6.2832+.5-torce*.05*prof)*n+(row%2)*.5;se=np.floor(A);fs=A-se;k=h(se%n,row)
    larg=1.15/np.maximum(4,d*6.2832/n);junta=(fr<1.1/np.maximum(4,d/2.55))|(fs<larg);c=np.where(junta,.42,(.78+.34*k)*np.where(fr>.80,1.14,np.where(fr<.30,.86,1)))
    lz=np.clip(1.12-d/raio,0,1);lz=np.round((lz+by*.10)*5)/5;fd=np.clip(1.06-np.abs(d-34)/70,.5,1)
    return np.clip(np.stack([c*(frio[q]*fd+luz[q]*np.clip(lz,0,1)*.62) for q in range(3)],-1),0,255)
def chama(im,x0,y0,k=1,vira=1):
    # gota com duas linguas, em quatro tons chapados
    for j in range(-3,int(36*k)):
        for i in range(-20,21):
            t=j/(35*k);cur=vira*np.sin(max(0,t)*2.6)*4.2*k;w=(9.6*np.sqrt(max(0,1-((t-.20)/.32)**2)) if t<.20 else 9.6*(1-(t-.20)/.80)**1.12)*k
            lin=abs(i-cur*max(0,t))/max(w,.3);i2=i+6.2*k;t2=(j-7*k)/(17*k);w2=3.3*k*(1-t2)**1.1 if 0<=t2<1 else 0;l2=abs(i2+vira*t2*2*k)/max(w2,.3) if w2>0 else 9
            v=1-min(lin,l2)
            if v<=0:continue
            alt=t*.55;c=(255,250,220) if v-alt>.50 else (255,216,104) if v-alt>.22 else (250,146,44) if v-alt>-.12 else (214,58,30)
            x,y=int(round(x0+i)),int(round(y0-j))
            if 0<=x<G and 0<=y<G:im[y,x]=(*c,255)
R={'manto':[(84,20,42),(142,32,40),(208,64,34),(246,120,44)],'fio':[(112,58,40),(182,108,42),(242,178,64),(255,232,150)],'pele':[(150,90,96),(208,142,112),(240,184,140),(255,220,176)],'cabelo':[(44,24,36),(76,42,38),(118,70,44),(164,106,62)]}
def busto(ix,dx,dy,fogo,ch=0):
    a=s.le('bin/icone.bin')[ix];sw=np.rint((1-a[...,7])*255/40);c=a[...,:3];m=a[...,7]>.3;nx=a[...,3]*2-1;ny=a[...,4]*2-1;nz=np.sqrt(np.clip(1-nx*nx-ny*ny,0,1))
    H,W=m.shape;o=np.zeros((G,G,4));pele=lambda r,g,b:r>.42 and r>g>b and b/g>.60
    for y in range(H):
        for x in range(W):
            if not m[y,x] or not(0<=y+dy<G and 0<=x+dx<G):continue
            r,g,b=c[y,x];lx=fogo[0]-dx-x;ly=-(fogo[1]-dy-y);d=np.sqrt(lx*lx+ly*ly+330);l=max(0,(nx[y,x]*lx+ny[y,x]*ly+nz[y,x]*18)/d)*max(0,1.62-d/46);t=.26+.20*max(0,ny[y,x])+.62*l;q=min(3,int(t*4))
            if sw[y,x]==1 and a[y,x,0]*255/215<.13 or sw[y,x]==0 and r<.17:cor=(30,14,34)
            elif sw[y,x]==1:cor=R['manto'][q]
            elif sw[y,x]==2:cor=R['fio'][q]
            elif pele(r,g,b):cor=R['pele'][min(3,max(1,q))] if q else R['pele'][0]
            elif b/max(g,.01)<.55 and r>.4:cor=R['fio'][q]
            else:cor=R['cabelo'][q]
            o[y+dy,x+dx]=(*cor,255)
    # contraluz azul na beirada direita
    al=o[...,3]>0
    for y in range(G):
        for x in range(G-3):
            if al[y,x] and not al[y,x+2] and al[y,x-1] and o[y,x,:3].sum()>130:o[y,x,:3]=o[y,x,:3]*.45+np.array([120,112,240])*.55
    return o
def olhos(o,pts,ol=0,alt=6):
    for x,y in pts:
        for j in range(alt):
            for i in range(4):
                if (j in(0,alt-1)) and i in(0,3):continue
                o[y+j,x+i]=(38,20,40,255)
        bx=x+(0 if ol<0 else 1);o[y+1,bx]=o[y+1,bx+1]=o[y+2,bx]=(255,252,244,255);o[y+alt-2,x+2]=(120,66,60,255)
def risco(o,pts,cor):
    for x,y in pts:o[y,x]=(*cor,255)
CFG={'menino':dict(ix=3,dx=0,dy=8,luz=(27,38),fogo=(24,44,.76),tun=(30,36),olhos=[(38,45),(48,46)],risco=[([(43,53),(44,54),(45,54),(46,54),(47,53)],(150,70,66)),([(38,43),(39,42),(40,42),(41,42)],(76,42,38)),([(48,43),(49,43),(50,43),(51,44)],(76,42,38))]),
'mago':dict(ix=7,dx=-1,dy=5,luz=(25,40),fogo=(22,47,.78),tun=(28,36),olhos=[(38,50),(47,51)],risco=[([(42,58),(43,59),(44,59),(45,59),(46,58)],(150,70,66))])}
c=CFG[sys.argv[1] if len(sys.argv)>1 else 'mago'];o=busto(c['ix'],c['dx'],c['dy'],c['luz']);olhos(o,c['olhos'],-1)
for pts,cor in c['risco']:risco(o,pts,cor)
f=np.zeros((G,G,4));chama(f,*c['fogo']);o=np.where(o[...,3:]>0,o,f)  # a chama fica atrás da aba do chapéu
R='../android/app/src/main/res/drawable-nodpi/'
Image.fromarray(np.clip(o,0,255).astype(np.uint8),'RGBA').resize((720,720),0).save(R+'icone_frente.png',optimize=True)
Image.fromarray(tunel(*c['tun']).astype(np.uint8)).resize((720,720),0).save(R+'icone_fundo.png',optimize=True)
