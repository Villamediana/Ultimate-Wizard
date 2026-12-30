// VISTA — monta a sala a partir da planta e desenha corpos, estados e efeitos da luta.
(function(){
'use strict';
const N=window.Nucleo,E=1.625,UX=16,UY=13,TOPO=24,R=Math.random,{COR,COR8}=window.Tema,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const AL=10; // altura da mão, em pixels: é onde se vê o que corre no plano do chão
const TX=UX/E,TY=UY/E;                       // tamanho de um quadrado da planta, em células da física
// quem ocupa o quadrado inteiro, quem é redondo, e quem o jogo desenha vivo
const CHEIO='#%gktlTHnuza',REDONDO={x:.34,Q:.40,M:.44,G:.36,F:.62,i:.36,w:.58,y:.20,Z:.20,D:.34,j:.30,C:.32,f:.30},BAIXO={C:.42,f:.6};
class Mapa{
  constructor(nome,pl,uid){this.nome=nome;this.uid=uid||nome;this.p={};this.portas={};this.fogos=[];this.colunas=[];this.x=null;this.f=null;this.viv=[];this.olha=[];this.agua=null;if(pl.img)return this.daImagem(pl);
    const l=this.l=pl.l,t=this.tema=pl.t;this.monta=()=>Montagem.compoe(nome,l,t,pl);this.monta();const A=Arte.a.s[nome];this.w=A.w;this.h=A.h;const W=this.W=Math.ceil(A.w/E),H=this.H=Math.ceil(A.h/E),fora=t>4;this.parede=new Uint8Array(W*H);
    const at=this.at=(x,y)=>(l[y]&&l[y][x])||' ',cel=(x,y)=>[(x+.5)*TX,(TOPO+(y+.5)*UY)/E],mu=c=>c==='#'||c==='g';
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const px=(x+.5)*E,py=(y+.5)*E-TOPO,tx=Math.floor(px/UX),ty=Math.floor(py/UY),c=py<0?' ':at(tx,ty);let s=0;if(c===' '||CHEIO.includes(c)||!fora&&!mu(c)&&mu(at(tx,Math.floor((py+7)/UY))))s=1;else if(REDONDO[c]){const r=REDONDO[c],dx=(px/UX-tx-.5)/r,dy=(py/UY-ty-.5)/(r*1.06*(BAIXO[c]||1));s=dx*dx+dy*dy<1?1:0;}else if(c==='~'){this.agua=this.agua||new Uint8Array(W*H);this.agua[y*W+x]=1;}this.parede[y*W+x]=s;}
    const X=[];l.forEach((r,y)=>[...r].forEach((c,x)=>{const [a,b]=cel(x,y);if(c>='1'&&c<='9')this.p[c]=[a,b];if('NSLO'.includes(c))(this.portas[c]=this.portas[c]||[]).push([a,b]);if(c==='X')X.push([a,b]);if(c==='f')this.f=[a,b];if(c==='y')this.fogos.push([(x+.5)*UX+3,TOPO+(y+.5)*UY-13,0]);if(c==='H'&&at(x-1,y)!=='H')this.fogos.push([(x+1)*UX,TOPO+(y+.5)*UY+7,0]);
      if('PcbeJWpEB^gvCYI"'.includes(c))this.viv.push({c,x:a,y:b,tx:x,ty:y});if('ktluQMGFixwDT'.includes(c)&&!(c==='t'&&at(x-1,y)==='t')&&!(c==='T'&&at(x-1,y)!=='T'))this.olha.push({c,x:a,y:b,tx:x,ty:y});}));
    for(const k in pl.pts||{})this.p[k]=cel(...pl.pts[k]);const meio=v=>({x:v.reduce((a,b)=>a+b[0],0)/v.length,y:v.reduce((a,b)=>a+b[1],0)/v.length});for(const d in this.portas)this.portas[d]={...meio(this.portas[d]),n:this.portas[d].length,d};if(X.length)this.x={...meio(X),n:X.length};}
  // lugar esculpido inteiro (feira, beco): a parede sai da própria altura de cada pixel
  daImagem(pl){const A=Arte.a.s[pl.img],f=A.f[0];this.img=pl.img;this.tema=pl.t??0;this.w=A.w;this.h=A.h;const W=this.W=Math.ceil(A.w/E),H=this.H=Math.ceil(A.h/E);this.parede=new Uint8Array(W*H).fill(1);const n=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let q=0,a=0;for(let j=0;j<2;j++)for(let i=0;i<2;i++){const X=Math.min(A.w-1,(x*E+i)|0)-f.x,Y=Math.min(A.h-1,(y*E+j)|0)-f.y,c=Y*f.w+X;if(X<0||Y<0||X>=f.w||Y>=f.h||!f.a[c])continue;a++;const z=f.z?f.z[c]:0;if(z>3&&z<250)q++;}this.parede[y*W+x]=!a||q>1?1:0;}
    for(let y=0;y<A.h;y++)for(let x=0;x<A.w;x+=1){const X=x-f.x,Y=y-f.y;if(X<0||Y<0||X>=f.w||Y>=f.h)continue;const c=Y*f.w+X,z=f.z?f.z[c]:0;if(z>3&&z<250){const gy=((y+z)/E)|0;if(gy<H)this.parede[gy*W+((x/E)|0)]=1;}}
    for(const [x0,y0,x1,y1,v] of pl.muda||[])for(let y=(y0/E)|0;y<y1/E;y++)for(let x=(x0/E)|0;x<x1/E;x++)if(x>=0&&y>=0&&x<W&&y<H)this.parede[y*W+x]=v;
    this.l=null;this.at=()=>'.';for(const k in pl.p||{})this.p[k]=pl.p[k].map(v=>v/E);this.area=pl.portas||{};for(const d in this.area){const [x0,y0,x1,y1]=this.area[d];this.portas[d]={x:(x0+x1)/2/E,y:(y0+y1)/2/E,n:3,d,area:1};}for(const q of pl.fogos||[])this.fogos.push([q[0],q[1],0]);return this;}
  char(x,y){if(this.img){const X=x*E,Y=y*E;for(const d in this.area){const a=this.area[d];if(X>=a[0]&&X<=a[2]&&Y>=a[1]&&Y<=a[3])return d;}return'.';}return this.at(Math.floor(x*E/UX),Math.floor((y*E-TOPO)/UY));}
  dentro(d){const p=this.portas[d],k=1.7;return[p.x+(d==='O'?k*TX:d==='L'?-k*TX:0),p.y+(d==='N'?k*TY:d==='S'?-k*TY:0)];}
  // objetos vivos viram coisas da luta. feito = o que já foi quebrado, aberto ou aceso antes
  coisas(feito={},els=[0],r=Math.random){const o=[],and=this.tema;let np=0;for(const v of this.viv){const {c,x,y,tx,ty}=v,id=c+tx+'_'+ty,b={id,c,x,y,tx,ty,f0:(tx*7+ty*13)%16},ja=feito[id];
      if(c==='P'){this.colunas.push({x,y});o.push({...b,tipo:'pilar',solida:1,w:4,h:3,r:8,vale:ja?0:1});if(ja)this.colunas.pop();}
      else if(c==='c'||c==='b'||c==='J'||c==='e'){if(!ja)o.push({...b,tipo:{c:'caixote',b:'tonel',J:'jarro',e:'polvora'}[c],quebra:c==='e'?2:1,solida:1,w:c==='J'?2:4,h:c==='J'?2:3,r:7,vale:{c:.6,b:.6,J:.2,e:.3}[c]});}
      else if(c==='W'){if(!ja)o.push({...b,tipo:'rachada',solida:1,quer:3,w:5,h:4,r:9});}
      else if(c==='p')o.push({...b,tipo:'pedestal',solida:1,fica:1,quer:els[np++%els.length],prazo:1000,w:4,h:3,r:8,vale:ja?0:1,fica_:ja?1:0});
      else if(c==='E')o.push({...b,tipo:'pira',solida:1,fica:1,quer:0,prazo:1200,w:4,h:3,r:8,vale:ja?0:1,fica_:ja?1:0});
      else if(c==='B')o.push({...b,tipo:'tocha',solida:1,fica:1,quer:-2,acesa:ja===2?0:1,w:4,h:4,r:7});
      else if(c==='^')o.push({...b,tipo:'espeto',quer:-2,w:5,h:4,r:6,sobe:0,ciclo:112,fase:((this.w>this.h?tx:ty)*19)%112});
      else if(c==='g')o.push({...b,y:y+(UY*.5+3)/E,tipo:'gargula',quer:-2,el:[0,1,0,2,3,3,1,1,0,2][and]??0,dx:0,dy:1,l:78,w:4,h:2,r:6,ciclo:150,fase:(tx*47)%150});
      else if(c==='v')o.push({...b,tipo:'placa',quer:-2,w:5,h:4,r:7});
      else if(c==='"'){if(!ja)o.push({...b,tipo:'trigo',quer:-2,w:5,h:4,r:6,arde:0});}}return o;}
  luta(coisas){return new N.Luta({W:this.W,H:this.H,parede:this.parede,agua:this.agua,semente:(R()*1e9)|0,coisas,abrigos:this.colunas});}
}
// lodo desenhado à mão, três momentos do balanço
const G=t=>t.trim().split('\n').map(l=>l.trim());
const LODO=[G(`
....kkkkkk....
..kkLLLMMMkk..
.kLLWWMMMMMMk.
.kLLWMMMMMMMk.
kLMMkkMMkkMMDk
kLMMkyMMkyMMDk
kMMMMMMMMMMDDk
kMMMMkkkkMMDDk
.kDDMMMMMDDDk.
..kkkkkkkkkk..`),G(`
...kkkkkkkk...
.kkLLLMMMMMkk.
kLLWWMMMMMMMMk
kLMMkkMMkkMMDk
kMMMkyMMkyMMDk
kMMMMMMMMMMDDk
kDMMMkkkkMDDDk
.kkkkkkkkkkkk.`),G(`
.....kkkk.....
....kLLMMk....
...kLLWMMMk...
..kLLWMMMMMk..
..kLMkkMkkMk..
..kLMkyMkyMk..
..kMMMMMMMDk..
..kMMMkkkMDk..
..kMMMkkkMDk..
..kDMMMMMDDk..
...kDDDDDDk...
....kkkkkk....`)];
let FL=null;const lodo=P=>FL||(FL=(c=>LODO.map(g=>{const h=g.length,w=Math.max(...g.map(l=>l.length)),d=new Uint16Array(w*h);g.forEach((l,y)=>[...l].forEach((q,x)=>{if(c[q])d[y*w+x]=c[q];}));return{w,h,d};}))({k:P.extra(16,.10,.08,.07),L:P.extra(17,.62,.66,.34),M:P.extra(18,.42,.46,.22),D:P.extra(19,.27,.30,.15),W:P.extra(20,.90,.94,.66),y:P.extra(21,.98,.86,.40)}));
// morcego desenhado à mão: asa em cima, no meio, embaixo
const MORC=[`
k.........k
kWk.....kWk
.kWWkkkWWk.
..kWWMWWk..
...kyMyk...
....kkk....`,`
...........
kkkk...kkkk
kWWWkkkWWWk
.kkWWMWWkk.
...kyMyk...
....kkk....`,`
...........
....kkk....
..kkWMWkk..
.kWWWMWWWk.
kWkkyMykkWk
kk..kkk..kk`].map(t=>t.trim().split('\n'));
let FM=null;const morcego=P=>FM||(FM=(c=>MORC.map(g=>{const h=g.length,w=11,d=new Uint16Array(w*h);g.forEach((l,y)=>[...l].forEach((q,x)=>{if(c[q])d[y*w+x]=c[q];}));return{w,h,d};}))({k:P.extra(24,.09,.06,.12),W:P.extra(25,.38,.26,.50),M:P.extra(26,.26,.17,.36),y:P.extra(27,1,.80,.34)}));
const CAO=[`
..........kk..
.........kMMk.
k.......kMMMMk
kk.....kkMyMMk
.kMkkkkMDDMMkk
.kMMMMMMDDMMk.
..kMMMMMkkkk..
..kMkMMkMk....
..kk.kk.kk....`,`
..........kk..
kk.......kMMk.
.kk.....kMMMMk
..k....kkMyMMk
.kMkkkkMDDMMkk
.kMMMMMMDDMMk.
..kMMMMMkkkk..
..kMkMMkMk....
..kk.kk.kk....`].map(t=>t.trim().split('\n').map(l=>l.trim()));let FC=null;const cao=P=>FC||(FC=(c=>CAO.map(g=>{const h=g.length,w=14,d=new Uint16Array(w*h);g.forEach((l,y)=>[...l].forEach((q,x)=>{if(c[q])d[y*w+x]=c[q];}));return{w,h,d};}))({k:P.extra(28,.14,.08,.08),M:P.extra(29,.80,.58,.34),D:P.extra(30,.48,.30,.18),y:P.extra(31,.10,.06,.06)}));
let FQ=null;const pocao=P=>FQ||(FQ=(c=>{const g=['..kkk..','..kck..','..kgk..','.kg.gk.','kg...gk','krrrrrk','kRrrrrk','.kkkkk.'];return{w:7,h:8,d:Uint16Array.from([...g.join('')].map(q=>c[q]||0))};})({k:P.extra(12,.14,.08,.14),c:P.extra(13,.70,.48,.28),g:P.extra(14,.80,.90,.96),r:P.extra(15,.90,.26,.34),R:P.extra(7,1,.66,.66)}));
let FP=null;const pao=P=>FP||(FP=(c=>{const g=['..kkkkk..','.kaaaakk.','kaabaakmk','kbbbbbbkk','.kkkkkkk.'];return{w:9,h:5,d:Uint16Array.from([...g.join('')].map(q=>c[q]||0))};})({k:P.extra(8,.16,.08,.08),a:P.extra(9,.93,.68,.34),b:P.extra(10,.72,.42,.18),m:P.extra(11,.98,.90,.72)}));
const QUATORZE=new Set(['ferreiro','cristaleira','boticaria','capita','pescador','bibliotecaria']); // moradores da cidade: 14 quadros por direção, como o Bento
const PASSO=[.52,.34,.26,.36],NQ=31; // quadros por direção na folha dos magos
const DOZE=new Set(['coveiro','sineiro','tecela','relojoeiro','sol','lua','devorador']);
function pose(m,t){if(m.capa!=null&&m.el!==m.capa&&m.tipo==='mago'){const e=m.el,q=m.eel;m.el=m.eel=m.capa;const p=pose(m,t);m.el=e;m.eel=q;return p;}const dx=N.DX[m.mira],dy=N.DY[m.mira],anda=m.anda&&(m.vx*m.vx+m.vy*m.vy>.004);let q,k,esp,z=0;const vira=(x,y)=>{/* só muda de lado quando passa da divisa com folga: dedo tremendo na diagonal não faz o corpo ir e voltar */if(x||y){const g=Math.atan2(y,x)*10.18592;if(m.dz_==null||Math.abs(((g-m.dz_+160)%64+64)%64-32)>5.6)m.dz_=(Math.round(g/8)*8+64)&63;}const c=m.dz_??16;return[k,esp]=Arte.lado(N.DX[c],N.DY[c]);},vv=()=>anda?vira(m.vx*2+dx*.25,m.vy*2+dy*.25):vira(dx,dy),mo=m.modelo;
  const F12={cavaleiro:'cavaleiro',armadura:'cavaleiro',arqueira:'arqueira',xama:'xama',assassino:'assassino',lobo:'lobo',bruto:'bruto'}[m.tipo];if(F12){vv();if(m.guarda>0&&m.hp>0&&m.arma<=0&&m.bote<=0)return{n:'cavaleiro_g',q:k*2+((t>>3)&1),esp,z:0};q=m.hp<=0?9+Math.min(2,m.cai>>2):m.golpe>1||m.tonto>0?8:m.bote>0?6+(m.bote<4?1:0):m.arma>0?4+((t>>2)&1):m.rec>(N.TIPOS[m.tipo].rec-6)&&!N.TIPOS[m.tipo].bote?6+((t>>1)&1):anda?(t>>(m.tipo==='lobo'?1:2))&3:0;return{n:F12,q:k*12+q,esp,z:0};}
  if(m.tipo==='sombra'||m.tipo==='invocador'||mo==='vulto'){vv();q=m.hp<=0?9+Math.min(2,m.cai>>2):m.golpe>1||m.tonto>0?8:m.bote>0?6+(m.bote<4?1:0):m.arma>0?4+((t>>1)&1):(t>>2)&3;return{n:'sombra',q:k*12+q,esp,z:m.tipo==='invocador'?3+Math.sin(t*.08)*2:0};}
  if(m.tipo==='golem'){vv();q=m.hp<=0?9+Math.min(2,m.cai>>3):m.golpe>3||m.tonto>0?8:m.arma>0?(m.arma>9?4:5):m.rec>26?6+(m.rec<34?1:0):anda?(t>>3)&3:0;return{n:'golem',q:k*12+q,esp,z:0};}
  if(m.tipo==='armadura'){vv();if(m.hp<=0)return{n:'soldado',q:30+k,esp,z:Math.max(0,8-m.cai)};q=m.bote>0?1:anda?(t>>2)%6:0;return{n:'soldado',q:k*6+q,esp,z:0};}
  if(DOZE.has(mo)){vv();q=m.hp<=0?9+Math.min(2,m.cai>>3):m.boca?4+((t>>2)&1):m.golpe>2||m.tonto>0||m.cansa>0?8:m.inv||m.lanc>4?6+(m.inv?0:1):m.conj>1||m.girou>6?4+((t>>3)&1):anda?(t>>2)&3:0;return{n:mo,q:k*12+q,esp,z:mo==='lua'||mo==='sol'?3+Math.sin(t*.09+(mo==='lua'?3:0))*2:0};}
  if(mo==='malaquias'){q=m.hp<=0?Math.min(15,12+(m.cai>>4)):m.golpe>2||m.tonto>0||m.cansa>0?12:m.conj>2||m.lanc>0||m.girou>0?6+((t>>1)%6):(t>>2)%6;return{n:'arquimago',q,esp:false,z:3+Math.sin(t*.09)*2};}
  if(mo==='guarda'||mo==='elias'){vv();const n=mo==='elias'?17:16;q=m.ajoelha||m.cansa>0&&m.hp>0?16:m.hp<=0?13+Math.min(2,m.cai>>3):m.golpe>2||m.tonto>0?12:m.inv?9+((t>>1)%3):m.girou>9||m.lanc>5?8:m.conj>2||m.lanc>0?9+((t>>1)%3):anda?4+((t>>2)&3):(t>>3)&3;return{n:mo==='elias'?'elias':'guarda_'+(m.aura>=0?m.aura:m.el),q:k*n+q,esp,z:0};}
  if(mo==='cinza'){vv();q=m.deita!=null?12+m.deita:anda?4+((t*.4|0)&7):(t>>3)&3;return{n:'cinza',q:k*15+q,esp,z:0};}
  if(mo==='garoto'&&(m.gesto_||m.lanc>5||m.girou>9||m.conj>2)){vira(dx,dy);return{n:'garoto_g',q:k*4+({29:0,30:3,31:2,32:1}[m.gesto_]??1),esp,z:0};}
  if(mo==='garoto'){vv();if(m.deita!=null)return{n:'garoto_d',q:k*3+m.deita,esp,z:0};return{n:'garoto',q:k*10+(anda?(t*.42|0)&7:8+((t>>4)&1)),esp,z:0};}
  if(mo==='bento'){vv();q=m.ajoelha?13:m.gesto_||m.lanc>0?12:anda?4+((t*.38|0)&7):(t>>3)&3;return{n:'bento',q:k*14+q,esp,z:0};}
  if(mo==='lia'){if(m.danca)return{n:'lia',q:((t>>3)%8<4?0:18)+14+((t>>3)&3),esp:(t>>4)%2,z:0};vv();q=m.ajoelha?13:m.gesto_||m.lanc>0?12:anda?4+((t*.38|0)&7):(t>>3)&3;return{n:'lia',q:k*18+q,esp,z:0};}
  if(QUATORZE.has(mo)){vv();q=m.gesto_===30?13:m.gesto_||m.lanc>0?12:anda?4+((t*.38|0)&7):(t>>3)&3;return{n:mo,q:k*14+q,esp,z:0};}
  if(mo==='mascate')return{n:mo,q:(t>>3)&3,esp:false,z:0};if(typeof mo==='string'&&mo.startsWith('praia')){vv();return{n:mo,q:k*10+(anda?(t*.42|0)&7:8+((t>>4)&1)),esp,z:0};}
  if(typeof mo==='string'){vv();return{n:mo,q:mo.startsWith('vende')?(t>>3)%6:k*(mo==='soldado'?6:8)+(anda?(t>>2)%(mo==='soldado'?6:8):0),esp,z:0};}
  const el=m.el;
  // segurando o jato ou o raio de sol: uma pose só, firme. o pano balança devagar, e quem anda mexe só as pernas
  const v=Math.max(m.conj||0,m.lanc||0);if(m.segt>0||m.canal>0)m.jp_=1;else if(v<5)m.jp_=0;
  if(m.jp_&&m.hp>0&&!m.rende&&!(m.esq>0)&&!(m.golpe>2)&&!(m.tonto>0)&&!m.gesto_){m.cj_=v;const n='jato'+mo+'_'+el,S=Arte.a.s[n];if(S){vira(dx,dy);const nj=S.f.length/5;let a=(t>>3)&3;if(nj>4&&anda){const r=m.vx*m.vx+m.vy*m.vy,i=(t*PASSO[el]*(r<.12?.45:.62)|0)&7;a=4+(m.vx*dx+m.vy*dy<-.02?7-i:i);}return{n,q:k*nj+a,esp,z:0};}}
  // cada golpe tem começo, meio e fim: a pose segue o golpe, não o relógio. no fogo, um braço de cada vez
  if(v>(m.cj_||0)+1)m.gl_=(m.gl_||0)+1;m.cj_=v;
  if(m.rende){vira(dx,dy);q=17;}else if(m.hp<=0){q=17+Math.min(2,m.cai>>3);vira(dx,dy);if(m.cai>16)k=2;}
  else if(m.esq>0){const u=1-m.esq/m.edur;q=20+Math.min(2,(m.eel===2?(m.esq>>1)%3:u*3)|0);vira(m.ex,m.ey);z=m.z*1.6;}
  else if(m.gesto_){q=m.gesto_;k=q===30?0:k;vira(dx,dy);if(q===30){k=0;esp=false;}}
  else if(m.golpe>2||m.tonto>0){q=16;vira(dx,dy);}else if(m.girou>9||m.lanc>5){q=12;vira(dx,dy);}
  else if(m.conj>2||m.lanc>0||m.girou>0||m.segt>0){q=el===0?13+((m.gl_||0)&1):v>8?13:v>5?14:15;vira(dx,dy);}
  else if(anda){const r=m.vx*m.vx+m.vy*m.vy;q=4+((t*PASSO[el]*(r<.12?.6:1)|0)&7);vv();}
  // parado: com feitiço aceso fica em guarda; sem nada na mão, descansa, respira e às vezes olha em volta
  else{vira(dx,dy);if(m.mao||m.traco)q=(t>>3)&3;else{const u=(t+(m.x*7|0))%430;q=u>300&&u<340?27:u>345&&u<380?28:23+((t>>4)&3);}}
  return{n:'mago'+mo+'_'+(m.hp<=0||m.rende?0:m.esq>0?m.eel:el),q:k*NQ+q,esp,z};}
