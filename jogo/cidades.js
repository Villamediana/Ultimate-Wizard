// CIDADES — onde o Cooperativo mora: as plantas, quem vive em cada uma e o que cada um diz. Só dados e montagem; quem anda por elas é cidade.js.
// Cada morador caiu de um ano diferente e ficou. Ninguém dá missão: a história está no que eles contam, no que muda na rua e nos cajados.
(raiz=>{'use strict';
const semente=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
// quantos quadrados cada construção ocupa: [largura, fundo, quanto a frente passa do pé]. 0 é coisa que se pisa. letra na frente: v vila, p porto, f forja, l livros
const PE={portao:[5,2],mural:[3,1],podio:[1,1],
  v_chale1:[5,4,1],v_chale2:[6,4,1],v_casa1:[5,4,1],v_casa2:[5,4,1],v_casa3:[7,4,1],v_taverna:[7,5,2],v_celeiro:[6,5,1],v_moinho:[4,4,1],v_roda:[7,4,1],v_carvalho:[3,3,1],v_fardos:[2,1],v_medas:[3,1],v_lenha:[2,1],v_barris:[2,1],v_caixas:[2,1],v_gansos:0,v_varal:[3,1],v_aboboras:[2,1],v_carroca:[4,1],v_trigo:0,v_canteiro:[2,1],v_flores:0,v_tenda1:[3,2,1],v_tenda2:[3,2,1],v_tenda3:[3,2,1],v_menir1:[2,1],v_menir2:[2,1],v_pocao:[2,1],v_fonte:[4,3,1],v_muro:[2,1],v_oficina:[7,3],v_banco:0,v_ponte:0,v_pontel:0,
  p_casa1:[6,4,1],p_casa2:[6,4,1],p_casa3:[5,4,1],p_casa4:[6,4,1],p_igreja:[5,5,1],p_farol:[6,4,2],p_nau:0,p_veleiro:0,p_canoa1:0,p_canoa2:0,p_guindaste:[3,2,1],p_peixes:[3,1],p_redes:[3,1],p_ancora:[2,1],p_vaso:[2,1],p_vasos:[4,1],p_sombra:[3,2,1],p_fonte:[4,3,1],p_rocha1:0,p_rocha2:0,p_banco:0,p_caixas:[3,1],p_corda:[2,1],p_flores:[2,1],p_cactos:[2,1],p_ponte:0,p_arco:[1,0],
  f_casa1:[5,4,1],f_casa2:[5,4,1],f_casa3:[5,4,1],f_fornalha:[11,6,1],f_torreao:[4,3,1],f_portal:[1,0],f_estatua:[4,3,1],f_mina:[7,3],f_carrinho:[2,1],f_carvao:[3,1],f_lingotes:[2,1],f_rocha1:[2,1],f_rocha2:[2,1],f_rocha3:[2,1],f_cristal:[2,1],f_bigorna:[3,1],f_armas:[3,1],f_barris:[2,1],f_trilho:0,f_caldeira:[2,1],f_banco:0,f_ponte:0,f_pontel:0,f_oficina:[7,3],
  l_casa1:[4,4,1],l_casa2:[4,4,1],l_casa3:[4,4,1],l_casa4:[7,4,1],l_biblioteca:[13,6,1],l_obs:[4,4,1],l_sino:[3,3,1],l_coreto:[4,3,1],l_sebe:[2,1],l_pinho:[3,2],l_estante:[3,1],l_banca:[3,1],l_livros:[3,1],l_estatua:[2,1],l_treno:[2,1],l_rosas:[2,1],l_caixa:[2,1],l_fonte:[4,3,1],l_mesa:[2,1],l_banco:0,l_ponte:0,l_pontel:0,l_arco:[1,0]};
for(const c of 'vpfl')for(const t of 'ckpfbtv')PE[c+'b_'+t]=[3,2];
// onde fica a chama de cada poste, contada do pé, em pixels
const LUZ={v_poste:[[5,-20]],p_poste:[[0,-20]],f_poste:[[0,-19]],l_poste:[[-7,-20],[7,-20]],f_braseiro:[[0,-15]],v_carvalho:[[-26,-14],[28,-14]],v_fonte:[[0,-22]],l_estante:[[0,-6]],p_farol:[[0,-84]],l_arco:[[0,-38]],f_torreao:[[0,-52]],f_portal:[[-48,-54],[48,-54]],f_fornalha:[[0,-4],[0,-80]],l_pinho:[[0,-20]],l_fonte:[[0,-22]],l_vela:[[0,-14]],f_caldeira:[[0,-10]]};
class Planta{
  constructor(W,H,tema,sem,o={}){Object.assign(this,o);this.W=W;this.H=H;this.t=tema;this.r=semente(sem);this.g=[...Array(H)].map(()=>Array(W).fill('#'));this.p=[...Array(H)].map(()=>Array(W).fill('.'));this.casas=[];this.pts={};this.bairros=[];this.luzes=[];this.tapetes=[];}
  em(x,y){return x>0&&y>0&&x<this.W-1&&y<this.H-1;}
  // abre um pedaço de chão redondo, de beirada torta
  chao(cx,cy,rx,ry,q='.',so){const f=[0,1,2,3,4,5,6,7].map(()=>so?1:.90+this.r()*.18);for(let y=Math.floor(cy-ry-1);y<=cy+ry+1;y++)for(let x=Math.floor(cx-rx-1);x<=cx+rx+1;x++){if(!this.em(x,y))continue;const a=Math.atan2(y-cy,x-cx)/6.2832*8+8,i=Math.floor(a)&7,k=a-Math.floor(a),m=f[i]*(1-k)+f[(i+1)&7]*k;if(((x-cx)/rx)**2+((y-cy)/ry)**2<m*m){if(so!==2&&this.g[y][x]==='#')this.g[y][x]='.';if(so===2&&this.g[y][x]!=='.')continue;if(q!=='.')this.p[y][x]=q;}}return this;}
  // um retângulo: de chão, de piso ou de mar
  caixa(x0,y0,x1,y1,q='.',c){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(x>=0&&y>=0&&x<this.W&&y<this.H&&(c==='~'||this.em(x,y))){if(c)this.g[y][x]=c;else if(this.g[y][x]==='#'||q==='d')this.g[y][x]='.';if(!c||c==='.')this.p[y][x]=q==='.'?this.p[y][x]:q;else if(c==='~')this.p[y][x]='.';}return this;}
  // rua de um ponto a outro
  rua(l,larg=3,q=':'){for(let i=1;i<l.length;i++){const [x0,y0]=l[i-1],[x1,y1]=l[i],n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let k=0;k<=n;k++){const cx=Math.round(x0+(x1-x0)*k/n),cy=Math.round(y0+(y1-y0)*k/n),d=(larg-1)/2;for(let v=-Math.floor(d);v<=Math.ceil(d);v++)for(let u=-Math.floor(d);u<=Math.ceil(d);u++)if(this.em(cx+u,cy+v)&&!'~='.includes(this.g[cy+v][cx+u])){if(this.g[cy+v][cx+u]==='#')this.g[cy+v][cx+u]='.';this.p[cy+v][cx+u]=q;}}}return this;}
  agua(cx,cy,rx,ry){for(let y=0;y<this.H;y++)for(let x=0;x<this.W;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<1+.10*Math.sin(x*1.7+y)){this.g[y][x]='~';this.p[y][x]='.';}return this;}
  // rio: uma linha de água de largura quase igual
  rio(l,larg){for(let i=1;i<l.length;i++){const [x0,y0]=l[i-1],[x1,y1]=l[i],n=Math.ceil(Math.hypot(x1-x0,y1-y0)*2);for(let k=0;k<=n;k++){const cx=x0+(x1-x0)*k/n,cy=y0+(y1-y0)*k/n,r=larg/2;for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(x>=0&&y>=0&&x<this.W&&y<this.H&&Math.hypot(x-cx,y-cy)<=r){this.g[y][x]='~';this.p[y][x]='.';}}}return this;}
  poe(c,...l){for(const [x,y] of l)if(this.em(x,y))this.g[y][x]=c;return this;}
  vale(x,y){return this.em(x,y)&&!'%~='.includes(this.g[y][x]);}
  // construção: o desenho, e embaixo dele quadrados que não deixam passar
  faz(n,x,y,o={}){const e=n in PE?PE[n]:[1,1];if(e&&!o.mole){const [w,h,f=0]=e,x0=Math.round(x)-(w>>1);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=x0+i,Y=Math.round(y)+f-j;if(this.em(X,Y)&&!'~='.includes(this.g[Y][X]))this.g[Y][X]='%';}/* nenhuma árvore na frente da porta */if(w>2)for(let j=1;j<3;j++)for(let i=-1;i<=w;i++){const X=x0+i,Y=Math.round(y)+f+j;if(this.em(X,Y)&&this.g[Y][X]==='#')this.g[Y][X]='.';}}this.casas.push([n,x,y]);for(const [a,b] of LUZ[n]||[])this.luzes.push([x*16+8+a,24+y*13+6+b]);return this;}
  // várias da mesma: faz só onde cabe
  faça(n,...l){for(const [x,y] of l)if(this.vale(Math.round(x),Math.round(y)))this.faz(n,x,y);return this;}
  tapete(n,x,y){this.tapetes.push([n,x,y]);return this;}
  // muro de arrimo de x0 a x1: o que está acima dele fica num andar mais alto. só a escada passa
  muro(n,x0,x1,y,esc=[]){for(let x=x0;x<=x1;x++){if(esc.some(e=>Math.abs(x-e)<=1))continue;if(this.g[y][x]!=='~')this.g[y][x]='%';}for(let x=x0;x<x1;x+=2){if(esc.some(e=>x+1>=e-1&&x<=e+1)){for(const z of [x,x+1])if(!esc.some(e=>Math.abs(z-e)<=1))this.casas.push([n+'_muro',z,y]);continue;}this.casas.push([n+'_muro',x+.5,y]);}for(const e of esc){for(let i=-1;i<2;i++)this.g[y][e+i]='.';this.casas.push([n+'_escada',e,y]);}return this;}
  // ponte em pé (de cima para baixo) ou deitada, por cima da água
  ponte(n,x,y,dei){const a=dei?3:1,b=dei?1:2;for(let v=-b;v<=b;v++)for(let u=-a;u<=a;u++)if(this.g[y+v]?.[x+u]==='~')this.g[y+v][x+u]='=';/* o parapeito não deixa cair */for(let v=-b;v<=b;v++)for(let u=-a;u<=a;u++){const f=dei?Math.abs(v)===b+1:Math.abs(u)===a+1;if(f&&this.g[y+v]?.[x+u]==='~')this.g[y+v][x+u]='~';}this.casas.unshift([n,x,y]);return this;}
  // a estrada de terra que atravessa a cidade: é por ela que passa a carroça
  estrada(y,q=','){this.caixa(1,y-1,this.W-2,y+1,q);this.trilho=y;return this;}
  ponto(k,x,y){this.pts[k]=[x,y];return this;}
  pontos(o){for(const k in o)this.ponto(k,...o[k]);return this;}
  bairro(n,x0,y0,x1,y1){this.bairros.push({n,x0,y0,x1,y1});return this;}
  livre_(x,y,rua){return this.em(x,y)&&this.g[y][x]==='.'&&(rua||this.p[y][x]==='.')&&!Object.values(this.pts).some(q=>Math.hypot(q[0]-x,(q[1]-y))<2.2);}
  // coisas de casa: o que se junta do lado e na frente de cada construção onde mora gente
  enfeita(l,dens=.6){for(const [n,x,y] of this.casas.slice()){const e=PE[n];if(!e||e[0]<4||e[1]<4||n.endsWith('fornalha')||n.endsWith('biblioteca'))continue;const [w,,f=0]=e,x0=Math.round(x)-(w>>1),Y=Math.round(y)+f;for(const [a,b] of [[x0-1,Y],[x0+w,Y],[x0-1,Y-2],[x0+w,Y-2],[x0,Y+1],[x0+w-1,Y+1]]){if(this.r()>dens)continue;const q=l[this.r()*l.length|0],lg=(PE[q]||[1])[0]||1;if(!this.livre_(a,b)||lg>1&&!this.livre_(a-1,b))continue;this.faz(q,lg>1?a:a,b);}}return this;}
  // e o que acompanha a rua: canteiro, banco, luz
  margem(l,passo=5,piso=':;,'){let k=0;for(let y=2;y<this.H-2;y++)for(let x=2;x<this.W-2;x++){if(!this.livre_(x,y))continue;let v=0;for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])if(piso.includes(this.p[y+j][x+i]))v=1;if(!v||this.casas.some(c=>Math.abs(c[1]-x)<passo*.62&&Math.abs(c[2]-y)<2.4))continue;if((x*7+y*13)%3)continue;this.faz(l[k++%l.length],x,y);}return this;}
  // enfeite espalhado só no chão livre, longe de rua e de porta
  espalha(n,l,x0=1,y0=1,x1=this.W-2,y1=this.H-2){for(let k=0,t=0;k<n&&t<n*40;t++){const x=x0+(this.r()*(x1-x0+1)|0),y=y0+(this.r()*(y1-y0+1)|0);if(!this.em(x,y)||this.g[y][x]!=='.'||this.p[y][x]!=='.')continue;let ok=1;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(this.g[y+j]?.[x+i]!=='.'||this.p[y+j][x+i]!=='.')ok=0;for(const c in this.pts){const q=this.pts[c];if(Math.hypot(q[0]-x,q[1]-y)<2.5)ok=0;}if(!ok)continue;this.faz(l[this.r()*l.length|0],x,y);k++;}return this;}
  fim(){return{t:this.t,l:this.g.map(l=>l.join('')),piso:this.p.map(l=>l.join('')),casas:this.casas,tapetes:this.tapetes,pts:this.pts,bairros:this.bairros,luzes:this.luzes,trilho:this.trilho||0,chaos:this.chaos,mar:this.mar,mata:this.mata,barranco:this.barranco,espuma:this.espuma,reto:this.reto,altB:this.altB,quente:this.quente,gelo:this.gelo,fundo:this.fundo,vida:this.vida};}
}
// o que a cidade ganha com o trabalho de todos: cada chefe vencido, por qualquer grupo, conta um
const OBRAS=[[0,'','A vila'],[8,'ponte','A ponte da ilha'],[20,'lampioes','A luz das ruas'],[40,'moinho','O moinho'],[70,'horta','A horta de todo mundo'],[110,'chafariz','O chafariz'],[160,'casa','Uma casa nova'],[225,'sino','A festa na praça']];
const tem=(n,k)=>{const o=OBRAS.find(q=>q[1]===k);return!!o&&n>=o[0];};

