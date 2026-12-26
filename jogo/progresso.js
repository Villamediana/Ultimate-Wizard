// PROGRESSO — níveis feitos de pedaços de alma e pontos de habilidade. Só regras, sem tela.
(function(raiz){
'use strict';
const N=typeof require!=='undefined'&&typeof module!=='undefined'?require('./nucleo.js'):raiz.Nucleo;
const MAX=40,precisa=n=>10+2*n,PISOS=[0,3,7,11,15,20,26,33,40];     // pisos: chegou aqui, não cai mais abaixo
const piso=n=>{let p=0;for(const x of PISOS)if(n>=x)p=x;return p;};
const HAB=[
 ['casca',-1,'Casca grossa',5,'+5 de vida',(t,r)=>t.vida+=5*r],['pulmao',-1,'Pulmão',5,'+5 de fôlego',(t,r)=>t.fol+=5*r],['calma',-1,'Calma',5,'+4% de recuperação',(t,r)=>t.regen*=1+.04*r],['passo',-1,'Pé leve',4,'+2% de velocidade',(t,r)=>t.vel*=1+.02*r],
 ['brasa',0,'Brasa teimosa',4,'+6% de dano',(t,r)=>t.dano*=1+.06*r],['soco',0,'Soco quente',4,'+6% na rajada',(t,r)=>t.raj*=1+.06*r],['arranque',0,'Arranque',3,'+7% de esquiva',(t,r)=>t.esq*=1+.07*r],
 ['corrente',1,'Correnteza',4,'+10% de empurrão',(t,r)=>t.empurra*=1+.10*r],['mare',1,'Maré',4,'-4% de gasto',(t,r)=>t.custo*=1-.04*r],['onda',1,'Onda longa',3,'+7% de esquiva',(t,r)=>t.esq*=1+.07*r],
 ['assobio',2,'Assobio',4,'+6% na rajada',(t,r)=>t.raj*=1+.06*r],['pluma',2,'Pluma',4,'+3% de velocidade',(t,r)=>t.vel*=1+.03*r],['salto',2,'Salto alto',3,'+7% de esquiva',(t,r)=>t.esq*=1+.07*r],
 ['pedra',3,'Pedra velha',4,'+20% de dureza',(t,r)=>t.bloco*=1+.20*r],['calo',3,'Calo',4,'-3% de dano sofrido',(t,r)=>t.res*=1-.03*r],['punho',3,'Punho pesado',3,'+5% de dano',(t,r)=>t.dano*=1+.05*r],
].map(([id,el,nome,max,txt,f])=>({id,el,nome,max,txt,f}));
const novo=()=>({v:2,hist:0,sala:'f1_cela',fog:null,nivel:0,ped:0,topo:0,pts:0,hab:{},els:[],sim:{},vida:0,sombra:0,salvos:0,f:{},limpas:{},tre:{},vis:{},fim:null,cfg:{som:1,vibra:1,canhoto:0}});
function talentos(s){return[0,1,2,3].map(e=>{const t={...N.TAL};t.vida=s.vida+3*s.nivel;t.dano=1+.025*s.nivel;for(const h of HAB)if((h.el===-1||h.el===e)&&s.hab[h.id])h.f(t,s.hab[h.id]);return t;});}
function gasta(s,id){const h=HAB.find(h=>h.id===id);if(!h||s.pts<=0||(s.hab[id]||0)>=h.max||(h.el>=0&&!s.els.includes(h.el)))return false;s.hab[id]=(s.hab[id]||0)+1;s.pts--;return true;}
function ganha(s,n){let sobe=0;s.ped+=n;while(s.nivel<MAX&&s.ped>=precisa(s.nivel)){s.ped-=precisa(s.nivel);s.nivel++;sobe++;if(s.nivel>s.topo){s.topo=s.nivel;s.pts++;}}if(s.nivel>=MAX)s.ped=0;return sobe;}
function perde(s,n){let cai=0;const min=piso(s.nivel);while(n>0){if(s.ped>=n){s.ped-=n;break;}n-=s.ped;s.ped=0;if(s.nivel<=min)break;s.nivel--;cai++;s.ped=precisa(s.nivel);}return cai;}
const forca=n=>.34+.05*n;                       // quanto o golpe de um rival de perícia n machuca
const PESO=[.78,1,.95,.84];                       // rival só de fogo ou só de terra pega mais leve
const queda=s=>3+(s.nivel>>1);
const api={PESO,forca,MAX,PISOS,HAB,precisa,piso,novo,talentos,gasta,ganha,perde,queda};
if(typeof module!=='undefined')module.exports=api;raiz.Progresso=api;
})(typeof globalThis!=='undefined'?globalThis:this);
