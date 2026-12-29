// PROGRESSO — níveis feitos de pedaços de alma, pontos no corpo e nos feitiços, e os dons dos santuários. Só regras, sem tela.
(function(raiz){
'use strict';
const no=typeof require!=='undefined'&&typeof module!=='undefined',N=no?require('./nucleo.js'):raiz.Nucleo,CT=no?require('./conta.js'):raiz.Conta;
// a curva acompanha a história: perto de 4 no primeiro guardião, 8 na cisterna, 12 na forja, 15 no lago e 20 no trono
const MAX=40,precisa=n=>Math.round(14+4*n+.1*n*n),PISOS=[0,3,7,11,15,20,26,33,40];     // pisos: chegou aqui, não cai mais abaixo
const piso=n=>{let p=0;for(const x of PISOS)if(n>=x)p=x;return p;};
// corpo: os cinco primeiros pontos melhoram um número aos poucos; do sexto em diante é a fase 2, que faz outra coisa
// n nomes, x o que faz em cada fase, lv o que cada ponto da fase 2 dá, f o ganho da fase 1
const F1=5,HAB=[
 {id:'calma',ic:'giro',n:['Calma','Foco'],x:['A mana volta 8% mais rápido por ponto','Parado, a mana volta muito mais rápido'],lv:['Mana x1,6','Mana x1,9','Mana x2,2','Mana x2,5','Mana x2,8'],f:(t,r)=>t.regen*=1+.08*r},
 {id:'pulmao',ic:'gota',n:['Poço fundo','Fonte viva'],x:['+8 de mana por ponto','Quando a mana acaba, parte dela volta na hora'],lv:['Volta 30%','Volta 40%','Volta 50%','Volta 60%','Volta 70%'],f:(t,r)=>t.fol+=8*r},
 {id:'casca',ic:'coracao',n:['Casca grossa','Couro de pedra'],x:['+5% de vida por ponto','Com pouca vida, uma casca segura os golpes'],lv:['Segura 1','Segura 2','Segura 3','Segura 4','Segura 5'],f:(t,r)=>t.vida=Math.round((100+t.vida)*(1+.05*r))-100},
 {id:'punho',ic:'soco',n:['Mão firme','Golpe certeiro'],x:['+4% de Poder por ponto','Depois de alguns acertos, o próximo disparo vai em dobro'],lv:['A cada 8','A cada 7','A cada 6','A cada 5','A cada 4'],f:(t,r)=>t.dano*=1+.04*r},
 {id:'calo',ic:'escudo',n:['Calo','Espinhos'],x:['Sofre 3% menos dano por ponto','Quem bate de perto também se machuca'],lv:['Devolve 20%','Devolve 30%','Devolve 40%','Devolve 50%','Devolve 60%'],f:(t,r)=>t.res*=1-.03*r},
 {id:'passo',ic:'bota',n:['Pé leve','Disparada'],x:['Arranca e corre mais rápido','Correndo sem parar, dispara e atropela'],lv:['Dano 20%','Dano 30%','Dano 40%','Dano 50%','Dano 60%'],f:(t,r)=>{t.vel*=1+.04*r;t.arr*=1-.1*r;}},
 {id:'salto',ic:'esquiva',n:['Salto alto','Passo fantasma'],x:['Esquiva mais longe e descansa menos','Dá para esquivar duas vezes seguidas'],lv:['Duas vezes','Gasta menos','Quase nada','De graça','E atordoa'],f:(t,r)=>t.esq*=1+.05*r}
].map(h=>({...h,max:F1+h.lv.length}));
// a fase 2 de cada uma, de 0 (fechada) a 5
const corpo=s=>{const c={};for(const h of HAB){const r=(s.hab[h.id]||0)-F1;if(r>0)c[h.id]=Math.min(5,r);}return c;};
// dons: um por santuário, mudam o jeito de jogar
const DONS={quarta:['Mão cheia','Todo símbolo acende uma carga a mais'],longo:['Fôlego de fole','Jatos vão mais longe e duram mais'],leve:['Pés soltos','Soltar jato não te deixa mais lento'],sangue:['Sede de sombra','Cada inimigo vencido devolve um pouco de vida'],lasca:['Estilhaço','Disparos se partem em dois quando acertam'],ricochete:['Teimosia','Disparos quicam uma vez na parede'],selo2:['Mão certeira','O selo fecha com dois acertos, não três'],manto:['Contragolpe','Depois de esquivar, o próximo disparo bate dobrado'],folego:['Ainda não','Uma vez por descanso, um golpe fatal não te derruba'],mare:['Mistura larga','Misturas de disparo pegam uma área maior'],bolsa:['Bolsa funda','Cabem cinco poções'],forno:['Poção forte','Poção cura metade da vida'],migalha:['Garimpo','Inimigos deixam poção com mais frequência']};
const novo=()=>({v:3,f16:1,fogs:{},horda:1,tempo:0,hist:0,sala:'f1_cela',fog:null,nivel:0,vidas:3,ped:0,topo:0,pts:0,eco:2,almas:{},junto:[],lidos:{},livros:0,hab:{},mag:{},mp:{},don:{},els:[],sim:{},fus:{},fm:{},vida:0,hp:null,sombra:0,salvos:0,pao:0,mem:{},f:{},limpas:{},obj:{},tre:{},vis:{},adulto:0,mestre:0,mortes:0,fim:null,cfg:{som:1,vibra:1,canhoto:0}});
// o personagem do online cresce por outra conta (mago.js), sem teto
function talentos(s){if(s.on)return raiz.Mago.talentos(s);return[0,1,2,3].map(()=>{const t={...N.TAL};t.vida=s.vida+4*s.nivel;t.dano=1+CT.PODERN*s.nivel;t.res*=1-.006*s.nivel;for(const h of HAB)if(s.hab[h.id])h.f(t,Math.min(F1,s.hab[h.id]));return t;});}
// o corpo também acompanha o jogo: fase 2 a partir do nível 6, e o fim dela só do nível 11 em diante
const tetoHab=n=>n<6?F1:n<11?F1+2:F1+5,pedeHab=(s,id)=>{if(s.on)return 0;const r=s.hab[id]||0;return r<tetoHab(s.nivel)?0:r<F1+2?6:11;};
function gasta(s,id){if(s.on)return raiz.Mago.gasta(s,id);const h=HAB.find(h=>h.id===id);if(!h||s.pts<=0||(s.hab[id]||0)>=h.max||pedeHab(s,id))return false;s.hab[id]=(s.hab[id]||0)+1;s.pts--;return true;}
// pontos no feitiço: cada um é um passo pequeno. juntando PASSOS[n-1] deles, a magia muda de forma
const PASSOS=[2,3,4,5],passos=n=>PASSOS[n-1]||0,FORCAP=.08;
// cada nível dá mais pontos que o anterior: devagar no começo, e no fim dá para completar tudo antes do trono
const base=n=>2+Math.floor((n<14?n:9)*.8);
// depois dos doze anos cada nível dá mais, para caber também nas misturas: no nível 20 há ponto para as 16 magias, o corpo e as 120 misturas,
// sem contar baú, livro nem memória. testes/progresso.test.js faz a conta nível por nível
const maisF=n=>n<13?0:Math.min(40,10*(n-12)),pontos=n=>base(n)+maisF(n);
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
const NIVEL=[0,2,6,11,16],/* na história todo ponto vale um passo; no Cooperativo cada passo custa mais (mago.js) */custoMag=(s,i)=>s.on?raiz.Mago.custoMag(s,i):1,custoFus=(s,k)=>s.on?raiz.Mago.custoFus(s,k):1,pedeMag=(s,i)=>{if(s.on)return raiz.Mago.pedeMag(s,i);const n=s.mag[i]||1;return n<5&&(s.mp[i]||0)+1>=passos(n)&&s.nivel<NIVEL[n]?NIVEL[n]:0;};
function sobeMag(s,i){const n=s.mag[i]||1;if(i===16||i===17||!s.sim[i]||!s.els.includes(i&3)||n>=5||s.pts<custoMag(s,i)||pedeMag(s,i))return 0;s.pts-=custoMag(s,i);const q=(s.mp[i]||0)+1;if(q<passos(n)){s.mp[i]=q;return 1;}s.mp[i]=0;s.mag[i]=n+1;return 2;}
// misturas: três formas, um ponto por forma. a segunda espera o nível 8 e a terceira o 14, e só sobe a que ele já descobriu
const NIVELF=[0,8,14],TODASF=[...Array(16)].flatMap((_,a)=>[...Array(15-a)].map((_,k)=>a*16+a+1+k)),formaDe=(s,k)=>(s.fm&&s.fm[k])||1,podeJuntar=(s,k)=>N.parDe(+k).every(i=>s.sim[i]&&s.els.includes(i&3)),sabeFus=(s,k)=>!!s.fus[k]&&podeJuntar(s,k);
const pedeFus=(s,k)=>{if(s.on)return raiz.Mago.pedeFus(s,k);const n=formaDe(s,k);return n<3&&s.nivel<NIVELF[n]?NIVELF[n]:0;},podeFus=(s,k)=>s.pts>=custoFus(s,k)&&formaDe(s,k)<3&&sabeFus(s,k)&&!pedeFus(s,k);
function sobeFus(s,k){if(!podeFus(s,k))return 0;s.pts-=custoFus(s,k);return s.fm[k]=formaDe(s,k)+1;}
// quantos pontos ainda faltam para ter na última forma todas as misturas que ele consegue desenhar
const faltaF=s=>TODASF.reduce((t,k)=>t+(podeJuntar(s,k)?3-formaDe(s,k):0),0);
function ganha(s,n){if(s.on)return raiz.Mago.ganha(s,n);let sobe=0;s.ped+=n;while(s.nivel<MAX&&s.ped>=precisa(s.nivel)){s.ped-=precisa(s.nivel);s.nivel++;sobe++;if(s.nivel>s.topo){s.topo=s.nivel;s.pts+=pontos(s.nivel);}}if(s.nivel>=MAX)s.ped=0;return sobe;}
function perde(s,n){let cai=0;const min=piso(s.nivel);while(n>0){if(s.ped>=n){s.ped-=n;break;}n-=s.ped;s.ped=0;if(s.nivel<=min)break;s.nivel--;cai++;s.ped=precisa(s.nivel);}return cai;}
// alma que dá para gastar sem perder nível
const PESO=[.80,1,.95,.86];                     // rival só de fogo ou só de terra pega mais leve
const forca=n=>.42+.075*n;                       // quanto o golpe de um rival de perícia n machuca
// criaturas por andar: vida, dor e quantas atacam ao mesmo tempo (as outras cercam e esperam a vez)
// o corpo de quem joga pesa mais a cada parte da história, e os inimigos sobem junto
const CORPOV=[1.01,1.04,1.08,1.12,1.12,1.12],CORPOD=[1.01,1.04,1.08,1.12,1.14,1.14];
const FORCA=CT.NIVEIS.map((n,i)=>CT.vidaIn(n)*CORPOV[i]),DOR=CT.NIVEIS.map((n,i)=>CT.golpeIn(n)*CORPOD[i]),JUNTOS=[1,2,2,3,3,4];
// os chefes acompanham quem evolui magias e misturas: vida e golpe, por parte da história
const CHEFEV=[1.12,1.36,1.60,1.74,1.74,1.70],CHEFED=[1.06,1.18,1.26,1.28,1.28,1.24];
const queda=s=>3+(s.nivel>>1);
// cada chefe por cima disso: [vida, golpe]. acertado por robôs para a luta passar de três minutos (testes/robos/chefes.js acerta)
const CHEFE={'Guardião das Celas':[5.8,.56],'Bianca':[8.4,.48],'Guardião 2':[12.8,.78],'Tomé':[10,.52],'Guardião 3':[13.4,.86],'Colosso da Forja':[19,.80],'Sala da vila':[15,.41],'Vigia do Lago':[17,.78],'Leviatã':[18.6,.72],'Corvo':[11.8,.59],'Elias':[9.2,.75],'Malaquias':[15.4,.79],'O Rei Oco':[14.8,.80]};
// o Avesso do Avesso: cada fogueira guarda um tanto certo de hordas e de experiência. vencidas todas, ela se fecha e fica azul.
// nas celas e na cisterna são cinco; dali em diante, dez. o prêmio é de uns vinte pontos: o que o nível dá e o resto na hora de fechar
const hordasDe=f=>/^f[12]_/.test(f||'')?5:10,PARTE={5:[.12,.16,.20,.24,.28],10:[.05,.06,.07,.08,.10,.10,.11,.12,.14,.17]},PREMIO=20;
const premioFundo=n=>{const p=pontos(n+1),cheio=p<=12;return{alma:Math.round(precisa(n)*(cheio?1:.5)),bonus:Math.max(5,PREMIO-(cheio?p:Math.round(p/2)))};};
const fundoDe=(s,f)=>(s.av&&s.av[f])||1,fechada=(s,f)=>fundoDe(s,f)>hordasDe(f);
const api={custoMag,custoFus,hordasDe,PARTE,PREMIO,premioFundo,fundoDe,fechada,CHEFE,FORCA,DOR,CHEFEV,CHEFED,JUNTOS,PESO,forca,MAX,PISOS,HAB,DONS,precisa,piso,novo,talentos,corpo,gasta,F1,NIVEL,passos,pontos,falta,nasce,cresce,ALMAS,ESCRITOS,FORCAP,pedeMag,pedeHab,sobeMag,base,maisF,NIVELF,TODASF,formaDe,sabeFus,pedeFus,podeFus,sobeFus,faltaF,ganha,perde,queda};
if(typeof module!=='undefined')module.exports=api;raiz.Progresso=api;
})(typeof globalThis!=='undefined'?globalThis:this);
