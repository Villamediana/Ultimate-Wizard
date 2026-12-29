// FORMAS — a magia cresce e vira bicho. Cada figura olha para a direita e é girada na direção do tiro, pixel por pixel.
// tons: a contorno, b escuro, c médio, d claro, e quase branco, o olho, k boca, y bico ou chifre
(function(){
'use strict';
const T=t=>{const l=t.trim().split('\n').map(x=>x.trim()),w=Math.max(...l.map(x=>x.length));return{w,h:l.length,l:l.map(x=>x.padEnd(w,'.'))};};
const iguala=q=>{const h=Math.max(...q.map(g=>g.h)),w=Math.max(...q.map(g=>g.w));for(const g of q){while(g.l.length<h)g.l.push('.'.repeat(g.w));g.l=g.l.map(x=>x.padEnd(w,'.'));g.h=h;g.w=w;}};
const F={
dragao:[T(`
......aa..............
.aa..ayya.............
.ayaa.ayyaa...........
..ayyaaayybaaa........
.aabbccccccccbaa......
abbccddddccobccba.....
.abcddeeddccccccbaaa..
aabcdeeeeddccccccccba.
abccdeeedddcbaakayaka.
.abcddeddccbakkkkk....
aabccddddcbakkk.......
abbcccdddccbakkayak...
..aabbccccccbaaaaaba..
....aaabbcccccccccba..
.......aaaabbbbbaaa...
...........aaaaa......`),T(`
......aa..............
.aa..ayya.............
.ayaa.ayyaa...........
..ayyaaayybaaa........
.aabbccccccccbaa......
abbccddddccobccba.....
.abcddeeddccccccbaaa..
aabcdeeeeddcccccccccba
abccdeeedddccccccccba.
.abcddeddccbakayakaya.
aabccddddccbaaaaaaaaa.
abbcccdddcccccccccccba
..aabbccccccccccccbaa.
....aaabbbcccccbaaa...
.......aaaaaaaaa......`)],
serpente:[T(`
...aaaaa....
.aabccccba..
abccdddcoba.
abcddeeddccb
abcddeedcakk
abccddddccba
.aabbcccbaa.
...aaaaa....`)],
punho:[T(`
.....aaaaaaaa....
..aaabccccccbaa..
.abbbcddabddddcba
abccccddabddddcba
abccccddaaaaaaaba
abcccccdabddddcba
abccccddabddddcba
abccccddaaaaaaaba
abbcccccabddddcba
.abbcccaaaaaaaaa.
..aabbcddddcbaa..
....aaaaaaaaa....`)],
cristal:[T(`
...aaa...............
.aabccbaaa...........
abccddddccbaaaa......
abcddeeeddddccbbaaaa.
bcddeeeeeeeeddddccbba
abcdddeeedddccccbaaa.
abbcccddccccbaaa.....
.aabbcccbaaa.........
...aaaaa.............`)],
carneiro:[T(`
....aaaaaa..........
..aayyyyyyaa........
.ayyyaaaayyya.......
.ayyaaaaa.ayyaaaaa..
ayyaayyyya.ayybccbaa.
ayyaayaaya.ayybccocba
ayyaaya.aa.ayybddccdb
.ayyayyaaaayybddddddb
.aayyayyyyyyabddddccb
abccayyyyyaabccdddcba
abcccaaaaabccccccakb.
.abbccccccccccccbaa..
..aaabbbccccbbaaa....
.....aaaaaaaa........`)],
touro:[T(`
..............yya.....
.....aaaa....ayya.....
...aabccbaa.ayya......
..abbccccccaayyaaa....
.abbccdddccbayybccbaa.
abbccddddddccbbccoccba
abccddddddddccccccccdb
abccdddddddddccccddddb
abccddddddddccccccccdb
abbccddddddccbbccoccba
.abbccdddccbayybccbaa.
..abbccccccaayyaaa....
...aabccbaa.ayya......
.....aaaa....ayya.....
..............yya.....`)]};
for(const k in F)iguala(F[k]);
// cores de cada elemento, do contorno ao brilho; o = olho, k = boca, y = chifre, bico
const COR={fogo:{a:[.26,.02,.05],b:[.60,.10,.06],c:[.90,.30,.07],d:[1,.56,.14],e:[1,.82,.38],o:[1,1,1],k:[.22,.02,.04],y:[1,.88,.50]},
 azul:{a:[.03,.05,.28],b:[.09,.20,.64],c:[.18,.46,.96],d:[.44,.76,1],e:[.86,.98,1],o:[1,1,.70],k:[.03,.03,.20],y:[.88,.96,1]},
 agua:{a:[.02,.08,.26],b:[.06,.22,.54],c:[.14,.42,.80],d:[.36,.68,.94],e:[.80,.96,1],o:[1,1,.86],k:[.03,.05,.18],y:[.8,.96,1]},
 ar:{a:[.05,.20,.22],b:[.18,.46,.44],c:[.40,.74,.66],d:[.68,.94,.84],e:[1,1,1],o:[.06,.20,.22],k:[.08,.2,.2],y:[1,.88,.46]},
 terra:{a:[.16,.10,.10],b:[.34,.25,.21],c:[.54,.42,.32],d:[.72,.60,.46],e:[.90,.82,.66],o:[1,.90,.40],k:[.12,.06,.05],y:[.92,.86,.70]},
 cristal:{a:[.20,.16,.30],b:[.42,.34,.56],c:[.66,.54,.80],d:[.88,.78,.96],e:[1,1,1],o:[1,1,1],k:[0,0,0],y:[1,1,1]},
 magma:{a:[.14,.05,.05],b:[.28,.12,.10],c:[.46,.18,.10],d:[.98,.42,.08],e:[1,.86,.36],o:[1,1,.70],k:[.10,.02,.02],y:[1,.62,.18]}};
// quem é a magia em cada nível: [figura, cor, tamanho, balanço do rabo]. água e vento não viram bicho: são lâminas, jatos e discos, do Encanto
const TIRO=[[null,null,['serpente','fogo',1.3,1.4],['dragao','fogo',1.4,.5],['dragao','azul',1.65,.5]],[1,1,1,1,1],[1,1,1,1,1],[null,['punho','terra',1.05,0],['cristal','cristal',1.25,0],['carneiro','terra',1.35,0],['touro','magma',1.6,0]]];
// desenha a figura g com centro em x,y apontando para (ux,uy). pt pinta um ponto do palco
function figura(pt,nome,cor,x,y,ux,uy,o={}){const q=F[nome],g=q[(o.quadro||0)%q.length],C=COR[cor],e=o.e||1,al=o.a??1,bal=o.bal||0,t=o.t||0,fl=ux<-.05?-1:1,R=Math.ceil(Math.hypot(g.w,g.h)*e/2)+1,cx=g.w*(o.eixo??.5),cy=g.h/2,ie=1/e;
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const u=(i*ux+j*uy)*ie+cx;if(u<0||u>=g.w)continue;let v=(-i*uy+j*ux)*ie*fl;if(bal)v+=Math.sin(u*.42-t*16)*bal*(1-u/g.w);v+=cy;if(v<0||v>=g.h)continue;const c=g.l[v|0][u|0];if(c==='.')continue;const k=C[c];if(k)pt(x+i,y+j,o.luz?[Math.min(1,k[0]*o.luz),Math.min(1,k[1]*o.luz),Math.min(1,k[2]*o.luz)]:k,al);}}
// corpo comprido que segue o rastro do tiro: dragão e serpente
function corpo(pt,ras,cor,larg,t,o={}){const C=COR[cor],n=ras.length;for(let i=0;i<n-1;i++){const u=i/n,[x,y]=ras[i],[X,Y]=ras[i+1],dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)+.01,nx=-dy/l,ny=dx/l,m=Math.ceil(l/1.4);for(let k=0;k<m;k++){const f=k/m,w=larg*(.25+.75*(u+f/n)),of=Math.sin((i+f)*.9-t*14)*2.6*(1-u*.6),cx=x+dx*f+nx*of,cy=y+dy*f+ny*of;for(let j=-Math.ceil(w);j<=w;j++){const d=Math.abs(j)/w;pt(cx+nx*j,cy+ny*j,d>.82?C.a:d>.5?C.b:(i*3+k)%4===0?C.d:C.c,1);}
    if(k===0&&i%2===1){const es=w+2+(o.asa&&i>n*.5&&i<n*.72?5+3*Math.sin(t*20):0);for(const s of [-1,1])for(let j=w;j<es;j++)pt(cx+nx*s*j-dx/l*(j-w)*.6,cy+ny*s*j-dy/l*(j-w)*.6,j>es-1.5?C.d:C.c,1);}}}}
