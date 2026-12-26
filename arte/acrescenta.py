# põe um desenho novo no arte.json sem refazer a paleta: nenhum desenho que já existe muda de cor
# uso: python3 acrescenta.py casal [outros…]   nome:alt guarda também a altura (móvel de sala)
import sys,json,zlib,base64,struct,numpy as np
from saida import le
p='../jogo/arte.json';J=json.load(open(p));pal=np.array(J['pal']).reshape(-1,3);buf=bytearray(zlib.decompress(base64.b64decode(J['z']),-15))
def idx(c):
    c=c.reshape(-1,3).astype(np.int32);w=np.array([3,5,2]);o=np.zeros(len(c),np.uint8)
    for i in range(0,len(c),20000):o[i:i+20000]=(((c[i:i+20000,None]-pal[None])**2)*w).sum(2).argmin(1)+1
    return o
for n in sys.argv[1:]:
    n,_,alt=n.partition(':')
    A=np.rint(le('bin/'+n+'.bin')*255).astype(np.uint8);N,H,W,_=A.shape;fr=[]
    for f in A:
        m=f[...,7]>100
        if not m.any():fr.append([0,0,0,0,0]);continue
        ys=np.where(m.any(1))[0];xs=np.where(m.any(0))[0];y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1;g=f[y0:y1,x0:x1];mm=m[y0:y1,x0:x1]
        al=idx(g[...,:3]).reshape(mm.shape);lum=np.clip(np.rint(g[...,0]/215*15),0,15).astype(np.uint8);al=np.where(g[...,7]==215,224+lum,al);al=np.where(g[...,7]==175,240+lum,al);al=np.where(mm,al,0).astype(np.uint8)
        nx=np.clip(np.rint(g[...,3]/255*15),0,15).astype(np.uint8);ny=np.clip(np.rint(g[...,4]/255*15),0,15).astype(np.uint8);nn=np.where(mm,nx<<4|ny,0).astype(np.uint8)
        bk=np.where(mm,(np.clip(np.rint(g[...,5]/255*31),0,31).astype(np.uint8)<<3)|np.clip(np.rint(g[...,6]/255*7),0,7).astype(np.uint8),0).astype(np.uint8)
        fr.append([int(x0),int(y0),int(x1-x0),int(y1-y0),len(buf)]);buf.extend(al.tobytes()+nn.tobytes()+bk.tobytes()+(np.where(mm,g[...,8],0).astype(np.uint8).tobytes() if alt else b''))
    J['meta'][n]={'w':W,'h':H,'f':fr,'pe':struct.unpack('<4i',open(f'bin/{n}.bin','rb').read(16))[3]};
    if alt:J['meta'][n]['alt']=1
    print(n,N,'quadros')
J['z']=base64.b64encode(zlib.compress(bytes(buf),9)[2:-4]).decode()
o=json.dumps(J,separators=(',',':'),ensure_ascii=False);open(p,'w').write(o);print(len(o.encode())//1024,'KB')
