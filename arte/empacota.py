# Junta tudo num arquivo só (arte.js): cor por índice, relevo, luz e brilho, comprimidos.
import glob,os,json,zlib,base64,numpy as np
from PIL import Image,ImageDraw,ImageFont
from saida import le
S={}
for p in sorted(glob.glob('bin/*.bin')): S[os.path.basename(p)[:-4]]=np.rint(le(p)*255).astype(np.uint8)
ALT={'mercado','vila','beco','campo','arena','capa','chao_perto'}
PE={'garoto':(.72,.74,27),'garoto_runa':(.72,.74,27),'soldado':(.72,.74,27),'tocha':(.72,.74,27),'arquimago':(1.,.74,33),'irmao':(1.,.74,33),'ficha':(.86,.74,44),'duelistas':(.75,.74,40),'carroca':(1.,.82,27),'blocos':(.34,.80,19),'runa_p':(.10,.85,30),'roupas':(.02,.9,27)}
for n in ('homem1','homem2','mulher1','mulher2','velho','crianca','vende1','vende2','vende3'): PE[n]=(.72,.74,27)
for i in range(4): PE[f'mago{i}']=(.70,.74,25)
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
    if n in PE: cy,pi,pp=PE[n];meta[n]['pe']=round(H/2+cy*np.cos(pi)*pp)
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
F={'m':fonte('Jersey15.ttf',16),'p':fonte('Tiny5.ttf',8)}
T={'ultimate':titulo('Ultimate',48),'wizard':titulo('Wizard',48),'ultimate_p':titulo('Ultimate',24),'wizard_p':titulo('Wizard',24)}
z=zlib.compress(bytes(buf),9);z=z[2:-4]
js='// gerado por arte/empacota.py\nwindow.ARTE_PACOTE='+json.dumps({'pal':pal.flatten().tolist(),'meta':meta,'fontes':F,'titulos':T,'n':len(buf)},separators=(',',':'),ensure_ascii=False)+';\nwindow.ARTE_PACOTE.z="'+base64.b64encode(z).decode()+'";\n'
open('../piloto/arte.js','w').write(js);print('bruto',len(buf)//1024,'KB  final',len(js)//1024,'KB',{k:(v['w'],v['h']) for k,v in T.items()},F['m']['h'],F['p']['h'])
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
