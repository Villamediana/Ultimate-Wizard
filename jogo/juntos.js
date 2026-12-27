// JUNTOS — a magia de dois amigos se encontra de verdade.
// Jato contra jato bate e se anula; no mesmo rumo, um empurra o outro; cruzados, viram um só. Elementos diferentes reagem, como numa mistura.
// Tiro que passa pelo jato do amigo, roda que recebe outro elemento e pedra empurrada pelo jato do outro também contam.
(function(raiz){
'use strict';
const N=raiz.Nucleo,{DX,DY,PAR,angulo,q2}=N,FOGO=0,AGUA=1,AR=2,TERRA=3,VAPOR=4;
// ponto do segmento mais perto de (x,y), em distância a partir da origem
const aoLongo=(s,x,y)=>Math.max(0,Math.min(s.l,(x-s.x)*s.dx+(y-s.y)*s.dy));
const seg=m=>{const f=m.fios[m.fios.length>>1];return{m,x:m.x+f.dx*8,y:m.y+f.dy*7,dx:f.dx,dy:f.dy,l:Math.max(0,f.l-8)};};
// onde dois jatos chegam mais perto um do outro
function encontro(a,b){let m=1e9,r=null;for(let u=0;u<=a.l;u+=3){const x=a.x+a.dx*u,y=a.y+a.dy*u,v=aoLongo(b,x,y),X=b.x+b.dx*v-x,Y=b.y+b.dy*v-y,d=X*X+Y*Y;if(d<m){m=d;r={d,u,v,x:x+X*.5,y:y+Y*.5};}}return r;}
const mostra=(L,k,a,b,x,y)=>{const c=k*10+a;L.dup=L.dup||{};if((L.dup[c]||0)>L.t)return;L.dup[c]=L.t+75;L.ev('dupla',{k,a,b,x,y});};
// o ar reage: quem estiver em volta leva o efeito da mistura
function reage(L,k,de,x,y,r,d){for(const q of L.m)if(q.time!==de.time&&L.vivo(q)&&!q.calmo&&q2(q.x-x)+q2((q.y-y)*1.15)<r*r&&L.linha(x,y,q.x,q.y)){L.acerta(q,d,k<0?de.el:[FOGO,FOGO,FOGO,AR,TERRA,TERRA][k],{de,marca:0,kx:(q.x-x)*.12,ky:(q.y-y)*.12});if(k>=0&&L.vivo(q)&&q.reac<=0)L.reage(q,k,de);}}
function jatos(L,H){const J=[];for(const m of H){if(m.corta>0&&--m.cortat<=0)m.corta=0;if(m.imp>0&&--m.imp<=0)m.com=-1;if(m.fios&&m.fios.length&&m.segt>1&&m.el!==TERRA)J.push(seg(m));}
  for(let i=0;i<J.length;i++)for(let j=i+1;j<J.length;j++){const a=J[i],b=J[j],dot=a.dx*b.dx+a.dy*b.dy,ea=a.m.el,eb=b.m.el,k=ea===eb?-1:PAR[ea][eb];
    if(dot>.80){// mesmo rumo: precisam andar encostados
      const e=encontro(a,b);if(!e||e.d>150)continue;for(const [p,o] of [[a.m,eb],[b.m,ea]]){p.imp=5;p.com=k<0?-1:o;}mostra(L,k,ea,eb,e.x,e.y);continue;}
    const e=encontro(a,b);if(!e||e.d>64)continue;const corta=(m,u)=>{m.corta=Math.max(10,u+8);m.cortat=5;};
    if(dot<-.55){// de frente: batem no meio do caminho e nada passa
      const D=Math.sqrt(q2(a.x-b.x)+q2(a.y-b.y)),fa=a.m.t.dano,fb=b.m.t.dano,u=Math.min(a.l,D*Math.min(.68,Math.max(.32,fa/(fa+fb)))),x=a.x+a.dx*u,y=a.y+a.dy*u;corta(a.m,u);corta(b.m,Math.max(0,D-u));if(L.t%2===0)for(const s of [-1,1])for(const el of [ea,eb])L.f.sopra(x,y,5,-a.dy*s*4.2,a.dx*s*4.2,k===0?VAPOR:el,.42,.5);
      if(L.t%15===0){reage(L,k,L.t%30?a.m:b.m,x,y,24,k<0?9:13);L.f.empurra(x,y,20,3);L.ev('estoura',{el:L.t%30?ea:eb,x,y,nv:2,tm:.8,certo:0});}mostra(L,k,ea,eb,x,y);continue;}
    // cruzados: os dois param ali e sai um jato só, no meio dos dois rumos
    corta(a.m,e.u);corta(b.m,e.v);if(L.t%6===0){const g=angulo(a.dx+b.dx,a.dy+b.dy),t=L.t%12===0,p=t?a.m:b.m,o=t?b.m:a.m;L.proj.push({x:e.x+DX[g]*3,y:e.y+DY[g]*3,vx:DX[g]*4.6,vy:DY[g]*4.6,el:p.el,b:k<0?-1:o.el,de:p,vida:26,l0:26,t:1.35,dano:k<0?1.05:.62,fk:.62,nv:3,k:0,ja:[],junto:1,fura:k<0?2:0});L.ev('lanca',{el:p.el,b:k<0?-1:o.el,i:-1,x:e.x,y:e.y,nv:3});}mostra(L,k,ea,eb,e.x,e.y);}
  return J;}
// tiro que atravessa o jato de um amigo pega o elemento dele
function tiros(L,J){for(const p of L.proj){if(p.junto||p.el>3||p.de.time!==0||!p.de.eu_)continue;for(const s of J){if(s.m===p.de)continue;const u=aoLongo(s,p.x,p.y);if(q2(s.x+s.dx*u-p.x)+q2(s.y+s.dy*u-p.y)>70)continue;une(L,p,s.m.el,s.dx,s.dy);break;}}
  // dois tiros de amigos diferentes que se tocam viram um
  const l=L.proj.filter(p=>!p.junto&&p.bola&&p.el<4&&p.de.time===0&&p.de.eu_&&p.vida>0);for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j];if(a.de===b.de||a.junto||b.junto||q2(a.x-b.x)+q2(a.y-b.y)>90)continue;const X=a.vx+b.vx,Y=a.vy+b.vy,m=Math.sqrt(X*X+Y*Y);if(m<1.6)continue;const v=Math.sqrt(a.vx*a.vx+a.vy*a.vy);a.vx=X/m*v*1.15;a.vy=Y/m*v*1.15;b.vida=0;b.junto=1;une(L,a,b.el,0,0);a.dano=(a.dano||1)+(b.dano||1)*.6;}}
