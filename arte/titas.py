# junta os corpos enormes (titas.cpp) num arquivo só deles, com a paleta do arte.json. uso: python3 titas.py
import json,zlib,base64,struct,glob,os,numpy as np
from saida import le
pal=np.array(json.load(open('../jogo/arte.json'))['pal']).reshape(-1,3);w=np.array([3,5,2]);buf=bytearray();meta={}
def idx(c):
    c=c.reshape(-1,3).astype(np.int32);u,inv=np.unique(c,axis=0,return_inverse=True);o=np.zeros(len(u),np.uint8)
    for i in range(0,len(u),20000):o[i:i+20000]=(((u[i:i+20000,None]-pal[None])**2)*w).sum(2).argmin(1)+1
    return o[inv.reshape(-1)]
for p in sorted(glob.glob('bin/t_*.bin')):
    n=os.path.basename(p)[:-4];A=np.rint(le(p)*255).astype(np.uint8);N,H,W,_=A.shape;fr=[]
    for f in A:
        m=f[...,7]>100;ys=np.where(m.any(1))[0];xs=np.where(m.any(0))[0];y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1;g=f[y0:y1,x0:x1];mm=m[y0:y1,x0:x1]
        al=np.where(mm,idx(g[...,:3]).reshape(mm.shape),0).astype(np.uint8);q=lambda v,k:np.clip(np.rint(v/255*k),0,k).astype(np.uint8)
        nn=np.where(mm,q(g[...,3],15)<<4|q(g[...,4],15),0).astype(np.uint8);bk=np.where(mm,q(g[...,5],31)<<3|q(g[...,6],7),0).astype(np.uint8)
        fr.append([int(x0),int(y0),int(x1-x0),int(y1-y0),len(buf)]);buf.extend(al.tobytes()+nn.tobytes()+bk.tobytes())
    meta[n]={'w':W,'h':H,'f':fr,'pe':struct.unpack('<4i',open(p,'rb').read(16))[3]}
o=json.dumps({'meta':meta,'z':base64.b64encode(zlib.compress(bytes(buf),9)[2:-4]).decode()},separators=(',',':'));open('../jogo/titas.json','w').write(o);print(len(meta),'corpos',len(o)//1024,'KB')
