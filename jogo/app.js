// APLICATIVO — menu, sala, convites, duelo, resultado e habilidades.
(function(){
'use strict';
const N=window.Nucleo,G=window.Progresso,{T,COR,COR8,NOME,QUEM}=window.Tema,E=Sala.E,R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const DECK=66,COMBO=['Vapor','Fornalha','Lava','Gelo','Lama','Areia'];
const GAR=el=>({n:'Garoto',s:'rosto_mago',q:el,cor:el,dir:0}),RIV=g=>({n:g.nome,s:'rosto_mago',q:g.modelo*4+(g.el??0),cor:g.corM??g.el??5,dir:1,pula:g.modelo===1?8:0});
class App{
  constructor(cv){this.cv=cv;const vw=cv.parentElement.clientWidth,vh=cv.parentElement.clientHeight,W=120,H=Math.max(196,Math.min(276,Math.round(W*vh/Math.min(vw,vh*.60))));this.W=W;this.H=H;cv.style.aspectRatio=W+'/'+H;
    this.P=new Palco(cv,W,H);this.U=new UI(this.P);this.A=new Arena(this.P,this.U);this.C=this.A.C;this.A.vibra=ms=>this.vibra(ms);this.t=0;this.teclas={};this.topo=0;this.som=window.Som?new Som():null;
    this.s=G.novo();try{const g=JSON.parse(localStorage.uw_jogo||'null');if(g&&g.v===1)this.s={...G.novo(),...g,cfg:{...G.novo().cfg,...g.cfg}};}catch{}
    this.som?.volume(this.s.cfg.som);this.entrada();this.vai('titulo');}
  salva(){try{localStorage.uw_jogo=JSON.stringify(this.s);}catch{}}
  vibra(ms){if(!this.s.cfg.vibra)return;if(window.Ponte)window.Ponte.vibra(ms);else navigator.vibrate?.(ms);}
  vai(tela,d={}){this.som?.cena(tela);this.tela=tela;this.tt=0;this.d=d;this.conv=null;this.U.novo();this.C.zera();this['ini_'+tela]?.(d);}
  fala(l,fim,o){this.conv=new Conversa(l,()=>{this.conv=null;fim?.();},o);}
  // ---------- toque, mouse e teclado ----------
  entrada(){const cv=this.cv,pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*this.W,(e.clientY-r.top)/r.height*this.H];};
    cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch{}const [x,y]=pos(e);this.som?.liga();this.baixa(e.pointerId,x,y,e);});
    cv.addEventListener('pointermove',e=>{const [x,y]=pos(e);this.mouse=e.pointerType==='mouse'?[x,y]:null;this.C.move(e.pointerId,x,y);if(this.arr){const dy=this.arr.y-y;this.rola=cl(this.arr.r+dy,0,this.rolaMax||0);if(Math.abs(dy)>4)this.U.aperta=null;}});
    const fim=e=>{const [x,y]=pos(e);this.solta(e.pointerId,x,y);};cv.addEventListener('pointerup',fim);cv.addEventListener('pointercancel',e=>{this.C.solta(e.pointerId);this.U.aperta=null;this.arr=null;});cv.addEventListener('contextmenu',e=>e.preventDefault());
    addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(e.repeat)return;this.teclas[k]=1;if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(this.conv&&(k===' '||k==='enter')){this.conv.toque();return;}if(this.tela==='historia'&&this.H_.conv&&(k===' '||k==='enter')){this.H_.toque();return;}if(this.tela==='duelo'){if(k===' ')this.C.esq=1;if(k==='e'||k==='shift')this.C.gir=1;const n=+k-1;if(n>=0&&n<4&&this.s.els.includes(n))this.el=n;}});addEventListener('keyup',e=>{this.teclas[e.key.toLowerCase()]=0;});}
  baixa(id,x,y,e){if(this.conv){this.conv.toque();return;}if(this.tela==='historia'){const z=this.U.acha(x,y);if(z){this.U.aperta=z;return;}this.H_.toque();return;}
    const z=this.U.acha(x,y);if(z){this.U.aperta=z;this.vibra(6);if(this.tela!=='habilidades')return;}
    if(this.tela==='habilidades'){this.arr={y,r:this.rola||0};return;}
    if(this.tela==='duelo'&&this.modo==='luta'){const M=this.M;if(y>this.H-DECK){if(y<this.H-DECK+15&&(this.s.cfg.canhoto?x<68:x>52)){const i=Math.floor(((this.s.cfg.canhoto?x:x-54))/16);if(this.s.els.includes(i)){this.el=i;this.vibra(8);return;}}}
      if(e.pointerType==='mouse'&&y<this.H-DECK){this.C.d[id]={t:'atq',x0:x,y0:y,x,y,q:performance.now(),mouse:1};if(e.button===2){delete this.C.d[id];this.C.gir=1;}return;}const t=this.C.baixa(id,x,y,M,this.W);if(t==='gir'&&this.s.topo<1)this.C.gir=0;}}
  solta(id,x,y){this.C.solta(id);this.arr=null;const a=this.U.aperta;this.U.aperta=null;if(a&&this.U.acha(x,y)===a){this.som?.toca('clique');this.clica(a);}}
  clica(id){const [a,b]=String(id).split(':'),s=this.s;
    if(a==='comecar'){if(s.hist<1)this.vai('historia');else this.vai('sala');}
    if(a==='historia')this.vai('historia',{rever:1});if(a==='pula')this.H_.pula();
    if(a==='sala')this.vai('sala');if(a==='hab')this.vai('habilidades');if(a==='ajustes')this.vai('ajustes',{de:this.tela});if(a==='volta')this.vai(this.d.de==='titulo'?'titulo':'sala');
    if(a==='quem'){this.sel=+b;}if(a==='desafia')this.desafia(this.lista[this.sel]);
    if(a==='aba'){this.aba=+b;this.rola=0;}if(a==='mais'){if(G.gasta(s,b)){this.vibra(14);this.som?.toca('ponto');this.salva();}}
    if(a==='cfg'){s.cfg[b]=s.cfg[b]?0:1;this.salva();this.som?.volume(s.cfg.som);}
    if(a==='apaga'){if(this.apagando){this.s={...G.novo(),cfg:s.cfg};this.apagando=0;this.salva();this.vai('titulo');}else this.apagando=1;}
    if(a==='segue')this.vai('sala');}
  // ---------- título ----------
  ini_titulo(){const D=this.palcoVazio();this.D=D;this.fT=new N.Fluido(62,140);this.fT.it=8;}
  palcoVazio(){const D=new N.Duelo({semente:7,semBot:true,a:{els:[0]},b:{els:[1]}});D.m[1].oculto=1;this.A.novo(D);D.m[0].oculto=1;return D;}
  passa_titulo(){const TT=Arte.a.t,f=this.fT,q=(m,x,y,n)=>{for(let i=0;i<n;i++){const a=(R()*m.w)|0,b=(R()*m.h)|0;if(m.m[b*m.w+a])f.sopra((x+a)/2,(y+b)/2,1.5,(R()-.5)*.5,-.6-R()*.6,N.FOGO,.18,.35);}};q(TT.ultimate_p,24,this.H*.20|0,20);q(TT.wizard_p,31,(this.H*.20|0)+20,16);f.passo();}
  des_titulo(){const P=this.P,U=this.U,{W,H}=this,y=H*.20|0;P.Hy=H;P.fundo('arena',57,0);P.escuro=()=>.62;const c=P.cam;for(let i=0;i<P.D.length;i++)P.D[i]-=c[1];P.cam=[0,0];P.luz(60,y+20,1.2,.6,.2,3);P.ilumina(this.fT,.5);P.pinta(this.fT,.5);P.escuro=null;P.titulo('ultimate_p',24,y);P.titulo('wizard_p',31,y+20);
    U.novo();const novo=this.s.hist<1;U.botao('comecar',24,H*.62|0,72,18,novo?'Começar':'Entrar na sala',{pri:1});if(!novo)U.botao('historia',24,(H*.62|0)+24,72,16,'Ver a história');U.botao('ajustes',24,(H*.62|0)+(novo?24:46),72,16,'Ajustes');U.txt('0.1',W-14,H-11,T.fraco);}
  // ---------- história ----------
  ini_historia(d){this.H_=new Historia(this.P,this.U,this);this.H_.fim=()=>{if(d.rever||this.s.hist>0){this.vai('sala');return;}this.s.els=[this.H_.el];this.s.hist=1;this.salva();this.primeiro();};}
  passa_historia(){this.H_.passo();}
  des_historia(){this.U.novo();this.P.Hy=this.H;this.H_.desenha();if(this.tela==='historia')this.U.botao('pula',this.W-32,4+this.topo,28,13,'Pular',{f:T.fundo});}
  // ---------- sala ----------
  ini_sala(){const s=this.s;this.D=new N.Duelo({semente:11,semBot:true,a:{els:s.els.length?s.els:[0],modelo:0,cor:s.els[0]||0},b:{els:[0]}});const D=this.D;D.m[1].oculto=1;this.A.novo(D);const m=D.m[0];m.x=72;m.y=118;m.mira=48;m.el=this.el=s.els.includes(this.el)?this.el:s.els[0]||0;m.cor=m.el;this.guard=G.guardiao(s);this.lista=this.guard?G.guardioes(s):G.convites(s);this.sel=null;
    const px=this.lista.length===1?[72]:this.lista.length===2?[52,92]:[42,72,102],py=this.lista.length===1?[74]:[84,70,84];this.pes=this.lista.map((g,i)=>({x:px[i],y:py[i],vx:0,vy:0,mira:16,anda:0,conj:0,golpe:0,lanc:0,girou:0,esq:0,hp:1,el:g.el??3,cor:g.corM??g.el??5,modelo:g.modelo,z:0}));if(this.guard&&!this.s['g'+s.nivel]){s['g'+s.nivel]=1;this.salva();this.fala([['voz',s.nivel+1>=G.MAX?'Só falta um. Eu.':'Dez, vinte, trinta pedaços… Agora não basta juntar. Tem alguém guardando a próxima porta.'],[GAR(m.el),'E se eu perder?'],['voz','Você junta de novo.']]);}}
  passa_sala(){const D=this.D;D.t++;D.f.passo();if(D.t%2)D.f.chao();const A=this.A,V=this.H-86;A.cx+=((72*E-60)-A.cx)*(this.tt<2?1:.1);A.cy+=((98*E-V/2)-A.cy)*(this.tt<2?1:.1);const m=D.m[0];if(this.sel!=null){const p=this.pes[this.sel];m.mira=N.angulo(p.x-m.x,p.y-m.y);}}
  des_sala(){const P=this.P,U=this.U,{W,H}=this,s=this.s,A=this.A,alt=86;A.desenha(alt,{antes:P=>{this.pes.forEach((p,i)=>Sala.mago(P,p,this.D.t+i*11,{claro:this.sel===i?1.7:1.2}));}});U.novo();
    this.pes.forEach((p,i)=>{const g=this.lista[i],x=p.x*E-P.cam[0],y=p.y*E-P.cam[1],on=this.sel===i,t='Nv '+g.nivel;U.txt(t,x,y-34-(on&&(this.D.t>>3)%2),on?T.ouro:T.claro,{meio:1,liso:0});U.toca('quem:'+i,x-14,y-40,28,48);if(on)P.aro(p.x*E,p.y*E,12,7.5,1,COR[g.el??3],1);});
    U.painel(2,H-alt+2,W-4,alt-4);const y=H-alt+6;
    if(this.sel==null){const n=s.nivel,mx=G.precisa(n);U.txt('Nível '+n,8,y+1,T.ouro);const t=G.titulo(n);U.txt(t,W-8-U.larg(t),y+1,T.claro);U.barra(8,y+12,W-16,n>=G.MAX?1:s.ped/mx,T.alma,{h:7});U.icone('alma',7,y+21,T.alma);U.txt(n>=G.MAX?'Você venceu a sala':s.ped+' de '+mx+' pedaços',21,y+23,T.claro);const p=G.piso(n);U.txt(this.guard?'Vença um guardião':n===p?'Daqui você não cai':'Não cai abaixo do '+p,8,y+36,T.fraco);
      U.botao('hab',7,H-32,62,20,'Poderes'+(s.pts?' '+s.pts:''),{pri:s.pts>0});U.botao('ajustes',73,H-32,40,20,'Ajustes');}
    else{const g=this.lista[this.sel];U.busto('rosto_mago',g.modelo*4+(g.el??0),25,y+37,{cor:g.corM??g.el??5,h:34,pula:g.modelo===1?8:0});U.bloco(g.nome,48,y,66,T.ouro);U.txt((g.ano?g.ano+' · ':'')+'nível '+g.nivel,48,y+(U.quebra(g.nome,66).length*9)+1,T.fraco);g.els.forEach((e,i)=>U.icone(['fogo','agua','ar','terra'][e],48+i*13,y+24,COR8[e]));
      if(g.guardiao){U.txt('Vale o elemento '+NOME[g.el],8,y+42,T.claro);}else if(g.ganha){U.icone('alma',7,y+39,T.alma);U.txt('+'+g.ganha,20,y+41,T.bom);U.icone('alma',44,y+39,T.mal);U.txt('-'+g.perde,57,y+41,T.mal);}
      U.botao('desafia',7,H-27,62,19,'Desafiar',{pri:1});U.botao('quem:-1',73,H-27,40,19,'Voltar');}
    if(this.sel===-1)this.sel=null;}
  desafia(g){this.fala([[RIV(g),g.entra]],()=>this.vai('duelo',{g}));}
  // ---------- duelo ----------
  primeiro(){const el=this.s.els[0],g={...G.rival({...G.GENTE.find(g=>g.nome==='Corvo'),el:(el+1)%4,estilo:'equilibrado'},0,R),pericia:.05,licao:1,ganha:3,perde:0,cai:'Tá, tá. Fui pego de surpresa.',luta:'Calma, isso foi só pra te acordar. De novo.'};g.t.vida=-25;this.vai('duelo',{g});}
  ini_duelo({g}){const s=this.s;this.g=g;this.el=s.els.includes(this.el)?this.el:s.els[0];this.D=new N.Duelo({semente:(R()*1e9)|0,a:{els:s.els,modelo:0,cor:this.el,T:G.talentos(s)},b:{els:g.els,modelo:g.modelo,cor:g.corM??g.els[0],t:g.t,estilo:g.estilo},nivel:g.pericia});this.D.m[0].el=this.el;this.D.m[0].t=this.D.m[0].T[this.el];this.A.novo(this.D);this.A.cy=60;this.modo='conta';this.lic=g.licao?0:-1;this.vt=[];this.disse=0;this.M=this.C.medidas(this.W,this.H,DECK,this.s.cfg.canhoto);}
  comandos(){const D=this.D,m=D.m[0],o=D.m[1],C=this.C,K=this.teclas,e=N.nada(),X=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),Y=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);let x=X,y=Y,l=9;const p=C.pad;if(p){x=p.x-p.x0;y=p.y-p.y0;l=Math.hypot(x,y);if(l<3.5){x=y=0;}else e.dev=l<9?1:0;}
    if(x||y)e.mov=(((N.angulo(x,y)+2)>>2)%16)+1;e.el=this.el;
    const V=[60,60,70,46][m.el],d=Math.hypot(o.x-m.x,o.y-m.y),lead=C.lan?d/(N.CORPO[m.el].rv*1.05):d/4.6,ax=o.x+o.vx*lead*.8-m.x,ay=o.y+o.vy*lead*.8-m.y,alvo=N.angulo(ax,ay);
    // ajuda de mira: perto do rival a direção gruda nele
    const gruda=k=>{const f=Math.abs(((k-alvo+96)%64)-32);return f<=5?alvo:k;};let mira=alvo;const a=C.atq;
    if(a){if(a.mouse){mira=gruda(N.angulo((a.x+this.P.cam[0])/E-m.x,(a.y+this.P.cam[1])/E-(m.y-6)));}else{const [dx,dy]=C.arrasto(a);if(Math.hypot(dx,dy)>5)mira=gruda(N.angulo(dx,dy));}if(performance.now()-a.q>170)e.seg=1;}
    if(C.lan){if(C.mlan)mira=gruda(N.angulo(...C.mlan));else if(this.mouse&&!C.pad)mira=gruda(N.angulo((this.mouse[0]+this.P.cam[0])/E-m.x,(this.mouse[1]+this.P.cam[1])/E-(m.y-6)));e.lan=1;}
    e.gir=C.gir&&this.s.topo>=1?1:0;e.esq=C.esq;C.lan=C.gir=C.esq=0;C.mlan=null;e.mira=mira;return e;}
  passa_duelo(){const D=this.D,A=this.A;A.camera(DECK);if(this.modo==='conta'){D.t++;if(this.tt>44){this.modo='luta';}return;}
    if(A.freia>0){A.freia--;if(A.freia%3)return;}
    const luta=this.modo==='luta',e=luta?this.comandos():N.nada(),ev=D.passo(e);A.conta(ev);for(const v of ev){this.som?.evento(v,D);if(v.t==='combo'&&!this.vt.includes(v.k)){this.vt.push(v.k);const nv=!this.s.combos.includes(v.k);if(nv){this.s.combos.push(v.k);A.freia=20;}this.dito={t:COMBO[v.k],v:nv?80:40,g:nv};}}
    this.som?.fluido(D,this.P.cam);
    if(this.lic>=0)this.licao(e);
    if(D.fim>=0&&D.t-D.tfim>40&&this.modo==='luta'){this.modo='fim';this.fecha(D.fim===0);}}
  licao(e){const m=this.D.m[0],o=this.D.m[1];this.lt=(this.lt||0)+1;const ok=[()=>e.mov,()=>e.lan,()=>e.seg,()=>e.esq][this.lic]?.();if(this.lic<4){o.hp=Math.max(o.hp,o.max*.6);}if(ok)this.lq=(this.lq||0)+1;if(this.lq>[24,2,30,1][this.lic]){this.lic++;this.lq=0;if(this.lic>=4){this.lic=-1;this.D.bot[1].n=.35;}}}
  fecha(v){const s=this.s,g=this.g,G_=G;if(g.licao&&!v){this.fala([[RIV(g),g.luta]],()=>this.primeiro());return;}
    const antes={nivel:s.nivel,ped:s.ped};const ev=G_.resultado(s,v,g.nivel,g.guardiao?{guardiao:true,el:g.el}:g.nome==='O Arquimago'?{guardiao:true}:{});this.salva();const n=ev.find(e=>e.t==='ganha'||e.t==='perde')?.n||0;
    this.fala([[RIV(g),v?g.cai:g.luta]],()=>{this.res={v,ev,antes,n,ped:antes.ped,nivel:antes.nivel,falta:n,q:0};if(n)this.A.soltaAlmas(Math.min(8,n),v?1:0);this.A.chegou=()=>{this.vibra(10);this.som?.toca('alma');};
      if(g.licao)this.fala([['voz','Viu o que saiu dele? É um pedaço de alma. Agora é seu.'],[GAR(this.el),'Ele vai ficar bem?'],['voz','Vai, só fica mais fraco. Você também, quando perder.'],['voz','Junte dez e você sobe de nível. Depois, doze. Depois, mais.']]);});}
  des_duelo(){const P=this.P,U=this.U,{W,H}=this,A=this.A,D=this.D,g=this.g,m=D.m[0],o=D.m[1];A.desenha(DECK,{aros:1});if(this.modo==='luta')A.seta(DECK);U.novo();
    const ty=3+this.topo;if(this.modo!=='fim'){const n=g.nome+'  '+g.nivel;U.txt(n,W/2,ty,T.claro,{meio:1,liso:0});U.barra(26,ty+9,W-52,Math.max(0,o.hp)/o.max,T.mal,{h:5});}
    if(this.modo==='conta'){const k=this.tt;P.texto(k<30?NOME[this.el]:'Lute!',W/2,(H-DECK)/2-20,k<30?COR8[this.el]:T.claro,{meio:1});}
    if(this.dito){this.dito.v--;P.texto(this.dito.t,W/2,this.dito.g?(H-DECK)*.30:22+this.topo,[255,240,200],{meio:1,f:this.dito.g?'m':'p',a:cl(this.dito.v/12)});if(this.dito.v<=0)this.dito=null;}
    if(this.modo!=='fim'||this.conv)this.deck(m);else if(this.res)this.resumo();
    if(this.lic>=0&&this.modo==='luta'){const t=['Arraste para andar','Toque para lançar','Segure para atacar sem parar','Esquive'][this.lic],b=[this.M.pad,this.M.atq,this.M.atq,this.M.esq][this.lic];const w=U.larg(t)+12;U.painel((W-w)/2,H-DECK-16,w,14,{b:T.alma});U.txt(t,W/2,H-DECK-12,[226,206,255],{meio:1});if((this.D.t>>2)%3)for(let i=0;i<28;i++){const a=i/28*6.283,r=b.r+3+((this.D.t>>2)%3);U.ret(b.x+Math.cos(a)*r,b.y+Math.sin(a)*r,1,1,T.alma);}}}
  deck(m){const U=this.U,{W,H}=this,y=H-DECK,C=this.C,M=this.M,s=this.s,can=s.cfg.canhoto;U.ret(0,y,W,DECK,[20,13,26]);for(let j=0;j<8;j++)for(let i=-1;i<9;i++){const x=i*16+(j%2)*8;U.ret(x,y+j*9+7,15,1,[28,19,35]);U.ret(x+15,y+j*9-1,1,8,[14,9,19]);}
    U.ret(0,y,W,6,T.esc);U.barra(1,y+1,W-2,Math.max(0,m.hp)/m.max,m.hp/m.max>.5?[232,214,170]:m.hp/m.max>.25?[250,168,62]:[240,72,46],{h:5});U.barra(1,y+5,W-2,m.fol/m.mfol,COR8[m.el],{h:4});
    const disco=(b,ap,c,a)=>{for(let j=-b.r;j<=b.r;j++)for(let i=-b.r;i<=b.r;i++){const d=Math.max(Math.abs(i),Math.abs(j),(Math.abs(i)+Math.abs(j))*.70);if(d>b.r)continue;const bor=d>b.r-1.6;U.ret(b.x+i,b.y+j+(ap?1:0),1,1,d>b.r-.8?T.esc:bor?c.map(v=>v*(j<0?1:.55)):ap?[72,48,56]:i+j<-b.r*.5?[52,36,60]:[40,27,47],a??1);}};
    const p=C.pad,px=p?p.x0:M.pad.x,py=p?p.y0:M.pad.y;disco({x:M.pad.x,y:M.pad.y,r:19},0,[92,68,96],.9);let kx=0,ky=0;if(p){kx=p.x-p.x0;ky=p.y-p.y0;const l=Math.hypot(kx,ky);if(l>12){kx*=12/l;ky*=12/l;}}disco({x:M.pad.x+kx,y:M.pad.y+ky,r:9},!!p,p?T.claro:[150,122,128]);
    const a=C.atq,ic=['fogo','agua','ar','terra'][this.el];disco(M.atq,!!a,COR8[this.el]);U.icone(ic,M.atq.x-11,M.atq.y-11+(a?1:0),COR8[this.el],{e:2});
    const ce=N.CORPO[m.el].ec,pr=m.erec<=0&&m.fol>=ce;disco(M.esq,m.esq>0,pr?[200,170,140]:[84,62,84]);U.icone('esquiva',M.esq.x-5,M.esq.y-5,pr?T.claro:[96,76,96]);if(m.erec>0){const n=Math.round(18*(m.erec/30));U.ret(M.esq.x-9,M.esq.y+9-n,18,1,T.ouro);}
    const lib=s.topo>=1,pg=lib&&m.fol>=32;disco(M.gir,m.girou>8,pg?[200,170,140]:[84,62,84]);U.icone(lib?(m.el===3?'tremor':'giro'):'cad',M.gir.x-5,M.gir.y-5,pg?COR8[m.el]:[96,76,96]);
    if(s.els.length>1)for(let i=0;i<4;i++){const x=(can?2:54)+i*16,t=s.els.includes(i),on=this.el===i;if(!t)continue;U.painel(x,y+9,15,14,{b:on?COR8[i]:T.borda,f:on?[66,44,52]:T.fundo});U.icone(['fogo','agua','ar','terra'][i],x+2,y+10,on?COR8[i]:COR8[i].map(v=>v*.55));}}
  resumo(){const U=this.U,r=this.res,{W,H}=this,s=this.s;r.q++;const ev=r.ev,h=86+10*Math.max(1,ev.filter(e=>e.t!=='ganha'&&e.t!=='perde').length+ev.filter(e=>e.t==='sobe').reduce((a,e)=>a+(e.ponto?1:0)+(e.piso?1:0),0)),y=H-h;U.painel(2,y,W-4,h-2);U.txt(r.v?'Você venceu':'Você caiu',W/2,y+6,r.v?T.ouro:T.mal,{meio:1});
    // conta os pedaços um a um, sobe e desce de nível na barra
    if(r.falta>0&&r.q>18&&r.q%5===0){r.falta--;if(r.v){r.ped++;if(r.ped>=G.precisa(r.nivel)&&ev.some(e=>e.t==='sobe'&&e.nivel>r.nivel)){r.ped=0;r.nivel++;r.luz=20;this.vibra(40);this.som?.toca('nivel');}}else if(r.ped>0)r.ped--;else if(r.nivel>s.nivel){r.nivel--;r.ped=G.precisa(r.nivel)-1;r.luz=20;}}
    const pronto=r.falta<=0&&r.q>24;const N_=pronto?s.nivel:r.nivel,pd=pronto?s.ped:r.ped,mx=G.precisa(N_);if(r.luz)r.luz--;U.txt('Nível '+N_,8,y+18,r.luz>0&&r.luz%4<2?[255,255,255]:T.claro);U.txt(pd+'/'+mx,W-8-U.larg(pd+'/'+mx),y+18,T.fraco);U.barra(8,y+28,W-16,pd/mx,T.alma,{h:8});
    let k=y+41;const L=(t,c)=>{U.txt(t,W/2,k,c,{meio:1});k+=10;};if(r.n)L((r.v?'+':'-')+r.n+(r.n===1?' pedaço de alma':' pedaços de alma'),r.v?T.alma:T.mal);if(pronto)for(const e of ev){if(e.t==='sobe'){L('Subiu para o nível '+e.nivel,T.ouro);if(e.ponto)L('+1 ponto de poder',T.bom);if(e.piso)L('Daqui você não cai mais',T.claro);}if(e.t==='desce')L('Caiu para o nível '+e.nivel,T.mal);if(e.t==='piso')L('O piso te segurou',T.claro);if(e.t==='elemento')L(NOME[e.el]+' agora é seu',COR8[e.el]);if(e.t==='guardiao')L('Um guardião te espera',T.ouro);}
    if(pronto)U.botao('segue',30,H-24,60,17,'Continuar',{pri:1});}
  // ---------- poderes ----------
  ini_habilidades(){this.aba=this.aba??0;this.rola=0;}
  passa_habilidades(){this.D.t++;}
  des_habilidades(){const P=this.P,U=this.U,{W,H}=this,s=this.s;P.chapado([16,10,22]);U.novo();const y0=4+this.topo;U.txt('Poderes',7,y0+3,T.ouro);const pt=s.pts+(s.pts===1?' ponto':' pontos');U.txt(pt,W-7-U.larg(pt),y0+3,s.pts?T.bom:T.fraco);
    const abas=[-1,0,1,2,3];const topo=y0+34,L=G.HAB.filter(h=>h.el===abas[this.aba]),tem=abas[this.aba]<0||s.els.includes(abas[this.aba]);let y=topo-(this.rola||0);
    if(!tem){U.bloco('Vença o guardião deste elemento para aprender.',10,topo+20,W-20,T.fraco,{meio:1});}
    else for(const h of L){const r=s.hab[h.id]||0,cheio=r>=h.max;U.painel(4,y,W-8,38,{b:r?T.ouro:T.borda});U.txt(h.nome,9,y+5,r?T.claro:[206,186,166]);U.bloco(h.txt,9,y+15,W-42,T.fraco);for(let i=0;i<h.max;i++){U.ret(W-32+0-(h.max-i)*0+0,0,0,0,T.claro);U.ret(9+i*7,y+33,5,2,i<r?T.ouro:[62,44,64]);}U.botao('mais:'+h.id,W-27,y+9,19,19,cheio?'':'+',{des:cheio||!s.pts,pri:!cheio&&s.pts>0});y+=41;}
    this.rolaMax=Math.max(0,y+(this.rola||0)-(H-28));
    U.ret(0,0,W,topo-3,[16,10,22]);U.txt('Poderes',7,y0+3,T.ouro);U.txt(pt,W-7-U.larg(pt),y0+3,s.pts?T.bom:T.fraco);abas.forEach((e,i)=>{const on=this.aba===i,t=e<0||s.els.includes(e);U.painel(4+i*23,y0+13,21,16,{b:on?(e<0?T.ouro:COR8[e]):T.borda,f:on?[66,44,52]:T.fundo2});U.icone(e<0?'alma':t?['fogo','agua','ar','terra'][e]:'cad',9+i*23,y0+15,e<0?T.ouro:t?COR8[e]:T.fraco);U.toca('aba:'+i,4+i*23,y0+11,22,20);});
    U.ret(0,H-25,W,25,[16,10,22]);U.botao('sala',30,H-22,60,17,'Voltar',{pri:1});}
  // ---------- ajustes ----------
  ini_ajustes(){this.apagando=0;}
  des_ajustes(){const P=this.P,U=this.U,{W,H}=this,s=this.s;P.chapado([16,10,22]);U.novo();const y=10+this.topo;U.txt('Ajustes',W/2,y,T.ouro,{meio:1});[['som','Som'],['vibra','Vibração'],['canhoto','Canhoto']].forEach(([k,n],i)=>{U.txt(n,10,y+24+i*24,T.claro);U.botao('cfg:'+k,72,y+18+i*24,38,17,s.cfg[k]?'Sim':'Não',{pri:!!s.cfg[k]});});
    if(s.hist)U.botao('historia',10,y+96,100,17,'Ver a história');U.txt(s.vit+' vitórias  '+s.der+' derrotas',W/2,y+124,T.fraco,{meio:1});if(s.hist)U.botao('apaga',10,H-56,100,16,this.apagando?'Toque de novo para apagar':'Apagar progresso',{c:T.mal});U.botao('volta',30,H-26,60,17,'Voltar',{pri:1});}
  // ---------- volta principal ----------
  passo(){this.t++;this.tt++;this.A.t+=1/30;this.som?.passo();if(this.conv){this.conv.passo();if(this.tela==='duelo'){this.D.t++;this.D.f.passo();}else this['passa_'+this.tela]?.();}else this['passa_'+this.tela]?.();}
  desenha(){this['des_'+this.tela]();if(this.conv){this.U.novo();this.conv.desenha(this.U,this.tela==='duelo'?this.H:this.H);}if(this.tt<8)this.P.apaga(1-this.tt/8);this.P.mostra();}
  volta(){if(this.conv){this.conv.toque();return true;}if(this.tela==='historia'){this.H_.pula();return true;}if(this.tela==='sala'){if(this.sel!=null){this.sel=null;return true;}this.vai('titulo');return true;}if(this.tela==='habilidades'||this.tela==='ajustes'){this.clica(this.tela==='ajustes'?'volta':'sala');return true;}return this.tela!=='titulo';}
}
window.App=App;
})();
