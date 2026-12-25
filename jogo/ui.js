// INTERFACE — painéis, botões, ícones, conversa e controles, tudo em pixels dentro da mesma tela.
(function(){
'use strict';
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const T={fundo:[22,14,28],fundo2:[34,22,40],borda:[104,76,96],claro:[236,218,184],fraco:[164,142,140],ouro:[250,190,84],alma:[196,150,255],mal:[236,92,72],bom:[150,220,140],esc:[10,6,14]};
const COR=[[1,.56,.18],[.36,.68,1],[.66,.96,.84],[.86,.66,.36]],COR8=COR.map(c=>c.map(v=>Math.round(v*255))),NOME=['Fogo','Água','Ar','Terra'];
// ícones 11x11 desenhados à mão: 1 claro, 2 médio, 3 escuro
const IC={
fogo:['.....2.....','.....22....','....212....','..2.2112...','..222112.2.','.22121122..','.211111112.','.2110.0112.','.211000112.','..2110112..','...22222...'],
agua:['.....2.....','.....2.....','....212....','....212....','...21112...','..2111112..','..2111112..','.211111112.','.210111112.','..2101122..','...22222...'],
ar:['...........','...2222....','..2....2...','.......2...','2222222....','...........','222222222..','.........2.','...222...2.','......222..','...........'],
terra:['...........','....222....','...21112...','..2111122..','..2111223..','.22222223..','.211232113.','211122111 3','2112321123.','.333333333.','...........'],
esquiva:['...........','......22...','..2...212..','...2..2112.','22222221112','11111111113','22222221112','...2..2112.','..2...212..','......22...','...........'],
giro:['...22222...','..2.....2..','.2..222..2.','.2.2...2.2.','2..2.2..2.2','2..2.22.2.2','.2.2....2..','.2..2222..2','..2......2.','...222222..','...........'],
tremor:['...........','.....2.....','..2..2..2..','..12.1.21..','...1.1.1...','...........','2222222222.','.3.2.3.2.3.','2.3.2.3.2..','...........','...........'],
alma:['.....2.....','....212....','....212....','...21112...','..2110112..','.211000112.','..2110112..','...21112...','....212....','....212....','.....2.....'],
eng:['....222....','.22.212.22.','.211111112.','..1122211..','2212...2122','2112...2112','2212...2122','..1122211..','.211111112.','.22.212.22.','....222....'],
pula:['...........','.2....2....','.12...12...','.112..112..','.1112.1112.','.11112.1111','.1112.1112.','.112..112..','.12...12...','.2....2....','...........'],
cad:['...........','....222....','...2...2...','...2...2...','..2222222..','..2111112..','..2110112..','..2110112..','..2111112..','..2222222..','...........']};
class UI{
  constructor(P){this.P=P;this.z=[];this.aperta=null;}
  novo(){this.z=[];}
  ret(x,y,w,h,c,a=1){const {W,H,px}=this.P;x=Math.round(x);y=Math.round(y);for(let j=Math.max(0,y);j<Math.min(H,y+h);j++)for(let i=Math.max(0,x);i<Math.min(W,x+w);i++){const p=(j*W+i)*4;px[p]+=(c[0]-px[p])*a;px[p+1]+=(c[1]-px[p+1])*a;px[p+2]+=(c[2]-px[p+2])*a;px[p+3]=255;}}
  painel(x,y,w,h,o={}){const b=o.b||T.borda,f=o.f||T.fundo;this.ret(x+1,y,w-2,h,T.esc);this.ret(x,y+1,w,h-2,T.esc);this.ret(x+2,y+1,w-4,1,b);this.ret(x+2,y+h-2,w-4,1,b.map(v=>v*.6));this.ret(x+1,y+2,1,h-4,b);this.ret(x+w-2,y+2,1,h-4,b.map(v=>v*.6));this.ret(x+2,y+2,w-4,h-4,f,o.a??.96);}
  txt(t,x,y,c=T.claro,o={}){this.P.texto(t,x,y,c,{f:'p',liso:1,...o});}
  larg(t,f='p'){return this.P.larg(t,f);}
  quebra(t,w,f='p'){const l=[];let c='';for(const p of t.split(' ')){const n=(c+' '+p).trim();if(this.larg(n,f)>w&&c){l.push(c);c=p;}else c=n;}if(c)l.push(c);return l;}
  bloco(t,x,y,w,c,o={}){const l=this.quebra(t,w);l.forEach((q,i)=>this.txt(q,o.meio?x+w/2:x,y+i*(o.lh||9),c,o.meio?{meio:1}:{}));return l.length*(o.lh||9);}
  icone(n,x,y,c,o={}){const g=IC[n],k=o.k??1,e=o.e||1;x=Math.round(x);y=Math.round(y);for(let j=0;j<11;j++)for(let i=0;i<11;i++){const q=g[j][i];if(q==='.'||q===' '||q===undefined)continue;const m=q==='0'?1.35:q==='1'?1.12:q==='2'?.82:.5;this.ret(x+i*e,y+j*e,e,e,q==='0'?[255,250,232]:c.map(v=>Math.min(255,v*m)),k);}}
  toca(id,x,y,w,h){this.z.push({id,x,y,w,h});}
  acha(x,y){for(let i=this.z.length-1;i>=0;i--){const z=this.z[i];if(x>=z.x&&x<z.x+z.w&&y>=z.y&&y<z.y+z.h)return z.id;}return null;}
  botao(id,x,y,w,h,t,o={}){const ap=this.aperta===id,des=o.des,c=des?T.fraco:o.c||T.claro,d=ap?1:0;this.ret(x+1,y+h-1,w-2,2,T.esc);this.painel(x,y+d,w,h,{b:o.b||(o.pri?T.ouro:T.borda),f:ap?[70,44,40]:o.pri?[74,40,28]:o.f||T.fundo2});if(o.ic)this.icone(o.ic,t?x+4:x+(w-11)/2,y+d+(h-11)/2,o.icc||c);const tx=o.ic?x+(w+13)/2:x+w/2;this.txt(t,tx,y+d+(h-7)/2,c,{meio:1});if(!des)this.toca(id,x-1,y-1,w+2,h+3);}
  // busto do retrato
  busto(s,q,x,y,o={}){const S=Arte.a.s[s],f=S.f[q],P=this.P,{W,H,px}=P,h=o.h||32,y0=f.y+(o.pula||0),V=256+(o.cor||0)*32-224,k=o.claro??1.12;for(let j=0;j<h;j++){const jj=y0+j-f.y;if(jj<0||jj>=f.h)continue;for(let i=0;i<f.w;i++){let a=f.a[jj*f.w+i];if(!a)continue;if(a>=224)a+=V;const xx=Math.round(x+(o.esp?S.w-1-(f.x+i):f.x+i)-S.w/2),yy=Math.round(y-h+j);if(xx<0||yy<0||xx>=W||yy>=H)continue;const p=(yy*W+xx)*4,e=(f.k[jj*f.w+i]&7)/7;const [r,g,b]=P.cor(a);px[p]=Math.min(255,r*255*k+e*60);px[p+1]=Math.min(255,g*255*k+e*50);px[p+2]=Math.min(255,b*255*k+e*10);}}}
  barra(x,y,w,v,c,o={}){this.ret(x,y,w,o.h||5,T.esc);this.ret(x+1,y+1,w-2,(o.h||5)-2,[52,36,56]);const n=Math.round((w-2)*cl(v));this.ret(x+1,y+1,n,(o.h||5)-2,c);if(n>0)this.ret(x+1,y+1,n,1,c.map(q=>Math.min(255,q*1.25)));}
}
// ---------- quem fala ----------
const QUEM={garoto:{n:'Garoto',s:'rostos',q:0},berta:{n:'Dona Berta',s:'rostos',q:1},guarda:{n:'Guarda',s:'rostos',q:2},guarda2:{n:'Outro guarda',s:'rostos',q:2,dir:1},preso:{n:'Preso',s:'rostos',q:3,dir:1},moca:{n:'Moça',s:'rostos',q:4,dir:1},voz:{n:'Voz',c:T.alma}};
class Conversa{
  // falas: [[quem, texto], …] | quem pode ser um objeto {n,s,q,cor,dir}
  constructor(falas,fim,o={}){this.f=falas;this.i=0;this.t=0;this.fim=fim;this.o=o;}
  get atual(){return this.f[this.i];}
  passo(){this.t++;const n=this.atual[1].length;if(this.t*1.5<n&&this.t%3===1){const q=this.atual[0];window.J?.som?.letra(typeof q==='string'?q:q.n);}}
  toque(){const n=this.atual[1].length;if(this.t*1.5<n){this.t=n;return;}if(this.t<6)return;this.i++;this.t=0;if(this.i>=this.f.length){this.acabou=1;this.fim?.();}}
  desenha(U,base){const [quem,tx]=this.atual,q=typeof quem==='string'?QUEM[quem]:quem,P=U.P,W=P.W,l=U.quebra(tx,W-16),h=Math.max(2,l.length)*10+16,y=(base||P.H)-h-4,d=q.dir;if(this.o.veu)U.ret(0,0,W,P.H,[8,5,12],this.o.veu);
    if(q.s){const x=d?W-24:24,b=Math.min(1,this.t/4);U.busto(q.s,q.q,x,y+2+(1-b)*6,{cor:q.cor||0,h:33,pula:q.pula||0,esp:d});}
    U.painel(3,y,W-6,h,{b:q.c||T.borda});const nl=U.larg(q.n)+8,nx=q.s?(d?W-46-nl:46):7;U.painel(nx,y-7,nl,12,{b:q.c||T.ouro,f:[48,28,34]});U.txt(q.n,nx+4,y-5,q.c||T.ouro);
    let k=Math.floor(this.t*1.5);l.forEach((s,i)=>{if(k<=0)return;U.txt(s.slice(0,k),8,y+8+i*10,q.c?[226,206,255]:T.claro);k-=s.length+1;});
    if(this.t*1.5>=tx.length&&(this.t>>3)%2){const X=W-12,Y=y+h-8;U.ret(X,Y,5,1,T.ouro);U.ret(X+1,Y+1,3,1,T.ouro);U.ret(X+2,Y+2,1,1,T.ouro);}}
}
// ---------- controle: direcional à esquerda, ataque à direita ----------
class Controle{
  constructor(){this.zera();}
  zera(){this.d={};this.lan=this.gir=this.esq=0;this.mlan=null;this.troca=null;this.pe=null;}
  medidas(W,H,alt,can){const y=H-alt,m=x=>can?W-x:x;return{y,pad:{x:m(26),y:y+alt*.56,r:19},atq:{x:m(W-21),y:y+alt*.60,r:15},esq:{x:m(W-49),y:y+alt*.74,r:10},gir:{x:m(W-47),y:y+alt*.44,r:9},can};}
  baixa(id,x,y,M,W){const perto=(b,f=1.25)=>(x-b.x)**2+(y-b.y)**2<(b.r*f)**2;let t;if(perto(M.esq,1.3)&&!perto(M.atq,1.0))t='esq';else if(perto(M.gir,1.3)&&!perto(M.atq,1.0))t='gir';else{const esqd=M.can?x>W*.5:x<W*.5;t=esqd?'pad':'atq';}
    if(t==='esq')this.esq=1;if(t==='gir')this.gir=1;const o={t,x0:x,y0:y,x,y,q:performance.now()};if(t==='pad'){const dx=x-M.pad.x,dy=y-M.pad.y;if(dx*dx+dy*dy<(M.pad.r*1.5)**2){o.x0=M.pad.x;o.y0=M.pad.y;}}if(t==='atq'&&perto(M.atq,1.6)){o.x0=M.atq.x;o.y0=M.atq.y;o.bot=1;o.xs=x;o.ys=y;}this.d[id]=o;return t;}
  move(id,x,y){const o=this.d[id];if(!o)return;o.x=x;o.y=y;if(o.t==='pad'){const dx=x-o.x0,dy=y-o.y0,l=Math.hypot(dx,dy);if(l>22){o.x0+=dx/l*(l-22);o.y0+=dy/l*(l-22);}}}
  solta(id){const o=this.d[id];if(!o)return;delete this.d[id];if(o.t!=='atq')return;const dt=performance.now()-o.q,[dx,dy]=this.arrasto(o);if(dt<230){this.lan=1;this.mlan=Math.hypot(dx,dy)>7?[dx,dy]:null;}}
  arrasto(o){return o.bot?[o.x-o.xs,o.y-o.ys]:[o.x-o.x0,o.y-o.y0];}
  get pad(){return Object.values(this.d).find(o=>o.t==='pad');}
  get atq(){return Object.values(this.d).find(o=>o.t==='atq');}
}
window.UI=UI;window.Conversa=Conversa;window.Controle=Controle;window.Tema={T,COR,COR8,NOME,IC,QUEM};
})();
