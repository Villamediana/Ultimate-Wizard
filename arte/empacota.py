# Junta tudo num arquivo só (arte.js): cor por índice, relevo, luz e brilho, comprimidos.
import glob,os,json,zlib,base64,numpy as np
from PIL import Image,ImageDraw,ImageFont
from saida import le
S={}
_salas={l.split()[1] for l in open('salas.txt') if l.startswith('=')}
for p in sorted(glob.glob('bin/*.bin')):
    if os.path.basename(p)[:-4] in _salas or os.path.basename(p)[:-4] in ('capa','arena','retrato','ficha'): continue
    S[os.path.basename(p)[:-4]]=np.rint(le(p)*255).astype(np.uint8)
ALT={'mercado','vila','beco','arena','capa','chao_perto'}
import struct
PE={n:struct.unpack('<4i',open(f'bin/{n}.bin','rb').read(16))[3] for n in S}
PE['blocos']=17;PE['runa_p']=9;PE['roupas']=13
# salas: planta, medidas e nomes saem do mesmo arquivo do escultor
PL={};_n=None
for l in open('salas.txt'):
    l=l.rstrip('\n')
    if l.startswith('='): _n=l.split()[1];PL[_n]={'t':int(l.split()[2]),'l':[]}
    elif l.strip(): PL[_n]['l'].append(l)
ALT|=set(PL)|{n for n in S if n.split('_')[0] in ('piso','alta','baixa','meia','coluna','colunaq','toco','entulho','umbral','marco','poste','rachada','tapete','trilha','arvorea','arvoreb','moita','beira') or n in ('braseiro','caixote0','caixote1','tonel','palha','ossos','limo','cristal','estante0','estante1','estante2','tumulo','grade','trono','polvora','jarro','cama','estatua','gargula','pedestal','espelho','cogumelo','fonte','bigorna','forno','ampulheta','espeto0','espeto1','placa0','placa1','caco','trigo','cerca','poco','lanterna','lapide','sinal','banco','horta','tabua','casa0','casa1','casa2','moinho') or n.startswith('mesa')}
for k,v in {'espinho':28,'racha':34,'bau0':16,'bau1':20,'lenha':12,'altar':21}.items(): PE[k]=v
# paleta comum
am=[]
rng=np.random.default_rng(3)
for n,a in S.items():
    c=a[a[...,7]==255][:,:3]
    if len(c): am.append(c[rng.choice(len(c),min(len(c),9000),replace=False)])
am=np.concatenate(am);side=int(len(am)**.5);im=Image.fromarray(am[:side*side].reshape(side,side,3))
q=im.quantize(colors=223,method=Image.Quantize.MEDIANCUT,kmeans=2);pal=np.array(q.getpalette()[:223*3]).reshape(-1,3)
def idx(c):
    c=c.reshape(-1,3).astype(np.int32);o=np.zeros(len(c),np.uint8);w=np.array([3,5,2])
    for i in range(0,len(c),20000): o[i:i+20000]=(((c[i:i+20000,None]-pal[None])**2)*w).sum(2).argmin(1)+1
    return o
buf=bytearray();meta={}
def put(b): o=len(buf);buf.extend(b);return o
for n,a in S.items():
    N,H,W,_=a.shape;fr=[]
    for f in a:
        m=f[...,7]>100
        if not m.any(): fr.append([0,0,0,0,0]);continue
        ys=np.where(m.any(1))[0];xs=np.where(m.any(0))[0];y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1
        g=f[y0:y1,x0:x1];mm=m[y0:y1,x0:x1];al=idx(g[...,:3]).reshape(mm.shape);lum=np.clip(np.rint(g[...,0]/215*15),0,15).astype(np.uint8)
        al=np.where(g[...,7]==215,224+lum,al);al=np.where(g[...,7]==175,240+lum,al);al=np.where(mm,al,0).astype(np.uint8)
        nx=np.clip(np.rint(g[...,3]/255*15),0,15).astype(np.uint8);ny=np.clip(np.rint(g[...,4]/255*15),0,15).astype(np.uint8);nn=np.where(mm,nx<<4|ny,0).astype(np.uint8)
        bk=np.where(mm,(np.clip(np.rint(g[...,5]/255*31),0,31).astype(np.uint8)<<3)|np.clip(np.rint(g[...,6]/255*7),0,7).astype(np.uint8),0).astype(np.uint8)
        fr.append([int(x0),int(y0),int(x1-x0),int(y1-y0),put(al.tobytes()+nn.tobytes()+bk.tobytes()+(np.where(mm,g[...,8],0).astype(np.uint8).tobytes() if n in ALT else b''))])
    meta[n]={'w':W,'h':H,'f':fr}
    if PE.get(n): meta[n]['pe']=PE[n]
    if n in ALT: meta[n]['alt']=1
