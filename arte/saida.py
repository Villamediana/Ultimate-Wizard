# prévia: junta .bin em folha iluminada para olhar
import sys,struct,numpy as np
from PIL import Image
def le(p):
    b=open(p,'rb').read();w,h,n,_=struct.unpack('<4i',b[:16]);return np.frombuffer(b[16:],np.uint8).reshape(n,h,w,9).astype(np.float32)/255
def luz(a,L=(-.5,.6,.62),key=(1.15,1.0,.82),amb=(.42,.42,.56),bg=(.23,.2,.24),sprite=True):
    nx=a[...,3]*2-1;ny=a[...,4]*2-1;nz=np.sqrt(np.clip(1-nx*nx-ny*ny,0,1));L=np.array(L)/np.linalg.norm(L)
    if sprite: d=np.clip(nx*L[0]+ny*L[1]+nz*L[2],0,1)*(.35+.65*a[...,5]);am=a[...,5]
    else: d=a[...,5];am=.6+0*d
    c=a[...,:3]*(d[...,None]*np.array(key)+am[...,None]*np.array(amb))
    sw=np.rint((1-a[...,7])*255/40);
    for k,col in ((1,(.72,.27,.12)),(2,(1.05,.72,.3))): c=np.where((sw==k)[...,None],c*np.array(col),c)
    a=a.copy();a[...,7]=(a[...,7]>.3)
    c=c+a[...,6:7]*np.array([1.,.75,.35]);m=a[...,7:8];return c*m+np.array(bg)*(1-m)
if __name__=='__main__':
    out=sys.argv[1];z=int(sys.argv[2]);sp=sys.argv[3]=='s';rows=[]
    for p in sys.argv[4:]:
        a=luz(le(p),sprite=sp);rows.append(np.concatenate(list(a),1))
    W=max(r.shape[1] for r in rows);rows=[np.pad(r,((0,1),(0,W-r.shape[1]),(0,0)),constant_values=.12) for r in rows]
    im=np.clip(np.concatenate(rows,0),0,1);Image.fromarray((im*255).astype(np.uint8)).resize((im.shape[1]*z,im.shape[0]*z),0).save(out)
