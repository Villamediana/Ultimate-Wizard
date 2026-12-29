// FUSÕES — um símbolo desenhado por cima de outro. São 120 pares, cada um com nome e efeito próprios. As formas 2 e 3 moram em evolui.js.
// Símbolos: 0 Chama 1 Jorro 2 Sopro 3 Pedra | 4 Roda 5 Redemoinho 6 Vendaval 7 Tremor | 8 Meteoro 9 Cura 10 Raio 11 Casca
(function(raiz){
'use strict';
const N=raiz.Nucleo,{q2,DX,DY,RAJ}=N,F=0,A=1,V=2,T=3,D={},/* os símbolos do Cooperativo passam de 16 e ganham uma faixa só deles */chave=(a,b)=>{if(a>b){const t=a;a=b;b=t;}return b<16?a*16+b:1024+a*32+b;},parDe=k=>k<1024?[k>>4,k&15]:[(k-1024)>>5,(k-1024)&31];
// si: protege ou cura quem lança e não depende de mira, então sai assim que o desenho fecha
const def=(a,b,n,x,f)=>{const c=f?String(f).split('=>').slice(1).join('=>'):'';D[chave(a,b)]={a,b,n,x,f,si:!!f&&[a,b].some(q=>q===9||q>=11&&q<15)&&!/\bd[xy]\b|\bo\b|m\.mira/.test(c)};};
// o que cada mistura recebe: L luta, m quem lança, i índice, dx dy direção, k força pelo nível, o alvo {x,y}, r sorteio
const anel=(n,f)=>{for(let q=0;q<n;q++)f((q*64/n|0)&63,q);};
const tiro=(L,m,a,o)=>{const v=(o.v||RAJ[Math.min(3,o.el)].v);L.proj.push({x:o.x??m.x+DX[a]*8,y:o.y??m.y+DY[a]*7,vx:DX[a]*v,vy:DY[a]*v,b:-1,de:m,vida:o.l||30,l0:o.l||30,t:1,dano:1,nv:3,k:0,ja:[],...o,v:undefined});};
const giro=(L,m,o)=>L.vort.push({vx:0,vy:0,de:m,vida:90,s:1,r:1,d:1,p:1,nv:3,...o});
const cai=(L,m,x,y,o={})=>L.quedas.push({x:Math.max(8,Math.min(L.W-9,x)),y:Math.max(14,Math.min(L.H-9,y)),t:o.t||26,t0:26,de:m,r:1,d:1,...o});
const poca=(L,m,o)=>L.zonas.push({r:16,t:200,d:3,de:m,...o});
const onda=(L,m,o)=>L.avisa({tipo:'onda',x:m.x,y:m.y,r:8,v:2.2,max:70,t:1,d:14,k:5,de:m,...o});
const depois=(L,t,f)=>L.agenda.push({t,f});
const perto=(L,m,q,n=99)=>L.m.filter(o=>o.time!==m.time&&L.vivo(o)&&!o.calmo&&!o.disfarce&&q2(o.x-m.x)+q2(o.y-m.y)<q*q).sort((a,b)=>q2(a.x-m.x)+q2(a.y-m.y)-q2(b.x-m.x)-q2(b.y-m.y)).slice(0,n);
// força cresce junto com as duas magias; cura cresce mais devagar
const sua=k=>1+(k-1)*.35;
const cura=(L,m,v)=>{if(L.equipe&&m.eu_)N.reparte.cura(L,m,v);m.hp=Math.min(m.max,m.hp+m.max*v*(L.her(m)?1:.3));L.ev('cura',{i:L.m.indexOf(m),x:m.x,y:m.y,nv:3});};
const casca=(L,m,h,o={})=>{if(L.equipe&&m.eu_)N.reparte.casca(L,m,h,o.t||420,o.el??-1);m.casca=h;m.cmk=0;m.cascat=o.t||420;m.cesp=o.esp||0;m.cfim=o.fim||0;m.cel=o.el??-1;L.ev('veste',{i:L.m.indexOf(m),x:m.x,y:m.y,nv:3});};
const pinta=(L,q,x,y,rx,v)=>{const f=L.f,W=L.W;for(let j=-rx*.7|0;j<=rx*.7;j++)for(let h=-rx|0;h<=rx;h++){const X=(x+h)|0,Y=(y+j)|0;if(X<2||Y<2||X>=W-2||Y>=L.H-2||h*h/(rx*rx)+j*j/(rx*rx*.49)>1)continue;const c=Y*W+X;if(!f.sol[c]&&!(L.agua&&L.agua[c]&&q!==f.gelo))q[c]=Math.max(q[c],v);}f.acorda(x,y,rx);};
const area=(L,m,x,y,r,f)=>{for(const o of L.m)if(o.time!==m.time&&L.vivo(o)&&!o.calmo){const X=o.x-x,Y=(o.y-y)*1.15,d=Math.sqrt(X*X+Y*Y)+.1;if(d<r)f(o,X/d,Y/d,d);}};
// cipó: sai do chão, enrola e não solta. chefe só fica com o pé preso, e por menos tempo
const enrola=(L,m,e,t,d,fim=0)=>{e.cipo=Math.max(e.cipo||0,e.chefe?t*.35|0:t);e.cipd=d*L.pot(m);e.cipf=fim?m:null;e.cipe=fim;e.arma=0;e.bote=0;e.vx=e.vy=0;L.ev('cipo',{i:L.m.indexOf(e),x0:m.x,y0:m.y,x:e.x,y:e.y});};
// ---------- lançar + lançar: a bola dupla reage no impacto
for(const [a,b,n,x] of [[0,1,'Vapor','Nuvem quente que escalda e cega'],[0,2,'Fornalha','Explode e espalha fogo'],[0,3,'Lava','Derrete o chão embaixo de quem acertar'],[1,2,'Gelo','Congela por inteiro. O golpe seguinte quebra'],[1,3,'Lama','Prende os pés no lugar'],[2,3,'Areia','Cega por muito tempo']])def(a,b,n,x,null);
// ---------- lançar + girar
def(0,4,'Fênix','Um pássaro de fogo que vai, volta e queima tudo',(L,m,i,dx,dy,k)=>tiro(L,m,m.mira,{el:F,t:2.6,dano:2.8*k,fura:9,volta:1,chao:1,ave:1,l:34,v:3.4,nv:5}));
def(1,4,'Caldeira','Uma fila de esguichos ferventes',(L,m,i,dx,dy,k)=>{for(let q=0;q<5;q++)depois(L,1+q*6,()=>{const x=m.x+dx*(18+q*15),y=m.y+dy*(17+q*14);if(!L.linha(m.x,m.y,x,y))return;L.ev('geiser',{x,y,r:.8});L.f.sopra(x,y,8,0,0,4,1.3,.2);area(L,m,x,y,18,(o,X,Y)=>{L.acerta(o,24*k,A,{de:m,marca:0,kx:X*2,ky:Y*2});if(o.reac<=0)L.reage(o,0,m);});});});
def(2,4,'Tornado de fogo','Persegue e incendeia',(L,m,i,dx,dy,k)=>{giro(L,m,{x:m.x+dx*16,y:m.y+dy*15,vx:dx,vy:dy,el:V,segue:1,r:1.2,d:1.2*k,vida:110,fogo:1,nv:4});});
def(3,4,'Forja','Rochas em brasa giram em volta de você e depois voam',(L,m,i,dx,dy,k)=>L.orbita(m,{n:6,el:T,r:17,t:110,d:13*k,brasa:1,solta:1}));
def(0,5,'Fonte termal','A água ferve onde o inimigo está',(L,m,i,dx,dy,k,o)=>{giro(L,m,{x:o.x,y:o.y,el:A,r:1.1,d:1.4*k,p:1.6,fim:1,vida:100});for(let q=0;q<4;q++)depois(L,14+q*20,()=>{L.f.sopra(o.x,o.y,10,0,-.2,4,1,.2);area(L,m,o.x,o.y,18,e=>{L.acerta(e,7*k,F,{de:m,marca:0});e.cego=Math.max(e.cego,30);});});});
def(1,5,'Ralo do mundo','Um redemoinho enorme que não deixa ninguém fugir',(L,m,i,dx,dy,k,o)=>giro(L,m,{x:o.x,y:o.y,el:A,r:2.1,d:1.5*k,p:3,fim:1,vida:150,nv:5}));
def(2,5,'Nevasca','Gira gelo e congela o chão',(L,m,i,dx,dy,k,o)=>{giro(L,m,{x:o.x,y:o.y,el:V,r:1.5,d:1.1*k,vida:100,neve:1,nv:4});depois(L,20,()=>area(L,m,o.x,o.y,30,e=>{if(e.reac<=0)L.reage(e,3,m);}));pinta(L,L.f.gelo,o.x,o.y,20,.95);});
def(3,5,'Areia movediça','O chão engole os pés de quem estiver em cima',(L,m,i,dx,dy,k,o)=>{pinta(L,L.f.lama,o.x,o.y,24,1);giro(L,m,{x:o.x,y:o.y,el:A,r:1.4,d:1.1*k,p:2.4,vida:110});area(L,m,o.x,o.y,34,e=>{e.preso=Math.max(e.preso,e.chefe?30:95);});});
def(0,6,'Enxame de brasas','Oito faíscas que caçam sozinhas',(L,m,i,dx,dy,k)=>{for(let q=0;q<8;q++)depois(L,1+q*3,()=>tiro(L,m,(m.mira+(q%2?1:-1)*(4+q)+64)&63,{el:F,t:.8,dano:.75*k,segue:1,l:60,v:2.6,nv:2}));});
def(1,6,'Nuvem de chuva','Uma nuvem segue o inimigo e chove raio',(L,m,i,dx,dy,k,o)=>{const nu={x:o.x,y:o.y,r:20,el:A,t:170,d:2*k,nuvem:1};poca(L,m,nu);for(let q=0;q<5;q++)depois(L,24+q*28,()=>{const e=perto(L,m,140,1)[0];if(e){nu.x+=(e.x-nu.x)*.7;nu.y+=(e.y-nu.y)*.7;}area(L,m,nu.x,nu.y,22,e=>{e.molhado=1;L.acerta(e,8*k,V,{de:m,marca:0,raio:1});L.ev('raio',{i,p:[[e.x,e.y-26],[e.x,e.y]],x:e.x,y:e.y,nv:2,leve:1});});});});
def(2,6,'Olho do furacão','Empurra tudo para longe de você',(L,m,i,dx,dy,k)=>{for(let q=0;q<3;q++)depois(L,1+q*9,()=>onda(L,m,{el:V,d:13*k,k:9,v:3,max:60+q*14}));L.proj=L.proj.filter(p=>p.de.time===m.time);});
def(3,6,'Tempestade de areia','Uma parede de poeira que cega a sala',(L,m,i,dx,dy,k)=>{giro(L,m,{x:m.x+dx*22,y:m.y+dy*20,vx:dx*.8,vy:dy*.8,el:V,r:1.9,d:.9*k,vida:120,areia:1,segue:1});area(L,m,m.x,m.y,110,e=>{e.cego=Math.max(e.cego,e.chefe?40:110);});});
def(0,7,'Vulcão','O chão abre e cospe lava em volta',(L,m,i,dx,dy,k,o)=>{pinta(L,L.f.lava,o.x,o.y,10,1);L.f.trinca(o.x,o.y,18,1);L.ev('tremor',{x:o.x,y:o.y,i,r:1.3});area(L,m,o.x,o.y,20,(e,X,Y)=>L.acerta(e,20*k,F,{de:m,kx:X*4,ky:Y*4}));for(let q=0;q<7;q++)cai(L,m,o.x+DX[q*9]*(16+q%3*8),o.y+DY[q*9]*(14+q%3*7),{t:18+q*6,r:.6,d:.45*k});});
def(1,7,'Lamaçal','Um brejo largo onde ninguém corre',(L,m,i,dx,dy,k,o)=>{pinta(L,L.f.lama,o.x,o.y,32,1);poca(L,m,{x:o.x,y:o.y,r:30,el:T,t:260,d:2.6*k,brejo:1});area(L,m,o.x,o.y,32,e=>{e.lento=160;e.preso=Math.max(e.preso,30);});});
def(2,7,'Salto do trovão','Você salta e o chão racha onde cair',(L,m,i,dx,dy,k)=>{let l=Math.max(0,L.raio_(m.x,m.y,dx,dy,56)-7);while(l>0&&!L.livre(m.x+dx*l,m.y+dy*l,m))l-=2;l=Math.max(0,l);m.salto={x:m.x+dx*l,y:m.y+dy*l,x0:m.x,y0:m.y,t:14,t0:14};depois(L,15,()=>{L.ev('tremor',{x:m.x,y:m.y,i,r:1.5});L.f.trinca(m.x,m.y,16,1);onda(L,m,{el:T,d:18*k,k:7,max:46});area(L,m,m.x,m.y,24,(e,X,Y)=>{L.acerta(e,20*k,T,{de:m,kx:X*6,ky:Y*6});if(!e.chefe)e.tonto=Math.max(e.tonto,36);});});});
def(3,7,'Cordilheira','Uma fileira de pedras rasga o chão até a parede',(L,m,i,dx,dy,k)=>{const ja=[];for(let q=0;q<8;q++)depois(L,1+q*4,()=>{const x=m.x+dx*(16+q*12),y=m.y+dy*(15+q*11);if(!L.linha(m.x+dx*8,m.y+dy*8,x,y)&&q>1)return;L.f.trinca(x,y,8,1);L.f.sopra(x,y,7,0,0,T,.8,.1);area(L,m,x,y,18,(e,X,Y)=>{if(!ja.includes(e)){ja.push(e);L.acerta(e,46*k,T,{de:m,kx:-dy*4,ky:dx*4});}});L.pedra(x-dy*7,y+dx*7,m,2);L.pedra(x+dy*7,y-dx*7,m,2);L.ev('tremor',{x,y,i,r:.5});});});
// ---------- lançar + especial
def(0,8,'Estrela cadente','Uma só, enorme',(L,m,i,dx,dy,k,o)=>{cai(L,m,o.x,o.y,{t:44,r:2.1,d:2*k,azul:1});L.ev('chama_meteoro',{i,x:o.x,y:o.y});});
def(1,8,'Chuva fervente','Gotas que escaldam',(L,m,i,dx,dy,k,o)=>{for(let q=0;q<6;q++){const x=o.x+(L.rnd()-.5)*(q?48:0),y=o.y+(L.rnd()-.5)*(q?40:0);depois(L,10+q*7,()=>{L.ev('geiser',{x,y,r:.7});L.f.sopra(x,y,9,0,0,4,1,.2);area(L,m,x,y,15,e=>{L.acerta(e,10*k,A,{de:m,marca:0});if(e.reac<=0)L.reage(e,0,m);});});}});
def(2,8,'Cometa','Cai de lado e arrasta quem estiver perto',(L,m,i,dx,dy,k,o)=>{cai(L,m,o.x,o.y,{t:24,r:1.3,d:.95*k,cometa:1});depois(L,25,()=>{L.f.empurra(o.x,o.y,40,9);area(L,m,o.x,o.y,46,(e,X,Y)=>{L.acerta(e,7*k,V,{de:m,marca:0,kx:X*10,ky:Y*10});});});});
def(3,8,'Asteroide','Deixa um círculo de rochas de pé',(L,m,i,dx,dy,k,o)=>{cai(L,m,o.x,o.y,{t:28,r:1.4,d:1*k});depois(L,30,()=>anel(10,a=>L.pedra(o.x+DX[a]*20,o.y+DY[a]*17,m,3)));});
def(0,9,'Chama da vida','Fogo em volta de você: queima os outros e te cura',(L,m,i,dx,dy,k)=>L.aura(m,{el:F,r:20,t:200,d:3.4*k,cura:.10}));
def(1,9,'Chuva mansa','Um lugar inteiro que cura',(L,m,i,dx,dy,k)=>poca(L,m,{x:m.x,y:m.y,r:27,el:A,t:320,cura:.13*sua(k),chuva:1}));
def(2,9,'Brisa','Cura e deixa os pés leves',(L,m,i,dx,dy,k)=>{cura(L,m,.18*sua(k));m.veloz=300;m.lento=m.preso=0;});
def(3,9,'Raízes','Cipós enrolam e apertam os inimigos, e você se cura',(L,m,i,dx,dy,k)=>{cura(L,m,.18*sua(k));perto(L,m,66,4).forEach((e,q)=>depois(L,1+q*4,()=>{if(L.vivo(e))enrola(L,m,e,84,2.6*k);}));L.ev('raizes',{x:m.x,y:m.y,r:50});});
def(0,10,'Raio de sol','Uma linha de luz que atravessa todos',(L,m,i,dx,dy,k)=>L.feixe(m,dx,dy,{l:130,w:6,el:F,d:30*k,t:16}));
def(1,10,'Corrente viva','Um jato de água que caça e dá choque em quem encostar',(L,m,i,dx,dy,k)=>tiro(L,m,m.mira,{el:A,t:1.8,dano:1.1*k,fura:9,segue:1,choque:1,l:70,v:3,nv:5}));
def(2,10,'Relâmpago','Você vira raio e aparece do outro lado',(L,m,i,dx,dy,k)=>{const l=L.raio_(m.x,m.y,dx,dy,74)-6,x0=m.x,y0=m.y;for(const e of L.m)if(e.time!==m.time&&L.vivo(e)&&!e.calmo){const X=e.x-x0,Y=e.y-y0,a=X*dx+Y*dy;if(a>0&&a<l+8&&Math.abs(X*dy-Y*dx)<12){L.acerta(e,44*k,V,{de:m,marca:0,raio:1});if(!e.chefe)e.tonto=Math.max(e.tonto,30);}}let q=Math.max(0,l);while(q>0&&!L.livre(x0+dx*q,y0+dy*q,m))q-=2;q=Math.max(0,q);m.x=x0+dx*q;m.y=y0+dy*q;m.sx=m.x;m.sy=m.y;m.esq=4;m.edur=4;m.eel=V;m.ex=dx;m.ey=dy;L.ev('raio',{i,p:[[x0,y0],[m.x,m.y]],x:m.x,y:m.y,nv:4});});
def(3,10,'Para-raios','Uma pedra que chama raios para perto dela',(L,m,i,dx,dy,k,o)=>{let x=m.x,y=m.y;for(const g of [.75,.62,.5,.38,.9]){x=m.x+(o.x-m.x)*g;y=m.y+(o.y-m.y)*g;const n=L.blocos.length;L.pedra(x,y,m,6);if(L.blocos.length>n||L.blocos.some(b=>q2(b.x-x)+q2(b.y-y)<4))break;}L.ev('raio',{i,p:[[x,y-60],[x,y]],x,y,nv:3});for(let q=0;q<7;q++)depois(L,14+q*22,()=>{const l=L.m.filter(e=>e.time!==m.time&&L.vivo(e)&&!e.calmo&&q2(e.x-x)+q2(e.y-y)<3000),e=l[(L.rnd()*l.length)|0];L.ev('raio',{i,p:e?[[x,y-14],[e.x,e.y]]:[[x,y-60],[x,y]],x:e?e.x:x,y:e?e.y:y,nv:2});if(e)L.acerta(e,22*k,V,{de:m,marca:0,raio:1});});});
def(0,11,'Armadura de brasa','Quem encostar pega fogo',(L,m,i,dx,dy,k)=>{casca(L,m,4,{esp:1,el:F});L.aura(m,{el:F,r:13,t:420,d:1.8*k});});
def(1,11,'Armadura de gelo','Quem bater congela',(L,m)=>casca(L,m,4,{esp:1,el:A}));
def(2,11,'Lâminas em órbita','Cortes de vento giram com você',(L,m,i,dx,dy,k)=>L.orbita(m,{n:4,el:V,r:20,t:330,d:7*k}));
def(3,11,'Colosso','Você vira rocha: aguenta oito golpes e pisa pesado',(L,m,i,dx,dy,k)=>{casca(L,m,8,{fim:1,t:480});m.colosso=480;m.cok=k;});
// ---------- girar + girar
def(4,5,'Caldeirão','Fogo e água girando juntos: vapor por toda parte',(L,m,i,dx,dy,k,o)=>{giro(L,m,{x:o.x-8,y:o.y,el:F,r:1.3,d:1.2*k,vida:120});giro(L,m,{x:o.x+8,y:o.y,el:A,s:-1,r:1.3,d:1.2*k,p:1.6,vida:120});});
def(4,6,'Inferno','O maior incêndio que existe',(L,m,i,dx,dy,k)=>{giro(L,m,{x:m.x+dx*24,y:m.y+dy*22,vx:dx*.7,vy:dy*.7,el:F,r:2.2,d:1.7*k,vida:140,chao:1,nv:5});});
def(4,7,'Erupção','Lava sobe em círculo em volta de você',(L,m,i,dx,dy,k)=>{for(let q=0;q<3;q++)depois(L,1+q*11,()=>{const R=20+q*16;anel(10+q*4,a=>{const x=m.x+DX[a]*R,y=m.y+DY[a]*R*.85;if(L.linha(m.x,m.y,x,y)){pinta(L,L.f.lava,x,y,5,.95);L.f.sopra(x,y,5,0,-.4,F,1.2,.2);}});area(L,m,m.x,m.y,R+8,(e,X,Y,d)=>{if(d>R-10)L.acerta(e,34*k,F,{de:m,kx:X*3,ky:Y*3});});L.ev('tremor',{x:m.x,y:m.y,i,r:R/22});});});
def(5,6,'Era do gelo','Tudo o que respira congela',(L,m,i,dx,dy,k)=>{onda(L,m,{el:V,d:30*k,k:0,v:3.4,max:130});area(L,m,m.x,m.y,120,(e,X,Y,d)=>depois(L,1+d/3.4|0,()=>{if(!L.vivo(e))return;e.reac=0;L.reage(e,3,m);e.gelo=Math.round(e.chefe?46:110);}));for(let q=0;q<5;q++)depois(L,q*7+1,()=>anel(12,a=>pinta(L,L.f.gelo,m.x+DX[a]*(14+q*20),m.y+DY[a]*(12+q*17),9,.95)));});
def(5,7,'Pântano','Puxa para dentro do brejo e sufoca',(L,m,i,dx,dy,k,o)=>{pinta(L,L.f.lama,o.x,o.y,28,1);giro(L,m,{x:o.x,y:o.y,el:A,r:1.7,d:.7*k,p:2.6,vida:170});poca(L,m,{x:o.x,y:o.y,r:27,el:T,t:240,d:4*k,brejo:1});});
def(6,7,'Avalanche','Cinco rochedos rolam lado a lado',(L,m,i,dx,dy,k)=>{for(let q=-2;q<=2;q++)depois(L,3+Math.abs(q)*3,()=>tiro(L,m,m.mira,{x:m.x+dx*10-dy*q*13,y:m.y+dy*9+dx*q*12,el:T,t:1.7,dano:.9*k,fura:4,l:44,v:2.6,nv:4}));});
// ---------- girar + especial
def(4,8,'Chuva de fogo','Nove pedras em chamas pela sala inteira',(L,m,i,dx,dy,k,o)=>{const e=perto(L,m,150);for(let q=0;q<9;q++){const a=e.length?e[q%e.length]:o;cai(L,m,a.x+(L.rnd()-.5)*40,a.y+(L.rnd()-.5)*34,{t:22+q*6,r:.85,d:.7*k});}});
def(5,8,'Gêiser gigante','A água explode debaixo deles e cai fervendo',(L,m,i,dx,dy,k,o)=>{depois(L,16,()=>{L.ev('geiser',{x:o.x,y:o.y,r:2});L.f.sopra(o.x,o.y,15,0,0,A,1.4,.2);L.f.sopra(o.x,o.y,15,0,0,4,1.4,.2);area(L,m,o.x,o.y,34,(e,X,Y)=>{L.acerta(e,64*k,A,{de:m,marca:0,kx:X*8,ky:Y*8});e.cego=Math.max(e.cego,60);if(!e.chefe)e.tonto=Math.max(e.tonto,26);});});L.avisa({tipo:'circulo',so:1,x:o.x,y:o.y,r:34,t:16,el:A,de:m});});
def(6,8,'Tempestade de cinzas','O ar vira brasa e ninguém enxerga',(L,m,i,dx,dy,k)=>{L.ev('cinzas',{i,x:m.x,y:m.y});for(let q=0;q<6;q++)depois(L,1+q*26,()=>{for(let z=0;z<8;z++){const a=(L.rnd()*64)|0,l=20+L.rnd()*60;L.f.sopra(m.x+DX[a]*l,m.y+DY[a]*l,9,DX[(a+16)&63]*3,DY[(a+16)&63]*3,5,.8,.4);}area(L,m,m.x,m.y,110,e=>{e.cego=Math.max(e.cego,34);e.queima=60;L.acerta(e,8*k,F,{de:m,jato:1,marca:0});});});});
def(7,8,'Fim do mundo','O chão racha e o céu cai na mesma linha',(L,m,i,dx,dy,k)=>{for(let q=0;q<5;q++){const x=m.x+dx*(24+q*20),y=m.y+dy*(22+q*18);cai(L,m,x,y,{t:16+q*8,r:1.25,d:.78*k});depois(L,8+q*8,()=>{L.f.trinca(x,y,14,1);L.ev('tremor',{x,y,i,r:1});});}});
def(4,9,'Fogueira','Um fogo que cura os seus e queima os outros',(L,m,i,dx,dy,k)=>poca(L,m,{x:m.x+dx*12,y:m.y+dy*11,r:24,el:F,t:360,d:3*k,cura:.10*sua(k),fogueira:1}));
def(5,9,'Poço dos desejos','Quanto mais inimigos dentro, mais cura',(L,m,i,dx,dy,k,o)=>{giro(L,m,{x:o.x,y:o.y,el:A,r:1.5,d:1*k,p:2,vida:130});for(let q=0;q<6;q++)depois(L,12+q*20,()=>{let n=0;area(L,m,o.x,o.y,30,e=>{n++;L.ev('fio',{x:e.x,y:e.y,X:m.x,Y:m.y,el:A});});if(n)m.hp=Math.min(m.max,m.hp+m.max*.022*n*sua(k));});});
def(6,9,'Ventos da vida','Limpa, cura e afasta',(L,m,i,dx,dy,k)=>{cura(L,m,.22*sua(k));m.queima=m.molhado=m.preso=m.lento=m.cego=m.poeira=0;onda(L,m,{el:V,d:8*k,k:9,v:3,max:66});});
def(7,9,'Jardim de pedra','Muro com quatro entradas: dentro, todos se curam',(L,m,i,dx,dy,k)=>{anel(16,(a,q)=>{if(q%4)L.pedra(m.x+DX[a]*31,m.y+DY[a]*26,m,3.5);});cura(L,m,.08*sua(k));poca(L,m,{x:m.x,y:m.y,r:30,el:A,t:300,cura:.12*sua(k),jardim:1});});
def(4,10,'Roda de raios','Roda de fogo com raios nos eixos',(L,m,i,dx,dy,k)=>giro(L,m,{x:m.x+dx*18,y:m.y+dy*17,vx:dx*1.1,vy:dy*1.1,el:F,r:1.35,d:1.3*k,vida:100,choque:1,nv:5}));
def(5,10,'Tormenta','Água que gira eletrificada',(L,m,i,dx,dy,k,o)=>{giro(L,m,{x:o.x,y:o.y,el:A,r:1.6,d:1.2*k,p:2,vida:130,choque:1,nv:5});area(L,m,o.x,o.y,40,e=>{e.molhado=1;});});
def(6,10,'Supercélula','Um tornado que não para de soltar raio',(L,m,i,dx,dy,k)=>{giro(L,m,{x:m.x+dx*18,y:m.y+dy*17,vx:dx,vy:dy,el:V,r:1.7,d:1.3*k,vida:150,segue:1,choque:1,nv:5});for(let q=0;q<5;q++)depois(L,20+q*24,()=>{const e=perto(L,m,130,4)[q%4];if(e){L.ev('raio',{i,p:[[e.x+6,e.y-60],[e.x,e.y]],x:e.x,y:e.y,nv:3});L.acerta(e,12*k,V,{de:m,marca:0,raio:1});}});});
def(7,10,'Campo magnético','Pedras flutuam em volta e dão choque',(L,m,i,dx,dy,k)=>L.orbita(m,{n:5,el:T,r:19,t:320,d:8*k,choque:1}));
def(4,11,'Pequeno sol','Você brilha tanto que ninguém chega perto',(L,m,i,dx,dy,k)=>{L.aura(m,{el:F,r:31,t:230,d:5*k,sol:1});});
def(5,11,'Bolha','Nada te acerta. Quando estoura, empurra tudo',(L,m,i,dx,dy,k)=>{m.bolha=110;depois(L,110,()=>{if(!L.vivo(m))return;L.ev('geiser',{x:m.x,y:m.y,r:1.4});onda(L,m,{el:A,d:18*k,k:9,v:3,max:56});});});
def(6,11,'Manto do vento','O que atirarem em você volta para quem atirou',(L,m)=>{m.espelho=300;L.ev('veste',{i:L.m.indexOf(m),x:m.x,y:m.y,nv:2});});
def(7,11,'Fortaleza','Paredes grossas dos quatro lados',(L,m,i,dx,dy,k)=>{for(let q=-2;q<=2;q++)for(const [x,y] of [[q*7,-17],[q*7,17],[-19,q*6],[19,q*6]])L.pedra(m.x+x,m.y+y,m,6);casca(L,m,2);});
// ---------- especial + especial
def(8,9,'Renascer','Você explode e volta inteiro',(L,m,i,dx,dy,k)=>{L.explode(m.x,m.y,m);onda(L,m,{el:F,d:24*k,k:8,v:3,max:56});cura(L,m,.42*sua(k));m.queima=0;});
def(8,10,'Ira do céu','Pedra e raio em todos ao mesmo tempo',(L,m,i,dx,dy,k)=>{perto(L,m,150,7).forEach((e,q)=>{cai(L,m,e.x,e.y,{t:20+q*4,r:.8,d:.62*k});depois(L,10+q*4,()=>{if(!L.vivo(e))return;L.ev('raio',{i,p:[[e.x+8,e.y-70],[e.x,e.y]],x:e.x,y:e.y,nv:4});L.acerta(e,13*k,V,{de:m,marca:0,raio:1});});});});
def(8,11,'Titã','Casca que explode a cada golpe que leva',(L,m)=>{casca(L,m,5,{esp:1,fim:1,el:F});m.tita=420;});
def(9,10,'Fio da vida','O raio traz de volta para você a vida que tira',(L,m,i,dx,dy,k)=>{perto(L,m,100,4).forEach((e,q)=>{if(!L.ve(m,e))return;for(let z=0;z<4;z++)depois(L,1+z*10+q*2,()=>{if(!L.vivo(e)||!L.vivo(m))return;L.acerta(e,6*k,V,{de:m,marca:0,raio:1});m.hp=Math.min(m.max,m.hp+m.max*.018*sua(k));L.ev('fio',{x:e.x,y:e.y,X:m.x,Y:m.y,el:0});});});});
def(9,11,'Santuário','Uma cúpula onde nenhum disparo entra',(L,m,i,dx,dy,k)=>poca(L,m,{x:m.x,y:m.y,r:30,el:A,t:330,cura:.09*sua(k),cupula:1}));
def(10,11,'Coração de pedra','Um golem acorda para lutar do seu lado',(L,m,i,dx,dy,k,o)=>L.ev('aliado',{i,x:m.x+dx*20,y:m.y+dy*18,k}));
// ---------- escudo de fogo com tudo
// escudo que ataca sozinho não tem relógio: na mão do jogador, dura enquanto houver mana
const esc=(L,m,el,o)=>{if(L.equipe&&m.eu_)N.reparte.escudo(L,m,el,o.b??-1);L.escuda(m,el,{t:330,n:4,nv:3,...o,...(L.her(m)&&(o.rev!=null||o.pulso||o.raio)?{ativo:1,t:9e8,n:99}:{})});},chao=(L,m,q,R,v)=>{for(let a=0;a<64;a+=4){const x=m.x+DX[a]*R,y=m.y+DY[a]*R*.82;if(L.linha(m.x,m.y,x,y))pinta(L,q,x,y,4,v);}},mano=(L,m,t)=>{for(const e of L.m)if(e.time!==m.time&&L.vivo(e))e.cego=Math.max(e.cego,e.chefe?t*.4:t);};
def(0,12,'Dente por dente','Cada golpe segurado devolve uma chama',(L,m,i,dx,dy,k)=>esc(L,m,F,{rev:0,k,n:5}));
def(1,12,'Sauna','Segura fogo e água. O vapor cega quem chega perto',(L,m,i,dx,dy,k)=>{esc(L,m,F,{b:A,k});for(let q=0;q<6;q++)depois(L,1+q*40,()=>{if(!m.esc)return;L.f.sopra(m.x,m.y,13,0,0,4,.8,.2);area(L,m,m.x,m.y,26,e=>{e.cego=Math.max(e.cego,40);});});});
def(2,12,'Fole','O vento atiça o escudo e joga labaredas para fora',(L,m,i,dx,dy,k)=>esc(L,m,F,{b:V,k,pulso:55,pe:F,pr:44}));
def(3,12,'Rocha quente','Segura qualquer coisa, mas só três vezes',(L,m,i,dx,dy,k)=>esc(L,m,F,{b:T,n:3,k,nova:1}));
def(4,12,'Coroa solar','Três sóis giram com o escudo e depois saem voando',(L,m,i,dx,dy,k)=>{esc(L,m,F,{k});L.orbita(m,{n:3,el:F,r:23,t:260,d:11*k,solta:1});});
def(5,12,'Águas termais','Segura fogo e vai curando enquanto dura',(L,m,i,dx,dy,k)=>esc(L,m,F,{b:A,cura:.075*sua(k),n:3}));
def(6,12,'Farol','Um facho de fogo gira com você e cega',(L,m,i,dx,dy,k)=>{esc(L,m,F,{k,n:4});for(let q=0;q<52;q++)depois(L,1+q*5,()=>{if(!L.vivo(m))return;const a=(q*3)&63;L.feixe(m,DX[a],DY[a],{l:84,w:5,el:F,d:q%2?9*k:0,t:6});if(q%2)for(const e of perto(L,m,84)){const X=e.x-m.x,Y=e.y-m.y;if(X*DX[a]+Y*DY[a]>0&&Math.abs(X*DY[a]-Y*DX[a])<11)e.cego=Math.max(e.cego,e.chefe?20:70);}});});
def(7,12,'Muralha de chamas','Um anel de lava no chão em volta de você',(L,m,i,dx,dy,k)=>{esc(L,m,F,{k,n:3});chao(L,m,L.f.lava,26,1);chao(L,m,L.f.lava,31,.9);});
def(8,12,'Céu em guarda','Quem bater no escudo leva uma pedra em chamas',(L,m,i,dx,dy,k)=>esc(L,m,F,{rev:'pedra',k,n:5}));
def(9,12,'Vela acesa','Enquanto estiver acesa, você não morre',(L,m)=>{esc(L,m,F,{n:2,t:420});m.vela=420;});
def(10,12,'Cerca elétrica','Quatro postes com fio: quem cruza leva choque',(L,m,i,dx,dy,k)=>{esc(L,m,F,{k,n:3});L.auras=L.auras.filter(a=>a.de!==m||!a.cerca);const x=m.x,y=m.y,R=34,P=[8,24,40,56].map(a=>[x+DX[a]*R,y+DY[a]*R*.86]);for(const [X,Y] of P)L.pedra(X,Y,m,5);for(let q=0;q<60;q++)depois(L,6+q*5,()=>{if(q%4===0){const z=(q/4|0)&3,a=P[z],b=P[(z+1)&3];L.ev('raio',{i,p:[[a[0],a[1]-9],[b[0],b[1]-9]],x:b[0],y:b[1]-6,nv:2,leve:1});}for(const e of L.m)if(e.time!==m.time&&L.vivo(e)&&!e.calmo&&(e.cdcer||0)<=L.t){const X=e.x-x,Y=(e.y-y)/.86,d=Math.max(Math.abs(X),Math.abs(Y))*1.0;if(Math.abs(d-R*.71)>5.5)continue;e.cdcer=L.t+24;L.acerta(e,17*k,V,{de:m,marca:0,raio:1,kx:X>0?3:-3,ky:Y>0?3:-3});if(!e.chefe)e.tonto=Math.max(e.tonto,26);}});});
def(11,12,'Casca de vulcão','Rocha por dentro, fogo por fora. Explode no fim',(L,m,i,dx,dy,k)=>{casca(L,m,3,{fim:1,el:F,esp:1});esc(L,m,F,{nova:1,k,n:3});});
// ---------- escudo de água com tudo
def(0,13,'Bafo quente','Cada golpe segurado vira um esguicho fervente',(L,m,i,dx,dy,k)=>esc(L,m,A,{rev:'geiser',k,n:5}));
def(1,13,'Espelho d\'água','Tudo o que atirarem volta para quem atirou',(L,m,i,dx,dy,k)=>{esc(L,m,A,{ref:1,k,n:6});m.espelho=330;});
def(2,13,'Escudo de gelo','Quem bater congela na hora',(L,m,i,dx,dy,k)=>esc(L,m,A,{b:V,gela:1,k}));
def(3,13,'Barro','O barro gruda quem encostar',(L,m,i,dx,dy,k)=>{esc(L,m,A,{b:T,gruda:1,k,n:4});chao(L,m,L.f.lama,18,.9);});
def(4,13,'Eclipse','Fogo por fora. Por dentro, cura você e os amigos',(L,m,i,dx,dy,k)=>{esc(L,m,A,{k});L.aura(m,{el:F,r:24,t:330,d:3.2*k});poca(L,m,{x:m.x,y:m.y,r:20,el:A,t:330,cura:.05*sua(k),anda:m});});
def(5,13,'Maré viva','Ondas empurram os inimigos e curam os amigos',(L,m,i,dx,dy,k)=>{esc(L,m,A,{pulso:42,pr:62,k,mare:1});});
def(6,13,'Monção','Uma chuva que anda com você e cura',(L,m,i,dx,dy,k)=>{esc(L,m,A,{cura:.09*sua(k),n:3});const nu={x:m.x,y:m.y,r:18,el:A,t:330,d:0,nuvem:1};poca(L,m,nu);for(let q=0;q<110;q++)depois(L,1+q*3,()=>{nu.x+=(m.x-nu.x)*.5;nu.y+=(m.y-nu.y)*.5;});});
def(7,13,'Fosso','Um fosso de lama fechado em volta de você',(L,m,i,dx,dy,k)=>{esc(L,m,A,{k});for(const R of [22,27,32])chao(L,m,L.f.lama,R,1);area(L,m,m.x,m.y,38,(e,X,Y)=>{e.kx+=X*6;e.ky+=Y*6;e.lento=120;});});
def(8,13,'Vapor de estrela','A estrela cai no seu escudo e vira neblina',(L,m,i,dx,dy,k)=>{esc(L,m,A,{k,n:5});cai(L,m,m.x,m.y,{t:22,r:1.1,d:.9*k});depois(L,24,()=>{L.f.sopra(m.x,m.y,22,0,0,4,1.4,.2);mano(L,m,100);});});
def(9,13,'Casulo','Fecha você num casulo que cura muito',(L,m,i,dx,dy,k)=>{m.bolha=80;m.preso=80;esc(L,m,A,{t:80,cura:.36*sua(k),n:9});});
def(10,13,'Água-viva','Quem encosta fica paralisado e te dá mana',(L,m,i,dx,dy,k)=>esc(L,m,A,{medusa:1,k:1.3*k,n:7,b:V,t:400}));
def(11,13,'Tartaruga','Casco grosso, passo lento e cura',(L,m,i,dx,dy,k)=>{casca(L,m,6,{t:420});esc(L,m,A,{t:420,cura:.05*sua(k),n:4});m.lento=120;});
// ---------- escudo de vento com tudo
def(0,14,'Cuspe de fogo','Engole os golpes e, quando enche, cospe fogo',(L,m,i,dx,dy,k)=>esc(L,m,V,{engole:3,k,n:9,b:F,t:420}));
def(1,14,'Neblina','Ninguém mais sabe onde você está',(L,m,i,dx,dy,k)=>{esc(L,m,V,{b:A,k,n:3});mano(L,m,130);for(let q=0;q<9;q++)L.f.sopra(m.x+DX[q*7]*20,m.y+DY[q*7]*17,12,0,0,4,.9,.2);});
def(2,14,'Troco do vento','Cada golpe segurado vira uma lâmina que persegue',(L,m,i,dx,dy,k)=>esc(L,m,V,{rev:2,k,n:7}));
def(3,14,'Chuva de cacos','As pedras param no ar e voltam',(L,m,i,dx,dy,k)=>esc(L,m,V,{rev:3,b:T,k,n:5}));
def(4,14,'Cata-vento','Duas rodas de fogo ficam presas em você',(L,m,i,dx,dy,k)=>{esc(L,m,V,{k});for(const s of [-1,1]){const w={x:m.x+s*16,y:m.y,el:F,s,r:.8,d:.9*k,vida:240,nv:3};giro(L,m,w);const g=L.vort[L.vort.length-1];for(let q=1;q<120;q++)depois(L,q*2,()=>{if(g&&L.vivo(m)){const a=(q*3+(s>0?0:32))&63;g.x=m.x+DX[a]*20;g.y=m.y+DY[a]*17;}});}});
def(5,14,'Tromba d\'água','Um tornado de água com você no meio',(L,m,i,dx,dy,k)=>{esc(L,m,V,{b:A,k});giro(L,m,{x:m.x,y:m.y,el:A,r:1.7,d:1.2*k,p:.6,vida:170,nv:4});});
def(6,14,'Planar','Seus pés saem do chão: lava, lama e espinho não pegam',(L,m,i,dx,dy,k)=>{esc(L,m,V,{vel:1,k,t:420});m.voo=420;});
def(7,14,'Pedras suspensas','Pedras flutuando param os golpes por você',(L,m,i,dx,dy,k)=>{esc(L,m,V,{k});L.orbita(m,{n:7,el:T,r:15,t:330,d:4*k});});
def(8,14,'Cauda de cometa','Você corre e deixa fogo para trás',(L,m,i,dx,dy,k)=>{esc(L,m,V,{vel:1,k});m.rastro=300;});
def(9,14,'Segundo fôlego','Enche a mana, e tudo custa a metade por um tempo',(L,m,i,dx,dy,k)=>{esc(L,m,V,{k,n:3});m.fol=m.mfol;m.barato=300;});
def(10,14,'Gaiola de raios','Prende o alvo numa gaiola que dá choque',(L,m,i,dx,dy,k,o)=>{const x=o.x,y=o.y,R=21;for(let q=0;q<32;q++)depois(L,1+q*4,()=>{const a=(q*9)&63,b=(a+32)&63;if(q%3===0)L.ev('raio',{i,p:[[x+DX[a]*R,y+DY[a]*R*.8-2],[x+DX[(a+16)&63]*R,y+DY[(a+16)&63]*R*.8-2]],x:x+DX[b]*R,y:y+DY[b]*R*.8,nv:2,leve:1});for(const e of L.m)if(e.time!==m.time&&L.vivo(e)&&!e.calmo){const X=e.x-x,Y=(e.y-y)*1.2,d=Math.sqrt(X*X+Y*Y)+.1;if(d>R+7)continue;if(d>R-7){const g=e.chefe?.5:2.2;e.kx-=X/d*g;e.ky-=Y/d*g;}if(q%5===4)L.acerta(e,11*k,V,{de:m,marca:0,raio:1});}});});
def(11,14,'Pele de pena','Protege sem pesar nada',(L,m,i,dx,dy,k)=>{casca(L,m,3);esc(L,m,V,{vel:1,k,n:4,t:420});});
// ---------- escudo com escudo
def(12,13,'Lua e sol','Segura fogo e água e devolve os tiros',(L,m,i,dx,dy,k)=>esc(L,m,F,{b:A,ref:1,k,n:7,t:420}));
def(12,14,'Fênix adormecida','Se você cair, levanta em chamas',(L,m,i,dx,dy,k)=>{esc(L,m,F,{b:V,k,n:4,t:480});m.vela=480;m.velax=1;});
def(13,14,'Aurora','Segura fogo, água, vento e tudo o que voa',(L,m,i,dx,dy,k)=>esc(L,m,A,{b:V,ref:1,vel:1,k,n:8,t:420,nova:1}));
// ---------- punho com tudo
const gol=(L,m,o,q)=>L.punho(m,o.x,o.y,q);
def(0,15,'Soco em chamas','Um punho em brasa que joga longe',(L,m,i,dx,dy,k,o)=>gol(L,m,o,{r:1.2,d:24*k,el:F,lan:1}));
def(1,15,'Punho de lodo','Esmaga e deixa preso no barro',(L,m,i,dx,dy,k,o)=>{gol(L,m,o,{r:1.2,d:20*k,el:A,prende:90});pinta(L,L.f.lama,o.x,o.y,16,1);});
def(2,15,'Gancho','Um soco de baixo para cima, com vento',(L,m,i,dx,dy,k,o)=>{gol(L,m,o,{r:1.1,d:26*k,el:V,lan:1});depois(L,20,()=>gol(L,m,o,{r:.9,d:12*k,lan:1}));});
def(3,15,'Palmas','Duas mãos se fecham no inimigo',(L,m,i,dx,dy,k,o)=>{for(const s of [-1,1])gol(L,m,{x:o.x-dy*s*13,y:o.y+dx*s*13},{r:1,d:15*k,puxa:1,t:9});depois(L,14,()=>gol(L,m,o,{r:1.2,d:18*k}));});
def(4,15,'Moedor','Três punhos rodam em chamas',(L,m,i,dx,dy,k,o)=>{for(let q=0;q<9;q++)depois(L,1+q*7,()=>{const a=(q*21)&63;gol(L,m,{x:o.x+DX[a]*12,y:o.y+DY[a]*10},{r:.85,d:12*k,el:F,puxa:1});});});
def(5,15,'Mão do fundo','Uma mão puxa para dentro da água',(L,m,i,dx,dy,k,o)=>{giro(L,m,{x:o.x,y:o.y,el:A,r:1.3,d:.8*k,p:2.2,vida:90});depois(L,30,()=>gol(L,m,o,{r:1.4,d:38*k,prende:80,puxa:1}));});
def(6,15,'Tapa do gigante','Varre todos para o lado',(L,m,i,dx,dy,k)=>{gol(L,m,{x:m.x+dx*22,y:m.y+dy*20},{r:1.7,d:38*k,lan:1});depois(L,8,()=>area(L,m,m.x,m.y,62,(e,X,Y)=>{if(X*dx+Y*dy<-.2)return;e.kx+=(-dy*8+dx*5)*(e.chefe?.3:1);e.ky+=(dx*8+dy*5)*(e.chefe?.3:1);L.acerta(e,16*k,V,{de:m});}));});
def(7,15,'Terremoto','Socos brotam pela sala inteira',(L,m,i,dx,dy,k,o)=>{const e=perto(L,m,160);for(let q=0;q<10;q++)depois(L,1+q*8,()=>{const a=e.length?e[q%e.length]:o;gol(L,m,{x:a.x+(L.rnd()-.5)*(q%2?30:4),y:a.y+(L.rnd()-.5)*(q%2?26:4)},{r:.9,d:14*k});});});
def(8,15,'Mão do céu','Um punho em chamas desce do céu',(L,m,i,dx,dy,k,o)=>{L.ev('chama_meteoro',{i,x:o.x,y:o.y});cai(L,m,o.x,o.y,{t:34,r:1.5,d:.85*k});depois(L,34,()=>gol(L,m,o,{r:1.8,d:26*k,ceu:1,magma:1}));});
def(9,15,'Mão estendida','Cura você e segura quem vier atrás',(L,m,i,dx,dy,k)=>{cura(L,m,.22*sua(k));perto(L,m,70,3).forEach(e=>gol(L,m,e,{r:.9,d:9*k,prende:110}));});
def(10,15,'Martelo do trovão','O punho cai e o raio se espalha',(L,m,i,dx,dy,k,o)=>{gol(L,m,o,{r:1.3,d:20*k,t:12});depois(L,14,()=>{for(const e of L.m.filter(e=>e.time!==m.time&&L.vivo(e)&&!e.calmo&&q2(e.x-o.x)+q2(e.y-o.y)<3600)){L.ev('raio',{i,p:[[o.x,o.y-10],[e.x,e.y]],x:e.x,y:e.y,nv:4});L.acerta(e,14*k,V,{de:m,marca:0,raio:1});}});});
def(11,15,'Braços de pedra','Quem chega perto leva soco sem você pedir',(L,m,i,dx,dy,k)=>{casca(L,m,2);m.bracos=420;m.brk=k;});
def(12,15,'Contra-ataque','Cada golpe segurado responde com um soco',(L,m,i,dx,dy,k)=>esc(L,m,F,{rev:'punho',k,n:6}));
def(13,15,'Concha','Mãos de pedra fecham você e abrem de uma vez',(L,m,i,dx,dy,k)=>{m.bolha=62;m.preso=62;anel(10,a=>L.pedra(m.x+DX[a]*15,m.y+DY[a]*13,m,2));depois(L,62,()=>{if(!L.vivo(m))return;onda(L,m,{el:T,d:24*k,k:10,v:3.2,max:60});for(let a=0;a<64;a+=16)L.punho(m,m.x+DX[a]*24,m.y+DY[a]*20,{r:1,d:14*k,lan:1});});});
def(14,15,'Dança dos punhos','Punhos de pedra giram em volta e depois voam',(L,m,i,dx,dy,k)=>L.orbita(m,{n:4,el:T,r:23,t:240,d:14*k,solta:1,mao:1}));
// quantas vezes cada mistura pode ser usada. quem dura muito tempo sai uma vez; quem é um golpe só vem com mais cargas
for(const [c,l] of [[4,'0,1 0,2 0,3 1,2 1,3 2,3 2,10'],[3,'0,4 4,7 1,4 2,6 2,7 3,7 1,8 0,10 1,10 1,15 6,15'],[2,'3,4 2,5 3,5 0,6 2,8 3,8 6,7 4,8 5,8 7,8 4,10 5,10 8,10 0,15 2,15 3,15 4,15 5,15 8,15 10,15']])for(const x of l.split(' ')){const [a,b]=x.split(',').map(Number);D[chave(a,b)].c=c;}
// o raio de sol é de segurar: sai um fio contínuo que acompanha o dedo
Object.assign(D[chave(0,10)],{qs:40,seg:(L,m,i,dx,dy,k,q,n=1)=>{const d=q%4===1?k:0,az=n>2?1:0;L.feixe(m,dx,dy,{l:130,w:n>2?7:5,el:F,d:4.6*d,t:2,fio:1,azul:az});if(n>1)for(const s of [-5,5]){const a=(m.mira+s+64)&63;L.feixe(m,DX[a],DY[a],{l:n>2?120:95,w:4,el:F,d:2.6*d,t:2,fio:1,azul:az});}if(n>2&&q%7===0){const l=L.raio_(m.x,m.y,dx,dy,130)-4;pinta(L,L.f.lava,m.x+dx*l,m.y+dy*l,7,.95);}}});
// quem protege não pode machucar como quem só ataca: freio das formas 2 e 3 de algumas defesas, medido por testes/robos/fichas.js
const DEF={'Braços de pedra':[.8,.5],'Cata-vento':[.65,.52],'Tromba d\'água':[1,.68],'Água-viva':[1,.62],'Farol':[.8,.78],'Armadura de brasa':[.5,.62],'Gaiola de raios':[1,.62],'Fosso':[1,.6],'Aurora':[.5,.62],'Manto do vento':[1,.75],'Colosso':[1,.8],'Coração de pedra':[.72,.64]};
// a força de cada mistura, em cada forma, foi medida por testes/robos/pesos.js
Object.assign(N,{FUSOES:D,chaveFusao:chave,parDe,PESOS:N.PESOS||{},peso:(k,n)=>{const p=N.PESOS[k];return p?p[n-1]:1.7*[1,1.12,1.25][n-1]*(DEF[D[k].n]?.[n-2]??1);},FERRA:{enrola,anel,tiro,giro,cai,poca,onda,depois,perto,sua,cura,casca,pinta,area,esc,chao,mano,gol}});
if(typeof module!=='undefined')module.exports=D;
})(typeof globalThis!=='undefined'?globalThis:this);
