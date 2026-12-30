// EVENTOS — o calendário. Só contas e textos: o celular e o servidor usam o mesmo arquivo e chegam ao mesmo resultado.
//  raide: o portal vermelho, na primeira semana de cada mês. corpo, versão, golpes, sala e prêmio são sorteados pelo mês, e nada se repete perto
//  saz: os de temporada. uma vida só para o mundo inteiro. quem dá o golpe final leva o poder; se ninguém vence, ele vai embora até o ano seguinte
(function(raiz){
'use strict';
const DIA=864e5,BRT=3*3600e3,sorteio=s=>{let a=s>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
// ---------- os do portal vermelho ----------
// golpes: os que só ele tem, na ordem em que aparecem. caj: o cajado que ele larga na primeira vitória do mês
const RAIDES=[
 {id:'cavaleiro',corpo:'t_cavaleiro',nome:'Cavaleiro Vazio',el:3,tema:0,golpes:['espadada','investe','bumerangue','guarda'],caj:'juramento',x:'A armadura continua lutando. Ninguém sabe há quanto tempo está vazia.'},
 {id:'rainha',corpo:'t_rainha',nome:'Rainha das Vespas',el:2,tema:4,golpes:['rasante','enxame','mel','colmeias','ferrao'],caj:'colmeia',x:'Ela não esquece o cheiro de quem entrou na colmeia.'},
 {id:'capitao',corpo:'t_capitao',nome:'Capitão Afogado',el:1,tema:1,golpes:['ancora','navio','tentaculos','mare'],caj:'naufragio',x:'O navio afundou. Ele não aceitou.'},
 {id:'ferreiro',corpo:'t_ferreiro',nome:'Ferreiro do Fundo',el:0,tema:8,golpes:['bigorna','fenda','laminas','fornalha','fagulhas'],caj:'bigorna_',x:'O Brás aprendeu com alguém. Foi com ele.'},
 {id:'arvore',corpo:'t_arvore',nome:'Árvore Que Anda',el:3,tema:2,golpes:['bracada','troncos','frutos','raizes','sementes'],caj:'broto',x:'Cresceu em cima de uma cidade inteira. Ainda dá para ver os telhados.'},
 {id:'dragao',corpo:'t_dragao',nome:'Dragão Cego',el:0,tema:7,golpes:['sopro','rabada','escuta','voo'],caj:'escama',x:'Ele escuta o seu passo. E a sua respiração.'},
 {id:'coruja',corpo:'t_coruja',nome:'Coruja da Meia-noite',el:2,tema:6,golpes:['mergulho','pisca','penas','escuro'],caj:'pupila',x:'Quando ela pisca, a sala inteira some.'},
 {id:'caranguejo',corpo:'t_caranguejo',nome:'Castelo Que Anda',el:1,tema:1,golpes:['atropela','canhoes','enterra','pincas','bolhas'],caj:'torreao',x:'Tem gente morando lá em cima. Eles não querem descer.'},
];
// cada versão muda a cor, o elemento e um pouco do jeito
const VERSOES=[{id:'',nome:''},{id:'brasa',nome:'de Brasa',el:0,cor:[255,110,40,.24]},{id:'gelo',nome:'de Gelo',el:1,cor:[120,200,255,.26]},{id:'vento',nome:'do Vendaval',el:2,cor:[150,255,215,.24],vel:1.18},{id:'pedra',nome:'de Pedra',el:3,cor:[160,150,150,.32],vida:1.14,vel:.92},{id:'sombra',nome:'das Sombras',cor:[96,50,170,.28],vel:1.08},{id:'ouro',nome:'de Ouro',cor:[255,206,80,.30],vida:1.08},{id:'sangue',nome:'Furioso',cor:[210,20,40,.26],vel:1.22,vida:.92}];
const COMUNS=['aneis','xadrez','ponteiros','marcados','juntos','cristais','prisao','chuva','buraco','muralha'];
// três dele para começar, mais um dele e um comum, e no fim tudo. no portal, só o primeiro é sempre o mesmo
const fasesDe=(g,l,r)=>{if(r)g=[g[0],...baralha(g.slice(1),r)];return[g.slice(0,3),[...g.slice(0,4),l[0]],[...g,l[1],l[2]]];};
// em que cidade o portal abre: as quatro passam antes de alguma repetir, e nunca duas vezes seguidas
const CIDS=['vila','porto','forja','livros'],cidDe=mes=>{const c=Math.floor(mes/4),o=c=>{const l=baralha(CIDS,sorteio(c*6007+56));if(c>0&&l[0]===o(c-1)[3])[l[0],l[1]]=[l[1],l[0]];return l;};return o(c)[mes-c*4];};
// ---------- os de temporada ----------
// dias em horário de Brasília. cid e ponto: onde ele fica na cidade. poder: o que só quem dá o golpe final leva
const pascoa=a=>{const c=a%19,b=a/100|0,d=a%100,e=b>>2,f=b%4,g=(b+8)/25|0,h=(b-g+1)/3|0,i=(19*c+b-e-h+15)%30,k=d>>2,l=d%4,m=(32+2*f+2*k-i-l)%7,n=(c+11*i+22*m)/451|0,q=i+m-7*n+114;return Date.UTC(a,(q/31|0)-1,q%31+1);},dia=(a,m,d)=>Date.UTC(a,m-1,d);
const SAZ=[
 {id:'verao',nome:'Sol de Barro',corpo:'t_sol',el:0,cid:'porto',tema:6,golpes:['rolo','olhar','raios','poente'],poder:'solzinho',chapeu:'solbarro',de:a=>dia(a,1,15),dura:10,x:'O barro secou, e o sol não quis mais se pôr.'},
 {id:'carnaval',nome:'Rei Bobo',corpo:'t_bobo',el:2,cid:'vila',tema:0,golpes:['malabares','copias','cartas','caixas','pulos'],poder:'confete',chapeu:'bobo',de:a=>pascoa(a)-52*DIA,dura:9,x:'Ninguém riu da última piada. Ele vai contar de novo.'},
 {id:'outono',nome:'Senhor das Folhas',corpo:'t_folhas',el:3,cid:'livros',tema:5,golpes:['redemunho','montes','vendaval','raizes'],poder:'ventania',chapeu:'galhos',de:a=>dia(a,3,20),dura:10,x:'Cada folha que cai leva o nome de alguém.'},
 {id:'pascoa',nome:'Lebre de Março',corpo:'t_lebre',el:2,cid:'vila',tema:4,golpes:['ziguezague','ovos','toca','triplo'],poder:'ninhada',chapeu:'orelhas',de:a=>pascoa(a)-7*DIA,dura:9,x:'Os ovos não são de chocolate.'},
 {id:'namorados',nome:'Coração de Espinho',corpo:'t_coracao',el:1,cid:'porto',tema:8,golpes:['chicote','batida','abraco','laco'],poder:'abraco',chapeu:'coracao',de:a=>dia(a,6,7),dura:8,x:'Alguém prometeu voltar. Ele ainda está esperando.'},
 {id:'junina',nome:'Fogueira Viva',corpo:'t_fogueira',el:0,cid:'forja',tema:8,golpes:['cobra','saltofogo','balao','fogos'],poder:'rojao',chapeu:'palha_',de:a=>dia(a,6,20),dura:11,x:'Pularam a fogueira tantas vezes que ela aprendeu a pular também.'},
 {id:'inverno',nome:'Velha do Gelo',corpo:'t_gelo',el:1,cid:'livros',tema:5,golpes:['patina','pilares','bafo','nevasca'],poder:'geleira',chapeu:'pingentes',de:a=>dia(a,7,10),dura:10,x:'Ela só quer um abraço. Quem abraçou ainda está lá.'},
 {id:'primavera',nome:'Jardineira',corpo:'t_jardineira',el:3,cid:'vila',tema:4,golpes:['poda','vinhas','vasos','flores'],poder:'jardim',chapeu:'florada',de:a=>dia(a,9,22),dura:10,x:'Ela planta gente. Diz que nasce mais bonito.'},
 {id:'halloween',nome:'Espantalho da Meia-noite',corpo:'t_abobora',el:0,cid:'vila',tema:2,golpes:['foice','cabeca','corvos','lanternas','escuro'],poder:'abobora',chapeu:'abobora_',de:a=>dia(a,10,24),dura:10,x:'A lavoura morreu faz tempo. Ele continua espantando.'},
 {id:'natal',nome:'Velho do Saco',corpo:'t_natal',el:1,cid:'livros',tema:5,golpes:['sacada','treno','ensaca','presentes','nevasca'],poder:'treno',chapeu:'gorro',de:a=>dia(a,12,15),dura:19,x:'Ele também tem uma lista. Só que ela é bem mais curta.'},
];
const SAZI={};for(const s of SAZ)SAZI[s.id]=s;const RAII={};for(const s of RAIDES)RAII[s.id]=s;
// ---------- as contas ----------
const mesDe=t=>{const d=new Date(t-BRT);return(d.getUTCFullYear()-2026)*12+d.getUTCMonth();},baralha=(l,r)=>{l=l.slice();for(let i=l.length;i-->1;){const k=(r()*(i+1))|0;[l[i],l[k]]=[l[k],l[i]];}return l;};
// a ordem dos corpos: todos vêm antes de algum repetir, e o primeiro de uma volta nunca é o último da outra
const ordem=c=>{const n=RAIDES.length,l=baralha([...Array(n).keys()],sorteio(c*7919+17));if(c<1)return l;/* os quatro últimos da volta anterior só voltam na segunda metade desta */const u=ordem(c-1).slice(-4);return[...l.filter(k=>!u.includes(k)),...l.filter(k=>u.includes(k))];};
// a folha do raide de um mês (0 = janeiro de 2026): quem é, a versão e o que faz em cada fase
function raide(mes){const n=RAIDES.length,c=Math.floor(mes/n),R=RAIDES[ordem(c)[mes-c*n]],r=sorteio(mes*104729+4001);const ant=mes%VERSOES.length,ver=VERSOES[(mes*3+((mes/VERSOES.length)|0))%VERSOES.length];void ant;const l=baralha(COMUNS,r);
  const ano=2026+Math.floor(mes/12),m=mes-Math.floor(mes/12)*12,de=Date.UTC(ano,m,1)+BRT;return{tipo:'raide',id:'r'+mes,mes,corpo:R.corpo,ch:R.id,nome:R.nome+(ver.nome?' '+ver.nome:''),ver:ver.id,el:ver.el??R.el,tema:R.tema,fases:fasesDe(R.golpes,l,r),caj:R.caj,x:R.x,cid:cidDe(mes),de,ate:de+7*DIA,sem:mes*7307+91};}
function saz(id,ano){const s=SAZI[id],r=sorteio(ano*7+s.id.length*131+s.id.charCodeAt(0)),l=baralha(COMUNS,r),de=s.de(ano)+BRT;return{tipo:'saz',id:s.id+ano,saz:s.id,corpo:s.corpo,ch:s.id,nome:s.nome,ver:'',el:s.el,tema:s.tema,fases:fasesDe(s.golpes,l),poder:s.poder,chapeu:s.chapeu,cid:s.cid,x:s.x,de,ate:de+s.dura*DIA,sem:ano*911+s.id.length};}
// tudo que toca o intervalo, em ordem
function entre(a,b){const l=[];for(let m=mesDe(a)-1;m<=mesDe(b)+1;m++)if(m>=0)l.push(raide(m));const y0=new Date(a-BRT).getUTCFullYear(),y1=new Date(b-BRT).getUTCFullYear();for(let y=y0-1;y<=y1+1;y++)for(const s of SAZ)l.push(saz(s.id,y));return l.filter(e=>e.ate>a&&e.de<b).sort((p,q)=>p.de-q.de);}
const agora=t=>entre(t,t+1).filter(e=>e.de<=t&&t<e.ate),proximos=(t,n=6)=>entre(t,t+400*DIA).filter(e=>e.de>t).slice(0,n),pega=id=>{const m=/^r(\d+)$/.exec(id);if(m)return raide(+m[1]);const s=/^([a-z]+)(\d{4})$/.exec(id);return s&&SAZI[s[1]]?saz(s[1],+s[2]):null;};
const api={RAIDES,VERSOES,COMUNS,SAZ,raide,saz,agora,proximos,entre,pega,mesDe,DIA};if(typeof module!=='undefined')module.exports=api;raiz.Eventos=api;
})(typeof globalThis!=='undefined'?globalThis:this);