const alto=m=>m.tipo==='tita'?84:m.tipo==='objeto'?16:DOZE.has(m.modelo)?38:m.tipo==='lodo'?12:m.tipo==='golem'?30:m.tipo==='morcego'?22:m.modelo==='guarda'||m.modelo==='malaquias'?34:m.modelo==='elias'||m.modelo===6||m.modelo===7?30:m.tipo==='brasa'?14:25;
const BASEC={bianca:{0:'mago4_0'}};
// chefes enormes: corpo no fundo da sala e duas mãos soltas
const GIG={colosso:['colosso','punhao'],leviata:['leviata_g','cauda'],rei:['rei','mao_rei']};
function enorme(P,m,t,id){const x=m.x*E,y=m.y*E,[cn,mn]=GIG[m.forma];if(m.tipo==='mao'){if(m.dono.hp<=0||m.dono.oculto_)return;const alt=Math.max(0,m.alto_||0),q=m.est==='quebrada'?2:m.est==='chao'||m.est==='varre'||m.est==='palma'?1:0,cau=m.forma==='leviata',f=cau?(m.est==='chao'||m.est==='quebrada'?2:(t>>4)&1):q;P.mancha(x,y,15-alt*.14,7-alt*.06,.45+alt*.006);const tr=m.est==='mira'&&m.t_<12?((t&2)?1:-1):0;P.boneco(mn,f,x+tr,y+(cau?6:4),{esp:m.lado>0,z:alt*.8,claro:m.golpe>2?2.2:m.est==='quebrada'?.75:1.3,id,frente:alt>4?40:12});return;}
  if(m.oculto_){P.mancha(x,y+4,26,10,.4);return;}const mo=m.hp<=0,q=mo?Math.min(7,6+(m.cai>>4)):m.sopra||m.aberto>0||m.conj>4?4:m.golpe>3?5:(t>>4)&3,des=mo?Math.min(60,m.cai):0;if(mo&&m.cai>70)return;P.mancha(x,y+2,40,15,.6);P.boneco(cn,q,x+(mo?(t&2?1:-1):0),y+10+des*.5,{claro:m.golpe>3?1.9:1.32,corte:mo?cl((m.cai-30)/40):0,id,frente:14});}
// o que o chefe põe na sala e dá para quebrar
function coisa(P,m,t,id,x,y){if(m.hp<=0)return;P.mancha(x,y,m.forma==='gaiola'?12:7,4,.5);if(m.forma==='lapide')P.boneco('lapide',0,x+(m.golpe>2?((t&1)?1:-1):0),y,{cor:0,z:Math.min(0,(m.nasc_=(m.nasc_||0)+1)-14),claro:1.25,id});}
function corpo(P,m,t,id){if(m.invis)return;if(m.tipo==='tita'){window.Enorme.corpo(P,m,t,id);return;}if(GIG[m.forma]&&(m.tipo==='gigante'||m.tipo==='mao')){enorme(P,m,t,id);return;}if(m.oculto>0)return;const x=m.x*E,y=m.y*E,alt=m.alto_||0;if(m.hp<=0&&m.cai>(m.fica?1e9:26))return;
  if(m.tipo==='objeto'){coisa(P,m,t,id,x,y);return;}
  if(m.tipo==='brasa'){if(m.hp<=0)return;P.luz(x,y-AL,1.6,.8,.25,2.4);P.mancha(x,y,5,3,.6);return;}
  if(m.tipo==='morcego'){if(m.hp<=0&&m.cai>10)return;P.mancha(x,y,4,2,.6);const z=m.hp<=0?12-m.cai:12+Math.sin(t*.22+m.sx)*2,g=morcego(P)[(t>>1)%4===3?1:(t>>1)%4];P.figura(g,x,y-z,1,id,y+4);return;}
  if(m.modelo==='cachorro'){P.mancha(x,y,7,3,.6);P.figura(cao(P)[(t>>2)&1],x,y+1,1,id);return;}
  if(m.tipo==='lodo'){P.mancha(x,y,8,4,.5);const g=lodo(P)[m.hp<=0?1:m.arma>0?2:m.bote>0?1:m.anda?(t>>2)&1:(t>>3)&1];P.figura(g,x,y+1,m.hp<=0?Math.max(.1,1-m.cai/14):1,id);return;}
  const p=m.queda>0?{...pose(m,t),z:m.queda}:pose(m,t),gr=m.modelo==='guarda'||m.modelo==='malaquias'||DOZE.has(m.modelo)?1.4:m.tipo==='golem'||m.tipo==='bruto'?1.5:1;if(!Arte.a.s[p.n])p.n='mago2_1';if(!m.semsombra&&!alt){P.mancha(x,y,8*gr*(p.z>4?.7:1),4*gr*(p.z>4?.7:1),.5);if(p.z<4&&m.tipo!=='sombra'){const l=P.lume;if(l){const X=x-l[0],Y=(y-l[1])*1.5,d=Math.hypot(X,Y)+.1,c=Math.min(1.9,.8+d/60);P.sombra(p.n,p.q,x,y,{esp:p.esp,sx:X/d*c,sy:-Y/d*c*.62});}else P.sombra(p.n,p.q,x,y,{esp:p.esp,sx:.45,sy:.32});}}
  const corte=m.hp<=0&&!m.fica?cl((m.cai-10)/16):m.some||0;P.boneco(p.n,p.q,x,y,{esp:p.esp,cor:m.fixa??(m.esq>0?m.eel:m.el),z:(p.z||0)+alt,claro:1.32,frente:p.z?12:7,corte,id,vulto:m.eu_});if((m.rou||m.cab)&&!m.rende&&!(m.esq>0)&&corte<.3&&m.hp>0)window.Roupa.poe(P,m,p,t,x,y,alt);if(m.caj&&!m.rende&&!(m.esq>0)&&corte<.3&&m.hp>0)window.Cajado.segura(P,m,t,x,y);}
