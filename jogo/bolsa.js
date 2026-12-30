// BOLSA — dinheiro, cajados, cristais, roupas, ferreiro e costura do Cooperativo. Só as contas: o servidor guarda e sorteia, o celular mostra. A história do Nico não usa nada disto.
// Regra da economia: entra pouco e sempre lutando; sai no ferreiro, na costura e nas lojas. A loja vende o começo; o bom vem das masmorras.
(raiz=>{'use strict';
const no=typeof require!=='undefined'&&typeof module!=='undefined',OB=no?require('./objetos.js'):raiz.Objetos;
const soma=(ra,k,v)=>{if(ra)ra[k]=(ra[k]||0)+v;},EL_=(e,v)=>(t,b)=>{b.el[e]+=v;},vid=(t,k)=>{t.vida=Math.round((100+t.vida)*(1+k))-100;},mais=(...f)=>(t,b,d,el,ra)=>{for(const q of f)q(t,b,d,el,ra);},RA=(k,v)=>(t,b,d,el,ra)=>soma(ra,k,v),PO=k=>t=>{t.dano*=1+k;};
// ---------- cajados: do nível 1 ao 160 ----------
// id, nome, Poder, raridade, ouro na loja (0 = só nas hordas), nível, o que faz, efeito, a cabeça no desenho, a cor dela
const L=[
 ['galho','Galho torto',.05,0,90,1,'Bate um pouco mais',null,'galho',[150,196,96]],
 ['estaca','Estaca de cerca',.06,0,220,3,'Empurra 25% mais longe',t=>{t.empurra*=1.25;},'estaca',[196,164,118]],
 ['pastor','Cajado de pastor',.08,0,420,4,'Vida +10%',t=>vid(t,.10),'gancho',[214,190,140]],
 ['colher','Colher de pau',.08,0,640,6,'Cada inimigo vencido devolve um pouco de vida',RA('colhe',.008),'colher',[206,160,104]],
 ['remo','Remo quebrado',.09,0,900,8,'Mana volta 20% mais rápido',t=>{t.regen*=1.20;},'remo',[150,190,220]],
 ['vassoura','Vassoura',.09,0,900,8,'Anda 12% mais rápido',t=>{t.vel*=1.12;},'vassoura',[232,190,100]],
 ['muleta','Muleta',.10,0,1500,12,'Com pouca vida, sofre 15% menos',RA('fim',.15),'muleta',[190,150,110]],
 ['guarda','Estandarte',.11,1,2200,15,'Sofre 9% menos dano',t=>{t.res*=.91;},'bandeira',[196,60,54]],
 ['tocha','Tocha',.12,1,3000,18,'Fogo bate 10% mais',EL_(0,.10),'tocha',[255,150,60]],
 ['concha','Vara de concha',.12,1,3000,18,'Água bate 10% mais',EL_(1,.10),'concha',[130,206,236]],
 ['pipa','Cabo de pipa',.12,1,3000,18,'Vento bate 10% mais',EL_(2,.10),'pipa',[150,230,190]],
 ['picareta','Picareta',.12,1,3000,18,'Pedra bate 10% mais',EL_(3,.10),'picareta',[190,170,150]],
 ['bengala','Bengala de juiz',.13,1,4200,22,'9% de chance de bater em dobro',(t,b)=>{b.crit+=.09;},'bola',[240,200,110]],
 ['farol','Vara do farol',.13,1,4600,24,'Jatos vão mais longe e duram mais',(t,b,d)=>{d.longo=1;d.leve=1;},'lamp',[255,226,140]],
 ['taco','Vara de pescar',.13,1,5200,26,'Disparos quicam uma vez na parede',(t,b,d)=>{d.ricochete=1;},'vara',[150,210,236]],
 ['batuta','Batuta',.12,1,5600,28,'Misturas batem 20% mais',(t,b)=>{b.fus+=.20;},'ponta',[250,246,236]],
 ['flauta','Flauta de osso',.14,1,7500,32,'Cada inimigo vencido devolve mana',RA('bebe',6),'flauta',[240,230,206]],
 ['chave','Chave grande',.14,1,8800,36,'Bate 12% mais em chefe',RA('osso',.12),'chave',[226,186,96]],
 ['antena','Vara de raio',.14,2,11000,40,'Elementos que se encontram machucam 35% mais',(t,b)=>{b.reac+=.35;},'antena',[200,210,226]],
 ['foice','Foice',.15,2,13000,44,'Parte do dano vira vida',(t,b)=>{b.suga+=.022;},'foice',[206,214,226]],
 ['espelho','Cabo de espelho',.14,2,15000,48,'Depois de esquivar, o próximo disparo bate dobrado',(t,b,d)=>{d.manto=1;},'anel',[190,226,240]],
 ['microfone','Sino de mão',.16,2,17500,52,'Todo símbolo acende uma carga a mais',(t,b,d)=>{d.quarta=1;},'sino',[250,206,110]],
 ['ancora','Âncora',.17,2,21000,56,'Sofre 12% menos e anda um pouco mais devagar',t=>{t.res*=.88;t.vel*=.95;},'ancora',[140,156,176]],
 ['fuso','Fuso',.17,2,24000,60,'Às vezes lança sem gastar a carga',RA('guarda',.12),'fuso',[232,120,140]],
 ['galhada','Galhada',.18,2,0,64,'Correndo, bate 14% mais',RA('quente',.14),'galhada',[210,180,140]],
 ['cetro','Cetro partido',.18,3,0,70,'Toda mistura acontece de novo, mais fraca',(t,b)=>{b.eco=Math.max(b.eco,.30);},'coroa',[255,206,90]],
 ['ampulheta','Ampulheta',.19,2,0,75,'Lança uma magia atrás da outra mais rápido',RA('pressa',.15),'ampulheta',[250,220,150]],
 ['candelabro','Candelabro',.20,2,0,80,'Fogo bate 16% mais, e queima mais',mais(EL_(0,.16),t=>{t.queima*=1.2;}),'candelabro',[255,186,80]],
 ['tridente','Tridente',.20,2,0,80,'Água bate 16% mais, e a mana volta mais rápido',mais(EL_(1,.16),t=>{t.regen*=1.12;}),'tridente',[96,190,226]],
 ['catavento','Cata-vento',.20,2,0,80,'Vento bate 16% mais, e anda mais rápido',mais(EL_(2,.16),t=>{t.vel*=1.06;}),'catavento',[186,240,210]],
 ['martelo','Martelo de guerra',.20,2,0,80,'Pedra bate 16% mais, e sofre menos dano',mais(EL_(3,.16),t=>{t.res*=.95;}),'martelo',[168,172,190]],
 ['metade','A outra metade',.20,3,0,90,'+18% de dano no seu elemento e +12% nas misturas',(t,b,d,e)=>{b.el[e]+=.18;b.fus+=.12;},'runa',[190,130,255]],
 ['gaiola','Gaiola vazia',.21,2,0,95,'Depois da esquiva, nada acerta por um instante',RA('vulto',8),'gaiola',[214,206,180]],
 ['violino','Arco de violino',.22,2,0,100,'Cada acerto seguido soma força',RA('embalo',.012),'arco',[186,96,60]],
 ['fundura','Lanterna do fundo',.22,2,0,105,'Parado, bate 18% mais',RA('olho',.18),'lanterna',[90,240,210]],
 ['serpente','Cajado da serpente',.23,3,0,110,'12% de chance de bater em dobro, e o dobro é mais forte',mais((t,b)=>{b.crit+=.12;},RA('dobro',.25)),'serpente',[120,214,96]],
 ['ponteiro','Ponteiro do relógio',.23,2,0,115,'Dez segundos sem apanhar: o próximo golpe vem com o dobro da força',RA('espera',1),'ponteiro',[236,206,130]],
 ['fornalha','Coração da fornalha',.25,3,0,120,'Fogo 22%, e cada inimigo vencido devolve vida',mais(EL_(0,.22),RA('colhe',.012)),'orbe',[255,110,44]],
 ['recife','Trono de coral',.25,3,0,120,'Água 22% e vida 12%',mais(EL_(1,.22),t=>vid(t,.12)),'coral',[255,130,150]],
 ['tormenta','Tormenta presa',.25,3,0,120,'Vento 22%, e a esquiva solta um raio',mais(EL_(2,.22),RA('raio',.9)),'raio',[250,240,120]],
 ['cordilheira','Pico da montanha',.25,3,0,120,'Pedra 22% e sofre 8% menos',mais(EL_(3,.22),t=>{t.res*=.92;}),'pico',[150,230,170]],
 ['corvo','Asa do corvo',.26,3,0,130,'A esquiva machuca quem está perto',mais(RA('estalo',.9),RA('vulto',5)),'asa',[96,84,130]],
 ['lua','Foice da lua',.27,3,0,135,'Parte maior do dano vira vida',(t,b)=>{b.suga+=.034;},'lua',[214,226,255]],
 ['sol','Disco do sol',.28,3,0,140,'Uma carga a mais e misturas 14%',(t,b,d)=>{d.quarta=1;b.fus+=.14;},'sol',[255,214,90]],
 ['dragao','Osso de dragão',.30,3,0,145,'Disparos se partem em dois, e bate 8% mais',(t,b,d)=>{d.lasca=1;t.dano*=1.08;},'cranio',[236,226,200]],
 ['olho','O olho do Avesso',.31,3,0,150,'Toda mistura acontece de novo, e bate 15% mais',(t,b)=>{b.eco=Math.max(b.eco,.38);b.fus+=.15;},'olho',[180,96,255]],
 ['estrela','Estrela cadente',.33,3,0,155,'14% de chance de bater em dobro, e o dano vira vida',(t,b)=>{b.crit+=.14;b.suga+=.016;},'estrela',[190,230,255]],
 ['primeiro','O primeiro cajado',.36,3,0,160,'Tudo bate 15% mais, misturas 12% e vida 12%',mais((t,b)=>{for(let i=0;i<4;i++)b.el[i]+=.15;b.fus+=.12;},t=>vid(t,.12)),'primeiro',[255,246,214]]];
// os do portal vermelho: um por chefe, na primeira vitória do mês. não se acham nem se compram
const LE=[
 ['juramento','Espada do juramento',.31,3,0,40,'Quanto menos vida, mais forte você bate',mais((t,b)=>{b.furia+=.02;},RA('troco',.22)),'juramento',[196,206,226]],
 ['colmeia','Favo da rainha',.29,3,0,40,'Lança uma magia atrás da outra, muito mais rápido',mais(RA('pressa',.34),RA('embalo',.03)),'colmeia',[246,190,60]],
 ['naufragio','Timão do afogado',.30,3,0,40,'Água 30%, e parte do dano vira vida',(t,b)=>{b.el[1]+=.30;b.suga+=.02;},'naufragio',[90,170,180]],
 ['bigorna_','Bigorna do fundo',.33,3,0,40,'Fogo e pedra 24%, e você sofre 8% menos',(t,b)=>{b.el[0]+=.24;b.el[3]+=.24;t.res*=.92;},'bigorna_',[176,184,206]],
 ['broto','Broto da árvore',.29,3,0,40,'Sem levar golpe a vida volta depressa, e vida 14%',mais(RA('volta',.016),t=>vid(t,.14)),'broto',[130,200,90]],
 ['escama','Asa do dragão cego',.32,3,0,40,'Fogo 26%, e os disparos se partem em dois',(t,b,d)=>{b.el[0]+=.26;d.lasca=1;},'escama',[214,70,60]],
 ['pupila','Pupila da coruja',.30,3,0,40,'18% de chance de bater em dobro',(t,b)=>{b.crit+=.18;},'pupila',[178,150,210]],
 ['torreao','Torre do castelo',.29,3,0,40,'Sofre 16% menos, e às vezes o golpe não faz nada',mais(t=>{t.res*=.84;},RA('casco',.08)),'torreao',[176,168,180]]];
const CAJ={},CAJS=L.map(([id,n,p,r,o,nv,x,f,cab,c])=>CAJ[id]={id,n,p,r,o,nv,x,f,cab,c}),CAJSE=LE.map(([id,n,p,r,o,nv,x,f,cab,c])=>CAJ[id]={id,n,p,r,o,nv,x,f,cab,c,ev:1});
// ---------- cristais: encaixam no cajado e racham se forem tirados ----------
// id, nome, o que faz, ouro (0 = só nas hordas), cor, raridade, efeito
const K=[
 ['rubi','Rubi','+6% de Poder',420,[255,92,84],0,PO(.06)],['granada','Granada','Vida +9%',380,[255,150,90],0,t=>vid(t,.09)],['safira','Safira','+14 de mana',340,[92,160,255],0,t=>{t.fol+=14;}],['jade','Jade','Mana volta 14% mais rápido',380,[110,226,160],0,t=>{t.regen*=1.14;}],
 ['topazio','Topázio','Sofre 5% menos dano',480,[255,214,110],0,t=>{t.res*=.95;}],['citrino','Citrino','Anda 6% mais rápido',360,[250,240,130],0,t=>{t.vel*=1.06;}],['quartzo','Quartzo','Acha 15% mais objetos',520,[240,214,226],0,()=>{}],
 ['cornalina','Cornalina','Fogo bate 9% mais',700,[255,112,40],1,EL_(0,.09)],['marinha','Água-marinha','Água bate 9% mais',700,[110,230,240],1,EL_(1,.09)],['celestita','Celestita','Vento bate 9% mais',700,[180,214,255],1,EL_(2,.09)],['malaquita','Malaquita','Pedra bate 9% mais',700,[60,176,120],1,EL_(3,.09)],
 ['ametista','Ametista','5% de chance de bater em dobro',900,[196,130,255],1,(t,b)=>{b.crit+=.05;}],['coral','Coral','Cada inimigo vencido devolve vida',900,[255,140,150],1,RA('colhe',.010)],['turquesa','Turquesa','Cada inimigo vencido devolve mana',900,[64,214,196],1,RA('bebe',5)],['hematita','Hematita','Quem bate de perto fica lento',800,[132,120,130],1,RA('fria',45)],
 ['opala','Opala','Misturas batem 11% mais',0,[236,226,255],2,(t,b)=>{b.fus+=.11;}],['onix','Ônix','Tira um pouco de vida de quem você acerta',0,[96,84,120],2,(t,b)=>{b.suga+=.010;}],['obsidiana','Obsidiana','Bate 9% mais em chefe',0,[70,52,90],2,RA('osso',.09)],['perola','Pérola','Sem levar golpe, a vida volta aos poucos',0,[250,240,232],2,RA('volta',.006)],['lua_','Pedra da lua','Parado, sofre 11% menos',0,[200,214,240],2,RA('chao',.11)],['sol_','Pedra do sol','Correndo, bate 9% mais',0,[255,190,70],2,RA('quente',.09)],
 ['fulgurita','Fulgurita','A esquiva solta um raio',0,[255,250,150],3,RA('raio',.6)],['alexandrita','Alexandrita','Às vezes lança sem gastar a carga',0,[150,90,200],3,RA('guarda',.09)],['diamante','Diamante','Às vezes o golpe não faz nada em você',0,[226,246,255],3,RA('casco',.05)],['negra','Estrela negra','+12% de Poder, mas sofre 5% mais',0,[130,60,170],3,t=>{t.dano*=1.12;t.res*=1.05;}]];
const CRI={},CRIS=K.map(([id,n,x,o,c,r,f])=>CRI[id]={id,n,x,o,c,r,f});
// quantos encaixes cabem depende do nível do cajado: de um a quatro. ele nasce com alguns abertos, ou nenhum, e o ferreiro tenta abrir os outros
const cabemC=id=>{const n=CAJ[id].nv;return n<10?1:n<30?2:n<70?3:4;},lugares=a=>a.s!=null?a.s:1+(a.m>3?1:0)+(a.m>6?1:0),nasceC=(id,r,k=.38)=>{let s=0;for(let i=cabemC(id);i--;)if(r()<k)s++;return s;};
const encaixe=(c,n)=>Math.max(.2,[.92,.78,.62,.50][CRI[c].r]-.06*n);// chance de o cristal pegar. n: quantos já estão lá
// ---------- roupas: cor, chapéu e um efeito. as de um elemento só servem para quem é dele. cada uma abre num nível; antes disso a loja só mostra o vulto ----------
// id, nome, elemento (-1 qualquer), raridade, nível, ouro, o que faz, efeito, tecido (5 tons), barra (5 tons), chapéu, cor do enfeite, o que solta no ar
const TR_=[[1,120],[12,900],[28,3600],[48,10000],[72,24000],[95,0],[125,0],[155,0]];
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
 ['realeza','Traje de rei',-1,3,-1,'Poder 12%, sofre 6% menos',t=>{t.dano*=1.12;t.res*=.94;},'380818 7c1030 bc1c44 ec4c60 ffa8a8','5c4000 b88c10 f4d038 fff490 ffffff','coroa',[255,226,110],'ouro',90,40000],
 ['cinzas','Manto de cinza viva',0,2,5,'Fogo 20%, e cada inimigo vencido devolve vida',mais(EL_(0,.20),RA('colhe',.006)),'141014 2e262c 544850 80707a b8a8b0','5c1004 b83410 f87428 ffb868 fff4d0','brasas',[255,130,50],'brasa'],
 ['dragao','Pele de dragão',0,3,6,'Fogo 23% e sofre 8% menos',mais(EL_(0,.23),t=>{t.res*=.92;}),'1c0408 4c0c14 8c1c1c c84028 f48848','201808 5c4818 a08838 dcc868 fcf0b8','dragao',[250,220,130],'brasa'],
 ['aurora_','O sol de dentro',0,3,7,'Fogo 27%, misturas 9%',mais(EL_(0,.27),(t,b)=>{b.fus+=.09;}),'5c2004 b05010 f09828 ffd868 fffce0','781818 d03820 ff7848 ffc090 fff0e0','sol',[255,246,170],'ouro'],
 ['perola','Vestes de pérola',1,2,5,'Água 20%, e sem levar golpe a vida volta',mais(EL_(1,.20),RA('volta',.005)),'50586c 8c98ac c4ccd8 ecf0f4 ffffff','482c50 90588c d094b8 f4cce0 fff4fc','tiara',[255,236,244],'gota'],
 ['gelo','Armadura de gelo antigo',1,3,6,'Água 23%, e quem bate de perto fica lento',mais(EL_(1,.23),RA('fria',60)),'0c2848 1c5890 48a0d8 a0dcf8 f0ffff','102040 305088 6890c8 b0d0f0 ffffff','elmao',[180,240,255],'neve'],
 ['diluvio','O dilúvio',1,3,7,'Água 27%, misturas 9%',mais(EL_(1,.27),(t,b)=>{b.fus+=.09;}),'020818 081c40 104078 2080b8 68d0f0','205060 48a8b0 90ece0 d8fff8 ffffff','coroao',[150,250,255],'gota'],
 ['falcao','Asas de falcão',2,2,5,'Vento 20% e anda 8% mais rápido',mais(EL_(2,.20),t=>{t.vel*=1.08;}),'20140c 503420 8c6440 c49c68 f0d8a8','242830 505c6c 8c9cac c8d4dc ffffff','asas',[244,226,186],'pluma'],
 ['furacao','Olho do furacão',2,3,6,'Vento 23%, e nada acerta depois da esquiva',mais(EL_(2,.23),RA('vulto',7)),'10181c 28404c 487484 80b0bc c8ecf0','1c2c1c 4c7c58 88c89c c8f8d8 ffffff','halao',[200,255,236],'pluma'],
 ['aurora','Aurora',2,3,7,'Vento 27%, misturas 9%',mais(EL_(2,.27),(t,b)=>{b.fus+=.09;}),'0c0c30 201c68 3c48a8 60a0d8 a8f4e8','104830 20a868 60f0a0 c0ffd8 ffffff','aurora',[150,255,200],'cristal'],
 ['ferro','Armadura de ferro preto',3,2,5,'Pedra 20% e sofre 6% menos',mais(EL_(3,.20),t=>{t.res*=.94;}),'080a0e 1c2028 383e4a 5c6472 949cac','301004 702c10 b05828 e09858 fcd8a8','elmao',[214,120,70],''],
 ['ambar','Casca de âmbar',3,3,6,'Pedra 23%, e às vezes o golpe não faz nada',mais(EL_(3,.23),RA('casco',.06)),'381404 78380c c07418 f0b03c ffe890','200c08 502818 885030 c08858 ecc898','cristais',[255,216,110],'cristal'],
 ['mundo','O peso do mundo',3,3,7,'Pedra 27%, misturas 9%',mais(EL_(3,.27),(t,b)=>{b.fus+=.09;}),'0c0c08 2c2c20 585840 949070 d0cca8','0c3040 1c7088 40b8c0 98f0e8 f0ffff','coroao',[120,240,230],'cristal'],
 ['pijama','Pijama',-1,0,-1,'A vida volta aos poucos, bem devagar',RA('volta',.003),'283050 4c609c 7c94d0 b0c4f0 e8f0ff','503858 9070a0 c8a8d8 f0d8f8 ffffff','touca',[250,240,250],'',5,160],
 ['marujo','Roupa de marujo',-1,0,-1,'Mana +12',t=>{t.fol+=12;},'404858 909cac d0d8e0 f4f8fc ffffff','0c1838 1c3878 3868b8 78a8e8 c8e0ff','quepe',[60,90,160],'',14,1300],
 ['circo','Roupa de circo',-1,1,-1,'Esquiva 12% mais longe',t=>{t.esq*=1.12;},'500c1c 9c1c30 dc4048 fc8878 ffd0c0','5c4404 b88c10 f4cc38 fff090 ffffe0','cartola',[255,226,110],'papel',26,3200],
 ['sobretudo','Sobretudo',-1,1,-1,'5% de chance de bater em dobro',(t,b)=>{b.crit+=.05;},'1c140c 443424 786044 a88c68 dcc49c','100c10 2c242c 504450 7c707c b0a4b0','aba',[90,74,66],'',44,8800],
 ['gala','Casaca de gala',-1,2,-1,'Poder 7% e vida 7%',mais(PO(.07),t=>vid(t,.07)),'04081c 101c4c 203888 4068c0 88a8f0','5c4000 b08818 ecc848 fff098 ffffff','quepe',[250,214,90],'ouro',78,26000],
 ['eclipse','Eclipse',-1,3,-1,'Poder 11%, e parado bate mais',mais(PO(.11),RA('olho',.10)),'040308 100c18 241c34 40305c 6c549c','5c2404 c06010 fcac30 ffe080 ffffe8','sol',[255,180,70],'sombra',110,0],
 ['relojoeiro','Casaco do relojoeiro',-1,3,-1,'Lança mais rápido, uma magia atrás da outra',mais(PO(.06),RA('pressa',.12)),'1c1008 4c3018 885c30 c09454 ecc890','20282c 50646c 8ca4a8 c8dcdc ffffff','lampiao',[190,240,230],'faisca',130,0],
 ['vazio','Feito de vazio',-1,3,-1,'Poder 15%, e às vezes o golpe atravessa você',mais(PO(.15),RA('casco',.05)),'000004 04040c 0c0c1c 1c1c38 383860','282850 5858a0 9898e0 d0d0ff ffffff','estilhas',[180,180,255],'sombra',145,0],
 ['primeira','A roupa do primeiro',-1,3,-1,'Poder 18%, vida 10% e misturas 8%',mais(PO(.18),t=>vid(t,.10),(t,b)=>{b.fus+=.08;}),'504838 98907c d8d0b8 f8f4e4 ffffff','5c4408 b89020 f4d458 fff4b0 ffffff','halao',[255,246,190],'ouro',160,0]].map(([id,n,el,r,k,x,f,tec,bar,chap,c,solta,nv,o])=>ROU[id]={id,n,el,r,nv:k<0?nv:TR_[k][0],o:k<0?o:TR_[k][1],x,f,tec,bar,chap,c,solta});
ROUPAS.forEach((r,i)=>{r.manto=9+i;});
// os trajes de temporada: de quem ajudou a vencer o chefe daquele tempo. servem para qualquer um
const ROUPASE=[
 ['solbarro','Traje de sol',(t,b)=>{b.el[0]+=.12;t.dano*=1.04;},'Fogo 12% e poder 4%','4c2010 843818 c06028 e89048 ffcc80','5c3804 a87010 f0b830 ffe080 fffce0','solbarro',[255,206,90],'ouro'],
 ['bobo','Traje de bobo da corte',mais(PO(.06),RA('vulto',8)),'Poder 6%, e nada acerta depois da esquiva','2c1048 542080 8c40b8 c078e0 ecc0ff','104830 1c8058 40c088 90ecc0 e0fff0','bobo',[255,206,70],'papel'],
 ['galhos','Manto de folhas',mais(PO(.06),t=>vid(t,.08)),'Poder 6% e vida 8%','481808 803010 c05420 e88838 ffc878','3c2410 6c4420 a07038 d0a060 f4d8a0','galhos',[226,120,40],'pluma'],
 ['orelhas','Pelo de lebre',mais(PO(.05),t=>{t.vel*=1.08;}),'Poder 5% e anda 8% mais rápido','503828 806048 b89070 dcbc98 fce8d0','383c68 6070a8 98a8d8 c8d4f4 ffffff','orelhas',[255,170,190],'papel'],
 ['coracao','Traje de espinhos',mais(PO(.06),(t,b)=>{b.suga+=.012;}),'Poder 6%, e parte do dano vira vida','40040c 7c1024 b82848 e86080 ffb0c4','102810 285028 508850 88c080 d0f0c0','coracao',[255,110,150],'pluma'],
 ['palha_','Traje de quadrilha',mais(PO(.06),(t,b)=>{b.fus+=.05;}),'Poder 6% e misturas 5%','581c14 983428 d86040 f49c68 ffd8a8','183860 2c64a0 50a0d8 98d0f4 e8f8ff','palha',[250,196,90],'brasa'],
 ['pingentes','Vestes de geleira',mais(PO(.05),RA('fria',45)),'Poder 5%, e quem bate de perto fica lento','183858 3068a0 60a0d8 a0d4f4 ecfcff','304058 607898 98b4d0 ccdff0 ffffff','pingentes',[200,240,255],'neve'],
 ['florada','Vestido de flores',mais(PO(.05),RA('volta',.006)),'Poder 5%, e sem levar golpe a vida volta','143818 2c6830 509c50 88cc78 d0f4b0','68183c a83468 e06498 f8a0c4 ffe0f0','florada',[255,140,190],'pluma'],
 ['abobora_','Traje de abóbora',mais(PO(.07),(t,b)=>{b.crit+=.03;}),'Poder 7%, e às vezes bate em dobro','140c18 281c30 443050 6c5080 a888c0','5c2004 a84408 f07c18 ffb050 ffe0a0','abobora_',[250,140,40],'brasa'],
 ['gorro','Casaco do velho',mais(PO(.06),t=>{t.res*=.94;}),'Poder 6% e sofre 6% menos','48080c 880c18 c82830 f06060 ffb0a8','a09890 c8c0b8 e8e4dc f8f8f4 ffffff','gorro',[250,250,255],'neve']].map(([id,n,f,x,tec,bar,chap,c,solta],i)=>ROU[id]={id,n,el:-1,r:3,nv:1,o:0,x,f,tec,bar,chap,c,solta,ev:1,manto:9+ROUPAS.length+i});
// a mesma roupa tem duas peças, compradas e vestidas à parte: o manto e o que vai na cabeça. o nível e o elemento são os mesmos. o preço é repartido
const divide=o=>{const b=Math.round(o*.3/10)*10;return[o-b,b];},PRECOR={60:[40,20],120:[80,40],500:[350,150],900:[630,270],2400:[1700,700],3600:[2500,1100],6500:[4500,2000],10000:[7000,3000],16000:[11000,5000],24000:[17000,7000],40000:[28000,12000]};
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
 ['realeza','Coroa de rei','Vida 12%',t=>vid(t,.12)],
 ['cinzas','Brasas no cabelo','Fogo 10%, e queima mais',mais(EL_(0,.10),t=>{t.queima*=1.15;})],['dragao','Chifres de dragão','Fogo 12% e vida 6%',mais(EL_(0,.12),t=>vid(t,.06))],['aurora_','Coroa do meio-dia','Fogo 14%, misturas 6%',mais(EL_(0,.14),(t,b)=>{b.fus+=.06;})],
 ['perola','Tiara de pérola','Água 10% e mana +16',mais(EL_(1,.10),t=>{t.fol+=16;})],['gelo','Elmo de gelo antigo','Água 12% e sofre 5% menos',mais(EL_(1,.12),t=>{t.res*=.95;})],['diluvio','Coroa do dilúvio','Água 14%, misturas 6%',mais(EL_(1,.14),(t,b)=>{b.fus+=.06;})],
 ['falcao','Asas da cabeça','Vento 10% e esquiva 8% mais longe',mais(EL_(2,.10),t=>{t.esq*=1.08;})],['furacao','Anel do furacão','Vento 12% e 5% de bater em dobro',mais(EL_(2,.12),(t,b)=>{b.crit+=.05;})],['aurora','Luzes do norte','Vento 14%, misturas 6%',mais(EL_(2,.14),(t,b)=>{b.fus+=.06;})],
 ['ferro','Elmo de ferro preto','Pedra 10% e vida 6%',mais(EL_(3,.10),t=>vid(t,.06))],['ambar','Coroa de âmbar','Pedra 12% e sofre 5% menos',mais(EL_(3,.12),t=>{t.res*=.95;})],['mundo','Coroa do mundo','Pedra 14%, misturas 6%',mais(EL_(3,.14),(t,b)=>{b.fus+=.06;})],
 ['pijama','Touca de dormir','Mana volta 5% mais rápido',t=>{t.regen*=1.05;}],['marujo','Boné de marujo','Anda 4% mais rápido',t=>{t.vel*=1.04;}],['circo','Cartola','Acha 10% mais objetos',()=>{}],['sobretudo','Chapéu de feltro','3% de chance de bater em dobro',(t,b)=>{b.crit+=.03;}],['gala','Quepe de gala','Vida 8%',t=>vid(t,.08)],
 ['eclipse','Coroa do eclipse','Poder 6%',PO(.06)],['relojoeiro','Óculos do relojoeiro','Mana +22',t=>{t.fol+=22;}],['vazio','Cacos de vazio','8% de chance de bater em dobro',(t,b)=>{b.crit+=.08;}],['primeira','Halo do primeiro','Poder 9% e mana +16',mais(PO(.09),t=>{t.fol+=16;})]].map(([id,n,x,f])=>{const r=ROU[id],[a,b]=PRECOR[r.o]||divide(r.o);r.o=a;return CAB[id]={id,n,x,f,el:r.el,r:r.r,nv:r.nv,o:b,cab:1};});