// ---------- usos ----------
const tem=(el,nv)=>!!(TIRO[el]&&TIRO[el][nv-1]);
function tiro(P,p,X,Y,ux,uy,t,b){if(p.el===1||p.el===2)return window.Encanto.tiro(P,p,X,Y,ux,uy,t,b);const nv=p.nv||2,[g,c,e,bal]=TIRO[p.el][nv-1],pt=(x,y,k,a)=>P.pontoD(x,y,k,a,b+4),cor=p.azul?'azul':p.magma?'magma':c,es=e*Math.max(.7,Math.min(1.25,(p.t||1)/[1,1,1,1.45,1.7][nv-1]));
  if(g==='dragao'&&p.ras&&p.ras.length>2)corpo(pt,p.ras,cor,nv>4?5.6:4.2,t,{asa:nv>4});if(g==='serpente'&&p.ras)corpo(pt,p.ras,cor,2.2,t);
  figura(pt,g,cor,X,Y,ux,uy,{e:es,t,bal,quadro:(t*9)|0,luz:p.el===0?1.05:1});}
// a cabeça do bicho na mão de quem segura o jato
const CABECA=[['dragao','fogo'],0,0,['carneiro','terra']];
function boca(P,el,nv,x,y,ux,uy,t,b){if(el===1||el===2)return window.Encanto.boca(P,el,nv,x,y,ux,uy,t,b);if(nv<4)return;const [g,c]=CABECA[el],cor=el===0&&nv>4?'azul':c;figura((X,Y,k,a)=>P.pontoD(X,Y,k,a,b),g,cor,x+ux*(el?12:nv>4?20:18),y+uy*(el?10:17),ux,uy,{e:nv>4?1.3:1.05,t,quadro:0,eixo:.42});}
// bichos rodando em volta de um ponto: redemoinhos, escudos
function ronda(P,g,c,x,y,rx,ry,n,a0,o={}){for(let q=0;q<n;q++){const a=a0+q*6.283/n,s=o.s||1,X=x+Math.cos(a)*rx,Y=y+Math.sin(a)*ry,dx=-Math.sin(a)*s,dy=Math.cos(a)*s*ry/rx,l=Math.hypot(dx,dy)||1;figura((i,j,k,z)=>P.pontoD(i,j,k,z,Y+(o.b??10)),g,c,X,Y-(o.z||0),dx/l,dy/l,{e:o.e||.6,t:o.t||0,bal:o.bal||0,quadro:o.quadro||0,a:o.a});}}
// a mão de pedra que sai do chão: h de 0 a 1 é quanto já subiu
function mao(P,x,y,h,e,cor){const g=F.punho[0],C=COR[cor],W=Math.round(g.h*e),H=Math.round(g.w*e*1.25),sobe=Math.round(H*h);for(let j=0;j<sobe;j++)for(let i=0;i<W;i++){const u=g.w-1-(j/(e*1.25)|0),v=i/e|0,c=u<0?(v>1&&v<g.h-2?(v+j)%5===0?'b':'c':'.'):g.l[v][u];if(c==='.')continue;P.pontoD(x-W/2+i,y-sobe+j,C[c]||C.c,1,y+3);}}
// uma lança: haste fina, ponta larga e a brasa que fica para trás
function lanca(P,p,X,Y,ux,uy,t,b){const C=p.azul?COR.azul:COR.fogo,n=15,pt=(x,y,c,k=1)=>P.pontoD(x,y,c,k,b+4);for(let i=-n;i<=7;i++){const u=(i+n)/(n+7),w=i>1?(7-i)*.62:i>-n+3?.55:1.3*Math.abs(Math.sin(t*22+i));for(let j=-Math.ceil(w);j<=w;j++)if(Math.abs(j)<=w+.2)pt(X+ux*i-uy*j,Y+uy*i+ux*j,i>4?[1,1,.92]:Math.abs(j)>w-.9&&i>1?C.c:u>.55?C.e:u>.25?C.d:C.b,.35+.65*u);}P.luz(X,Y,p.azul?.5:1.5,p.azul?.9:.7,p.azul?1.5:.25,1);}
window.Formas={lanca,F,COR,TIRO,figura,corpo,tem,tiro,boca,ronda,mao};
})();
