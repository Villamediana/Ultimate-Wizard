// APLICATIVO — título, história, aventura, fogueira, árvore de magias, mapa, santuário e ajustes.
(function(){
'use strict';
const N=window.Nucleo,G=window.Progresso,M_=window.Magias,X_=window.Textos,{T,COR8}=window.Tema,R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ICO=['fogo','agua','ar','terra'],SALVO0='uw_jogo3',NEL=['Fogo','Água','Ar','Terra'];
// ---------- a árvore: uma página por elemento ----------
// onde fica cada feitiço na página, pelo tipo: lançar embaixo, girar e especial nos galhos, defesa no topo
const GALHO=[[60,98],[26,60],[94,60],[60,20]];
// o nome de cada forma, por nível
const FORMA=[['Faísca','Bola de fogo','Serpentes','Dragão','Dragão azul'],['Pingo','Bolha','Carpa','Tubarão','Serpente do mar'],['Corte','Lâmina','Andorinhas','Falcão','Águia'],['Pedra','Punho','Cristal','Carneiro','Touro de lava'],
 ['Roda','Roda grande','Serpentes','Dragões','Dragões azuis'],['Giro','Redemoinho','Carpas','Tubarões','Serpentes do mar'],['Vento','Vendaval','Andorinhas','Falcões','Tempestade'],['Tremor','Abalo','Fenda','Terremoto','Fenda de lava'],
 ['Brasa','Meteoro','Três meteoros','Rajada','Chuva de estrelas'],['Alívio','Cura','Limpeza','Poça de cura','Bolha de cura'],['Estalo','Raio','Corrente','Raio duplo','Tempestade'],['Casca','Casca dura','Couraça','Espinhos','Casca explosiva'],
 ['Brasa','Anel de fogo','Serpentes','Dragões','Fogo azul'],['Névoa','Anel de água','Carpas','Tubarões','Onda'],['Brisa','Anel de vento','Andorinhas','Falcões','Tempestade'],['Punho','Punho forte','Dois punhos','Punho gigante','Mãos de lava']];
// o que muda de um nível para o outro, em poucas palavras
const muda=(i,a,b)=>{const o=[],t=i>>2,g=k=>(b[k]||0)>(a[k]||0),L=[['fura','Atravessa'],['ric','Quica'],['volta','Vai e volta'],['segue','Persegue'],['lasca','Estilhaça'],['choque','Solta raio'],['raio','Solta raio'],['magma','Deixa lava'],['chao','Deixa fogo'],['dup','Cai 2 vezes'],['esp','Machuca'],['lan','Joga longe'],['ref','Devolve tiro'],['cg','Cura você'],['vel','Corre mais'],['nova','Onda no fim'],['limpa','Limpa tudo'],['poca','Deixa poça'],['bolha','Vira bolha']];
  for(const [k,x] of L)if(g(k)&&!(a[k]&&k!=='fura'))o.push(x);if(b.rev!=null&&a.rev==null&&t===3)o.push('Revida');if(g('fim')&&!a.fim)o.push(i===5?'Esguicha':'Explode');if(t<3&&i!==9&&g('n'))o.push(b.n>2?'Vêm '+b.n:'Em dupla');if(i===15&&g('n'))o.push('São dois');if(g('c'))o.push('+1 carga');if(t===3&&i!==15&&g('n'))o.push('Segura '+b.n);if(i===11&&g('h'))o.push('Segura '+b.h);if(i===10&&g('s'))o.push('Acerta '+b.s);if(i===9&&g('v'))o.push('Cura '+Math.round(b.v*100)+'%');if(g('fila'))o.push('Mais longe');
  if(b.d&&a.d){const p=Math.round((b.d*(i<3?b.n||1:1)/(a.d*(i<3?a.n||1:1))-1)*100);if(p>4)o.push('Dano +'+p+'%');}if(g('muro'))o.push('Muro maior');else if(g('r'))o.push('Área maior');else if(g('jl'))o.push('Jato maior');return[...new Set(o)].slice(0,3);};
const s_=a=>a.s.els.length&&!a.Jn.def.semmagia;
class App{
  constructor(cv){this.cv=cv;this.DECK=66;const vw=cv.parentElement.clientWidth,vh=cv.parentElement.clientHeight,W=120,H=Math.max(200,Math.min(276,Math.round(W*vh/Math.min(vw,vh*.60))));this.W=W;this.H=H;cv.style.aspectRatio=W+'/'+H;
    this.P=new Palco(cv,W,H);this.U=new UI(this.P);this.C=new Controle();this.t=0;this.teclas={};this.topo=0;this.som=window.Som?new Som():null;this.s=G.novo();
    this.vaga=+(localStorage.uw_vaga||0)||0;this.carrega();
    this.som?.volume(this.s.cfg.som);this.entrada();this.vai('titulo');}
  get chave(){return SALVO0+(this.vaga?'_'+this.vaga:'');}
  carrega(){this.s=G.novo();try{const g=this.le_(this.vaga);if(g)this.s=g;else{const v=JSON.parse(localStorage.uw_jogo2||localStorage.uw_jogo||'null');if(v&&v.cfg)this.s.cfg={...this.s.cfg,...v.cfg};}const c=JSON.parse(localStorage.uw_cfg||'null');if(c)this.s.cfg={...this.s.cfg,...c};}catch{}}
  // uma partida guardada, já convertida para o formato de hoje
  le_(n){let g=null;try{g=JSON.parse(localStorage[SALVO0+(n?'_'+n:'')]||'null');}catch{}if(!g||g.v!==3)return null;if((g.sala||'p')[0]==='p')g.sala='f1_cela';if(!g.f16){const f={};for(const k in g.fus||{})f[(k/12|0)*16+k%12]=1;g.fus=f;g.f16=1;if(g.f&&g.f.c_f1_fogo)for(let i=12;i<16;i++){g.sim[i]=1;g.mag[i]=1;}}if(!g.fogs){g.fogs={};for(const k of ['f1_fogo','f2_fogo','f3_ceu','f3_fogo','v4_vila','f4_estantes','f4_fogo','f5_ilhas','f5_escada'])if(g.vis&&g.vis[k])g.fogs[k]=1;}return{...G.novo(),...g,cfg:{...G.novo().cfg,...g.cfg}};}
  salva(){try{localStorage[this.chave]=JSON.stringify(this.s);localStorage.uw_cfg=JSON.stringify(this.s.cfg);localStorage.uw_vaga=this.vaga;}catch{}}
  // depois do fim, continuar volta para a porta do trono com tudo o que já se aprendeu
  marcaTrono(){try{localStorage['uw_trono'+this.vaga]=JSON.stringify({...this.s,sala:'f5_elias'});}catch{}}
  antesDoFim(){let g=null;try{g=JSON.parse(localStorage['uw_trono'+this.vaga]||'null');}catch{}const s=this.s;if(!g)return;this.s={...G.novo(),...g,cfg:s.cfg,fus:{...g.fus,...s.fus},fins:{...(s.fins||{}),[s.fim]:1},fim:null,hist:1};this.salva();this.Jn=null;}
  vibra(ms){if(!this.s.cfg.vibra)return;if(window.Ponte)window.Ponte.vibra(ms);else navigator.vibrate?.(ms);}
  vai(tela,d={}){this.som?.cena(tela);this.tela=tela;this.tt=0;this.d=d;this.U.novo();this.U.aperta=null;this.arr=null;this.C.zera();this['ini_'+tela]?.(d);}
  // ---------- toque, mouse e teclado ----------
  entrada(){const cv=this.cv,pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*this.W,(e.clientY-r.top)/r.height*this.H];};
    // sem isto o Android trata o dedo parado como toque longo e corta o comando
    for(const n of ['touchstart','touchmove','touchend'])cv.addEventListener(n,e=>e.preventDefault(),{passive:false});
    cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch{}const [x,y]=pos(e);this.som?.liga();this.baixa(e.pointerId,x,y,e);});
    cv.addEventListener('pointermove',e=>{const [x,y]=pos(e);this.mouse=e.pointerType==='mouse'?[x,y]:null;this.C.move(e.pointerId,x,y);const a=this.arr;if(a&&a.id===e.pointerId){if(a.arv){this.rolaA=cl(a.r+a.y-y,0,this.rolaAM||0);a.dx=x-a.x;a.dy=y-a.y;if(Math.hypot(a.dx,a.dy)>4){a.andou=1;this.U.aperta=null;}}else{const dy=a.y-y;this.rola=cl(a.r+dy,0,this.rolaMax||0);if(Math.abs(dy)>4)this.U.aperta=null;}}});
    const fim=e=>{const [x,y]=pos(e);this.solta(e.pointerId,x,y);};cv.addEventListener('pointerup',fim);cv.addEventListener('pointercancel',e=>{delete this.C.d[e.pointerId];this.U.aperta=null;this.arr=null;});cv.addEventListener('contextmenu',e=>e.preventDefault());
    addEventListener('blur',()=>{this.teclas={};this.C.zera();});
    addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(e.repeat)return;this.som?.liga();this.teclas[k]=1;const ok=k===' '||k==='enter'||k==='e';if(this.tela==='historia'){if(ok)this.H_.toque();return;}if(this.tela!=='jogo'){if(k==='escape')this.volta();return;}const J=this.Jn;if(J.conv){if(ok&&!J.conv.o.ops)J.conv.toque();return;}if(ok&&J.perto){this.teclas[k]=0;J.usa();return;}if(k==='shift'||k==='c')this.C.esq=1;if(k==='f')J.come();if(k==='m'&&!J.def.semmapa)this.vai('mapa');if(k==='p'&&s_(this))this.vai('perfil',{de:'jogo'});if(k==='escape')this.vai('pausa');});addEventListener('keyup',e=>{this.teclas[e.key.toLowerCase()]=0;});}
  baixa(id,x,y,e){const U=this.U;let z=U.acha(x,y);if(this.tela==='historia'){if(z){U.aperta=z;return;}this.H_.toque();return;}if(this.tela==='queda'&&!z){this.qc?.toque();return;}
    if(z){U.aperta=z;this.vibra(6);if(this.tela!=='corpo'&&this.tela!=='arvore')return;}
    if(this.tela==='arvore'){if(!z&&y>40+this.topo&&y<this.H-this.fichaA())this.arr={id,arv:1,x,y,r:this.rolaA||0,dx:0,dy:0};return;}if(this.tela==='corpo'){this.arr={id,y,r:this.rola||0};return;}
    if(this.tela!=='jogo')return;const J=this.Jn;if(J.conv){J.conv.toque();return;}if(J.fogao&&y<this.H-this.DECK){J.fogao=0;return;}if(J.tr)return;const p=this.M.pao;if(e.pointerType!=='mouse'&&this.s.pao&&(x-p.x)**2+(y-p.y)**2<110||e.pointerType==='mouse'&&this.s.pao&&(x-p.x)**2+(y-p.y)**2<80){J.come();return;}
    this.C.baixa(id,x,y,this.M,e.pointerType==='mouse');}
  solta(id,x,y){this.C.solta(id);const r=this.arr;if(r&&r.id===id)this.arr=null;const a=this.U.aperta;this.U.aperta=null;if(a&&this.U.acha(x,y)===a){this.som?.toca('clique');this.clica(a);}else if(r&&r.arv&&!r.andou){let b=260,n=null;for(const q of this.nosA||[]){const d=(q.x-x)**2+(q.y-y)**2;if(d<b){b=d;n=q.n;}}this.sel=n;if(n)this.som?.toca('clique');}else if(r&&r.arv&&Math.abs(r.dx)>26&&Math.abs(r.dx)>Math.abs(r.dy)*1.4)this.clica('pel:'+(((this.pel||0)+(r.dx<0?1:3))%4));}
  clica(id){const [a,b]=String(id).split(':'),s=this.s;
    if(a==='continua'){if(s.fim)this.antesDoFim();this.vai('jogo');}
    if(a==='nova'){if(s.hist&&!this.certeza){this.certeza=1;return;}this.certeza=0;this.s={...G.novo(),cfg:s.cfg};this.salva();this.assiste('abertura',()=>{this.s.hist=1;this.salva();this.Jn=null;this.vai('jogo');});}
    if(a==='partidas')this.vai('partidas',{de:'titulo'});
    if(a==='vaga'){this.salva();this.vaga=+b;this.Jn=null;const cf=this.s.cfg;this.s=this.le_(this.vaga)||{...G.novo()};this.s.cfg=cf;if(this.s.fim)this.antesDoFim();this.salva();if(this.s.hist)this.vai('jogo');else this.clica('nova');return;}
    if(a==='limpa'){if(this.apaga_!==+b){this.apaga_=+b;return;}try{delete localStorage[SALVO0+(+b?'_'+b:'')];delete localStorage['uw_trono'+b];}catch{}if(+b===this.vaga){const cf=this.s.cfg;this.s={...G.novo(),cfg:cf};this.Jn=null;}this.ini_partidas();}
    
    if(a==='vaiA'){const J=this.Jn;J.fogao=0;if(b==='arena')s.fogv=J.nome;J.tr={t:0,vai:b,fogo:b==='arena'?0:1};this.som?.toca('porta');}if(a==='sairA')this.Jn.saiTreino();if(a==='perfil')this.vai('perfil',{de:'jogo'});if(a==='nada')return;
    if(a==='pula')this.H_.pula();if(a==='op'){const c=this.Jn?.conv;if(c)c.resp=+b;}
    if(a==='pausa'||a==='ajustes')this.vai('pausa',{de:this.tela});if(a==='arvore'||a==='corpo')this.vai(a,{de:['arvore','corpo'].includes(this.tela)?this.d.de:this.tela});if(a==='mapa')this.vai('mapa',{de:this.tela});if(a==='mapa_')this.mapa_=+b;
    if(a==='volta'){const d=this.d.de;this.vai(['pausa','titulo','perfil'].includes(d)?d:'jogo',{de:d==='pausa'||d==='perfil'?'jogo':undefined});}
    if(a==='levanta'&&!this.qs){this.qs=1;this.som?.toca('nivel');}if(a==='acorda'&&!this.qs){this.Jn.cai();this.Jn.morto=0;this.vai('jogo');}
    if(a==='segue')this.vai('jogo');if(a==='titulo')this.vai('titulo');
    if(a==='mais'){if(G.gasta(s,b))this.ganhou();}
    if(a==='pel'){this.pel=+b;this.rolaA=0;this.sel=s.sim[+b]?{t:'s',i:+b}:null;if(this.tela!=='arvore')this.vai('arvore',{de:this.d.de});}
    if(a==='sobe'){if(G.sobeMag(s,+b)){this.ganhou();this.brilho={k:+b,t:26};}}
    if(a==='dom'){s.don[b]=1;this.ganhou();this.dons_=null;this.vai('jogo');}
    if(a==='cfg'){s.cfg[b]=s.cfg[b]?0:1;this.salva();this.som?.volume(s.cfg.som);}}
  ganhou(){const s=this.s,J=this.Jn;this.vibra(14);this.som?.toca('ponto');if(J?.eu){const m=J.eu,f=m.hp/m.max;m.T=G.talentos(s);m.t=m.T[m.el];m.max=100+m.t.vida;m.hp=m.max*f;m.mfol=100+m.t.fol;m.mag=s.mag;m.don=s.don;}this.salva();}
  // ---------- título ----------
  ini_titulo(){this.certeza=0;this.saiu=1;this.P.alt=0;this.fT=new N.Fluido(62,140);this.fT.it=8;this.P.clima([.62,.52,.52],[.27,.24,.35],[-.4,.62,.62]);this.P.vazio=[9,6,15];this.P.estrelas=true;this.P.pulso=1;this.P.part=[];const q=window.Plantas.f1_portao;Montagem.compoe('f1_portao',q.l,q.t);}
  passa_titulo(){const TT=Arte.a.t,f=this.fT,q=(m,x,y,n)=>{for(let i=0;i<n;i++){const a=(R()*m.w)|0,b=(R()*m.h)|0;if(m.m[b*m.w+a])f.sopra((x+a)/2,(y+b)/2,1.5,(R()-.5)*.5,-.6-R()*.6,N.FOGO,.18,.35);}};q(TT.ultimate_p,24,this.H*.18|0,20);q(TT.wizard_p,31,(this.H*.18|0)+20,16);f.passo();}
  des_titulo(){const P=this.P,U=this.U,{W,H}=this,y=H*.18|0,s=this.s;P.Hy=H;P.alt=0;P.fundo('f1_portao',76,-((H-182)>>1));P.escuro=()=>.7;const c=P.cam;for(let i=0;i<P.D.length;i++)P.D[i]-=c[1];P.cam=[0,0];P.luz(60,y+20,1.2,.6,.2,3);P.ilumina(this.fT,.5);P.pinta(this.fT,.5);P.escuro=null;P.titulo('ultimate_p',24,y);P.titulo('wizard_p',31,y+20);
    U.novo();let b=H*.54|0;if(s.hist){U.botao('continua',20,b,80,19,'Continuar',{pri:1});b+=25;}U.botao('nova',20,b,80,s.hist?16:19,this.certeza?'Apagar e recomeçar?':s.hist?'Nova história':'Começar',{pri:!s.hist,c:this.certeza?T.mal:undefined});b+=s.hist?22:25;U.botao('partidas',20,b,80,16,'Partidas');b+=20;U.botao('ajustes',20,b,80,16,'Ajustes');}
  // ---------- partidas guardadas ----------
  ini_partidas(){this.apaga_=-1;this.g3=[0,1,2].map(n=>this.le_(n));}
  des_partidas(){const P=this.P,U=this.U,{W,H}=this;P.Hy=H;P.chapado([16,10,22]);U.novo();U.txt('Partidas',W/2,6+this.topo,T.claro,{meio:1});this.g3.forEach((g,n)=>{const y=24+this.topo+n*56,on=n===this.vaga;U.painel(4,y,W-8,53,{b:on?T.ouro:T.borda});if(g&&g.hist){const [ato,lug]=window.Cartas.onde(g);const q=g.mestre?7:g.adulto?6:0;U.txt('Nível '+g.nivel,34,y+6,T.ouro);U.txt(ato,34,y+16,T.claro);const mi=Math.round((g.tempo||0)/1800);U.txt(mi<60?mi+' min':(mi/60|0)+' h '+(mi%60)+' min',34,y+26,T.fraco);U.busto('provador',(g.els[0]||0),18,y+42,{h:34,cor:g.els[0]||0});U.botao('vaga:'+n,33,y+36,38,14,on?'Em uso':'Abrir',{pri:!on,des:0});U.botao('limpa:'+n,73,y+36,40,14,this.apaga_===n?'Certeza?':'Apagar',{c:this.apaga_===n?T.mal:T.fraco});void lug;}else{U.txt('Vazia',34,y+10,T.fraco);U.botao('vaga:'+n,34,y+26,60,14,'Começar aqui',{pri:1});}});this.volta_(this.topo+4);}
  // ---------- história ----------
  assiste(qual,fim){this.vai('historia');this.H_=new Historia(this.P,this.U,this,qual);const J=this.Jn;this.H_.fim=()=>{fim?.();if(this.tela==='historia'){this.vai('jogo');if(J&&J.M)J.V.sala(J.M);}};}
  passa_historia(){this.H_.passo();}
  des_historia(){this.U.novo();this.P.Hy=this.H;this.H_.desenha();if(this.tela==='historia')this.U.botao('pula',this.W-20,4+this.topo,16,14,'',{f:T.fundo,ic:'pula',icc:T.fraco});}
  // ---------- aventura ----------
  ini_jogo(){if(this.Jn&&this.Jn.dono===this.s&&this.Jn.morto>=54&&!this.Jn.def.semperda&&!this.Jn.tr)return this.vai('queda');this.M=this.C.medidas(this.W,this.H,this.DECK,this.s.cfg.canhoto);if(!this.Jn||this.Jn.dono!==this.s){this.Jn=new Jornada(this);this.Jn.dono=this.s;this.Jn.entra(this.s.sala,null,{fogo:this.s.sala===this.s.fog&&this.s.hp==null});}else{const J=this.Jn;if(this.saiu){J.M.monta?.();J.V.sala(J.M);}else J.V.fx.limpa();}this.saiu=0;this.som?.cena(this.Jn.lutando?'luta':'jogo');}
  passa_jogo(){this.Jn.passo();}
  des_jogo(){this.Jn.desenha();}
  // painel dos polegares; o meio da pedra muda conforme o que está por perto
  deck(m,J){const U=this.U,{W,H,DECK}=this,y=H-DECK,C=this.C,M=this.M,s=this.s,can=s.cfg.canhoto;U.ret(0,y,W,DECK,[20,13,26]);U.ret(0,y,W,1,T.esc);U.ret(0,y+1,W,1,[58,40,60]);
    const disco=(b,ap,c,a)=>{for(let j=-b.r;j<=b.r;j++)for(let i=-b.r;i<=b.r;i++){const d=Math.max(Math.abs(i),Math.abs(j),(Math.abs(i)+Math.abs(j))*.70);if(d>b.r)continue;const bor=d>b.r-1.6;U.ret(b.x+i,b.y+j+(ap?1:0),1,1,d>b.r-.8?T.esc:bor?c.map(v=>v*(j<0?1:.55)):ap?[72,48,56]:i+j<-b.r*.5?[52,36,60]:[40,27,47],a??1);}};
    const p=C.pad;disco({x:M.pad.x,y:M.pad.y,r:19},0,[92,68,96],.9);let kx=0,ky=0;if(p){kx=p.x-p.x0;ky=p.y-p.y0;const l=Math.hypot(kx,ky);if(l>12){kx*=12/l;ky*=12/l;}}disco({x:M.pad.x+kx,y:M.pad.y+ky,r:9},!!p,p?T.claro:[150,122,128]);
    // pedra das runas: os símbolos que você já sabe ficam gravados nela
    const q=M.pedra,Z=J.risco,tr=C.tr,vivo=tr&&tr.vivo!=null?tr.vivo:m.mao?m.mao.s:-1,sem=J.def.semmagia||!s.els.length;U.ret(q.x+1,q.y,q.w-2,q.h,[34,26,44]);U.ret(q.x,q.y+1,q.w,q.h-2,[34,26,44]);U.ret(q.x+2,q.y,q.w-4,1,[62,48,74]);U.ret(q.x+1,q.y+q.h-1,q.w-2,1,[12,8,18]);for(const [x,y,w] of [[8,46,7],[14,47,5],[41,3,9],[49,4,4],[3,24,3],[58,30,4]])U.ret(q.x+x,q.y+y,w,1,[22,15,30]);
    if(!sem){const b=M.esq,r=b.r+3;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=b.x+i,Y=b.y+j,d=Math.max(Math.abs(i),Math.abs(j),(Math.abs(i)+Math.abs(j))*.70);if(d>r||X<q.x||X>=q.x+q.w||Y>=q.y+q.h)continue;U.ret(X,Y,1,1,d>r-1?[62,48,74]:d>r-2?[12,8,18]:[20,13,26]);}}
    if(!sem&&!(J.perto&&!(tr&&tr.len>4)))for(let i=0;i<16;i++){if(!J.sabe(i))continue;const el=i&3,lin=i===15?2:i===11?3:i>>2,x=lin===3?(M.can?q.x+q.w-43:q.x+3)+(i===11?3:i-12)*10:q.x+4+el*15,y=q.y+(lin===3?46:3+lin*12),on=i===vivo||m.mao&&m.mao.s2===i,ap=tr&&!tr.modo&&tr.len>4?.16:.42;Z.marca(i,x,y,lin===3?8:9,on?COR8[el]:COR8[el].map((v,k)=>v*ap+[34,26,44][k]*(.87-ap)),{sulco:on?null:[14,9,20],fundo:on?COR8[el].map(v=>v*.35):null});}
    if(J.perto){const t=J.perto.t;disco(M.uso,!!tr,T.ouro);U.icone({fala:'balao',fogo:'fogo',le:'livro',olha:'olho',usa:'olho'}[t],M.uso.x-11,M.uso.y-11,t==='fogo'?COR8[0]:T.claro,{e:2});}
    if(sem)return;
    if(s.pao>0){const b=M.pao,bom=m.hp<m.max-1;disco(b,J.comendo>0,bom?[230,110,116]:[96,70,78]);U.icone('pocao',b.x-5,b.y-6,bom?[240,86,96]:[140,84,92]);U.txt(''+s.pao,b.x+4,b.y+2,T.claro,{liso:0});}
    const ce=N.CORPO[m.el].ec,pr=m.erec<=0&&m.fol>=ce&&m.gelo<=0;disco(M.esq,m.esq>0,m.gelo>0?[170,220,255]:pr?[200,170,140]:[84,62,84]);U.icone('esquiva',M.esq.x-5,M.esq.y-5,pr||m.gelo>0?T.claro:[96,76,96]);if(m.erec>0){const n=Math.round(16*(m.erec/28));U.ret(M.esq.x-8,M.esq.y+8-n,16,1,T.ouro);}
    if(J.dica&&!J.licao&&!J.perto){const h=m.mao,seg=J.dica==='segura',cx=q.x+q.w/2,cy=q.y+q.h/2-2,t=!h?'Desenhe':seg?'Segure e arraste':'Deslize',w=U.larg(t)+12,x=cl(cx-w/2,3,W-w-3);U.painel(x,y-16,w,14,{b:h?COR8[h.el]:T.alma});U.txt(t,x+6,y-12,[236,222,250]);if(!tr){const u=J.V.t%1.5/1.5;if(!h){const k=s.els[0];Z.guia(k,cx,cy-4,34,J.V.t);}else if(seg){for(let i=0;i<24;i++){const a=i/24*6.283;Z.pt(cx+Math.cos(a)*(6+u*3),cy+Math.sin(a)*(6+u*3),COR8[h.el],1-u*.6);}Z.ponta(cx+Math.sin(J.V.t*2.4)*18*Math.min(1,u*3),cy,h.el);}else{const z=cl(u*2.2);if(u<.75){Z.linha([[cx-4,cy+18],[cx-4+z*12,cy+18-z*40]],h.el,{k:.6,solta:1});Z.ponta(cx-4+z*12,cy+18-z*40,h.el);}}}}}
  // ---------- queda: alguém vem buscar, enquanto houver chama ----------
  ini_queda(){const s=this.s,J=this.Jn,am=!!s.f.corvo2,pri=s.vidas>0&&!s.f[am?'queda2':'queda1'];s.mortes=(s.mortes||0)+1;this.qs=0;this.qf=new N.Fluido(60,(this.H>>1)+1);this.qf.it=8;this.qf.reage=false;this.qa=am;this.P.part=[];
    this.qx=s.vidas<1?'':s.vidas===1?(am?'Aguenta! É a última!':'Essa é a última.'):(am?['Levanta, menino!','Respira. Vai.']:['Levanta.','De novo?'])[s.mortes%2];this.qc=null;
    if(pri){s.f[am?'queda2':'queda1']=1;this.qx='';this.qc=new Conversa((am?[['ysolda','Levanta, menino!'],['nico','Ysolda?'],['ysolda','A gente tá aqui. Vai!']]:[['voz','Levanta.'],['nico','Eu morri?'],['voz','Quase. Eu consigo te trazer de volta. Mas só três vezes.'],['voz','Depois disso, só se você descansar numa fogueira.']]).map(([q,t])=>[J.quem(q),t]),()=>{this.qc=null;this.tt=30;});}this.salva();}
  passa_queda(){const f=this.qf,cx=30,cy=this.H*.33/2,t=this.t/30,s=this.s;if(s.vidas>0||this.qs)for(let i=0;i<3;i++){const a=t*2+i*2.09;f.sopra(cx+Math.cos(a)*22,cy+Math.sin(a)*19,2,-Math.sin(a)*1.3,Math.cos(a)*1.3,this.qa?N.AGUA:N.FOGO,.30,.4);}if(this.qs>22&&this.qs<40)for(let i=0;i<64;i+=5)f.sopra(cx+N.DX[i]*5,this.H*.60/2+N.DY[i]*4,3,N.DX[i]*3,N.DY[i]*3-1,this.qa?N.AGUA:N.FOGO,.6,.7);f.passo();if(this.tt>20)this.qc?.passo();if(this.qs&&++this.qs>58){this.qs=0;this.vai('jogo_');}}
  ini_jogo_(){this.Jn.morto=0;this.tela='jogo';this.Jn.renasce();this.M=this.C.medidas(this.W,this.H,this.DECK,this.s.cfg.canhoto);this.som?.cena('jogo');}
  des_queda(){const P=this.P,U=this.U,{W,H}=this,s=this.s,t=this.tt,am=this.qa,cor=am?[176,224,255]:[214,186,255],ch=s.vidas,y1=H*.555|0,e=cl((t-14)/30);P.Hy=H;P.alt=0;P.cam=[0,0];P.chapado([10,6,18]);U.novo();
    P.tinta(this.qf,0,am?[[.08,20,44,92],[.24,40,96,168],[.52,96,180,240],[.95,224,246,255]]:[[.08,58,26,104],[.24,104,48,176],[.52,164,104,240],[.95,232,212,255]]);
    if(ch>0||this.qs){if(am){P.vulto('mago5_1',23+((t>>4)&3),46,H*.45|0,2,cor,{corte:1-e});P.vulto('lia',(t>>4)&3,76,H*.45|0,2,cor,{corte:1-e});}else P.vulto('arquimago',(t>>3)%6,60,H*.47|0,2,cor,{olho:[40,16,70],corte:1-e});}
    const n='mago'+(s.adulto?6:0)+'_'+(this.Jn.eu.el|0),de=this.qs>34;P.vulto(n,de?64+23+((t>>4)&1):2*31+19,60,y1+22,1,[246,232,204]);
    // as chamas: a que vai ser gasta desce até ele
    for(let i=0;i<3;i++){const x=34+i*20,y=y1+27,gasta=this.qs&&i===ch-1;if(gasta){const u=cl(this.qs/22);if(u<1)U.icone('fogo',x+(54-x)*u,y+(y1-y)*u*u,cor);U.icone('fogo',x,y,[58,48,70]);}else U.icone('fogo',x,y+(i<ch?Math.sin(t*.14+i*2)*1.2:0),i<ch?cor:[58,48,70]);}
    if(this.qx&&t>18&&!this.qs)U.txt(this.qx,W/2,H*.505|0,cor,{meio:1});
    if(this.qc){if(t>20)this.qc.desenha(U);return;}if(this.qs||t<(ch>0?44:30))return;
    let y=H-62;if(ch>0){U.botao('levanta',14,y,92,17,'Levantar',{pri:1});}else{const x=W/2-12;U.txt('-'+this.Jn.custo(),x+13,y+4,T.mal);U.icone('alma',x,y+2,T.alma);}y+=20;
    U.botao('acorda',14,y,92,17,s.fog?'Voltar pra fogueira':'Voltar pra cela',{pri:ch<1});y+=20;U.botao('titulo',14,y,92,17,'Sair');}
  // ---------- fogueira: por cima do jogo, só os lugares para onde dá para ir. some ao andar ou tocar fora ----------
  teleporte(){const U=this.U,{W}=this,s=this.s,J=this.Jn,l=[...window.Cartas.fogueiras(s).map(([k,n])=>[k,n,'fogo']),['arena','Treino','caveira']],h=l.length>8?13:16,w=92,x=(W-w)>>1,H1=l.length*h+8,e=cl(J.fogt/7),y=Math.max(this.topo+22,((this.H-this.DECK-H1)>>1)-16)+Math.round((1-e)*8),a=e;U.painel(x,y,w,H1,{b:T.ouro,a:.96*a});U.toca('nada',x,y,w,H1);if(e<.6)return;
    l.forEach(([k,n,ic],i)=>{const Y=y+4+i*h,aqui=k===J.nome,ap=U.aperta==='vaiA:'+k;if(i)U.ret(x+5,Y-1,w-10,1,[44,32,50]);if(ap)U.ret(x+3,Y,w-6,h-1,[70,44,40]);U.icone(ic,x+6,Y+((h-12)>>1),aqui?T.ouro:ic==='fogo'?COR8[0]:[170,150,200]);U.txt(n,x+22,Y+((h-9)>>1),aqui?T.ouro:T.claro);if(k==='arena'){const q=''+(s.horda||1);U.txt(q,x+w-8-U.larg(q),Y+((h-9)>>1),T.fraco);}if(aqui)U.ret(x+w-10,Y+(h>>1)-1,3,3,T.ouro);else U.toca('vaiA:'+k,x+2,Y,w-4,h);});}
  // ---------- perfil: quem ele é agora ----------
  ini_perfil(){this.fp=new N.Fluido(60,60);this.fp.it=6;this.fp.reage=false;}
  passa_perfil(){const f=this.fp,t=this.t/30,e=this.Jn?.el??0;for(let i=0;i<3;i++){const a=t*1.7+i*2.09;f.sopra(30+Math.cos(a)*15,33+Math.sin(a)*9,2,-Math.sin(a)*1.1,Math.cos(a)*.8-.15,e,.26,.4);}f.passo();}
  des_perfil(){const P=this.P,U=this.U,{W,H}=this,s=this.s,t=this.t/30,y0=this.topo+4,J=this.Jn,el=J.el,c=COR8[el],mx=G.precisa(s.nivel),m=s.els.length;P.Hy=H;P.alt=0;P.cam=[0,0];P.chapado([13,8,20]);U.novo();
    // o palco: um disco de pedra, o elemento girando em volta e ele no meio, dando a volta devagar
    const cy=y0+62,px=P.px;for(let j=-50;j<=50;j++)for(let i=-56;i<=56;i++){const d=Math.sqrt((i/56)**2+(j/50)**2);if(d>1||((i+j)&1&&d>.6))continue;const y=cy-12+j,p=(y*W+60+i)*4;if(y<0||y>=H)continue;const k=(1-d)*.26;px[p]+=c[0]*k;px[p+1]+=c[1]*k;px[p+2]+=c[2]*k;}
    for(let j=-9;j<=11;j++)for(let i=-26;i<=26;i++){const d=(i/26)**2+((j>2?j-2:j)/9)**2;if(d>1&&!(j>0&&(i/26)**2+((j-2)/9)**2<=1))continue;const lado=(i/26)**2+(j/9)**2>1;U.ret(60+i,cy+10+j,1,1,lado?[38,28,46]:d>.80?[104,84,112]:((i*7+j*13)&15)===0?[70,54,78]:[84,66,92]);}
    for(let y=0;y<60;y++)for(let x=0;x<60;x++){const v=this.fp.q[el][y*60+x];if(v<.07)continue;const X=x*2,Y=y*2+cy-58,k=Math.min(1,v*2.2),q=v>.45?[255,250,225]:c;for(let b=0;b<2;b++)for(let a=0;a<2;a++)if((X+Y+a+b)&1||v>.2)U.ret(X+a,Y+b,1,1,q,k*.8);}
    const mo=s.mestre?7:s.adulto?6:0,giro=(t*.9|0)%8,[k,esp]=Arte.lado(N.DX[(16+giro*8)&63],N.DY[(16+giro*8)&63]);const S=Arte.a.s['mago'+mo+'_'+el];if(S){const f=S.f[k*31+23+((t*3|0)&3)],e=2,V=256+el*32-224;for(let j=0;j<f.h;j++)for(let i=0;i<f.w;i++){let a=f.a[j*f.w+i];if(!a)continue;if(a>=224)a+=V;const [r,g,b]=P.cor(a),q=1.0+(f.k[j*f.w+i]&7)/9,I=esp?S.w-1-(f.x+i):f.x+i;U.ret(60+(I-S.w/2)*e,cy+13+(f.y+j-S.pe)*e,e,e,[r,g,b].map(v=>Math.min(255,v*255*q)));}}
    // nível e alma
    let y=cy+28;U.txt('Nível '+s.nivel,8,y,T.ouro);for(let i=0;i<3;i++)U.icone('fogo',W-43+i*12,y-3,i<s.vidas?T.alma:[62,52,74]);U.barra(8,y+12,W-16,s.ped/mx,T.alma,{h:6});y+=24;
    for(let i=0;i<4;i++){const x=19+i*27,on=s.els.includes(i);this.medalha(x,y+9,9,on?COR8[i]:[66,52,74],on?COR8[i].map(v=>v*.16+10):[22,15,28],0);U.icone(ICO[i],x-5,y+4,on?COR8[i]:[64,52,74]);}y+=25;
    // três portas grandes
    const aj=!J.def.semmapa,l=[['arvore','Magias','ar'],['corpo','Corpo','corpo'],['mapa','Mapa','mapa']];l.forEach(([id,n,ic],i)=>{const x=5+i*37,h=42,des=id==='mapa'&&!aj,ap=U.aperta===id?1:0,pri=i<2&&s.pts>0;U.ret(x+1,y+h-1,34,2,T.esc);U.painel(x,y+ap,36,h,{b:des?[60,46,66]:pri?T.ouro:T.borda,f:ap?[70,44,40]:T.fundo2});if(id==='arvore'&&m)this.Z().marca(s.els[0],x+10,y+7+ap,16,COR8[s.els[0]]);else U.icone(ic,x+7,y+5+ap,des?[80,66,88]:i===1?[230,200,176]:[214,190,150],{e:2});U.txt(n,x+18,y+29+ap,des?T.fraco:T.claro,{meio:1});if(pri){const q=''+s.pts,lw=U.larg(q)+5;U.ret(x+36-lw-1,y-2+ap,lw+1,10,T.esc);U.ret(x+36-lw,y-1+ap,lw-1,8,T.ouro);U.txt(q,x+36-lw+2,y-2+ap,[40,22,10],{liso:1});}if(!des)U.toca(id,x,y,36,h+2);});y+=50;
    const o=X_.META(s);if(y+22<=H){U.painel(5,y,W-10,Math.min(24,H-y-3),{b:[58,40,60]});const n=U.quebra(o,W-20).length;U.bloco(o,10,y+Math.min(24,H-y-3)/2-4.5*n-1,W-20,[214,196,226],{meio:1});}
    this.volta_(y0);U.txt('Nico',W/2,y0+2,T.claro,{meio:1});}
  volta_(y){const U=this.U;U.botao('volta',3,y,17,14,'');for(let i=0;i<4;i++)U.ret(12-i,y+3+i,2,1,T.claro);for(let i=1;i<4;i++)U.ret(9+i,y+6+i,2,1,T.claro);}
  // ---------- árvore de magias: arrasta para baixo para ver as misturas, para o lado para trocar de elemento ----------
  Z(){return this.Jn?.risco||(this.Z_=this.Z_||new Traco(this.U));}
  fichaA(){return!this.sel?0:this.sel.t==='s'?this.sabeA(this.sel.i)?82:38:58;}
  sabeA(i){return!!this.s.sim[i]&&this.s.els.includes(i&3);}
  ini_arvore(){if(this.avs!==this.s){this.avs=this.s;this.pel=null;}if(this.pel==null){this.pel=this.Jn?.el??this.s.els[0]??0;this.rolaA=0;this.sel=this.s.sim[this.pel]?{t:'s',i:this.pel}:null;}}
  // voltar, título, pontos e as cinco abas: os quatro elementos e o corpo
  cabecalho(on){const U=this.U,s=this.s,y=4+this.topo,W=this.W;U.ret(0,0,W,40+this.topo,[18,12,25]);U.ret(0,39+this.topo,W,1,[58,40,60]);this.volta_(y);
    U.txt(on<4?NEL[on]:'Corpo',W/2,y+2,on<4?s.els.includes(on)?COR8[on]:T.fraco:T.claro,{meio:1});U.icone('alma',W-30,y+1,s.pts?T.ouro:T.fraco);U.txt(''+s.pts,W-17,y+2,s.pts?T.ouro:T.fraco);
    for(let i=0;i<5;i++)U.botao(i<4?'pel:'+i:'corpo',4+i*23,y+18,20,15,'',{ic:i<4?ICO[i]:'corpo',icc:i<4?s.els.includes(i)?COR8[i]:[74,60,82]:[214,190,170],pri:i===on});}
  medalha(x,y,r,c,f,on){const U=this.U;for(let j=-r-1;j<=r+1;j++)for(let i=-r-1;i<=r+1;i++){const d=Math.max(Math.abs(i),Math.abs(j),(Math.abs(i)+Math.abs(j))*.70);if(d>r+1)continue;U.ret(x+i,y+j,1,1,d>r?T.esc:d>r-1.2?(on?[255,250,232]:c.map(v=>v*(i+j<0?1:.62))):i+j<-r*.6?f.map(v=>v*1.35):f);}}
  galho(x0,y0,x1,y1,cx,cy,c){const U=this.U;for(const [w,k] of [[2,.35],[1,.8]])for(let i=0;i<=44;i++){const t=i/44,u=1-t,x=u*u*x0+2*u*t*cx+t*t*x1,y=u*u*y0+2*u*t*cy+t*t*y1;U.ret(x-w+(w>1?0:1),y,w*2-1+(w>1?1:0),2,c.map(v=>v*k));}}
  des_arvore(){const P=this.P,U=this.U,{W,H}=this,s=this.s,Z=this.Z(),t=this.t/30,el=this.pel,c=COR8[el],sel=this.sel,tem=i=>this.sabeA(i),mt=s.els.includes(el);P.Hy=H;P.chapado([13,8,20]);U.novo();const nos=this.nosA=[],Y=this.topo+46-(this.rolaA||0),fica=this.fichaA(),vis=(y,m)=>y>this.topo+30-m&&y<H-fica+m;
    // luz do elemento atrás da copa
    if(vis(Y+60,80)){const px=P.px;for(let j=-62;j<=62;j++)for(let i=-58;i<=58;i++){const d=Math.sqrt((i/58)**2+(j/62)**2);if(d>1||((i+j)&1&&d>.6))continue;const x=W/2+i,y=Y+58+j|0;if(y<0||y>=H||x<0||x>=W)continue;const p=(y*W+x)*4,k=(1-d)*(mt?.20:.07);px[p]+=c[0]*k;px[p+1]+=c[1]*k;px[p+2]+=c[2]*k;}
      const cor=i=>tem(i)?c.map(v=>v*.62):[58,44,66],[A,B,C,D]=GALHO;this.galho(W/2,Y+130,A[0],Y+A[1],W/2,Y+115,cor(el));this.galho(A[0],Y+A[1],B[0],Y+B[1],B[0],Y+A[1]-2,cor(el+4));this.galho(A[0],Y+A[1],C[0],Y+C[1],C[0],Y+A[1]-2,cor(el+8));this.galho(A[0],Y+A[1],D[0],Y+D[1],D[0],Y+60,cor(el+12));for(const q of [-1,1])this.galho(W/2,Y+122,W/2+q*30,Y+133,W/2+q*8,Y+132,cor(el));
      for(let q=0;q<4;q++){const i=el+q*4,[x,y0]=GALHO[q],y=Y+y0,k=tem(i),nv=s.mag[i]||1,on=sel&&sel.t==='s'&&sel.i===i;this.medalha(x,y,13,k?c:[84,66,92],k?c.map(v=>v*.17+10):[25,17,31],on);if(s.sim[i])Z.marca(i,x-7,y-8,15,k?c:c.map(v=>v*.34));else U.icone('cad',x-5,y-6,[88,70,96]);
        if(k){U.ret(x-13,y+15,26,4,T.esc);for(let n=0;n<5;n++)U.ret(x-12+n*5,y+16,4,2,n<nv?T.ouro:[74,54,78]);if(nv<5&&s.pts>=G.custoMag(nv)){const b=Math.sin(t*4)>-.3?T.ouro:[190,130,60];U.ret(x+8,y-15,7,7,T.esc);U.ret(x+9,y-12,5,1,b);U.ret(x+11,y-14,1,5,b);}}
        if(this.brilho&&this.brilho.k===i){const q=this.brilho.t/26;for(let n=0;n<34;n++){const a=n/34*6.283,r=14+(1-q)*22;U.ret(x+Math.cos(a)*r,y+Math.sin(a)*r,1,1,c,q);}if(--this.brilho.t<=0)this.brilho=null;}
        nos.push({x,y,n:{t:'s',i}});}}
    // raízes: as misturas deste elemento com ele mesmo e com os outros
    let y=Y+142;U.txt('Misturas',8,y,T.claro);const qt=Object.keys(s.fus).length+'/120';U.txt(qt,W-8-U.larg(qt),y,T.fraco);y+=13;
    for(const o of [el,...[0,1,2,3].filter(q=>q!==el)]){const l=[];if(o===el)for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)l.push([el+a*4,el+b*4]);else for(let a=0;a<4;a++)for(let b=0;b<4;b++)l.push([el+a*4,o+b*4]);const co=o===el?3:4,lg=26,x0=(W-co*lg)/2,ft=l.filter(([a,b])=>s.fus[N.chaveFusao(a,b)]).length;
      if(vis(y,12)){U.ret(8,y+5,W-16,1,[44,32,52]);U.ret(W/2-16,y,32,11,[13,8,20]);U.icone(ICO[el],W/2-13,y,mt?c:[74,60,82]);U.icone(ICO[o],W/2+2,y,s.els.includes(o)?COR8[o]:[74,60,82]);}y+=15;void ft;
      l.forEach(([a,b],n)=>{const k=N.chaveFusao(a,b),X=Math.round(x0+(n%co)*lg+lg/2),Q=y+(n/co|0)*19+8;if(!vis(Q,12))return;const d=s.fus[k],pode=tem(a)&&tem(b),on=sel&&sel.t==='f'&&sel.c===k,ca=COR8[a&3],cb=COR8[b&3];if(d||on)U.painel(X-12,Q-8,24,16,{b:on?[255,250,232]:ca.map((v,i)=>(v+cb[i])/2),f:ca.map((v,i)=>(v+cb[i])*.08+8)});if(d){Z.marca(a,X-10,Q-5,9,ca);Z.marca(b,X+1,Q-5,9,cb);}else{const z=pode?[150,122,168]:[62,48,70];U.ret(X-1,Q-2,2,4,z);U.ret(X-2,Q-1,4,2,z);}nos.push({x:X,y:Q,n:{t:'f',a:N.FUSOES[k].a,b:N.FUSOES[k].b,c:k}});});y+=Math.ceil(l.length/co)*19+6;}
    this.rolaAM=Math.max(0,y+(this.rolaA||0)-(H-fica)+4);if(this.rolaA>this.rolaAM)this.rolaA=this.rolaAM;
    if(sel)this.ficha(sel,H-fica);this.cabecalho(el);}
  // a ficha: como a magia é agora, como fica e o que muda
  ficha(sel,y){const P=this.P,U=this.U,{W,H}=this,s=this.s,Z=this.Z(),t=this.t/30;U.ret(0,y-1,W,H-y+1,[13,8,20]);
    if(sel.t==='f'){const F=N.FUSOES[sel.c],d=s.fus[sel.c],a=COR8[sel.a&3],b=COR8[sel.b&3];U.painel(2,y,W-4,56,{b:d?a.map((v,i)=>(v+b[i])/2):T.borda});const kn=[sel.a,sel.b].map(q=>s.sim[q]);[[sel.a,8,a],[sel.b,27,b]].forEach(([q,x,c],i)=>kn[i]?Z.marca(q,x,y+6,12,c):U.icone('cad',x,y+6,[88,70,96]));U.txt('+',21,y+7,T.fraco);U.txt(d?F.n:'Não descoberta',44,y+7,d?T.ouro:T.fraco);if(d)U.bloco(F.x+'.',8,y+23,W-16,T.claro);else if(kn[0]&&kn[1])U.bloco('Desenhe os dois, um depois do outro.',8,y+23,W-16,T.fraco);return;}
    const i=sel.i,c=COR8[i&3],S=Simbolos.S[i];if(!this.sabeA(i)){U.painel(2,y,W-4,36,{b:T.borda});U.txt(s.sim[i]?S.n:'Ainda não aprendeu',W/2,y+7,T.claro,{meio:1});if(s.sim[i])U.txt('Falta o elemento',W/2,y+19,T.fraco,{meio:1});return;}
    const nv=s.mag[i]||1,V=M_.MAG[i][nv-1],px=M_.MAG[i][nv],cu=G.custoMag(nv),F=window.Formas;U.painel(2,y,W-4,80,{b:c.map(v=>v*.7)});U.txt(S.n,8,y+5,c);for(let q=0;q<5;q++)U.ret(W-39+q*6,y+8,4,3,q<nv?T.ouro:[62,44,64]);P.cam=[0,0];
    const quadro=(x,w,n,on)=>{U.painel(x,y+17,w,34,{b:on?T.ouro:T.borda,f:[13,9,18]});F.previa(P,i,n,x+w/2|0,y+35,t);};
    if(!px){quadro(8,40,nv,1);U.bloco(FORMA[i][nv-1],54,y+22,W-62,T.ouro);U.txt('No máximo',54,y+41,T.fraco);U.txt('',0,0);return;}
    quadro(6,28,nv,0);for(let q=0;q<4;q++)U.ret(35+q,y+31+q,1,7-q*2,T.ouro);quadro(40,28,nv+1,1);muda(i,V,px).forEach((x,q)=>{const g=y+19+q*10;U.txt(x,71,g,T.claro);});
    const pode=s.pts>=cu;U.botao('sobe:'+i,7,y+56,W-14,18,'',{pri:pode,des:!pode});const nm=FORMA[i][nv],lw=U.larg(nm)+18+U.larg(''+cu),x0=Math.round((W-lw)/2),ap=U.aperta==='sobe:'+i?1:0;U.txt(nm,x0,y+60+ap,pode?T.claro:T.fraco);U.icone('alma',x0+U.larg(nm)+4,y+59+ap,pode?T.ouro:T.fraco);U.txt(''+cu,x0+U.larg(nm)+17,y+60+ap,pode?T.ouro:T.fraco);}
  // ---------- corpo e dons ----------
  ini_corpo(){this.rola=0;}
  des_corpo(){const P=this.P,U=this.U,{W,H}=this,s=this.s;P.Hy=H;P.chapado([16,10,22]);U.novo();const topo=44+this.topo;let y=topo-(this.rola||0);for(const h of G.HAB){const r=s.hab[h.id]||0,ch=r>=h.max;U.painel(4,y,W-8,34,{b:r?T.ouro:T.borda});U.txt(h.nome,9,y+5,r?T.claro:[206,186,166]);U.txt(h.txt,9,y+15,T.fraco);for(let i=0;i<h.max;i++)U.ret(9+i*7,y+26,5,2,i<r?T.ouro:[62,44,64]);U.botao('mais:'+h.id,W-27,y+8,19,18,ch?'':'+',{des:ch||!s.pts,pri:!ch&&s.pts>0});y+=37;}
    const d=Object.keys(s.don);if(d.length){U.txt('Dons',9,y+4,[150,210,255]);y+=14;for(const k of d){U.painel(4,y,W-8,32,{b:[110,160,200]});U.txt(G.DONS[k][0],9,y+4,[190,226,255]);U.bloco(G.DONS[k][1],9,y+13,W-20,T.fraco,{lh:8});y+=35;}}
    this.rolaMax=Math.max(0,y+(this.rola||0)-(H-4));this.cabecalho(4);}
  // ---------- mapa ----------
  des_mapa(){window.Cartas.desenha(this);}
  // ---------- santuário: um dom entre três ----------
  ini_santuario(){const s=this.s,l=Object.keys(G.DONS).filter(k=>!s.don[k]);for(let i=l.length;i-->1;){const j=(R()*(i+1))|0;[l[i],l[j]]=[l[j],l[i]];}this.dons_=l.slice(0,3);if(!this.dons_.length){s.pts+=2;this.vai('jogo');this.Jn.V.diz(this.Jn.eu,'+2 pontos',T.ouro);}}
  des_santuario(){const P=this.P,U=this.U,{W,H}=this,t=this.t/30;P.Hy=H;P.chapado([10,16,28]);U.novo();for(let i=0;i<60;i++){const a=i*2.4,r=(i*3.1+t*14)%110;U.ret(W/2+Math.cos(a+t*.1)*r,H*.16+Math.sin(a+t*.1)*r*.7,1,1,[110,190,230],.7*(1-r/110));}U.txt('A fonte oferece um dom',W/2,H*.12|0,[190,232,255],{meio:1});const y0=H*.24|0;this.dons_.forEach((k,i)=>{const y=y0+i*50,[n,x]=G.DONS[k],ap=U.aperta==='dom:'+k;U.painel(6,y+(ap?1:0),W-12,44,{b:[120,190,230],f:ap?[34,54,76]:[20,32,48]});U.txt(n,W/2,y+7,[210,240,255],{meio:1});U.quebra(x+'.',W-26).forEach((l,j)=>U.txt(l,W/2,y+19+j*9,T.claro,{meio:1}));U.toca('dom:'+k,6,y,W-12,44);});}
  // ---------- pausa e ajustes ----------
  des_pausa(){const P=this.P,U=this.U,{W,H}=this,s=this.s,jogo=this.d.de!=='titulo',y0=this.topo+4;P.Hy=H;P.chapado([16,10,22]);U.novo();this.volta_(y0);U.txt('Ajustes',W/2,y0+2,T.claro,{meio:1});let y=y0+30;for(const [k,n] of [['som','Som'],['vibra','Vibração'],['canhoto','Canhoto']]){const on=!!s.cfg[k],ap=U.aperta==='cfg:'+k;U.painel(6,y,W-12,22,{b:T.borda,f:ap?[52,34,46]:T.fundo2});U.txt(n,13,y+7,T.claro);U.ret(W-35,y+7,20,9,T.esc);U.ret(W-34,y+8,18,7,on?[120,84,40]:[44,32,52]);U.ret(on?W-23:W-34,y+7,8,9,T.esc);U.ret(on?W-22:W-33,y+8,6,7,on?T.ouro:[120,100,126]);U.toca('cfg:'+k,6,y,W-12,22);y+=26;}if(jogo)U.botao('titulo',6,y+8,W-12,18,'Sair para o início');}
  // ---------- volta principal ----------
  // a trilha acompanha o lugar, a luta e a cena
  trilha(){const m=this.som?.mus;if(!m)return;const J=this.Jn,t=this.tela;if(t==='titulo'||t==='partidas')return m.pede('titulo',0);if(t==='queda')return m.pede(this.s.vidas>0?'sonho':'saudade',0);if(t==='historia'){const q=this.H_?.qual,c=this.H_?.cenas[this.H_.i];return m.pede(c?.mus||{anos:'saudade',luz:'fim',fim58:'fim',ficar:'amor',sombra:'trono'}[q]||'sonho',0);}if(!J||!J.def)return;if(t!=='jogo')return;
    if(J.trilha_)return m.pede(J.trilha_,0);const n=J.nome,te=J.M.tema,ch=J.chefe&&J.chefe.m;if(ch&&ch.hp>0)return m.pede(ch.tipo==='gigante'?'gigante':'chefe',1);const lu=J.lutando||J.L.m.some(q=>q.time===1&&q.hp>0&&!q.fora&&q.viu&&!q.calmo&&(q.x-J.eu.x)**2+(q.y-J.eu.y)**2<16000);
    const k=n[0]==='p'||n==='e7_feira'?'feira':n==='e7_moinho'||n==='e8_lia'?'fim':n==='e7_beco'?'saudade':n==='f5_portas'?'saudade':n==='v4_telhado'?'amor':n==='v4_vila'?(J.M.clima&&J.M.clima[3][2]===22?'amor':'vila'):n==='arena'?'ceu':['celas','cisterna','forja','biblioteca','trono','bosque','campos','neve','cinzas','ceu'][te]||'celas';m.pede(k,lu?1:0);}
  passo(){this.t++;this.tt++;if(this.t%8===0)this.trilha();this.som?.passo();this['passa_'+this.tela]?.();}
  desenha(){this['des_'+this.tela]();if(this.tt<8&&this.tela!=='jogo')this.P.apaga(1-this.tt/8);this.P.mostra();}
  volta(){const t=this.tela;if(t==='historia'){this.H_.pula();return true;}if(t==='jogo'){const c=this.Jn.conv;if(c){if(!c.o.ops)c.toque();return true;}if(this.Jn.fogao){this.Jn.fogao=0;return true;}this.vai('pausa',{de:'jogo'});return true;}if(t==='santuario')return true;if(t==='queda'){this.qc?.toque();return true;}if(['pausa','arvore','corpo','mapa','partidas','perfil'].includes(t)){this.clica('volta');return true;}return false;}
}
window.App=App;window.Arvore={FORMA,muda};
})();