# letras
CH=''.join(chr(c) for c in range(32,127))+'áàâãéêíóôõúüçÁÀÂÃÉÊÍÓÔÕÚÜÇ–—…“”·×→'
def fonte(p,s,th=.5):
    F=ImageFont.truetype('fontes/'+p,s);as_,de=F.getmetrics();G={};h=as_+de
    for c in CH:
        w=max(1,round(F.getlength(c)));im=Image.new('L',(w+4,h),0);ImageDraw.Draw(im).text((1,0),c,font=F,fill=255);b=(np.array(im)>255*th)
        rows=[int(sum((1<<i) for i in range(b.shape[1]) if b[y,i])) for y in range(h)];G[c]=[w,rows]
    ys=[y for g in G.values() for y,r in enumerate(g[1]) if r];a,b=min(ys),max(ys)+1
    for g in G.values(): g[1]=g[1][a:b]
    return {'h':b-a,'g':G}
def titulo(t,s):
    F=ImageFont.truetype('fontes/Jacquard24.ttf',s);im=Image.new('L',(600,90),0);ImageDraw.Draw(im).text((10,10),t,font=F,fill=255);b=np.array(im)>127;ys=np.where(b.any(1))[0];xs=np.where(b.any(0))[0];b=b[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
    return {'w':int(b.shape[1]),'h':int(b.shape[0]),'o':put(b.astype(np.uint8).tobytes())}
fp=fonte('Tiny5.ttf',8)
def bitmap(c,linhas): # letra redesenhada à mão, alinhada pela base das maiúsculas
    base=max(y for y,r in enumerate(fp['g']['E'][1]) if r);r=[0]*fp['h']
    for i,l in enumerate(linhas): r[base-len(linhas)+1+i]=sum(1<<(x+1) for x,q in enumerate(l) if q=='#')
    fp['g'][c]=[len(linhas[0])+1,r]
bitmap('V',['#...#','#...#','#...#','.#.#.','..#..'])
def til(c,b):
    w,r=fp['g'][b];r=list(r);top=min(y for y,v in enumerate(r) if v)
    if top>=3: r[top-3]=0b00110;r[top-2]=0b01100 # onda ligada, da largura da letra
    fp['g'][c]=[w,r]
til('ã','a');til('õ','o')
def acento(c,b,cima,meio): # dois pixels de altura; maiúscula perde uma linha para caber
    w,r=fp['g'][b];r=list(r);top=min(y for y,v in enumerate(r) if v)
    if top<3: r=r[:top]+[0]+[r[top]]+r[top+2:]
    r[0]=cima;r[1]=meio;fp['g'][c]=[w,r]
for c,b in zip('áéó','aeo'): acento(c,b,0b1000,0b0100)
acento('à','a',0b0010,0b0100)
for c,b in zip('âêô','aeo'): acento(c,b,0b0100,0b1010)
acento('ú','u',0b1000,0b0100);acento('í','i',0b0100,0b0010)
for c,b in zip('ÂÊÔ','AEO'): acento(c,b,0b0100,0b1010)
for c,b in zip('ÃÕ','AO'): acento(c,b,0b00110,0b01100)
def dobra(r): return sum(3<<(2*i-1) for i in range(1,24) if r>>i&1)
fm={'h':fp['h']*2,'g':{c:[w*2,[dobra(r) for r in rows for _ in (0,1)]] for c,(w,rows) in fp['g'].items()}}
F={'m':fm,'p':fp}
T={'ultimate':titulo('Ultimate',48),'wizard':titulo('Wizard',48),'ultimate_p':titulo('Ultimate',24),'wizard_p':titulo('Wizard',24)}
z=zlib.compress(bytes(buf),9);z=z[2:-4]
o=json.dumps({'pal':pal.flatten().tolist(),'meta':meta,'fontes':F,'titulos':T,'salas':PL,'z':base64.b64encode(z).decode()},separators=(',',':'),ensure_ascii=False)
open('../jogo/arte.json','w').write(o);print('bruto',len(buf)//1024,'KB  final',len(o.encode()),'bytes')
if os.environ.get('VER'):
    im=Image.new('L',(420,120),30)
    y=2
    for k,txt in (('m','A runa brilhou. Ele não devia ter tocado.'),('m','ÁÉÇãõ 0123456789 Ultimate Wizard'),('p','FOGO + ÁGUA = VAPOR  Círculo 3 não')):
        x=4
        for c in txt:
            w,r=F[k]['g'][c]
            for j,v in enumerate(r):
                for i in range(24):
                    if v>>i&1: im.putpixel((x+i,y+j),255)
            x+=w
        y+=F[k]['h']+4
    im.resize((1260,360),0).save('/tmp/claude-1000/s/469762166550/scratchpad/f.png')
