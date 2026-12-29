// CONTA — de onde sai todo número de dano, vida e dificuldade, na história, no Infinito e no Duelo.
//   dano = Poder × porcentagem da magia × elemento × estado do alvo × defesa
// Poder começa em 100 e sobe com o nível e com a Mão firme. Nada no jogo tira dano fixo: reação, faísca, queimadura e gelo quebrado seguem o Poder de quem fez.
(function(raiz){
'use strict';
// ---------- raridade: o orçamento de cada habilidade ----------
const RARIDADE=['Comum','Rara','Épica','Lendária'],CORR=[[206,198,214],[108,186,255],[204,132,255],[255,190,84]];
// 0-3 lançar, 4-7 girar, 8 Meteoro, 9 Cura, 10 Raio, 11 Casca, 12-14 escudos, 15 Punho
const DAS=[0,0,0,0,1,1,1,1,2,1,2,1,1,1,1,1],rarMagia=s=>s>23?2:s>19?1:DAS[s]??2,rarMistura=k=>{const [a,b]=k<1024?[k>>4,k&15]:[(k-1024)>>5,(k-1024)&31],q=rarMagia(a)+rarMagia(b);return q>2?3:q;};
// quanto rende, em % do Poder, com a magia na terceira forma. o robô (testes/robos/pesos.js) acha o peso de cada uma para cumprir isto
const ORCM={0:128,1:112,2:120,3:138,4:275,5:255,6:255,7:270,8:440,10:345,15:255,/* as do Cooperativo */20:300,21:275,22:265,23:260,26:390},ORCF=[300,480,700,950];
// cada forma rende perto de uma vez e meia a de baixo. a mistura cresce pela média das duas magias que a formam (kx de 0 a 8)
const CRESCE=[.42,.66,1,1.6,2.6],CRESCEF=[.42,.54,.66,.83,1,1.3,1.6,2.1,2.6],FORMAF=[1,1.35,1.8];
// quem prende, congela ou cega já ganha de outro jeito
const CONTROLE=/^(Lama|Vapor|Areia|Gelo|Era do gelo|Nevasca|Mão do fundo|Tempestade de areia|Punho de lodo|Areia movediça|Lamaçal|Pântano)$/;
const alvoMagia=(s,n)=>ORCM[s]*CRESCE[n-1],alvoMistura=(k,n,nome)=>ORCF[rarMistura(k)]*FORMAF[n-1]*(CONTROLE.test(nome)?.88:1);
// ---------- quem ataca ----------
const PODERN=.030,poder=(nivel,mais=0)=>Math.round(100*(1+PODERN*nivel)*(1+mais));
// ---------- quem apanha: o inimigo tem nível, e vida e golpe crescem por ele ----------
// multiplica passo a passo, sem Math.pow: a conta tem de dar igual em qualquer aparelho. nível quebrado fica no meio dos dois
const sobe=(v,k,n)=>{n=Math.max(0,n);const i=Math.floor(n);for(let q=0;q<i;q++)v*=k;return v*(1+(k-1)*(n-i));},vidaIn=n=>sobe(.77,1.0925,n),golpeIn=n=>sobe(.545,1.073,n);
// no duelo, um contra um, fogo e vento perdem o que valem contra grupo, e pedra acerta quase sempre. medido por testes/robos/duelo.js
// duelo: quanto vale o golpe de cada elemento e o freio geral, por nível médio da luta. medido por robôs iguais (testes/robos/duelo.js acerta)
const DUELO={nivel:[1,4,10,25],el:[[1.45,.95,1.35,.78],[1.45,.95,1.35,.78],[1.45,.95,1.35,.78],[1.45,.95,1.35,.78]],base:[.30,.28,.24,.24]};
function duelo(n){const V=DUELO.nivel;let i=0;while(i<V.length-2&&n>V[i+1])i++;const u=n<=V[i]?0:n>=V[i+1]?1:(n-V[i])/(V[i+1]-V[i]),m=(a,b)=>a+(b-a)*u;return{el:DUELO.el[i].map((x,k)=>m(x,DUELO.el[i+1][k])),base:m(DUELO.base[i],DUELO.base[i+1])};}
// nível dos inimigos em cada parte da história: celas, cisterna, bosque e forja, Avesso, biblioteca, trono
const NIVEIS=[2,6,10,15,18,21];
const api={RARIDADE,CORR,DAS,rarMagia,rarMistura,ORCM,ORCF,CRESCE,CRESCEF,FORMAF,CONTROLE,alvoMagia,alvoMistura,PODERN,poder,vidaIn,golpeIn,DUELO,duelo,NIVEIS};
if(typeof module!=='undefined')module.exports=api;raiz.Conta=api;
})(typeof globalThis!=='undefined'?globalThis:this);