const MAPAS={
  // ---------- a vila da fogueira: aldeia de outono em volta de um carvalho, com um rio, moinho d'água e roça ----------
  vila(ob){const P=new Planta(66,56,6,1284,{chaos:{':':'cal_v',';':'mos_v','w':'campo_v'},mar:'agua_v',barranco:[[150,176,72],[122,84,52],[88,58,42]],mata:{beira:['v_arvore1','v_arvore2','moita_6','arvorea_6','v_arvore1','moita_6'],dentro:['arvorea_6','arvoreb_6','v_arvore1','v_arvore2'],nb:.85,nd:.58},vida:{folha:1,bichos:['galinha','galinha','galinha','gato','ovelha','ovelha','pombo','pombo']}});
    P.chao(25,27,17,12).chao(12,11,9,8).chao(35,11,9,8).chao(9,30,8,9).chao(24,44,17,9).chao(57,14,8,11).chao(57,31,8,12).chao(56,48,9,7).chao(33,20,12,7).chao(40,34,8,7).chao(12,46,10,7);
    // o rio desce da montanha, dobra na vila e sai pela mata
    P.rio([[53,-1],[52,6],[48,13],[46,20],[47,27],[49,34],[48,41],[45,48],[46,56]],4.6);
    P.rua([[25,17],[25,27],[25,37]],3).rua([[13,12],[17,18],[22,23]],3).rua([[25,26],[44,26]],3).rua([[50,26],[60,26]],3,',').rua([[25,27],[7,29]],3,',').rua([[33,13],[29,21]],2,',').rua([[25,38],[24,50]],3,',').rua([[57,27],[57,46]],2,',').estrada(38);
    P.chao(25,27,8.6,7.4,':',1).tapete('ros_v',25,27);P.g[27][25]='f';P.faz('v_carvalho',25,18);
    // a boca das masmorras fica num círculo de pedras em pé
    P.faz('portao',11,7).pontos({portao:[11,9],volta:[11,11],capita:[14,9]}).faz('v_menir1',6,9).faz('v_menir2',7,13).faz('v_menir1',17,8).faz('v_menir2',18,12).faz('v_menir1',10,16).faça('v_poste',[8,11],[15,13]);
    // acampamento dos clãs
    P.faz('v_tenda1',31,8).faz('v_tenda2',37,7).faz('v_tenda3',42,11).faz('v_estandarte',34,7).faz('v_estandarte',40,9).ponto('cla',39,13).faz('v_lenha',31,13).faz('v_banco',38,14).faz('v_carroca',43,16);
    // mercado: a rua que vai da praça à ponte
    P.faz('vb_c',36,22).faz('vb_k',40.5,22).faz('vb_p',35,31).pontos({cajados:[36,24],cristais:[40,24],pocoes:[35,33],roupas:[43,36],costura:[46,37],mascate:[32,24]}).faz('vb_f',39,31).faz('vb_b',43,31).faz('vb_v',31.5,20).faz('vb_t',43,34).faça('v_poste',[33,24],[43,24],[33,29],[42,28]).poe('c',[38,33],[41,33]).poe('b',[34,20],[44,22]);
    P.ponte('v_pontel',47,26,1).ponte('v_pontel',49,38,1);
    // taverna, ferreiro e as casas em volta da praça
    P.faz('v_taverna',14,33).faz('v_oficina',8,24).ponto('ferreiro',9,26).faz('v_casa2',13,20.0).faz('v_chale1',4,33).faz('v_casa1',33,17).faz('v_chale1',5,41,{mole:1}).faz('v_lenha',4,27).faz('v_mural_',0,0,{mole:1});P.casas.pop();P.faz('mural',31,34).ponto('mural',31,35).faz('v_varal',21,14);
    P.faz('podio',19,23).faz('podio',25,22).faz('podio',31,23).pontos({t2:[19,23],t1:[25,22],t3:[31,23]});
    if(tem(ob,'chafariz'))P.faz('v_fonte',20,34);else P.faz('v_pocao',20,34);
    // o outro lado do rio: moinho d'água, celeiro e lavoura
    P.faz('v_roda',53,11).faz('v_celeiro',59,19).faz('v_medas',62,23).faz('v_fardos',55,22).faz('v_carroca',60,12).caixa(52,29,62,35,'w').faz('v_espantalho',57,31);for(let y=29;y<36;y++)for(let x=52;x<56;x+=2)P.faz('v_trigo',x+.5,y);if(tem(ob,'horta'))for(let y=29;y<36;y+=2)P.faz(y&2?'v_canteiro':'v_aboboras',61,y);for(let y=29;y<36;y+=2)P.faz(y%4===1?'v_aboboras':'v_canteiro',58.5,y);
    if(tem(ob,'moinho'))P.faz('v_moinho',61,43);P.faz('v_saco_',0,0,{mole:1});P.casas.pop();P.faça('v_macieira',[52,45],[55,47],[58,49],[52,50],[55,52],[61,50],[64,47]).faz('v_colmeia',57,52).faz('v_colmeia',60,53).ponto('mocoila',56,44);
    // bairro de baixo e o lago do pescador
    P.faz('v_casa3',33,45).faz('v_chale2',19,44).faz('v_casa1',40,47).faz('v_chale1',30,52);if(tem(ob,'casa'))P.faz('v_casa2',37,53);P.faz('v_varal',26,47).faz('v_canteiro',35,48).faz('v_canteiro',19,48).faz('v_muro',23,52).faz('v_muro',20,52).faz('v_banco',27,41).faz('v_banco',22,41);
    P.agua(10,49,7.6,4.6);for(let y=47;y<=50;y++)for(let x=7;x<=12;x++)if(((x-9.5)/2.8)**2+((y-48.6)/1.6)**2<1.2)P.g[y][x]='.';P.ponto('ilha',9,49);if(tem(ob,'ponte'))P.caixa(12,48,18,49,'d');P.pontos({pescador:[18,47]}).faz('v_banco',13,44);
    P.faça('v_poste',[18,29],[32,30],[18,20],[28,41],[21,38],[36,41],[9,36],[42,40]);if(tem(ob,'lampioes'))P.faça('v_poste',[28,14],[22,14],[7,20],[45,30],[54,27],[60,28],[58,38],[27,51],[21,50],[30,40],[12,41],[3,38],[15,28]);if(tem(ob,'sino'))P.faça('v_estandarte',[20,20],[30,20],[20,31],[30,31]);
    P.pontos({nasce:[25,31],estrada:[29,37],carroca:[27,36],velho:[29,44],livros:[21,31],crianca:[25,46],moca:[41,28]});
    P.bairro('Círculo de pedra',1,1,19,17).bairro('Tenda dos clãs',29,2,46,16).bairro('Praça do carvalho',18,14,31,36).bairro('Mercado',32,17,46,36).bairro('Rua do ferreiro',1,18,17,37).bairro('Lavoura',50,1,65,37).bairro('Pomar',49,39,65,55).bairro('Lago',1,41,18,55).bairro('Casas de baixo',19,39,48,55);
    P.casas=P.casas.filter(c=>!(c[0]==='v_chale1'&&c[2]===41));P.faz('v_chale2',56,6).faz('v_casa1',43,41.0,{mole:1});P.casas.pop();P.enfeita(['v_barris','v_caixas','v_lenha','v_flores','v_canteiro','v_aboboras','v_flores'],.75).margem(['v_flores','v_banco','v_flores','v_canteiro','v_flores','v_barris'],5);return P.espalha(46,['v_flores','v_flores','v_flores','v_arvore1','moita_6','v_gansos']).fim();},
  // ---------- porto raso: casas de cal em três degraus, uma praça de azulejo e a nau no fim do cais ----------
  porto(){const P=new Planta(66,58,10,1890,{chaos:{':':'cal_p',';':'mos_p','d':'deck_p'},mar:'agua_p',barranco:[[250,240,214],[226,196,146],[192,154,106]],altB:4,fundo:.085,mata:{beira:['p_palmeira1','p_palmeira2','p_rocha1','p_palmeira1'],dentro:['p_palmeira1','p_palmeira2'],nb:.62,nd:.7},vida:{gaivota:7,brilho:1,bichos:['caranguejo','caranguejo','caranguejo','gato','pombo','pombo']}});
    P.caixa(1,3,64,33);P.caixa(0,34,65,57,'.','~');P.caixa(60,20,65,57,'.','~');
    // a praia, a oeste, e a pedra do farol, a leste
    P.chao(8,35,10,6).chao(9,50,4.4,2.6).chao(57,41,5.4,4);P.g[41][57]='.';
    for(let y=0;y<4;y++)for(let x=0;x<66;x++)P.g[y][x]='#';for(let y=0;y<34;y++){P.g[y][0]='#';if(y<20)P.g[y][65]=P.g[y][64]='#';}
    // os degraus
    P.caixa(2,4,62,12,'.').caixa(2,11,62,12,':').caixa(2,21,58,22,':').rua([[32,12],[32,33]],5).caixa(16,28,58,33,':');P.estrada(32,':');P.muro('p',2,63,13,[14,32,50]).muro('p',2,23,24,[10,20]).muro('p',41,59,24,[46,56]);P.caixa(24,14,40,28,':').caixa(26,15,38,26,':');
    P.tapete('ros_p',32,20).faz('p_fonte',32,20);
    // alto: a igreja no eixo da praça, a boca das masmorras e as casas
    P.faz('p_igreja',32,8).faz('portao',8,7).pontos({portao:[8,9],volta:[10,11],capita:[12,9]}).faz('p_casa1',18,8).faz('p_casa3',25,8).faz('p_casa2',40,8).faz('p_casa4',47,8).faz('p_casa3',54,8).faz('p_casa1',61,8,{mole:1});P.caixa(58,5,64,9,'.','%');P.faça('p_vaso',[29,11],[36,11],[22,11],[44,10]).faça('p_palmeira1',[14,5],[4,10]).faça('p_palmeira2',[37,5],[58,11]);
    // meio
    P.faz('p_casa4',5,18).faz('p_casa2',12,18).faz('p_casa3',19,18).faz('p_casa1',45,18).faz('p_casa4',52,18).faz('p_casa2',58,18).faz('p_arco',32,34,{mole:1}).faça('p_vasos',[9,23],[49,23]).faça('p_vaso',[16,20],[41,21]).faz('p_banco',27,15).faz('p_banco',37,15).faz('p_palmeira1',25,16).faz('p_palmeira2',39,16).faz('p_palmeira2',25,25).faz('p_palmeira1',39,25);
    // feira na beira do mar
    P.faz('pb_k',20,28).faz('pb_c',25,28).faz('pb_p',40,28).pontos({cristais:[20,30],cajados:[25,30],pocoes:[40,30],roupas:[49,30],costura:[52,31],mascate:[36,30]}).faz('pb_f',45,28).faz('pb_t',49.5,28).faz('pb_b',54,28).faz('p_sombra',36,17,{mole:1});P.casas.pop();P.faz('mural',28,17).ponto('mural',28,18);
    // cais: um braço comprido, a nau de um lado e os barcos do outro
    P.caixa(31,34,33,52,'d').poe('%',[30,33],[34,33]).caixa(22,44,42,46,'d').caixa(48,34,50,38,'d').caixa(50,37,54,39,'d').caixa(14,34,15,42,'d');P.faz('p_nau',44,51).faz('p_veleiro',25,40).faz('p_canoa1',28,48).faz('p_canoa2',12,42).faz('p_canoa1',18,38).faz('p_veleiro',55,53).faz('p_guindaste',40,33).faz('p_caixas',36,33).faz('p_caixas',27,33).faz('p_corda',44,33).faz('p_ancora',55,33);
    P.faz('p_farol',57,41).faz('p_rocha1',62,45).faz('p_rocha2',50,43).faz('p_rocha1',64,33).faz('p_rocha2',5,45).faz('p_rocha1',20,54).faz('p_rocha2',37,56);P.faz('p_palmeira1',8,50).faz('p_palmeira2',11,50).faz('p_vaso',9,51,{mole:1});P.casas.pop();
    P.faz('p_peixes',5,32).faz('p_peixes',9,31).faz('p_redes',12,34).faz('p_redes',4,36).faz('p_canoa2',9,38,{mole:1}).faz('p_sombra',13,30,{mole:1});P.casas.pop();P.faça('p_palmeira2',[3,29],[15,27]).faça('p_palmeira1',[7,27],[2,38]).faz('p_corda',7,35);
    P.faça('p_poste',[24,14],[40,14],[24,27],[40,27],[17,33],[23,33],[30,33],[34,33],[46,33],[58,30],[30,40],[34,40],[30,48],[34,48],[22,43],[42,43],[12,12],[52,12],[8,22],[48,22],[56,22],[47,36]);
    P.pontos({nasce:[32,25],estrada:[29,31],carroca:[28,30],pescador:[32,51],velho:[16,22],crianca:[37,24]});
    P.bairro('Portão das masmorras',1,3,15,12).bairro('Alto da igreja',16,3,64,12).bairro('Praça do azulejo',24,13,41,27).bairro('Rua das redes',1,14,23,24).bairro('Ladeira',42,14,60,24).bairro('Praia',1,25,15,44).bairro('Feira do mar',16,25,59,33).bairro('Farol',50,34,65,46).bairro('Cais',14,34,49,57);
    P.enfeita(['p_vaso','p_flores','p_caixas','p_flores','p_cactos','p_corda','p_vaso'],.8).margem(['p_flores','p_vaso','p_flores','p_cactos'],5);return P.espalha(16,['p_palmeira1','p_flores','p_cactos','p_palmeira2'],2,3,62,37).fim();},
  // ---------- brasa alta: fortaleza de basalto, um rio de lava no meio e a fornalha que nunca apaga ----------
  forja(){const P=new Planta(62,56,8,1422,{chaos:{':':'cal_f',';':'mos_f'},mar:'lava_f',quente:1,reto:1,altB:5,fundo:0,barranco:[[132,120,138],[74,64,78],[46,38,48]],mata:{beira:['f_rocha1','f_rocha2','f_rocha3','f_rocha2'],dentro:['f_rocha3','f_rocha1','f_rocha2'],nb:.55,nd:.62},vida:{cinza:1,fumo:1,bichos:['corvo','corvo','corvo','rato','rato']}});
    P.caixa(3,4,58,46).caixa(2,47,59,53);for(let y=0;y<47;y++)for(const x of [0,1,2,59,60,61])P.g[y][x]='#';
    P.caixa(5,24,56,46,':').rua([[31,17],[31,46]],7).caixa(8,14,54,17,':');P.estrada(50);P.caixa(29,46,33,52,':');
    // a lava desce da fornalha, abre para os dois lados e some nas muralhas
    P.caixa(30,21,32,27,'.','~').caixa(3,27,58,29,'.','~');P.caixa(26,22,29,26,';').caixa(33,22,36,26,';');
    for(const x of [11,22,40,51])P.ponte('f_ponte',x,28);for(const x of [11,22,40,51])P.rua([[x,24],[x,26]],3,';').rua([[x,30],[x,34]],3,';');
    P.faz('f_fornalha',31,18);P.faça('f_braseiro',[24,23],[38,23],[27,31],[35,31]);
    // o alto, atrás da fornalha: as masmorras de um lado, a mina do outro
    P.muro('f',3,24,13,[11]).muro('f',38,59,13,[50]);P.faz('portao',11,8).pontos({portao:[11,10],volta:[13,11],capita:[15,10]}).faz('f_bandeira',7,9).faz('f_bandeira',15,8).faz('f_mina',50,8).faz('f_carrinho',46,11).faz('f_carrinho',54,11).faz('f_carvao',43,9).faz('f_cristal',56,8).faz('f_cristal',20,9).faz('f_rocha3',22,7).faz('f_rocha1',40,6).faz('f_armas',19,12);
    // forjas a oeste, casas a leste
    P.faz('f_oficina',9,19).ponto('ferreiro',10,21).faz('f_oficina',19,19).faz('f_bigorna',14,22).faz('f_carvao',5,22).faz('f_lingotes',15,18).faz('f_lingotes',5,24).faz('f_casa3',44,18).faz('f_casa1',50.5,18).faz('f_casa2',56,18,{mole:1});P.caixa(54,16,58,19,'.','%');
    // a praça de baixo, em volta do ferreiro de bronze
    P.tapete('ros_f',31,38).faz('f_estatua',31,38);P.faz('fb_c',17,34).faz('fb_k',17,39).faz('fb_p',45,34).faz('fb_t',45,39).faz('fb_f',23,43).faz('fb_v',39,43).pontos({cajados:[17,36],cristais:[17,41],roupas:[45,41],mascate:[25,36]});
    P.faz('f_casa1',8,35).faz('f_casa2',8,42).faz('f_casa3',54,35).faz('f_casa1',54,42).faz('mural',36.5,33).ponto('mural',36,34).faz('f_armas',12,38).faz('f_banco',26,43).faz('f_banco',36,43).faça('f_carvao',[50,38]).faz('f_lingotes',49,43).poe('b',[13,34],[13,35],[49,34]).poe('c',[21,36],[41,36],[42,36]);
    // a muralha
    for(let x=6;x<56;x+=2)if(x<25||x>36)P.casas.push([x%6?'f_muralha':'f_muralhab',x+.5,47]);P.caixa(3,46,25,47,'.','%').caixa(37,46,58,47,'.','%');P.casas.push(['f_portal',31,47]);for(const [a,m] of LUZ.f_portal)P.luzes.push([31*16+8+a,24+47*13+6+m]);P.caixa(26,46,28,47,'.','%').caixa(34,46,36,47,'.','%');P.faz('f_torreao',4,47).faz('f_torreao',57,47);
    P.faça('f_bandeira',[27,34],[35,34],[27,42],[35,42],[25,49],[37,49]).faça('f_poste',[8,31],[14,31],[19,31],[25,31],[37,31],[43,31],[48,31],[54,31],[6,15],[16,15],[44,15],[54,15],[20,45],[42,45],[29,20],[33,20],[12,44],[50,45]).faça('f_rocha2',[6,53],[18,53],[45,53],[56,52]).faça('f_rocha1',[12,52],[50,53]);
    P.pontos({nasce:[31,42],estrada:[27,51],carroca:[24,52],velho:[40,36],crianca:[21,32]});
    P.bairro('Portão das masmorras',1,1,24,13).bairro('A mina',38,1,61,13).bairro('A fornalha',25,5,37,30).bairro('As forjas',1,14,24,26).bairro('Casas de pedra',38,14,61,26).bairro('Praça do martelo',14,30,48,45).bairro('Pé da muralha',1,30,60,47).bairro('Estrada',1,48,61,55);
    for(let x=47;x<54;x+=2)P.casas.unshift(['f_trilho',x+.5,11.1]);for(let x=39;x<47;x+=2)P.casas.unshift(['f_trilho',x+.5,11.1]);P.faz('f_caldeira',24,34,{mole:1});P.casas.pop();P.enfeita(['f_barris','f_lingotes','f_carvao','f_caldeira','f_barris'],.8).margem(['f_poste','f_barris','f_cristal'],6);return P.espalha(26,['f_rocha2','f_cristal','f_rocha1','f_cristal'],3,4,58,53).fim();},
  // ---------- cidade dos livros: neve, uma praça redonda dentro de um anel de gelo e a biblioteca no alto ----------
  livros(){const P=new Planta(68,62,7,1711,{chaos:{':':'cal_l',';':'mos_l','g':'gelo_l'},mar:'gelo_l',gelo:1,altB:3,fundo:0,barranco:[[252,254,255],[206,220,244],[156,176,214]],espuma:[232,244,255],mata:{beira:['l_pinheiro1','l_pinheiro2','arvorea_7'],dentro:['arvorea_7','arvoreb_7','l_pinheiro1'],nb:.8,nd:.58},vida:{neve:1,folhaL:1,bichos:['raposa','coelho','coelho','coruja']}});
    P.chao(34,33,23,17).chao(34,12,15,9).chao(12,16,10,9).chao(57,16,9,9).chao(11,38,9,10).chao(57,38,9,10).chao(18,52,12,7).chao(50,52,12,7).chao(34,54,9,6);
    // o anel: dá para patinar nele
    P.chao(34,33,14.6,12,'g',1).chao(34,33,11.6,9.3,':',1);P.rua([[34,14],[34,58]],5).rua([[4,33],[64,33]],5).rua([[13,16],[24,24]],3,';').rua([[56,16],[44,24]],3,';').rua([[14,50],[24,42]],3,';').rua([[54,50],[44,42]],3,';');P.chao(34,33,11.6,9.3,':',1).tapete('ros_l',34,33).faz('l_fonte',34,33);
    for(const [x,y,d] of [[34,22.6],[34,43.6],[21,33,1],[47,33,1]])P.casas.unshift([d?'l_pontel':'l_ponte',x,y]);
    // norte: a grande biblioteca, no alto da escadaria
    P.muro('l',19,49,18,[34,24,44]).faz('l_biblioteca',34,12);for(let y=13;y<18;y++)for(let x=31;x<38;x++)P.g[y][x]='.';P.faz('l_estatua',25,16).faz('l_estatua',43,16).faça('l_bola',[22,16],[46,16]).faça('l_poste',[29,17],[39,17]);
    P.faz('portao',9,12).pontos({portao:[9,14],volta:[11,16],capita:[13,14]}).faça('l_poste',[5,15],[14,17]).faz('l_sino',18,11).faz('l_obs',57,12).faz('l_muro_',0,0,{mole:1});P.casas.pop();P.faça('l_poste',[52,15],[62,16]).faz('l_mesa',60,18).faz('l_livros',52,18);
    // oeste e leste: ruas de sobrados
    P.faz('l_casa1',6,28).faz('l_casa2',11,28).faz('l_casa4',7,38.0).faz('l_casa3',14,38).faz('l_casa2',57,28).faz('l_casa3',62,28).faz('l_casa1',54,38).faz('l_casa4',60.5,38).faz('l_casa1',19,24).faz('l_casa2',50,24);
    // feira de livros, na rua do leste, e os vendedores
    P.faz('l_estante',26,20.4).faz('l_estante',42,20.4).faz('l_banca',52,30).faz('l_banca',52,36,{mole:1});P.casas.pop();P.faz('l_estante',49,29).faz('l_estante',49,37).faz('l_banca',45,46).pontos({livros:[51,32]}).faz('lb_k',19,29).faz('lb_c',19,37).faz('lb_p',24,47).faz('lb_t',41,48).pontos({roupas:[41,50],costura:[37,50],cristais:[19,31],cajados:[19,39],pocoes:[24,49],mascate:[29,38]}).faz('mural',28,27).ponto('mural',28,28);
    // jardim de sebes, no canto de baixo, com a estátua no fim
    for(const [x,y] of [[8,46],[10,46],[14,46],[16,46],[8,48],[16.0,48],[8,50],[12,50],[16,50],[8,52],[10,54],[12,54],[14,54],[16,54],[16,52]])P.faz('l_sebe',x+.5,y);P.faz('l_estatua',12,52).faz('l_bola',12,46).faz('l_coreto',21,54).faz('l_boneco',19,48);
    // o lago de patins, o pinheiro de velas e o arco da saída
    P.chao(51,53,7.4,3.9,'g',1).faz('l_pinho',43,53).faz('l_treno',58,48).faz('l_boneco',44,49).faz('l_boneco',60,53).faz('l_banco',51,48).faz('l_banco',55,48);P.estrada(59,',');P.caixa(32,55,36,60,':');P.faz('l_arco',34,54,{mole:1}).poe('%',[32,54],[36,54]);
    P.faça('l_poste',[31,19],[37,19],[27,26],[41,26],[27,40],[41,40],[15,31],[15,35],[52,33.0],[62,35],[6,31],[31,47],[37,47],[31,51],[37,51],[29,58],[40,58],[22,44],[46,44]).faça('l_bola',[30,24.6],[38,24.6],[30,46],[38,46],[24,35],[44,35]).faz('l_mesa',30,41).faz('l_mesa',38,25.6).faz('l_livros',40,38).faz('l_banco',28,35).faz('l_banco',40,30);
    P.pontos({nasce:[34,38],estrada:[30,58],carroca:[28,57],velho:[41,35],crianca:[45,50]});
    P.bairro('Portão das masmorras',1,4,16,20).bairro('Biblioteca',17,1,50,18).bairro('Observatório',51,4,67,20).bairro('Rua das velas',1,21,18,43).bairro('Praça do relógio de livros',20,19,48,46).bairro('Rua dos livros',49,21,67,43).bairro('Jardim das sebes',5,44,25,56).bairro('Lago de patins',42,44,63,57).bairro('Estrada',1,57,67,61);
    P.enfeita(['l_rosas','l_caixa','l_bola','l_rosas','l_vela'],.8).margem(['l_rosas','l_banco','l_bola','l_vela','l_rosas'],5);return P.espalha(40,['l_pinheiro2','l_bola','l_pinheiro1','l_rosas','l_pinheiro2']).fim();},
};
// ---------- as cidades no mapa. abre = recorde de horda que a estrada pede · el = o elemento que manda nas masmorras de lá ----------
const LISTA=[{id:'vila',n:'Vila da Fogueira',abre:0,el:-1,tema0:0,x:44,y:96},{id:'porto',n:'Porto Raso',abre:10,el:1,tema0:1,x:84,y:128},{id:'forja',n:'Brasa Alta',abre:20,el:0,tema0:3,x:92,y:62},{id:'livros',n:'Cidade dos Livros',abre:30,el:2,tema0:5,x:30,y:44}];
const CID=Object.fromEntries(LISTA.map(c=>[c.id,c]));

