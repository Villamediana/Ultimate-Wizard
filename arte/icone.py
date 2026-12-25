# ícone do app: o garoto com o manto de fogo, em pixels grandes
import sys;sys.path.insert(0,'.')
import numpy as np,saida as s
from PIL import Image
R='../android/app/src/main/res/drawable-nodpi/'
a=s.le('bin/rosto_mago.bin')[0];sw=np.rint((1-a[...,7])*255/40);l=a[...,0]*255/215;c=a[...,:3].copy()
T=np.array([[.10,.03,.08],[.30,.08,.10],[.56,.15,.10],[.85,.32,.12],[.98,.56,.24]]);B=np.array([[.18,.08,.05],[.45,.24,.10],[.74,.45,.16],[.95,.73,.29],[1,.92,.62]])
k=np.clip(np.searchsorted([.2,.36,.56,.76],l),0,4);c=np.where((sw==1)[...,None],T[k],c);c=np.where((sw==2)[...,None],B[k],c);m=a[...,7]>.3
ys=np.where(m.any(1))[0];xs=np.where(m.any(0))[0];y0=ys[0];cx=(xs[0]+xs[-1])//2
G=54;f=np.zeros((G,G,4));q=slice(y0,y0+38);w=slice(cx-20,cx+21);bl=np.dstack([c[q,w],m[q,w].astype(float)]);h_,w_=bl.shape[:2];f[G-h_:,(G-w_)//2:(G-w_)//2+w_]=bl
Image.fromarray((np.clip(f,0,1)*255).astype(np.uint8)).resize((432,432),0).save(R+'icone_frente.png')
# fundo: chama em faixas chapadas
rng=np.random.default_rng(4);b=np.zeros((G,G,3));C=np.array([[24,12,30],[64,18,38],[130,30,34],[206,72,30],[246,150,54],[253,214,122]])/255
for y in range(G):
    for x in range(G):
        d=np.hypot((x-G/2)*1.05,(y-G*.60));o=3.2*np.sin(x*.55+np.sin(y*.3)*1.6)+2.2*np.sin(x*.27-y*.35);v=(27-d+o)/27-(G*.60-y)*.004;i=int(np.clip(np.searchsorted([-.02,.12,.27,.44,.62],v),0,5));b[y,x]=C[i]
Image.fromarray((b*255).astype(np.uint8)).resize((432,432),0).save(R+'icone_fundo.png')
p=Image.open(R+'icone_fundo.png').convert('RGBA');p.alpha_composite(Image.open(R+'icone_frente.png'));p.crop((72,72,360,360)).save('/tmp/claude-1000/s/469762166550/scratchpad/icone.png')
