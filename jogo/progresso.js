// PROGRESSO — níveis feitos de pedaços de alma, pontos no corpo e nos feitiços, e os dons dos santuários. Só regras, sem tela.
(function(raiz){
'use strict';
const N=typeof require!=='undefined'&&typeof module!=='undefined'?require('./nucleo.js'):raiz.Nucleo;
const MAX=40,precisa=n=>10+2*n,PISOS=[0,3,7,11,15,20,26,33,40];     // pisos: chegou aqui, não cai mais abaixo
const piso=n=>{let p=0;for(const x of PISOS)if(n>=x)p=x;return p;};
// corpo: pequenos ganhos que valem para tudo
const HAB=[
 ['casca','Casca grossa',5,'+7 de vida',(t,r)=>t.vida+=7*r],['pulmao','Poço fundo',5,'+7 de mana',(t,r)=>t.fol+=7*r],['calma','Calma',5,'Mana volta 6% mais rápido',(t,r)=>t.regen*=1+.06*r],
 ['passo','Pé leve',4,'Anda 3% mais rápido',(t,r)=>t.vel*=1+.03*r],['calo','Calo',4,'-3% de dano sofrido',(t,r)=>t.res*=1-.03*r],['punho','Mão firme',4,'+4% de dano em tudo',(t,r)=>t.dano*=1+.04*r],['salto','Salto alto',3,'Esquiva 7% mais longe',(t,r)=>t.esq*=1+.07*r]
].map(([id,nome,max,txt,f])=>({id,nome,max,txt,f}));
// dons: um por santuário, mudam o jeito de jogar
const DONS={quarta:['Mão cheia','Todo símbolo acende uma carga a mais'],longo:['Fôlego de fole','Jatos vão mais longe e duram mais'],leve:['Pés soltos','Soltar jato não te deixa mais lento'],sangue:['Sede de sombra','Cada inimigo vencido devolve um pouco de vida'],lasca:['Estilhaço','Disparos se partem em dois quando acertam'],ricochete:['Teimosia','Disparos quicam uma vez na parede'],selo2:['Mão certeira','O selo fecha com dois acertos, não três'],manto:['Contragolpe','Depois de esquivar, o próximo disparo bate dobrado'],folego:['Ainda não','Uma vez por descanso, um golpe fatal não te derruba'],mare:['Mistura larga','Misturas de disparo pegam uma área maior'],bolsa:['Bolsa funda','Cabem cinco pães'],forno:['Pão de casa','Pão cura metade da vida'],migalha:['Migalhas','Inimigos deixam pão com mais frequência']};
// roupas da loja: cada uma muda de forma e de cor com o elemento
const ROUPAS=[{n:'Roupa de Nico',x:'Leve e simples',p:0},{n:'Chapéu de aprendiz',x:'Mana volta 12% mais rápido',p:70,f:t=>t.regen*=1.12},{n:'Capa de corvo',x:'Esquiva 18% mais longe',p:130,f:t=>t.esq*=1.18},{n:'Couraça rúnica',x:'Sofre 14% menos dano',p:220,f:t=>t.res*=.86},{n:'Casaco de inverno',x:'25 de vida a mais',p:300,f:t=>t.vida+=25},{n:'Manto real',x:'Todo dano 12% maior',p:520,f:t=>t.dano*=1.12}];
const novo=()=>({v:3,f16:1,ouro:0,roupa:0,roupas:{0:1},fogs:{},tempo:0,hist:0,sala:'p0_feira',fog:null,nivel:0,ped:0,topo:0,pts:0,hab:{},mag:{},don:{},els:[],sim:{},fus:{},vida:0,hp:null,sombra:0,salvos:0,pao:0,mem:{},f:{},limpas:{},obj:{},tre:{},vis:{},adulto:0,mestre:0,mortes:0,fim:null,cfg:{som:1,vibra:1,canhoto:0}});
function talentos(s){return[0,1,2,3].map(()=>{const t={...N.TAL};t.vida=s.vida+3*s.nivel;t.dano=1+.025*s.nivel;for(const h of HAB)if(s.hab[h.id])h.f(t,s.hab[h.id]);const r=ROUPAS[s.roupa|0];if(r&&r.f)r.f(t);return t;});}
function gasta(s,id){const h=HAB.find(h=>h.id===id);if(!h||s.pts<=0||(s.hab[id]||0)>=h.max)return false;s.hab[id]=(s.hab[id]||0)+1;s.pts--;return true;}
// pontos no feitiço: os dois primeiros passos custam 1, os dois últimos 2
const custoMag=n=>n<3?1:2;
function sobeMag(s,i){const n=s.mag[i]||1;if(!s.sim[i]||!s.els.includes(i&3)||n>=5||s.pts<custoMag(n))return false;s.pts-=custoMag(n);s.mag[i]=n+1;return true;}
function ganha(s,n){let sobe=0;s.ped+=n;while(s.nivel<MAX&&s.ped>=precisa(s.nivel)){s.ped-=precisa(s.nivel);s.nivel++;sobe++;if(s.nivel>s.topo){s.topo=s.nivel;s.pts+=s.nivel%4===0?2:1;}}if(s.nivel>=MAX)s.ped=0;return sobe;}
function perde(s,n){let cai=0;const min=piso(s.nivel);while(n>0){if(s.ped>=n){s.ped-=n;break;}n-=s.ped;s.ped=0;if(s.nivel<=min)break;s.nivel--;cai++;s.ped=precisa(s.nivel);}return cai;}
// alma que dá para gastar sem perder nível
const PESO=[.80,1,.95,.86];                     // rival só de fogo ou só de terra pega mais leve
const forca=n=>.42+.075*n;                       // quanto o golpe de um rival de perícia n machuca
// criaturas por andar: vida, dor e quantas atacam ao mesmo tempo (as outras cercam e esperam a vez)
const FORCA=[.9,1.15,1.35,1.75,2.15,2.5],DOR=[.70,.90,1.02,1.35,1.65,1.85],JUNTOS=[1,2,2,2,3,3];
const queda=s=>3+(s.nivel>>1);
const api={ROUPAS,FORCA,DOR,JUNTOS,PESO,forca,MAX,PISOS,HAB,DONS,precisa,piso,novo,talentos,gasta,custoMag,sobeMag,ganha,perde,queda};
if(typeof module!=='undefined')module.exports=api;raiz.Progresso=api;
})(typeof globalThis!=='undefined'?globalThis:this);
