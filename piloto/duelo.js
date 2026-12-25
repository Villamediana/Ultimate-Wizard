// DUELO — tela do piloto: controles, câmera, sala e regras de progressão do teste.
(function(){
'use strict';
const N=window.Nucleo,E=2;let W=144,H=216;
const COR=[[1,.56,.18],[.36,.68,1],[.66,.96,.84],[.86,.66,.36]],NOME=['Fogo','Água','Ar','Terra'],MAN=[0,1,2,3];
const COMBO=['Vapor','Fornalha','Lava','Gelo','Lama','Areia'];
const climaSala=P=>{P.clima([.46,.40,.46],[.21,.19,.30],[-.4,.62,.62]);P.brilho=[.58,.30,.13];P.vazio=[9,6,15];P.estrelas=true;};
const FOGOS=[[62,55],[226,55],[28,203],[260,203],[57,354],[232,354]];
function braseiros(P,f,t,k=1,l=[1,1,1,1,1,1]){FOGOS.forEach(([x,y],i)=>{if(!l[i])return;P.luz(x,y-6,2.6*k,1.3*k,.45*k,l[i]);if(Math.random()<.55*l[i])P.solta({x:x-5+Math.random()*10,y:y-4,vx:(Math.random()-.5)*7,vy:-16-Math.random()*20,v:.35+Math.random()*.55,r:1,gg:.55+Math.random()*.35,b:.18,l:.10,f:3});});}
function fogueira(P,x,y,t,k=1){const px=P.px,[cx,cy]=P.cam;for(let j=0;j<17;j++)for(let i=-8;i<=8;i++){const h=j/16,n=Arte.ruido((i+30)*.30,(j*.34+t*7.5)),w=(1-h)*7.5+1,d=Math.abs(i+Math.sin(t*5+j*.5)*h*2.2)/w,v=(1-d*d)*(1.25-h*1.05)-(1-n)*.75*(.35+h);if(v*k<.12)continue;const c=v>.80?[1,.95,.76]:v>.55?[1,.80,.36]:v>.32?[.96,.50,.14]:[.70,.20,.07];P.ponto(x+i,y-j,c,v<.2?.6:1);}}
function mago(P,m,D,o={}){ // escolhe quadro e lado
  const x=m.x*E,y=m.y*E,mir=m.conj>2||D.m[0]===m||true;const dx=N.DX[m.mira],dy=N.DY[m.mira];let [k,esp]=Arte.lado(m.anda&&m.conj<2?m.vx*2+dx*.35:dx,m.anda&&m.conj<2?m.vy*2+dy*.35:dy);let q;
  if(m.hp<=0){q=17+Math.min(2,m.cai>>3);if(m.cai>16){k=2;}}else if(m.golpe>2)q=16;else if(m.conj>3)q=13+((D.t>>2)%3);else if(m.conj>0)q=12;else if(m.anda)q=4+((D.t*.42|0)&7);else q=(D.t>>3)&3;
  P.sombra('mago'+m.modelo,k*20+q,x,y,{esp,sx:.45,sy:.32});P.boneco('mago'+m.modelo,k*20+q,x,y,{esp,cor:o.cor??m.cor,frente:3,claro:o.claro});}
class Jogo{
  constructor(cv,w,h){if(w){W=w;H=h;}this.cv=cv;this.P=new Palco(cv,W,H);this.cx=72;this.cy=100;climaSala(this.P);this.t=0;this.treme=0;this.modo='demo';this.desc=new Set();this.aoDescobrir=()=>{};this.aoMudar=()=>{};this.teclas={};this.dedo={};this.lan=0;this.gir=0;this.el=0;this.meus=[0];this.fase=0;this.falas=[];this.freia=0;this.demo();this.liga();}
  demo(){this.modo='demo';this.D=new N.Duelo({semente:(Math.random()*1e6)|0,a:{els:[0,2],modelo:0,cor:0},b:{els:[1,3],modelo:1,cor:1},botA:true,nivel:2});this.aoMudar();}
  comeca(livre){this.livre=livre;this.fase=0;this.meus=livre?[0,1,2,3]:[(Math.random()*4)|0];this.el=this.meus[0];this.rolagem=livre?0:52;this.monta();}
  monta(){const f=this.fase,ot=[0,1,2,3].filter(e=>!this.meus.includes(e));let el;if(this.livre)el=[[1,2],[0,3],[0,1,2,3]][f%3];else if(f==0)el=[ot[(Math.random()*ot.length)|0]];else if(f==1)el=ot.slice(0,2);else el=[0,1,2,3];
    this.D=new N.Duelo({semente:(Math.random()*1e6)|0,a:{els:this.meus,modelo:0,cor:this.meus[0]},b:{els:el,modelo:1+f%3,cor:f>=2?5:el[0],forca:1},nivel:1+f});this.modo='entra';this.tm=0;this.aoMudar();}
  liga(){const cv=this.cv,pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];};
    addEventListener('keydown',e=>{if(this.modo==='demo'||e.target.matches?.('input,textarea'))return;const k=e.key.toLowerCase();if('1234'.includes(k)&&this.meus.includes(k-1))this.el=k-1;if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)){this.teclas[k]=1;e.preventDefault();}if(k===' '&&this.modo==='joga')this.lan=1;});addEventListener('keyup',e=>{this.teclas[e.key.toLowerCase()]=0;});
    cv.addEventListener('pointerdown',e=>{const [x,y]=pos(e);if(this.modo==='demo')return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch{}
      if(this.modo==='rouba'){const i=this.D.m[1].els.filter(k=>!this.meus.includes(k)),n=i.length;i.forEach((k,j)=>{if(Math.abs(x-(W/2+(j-(n-1)/2)*42))<20&&Math.abs(y-104)<24)this.rouba(k);});return;}
      if(this.modo==='fim'&&this.tm>20){if(this.venceu)this.fase++;this.monta();return;}
      if(y>H-34){const n=4,i=Math.floor((x-(W/2-62))/31);if(i>=0&&i<4&&this.meus.includes(i)){this.el=i;return;}}
      const toque=e.pointerType!=='mouse',an=toque&&x<W*.46;this.dedo[e.pointerId]={x0:x,y0:y,x,y,t:performance.now(),anda:an,toque,gira:0,la:null,px:x,py:y,dir:e.button===2};if(e.button===2)this.gir=1;});
    cv.addEventListener('pointermove',e=>{const d=this.dedo[e.pointerId];const [x,y]=pos(e);this.mouse=[x,y];if(!d)return;d.x=x;d.y=y;const dx=x-d.px,dy=y-d.py;if(dx*dx+dy*dy>9){const a=Math.atan2(dy,dx);if(d.la!=null){let g=a-d.la;while(g>Math.PI)g-=6.2832;while(g<-Math.PI)g+=6.2832;d.gira=d.gira*.97+g;}d.la=a;d.px=x;d.py=y;if(Math.abs(d.gira)>5.4&&!d.anda&&!d.feito){d.feito=1;this.gir=1;}}});
    const fim=e=>{const d=this.dedo[e.pointerId];if(!d)return;delete this.dedo[e.pointerId];if(d.anda||d.feito||d.dir)return;const dt=performance.now()-d.t,l=Math.hypot(d.x-d.x0,d.y-d.y0);if(dt<260&&(l>10||!d.toque||dt<160)){this.lan=1;if(d.toque&&l>10)this.mlan=N.angulo(d.x-d.x0,d.y-d.y0);}};
    cv.addEventListener('pointerup',fim);cv.addEventListener('pointercancel',fim);cv.addEventListener('contextmenu',e=>{if(this.modo!=='demo')e.preventDefault();});}
  rouba(k){this.meus.push(k);this.meus.sort();this.el=k;this.roubou=k;this.modo='fim';this.tm=0;this.venceu=true;this.aoMudar();}
  entrada(){const e=N.nada(),m=this.D.m[0],o=this.D.m[1],T=this.teclas;let x=(T.d||T.arrowright?1:0)-(T.a||T.arrowleft?1:0),y=(T.s||T.arrowdown?1:0)-(T.w||T.arrowup?1:0);e.el=this.el;let mira=N.angulo(o.x-m.x,o.y-m.y);
    for(const i in this.dedo){const d=this.dedo[i],dx=d.x-d.x0,dy=d.y-d.y0,l=Math.hypot(dx,dy);if(d.anda){if(l>5){x=dx;y=dy;}}else{if(d.toque){if(l>7)mira=N.angulo(dx,dy);}else mira=N.angulo((d.x+this.P.cam[0])/E-m.x,(d.y+this.P.cam[1])/E-(m.y-6));if(performance.now()-d.t>150&&!d.feito&&!d.dir)e.seg=1;}}
    if(this.mouse&&!Object.values(this.dedo).some(d=>d.toque)&&this.lan)mira=N.angulo((this.mouse[0]+this.P.cam[0])/E-m.x,(this.mouse[1]+this.P.cam[1])/E-(m.y-6));
    if(x||y)e.mov=(((N.angulo(x,y)+2)>>2)%16)+1;if(this.lan&&this.mlan!=null){mira=this.mlan;}e.mira=mira;e.lan=this.lan;e.gir=this.gir;this.lan=this.gir=0;this.mlan=null;return e;}
  passo(){this.t+=1/30;this.tm=(this.tm||0)+1;const D=this.D;
    if(this.freia>0){this.freia--;if(this.freia%3)return;}
    if(this.modo==='entra'){if(this.rolagem>0){this.rolagem--;if(this.rolagem===0)this.tm=30;}else if(this.tm>54){this.modo='joga';}D.t++;return;}
    if(this.modo==='rouba'||this.modo==='fim'){D.passo();return;}
    const ev=D.passo(this.modo==='joga'?this.entrada():undefined);
    for(const v of ev){if(v.t==='estoura'){this.treme=Math.max(this.treme,v.el===3?4:3);for(let i=0;i<16;i++){const a=Math.random()*6.28,s=30+Math.random()*90,c=COR[v.el];this.P.solta({x:v.x*E,y:v.y*E,vx:Math.cos(a)*s,vy:Math.sin(a)*s,v:.25+Math.random()*.5,r:c[0],gg:c[1],b:c[2],l:v.el===0?.12:0,arr:.05,s:Math.random()<.3?2:1});}}
      if(v.t==='desaba')for(let i=0;i<9;i++)this.P.solta({x:v.x*E-6+Math.random()*12,y:v.y*E-Math.random()*9,vx:(Math.random()-.5)*60,vy:-20-Math.random()*40,g:160,v:.5+Math.random()*.3,r:.5,gg:.42,b:.4,s:2});
      if(v.t==='golpe')this.treme=Math.max(this.treme,3);
      if(v.t==='combo'&&!this.desc.has(v.k)){if(this.modo==='joga'){this.desc.add(v.k);this.freia=26;this.falas=[{t:COMBO[v.k],v:80}];this.aoDescobrir(v.k);}}
      if(v.t==='fim'){this.freia=50;this.treme=6;}}
    if(D.fim>=0&&D.t-D.tfim>46){if(this.modo==='demo')this.demo();else{this.venceu=D.fim===0;const nov=D.m[1].els.filter(k=>!this.meus.includes(k));this.roubou=null;if(this.venceu&&nov.length&&!this.livre)this.modo='rouba';else this.modo='fim';this.tm=0;this.aoMudar();}}}
  desenha(){const P=this.P,D=this.D,f=D.f;P.t=this.t;const s=this.treme;if(this.treme>0)this.treme-=.6;this.camera();P.fundo('arena',this.cx+(s>0?(Math.random()-.5)*s:0),this.cy+(s>0?(Math.random()-.5)*s:0));braseiros(P,f,this.t);
    for(const b of D.blocos)P.bloco(b,b.x*E,b.y*E);
    for(const m of D.m)if(m.fol!=null)P.mancha(m.x*E,m.y*E,9,5,.5);
    for(const p of D.proj)if(p.el===3)P.bola(p.x*E,p.y*E+8,6,9);
    const [a,b]=D.m;for(const m of D.m)mago(P,m,D);
    // fagulhas nascem do próprio fogo
    const F=f.q[0];for(let i=0;i<40;i++){const x=(Math.random()*N.AW)|0,y=(Math.random()*N.AH)|0,c=y*N.AW+x;if(F[c]>.3)P.solta({x:x*E,y:y*E,vx:f.u[c]*30,vy:f.v[c]*30-14,v:.3+Math.random()*.8,r:1,gg:.62+Math.random()*.3,b:.25,arr:.06,g:-20,l:.05,f:3});if(f.lava[c]>.5&&Math.random()<.3)P.solta({x:x*E,y:y*E,vx:0,vy:-16,v:.5+Math.random()*.6,r:1,gg:.5,b:.1,g:-8});}
    const V=f.q[2];for(let i=0;i<150;i++){const x=(Math.random()*N.AW)|0,y=(Math.random()*N.AH)|0,c=y*N.AW+x;if(V[c]>.10)P.solta({x:x*E,y:y*E,vx:f.u[c]*30,vy:f.v[c]*30,v:.25+Math.random()*.4,r:.86,gg:.98,b:.96,arr:.35,f:5});}
    P.ilumina(f,1/E);P.pinta(f,1/E);FOGOS.forEach(([x,y],i)=>fogueira(P,x,y+1,this.t+i*3));
    if(D.fim<0&&this.modo!=='entra')D.m.forEach((m,i)=>{const v=Math.max(0,m.hp)/100,c=v>.5?[.98,.92,.76]:v>.25?[1,.66,.24]:[1,.28,.18],l=m.dano>0?1:.86;P.aro(m.x*E,m.y*E,15,9.5,v,c,l);P.aro(m.x*E,m.y*E,12,7.4,m.fol/100,COR[m.el],.8);m.dano=0;});
    P.particulas(1/30,f,1/E);
    if(this.modo==='joga')this.seta();if(this.modo!=='demo')this.pedras();this.letras();P.mostra();}
  // a câmera segue o jogador e se inclina para o rival
  camera(){const [a,b]=this.D.m,lim=(v,m)=>Math.max(-m,Math.min(m,v)),x=a.x*E+lim((b.x-a.x)*E*.5,W/2-26)-W/2,y=a.y*E-10+lim((b.y-a.y)*E*.5,H/2-44)-H/2+(this.modo==='demo'?0:8);const k=this.modo==='entra'&&this.tm<2?1:.10;this.cx+=(Math.max(-4,Math.min(292-W,x))-this.cx)*k;this.cy+=(Math.max(0,Math.min(416-H+(this.modo==='demo'?0:14),y))-this.cy)*k;}
  // seta na borda quando o rival sai da tela
  seta(){const P=this.P,b=this.D.m[1],x=b.x*E-P.cam[0],y=b.y*E-12-P.cam[1];if(x>4&&x<W-4&&y>4&&y<H-4)return;const X=Math.max(7,Math.min(W-8,x)),Y=Math.max(7,Math.min(H-8,y)),a=Math.atan2(y-Y,x-X),c=COR[b.el];for(let i=0;i<6;i++)for(let j=-i;j<=i;j++){const u=3-i,v=j*.8;P.ponto(P.cam[0]+X+Math.cos(a)*u-Math.sin(a)*v,P.cam[1]+Y+Math.sin(a)*u+Math.cos(a)*v,c,1);}}
  pedras(){const P=this.P,rol=this.rolagem>0?(this.rolagem>14?((this.rolagem*this.rolagem/60)|0)%4:this.meus[0]):-1;for(let i=0;i<4;i++){const t=this.meus.includes(i)&&(rol<0||rol===i)||rol===i,s=(rol<0?this.el:rol)===i;P.carimbo('pedras',i,W/2-46.5+i*31,H-15-(s?3:0),{cor:COR[i],e:t?(s?1.15:.75):.10,m:t?1:.42});}}
  letras(){const P=this.P,c=[245,236,214];if(this.modo==='entra'){if(this.rolagem>0)P.texto('A runa escolhe…',W/2,78,c,{meio:1});else{const a=Math.min(1,(this.tm-30)/8);if(this.tm<44)P.texto(this.livre?'Os quatro':NOME[this.meus[0]],W/2,78,COR[this.meus[0]].map(v=>v*255),{meio:1});else P.texto('Duelo '+(this.fase+1),W/2,78,c,{meio:1});}}
    for(const f of this.falas){f.v--;P.texto(f.t,W/2,60,[255,240,200],{meio:1,a:Math.min(1,f.v/14)});}this.falas=this.falas.filter(f=>f.v>0);
    if(this.modo==='rouba'){P.texto('Roube um poder',W/2,66,c,{meio:1});const l=this.D.m[1].els.filter(k=>!this.meus.includes(k));l.forEach((k,j)=>{const x=W/2+(j-(l.length-1)/2)*42,y=104+Math.sin(this.t*2.4+j)*2.5;P.carimbo('pedras',k,x,y,{cor:COR[k],e:1.1});P.texto(NOME[k],x,y+16,COR[k].map(v=>v*255),{meio:1,f:'p'});});}
    if(this.modo==='fim'){const v=this.venceu;P.texto(v?(this.roubou!=null?NOME[this.roubou]+' é seu':this.fase>=2?'Círculo vencido':'Vitória'):'A sala não solta',W/2,74,c,{meio:1});if(this.tm>20)P.texto('toque para seguir',W/2,94,[190,176,160],{meio:1,f:'p'});}}
}
window.Jogo=Jogo;window.Sala={FOGOS,climaSala,braseiros,fogueira,mago,COR,NOME,COMBO,E};
})();