function une(L,p,el,dx,dy){p.junto=1;const k=p.el===el?-1:PAR[p.el][el];if(k<0){p.t=Math.min(2.4,(p.t||1)*1.35);p.dano=(p.dano||1)*1.35;}else if(p.b<0){p.b=el;p.fk=Math.max(p.fk||0,.9);}p.vx=p.vx*1.12+dx*.9;p.vy=p.vy*1.12+dy*.9;p.vida+=8;L.ev('junta',{x:p.x,y:p.y,el});mostra(L,k,p.el,el,p.x,p.y);}
// roda, redemoinho e tornado recebem o jato do amigo
function giros(L,J){for(const w of L.vort){if(w.de.time!==0)continue;if(w.mist>=0&&w.vida%16===0)reage(L,w.mist,w.com,w.x,w.y,19*(w.r||1),5);if(w.junto||!w.de.eu_)continue;for(const s of J){if(s.m===w.de)continue;const u=aoLongo(s,w.x,w.y);if(q2(s.x+s.dx*u-w.x)+q2(s.y+s.dy*u-w.y)>190*(w.r||1))continue;w.junto=1;const k=s.m.el===w.el?-1:PAR[w.el][s.m.el];w.vida+=k<0?40:20;w.r=(w.r||1)*(k<0?1.28:1.12);w.d=(w.d||1)*1.3;w.com=s.m;if(k>=0)w.mist=k;if(k===1){w.fogo=1;if(w.el===FOGO)w.chao=1;}L.ev('junta',{x:w.x,y:w.y,el:s.m.el});mostra(L,k,w.el,s.m.el,w.x,w.y);break;}}}
// a pedra que um ergueu vira bala no jato do outro
function pedras(L,J){let n=0;for(const b of L.blocos){if(b.oco||b.vx||b.vy||b.de.time!==0)continue;for(const s of J){if(s.m===b.de||s.m.segt%8!==5)continue;const u=aoLongo(s,b.x,b.y);if(u<4||q2(s.x+s.dx*u-b.x)+q2(s.y+s.dy*u-b.y)>80)continue;b.vx=s.dx*4.3;b.vy=s.dy*4.3;b.hp=Math.max(b.hp,1);b.voo=0;b.junto=s.m.el;n++;mostra(L,PAR[TERRA][s.m.el],TERRA,s.m.el,b.x,b.y);break;}}if(n){L.marca();L.ev('solta_pedra',{i:-1,x:L.blocos[0].x,y:L.blocos[0].y,n});}}
function juntos(L){const H=L.m.filter(m=>m.time===0&&m.eu_&&L.vivo(m));if(H.length<2){for(const m of H){m.corta=0;m.imp=0;m.com=-1;}return;}const J=jatos(L,H);tiros(L,J);giros(L,J);if(J.length)pedras(L,J);}
// quem está do lado aproveita a proteção e a cura: metade do que o dono recebe
const amigos=(L,m,r=38)=>L.equipe?L.m.filter(o=>o!==m&&o.time===m.time&&o.eu_&&L.vivo(o)&&q2(o.x-m.x)+q2((o.y-m.y)*1.15)<r*r):[];
const reparte={cura(L,m,v){for(const o of amigos(L,m)){o.hp=Math.min(o.max,o.hp+o.max*v*.6);L.ev('cura',{i:L.m.indexOf(o),x:o.x,y:o.y,nv:2});}},casca(L,m,h,t,el){for(const o of amigos(L,m))if(o.casca<2){o.casca=Math.max(1,Math.round(h*.4));o.cascat=(t*.6)|0;o.cmk=o.cfim=o.cesp=0;o.cel=el;L.ev('veste',{i:L.m.indexOf(o),x:o.x,y:o.y,nv:2});}},escudo(L,m,el,b){for(const o of amigos(L,m,34))if(!o.esc)L.escuda(o,el,{b,t:210,n:2,nv:2});}};
Object.assign(N,{juntos,amigos,reparte});if(typeof module!=='undefined')module.exports={juntos,amigos,reparte};
})(typeof globalThis!=='undefined'?globalThis:this);
