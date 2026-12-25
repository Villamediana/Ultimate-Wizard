# gera piloto/letras.js: letras em pixels (fontes livres do Google Fonts)
import json,numpy as np
from PIL import Image,ImageDraw,ImageFont
CH=''.join(chr(c) for c in range(32,127))+'áàâãéêíóôõúüçÁÀÂÃÉÊÍÓÔÕÚÜÇ–—…“”·×→'
def fonte(p,s):
    F=ImageFont.truetype('fontes/'+p,s);a,d=F.getmetrics();G={}
    for c in CH:
        w=max(1,round(F.getlength(c)));im=Image.new('L',(w+4,a+d),0);ImageDraw.Draw(im).text((1,0),c,font=F,fill=255);b=np.array(im)>127
        G[c]=[w,[int(sum(1<<i for i in range(b.shape[1]) if b[y,i])) for y in range(a+d)]]
    ys=[y for g in G.values() for y,r in enumerate(g[1]) if r]
    for g in G.values(): g[1]=g[1][min(ys):max(ys)+1]
    return {'h':max(ys)-min(ys)+1,'g':G}
def titulo(t,s):
    F=ImageFont.truetype('fontes/Jacquard24.ttf',s);im=Image.new('L',(600,90),0);ImageDraw.Draw(im).text((10,10),t,font=F,fill=255);b=np.array(im)>127;ys=np.where(b.any(1))[0];xs=np.where(b.any(0))[0];b=b[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
    return [''.join('#' if v else '.' for v in r) for r in b]
o={'f':{'m':fonte('Jersey15.ttf',16),'p':fonte('Tiny5.ttf',8)},'t':{'ultimate':titulo('Ultimate',24),'wizard':titulo('Wizard',24),'ultimateG':titulo('Ultimate',48),'wizardG':titulo('Wizard',48)}}
open('../piloto/letras.js','w').write('// gerado por arte/letras.py\nwindow.LETRAS='+json.dumps(o,separators=(',',':'),ensure_ascii=False)+';\n')
