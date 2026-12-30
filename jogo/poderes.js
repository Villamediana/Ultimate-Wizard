// PODERES — um por chefe de temporada, e só quem dá o golpe final leva. Fica com a pessoa para sempre. É um botão a mais na horda, e demora para voltar.
// Só regras. usa(L, m, i) faz acontecer.
(function(raiz){
'use strict';
const N=raiz.Nucleo||(typeof require!=='undefined'?require('./nucleo.js'):null),{DX,DY}=N,F=N.FERRA,ESPERA=1500,PO=L=>1; // cinquenta segundos
const {giro,cai,poca,onda,depois,perto,cura,casca,area,tiro,anel}=F,amigos=(L,m,d=70)=>[m,...N.amigos(L,m,d)],q2=v=>v*v,um=(L,l)=>l[(L.rnd()*l.length)|0];
const P=[
 {id:'solzinho',ev:'verao',nome:'Sol de bolso',x:'Um sol gira em volta de você e queima quem chega perto',c:[255,196,70],f(L,m,i){L.orbita?.(m,{n:3,r:22,d:26,el:0,t:420,vel:.11,brasa:1,choque:0});L.aura(m,{el:0,r:30,t:420,d:5,azul:0});for(let q=0;q<14;q++)depois(L,q*30,()=>{if(L.vivo(m))onda(L,m,{x:m.x,y:m.y,el:0,d:22,k:4,v:3,max:46});});}},
 {id:'confete',ev:'carnaval',nome:'Chuva de confete',x:'Todo mundo dança: os inimigos rodam tontos e apanham',c:[255,110,190],f(L,m,i){for(let q=0;q<6;q++)depois(L,1+q*24,()=>{area(L,m,m.x,m.y,120,e=>{L.acerta(e,26,2,{de:m,marca:0});if(!e.chefe)e.tonto=Math.max(e.tonto,34);});L.ev('confete',{x:m.x,y:m.y});});}},
 {id:'ventania',ev:'outono',nome:'Vento de outono',x:'As folhas varrem a sala inteira de um lado ao outro',c:[232,140,50],f(L,m,i){const a=m.mira;for(let q=0;q<4;q++)depois(L,1+q*22,()=>{for(let k=-4;k<=4;k++)tiro(L,m,a,{x:m.x-DY[a]*k*13-DX[a]*20,y:m.y+DX[a]*k*13-DY[a]*20,el:2,t:1.2,dano:1.7,fura:9,l:70,v:4.4,nv:5});});}},
 {id:'ninhada',ev:'pascoa',nome:'Ninhada',x:'Doze ovos caem e estouram em cima deles',c:[180,220,255],f(L,m,i){for(let q=0;q<12;q++)depois(L,2+q*7,()=>{const l=perto(L,m,170),e=l.length?l[q%l.length]:m;cai(L,m,e.x+(L.rnd()-.5)*10,e.y+(L.rnd()-.5)*8,{t:16,r:1.15,d:1.15,azul:q&1});});}},
 {id:'abraco',ev:'namorados',nome:'Abraço',x:'Levanta quem caiu, cura todo mundo e protege por um tempo',c:[255,120,160],f(L,m,i,S){for(const a of S?S.jog:[m]){if(a.fora)continue;if(a.hp<=0&&S)S.ergue_(a,.6);else a.hp=Math.min(a.max,a.hp+a.max*.55);casca(L,a,5,{t:420,esp:1,el:-1});L.ev('cura',{i:L.m.indexOf(a),x:a.x,y:a.y,nv:5});}}},
 {id:'rojao',ev:'junina',nome:'Rojão',x:'Fogos sobem e caem em cadeia pela sala',c:[255,150,40],f(L,m,i){for(let q=0;q<18;q++)depois(L,2+q*8,()=>{const l=perto(L,m,190),e=l.length?um(L,l):null,x=e?e.x:m.x+(L.rnd()-.5)*110,y=e?e.y:m.y+(L.rnd()-.5)*90;L.explode(x,y,m);area(L,m,x,y,26,(z,X,Y)=>L.acerta(z,40,0,{de:m,marca:.4,kx:X*3,ky:Y*3}));});}},
 {id:'geleira',ev:'inverno',nome:'Geleira',x:'A sala congela inteira, e depois quebra',c:[170,230,255],f(L,m,i){area(L,m,m.x,m.y,200,e=>{e.gelo=Math.max(e.gelo,e.chefe?40:150);});L.ev('geada',{x:m.x,y:m.y,i,r:150});depois(L,80,()=>{L.ev('tremor',{x:m.x,y:m.y,i,r:2});area(L,m,m.x,m.y,200,(e,X,Y)=>L.acerta(e,210,1,{de:m,marca:0,kx:X*4,ky:Y*4}));});}},
 {id:'jardim',ev:'primavera',nome:'Jardim',x:'Nasce um jardim: cura vocês e prende quem pisa',c:[150,230,120],f(L,m,i){poca(L,m,{x:m.x,y:m.y,r:42,el:1,t:480,cura:.22,fn:3,jardim:1});const x=m.x,y=m.y;for(let q=0;q<16;q++)depois(L,2+q*30,()=>area(L,m,x,y,52,e=>{L.acerta(e,20,3,{de:m,marca:0});if(!e.chefe)e.preso=Math.max(e.preso,26);}));}},
 {id:'abobora',ev:'halloween',nome:'Meia-noite',x:'Lanternas rodam, assustam e estouram',c:[255,140,40],f(L,m,i){for(let q=0;q<8;q++)giro(L,m,{x:m.x+DX[q*8]*26,y:m.y+DY[q*8]*22,vx:DX[q*8]*.9,vy:DY[q*8]*.9,el:0,segue:1,r:1.05,d:1.5,vida:190,nv:5});depois(L,190,()=>{for(let q=0;q<6;q++){const l=perto(L,m,170),e=l.length?l[q%l.length]:null;if(e)L.explode(e.x,e.y,m);}});area(L,m,m.x,m.y,130,e=>{e.cego=Math.max(e.cego,e.chefe?40:150);});}},
 {id:'treno',ev:'natal',nome:'Trenó',x:'Passa um trenó, atropela todos e deixa presentes',c:[230,60,70],f(L,m,i){const a=m.mira;for(const s of [-9,0,9])tiro(L,m,(a+s+64)&63,{el:1,t:2.8,dano:4.2,fura:20,l:64,v:4.2,nv:5,volta:1});for(let q=0;q<8;q++)depois(L,10+q*9,()=>cai(L,m,m.x+DX[a]*(20+q*18),m.y+DY[a]*(18+q*15),{t:14,r:1,d:1.1,azul:1}));for(const o of amigos(L,m,200)){o.hp=Math.min(o.max,o.hp+o.max*.30);o.fol=Math.min(o.mfol,o.fol+60);L.ev('cura',{i:L.m.indexOf(o),x:o.x,y:o.y,nv:4});}}},
];
void PO;void q2;void cura;void anel;
const POD={};for(const p of P)POD[p.id]=p;
const usa=(L,m,i,S)=>{const p=POD[m.pod];if(!p||m.cdpod>0||m.hp<=0)return false;m.cdpod=ESPERA;m.conj=14;L.ev('poder',{i,x:m.x,y:m.y,id:p.id});p.f(L,m,i,S);return true;};
const api={PODERES:P,POD,usa,ESPERA};if(typeof module!=='undefined')module.exports=api;raiz.Poderes=api;
})(typeof globalThis!=='undefined'?globalThis:this);
