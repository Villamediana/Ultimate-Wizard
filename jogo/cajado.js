// CAJADO — o desenho dos cajados, pixel por pixel: na mão de quem anda, na bolsa e na bigorna. Do +7 em diante ele acende, e todo mundo vê.
(function(){
'use strict';
const N=window.Nucleo,B=window.Bolsa;
// a cabeça de cada um, nove de largura, com a haste na coluna do meio. k contorno · m madeira · n madeira clara · g ferro · b branco · 1 claro 2 cor 3 escuro
const G={
 galho:['..2......','.232..2..','..3k.232.','...kmk3..','...knmk..','...kmk...'],
 gancho:['..kkkk...','.knnnnk..','kmkkkmk..','kk..kmk..','...knk...','...kmk...'],
 remo:['..kkkkk..','.k11222k.','.k12223k.','.k12223k.','.k12223k.','.k12233k.','..k223k..','...kmk...'],
 vassoura:['.k1.2.1k.','.k12121k.','k1212123k','k2121233k','k1212123k','.kggggk..','..kkgkk..','...kmk...'],
 bandeira:['...kmkkkk','...km2212k','...km2122k','...km2212k','...km212k.','...kmk2k..','...kmk....'],
 vara:['.....kkk.','....kmk.b','...kmk..b','...kmk..b','...kmk.k1','...kmk..k','...kmk...'],
 sino:['...kgk...','..kgkgk..','...k1k...','..k122k..','.k12223k.','.k12223k.','kkkkgkkkk','...kmk...'],
 bola:['...kkk...','..k112k..','.k1b122k.','.k12223k.','..k233k..','...kgk...','...kmk...'],
 lamp:['..kkkkk..','.kgggggk.','.k1bbb1k.','.k1bbb1k.','.k11b11k.','.kgggggk.','..kkkkk..','...kmk...'],
 ponta:['....k....','...k1k...','...k2k...','...kbk...','...kbk...','...kmk...'],
 antena:['kbk...kbk','.kgk.kgk.','..kgkgk..','k.kkgkk.k','kgggggggk','k.kkgkk.k','...kgk...','...kmk...'],
 foice:['..kkkkk..','.kb1112k.','kb1kkk23k','kbk...kmk','kk...kmk.','....kmk..','...kmk...'],
 anel:['..kkkkk..','.k11112k.','k1b...12k','k1.....2k','k1....b2k','.k12222k.','..kkgkk..','...kmk...'],
 coroa:['1..k1k..1','1k.k1k.k1','k1k111k1k','k1212121k','.k12b21k.','..k223k..','...kgk...','...kmk...'],
 runa:['....k....','...k1k...','..k1b1k..','.k12b21k.','k12b1b21k','.k12b21k.','..k1b1k..','...k1k...','...kmk...']};
const FIXA={k:[24,12,24],m:[108,68,38],n:[160,108,62],g:[136,142,160],b:[255,252,240]},HASTE=15;
// cada cor do cajado ganha um lugar na paleta do palco, uma vez só
const TIN=new Map();const tinta=(P,c)=>{const k=c[0]<<16|c[1]<<8|c[2]&255;let i=TIN.get(k);if(i==null){i=P.extra(32+TIN.size,c[0]/255,c[1]/255,c[2]/255);TIN.set(k,i);}return i;};
const cache={};
// lista de pontos [x,y,cor,brilha], com o pé em (0,0)
function pontos(id){if(cache[id])return cache[id];const c=B.CAJ[id];if(!c)return[];const g=G[c.cab]||G.ponta,l=[],h=g.length,cor=c.c,q={1:cor.map(v=>Math.min(255,v*1.18+18)|0),2:cor,3:cor.map(v=>v*.62|0)};g.forEach((r,y)=>[...r].forEach((z,x)=>{if(z==='.')return;l.push([x-4,y-h-HASTE,FIXA[z]||q[z],z>='1'&&z<='3'||z==='b'?1:0]);}));for(let y=0;y<HASTE;y++){l.push([-1,-y-1,FIXA.k,0],[0,-y-1,y%5===2?FIXA.n:FIXA.m,0],[1,-y-1,FIXA.k,0]);}l.push([0,0,FIXA.k,0]);return cache[id]=l;}
const NIV=m=>m>8?[255,236,150]:m>7?[214,150,255]:m>6?[130,214,255]:null; // a luz do +7, do +8 e do +9
const Cajado={tinta,G,HASTE,NIV,pontos,altura:id=>(G[B.CAJ[id]?.cab]||G.ponta).length+HASTE,
  // na tela de bolsa: e é o tamanho, t o relógio do brilho
  icone(U,id,x,y,e=1,m=0,t=0,o={}){const l=pontos(id),z=NIV(m),k=o.k??1;if(z)for(const [a,b,,br] of l)if(br)for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])U.ret(x+(a+i)*e,y+(b+j)*e,e,e,z,(.20+.14*Math.sin(t*.12+b))*k);for(const [a,b,c,br] of l){const v=br&&z?c.map((q,i)=>q+(z[i]-q)*(.25+.2*Math.sin(t*.12+b*.6))):c;U.ret(x+a*e,y+b*e,e,e,v,k);}},
  // só a cabeça, para a grade
  cabeca(U,id,x,y,m=0,t=0){const g=G[B.CAJ[id]?.cab]||G.ponta,h=g.length;this.icone({ret:(X,Y,w,q,c,a)=>{if(Y<y-1||Y>y+13)return;U.ret(X,Y,w,q,c,a);}},id,x,y+h+HASTE,1,m,t);},
  // na mão: do lado para onde ele olha; de costas fica atrás do corpo
  segura(P,m,t,x,y){const a=m.caj;if(!a)return;const l=pontos(a.b),dx=N.DX[m.mira&63],dy=N.DY[m.mira&63],atras=dy<-.35,lado=Math.abs(dx)>.35?Math.sign(dx):atras?1:-1,ata=m.conj>2||m.lanc>0||m.segt>0,X=Math.round(x+lado*(ata?9:8)),Y=Math.round(y+(atras?-2:1)-(m.anda?((t>>2)&1):0)-(ata?4:0)-(m.z||0)-(m.alto_||0)),base=y+(atras?-3:3),z=NIV(a.m),ca=pontos(a.b)[0][1];
    if(z){const f=z.map(v=>v/255);P.luz(X,Y+ca+4,f[0]*1.2,f[1]*1.2,f[2]*1.2,.55+.25*(a.m-7));for(const [i,j,,br] of l)if(br&&((i*3+j*7+t)>>2)%5===0)P.pontoD(X+i+(j&1?1:-1),Y+j,f,.5,base);if(Math.random()<.10*(a.m-6))P.solta({x:X+(Math.random()-.5)*7,y:Y+ca+Math.random()*7,vx:0,vy:-9,v:.6,r:f[0],gg:f[1],b:f[2],f:3});}
    // entra na mesma camada dos corpos, para pegar a luz do lugar; a cabeça acesa brilha sozinha
    const {W,H,A,Nn:M,K,D,Id}=P,x0=Math.round(X-P.cam[0]),y0=Math.round(Y-P.cam[1]),bs=Math.round(base);for(const q of l){const xx=x0+q[0],yy=y0+q[1];if(xx<0||yy<0||xx>=W||yy>=H)continue;const p=yy*W+xx;if(D[p]>bs+1&&D[p]-yy-P.cam[1]>2)continue;A[p]=tinta(P,q[2]);M[p]=136;K[p]=27<<3|(q[3]?z?4+((t>>3)&1):1:0);D[p]=bs;Id[p]=0;}}};
window.Cajado=Cajado;
})();