// ---------- gente ----------
const GENTE={
  nico:{n:'Nico',ano:1284,modelo:7,el:0,fixa:8,rosto:['rosto_mago',28],cor:8,pula:8},
  lia:{n:'Lia',ano:1958,modelo:'lia',rosto:['rostos',8]},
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
  dora:{n:'Dora',ano:1702,modelo:'mulher1',papel:'roupas'},
  // borda feitiço na roupa. a figura é a de uma maga, com manto e tiara
  amalia:{n:'Amália',ano:1820,modelo:13,el:1,capa:1,fixa:26,cab:'mare',rosto:['rosto_praia',27],cor:26,papel:'costura'},
  ines:{n:'Inês',ano:1175,modelo:'mulher2'},
  pedro:{n:'Pedro',ano:1540,modelo:'crianca'},
  gil:{n:'Gil',ano:1390,modelo:'garoto'},
};
// quem mora onde: [quem, ponto, passeia]
const MORA={vila:[['nico','fogo'],['bras','ferreiro'],['osvaldo','cajados'],['rute','cristais'],['zuri','pocoes'],['firmina','mascate'],['helga','capita'],['matias','cla'],['anselmo','pescador'],['tonho','carroca'],['dora','roupas'],['amalia','costura'],['ines','velho',1],['pedro','crianca',1],['gil','mocoila',1]],
  porto:[['anselmo','pescador'],['osvaldo','cajados'],['rute','cristais'],['zuri','pocoes'],['firmina','mascate'],['helga','capita'],['tonho','carroca'],['dora','roupas'],['amalia','costura'],['ines','velho',1],['pedro','crianca',1]],
  forja:[['bras','ferreiro'],['osvaldo','cajados'],['rute','cristais'],['firmina','mascate'],['helga','capita'],['tonho','carroca'],['matias','velho',1],['dora','roupas'],['gil','crianca',1]],
  livros:[['cecilia','livros'],['osvaldo','cajados'],['rute','cristais'],['zuri','pocoes'],['firmina','mascate'],['helga','capita'],['tonho','carroca'],['dora','roupas'],['amalia','costura'],['ines','velho',1],['pedro','crianca',1]]};
