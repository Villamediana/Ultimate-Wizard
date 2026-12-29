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
const CAJ={},CAJS=L.map(([id,n,p,r,o,x,f,d,cab,c,h])=>CAJ[id]={id,n,p,r,o,x,f,d,cab,c,h});
// cristais: encaixam no cajado e racham se forem tirados. um lugar de começo, outro no +4 e outro no +7
const K=[['rubi','Rubi','+6% de Poder',260,[255,92,84],(t)=>{t.dano*=1.06;}],['granada','Granada','Vida +9%',240,[255,150,90],(t)=>{t.vida=Math.round((100+t.vida)*1.09)-100;}],['safira','Safira','+14 de mana',220,[92,160,255],(t)=>{t.fol+=14;}],['jade','Jade','Mana volta 14% mais rápido',240,[110,226,160],(t)=>{t.regen*=1.14;}],['topazio','Topázio','Sofre 5% menos dano',300,[255,214,110],(t)=>{t.res*=.95;}],['ametista','Ametista','5% de chance de bater em dobro',420,[196,130,255],(t,b)=>{b.crit+=.05;}],['opala','Opala','Misturas batem 11% mais',0,[236,226,255],(t,b)=>{b.fus+=.11;}],['onix','Ônix','Tira um pouco de vida de quem você acerta',0,[96,84,120],(t,b)=>{b.suga+=.010;}]];
const CRI={},CRIS=K.map(([id,n,x,o,c,f])=>CRI[id]={id,n,x,o,c,f});
const lugares=m=>1+(m>3?1:0)+(m>6?1:0);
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
function tesouro(sec,r){const o={};if(r()<.20+Math.min(.15,sec*.015)){const q=[0,60,12+sec*2.2,sec>3?1.5+sec*.8:0],t=q[1]+q[2]+q[3];let v=r()*t,ra=1;while(ra<3&&(v-=q[ra])>0)ra++;const l=CAJS.filter(c=>!c.o&&c.r===ra);const b=l[(r()*l.length)|0];if(b)o.caj={b:b.id,m:0,c:[]};}if(r()<.26){const l=sec>2?CRIS:CRIS.filter(c=>c.o);o.cri=l[(r()*l.length)|0].id;}if(r()<.45)o.cacos=1+(r()*2|0);return o;}
const PRECO={poc:55,chama:700,ambar:1400,cla:1500},LIMITE={poc:9,chama:3,ambar:9,armas:24},LEVA=3; // quantas poções cabem no cinto numa descida
const TAXA=.08; // o que a Firmina fica de cada venda
// o que cada cidade tem na loja de cajados e de cristais
const VENDE={vila:['galho','pastor','remo','vassoura'],porto:['remo','guarda','pastor'],forja:['pastor','vassoura','guarda'],livros:['remo','vassoura','guarda']},VENDEC={vila:['rubi','granada','safira'],porto:['safira','jade','topazio'],forja:['rubi','topazio','ametista'],livros:['jade','ametista','granada']};
const nova=()=>({ouro:0,armas:[],usa:0,cri:{},cacos:0,poc:0,chama:0,ambar:0,u:1,cla:0});
const api={CAJ,CAJS,CRI,CRIS,lugares,MAXM,CHANCE,CUSTO,MAXC,QUEBRA,chance,falha,sobra,poderDe,vende,veste,boa,ouro,tesouro,PRECO,LIMITE,LEVA,TAXA,VENDE,VENDEC,nova};
if(typeof module!=='undefined')module.exports=api;raiz.Bolsa=api;
})(typeof globalThis!=='undefined'?globalThis:this);
