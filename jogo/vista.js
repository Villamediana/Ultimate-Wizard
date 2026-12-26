// VISTA — monta a sala a partir da planta e desenha corpos, estados e efeitos da luta.
(function(){
'use strict';
const N=window.Nucleo,E=1.625,UX=16,UY=13,TOPO=24,R=Math.random,{COR,COR8}=window.Tema,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const AL=10; // altura da mão, em pixels: é onde se vê o que corre no plano do chão
const TX=UX/E,TY=UY/E;                       // tamanho de um quadrado da planta, em células da física
class Mapa{
  constructor(nome){const S=Arte.a.salas[nome],A=Arte.a.s[nome],l=S.l;this.nome=nome;this.tema=S.t;this.l=l;this.w=A.w;this.h=A.h;const W=this.W=Math.ceil(A.w/E),H=this.H=Math.ceil(A.h/E);this.parede=new Uint8Array(W*H);this.agua=null;this.p={};this.portas={};this.fogos=[];this.x=null;this.f=null;
    const at=this.at=(x,y)=>(l[y]&&l[y][x])||' ',cel=(x,y)=>[(x+.5)*TX,(TOPO+(y+.5)*UY)/E];let ag=false;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const px=(x+.5)*E,py=(y+.5)*E-TOPO,tx=Math.floor(px/UX),ty=Math.floor(py/UY),c=py<0?' ':at(tx,ty);let s=0;if('# '.includes(c)||'ctkjTl'.includes(c)||at(tx,Math.floor((py+7)/UY))==='#'&&c!=='#')s=1;else if('PBbxf'.includes(c)){const rx=c==='x'?.34:c==='B'?.50:.48,dx=(px/UX-tx-.5)/rx,dy=(py/UY-ty-.5)/(rx*1.04);s=dx*dx+dy*dy<1?1:0;}else if(c==='~'){this.agua=this.agua||new Uint8Array(W*H);this.agua[y*W+x]=1;}this.parede[y*W+x]=s;}
    const X=[];l.forEach((r,y)=>[...r].forEach((c,x)=>{if(c>='1'&&c<='9')this.p[c]=cel(x,y);if('NSLO'.includes(c))(this.portas[c]=this.portas[c]||[]).push(cel(x,y));if(c==='B')this.fogos.push([(x+.5)*UX,TOPO+(y+.5)*UY]);if(c==='P')(this.colunas=this.colunas||[]).push({x:cel(x,y)[0],y:cel(x,y)[1]});if(c==='X')X.push(cel(x,y));if(c==='f')this.f=cel(x,y);}));
    const meio=v=>({x:v.reduce((a,b)=>a+b[0],0)/v.length,y:v.reduce((a,b)=>a+b[1],0)/v.length});for(const d in this.portas)this.portas[d]={...meio(this.portas[d]),n:this.portas[d].length,d};if(X.length)this.x={...meio(X),n:X.length};}
  char(x,y){return this.at(Math.floor(x*E/UX),Math.floor((y*E-TOPO)/UY));}
  dentro(d){const p=this.portas[d],k=1.7;return[p.x+(d==='O'?k*TX:d==='L'?-k*TX:0),p.y+(d==='N'?k*TY:d==='S'?-k*TY:0)];}
  luta(coisas){return new N.Luta({W:this.W,H:this.H,parede:this.parede,agua:this.agua,semente:(R()*1e9)|0,coisas,abrigos:this.colunas||[]});}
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
const PASSO=[.52,.34,.26,.36];
function pose(m,t){const dx=N.DX[m.mira],dy=N.DY[m.mira],anda=m.anda&&(m.vx*m.vx+m.vy*m.vy>.004);let q,k,esp,z=0;const vira=(x,y)=>[k,esp]=Arte.lado(x,y),vv=()=>anda?vira(m.vx*2+dx*.25,m.vy*2+dy*.25):vira(dx,dy),mo=m.modelo;
  if(m.tipo==='sombra'){vv();q=m.hp<=0?9+Math.min(2,m.cai>>2):m.golpe>1||m.tonto>0?8:m.bote>0?6+(m.bote<4?1:0):m.arma>0?4+((t>>1)&1):(t>>2)&3;return{n:'sombra',q:k*12+q,esp,z:0};}
  if(m.tipo==='armadura'){vv();if(m.hp<=0)return{n:'soldado',q:30+k,esp,z:Math.max(0,8-m.cai)};q=m.bote>0?1:anda?(t>>2)%6:0;return{n:'soldado',q:k*6+q,esp,z:0};}
  if(mo==='malaquias'){q=m.hp<=0?Math.min(15,12+(m.cai>>4)):m.golpe>2||m.tonto>0?12:m.conj>2||m.lanc>0||m.girou>0?6+((t>>1)%6):(t>>2)%6;return{n:'arquimago',q,esp:false,z:3+Math.sin(t*.09)*2};}
  if(mo==='guarda'||mo==='elias'){vv();const n=mo==='elias'?17:16;q=m.ajoelha?16:m.hp<=0?13+Math.min(2,m.cai>>3):m.golpe>2||m.tonto>0?12:m.girou>9||m.lanc>5?8:m.conj>2||m.lanc>0?9+((t>>1)%3):anda?4+((t>>2)&3):(t>>3)&3;return{n:mo==='elias'?'elias':'guarda_'+m.el,q:k*n+q,esp,z:0};}
  if(mo==='cinza'){vv();q=m.deita!=null?12+m.deita:anda?4+((t*.4|0)&7):(t>>3)&3;return{n:'cinza',q:k*15+q,esp,z:0};}
  const el=m.el;if(m.rende){vira(dx,dy);q=17;}else if(m.hp<=0){q=17+Math.min(2,m.cai>>3);vira(dx,dy);if(m.cai>16)k=2;}
  else if(m.esq>0){const u=1-m.esq/m.edur;q=20+Math.min(2,(m.eel===2?(m.esq>>1)%3:u*3)|0);vira(m.ex,m.ey);z=m.z*1.6;}
  else if(m.golpe>2||m.tonto>0){q=16;vira(dx,dy);}else if(m.girou>9||m.lanc>5){q=12;vira(dx,dy);}
  else if(m.conj>2||m.lanc>0||m.girou>0){q=13+((t>>(el===0?1:2))%3);vira(dx,dy);}
  else if(anda){const r=m.vx*m.vx+m.vy*m.vy;q=4+((t*PASSO[el]*(r<.12?.6:1)|0)&7);vv();}else{q=(t>>3)&3;vira(dx,dy);}
  return{n:'mago'+mo+'_'+(m.hp<=0||m.rende?0:m.esq>0?m.eel:el),q:k*23+q,esp,z};}
const alto=m=>m.tipo==='lodo'?12:m.modelo==='guarda'||m.modelo==='malaquias'?34:m.modelo==='elias'?30:m.tipo==='brasa'?14:25;
function corpo(P,m,t,id){const x=m.x*E,y=m.y*E;if(m.hp<=0&&m.cai>(m.fica?1e9:26))return;
  if(m.tipo==='brasa'){if(m.hp<=0)return;P.luz(x,y-AL,1.6,.8,.25,2.4);P.mancha(x,y,5,3,.6);return;}
  if(m.tipo==='lodo'){P.mancha(x,y,8,4,.5);const g=lodo(P)[m.hp<=0?1:m.arma>0?2:m.bote>0?1:m.anda?(t>>2)&1:(t>>3)&1];P.figura(g,x,y+1,m.hp<=0?Math.max(.1,1-m.cai/14):1,id);return;}
  const p=pose(m,t),gr=m.modelo==='guarda'||m.modelo==='malaquias'?1.4:1;P.mancha(x,y,8*gr*(p.z>4?.7:1),4*gr*(p.z>4?.7:1),.5);if(p.z<4&&m.tipo!=='sombra')P.sombra(p.n,p.q,x,y,{esp:p.esp,sx:.45,sy:.32});
  const corte=m.hp<=0&&!m.fica?cl((m.cai-10)/16):m.some||0;P.boneco(p.n,p.q,x,y,{esp:p.esp,cor:m.fixa??(m.esq>0?m.eel:m.el),z:p.z,claro:1.32,frente:p.z?12:7,corte,id,vulto:m.eu_});}
// cor que o estado dá ao corpo
function tinta(m,t){if(m.golpe>3)return[255,250,240,.82];if(m.gelo>0)return[168,218,255,.62];if(m.arma>0&&(t>>1)&1)return[255,90,60,.45];if(m.queima>0)return[255,120,40,(t>>1)&1?.42:.22];if(m.molhado>.25)return[70,140,230,.20+.22*m.molhado];if(m.poeira>.3)return[196,156,96,.18+.18*m.poeira];return null;}
const REACAO=['Escaldou!','Explodiu!','Derreteu!','Congelou!','Atolou!','Cegou!'],CREA=[[236,240,246],[255,190,80],[255,140,60],[170,220,255],[206,160,100],[240,204,130]];
const EST=[[0,-1],[-1,0],[0,0],[1,0],[0,1]];
const CORX=e=>e>3?[.66,.44,1]:COR[e]; // seta de sombra é roxa
class Vista{
  constructor(P,U){this.P=P;this.U=U;this.fx=new Efeitos();this.t=0;this.cx=0;this.cy=0;this.treme=0;this.num=new Map();this.pal=[];this.almas=[];this.pausa=0;this.raios=[];}
  sala(M){this.M=M;this.fx.limpa();this.P.part=[];this.num.clear();this.pal=[];this.almas=[];this.raios=[];this.salto=1;const P=this.P,k=M.tema;P.clima([[.62,.52,.52],[.44,.56,.58],[.74,.50,.40],[.50,.44,.64],[.64,.56,.62]][k],[[.27,.24,.35],[.20,.28,.36],[.30,.20,.24],[.25,.21,.40],[.30,.25,.38]][k],[-.4,.62,.62]);P.brilho=[[.8,.5,.3],[.5,.8,.8],[.9,.5,.3],[.72,.5,1.1],[.8,.6,1.1]][k];P.vazio=[[9,6,15],[5,10,16],[16,7,10],[10,6,20],[12,8,20]][k];P.estrelas=k===4;P.vivo=1.32;P.escuro=null;P.pulso=1;}
  camera(alt,alvo,outro){const {W,H}=this.P,V=H-alt,M=this.M;let x=alvo.x*E,y=alvo.y*E-8;if(outro){x+=cl((outro.x-alvo.x)*E*.4,-W/2+26,W/2-26);y+=cl((outro.y-alvo.y)*E*.4,-V/2+34,V/2-34);}const eixo=(p,tam,v)=>tam<=v?(tam-v)/2:cl(p-v/2,-2,tam-v+2);x=eixo(x,M.w,W);y=eixo(y,M.h,V);const k=this.salto?1:.12;this.salto=0;this.cx+=(x-this.cx)*k;this.cy+=(y-this.cy)*k;}
  diz(m,t,c){this.pal=this.pal.filter(p=>p.m!==m);this.pal.push({m,t,c,v:34});}
  // cada acontecimento da luta vira algo que se vê, se ouve e se sente
  conta(L,ev,eu,som,vibra){const {P,fx}=this;for(const v of ev){const X=v.x*E,Y=v.y*E-({estoura:AL,fusao:AL,gira:AL,bate:AL}[v.t]||0),m=v.i!=null?L.m[v.i]:null,meu=m===eu;
    if(v.t==='dano'){const n=this.num.get(m)||{v:0,m};n.v+=v.d;n.t=v.leve?12:20;n.f=v.leve?n.f||0:5;n.meu=meu;this.num.set(m,n);m.visto=70;if(!v.leve){const c=v.el>=0?COR[v.el]:[1,.95,.85];for(let i=0;i<9;i++){const a=R()*6.28,s=40+R()*70;P.solta({x:X,y:Y-9,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.8,v:.18+R()*.25,r:c[0],gg:c[1],b:c[2],f:6,risco:.05});}this.pausa=Math.max(this.pausa,v.d>10?3:1);this.treme=Math.max(this.treme,meu?4:v.d>10?3.5:2);if(meu)vibra?.(Math.min(60,16+v.d*2));}}
    else if(v.t==='estoura'){fx.anel(X,Y,[26,26,32,22][v.el]*(v.leve?.5:1)*.8,CORX(v.el));if(!v.leve&&(v.el===3||v.el===0))fx.racha(X,Y+AL);for(let i=0;i<(v.certo?16:8);i++){const a=R()*6.28,s=30+R()*80,c=CORX(v.el);P.solta({x:X,y:Y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,v:.25+R()*.4,r:c[0],gg:c[1],b:c[2],l:v.el===0?.12:0,arr:.05,s:R()<.3?2:1});}}
    else if(v.t==='reacao'){this.diz(m,REACAO[v.k],CREA[v.k]);const c=CREA[v.k].map(q=>q/255);fx.anel(X,Y+4,26,c,.5);if(v.k===1||v.k===2)fx.racha(X,Y+4);for(let i=0;i<26;i++){const a=R()*6.28,s=40+R()*90;P.solta({x:X,y:Y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,v:.3+R()*.5,r:c[0],gg:c[1],b:c[2],f:4,s:R()<.4?2:1});}this.treme=5;this.pausa=4;vibra?.(30);}
    else if(v.t==='acende'){fx.anel(X,Y-6,14,COR[v.el],.3);if(v.b>=0){fx.anel(X,Y-6,22,COR[v.b],.45);for(let i=0;i<18;i++){const a=i/18*6.28,c=COR[i&1?v.el:v.b];P.solta({x:X+Math.cos(a)*18,y:Y-10+Math.sin(a)*14,vx:-Math.sin(a)*60,vy:Math.cos(a)*50,v:.35,r:c[0],gg:c[1],b:c[2],f:5,risco:.05,puxa:[X,Y-10],fo:420,gi:90});}}}
    else if(v.t==='falha'){for(let i=0;i<8;i++)P.solta({x:X+(R()-.5)*8,y:Y-12,vx:(R()-.5)*20,vy:-12-R()*14,v:.4,r:.5,gg:.46,b:.52,f:3,s:2});}
    else if(v.t==='cura'){fx.anel(X,Y-4,20,[.5,1,.8],.6);fx.anel(X,Y-4,12,[.8,1,1],.4);for(let i=0;i<26;i++){const a=R()*6.28,r=6+R()*10;P.solta({x:X+Math.cos(a)*r,y:Y+Math.sin(a)*r*.6,vx:-Math.sin(a)*26,vy:-26-R()*34,v:.5+R()*.5,r:.55,gg:1,b:.86,f:3,s:R()<.3?2:1});}}
    else if(v.t==='veste'){fx.racha(X,Y+2);fx.anel(X,Y-4,18,COR[3],.4);this.treme=4;for(let i=0;i<16;i++)P.solta({x:X+(R()-.5)*26,y:Y+4,vx:(R()-.5)*16,vy:-60-R()*50,g:150,v:.5+R()*.3,r:.8,gg:.62,b:.36,f:4,s:2});}
    else if(v.t==='casca'){fx.anel(X,Y-6,14,COR[3],.25);for(let i=0;i<14;i++)P.solta({x:X,y:Y-10,vx:(R()-.5)*110,vy:-20-R()*50,g:190,v:.35+R()*.3,r:.74,gg:.58,b:.36,f:4,s:2});}
    else if(v.t==='chama_meteoro'){fx.anel(X,Y,20,[1,.5,.2],.8);}
    else if(v.t==='meteoro'){fx.racha(X,Y);fx.racha(X-6,Y+3);fx.racha(X+7,Y-2);fx.anel(X,Y,40,[1,.75,.35],.55);fx.anel(X,Y,26,[1,.95,.7],.35);this.treme=11;this.pausa=5;vibra?.(70);for(let i=0;i<46;i++){const a=R()*6.28,s=50+R()*130;P.solta({x:X,y:Y-4,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7-40,g:170,v:.4+R()*.7,r:1,gg:.5+R()*.4,b:.2,f:3,l:.05,s:R()<.4?2:1});}}
    else if(v.t==='raio'){this.raios.push({p:v.p,t:9});this.treme=6;this.pausa=2;vibra?.(24);for(const [x,yy] of v.p.slice(1)){const y=yy-AL/E;fx.anel(x*E,y*E,14,[.8,1,1],.25);for(let i=0;i<10;i++){const a=R()*6.28,s=60+R()*90;P.solta({x:x*E,y:y*E,vx:Math.cos(a)*s,vy:Math.sin(a)*s,v:.15+R()*.25,r:.85,gg:1,b:1,f:7,risco:.05});}}}
    else if(v.t==='fusao'){const a=COR[v.a],b=COR[v.b];fx.anel(X,Y,34,a,.5);fx.anel(X,Y,24,b,.4);this.treme=7;for(let i=0;i<34;i++){const g=R()*6.28,s=50+R()*100,c=i&1?a:b;P.solta({x:X,y:Y,vx:Math.cos(g)*s,vy:Math.sin(g)*s*.8,v:.3+R()*.5,r:c[0],gg:c[1],b:c[2],f:4,s:R()<.4?2:1});}}
    else if(v.t==='estilhaca'){this.diz(m,'Quebrou!',CREA[3]);for(let i=0;i<34;i++){const a=R()*6.28,s=50+R()*110;P.solta({x:X+(R()-.5)*10,y:Y-R()*22,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7-30,g:190,v:.4+R()*.4,r:.8,gg:.94,b:1,f:4,s:R()<.5?2:1});}this.treme=6;this.pausa=5;vibra?.(45);}
    else if(v.t==='parede'){fx.racha(X,Y-4);fx.anel(X,Y-6,16,[1,.95,.85],.3);for(let i=0;i<12;i++)P.solta({x:X,y:Y-8,vx:(R()-.5)*80,vy:-10-R()*50,g:170,v:.4+R()*.3,r:.7,gg:.62,b:.6,f:4,s:2});this.treme=5;this.pausa=3;}
    else if(v.t==='bloqueia'){this.diz(m,'Bloqueou',[180,186,200]);for(let i=0;i<8;i++)P.solta({x:X+N.DX[m.mira]*8,y:Y-10+N.DY[m.mira]*6,vx:(R()-.5)*90,vy:(R()-.5)*90,v:.15+R()*.2,r:1,gg:.95,b:.7,f:7,risco:.04});}
    else if(v.t==='escapou'){if(meu){this.diz(m,'Esquivou',[240,236,214]);}}
    else if(v.t==='esquiva')fx.anel(X,Y,[14,16,20,12][v.el],COR[v.el],.3);
    else if(v.t==='trombada'||v.t==='tremor'){fx.anel(X,Y,v.t==='tremor'?28:18,COR[3],.4);fx.racha(X,Y);fx.racha(X+3,Y+2);this.treme=6;vibra?.(35);}
    else if(v.t==='desaba')for(let i=0;i<7;i++)P.solta({x:X-6+R()*12,y:Y-R()*9,vx:(R()-.5)*50,vy:-20-R()*30,g:160,v:.4+R()*.3,r:.5,gg:.42,b:.4,s:2});
    else if(v.t==='gira'&&v.el!==3)fx.anel(X,Y,18,COR[v.el],.35);
    else if(v.t==='abre'){fx.anel(X,Y,30,[1,.92,.7],.6);for(let i=0;i<30;i++)P.solta({x:X+(R()-.5)*44,y:Y-R()*16,vx:(R()-.5)*70,vy:-20-R()*50,g:120,v:.5+R()*.5,r:.7,gg:.6,b:.5,f:3,s:2});this.treme=4;}
    else if(v.t==='resiste')for(let i=0;i<5;i++)P.solta({x:X+(R()-.5)*26,y:Y-6-R()*10,vx:(R()-.5)*30,vy:-R()*20,v:.25,r:.6,gg:.56,b:.6,f:5});
    else if(v.t==='cai'){fx.anel(X,Y,22,meu?[1,.3,.25]:[.8,.6,1],.6);this.treme=6;this.pausa=6;for(let i=0;i<24;i++){const a=R()*6.28,s=20+R()*60;P.solta({x:X,y:Y-10,vx:Math.cos(a)*s,vy:Math.sin(a)*s-20,v:.5+R()*.6,r:.55,gg:.40,b:.85,f:2,s:R()<.4?2:1});}}
    som?.evento(v,L,eu);}}
  soltaAlmas(n,x,y,para,chega){for(let i=0;i<Math.min(12,n);i++)this.almas.push({x:x*E+(R()-.5)*12,y:y*E-8,para,t:-.10*i,d:.75,c:(R()-.5)*44,chega:i===0?chega:null});}
  selo(d,on,frac){const P=this.P,p=this.M.portas[d],hz=d==='N'||d==='S',cx=p.x*E,cy=p.y*E,n=hz?22:16,t=this.t;for(let i=-n;i<=n;i++){const h=hz?15:9;for(let j=0;j<h;j++){const w=Math.sin(i*.5+t*4+j*.6)+Math.sin(j*.9-t*6+i*.2);if(w<(j<2||j>h-3?.1:.75))continue;const x=hz?cx+i:cx+(j-h/2)*.6,y=hz?cy+3-j:cy+i*.8;P.pontoD(x,y,on?[.62,.40,.95]:[.9,.74,1],.75,hz?cy+4:cy+i*.8+6);}}
    if(frac)for(let i=0;i<frac[1];i++){const x=cx+(i-(frac[1]-1)/2)*6,y=cy-17,a=i<frac[0];for(const [u,v] of EST)P.ponto(x+u,y+v,a?[1,.86,.5]:[.30,.22,.38]);if(a)P.ponto(x,y-2,[1,.7,.3]);}}
  desenha(L,o){const {P,fx,M}=this,{W,H}=P,f=L.f,alt=o.alt||0,t=L.t+(o.ext||0);P.t=this.t;P.Hy=H-alt;P.alt=AL;const s=this.treme;if(s>0)this.treme-=.7;P.fundo(M.nome,this.cx+(s>0?(R()-.5)*s:0),this.cy+(s>0?(R()-.5)*s:0));
    for(const [x,y] of M.fogos){P.luz(x,y-14,2.6,1.3,.45,1);if(R()<.45)P.solta({x:x-4+R()*8,y:y-18,vx:(R()-.5)*7,vy:-16-R()*20,v:.35+R()*.55,r:1,gg:.55+R()*.35,b:.18,l:.1,f:3});}
    fx.chao(P);const D=[];for(const b of L.blocos)D.push([b.y,()=>P.bloco(b,b.x*E,b.y*E)]);for(const p of L.proj)if(p.el===3)D.push([p.y,()=>P.bola(p.x*E,p.y*E,5,AL)]);
    for(const k of L.coisas){const n={espinho:'espinho',racha:'racha'}[k.tipo];if(n&&k.vale>0)D.push([k.y+3,()=>{const tr=k.treme>0?(k.treme&2?1:-1):0;P.boneco(n,0,k.x*E+tr,k.y*E+6,{claro:1.2,corte:(1-k.vale)*.5});}]);}
    for(const q of o.pecas||[])D.push([q.y,()=>P.boneco(q.n,0,q.x*E,q.y*E,{claro:1.3})]);if(M.f){D.push([M.f[1],()=>P.boneco('lenha',0,M.f[0]*E,M.f[1]*E+3,{claro:1.2})]);P.luz(M.f[0]*E,M.f[1]*E-6,3,1.5,.5,1.5);}
    const T=[null];const poe=(m)=>{const id=T.length;T.push(tinta(m,t));D.push([m.y,()=>corpo(P,m,t,id)]);};for(const m of L.m)if(!m.fora)poe(m);for(const g of o.gente||[])poe(g);D.sort((a,b)=>a[0]-b[0]);for(const [,d] of D)d();
    const [cx,cy]=P.cam;fx.passo(P,f,[cx/E|0,cy/E|0,(cx+W)/E|0,(cy+P.Hy+AL)/E|0],240,E);P.ilumina(f,1/E);P.pinta(f,1/E);P.tingir(T);if(P.fant.length)P.vultos(o.eu?COR8[o.eu.el]:[200,180,220]);
    for(const d in o.selos||{})this.selo(d,1,o.selos[d]);for(const [x,y] of M.fogos)Sala.fogueira(P,x,y-11,this.t+x,1,y);if(M.f)Sala.fogueira(P,M.f[0]*E,M.f[1]*E-1,this.t*1.1,1.15,M.f[1]*E+3);
    for(const m of L.m){if(m.fora||m.hp<=0)continue;const x=m.x*E,y=m.y*E,h=alto(m);if(m.gelo>0)P.gelo(x+(m.gelo<10?(m.gelo&1)*2-1:0),y+3,m.r>7?26:20,h+5);
      if(m.preso>0)for(let i=-8;i<=8;i++)for(let j=0;j<4-Math.abs(i)/3+Math.sin(i*1.9)*.8;j++)P.ponto(x+i,y+2-j,j>1.6?[.50,.35,.20]:[.32,.21,.13]);
      if(m.tonto>0&&m.tipo!=='brasa')for(let i=0;i<3;i++){const a=this.t*6+i*2.09;for(const [u,v] of EST)P.ponto(x+Math.cos(a)*8+u*.6,y-h-1+Math.sin(a)*3+v*.6,[1,.9,.4]);}
      if(m.cego>14)for(let i=0;i<11;i++){const a=this.t*5+i*.57,r=2+i*.45;P.ponto(x+Math.cos(a)*r,y-h+5+Math.sin(a)*r*.6,[.12,.08,.14]);}
      if(m.molhado>.25&&R()<.35)P.solta({x:x+(R()-.5)*10,y:y-4-R()*h*.7,vx:0,vy:8,g:130,v:.35,r:.6,gg:.84,b:1,f:5});if(m.poeira>.3&&R()<.2)P.solta({x:x+(R()-.5)*12,y:y-R()*h*.8,vx:(R()-.5)*8,vy:-3,v:.5,r:.8,gg:.64,b:.4,f:3});if(m.queima>0&&R()<.5)P.solta({x:x+(R()-.5)*10,y:y-4-R()*h*.6,vx:(R()-.5)*8,vy:-24-R()*16,v:.3+R()*.3,r:1,gg:.6+R()*.3,b:.2,f:4,l:.1});
      if(m.arma>0){const c=m.arma%4<2?[1,.95,.8]:[1,.35,.2];for(let j=0;j<6;j++)if(j!==4)for(let i=0;i<2;i++)P.ponto(x+i,y-h-9+j,c);}
      if(m.tipo==='brasa'){for(let j=-4;j<=2;j++)for(let i=-3;i<=3;i++)if(i*i/9+j*j/14<1)P.ponto(x+i,y-7+j,Math.abs(i)<2&&j>-3?[1,.97,.80]:[1,.72,.30]);for(const e of [-2,1])P.ponto(x+e,y-7,[.3,.06,.04]);}
      if(m!==o.eu&&m.visto>0&&!m.chefe){m.visto--;const w=16,v=cl(m.hp/m.max);m.vv=m.vv==null?v:Math.max(v,m.vv-.012);for(let i=-1;i<=w;i++)for(let j=-1;j<=2;j++){const b=i<0||j<0||i===w||j===2;P.ponto(x-w/2+i,y-h-5+j,b?[.07,.04,.09]:i<w*v?[.93,.30,.24]:i<w*m.vv?[1,.92,.8]:[.26,.16,.26]);}}}
    const eu=o.eu;if(eu&&eu.hp>0&&o.aros){const v=eu.hp/eu.max,c=v>.5?[.98,.92,.76]:v>.25?[1,.66,.24]:(L.t>>2)&1?[1,.28,.18]:[1,.6,.5];P.aro(eu.x*E,eu.y*E,13,8.2,v,c,1);P.aro(eu.x*E,eu.y*E,10.4,6.2,eu.fol/eu.mfol,COR[eu.el],.85);}
    if(o.mira&&eu){const c=COR[eu.el],dx=N.DX[eu.mira],dy=N.DY[eu.mira],l=(o.mira===2?N.JATO[eu.el].l||30:N.RAJ[eu.el].l*1.4)*E;for(let i=14;i<l;i+=5){const k=(i+this.t*40|0)%10<5?1:.55;P.ponto(eu.x*E+dx*i,eu.y*E-AL+dy*i,c,k);P.ponto(eu.x*E+dx*i+1,eu.y*E-AL+dy*i,c,k*.7);}for(let i=-3;i<=3;i++)P.ponto(eu.x*E+dx*(l-Math.abs(i))-dy*i,eu.y*E-AL+dy*(l-Math.abs(i))+dx*i,[1,1,.9]);}
    for(const p of L.proj)if(p.el===2){const a=Math.atan2(p.vy,p.vx);for(const [r,k] of [[8,1],[10,.7],[5,.5]])for(let i=-9;i<=9;i++){const q=a+i*.12;P.ponto(p.x*E+Math.cos(q)*r-Math.cos(a)*4,p.y*E-AL+Math.sin(q)*r-Math.sin(a)*4,[.94,1,.98],k*(1-Math.abs(i)/13));}}
    // feitiço aceso na mão, símbolo que o rival está desenhando, casca de pedra
    for(const m of L.m){if(m.fora||m.hp<=0||m.tipo!=='mago')continue;const x=m.x*E,y=m.y*E,h=alto(m),q=m.mao;if(q){const n=q.c,r=q.b>=0?7:11,z=this.t*(q.b>=0?11:4.6);const X=q.b>=0?x+N.DX[m.mira]*10:x,Y=q.b>=0?y-12+N.DY[m.mira]*7:y-9,k=q.b>=0?6:q.tipo?5:n;P.luz(X,Y,COR[q.el][0]*1.2,COR[q.el][1]*1.2,COR[q.el][2]*1.2,.8);for(let i=0;i<k;i++){const a=z+i*6.283/k,c=COR[q.b>=0&&i&1?q.b:q.el],px=X+Math.cos(a)*r,py=Y+Math.sin(a)*r*.62;for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,-2],[0,2]])P.ponto(px+u,py+v,c,.55);for(const [u,v] of EST)P.ponto(px+u,py+v,c);P.ponto(px,py,[1,1,.94]);P.ponto(px,py-1,[1,1,.9],.7);P.ponto(px-Math.cos(a+1.4)*2.4,py-Math.sin(a+1.4)*1.6,c,.5);}if(q.b>=0||q.tipo)for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<5)P.ponto(X+i,Y+j,i*i+j*j<2?[1,1,.95]:COR[(i+j+(L.t>>1))&1&&q.b>=0?q.b:q.el]);}
      if(m.traco&&o.risco){const s=m.traco.s,w=19,X=Math.round(x-P.cam[0]-w/2),Y=Math.max(12,Math.round(y-P.cam[1]-h-27));for(const [u,v] of [[1,0],[0,1]])o.risco.marca(s,X+u,Y+v,w,COR8[s&3].map(q=>q*.55),{k:m.traco.k,fundo:[12,7,16],af:.6});o.risco.marca(s,X,Y,w,COR8[s&3].map(q=>Math.min(255,q*1.1+20)),{k:m.traco.k});P.luz(x,y-h-16,COR[s&3][0],COR[s&3][1],COR[s&3][2],.9);if(R()<.6){const a=R()*6.28;P.solta({x:x+Math.cos(a)*9,y:y-h-17+Math.sin(a)*8,vx:-Math.cos(a)*18,vy:-Math.sin(a)*16,v:.3,r:COR[s&3][0],gg:COR[s&3][1],b:COR[s&3][2],f:5});}}
      if(m.casca>0)for(let i=0;i<m.casca;i++){const a=this.t*2.6+i*6.283/m.casca,px=x+Math.cos(a)*13,py=y-8+Math.sin(a)*6;for(let j=-2;j<=2;j++)for(let u=-2;u<=2;u++)if(Math.abs(j)+Math.abs(u)<4)P.ponto(px+u,py+j,j<0&&u<1?[.90,.76,.52]:j>1||u>1?[.30,.20,.16]:[.66,.50,.32]);}}
    for(const q of L.quedas){const x=q.x*E,y=q.y*E,u=1-q.t/26,r=5+u*13;P.aro(x,y,18,11,u,[1,.55,.2],.9);P.mancha(x,y,r,r*.6,.35+u*.3);const by=y-(1-u)*150,bx=x+(1-u)*46;P.luz(bx,by,3,1.5,.5,1.6);for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const d=i*i+j*j;if(d<38)P.ponto(bx+i,by+j,d<8?[1,.97,.8]:d<20?[1,.7,.28]:[.72,.24,.10]);}for(let i=0;i<5;i++)P.solta({x:bx+4+(R()-.5)*8,y:by-6+(R()-.5)*8,vx:30+R()*30,vy:-60-R()*50,v:.25+R()*.35,r:1,gg:.5+R()*.4,b:.2,f:4,l:.04,s:R()<.5?2:1});}
    this.raios=this.raios.filter(q=>{for(let k=1;k<q.p.length;k++){const [x0,ya]=q.p[k-1],[x1,yb]=q.p[k],y0=ya-AL/E,y1=yb-AL/E,n=Math.max(3,Math.ceil(Math.hypot(x1-x0,y1-y0)*E/7));let ax=x0*E,ay=y0*E;for(let i=1;i<=n;i++){const w=i<n?7:0,bx=(x0+(x1-x0)*i/n)*E+(R()-.5)*w*2,by=(y0+(y1-y0)*i/n)*E+(R()-.5)*w*2,m=Math.ceil(Math.max(Math.abs(bx-ax),Math.abs(by-ay)))||1;for(let j=0;j<=m;j++){const X=ax+(bx-ax)*j/m,Y=ay+(by-ay)*j/m,a=q.t/9;P.ponto(X,Y,[1,1,1],Math.min(1,a*1.6));P.ponto(X+1,Y,[.70,1,.96],a);P.ponto(X-1,Y,[.40,.80,.95],a*.7);P.ponto(X,Y+1,[.40,.80,.95],a*.7);}if(i%3===1)P.luz(bx,by,1.4,2,2.2,q.t/9);ax=bx;ay=by;}}return--q.t>0;});
    fx.cima(P);P.particulas(1/30,f,1/E);
    this.almas=this.almas.filter(a=>{a.t+=1/30;if(a.t<0)return true;const d=a.para,u=Math.min(1,a.t/a.d),k=u*u*(3-2*u),x=a.x+(d.x*E-a.x)*k+Math.sin(u*3.14)*a.c,y=a.y+(d.y*E-10-a.y)*k-Math.sin(u*3.14)*16;for(const [i,j,c] of [[0,-2,1],[-1,-1,.8],[0,-1,1.2],[1,-1,.8],[-2,0,.7],[-1,0,1.1],[0,0,1.4],[1,0,1],[2,0,.6],[-1,1,.8],[0,1,1],[1,1,.6],[0,2,.6]])P.ponto(x+i,y+j,[.78*c,.58*c,1*c]);if(u>=1){fx.anel(d.x*E,d.y*E-8,9,[.8,.6,1],.25);a.chega?.();o.som?.toca('alma');return false;}return true;});
    // números e palavras sobre quem apanhou
    for(const [m,n] of this.num){n.t--;if(n.f>0)n.f--;const s=String(Math.max(1,Math.round(n.v))),x=m.x*E-cx,y=m.y*E-cy-alto(m)-14-(n.t<8?(8-n.t):0);if(y>2&&y<P.Hy-8)P.texto(s,x,y,n.f>3?[255,255,255]:n.meu?[255,110,84]:[255,226,150],{f:'p',meio:1,a:cl(n.t/6)});if(n.t<=0)this.num.delete(m);}
    this.pal=this.pal.filter(p=>{p.v--;const x=cl(p.m.x*E-cx,20,W-20),y=p.m.y*E-cy-alto(p.m)-24-(34-p.v)*.18;P.texto(p.t,x,Math.max(2,y),p.v>29?[255,255,255]:p.c,{f:'p',meio:1,a:cl(p.v/8)});return p.v>0;});
    if(alt>0)this.U.ret(0,H-alt,W,alt,[9,6,15]);}
}
function fogueira(P,x,y,t,k=1,base=1e9){for(let j=0;j<14;j++)for(let i=-7;i<=7;i++){const h=j/13,n=Arte.ruido((i+30)*.30,(j*.34+t*7.5)),w=(1-h)*6+1,d=Math.abs(i+Math.sin(t*5+j*.5)*h*2.2)/w,v=(1-d*d)*(1.25-h*1.05)-(1-n)*.75*(.35+h);if(v*k<.12)continue;P.pontoD(x+i,y-j,v>.80?[1,.95,.76]:v>.55?[1,.80,.36]:v>.32?[.96,.50,.14]:[.70,.20,.07],v<.2?.6:1,base);}}
window.Mapa=Mapa;window.Vista=Vista;window.Sala={fogueira,corpo,pose,alto,E,TX,TY,COR};
})();
