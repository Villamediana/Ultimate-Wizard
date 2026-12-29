# põe no arte.json as peças das quatro cidades, cada cidade com a sua paleta de 255 cores (J['pals']). A paleta da história não muda.
# uso: python3 urbe.py            refaz tudo o que é das cidades a partir de bin/
import json,zlib,base64,struct,glob,os,re,numpy as np
from saida import le
p='../jogo/arte.json';J=json.load(open(p));buf=bytearray(zlib.decompress(base64.b64decode(J['z']),-15));W3=np.array([3,5,2])**.5
CID={1:('v_','vb_','_v'),2:('p_','pb_','_p','_10'),3:('f_','fb_','_f'),4:('l_','lb_','_l')};CHAO=re.compile(r'^(cal|mos|campo|agua|deck|lava|gelo|ros|piso|trilha)_')
def do(n):
    for g,c in CID.items():
        if CHAO.match(n):
            if any(n.endswith(s) for s in c if s[0]=='_'):return g
        elif any(n.startswith(s) for s in c if s[0]!='_'):return g
    return 0
nomes=sorted(os.path.basename(f)[:-4] for f in glob.glob('bin/*.bin'));grupos={g:[n for n in nomes if do(n)==g and (CHAO.match(n) is None or n.split('_')[1] in('v','p','f','l','10'))] for g in CID}
# tira as versões antigas: o que elas ocupavam sai junto
velhos={n for l in grupos.values() for n in l};novo=bytearray();meta={}
for n,m in J['meta'].items():
    if n in velhos or m.get('p'):continue
    fr=[]
    for x,y,w,h,*o in m['f']:
        if not w:fr.append([0,0,0,0,0]);continue
        t=w*h*(4 if m.get('alt') else 3);fr.append([x,y,w,h,len(novo)]);novo+=buf[o[0]:o[0]+t]
    meta[n]={**m,'f':fr}
# as letras do título moram no mesmo arquivo e mudam de lugar junto
for q in J['titulos'].values():t=q['w']*q['h'];o=q['o'];q['o']=len(novo);novo+=buf[o:o+t]
buf=novo;J['meta']=meta;J['pals']=[]
def paleta(c,w,k=255):
    r=np.random.default_rng(1);c=c*W3;i=[int(w.argmax())];d=((c-c[i[0]])**2).sum(1)
    for _ in range(k-1):q=int((d*w**.5).argmax());i.append(q);d=np.minimum(d,((c-c[q])**2).sum(1))
    m=c[i].copy()
    for _ in range(14):
        l=np.concatenate([((c[z:z+4000,None]-m[None])**2).sum(2).argmin(1) for z in range(0,len(c),4000)])
        for q in range(k):
            s=l==q
            if s.any():m[q]=(c[s]*w[s,None]).sum(0)/w[s].sum()
    return np.clip(np.rint(m/W3),0,255).astype(int)
for g,ns in grupos.items():
    A={n:np.rint(le('bin/'+n+'.bin')[0]*255).astype(np.uint8) for n in ns};cs=np.concatenate([a[a[...,7]>100][:,:3] for a in A.values()]);u,ct=np.unique(cs>>2,axis=0,return_counts=True);pal=paleta((u*4.+2),ct.astype(float));J['pals'].append([int(v) for v in pal.reshape(-1)]);P=pal*W3
    for n,a in A.items():
        m=a[...,7]>100;ys=np.where(m.any(1))[0];xs=np.where(m.any(0))[0];y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1;q=a[y0:y1,x0:x1];mm=m[y0:y1,x0:x1];c=q[...,:3].reshape(-1,3)*W3
        al=np.concatenate([((c[z:z+8000,None]-P[None])**2).sum(2).argmin(1)+1 for z in range(0,len(c),8000)]).reshape(mm.shape);al=np.where(mm,al,0).astype(np.uint8);v=lambda k:np.clip(np.rint(q[...,k]/255*15),0,15).astype(np.uint8)
        nn=np.where(mm,v(3)<<4|v(4),0).astype(np.uint8);bk=np.where(mm,(np.clip(np.rint(q[...,5]/255*31),0,31).astype(np.uint8)<<3)|np.clip(np.rint(q[...,6]/255*7),0,7).astype(np.uint8),0).astype(np.uint8);alt=not CHAO.match(n)
        o=len(buf);buf.extend(al.tobytes()+nn.tobytes()+bk.tobytes()+(np.where(mm,q[...,8],0).astype(np.uint8).tobytes() if alt else b''))
        J['meta'][n]={'w':a.shape[1],'h':a.shape[0],'f':[[int(x0),int(y0),int(x1-x0),int(y1-y0),o]],'pe':struct.unpack('<4i',open(f'bin/{n}.bin','rb').read(16))[3],'p':g,**({'alt':1} if alt else {})}
    print(g,len(ns),'peças')
J['z']=base64.b64encode(zlib.compress(bytes(buf),9)[2:-4]).decode();o=json.dumps(J,separators=(',',':'),ensure_ascii=False);open(p,'w').write(o);print(len(o.encode())//1024,'KB')
