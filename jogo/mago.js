// MAGO — o personagem do Infinito e do Duelo. Não é o Nico: a pessoa cria, ele começa do zero e cresce sem limite.
// O corpo não tem teto: cada ponto custa mais que o anterior. Magias e misturas têm fim, porque mudam de forma, mas batem em % do Poder.
(function(raiz){
'use strict';
const no=typeof require!=='undefined'&&typeof module!=='undefined',N=raiz.Nucleo||require('./nucleo.js'),CT=no?require('./conta.js'):raiz.Conta,BL=no?require('./bolsa.js'):raiz.Bolsa,G=no?require('./progresso.js'):raiz.Progresso;
const LIVRE=5; // os cinco primeiros pontos de cada parte do corpo custam 1, como na história
// multiplica passo a passo, sem Math.pow
const custoHab=r=>{if(r<LIVRE)return 1;let v=1;for(let i=LIVRE-1;i<r;i++)v*=1.1;return Math.ceil(v);};
// o que tem teto natural (andar, esquivar, aguentar) chega perto dele e nunca passa
const suave=(r,teto,meio)=>teto*r/(r+meio);
const EFEITO={vida:(n,r)=>(100+8*n)*(1+.05*r),dano:(n,r)=>(1+CT.PODERN*n)*(1+.035*r),fol:r=>r<=5?8*r:15+5*r,regen:r=>1+suave(r,2,20),res:(n,r)=>(1-suave(n,.20,80))*(1-suave(r,.62,12)),vel:r=>1+suave(r,.45,8),arr:r=>1-suave(r,.75,2.5),esq:r=>1+suave(r,.60,9)};
const h_=(s,id)=>s.hab[id]||0;
function talentos(s){const n=s.nivel,t={...N.TAL,vida:Math.round(EFEITO.vida(n,h_(s,'casca')))-100,dano:EFEITO.dano(n,h_(s,'punho')),fol:EFEITO.fol(h_(s,'pulmao')),regen:EFEITO.regen(h_(s,'calma')),res:EFEITO.res(n,h_(s,'calo')),vel:EFEITO.vel(h_(s,'passo')),arr:EFEITO.arr(h_(s,'passo')),esq:EFEITO.esq(h_(s,'salto'))};return[0,1,2,3].map(()=>({...t}));}
// ---------- pontos ----------
const pontos=n=>4+(n>>1),precisa=n=>Math.round(14+6*n+.55*n*n+.06*n*n*n);
function ganha(s,x){let sobe=0;s.ped+=x;while(s.ped>=precisa(s.nivel)){s.ped-=precisa(s.nivel);s.nivel++;sobe++;s.topo=Math.max(s.topo,s.nivel);s.pts+=pontos(s.nivel);}return sobe;}
function gasta(s,id){const c=custoHab(h_(s,id));if(!G.HAB.some(h=>h.id===id)||s.pts<c)return false;s.pts-=c;s.hab[id]=h_(s,id)+1;return true;}
// ---------- aprender símbolos ----------
// todo mundo nasce com o disparo e a defesa do seu elemento
const defesa=e=>e===3?11:12+e,tipo=i=>i>23?6:i>19?5:i===15?4:i>11?3:i>>2,CUSTA=[4,3,5,3,4,5,6],tem16=i=>N.SIMBOLOS.includes(i);
// cada um é de um elemento. no nível 4 escolhe um segundo, para sempre, e não passa disso: é o que faz um mago ser diferente do outro.
// é surpresa: antes da hora nenhuma tela mostra os outros elementos
const SEGUNDO=4,cabem=nivel=>nivel>=SEGUNDO?2:1;
// devolve {custo, nivel}: o que falta para aprender o símbolo i. do próprio elemento é mais cedo e mais barato
function pede(s,i){const e=i&3,tem=s.els.includes(e),k=tipo(i),casa=e===s.casa;if(!tem){if(s.els.length>1)return{custo:0,nivel:0,cheio:1};return k===0?{custo:4,nivel:SEGUNDO}:{custo:0,nivel:0,antes:e};}const b=casa?0:SEGUNDO;return{custo:CUSTA[k],nivel:b+[0,2,5,1,3,7,10][k]};}
function aprende(s,i){if(!tem16(i)||s.sim[i])return false;const q=pede(s,i);if(q.cheio||q.antes!=null||s.nivel<q.nivel||s.pts<q.custo)return false;s.pts-=q.custo;s.sim[i]=1;s.mag[i]=1;if(!s.els.includes(i&3))s.els.push(i&3);return true;}
// quem é de antes dessa regra e tem elemento demais volta ao seu, escolhe de novo o segundo e recebe cada ponto que gastou nos outros. devolve quantos
function acerta(s){if(s.els.length<=cabem(s.nivel))return 0;const fora=i=>tem16(i)&&(i&3)!==s.casa;let v=0;for(const c of Object.keys(s.sim)){const i=+c;if(!fora(i))continue;v+=CUSTA[tipo(i)]+(s.mp[i]|0);for(let k=1;k<(s.mag[i]||1);k++)v+=G.passos(k);delete s.sim[i];delete s.mag[i];delete s.mp[i];}
  for(const l of [s.fus,s.fm])for(const k of Object.keys(l))if(N.parDe(+k).some(fora)){if(l===s.fm)v+=l[k]-1;delete l[k];}for(const c in s.qd||{})if(s.qd[c].some(fora))delete s.qd[c];if(s.qua)s.qua=s.qua.filter(r=>r&&!r.some(fora));s.els=[s.casa];s.pts+=v;return v;}
// ---------- nascer ----------
const CARAS=6,CORES=6,limpa=n=>String(n||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,12);
function novo({nome,el=0,cara=0,cor=0}={}){const s={...G.novo(),on:1,nome:limpa(nome)||'Mago',casa:el&3,cara:(cara|0)%CARAS,cor:(cor|0)%CORES,nivel:1,topo:1,pts:6,hist:1};s.els=[s.casa];for(const i of [s.casa,defesa(s.casa)]){s.sim[i]=1;s.mag[i]=1;}return s;}
// o que ele leva da bolsa para baixo: o cajado na mão, as poções do cinto e a chama engarrafada
const mochila=b=>{const a=b&&b.armas?.find(q=>q.u===b.usa);return{arma:a?{b:a.b,m:a.m,c:a.c.slice()}:null,poc:b?Math.min(BL.LEVA,b.poc|0):0,cha:b&&b.chama>0?1:0};};
// só o que a luta precisa saber dele: é isto que viaja pela rede
const ficha=s=>({nome:s.nome,casa:s.casa,cara:s.cara,cor:s.cor|0,nivel:s.nivel,hab:{...s.hab},els:s.els.slice(),sim:Object.keys(s.sim).map(Number).filter(tem16),mag:{...s.mag},mp:{...s.mp},fm:{...s.fm},...mochila(s.bolsa)});
// uma ficha é possível? soma o que ela gastou e compara com o que o nível dá. barra número inventado
function confere(f){const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;if(!f||!int(f.nivel,1,100000)||!int(f.casa,0,3)||!int(f.cara,0,CARAS-1)||!int(f.cor,0,CORES-1)||typeof f.nome!=='string'||!Array.isArray(f.els)||!Array.isArray(f.sim)||f.arma!=null&&!BL.boa(f.arma)||!int(f.poc|0,0,BL.LEVA)||!int(f.cha|0,0,1)||f.els.length>cabem(f.nivel)||f.sim.length>N.SIMBOLOS.length)return false;let tem=6;for(let n=2;n<=Math.min(f.nivel,4000);n++)tem+=pontos(n);let g=0;
  for(const id in f.hab||{}){if(!G.HAB.some(h=>h.id===id)||!int(f.hab[id],0,600))return false;for(let r=0;r<f.hab[id];r++)g+=custoHab(r);}
  if(new Set(f.els).size!==f.els.length||!f.els.every(e=>int(e,0,3))||!f.els.includes(f.casa)||new Set(f.sim).size!==f.sim.length)return false;
  for(const i of f.sim){if(!tem16(i)||!f.els.includes(i&3))return false;const n=f.mag&&f.mag[i]||1;if(!int(n,1,5))return false;for(let k=1;k<n;k++)g+=G.passos(k);g+=Math.max(0,Math.min(4,f.mp&&f.mp[i]|0));if(i!==f.casa&&i!==defesa(f.casa))g+=CUSTA[tipo(i)];}
  for(const k in f.fm||{}){if(!N.FUSOES[k]||!int(f.fm[k],1,3))return false;g+=f.fm[k]-1;}return g<=tem+1;}
// força de luta num número só, para juntar gente parecida
const forca=f=>{const t=talentos({nivel:f.nivel,hab:f.hab||{}})[0];let m=0;for(const i of f.sim)m+=(f.mag[i]||1);let e=0;for(const k in f.fm||{})e+=f.fm[k]-1;return Math.round(100*Math.sqrt(t.dano*(100+t.vida)/100/t.res)*(1+.02*m+.004*Math.min(60,e)));};
// põe o mago na luta. bon: bênçãos da partida {id: quantas}
function entra(L,f,o={}){const T=talentos({nivel:f.nivel,hab:f.hab||{}}),B=o.bon||{},bn={el:[0,0,0,0],crit:0,reac:0,fus:0,suga:0,eco:0,furia:0},don={};bn.el[f.casa]+=.15;for(const id in B){const b=BENCAO[id];if(b&&b.f)for(const t of T)b.f(t,B[id],bn,don,t===T[0]);}BL.veste(f.arma,T,bn,don,f.casa);
  const m=L.entra({x:o.x,y:o.y,time:o.time||0,modelo:8+f.cara,fixa:f.cor?3+f.cor:f.casa,els:f.els.slice(),T,mag:f.mag,don,mira:o.mira??48,nome:f.nome});m.eu_=1;m.mp=f.mp||{};m.mf=f.fm||{};m.cp=G.corpo({hab:f.hab||{}});m.sabe=f.sim;m.casa=m.capa=f.casa;m.caj=f.arma||null;m.el=f.casa;m.t=m.T[m.el];m.bn=bn;m.almas={tome:B.guarda?1:0};m.viu=1;return m;}
// gasta como gente: aprende o que dá, sobe magia, e o resto no corpo e nas misturas
function investe(s,r){let k=0;while(k++<3000){const q=r();let fez=0;if(q<.30)for(let i=0,j=(r()*16)|0;i<16;i++){const z=(i+j)&15;if(aprende(s,z)){fez=1;break;}}if(!fez&&q<.55){const l=Object.keys(s.sim).map(Number);fez=G.sobeMag(s,l[(r()*l.length)|0]);}if(!fez&&q<.70){const k=G.TODASF.filter(k=>N.parDe(k).every(i=>s.sim[i])&&G.formaDe(s,k)<3);if(k.length){const z=k[(r()*Math.min(8,k.length))|0];s.fus[z]=1;fez=G.sobeFus(s,z);}}if(!fez&&q>.45){const h=['casca','punho','casca','punho','calo','calma','pulmao'][(r()*7)|0];fez=gasta(s,h);}if(!s.pts)break;}return s;}
// um mago de robô: nasce no nível pedido e gasta os pontos sozinho. a mesma semente dá sempre o mesmo
const NOMES=['Aldo','Brisa','Cael','Dora','Enzo','Flora','Guto','Helga','Ivo','Juno','Kira','Lenor','Mirna','Nilo','Odete','Pavel','Quim','Rute','Saulo','Tarsa','Ugo','Vera','Wando','Xênia','Yuri','Zilda','Bruno','Célia','Davi','Elza'];
function robo(sem,nv,el){const r=N.sorteio(sem|0),s=novo({nome:NOMES[(r()*NOMES.length)|0],el:el??(r()*4|0),cara:(r()*CARAS)|0,cor:(r()*CORES)|0});investe(s,r);for(let n=2;n<=nv;n++){s.nivel=n;s.topo=n;s.pts+=pontos(n);investe(s,r);}return s;}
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
const api={CARAS,CORES,LIVRE,EFEITO,custoHab,suave,talentos,pontos,precisa,ganha,gasta,SEGUNDO,pede,aprende,acerta,limpa,novo,ficha,mochila,confere,forca,entra,investe,robo,NOMES,BENCAO,BENCAOS,oferta};
if(typeof module!=='undefined')module.exports=api;raiz.Mago=api;
})(typeof globalThis!=='undefined'?globalThis:this);
