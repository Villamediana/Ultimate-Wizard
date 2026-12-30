// INTERFACE — painéis, botões, ícones, conversa e controles, tudo em pixels dentro da mesma tela.
(function(){
'use strict';
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const T={fundo:[22,14,28],fundo2:[34,22,40],borda:[104,76,96],claro:[236,218,184],fraco:[164,142,140],ouro:[250,190,84],alma:[196,150,255],mal:[236,92,72],bom:[150,220,140],esc:[10,6,14]};
const COR=[[1,.56,.18],[.36,.68,1],[.66,.96,.84],[.86,.66,.36]],COR8=COR.map(c=>c.map(v=>Math.round(v*255))),NOME=['Fogo','Água','Ar','Terra'];COR8[4]=T.alma;
// ícones 11x11 desenhados à mão: 1 claro, 2 médio, 3 escuro
const IC={
ampulheta:['12222222221','.1.......1.','.1.00000.1.','..1.000.1..','...1.0.1...','....1.1....','...1...1...','..1.....1..','.1..000..1.','.1.00000.1.','12222222221'],
fogo:['.....2.....','.....22....','....212....','..2.2112...','..222112.2.','.22121122..','.211111112.','.2110.0112.','.211000112.','..2110112..','...22222...'],
agua:['.....2.....','.....2.....','....212....','....212....','...21112...','..2111112..','..2111112..','.211111112.','.210111112.','..2101122..','...22222...'],
ar:['...........','...2222....','..2....2...','.......2...','2222222....','...........','222222222..','.........2.','...222...2.','......222..','...........'],
terra:['...........','....222....','...21112...','..2111122..','..2111223..','.22222223..','.211232113.','211122111 3','2112321123.','.333333333.','...........'],
esquiva:['...........','11...11....','211..211...','.211..211..','..211..211.','...211..211','..211..211.','.211..211..','211..211...','11...11....','...........'],
giro:['...22222...','..2.....2..','.2..222..2.','.2.2...2.2.','2..2.2..2.2','2..2.22.2.2','.2.2....2..','.2..2222..2','..2......2.','...222222..','...........'],
tremor:['...........','.....2.....','..2..2..2..','..12.1.21..','...1.1.1...','...........','2222222222.','.3.2.3.2.3.','2.3.2.3.2..','...........','...........'],
alma:['.....2.....','....212....','....212....','...21112...','..2110112..','.211000112.','..2110112..','...21112...','....212....','....212....','.....2.....'],
balao:['.222222222.','21111111112','21111111112','21133133112','21133133112','21111111112','21111111112','.2221122222','...2112....','...212.....','...22......'],
livro:['...........','.2222.2222.','21111211112','21331213312','21111211112','21331213312','21111211112','21331213312','21111211112','.2222222222','...........'],
eng:['....222....','.22.212.22.','.211111112.','..1122211..','2212...2122','2112...2112','2212...2122','..1122211..','.211111112.','.22.212.22.','....222....'],
pula:['...........','.2....2....','.12...12...','.112..112..','.1112.1112.','.11112.1111','.1112.1112.','.112..112..','.12...12...','.2....2....','...........'],
olho:['...........','...........','...22222...','.222...222.','22..212..22','2..21112..2','22..212..22','.222...222.','...22222...','...........','...........'],
coracao:['...........','..22...22..','.2112.2112.','21011211112','21111111112','21111111112','.211111112.','..2111112..','...21112...','....212....','.....2.....'],
gota:['.....2.....','....212....','...21112...','..2110112..','.211011112.','21111111112','.211111112.','..2111112..','...21112...','....212....','.....2.....'],
soco:['...........','..222222...','.21121121..','.211211212.','.2112112112','.2111111112','.2111111112','..211111112','...2111112.','...2111112.','...2222222.'],
escudo:['...........','.222222222.','.211121112.','.211121112.','.211121112.','.222222222.','.211121112.','..2112112..','...21212...','....222....','...........'],
bota:['...........','..22222....','..21112....','..21112....','..21112....','..21112....','..211122...','..21111222.','..211111112','..222222222','..333333333'],
corpo:['....222....','...21112...','...21112...','....222....','..2222222..','.211111112.','.212111212.','.212111212.','..2211122..','...22.22...','...22.22...'],
bau:['...........','.222222222.','21111111112','21111111112','22222022222','21112021112','21111211112','21111111112','21111111112','.222222222.','...........'],
caveira:['...........','..2222222..','.211111112.','21111111112','21331113312','21331113312','.211131112.','..2111112..','..2121212..','..2222222..','...........'],
pocao:['...........','....333....','....323....','....202....','...20.02...','..20...02..','..2111112..','..2101112..','..2111112..','...22222...','...........'],
mapa:['...........','22...222..2','2122221222.','21112111.2.','21112111122','21112111122','21112111122','2122.2221.2','22....2..22','...........','...........'],
moeda:['...........','...22222...','..2100112..','.210111112.','.201131112.','.201333112.','.211333112.','.211131112.','.211111122.','..2111122..','...22222...'],
cad:['...........','....222....','...2...2...','...2...2...','..2222222..','..2111112..','..2110112..','..2110112..','..2111112..','..2222222..','...........']};
// saldo grande encurta para caber: 9999, 12,8k, 128k, 1,2M. corta para baixo, e nunca mostra mais do que a pessoa tem. preço continua inteiro
const curto=n=>{n=Math.max(0,Math.floor(n||0));if(n<1e4)return''+n;const [d,u]=n<1e6?[1e3,'k']:n<1e9?[1e6,'M']:[1e9,'B'],v=n/d;return(v<100?(Math.floor(v*10)/10+'').replace('.',','):Math.floor(v))+u;};
class UI{
  curto(n){return curto(n);}
  constructor(P){this.P=P;this.z=[];this.aperta=null;}
  novo(){this.z=[];}
  ret(x,y,w,h,c,a=1){const {W,H,px}=this.P;x=Math.round(x);y=Math.round(y);for(let j=Math.max(0,y);j<Math.min(H,y+h);j++)for(let i=Math.max(0,x);i<Math.min(W,x+w);i++){const p=(j*W+i)*4;px[p]+=(c[0]-px[p])*a;px[p+1]+=(c[1]-px[p+1])*a;px[p+2]+=(c[2]-px[p+2])*a;px[p+3]=255;}}
  painel(x,y,w,h,o={}){const b=o.b||T.borda,f=o.f||T.fundo;this.ret(x+1,y,w-2,h,T.esc);this.ret(x,y+1,w,h-2,T.esc);this.ret(x+2,y+1,w-4,1,b);this.ret(x+2,y+h-2,w-4,1,b.map(v=>v*.6));this.ret(x+1,y+2,1,h-4,b);this.ret(x+w-2,y+2,1,h-4,b.map(v=>v*.6));this.ret(x+2,y+2,w-4,h-4,f,o.a??.96);}
  txt(t,x,y,c=T.claro,o={}){this.P.texto(t,x,y,c,{f:'p',liso:1,...o});}
  larg(t,f='p'){return this.P.larg(t,f);}
  quebra(t,w,f='p'){const l=[];let c='';for(const p of t.split(' ')){const n=(c+' '+p).trim();if(this.larg(n,f)>w&&c){l.push(c);c=p;}else c=n;}if(c)l.push(c);return l;}
  bloco(t,x,y,w,c,o={}){const l=this.quebra(t,w);l.forEach((q,i)=>this.txt(q,o.meio?x+w/2:x,y+i*(o.lh||9),c,o.meio?{meio:1}:{}));return l.length*(o.lh||9);}
  icone(n,x,y,c,o={}){const g=IC[n],k=o.k??1,e=o.e||1;x=Math.round(x);y=Math.round(y);for(let j=0;j<11;j++)for(let i=0;i<11;i++){const q=g[j][i];if(q==='.'||q===' '||q===undefined)continue;const m=q==='0'?1.35:q==='1'?1.12:q==='2'?.82:.5;this.ret(x+i*e,y+j*e,e,e,q==='0'?[255,250,232]:c.map(v=>Math.min(255,v*m)),k);}}
  toca(id,x,y,w,h,o){this.z.push({id,x,y,w,h,...o});}
  acha(x,y){for(let i=this.z.length-1;i>=0;i--){const z=this.z[i];if(x>=z.x&&x<z.x+z.w&&y>=z.y&&y<z.y+z.h)return z.id;}return null;}
  botao(id,x,y,w,h,t,o={}){const ap=this.aperta===id,des=o.des,c=des?T.fraco:o.c||T.claro,d=ap?1:0;this.ret(x+1,y+h-1,w-2,2,T.esc);this.painel(x,y+d,w,h,{b:o.b||(o.pri?T.ouro:T.borda),f:ap?[70,44,40]:o.pri?[74,40,28]:o.f||T.fundo2});if(o.ic)this.icone(o.ic,t?x+4:x+(w-11)/2,y+d+(h-11)/2,o.icc||c);const tx=o.ic?x+(w+13)/2:x+w/2;this.txt(t,tx,y+d+(h-9)/2,c,{meio:1});if(!des)this.toca(id,x-1,y-1,w+2,h+3);}
  // busto do retrato
  busto(s,q,x,y,o={}){const S=Arte.a.s[s],f=S.f[q],P=this.P,{W,H,px}=P,h=o.h||32,y0=f.y+(o.pula||0),V=256+(o.cor||0)*32-224,k=o.claro??1.12;for(let j=0;j<h;j++){const jj=y0+j-f.y;if(jj<0||jj>=f.h)continue;for(let i=0;i<f.w;i++){let a=f.a[jj*f.w+i];if(!a)continue;if(a>=224)a+=V;const xx=Math.round(x+(o.esp?S.w-1-(f.x+i):f.x+i)-S.w/2),yy=Math.round(y-h+j);if(xx<0||yy<0||xx>=W||yy>=H)continue;const p=(yy*W+xx)*4,e=(f.k[jj*f.w+i]&7)/7;const [r,g,b]=P.cor(a);px[p]=Math.min(255,r*255*k+e*60);px[p+1]=Math.min(255,g*255*k+e*50);px[p+2]=Math.min(255,b*255*k+e*10);}}}
  barra(x,y,w,v,c,o={}){this.ret(x,y,w,o.h||5,T.esc);this.ret(x+1,y+1,w-2,(o.h||5)-2,[52,36,56]);const n=Math.round((w-2)*cl(v));this.ret(x+1,y+1,n,(o.h||5)-2,c);if(n>0)this.ret(x+1,y+1,n,1,c.map(q=>Math.min(255,q*1.25)));}
}
// ---------- quem fala ----------
const QUEM={nico:{n:'Nico',s:'rostos',q:0},cinza:{n:'Nico',s:'rosto_mago',q:0,cor:4},berta:{n:'Dona Berta',s:'rostos',q:1,dir:1},guarda:{n:'Guarda',s:'rostos',q:2,dir:1},guarda2:{n:'Outro guarda',s:'rostos',q:2,dir:1},clara:{n:'Clara',s:'rostos',q:4,dir:1},bento:{n:'Bento',s:'rosto_b',q:0,dir:1},elias:{n:'Elias',s:'rostos',q:5,dir:1},mal:{n:'Malaquias',s:'rostos',q:6,dir:1},tome:{n:'Tomé',s:'rosto_mago',q:11,cor:3,dir:1},corvo:{n:'Corvo',s:'rosto_mago',q:8,cor:6,dir:1},bianca:{n:'Bianca',s:'rosto_mago',q:18,cor:2,dir:1,pula:8},ysolda:{n:'Ysolda',s:'rosto_mago',q:21,cor:1,dir:1},eco:{n:'Nico?',s:'rosto_mago',q:0,cor:7,dir:1},menina:{n:'Menina',s:'rostos',q:4,dir:1},corvoz:{n:'Voz',s:'rosto_mago',q:8,cor:6,dir:1},corvom:{n:'Malaquias',s:'rosto_mago',q:8,cor:7,dir:1},espelho:{n:'Espelho',c:[196,224,255],voz:1},rei:{n:'Nico',s:'rosto_mago',q:12,cor:7},voz:{n:'Voz',c:T.alma,voz:1},malv:{n:'Malaquias',c:T.alma,voz:1},narra:{n:'',c:[214,190,150]},men1:{n:'Menino',s:'rostos',q:11},men2:{n:'Irmão',s:'rostos',q:10,dir:1},anselmo:{n:'Seu Anselmo',s:'rostos',q:7,dir:1},lia:{n:'Lia',s:'rostos',q:8,dir:1},nicoa:{n:'Nico',s:'rosto_mago',q:24}};
class Conversa{
  // falas: [[quem, texto], …]; textos longos viram páginas | ops: no fim, o jogador escolhe
  constructor(falas,fim,o={}){this.f=falas;this.i=0;this.t=0;this.fim=fim;this.o=o;this.pg=null;this.resp=null;}
  get atual(){return this.f[this.i];}
  paginas(U,W){const [quem,tx]=this.atual;if(this.pg&&this.pg.i===this.i)return this.pg;const l=U.quebra(tx,W-16),p=[];{const n=Math.ceil(l.length/4)||1,q=Math.ceil(l.length/n);for(let k=0;k<l.length;k+=q)p.push(l.slice(k,k+q));}return this.pg={i:this.i,p,k:0,q:quem};}
  passo(){this.t++;const p=this.pg;if(!p||!p.p.length)return;const n=p.p[p.k].join(' ').length;if(this.t*1.6<n&&this.t%3===1&&this.i===p.i)window.J?.som?.letra(p.q.voz?'voz':p.q.n||p.q);}
  toque(){if(this.o.ops)return;const p=this.pg;if(!p||p.i!==this.i)return;const n=p.p[p.k].join(' ').length;if(this.t*1.6<n){this.t=n;return;}if(this.t<5)return;this.t=0;if(p.k<p.p.length-1){p.k++;return;}this.i++;if(this.i>=this.f.length){this.i=this.f.length-1;this.acabou=1;const f=this.fim;this.fim=null;f?.();}}
  desenha(U,base){const P=U.P,W=P.W,H=base||P.H;let q=this.atual[0];if(typeof q==='string')q=QUEM[q];
    if(this.o.ops){const n=this.o.ops.length,h=n*22+8,y=H-h-4;if(q.s)U.busto(q.s,q.q,24,y+2,{cor:q.cor||0,h:33,pula:q.pula||0});U.painel(3,y,W-6,h);this.o.ops.forEach((t,i)=>U.botao('op:'+i,9,y+5+i*22,W-18,17,t,{pri:i===0}));return;}
    const g=this.paginas(U,W),l=g.p[g.k]||[],h=Math.max(2,...g.p.map(p=>p.length))*10+16,y=H-h-4,d=q.dir;
    if(q.s){const x=d?W-24:24,b=Math.min(1,(this.t+(g.k?9:0))/4);U.busto(q.s,q.q,x,y+2+(1-b)*6,{cor:q.cor||0,h:33,pula:q.pula||0,esp:d});}
    U.painel(3,y,W-6,h,{b:q.c||T.borda});const nl=U.larg(q.n)+8,nx=q.s?(d?W-46-nl:46):7;if(q.n){U.painel(nx,y-7,nl,12,{b:q.c||T.ouro,f:[48,28,34]});U.txt(q.n,nx+4,y-5,q.c||T.ouro);}
    let k=Math.floor(this.t*1.6);const tot=l.join(' ').length;l.forEach((s,i)=>{if(k<=0)return;U.txt(s.slice(0,k),8,y+8+i*10,q.voz?[226,206,255]:T.claro);k-=s.length+1;});
    if(this.t*1.6>=tot&&(this.t>>3)%2){const X=W-12,Y=y+h-7;U.ret(X,Y,5,1,T.ouro);U.ret(X+1,Y+1,3,1,T.ouro);U.ret(X+2,Y+2,1,1,T.ouro);}}
}
// ---------- controle: um polegar anda, o outro desenha ----------
class Controle{
  constructor(){this.zera();}
  zera(){this.d={};this.esq=0;this.fim=[];}
  medidas(W,H,alt,can){const y=H-alt,m=x=>can?W-x:x;return{y,W,pad:{x:m(26),y:y+alt*.54,r:19},esq:{x:m(W-13),y:H-14,r:10},pao:{x:m(9),y:y+9,r:7},pod:{x:m(44),y:y+9,r:7},uso:{x:m(W-34),y:y+alt*.42,r:16},pedra:{x:can?4:52,y:y+4,w:W-56,h:alt-8},can};}
  baixa(id,x,y,M,mouse){const lado=M.can?x>M.pedra.x+M.pedra.w+1:x<M.pedra.x-1,bot=!mouse&&(x-M.esq.x)**2+(y-M.esq.y)**2<(M.esq.r*1.35)**2;
    // o joystick vale só no canto dele, dentro do painel. dali para cima é tudo desenho
    if(!mouse&&!bot&&lado&&y>=M.y){for(const k in this.d)if(this.d[k].t==='pad')delete this.d[k];const o={t:'pad',x0:x,y0:y,x,y},dx=x-M.pad.x,dy=y-M.pad.y;if(dx*dx+dy*dy<(M.pad.r*1.5)**2){o.x0=M.pad.x;o.y0=M.pad.y;}this.d[id]=o;return'pad';}
    if(this.tr){if(bot)this.esq=1;return null;}const q=performance.now();this.d[id]={t:'tr',p:[[x,y]],x0:x,y0:y,x,y,q,uq:q,ut:q,ax:x,ay:y,len:0,mx:0,mouse:mouse?1:0,bot};return'tr';}
  // no canto da esquiva: dedo parado esquiva; dedo que sai andando é desenho
  canto(){for(const k in this.d){const o=this.d[k];if(o.bot){if(o.mx>4)o.bot=false;else if(performance.now()-o.q>55){this.esq=1;delete this.d[k];}}}this.fim=this.fim.filter(o=>{if(!o.bot||o.mx>4)return true;this.esq=1;return false;});}
  move(id,x,y){const o=this.d[id];if(!o)return;if(o.t==='pad'){o.x=x;o.y=y;const dx=x-o.x0,dy=y-o.y0,l=Math.hypot(dx,dy);if(l>22){o.x0+=dx/l*(l-22);o.y0+=dy/l*(l-22);}return;}
    const u=o.p[o.p.length-1],l=Math.hypot(x-u[0],y-u[1]);o.x=x;o.y=y;o.mx=Math.max(o.mx,Math.hypot(x-o.p[0][0],y-o.p[0][1]));
    // dedo segurando treme um pouco: só conta que andou quando sai de um círculo pequeno
    if((x-o.ax)**2+(y-o.ay)**2>6){o.ax=x;o.ay=y;o.ut=performance.now();}if(l<.7)return;o.uq=performance.now();if(!o.modo&&o.p.length<900){o.p.push([x,y]);o.len+=l;}}
  solta(id){const o=this.d[id];if(!o)return;delete this.d[id];if(o.t==='tr'){o.qf=performance.now();o.dur=o.qf-o.q;this.fim.push(o);}}
  get pad(){return Object.values(this.d).find(o=>o.t==='pad');}
  get tr(){return Object.values(this.d).find(o=>o.t==='tr');}
}
window.UI=UI;window.Conversa=Conversa;window.Controle=Controle;window.Tema={T,COR,COR8,NOME,IC,QUEM};
})();
