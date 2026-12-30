// CHEFES — os que esperam de dez em dez hordas, além do guardião, do gigante e do mago perdido. Cada um pede uma resposta diferente:
//  coveiro: enquanto houver cova aberta ele quase não sente. quebre as lápides
//  sineiro: as badaladas têm uma brecha. e quando ele levanta o sino inteiro, só escapa quem está na marca
//  tecelã: prende a pessoa num novelo e fecha a sala com teia. quebre o novelo
//  relojoeiro: os ponteiros giram, e a ampulheta devolve a vida que ele perdeu. quebre a ampulheta
//  sol e lua: só dá para machucar quem está aceso, e eles trocam
//  devorador: quando abre a boca puxa tudo. atrás de uma pedra ele não alcança, e é aí que ele sente mais
// Só regras, sem tela. L.deco é o que a tela mostra além dos avisos.
(function(raiz){
'use strict';
const no=typeof require!=='undefined'&&typeof module!=='undefined',N=no?raiz.Nucleo||require('./nucleo.js'):raiz.Nucleo,{DX,DY,angulo,nada,sorteio}=N;
const q2=v=>v*v,cl=(x,a,b)=>x<a?a:x>b?b:x,ag=(x,y)=>x||y?((angulo(x,y)+2)>>2)%16+1:0,VEL=[3.7,3.6,5.3,3.7];
// ---------- ferramentas ----------
function leque(L,m,alvo,n,abre,el,k=.72){const a=angulo(alvo.x-m.x,alvo.y-m.y);m.lanc=8;for(let q=0;q<n;q++){const w=(a+Math.round((q-(n-1)/2)*abre)+128)&63;L.proj.push({x:m.x+DX[w]*10,y:m.y+DY[w]*9,vx:DX[w]*VEL[el]*k,vy:DY[w]*VEL[el]*k,el,b:-1,de:m,vida:58});}L.ev('lanca',{el,b:-1,i:L.m.indexOf(m),x:m.x,y:m.y});}
const circ=(L,m,x,y,r,t,d,o={})=>L.avisa({tipo:'circulo',x:cl(x,9,L.W-9),y:cl(y,16,L.H-9),r,t,d,k:5,el:-1,de:m,...o}),onda=(L,m,o)=>L.avisa({tipo:'onda',x:m.x,y:m.y,r:8,v:1.8,max:100,t:1,d:10,k:4,el:-1,de:m,...o});
const linha=(L,m,x,y,a,w,t,d,o={})=>L.avisa({tipo:'linha',x,y,dx:DX[a&63],dy:DY[a&63],l:L.raio_(x,y,DX[a&63],DY[a&63],130),w,t,d,k:3,el:-1,de:m,...o});
// uma coisa parada que dá para quebrar: não conta como inimigo, não anda e some junto com o chefe
function coisa(S,forma,x,y,hp,o={}){const L=S.L,m=L.entra({tipo:'objeto',time:1,x,y,hp:Math.max(1,Math.round(hp*S.kv*(1+.55*(S.P-1)))),...o});m.forma=forma;m.viu=1;m.vale=0;m.ia=()=>{m.x=m.sx;m.y=m.sy;m.vx=m.vy=m.kx=m.ky=0;m.tonto=m.gelo=m.preso=m.lento=m.cego=0;return nada();};L.ev('chega',{x,y});return m;}
// um lugar livre a uma distância de alguém
function lugar(L,r,x,y,a,b){for(let q=0;q<40;q++){const w=(r()*64)|0,d=a+r()*(b-a),X=x+DX[w]*d,Y=y+DY[w]*d*.85;if(X>14&&Y>24&&X<L.W-14&&Y<L.H-12&&L.livre(X,Y,{z:0,tipo:'sombra'})&&!(L.agua&&L.agua[(Y|0)*L.W+(X|0)]))return[X,Y];}return[cl(x,16,L.W-16),cl(y,28,L.H-16)];}
// ---------- a cabeça comum: três fases, um golpe por vez, e o que não para nunca (sempre) ----------
// op: {s, golpes:{nome:{f(k), quando(d,ve,fase), so}}, sempre(L,o,b), vira(fase), parado, vel, pausa}
function cabeca(S,m,op){const r=sorteio(op.s),b={fila:[],esp:62,fase:0,mov:0,t:0,lado:1,ult:'',r};m.bc=b;const depois=(t,f)=>b.fila.push({t,f});b.depois=depois;
  return(L,i)=>{const e=nada(),o=L.alvo(i);m.guardado=1;if(op.sempre)op.sempre(L,o,b);if(m.hp<=0||!o||b.trava)return e;
    const dx=o.x-m.x,dy=o.y-m.y,d=Math.sqrt(dx*dx+dy*dy)+.01,ve=L.ve(m,o);e.mira=angulo(dx,dy);e.el=m.el;
    const fase=op.fase?op.fase():m.hp>m.max*.66?0:m.hp>m.max*.33?1:2;if(fase>b.fase){b.fase=fase;b.fila=[];b.esp=38;m.tonto=0;m.inv=null;L.ev('fase',{i,n:fase,el:m.el,x:m.x,y:m.y});onda(L,m,{r:6,v:1.6,max:76,t:12,d:9*op.F});if(op.vira)op.vira(fase,L,b);return e;}
    if(m.salto)return e;if(m.tonto>0||m.gelo>0||m.inv){if(!m.inv)b.fila=[];return e;}
    for(const q of b.fila)q.t--;const ja=b.fila.filter(q=>q.t<=0);b.fila=b.fila.filter(q=>q.t>0);for(const q of ja)q.f();if(b.fila.length){m.conj=Math.max(m.conj,4);return e;}
    if(m.cansa>0)return e;
    if(--b.esp<=0){let l=Object.keys(op.golpes).filter(g=>{const G=op.golpes[g];return!G.quando||G.quando(d,ve,b.fase);});if(l.length>1)l=l.filter(g=>g!==b.ult);if(!l.length){b.esp=10;return e;}const g=op.escolhe?op.escolhe(l):l[(r()*l.length)|0];b.ult=g;b.esp=Math.max(14,(op.pausa||40)-b.fase*8+r()*16|0);m.girou=12;op.golpes[g].f({L,o,d,ux:dx/d,uy:dy/d,ve,fase:b.fase,b,depois,fim:(t,q)=>depois(t,()=>L.cansa_(m,q))});return e;}
    if(op.anda){op.anda(L,o,b);return e;}if(op.parado)return e;if(--b.t<=0){b.t=10+r()*14|0;if(r()<.3)b.lado*=-1;let [vx,vy]=L.rumo(m,o.x,o.y);const l=Math.sqrt(vx*vx+vy*vy)+.1,q=d>(op.longe||46)||!ve?1:d<(op.perto||24)?-.6:.15;vx=vx/l*q-dy/d*b.lado*.6;vy=vy/l*q+dx/d*b.lado*.6;b.mov=ag(vx,vy);}e.mov=b.mov;return e;};}
const vivos=S=>S.jog.filter(q=>q.hp>0&&!q.fora);
// ---------- os seis ----------
const TIPO={
 coveiro:{nome:'Coveiro',modelo:'coveiro',el:3,hp:3.1,monta(S,m,F){const L=S.L,covas=()=>L.m.filter(q=>q.forma==='lapide'&&q.hp>0);const abre=(n,b,o)=>{for(let k=0;k<n;k++){if(covas().length+k>=3+S.P)break;const [x,y]=lugar(L,b.r,k%2?m.x:o.x,k%2?m.y:o.y,26,58);circ(L,m,x,y,13,30+k*5,13*F,{el:3});b.depois(31+k*5,()=>{coisa(S,'lapide',x,y,30).t_=90;});}};
   return{pausa:44,vira:(f,L,b)=>{const o=L.alvo(L.m.indexOf(m));if(o)abre(2+f,b,o);},
    sempre(L){const l=covas();for(const q of l){L.deco.push({t:'elo',x:q.x,y:q.y,X:m.x,Y:m.y});if(--q.t_<=0){q.t_=170-(m.bc?m.bc.fase:0)*25;if(L.m.filter(z=>z.time===1&&z.hp>0&&!z.chefe&&z.tipo!=='objeto').length<2+S.P){S.nasce('sombra',q.x,q.y+9,-1,0,0);L.ev('chega',{x:q.x,y:q.y+9});}}}m.t.res=l.length?.35:1.1;m.selado=l.length?1:0;},
    golpes:{cova:{quando:()=>covas().length<2,f:({o,b,fase,fim})=>{abre(2+(fase>0?1:0),b,o);fim(50,26);}},
     pancada:{quando:d=>d<44,f:({L,ux,uy,fase,depois,fim})=>{circ(L,m,m.x+ux*11,m.y+uy*10,28,24-fase*3,20*F,{tonto:12,k:7});depois(25-fase*3,()=>{m.lanc=10;onda(L,m,{r:12,v:1.6,max:66,d:9*F,el:3});});fim(34,44);}},
     terra:{quando:(d,ve)=>ve,f:({L,o,fase,depois,fim})=>{for(let z=0;z<=(fase>0?1:0);z++)depois(12+z*15,()=>leque(L,m,o,4+fase,5,3));fim(18+(fase>0?15:0),26);}},
     enterra:{f:({L,o,fase,depois,fim})=>{for(let z=0;z<3+fase;z++)depois(1+z*15,()=>circ(L,m,o.x+o.vx*9,o.y+o.vy*9,14,22,13*F,{tonto:22}));fim(24+(2+fase)*15,30);}}}};}},
 sineiro:{nome:'Sineiro',modelo:'sineiro',el:2,hp:4.5,monta(S,m,F){const L=S.L;let sil=null;
   return{pausa:42,sempre(L,o,b){if(!sil)return;sil.t--;for(const z of sil.l)L.deco.push({t:'abrigo',x:z[0],y:z[1],r:17,k:1-sil.t/sil.t0});b.trava=1;m.conj=6;if(sil.t%22===0)L.ev('sino',{x:m.x,y:m.y,k:.5});if(sil.t<=0){for(const q of vivos(S))if(!sil.l.some(z=>q2(q.x-z[0])+q2((q.y-z[1])*1.2)<330)){if(q.esq>0)L.escapa(q,m);else L.acerta(q,34*F,-1,{de:m,ky:4});q.tonto=Math.max(q.tonto,14);}L.ev('sino',{x:m.x,y:m.y,k:1.6});L.ev('tremor',{x:m.x,y:m.y,i:L.m.indexOf(m),r:1.8});sil=null;b.trava=0;L.cansa_(m,58);}},
    golpes:{badalada:{f:({L,fase,b,depois,fim})=>{let g=(b.r()*64)|0;const n=2+fase;for(let z=0;z<n;z++)depois(12+z*(27-fase*2),()=>{m.lanc=10;onda(L,m,{r:10,v:1.75+fase*.15,max:130,d:14*F,k:5,gap:g,larg:8-fase});L.ev('sino',{x:m.x,y:m.y,k:1});g=(g+(b.r()<.5?-1:1)*(9+(b.r()*9|0))+64)&63;});fim(20+n*27,34);}},
     silencio:{quando:(d,ve,f)=>f>0||m.hp<m.max*.85,f:({b,fase})=>{const l=[],v=vivos(S);for(let k=0;k<Math.max(1,S.P-1);k++){const o=v[k%v.length];l.push(lugar(L,b.r,o.x,o.y,34,62));}sil={t:88-fase*8,t0:88-fase*8,l};}},
     malho:{quando:d=>d<60,f:({L,o,fase,depois,fim})=>{for(let z=0;z<=(fase>1?1:0);z++)depois(1+z*24,()=>{circ(L,m,o.x+o.vx*6,o.y+o.vy*6,24,22-fase*2,20*F,{tonto:14,k:7});});depois(24,()=>onda(L,m,{r:10,v:1.8,max:70,d:9*F,el:2}));fim(38+(fase>1?20:0),40);}},
     vento:{quando:(d,ve)=>ve,f:({L,o,fase,depois,fim})=>{for(let z=0;z<2+fase;z++)depois(8+z*9,()=>leque(L,m,o,2+(z&1),9,S.elm(2)));fim(14+(1+fase)*9,24);}}}};}},
 tecela:{nome:'Tecelã',modelo:'tecela',el:0,hp:3.8,monta(S,m,F){const L=S.L,fios=[],teias=[];let casulo=0;
   return{pausa:38,longe:58,perto:34,vira(){casulo=300;m.salvo=1;for(let k=0;k<2+S.P;k++){const w=((k*64/(2+S.P))|0)+5,[x,y]=lugar(L,m.bc.r,cl(m.x+DX[w]*42,20,L.W-20),cl(m.y+DY[w]*36,30,L.H-18),0,14);coisa(S,'novelo',x,y,20).casulo=1;}},
    sempre(L,o,b){for(let k=fios.length;k--;){const f=fios[k];f.t--;if(f.n.hp<=0||f.q.hp<=0||f.q.fora||m.hp<=0){fios.splice(k,1);f.n.hp=Math.min(f.n.hp,0);continue;}const X=f.q.x-f.n.x,Y=f.q.y-f.n.y,d=Math.sqrt(X*X+Y*Y)+.01;L.deco.push({t:'fio',x:f.n.x,y:f.n.y,X:f.q.x,Y:f.q.y,k:f.t<70?1:0});if(d>30){f.q.kx-=X/d*Math.min(2.6,(d-30)*.22);f.q.ky-=Y/d*Math.min(2.6,(d-30)*.22);}if(f.t<=0){L.acerta(f.q,24*F,-1,{de:m,kx:-X/d*5,ky:-Y/d*5});f.q.tonto=Math.max(f.q.tonto,30);f.n.hp=0;fios.splice(k,1);}}
     for(let k=teias.length;k--;){const z=teias[k];if(--z.t<=0){teias.splice(k,1);continue;}L.deco.push({t:'teia',x:z.x,y:z.y,X:z.x+z.dx*z.l,Y:z.y+z.dy*z.l,k:Math.min(1,z.t/25)});for(const q of vivos(S)){const X=q.x-z.x,Y=q.y-z.y,u=X*z.dx+Y*z.dy;if(u>0&&u<z.l&&Math.abs(X*z.dy-Y*z.dx)<4&&q.z<2)q.lento=Math.max(q.lento,16);}}
     if(casulo>0){casulo--;b.trava=1;const n=L.m.filter(q=>q.casulo&&q.hp>0);L.deco.push({t:'casulo',x:m.x,y:m.y});for(const q of n)L.deco.push({t:'elo',x:q.x,y:q.y,X:m.x,Y:m.y,c:1});m.hp=Math.min(m.max,m.hp+m.max*.00022*n.length);if(L.t%46===0&&o)circ(L,m,o.x+o.vx*8,o.y+o.vy*8,14,24,12*F);if(!n.length||!casulo){casulo=0;b.trava=0;m.salvo=0;for(const q of n)q.hp=0;L.ev('quebrou',{i:L.m.indexOf(m),x:m.x,y:m.y,el:2});if(!n.length)L.cansa_(m,80);}}},
    golpes:{novelo:{quando:()=>!fios.length,f:({L,fase,b,depois,fim})=>{const v=vivos(S),n=Math.min(v.length,1+(fase>1?1:0)+(S.P>2?1:0));for(let k=0;k<n;k++){const q=v[((b.r()*v.length|0)+k)%v.length];depois(16+k*8,()=>{if(q.hp<=0)return;const [x,y]=lugar(L,b.r,q.x,q.y,16,26);m.lanc=8;fios.push({q,n:coisa(S,'novelo',x,y,22),t:210-fase*20});});}fim(34,20);}},
     teia:{f:({L,o,fase,b,depois,fim})=>{const n=3+fase;for(let k=0;k<n;k++)depois(1+k*7,()=>{const w=(b.r()*64)|0,q=k?{x:16+b.r()*(L.W-32),y:28+b.r()*(L.H-44)}:o;const u=L.raio_(q.x,q.y,-DX[w],-DY[w],70),x=q.x-DX[w]*u,y=q.y-DY[w]*u,A=linha(L,m,x,y,w,4,30,14*F);teias.push({x,y,dx:DX[w],dy:DY[w],l:A.l,t:200+30});});fim(20+n*7,26);}},
     agulhas:{quando:(d,ve)=>ve,f:({L,o,fase,depois,fim})=>{for(let z=0;z<3+fase;z++)depois(9+z*8,()=>leque(L,m,o,z&1?2:1,6,S.elm(0),.95));fim(16+(2+fase)*8,24);}},
     salto:{quando:d=>d>40,f:({L,o,depois,fim,b})=>{const X=cl(o.x+o.vx*12,14,L.W-14),Y=cl(o.y+o.vy*12,24,L.H-14);if(!L.livre(X,Y,m)){b.esp=6;return;}circ(L,m,X,Y,23,24,19*F,{tonto:12,k:7});depois(4,()=>{m.salto={x:X,y:Y,x0:m.x,y0:m.y,t:19,t0:19};});depois(25,()=>L.ev('tremor',{x:m.x,y:m.y,i:L.m.indexOf(m),r:1.1}));fim(30,40);}}}};}},
 relojoeiro:{nome:'Relojoeiro',modelo:'relojoeiro',el:1,hp:3.9,monta(S,m,F){const L=S.L,c=[L.W/2,L.H*.46];let a=0,v=.34,pausa=60,volta=300,amp=null,snap=0,lentos=[];
   return{pausa:46,parado:1,sempre(L,o,b){if(!m.salto&&q2(m.x-c[0])+q2(m.y-c[1])>40&&!b.foi){b.foi=1;m.salto={x:c[0],y:c[1],x0:m.x,y0:m.y,t:22,t0:22};}m.kx=m.ky=0;if(m.hp<=0)return;const n=1+b.fase;
     /* os ponteiros giram, param um instante e às vezes voltam */if(m.tonto<=0&&!(m.cansa>0)){if(pausa>0)pausa--;else a=(a+v*(1+b.fase*.16)+64)%64;if(L.t%230===0){pausa=16;if(b.r()<.6)v=-v;L.ev('tic',{x:m.x,y:m.y});}}
     if(L.t>90&&!m.salto)for(let k=0;k<n;k++){const w=(a+k*64/n)%64,A=(w|0)&63,B=(A+1)&63,f=w-(w|0),dx=DX[A]*(1-f)+DX[B]*f,dy=DY[A]*(1-f)+DY[B]*f,l=L.raio_(m.x,m.y,dx,dy,k?58:84);L.deco.push({t:'ponteiro',x:m.x,y:m.y,X:m.x+dx*l,Y:m.y+dy*l,p:pausa>0?1:0});for(const q of vivos(S)){const X=q.x-m.x,Y=q.y-m.y,u=X*dx+Y*dy;if(u<9||u>l||Math.abs(X*dy-Y*dx)>4.2||(q.ponta_||0)>L.t)continue;q.ponta_=L.t+24;if(q.esq>0||q.z>1)L.escapa(q,m);else{const s=v>0?1:-1;L.acerta(q,12*F,-1,{de:m,kx:-dy*4*s,ky:dx*4*s});}}}
     for(let k=lentos.length;k--;){const z=lentos[k];if(--z.t<=0){lentos.splice(k,1);continue;}L.deco.push({t:'lento',x:z.x,y:z.y,r:24,k:Math.min(1,z.t/20)});for(const q of vivos(S))if(q2(q.x-z.x)+q2((q.y-z.y)*1.2)<576)q.lento=Math.max(q.lento,10);}
     if(amp){if(amp.hp<=0){amp=null;volta=420;m.tonto=0;b.fila=[];L.cansa_(m,105);m.tonto=60;L.ev('quebrou',{i:L.m.indexOf(m),x:m.x,y:m.y,el:1});}else{L.deco.push({t:'elo',x:amp.x,y:amp.y,X:m.x,Y:m.y,c:2});amp.areia=1-(--amp.t_)/240;if(amp.t_<=0){const g=Math.max(0,snap-m.hp);m.hp=Math.min(m.max,m.hp+g*.85);L.ev('volta',{x:m.x,y:m.y,n:g});amp.hp=0;amp=null;volta=460;}}}
     else if(--volta<=0&&o){const [x,y]=lugar(L,b.r,cl(2*c[0]-o.x,18,L.W-18),cl(2*c[1]-o.y,30,L.H-18),0,22);amp=coisa(S,'ampulheta',x,y,46);amp.t_=240;snap=m.hp;L.ev('tic',{x,y});}},
    golpes:{horas:{f:({L,fase,b,depois,fim})=>{const s=b.r()<.5?1:-1,g=(b.r()*64)|0,R=30+b.r()*22;for(let k=0;k<12;k++)depois(1+k*(5-fase),()=>{const w=(g+s*Math.round(k*5.33)+128)&63;circ(L,m,m.x+DX[w]*R,m.y+DY[w]*R*.85,12,24,13*F);});fim(30+12*(5-fase),26);}},
     devagar:{quando:()=>!lentos.length,f:({o,depois,fim})=>{depois(10,()=>{lentos.push({x:o.x,y:o.y,t:230});L.ev('tic',{x:o.x,y:o.y});});fim(16,14);}},
     gelo:{quando:(d,ve)=>ve,f:({L,o,fase,depois,fim})=>{for(let z=0;z<2+(fase>0?1:0);z++)depois(10+z*13,()=>leque(L,m,o,3+fase,5,S.elm(1)));fim(20+(1+(fase>0?1:0))*13,26);}},
     badala:{f:({L,fase,b,depois,fim})=>{for(let z=0;z<=fase;z++)depois(10+z*24,()=>{m.lanc=10;onda(L,m,{r:10,v:1.7,max:120,d:12*F,gap:(a+32)&63,larg:8});});fim(18+fase*24,24);}}}};}},
 devorador:{nome:'Devorador',modelo:'devorador',el:3,hp:4.6,monta(S,m,F){const L=S.L;let eng=0;m.r=11;
   return{pausa:40,vel:1.15,sempre(L,o,b){m.t.res=eng>0?1.75:.85;if(eng<=0)return;eng--;b.trava=1;m.conj=6;m.boca=1;const R=112;L.deco.push({t:'suga',x:m.x,y:m.y,r:R,k:eng});if(L.t%4===0)L.f.gira(m.x,m.y,30,.5,1.2);for(const q of L.m){if(q===m||q.hp<=0||q.fora||q.tipo==='objeto'||q.chefe)continue;const X=m.x-q.x,Y=m.y-q.y,d=Math.sqrt(X*X+Y*Y)+.01;if(d>R||!L.linha(q.x,q.y,m.x,m.y))continue;const g=(q.time===1?.5:.62+b.fase*.07)*(q.esq>0?.2:1);q.kx+=X/d*g;q.ky+=Y/d*g;if(d<17){if(q.time===1){L.fere(q,q.max,-1);m.hp=Math.min(m.max,m.hp+m.max*.012);L.ev('cura',{i:L.m.indexOf(m),x:m.x,y:m.y,nv:1});}else{L.acerta(q,28*F,-1,{de:m,kx:-X/d*11,ky:-Y/d*11});q.tonto=Math.max(q.tonto,20);m.hp=Math.min(m.max,m.hp+m.max*.01);eng=0;L.ev('mordeu',{x:q.x,y:q.y});}}}if(eng<=0){b.trava=0;m.boca=0;L.cansa_(m,52);}},
    golpes:{engole:{quando:(d,ve)=>d<100,f:({L,fase,depois})=>{L.ev('ronco',{x:m.x,y:m.y});depois(16,()=>{eng=78+fase*14;});}},
     investida:{quando:(d,ve)=>ve,f:({L,ux,uy,fase,depois})=>{const l=L.raio_(m.x,m.y,ux,uy,130);L.avisa({tipo:'linha',x:m.x,y:m.y,dx:ux,dy:uy,l,w:10,t:24-fase*4,so:1,de:m});depois(24-fase*4,()=>{m.inv={dx:ux,dy:uy,t:44,v:4.5+fase*.3,d:22*F,ja:[]};L.ev('bote',{i:L.m.indexOf(m),x:m.x,y:m.y});});}},
     cospe:{f:({L,o,fase,b,depois,fim})=>{const n=5+fase*2;for(let k=0;k<n;k++)depois(1+k*6,()=>circ(L,m,k%3?o.x+(b.r()-.5)*70:o.x,k%3?o.y+(b.r()-.5)*56:o.y,13,26,14*F,{ceu:1}));fim(30+n*6,30);}},
     mordida:{quando:d=>d<36,f:({L,ux,uy,fase,depois,fim})=>{for(let z=0;z<=(fase>0?1:0);z++)depois(1+z*20,()=>circ(L,m,m.x+ux*13,m.y+uy*11,25,18,19*F,{k:8}));fim(24+(fase>0?20:0),40);}},
     cria:{quando:(d,ve,f)=>f>0&&L.m.filter(z=>z.time===1&&z.hp>0&&!z.chefe).length<2,f:({b,depois,fim})=>{depois(18,()=>{for(let k=0;k<1+S.P;k++){const [x,y]=lugar(L,b.r,m.x,m.y,16,30);S.nasce('lodo',x,y,-1,0,0);}});fim(26,20);}}}};}},
};
// ---------- sol e lua: dois corpos e uma vida só. só quem está aceso sente ----------
function solELua(S,no,F,s){const L=S.L,c={t:0,vez:0};const um=(k,modelo,el,x)=>{const m=no({tipo:'mago',modelo,els:[el],hp:Math.round(620*3.1*S.kvc),forca:F*.44,x});m.r=8;return m;},A=um(0,'sol',0,L.W/2-26),B=um(1,'lua',1,L.W/2+26),par=[A,B];
  const troca=()=>{c.vez^=1;c.t=0;const m=par[c.vez];L.ev('eclipse',{x:m.x,y:m.y,k:c.vez});for(const q of par)onda(L,q,{r:8,v:2,max:80,t:q===m?10:1e9,d:9*F,el:S.elm(q.el)});L.avisos=L.avisos.filter(a=>a.t<1e8);};
  const junto=()=>A.hp<A.max*.33;
  A.ia=cabeca(S,A,{s,F,pausa:40,longe:52,perto:30,sempre(L){const v=Math.min(A.hp,B.hp);A.hp=B.hp=v;if(v<=0)return;c.t++;if(!junto()&&c.t>(A.bc&&A.bc.fase?230:280))troca();for(const [k,q] of par.entries()){const on=junto()||k===c.vez;q.salvo=on?0:1;q.breu=on?0:1;}A.bc.trava=!junto()&&c.vez!==0?1:0;L.deco.push({t:'laco',x:A.x,y:A.y,X:B.x,Y:B.y});},
   golpes:{chuva:{f:({L,o,fase,b,depois,fim})=>{const n=4+fase*2;for(let k=0;k<n;k++)depois(1+k*8,()=>circ(L,A,k&1?o.x+(b.r()-.5)*54:o.x+o.vx*12,k&1?o.y+(b.r()-.5)*46:o.y+o.vy*12,14,24,14*F,{ceu:1,el:S.elm(0)}));fim(26+n*8,26);}},
    leque:{quando:(d,ve)=>ve,f:({L,o,fase,depois,fim})=>{for(let z=0;z<2;z++)depois(10+z*15,()=>leque(L,A,o,4+fase,4,S.elm(0)));fim(32,24);}},
    raios:{f:({L,fase,b,depois,fim})=>{const g=(b.r()*8)|0;for(let k=0;k<8;k++)linha(L,A,A.x,A.y,g+k*8,5,26,15*F,{el:S.elm(0)});if(fase>0)depois(20,()=>{for(let k=0;k<8;k++)linha(L,A,A.x,A.y,g+4+k*8,5,24,15*F,{el:S.elm(0)});});fim(fase>0?46:30,30);}}}});
  B.ia=cabeca(S,B,{s:s^77,F,pausa:40,longe:44,perto:26,sempre(){B.bc.trava=!junto()&&c.vez!==1?1:0;},
   golpes:{mare:{f:({L,fase,b,depois,fim})=>{let g=(b.r()*64)|0;for(let z=0;z<2+fase;z++)depois(8+z*22,()=>{B.lanc=9;onda(L,B,{r:9,v:1.8,max:110,d:12*F,el:S.elm(1),gap:g,larg:8});g=(g+24)&63;});fim(14+(1+fase)*22,28);}},
    fria:{f:({L,o,fase,depois,fim})=>{for(let z=0;z<3+fase;z++)depois(1+z*13,()=>circ(L,B,o.x+o.vx*10,o.y+o.vy*10,16,22,13*F,{el:S.elm(1),k:3}));fim(24+(2+fase)*13,28);}},
    lanca:{quando:(d,ve)=>ve,f:({L,o,fase,depois,fim})=>{for(let z=0;z<3+fase;z++)depois(8+z*8,()=>leque(L,B,o,1+(z&1),5,S.elm(1),.95));fim(14+(2+fase)*8,24);}}}});
  S.nome='Sol e Lua';return A;}
// põe o chefe na sala. no: a função que cria o corpo (infinito.js). F: a força dele
function chega(S,c,no,F){const s=(S.r()*1e9)|0;if(c.t==='sollua')return solELua(S,no,F,s);const K=TIPO[c.t],e=S.elm(K.el),m=no({tipo:'mago',modelo:K.modelo,els:[e],hp:Math.round(620*K.hp*S.kvc),forca:F*.44});m.r=9;const op=K.monta(S,m,F);m.vel=op.vel||1.05;m.ia=cabeca(S,m,{...op,s,F});S.nome=K.nome;return m;}
const NOVOS=[...Object.keys(TIPO),'sollua'],api={chega,NOVOS,TIPO,leque,circ,onda,linha,coisa,lugar,cabeca,vivos};if(typeof module!=='undefined')module.exports=api;raiz.Chefes=api;
})(typeof globalThis!=='undefined'?globalThis:this);