const podeR=(id,els,nivel)=>{const r=ROU[id];return!!r&&(r.el<0||els.includes(r.el))&&nivel>=r.nv;};
const nada_=()=>({el:[0,0,0,0],crit:0,reac:0,fus:0,suga:0,eco:0,furia:0});
// m: quanto a peça foi reforçada. o manto aguenta mais, e a cabeça guarda mais mana
function vesteR(id,T,bn,don,el,L=ROU,m=0,ra){const r=L[id];if(!r)return;T.forEach((t,i)=>{r.f(t,i?nada_():bn,don,el,i?null:ra);if(m)if(L===ROU){vid(t,.025*m);t.res*=1-.008*m;}else{t.fol+=3*m;t.regen*=1+.02*m;}});}
// ---------- ferreiro e costura ----------
const MAXM=9,CHANCE=[1,1,1,.80,.70,.60,.45,.35,.25],CUSTO=[40,80,140,260,420,640,980,1500,2300],CACO=.05,MAXC=4;
// chance de ir de m para m+1. cada caco, até quatro, soma 5%
const chance=(m,cacos=0)=>m>=MAXM?0:Math.min(1,CHANCE[m]+CACO*Math.min(MAXC,cacos|0));
// falhou: até o +3 nem falha; do +4 ao +6 desce um; do +7 em diante fica como está, ou quebra de vez. com âmbar nunca quebra
const QUEBRA=.40,falha=(m,ambar,r)=>m<3?m:m<6?m-1:ambar||r>=QUEBRA?m:-1;
const sobra=m=>Math.max(2,m-3); // cacos que ficam do que quebrou
// o que cada batida pede, além do ouro. peça de nível alto pede o que só bicho forte larga
const faixa=nv=>nv<20?0:nv<50?1:nv<90?2:3,FER=[['carvao','ponta','presa'],['ponta','presa','placa'],['placa','aco','lamina'],['aco','lamina','nucleo']],PAN=[['fio','asa','gosma'],['asa','gosma','cinza'],['cinza','osso','couro'],['osso','couro','couro']],QT=[2,2,2,3,3,4,4,5,6];
const soma_=(o,k,n)=>{o[k]=(o[k]|0)+n;return o;};
function receita(pano,nv,m){const l=(pano?PAN:FER)[faixa(nv)],g=m/3|0,o=soma_({},l[m%3],QT[m]);if(g)soma_(o,l[(m+1)%3],1+g);if(m===6)soma_(o,'selo',1);if(m===7)soma_(o,pano?'olho':'selo',pano?1:2);if(m===8)soma_(o,pano?'pagina':'olho',1+(pano?0:1));return o;}
const custo=(nv,m)=>Math.round(CUSTO[m]*(1+faixa(nv)*.6)/10)*10;
// abrir mais um encaixe no cajado: quanto mais tem, mais difícil
const FURO=[.85,.65,.45,.30],fura=a=>{const s=lugares(a),nv=CAJ[a.b].nv,f=faixa(nv);return s>=cabemC(a.b)?null:{ch:FURO[s],o:Math.round(160*(1+f)*(1+s*s*.9)/10)*10,mat:{...soma_({},FER[f][Math.min(2,s)],3+s),...(s>1?{selo:s-1}:{})}};};
const temMat=(b,mat)=>Object.keys(mat).every(k=>(b.mat?.[k]|0)>=mat[k]);
const poderDe=a=>{const b=a&&CAJ[a.b];return b?b.p+.045*a.m+.03*Math.max(0,a.m-6):0;};
const gastou=m=>CUSTO.slice(0,m).reduce((x,y)=>x+y,0)*.25;
// quanto a Firmina paga na hora. x: {caj}|{cri}|{rou}|{cab}|{mat}|{o:'poc'...}, n quantos
const vende=a=>{const b=CAJ[a.b];return Math.round((b.o?b.o*.3:(60+b.nv*11)*(b.r+1)*.7)+gastou(a.m)+(a.s|0)*40);};
const PRECO={poc:55,chama:700,ambar:1400,cla:1500};
const valor=x=>x.caj?vende(x.caj):Math.max(1,Math.round((x.cri?(CRI[x.cri].o||[300,600,1300,2400][CRI[x.cri].r])*.35:x.rou||x.cab?(()=>{const r=(x.rou?ROU:CAB)[x.rou||x.cab];return(r.o||(90+r.nv*14)*(r.r+1))*.3+gastou(x.m|0);})():x.mat?OB.OBJ[x.mat].v:PRECO[x.o]*.35)*(x.n||1)));
// o cajado entra na luta: mexe nos talentos e nos bônus do mago, do mesmo jeito que as bênçãos. ra: os efeitos do corpo
function veste(a,T,bn,don,el,ra){const b=a&&CAJ[a.b];if(!b)return;const k=1+poderDe(a);T.forEach((t,i)=>{t.dano*=k;const B=i?nada_():bn,q=i?null:ra;b.f?.(t,B,don,el,q);for(const c of (a.c||[]).slice(0,lugares(a)))CRI[c]?.f(t,B,don,el,q);});}
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,boa=a=>!!a&&typeof a==='object'&&Object.hasOwn(CAJ,a.b)&&int(a.m,0,MAXM)&&(a.s==null||int(a.s,0,4))&&Array.isArray(a.c)&&a.c.length<=lugares(a)&&a.c.every(c=>Object.hasOwn(CRI,c));
// ---------- o que a masmorra dá ----------
// ouro de uma horda vencida. grupo grande divide um pouco, mas cada um ainda leva mais do que sozinho no mesmo tempo
const ouro=(h,chefe,n,r)=>Math.round((6+2*Math.min(h,60))*(chefe?4.2:1)*(1+.85*(n-1))/n*(.85+.30*r));/* o grupo mata mais, e divide em partes iguais */
// quem acha mais objetos: o quartzo do cajado e a cartola
const sorte=f=>1+.15*((f?.arma?.c||[]).filter(c=>c==='quartzo').length)+(f?.cab==='circo'?.10:0);
const pesa=(l,w,r)=>{let v=r()*l.reduce((a,x)=>a+w(x),0);for(const x of l)if((v-=w(x))<=0)return x;return l[l.length-1];};
// os chapéus de temporada
const CABSE=ROUPASE.map((r,i)=>CAB[r.id]={...r,n:['Coroa de barro','Chapéu de guizos','Galhada','Orelhas de lebre','Antenas de coração','Chapéu de palha da festa','Coroa de pingentes','Coroa de flores','Cabeça de abóbora','Gorro do velho'][i],x:'Vida 6% e poder 3%',f:mais(PO(.03),t=>vid(t,.06))});
// cajado que combina com o nível de quem achou, quase sempre um pouco abaixo ou acima. raro é raro
const achaC=(h,nv,r)=>{const l=CAJS.filter(c=>c.nv<=nv+8&&c.id!=='galho'),c=l.length?pesa(l,c=>[1,.6,.26,.05+Math.min(.07,h*.002)][c.r]*Math.exp(-Math.abs(nv-c.nv)/16),r):CAJ.galho;return{b:c.id,m:r()<.12?1+(r()*2|0):0,c:[],s:nasceC(c.id,r)};};
const achaK=(h,r)=>pesa(CRIS,c=>[1,.55,h>9?.22:0,h>19?.07:0][c.r],r).id;
// chefe quase sempre deixa alguma coisa. fora dele, bicho de elite larga cajado de vez em quando
function tesouro(h,nv,r,chefe=1,elites=0,s=1){const o={};if(r()<(chefe?.48:.003+.014*elites)*s)o.caj=achaC(h,nv,r);if(r()<(chefe?.55:.018+.012*elites)*s)o.cri=achaK(h,r);if(chefe&&r()<.80)o.cacos=1+(r()*3|0);if(chefe&&r()<.14*s)o.peca=1;return o;}
// uma peça de roupa que ela ainda não tem. devolve {rou}|{cab}|nada
function achaR(b,els,nv,r){const l=[...ROUPAS.filter(q=>!b.rou.includes(q.id)).map(q=>({rou:q.id,q})),...CABS.filter(q=>!b.cab.includes(q.id)).map(q=>({cab:q.id,q}))].filter(z=>(z.q.el<0||els.includes(z.q.el))&&z.q.nv<=nv+6);if(!l.length)return null;const z=pesa(l,z=>[1,.6,.3,.10][z.q.r]*Math.exp(-Math.abs(nv-z.q.nv)/14),r);return z.rou?{rou:z.rou}:{cab:z.cab};}
const LIMITE={poc:9,chama:3,ambar:9,armas:30,mat:999},LEVA=3; // quantas poções cabem no cinto numa descida
const TAXA=.08; // o que a Firmina fica de cada venda
// o que cada cidade tem na loja de cajados e de cristais
const VENDE={vila:['galho','estaca','pastor','colher','remo','vassoura','muleta','guarda','tocha','concha','pipa','picareta','bengala'],porto:['remo','muleta','guarda','concha','pipa','farol','taco','chave','espelho','ancora'],forja:['pastor','guarda','tocha','picareta','bengala','chave','antena','foice','ancora'],livros:['colher','farol','batuta','flauta','antena','espelho','microfone','fuso']},VENDEC={vila:['rubi','granada','safira','citrino','quartzo'],porto:['safira','jade','topazio','marinha','celestita','coral','turquesa'],forja:['rubi','topazio','granada','cornalina','malaquita','hematita','ametista'],livros:['jade','citrino','quartzo','ametista','turquesa','celestita','cornalina']};
const nova=()=>({ouro:0,armas:[],usa:0,cri:{},cacos:0,poc:0,chama:0,ambar:0,u:1,cla:0,rou:[],ves:'',cab:[],vca:'',mat:{},rf:{},cf:{},pod:[],podU:''});
// quem comprou a roupa quando ela vinha inteira fica com as duas peças. cajado de antes fica com os encaixes que já tinha
const parte=b=>{if(b&&!Array.isArray(b.cab)){b.cab=(b.rou||[]).slice();b.vca=b.ves||'';}if(b)for(const a of b.armas||[])if(a.s==null)a.s=Math.max((a.c||[]).length,lugares(a));return b;};
const api={CAJSE,ROUPASE,CABSE,ROU,ROUPAS,CAB,CABS,parte,podeR,vesteR,CAJ,CAJS,CRI,CRIS,lugares,cabemC,nasceC,encaixe,fura,receita,custo,faixa,temMat,MAXM,CHANCE,CUSTO,MAXC,QUEBRA,chance,falha,sobra,poderDe,vende,valor,veste,boa,ouro,sorte,tesouro,achaC,achaR,PRECO,LIMITE,LEVA,TAXA,VENDE,VENDEC,nova};
if(no)module.exports=api;raiz.Bolsa=api;
})(typeof globalThis!=='undefined'?globalThis:this);
