// BOLSA — dinheiro, cajados, ferreiro e cristais do Cooperativo. Só as contas: o servidor guarda e sorteia, o celular mostra. A história do Nico não usa nada disto.
// Regra da economia: entra pouco e sempre lutando; sai no ferreiro, nos cristais e nas poções. A loja vende o começo; o bom vem das masmorras.
(raiz=>{'use strict';
// cada cajado foi de alguém que desceu e não voltou. p: quanto soma de Poder | f: o que ele faz de diferente | r: raridade | o: ouro na loja (sem o = só nas masmorras)
// h: três pedaços da vida do dono, que ele conta no +3, no +6 e no +9 | cab: a cabeça do cajado no desenho | c: a cor dela
const L=[
 ['galho','Galho torto',.05,0,90,'Bate um pouco mais',null,'Alguém, sem data','galho',[150,196,96],['Tinha um nome riscado aqui. Riscaram por cima.','O nome era Teo. Ele tinha nove anos.','Teo não usava o galho pra lutar. Era pra marcar o caminho de volta.']],
 ['pastor','Cajado de pastor',.08,0,320,'Vida +10%',(t)=>{t.vida=Math.round((100+t.vida)*1.10)-100;},'Bernat, 1311','gancho',[214,190,140],['Bernat contava ovelha toda noite. Aqui ele contava gente.','Uma noite faltou uma. Ele foi procurar.','Achou. As duas voltaram pela ponte. Ele ficou segurando a ponta.']],
 ['remo','Remo quebrado',.09,0,620,'Mana volta 20% mais rápido',(t)=>{t.regen*=1.20;},'Marta, 1867','remo',[150,190,220],['Marta remava pra levar carta de uma ilha pra outra.','Ela caiu com uma carta no bolso. Nunca abriu.','Abriu no fim. Era pra ela mesma.']],
 ['vassoura','Vassoura',.09,0,620,'Anda 12% mais rápido',(t)=>{t.vel*=1.12;},'Dona Lurdes, 1604','vassoura',[232,190,100],['Lurdes varria a igreja depois de todo mundo ir embora.','Ela achava coisa: moeda, botão, bilhete. Devolvia tudo.','No Avesso ela varria a porta da masmorra. Falava que visita merece.']],
 ['guarda','Estandarte',.11,1,1500,'Sofre 9% menos dano',(t)=>{t.res*=.91;},'Amaro, 1385','bandeira',[196,60,54],['Amaro carregava a bandeira na frente. Sem espada.','“E se atirarem em você?”, perguntaram. “Aí vocês correm.”','Na última descida ele fincou o mastro no chão. Quatro passaram por trás dele.']],
 ['bengala','Bengala de juiz',.13,1,0,'9% de chance de bater em dobro',(t,b)=>{b.crit+=.09;},'Juiz Falcão, 1788','bola',[240,200,110],['Ele mandou prender um homem que não tinha feito nada.','O homem caiu aqui também. Os dois se acharam.','Dividiram a mesma sopa por onze anos. Nunca falaram do assunto.']],
 ['farol','Vara do farol',.13,1,0,'Jatos vão mais longe e duram mais',(t,b,d)=>{d.longo=1;d.leve=1;},'Ivo, 1903','lamp',[255,226,140],['Ivo acendia o farol às seis. Sem falta.','No dia que ele caiu, o farol ficou apagado.','Lá do mar, alguém acendeu uma fogueira e avisou os outros. Era o filho dele.']],
 ['batuta','Batuta',.12,1,0,'Misturas batem 20% mais',(t,b)=>{b.fus+=.20;},'Maestro Rossi, 1791','ponta',[250,246,236],['Rossi ensaiou a mesma música por dois anos.','A estreia era naquela noite.','Aqui ele regia o vento. Quem ouviu diz que dava pra dançar.']],
 ['taco','Vara de pescar',.13,1,0,'Disparos quicam uma vez na parede',(t,b,d)=>{d.ricochete=1;},'Nenê, 1580','vara',[150,210,236],['Nenê apostou que pegava peixe em qualquer lugar.','Aqui não tem peixe. Ele jogava a linha mesmo assim.','Um dia puxou uma bota. Dentro tinha o nome do irmão dele.']],
 ['antena','Vara de raio',.14,2,0,'Elementos que se encontram machucam 35% mais',(t,b)=>{b.reac+=.35;},'Rui, 1752','antena',[200,210,226],['Rui subiu no telhado no meio da tempestade. Queria provar uma coisa.','Provou.','Ele conta que daqui deu pra ver o clarão pelo outro lado.']],
 ['foice','Foice',.15,2,0,'Parte do dano vira vida',(t,b)=>{b.suga+=.022;},'Olga, 1652','foice',[206,214,226],['Olga colhia trigo com as três irmãs.','As irmãs caíram uma por uma. Ela foi atrás de cada uma.','Quando achou a última, sentou do lado. Não precisava mais procurar.']],
 ['espelho','Cabo de espelho',.14,2,0,'Depois de esquivar, o próximo disparo bate dobrado',(t,b,d)=>{d.manto=1;},'Clarice, 1840','anel',[190,226,240],['Clarice se olhava antes de descer. Toda vez.','Um dia o reflexo demorou pra copiar.','Ela quebrou o espelho e levou só o cabo. Foi a coisa certa.']],
 ['microfone','Sino de mão',.16,2,0,'Todo símbolo acende uma carga a mais',(t,b,d)=>{d.quarta=1;},'Lola, 1496','sino',[250,206,110],['Lola tocava o sino quando alguém se perdia na neve.','Aqui ela tocava toda noite, pra juntar quem tava perdido.','Se você ficar quieto na horda 30, ainda dá pra ouvir.']],
 ['cetro','Cetro partido',.18,3,0,'Toda mistura acontece de novo, mais fraca',(t,b)=>{b.eco=Math.max(b.eco,.30);},'Um rei, 1033','coroa',[255,206,90],['Ele mandou acender uma fogueira numa praça. E riu.','Aqui ninguém sabia que ele era rei. Ele contou pra todo mundo.','No fim ele só repetia um nome de mulher. Não era da mulher dele.']],
 ['metade','A outra metade',.20,3,0,'+18% de dano no seu elemento e +12% nas misturas',(t,b,d,e)=>{b.el[e]+=.18;b.fus+=.12;},'Malaquias','runa',[190,130,255],['Tá quente. Parece que respira.','“Você não é o Nico.”','“Fala pro meu irmão que eu guardei o casaco.”']]];
// em que nível a loja mostra cada um, e o preço dos raros. os dois lendários só existem lá embaixo
const NV={galho:1,pastor:4,remo:8,vassoura:8,guarda:15,bengala:22,farol:24,taco:26,batuta:28,antena:40,foice:44,espelho:48,microfone:52,cetro:70,metade:90},OU={bengala:3200,farol:3200,taco:3600,batuta:3800,antena:9500,foice:11000,espelho:11500,microfone:13000};
const CAJ={},CAJS=L.map(([id,n,p,r,o,x,f,d,cab,c,h])=>CAJ[id]={id,n,p,r,o:o||OU[id]||0,x,f,d,cab,c,h,nv:NV[id]});
// cristais: encaixam no cajado e racham se forem tirados. um lugar de começo, outro no +4 e outro no +7
const K=[['rubi','Rubi','+6% de Poder',260,[255,92,84],(t)=>{t.dano*=1.06;}],['granada','Granada','Vida +9%',240,[255,150,90],(t)=>{t.vida=Math.round((100+t.vida)*1.09)-100;}],['safira','Safira','+14 de mana',220,[92,160,255],(t)=>{t.fol+=14;}],['jade','Jade','Mana volta 14% mais rápido',240,[110,226,160],(t)=>{t.regen*=1.14;}],['topazio','Topázio','Sofre 5% menos dano',300,[255,214,110],(t)=>{t.res*=.95;}],['ametista','Ametista','5% de chance de bater em dobro',420,[196,130,255],(t,b)=>{b.crit+=.05;}],['opala','Opala','Misturas batem 11% mais',0,[236,226,255],(t,b)=>{b.fus+=.11;}],['onix','Ônix','Tira um pouco de vida de quem você acerta',0,[96,84,120],(t,b)=>{b.suga+=.010;}]];
const CRI={},CRIS=K.map(([id,n,x,o,c,f])=>CRI[id]={id,n,x,o,c,f});
const lugares=m=>1+(m>3?1:0)+(m>6?1:0);
// ---------- roupas: cor, chapéu e um efeito. as de um elemento só servem para quem é dele. cada uma abre num nível; antes disso a loja só mostra o vulto ----------
// id, nome, elemento (-1 qualquer), raridade, nível, ouro, o que faz, efeito, tecido (5 tons), barra (5 tons), chapéu, cor do enfeite, o que solta no ar
const TR_=[[1,120],[12,900],[28,3600],[48,10000],[72,24000]],EL_=(e,v)=>(t,b)=>{b.el[e]+=v;},vid=(t,k)=>{t.vida=Math.round((100+t.vida)*(1+k))-100;},mais=(...f)=>(t,b,d,el)=>{for(const q of f)q(t,b,d,el);};
const ROU={},ROUPAS=[
 ['forno','Avental de forno',0,0,0,'Fogo bate 4% mais',EL_(0,.04),'241410 5c3420 94603a c08c58 e4bc84','2a1008 7c2c18 b84c28 e08040 fcc070','bandana',[208,76,44],''],
 ['brasa','Casaco de brasa',0,1,1,'Fogo 7% e vida 5%',mais(EL_(0,.07),t=>vid(t,.05)),'1c0c10 401820 6c2428 9c3c30 d06c40','401004 a03808 f07820 ffb040 ffe890','capuz',[255,150,60],'brasa'],
 ['fenix','Manto da fênix',0,2,2,'Fogo 10% e a vida volta de quem você queima',mais(EL_(0,.10),(t,b)=>{b.suga+=.008;}),'380c08 90200c d84c14 fc8c28 ffd068','5c2408 c06810 f8a820 ffe068 fffcd8','penas',[255,176,60],'brasa'],
 ['carvao','Couraça de carvão',0,2,3,'Fogo 12% e sofre 7% menos',mais(EL_(0,.12),t=>{t.res*=.93;}),'08060a 1c181e 34303a 544c56 847a80','541004 c03408 ff6c18 ffa840 fff0a0','chifres',[255,110,30],'brasa'],
 ['vulcao','Rei do vulcão',0,3,4,'Fogo 17%, misturas 5%',mais(EL_(0,.17),(t,b)=>{b.fus+=.05;}),'240408 641010 a41c14 e44418 ff9440','5c3000 c87808 fcc028 ffec70 ffffe0','coroa',[255,214,80],'brasa'],
 ['pesca','Capa de pescador',1,0,0,'Água bate 4% mais',EL_(1,.04),'141c20 34484c 5c7470 8ca094 c0ccb4','201408 604020 98703c c8a468 ecd8a8','aba',[210,176,110],''],
 ['mare','Túnica da maré',1,1,1,'Água bate 7% mais',EL_(1,.07),'081828 144868 2080a0 48b8c8 a0ecec','183048 3c78a0 80bcd8 c4ecf4 ffffff','tiara',[120,220,250],'gota'],
 ['geada_','Manto de geada',1,2,2,'Água bate 10% mais',EL_(1,.10),'28385c 6488b8 a4c8e8 d8f0fc ffffff','1c2c58 3c64a4 74a8dc b0dcf8 f0fcff','cristais',[170,226,255],'neve'],
 ['escama','Escamas do leviatã',1,2,3,'Água 12% e vida 10%',mais(EL_(1,.12),t=>vid(t,.10)),'04181c 0c4048 18706c 38a88c 88e0b0','301858 5c309c 9058d4 c090f8 f0d8ff','nadadeira',[90,220,180],'gota'],
 ['fundo','O fundo do mar',1,3,4,'Água 17%, misturas 5%',mais(EL_(1,.17),(t,b)=>{b.fus+=.05;}),'04041c 0c1048 182480 3050c0 6c9cf4','084858 10909c 40dcd0 a0fce8 ffffff','coroa',[120,250,236],'gota'],
 ['viagem','Cachecol de viagem',2,0,0,'Vento bate 4% mais',EL_(2,.04),'1c201c 445048 748878 a8bca4 dce8d0','381418 843038 c45850 ec9478 fcd0b0','capuz',[214,96,86],''],
 ['pena','Casaco de penas',2,1,1,'Vento bate 7% mais',EL_(2,.07),'302820 785c40 b8946c e4cca4 fff8e4','183c38 387870 68b4a0 a8e4cc f0fff4','penas',[240,250,236],'pluma'],
 ['nuvem','Manto de nuvem',2,2,2,'Vento 10% e esquiva 10% mais longe',mais(EL_(2,.10),t=>{t.esq*=1.10;}),'5c6484 9ca8c8 d0dcf0 f0f8ff ffffff','4c6ca0 80a8dc b8d8f8 e4f4ff ffffff','halo',[255,250,220],'pluma'],
 ['trovao','Roupa de tempestade',2,2,3,'Vento bate 12% mais',EL_(2,.12),'100c24 282450 48448c 7470c8 b4b4f8','504000 b09010 f4dc30 fff890 ffffe8','raios',[255,240,110],'faisca'],
 ['ceu','O dono do céu',2,3,4,'Vento 17%, misturas 5%',mais(EL_(2,.17),(t,b)=>{b.fus+=.05;}),'0c2450 2058a0 48a0e0 98d8fc f0fcff','5c4008 bc8c18 f8d048 fff0a0 ffffff','coroa',[255,240,150],'faisca'],
 ['mina','Colete de mina',3,0,0,'Pedra bate 4% mais',EL_(3,.04),'20180c 504028 887048 b8a070 e0d0a0','181418 403840 6c6068 9c9098 d0c8cc','lampiao',[255,220,120],''],
 ['musgo','Gibão de musgo',3,1,1,'Pedra 7% e vida 6%',mais(EL_(3,.07),t=>vid(t,.06)),'101c0c 2c4c1c 4c7c30 80b050 c0e088','2c1808 6c4020 a46c38 d8a464 fcdca0','folhas',[120,196,84],'folha'],
 ['crista','Manto de cristal',3,2,2,'Pedra 10% e sofre 5% menos',mais(EL_(3,.10),t=>{t.res*=.95;}),'28103c 5c2880 9450c0 c890ec f4d8ff','083840 107880 38c0b8 90f0dc f0fff8','cristais',[214,140,255],'cristal'],
 ['muralha','Couraça da muralha',3,2,3,'Pedra bate 12% mais',EL_(3,.12),'1c1c20 48484c 7c7c80 b0b0b0 e4e4e0','3c1408 84381c c46c38 f0a868 fce0b0','elmo',[208,108,60],''],
 ['montanha','Coração da montanha',3,3,4,'Pedra 17%, misturas 5%',mais(EL_(3,.17),(t,b)=>{b.fus+=.05;}),'180c08 44281c 7c5038 b48860 e8c8a0','083c18 107838 30c060 88f090 e8ffd8','coroa',[110,240,140],'cristal'],
 ['aldeia','Roupa de aldeia',-1,0,-1,'Vida 4%',t=>vid(t,.04),'241810 5c4428 947448 c4a878 ecdcb8','182810 3c5828 648c44 98bc70 d0e4a8','palha',[226,190,106],'',1,60],
 ['festa','Traje de festa',-1,1,-1,'Acha 7% mais ouro',()=>{},'300830 74187c b838ac f070c8 ffc0e8','5c3000 bc7410 f8bc38 ffe888 ffffe8','festa',[255,214,90],'papel',8,500],
 ['andarilho','Manto do andarilho',-1,1,-1,'Anda 8% mais rápido',t=>{t.vel*=1.08;},'14181c 343c40 5c6864 8c9884 c4c8a8','2c1c10 6c4c2c a87c48 d8b078 f8e4bc','pontudo',[150,190,160],'',20,2400],
 ['toga','Toga da biblioteca',-1,2,-1,'Misturas batem 9% mais',(t,b)=>{b.fus+=.09;},'141030 30286c 544cac 8884dc c8c8fc','503008 a87018 e4b040 fce080 fffce0','capelo',[236,190,90],'papel',35,6500],
 ['avesso','Negro do Avesso',-1,2,-1,'Poder 9%',t=>{t.dano*=1.09;},'020104 0c0814 1c1430 342454 5c4090','180830 4a1c80 8038c8 b46cf4 e4b4ff','capuz',[180,108,244],'sombra',60,16000],
 ['realeza','Traje de rei',-1,3,-1,'Poder 12%, sofre 6% menos',t=>{t.dano*=1.12;t.res*=.94;},'380818 7c1030 bc1c44 ec4c60 ffa8a8','5c4000 b88c10 f4d038 fff490 ffffff','coroa',[255,226,110],'ouro',90,40000]].map(([id,n,el,r,k,x,f,tec,bar,chap,c,solta,nv,o])=>ROU[id]={id,n,el,r,nv:k<0?nv:TR_[k][0],o:k<0?o:TR_[k][1],x,f,tec,bar,chap,c,solta});
ROUPAS.forEach((r,i)=>{r.manto=9+i;});
// a mesma roupa tem duas peças, compradas e vestidas à parte: o manto e o que vai na cabeça. o nível e o elemento são os mesmos. o preço de antes foi repartido
const PRECOR={60:[40,20],120:[80,40],500:[350,150],900:[630,270],2400:[1700,700],3600:[2500,1100],6500:[4500,2000],10000:[7000,3000],16000:[11000,5000],24000:[17000,7000],40000:[28000,12000]};
const CAB={},CABS=[
 ['forno','Bandana de forno','Fogo bate 2% mais',EL_(0,.02)],
 ['brasa','Capuz de brasa','Fogo bate 3% mais',EL_(0,.03)],
 ['fenix','Penas da fênix','Fogo bate 4% mais',EL_(0,.04)],
 ['carvao','Chifres de carvão','Fogo bate 6% mais',EL_(0,.06)],
 ['vulcao','Coroa do vulcão','Fogo 8%, misturas 5%',mais(EL_(0,.08),(t,b)=>{b.fus+=.05;})],
 ['pesca','Chapéu de pescador','Água bate 2% mais',EL_(1,.02)],
 ['mare','Tiara da maré','Água 3% e mana +10',mais(EL_(1,.03),t=>{t.fol+=10;})],
 ['geada_','Cristais de geada','Água 4% e a mana volta 12% mais rápido',mais(EL_(1,.04),t=>{t.regen*=1.12;})],
 ['escama','Nadadeira do leviatã','Água bate 6% mais',EL_(1,.06)],
 ['fundo','Coroa do fundo do mar','Água 8%, misturas 5%',mais(EL_(1,.08),(t,b)=>{b.fus+=.05;})],
 ['viagem','Capuz de viagem','Vento bate 2% mais',EL_(2,.02)],
 ['pena','Pluma do vento','Vento 3% e anda 5% mais rápido',mais(EL_(2,.03),t=>{t.vel*=1.05;})],
 ['nuvem','Halo de nuvem','Vento bate 4% mais',EL_(2,.04)],
 ['trovao','Raios da tempestade','Vento 6% e 5% de bater em dobro',mais(EL_(2,.06),(t,b)=>{b.crit+=.05;})],
 ['ceu','Coroa do céu','Vento 8%, misturas 5%',mais(EL_(2,.08),(t,b)=>{b.fus+=.05;})],
 ['mina','Capacete de mina','Pedra bate 2% mais',EL_(3,.02)],
 ['musgo','Coroa de folhas','Pedra bate 3% mais',EL_(3,.03)],
 ['crista','Cristais da montanha','Pedra bate 4% mais',EL_(3,.04)],
 ['muralha','Elmo da muralha','Pedra 6% e sofre 9% menos',mais(EL_(3,.06),t=>{t.res*=.91;})],
 ['montanha','Coroa da montanha','Pedra 8%, misturas 5%',mais(EL_(3,.08),(t,b)=>{b.fus+=.05;})],
 ['aldeia','Chapéu de palha','Anda 3% mais rápido',t=>{t.vel*=1.03;}],
 ['festa','Chapéu de festa','Acha 4% mais ouro',()=>{}],
 ['andarilho','Chapéu pontudo','Esquiva 5% mais longe',t=>{t.esq*=1.05;}],
 ['toga','Capelo','Mana +16',t=>{t.fol+=16;}],
 ['avesso','Capuz do Avesso','5% de chance de bater em dobro',(t,b)=>{b.crit+=.05;}],
 ['realeza','Coroa de rei','Vida 12%',t=>vid(t,.12)]].map(([id,n,x,f])=>{const r=ROU[id],[a,b]=PRECOR[r.o];r.o=a;return CAB[id]={id,n,x,f,el:r.el,r:r.r,nv:r.nv,o:b,cab:1};});
const podeR=(id,els,nivel)=>{const r=ROU[id];return!!r&&(r.el<0||els.includes(r.el))&&nivel>=r.nv;};
function vesteR(id,T,bn,don,el,L=ROU){const r=L[id];if(!r)return;T.forEach((t,i)=>r.f(t,i?{el:[0,0,0,0],crit:0,reac:0,fus:0,suga:0,eco:0,furia:0}:bn,don,el));}
// ---------- ferreiro ----------
const MAXM=9,CHANCE=[1,1,1,.80,.70,.60,.45,.35,.25],CUSTO=[40,80,140,260,420,640,980,1500,2300],CACO=.05,MAXC=4;
// chance de ir de m para m+1. cada caco, até quatro, soma 5%
const chance=(m,cacos=0)=>m>=MAXM?0:Math.min(1,CHANCE[m]+CACO*Math.min(MAXC,cacos|0));
// falhou: até o +3 nem falha; do +4 ao +6 desce um; do +7 em diante fica como está, ou quebra de vez. com âmbar nunca quebra
const QUEBRA=.40,falha=(m,ambar,r)=>m<3?m:m<6?m-1:ambar||r>=QUEBRA?m:-1;
const sobra=m=>Math.max(2,m-3); // cacos que ficam de um cajado quebrado
const poderDe=a=>{const b=a&&CAJ[a.b];return b?b.p+.045*a.m+.03*Math.max(0,a.m-6):0;};
const vende=a=>{const b=CAJ[a.b];return Math.round((b.o?b.o*.35:[60,220,600,1600][b.r])+CUSTO.slice(0,a.m).reduce((x,y)=>x+y,0)*.25);};
// o cajado entra na luta: mexe nos talentos e nos bônus do mago, do mesmo jeito que as bênçãos
function veste(a,T,bn,don,el){const b=a&&CAJ[a.b];if(!b)return;const k=1+poderDe(a);T.forEach((t,i)=>{t.dano*=k;const nada={el:[0,0,0,0],crit:0,reac:0,fus:0,suga:0,eco:0,furia:0},B=i?nada:bn;b.f?.(t,B,don,el);for(const c of (a.c||[]).slice(0,lugares(a.m)))CRI[c]?.f(t,B,don,el);});}
const boa=a=>!!a&&typeof a==='object'&&Object.hasOwn(CAJ,a.b)&&Number.isInteger(a.m)&&a.m>=0&&a.m<=MAXM&&Array.isArray(a.c)&&a.c.length<=lugares(a.m)&&a.c.every(c=>Object.hasOwn(CRI,c));
// ---------- o que a masmorra dá ----------
// ouro de uma horda vencida. grupo grande divide um pouco, mas cada um ainda leva mais do que sozinho no mesmo tempo
const ouro=(h,chefe,n,r)=>Math.round((6+2*Math.min(h,60))*(chefe?4.2:1)*(1+.10*(n-1))*(.85+.30*r));
// o que o chefe larga: cajado, cristal, caco. mais fundo, mais raro
function tesouro(sec,r){const o={};if(r()<.36+Math.min(.24,sec*.04)){const q=[0,60,12+sec*4.4,sec>1?1.5+sec*1.6:0],t=q[1]+q[2]+q[3];let v=r()*t,ra=1;while(ra<3&&(v-=q[ra])>0)ra++;const l=CAJS.filter(c=>c.r===ra);const b=l[(r()*l.length)|0];if(b)o.caj={b:b.id,m:0,c:[]};}if(r()<.46){const l=sec>1?CRIS:CRIS.filter(c=>c.o);o.cri=l[(r()*l.length)|0].id;}if(r()<.80)o.cacos=1+(r()*3|0);return o;}
const PRECO={poc:55,chama:700,ambar:1400,cla:1500},LIMITE={poc:9,chama:3,ambar:9,armas:24},LEVA=3; // quantas poções cabem no cinto numa descida
const TAXA=.08; // o que a Firmina fica de cada venda
// o que cada cidade tem na loja de cajados e de cristais
const VENDE={vila:['galho','pastor','remo','vassoura','guarda','bengala'],porto:['remo','guarda','farol','taco','espelho'],forja:['pastor','vassoura','guarda','bengala','antena','foice'],livros:['remo','farol','batuta','antena','microfone','espelho']},VENDEC={vila:['rubi','granada','safira'],porto:['safira','jade','topazio'],forja:['rubi','topazio','ametista'],livros:['jade','ametista','granada']};
const nova=()=>({ouro:0,armas:[],usa:0,cri:{},cacos:0,poc:0,chama:0,ambar:0,u:1,cla:0,rou:[],ves:'',cab:[],vca:''});
// quem comprou a roupa quando ela vinha inteira fica com as duas peças
const parte=b=>{if(b&&!Array.isArray(b.cab)){b.cab=(b.rou||[]).slice();b.vca=b.ves||'';}return b;};
const api={ROU,ROUPAS,CAB,CABS,parte,podeR,vesteR,CAJ,CAJS,CRI,CRIS,lugares,MAXM,CHANCE,CUSTO,MAXC,QUEBRA,chance,falha,sobra,poderDe,vende,veste,boa,ouro,tesouro,PRECO,LIMITE,LEVA,TAXA,VENDE,VENDEC,nova};
if(typeof module!=='undefined')module.exports=api;raiz.Bolsa=api;
})(typeof globalThis!=='undefined'?globalThis:this);