// cor que o estado dá ao corpo
function tinta(m,t){if(m.tipo==='tita')return window.Enorme.tinta(m);if(m.breu)return[26,10,48,.88];if(m.pedra)return m.metal||[168,160,176,.86];if(m.rasgado)return[70,34,120,.70];if(m.acesa)return[255,96,30,.34+.10*Math.sin(t*.3)];if(m.fant||m.tinge)return[104,52,168,.80];if(m.duplo)return[120,96,190,.42];if(m.sua)return[96,60,190,.62];if(m.tipo==='gigante'||m.tipo==='mao')return m.golpe>3?[255,240,220,.55]:m.est==='quebrada'?[30,26,40,.5]:null;if(m.golpe>3)return[255,250,240,.82];if(m.gelo>0)return[168,218,255,.62];if(m.arma>0&&(t>>1)&1)return[255,90,60,.45];if(m.queima>0)return[255,120,40,(t>>1)&1?.42:.22];if(m.molhado>.25)return[70,140,230,.20+.22*m.molhado];if(m.poeira>.3)return[196,156,96,.18+.18*m.poeira];if(m.casca>0)return[150,126,98,.34];if(m.afe>=0&&m.tipo!=='mago'&&m.tipo!=='lodo'&&m.tipo!=='brasa'){const c=COR8[m.afe];return[c[0]*.9,c[1]*.9,c[2]*.9,.36+.05*Math.sin(t*.15)];}if(m.tipo==='armadura')return[40,40,56,.30];if(m.enorme_)return null;if(m.tipo==='arqueira')return null;if(m.tipo==='arqueira')return[90,190,170,.22];if(m.tipo==='invocador')return[210,90,190,.30];return null;}
const REACAO=['Escaldou!','Explodiu!','Derreteu!','Congelou!','Atolou!','Cegou!'],CREA=[[236,240,246],[255,190,80],[255,140,60],[170,220,255],[206,160,100],[240,204,130]],SELO=['Incendiou!','Encharcou!','Arremessou!','Prendeu!'];
const EST=[[0,-1],[-1,0],[0,0],[1,0],[0,1]],QUI=[[-1,-1],[1,-1],[-1,1],[1,1]];
const CORX=e=>e>3?[.66,.44,1]:e<0?[1,.95,.85]:COR[e]; // seta de sombra é roxa
const ONDA=170,VOLTA=12; // pontos por segundo que a onda do tempo anda, e quantos quadros antes do fim ela volta
const TFOGO=[[1,.99,.86],[1,.82,.38],[.98,.52,.14],[.74,.20,.08]],TF=TFOGO,TZ=[[1,1,1],[.72,.94,1],[.34,.66,1],[.16,.30,.86]],TR_=[0,TZ,[[1,1,1],[.80,1,.92],[.48,.84,.70],[.26,.52,.44]],[[1,.94,.80],[.86,.68,.44],[.60,.44,.28],[.34,.24,.18]]]; // fogo comum e fogo azul
class Vista{
  constructor(P,U){this.P=P;this.U=U;this.fx=new Efeitos();this.t=0;this.cx=0;this.cy=0;this.treme=0;this.num=new Map();this.pal=[];this.almas=[];this.pausa=0;this.raios=[];this.par=[];this.tp=null;}
  // só cinco salas ficam montadas na memória: a que volta depois de muito tempo precisa ser refeita
  sala(M,ceu){M.monta?.();this.M=M;this.tp=null;this.curas=[];this.coroas=[];this.cinz=[];this.cent=[];this.fx.limpa();this.P.part=[];this.num.clear();this.pal=[];this.almas=[];this.raios=[];this.par=M.marcas_||[];M.marcas_=this.par;this.salto=1;const P=this.P,k=M.tema;
    const L=[[[.62,.52,.52],[.27,.24,.35],[.8,.5,.3],[9,6,15]],[[.44,.56,.58],[.20,.28,.36],[.5,.8,.8],[5,10,16]],[[.74,.50,.40],[.30,.20,.24],[.9,.5,.3],[16,7,10]],[[.50,.44,.64],[.25,.21,.40],[.72,.5,1.1],[10,6,20]],[[.64,.56,.62],[.30,.25,.38],[.8,.6,1.1],[12,8,20]],
      [[.46,.52,.70],[.22,.24,.42],[.10,.24,.20],[8,10,24]],[[.98,.82,.60],[.32,.30,.46],[.6,.45,.2],[14,10,20]],[[.66,.72,.92],[.30,.36,.56],[.3,.5,.7],[14,18,30]],[[.80,.56,.46],[.30,.22,.28],[1,.5,.2],[18,8,10]],[[.70,.62,.84],[.36,.31,.54],[.35,.25,.5],[16,10,32]],/* praia */[[.72,.64,.50],[.30,.33,.46],[.5,.5,.4],[20,60,84]]][k]||[[1.62,1.20,.72],[.36,.32,.52],[1.05,.72,.26],[8,6,14]];
    const c=this.cl_=M.clima||L;P.clima(c[0],c[1],[-.4,.62,.62]);P.brilho=c[2];P.vazio=c[3];P.estrelas=k===4||k===9||k===5;P.vivo=1.32;P.escuro=M.escuro||null;P.pulso=1;}
  // tempo parado, igual à fogueira da Câmara: sai uma onda dele e tudo que ela toca fica frio, menos ele e o fogo. no fim outra onda devolve a cor
  // tp: v quando parou, t0 o relógio da luta nessa hora, x e y de onde a onda saiu; f, X e Y são da onda da volta
  frio_(f){const {P,tp:a,idEu}=this,{W,Hy,px:q,Id}=P,[cx,cy]=P.cam,r=(this.t-a.v)*ONDA,r2=a.f==null?0:(this.t-a.f)*ONDA,F=f.q[0],GW=f.W,GH=f.H;for(let y=0;y<Hy;y++){const gy=(y+cy+AL)/E|0;for(let x=0;x<W;x++){const c=y*W+x;if(idEu&&Id[c]===idEu)continue;let k=cl((r-Math.hypot(x+cx-a.x,y+cy-a.y))/9);if(r2>0&&k>0)k*=1-cl((r2-Math.hypot(x+cx-a.X,y+cy-a.Y))/9);if(k<=0)continue;const gx=(x+cx)/E|0;if(gx>=0&&gy>=0&&gx<GW&&gy<GH)k*=1-cl(F[gy*GW+gx]*3-.2);const o=c*4,R_=q[o],G_=q[o+1],B_=q[o+2],l=R_*.34+G_*.44+B_*.22;q[o]=R_+(l*.60-R_)*k;q[o+1]=G_+(l*.80-G_)*k;q[o+2]=B_+(Math.min(255,l*1.2+16)-B_)*k;}}}
  // a beirada da onda entorta o que está atrás dela
  onda_(x0,y0,r,cor){if(r<=0||r>330)return;const {P}=this,{W,Hy,px:q}=P,X0=x0-P.cam[0],Y0=y0-P.cam[1],o=q.slice(0,W*Hy*4);for(let y=0;y<Hy;y++)for(let x=0;x<W;x++){const X=x-X0,Y=y-Y0,d=Math.sqrt(X*X+Y*Y)+.01,e=Math.abs(r-d);if(e>=7)continue;const on=1-e/7,z=on*3,i=(cl(Math.round(y-Y/d*z),0,Hy-1)*W+cl(Math.round(x-X/d*z),0,W-1))*4,p=(y*W+x)*4,g=on*on*150*cl(1.25-r/260);q[p]=o[i]+g*cor[0];q[p+1]=o[i+1]+g*cor[1];q[p+2]=o[i+2]+g*cor[2];}}
  camera(alt,alvo,outro){const {W,H}=this.P,V=H-alt,M=this.M;let x=alvo.x*E,y=alvo.y*E-8;/* chefe enorme: a câmera sobe para ele caber */if(outro&&outro.tipo==='tita'){x+=cl((outro.x-alvo.x)*E*.36,-W/2+24,W/2-24);y+=cl(((outro.y-alvo.y)*E-44)*.62,-V/2+28,V/2-46);}else if(outro){x+=cl((outro.x-alvo.x)*E*.4,-W/2+26,W/2-26);y+=cl((outro.y-alvo.y)*E*.4,-V/2+34,V/2-34);}const eixo=(p,tam,v)=>tam<=v?(tam-v)/2:cl(p-v/2,-2,tam-v+2);x=eixo(x,M.w,W);y=eixo(y,M.h,V);const k=this.salto?1:.12;this.salto=0;this.cx+=(x-this.cx)*k;this.cy+=(y-this.cy)*k;}
  diz(m,t,c){this.pal=this.pal.filter(p=>p.m!==m);this.pal.push({m,t,c,v:34});}
  estilha(X,Y,n,c,f=1){for(let i=0;i<n;i++){const a=R()*6.28,s=(30+R()*80)*f;this.P.solta({x:X+(R()-.5)*8,y:Y-R()*8,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7-26*f,g:170,v:.4+R()*.45,r:c[0],gg:c[1],b:c[2],f:4,s:R()<.45?2:1});}}
  // cada acontecimento da luta vira algo que se vê, se ouve e se sente
  conta(L,ev,eu,som,vibra){const {P,fx}=this;for(const v of ev){window.Marcas.evento(this,v,L);const X=v.x*E,Y=v.y*E-({estoura:AL,fusao:AL,gira:AL,bate:AL}[v.t]||0),m=v.i!=null?L.m[v.i]:null,meu=m===eu;
    if(v.t==='dano'){let n=this.num.get(m);/* soma só o que vem junto: passou um instante, começa outro número */if(!n||this.t-n.i>.55)n={v:0,m,i:this.t};n.v+=v.d;n.t=v.leve?12:20;n.f=v.leve?n.f||0:5;n.meu=meu;this.num.set(m,n);m.visto=70;if(!v.leve){const c=CORX(v.el);for(let i=0;i<9;i++){const a=R()*6.28,s=40+R()*70;P.solta({x:X,y:Y-9,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.8,v:.18+R()*.25,r:c[0],gg:c[1],b:c[2],f:6,risco:.05});}this.pausa=Math.max(this.pausa,v.d>12?3:1);this.treme=Math.max(this.treme,meu?4:v.d>12?3.5:2);if(meu)vibra?.(Math.min(60,16+v.d*2));}}
    else if(v.t==='cinzas'){if(m)(this.cinz=this.cinz||[]).push({m,t:0,f:156});}
    else if(v.t==='estoura'&&v.el===1){const T=(v.nv?.7+.12*v.nv:1)*(v.leve?.6:1),y0=Y+AL;(this.coroas=this.coroas||[]).push({x:X,y:y0,t:0,T:T*1.15,k:R()*6});this.roda_(X,y0,15*T);this.roda_(X,y0,24*T,-5);
      // coroa de respingos: sobe em volta e cai de novo
      for(let i=0;i<(v.certo?40:30)*T;i++){const a=i/15*6.283+R()*.4,q=(26+R()*46)*T;P.solta({x:X+Math.cos(a)*4,y:Y+4,vx:Math.cos(a)*q,vy:Math.sin(a)*q*.5-66-R()*60,g:290,v:.46+R()*.30,r:.5+R()*.45,gg:.80+R()*.2,b:1,f:1.2,s:R()<.6?2:1});}if(v.nv>3)this.treme=Math.max(this.treme,4);}
    else if(v.t==='estoura'){const T=v.nv?.7+.12*v.nv:1,c=v.azul?[.5,.75,1]:CORX(v.el);fx.anel(X,Y,[26,26,32,22,14][v.el]*(v.leve?.5:1)*.8*T,c);if(!v.leve&&(v.el===3||v.el===0))fx.racha(X,Y+AL);for(let i=0;i<(v.certo?16:8)*T;i++){const a=R()*6.28,s=30+R()*80;P.solta({x:X,y:Y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,v:.25+R()*.4,r:c[0],gg:c[1],b:c[2],l:v.el===0?.12:0,arr:.05,g:v.el===1?150:0,s:R()<.3?2:1});}if(v.nv>3)this.treme=Math.max(this.treme,4);}
    else if(v.t==='bate'){if(this.par.length>70)this.par.shift();if(!v.j||R()<.3)this.par.push({x:X+(R()-.5)*4,y:Y+(R()-.5)*3,r:v.j?3+R()*2:5+R()*2,el:v.el,v:v.el===3?1e9:900,b:v.y*E});const c=CORX(v.el);if(!v.j||this.t*30%3<1)for(let i=0;i<(v.j?3:7);i++)P.solta({x:X,y:Y,vx:(R()-.5)*60,vy:v.el===0?-20-R()*40:-10-R()*30,g:v.el===0?-20:140,v:.25+R()*.4,r:c[0],gg:c[1],b:c[2],f:4,l:v.el===0?.05:0});}
    else if(v.t==='reacao'){this.diz(m,REACAO[v.k],CREA[v.k]);const c=CREA[v.k].map(q=>q/255);fx.anel(X,Y+4,26,c,.5);if(v.k===1||v.k===2)fx.racha(X,Y+4);for(let i=0;i<26;i++){const a=R()*6.28,s=40+R()*90;P.solta({x:X,y:Y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,v:.3+R()*.5,r:c[0],gg:c[1],b:c[2],f:4,s:R()<.4?2:1});}this.treme=5;this.pausa=4;vibra?.(30);}
    else if(v.t==='bebe'){this.diz(m,'Absorveu',COR8[v.el]);for(let i=0;i<10;i++){const a=R()*6.28,q=16+R()*8;P.solta({x:X+Math.cos(a)*q,y:Y-10+Math.sin(a)*q,vx:-Math.cos(a)*40,vy:-Math.sin(a)*40,v:.4,r:COR[v.el][0],gg:COR[v.el][1],b:COR[v.el][2],f:4,puxa:[X,Y-10],fo:200,gi:0});}}
    else if(v.t==='fraco'){m.fraco_=16;fx.anel(X,Y-8,20,[1,1,.8],.25);}
    else if(v.t==='selo'){this.diz(m,SELO[v.el],COR8[v.el]);fx.anel(X,Y-6,30,COR[v.el],.4);fx.anel(X,Y-6,18,[1,1,.9],.3);for(let i=0;i<24;i++){const a=i/24*6.28;P.solta({x:X+Math.cos(a)*6,y:Y-8+Math.sin(a)*5,vx:Math.cos(a)*110,vy:Math.sin(a)*90,v:.25+R()*.2,r:COR[v.el][0],gg:COR[v.el][1],b:COR[v.el][2],f:5,risco:.05,s:2});}this.treme=6;this.pausa=5;vibra?.(35);}
    else if(v.t==='corta'){this.diz(m,'Interrompeu!',[255,236,170]);}
    else if(v.t==='parou'){this.tp={v:this.t,t0:L.t,x:X,y:Y-8,f:null};this.pausa=5;vibra?.(60);}
    else if(v.t==='abre_'){this.diz(m,'Aberto!',[255,226,130]);fx.anel(X,Y-12,26,[1,.88,.45],.4);fx.anel(X,Y-12,14,[1,1,.85],.25);for(let i=0;i<14;i++){const a=i/14*6.283;P.solta({x:X+Math.cos(a)*10,y:Y-14+Math.sin(a)*9,vx:Math.cos(a)*70,vy:Math.sin(a)*60,v:.3,r:1,gg:.88,b:.45,f:5,risco:.05});}}
    else if(v.t==='firme'){for(let i=0;i<5;i++)P.solta({x:X+(R()-.5)*16,y:Y-10-R()*14,vx:(R()-.5)*70,vy:-10-R()*30,g:120,v:.2+R()*.15,r:.70,gg:.70,b:.78,f:6,risco:.03});}
    else if(v.t==='tomou'){this.diz(m,'Tomé',COR8[3]);fx.anel(X,Y-10,24,[.72,.44,1],.4);fx.anel(X,Y-10,16,COR[3],.3);this.estilha(X,Y-8,14,[.62,.48,.70]);this.treme=5;}
    else if(v.t==='couro'){this.diz(m,'Couro de pedra',COR8[3]);fx.racha(X,Y+2);fx.anel(X,Y-6,26,COR[3],.5);this.estilha(X,Y-6,16,[.74,.58,.36]);this.treme=5;}
    else if(v.t==='fonte'){this.diz(m,'Fonte viva',COR8[1]);fx.anel(X,Y-6,30,COR[1],.6);for(let i=0;i<22;i++)P.solta({x:X+(R()-.5)*16,y:Y+2,vx:(R()-.5)*14,vy:-50-R()*50,v:.6+R()*.4,r:.5,gg:.8,b:1,f:3,s:R()<.4?2:1});}
    else if(v.t==='certeiro'){this.diz(m,'Certeiro',[255,220,120]);fx.anel(X,Y-8,18,[1,.86,.4],.4);}
    else if(v.t==='espinho'){for(let i=0;i<9;i++){const a=R()*6.28;P.solta({x:X,y:Y-8,vx:Math.cos(a)*80,vy:Math.sin(a)*70,v:.22,r:1,gg:.9,b:.7,f:6,risco:.05});}}
    else if(v.t==='dispara'){fx.anel(X,Y,20,[1,.9,.7],.35);}
    else if(v.t==='fantasma'){fx.anel(X,Y-6,22,[.8,.6,1],.4);for(let i=0;i<16;i++)P.solta({x:X+(R()-.5)*12,y:Y-R()*24,vx:(R()-.5)*20,vy:-6,v:.5+R()*.3,r:.7,gg:.5,b:1,f:3,s:2});}
    else if(v.t==='semmana'){if(meu)this.diz(m,'Sem mana',[150,206,255]);}
    else if(v.t==='gasta'){if(meu){const c=COR[v.el];for(let i=0;i<5;i++)P.solta({x:X||eu.x*E,y:(Y||eu.y*E)-12,vx:(R()-.5)*50,vy:-20-R()*20,v:.3,r:c[0],gg:c[1],b:c[2],f:5});}}
    else if(v.t==='acende'){fx.anel(X,Y-6,14,COR[v.el],.3);if(v.b>=0){fx.anel(X,Y-6,22,COR[v.b],.45);for(let i=0;i<18;i++){const a=i/18*6.28,c=COR[i&1?v.el:v.b];P.solta({x:X+Math.cos(a)*18,y:Y-10+Math.sin(a)*14,vx:-Math.sin(a)*60,vy:Math.cos(a)*50,v:.35,r:c[0],gg:c[1],b:c[2],f:5,risco:.05,puxa:[X,Y-10],fo:420,gi:90});}}}
    else if(v.t==='falha'){for(let i=0;i<8;i++)P.solta({x:X+(R()-.5)*8,y:Y-12,vx:(R()-.5)*20,vy:-12-R()*14,v:.4,r:.5,gg:.46,b:.52,f:3,s:2});}
    else if(v.t==='cura'){if(m)(this.curas=this.curas||[]).push({m,t:0,f:36,nv:v.nv||1});fx.anel(X,Y-4,20+v.nv*2,[.5,1,.7],.6);fx.anel(X,Y-4,12,[.8,1,.9],.4);for(let i=0;i<18+v.nv*8;i++){const a=R()*6.28,r=6+R()*(8+v.nv*2);P.solta({x:X+Math.cos(a)*r,y:Y+Math.sin(a)*r*.6,vx:-Math.sin(a)*26,vy:-26-R()*34,v:.5+R()*.5,r:.55,gg:1,b:.70,f:3,s:R()<.3?2:1});}}
    else if(v.t==='folego'){this.diz(m,'Ainda não!',[255,240,170]);fx.anel(X,Y-6,40,[1,.95,.6],.6);this.treme=9;this.pausa=9;}
    else if(v.t==='veste'){if(v.nv>2&&m)(this.passa_=this.passa_||[]).push({g:'carneiro',m,dx:N.DX[m.mira]<0?-1:1,t:0,f:26,nv:v.nv});fx.racha(X,Y+2);fx.anel(X,Y-4,18,COR[3],.4);this.treme=4;for(let i=0;i<16;i++)P.solta({x:X+(R()-.5)*26,y:Y+4,vx:(R()-.5)*16,vy:-60-R()*50,g:150,v:.5+R()*.3,r:.8,gg:.62,b:.36,f:4,s:2});}
    else if(v.t==='casca'){fx.anel(X,Y-6,14,COR[3],.25);this.estilha(X,Y-6,12,[.74,.58,.36]);}
    else if(v.t==='chama_meteoro'){fx.anel(X,Y,20,[1,.5,.2],.8);}
    else if(v.t==='meteoro'){const T=v.r||1,c=v.azul?[.5,.76,1]:[1,.6,.2];fx.racha(X,Y);fx.racha(X-6,Y+3);fx.racha(X+7,Y-2);fx.anel(X,Y,40*T,c,.55);fx.anel(X,Y,26*T,[1,.95,.7],.35);this.treme=Math.max(this.treme,9*T);this.pausa=3;vibra?.(60);for(let i=0;i<36*T;i++){const a=R()*6.28,s=50+R()*130;P.solta({x:X,y:Y-4,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7-40,g:170,v:.4+R()*.7,r:c[0],gg:c[1]*(.8+R()*.4),b:c[2],f:3,l:.05,s:R()<.4?2:1});}}
    else if(v.t==='raio'){if(v.nv>1&&!v.leve)(this.cent=this.cent||[]).push({x:X,y:Y-AL,t:0,f:11,nv:v.nv,k:R()*6});this.raios.push({p:v.p,t:v.leve?5:9,nv:v.nv||1,leve:v.leve});if(!v.leve){this.treme=4+v.nv;this.pausa=2;vibra?.(24);}for(const [x,yy] of v.p.slice(1)){const y=yy-AL/E;fx.anel(x*E,y*E,v.leve?7:12+v.nv*2,[.8,1,1],.25);for(let i=0;i<(v.leve?4:10);i++){const a=R()*6.28,s=60+R()*90;P.solta({x:x*E,y:y*E,vx:Math.cos(a)*s,vy:Math.sin(a)*s,v:.15+R()*.25,r:.85,gg:1,b:1,f:7,risco:.05});}}}
    else if(v.t==='fusao'){const a=COR[v.a],b=COR[v.b];fx.anel(X,Y,34,a,.5);fx.anel(X,Y,24,b,.4);this.treme=7;for(let i=0;i<34;i++){const g=R()*6.28,s=50+R()*100,c=i&1?a:b;P.solta({x:X,y:Y,vx:Math.cos(g)*s,vy:Math.sin(g)*s*.8,v:.3+R()*.5,r:c[0],gg:c[1],b:c[2],f:4,s:R()<.4?2:1});}}
    else if(v.t==='mistura'){const a=COR[v.a],b=COR[v.b];for(let z=1;z<(v.fn||1);z++){fx.anel(X,Y-6,34+z*14,z&1?b:a,.5+z*.1);for(let i=0;i<14;i++){const g=i/14*6.283+z,c=i&1?a:b;P.solta({x:X+Math.cos(g)*(24+z*8),y:Y-8+Math.sin(g)*(18+z*6),vx:-Math.sin(g)*80,vy:Math.cos(g)*60-20,v:.45,r:c[0],gg:c[1],b:c[2],f:4,s:2});}}fx.anel(X,Y-6,34,a,.45);fx.anel(X,Y-6,22,b,.35);for(let i=0;i<26;i++){const g=i/26*6.283,c=i&1?a:b;P.solta({x:X,y:Y-8,vx:Math.cos(g)*90,vy:Math.sin(g)*70,v:.35,r:c[0],gg:c[1],b:c[2],f:5,risco:.05});}this.treme=Math.max(this.treme,3);}
    else if(v.t==='fio'){const n=24;for(let i=0;i<n;i++){const u=i/n,x=X+(v.X*E-X)*u,y=Y-8+(v.Y*E-Y)*u+Math.sin(u*3.14)*-10;P.solta({x,y,vx:(v.X*E-X)*.8,vy:(v.Y*E-Y)*.8,v:.3,r:v.el?.5:1,gg:v.el?1:.35,b:v.el?.8:.40,f:4});}}
    else if(v.t==='raizes'){for(let q=0;q<14;q++){let x=X,y=Y,a=q/14*6.283;for(let i=0;i<v.r*E*.8;i+=2){a+=(R()-.5)*.5;x+=Math.cos(a)*2;y+=Math.sin(a)*1.6;P.solta({x,y,vx:0,vy:-2,v:.5+i*.012,r:.40,gg:.66,b:.30,f:2});}}}
    else if(v.t==='pulo'){for(let i=0;i<8;i++)P.solta({x:X+(R()-.5)*8,y:Y+2,vx:(R()-.5)*30,vy:-6-R()*8,v:.3+R()*.2,r:.7,gg:.62,b:.55,f:4,s:2});}
    else if(v.t==='some'||v.t==='fumaca'){for(let i=0;i<(v.t==='some'?26:14);i++){const a=R()*6.28,q=R()*10;P.solta({x:X+Math.cos(a)*q,y:Y-8+Math.sin(a)*q,vx:Math.cos(a)*22,vy:Math.sin(a)*18-14,v:.4+R()*.4,r:.42,gg:.30,b:.56,f:4,s:2});}}
    else if(v.t==='vira'){const c=v.el>=0?COR[v.el]:[1,.8,.6];this.treme=18;this.pausa=7;fx.anel(X,Y-14,90,c,1.1);fx.anel(X,Y-14,54,[1,1,1],.7);for(let i=0;i<70;i++){const a=R()*6.28,q=40+R()*90;P.solta({x:X+Math.cos(a)*10,y:Y-20+Math.sin(a)*10,vx:Math.cos(a)*q,vy:Math.sin(a)*q-20,v:.6+R()*.6,r:c[0],gg:c[1],b:c[2],f:2.5,s:R()<.5?2:1});}vibra?.(90);}
    else if(v.t==='abriu_'){fx.anel(X,Y-20,60,[1,.9,.5],.8);this.diz(m,'Aberto!',[255,226,130]);this.treme=8;}
    else if(v.t==='carrega'){fx.anel(X,Y-24,44,COR[Math.max(0,v.el)],.9);}
    else if(v.t==='punho')(this.punhos=this.punhos||[]).push({x:v.x,y:v.y,r:v.r,el:v.el,magma:v.magma,t:0});
    else if(v.t==='escudo'){const c=COR[v.el];fx.anel(X,Y-12,24,c,.4);for(let i=0;i<18;i++){const a=R()*6.28;P.solta({x:X+Math.cos(a)*22,y:Y-12+Math.sin(a)*20,vx:-Math.cos(a)*50,vy:-Math.sin(a)*46,v:.35,r:c[0],gg:c[1],b:c[2],f:3});}}
    else if(v.t==='segura'){const m=L.m[v.i];if(m&&m.esc)m.esc.fl=5;const c=COR[v.el];for(let i=0;i<7;i++){const a=R()*6.28;P.solta({x:X+Math.cos(a)*13,y:Y-12+Math.sin(a)*15,vx:Math.cos(a)*50,vy:Math.sin(a)*50,v:.25+R()*.2,r:c[0],gg:c[1],b:c[2],f:4});}if(eu===m)vibra?.(10);}
    else if(v.t==='rompe'){const c=COR[v.el];fx.anel(X,Y-12,30,c,.4);for(let i=0;i<30;i++){const a=i/30*6.28;P.solta({x:X+Math.cos(a)*14,y:Y-12+Math.sin(a)*16,vx:Math.cos(a)*(50+R()*50),vy:Math.sin(a)*(50+R()*50),g:140,v:.4+R()*.3,r:c[0],gg:c[1],b:c[2],f:3,s:R()<.4?2:1});}this.treme=4;}
    else if(v.t==='geiser'){fx.anel(X,Y,30*v.r,COR[1],.5);for(let i=0;i<50;i++)P.solta({x:X+(R()-.5)*14,y:Y,vx:(R()-.5)*50,vy:-90-R()*110,g:260,v:.7+R()*.4,r:.6,gg:.88,b:1,f:3,s:R()<.5?2:1});this.treme=6;}
    else if(v.t==='casco'){fx.anel(X,Y-10,14,[.84,.70,.52],.3);this.diz(m,'Casco!',COR8[3]);}
    else if(v.t==='paciencia')fx.anel(X,Y-10,24,[1,.95,.7],.4);
    else if(v.t==='batida'){fx.anel(X,Y-6,50,[1,.4,.4],.6);this.treme=7;vibra?.(50);}
    else if(v.t==='estalo_')fx.anel(X,Y-4,24*E,COR[v.el],.3);
    else if(v.t==='geada'){for(const q of [1,.66,.33])fx.anel(X,Y-4,v.r*E*q,[.72,.94,1],.35+q*.3);for(let i=0;i<54;i++){const a=R()*6.28,r=Math.sqrt(R())*v.r*E;P.solta({x:X+Math.cos(a)*r,y:Y+Math.sin(a)*r*.8-R()*14,vx:Math.cos(a)*16,vy:-6-R()*16,g:26,v:.6+R()*.7,r:.8,gg:.95,b:1,f:2,s:R()<.3?2:1});}this.treme=5;}
    else if(v.t==='brio'){fx.anel(X,Y-10,26,[1,.52,.2],.5);for(let i=0;i<22;i++){const a=i/22*6.28;P.solta({x:X+Math.cos(a)*20,y:Y-10+Math.sin(a)*18,vx:-Math.cos(a)*44,vy:-Math.sin(a)*40-14,v:.45,r:1,gg:.5+R()*.4,b:.2,f:2,s:2});}}
    else if(v.t==='conduz'){this.diz(m,'Deu choque!',[150,226,255]);for(let i=0;i<16;i++){const a=R()*6.28,s=40+R()*70;P.solta({x:X+(R()-.5)*8,y:Y-4-R()*16,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7,v:.18+R()*.2,r:.62,gg:.92,b:1,f:5,risco:.05});}P.luz(X,Y-8,.6,1.2,1.6,1);}
    else if(v.t==='estilhaca'){this.diz(m,'Quebrou!',CREA[3]);for(let i=0;i<34;i++){const a=R()*6.28,s=50+R()*110;P.solta({x:X+(R()-.5)*10,y:Y-R()*22,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7-30,g:190,v:.4+R()*.4,r:.8,gg:.94,b:1,f:4,s:R()<.5?2:1});}this.treme=6;this.pausa=5;vibra?.(45);}
    else if(v.t==='parede'){fx.racha(X,Y-4);fx.anel(X,Y-6,16,[1,.95,.85],.3);this.estilha(X,Y-6,12,[.7,.62,.6]);this.treme=5;this.pausa=3;}
    else if(v.t==='racha'||v.t==='choque'){if(v.t==='choque')this.estilha(X,Y-12,10,[.9,.96,1],.7);this.estilha(X,Y-8,12,[.62,.56,.58]);this.treme=5;}
    else if(v.t==='quebra'){const c={caixote:[.66,.44,.24],tonel:[.60,.38,.20],jarro:[.80,.44,.26],polvora:[.8,.3,.2],pilar:[.62,.56,.60]}[v.tipo]||[.6,.55,.55];this.estilha(X,Y-6,v.tipo==='pilar'?40:18,c,v.tipo==='pilar'?1.3:1);fx.racha(X,Y);if(v.tipo==='pilar'){this.treme=9;this.pausa=4;vibra?.(50);for(let i=0;i<16;i++)P.solta({x:X+(R()-.5)*26,y:Y-R()*10,vx:(R()-.5)*40,vy:-8-R()*14,v:.8+R()*.6,r:.55,gg:.50,b:.54,f:1.4,s:3});}else this.treme=Math.max(this.treme,2.5);}
    else if(v.t==='explode'){fx.racha(X,Y);fx.racha(X-8,Y+4);fx.racha(X+8,Y-3);fx.anel(X,Y,44,[1,.8,.4],.5);fx.anel(X,Y,30,[1,1,.8],.3);this.treme=12;this.pausa=5;vibra?.(80);for(let i=0;i<50;i++){const a=R()*6.28,s=60+R()*150;P.solta({x:X,y:Y-6,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7-40,g:150,v:.4+R()*.7,r:1,gg:.5+R()*.4,b:.2,f:3,l:.06,s:R()<.5?2:1});}}
    else if(v.t==='golpe'){fx.anel(X,Y,v.r*E,CORX(v.el),.4);fx.racha(X,Y);this.treme=Math.max(this.treme,6);this.estilha(X,Y,14,v.el>=0?COR[v.el]:[.7,.6,.6]);vibra?.(24);}
    else if(v.t==='fase'){this.treme=12;this.pausa=8;fx.anel(X,Y,60,CORX(v.el),.8);fx.anel(X,Y,40,[1,1,1],.5);if(v.el>=0)this.diz(m,['Fogo','Água','Ar','Terra'][v.el],COR8[v.el]);vibra?.(70);}
    else if(v.t==='bloqueia'){this.diz(m,'Bloqueou',[180,186,200]);for(let i=0;i<8;i++)P.solta({x:X+N.DX[m.mira]*8,y:Y-10+N.DY[m.mira]*6,vx:(R()-.5)*90,vy:(R()-.5)*90,v:.15+R()*.2,r:1,gg:.95,b:.7,f:7,risco:.04});}
    else if(v.t==='escapou'){if(meu){this.diz(m,'Esquivou',[240,236,214]);}}
    else if(v.t==='esquiva')fx.anel(X,Y,[14,16,20,12][v.el],COR[v.el],.3);
    else if(v.t==='trombada'||v.t==='tremor'){fx.anel(X,Y,(v.t==='tremor'?28:18)*(v.r||1),COR[3],.4);fx.racha(X,Y);fx.racha(X+3,Y+2);this.treme=6;vibra?.(35);}
    else if(v.t==='desaba')this.estilha(X,Y,7,[.5,.42,.4],.6);
    else if(v.t==='gira'&&v.el!==3)fx.anel(X,Y,18,COR[v.el],.35);
    else if(v.t==='acendeu'||v.t==='abre'&&v.tipo==='pedestal'){fx.anel(X,Y-10,20,[1,.9,.5],.4);for(let i=0;i<14;i++)P.solta({x:X+(R()-.5)*8,y:Y-14,vx:(R()-.5)*30,vy:-30-R()*40,v:.4+R()*.4,r:1,gg:.75,b:.3,f:4,l:.06});}
    else if(v.t==='apagou'||v.t==='apaga'){for(let i=0;i<14;i++)P.solta({x:X+(R()-.5)*8,y:Y-14,vx:(R()-.5)*12,vy:-14-R()*18,v:.8+R()*.6,r:.8,gg:.8,b:.86,f:1.4,s:2});}
    else if(v.t==='abre'){fx.anel(X,Y,30,[1,.92,.7],.6);this.estilha(X,Y-6,30,[.7,.6,.5]);this.treme=v.tipo==='rachada'?8:4;}
    else if(v.t==='resiste')for(let i=0;i<5;i++)P.solta({x:X+(R()-.5)*26,y:Y-6-R()*10,vx:(R()-.5)*30,vy:-R()*20,v:.25,r:.6,gg:.56,b:.6,f:5});
    else if(v.t==='cai'){fx.anel(X,Y,22,meu?[1,.3,.25]:[.8,.6,1],.6);this.treme=6;this.pausa=6;for(let i=0;i<24;i++){const a=R()*6.28,s=20+R()*60;P.solta({x:X,y:Y-10,vx:Math.cos(a)*s,vy:Math.sin(a)*s-20,v:.5+R()*.6,r:.55,gg:.40,b:.85,f:2,s:R()<.4?2:1});}}
    som?.evento(v,L,eu);}
    // o tempo está acabando: a onda da volta sai dele um pouco antes, para dar tempo de se afastar
    const a=this.tp;if(a&&a.f==null&&L.parou<=VOLTA&&this.t>a.v){a.f=this.t;a.X=eu.x*E;a.Y=eu.y*E-8;som?.toca('ponto');vibra?.(40);}if(a&&a.f!=null&&this.t-a.f>2)this.tp=null;}
  roda_(x,y,r,t=0){(this.rodas_=this.rodas_||[]).push({x,y,r,t});if(this.rodas_.length>24)this.rodas_.shift();}
  soltaAlmas(n,x,y,para,chega){for(let i=0;i<Math.min(12,n);i++)this.almas.push({x:x*E+(R()-.5)*12,y:y*E-8,para,t:-.10*i,d:.75,c:(R()-.5)*44,chega:i===0?chega:null});}
  selo(d,on,frac){const P=this.P,p=this.M.portas[d],hz=d==='N'||d==='S',cx=p.x*E,cy=p.y*E,n=hz?22:16,t=this.t;for(let i=-n;i<=n;i++){const h=hz?15:9;for(let j=0;j<h;j++){const w=Math.sin(i*.5+t*4+j*.6)+Math.sin(j*.9-t*6+i*.2);if(w<(j<2||j>h-3?.1:.75))continue;const x=hz?cx+i:cx+(j-h/2)*.6,y=hz?cy+3-j:cy+i*.8;P.pontoD(x,y,on?[.62,.40,.95]:[.9,.74,1],.75,hz?cy+4:cy+i*.8+6);}}
    if(frac)for(let i=0;i<frac[1];i++){const x=cx+(i-(frac[1]-1)/2)*(frac[1]>9?4:6),y=cy-17,a=i<frac[0];for(const [u,v] of EST)P.ponto(x+u,y+v,a?[1,.86,.5]:[.30,.22,.38]);if(a)P.ponto(x,y-2,[1,.7,.3]);}}
  // golpes anunciados: mancha no chão que enche até a hora do impacto
  // o que o chefe mantém na sala: fio, teia, ponteiro, marca segura, sucção
  deco(L){const P=this.P,t=this.t,reta=(d,f)=>{const X=d.x*E,Y=d.y*E,A=d.X*E-X,B=d.Y*E-Y,n=Math.max(1,Math.ceil(Math.hypot(A,B)));for(let i=0;i<=n;i++)f(X+A*i/n,Y+B*i/n,i,n);};
    for(const m of L.m)if(m.tipo==='objeto')window.Enorme.objeto(P,m,L.t);for(const d of L.deco||[]){if(window.Enorme.deco(this,d))continue;if(d.t==='elo'||d.t==='laco'){const c=d.t==='laco'?[1,.94,.7]:d.c===1?[1,.6,.9]:d.c===2?[1,.84,.4]:[.5,1,.6];reta(d,(x,y,i,n)=>{if(((i-(t*26|0))%9+9)%9<4)P.pontoC(x,y-9-Math.sin(i/n*3.14)*5,c,.8);});}
      else if(d.t==='fio')reta(d,(x,y,i,n)=>{const q=Math.sin(i/n*3.14)*3,p=d.k&&(t*10|0)%2;P.pontoD(x,y-9+q,p?[1,.3,.3]:[.96,.88,1],1,y+6);P.pontoD(x,y-8+q,[.5,.32,.6],.7,y+6);});
      else if(d.t==='teia')reta(d,(x,y,i)=>{P.pontoC(x,y,[.92,.86,1],.75*d.k);if(i%11<1)for(const s of [-3,-2,2,3])P.pontoC(x+s,y+s*.5,[.8,.74,.95],.5*d.k);});
      else if(d.t==='ponteiro')reta(d,(x,y,i,n)=>{const w=i>n-8?Math.max(0,(n-i)>>1):i<12?1:2;for(let q=-w;q<=w;q++)P.pontoD(x+q*(Math.abs(d.Y-d.y)>Math.abs(d.X-d.x)?1:0),y-3+q*(Math.abs(d.Y-d.y)>Math.abs(d.X-d.x)?0:1),d.p&&(t*8|0)%2?[1,1,.8]:q<0?[1,.88,.46]:[.78,.52,.20],1,y+3);});
      else if(d.t==='abrigo'||d.t==='lento'){const X=d.x*E,Y=d.y*E,r=d.r*E,c=d.t==='abrigo'?[.5,1,.62]:[.5,.75,1];for(let j=-Math.ceil(r*.8);j<=r*.8;j++)for(let i=-Math.ceil(r);i<=r;i++){const q=Math.sqrt((i/r)**2+(j/(r*.8))**2);if(q>1)continue;if(q>.88)P.pontoC(X+i,Y+j,c,.95);else if(!((i+j)&1)&&(d.t==='lento'?((q*9-t*1.4)%2+2)%2<1:q>1-d.k))P.pontoC(X+i,Y+j,c,.34*(d.t==='lento'?d.k:1));}if(d.t==='abrigo')P.luz(X,Y-4,.4,1.1,.5,2.2);}
      else if(d.t==='suga'){const X=d.x*E,Y=d.y*E;for(let i=0;i<46;i++){const u=1-((t*.9+i*.137)%1),a=i*2.4+u*2.2,r=u*d.r*E;P.pontoC(X+Math.cos(a)*r,Y-6+Math.sin(a)*r*.8,u<.4?[1,.6,.7]:[.7,.5,.9],.9-u*.6);}}
      else if(d.t==='casulo'){const X=d.x*E,Y=d.y*E;for(let j=-40;j<=2;j++){const w=Math.round(13*Math.sqrt(Math.max(0,1-((j+19)/21)**2)));for(let i=-w;i<=w;i++){const f=Math.sin(j*1.1+i*.35)>.2;P.pontoD(X+i,Y+j,f?[.94,.88,1]:[.66,.54,.76],Math.abs(i)===w?1:.86,Y+4);}}}}}
  avisos(L,so){/* so: 1 só os dos amigos, 2 só os que machucam */if(so!==1)this.deco(L);const P=this.P,pisca=(this.t*9|0)%2;for(const a of L.avisos){if(so&&(a.de===undefined||a.de&&a.de.time===0)!==(so===1))continue;const c=a.de===undefined||a.de&&a.de.time===0?[.6,.9,1]:a.el>=0&&a.el<4?COR[a.el]:[1,.25,.18],X=a.x*E,Y=a.y*E;if(a.tipo==='circulo'){const u=1-a.t/a.t0,rx=a.r*E,ry=rx*.8;for(let j=-Math.ceil(ry);j<=ry;j++)for(let i=-Math.ceil(rx);i<=rx;i++){const d=Math.sqrt((i/rx)**2+(j/ry)**2);if(d>1)continue;const b=d>.90;if(b?((i+j)&3)===3:d>u||((i+j)&1))continue;P.pontoC(X+i,Y+j,b?[1,.36,.24]:c,b?.95:.42);}if(a.ceu){const by=Y-(a.t)*7,bx=X+a.t*2.2;P.luz(bx,by,c[0]*2,c[1]*2,c[2]*2,1);for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)if(i*i+j*j<18)P.ponto(bx+i,by+j,i*i+j*j<6?[1,1,.9]:c);}}
      else if(a.tipo==='linha'){const u=1-a.t/a.t0;for(let q=0;q<a.l*E;q+=1)for(let w=-a.w*E;w<=a.w*E;w++){const b=Math.abs(w)>a.w*E-1.5;if(!b&&(Math.abs(w)>a.w*E*u||((q+w|0)&1)))continue;P.pontoC(X+a.dx*q-a.dy*w,Y+a.dy*q+a.dx*w*.9,b?[1,.36,.24]:c,b?.8:.40);}}
      else if(a.tipo==='onda'&&a.t<=0){const n=Math.ceil(a.r*7);for(let i=0;i<n;i++){const g=i/n*6.283;/* a brecha */if(a.gap!=null){const z=((g*10.186-a.gap)%64+64)%64;if(Math.min(z,64-z)<=a.larg)continue;}const x=X+Math.cos(g)*a.r*E,y=Y+Math.sin(g)*a.r*E*.8;for(let q=-2;q<=2;q++)P.pontoD(x,y-q-1-Math.abs(Math.sin(g*9+this.t*12))*2,q>0?[1,1,.9]:c,q===2?.6:.95,y+2);}}}
    for(const z of L.zonas){const X=z.x*E,Y=z.y*E,rx=z.r*E,ry=rx*.8,k=Math.min(1,z.t/20);if(z.cura||z.cupula||z.nuvem||z.chuva||z.brejo)continue;
      for(let i=0;i<7;i++){const g=i*2.4+z.x,q=.25+.7*((i*37%10)/10),x=X+Math.cos(g)*rx*q,y=Y+Math.sin(g)*ry*q,h=(4+3*Arte.ruido(i*3+z.x,this.t*8))*k,T=z.azul?TZ:z.el>0?TR_[z.el]:TF;for(let j=0;j<h;j++)for(let w=-1;w<=1;w++){if(Math.abs(w)&&j>h*.6)continue;P.pontoD(x+w+Math.sin(j+this.t*14+i)*.6,y-j,T[Math.min(3,(j/h*3.2)|0)],.92,y+1);}}}
    void pisca;}
  // ---------- disparos: cada elemento tem corpo próprio, e o nível muda a forma ----------
  disparo(p){const P=this.P,X=p.x*E,Y=p.y*E-AL,v=Math.hypot(p.vx,p.vy)+.01,ux=p.vx/v,uy=p.vy/v,T=p.t||1,nv=p.nv||2,t=this.t,b=p.y*E+2,pt=(x,y,c,k=1)=>P.pontoD(x,y,c,k,b);if(!p.ras)p.ras=[];p.ras.push([X,Y]);if(p.ras.length>(nv>4?15:nv>3?10:7))p.ras.shift();if(!(p.b>=0)&&p.el!==3&&Formas.tem(p.el,nv)){const c=p.azul?[.4,.8,1.4]:[[1.5,.8,.3],[.2,.5,.9],[.5,.8,.7]][p.el];P.luz(X,Y,c[0],c[1],c[2],.6+.25*nv);Formas.tiro(P,p,X,Y,ux,uy,t,b);if(p.choque&&R()<.7){let x=X,y=Y;for(let i=0;i<9;i++){x+=(R()-.5)*8;y+=(R()-.5)*8;pt(x,y,[1,1,.8]);pt(x+1,y,[.7,1,1],.7);}}if(R()<.5)P.solta({x:X-ux*9,y:Y-uy*9,vx:(R()-.5)*22,vy:-8-R()*14,v:.35,r:c[0]*.8,gg:c[1]*.9,b:c[2]*.8,f:4,l:.03});return;}
    if(p.lanca)return Formas.lanca(P,p,X,Y,ux,uy,t,b);if(p.b>=0){const a=COR[p.el],c=COR[p.b];P.luz(X,Y,a[0]+c[0],a[1]+c[1],a[2]+c[2],1);const fn=p.fn||1;for(let i=0;i<20+fn*4;i++){const g=t*20+i*.30,r=(2+i*.32)*(.8+.2*fn);pt(X+Math.cos(g)*r-ux*i*.5,Y+Math.sin(g)*r-uy*i*.5,i&1?a:c,.95);pt(X-Math.cos(g)*r-ux*i*.5,Y-Math.sin(g)*r-uy*i*.5,i&1?c:a,.95);}for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<6)pt(X+i,Y+j,[1,1,.95]);if(fn>1)for(let q=0;q<fn;q++){const g=t*11+q*6.283/fn;for(let i=0;i<9;i++){const h=g-i*.16,r=9+fn*1.5;for(let z=0;z<2;z++)pt(X+Math.cos(h)*r+z,Y+Math.sin(h)*r*.8,i<2?[1,1,.95]:q&1?a:c,1-i*.09);}}return;}
    if(p.el===0){const Q=p.azul?TZ:TF,r=1.1+1.5*T,n=(nv<2?5:9+nv*2.5)|0;P.luz(X,Y,Q[1][0]*1.4,Q[1][1]*1.2,Q[1][2]*1.2,.6+.3*nv);for(let i=n;i>=0;i--){const u=i/n,w=r*(1-u)*(1.05+.3*Math.sin(t*30+i)),cx=X-ux*i*1.15-uy*Math.sin(i*.8+t*26)*u*1.8,cy=Y-uy*i*1.15+ux*Math.sin(i*.8+t*26)*u*1.8-u*u*3,c=Q[Math.min(3,(u*3.6)|0)];for(let j=-Math.ceil(w);j<=w;j++)for(let k=-Math.ceil(w);k<=w;k++)if(k*k+j*j<=w*w+.3)pt(cx+k,cy+j,c,1-u*.35);}
      if(nv>1)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(i*i+j*j<2)pt(X+i+ux,Y+j+uy,[1,1,.92]);if(nv>3){for(const s of [-1,1])for(let i=0;i<5+nv;i++){const a=i/(5+nv);pt(X-ux*i*1.3-uy*s*(2+i*.9*(1+.3*Math.sin(t*24))),Y-uy*i*1.3+ux*s*(2+i*.9),Q[1+((a*2.4)|0)],.8);}}if(R()<.25+nv*.12)P.solta({x:X-ux*4,y:Y-uy*4,vx:(R()-.5)*26,vy:-14-R()*18,v:.3+R()*.3,r:Q[1][0],gg:Q[1][1],b:Q[1][2],f:4,l:.04});return;}
    if(p.el>3){for(let i=0;i<9;i++)pt(X-ux*i*1.2,Y-uy*i*1.2,i<2?[.96,.86,1]:i<5?[.66,.40,.98]:[.34,.18,.62],1-i*.09);for(const s of [-1,1]){pt(X-ux*2-uy*s,Y-uy*2+ux*s,[.8,.6,1]);pt(X-ux*3-uy*s*2,Y-uy*3+ux*s*2,[.6,.4,.9],.8);}P.luz(X,Y,.5,.3,.9,.5);}}
  pedra(p,cima){const T=p.t||1,nv=p.nv||2,X=p.x*E,Y=p.y*E,r=2.6*T+1.2,P=this.P;if(Formas.tem(3,nv)){if(!cima){P.mancha(X,Y+2,7*T,3*T,.55);return;}const v=Math.hypot(p.vx,p.vy)+.01;if(!p.ras)p.ras=[];Formas.tiro(P,p,X,Y-AL,p.vx/v,p.vy/v,this.t,Y);if(R()<.6)P.solta({x:X+(R()-.5)*8,y:Y,vx:(R()-.5)*20,vy:-8-R()*14,v:.4+R()*.3,r:.62,gg:.52,b:.42,f:3,s:2});if(p.magma){P.luz(X,Y-8,2,.8,.2,1.2);P.solta({x:X-p.vx*2,y:Y-8,vx:(R()-.5)*20,vy:-20-R()*20,v:.4,r:1,gg:.5,b:.1,f:4});}return;}P.bola(X,Y,r,nv>3?r*.9:AL,this.t*8,p.magma);if(nv>3&&R()<.7)P.solta({x:X+(R()-.5)*8,y:Y,vx:(R()-.5)*20,vy:-8-R()*14,v:.4+R()*.3,r:.62,gg:.52,b:.42,f:3,s:2});if(p.magma)P.luz(X,Y-4,1.6,.6,.15,1);}
  // ---------- jatos: fogo ondula, água é um cano com espuma, vento são anéis que correm ----------
  jato(m,L){if(m.segt>4&&!m.fora){const nv=L.nv(m,m.el),dx=N.DX[m.mira],dy=N.DY[m.mira];Formas.boca(this.P,m.el,nv,m.x*E,m.y*E-AL,dx,dy,this.t,m.y*E+(dy>0?8:-1));}if(!m.fios||m.segt<=0)return;const P=this.P,t=this.t,nv=L.nv(m,m.el),V=L.lv(m,m.el),hx=m.x*E,hy=m.y*E-AL,b0=m.y*E;for(const f of m.fios){const l=f.l*E,{dx,dy}=f;
      if(m.el===0){const Q=V.azul?TZ:TF,w=.6+nv*.42;for(let i=nv>3?27:12;i<l;i++){const o=Math.sin(i*.24-t*22)*(1+i/l*2.2),q=w*(1-i/l*.5);for(let j=-Math.ceil(q);j<=q;j++){if(R()<i/l*.55)continue;P.pontoD(hx+dx*i-dy*(o+j),hy+dy*i+dx*(o+j),Math.abs(j)<q*.4?Q[0]:Q[1],.85,b0+dy*i+3);}}if(V.azul&&R()<.8){const i=12+R()*(l-12);P.solta({x:hx+dx*i,y:hy+dy*i,vx:dx*60+(R()-.5)*40,vy:dy*60-20,v:.3,r:.5,gg:.8,b:1,f:4,l:.06});}}
      else if(m.el===1){const w=1.3+nv*.55+(V.emp?1.2:0);for(let i=12;i<l;i++){const o=Math.sin(i*.10-t*7)*.8,cai=i/l*i/l*3,x=hx+dx*i-dy*o,y=hy+dy*i+dx*o+cai,q=w*(.85+.15*Math.sin(i*.5-t*30));for(let j=-Math.ceil(q+1);j<=q+1;j++){const d=Math.abs(j)/q;if(d>1.25)continue;const s=(i*.55-t*46+j*2.1)%9,c=d>.95?[.07,.24,.58]:d<.35&&((s+9)%9)<3?[.95,1,1]:((s+9)%9)<4.5?[.42,.76,1]:[.22,.54,.94];P.pontoD(x-dy*j,y+dx*j,c,d>1?.6:.96,b0+dy*i+3);}if(R()<.03+nv*.012)P.solta({x,y,vx:dx*60+(R()-.5)*50,vy:dy*60+(R()-.5)*30-14,g:190,v:.35+R()*.2,r:.7,gg:.92,b:1,f:5});}
        if(V.emp)for(let k=0;k<3;k++){const i=((t*70+k*l/3)%l),r=w+3+i*.10;for(let g=-9;g<=9;g++){const a=g*.13;P.pontoD(hx+dx*i-dy*Math.sin(a)*r*1.3+dx*Math.cos(a)*3,hy+dy*i+dx*Math.sin(a)*r*1.3+dy*Math.cos(a)*3,[.92,1,1],.85*(1-Math.abs(g)/11),b0+dy*i+3);}}
        const ex=hx+dx*l,ey=hy+dy*l+3;for(let i=0;i<5+nv*2;i++){const a=R()*6.28,r=R()*(2+nv*.7);P.ponto(ex+Math.cos(a)*r-dx*2,ey+Math.sin(a)*r*.7,R()<.6?[1,1,1]:[.66,.90,1],.9);}
        // a ponta se abre em gotas que sobem, caem e deixam roda no chão
        for(let i=0;i<2+nv;i++){const a=R()*6.28,q=26+R()*46;P.solta({x:ex-dx*2,y:ey-1,vx:Math.cos(a)*q-dx*22,vy:Math.sin(a)*q*.55-34-R()*30-dy*14,g:250,v:.28+R()*.22,r:.62+R()*.38,gg:.88+R()*.12,b:1,f:2,s:R()<.35?2:1});}if((this.jt_=(this.jt_||0)+1)%5===0)this.roda_(ex+(R()-.5)*14-dx*4,ey+5+(R()-.5)*7,8+R()*7);}
      else if(m.el===2){const w=2+nv*.9;for(let k=0;k<4+nv;k++){const i=(t*(90+nv*8)+k*l/(4+nv))%l,r=w*(.4+i/l*1.3),n=18+r*2|0;if(i<12)continue;for(let g=0;g<n;g++){const a=g/n*6.283,s=Math.sin(a)*r*1.25,c=Math.cos(a)*r*.42;P.pontoD(hx+dx*(i+c)-dy*s,hy+dy*(i+c)+dx*s,c>0?[.92,1,.97]:[.50,.84,.78],(c>0?.85:.5)*(1-i/l*.4),b0+dy*i+3);}}for(let k=0;k<3+nv;k++){const i=8+R()*(l-10),o=(R()-.5)*w*(1+i/l*2),n=5+R()*8;for(let j=0;j<n&&i+j<l;j++)P.pontoD(hx+dx*(i+j)-dy*o,hy+dy*(i+j)+dx*o,[.86,1,.95],.45,b0+dy*i+3);}if(V.choque&&R()<.3){let x=hx+dx*12,y=hy+dy*12;for(let i=12;i<l;i+=5){x+=dx*5+(R()-.5)*6;y+=dy*5+(R()-.5)*6;P.ponto(x,y,[1,1,.85]);P.ponto(x+1,y,[.7,1,1],.6);}}}}}
  // ---------- escudos: arco, volta inteira, depois os bichos do elemento rodando em volta ----------
  escudo(m){const e=m.esc,P=this.P,t=this.t,X=m.x*E,Y=m.y*E,gr=Math.max(1,(m.r||6)/6.4),h=alto(m),cy=Y-h*.48,rx=13*gr,ry=(h*.62+3),some=e.ativo?m.fol<20&&(t*8|0)&1:e.t<40&&(e.t>>2)&1,nm=['fogo','agua','ar','terra'],C=Formas.COR[e.azul?'azul':nm[e.el]],B=e.b>=0?Formas.COR[nm[e.b]]:C,fl=e.fl>0?1:0;if(e.fl>0)e.fl--;if(some)return;const lz=C.c;P.luz(X,cy,lz[0]*1.4,lz[1]*1.4,lz[2]*1.4,.8+fl);
    const mx=N.DX[m.mira],my=N.DY[m.mira];for(let j=-Math.ceil(ry);j<=ry;j++)for(let i=-Math.ceil(rx);i<=rx;i++){const q=(i/rx)**2+(j/ry)**2;if(q>1||e.nv<2&&i*mx+j*my<Math.sqrt(i*i+j*j)*.5)continue;const br=(i/rx+.45)**2+(j/ry+.55)**2<.022;P.ponto(X+i,cy+j,br?C.e:q>.62?C.c:C.b,br?.6:q>.62?.36:fl?.42:.13);}
    const n=Math.round(110*gr),mi=Math.atan2(N.DY[m.mira],N.DX[m.mira]);for(let i=0;i<n;i++){const a=i/n*6.283,d=Math.abs(((a-mi+9.425)%6.283)-3.1416);if(e.nv<2&&d>1.05)continue;const cor=(i+(t*14|0))%n<n/2?C:B,on=(i*7+(t*9|0))%9,k=1+.05*Math.sin(t*9+i*.4);const x=X+Math.cos(a)*rx*k,y=cy+Math.sin(a)*ry*k;P.ponto(x,y,fl?[1,1,1]:on<2?cor.e:cor.d,.95);P.ponto(x-Math.cos(a)*1.2,y-Math.sin(a)*1.2,cor.c,.75);if(e.el===0&&i%3===0)for(let j=1;j<2+Arte.ruido(i,t*8)*4;j++)P.ponto(x,y-j,j<2?cor.d:cor.b,.8);if(on===4)P.ponto(x-Math.cos(a)*3,y-Math.sin(a)*3,cor.d,.35);}
    // quantos golpes ainda segura
    const q=e.ativo?0:Math.max(0,Math.ceil(e.n));for(let i=0;i<Math.min(9,q);i++)for(const [u,v] of EST)P.ponto(X+(i-(Math.min(9,q)-1)/2)*5+u,cy-ry-5+v,u||v?C.b:C.e);
    if(e.nv>2&&(e.el===1||e.el===2))Encanto.fitas(this,e,X,Y,gr);else if(e.nv>2){const g=[e.nv>3?'dragao':'serpente',0,0,'carneiro'][e.el];Formas.ronda(P,g,e.azul?'azul':nm[e.el],X,Y-4,24*gr,14*gr,e.nv>4?3:2,t*3,{e:e.nv>3?.84:.92,t,bal:0,quadro:(t*8)|0,z:6});}
    if(e.gela&&R()<.5)P.solta({x:X+(R()-.5)*26,y:cy+(R()-.5)*24,vx:0,vy:8,v:.5,r:.8,gg:.95,b:1,f:2});}
  // mãos de pedra subindo do chão
  punhos_(D){const P=this.P;this.punhos=(this.punhos||[]).filter(q=>++q.t<34);for(const q of this.punhos)D.push([q.y,()=>{const X=q.x*E,Y=q.y*E,u=q.t<6?0:q.t<11?(q.t-5)/6:q.t<22?1:1-(q.t-22)/12;if(q.t<8){for(let i=0;i<10*q.r;i++){const a=i*2.4;P.pontoC(X+Math.cos(a)*q.r*(4+i),Y+Math.sin(a)*q.r*(3+i*.6),[.2,.12,.1],.8);}}if(u>0){P.mancha(X,Y+1,12*q.r,5*q.r,.55);Formas.mao(P,X,Y+3,Math.min(1,u*1.05),1.25*q.r,q.magma?'magma':q.el===0?'magma':'terra');if(q.magma||q.el===0)P.luz(X,Y-12,2,.8,.2,1.4);}}]);}
  // ---------- redemoinhos ----------
  giro(w){if(w.el===1)Encanto.poco(this,w);else if(w.el===2)Encanto.tornado(this,w);const P=this.P,X=w.x*E,Y=w.y*E,r=16*(w.r||1),k=Math.min(1,w.vida/16),t=this.t*w.s,nv=w.nv||2,b=Y+4;if(w.el)Encanto.rodas(this,w);if(nv>2&&w.el===0){const g=nv>3?'dragao':'serpente';Formas.ronda(P,g,w.azul?'azul':'fogo',X,Y-2,r*1.02*k,r*.74*k,nv>4?3:2,t*7*w.s,{s:w.s,e:(nv>4?1.15:.95)*Math.min(1.3,.6+.4*(w.r||1)),t:this.t,bal:0,quadro:(this.t*8)|0,b:12});}if(w.el===0){const Q=w.azul?TZ:TF,n=2+(nv>2)+(nv>4);P.luz(X,Y-6,Q[1][0]*2,Q[1][1]*2,Q[1][2]*2,1);for(let q=0;q<n;q++)for(let i=0;i<30;i++){const u=i/30,a=t*9+q*6.283/n-u*1.9,x=X+Math.cos(a)*r*(.35+u*.75)*k,y=Y+Math.sin(a)*r*(.35+u*.75)*.72*k,h=(2.5+nv*.6)*(1-Math.abs(u-.5)*1.3);for(let j=0;j<h*2;j++)P.pontoD(x,y-j,Q[Math.min(3,(j/h*1.7)|0)],.95,b);}}
  }
  // rochas em órbita, auras, raio de sol, cúpula, bolha
  extras(L){for(const r of this.rodas_||[]){if(++r.t<0)continue;const u=r.t/15,k=r.r*(1-(1-u)*(1-u)),n=Math.ceil(k*5);for(let q=0;q<n;q++){const a=q/n*6.283;if(u>.5&&(q+r.t)%3===0)continue;this.P.pontoC(r.x+Math.cos(a)*k,r.y+Math.sin(a)*k*.45,u<.35?[.92,1,1]:[.50,.78,1],.85*(1-u));}}this.rodas_=(this.rodas_||[]).filter(r=>r.t<15);const P=this.P,t=this.t;for(const o of L.orb){if(o.mao){for(let q=0;q<o.n;q++){const a=o.a+q*6.283/o.n,x=(o.de.x+Math.cos(a)*o.r)*E,y=(o.de.y+Math.sin(a)*o.r*.85)*E,g=a+1.57;Formas.figura((i,j,c,z)=>P.pontoD(i,j,c,z,y+3),'punho',o.magma?'magma':'terra',x,y-AL,Math.cos(g)*(o.vel<0?-1:1),Math.sin(g)*(o.vel<0?-1:1),{e:.95});if(o.magma)P.luz(x,y-AL,1.8,.7,.2,.8);}}else Encanto.orbita(this,o);}
    for(const a of L.auras)Encanto.aura(this,a);
    this.coroas=(this.coroas||[]).filter(c=>++c.t<13);for(const c of this.coroas)Encanto.coroa(this,c);this.curas=(this.curas||[]).filter(c=>++c.t<c.f);for(const c of this.curas)Encanto.cura(this,c);this.cinz=(this.cinz||[]).filter(c=>++c.t<c.f);for(const c of this.cinz)Encanto.cinzas(this,c);this.cent=(this.cent||[]).filter(c=>++c.t<c.f);for(const c of this.cent)Encanto.centelha(this,c);
    for(const f of L.feixes){const k=f.fio?.75+.2*Math.sin(t*40):f.t/f.t0,w=f.w*E*.5*(.4+k),c=f.el===0?f.azul?[.42,.74,1]:[1,.82,.40]:COR[f.el];for(let i=8;i<f.l*E;i++){const x=f.x*E+f.dx*i,y=f.y*E-AL+f.dy*i;for(let j=-Math.ceil(w);j<=w;j++){const d=Math.abs(j)/w;P.ponto(x-f.dy*j,y+f.dx*j,d<.45?[1,1,.94]:c,(d<.45?1:.85)*Math.min(1,k*2.4));}if(i%9===0)P.luz(x,y,c[0]*2,c[1]*2,c[2]*2,k);}}
    for(const z of L.zonas)Encanto.lugar(this,z);}
  desenha(L,o){const {P,fx,M}=this,{W,H}=P,f=L.f,alt=o.alt||0,t=L.t+(o.ext||0),pz=this.tp&&L.parou>0?this.tp:null,tc=pz?pz.v:this.t,tb=pz?pz.t0:t;/* com o tempo parado, fogo e gente ficam no quadro em que estavam */const ca=this.calmo=P.calmo=o.calmo||0;P.t=this.t;P.Hy=H-alt;P.alt=AL;const s=this.treme;if(s>0)this.treme-=.7;/* luz de uma chama só, no meio: todo mundo ganha sombra comprida. no breu nem isso */const lu=o.lume,es0=P.escuro;P.lume=lu?[lu[0],lu[1]]:null;if(lu)P.escuro=()=>.04+.70*lu[2];P.fundo(M.img||M.nome,this.cx+(s>0?(R()-.5)*s:0),this.cy+(s>0?(R()-.5)*s:0));if(o.vento!=null)P.vento(M.img||M.nome,o.vento);const [cx,cy]=P.cam,vis=(x,y)=>x>cx-40&&x<cx+W+40&&y>cy-20&&y<cy+P.Hy+60;
    // marcas nas paredes: queimado, molhado, lascado
    for(const m of this.par){if(m.v<1e8)m.v--;if(vis(m.x,m.y))P.mancharParede(m.x,m.y,m.r,m.el,Math.min(1,m.v/200),m.b);}this.par=this.par.filter(m=>m.v>0);M.marcas_=this.par;
    for(const q of M.fogos){const [x,y]=q;P.luz(x,y-2,2.6,1.3,.45,q[2]===0?.7:1);}
    fx.chao(P);const D=[];for(const b of L.blocos)if(!b.oco)D.push([b.y,()=>P.bloco(b,b.x*E,b.y*E)]);for(const p of L.proj)if(p.el===3&&!(p.b>=0))D.push([p.y,()=>this.pedra(p)]);Encanto.pedras(this,L,D);
    const te='_'+M.tema,ch=[];
    for(const k of L.coisas){const X=k.x*E,Y=k.y*E;if(!vis(X,Y))continue;const tr=k.treme>0?(k.treme&2?1:-1):0,bon=(n,q={})=>P.boneco(n,0,X+tr,Y+6,{claro:1.25,...q});
      if(k.tipo==='espeto'){bon(k.sobe===2?'espeto1':'espeto0',{claro:k.sobe===1&&(t>>1)&1?1.9:1.1,solto:k.sobe!==2});continue;}if(k.tipo==='placa'){bon(k.vale>0?'placa0':'placa1');continue;}
      if(k.tipo==='pilar'){D.push([k.y,()=>{const n=k.vale>.55?'coluna'+te:k.vale>0?'colunaq'+te:'toco'+te;P.mancha(X+3,Y+2,9,4,.6);bon(n);if(k.quente>.3)P.luz(X,Y-12,1.4*k.quente,.4*k.quente,.08,1.4);}]);continue;}
      if(k.tipo==='tocha'||k.tipo==='pira'){D.push([k.y,()=>{P.mancha(X+2,Y+2,8,4,.6);bon('braseiro');}]);if(k.tipo==='tocha'?k.acesa:k.vale<=0)ch.push([X,Y+6,k.f0]);continue;}
      if(k.tipo==='pedestal'){D.push([k.y,()=>{P.mancha(X+2,Y+2,8,4,.6);bon('pedestal');}]);continue;}
      if(k.tipo==='trigo'){if(k.vale<=0)continue;D.push([k.y+1,()=>P.boneco('trigo',0,X+Math.round(Math.sin(tc*1.6+k.x*.2)*1.2),Y+5,{claro:k.arde?1.6:1.2})]);continue;}
      if(k.vale<=0)continue;const n={espinho:'espinho',racha:'racha',caixote:'caixote'+((k.tx+k.ty)&1),tonel:'tonel',jarro:'jarro',polvora:'polvora',rachada:'rachada'+te}[k.tipo];if(!n)continue;
      D.push([k.y+(k.id==='barra'?3:0),()=>{if(k.quebra)P.mancha(X+2,Y+2,7,3.4,.6);if(k.tipo==='rachada')P.boneco(Arte.a.s[n]?n:'coluna'+te,0,X+tr,Y-6,{claro:1.2,solto:0});else bon(n,k.id==='barra'?{corte:(1-k.vale)*.5}:k.pavio>0?{claro:2}:{});}]);}
    for(const q of o.pecas||[])if(q.fig)D.push([q.y,()=>{const g=window.Vida.figura(P,q.n,q.ar|0,q.q|0,q.esp),z=q.z||0;if(!q.fixo)P.mancha(q.x*E,q.y*E,z>8?4:g.w*.45,z>8?1.6:2,z>20?.75:.6);P.figura(g,q.x*E,q.y*E+(z>12?90:1)-(z>12?90+z:z),1,0,q.y*E+(z>12?90:1));}]);else if(q.casal)D.push([q.y,()=>{const n=q.casal===1?'casal':q.casal;P.mancha(q.x*E,q.y*E+1,15,6,.55);P.sombra(n,q.q,q.x*E,q.y*E,{sx:.45,sy:.32});P.boneco(n,q.q,q.x*E,q.y*E+1,{cor:q.cor,claro:1.25});}]);else if(q.n)D.push([q.y,()=>{const z=q.flutua?4+Math.sin(this.t*3+q.x)*2:0;if(q.flutua)P.mancha(q.x*E,q.y*E,5,2.4,.5);P.boneco(q.n,q.q||0,q.x*E,q.y*E+(q.dy||0),{esp:!!q.esp,claro:1.3,z:z+(q.z||0)});if(q.flutua)P.luz(q.x*E,q.y*E-10-(q.z||0),.7,.45,1.3,q.runa?5:2);}]);else if(q.pao)D.push([q.y,()=>{P.mancha(q.x*E,q.y*E,5,2,.6);P.figura(pocao(P),q.x*E,q.y*E+2+Math.sin(this.t*3+q.x)*.8);}]);
    if(lu)D.push([lu[1]/E,()=>P.boneco('lenha',0,lu[0],lu[1]+3,{claro:1.2})]);if(M.f){D.push([M.f[1],()=>P.boneco('lenha',0,M.f[0]*E,M.f[1]*E+3,{claro:1.2})]);P.luz(M.f[0]*E,M.f[1]*E-6,3,1.5,.5,1.5);}
    const T=[null];const poe=(m)=>{const id=T.length;const q=m.time===0?t:tb;if(m.eu_)this.idEu=id;T.push(tinta(m,q));D.push([m.y,()=>corpo(P,m,/* estátua não respira */m.pedra?0:q,id)]);};for(const m of L.m)if(!m.fora&&!(m.pisca>0&&(m.pisca>>2)&1))poe(m);for(const g of o.gente||[])if(g.tipo==='tita'||vis(g.x*E,g.y*E))poe(g);for(const d of L.deco||[])if(d.t==='spr')D.push([d.chao?-1e4:d.y,()=>window.Enorme.spr(P,d,L.t)]);D.sort((a,b)=>a[0]-b[0]);for(const [,d] of D)d();
    fx.passo(P,f,[cx/E|0,cy/E|0,(cx+W)/E|0,(cy+P.Hy+AL)/E|0],240,E);if(lu&&lu[2]>.02)P.luz(lu[0],lu[1]-6,2.6*lu[2],1.6*lu[2],.72*lu[2],4.2);P.ilumina(f,1/E);if(lu){P.escuro=es0;const q=P.px;P.escuro=()=>.04+.70*lu[2];P.pinta(f,1/E);for(let p=0,n=W*P.Hy;p<n;p++)if(P.S[p]&&!P.Id[p]){const z=p*4,k=1-.70*lu[2];q[z]*=k;q[z+1]*=k;q[z+2]*=k+.06;}P.escuro=es0;}else P.pinta(f,1/E);P.tingir(T);if(this.tp)this.frio_(f);if(P.fant.length)P.vultos([150,235,170]);
    /* o que está de pé e o chão, limpos, para o resto não esconder */const limpo=ca>0?P.px.slice(0,W*P.Hy*4):null;this.avisos(L,limpo?1:0);for(const d in o.selos||{})this.selo(d,1,o.selos[d]);
    for(const [x,y,z] of M.fogos)if(z!==0){}for(const [x,y,s] of ch){P.luz(x,y-14,2.6,1.3,.45,1);if(!pz&&R()<.4)P.solta({x:x-4+R()*8,y:y-18,vx:(R()-.5)*7,vy:-16-R()*20,v:.35+R()*.55,r:1,gg:.55+R()*.35,b:.18,l:.1,f:3});fogueira(P,x,y-11,tc+s,1,y);}
    if(lu&&lu[2]>.05)fogueira(P,lu[0],lu[1]-1,this.t*1.1,1.15*lu[2],lu[1]+3,0);if(M.f)fogueira(P,M.f[0]*E,M.f[1]*E-1,tc*(M.azul?.6:1.1),1.15,M.f[1]*E+3,M.azul|0);
    for(const k of L.coisas){const X=k.x*E,Y=k.y*E;if(!vis(X,Y))continue;if(k.tipo==='pedestal'){const on=k.vale<=0,c=COR[k.quer];if(on){P.luz(X,Y-20,c[0]*2,c[1]*2,c[2]*2,1.4);for(let i=0;i<26;i++){const a=i*2.4+this.t*5,q=(i/26);P.ponto(X+Math.cos(a)*(5-q*4),Y-12-q*15,q<.3?[1,1,.94]:c,1-q*.6);}}else if(o.risco)o.risco.marca(k.quer,Math.round(X-cx-5),Math.round(Y-cy-28+Math.sin(this.t*3)*1.5),11,COR8[k.quer],{fundo:[12,7,16],af:.7});if(on&&k.volta<220&&k.volta>0&&(t>>2)&1)P.ponto(X,Y-30,[1,.3,.2]);}
      if(k.tipo==='trigo'&&k.arde>0&&k.vale>0){P.luz(X,Y,1.6,.8,.2,1);for(let i=0;i<4;i++)fogueira(P,X-6+i*4,Y+4,this.t*1.2+i*7,.55,Y+8);}if(k.tipo==='gargula'&&k.sopra){const c=COR[k.el];P.luz(X,Y-16,c[0]*2,c[1]*2,c[2]*2,k.sopra);if(k.sopra<1&&(t>>1)&1)for(const e of [-3,3])P.ponto(X+e,Y-19,[1,1,.8]);}}
    for(const m of L.m)if(m.esc&&!m.fora&&m.hp>0&&vis(m.x*E,m.y*E))this.escudo(m);
    // estados de cada corpo
    for(const m of L.m){if(m.fora||m.hp<=0)continue;const x=m.x*E,y=m.y*E,h=alto(m);if(!vis(x,y))continue;if(m.gelo>0)P.gelo(x+(m.gelo<10?(m.gelo&1)*2-1:0),y+3,m.r>7?26:20,h+5);
      if(m.preso>0)for(let i=-8;i<=8;i++)for(let j=0;j<4-Math.abs(i)/3+Math.sin(i*1.9)*.8;j++)P.ponto(x+i,y+2-j,j>1.6?[.50,.35,.20]:[.32,.21,.13]);
      if(m.tonto>0&&m.tipo!=='brasa')for(let i=0;i<3;i++){const a=this.t*6+i*2.09;for(const [u,v] of EST)P.ponto(x+Math.cos(a)*8+u*.6,y-h-1+Math.sin(a)*3+v*.6,[1,.9,.4]);}
      if(m.cego>14)for(let i=0;i<11;i++){const a=this.t*5+i*.57,r=2+i*.45;P.ponto(x+Math.cos(a)*r,y-h+5+Math.sin(a)*r*.6,[.12,.08,.14]);}
      if(m.lento>0&&R()<.3)P.solta({x:x+(R()-.5)*12,y,vx:0,vy:-6,v:.5,r:.4,gg:.6,b:1,f:3});if(m.veloz>0&&R()<.7)P.solta({x:x-m.vx*6,y:y-4-R()*14,vx:-m.vx*30,vy:-m.vy*30,v:.3,r:.8,gg:1,b:.95,f:4,risco:.06});
      if(m.molhado>.25&&R()<.35)P.solta({x:x+(R()-.5)*10,y:y-4-R()*h*.7,vx:0,vy:8,g:130,v:.35,r:.6,gg:.84,b:1,f:5});if(m.poeira>.3&&R()<.2)P.solta({x:x+(R()-.5)*12,y:y-R()*h*.8,vx:(R()-.5)*8,vy:-3,v:.5,r:.8,gg:.64,b:.4,f:3});if(m.queima>0&&R()<.5)P.solta({x:x+(R()-.5)*10,y:y-4-R()*h*.6,vx:(R()-.5)*8,vy:-24-R()*16,v:.3+R()*.3,r:1,gg:.6+R()*.3,b:.2,f:4,l:.1});
      if(m.arma>0&&m.tipo!=='mago'){const c=m.arma%4<2?[1,.95,.8]:[1,.35,.2];for(let j=0;j<6;j++)if(j!==4)for(let i=0;i<2;i++)P.ponto(x+i,y-h-9+j,c);if(m.tipo==='invocador')for(let i=0;i<40;i++){const a=i/40*6.283+this.t*3,r=14;P.pontoC(x+Math.cos(a)*r,y+Math.sin(a)*r*.7,i%5?[.9,.4,.9]:[1,.9,1],.9);}if(m.tipo==='arqueira'){const dx=N.DX[m.mira],dy=N.DY[m.mira];for(let i=14;i<70;i+=4)P.ponto(x+dx*i,y-AL+dy*i,[1,.4,.3],.5*(1-m.arma/26));}}
      if(m.tipo==='arqueira'){const a=Math.atan2(N.DY[m.mira],N.DX[m.mira]);for(let i=-6;i<=6;i++){const g=a+i*.16;P.pontoD(x+Math.cos(g)*9,y-11+Math.sin(g)*8,[.86,.72,.50],1,y+4);}}
      if(m.tipo==='brasa'){for(let j=-4;j<=2;j++)for(let i=-3;i<=3;i++)if(i*i/9+j*j/14<1)P.ponto(x+i,y-AL+j,Math.abs(i)<2&&j>-3?[1,.97,.80]:[1,.72,.30]);for(const e of [-2,1])P.ponto(x+e,y-AL,[.3,.06,.04]);}
      if(m.aura>=0){const c=COR[m.aura],r=m.chefe?17:13;P.luz(x,y-10,c[0]*1.5,c[1]*1.5,c[2]*1.5,1);for(let i=0;i<34;i++){const a=i/34*6.283+this.t*1.6;P.pontoC(x+Math.cos(a)*r,y+Math.sin(a)*r*.7,i%4?c:[1,1,1],.8);}if(R()<.6){const a=R()*6.28;P.solta({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r*.7,vx:0,vy:-22-R()*20,v:.5,r:c[0],gg:c[1],b:c[2],f:3,s:R()<.3?2:1});}}
      // selo: uma marca por disparo certeiro
      if(m.selt>0){const el=m.sel.findIndex(v=>v>0);if(el>=0)for(let i=0;i<3;i++){const on=i<m.sel[el],X=x-6+i*6,Y=y-h-10;for(const [u,v] of EST)P.ponto(X+u,Y+v,on?COR[el]:[.22,.17,.26],on?1:.8);if(on)P.ponto(X,Y,[1,1,.94]);}}
      if(m.bolha>0||m.espelho>0)Encanto.bolha(this,m,x,y,h);Encanto.corpo(this,m,x,y,h);if(m.cipo>0||m.cipo0||m.blinda>=0||m.bomba||m.suga||m.gemeo)window.Marcas.corpo(this,m,x,y,h);if(m.casca>0&&m.cel!==1)Encanto.casca(this,m,x,y);
      if(m!==o.eu&&!m.eu_&&!m.disfarce&&m.visto>0&&!m.chefe&&!m.salvo){m.visto--;const w=16,v=cl(m.hp/m.max);m.vv=m.vv==null?v:Math.max(v,m.vv-.012);for(let i=-1;i<=w;i++)for(let j=-1;j<=2;j++){const b=i<0||j<0||i===w||j===2;P.ponto(x-w/2+i,y-h-5+j,b?[.07,.04,.09]:i<w*v?[.93,.30,.24]:i<w*m.vv?[1,.92,.8]:[.26,.16,.26]);}if(m.afe>=0)for(const [u,v] of EST)P.ponto(x-w/2-4+u,y-h-5+v,COR[m.afe]);}}
    if(!ca)window.Enorme.noite(this,o.eu);
    // vida em verde por fora, mana em azul por dentro
    const eu=o.eu;if(eu&&eu.hp>0&&o.aros){const v=eu.hp/eu.max,c=v>.40?[.46,.96,.50]:(L.t>>2)&1?[1,.24,.20]:[1,.50,.40];const X=eu.x*E,Y=eu.y*E,f=eu.fol/eu.mfol,a=f>.25?[.40,.76,1]:(L.t>>2)&1?[.92,.98,1]:[.30,.62,1];/* três voltas cada: beirada clara, corpo e sombra */for(const [r,q] of [[15.4,1.06],[14.7,1],[14,.92],[13.3,.66]])P.aro(X,Y,r,r*.645,v,c.map(z=>Math.min(1,z*q)),1);for(const [r,q] of [[11.6,1.08],[10.9,1],[10.2,.70]])P.aro(X,Y,r,r*.61,f,a.map(z=>Math.min(1,z*q)),1);}
    if(o.mira&&eu){const c=COR[eu.el],dx=N.DX[eu.mira],dy=N.DY[eu.mira],l=(o.mira===2?(N.JATO[eu.el].l||24)*1.1:N.RAJ[eu.el].l*1.4)*E;for(let i=14;i<l;i+=5){const k=(i+this.t*40|0)%10<5?1:.55;P.ponto(eu.x*E+dx*i,eu.y*E-AL+dy*i,c,k);P.ponto(eu.x*E+dx*i+1,eu.y*E-AL+dy*i,c,k*.7);}for(let i=-3;i<=3;i++)P.ponto(eu.x*E+dx*(l-Math.abs(i))-dy*i,eu.y*E-AL+dy*(l-Math.abs(i))+dx*i,[1,1,.9]);}
    for(const m of L.m)if(!m.fora&&m.hp>0)this.jato(m,L);for(const w of L.vort)this.giro(w);for(const p of L.proj)if(p.el!==3||p.b>=0){if(p.ave)this.fenix(p);else this.disparo(p);}else if(Formas.tem(3,p.nv||2))this.pedra(p,1);{const Q=[];this.punhos_(Q);for(const [,d] of Q)d();}this.extras(L);
    // cargas na mão: cada bolinha é um lançamento. a que está sendo gasta no jato vai diminuindo
    for(const m of L.m){if(m.fora||m.hp<=0||m.tipo!=='mago')continue;const x=m.x*E,y=m.y*E,h=alto(m),q=m.mao;if(m.disp&&R()<.8)P.solta({x:x+(R()-.5)*8,y:y+3,vx:-m.vx*20+(R()-.5)*16,vy:-m.vy*20-6-R()*10,v:.35+R()*.25,r:.86,gg:.78,b:.66,f:4,s:2});if(m.eu_&&m.forte>0)for(let i=0;i<5;i++){const a=this.t*7+i*1.257;P.ponto(x+Math.cos(a)*9,y-h*.5+Math.sin(a)*7,[1,.86,.4],.95);}if(m.eu_&&m.junta>0&&(q&&q.s2==null||m.eco)){const c=COR[(m.eco||q).el],n=Math.round(46*m.junta/N.JUNTA);for(let i=0;i<n;i++){const a=-1.571+i/46*6.283,X=x+Math.cos(a)*15,Y=y-h*.45+Math.sin(a)*17;P.ponto(X,Y,i>n-3?[1,1,1]:c,.95);}}if(q){const dup=q.s2!=null,cs=[COR[q.el],COR[dup?q.b:q.el]],n=q.c,z=this.t*(dup?6:4.2),gr=q.tipo?1:0;P.luz(x,y-9,cs[0][0]*1.2,cs[0][1]*1.2,cs[0][2]*1.2,.8);const cm=Math.max(n,q.cm||n);
        for(let i=0;i<n;i++){const a=z+i*6.283/cm,px=x+Math.cos(a)*(11+gr*1.5),py=y-9+Math.sin(a)*(7+gr),fr=i===n-1&&q.j?Math.max(.25,1-q.j/26):1,c=cs[0],d=cs[1];if(gr||dup)for(let g=0;g<14;g++){const b=g/14*6.283+z*1.6;P.ponto(px+Math.cos(b)*3.6,py+Math.sin(b)*3.4,g&1?c:d,.95);}if(fr>.6)for(const [u,v] of [...QUI,[0,-2],[0,2],[-2,0],[2,0]])P.ponto(px+u,py+v,dup&&(u+v)&1?d:c,.7);if(fr>.35)for(const [u,v] of EST)P.ponto(px+u,py+v,dup&&u?d:c);P.ponto(px,py,[1,1,.94]);P.ponto(px-Math.cos(a+1.4)*3.2,py-Math.sin(a+1.4)*2.2,d,.5);}}
      if(m.traco&&o.risco){const s=m.traco.s,w=19,X=Math.round(x-P.cam[0]-w/2),Y=Math.max(12,Math.round(y-P.cam[1]-h-27));for(const [u,v] of [[1,0],[0,1]])o.risco.marca(s,X+u,Y+v,w,COR8[s&3].map(q=>q*.55),{k:m.traco.k,fundo:[12,7,16],af:.6});o.risco.marca(s,X,Y,w,COR8[s&3].map(q=>Math.min(255,q*1.1+20)),{k:m.traco.k});P.luz(x,y-h-16,COR[s&3][0],COR[s&3][1],COR[s&3][2],.9);if(R()<.6){const a=R()*6.28;P.solta({x:x+Math.cos(a)*9,y:y-h-17+Math.sin(a)*8,vx:-Math.cos(a)*18,vy:-Math.sin(a)*16,v:.3,r:COR[s&3][0],gg:COR[s&3][1],b:COR[s&3][2],f:5});}}
      if(m.casca>0&&m.cel===1)for(let i=0;i<m.casca;i++){const a=this.t*2.6+i*6.283/m.casca,px=x+Math.cos(a)*13,py=y-8+Math.sin(a)*6,cc=m.cel===0?[[1,.86,.5],[1,.5,.16],[.6,.16,.08]]:m.cel===1?[[1,1,1],[.62,.88,1],[.24,.50,.86]]:[[.90,.76,.52],[.66,.50,.32],[.30,.20,.16]];for(let j=-2;j<=2;j++)for(let u=-2;u<=2;u++)if(Math.abs(j)+Math.abs(u)<4)P.ponto(px+u,py+j,j<0&&u<1?cc[0]:j>1||u>1?cc[2]:cc[1]);}}
    for(const q of L.quedas){const x=q.x*E,y=q.y*E,T=q.r||1,t0=q.t0||26,u=cl(1-q.t/t0),r=(5+u*13)*T,Q=q.azul?TZ:TF;P.aro(x,y,18*T,11*T,u,Q[2],.9);if(q.t>t0)continue;const by=y-(1-u)*150,bx=x+(1-u)*(q.cometa?120:46),rr=6*T*(q.nv>3?.72:1);P.luz(bx,by,Q[1][0]*3,Q[1][1]*2,Q[1][2]*2,1.6);for(let j=-Math.ceil(rr);j<=rr;j++)for(let i=-Math.ceil(rr);i<=rr;i++){const d=(i*i+j*j)/(rr*rr);if(d<1.05)P.ponto(bx+i,by+j,d<.22?Q[0]:d<.55?Q[1]:Q[3]);}for(let i=0;i<5*T;i++)P.solta({x:bx+4+(R()-.5)*8*T,y:by-6+(R()-.5)*8*T,vx:30+R()*30,vy:-60-R()*50,v:.25+R()*.35,r:Q[1][0],gg:Q[1][1]*(.7+R()*.4),b:Q[1][2],f:4,l:.04,s:R()<.5?2:1});if(q.nv>2){const l=Math.hypot(46,150),ux=-46/l,uy=150/l,ras=[];for(let i=0;i<9;i++)ras.push([bx-ux*(56-i*7),by-uy*(56-i*7)]);const pt=(X,Y,c,k)=>P.ponto(X,Y,c,k);Formas.corpo(pt,ras,q.azul?'azul':'fogo',q.nv>3?4.4:2.6,this.t,{asa:q.nv>4});Formas.figura(pt,q.nv>3?'dragao':'serpente',q.azul?'azul':'fogo',bx,by,ux,uy,{e:(q.nv>3?1.25:1.2)*Math.min(1.3,.5+.5*T),t:this.t,quadro:0});}void r;}
    // o carneiro que passa quando a casca se fecha
    this.passa_=(this.passa_||[]).filter(b=>++b.t<b.f);for(const b of this.passa_){const k=b.t/b.f,a=Math.min(1,(1-k)*2.4),pt=(X,Y,c,z)=>P.ponto(X,Y,c,(z??1)*a);Formas.figura(pt,'carneiro',b.nv>4?'magma':'terra',b.m.x*E,b.m.y*E-30-k*10,b.dx,0,{e:b.nv>4?1.5:1.15});}
    this.raios=this.raios.filter(q=>{const gr=q.leve?0:q.nv;for(let k=1;k<q.p.length;k++){const [x0,ya]=q.p[k-1],[x1,yb]=q.p[k],y0=ya-AL/E,y1=yb-AL/E,n=Math.max(3,Math.ceil(Math.hypot(x1-x0,y1-y0)*E/7));let ax=x0*E,ay=y0*E;for(let i=1;i<=n;i++){const w=i<n?6+gr:0,bx=(x0+(x1-x0)*i/n)*E+(R()-.5)*w*2,by=(y0+(y1-y0)*i/n)*E+(R()-.5)*w*2,m=Math.ceil(Math.max(Math.abs(bx-ax),Math.abs(by-ay)))||1;for(let j=0;j<=m;j++){const X=ax+(bx-ax)*j/m,Y=ay+(by-ay)*j/m,a=q.t/9;P.ponto(X,Y,[1,1,1],Math.min(1,a*1.6));if(gr>0){P.ponto(X+1,Y,[.70,1,.96],a);P.ponto(X-1,Y,[.40,.80,.95],a*.7);}if(gr>2){P.ponto(X,Y+1,[1,1,1],a);P.ponto(X,Y-1,[.6,.95,1],a*.8);}}if(gr>1&&R()<.3){let X=bx,Y=by;for(let z=0;z<4+gr*2;z++){X+=(R()-.5)*5;Y+=(R()-.3)*4;P.ponto(X,Y,[.7,1,1],q.t/12);}}if(i%3===1)P.luz(bx,by,1.4,2,2.2,q.t/9);ax=bx;ay=by;}}return--q.t>0;});
    fx.cima(P);P.particulas(1/30,f,1/E);
    this.almas=this.almas.filter(a=>{a.t+=1/30;if(a.t<0)return true;const d=a.para,u=Math.min(1,a.t/a.d),k=u*u*(3-2*u),x=a.x+(d.x*E-a.x)*k+Math.sin(u*3.14)*a.c,y=a.y+(d.y*E-10-a.y)*k-Math.sin(u*3.14)*16;for(const [i,j,c] of [[0,-2,1],[-1,-1,.8],[0,-1,1.2],[1,-1,.8],[-2,0,.7],[-1,0,1.1],[0,0,1.4],[1,0,1],[2,0,.6],[-1,1,.8],[0,1,1],[1,1,.6],[0,2,.6]])P.ponto(x+i,y+j,[.78*c,.58*c,1*c]);if(u>=1){fx.anel(d.x*E,d.y*E-8,9,[.8,.6,1],.25);a.chega?.();o.som?.toca('alma');return false;}return true;});
    if(this.tp){const a=this.tp;this.onda_(a.x,a.y,(this.t-a.v)*ONDA,[.55,.85,1]);if(a.f!=null)this.onda_(a.X,a.Y,(this.t-a.f)*ONDA,[1,.80,.42]);}
    if(limpo){const q=P.px,Id=P.Id,a=1-ca*.52,b=1-ca*.74;for(let p=0,z=0,n=W*P.Hy;p<n;p++,z+=4){const k=Id[p]?b:a;q[z]=limpo[z]+(q[z]-limpo[z])*k;q[z+1]=limpo[z+1]+(q[z+1]-limpo[z+1])*k;q[z+2]=limpo[z+2]+(q[z+2]-limpo[z+2])*k;}this.avisos(L,2);if(eu&&eu.hp>0)P.aro(eu.x*E,eu.y*E,15.4,10,1,[1,1,1],.35);window.Enorme.noite(this,o.eu);}
    // números e palavras sobre quem apanhou
    for(const [m,n] of this.num){if(ca>.5&&m.time===0&&m!==eu){this.num.delete(m);continue;}n.t--;if(n.f>0)n.f--;if(m.fraco_>0)m.fraco_--;const s=String(Math.max(1,Math.round(n.v)))+(m.fraco_>0?'!':''),x=m.x*E-cx,y=m.y*E-cy-alto(m)-14-(n.t<8?(8-n.t):0);if(y>2&&y<P.Hy-8)P.texto(s,x,y,n.f>3?[255,255,255]:n.meu?[255,110,84]:m.fraco_>0?[255,170,70]:[255,226,150],{f:'p',meio:1,a:cl(n.t/6)});if(n.t<=0)this.num.delete(m);}
    this.pal=this.pal.filter(p=>{p.v--;if(ca>.5&&p.m!==eu&&(!p.m.chefe||p.m.y*E-cy-alto(p.m)<40))return false;const x=cl(p.m.x*E-cx,20,W-20),y=p.m.y*E-cy-alto(p.m)-24-(34-p.v)*.18;P.texto(p.t,x,Math.max(2,y),p.v>29?[255,255,255]:p.c,{f:'p',meio:1,a:cl(p.v/8)});return p.v>0;});
    if(alt>0)this.U.ret(0,H-alt,W,alt,[9,6,15]);}
  // pássaro de fogo: asas que batem, cauda comprida
  fenix(p){const TF=p.azul?TZ:TFOGO,P=this.P,X=p.x*E,Y=p.y*E-AL-4,v=Math.hypot(p.vx,p.vy)+.01,ux=p.vx/v,uy=p.vy/v,t=this.t,b=p.y*E+4,as=Math.sin(t*16);if(p.azul)P.luz(X,Y,.8,1.6,3,1.6);else P.luz(X,Y,3,1.5,.5,1.6);for(const s of [-1,1])for(let i=0;i<17;i++){const u=i/17,w=(1-u)*4+1,fx=X-uy*s*i*1.1-ux*(u*u*11-2),fy=Y+ux*s*i*1.1-uy*(u*u*11-2)-as*u*6;for(let j=0;j<w;j++)P.pontoD(fx-ux*j,fy-uy*j,TF[Math.min(3,(u*1.6+j/w*1.8)|0)],.96,b);}for(let i=0;i<26;i++){const u=i/26,o=Math.sin(i*.4-t*15)*u*5;for(let j=-1;j<=1;j++)if(Math.abs(j)<2-u*1.4)P.pontoD(X-ux*(i*1.4+2)-uy*(o+j),Y-uy*(i*1.4+2)+ux*(o+j),TF[Math.min(3,(u*3.6)|0)],1-u*.3,b);}for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<6)P.pontoD(X+ux*4+i,Y+uy*4+j,p.azul?[1,1,1]:[1,.98,.8],1,b);P.ponto(X+ux*7,Y+uy*7,p.azul?[.2,.5,1]:[1,.5,.1]);if(R()<.9)P.solta({x:X-ux*12,y:Y-uy*12,vx:(R()-.5)*30,vy:-10-R()*20,v:.5+R()*.3,r:p.azul?.4:1,gg:p.azul?.75:.6,b:p.azul?1:.2,f:3,l:.05,s:2});}
}
const CHAMA=[[[1,.95,.76],[1,.80,.36],[.96,.50,.14],[.70,.20,.07]],[[.92,.98,1],[.52,.84,1],[.20,.50,.98],[.10,.20,.62]]];
function fogueira(P,x,y,t,k=1,base=1e9,az=0){const C=CHAMA[az];for(let j=0;j<14;j++)for(let i=-7;i<=7;i++){const h=j/13,n=Arte.ruido((i+30)*.30,(j*.34+t*7.5)),w=(1-h)*6+1,d=Math.abs(i+Math.sin(t*5+j*.5)*h*2.2)/w,v=(1-d*d)*(1.25-h*1.05)-(1-n)*.75*(.35+h);if(v*k<.12)continue;P.pontoD(x+i,y-j,v>.80?C[0]:v>.55?C[1]:v>.32?C[2]:C[3],v<.2?.6:1,base);}}
window.Mapa=Mapa;window.Vista=Vista;window.Sala={fogueira,corpo,pose,alto,E,TX,TY,COR,AL,pao,pocao};
})();
