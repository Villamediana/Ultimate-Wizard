// PROGRESSO — níveis feitos de pedaços de alma, pontos no corpo e nos feitiços, e os dons dos santuários. Só regras, sem tela.
(function(raiz){
'use strict';
const N=typeof require!=='undefined'&&typeof module!=='undefined'?require('./nucleo.js'):raiz.Nucleo;
// a curva acompanha a história: perto de 4 no primeiro guardião, 8 na cisterna, 12 na forja, 15 no lago e 20 no trono
const MAX=40,precisa=n=>Math.round(14+4*n+.1*n*n),PISOS=[0,3,7,11,15,20,26,33,40];     // pisos: chegou aqui, não cai mais abaixo
const piso=n=>{let p=0;for(const x of PISOS)if(n>=x)p=x;return p;};
// corpo: os cinco primeiros pontos melhoram um número aos poucos; do sexto em diante é a fase 2, que faz outra coisa
// n nomes, x o que faz em cada fase, lv o que cada ponto da fase 2 dá, f o ganho da fase 1
const F1=5,HAB=[
 {id:'calma',ic:'giro',n:['Calma','Foco'],x:['A mana volta mais rápido','Parado, a mana volta muito mais rápido'],lv:['Mana x1,6','Mana x1,9','Mana x2,2','Mana x2,5','Mana x2,8'],f:(t,r)=>t.regen*=1+.05*r},
 {id:'pulmao',ic:'gota',n:['Poço fundo','Fonte viva'],x:['+6 de mana por ponto','Quando a mana acaba, parte dela volta na hora'],lv:['Volta 30%','Volta 40%','Volta 50%','Volta 60%','Volta 70%'],f:(t,r)=>t.fol+=6*r},
 {id:'casca',ic:'coracao',n:['Casca grossa','Couro de pedra'],x:['+6 de vida por ponto','Com pouca vida, uma casca segura os golpes'],lv:['Segura 1','Segura 2','Segura 3','Segura 4','Segura 5'],f:(t,r)=>t.vida+=6*r},
 {id:'punho',ic:'soco',n:['Mão firme','Golpe certeiro'],x:['+2% de dano por ponto','Depois de alguns acertos, o próximo vai em dobro'],lv:['A cada 8','A cada 7','A cada 6','A cada 5','A cada 4'],f:(t,r)=>t.dano*=1+.02*r},
 {id:'calo',ic:'escudo',n:['Calo','Espinhos'],x:['Sofre menos dano','Quem bate de perto também se machuca'],lv:['Devolve 20%','Devolve 30%','Devolve 40%','Devolve 50%','Devolve 60%'],f:(t,r)=>t.res*=1-.02*r},
 {id:'passo',ic:'bota',n:['Pé leve','Disparada'],x:['Anda mais rápido','Correndo sem parar, atropela os inimigos'],lv:['Dano 8','Dano 12','Dano 16','Dano 20','Dano 24'],f:(t,r)=>t.vel*=1+.02*r},
 {id:'salto',ic:'esquiva',n:['Salto alto','Passo fantasma'],x:['Esquiva mais longe','Dá para esquivar duas vezes seguidas'],lv:['Duas vezes','Gasta menos','Quase nada','De graça','E atordoa'],f:(t,r)=>t.esq*=1+.035*r}
].map(h=>({...h,max:F1+h.lv.length}));
// a fase 2 de cada uma, de 0 (fechada) a 5
const corpo=s=>{const c={};for(const h of HAB){const r=(s.hab[h.id]||0)-F1;if(r>0)c[h.id]=Math.min(5,r);}return c;};
// dons: um por santuário, mudam o jeito de jogar
const DONS={quarta:['Mão cheia','Todo símbolo acende uma carga a mais'],longo:['Fôlego de fole','Jatos vão mais longe e duram mais'],leve:['Pés soltos','Soltar jato não te deixa mais lento'],sangue:['Sede de sombra','Cada inimigo vencido devolve um pouco de vida'],lasca:['Estilhaço','Disparos se partem em dois quando acertam'],ricochete:['Teimosia','Disparos quicam uma vez na parede'],selo2:['Mão certeira','O selo fecha com dois acertos, não três'],manto:['Contragolpe','Depois de esquivar, o próximo disparo bate dobrado'],folego:['Ainda não','Uma vez por descanso, um golpe fatal não te derruba'],mare:['Mistura larga','Misturas de disparo pegam uma área maior'],bolsa:['Bolsa funda','Cabem cinco poções'],forno:['Poção forte','Poção cura metade da vida'],migalha:['Garimpo','Inimigos deixam poção com mais frequência']};
const novo=()=>({v:3,f16:1,fogs:{},horda:1,tempo:0,hist:0,sala:'f1_cela',fog:null,nivel:0,vidas:3,ped:0,topo:0,pts:0,eco:2,almas:{},junto:[],lidos:{},livros:0,hab:{},mag:{},mp:{},don:{},els:[],sim:{},fus:{},vida:0,hp:null,sombra:0,salvos:0,pao:0,mem:{},f:{},limpas:{},obj:{},tre:{},vis:{},adulto:0,mestre:0,mortes:0,fim:null,cfg:{som:1,vibra:1,canhoto:0}});
function talentos(s){return[0,1,2,3].map(()=>{const t={...N.TAL};t.vida=s.vida+4*s.nivel;t.dano=1+.030*s.nivel;t.res*=1-.006*s.nivel;for(const h of HAB)if(s.hab[h.id])h.f(t,Math.min(F1,s.hab[h.id]));return t;});}
// o corpo também acompanha o jogo: fase 2 a partir do nível 6, e o fim dela só do nível 11 em diante
const tetoHab=n=>n<6?F1:n<11?F1+2:F1+5,pedeHab=(s,id)=>{const r=s.hab[id]||0;return r<tetoHab(s.nivel)?0:r<F1+2?6:11;};
function gasta(s,id){const h=HAB.find(h=>h.id===id);if(!h||s.pts<=0||(s.hab[id]||0)>=h.max||pedeHab(s,id))return false;s.hab[id]=(s.hab[id]||0)+1;s.pts--;return true;}
// pontos no feitiço: cada um é um passo pequeno. juntando PASSOS[n-1] deles, a magia muda de forma
const PASSOS=[2,3,4,5],passos=n=>PASSOS[n-1]||0,FORCAP=.08;
// cada nível dá mais pontos que o anterior: devagar no começo, e no fim dá para completar tudo antes do trono
const pontos=n=>2+Math.floor((n<14?n:9)*.8);
// doze anos treinando: cada magia que ele já sabe sobe uma forma, a partir de onde parou. devolve o que mudou
function cresce(s){const l=[];if(s.cresceu)return l;s.cresceu=1;for(let i=0;i<16;i++){const n=s.mag[i]||1;if(!s.sim[i]||n>=5)continue;s.mag[i]=n+1;if(n===4){s.pts+=s.mp[i]||0;s.mp[i]=0;}l.push([i,n,n+1]);}return l;}
// quanto falta para ter tudo no máximo, contando só o que ele já aprendeu
const falta=s=>{let t=0;for(let i=0;i<16;i++)if(s.sim[i]&&s.els.includes(i&3)){for(let n=s.mag[i]||1;n<5;n++)t+=passos(n);t-=s.mp[i]||0;}for(const h of HAB)t+=h.max-(s.hab[h.id]||0);return t;};
// quem aprende tarde não começa do zero: a magia já nasce na forma daquela altura da história
const nasce=(s,and)=>{const f=[1,2,3,4,5,5][and]||1;if(and>3)return 5;let n=1;while(n<f&&s.nivel>=NIVEL[n])n++;return n;};
// as almas tomadas: cada uma continua lutando, agora do lado dele
const ESCRITOS={16:['Ampulheta','O tempo para para todo mundo, menos para você'],17:['Reflexo','Outro de você sai do ar e luta por um tempo']};
const ALMAS={bianca:['Bianca','Um raio dela cai sozinho no inimigo'],tome:['Tomé','Entra na frente e segura um golpe inteiro'],corvo:['Corvo','Quem você vence levanta e luta por você']};
// e cada forma só chega na sua hora: começo, meio e fim do jogo. devolve o nível que falta, ou 0
const NIVEL=[0,2,6,11,16],pedeMag=(s,i)=>{const n=s.mag[i]||1;return n<5&&(s.mp[i]||0)+1>=passos(n)&&s.nivel<NIVEL[n]?NIVEL[n]:0;};
function sobeMag(s,i){const n=s.mag[i]||1;if(i>15||!s.sim[i]||!s.els.includes(i&3)||n>=5||s.pts<1||pedeMag(s,i))return 0;s.pts--;const q=(s.mp[i]||0)+1;if(q<passos(n)){s.mp[i]=q;return 1;}s.mp[i]=0;s.mag[i]=n+1;return 2;}
function ganha(s,n){let sobe=0;s.ped+=n;while(s.nivel<MAX&&s.ped>=precisa(s.nivel)){s.ped-=precisa(s.nivel);s.nivel++;sobe++;if(s.nivel>s.topo){s.topo=s.nivel;s.pts+=pontos(s.nivel);}}if(s.nivel>=MAX)s.ped=0;return sobe;}
function perde(s,n){let cai=0;const min=piso(s.nivel);while(n>0){if(s.ped>=n){s.ped-=n;break;}n-=s.ped;s.ped=0;if(s.nivel<=min)break;s.nivel--;cai++;s.ped=precisa(s.nivel);}return cai;}
// alma que dá para gastar sem perder nível
const PESO=[.80,1,.95,.86];                     // rival só de fogo ou só de terra pega mais leve
const forca=n=>.42+.075*n;                       // quanto o golpe de um rival de perícia n machuca
// criaturas por andar: vida, dor e quantas atacam ao mesmo tempo (as outras cercam e esperam a vez)
const FORCA=[.92,1.15,1.55,2.25,3.0,3.6],DOR=[.63,.76,.98,1.38,1.76,2.10],JUNTOS=[1,2,2,3,3,4];
const queda=s=>3+(s.nivel>>1);
const api={FORCA,DOR,JUNTOS,PESO,forca,MAX,PISOS,HAB,DONS,precisa,piso,novo,talentos,corpo,gasta,F1,NIVEL,passos,pontos,falta,nasce,cresce,ALMAS,ESCRITOS,FORCAP,pedeMag,pedeHab,sobeMag,ganha,perde,queda};
if(typeof module!=='undefined')module.exports=api;raiz.Progresso=api;
})(typeof globalThis!=='undefined'?globalThis:this);
