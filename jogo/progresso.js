// PROGRESSO — níveis feitos de pedaços de alma, pisos, marcos e pontos de habilidade. Só regras, sem tela.
(function(raiz){
'use strict';
const N=typeof require!=='undefined'&&typeof module!=='undefined'?require('./nucleo.js'):raiz.Nucleo;
const MAX=40;
const precisa=n=>10+2*n;                       // pedaços para sair do nível n: 10, 12, 14…
const PISOS=[0,3,6,10,15,20,26,33,40];         // chegou aqui, não cai mais abaixo
const TITULOS=['Centelha','Aprendiz','Errante','Artesão','Duelista','Mestre','Sábio','Lenda','Último'];
const MARCOS={2:'elemento',9:'elemento',18:'elemento',40:'arquimago'}; // para entrar nestes níveis é preciso vencer um guardião
const piso=n=>{let p=0;for(const x of PISOS)if(n>=x)p=x;return p;},titulo=n=>TITULOS[PISOS.indexOf(piso(n))];
const lim=(v,a,b)=>v<a?a:v>b?b:v;
const ganho=(eu,ele,seq=0)=>lim(3+(ele-eu),1,6)+(seq>=3?1:0),perda=(eu,ele)=>lim(2-(ele-eu),1,4);
// habilidades: efeito pequeno por ponto. el -1 = corpo, vale com qualquer elemento
const HAB=[
 ['casca',-1,'Casca grossa',5,'+4 de vida',(t,r)=>t.vida+=4*r],['pulmao',-1,'Pulmão',5,'+4 de fôlego',(t,r)=>t.fol+=4*r],['calma',-1,'Calma',5,'+3% de recuperação',(t,r)=>t.regen*=1+.03*r],['passo',-1,'Pé leve',4,'+1,5% de velocidade',(t,r)=>t.vel*=1+.015*r],
 ['brasa',0,'Brasa teimosa',4,'+12% de queimadura',(t,r)=>t.queima*=1+.12*r],['soco',0,'Soco quente',4,'+5% na rajada',(t,r)=>t.raj*=1+.05*r],['arranque',0,'Arranque',3,'+6% de esquiva',(t,r)=>t.esq*=1+.06*r],
 ['corrente',1,'Correnteza',4,'+8% de empurrão',(t,r)=>t.empurra*=1+.08*r],['mare',1,'Maré',4,'-3% de gasto',(t,r)=>t.custo*=1-.03*r],['onda',1,'Onda longa',3,'+6% de esquiva',(t,r)=>t.esq*=1+.06*r],
 ['assobio',2,'Assobio',4,'+5% na rajada',(t,r)=>t.raj*=1+.05*r],['pluma',2,'Pluma',4,'+2% de velocidade',(t,r)=>t.vel*=1+.02*r],['salto',2,'Salto alto',3,'+6% de esquiva',(t,r)=>t.esq*=1+.06*r],
 ['pedra',3,'Pedra velha',4,'+15% de dureza',(t,r)=>t.bloco*=1+.15*r],['calo',3,'Calo',4,'-2,5% de dano sofrido',(t,r)=>t.res*=1-.025*r],['punho',3,'Punho pesado',3,'+3% de dano',(t,r)=>t.dano*=1+.03*r],
].map(([id,el,nome,max,txt,f])=>({id,el,nome,max,txt,f}));
const novo=()=>({v:1,nivel:0,ped:0,topo:0,pts:0,hab:{},els:[],seq:0,vit:0,der:0,combos:[],hist:0,licao:0,nome:'',cfg:{som:1,vibra:1,canhoto:0}});
// efeitos somados, um conjunto por elemento
function talentos(s){return[0,1,2,3].map(e=>{const t={...N.TAL};for(const h of HAB)if((h.el===-1||h.el===e)&&s.hab[h.id])h.f(t,s.hab[h.id]);return t;});}
function gasta(s,id){const h=HAB.find(h=>h.id===id);if(!h||s.pts<=0||(s.hab[id]||0)>=h.max||(h.el>=0&&!s.els.includes(h.el)))return false;s.hab[id]=(s.hab[id]||0)+1;s.pts--;return true;}
const marco=s=>s.nivel+1>s.topo?MARCOS[s.nivel+1]:null;  // guardião só na primeira vez
const cheio=s=>s.nivel<MAX&&s.ped>=precisa(s.nivel);
const guardiao=s=>cheio(s)&&!!marco(s);   // falta vencer o guardião para subir
function sobe(s){const ev=[];while(cheio(s)&&!marco(s))ev.push(um(s));return ev;}
function um(s){s.ped-=precisa(s.nivel);s.nivel++;const novoTopo=s.nivel>s.topo;if(novoTopo){s.topo=s.nivel;s.pts++;}return{t:'sobe',nivel:s.nivel,ponto:novoTopo,piso:PISOS.includes(s.nivel)};}
// resultado de um duelo; devolve o que aconteceu, para a tela contar
function resultado(s,venceu,ele,op={}){const ev=[];
  if(venceu){s.vit++;s.seq++;if(op.guardiao){ev.push(um(s));if(op.el!=null&&!s.els.includes(op.el)){s.els.push(op.el);ev.push({t:'elemento',el:op.el});}s.ped=Math.max(0,s.ped);return ev;}
    const g=ganho(s.nivel,ele,s.seq);const teto=marco(s)?precisa(s.nivel):1e9,antes=s.ped;s.ped=Math.min(teto,s.ped+g);ev.push({t:'ganha',n:s.ped-antes});ev.push(...sobe(s));if(guardiao(s))ev.push({t:'guardiao'});return ev;}
  s.der++;s.seq=0;let p=op.guardiao?3:perda(s.nivel,ele);const min=piso(s.nivel);ev.push({t:'perde',n:0});
  while(p>0){if(s.ped>=p){s.ped-=p;ev[0].n+=p;p=0;}else{ev[0].n+=s.ped;p-=s.ped;s.ped=0;if(s.nivel>min){s.nivel--;s.ped=precisa(s.nivel);ev.push({t:'desce',nivel:s.nivel});}else{ev.push({t:'piso'});p=0;}}}return ev;}
// ---------- quem está preso na sala ----------
// modelo: 1 chapéu, 2 capuz, 3 chifres | el preferido | estilo de luta
const GENTE=[
 ['Ysolda','ano 812',1,1,'cauteloso','Eu era parteira. Me chamaram de bruxa porque a criança viveu.','Vai com calma. Eu tenho todo o tempo do mundo.','Ah… que alívio, por um instante.'],
 ['Tomé','ano 1340',2,3,'muralha','Levantei metade de uma catedral. Ninguém lembra do meu nome.','Pode bater. Parede não reclama.','Rachou. Acontece com toda parede.'],
 ['Bianca','ano 1499',1,2,'atirador','Fica paradinho aí que eu nunca erro duas vezes.','Errei uma. Agora vai.','Tá, essa foi boa.'],
 ['Corvo','ano 990',2,0,'feroz','Você tem cheiro de pão. Que saudade de pão.','Sem ressentimento, hein?','Aproveita e me traz um pão quando sair.'],
 ['Irmã Lúcia','ano 1212',2,1,'equilibrado','Rezei cem anos. Depois comecei a treinar.','Deus me perdoa. Você, não sei.','Amém.'],
 ['Osvaldo','ano 1105',1,0,'equilibrado','Eu só queria acender o cachimbo.','E olha no que deu.','Pelo menos o cachimbo tá aceso.'],
 ['Nadir','ano 1258',2,2,'cauteloso','No deserto a gente aprende a ouvir o vento.','Ouviu? Ele tá do meu lado.','Hoje ele mudou de lado.'],
 ['Greta','ano 1431',1,3,'feroz','Já fui presa, julgada e queimada. Sobrou a raiva.','Chega mais perto!','Ainda sobrou um pouco.'],
 ['Pequeno Rui','ano 1377',2,2,'atirador','Não me chama de pequeno.','Eu avisei!','Tá bom, pode chamar.'],
 ['Mestre Aldo','ano 1066',1,1,'muralha','Dei aula por trinta anos. Você chegou atrasado.','Postura, menino!','Nota dez. Não acostuma.'],
 ['Zora','ano 1520',2,0,'feroz','Eu danço, você tenta acompanhar.','Um, dois, três e…','Você pisou no meu pé.'],
 ['O Mudo','ano ?',2,3,'cauteloso','…','…','…!'],
 ['Helga','ano 877',1,2,'equilibrado','Atravessei o mar num barco furado. Isto aqui é passeio.','Segura firme!','Homem ao mar.'],
 ['Doutor Pena','ano 1348',2,1,'atirador','Diga trinta e três.','Isto vai doer um pouco.','Hum. O paciente sou eu.'],
].map(([nome,ano,modelo,el,estilo,entra,luta,cai])=>({nome,ano,modelo,el,estilo,entra,luta,cai}));
const quantos=n=>n<2?1:n<9?2:n<18?3:4;
const pericia=n=>.25+n*.095;                    // esperteza do rival cresce com o nível dele
function rival(g,nivel,r){const els=[g.el];while(els.length<quantos(nivel)){const e=(r()*4)|0;if(!els.includes(e))els.push(e);}const t={...N.TAL,vida:nivel*1.1,fol:nivel*.8,dano:1+nivel*.004,regen:1+nivel*.004};return{...g,nivel,els,t,pericia:pericia(nivel)};}
// três convites: um mais fácil, um igual e um perigoso
function convites(s,r=Math.random){const l=GENTE.slice(),o=[];for(const d of [-1,0,2]){const g=l.splice((r()*l.length)|0,1)[0],n=lim(s.nivel+d+(d===2&&r()<.5?-1:0),0,MAX);o.push({...rival(g,n,r),ganha:ganho(s.nivel,n,s.seq+1),perde:perda(s.nivel,n)});}return o;}
function guardioes(s,r=Math.random){const n=s.nivel+1;if(marco(s)==='arquimago')return[{...rival({nome:'O Arquimago',ano:'fora do tempo',modelo:3,el:0,estilo:'feroz',entra:'Você veio terminar… ou me terminar?',luta:'De joelhos.',cai:'Então é assim que acaba. Obrigado, menino.'},MAX,r),pericia:4.2,el:null,corM:5}];
  const fala=['O fogo não obedece criança.','A água sempre acha o caminho. E você?','Você nem me viu chegar.','Daqui eu não saio.'];return[0,1,2,3].filter(e=>!s.els.includes(e)).map(e=>({...rival({nome:['Guardião da Brasa','Guardiã da Maré','Guardião do Vento','Guardiã da Rocha'][e],ano:'',modelo:3,el:e,estilo:['feroz','equilibrado','atirador','muralha'][e],entra:fala[e],luta:'Mostra o que você juntou.',cai:'Leva. Você mereceu.'},n+1,r),guardiao:true,els:[e]}));}
const api={marco,MAX,PISOS,MARCOS,TITULOS,HAB,GENTE,precisa,piso,titulo,ganho,perda,novo,talentos,gasta,cheio,guardiao,resultado,convites,guardioes,rival,quantos,pericia};
if(typeof module!=='undefined')module.exports=api;raiz.Progresso=api;
})(typeof globalThis!=='undefined'?globalThis:this);
