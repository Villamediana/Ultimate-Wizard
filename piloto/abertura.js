// ABERTURA — a história animada, toda vista de cima, no mesmo motor do jogo.
(function(){
'use strict';
const N=window.Nucleo,W=192,H=288,L=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);};
const R=Math.random;
class Abertura{
  constructor(cv){this.P=new Palco(cv,W,H);this.cenas=this.monta();this.total=this.cenas.reduce((a,c)=>a+c.d,0);this.toca=false;this.vai(0);}
  vai(i){this.i=i;this.t=0;this.P.part=[];const P=this.P;P.estrelas=false;P.escuro=null;P.pulso=1;P.vivo=1.15;P.cam=[0,0];P.vazio=[8,6,14];this.r='fogo';this.f=null;this.s={};this.cenas[i].ini?.(P,this.s,this);this.aoMudar?.(i);}
  tempo(){let a=0;for(let i=0;i<this.i;i++)a+=this.cenas[i].d;return a+this.t;}
  passo(){const c=this.cenas[this.i];this.t+=1/30;this.P.t+=1/30;if(this.t>=c.d){if(this.i<this.cenas.length-1)this.vai(this.i+1);else{this.toca=false;this.t=c.d-.04;this.acabou?.();return;}}this.cenas[this.i].anda?.(this.P,this.t,this.s,this);this.f?.passo();if(this.f&&(P_=(P_+1)%2)===0)this.f.chao();}
  desenha(){const c=this.cenas[this.i],P=this.P,t=this.t;c.des(P,t,this.s,this);if(this.titulo)0;const e=c.entra??.45,s=c.sai??.45;if(t<e)P.apaga(1-t/e,c.cor0);if(t>c.d-s)P.apaga(1-(c.d-t)/s,c.cor1);if(c.txt)for(const [a,b,x] of c.txt)if(t>a&&t<b)this.legenda(x,cl((t-a)/.4)*cl((b-t)/.4));P.mostra();}
  legenda(x,a){const l=[];let c='';for(const p of x.split(' ')){if(this.P.larg((c+' '+p).trim())>W-22){l.push(c);c=p;}else c=(c+' '+p).trim();}l.push(c);l.forEach((q,i)=>this.P.texto(q,W/2,H-24-(l.length-1-i)*15,[250,240,216],{meio:1,a}));}
  // gente andando: escolhe direção e quadro pela distância percorrida
  gente(P,n,x,y,vx,vy,d,o={}){const [k,esp]=Arte.lado(vx,vy),q=o.q!=null?o.q:k*(o.por||8)+(Math.floor(d/3)&7);P.sombra(n,q,x,y,{esp});P.boneco(n,q,x,y,{esp,...o});}
  brilhoFogo(P,x,y,k,c=[1.1,.55,.2]){P.luz(x,y,c[0],c[1],c[2],k);}
  poe(P,rampa){P.ilumina(this.f,.5,rampa);P.pinta(this.f,.5,rampa);}
  monta(){const T=this,DIA=P=>P.clima([1.22,1.06,.80],[.30,.31,.42],[-.5,.62,.6]),C=[];
  // ---------------- a vila
  C.push({n:'A vila',d:6,txt:[[.8,5.4,'Uma cidade comum, em dia de feira.']],
    ini(P,s,A){DIA(P);A.f=new N.Fluido(120,240);A.f.it=6;s.ch=[[34,107],[84,86],[81,122],[156,72],[222,75],[174,122],[219,122],[40,179],[176,179],[219,181],[41,272],[173,304],[41,304]];s.g=[...Array(16)].map((_,i)=>({x:112+R()*16,y:R()*480,v:(i%2?1:-1)*(5+R()*4),c:[[.75,.22,.18],[.25,.42,.70],[.92,.86,.72],[.36,.52,.28]][i%4]}));for(let i=0;i<50;i++){this.fumo(A,s);A.f.passo();}},
    fumo(A,s){for(const [x,y] of s.ch)if(R()<.8)A.f.sopra(x/2,y/2-1,1.7,.10+R()*.12,-.34,N.VAPOR,.30,.5);},
    anda(P,t,s,A){this.fumo(A,s);for(const g of s.g){g.y+=g.v/30;if(g.y<150)g.y=480;if(g.y>482)g.y=152;}},
    des(P,t,s,A){P.fundo('vila',24,Math.round(L(192,64,sv(0,6.6,t))));P.nuvem(t);A.poe(P);for(const g of s.g){const a=(g.y*.8|0)%2;P.ponto(g.x+2,g.y+1,[.1,.08,.1],.4);P.ponto(g.x+1,g.y+1,[.1,.08,.1],.5);for(let j=0;j<4;j++)for(let i=0;i<2;i++)if(!(j===3&&i===a))P.ponto(g.x+i,g.y-3+j,j?g.c:[.88,.66,.48]);}
      for(let i=0;i<7;i++){const x=20+t*30+((i*37)%50),y=330-t*46+((i*23)%40),w=Math.sin(t*11+i*2)>0?1:0;for(const k of [-2,-1,0,1,2]){P.ponto(x+k+16,y+22+(Math.abs(k)>1?w:0),[.05,.05,.1],.28);P.ponto(x+k,y-(Math.abs(k)===2?w*2:Math.abs(k)===1?1:0),[.14,.11,.16]);}}}});
  // ---------------- o mercado
  C.push({n:'O mercado',d:16.4,
    ini(P,s,A){DIA(P);A.f=new N.Fluido(160,350);A.f.it=6;s.x=164;s.y=676;s.d=0;s.vx=0;s.vy=-1;
      s.v=[['vende1',51,624],['vende2',269,609],['vende3',51,518],['vende1',269,503],['vende2',51,412],['vende3',269,398]];
      s.g=[['homem1',122,470,0,-19],['mulher1',206,470,0,21],['homem2',196,690,0,-27],['mulher2',124,560,0,17],['velho',232,560,-9,-12],['mulher2',212,360,-24,10],['homem1',-10,346,30,0],['mulher1',300,366,-24,0],['homem2',118,384,0,24],['crianca',250,440,-46,-18],['crianca',262,452,-46,-18]].map(([n,x,y,vx,vy])=>({n,x,y,vx,vy,d:R()*40}));},
    anda(P,t,s,A){const pare=t>7.7&&t<10.1,al=t<7.7?[160,366]:t<11.4?[160,300]:[160,150];if(!pare){const dx=al[0]-s.x+Math.sin(t*.9)*9,dy=al[1]-s.y,m=Math.hypot(dx,dy);if(m>1){const v=(t<7.7?41:44)/30;s.vx=L(s.vx,dx/m,.2);s.vy=L(s.vy,dy/m,.2);s.x+=dx/m*v;s.y+=dy/m*v;s.d+=v;}s.par=false;}else s.par=true;
      for(const g of s.g){g.x+=g.vx/30;g.y+=g.vy/30;g.d+=Math.hypot(g.vx,g.vy)/30;}s.cx=-150+(t-3.4)*78;
      if(s.cx>-120&&s.cx<440){if(R()<.7)A.f.sopra((s.cx-52)/2,163,2.4,-.35,-.12,N.TERRA,.24,.4);if(R()<.4)A.f.sopra((s.cx+50)/2,163,1.6,-.3,-.1,N.TERRA,.16,.4);}
      if(t>9)for(const [x,y] of [[76,51],[315,51]])A.f.sopra(x/2,y/2,1.9,.12,-.36,N.VAPOR,.28,.5);},
    des(P,t,s,A){const cy=cl(s.y-168,0,412),cx=cl(s.x-W/2+Math.sin(t*.5)*3,0,128);P.fundo('mercado',cx,cy);P.escuro=y=>y<205?.72:1;
      const b=[];for(const [n,x,y] of s.v)b.push([y,()=>{const q=(t*5+x)|0;P.boneco(n,q%6,x,y-1);}]);for(const g of s.g)b.push([g.y,()=>A.gente(P,g.n,g.x,g.y,g.vx,g.vy,g.d)]);
      if(s.cx>-140&&s.cx<470)b.push([318,()=>{const q=((s.cx/5.4)|0)&7;P.sombra('carroca',q<0?q+8:q,s.cx,318);P.boneco('carroca',(q+8)&7,s.cx,318);}]);
      b.push([s.y,()=>{if(s.par){P.sombra('garoto',48,s.x,s.y);P.boneco('garoto',48+((t*1.4|0)&1),s.x,s.y);}else A.gente(P,'garoto',s.x,s.y,s.vx,s.vy,s.d,{por:10});}]);
      b.sort((a,c)=>a[0]-c[0]);for(const [,f] of b)f();A.poe(P);P.particulas(1/30);}});
  // ---------------- o beco
  const beco=P=>{P.clima([1.05,.92,.74],[.25,.24,.40],[-.4,.62,.62]);P.brilho=[.9,.62,1.25];P.escuro=y=>.50+.62*sv(200,380,y);};
  C.push({n:'O beco',d:10.2,txt:[[4.4,7.6,'Alguma coisa brilhava lá no fundo.']],
    ini(P,s,A){beco(P);A.r='roxo';A.f=new N.Fluido(96,215);A.f.it=8;s.y=412;s.x=98;s.d=0;},
    anda(P,t,s,A){s.par=t>3.9&&t<5.0||s.y<=104;if(!s.par){const v=(t<3.9?43:47)/30;s.y-=v;s.d+=v;s.x+=Math.sin(s.y*.03)*.12;}if(s.y<=105&&!s.t0)s.t0=t;if(R()<.5)A.f.sopra(54+R()*3,45,1.6,(R()-.5)*.3,-.28,N.FOGO,.16+.10*Math.sin(t*3),.4);},
    des(P,t,s,A){P.fundo('beco',0,cl(s.y-196,0,142));const k=.62+.38*Math.sin(t*3.1);P.pulso=.6+.8*k;P.luz(110,92,.8,.48,1.5,10+k*10);P.boneco('runa_p',0,110,98);
      if(s.t0){const u=cl((t-s.t0)/1.1);P.boneco('garoto_runa',Math.min(3,u*4|0),s.x,s.y);}else if(s.par){P.sombra('garoto',48,s.x,s.y);P.boneco('garoto',48,s.x,s.y);}else A.gente(P,'garoto',s.x,s.y,0,-1,s.d,{por:10});A.poe(P,'roxo');}});
  // ---------------- a runa
  C.push({n:'A runa',d:5,cor1:[226,206,255],sai:.55,txt:[[.6,2.9,'Uma pedra. Uma runa.']],
    ini(P,s,A){P.clima([.62,.56,.66],[.24,.22,.36],[-.4,.62,.62]);P.brilho=[.85,.62,1.2];A.r='roxo';A.f=new N.Fluido(96,144);A.f.it=8;},
    anda(P,t,s,A){for(let i=0;i<2;i++){const a=R()*6.28;A.f.sopra(48+Math.cos(a)*15,72+Math.sin(a)*12,2.2,Math.cos(a+1.4)*.7,Math.sin(a+1.4)*.6-.15,N.FOGO,.10+.10*sv(0,4,t),.5);}if(t>3.75){for(let i=0;i<64;i+=4)A.f.sopra(48+N.DX[i]*10,70+N.DY[i]*8,4,N.DX[i]*4,N.DY[i]*4,N.FOGO,.6,.9);}},
    des(P,t,s,A){const k=.5+.5*Math.sin(t*3.4),q=sv(0,3.7,t);P.pulso=.55+.6*k+q*.6+(t>3.7?2:0);P.fundo('chao_perto',0,0);P.luz(96,140,.7,.42,1.3,5+k*5+q*9);P.boneco('runa_g',0,96,186,{frente:99,claro:1.05});const u=sv(1.7,3.65,t);if(t>1.6)P.boneco('mao',u<.7?0:u<.95?1:2,L(-62,28,u),L(268,196,u),{frente:200,claro:1.2});A.poe(P,'roxo');}});
  // ---------------- a visão
  const campo=(P,k=1)=>{P.clima([.62*k,.40*k,.46*k],[.24,.13,.26],[-.4,.62,.62]);P.brilho=[.62,.36,1.0];};
  C.push({n:'A visão',d:4,cor0:[226,206,255],entra:.7,sai:.2,
    ini(P,s,A){campo(P);A.f=new N.Fluido(120,170);A.f.it=9;s.s=[...Array(14)].map((_,i)=>{const a=i/14*6.283+.2;return{a,r:116+(i%3)*20,x:0,y:0,z:0,vz:0,d:R()*30};});},
    anda(P,t,s,A){for(const g of s.s){if(t<1.75)g.r-=48/30;else{if(!g.v){g.v=130+R()*70;g.vz=70+R()*40;}g.r+=g.v/30;g.v*=.965;g.z=Math.max(0,g.z+g.vz/30);g.vz-=190/30;}g.x=120+Math.cos(g.a)*g.r;g.y=184+Math.sin(g.a)*g.r*.86;g.d+=48/30;}
      if(t>1.2&&t<1.7)for(let i=0;i<64;i+=4)A.f.sopra(60+N.DX[i]*9,86+N.DY[i]*7,2.5,-N.DY[i]*1.6,N.DX[i]*1.6,N.FOGO,.30,.6);if(t>1.7&&t<2.15)for(let i=0;i<64;i+=2)A.f.sopra(60+N.DX[i]*11,86+N.DY[i]*9,5,N.DX[i]*6.4,N.DY[i]*6,N.FOGO,.85,1);},
    des(P,t,s,A){const q=t>1.7&&t<2.6?(2.6-t)*5:0;P.fundo('campo',24+(R()-.5)*q,40+(R()-.5)*q);const b=s.s.map(g=>[g.y,()=>{const vx=-Math.cos(g.a),vy=-Math.sin(g.a),[k,esp]=Arte.lado(t<1.75?vx:vx,t<1.75?vy:vy);if(t<1.75){const f=k*6+((g.d/4|0)%6);P.sombra('soldado',f,g.x,g.y,{esp});P.boneco('soldado',f,g.x,g.y,{esp});}else{P.mancha(g.x,g.y,8,4,.5);P.boneco('soldado',30+k,g.x,g.y,{esp,z:g.z,frente:40});}}]);b.push([186,()=>{P.mancha(120,186,13,7,.45);P.boneco('arquimago',(t*7|0)%6,120,186);}]);b.sort((a,c)=>a[0]-c[0]);for(const [,f] of b)f();P.luz(108,150,1.1,.6,.3,1.3);A.poe(P,'roxo');}});
  C.push({n:'A visão',d:3.6,entra:.25,sai:.25,parte:1,
    ini(P,s,A){P.clima([.16,.17,.30],[.17,.18,.34],[-.4,.62,.62]);P.brilho=[1,.62,.26];P.vivo=1;s.m=[...Array(11)].map((_,i)=>({x:120+(i*29)%84,y:560+(i*17)%90+(i>6?40:0),d:R()*30,v:56+R()*8}));s.x=160;s.y=470;},
    anda(P,t,s){s.y-=60/30;s.x+=Math.sin(t*2.2)*.5;for(const m of s.m){m.y-=m.v/30;m.d+=m.v/30;}},
    des(P,t,s,A){P.fundo('mercado',64,cl(s.y-96,0,412));const b=s.m.map(m=>[m.y,()=>{const k=4*8+((m.d/3|0)&7);P.sombra('tocha',k,m.x,m.y,{f:.6});P.boneco('tocha',k,m.x,m.y);P.luz(m.x+8,m.y-30,1.2,.62,.22,5+R()*1.5);if(R()<.4)P.solta({x:m.x+6+R()*4,y:m.y-40,vx:(R()-.5)*8,vy:-10-R()*20,v:.3+R()*.4,r:1,gg:.66,b:.2,f:3});}]);b.push([s.y,()=>{const k=4*20+4+((t*13|0)&7);P.boneco('magoG2',k,s.x,s.y,{cor:4});}]);b.sort((a,c)=>a[0]-c[0]);for(const [,f] of b)f();P.ilumina();P.pinta();P.particulas(1/30);}});
  C.push({n:'A visão',d:4.2,entra:.25,sai:.12,parte:1,
    ini(P,s,A){campo(P,.8);A.f=new N.Fluido(120,170);A.f.it=9;},
    anda(P,t,s,A){if(t<.5)return;A.f.sopra(60+Math.sin(t*9)*.6,66,4.6,Math.sin(t*5)*.5,5.2,N.FOGO,.9,1);A.f.sopra(60+Math.sin(t*8)*.6,118,4.4,Math.sin(t*4)*.4,-5.2-t*.35,N.AGUA,.9,1);},
    des(P,t,s,A){const q=t>1?1.6:0;P.fundo('campo',24+(R()-.5)*q,44+(R()-.5)*q);P.mancha(120,126,13,7,.45);P.boneco('arquimago',t<.5?0:6+((t*8|0)%6),120,126);P.mancha(120,262,11,6,.45);P.boneco('irmao',t<.5?(t*9|0)%8:8+((t*8|0)%6),114,262);P.luz(120,200,.5,.7,1.1,2+Math.sin(t*20)*.5);A.poe(P,'roxo');}});
  C.push({n:'A visão',d:3.2,entra:.12,sai:.5,parte:1,cor1:[226,206,255],
    ini(P,s,A){campo(P,.62);A.f=new N.Fluido(120,170);A.f.it=9;s.c=[];},
    anda(P,t,s,A){if(t>1.15&&t<2.6){for(let i=0;i<64;i+=5)A.f.sopra(60+N.DX[i]*4,82+N.DY[i]*4,3.4,N.DX[i]*3.4,N.DY[i]*3.2,N.FOGO,.42,.7);if(s.c.length<9&&R()<.5)s.c.push({a:R()*6.283,r:0});}for(const c of s.c){c.r+=150/30;}},
    des(P,t,s,A){const u=sv(.25,.8,t),q=t>.8&&t<1.3?2.4:0;P.fundo('campo',24+(R()-.5)*q,40+(R()-.5)*q);P.mancha(120,186,13,7,.45);P.boneco('arquimago',t<.8?12:Math.min(15,12+((t-.8)*5|0)),120,186,{z:sv(1,2.6,t)*10});P.mancha(112,226,11,6,.45);P.boneco('irmao',t<.3?14:t<.7?15:16,108,L(262,222,u));P.luz(120,160,1,.75,1.5,t>.8?3+t*2:.6);A.poe(P,'roxo');for(const c of s.c)for(let i=0;i<14;i++){const r=c.r-i*2.2;if(r>0)P.ponto(120+Math.cos(c.a)*r,164+Math.sin(c.a)*r*.9,i<3?[1,.96,1]:[.72,.48,1],1-i/16);}}});
  C.push({n:'A visão',d:4,entra:.7,sai:.4,parte:1,cor0:[226,206,255],txt:[[.9,3.6,'“Termine o que eu comecei.”']],
    ini(P,s){P.clima([.40,.28,.50],[.15,.08,.20],[-.2,.8,.4]);P.vazio=[6,3,10];P.estrelas=false;P.brilho=[1.3,.92,.40];},
    des(P,t,s,A){P.fundo('vila',0,2000);P.cam=[0,0];P.pulso=.55+.55*sv(.3,2.2,t)+.12*Math.sin(t*9);const d=sv(2.6,4,t);P.boneco('rosto',0,96,176,{frente:9999,corte:d*.9});if(d>0)for(let k=0;k<3;k++)A.P.esfarela('rosto',0,96,176,d*.9-.02,d*.9,(x,y,r,g,b)=>{if(R()<.22)P.solta({x,y,vx:(R()-.5)*30,vy:-20-R()*50,v:.5+R()*.7,r:r+.3,gg:g+.12,b:b+.45,f:3});});P.ilumina();P.pinta();P.particulas(1/30);}});
  C.push({n:'A visão',d:3.4,entra:.35,sai:.4,parte:1,txt:[[.3,3,'Metade dele caiu do céu, em pedaços.']],
    ini(P,s){P.clima([.20,.22,.38],[.19,.21,.40],[-.4,.62,.62]);P.brilho=[1,.7,.3];s.c=[[40,.0,150,210],[190,.35,60,330],[120,.7,126,268],[30,1.2,30,150],[210,1.5,190,250]];},
    des(P,t,s){P.fundo('vila',24,110);P.nuvem(t+40);s.c.forEach(([x0,a,x1,y1])=>{const u=cl((t-a)/.9);if(u<=0)return;const x=L(x0-60,x1,u),y=L(20,y1,u);if(u<1)P.luz(x,y,.8,.5,1.4,9);else P.luz(x1,y1,.8,.5,1.4,Math.max(0,34-(t-a-.9)*30));s.p=[x,y];});P.ilumina();P.pinta();s.c.forEach(([x0,a,x1,y1])=>{const u=cl((t-a)/.9);if(u<=0||u>=1)return;const X0=x0-60;for(let i=0;i<150;i++){const v=u-i*.0026;if(v<0)break;const c=i<14?[1,.97,1]:i<60?[.80,.62,1]:[.52,.30,.86],X=L(X0,x1,v),Y=L(20,y1,v);P.ponto(X,Y,c,1-i/152);P.ponto(X+1,Y,c,1-i/152);if(i<20){P.ponto(X,Y-1,c,.9);P.ponto(X+1,Y-1,c,.9);}}});P.particulas(1/30);}});
  // ---------------- sumiu
  C.push({n:'O sumiço',d:7,cor0:[226,206,255],entra:.6,sai:.7,txt:[[4.4,6.6,'As roupas ficaram. Ele, não.']],
    ini(P,s,A){beco(P);A.f=new N.Fluido(96,215);A.f.it=9;s.k=0;},
    anda(P,t,s,A){if(t<3.4){A.f.gira(49,46,18,3.4*sv(0,1.2,t),1.1);for(let i=0;i<3;i++){const a=((t*200+i*21)|0)&63;A.f.sopra(49+N.DX[a]*11,46+N.DY[a]*9,2.4,0,0,N.FOGO,.30*sv(0,1,t),0);}}
      const d=sv(1.2,3.2,t);if(d>s.k){A.P.esfarela('garoto_runa',6+((t*6|0)%4),98,104,s.k,d,(x,y,r,g,b)=>A.P.solta({x,y,vx:(R()-.5)*50,vy:(R()-.5)*50-10,v:1.3,r:r*.6+.35,gg:g*.6+.25,b:b*.6+.5,puxa:[110,90],fo:520,gi:150,f:6,s:1}),{z:10+4*Math.sin(t*3)});s.k=d;}},
    des(P,t,s,A){P.fundo('beco',0,0);const l=t<3.3?1:Math.max(0,1-(t-3.3)/1.1),k=.7+.3*Math.sin(t*9);P.pulso=l*(1.2+k);P.luz(110,90,.8,.48,1.5,l*(8+k*7+sv(2.6,3.3,t)*14));P.boneco('runa_p',0,110,98,{corte:t>4.3?cl((t-4.3)/.5):0});const c=sv(1.9,2.7,t);if(c>0){P.mancha(98,106,14,7,.6);P.boneco('roupas',0,98,107,{z:(1-c)*16,corte:c<1?.35:0});}if(s.k<.98){P.mancha(98,104,8,5,.6);P.boneco('garoto_runa',6+((t*6|0)%4),98,104,{z:10+4*Math.sin(t*3),corte:s.k});}A.poe(P,'roxo');P.particulas(1/30);}});
  // ---------------- a sala
  C.push({n:'A sala',d:17,entra:1.1,sai:.6,txt:[[1.6,5.2,'Fora do tempo e do espaço. Quem entra só sai quando for o melhor.'],[9.5,12,'A runa escolheu: fogo.']],
    ini(P,s,A){Sala.climaSala(P);P.vivo=1.25;s.l=[0,0,0,0,0,0];A.f=new N.Fluido(144,208);A.f.it=9;s.cy=96;s.k=.12;s.r=null;},
    anda(P,t,s,A){const or=[4,5,2,3,0,1];or.forEach((q,i)=>{if(t>2+i*.42)s.l[q]=Math.min(1,s.l[q]+.08);});s.k=L(.35,1,sv(2,5,t));
      if(t>9.1&&t<10.2)for(let i=0;i<64;i+=4)A.f.sopra(72+N.DX[i]*6,107+N.DY[i]*5,3.4,N.DX[i]*3.6-N.DY[i]*2.2,N.DY[i]*3.4+N.DX[i]*2.2,N.FOGO,.60,.8);
      if(t>13.4){const T=Arte.a.t,q=(m,x,y)=>{for(let i=0;i<70;i++){const a=(R()*m.w)|0,b=(R()*m.h)|0;if(m.m[b*m.w+a])A.f.sopra((P.cam[0]+x+a)/2,(P.cam[1]+y+b)/2,1.5,(R()-.5)*.5,-.7-R()*.6,N.FOGO,.19,.35);}};q(T.ultimate,24,84);q(T.wizard,38,118);}},
    des(P,t,s,A){const vy=t<10.6?96:L(96,8,sv(10.6,12.6,t));P.fundo('arena',48,vy);P.escuro=()=>s.k;P.pulso=.35+.65*sv(3.4,6,t)+(t>9&&t<10?1.2:0);Sala.braseiros(P,A.f,t,1,s.l);
      const x=144,y=218,cor=t>9.3?0:4;let q=59;if(t>4.2)q=58;if(t>4.8)q=17;if(t>5.4)q=(t*4|0)&3;if(t>9.05&&t<10)q=12;if(t>=10)q=(t*4|0)&3;if(t>10.8)q=80+((t*4|0)&3);P.mancha(x,y,9,5,.5);P.boneco('mago0',q,x,y,{cor});
      // quatro elementos giram em volta e um fica
      const orb=[];if(t>6&&t<9.4){const v=sv(6,6.8,t),g=t<8.3?(t-6)*(t-6)*1.9:(2.3*2.3*1.9)+(1-Math.pow(1-cl((t-8.3)/.7),2))*2.2;for(let i=0;i<4;i++){const a=g+i*Math.PI/2+.36,vivo=t<8.95||i===0,r=t>9?L(1,0,cl((t-9)/.35)):1;if(!vivo)continue;const X=x+Math.cos(a)*30*v*r,Y=y-10+Math.sin(a)*19*v*r;orb.push([X,Y,i]);const c=Sala.COR[i];P.luz(X,Y,c[0],c[1],c[2],1.4);if(R()<.8)P.solta({x:X,y:Y,vx:0,vy:-4,v:.4,r:c[0],gg:c[1],b:c[2],f:2});}}
      if(t>11.6){const yy=L(70,96,sv(11.6,13.2,t));P.mancha(x,yy,9,5,.5);P.boneco('mago2',t<13.2?4+((t*9|0)&7):(t*4|0)&3,x,yy,{cor:7,claro:t<12.2?L(.3,1.25,cl((t-11.6)/.6)):1.25});}
      A.poe(P,'fogo');Sala.FOGOS.forEach(([a,b],i)=>{if(s.l[i]>.1)Sala.fogueira(P,a,b+1,t+i*3,s.l[i]);});P.particulas(1/30);for(const [X,Y,i] of orb)P.carimbo('pedras',i,X-P.cam[0],Y-P.cam[1],{cor:Sala.COR[i],e:1.2,m:1.1});
      if(t>13.2){const a=cl((t-13.2)/.8);P.titulo('ultimate',24,84,a);P.titulo('wizard',38,118,a);}}});
  return C;}
}
let P_=0;window.Abertura=Abertura;
})();
