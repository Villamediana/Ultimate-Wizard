import sys;sys.path.insert(0,'.')
import saida as s,numpy as np
from PIL import Image
S='/tmp/claude-1000/s/469762166550/scratchpad/'
def g(im,o,z): im=np.clip(im,0,1);Image.fromarray((im*255).astype(np.uint8)).resize((im.shape[1]*z,im.shape[0]*z),0).save(S+o)
def folha(rows,o,z):
    W=max(r.shape[1] for r in rows);g(np.concatenate([np.pad(r,((0,1),(0,W-r.shape[1]),(0,0)),constant_values=.12) for r in rows],0),o,z)
def chapa(a,bg=(.36,.32,.33)):
    sw=np.rint((1-a[...,7])*255/40);l=a[...,0]*255/215;c=a[...,:3]
    R1=np.array([[.10,.03,.08],[.30,.08,.10],[.56,.15,.10],[.85,.32,.12],[.98,.56,.24]]);R2=np.array([[.18,.08,.05],[.45,.24,.10],[.74,.45,.16],[.95,.73,.29],[1,.92,.62]])
    k=np.clip(np.searchsorted([.2,.36,.56,.76],l),0,4)
    c=np.where((sw==1)[...,None],R1[k],c);c=np.where((sw==2)[...,None],R2[k],c);c=np.where(a[...,6:7]>.5,np.array([1,.9,.55]),c);return np.where(a[...,7:8]>.3,c,np.array(bg))
A=lambda n,ix:np.concatenate([chapa(s.le('bin/'+n+'.bin')[i]) for i in ix],1)
if __name__=='__main__':
    folha([A('garoto',[0,2,4,6,12,14,22,24,32,34,42,44]),A('garoto_runa',range(10)),A('homem1',[0,10,18,26,34]+[]),A('homem2',[0,10,18,26,34]),A('mulher1',[0,10,18,26,34]),A('mulher2',[0,10,18,26,34]),A('velho',[0,10,18,26,34])],'e1.png',5)
    folha([A(f'mago{i}',[0,6,14,20,26,34,40,46,54,60,66,74,80,86,94,59]) for i in range(4)],'e2.png',4)
    folha([A('ficha',range(0,5)),A('ficha',range(5,10)),A('ficha',range(10,15)),A('ficha',range(15,20))],'e3.png',5)
    folha([A('arquimago',[0,6,13]),A('irmao',[0,9,16]),A('carroca',[0,3])],'e4.png',5)
    folha([A('rosto',[0]),A('soldado',[0,7,13,19,25,30]),A('tocha',[0,10,18,26,34])],'e5.png',5)
