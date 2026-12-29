// VIDA — o que se mexe numa cidade sem ninguém mandar: bicho, folha, brasa, neve, fumaça de chaminé e brilho na água. Nada aqui muda o jogo.
(function(){
'use strict';
const {E}=window.Sala,R=Math.random,TX=16/E,TY=13/E,TOPO=24;
// cada bicho: quadros desenhados à mão, olhando para a direita. o jeito diz como ele anda
const B={
 galinha:{c:{k:[58,34,40],b:[250,244,232],c:[214,196,186],r:[220,60,48],o:[244,168,56]},q:['....rr..|...kbbk.|k..kbboo|bkkbbbk.|kbbbbbk.|.kbbbk..|..o.o...','........|k...rr..|bk.kbbk.|kbbbbboo|.kbbbbk.|..kbbk..|..oo....'],v:.30,pula:0,medo:16,cisca:1},
 gato:{c:{k:[40,30,44],b:[214,138,70],c:[176,100,52],r:[250,226,190],o:[120,220,140]},q:['......k.k|k.....bbb|bk...kboo|kbkkkbbrk|.kbbbbbk.|.kbcbbck.|.k.k.k.k.','.......k.k|.k....bbb.|.bk..kboo.|..bkkbbrk.|..kbbbbk..|.kbcbbck..|.k..kk..k.'],v:.42,medo:9,dorme:1},
 ovelha:{c:{k:[70,56,66],b:[250,246,238],c:[212,202,204],r:[70,56,66],o:[250,250,250]},q:['..kkkkk...|.kbbbbbkk.|kbbbbbbrrk|kbcbbbbrok|kbbcbbbkk.|.kkbbkk...|..k..k....','..kkkkk...|.kbbbbbk..|kbbbbbbkkk|kbcbbbbrrk|kbbcbbbrok|.kkbbkkkk.|...kk.....'],v:.16,medo:12,cisca:1},
 pombo:{c:{k:[60,60,84],b:[160,166,190],c:[120,126,156],r:[96,170,150],o:[240,170,90]},q:['...kk.|..krko|kkbrk.|kcbbk.|.kbbk.|..oo..','......|..kkk.|kkbrro|kcbbk.|.kbbk.|..oo..'],a:['c....c.|.cc.cc.|..bbbko|...bb..','.......|..bbbko|.ccbcc.|c.....c'],v:.22,medo:24,voa:1,cisca:1},
 gaivota:{c:{k:[70,76,96],b:[252,252,255],c:[196,206,224],r:[252,252,255],o:[248,176,64]},q:['...bb.|..kbko|ccbbb.|kcbbb.|..oo..'],a:['k........k|.cbb..bbc.|...bbbb.o.|....bbbb..','..........|...bbbb.o.|.cbbbbbbc.|kc......ck'],ar:1},
 corvo:{c:{k:[18,14,26],b:[52,44,70],c:[34,28,48],r:[52,44,70],o:[150,140,150]},q:['...kk.|..kbkoo|kkbbk.|kcbbk.|.kbbk.|..kk..','......|..kkk.|kkbbkoo|kcbbk.|.kbbk.|..kk..'],a:['k....k.|.cc.cc.|..bbbko|...bb..','.......|..bbbko|.ccbcc.|k.....k'],v:.24,medo:26,voa:1,cisca:1},
 caranguejo:{c:{k:[120,30,30],b:[240,94,66],c:[204,62,48],r:[255,236,220],o:[40,24,30]},q:['bb.....bb|b.o.o.b..|.kbbbbbk.|.cbbbbbc.|k.k.k.k.k','.bb...bb.|.b.o.o.b.|.kbbbbbk.|.cbbbbbc.|.k.k.k.k.'],v:.5,medo:20,lado:1},
 rato:{c:{k:[46,38,46],b:[122,108,112],c:[92,80,88],r:[230,160,160],o:[20,14,20]},q:['.....kk..|..kbbbok.|rkbbbbbkr|r.k.k.k..','.....kk..|..kbbbok.|rkbbbbbkr|r..kk.k..'],v:.72,medo:30},
 raposa:{c:{k:[110,116,150],b:[250,252,255],c:[214,222,240],r:[250,252,255],o:[40,44,70]},q:['........k.k|.........bbb|kk......bobk|bbkkkkkkbbb.|kbbbbbbbbk..|.kcbbbbbck..|..k.k..k.k..','.......k.k.|kk......bbb|bbk.....bobk|kbkkkkkbbbb.|.kbbbbbbbk..|..kcbbbck...|...kk..kk...'],v:.5,medo:26},
 coelho:{c:{k:[140,146,176],b:[254,254,255],c:[222,228,242],r:[250,190,200],o:[60,50,80]},q:['...kk..|..bkb..|..bbbo.|kbbbbk.|bcbbbk.|.k..kk.','...k.k.|...bkb.|..bbbo.|.bbbbk.|kbcbbk.|k....k.'],v:.55,medo:28,salta:1},
 borboleta:{c:{k:[60,40,60],b:[255,196,90],c:[240,130,60]},q:['.....'],a:['bb.bb|bckcb|.bkb.|b.k.b','.....|.bkb.|.ckc.|..k..'],bo:1},
 coruja:{c:{k:[84,66,70],b:[214,192,166],c:[164,136,120],r:[250,240,220],o:[250,190,60]},q:['k....k|kbbbbk|bokkob|brccrb|cbbbbc|cbrrbc|.kookk','k....k|kbbbbk|bkkkkb|brccrb|cbbbbc|cbrrbc|.kookk'],poste:1}};
// de onde sai fumaça, contado do pé da construção, em pixels
const CHAM={v_chale1:[[21,-56]],v_chale2:[[-25,-56]],v_casa1:[[20,-68]],v_casa2:[[22,-92]],v_casa3:[[-35,-69]],v_taverna:[[29,-100]],v_oficina:[[-22,-67]],p_casa3:[[24,-56]],f_casa1:[[24,-53]],f_casa2:[[-26,-64]],f_casa3:[[0,-55]],f_oficina:[[-22,-67]],f_fornalha:[[-56,-101],[56,-101],[0,-95]],l_casa1:[[14,-77]],l_casa2:[[14,-89]],l_casa3:[[16,-75]],l_casa4:[[-12,-85],[38,-78]]};
const PRONTO=new Map(),cor=c=>c.map(v=>v/255);let uso=0;
// os desenhos viram pontos de cor na primeira vez. ocupam as últimas casas da tabela
function figura(P,n,ar,q,esp){const k=n+(ar?'a':'q')+q+(esp?'e':'');let g=PRONTO.get(k);if(g)return g;const D=B[n];if(!D.t){D.t={};for(const l in D.c)D.t[l]=P.extra(699-uso++,...cor(D.c[l]));}const l=(ar?D.a:D.q)[q].split('|'),h=l.length,w=Math.max(...l.map(s=>s.length)),d=new Uint16Array(w*h);l.forEach((s,y)=>[...s].forEach((c,x)=>{if(D.t[c])d[y*w+(esp?w-1-x:x)]=D.t[c];}));g={w,h,d};PRONTO.set(k,g);return g;}
const C_=v=>v.C.claro||0;
class Vida{
  constructor(C){this.C=C;const v=this.v=C.pl.vida||{},M=C.M,l=this.l=[];this.t=(R()*999)|0;this.cham=[];for(const [n,x,y] of C.pl.casas)for(const [a,b] of CHAM[n]||[])this.cham.push([x*16+8+a,TOPO+y*13+6+b,/^f_forn/.test(n)?2:1]);
    const L=C.L,ok=(x,y)=>L.livre(x,y,{r:3}),postes=C.pl.casas.filter(c=>/poste$/.test(c[0])),pts=Object.values(M.p);
    for(const n of v.bichos||[]){const D=B[n];if(D.poste){const p=postes[(R()*postes.length)|0];if(p)l.push({fig:1,n,x:(p[1]+.5)*TX,y:(TOPO+(p[2]+.5)*13+1)/E,z:27,esp:R()<.5,t:R()*200|0,fixo:1});continue;}
      for(let k=0;k<60;k++){const x=R()*M.W,y=R()*M.H;if(!ok(x,y)||pts.some(p=>Math.hypot(p[0]-x,p[1]-y)<12))continue;l.push({fig:1,n,x,y,x0:x,y0:y,esp:R()<.5,t:R()*200|0,z:0,pausa:R()*120|0});break;}}
    if(v.folha||v.gaivota)for(let k=0;k<4;k++){const x=R()*M.W,y=R()*M.H;l.push({fig:1,n:'borboleta',bo:1,x,y,x0:x,y0:y,z:10,t:R()*200|0,s:R()*9,vx:0,vy:0});}
    for(let k=0;k<(v.gaivota|0);k++)l.push({fig:1,n:'gaivota',ceu:1,x:R()*M.W,y:M.H*(.45+R()*.5),vx:(.5+R()*.5)*(R()<.5?-1:1),z:46+R()*26,t:R()*99|0,s:R()*9});}
  // o bicho decide para onde vai. perto de gente ele sai; se voa, voa
  anda(b){const D=B[b.n],m=this.C.eu;b.t++;if(b.fixo){b.q=(b.t%130)<8?1:0;return;}
    // a borboleta vai aos trancos, de um lado para o outro, e dorme de noite
    if(b.bo){b.ar=1;b.q=(b.t>>1)&1;b.fora=C_(this)>.5;if(b.t%26===0){b.vx=(R()-.5)*.8+(b.x0-b.x)*.006;b.vy=(R()-.5)*.6+(b.y0-b.y)*.006;}b.x+=b.vx;b.y+=b.vy;b.z=11+Math.sin(b.t*.21+b.s)*4;b.esp=b.vx<0;return;}
    if(b.ceu){b.x+=b.vx;b.y+=Math.sin(b.t*.02+b.s)*.10;b.esp=b.vx<0;b.ar=1;b.q=(b.t+b.s*7|0)%52<26?(b.t>>2)&1:1;const W=this.C.M.W;if(b.x<-30)b.x=W+28;if(b.x>W+30)b.x=-28;return;}
    if(b.foge>0){b.foge--;if(D.voa){b.ar=1;b.q=(b.t>>1)&1;b.x+=b.vx;b.y+=b.vy;b.z=Math.min(60,b.z+1.5);if(b.foge<=0){const p=[b.x0,b.y0];b.x=p[0];b.y=p[1];b.volta=60;b.z=60;}return;}}
    if(b.volta>0){b.volta--;b.z=b.volta;b.ar=1;b.q=(b.t>>2)&1;if(!b.volta){b.ar=0;b.z=0;b.pausa=60;}return;}
    const X=b.x-m.x,Y=b.y-m.y,d=Math.hypot(X,Y);if(d<(D.medo||0)&&m.anda&&!(b.foge>0)){const a=Math.atan2(Y,X)+(R()-.5);b.foge=D.voa?70:26;const v=D.voa?1.5:1.1;b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v*(D.voa?.7:1);b.pausa=0;b.vai=null;b.esp=b.vx<0;}
    if(b.pausa>0){b.pausa--;b.q=D.cisca&&(b.t%46)<9?1:0;if(D.dorme&&b.t%3000>1500)b.pausa++;return;}
    let vx=b.vx||0,vy=b.vy||0;if(!(b.foge>0)){if(!b.vai){const a=R()*6.28,r=8+R()*26;b.vai=[b.x0+Math.cos(a)*r,b.y0+Math.sin(a)*r*.7*(D.lado?.25:1)];}const u=b.vai[0]-b.x,w=b.vai[1]-b.y,l=Math.hypot(u,w)+.01;if(l<2||(b.pr|0)>8){b.vai=null;b.pr=0;b.pausa=50+R()*200;b.vx=b.vy=0;return;}vx=b.vx=u/l*D.v;vy=b.vy=w/l*D.v;b.esp=vx<0;}
    if(this.C.L.livre(b.x+vx,b.y+vy,{r:3})){b.x+=vx;b.y+=vy;}else{b.pr=(b.pr|0)+1;if(b.foge>0)b.foge=1;}b.q=(b.t>>(b.foge>0?1:3))&1;b.z=D.salta&&(b.t%12)<6?3:0;}
  passo(){const C=this.C,v=this.v,V=C.V,P=C.P,{W}=P,H=P.Hy,cx=V.cx,cy=V.cy,t=++this.t;for(const b of this.l)this.anda(b);const lev=P.leve?2:1;
    if(t%(5*lev)===0)for(const [x,y,f] of this.cham){if(x<cx-20||x>cx+W+20||y<cy-10||y>cy+H+30)continue;P.solta({x:x+(R()-.5)*4,y,vx:3+R()*5,vy:-9-R()*7,v:1.9+R(),r:f>1?.42:.70,gg:f>1?.36:.68,b:f>1?.40:.72,f:.8,s:2});if(f>1&&R()<.6)P.solta({x:x+(R()-.5)*8,y,vx:(R()-.5)*14,vy:-26-R()*30,v:1+R(),r:1,gg:.55,b:.18,f:.8,l:.05});}
    const cai=(n,o)=>{if(t%(n*lev)===0)P.solta({x:cx+R()*(W+60)-10,y:cy-4+R()*H*.5,s:1,f:.3,...o()});};
    if(v.folha)cai(9,()=>{const q=[[.95,.58,.18],[.86,.36,.16],[.98,.78,.30]][R()*3|0];return{vx:-14-R()*12,vy:12+R()*10,v:3.4,r:q[0],gg:q[1],b:q[2],s:2};});
    if(v.neve)for(let k=0;k<(lev>1?1:2);k++)cai(2,()=>({vx:-5-R()*9,vy:16+R()*14,v:4,r:.96,gg:.98,b:1,s:R()<.25?2:1}));
    if(v.folhaL)cai(70,()=>({vx:-20-R()*10,vy:8+R()*8,v:4,r:.98,gg:.95,b:.82,s:2}));
    if(v.cinza){cai(5,()=>({x:cx+R()*W,y:cy+R()*H,vx:(R()-.5)*10,vy:-10-R()*16,v:2.2,r:1,gg:.45+R()*.3,b:.14,l:.02}));cai(8,()=>({vx:-6-R()*6,vy:9+R()*8,v:4,r:.42,gg:.38,b:.42}));}
    // rajada: uns riscos claros atravessam a tela, e as folhas vão junto
    if(!v.cinza){if(this.raj>0){this.raj--;if(t%3===0)P.solta({x:cx+W+6,y:cy+R()*H,vx:-150-R()*70,vy:(R()-.5)*14,v:1.1,r:.94,gg:.97,b:1,f:.34,s:1,risco:.10});if(v.folha&&t%4===0)P.solta({x:cx+W+4,y:cy+R()*H,vx:-90-R()*50,vy:(R()-.5)*30,v:1.8,r:.92,gg:.52+R()*.2,b:.2,f:.8,s:2});}else if(R()<.004)this.raj=26+R()*26|0;}
    // vaga-lume, só de noite e onde tem mato
    if(v.folha&&C_(this)>.5&&t%(9*lev)===0){const x=cx+R()*W,y=cy+R()*H;P.solta({x,y,vx:(R()-.5)*14,vy:(R()-.5)*10-2,v:1.6+R(),r:.86,gg:1,b:.42,f:1.2,l:.05,s:1});}
    // brilho na água que está na tela
    const ag=C.L.agua;if(ag&&t%(2*lev)===0)for(let k=0;k<5;k++){const x=cx+R()*W,y=cy+R()*H,i=((y/E)|0)*C.M.W+((x/E)|0);if(!ag[i])continue;if(C.pl.quente){if(R()<.35){P.solta({x,y,vx:(R()-.5)*16,vy:-18-R()*26,g:46,v:.8+R()*.6,r:1,gg:.62,b:.2,f:.6,l:.04});P.luz(x,y,.6,.22,.05,.5);}}else P.solta({x,y,vx:0,vy:0,v:.35+R()*.3,r:1,gg:1,b:1,f:0,s:1,risco:.0});}}
  // o que entra na fila de desenho da cidade
  lista(){const V=this.C.V,{W}=this.C.P,H=this.C.P.Hy,o=[];for(const b of this.l){if(b.fora)continue;const x=b.x*E,y=b.y*E;if(x<V.cx-20||x>V.cx+W+20||y-b.z<V.cy-24||y-b.z>V.cy+H+20)continue;o.push(b);}return o;}
}
Object.assign(Vida,{figura,B,CHAM});window.Vida=Vida;
})();
