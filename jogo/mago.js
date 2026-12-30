// MAGO — o personagem do Infinito e do Duelo. Não é o Nico: a pessoa cria, ele começa do zero e cresce sem limite.
// O corpo não tem teto: cada ponto custa mais que o anterior. Magias e misturas têm fim, porque mudam de forma, mas batem em % do Poder.
(function(raiz){
'use strict';
const no=typeof require!=='undefined'&&typeof module!=='undefined',N=raiz.Nucleo||require('./nucleo.js'),CT=no?require('./conta.js'):raiz.Conta,BL=no?require('./bolsa.js'):raiz.Bolsa,G=no?require('./progresso.js'):raiz.Progresso,PD=no?require('./poderes.js'):raiz.Poderes;
const LIVRE=5; // os cinco primeiros pontos de cada parte do corpo custam 1, como na história
// multiplica passo a passo, sem Math.pow
const custoHab=r=>{if(r<LIVRE)return 1;let v=1;for(let i=LIVRE-1;i<r;i++)v*=1.1;return Math.ceil(v);};
// o que tem teto natural (andar, esquivar, aguentar) chega perto dele e nunca passa
const suave=(r,teto,meio)=>teto*r/(r+meio);
// o corpo não tem fim, então cada ponto rende pouco: doze pontos tiram uns 20% do dano sofrido, e trinta uns 32%
const EFEITO={vida:(n,r)=>(100+8*n)*(1+.04*r),dano:(n,r)=>(1+CT.PODERN*n)*(1+.028*r),fol:r=>5*r,regen:r=>1+suave(r,2,30),res:(n,r)=>(1-suave(n,.20,80))*(1-suave(r,.60,24)),vel:r=>1+suave(r,.42,22),arr:r=>1-suave(r,.75,6),esq:r=>1+suave(r,.55,22)};
const h_=(s,id)=>s.hab[id]||0;
function talentos(s){const n=s.nivel,t={...N.TAL,vida:Math.round(EFEITO.vida(n,h_(s,'casca')))-100,dano:EFEITO.dano(n,h_(s,'punho')),fol:EFEITO.fol(h_(s,'pulmao')),regen:EFEITO.regen(h_(s,'calma')),res:EFEITO.res(n,h_(s,'calo')),vel:EFEITO.vel(h_(s,'passo')),arr:EFEITO.arr(h_(s,'passo')),esq:EFEITO.esq(h_(s,'salto'))};return[0,1,2,3].map(()=>({...t}));}
// ---------- pontos ----------
// uma reserva só para magia e corpo: a pessoa escolhe onde põe. quem põe dois terços na magia fecha o primeiro elemento perto do nível 80 e o segundo perto
// do 160, com o corpo em dia. só na magia fecha antes, mas chega fraco. o corpo não tem fim, então ponto nunca sobra. a conta está em testes/mago.test.js
const pontos=n=>n<2?7:n<=80?5+Math.floor(n*.85):73+Math.floor((n-80)*.36),/* a parte que um robô guarda para o corpo */cota=n=>n<2?3:2+Math.floor(n*.30),velho_=n=>n<2?6:4+(n>>1);
const soma_=f=>{const c=[0];return n=>{for(let i=c.length;i<=n;i++)c[i]=c[i-1]+f(i);return c[Math.max(0,n)];};},tot=soma_(pontos),totV=soma_(velho_);
const precisa=n=>n<=25?Math.round(14+6*n+.55*n*n+.06*n*n*n):Math.round(1445+40*(n-25)+.45*(n-25)*(n-25));
function ganha(s,x){let sobe=0;s.ped+=x;while(s.ped>=precisa(s.nivel)){s.ped-=precisa(s.nivel);s.nivel++;sobe++;s.topo=Math.max(s.topo,s.nivel);s.pts+=pontos(s.nivel);}return sobe;}
// ---------- os ramos do corpo: cada parte abre dois efeitos no ponto 10 e mais três no 25. nenhum tem fim ----------
// [id, nome, o que faz, valor em r pontos, como se lê]. o motor lê os valores em m.ra (nucleo.js)
const ABRE=[10,10,25,25,25],pc_=v=>Math.round(v*1000)/10+'%',sg_=v=>Math.round(v/3)/10+' s',RAMOS={
 casca:[['volta','Sangue quente','Sem levar golpe, a vida volta aos poucos',r=>suave(r,.030,14),v=>pc_(v)+' por s'],['fim','Último fôlego','Com pouca vida, sofre menos dano',r=>suave(r,.50,10),v=>'-'+pc_(v)],['colhe','Colheita','Cada inimigo vencido devolve vida',r=>suave(r,.03,14),pc_],['sobra','Vida de sobra','A cura que passa do máximo vira proteção',r=>suave(r,.60,10),v=>'até '+pc_(v)],['batida','Batida forte','Ao cair da metade, joga todo mundo longe',r=>.6+.12*r,pc_]],
 punho:[['remata','Fim de linha','Bate mais em quem está quase caindo',r=>.03*r,v=>'+'+pc_(v)],['abre','Primeiro golpe','Bate mais em quem ainda não apanhou',r=>.05*r,v=>'+'+pc_(v)],['dobro','Mão pesada','O golpe em dobro fica mais forte',r=>.06*r,v=>'+'+pc_(v)],['osso','Quebra-osso','Bate mais em chefe',r=>.025*r,v=>'+'+pc_(v)],['embalo','Embalo','Cada acerto seguido soma força',r=>suave(r,.05,16),v=>'+'+pc_(v)+' cada']],
 pulmao:[['cheio','Peito cheio','Com muita mana, bate mais',r=>.02*r,v=>'+'+pc_(v)],['raspa','Raspa do fundo','Com pouca mana, magia custa menos',r=>suave(r,.60,10),v=>'-'+pc_(v)],['guarda','Carga guardada','Às vezes lança sem gastar a carga',r=>suave(r,.40,14),pc_],['jato','Sopro comprido','Os jatos batem mais',r=>.03*r,v=>'+'+pc_(v)],['bebe','Transborda','Cada inimigo vencido devolve mana',r=>suave(r,24,12),v=>'+'+Math.round(v)]],
 calma:[['chao','Pé no chão','Parado, sofre menos dano',r=>suave(r,.40,10),v=>'-'+pc_(v)],['olho','Olho parado','Parado, bate mais',r=>.025*r,v=>'+'+pc_(v)],['leve','Mão leve','As misturas custam menos',r=>suave(r,.55,12),v=>'-'+pc_(v)],['eco','Eco baixo','As misturas acontecem de novo, fracas',r=>suave(r,.50,16),pc_],['espera','Paciência','Dez segundos sem apanhar: o próximo golpe vem forte',r=>.10*r,v=>'+'+pc_(v)]],
 calo:[['casco','Casco','Às vezes o golpe não faz nada',r=>suave(r,.25,14),pc_],['teima','Teimoso','Fica menos tempo preso, tonto ou gelado',r=>suave(r,1.4,10),v=>'-'+pc_(v/(1+v))],['troco','Troco','Depois de apanhar, bate mais por três segundos',r=>.04*r,v=>'+'+pc_(v)],['dura','Escudo grosso','Escudo e casca aguentam mais golpes',r=>1+Math.floor(r/4),v=>'+'+v],['fria','Pele fria','Quem bate de perto fica lento',r=>Math.round(suave(r,150,8)),sg_]],
 passo:[['vento','Vento nas costas','Correndo, sofre menos dano',r=>suave(r,.35,10),v=>'-'+pc_(v)],['quente','Corrida quente','Correndo, bate mais',r=>.02*r,v=>'+'+pc_(v)],['rastro','Rastro','Correndo, deixa o seu elemento no chão',r=>.10+.03*r,pc_],['faro','Faro','Acha mais ouro nas hordas',r=>suave(r,1,30),v=>'+'+pc_(v)],['pressa','Pressa','Lança uma magia atrás da outra mais rápido',r=>suave(r,.45,12),v=>'+'+pc_(v)]],
 salto:[['vulto','Vulto','Depois da esquiva, nada acerta por um instante',r=>Math.round(2+suave(r,20,10)),sg_],['estalo','Estalo','A esquiva machuca quem está perto',r=>.25+.05*r,pc_],['ufa','Ufa!','Escapar de um golpe na hora certa cura',r=>suave(r,.07,12),pc_],['gato','Fôlego de gato','E também devolve mana',r=>suave(r,36,10),v=>'+'+Math.round(v)],['raio','Pé de raio','A esquiva solta um raio no mais perto',r=>.30+.06*r,pc_]]};
const RAMO={};for(const h in RAMOS)RAMOS[h].forEach(([id,n,x,v,le],q)=>{RAMO[id]={id,h,q,n,x,v,le,abre:ABRE[q]};});
const custoRamo=r=>custoHab(r+3)+1,podeRamo=(s,id)=>{const R=RAMO[id];return!!R&&h_(s,R.h)>=R.abre;};
// de cada parte do corpo só dois efeitos ficam acesos: dá para ter os cinco, e escolher quais dois usar é a graça. at: os escolhidos.
// parte sem escolha (ficha antiga, robô) usa os dois mais fortes
const ATIVOS=2,ativosDe=(ra,at)=>{const l=[];for(const h in RAMOS){const tem=RAMOS[h].map(q=>q[0]).filter(id=>(ra?.[id]|0)>0),e=(at||[]).filter(id=>tem.includes(id)).slice(0,ATIVOS);l.push(...(e.length||(at||[]).includes('-'+h)?e:tem.sort((a,b)=>ra[b]-ra[a]).slice(0,ATIVOS)));}return l;};
const ramosDe=(ra,at)=>{const o={};for(const id of ativosDe(ra,at))o[id]=RAMO[id].v(ra[id]);return o;};
// acende ou apaga. com dois acesos, o que entrou primeiro dá o lugar
function acende(s,id){const R=RAMO[id];if(!R||!((s.ra?.[id]|0)>0))return false;const l=ativosDe(s.ra,s.at),daqui=l.filter(q=>RAMO[q].h===R.h),fora=l.filter(q=>RAMO[q].h!==R.h),n=daqui.includes(id)?daqui.filter(q=>q!==id):[...daqui,id].slice(-ATIVOS);/* tudo apagado também é escolha: fica marcado com um traço */s.at=[...fora,...(n.length?n:['-'+R.h]),...(s.at||[]).filter(q=>q[0]==='-'&&q!=='-'+R.h)];return true;}
function gasta(s,id){if(RAMO[id]){const r=s.ra?.[id]|0,c=custoRamo(r);if(!podeRamo(s,id)||(s.pts|0)<c)return false;s.pts-=c;const l=ativosDe(s.ra,s.at),m=l.filter(q=>RAMO[q].h===RAMO[id].h);(s.ra=s.ra||{})[id]=r+1;/* o recém-aberto já entra aceso se há lugar */if(!r){const t=(s.at||[]).filter(q=>q[0]==='-'&&q!=='-'+RAMO[id].h);s.at=[...l,...(m.length<ATIVOS?[id]:[]),...t];}return true;}const c=custoHab(h_(s,id));if(!G.HAB.some(h=>h.id===id)||(s.pts|0)<c)return false;s.pts-=c;s.hab[id]=h_(s,id)+1;return true;}
// ---------- aprender símbolos ----------
// todo mundo nasce com o disparo e a defesa do seu elemento
const defesa=e=>e===3?11:12+e,tipo=i=>i>23?6:i>19?5:i===15?4:i>11?3:i>>2,CUSTA=[4,6,14,3,9,20,30],VELHA=[4,3,5,3,4,5,6],tem16=i=>N.SIMBOLOS.includes(i);
// cada um é de um elemento. no nível 80, quando o primeiro está completo, escolhe um segundo, para sempre, e não passa disso: é o que faz um mago ser diferente do outro.
// é surpresa: antes da hora nenhuma tela mostra os outros elementos
const SEGUNDO=80,cabem=nivel=>nivel>=SEGUNDO?2:1;
// devolve {custo, nivel}: o que falta para aprender o símbolo i. do próprio elemento é mais cedo e mais barato
function pede(s,i){const e=i&3,tem=s.els.includes(e),k=tipo(i),casa=e===s.casa;if(!tem){if(s.els.length>1)return{custo:0,nivel:0,cheio:1};return k===0?{custo:4,nivel:SEGUNDO}:{custo:0,nivel:0,antes:e};}const b=casa?0:SEGUNDO;return{custo:CUSTA[k],nivel:b+[0,4,14,1,8,24,40][k]};}
function aprende(s,i){if(!tem16(i)||s.sim[i])return false;const q=pede(s,i);if(q.cheio||q.antes!=null||s.nivel<q.nivel||s.pts<q.custo)return false;s.pts-=q.custo;s.sim[i]=1;s.mag[i]=1;if(!s.els.includes(i&3))s.els.push(i&3);return true;}
// ---------- subir de forma: cada passo custa mais que o anterior, e a conta não é redonda de propósito ----------
const PASSO=[[1,2],[3,3,5],[5,7,8,11],[13,14,18,20,26]],PESO=[1,1.15,1.35,1,1.2,1.45,1.6],NIVELM=[0,3,14,32,56],NIVELX=[0,18,46];
const custoP=(i,n,p)=>Math.max(1,Math.round(PASSO[n-1][p]*PESO[tipo(i)]*(1+((i*7+n*5+p*3)%5-2)*.05))),custoMag=(s,i)=>{const n=s.mag[i]||1;return n>4?0:custoP(i,n,Math.min(PASSO[n-1].length-1,s.mp[i]|0));};
const custoF_=(k,f)=>Math.round((f<2?9:24)*(1+.32*CT.rarMistura(+k))),custoFus=(s,k)=>custoF_(k,G.formaDe(s,k));
// o segundo elemento recomeça do zero, oitenta níveis depois
const pedeMag=(s,i)=>{const n=s.mag[i]||1;if(n>4||(s.mp[i]|0)+1<G.passos(n))return 0;const v=NIVELM[n]+((i&3)===s.casa?0:SEGUNDO);return s.nivel<v?v:0;},pedeFus=(s,k)=>{const n=G.formaDe(s,k);if(n>2)return 0;const v=NIVELX[n]+(N.parDe(+k).every(i=>(i&3)===s.casa)?0:SEGUNDO);return s.nivel<v?v:0;};
// quanto uma ficha já gastou, na conta nova e na antiga (tudo custava pouco e saía do mesmo lugar)
function gastoM(f){let v=0,a=0;const sim=Array.isArray(f.sim)?f.sim:Object.keys(f.sim||{}).map(Number);for(const i of sim){if(!tem16(i))continue;const n=f.mag?.[i]||1;for(let q=1;q<n;q++)for(let p=0;p<PASSO[q-1].length;p++){v+=custoP(i,q,p);a++;}if(n<5)for(let p=0;p<Math.min(PASSO[n-1].length-1,f.mp?.[i]|0);p++){v+=custoP(i,n,p);a++;}if(i!==f.casa&&i!==defesa(f.casa)){v+=CUSTA[tipo(i)];a+=VELHA[tipo(i)];}}for(const k in f.fm||{})for(let q=1;q<f.fm[k];q++){v+=custoF_(k,q);a++;}return[v,a];}
function gastoC(f){let v=0;for(const id in f.hab||{})for(let r=0;r<f.hab[id];r++)v+=custoHab(r);for(const id in f.ra||{})for(let r=0;r<f.ra[id];r++)v+=custoRamo(r);return v;}
// quem vem de antes não perde nada do que já tem. o que passou da conta de hoje fica anotado em leg, e daí em diante ganha como todo mundo.
// ec 1 é de quando magia e corpo tinham reservas separadas (0.16.0): as duas se juntam
function migra(s){if(s.ec>1)return 0;s.ra=s.ra||{};const g=gastoM(s)[0]+gastoC(s),t=tot(s.nivel);if(s.ec){const l=s.leg||[0,0];s.pts=Math.max((s.pts|0)+(s.ptc|0),t+l[0]+l[1]-g);}else{s.leg=[Math.max(0,g-t),0];s.pts=Math.max(0,t-g);}delete s.ptc;s.ec=2;return 1;}
// quem é de antes dessa regra e tem elemento demais volta ao seu, escolhe de novo o segundo e recebe cada ponto que gastou nos outros. devolve se mudou
function acerta(s){if(s.els.length<=cabem(s.nivel))return 0;const fora=i=>tem16(i)&&(i&3)!==s.casa;for(const c of Object.keys(s.sim)){const i=+c;if(!fora(i))continue;delete s.sim[i];delete s.mag[i];delete s.mp[i];}
  for(const l of [s.fus,s.fm])for(const k of Object.keys(l))if(N.parDe(+k).some(fora))delete l[k];for(const c in s.qd||{})if(s.qd[c].some(fora))delete s.qd[c];if(s.qua)s.qua=s.qua.filter(r=>r&&!r.some(fora));s.els=[s.casa];s.ec=0;migra(s);return 1;}
// ---------- nascer ----------
const CARAS=6,CORES=6,limpa=n=>String(n||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,12);
function novo({nome,el=0,cara=0,cor=0}={}){const s={...G.novo(),on:1,nome:limpa(nome)||'Mago',casa:el&3,cara:(cara|0)%CARAS,cor:(cor|0)%CORES,nivel:1,topo:1,pts:pontos(1),ra:{},leg:[0,0],ec:2,hist:1};s.els=[s.casa];for(const i of [s.casa,defesa(s.casa)]){s.sim[i]=1;s.mag[i]=1;}return s;}
// o que ele leva da bolsa para baixo: o cajado na mão, as poções do cinto e a chama engarrafada
const mochila=b=>{const a=b&&b.armas?.find(q=>q.u===b.usa);return{arma:a?{b:a.b,m:a.m,c:a.c.slice(),s:BL.lugares(a)}:null,rou:b&&b.ves&&BL.ROU[b.ves]?b.ves:'',cab:b&&BL.CAB[b.vca??b.ves]?b.vca??b.ves:'',rm:b&&b.ves?b.rf?.[b.ves]|0:0,cm:b?b.cf?.[b.vca??b.ves]|0:0,poc:b?Math.min(BL.LEVA,b.poc|0):0,cha:b&&b.chama>0?1:0,pod:b&&b.podU||''};};
// só o que a luta precisa saber dele: é isto que viaja pela rede
const ficha=s=>({nome:s.nome,casa:s.casa,cara:s.cara,cor:s.cor|0,nivel:s.nivel,hab:{...s.hab},ra:{...(s.ra||{})},at:(s.at||[]).slice(),leg:(s.leg||[0,0]).slice(),els:s.els.slice(),sim:Object.keys(s.sim).map(Number).filter(tem16),mag:{...s.mag},mp:{...s.mp},fm:{...s.fm},...mochila(s.bolsa)});
// uma ficha é possível? soma o que ela gastou e compara com o que o nível dá. barra número inventado
function confere(f){const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;if(!f||!int(f.nivel,1,100000)||!int(f.casa,0,3)||!int(f.cara,0,CARAS-1)||!int(f.cor,0,CORES-1)||typeof f.nome!=='string'||!Array.isArray(f.els)||!Array.isArray(f.sim)||f.arma!=null&&!BL.boa(f.arma)||f.rou&&!(typeof f.rou==='string'&&Object.hasOwn(BL.ROU,f.rou)&&f.nivel>=BL.ROU[f.rou].nv)||f.cab&&!(typeof f.cab==='string'&&Object.hasOwn(BL.CAB,f.cab)&&f.nivel>=BL.CAB[f.cab].nv)||!int(f.rm|0,0,BL.MAXM)||!int(f.cm|0,0,BL.MAXM)||!int(f.poc|0,0,BL.LEVA)||!int(f.cha|0,0,1)||f.pod&&!(typeof f.pod==='string'&&Object.hasOwn(PD.POD,f.pod))||f.els.length>cabem(f.nivel)||f.sim.length>N.SIMBOLOS.length||f.leg!=null&&!(Array.isArray(f.leg)&&f.leg.length===2&&f.leg.every(v=>int(v,0,6000))))return false;const nv=Math.min(f.nivel,4000),leg=f.leg||[0,0];
  for(const id in f.hab||{}){if(!G.HAB.some(h=>h.id===id)||!int(f.hab[id],0,600))return false;}
  for(const id in f.ra||{})if(!RAMO[id]||!int(f.ra[id],0,600)||f.ra[id]>0&&!((f.hab?.[RAMO[id].h]|0)>=RAMO[id].abre))return false;if(f.at!=null&&!(Array.isArray(f.at)&&f.at.length<=ATIVOS*7&&f.at.every(q=>typeof q==='string'&&(RAMO[q]||q[0]==='-'&&RAMOS[q.slice(1)]))))return false;if(leg[1]>totV(nv))return false;
  if(new Set(f.els).size!==f.els.length||!f.els.every(e=>int(e,0,3))||!f.els.includes(f.casa)||new Set(f.sim).size!==f.sim.length)return false;
  for(const i of f.sim){if(!tem16(i)||!f.els.includes(i&3))return false;const n=f.mag&&f.mag[i]||1;if(!int(n,1,5))return false;}
  for(const k in f.fm||{}){if(!N.FUSOES[k]||!int(f.fm[k],1,3))return false;}const [m,a]=gastoM(f);return m+gastoC(f)<=tot(nv)+leg[0]+leg[1]+1&&(!leg[0]||a<=totV(nv)+1);}
// força de luta num número só, para juntar gente parecida
const forca=f=>{const t=talentos({nivel:f.nivel,hab:f.hab||{}})[0];let m=0;for(const i of f.sim)m+=(f.mag[i]||1);let e=0;for(const k in f.fm||{})e+=f.fm[k]-1;return Math.round(100*Math.sqrt(t.dano*(100+t.vida)/100/t.res)*(1+.02*m+.004*Math.min(60,e)));};
// a cor da roupa: a que ele comprou, a que escolheu ao nascer, ou a do elemento
const manto=f=>f.rou&&BL.ROU[f.rou]?BL.ROU[f.rou].manto:f.cor?3+f.cor:f.casa;
// põe o mago na luta. bon: bênçãos da partida {id: quantas}
function entra(L,f,o={}){const T=talentos({nivel:f.nivel,hab:f.hab||{}}),B=o.bon||{},bn={el:[0,0,0,0],crit:0,reac:0,fus:0,suga:0,eco:0,furia:0},don={};bn.el[f.casa]+=.15;for(const id in B){const b=BENCAO[id];if(b&&b.f)for(const t of T)b.f(t,B[id],bn,don,t===T[0]);}const ra=ramosDe(f.ra,f.at);BL.veste(f.arma,T,bn,don,f.casa,ra);if(f.rou)BL.vesteR(f.rou,T,bn,don,f.casa,BL.ROU,f.rm|0,ra);if(f.cab)BL.vesteR(f.cab,T,bn,don,f.casa,BL.CAB,f.cm|0,ra);
  const m=L.entra({x:o.x,y:o.y,time:o.time||0,modelo:8+f.cara,fixa:manto(f),els:f.els.slice(),T,mag:f.mag,don,mira:o.mira??48,nome:f.nome});m.eu_=1;m.mp=f.mp||{};m.mf=f.fm||{};m.cp=G.corpo({hab:f.hab||{}});m.ra=ra;if(m.ra.eco)bn.eco=Math.max(bn.eco,m.ra.eco);if(m.ra.dobro)bn.crit+=.05;m.sabe=f.sim;m.casa=m.capa=f.casa;m.caj=f.arma||null;m.rou=f.rou||'';m.cab=f.cab||'';m.pod=f.pod||'';m.cdpod=0;m.el=f.casa;m.t=m.T[m.el];m.bn=bn;m.almas={tome:B.guarda?1:0};m.viu=1;return m;}
// gasta como gente: aprende o que dá, sobe magia, e o resto no corpo e nas misturas. b: quanto da reserva fica para o corpo. devolve o que sobrou disso
function investe(s,r,b=0){b=Math.min(b,s.pts);const M=f=>{s.pts-=b;const x=f();s.pts+=b;return x;},C=f=>{const m=s.pts-b;s.pts=b;const x=f();b=s.pts;s.pts+=m;return x;};let k=0;while(k++<3000){const q=r();let fez=0;if(q<.30)for(let i=0,j=(r()*16)|0;i<16;i++){const z=(i+j)&15;if(M(()=>aprende(s,z))){fez=1;break;}}if(!fez&&q<.55){const l=Object.keys(s.sim).map(Number),z=l[(r()*l.length)|0];fez=M(()=>G.sobeMag(s,z));}if(!fez&&q<.70){const k=G.TODASF.filter(k=>N.parDe(k).every(i=>s.sim[i])&&G.formaDe(s,k)<3);if(k.length){const z=k[(r()*Math.min(8,k.length))|0];s.fus[z]=1;fez=M(()=>G.sobeFus(s,z));}}if(!fez&&q>.45){const h=['casca','punho','casca','punho','calo','calma','pulmao'][(r()*7)|0];fez=C(()=>gasta(s,h));if(!fez||r()<.25){const l=RAMOS[h].map(q=>q[0]).filter(q=>podeRamo(s,q));if(l.length){const z=l[(r()*l.length)|0];C(()=>gasta(s,z));}}}if(!s.pts)break;}return b;}
// um mago de robô: nasce no nível pedido e gasta os pontos sozinho. a mesma semente dá sempre o mesmo
const NOMES=['Aldo','Brisa','Cael','Dora','Enzo','Flora','Guto','Helga','Ivo','Juno','Kira','Lenor','Mirna','Nilo','Odete','Pavel','Quim','Rute','Saulo','Tarsa','Ugo','Vera','Wando','Xênia','Yuri','Zilda','Bruno','Célia','Davi','Elza'];
function robo(sem,nv,el){const r=N.sorteio(sem|0),s=novo({nome:NOMES[(r()*NOMES.length)|0],el:el??(r()*4|0),cara:(r()*CARAS)|0,cor:(r()*CORES)|0});let b=investe(s,r,cota(1));for(let n=2;n<=nv;n++){s.nivel=n;s.topo=n;s.pts+=pontos(n);b=investe(s,r,b+cota(n));}return s;}
// ---------- bênçãos: o que o chefe de cada seção deixa. somam sem limite, menos as que mudam o jeito de jogar, que são uma vez só ----------
// f(talentos, quantas, bônus, dons, primeira vez) · r raridade · u única
const B_=[
 ['forca','Punho cheio','+12% de Poder',0,(t,n)=>{t.dano*=1+.12*n;}],
 ['vigor','Coração grande','+15% de vida',0,(t,n)=>{t.vida=Math.round((100+t.vida)*(1+.15*n))-100;}],
 ['folego','Fôlego fundo','+20 de mana, e ela volta mais rápido',0,(t,n)=>{t.fol+=20*n;t.regen*=1+.08*n;}],
 ['pele','Pele dura','Sofre 7% menos dano',0,(t,n)=>{for(let i=0;i<n;i++)t.res*=.93;}],
 ['pe','Pé no vento','Anda mais rápido',0,(t,n)=>{t.vel*=1+suave(n,.30,4);}],
 ['b0','Sangue de brasa','+25% de dano de fogo',0,(t,n,b,d,u)=>{if(u)b.el[0]+=.25*n;}],
 ['b1','Sangue de maré','+25% de dano de água',0,(t,n,b,d,u)=>{if(u)b.el[1]+=.25*n;}],
 ['b2','Sangue de vento','+25% de dano de vento e raio',0,(t,n,b,d,u)=>{if(u)b.el[2]+=.25*n;}],
 ['b3','Sangue de rocha','+25% de dano de pedra',0,(t,n,b,d,u)=>{if(u)b.el[3]+=.25*n;}],
 ['mist','Duas mãos','+18% de dano nas misturas',1,(t,n,b,d,u)=>{if(u)b.fus+=.18*n;}],
 ['reac','Faísca e palha','Elementos que se encontram machucam 40% mais',1,(t,n,b,d,u)=>{if(u)b.reac+=.40*n;}],
 ['crit','Mão certeira','8% de chance de bater em dobro',1,(t,n,b,d,u)=>{if(u)b.crit+=suave(n,.60,6.5);}],
 ['quarta','Mão cheia','Todo símbolo acende uma carga a mais',1,(t,n,b,d)=>{d.quarta=1;},1],
 ['longo','Fôlego de fole','Jatos vão mais longe e duram mais',1,(t,n,b,d)=>{d.longo=1;d.leve=1;},1],
 ['lasca','Estilhaço','Disparos se partem em dois quando acertam',1,(t,n,b,d)=>{d.lasca=1;},1],
 ['ricochete','Teimosia','Disparos quicam uma vez na parede',1,(t,n,b,d)=>{d.ricochete=1;},1],
 ['manto','Contragolpe','Depois de esquivar, o próximo disparo bate dobrado',1,(t,n,b,d)=>{d.manto=1;},1],
 ['mare','Mistura larga','Misturas de disparo pegam uma área maior',1,(t,n,b,d)=>{d.mare=1;},1],
 ['suga','Sede','Parte do dano que você causa vira vida',2,(t,n,b,d,u)=>{if(u)b.suga+=.012*n;}],
 ['furia','Fúria','Cada inimigo vencido na horda dá +2% de Poder',2,null],
 ['guarda','Guarda-costas','De tempos em tempos, um golpe inteiro não te acerta',2,null,1],
 ['chama','Chama reserva','Levanta sozinho uma vez a cada seção',2,null],
 ['eco','Eco','Toda mistura acontece de novo, mais fraca',3,(t,n,b,d,u)=>{if(u)b.eco=.35+suave(n-1,.45,3);}],
 ['gigante','Sangue de gigante','+25% de Poder e +25% de vida',3,(t,n)=>{t.dano*=1+.25*n;t.vida=Math.round((100+t.vida)*(1+.25*n))-100;}],
 ['mestre','Mestre','+20% de dano e +12% nas misturas',3,(t,n,b,d,u)=>{if(u){for(let e=0;e<4;e++)b.el[e]+=.20*n;b.fus+=.12*n;}}]];
const BENCAO={},BENCAOS=B_.map(([id,n,x,r,f,u])=>BENCAO[id]={id,n,x,r,f,u:u?1:0});
// três ofertas diferentes. seções mais fundas trazem mais raridade; elemento que ele não usa não aparece
function oferta(semente,f,B,secao){const r=N.sorteio(semente|0),peso=b=>[10,6,1.6+secao*.18,.35+secao*.09][b.r],l=BENCAOS.filter(b=>!(b.u&&B[b.id])&&!(/^b\d$/.test(b.id)&&!f.els.includes(+b.id[1]))),o=[];while(o.length<3&&l.length){let t=0;for(const b of l)t+=peso(b);let q=r()*t,i=0;while(i<l.length-1&&(q-=peso(l[i]))>0)i++;o.push(l.splice(i,1)[0].id);}return o;}
const api={manto,RAMOS,RAMO,ABRE,custoRamo,podeRamo,ramosDe,ativosDe,acende,ATIVOS,tot,cota,custoMag,custoFus,custoP,custoF_,pedeMag,pedeFus,gastoM,gastoC,migra,NIVELM,NIVELX,CARAS,CORES,LIVRE,EFEITO,custoHab,suave,talentos,pontos,precisa,ganha,gasta,SEGUNDO,pede,aprende,acerta,limpa,novo,ficha,mochila,confere,forca,entra,investe,robo,NOMES,BENCAO,BENCAOS,oferta};
if(typeof module!=='undefined')module.exports=api;raiz.Mago=api;
})(typeof globalThis!=='undefined'?globalThis:this);
