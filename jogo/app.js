// APLICATIVO — título, história, masmorra, fogueira, poderes e ajustes.
(function(){
'use strict';
const N=window.Nucleo,G=window.Progresso,{T,COR,COR8}=window.Tema,R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ICO=['fogo','agua','ar','terra'],SALVO='uw_jogo2';
class App{
  constructor(cv){this.cv=cv;this.DECK=66;const vw=cv.parentElement.clientWidth,vh=cv.parentElement.clientHeight,W=120,H=Math.max(200,Math.min(276,Math.round(W*vh/Math.min(vw,vh*.60))));this.W=W;this.H=H;cv.style.aspectRatio=W+'/'+H;
    this.P=new Palco(cv,W,H);this.U=new UI(this.P);this.C=new Controle();this.t=0;this.teclas={};this.topo=0;this.som=window.Som?new Som():null;this.s=G.novo();
    try{const g=JSON.parse(localStorage[SALVO]||'null');if(g&&g.v===2)this.s={...G.novo(),...g,cfg:{...G.novo().cfg,...g.cfg}};if(g&&g.v===2)for(const e of this.s.els)this.s.sim[e]=1;else{const v=JSON.parse(localStorage.uw_jogo||'null');if(v&&v.cfg)this.s.cfg={...this.s.cfg,...v.cfg};}}catch{}
    this.som?.volume(this.s.cfg.som);this.entrada();this.vai('titulo');}
  salva(){try{localStorage[SALVO]=JSON.stringify(this.s);}catch{}}
  vibra(ms){if(!this.s.cfg.vibra)return;if(window.Ponte)window.Ponte.vibra(ms);else navigator.vibrate?.(ms);}
  vai(tela,d={}){this.som?.cena(tela);this.tela=tela;this.tt=0;this.d=d;this.U.novo();this.U.aperta=null;this.arr=null;this.C.zera();this['ini_'+tela]?.(d);}
  // ---------- toque, mouse e teclado ----------
  entrada(){const cv=this.cv,pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*this.W,(e.clientY-r.top)/r.height*this.H];};
    // sem isto o Android trata o dedo parado como toque longo e corta o comando
    for(const n of ['touchstart','touchmove','touchend'])cv.addEventListener(n,e=>e.preventDefault(),{passive:false});
    cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch{}const [x,y]=pos(e);this.som?.liga();this.baixa(e.pointerId,x,y,e);});
    cv.addEventListener('pointermove',e=>{const [x,y]=pos(e);this.mouse=e.pointerType==='mouse'?[x,y]:null;this.C.move(e.pointerId,x,y);if(this.arr&&this.arr.id===e.pointerId){const dy=this.arr.y-y;this.rola=cl(this.arr.r+dy,0,this.rolaMax||0);if(Math.abs(dy)>4)this.U.aperta=null;}});
    const fim=e=>{const [x,y]=pos(e);this.solta(e.pointerId,x,y);};cv.addEventListener('pointerup',fim);cv.addEventListener('pointercancel',e=>{delete this.C.d[e.pointerId];this.U.aperta=null;this.arr=null;});cv.addEventListener('contextmenu',e=>e.preventDefault());
    addEventListener('blur',()=>{this.teclas={};this.C.zera();});
    addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(e.repeat)return;this.som?.liga();this.teclas[k]=1;const ok=k===' '||k==='enter'||k==='e';if(this.tela==='historia'){if(ok)this.H_.toque();return;}if(this.tela!=='jogo')return;const J=this.Jn;if(J.conv){if(ok&&!J.conv.o.ops)J.conv.toque();return;}if(ok&&J.perto){this.teclas[k]=0;J.usa();return;}if(k==='shift'||k==='c')this.C.esq=1;if(k==='escape')this.vai('pausa');});addEventListener('keyup',e=>{this.teclas[e.key.toLowerCase()]=0;});}
  baixa(id,x,y,e){const U=this.U;let z=U.acha(x,y);if(this.tela==='historia'){if(z){U.aperta=z;return;}this.H_.toque();return;}
    if(z){U.aperta=z;this.vibra(6);if(this.tela!=='habilidades')return;}if(this.tela==='habilidades'){this.arr={id,y,r:this.rola||0};return;}
    if(this.tela!=='jogo')return;const J=this.Jn;if(J.conv){J.conv.toque();return;}if(J.tr)return;this.C.baixa(id,x,y,this.M,e.pointerType==='mouse');}
  solta(id,x,y){this.C.solta(id);if(this.arr&&this.arr.id===id)this.arr=null;const a=this.U.aperta;this.U.aperta=null;if(a&&this.U.acha(x,y)===a){this.som?.toca('clique');this.clica(a);}}
  clica(id){const [a,b]=String(id).split(':'),s=this.s;
    if(a==='continua'){this.vai('jogo');}
    if(a==='nova'){if(s.hist&&!this.certeza){this.certeza=1;return;}this.certeza=0;this.s={...G.novo(),cfg:s.cfg};this.salva();this.assiste('prologo',()=>{this.s.hist=1;this.salva();this.Jn=null;this.vai('jogo');});}
    if(a==='pula')this.H_.pula();if(a==='op'){const c=this.Jn?.conv;if(c)c.resp=+b;}
    if(a==='pausa'||a==='ajustes')this.vai('pausa',{de:this.tela});if(a==='hab')this.vai('habilidades',{de:this.tela});if(a==='volta')this.vai(this.d.de==='fogueira'||this.d.de==='pausa'?this.d.de:this.d.de==='titulo'?'titulo':'jogo',{de:this.d.de==='pausa'?'jogo':undefined});
    if(a==='segue')this.vai('jogo');if(a==='titulo')this.vai('titulo');
    if(a==='aba'){this.aba=+b;this.rola=0;}if(a==='mais'){if(G.gasta(s,b)){this.vibra(14);this.som?.toca('ponto');const J=this.Jn;if(J?.eu){const m=J.eu,f=m.hp/m.max;m.T=G.talentos(s);m.t=m.T[m.el];m.max=100+m.t.vida;m.hp=m.max*f;m.mfol=100+m.t.fol;}this.salva();}}
    if(a==='cfg'){s.cfg[b]=s.cfg[b]?0:1;this.salva();this.som?.volume(s.cfg.som);}}
  // ---------- título ----------
  ini_titulo(){this.certeza=0;this.P.alt=0;this.fT=new N.Fluido(62,140);this.fT.it=8;this.P.clima([.62,.52,.52],[.27,.24,.35],[-.4,.62,.62]);this.P.vazio=[9,6,15];this.P.estrelas=true;this.P.pulso=1;this.P.part=[];}
  passa_titulo(){const TT=Arte.a.t,f=this.fT,q=(m,x,y,n)=>{for(let i=0;i<n;i++){const a=(R()*m.w)|0,b=(R()*m.h)|0;if(m.m[b*m.w+a])f.sopra((x+a)/2,(y+b)/2,1.5,(R()-.5)*.5,-.6-R()*.6,N.FOGO,.18,.35);}};q(TT.ultimate_p,24,this.H*.18|0,20);q(TT.wizard_p,31,(this.H*.18|0)+20,16);f.passo();}
  des_titulo(){const P=this.P,U=this.U,{W,H}=this,y=H*.18|0,s=this.s;P.Hy=H;P.fundo('f1_portao',44,-((H-182)>>1));P.escuro=()=>.7;const c=P.cam;for(let i=0;i<P.D.length;i++)P.D[i]-=c[1];P.cam=[0,0];P.luz(60,y+20,1.2,.6,.2,3);P.ilumina(this.fT,.5);P.pinta(this.fT,.5);P.escuro=null;P.titulo('ultimate_p',24,y);P.titulo('wizard_p',31,y+20);
    U.novo();let b=H*.60|0;if(s.hist){U.botao('continua',20,b,80,19,'Continuar',{pri:1});b+=25;}U.botao('nova',20,b,80,s.hist?16:19,this.certeza?'Apagar e recomeçar?':s.hist?'Nova história':'Começar',{pri:!s.hist,c:this.certeza?T.mal:undefined});b+=s.hist?22:25;U.botao('ajustes',20,b,80,16,'Ajustes');}
  // ---------- história ----------
  assiste(qual,fim){this.vai('historia');this.H_=new Historia(this.P,this.U,this,qual);const J=this.Jn;this.H_.fim=()=>{fim?.();if(this.tela==='historia'){this.vai('jogo');if(J&&J.M)J.V.sala(J.M);}};}
  passa_historia(){this.H_.passo();}
  des_historia(){this.U.novo();this.P.Hy=this.H;this.H_.desenha();if(this.tela==='historia')this.U.botao('pula',this.W-20,4+this.topo,16,14,'',{f:T.fundo,ic:'pula',icc:T.fraco});}
  // ---------- masmorra ----------
  ini_jogo(){this.M=this.C.medidas(this.W,this.H,this.DECK,this.s.cfg.canhoto);if(!this.Jn||this.Jn.dono!==this.s){this.Jn=new Jornada(this);this.Jn.dono=this.s;this.Jn.entra(this.s.sala,null,{fogo:this.s.sala===this.s.fog});}else this.Jn.V.fx.limpa();this.som?.cena(this.Jn.lutando?'luta':'jogo');}
  passa_jogo(){this.Jn.passo();}
  des_jogo(){this.Jn.desenha();}
  // painel dos polegares; o botão grande muda conforme o que está por perto
  deck(m,J){const U=this.U,{W,H,DECK}=this,y=H-DECK,C=this.C,M=this.M,s=this.s,can=s.cfg.canhoto;U.ret(0,y,W,DECK,[20,13,26]);U.ret(0,y,W,1,T.esc);U.ret(0,y+1,W,1,[58,40,60]);
    const disco=(b,ap,c,a)=>{for(let j=-b.r;j<=b.r;j++)for(let i=-b.r;i<=b.r;i++){const d=Math.max(Math.abs(i),Math.abs(j),(Math.abs(i)+Math.abs(j))*.70);if(d>b.r)continue;const bor=d>b.r-1.6;U.ret(b.x+i,b.y+j+(ap?1:0),1,1,d>b.r-.8?T.esc:bor?c.map(v=>v*(j<0?1:.55)):ap?[72,48,56]:i+j<-b.r*.5?[52,36,60]:[40,27,47],a??1);}};
    const p=C.pad;disco({x:M.pad.x,y:M.pad.y,r:19},0,[92,68,96],.9);let kx=0,ky=0;if(p){kx=p.x-p.x0;ky=p.y-p.y0;const l=Math.hypot(kx,ky);if(l>12){kx*=12/l;ky*=12/l;}}disco({x:M.pad.x+kx,y:M.pad.y+ky,r:9},!!p,p?T.claro:[150,122,128]);
    // pedra das runas: os símbolos que você já sabe ficam gravados nela
    const q=M.pedra,Z=J.risco,tr=C.tr,vivo=tr&&tr.vivo!=null?tr.vivo:m.mao?m.mao.s:-1;U.ret(q.x+1,q.y,q.w-2,q.h,[34,26,44]);U.ret(q.x,q.y+1,q.w,q.h-2,[34,26,44]);U.ret(q.x+2,q.y,q.w-4,1,[62,48,74]);U.ret(q.x+1,q.y+q.h-1,q.w-2,1,[12,8,18]);for(const [x,y,w] of [[8,46,7],[14,47,5],[41,3,9],[49,4,4],[3,24,3],[58,30,4]])U.ret(q.x+x,q.y+y,w,1,[22,15,30]);
    for(let i=0;i<12;i++){if(!J.sabe(i))continue;const el=i&3,x=q.x+3+el*15,y=q.y+3+(i>>2)*15,on=i===vivo||m.mao&&m.mao.b===i,ap=tr&&!tr.modo&&tr.len>4?.16:.42;Z.marca(i,x,y,11,on?COR8[el]:COR8[el].map((v,k)=>v*ap+[34,26,44][k]*(.87-ap)),{sulco:on?null:[14,9,20],fundo:on?COR8[el].map(v=>v*.35):null});}
    if(J.perto){disco(M.uso,!!tr,T.ouro);U.icone({fala:'balao',fogo:'fogo',le:'livro'}[J.perto.t],M.uso.x-11,M.uso.y-11,J.perto.t==='fogo'?COR8[0]:T.claro,{e:2});}
    if(!s.els.length)return;const ce=N.CORPO[m.el].ec,pr=m.erec<=0&&m.fol>=ce&&m.gelo<=0;disco(M.esq,m.esq>0,m.gelo>0?[170,220,255]:pr?[200,170,140]:[84,62,84]);U.icone('esquiva',M.esq.x-5,M.esq.y-5,pr||m.gelo>0?T.claro:[96,76,96]);if(m.erec>0){const n=Math.round(16*(m.erec/28));U.ret(M.esq.x-8,M.esq.y+8-n,16,1,T.ouro);}
    if(J.dica&&!J.licao&&!J.perto){const h=m.mao,seg=J.dica==='segura',cx=q.x+q.w/2,cy=q.y+q.h/2-2,t=!h?'Desenhe':seg?'Segure e arraste':'Deslize',w=U.larg(t)+12,x=cl(cx-w/2,3,W-w-3);U.painel(x,y-16,w,14,{b:h?COR8[h.el]:T.alma});U.txt(t,x+6,y-12,[236,222,250]);if(!tr){const u=J.V.t%1.5/1.5;if(!h){const k=s.els[0];Z.guia(k,cx,cy-4,34,J.V.t);}else if(seg){for(let i=0;i<24;i++){const a=i/24*6.283;Z.pt(cx+Math.cos(a)*(6+u*3),cy+Math.sin(a)*(6+u*3),COR8[h.el],1-u*.6);}Z.ponta(cx+Math.sin(J.V.t*2.4)*18*Math.min(1,u*3),cy,h.el);}else{const z=cl(u*2.2);if(u<.75){Z.linha([[cx-4,cy+18],[cx-4+z*12,cy+18-z*40]],h.el,{k:.6,solta:1});Z.ponta(cx-4+z*12,cy+18-z*40,h.el);}}}}}
  // ---------- fogueira ----------
  des_fogueira(){const U=this.U,{W,H}=this,s=this.s;this.Jn.V.t+=1/30;const D=this.DECK;this.DECK=0;this.Jn.V.desenha(this.Jn.L,{alt:52,eu:this.Jn.eu,gente:this.Jn.gente,pecas:this.Jn.pecas,selos:{}});this.DECK=D;U.novo();const y=H-50,mx=G.precisa(s.nivel);U.painel(2,y,W-4,48);U.txt('Nível '+s.nivel,8,y+6,T.ouro);const q=s.ped+'/'+mx;U.txt(q,W-8-U.larg(q),y+6,T.fraco);U.barra(8,y+16,W-16,s.ped/mx,T.alma,{h:6});U.botao('hab',7,y+26,60,17,'Poderes'+(s.pts?' +'+s.pts:''),{pri:s.pts>0});U.botao('segue',71,y+26,42,17,'Seguir');}
  passa_fogueira(){const J=this.Jn;J.L.t++;J.L.f.passo();}
  // ---------- poderes ----------
  ini_habilidades(){this.aba=this.aba??0;this.rola=0;}
  des_habilidades(){const P=this.P,U=this.U,{W,H}=this,s=this.s;P.Hy=H;P.chapado([16,10,22]);U.novo();const y0=4+this.topo,pt=s.pts?'+'+s.pts:'',abas=[-1,0,1,2,3],topo=y0+34,e0=abas[this.aba],L=G.HAB.filter(h=>h.el===e0),tem=e0<0||s.els.includes(e0);let y=topo-(this.rola||0);const Z=this.Jn?.risco||(this.Z_=this.Z_||new Traco(U));if(tem&&e0>=0){U.painel(4,y,W-8,58,{b:COR8[e0]});for(let k=0;k<3;k++){const i=e0+k*4,sb=s.sim[i],Y=y+5+k*17;U.ret(9,Y-1,16,16,[14,9,20]);if(sb)Z.marca(i,11,Y+1,12,COR8[e0]);else U.txt('?',17,Y+4,[84,66,90],{meio:1});U.txt(sb?Simbolos.S[i].n:'',31,Y+4,T.claro);}y+=61;}
    if(!tem)U.icone('cad',W/2-16,topo+40,T.borda,{e:3});else for(const h of L){const r=s.hab[h.id]||0,ch=r>=h.max;U.painel(4,y,W-8,38,{b:r?T.ouro:T.borda});U.txt(h.nome,9,y+5,r?T.claro:[206,186,166]);U.txt(h.txt,9,y+15,T.fraco);for(let i=0;i<h.max;i++)U.ret(9+i*7,y+29,5,2,i<r?T.ouro:[62,44,64]);U.botao('mais:'+h.id,W-27,y+9,19,19,ch?'':'+',{des:ch||!s.pts,pri:!ch&&s.pts>0});y+=41;}
    this.rolaMax=Math.max(0,y+(this.rola||0)-(H-28));U.ret(0,0,W,topo-3,[16,10,22]);U.txt('Poderes',7,y0+3,T.ouro);U.txt(pt,W-7-U.larg(pt),y0+3,T.bom);
    abas.forEach((e,i)=>{const on=this.aba===i,t=e<0||s.els.includes(e);U.painel(4+i*23,y0+13,21,16,{b:on?(e<0?T.ouro:COR8[e]):T.borda,f:on?[66,44,52]:T.fundo2});U.icone(e<0?'alma':t?ICO[e]:'cad',9+i*23,y0+15,e<0?T.ouro:t?COR8[e]:T.fraco);U.toca('aba:'+i,4+i*23,y0+11,22,20);});
    U.ret(0,H-25,W,25,[16,10,22]);U.botao('volta',30,H-22,60,17,'Voltar',{pri:1});}
  // ---------- pausa e ajustes ----------
  des_pausa(){const P=this.P,U=this.U,{W,H}=this,s=this.s,jogo=this.d.de!=='titulo';P.Hy=H;P.chapado([16,10,22]);U.novo();let y=18+this.topo;for(const [k,n] of [['som','Som'],['vibra','Vibração'],['canhoto','Canhoto']]){U.txt(n,10,y+5,T.claro);U.botao('cfg:'+k,72,y,38,17,s.cfg[k]?'Sim':'Não',{pri:!!s.cfg[k]});y+=24;}y+=8;if(jogo&&s.els.length){U.botao('hab',10,y,100,17,'Poderes'+(s.pts?' +'+s.pts:''));y+=23;}if(jogo)U.botao('titulo',10,y,100,17,'Sair para o início');U.botao('volta',30,H-26,60,17,'Voltar',{pri:1});}
  // ---------- volta principal ----------
  passo(){this.t++;this.tt++;this.som?.passo();this['passa_'+this.tela]?.();}
  desenha(){this['des_'+this.tela]();if(this.tt<8&&this.tela!=='jogo')this.P.apaga(1-this.tt/8);this.P.mostra();}
  volta(){if(this.tela==='historia'){this.H_.pula();return true;}if(this.tela==='jogo'){const c=this.Jn.conv;if(c){if(!c.o.ops)c.toque();return true;}this.vai('pausa',{de:'jogo'});return true;}if(this.tela==='fogueira'){this.vai('jogo');return true;}if(this.tela==='pausa'||this.tela==='habilidades'){this.clica('volta');return true;}return false;}
}
window.App=App;
})();