// o que dizem. c: {pri: primeira vez, h: recorde de horda, ob: obra, mais: o maior + da arma, noite, cid, nome, chegou: último resgatado}
const F=l=>l; // cada fala é uma linha; a conversa mostra uma depois da outra
const FALAS={
  nico:c=>c.pri?F([['nico','Olha quem chegou! Senta aqui um pouco.'],['eu','Nico! Essa cidade é sua?'],['nico','Que nada! Eu só acendi a fogueira. O resto todo mundo foi fazendo.'],['eu','E dá pra ficar aqui?'],['nico','Dá pra descansar. Só não esquece que a sua mãe tá te esperando, hein?']]):c.chegou&&c.r<.4?F([['nico','Você viu? Chegou mais um. O nome é '+c.chegou+'.'],['eu','Tá com medo?'],['nico','Chorou a primeira noite inteira. Hoje já tá correndo por aí.']]):c.noite?F([[['nico','Eu gosto dessa hora. Fica todo mundo quieto e dá pra ouvir o fogo.']],[['nico','A Lia passou aqui ontem. Perdeu o lápis de novo.'],['eu','E você achou?'],['nico','Tava no cabelo dela.']],[['nico','Eu tinha um amigo que sentava bem aí, onde você tá.'],['eu','O que aconteceu com ele?'],['nico','Conseguiu ir embora. Eu fiquei feliz. E com saudade.']]][c.r*3|0]):F([[['nico','Tá com fome? Acabei de fazer pão.'],['eu','Tá meio preto embaixo.'],['nico','É assim que é bom!']],[['nico','Se você vir alguém sem sombra por aqui, vem me chamar.'],['eu','Por quê?'],['nico','Porque não é gente. Só parece.']],[['nico','Se der, leva alguém com você pra horda. Um levanta o outro.']],[['nico',c.h>19?'Horda '+c.h+'?! Na sua idade eu não passava da cisterna!':'Não precisa ter pressa. Faz umas hordas e volta pra descansar.']]][c.r*4|0]),
  bras:c=>c.pri?F([['bras','Cajado.'],['eu','Oi! Eu me chamo '+c.nome+'.'],['bras','Tá. E o cajado?'],['eu','Aqui, ó.'],['bras','Hum. Dá pra deixar mais forte. Só que eu preciso de material.'],['eu','Que material?'],['bras','Carvão vivo, ponta de flecha. Os bichos lá embaixo largam.'],['eu','E dá sempre certo?'],['bras','Até o três eu garanto. Depois pode dar errado.']]):c.mais>8?F([['bras','Deixa eu ver esse aí. Fui eu que fiz, né?'],['eu','Foi!'],['bras','Ficou bom. Não conta pra ninguém que eu falei.']]):F([[['bras','Se quebrar, traz os cacos. A gente aproveita.']],[['bras','Hoje o ferro tá bom de bater. Aproveita.']],[['bras','Antes de cair aqui eu fazia ferradura.'],['eu','E o cavalo reclamava?'],['bras','Menos que gente.']]][c.r*3|0]),
  osvaldo:c=>c.pri?F([['osvaldo','Pode olhar! Só toma cuidado, que cada um faz uma coisa diferente.'],['eu','De onde eles vêm?'],['osvaldo','De gente que foi pras hordas e deixou pra trás. Eu acho, limpo e vendo.'],['eu','E não dá azar?'],['osvaldo','Que nada! Cuida bem dele que ele cuida de você.']]):F([[['osvaldo','Esse aqui eu achei encostado numa parede, coitado.']],[['osvaldo','Tá caro? Faz umas hordas e volta. Eu guardo pra você.']],[['osvaldo','Os melhores eu não tenho. Esses só os chefes lá do fundo largam.']]][c.r*3|0]),
  rute:c=>c.pri?F([['rute','Oi! Pode mexer. Menos no roxo.'],['eu','O que o roxo faz?'],['rute','Ainda não sei. Ontem ele espirrou em mim.'],['eu','E os outros?'],['rute','Você encaixa no cajado e ele fica mais forte. Às vezes não pega, viu? E não tira depois, que racha.']]):F([[['rute','Cristal gosta de cajado velho. Não me pergunta por quê.']],[['rute','Pensa bem antes de encaixar, tá? Se tirar, ele racha.']],[['rute','O azul cantou a noite inteira. Eu não dormi nada!']]][c.r*3|0]),
  zuri:c=>c.pri?F([['zuri','Deixa eu ver a língua.'],['eu','Aaaah.'],['zuri','Tá ótima! Quer uma poção?'],['eu','Tem gosto de quê?'],['zuri','De meia velha. Mas cura que é uma beleza!']]):F([[['zuri','O gosto é ruim, eu sei. Mas funciona!']],[['zuri','Leva pelo menos uma. É melhor sobrar do que faltar.']],[['zuri',c.noite?'Tá tarde! Toma uma dessas e vai descansar.':'Colhi erva fresca hoje. Sente só o cheiro!']]][c.r*3|0]),
  helga:c=>c.pri?F([['helga','Nome?'],['eu',c.nome+'.'],['helga','Anotado. Quem entra eu escrevo, quem volta eu risco.'],['eu','E se eu não voltar?'],['helga','Aí eu vou lá te buscar. Já busquei muita gente.']]):F([[['helga','Se for com amigo, volta com o amigo. Combinado?']],[['helga','Hoje o portão tá fazendo um barulho esquisito. Toma cuidado.']],[['helga','Até agora voltou todo mundo. Não vai estragar a minha folha, hein?']]][c.r*3|0]),
  anselmo:c=>c.pri?F([['anselmo','Shhh! Fala baixinho.'],['eu','Tem peixe aí?'],['anselmo','Faz doze anos que eu tento. Nunca peguei nenhum.'],['eu','Doze anos?!'],['anselmo','Mas ontem a linha mexeu. Eu vi!']]):c.ob<8?F([['anselmo','Tinha uma ponte ali, sabia? Dava pra ir até a ilha.'],['eu','E caiu?'],['anselmo','Caiu. Se todo mundo vencer uns chefes, a gente faz outra.']]):F([[['anselmo','Mexeu de novo! Juro pra você!']],[['anselmo','Lá na ilha tem uma pedra cheia de nome. Já foi ver?']],[['anselmo','Se o meu irmão me visse aqui, ia rir até chorar.']]][c.r*3|0]),
  cecilia:c=>c.pri?F([['cecilia','Shhh! Tem gente lendo.'],['eu','Desculpa!'],['cecilia','Tudo bem, eu também esqueço. Quer ver o jornal?'],['eu','Aqui tem jornal?'],['cecilia','Tem! Sou eu que escrevo. Tudo que acontece na cidade tá nele.']]):F([[['cecilia','Achei duas folhas do mesmo livro. Só que uma tem quinhentos anos a mais que a outra!']],[['cecilia','Tem um livro aqui com o seu nome na capa.'],['eu','E o que tá escrito?'],['cecilia','Por enquanto, nada. Vai lá aprontar pra eu ter o que escrever!']]][c.r*2|0]),
  firmina:c=>c.pri?F([['firmina','Chega mais! Achou alguma coisa lá embaixo? Eu compro!'],['eu','Até uma meia furada?'],['firmina','Até! Pago pouquinho, mas pago. Se quiser mais, deixa aqui no balcão com o seu preço.'],['eu','E alguém leva?'],['firmina','Sempre tem alguém precisando. E eu fico com uma moedinha.'],['eu','Que esperta!']]):F([[['firmina','Chegou coisa nova hoje! Dá uma olhada.']],[['firmina','Tem alguma coisa sobrando na bolsa? Bota aqui que alguém leva.']]][c.r*2|0]),
  matias:c=>c.pri?F([['matias','Você já tem clã?'],['eu','O que é clã?'],['matias','É uma turma. Todo mundo com a mesma sigla em cima da cabeça.'],['eu','E o seu é grande?'],['matias','Já teve trinta. Hoje sou eu e a bandeira. Quer fazer um?']]):F([[['matias','Toda semana a turma tem uma meta de chefes. Se bater, quem ajudou ganha prêmio!']],[['matias','Escolhe um nome bonito, que depois não dá pra trocar.']]][c.r*2|0]),
  tonho:c=>c.pri?F([['tonho','Vai pra algum lugar?'],['eu','Tem mais cidade?'],['tonho','Tem mais três! Uma no mar, uma no fogo e uma no gelo.'],['eu','Me leva?'],['tonho','Levo! Mas o cavalo só vai com quem já foi longe nas hordas. Ele é medroso.']]):F([[['tonho','A estrada tá boa hoje. O cavalo é que tá com preguiça.']],[['tonho','Já foi em Porto Raso? O cheiro de peixe é de graça!']],[['tonho','Quando quiser passear, é só falar. Eu tô sempre indo pra algum lugar.']]][c.r*3|0]),
  amalia:c=>c.pri?F([['amalia','Cuidado, não pisa na linha!'],['eu','Que linha? Não tô vendo nada.'],['amalia','É de feitiço. Só aparece quando eu costuro.'],['eu','E pra que serve?'],['amalia','Pra sua roupa aguentar mais. Traz fio de sombra e asa de morcego que eu mostro.'],['eu','Asa de morcego?!'],['amalia','Coça um pouquinho, mas funciona.']]):F([[['amalia','Depois do três o pano começa a reclamar. Aí é na sorte.']],[['amalia','Uma vez eu costurei uma nuvem. Ela fugiu pela janela.']],[['amalia',c.noite?'De noite a linha brilha mais. É a melhor hora.':'Gosma lava. Couro de bruto é que gruda na mão.']]][c.r*3|0]),
  dora:c=>c.pri?F([['dora','Levanta o braço. Isso. Agora o outro.'],['eu','Pra quê?'],['dora','Pra tirar a sua medida, ué! Não quer uma roupa nova?'],['eu','Quero aquela lá do fundo!'],['dora','Aquela você ainda não aguenta. Mas eu guardo pra você.']]):F([[['dora','Você viu um gato cinza por aí? Ele sumiu com o meu novelo.']],[['dora','Tô fazendo uma cortina pro Nico. Ele nem sabe!']],[['dora',c.ob<40?'Sabe o que ia ficar lindo ali? Um moinho.':'Esse moinho faz um barulho! Mas eu durmo que é uma beleza.']]][c.r*3|0]),
  ines:c=>F([[['ines','Oi! Você viu um homem com um sapato muito bem feito?'],['eu','Não. Quem é?'],['ines','O meu marido. Ele faz sapato. Se encontrar, me avisa?']],[['ines','Quando cai uma pedra eu corro pra ver quem é. Um dia vai ser ele.']]][c.r*2|0]),
  pedro:c=>F([[['pedro','Aposto que eu corro mais que você!'],['eu','Duvido!'],['pedro','Então vai… Já!']],[['pedro','Ontem eu vi uma pessoa sem sombra! Juro!'],['eu','E o que você fez?'],['pedro','Saí correndo, ué.']],[['pedro','O Nico me deu pão. Tava queimado, mas eu falei que tava bom.']]][c.r*3|0]),
  gil:c=>F([[['gil','Daqui até o portão são cento e doze passos. Eu contei com o Pedro.'],['eu','E contaram certo?'],['gil','Ele pulou do quarenta pro sessenta.']],[['gil','Quando eu crescer eu vou nas hordas também!'],['eu','Mas aqui ninguém cresce.'],['gil','O Nico cresceu!']],[['gil','A Helga deixou eu segurar a espada dela!'],['eu','Que legal!'],['gil','Caiu no meu pé.']]][c.r*3|0]),
};
const horaDe=t=>((t/1000/60)%48)/48; // um dia da cidade dura 48 minutos, igual para todo mundo
const noite=h=>h>.62||h<.06;
const api={MAPAS,LUZ,LISTA,CID,GENTE,MORA,FALAS,OBRAS,tem,horaDe,noite,PE};
if(typeof module!=='undefined')module.exports=api;raiz.Cidades=api;
})(typeof globalThis!=='undefined'?globalThis:this);
