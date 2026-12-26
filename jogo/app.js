// APLICATIVO — título, história, aventura, fogueira, árvore de magias, mapa, santuário, mascate e ajustes.
(function(){
'use strict';
const N=window.Nucleo,G=window.Progresso,M_=window.Magias,X_=window.Textos,{T,COR8}=window.Tema,R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ICO=['fogo','agua','ar','terra'],SALVO='uw_jogo3',NEL=['Fogo','Água','Ar','Terra'];
// ---------- a árvore: quatro núcleos de elemento e, entre cada dois, as misturas ----------
const POLO=[[0,-215],[-195,150],[0,0],[195,150]],NOS=[],POR={},GRADE=[[0,1,-140,-55],[0,2,0,-107],[0,3,140,-55],[1,2,-100,78],[1,3,0,187],[2,3,100,78]];
for(let e=0;e<4;e++){const [x,y]=POLO[e];for(const [i,a,b] of [[e,0,-24],[e+4,-24,3],[e+8,24,3],[e+12,0,30]])NOS.push({t:'s',i,x:x+a,y:y+b,k:'s'+i});}
const par=(a,b,x,y)=>{const f=N.FUSOES[N.chaveFusao(a,b)];NOS.push({t:'f',a:f.a,b:f.b,c:N.chaveFusao(a,b),x,y,k:'f'+N.chaveFusao(a,b)});};
for(let e=0;e<4;e++){const [x,y]=POLO[e];[[0,4,-34,-33],[0,8,34,-33],[4,8,-50,3],[0,12,50,3],[4,12,-34,38],[8,12,34,38]].forEach(([a,b,X,Y])=>par(e+a,e+b,x+X,y+Y));}
for(const [a,b,x,y] of GRADE)for(let i=0;i<4;i++)for(let j=0;j<4;j++)par(a+i*4,b+j*4,x+(j-1.5)*20,y+(i-1.5)*20);
for(const n of NOS)POR[n.k]=n;
class App{
  constructor(cv){this.cv=cv;this.DECK=66;const vw=cv.parentElement.clientWidth,vh=cv.parentElement.clientHeight,W=120,H=Math.max(200,Math.min(276,Math.round(W*vh/Math.min(vw,vh*.60))));this.W=W;this.H=H;cv.style.aspectRatio=W+'/'+H;
    this.P=new Palco(cv,W,H);this.U=new UI(this.P);this.C=new Controle();this.t=0;this.teclas={};this.topo=0;this.som=window.Som?new Som():null;this.s=G.novo();
    try{const g=JSON.parse(localStorage[SALVO]||'null');if(g&&g.v===3){if(!g.f16){const f={};for(const k in g.fus||{})f[(k/12|0)*16+k%12]=1;g.fus=f;g.f16=1;if(g.f&&g.f.c_f1_fogo)for(let i=12;i<16;i++){g.sim[i]=1;g.mag[i]=1;}}this.s={...G.novo(),...g,cfg:{...G.novo().cfg,...g.cfg}};}else{const v=JSON.parse(localStorage.uw_jogo2||localStorage.uw_jogo||'null');if(v&&v.cfg)this.s.cfg={...this.s.cfg,...v.cfg};}}catch{}
    this.som?.volume(this.s.cfg.som);this.entrada();this.vai('titulo');}
  salva(){try{localStorage[SALVO]=JSON.stringify(this.s);}catch{}}
  // depois do fim, continuar volta para a porta do trono com tudo o que já se aprendeu
  marcaTrono(){try{localStorage.uw_trono=JSON.stringify({...this.s,sala:'f5_elias'});}catch{}}
  antesDoFim(){let g=null;try{g=JSON.parse(localStorage.uw_trono||'null');}catch{}const s=this.s;if(!g)return;this.s={...G.novo(),...g,cfg:s.cfg,fus:{...g.fus,...s.fus},fins:{...(s.fins||{}),[s.fim]:1},fim:null,hist:1};this.salva();this.Jn=null;}
  vibra(ms){if(!this.s.cfg.vibra)return;if(window.Ponte)window.Ponte.vibra(ms);else navigator.vibrate?.(ms);}
  vai(tela,d={}){this.som?.cena(tela);this.tela=tela;this.tt=0;this.d=d;this.U.novo();this.U.aperta=null;this.arr=null;this.C.zera();this['ini_'+tela]?.(d);}
  // ---------- toque, mouse e teclado ----------
  entrada(){const cv=this.cv,pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*this.W,(e.clientY-r.top)/r.height*this.H];};
    // sem isto o Android trata o dedo parado como toque longo e corta o comando
    for(const n of ['touchstart','touchmove','touchend'])cv.addEventListener(n,e=>e.preventDefault(),{passive:false});
    cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch{}const [x,y]=pos(e);this.som?.liga();this.baixa(e.pointerId,x,y,e);});
    cv.addEventListener('pointermove',e=>{const [x,y]=pos(e);this.mouse=e.pointerType==='mouse'?[x,y]:null;this.C.move(e.pointerId,x,y);const pn=this.pin;if(pn&&pn.p[e.pointerId]){pn.p[e.pointerId]=[x,y];const [A,B]=[pn.p[pn.a],pn.p[pn.b]],d=Math.hypot(A[0]-B[0],A[1]-B[1]);if(d<pn.d0*.75){this.longe=1;this.sel=null;pn.d0=d;}else if(d>pn.d0*1.3){this.longe=0;pn.d0=d;}return;}const a=this.arr;if(a&&a.id===e.pointerId){if(a.arv){if(this.longe){a.andou=a.andou||Math.hypot(x-a.x,y-a.y)>4;return;}this.av[0]=cl(a.vx-(x-a.x),-225,225);this.av[1]=cl(a.vy-(y-a.y),-245,220);if(Math.hypot(x-a.x,y-a.y)>4)this.U.aperta=null;a.andou=a.andou||Math.hypot(x-a.x,y-a.y)>4;}else{const dy=a.y-y;this.rola=cl(a.r+dy,0,this.rolaMax||0);if(Math.abs(dy)>4)this.U.aperta=null;}}});
    const fim=e=>{const [x,y]=pos(e);this.solta(e.pointerId,x,y);};cv.addEventListener('pointerup',fim);cv.addEventListener('pointercancel',e=>{delete this.C.d[e.pointerId];this.U.aperta=null;this.arr=null;});cv.addEventListener('contextmenu',e=>e.preventDefault());
    addEventListener('blur',()=>{this.teclas={};this.C.zera();});
    addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(e.repeat)return;this.som?.liga();this.teclas[k]=1;const ok=k===' '||k==='enter'||k==='e';if(this.tela==='historia'){if(ok)this.H_.toque();return;}if(this.tela!=='jogo'){if(k==='escape')this.volta();return;}const J=this.Jn;if(J.conv){if(ok&&!J.conv.o.ops)J.conv.toque();return;}if(ok&&J.perto){this.teclas[k]=0;J.usa();return;}if(k==='shift'||k==='c')this.C.esq=1;if(k==='f')J.come();if(k==='m'&&!J.def.semmapa)this.vai('mapa');if(k==='escape')this.vai('pausa');});addEventListener('keyup',e=>{this.teclas[e.key.toLowerCase()]=0;});}
  baixa(id,x,y,e){const U=this.U;let z=U.acha(x,y);if(this.tela==='historia'){if(z){U.aperta=z;return;}this.H_.toque();return;}
    if(z){U.aperta=z;this.vibra(6);if(this.tela!=='corpo'&&this.tela!=='arvore')return;}
    if(this.tela==='arvore'){if(this.arr&&this.arr.arv&&this.arr.id!==id){this.pin={a:this.arr.id,b:id,p:{[this.arr.id]:[this.arr.x,this.arr.y],[id]:[x,y]},d0:Math.hypot(x-this.arr.x,y-this.arr.y)};this.arr.andou=1;return;}if(y>26+this.topo&&y<this.H-(this.sel?84:26))this.arr={id,arv:1,x,y,vx:this.av[0],vy:this.av[1]};return;}if(this.tela==='corpo'){this.arr={id,y,r:this.rola||0};return;}
    if(this.tela!=='jogo')return;const J=this.Jn;if(J.conv){J.conv.toque();return;}if(J.tr)return;const p=this.M.pao;if(e.pointerType!=='mouse'&&this.s.pao&&(x-p.x)**2+(y-p.y)**2<110||e.pointerType==='mouse'&&this.s.pao&&(x-p.x)**2+(y-p.y)**2<80){J.come();return;}
    this.C.baixa(id,x,y,this.M,e.pointerType==='mouse');}
  solta(id,x,y){this.C.solta(id);if(this.pin&&this.pin.p[id]){this.pin=null;this.arr=null;return;}const r=this.arr;if(r&&r.id===id)this.arr=null;const a=this.U.aperta;this.U.aperta=null;if(a&&this.U.acha(x,y)===a){this.som?.toca('clique');this.clica(a);}else if(r&&r.arv&&!r.andou){const z=this.longe?.235:1,wx=(x-this.W/2)/z+this.av[0]*(this.longe?0:1),wy=(y-this.meioArv())/z+(this.longe?-25:this.av[1]);if(this.longe){this.longe=0;this.av=[cl(wx,-225,225),cl(wy,-245,220)];this.sel=null;this.som?.toca('clique');return;}let b=170,s=null;for(const n of NOS){const d=(n.x-wx)**2+(n.y-wy)**2;if(d<b){b=d;s=n;}}this.sel=s;if(s)this.som?.toca('clique');}}
  clica(id){const [a,b]=String(id).split(':'),s=this.s;
    if(a==='continua'){if(s.fim)this.antesDoFim();this.vai('jogo');}
    if(a==='nova'){if(s.hist&&!this.certeza){this.certeza=1;return;}this.certeza=0;this.s={...G.novo(),cfg:s.cfg};this.salva();this.assiste('abertura',()=>{this.s.hist=1;this.salva();this.Jn=null;this.vai('jogo');});}
    if(a==='pula')this.H_.pula();if(a==='op'){const c=this.Jn?.conv;if(c)c.resp=+b;}
    if(a==='pausa'||a==='ajustes')this.vai('pausa',{de:this.tela});if(a==='arvore'||a==='corpo')this.vai(a,{de:['arvore','corpo'].includes(this.tela)?this.d.de:this.tela});if(a==='mapa')this.vai('mapa',{de:this.tela});if(a==='mapa_')this.mapa_=+b;
    if(a==='volta'){const d=this.d.de;this.vai(['fogueira','pausa','titulo'].includes(d)?d:'jogo',{de:d==='pausa'?'jogo':undefined});}
    if(a==='segue')this.vai('jogo');if(a==='titulo')this.vai('titulo');
    if(a==='mais'){if(G.gasta(s,b))this.ganhou();}
    if(a==='longe'){this.longe=!this.longe;this.sel=null;}
    if(a==='sobe'){if(G.sobeMag(s,+b)){this.ganhou();this.brilho={k:'s'+b,t:26};}}
    if(a==='dom'){s.don[b]=1;this.ganhou();this.dons_=null;this.vai('jogo');}
    if(a==='compra')this.compra(+b);
    if(a==='cfg'){s.cfg[b]=s.cfg[b]?0:1;this.salva();this.som?.volume(s.cfg.som);}}
  ganhou(){const s=this.s,J=this.Jn;this.vibra(14);this.som?.toca('ponto');if(J?.eu){const m=J.eu,f=m.hp/m.max;m.T=G.talentos(s);m.t=m.T[m.el];m.max=100+m.t.vida;m.hp=m.max*f;m.mfol=100+m.t.fol;m.mag=s.mag;m.don=s.don;}this.salva();}
  // ---------- título ----------
  ini_titulo(){this.certeza=0;this.P.alt=0;this.fT=new N.Fluido(62,140);this.fT.it=8;this.P.clima([.62,.52,.52],[.27,.24,.35],[-.4,.62,.62]);this.P.vazio=[9,6,15];this.P.estrelas=true;this.P.pulso=1;this.P.part=[];const q=window.Plantas.f1_portao;Montagem.compoe('f1_portao',q.l,q.t);}
  passa_titulo(){const TT=Arte.a.t,f=this.fT,q=(m,x,y,n)=>{for(let i=0;i<n;i++){const a=(R()*m.w)|0,b=(R()*m.h)|0;if(m.m[b*m.w+a])f.sopra((x+a)/2,(y+b)/2,1.5,(R()-.5)*.5,-.6-R()*.6,N.FOGO,.18,.35);}};q(TT.ultimate_p,24,this.H*.18|0,20);q(TT.wizard_p,31,(this.H*.18|0)+20,16);f.passo();}
  des_titulo(){const P=this.P,U=this.U,{W,H}=this,y=H*.18|0,s=this.s;P.Hy=H;P.alt=0;P.fundo('f1_portao',76,-((H-182)>>1));P.escuro=()=>.7;const c=P.cam;for(let i=0;i<P.D.length;i++)P.D[i]-=c[1];P.cam=[0,0];P.luz(60,y+20,1.2,.6,.2,3);P.ilumina(this.fT,.5);P.pinta(this.fT,.5);P.escuro=null;P.titulo('ultimate_p',24,y);P.titulo('wizard_p',31,y+20);
    U.novo();let b=H*.60|0;if(s.hist){U.botao('continua',20,b,80,19,'Continuar',{pri:1});b+=25;}U.botao('nova',20,b,80,s.hist?16:19,this.certeza?'Apagar e recomeçar?':s.hist?'Nova história':'Começar',{pri:!s.hist,c:this.certeza?T.mal:undefined});b+=s.hist?22:25;U.botao('ajustes',20,b,80,16,'Ajustes');}
  // ---------- história ----------
  assiste(qual,fim){this.vai('historia');this.H_=new Historia(this.P,this.U,this,qual);const J=this.Jn;this.H_.fim=()=>{fim?.();if(this.tela==='historia'){this.vai('jogo');if(J&&J.M)J.V.sala(J.M);}};}
  passa_historia(){this.H_.passo();}
  des_historia(){this.U.novo();this.P.Hy=this.H;this.H_.desenha();if(this.tela==='historia')this.U.botao('pula',this.W-20,4+this.topo,16,14,'',{f:T.fundo,ic:'pula',icc:T.fraco});}
  // ---------- aventura ----------
  ini_jogo(){this.M=this.C.medidas(this.W,this.H,this.DECK,this.s.cfg.canhoto);if(!this.Jn||this.Jn.dono!==this.s){this.Jn=new Jornada(this);this.Jn.dono=this.s;this.Jn.entra(this.s.sala,null,{fogo:this.s.sala===this.s.fog&&this.s.hp==null});}else this.Jn.V.fx.limpa();this.som?.cena(this.Jn.lutando?'luta':'jogo');}
  passa_jogo(){this.Jn.passo();}
  des_jogo(){this.Jn.desenha();}
  // painel dos polegares; o meio da pedra muda conforme o que está por perto
  deck(m,J){const U=this.U,{W,H,DECK}=this,y=H-DECK,C=this.C,M=this.M,s=this.s,can=s.cfg.canhoto;U.ret(0,y,W,DECK,[20,13,26]);U.ret(0,y,W,1,T.esc);U.ret(0,y+1,W,1,[58,40,60]);
    const disco=(b,ap,c,a)=>{for(let j=-b.r;j<=b.r;j++)for(let i=-b.r;i<=b.r;i++){const d=Math.max(Math.abs(i),Math.abs(j),(Math.abs(i)+Math.abs(j))*.70);if(d>b.r)continue;const bor=d>b.r-1.6;U.ret(b.x+i,b.y+j+(ap?1:0),1,1,d>b.r-.8?T.esc:bor?c.map(v=>v*(j<0?1:.55)):ap?[72,48,56]:i+j<-b.r*.5?[52,36,60]:[40,27,47],a??1);}};
    const p=C.pad;disco({x:M.pad.x,y:M.pad.y,r:19},0,[92,68,96],.9);let kx=0,ky=0;if(p){kx=p.x-p.x0;ky=p.y-p.y0;const l=Math.hypot(kx,ky);if(l>12){kx*=12/l;ky*=12/l;}}disco({x:M.pad.x+kx,y:M.pad.y+ky,r:9},!!p,p?T.claro:[150,122,128]);
    // pedra das runas: os símbolos que você já sabe ficam gravados nela
    const q=M.pedra,Z=J.risco,tr=C.tr,vivo=tr&&tr.vivo!=null?tr.vivo:m.mao?m.mao.s:-1,sem=J.def.semmagia||!s.els.length;U.ret(q.x+1,q.y,q.w-2,q.h,[34,26,44]);U.ret(q.x,q.y+1,q.w,q.h-2,[34,26,44]);U.ret(q.x+2,q.y,q.w-4,1,[62,48,74]);U.ret(q.x+1,q.y+q.h-1,q.w-2,1,[12,8,18]);for(const [x,y,w] of [[8,46,7],[14,47,5],[41,3,9],[49,4,4],[3,24,3],[58,30,4]])U.ret(q.x+x,q.y+y,w,1,[22,15,30]);
    if(!sem)for(let i=0;i<16;i++){if(!J.sabe(i))continue;const el=i&3,lin=i===15?2:i===11?3:i>>2,x=q.x+4+el*15,y=q.y+3+lin*14,on=i===vivo||m.mao&&m.mao.s2===i,ap=tr&&!tr.modo&&tr.len>4?.16:.42;Z.marca(i,x,y,10,on?COR8[el]:COR8[el].map((v,k)=>v*ap+[34,26,44][k]*(.87-ap)),{sulco:on?null:[14,9,20],fundo:on?COR8[el].map(v=>v*.35):null});}
    if(J.perto){const t=J.perto.t;disco(M.uso,!!tr,T.ouro);U.icone({fala:'balao',fogo:'fogo',le:'livro',olha:'olho',usa:'olho'}[t],M.uso.x-11,M.uso.y-11,t==='fogo'?COR8[0]:T.claro,{e:2});}
    if(sem)return;
    if(s.pao>0){const b=M.pao,bom=m.hp<m.max-1;disco(b,J.comendo>0,bom?[220,170,96]:[96,74,70]);U.icone('pao',b.x-5,b.y-6,bom?[236,180,100]:[140,108,84]);U.txt(''+s.pao,b.x+4,b.y+2,T.claro,{liso:0});}
    const ce=N.CORPO[m.el].ec,pr=m.erec<=0&&m.fol>=ce&&m.gelo<=0;disco(M.esq,m.esq>0,m.gelo>0?[170,220,255]:pr?[200,170,140]:[84,62,84]);U.icone('esquiva',M.esq.x-5,M.esq.y-5,pr||m.gelo>0?T.claro:[96,76,96]);if(m.erec>0){const n=Math.round(16*(m.erec/28));U.ret(M.esq.x-8,M.esq.y+8-n,16,1,T.ouro);}
    if(J.dica&&!J.licao&&!J.perto){const h=m.mao,seg=J.dica==='segura',cx=q.x+q.w/2,cy=q.y+q.h/2-2,t=!h?'Desenhe':seg?'Segure e arraste':'Deslize',w=U.larg(t)+12,x=cl(cx-w/2,3,W-w-3);U.painel(x,y-16,w,14,{b:h?COR8[h.el]:T.alma});U.txt(t,x+6,y-12,[236,222,250]);if(!tr){const u=J.V.t%1.5/1.5;if(!h){const k=s.els[0];Z.guia(k,cx,cy-4,34,J.V.t);}else if(seg){for(let i=0;i<24;i++){const a=i/24*6.283;Z.pt(cx+Math.cos(a)*(6+u*3),cy+Math.sin(a)*(6+u*3),COR8[h.el],1-u*.6);}Z.ponta(cx+Math.sin(J.V.t*2.4)*18*Math.min(1,u*3),cy,h.el);}else{const z=cl(u*2.2);if(u<.75){Z.linha([[cx-4,cy+18],[cx-4+z*12,cy+18-z*40]],h.el,{k:.6,solta:1});Z.ponta(cx-4+z*12,cy+18-z*40,h.el);}}}}}
  // ---------- fogueira ----------
  des_fogueira(){const U=this.U,{W,H}=this,s=this.s;this.Jn.V.t+=1/30;const D=this.DECK;this.DECK=0;this.Jn.V.desenha(this.Jn.L,{alt:52,eu:this.Jn.eu,gente:this.Jn.gente,pecas:this.Jn.pecas,selos:{}});this.DECK=D;U.novo();const y=H-50,mx=G.precisa(s.nivel);U.painel(2,y,W-4,48);U.txt('Nível '+s.nivel,8,y+6,T.ouro);const q=s.ped+'/'+mx;U.txt(q,W-8-U.larg(q),y+6,T.fraco);U.barra(8,y+16,W-16,s.ped/mx,T.alma,{h:6});U.botao('arvore',7,y+26,60,17,'Poderes'+(s.pts?' +'+s.pts:''),{pri:s.pts>0});U.botao('segue',71,y+26,42,17,'Seguir');}
  passa_fogueira(){const J=this.Jn;J.L.t++;J.L.f.passo();}
  // ---------- árvore de magias: arrasta com o dedo ----------
  Z(){return this.Jn?.risco||(this.Z_=this.Z_||new Traco(this.U));}
  meioArv(){return(this.H-(this.sel?84:26)+26+this.topo)/2;}
  ini_arvore(){if(this.avs!==this.s){this.av=null;this.avs=this.s;this.longe=0;}if(!this.av){const e=this.s.els[0]??0;this.av=[POLO[e][0],POLO[e][1]];this.sel=null;}if(this.s.els.length&&!this.sel&&this.s.pts)this.sel=POR['s'+this.s.els[0]];}
  barraAbas(on){const U=this.U,s=this.s,y=5+this.topo;U.ret(0,0,this.W,24+this.topo,[16,10,22]);U.botao('arvore',4,y,42,15,'Magias',{pri:on==='arvore'});U.botao('corpo',48,y,36,15,'Corpo',{pri:on==='corpo'});const pt='+'+s.pts;U.icone('alma',W_-31,y+2,s.pts?T.ouro:T.fraco);U.txt(pt,W_-19,y+4,s.pts?T.bom:T.fraco);}
  des_arvore(){const P=this.P,U=this.U,{W,H}=this,s=this.s,Z=this.Z(),t=this.t/30;P.Hy=H;P.chapado([13,8,20]);U.novo();const ox=W/2-this.av[0],oy=this.meioArv()-this.av[1],sel=this.sel,tem=i=>s.sim[i]&&s.els.includes(i&3);
    // céu de fundo com pontos, para dar para sentir o arrasto
    for(let i=0;i<70;i++){const x=((i*73.7-this.av[0]*.5)%W+W)%W,y=((i*41.3-this.av[1]*.5)%H+H)%H;U.ret(x,y,1,1,i%5?[44,32,62]:[92,72,120]);}
    if(this.longe){const z=.235,cx=W/2,cy=this.meioArv();for(const [a,b,x,y] of GRADE)for(const e of [a,b])for(let i=0;i<=40;i++)U.ret(cx+(POLO[e][0]+(x-POLO[e][0])*i/40)*z,cy+(POLO[e][1]+(y-POLO[e][1])*i/40+25)*z,1,1,COR8[e],.22);
      for(const n of NOS){const x=Math.round(cx+n.x*z),y=Math.round(cy+(n.y+25)*z);if(n.t==='s'){const c=COR8[n.i&3],k=tem(n.i);U.ret(x-2,y-2,5,5,k?c:[62,46,72]);U.ret(x-1,y-1,3,3,k?c.map(v=>v*.35):[26,18,34]);if(k)U.ret(x,y,1,1,c);}else{const d=s.fus[n.c],a=COR8[n.a&3],b=COR8[n.b&3];if(d){U.ret(x-1,y-1,2,3,a);U.ret(x+1,y-1,2,3,b);}else U.ret(x,y,2,2,tem(n.a)&&tem(n.b)?[120,98,140]:[54,42,64]);}}
      for(let e=0;e<4;e++)U.txt(NEL[e],cx+POLO[e][0]*z,cy+(POLO[e][1]-34)*z-6,s.els.includes(e)?COR8[e]:[86,70,92],{meio:1});U.ret(0,H-25,W,25,[16,10,22]);U.txt(Object.keys(s.fus).length+'/120 misturas',6,H-16,T.fraco);this.barraAbas('arvore');U.botao('longe',W-56,H-22,15,14,'',{pri:1});for(const [i,j] of [[0,-2],[0,-1],[0,0],[0,1],[0,2],[-2,0],[-1,0],[1,0],[2,0]])U.ret(W-49+i,H-16+j,1,1,T.claro);U.botao('volta',W-38,H-22,34,14,'Voltar',{pri:1});return;}
    const lin=(x0,y0,x1,y1,c,a,pt)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0));for(let i=0;i<=n;i++){if(pt&&(i+(t*12|0))%4>1)continue;const x=ox+x0+(x1-x0)*i/n,y=oy+y0+(y1-y0)*i/n;if(x<0||y<0||x>=W||y>=H)continue;U.ret(x,y,1,1,c,a);}};
    for(const [a,b,x,y] of GRADE){lin(POLO[a][0],POLO[a][1],x,y,COR8[a],.20);lin(POLO[b][0],POLO[b][1],x,y,COR8[b],.20);}
    if(sel){const l=sel.t==='f'?[POR['s'+sel.a],POR['s'+sel.b]]:NOS.filter(n=>n.t==='f'&&(n.a===sel.i||n.b===sel.i)&&s.fus[n.c]);for(const n of l)lin(sel.x,sel.y,n.x,n.y,COR8[(n.t==='s'?n.i:sel.i)&3],.85,1);}
    for(const n of NOS){const x=Math.round(ox+n.x),y=Math.round(oy+n.y);if(x<-16||y<-16||x>W+16||y>H+16)continue;const on=sel===n;if(n.t==='s'){const el=n.i&3,k=tem(n.i),c=COR8[el],sabe=s.sim[n.i],nv=s.mag[n.i]||1;U.painel(x-11,y-11,22,22,{b:on?[255,255,240]:k?c:T.borda,f:k?c.map(v=>v*.20+10):[24,16,30]});if(k||sabe)Z.marca(n.i,x-7,y-8,14,k?c:c.map(v=>v*.4));else U.txt('?',x,y-4,[84,66,90],{meio:1});if(k)for(let i=0;i<5;i++)U.ret(x-9+i*4,y+7,3,2,i<nv?T.ouro:[62,44,64]);if(this.brilho&&this.brilho.k===n.k){const q=this.brilho.t/26;for(let i=0;i<30;i++){const a=i/30*6.283,r=12+(1-q)*20;U.ret(x+Math.cos(a)*r,y+Math.sin(a)*r,1,1,c,q);}if(--this.brilho.t<=0)this.brilho=null;}}
      else{const d=s.fus[n.c],pode=tem(n.a)&&tem(n.b),a=COR8[n.a&3],b=COR8[n.b&3];U.painel(x-9,y-9,18,18,{b:on?[255,255,240]:d?a.map((v,i)=>(v+b[i])/2):pode?[96,78,112]:[48,36,56],f:d?a.map((v,i)=>(v+b[i])*.10+8):[20,13,26]});if(d){Z.marca(n.a,x-7,y-7,8,a);Z.marca(n.b,x-1,y-1,8,b);}else U.txt('?',x+.5,y-4,pode?[168,140,190]:[70,54,78],{meio:1});}}
    for(let e=0;e<4;e++){const x=ox+POLO[e][0],y=oy+POLO[e][1];U.txt(NEL[e],x,y-44,s.els.includes(e)?COR8[e]:[86,70,92],{meio:1});}
    // ficha do que está escolhido
    if(sel){const y=H-82;U.painel(2,y,W-4,80,{b:T.borda});if(sel.t==='s'){const i=sel.i,el=i&3,S=Simbolos.S[i],k=tem(i),sabe=s.sim[i],nv=s.mag[i]||1,V=M_.MAG[i][nv-1],px=M_.MAG[i][nv],cu=G.custoMag(nv);if(sabe)Z.marca(i,8,y+7,15,k?COR8[el]:[90,74,96]);else U.txt('?',15,y+11,[110,88,118],{meio:1});U.txt(sabe?S.n:'Ainda não aprendeu',28,y+7,k?COR8[el]:T.fraco);if(k)for(let q=0;q<5;q++)U.ret(28+q*7,y+18,5,3,q<nv?T.ouro:[62,44,64]);if(k){const F=window.Formas;P.cam=[0,0];F.previa(P,i,nv,W-21,y+15,t);if(px)F.previa(P,i,nv+1,W-21,y+43,t);U.bloco(V.x+'.',8,y+24,W-48,T.claro);if(px){U.txt('Próximo:',8,y+43,T.fraco);U.bloco(px.x+'.',8,y+52,W-48,[200,184,214]);U.botao('sobe:'+i,W-31,y+60,24,15,'+'+cu,{pri:s.pts>=cu,des:s.pts<cu});}else U.txt('No máximo',8,y+58,T.ouro);}else if(sabe)U.bloco('Falta o elemento.',8,y+28,W-16,T.fraco);}
      else{const F=N.FUSOES[sel.c],d=s.fus[sel.c],a=COR8[sel.a&3],b=COR8[sel.b&3];for(const [k,x,c] of [[sel.a,8,a],[sel.b,32,b]])if(s.sim[k])Z.marca(k,x,y+7,13,c);else U.txt('?',x+6,y+10,[110,88,118],{meio:1});U.txt('+',25,y+10,T.fraco);U.txt(d?F.n:'?',52,y+10,d?T.ouro:T.fraco);if(d)U.bloco(F.x+'.',8,y+28,W-16,T.claro);else U.bloco(tem(sel.a)&&tem(sel.b)?'Você já tem os dois. Desenhe um por cima do outro.':'Ainda falta aprender um destes.',8,y+28,W-16,T.fraco);U.txt((s.sim[sel.a]?Simbolos.S[sel.a].n:'?')+' + '+(s.sim[sel.b]?Simbolos.S[sel.b].n:'?'),8,y+66,T.fraco);}}
    if(!sel){const n=Object.keys(s.fus).length;U.ret(0,H-25,W,25,[16,10,22]);U.txt(n+'/120 misturas',6,H-16,T.fraco);}
    const yl=sel?H-97:H-22;U.botao('longe',W-56,yl,15,14,'',{ic:null});for(const [i,j] of this.longe?[[0,-2],[0,-1],[0,0],[0,1],[0,2],[-2,0],[-1,0],[1,0],[2,0]]:[[-2,0],[-1,0],[0,0],[1,0],[2,0]])U.ret(W-49+i,yl+6+j,1,1,T.claro);
    this.barraAbas('arvore');U.botao('volta',W-38,this.sel?H-97:H-22,34,14,'Voltar',{pri:!this.sel});}
  // ---------- corpo e dons ----------
  ini_corpo(){this.rola=0;}
  des_corpo(){const P=this.P,U=this.U,{W,H}=this,s=this.s;P.Hy=H;P.chapado([16,10,22]);U.novo();const topo=28+this.topo;let y=topo-(this.rola||0);for(const h of G.HAB){const r=s.hab[h.id]||0,ch=r>=h.max;U.painel(4,y,W-8,34,{b:r?T.ouro:T.borda});U.txt(h.nome,9,y+5,r?T.claro:[206,186,166]);U.txt(h.txt,9,y+15,T.fraco);for(let i=0;i<h.max;i++)U.ret(9+i*7,y+26,5,2,i<r?T.ouro:[62,44,64]);U.botao('mais:'+h.id,W-27,y+8,19,18,ch?'':'+',{des:ch||!s.pts,pri:!ch&&s.pts>0});y+=37;}
    const d=Object.keys(s.don);if(d.length){U.txt('Dons',9,y+4,[150,210,255]);y+=14;for(const k of d){U.painel(4,y,W-8,32,{b:[110,160,200]});U.txt(G.DONS[k][0],9,y+4,[190,226,255]);U.bloco(G.DONS[k][1],9,y+13,W-20,T.fraco,{lh:8});y+=35;}}
    this.rolaMax=Math.max(0,y+(this.rola||0)-(H-28));this.barraAbas('corpo');U.ret(0,H-25,W,25,[16,10,22]);U.botao('volta',30,H-22,60,17,'Voltar',{pri:1});}
  // ---------- mapa ----------
  des_mapa(){window.Cartas.desenha(this);}
  // ---------- santuário: um dom entre três ----------
  ini_santuario(){const s=this.s,l=Object.keys(G.DONS).filter(k=>!s.don[k]);for(let i=l.length;i-->1;){const j=(R()*(i+1))|0;[l[i],l[j]]=[l[j],l[i]];}this.dons_=l.slice(0,3);if(!this.dons_.length){s.pts+=2;this.vai('jogo');this.Jn.V.diz(this.Jn.eu,'+2 pontos',T.ouro);}}
  des_santuario(){const P=this.P,U=this.U,{W,H}=this,t=this.t/30;P.Hy=H;P.chapado([10,16,28]);U.novo();for(let i=0;i<60;i++){const a=i*2.4,r=(i*3.1+t*14)%110;U.ret(W/2+Math.cos(a+t*.1)*r,H*.16+Math.sin(a+t*.1)*r*.7,1,1,[110,190,230],.7*(1-r/110));}U.txt('A fonte oferece um dom',W/2,H*.12|0,[190,232,255],{meio:1});const y0=H*.24|0;this.dons_.forEach((k,i)=>{const y=y0+i*50,[n,x]=G.DONS[k],ap=U.aperta==='dom:'+k;U.painel(6,y+(ap?1:0),W-12,44,{b:[120,190,230],f:ap?[34,54,76]:[20,32,48]});U.txt(n,W/2,y+7,[210,240,255],{meio:1});U.quebra(x+'.',W-26).forEach((l,j)=>U.txt(l,W/2,y+19+j*9,T.claro,{meio:1}));U.toca('dom:'+k,6,y,W-12,44);});}
  // ---------- mascate: alma por mercadoria ----------
  ini_mascate(){const J=this.Jn,s=this.s;J.loja=J.loja||{};const k=J.uid;if(!J.loja[k]){const i=Object.keys(J.loja).length;J.loja[k]={fala:X_.MASCATE[(i+(s.nivel|0))%X_.MASCATE.length],v:{}};}this.loja=J.loja[k];}
  itens(){const s=this.s,a=this.Jn.and,tr=this.Jn.def.trecho,m=1+a*.35;return[['Pão',Math.round(5*m),s.pao<(s.don.bolsa?5:3)],['Mapa do lugar',Math.round(4*m),!s.f['mapa_'+tr?.id]&&!!tr],['Um ponto de poder',Math.round(16*m),!this.loja.v[2]],['Um dom',Math.round(26*m),!this.loja.v[3]&&Object.keys(s.don).length<Object.keys(G.DONS).length]];}
  compra(i){const s=this.s,[,p,ok]=this.itens()[i],J=this.Jn;if(!ok||s.ped<p)return;s.ped-=p;this.loja.v[i]=1;this.som?.toca('ponto');this.vibra(14);if(i===0)J.ganhaPao(1);if(i===1)s.f['mapa_'+J.def.trecho.id]=1;if(i===2)s.pts++;this.salva();if(i===3)this.vai('santuario');}
  des_mascate(){const P=this.P,U=this.U,{W,H}=this,s=this.s;P.Hy=H;P.chapado([26,16,18]);U.novo();for(let y=0;y<H;y+=9)U.ret(0,y,W,1,[34,21,22]);const y0=8+this.topo;U.busto('rostos',9,26,y0+46,{h:42});U.painel(46,y0+4,W-50,44,{b:[214,170,110]});U.bloco(this.loja.fala,50,y0+9,W-58,T.claro);U.icone('alma',8,y0+54,T.alma);U.txt(''+s.ped,22,y0+57,T.alma);const pq=Math.min(27,(H-28-y0-70)/4);this.itens().forEach(([n,p,ok],i)=>{const y=Math.round(y0+70+i*pq),pode=ok&&s.ped>=p;U.painel(5,y,W-10,23,{b:ok?[150,112,84]:T.borda});U.txt(n,10,y+8,ok?T.claro:T.fraco);if(ok)U.botao('compra:'+i,W-34,y+3,24,17,''+p,{pri:pode,des:!pode});else U.txt('–',W-20,y+8,T.fraco);});U.botao('volta',30,H-24,60,17,'Sair',{pri:1});}
  // ---------- pausa e ajustes ----------
  des_pausa(){const P=this.P,U=this.U,{W,H}=this,s=this.s,jogo=this.d.de!=='titulo';P.Hy=H;P.chapado([16,10,22]);U.novo();let y=14+this.topo;if(jogo&&s.els.length&&!this.Jn?.def.semmagia){U.botao('arvore',10,y,100,19,'Poderes'+(s.pts?' +'+s.pts:''),{pri:1});y+=24;}if(jogo&&!this.Jn?.def.semmapa){U.botao('mapa',10,y,100,17,'Mapa');y+=26;}for(const [k,n] of [['som','Som'],['vibra','Vibração'],['canhoto','Canhoto']]){U.txt(n,10,y+5,T.claro);U.botao('cfg:'+k,72,y,38,17,s.cfg[k]?'Sim':'Não',{pri:!!s.cfg[k]});y+=24;}y+=6;if(jogo)U.botao('titulo',10,y,100,17,'Sair para o início');U.botao('volta',30,H-26,60,17,'Voltar',{pri:1});}
  // ---------- volta principal ----------
  passo(){this.t++;this.tt++;this.som?.passo();this['passa_'+this.tela]?.();}
  desenha(){this['des_'+this.tela]();if(this.tt<8&&this.tela!=='jogo')this.P.apaga(1-this.tt/8);this.P.mostra();}
  volta(){const t=this.tela;if(t==='historia'){this.H_.pula();return true;}if(t==='jogo'){const c=this.Jn.conv;if(c){if(!c.o.ops)c.toque();return true;}this.vai('pausa',{de:'jogo'});return true;}if(t==='fogueira'||t==='mascate'){this.vai('jogo');return true;}if(t==='santuario')return true;if(['pausa','arvore','corpo','mapa'].includes(t)){this.clica('volta');return true;}return false;}
}
const W_=120;window.App=App;window.Arvore={NOS,POLO};
})();
