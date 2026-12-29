// CIDADES — onde o Cooperativo mora: as plantas, quem vive em cada uma e o que cada um diz. Só dados e montagem; quem anda por elas é cidade.js.
// Cada morador caiu de um ano diferente e ficou. Ninguém dá missão: a história está no que eles contam, no que muda na rua e nos cajados.
(raiz=>{'use strict';
const semente=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
// quantos quadrados cada construção ocupa, contados do pé para cima
const PE={casa0:[5,3],casa1:[6,3],casa2:[5,3],casarao:[6,3],taverna:[7,3],torre:[3,2],capela:[5,3],sobrado:[5,3],ruina:[5,2],relogio:[1,1],moinho:[5,3],oficina:[7,3],portao:[5,2],chafariz:[4,3],tenda:[4,3],farol:[3,3],mural:[3,1],podio:[1,1],barraca_c:[3,2],barraca_k:[3,2],barraca_p:[3,2],barraca_f:[3,2],barraca_b:[3,2],barraca_t:[3,2],banca_livros:[3,1],bote:[0,0],lanterna:[1,1],estante0:[1,1],estante1:[1,1],estante2:[1,1]};
class Planta{
  constructor(W,H,tema,sem){this.W=W;this.H=H;this.t=tema;this.r=semente(sem);this.g=[...Array(H)].map(()=>Array(W).fill('#'));this.p=[...Array(H)].map(()=>Array(W).fill('.'));this.casas=[];this.pts={};this.bairros=[];this.luzes=[];}
  em(x,y){return x>0&&y>0&&x<this.W-1&&y<this.H-1;}
  // abre um pedaço de chão redondo, de beirada torta
  chao(cx,cy,rx,ry,q='.'){const f=[0,1,2,3,4,5,6,7].map(()=>.90+this.r()*.18);for(let y=Math.floor(cy-ry-1);y<=cy+ry+1;y++)for(let x=Math.floor(cx-rx-1);x<=cx+rx+1;x++){if(!this.em(x,y))continue;const a=Math.atan2(y-cy,x-cx)/6.2832*8+8,i=Math.floor(a)&7,k=a-Math.floor(a),m=f[i]*(1-k)+f[(i+1)&7]*k;if(((x-cx)/rx)**2+((y-cy)/ry)**2<m*m){if(this.g[y][x]==='#')this.g[y][x]='.';if(q!=='.')this.p[y][x]=q;}}return this;}
  // rua de um ponto a outro
  rua(l,larg=3,q=':'){for(let i=1;i<l.length;i++){const [x0,y0]=l[i-1],[x1,y1]=l[i],n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let k=0;k<=n;k++){const cx=Math.round(x0+(x1-x0)*k/n),cy=Math.round(y0+(y1-y0)*k/n),d=(larg-1)/2;for(let v=-Math.floor(d);v<=Math.ceil(d);v++)for(let u=-Math.floor(d);u<=Math.ceil(d);u++)if(this.em(cx+u,cy+v)){if(this.g[cy+v][cx+u]==='#')this.g[cy+v][cx+u]='.';this.p[cy+v][cx+u]=q;}}}return this;}
  agua(cx,cy,rx,ry){for(let y=0;y<this.H;y++)for(let x=0;x<this.W;x++)if(this.em(x,y)&&((x-cx)/rx)**2+((y-cy)/ry)**2<1+.10*Math.sin(x*1.7+y))this.g[y][x]='~';return this;}
  poe(c,...l){for(const [x,y] of l)if(this.em(x,y)){this.g[y][x]=c;if(c==='y')this.luzes.push([x,y]);}return this;}
  // construção: o desenho, e embaixo dele quadrados que não deixam passar
  faz(n,x,y,o={}){const [w,h]=PE[n]||[1,1],x0=x-(w>>1);for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(this.em(x0+i,y-j))this.g[y-j][x0+i]=o.mole?this.g[y-j][x0+i]:'%';/* nenhuma árvore na frente da porta */for(let j=1;j<3;j++)for(let i=-1;i<=w;i++)if(this.em(x0+i,y+j)&&this.g[y+j][x0+i]==='#')this.g[y+j][x0+i]='.';this.casas.push([n,x,y]);return this;}
  // a estrada de terra que atravessa a cidade: é por ela que passa a carroça
  estrada(y){this.rua([[1,y],[this.W-2,y]],3,',');this.trilho=y;return this;}
  // poste aceso: ocupa um quadrado e dá luz
  luz(n,...l){for(const [x,y] of l)if(this.em(x,y)&&!'%~'.includes(this.g[y][x])){this.faz(n,x,y);this.luzes.push([x,y]);}return this;}
  ponto(k,x,y){this.pts[k]=[x,y];return this;}
  bairro(n,x0,y0,x1,y1){this.bairros.push({n,x0,y0,x1,y1});return this;}
  mato(n){for(let k=0,t=0;k<n&&t<900;t++){const x=1+(this.r()*(this.W-2)|0),y=1+(this.r()*(this.H-2)|0);if(this.g[y][x]==='.'&&this.p[y][x]==='.'&&[[1,0],[-1,0],[0,1],[0,-1]].every(([i,j])=>this.g[y+j][x+i]==='.')){this.g[y][x]=this.r()<.5?'h':'r';k++;}}return this;}
  fim(){return{t:this.t,l:this.g.map(l=>l.join('')),piso:this.p.map(l=>l.join('')),casas:this.casas,pts:this.pts,bairros:this.bairros,luzes:this.luzes,trilho:this.trilho||0};}
}
// o que a cidade ganha com o trabalho de todos: cada chefe vencido, por qualquer grupo, conta um
const OBRAS=[[0,'','A vila'],[15,'ponte','A ponte da ilha'],[40,'lampioes','A luz das ruas'],[80,'moinho','O moinho'],[140,'horta','A horta de todo mundo'],[220,'chafariz','O chafariz'],[320,'casa','Uma casa nova'],[450,'sino','A festa na praça']];
const tem=(n,k)=>{const o=OBRAS.find(q=>q[1]===k);return!!o&&n>=o[0];};

const MAPAS={
  // ---------- a vila da fogueira: a primeira, em volta do fogo do Nico ----------
  vila(ob){const P=new Planta(64,54,6,1284);
    P.chao(32,25,14,11).chao(53,22,11,11).chao(11,22,11,11).chao(32,8,14,7).chao(51,43,13,10).chao(17,44,16,9).chao(32,46,8,7).chao(32,31,31,3.4).chao(58,48,5,4);
    P.chao(32,24,10,7.6,':').rua([[32,8],[32,30]],4).rua([[40,23],[61,23]],3).rua([[23,23],[3,23]],3).rua([[32,29],[32,51]],3).rua([[33,43],[59,43]],2,',').rua([[31,42],[13,39]],2,',');P.estrada(32).rua([[32,30],[32,34]],3);
    // praça
    if(tem(ob,'chafariz'))P.faz('chafariz',32,22);else P.poe('w',[32,21]);
    P.faz('podio',26,18).faz('podio',32,17).faz('podio',38,18);P.ponto('t2',26,18).ponto('t1',32,17).ponto('t3',38,18);P.faz('mural',42,18).ponto('mural',42,19).faz('relogio',24,27);
    P.g[27][32]='f';P.poe('z',[29,27],[35,27],[27,24],[37,24]);
    // portão das masmorras
    P.faz('portao',32,5).ponto('portao',32,7).poe('y',[28,7],[36,7]);P.ponto('capita',35,8).faz('torre',41,9);
    // mercado
    P.faz('taverna',47,16).faz('casarao',57,16);P.faz('barraca_c',46,20).faz('barraca_k',51,20).faz('barraca_p',57,20);P.ponto('cajados',48,22).ponto('cristais',53,22).ponto('pocoes',59,22).faz('barraca_f',47,28).faz('barraca_b',52,28).faz('barraca_t',57,28);P.ponto('mascate',44,25).poe('c',[49,28],[54,28]).poe('b',[43,16],[60,20]);
    // rua do ferreiro
    P.faz('oficina',10,19).poe('i',[13,21]).ponto('ferreiro',11,21).poe('b',[4,20],[5,19]).poe('c',[17,19]).faz('ruina',19,17).faz('sobrado',7,29).faz('casa2',15,29);
    // tenda dos clãs
    P.faz('tenda',24,9).ponto('cla',24,11).poe('y',[21,10]);
    // casas, moinho e horta
    P.faz('casa1',43,40).faz('capela',50,40).faz('casa0',57,40);if(tem(ob,'moinho'))P.faz('moinho',58,49);if(tem(ob,'casa'))P.faz('casa2',44,51);P.poe('a',[51,46],[52,46],[51,48],[52,48]);if(tem(ob,'horta'))P.poe('a',[53,46],[54,46],[53,48],[54,48]).poe('n',[50,50],[51,50],[52,50],[53,50],[54,50]);
    // lago: a ilha só tem caminho depois da ponte
    P.agua(14,46,11,5.6);for(let y=43;y<=49;y++)for(let x=6;x<=17;x++)if(((x-11.5)/3.6)**2+((y-46)/2.1)**2<1)P.g[y][x]='.';P.ponto('ilha',11,46);if(tem(ob,'ponte'))for(let x=14;x<=27;x++)if(P.g[46][x]==='~')P.g[46][x]='=';P.faz('bote',19,49,{mole:1});P.ponto('pescador',24,41).poe('z',[22,40],[27,44]);
    P.poe('y',[22,30],[42,30],[52,30],[10,31],[25,21],[39,21],[28,38],[36,40]);if(tem(ob,'lampioes'))P.poe('y',[45,24],[56,24],[8,25],[19,25],[29,13],[35,13],[29,48],[41,45],[50,45],[60,30],[3,30]);
    P.ponto('nasce',32,35).ponto('estrada',26,31).ponto('carroca',25,30).ponto('velho',39,46).ponto('livros',22,27).ponto('crianca',29,40).ponto('moca',44,30).ponto('mocoila',20,34).ponto('volta',32,9);
    P.bairro('Tenda dos clãs',18,3,28,13).bairro('Portão das masmorras',28,1,46,13).bairro('Praça',21,14,43,30).bairro('Mercado',43,14,63,30).bairro('Rua do ferreiro',1,10,21,30).bairro('Estrada',1,30,63,35).bairro('Lago',1,35,28,53).bairro('Casas',36,35,63,53);
    return P.mato(26).fim();},
  // ---------- porto: água de todo lado ----------
  porto(){const P=new Planta(54,44,5,1890);P.chao(26,20,14,10).chao(42,16,9,8).chao(11,18,9,8).chao(27,7,9,5).chao(26,34,10,7);P.agua(27,44,40,9);P.agua(51,30,7,12);P.agua(1,32,8,9);
    P.chao(26,20,8,5.6,':').rua([[26,8],[26,33]],3).rua([[32,19],[48,17]],3).rua([[20,19],[5,18]],3).estrada(28).rua([[26,26],[26,33]],3);
    for(let y=33;y<=40;y++)for(const x of [25,26,27])P.g[y][x]='=';for(let x=18;x<=34;x++)if(P.g[38][x]==='~')P.g[38][x]='=';for(const x of [1,2,3,4,5,6,7,8,45,46,47,48,49,50,51,52])if(P.g[28][x]==='~')P.g[28][x]='=';
    P.g[21][26]='f';P.poe('z',[23,21],[29,21]);P.faz('portao',27,5).ponto('portao',27,7).ponto('volta',27,9).poe('y',[23,7],[31,7]).ponto('capita',30,8);P.faz('farol',46,12).poe('y',[43,14]);P.faz('barraca_k',38,14).faz('barraca_c',34,15).ponto('cristais',40,16).ponto('cajados',36,17);P.faz('barraca_p',16,15).ponto('pocoes',18,17).faz('taverna',8,15).faz('casa2',43,24).faz('sobrado',8,25).faz('barraca_f',18,25).faz('mural',21,15).ponto('mural',21,16);
    P.faz('bote',20,41,{mole:1}).faz('bote',33,42,{mole:1}).faz('bote',37,36,{mole:1});P.poe('b',[23,31],[29,31],[22,30]).poe('c',[30,30],[31,31],[36,25],[37,25]);P.poe('y',[20,17],[32,17],[14,26],[40,26],[30,30],[24,36],[28,40]);P.ponto('pescador',28,37).ponto('nasce',26,24).ponto('estrada',22,27).ponto('carroca',21,26).ponto('mascate',22,23).ponto('velho',12,20).ponto('crianca',31,24);
    P.bairro('Portão das masmorras',16,1,38,11).bairro('Farol',39,6,53,20).bairro('Cais',14,28,40,43).bairro('Rua das redes',1,10,17,26).bairro('Praça do porto',18,12,38,28);return P.mato(18).fim();},
  // ---------- brasa alta: cinza, forja e gente que fala pouco ----------
  forja(){const P=new Planta(52,44,8,1422);P.chao(26,21,14,10).chao(9,20,8,8).chao(43,20,8,8).chao(26,7,12,5).chao(26,36,14,7);P.agua(43,36,6,4);P.agua(7,36,5,4);
    P.chao(26,21,8,5.4,':').rua([[26,8],[26,40]],3).rua([[32,21],[47,20]],3).rua([[20,21],[4,20]],3).estrada(30).rua([[26,28],[26,33]],3);P.g[22][26]='f';P.poe('z',[23,22],[29,22]);
    P.faz('portao',26,5).ponto('portao',26,7).ponto('volta',26,9).ponto('capita',29,8).poe('y',[22,7],[30,7]);P.faz('oficina',9,17).ponto('ferreiro',10,19).poe('i',[12,19],[6,20]);P.faz('oficina',43,16).poe('i',[46,18]);P.faz('barraca_c',36,17).ponto('cajados',38,19).faz('barraca_k',16,17).ponto('cristais',18,19);P.poe('H',[20,13],[21,13],[31,13],[32,13]);P.faz('casa2',17,37).faz('casarao',35,37).faz('torre',15,8).faz('ruina',21,40).faz('mural',31,16).ponto('mural',31,17);P.poe('b',[14,22],[15,22],[37,23]).poe('c',[39,23],[13,23]);
    P.poe('y',[20,18],[32,18],[19,27],[33,28],[23,33],[29,33]);P.ponto('nasce',26,25).ponto('estrada',22,29).ponto('carroca',21,28).ponto('mascate',22,24).ponto('velho',30,27).ponto('crianca',22,34);
    P.bairro('Portão das masmorras',14,1,38,11).bairro('As forjas',1,10,17,28).bairro('Forja velha',37,10,51,28).bairro('Praça da brasa',18,12,36,28).bairro('Casas de pedra',12,29,40,43);return P.mato(14).fim();},
  // ---------- cidade dos livros: neve, silêncio e papel ----------
  livros(){const P=new Planta(52,44,7,1711);P.chao(26,20,14,10).chao(9,19,8,8).chao(43,19,8,8).chao(26,7,10,5).chao(26,36,14,7);P.agua(43,36,6,3.6);
    P.chao(26,20,8.4,5.6,':').rua([[26,8],[26,40]],3).rua([[32,20],[47,19]],3).rua([[20,20],[4,19]],3).estrada(29).rua([[26,27],[26,32]],3);P.g[21][26]='f';P.poe('z',[23,21],[29,21],[23,24],[29,24]);
    P.faz('portao',26,5).ponto('portao',26,7).ponto('volta',26,9).ponto('capita',29,8).poe('y',[22,7],[30,7]);P.faz('banca_livros',38,17).faz('banca_livros',43,17).faz('banca_livros',40,22).ponto('livros',41,19).poe('k',[35,15],[36,15],[37,15],[47,15],[48,15]);P.faz('capela',9,16).faz('casarao',43,13).faz('casa0',15,37).faz('sobrado',34,37).faz('casa1',21,38).faz('relogio',26,14).faz('barraca_k',16,17).ponto('cristais',18,19).faz('barraca_p',6,24).ponto('pocoes',8,26).faz('mural',31,15).ponto('mural',31,16);
    P.poe('y',[20,17],[32,17],[19,25],[33,24],[23,32],[29,32],[12,21],[38,24]);P.ponto('nasce',26,24).ponto('estrada',22,28).ponto('carroca',21,27).ponto('mascate',22,23).ponto('velho',38,26).ponto('crianca',24,33).ponto('cajados',14,22);
    P.bairro('Portão das masmorras',14,1,38,11).bairro('Banca dos livros',34,11,51,28).bairro('Praça branca',18,12,33,28).bairro('Rua das velas',1,10,17,28).bairro('Casas',8,29,44,43);return P.mato(12).fim();},
};
// ---------- as cidades no mapa. abre = recorde de horda que a estrada pede · el = o elemento que manda nas masmorras de lá ----------
const LISTA=[{id:'vila',n:'Vila da Fogueira',abre:0,el:-1,tema0:0,x:44,y:96},{id:'porto',n:'Porto Raso',abre:10,el:1,tema0:1,x:84,y:128},{id:'forja',n:'Brasa Alta',abre:20,el:0,tema0:3,x:92,y:62},{id:'livros',n:'Cidade dos Livros',abre:30,el:2,tema0:5,x:30,y:44}];
const CID=Object.fromEntries(LISTA.map(c=>[c.id,c]));

// ---------- gente ----------
const GENTE={
  nico:{n:'Nico',ano:1284,modelo:7,el:0,fixa:8,rosto:['rosto_mago',28],cor:8,pula:8},
  lia:{n:'Lia',ano:1958,modelo:'lia',rosto:['rosto_lia',0]},
  bras:{n:'Brás',ano:1422,modelo:'ferreiro',rosto:['rosto_ferreiro',0],papel:'ferreiro'},
  rute:{n:'Rute',ano:1733,modelo:'cristaleira',rosto:['rosto_cristaleira',0],papel:'cristais'},
  zuri:{n:'Zuri',ano:1598,modelo:'boticaria',rosto:['rosto_boticaria',0],papel:'pocoes'},
  helga:{n:'Helga',ano:1214,modelo:'capita',rosto:['rosto_capita',0],papel:'portao'},
  anselmo:{n:'Anselmo',ano:1690,modelo:'pescador',rosto:['rosto_pescador',0]},
  cecilia:{n:'Cecília',ano:1711,modelo:'bibliotecaria',rosto:['rosto_bibliotecaria',0],papel:'livros'},
  osvaldo:{n:'Osvaldo',ano:1650,modelo:'homem1',papel:'cajados'},
  firmina:{n:'Firmina',ano:0,modelo:'mascate',papel:'barracas'},
  matias:{n:'Matias',ano:1377,modelo:'velho',papel:'cla'},
  tonho:{n:'Tonho',ano:1602,modelo:'homem2',papel:'estrada'},
  dora:{n:'Dora',ano:1702,modelo:'mulher1'},
  ines:{n:'Inês',ano:1175,modelo:'mulher2'},
  pedro:{n:'Pedro',ano:1540,modelo:'crianca'},
  gil:{n:'Gil',ano:1390,modelo:'garoto'},
};
// quem mora onde: [quem, ponto, passeia]
const MORA={vila:[['nico','fogo'],['bras','ferreiro'],['osvaldo','cajados'],['rute','cristais'],['zuri','pocoes'],['firmina','mascate'],['helga','capita'],['matias','cla'],['anselmo','pescador'],['tonho','carroca'],['dora','velho',1],['pedro','crianca',1],['gil','moca',1],['ines','mocoila',1]],
  porto:[['anselmo','pescador'],['osvaldo','cajados'],['rute','cristais'],['zuri','pocoes'],['firmina','mascate'],['helga','capita'],['tonho','carroca'],['ines','velho',1],['pedro','crianca',1]],
  forja:[['bras','ferreiro'],['osvaldo','cajados'],['rute','cristais'],['firmina','mascate'],['helga','capita'],['tonho','carroca'],['matias','velho',1],['dora','crianca',1]],
  livros:[['cecilia','livros'],['osvaldo','cajados'],['rute','cristais'],['zuri','pocoes'],['firmina','mascate'],['helga','capita'],['tonho','carroca'],['ines','velho',1],['pedro','crianca',1]]};
// o que dizem. c: {pri: primeira vez, h: recorde de horda, ob: obra, mais: o maior + da arma, noite, cid, nome, chegou: último resgatado}
const F=l=>l; // cada fala é uma linha; a conversa mostra uma depois da outra
const FALAS={
  nico:c=>c.pri?F([['nico','Você veio! Senta aqui.'],['eu','Essa vila é sua?'],['nico','Não. Eu só acendi o fogo. O resto foram eles que fizeram.'],['nico','As pedras ainda caem. Quando acabar, eu vou embora também.']]):c.chegou&&c.r<.4?F([['nico','Viu quem chegou? '+c.chegou+'.'],['nico','Chorou a primeira noite. Hoje já tá correndo por aí.']]):c.noite?F([[['nico','Eu gosto dessa hora. Dá pra ouvir o fogo.']],[['nico','A Lia vem de vez em quando. Ela desenha o mapa, eu erro o caminho.']],[['nico','Eu tinha um amigo que sentava nesse banco.'],['eu','Cadê ele?'],['nico','Foi embora. Tava com frio.']]][c.r*3|0]):F([[['nico','Tá com fome? Aqui ninguém tem. Mas eu faço pão mesmo assim.']],[['nico','Se alguém aqui não tiver sombra, me chama.'],['eu','Por quê?'],['nico','Só me chama.']],[['nico','Ninguém desce sozinho por muito tempo. Leva alguém.']],[['nico',c.h>19?'Horda '+c.h+'? Eu não chegava lá na sua idade.':'Um dia de cada vez.']]][c.r*4|0]),
  bras:c=>c.pri?F([['bras','Cajado?'],['eu','Oi. Eu sou…'],['bras','Põe na bigorna.'],['bras','Até o três eu garanto. Do quatro pra cima, reza.']]):c.mais>8?F([['bras','Deixa eu ver isso.'],['bras','…Fui eu que fiz, né? Não quebra, não.']]):F([[['bras','Quebrou, traz os cacos.']],[['bras','Hoje o ferro tá bom.']],[['bras','Em 1422 eu fazia ferradura. Cavalo não reclama.']]][c.r*3|0]),
  osvaldo:c=>c.pri?F([['osvaldo','Olha a mão, olha a mão! Isso aí é de gente.'],['eu','De quem?'],['osvaldo','De quem desceu e não voltou. Cada um tem dono.'],['osvaldo','Cuida direito que ele te conta.']]):F([[['osvaldo','Esse aí tava encostado numa parede. Sozinho.']],[['osvaldo','Barato? Barato é não ter.']],[['osvaldo','Os melhores eu não vendo. Tão lá embaixo.']]][c.r*3|0]),
  rute:c=>c.pri?F([['rute','Não encosta no roxo.'],['eu','O que ele faz?'],['rute','Não sei. Por isso.']]):F([[['rute','Cristal gosta de cajado velho.']],[['rute','Se for tirar, ele racha. Pensa antes.']],[['rute','O azul ficou cantando a noite inteira.']]][c.r*3|0]),
  zuri:c=>c.pri?F([['zuri','Mostra a língua.'],['eu','Quê?'],['zuri','Tá bom. Leva duas dessa. Uma pra você, uma pra quem cair.']]):F([[['zuri','Tem gosto ruim. Funciona.']],[['zuri','Não mistura com vento. Eu avisei o último.']],[['zuri',c.noite?'Tá tarde. Amanhã eu cobro.':'Hoje tem erva fresca.']]][c.r*3|0]),
  helga:c=>c.pri?F([['helga','Nome?'],['eu',c.nome+'.'],['helga','Quem entra, eu anoto. Quem volta, eu risco.'],['eu','E quem não volta?'],['helga','Fica anotado.']]):F([[['helga','Entra junto. Sai junto.']],[['helga','Ouvi um barulho grande hoje. Não gostei.']],[['helga','A página de hoje ainda tá limpa.']]][c.r*3|0]),
  anselmo:c=>c.pri?F([['anselmo','Fala baixo.'],['eu','Tem peixe aí?'],['anselmo','Em doze anos? Nenhum.'],['anselmo','Mas ontem mexeu.']]):c.ob<15?F([['anselmo','Tinha uma ponte ali. Dava pra ir na ilha.'],['anselmo','Se todo mundo ajudasse, dava de novo.']]):F([[['anselmo','Mexeu. Juro.']],[['anselmo','Lá na ilha tem um nome na pedra. Não é daqui.']],[['anselmo','Meu irmão ia rir disso.']]][c.r*3|0]),
  cecilia:c=>c.pri?F([['cecilia','Shhh.'],['eu','Desculpa.'],['cecilia','Trouxe algum papel lá de baixo? Eu compro. Eu colo de volta.']]):F([[['cecilia','Achei uma folha que é continuação de outra. Só que são de anos diferentes.']],[['cecilia','Tem um livro aqui com o seu nome. Ainda tá em branco.']]][c.r*2|0]),
  firmina:c=>c.pri?F([['firmina','Eu não vendo nada. Eu guardo o que os outros vendem.'],['eu','E você ganha o quê?'],['firmina','Um pouquinho. De cada um.']]):F([[['firmina','Tem coisa nova hoje.']],[['firmina','Esse aí pechinchou comigo uma hora. Uma hora!']]][c.r*2|0]),
  matias:c=>c.pri?F([['matias','Quer um clã ou quer companhia?'],['eu','Tem diferença?'],['matias','Tem. Clã tem nome.']]):F([[['matias','O meu tinha trinta. Hoje tem eu.']],[['matias','Bandeira bonita ajuda. Briga dentro de casa, não.']]][c.r*2|0]),
  tonho:c=>c.pri?F([['tonho','Vai pra onde?'],['eu','Tem mais cidade?'],['tonho','Tem três. Eu levo.'],['tonho','Só que o cavalo sente medo de longe. Se você for fraco, ele nem sai.']]):F([[['tonho','A estrada tá boa. O cavalo que não tá.']],[['tonho','Passei por um lugar que não tava ali ontem.']],[['tonho','Se ele parar no meio do caminho, não olha pra trás.']]][c.r*3|0]),
  dora:c=>F([[['dora','Você viu um gato? Cinza. Ele não caiu, eu acho.']],[['dora','Tô fazendo uma cortina. Não tem sol, mas eu gosto.']],[['dora',c.ob<80?'Ali dava um moinho bonito.':'O moinho faz barulho a noite toda. Eu durmo melhor.']]][c.r*3|0]),
  ines:c=>F([[['ines','O meu marido fazia sapato.'],['ines','Você não viu ninguém com um sapato bom demais, viu?']],[['ines','Toda pedra que cai, eu vou lá ver quem é.']]][c.r*2|0]),
  pedro:c=>F([[['pedro','Aposto que eu corro mais que você!']],[['pedro','Eu vi uma pessoa sem sombra ontem. Ninguém acredita.']],[['pedro','O Nico me deu pão. Tava queimado. Eu falei que tava bom.']]][c.r*3|0]),
  gil:c=>F([[['gil','Eu e o Pedro contamos cento e doze passos até o portão. Ele roubou.']],[['gil','Quando eu crescer eu vou descer também.'],['eu','Aqui ninguém cresce.'],['gil','O Nico cresceu.']],[['gil','A Helga deixou eu segurar a espada. Caiu no meu pé.']]][c.r*3|0]),
};
const horaDe=t=>((t/1000/60)%48)/48; // um dia da cidade dura 48 minutos, igual para todo mundo
const noite=h=>h>.62||h<.06;
const api={MAPAS,LISTA,CID,GENTE,MORA,FALAS,OBRAS,tem,horaDe,noite,PE};
if(typeof module!=='undefined')module.exports=api;raiz.Cidades=api;
})(typeof globalThis!=='undefined'?globalThis:this);
