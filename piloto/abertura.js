// ABERTURA — a história animada, vista de cima, no mesmo motor do jogo. O sonho é abstrato, em cores chapadas.
(function(){
'use strict';
const N=window.Nucleo,W=120,H=180,E=Sala.E,L=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);};
const R=Math.random,LUZ=[232,214,255];let par=0;
class Abertura{
  constructor(cv){this.P=new Palco(cv,W,H);this.fx=new Efeitos();this.cenas=this.monta();this.total=this.cenas.reduce((a,c)=>a+c.d,0);this.toca=false;this.vai(0);}
  vai(i){this.i=i;this.t=0;const P=this.P;P.part=[];this.fx.limpa();P.estrelas=false;P.escuro=null;P.pulso=1;P.vivo=1.2;P.cam=[0,0];P.vazio=[8,6,14];P.brilho=[1,.78,.36];this.f=null;this.s={};this.cenas[i].ini?.(P,this.s,this);this.aoMudar?.(i);}
  tempo(){let a=0;for(let i=0;i<this.i;i++)a+=this.cenas[i].d;return a+this.t;}
  passo(){const c=this.cenas[this.i];this.t+=1/30;this.P.t+=1/30;if(this.t>=c.d){if(this.i<this.cenas.length-1)this.vai(this.i+1);else{this.toca=false;this.t=c.d-.04;this.acabou?.();return;}}this.cenas[this.i].anda?.(this.P,this.t,this.s,this);if(this.f){this.f.passo();if(par^=1)this.f.chao();}}
  desenha(){const c=this.cenas[this.i],P=this.P,t=this.t;c.des(P,t,this.s,this);const e=c.entra??.5,s=c.sai??.5;if(t<e)P.apaga(1-t/e,c.cor0);if(t>c.d-s)P.apaga(1-(c.d-t)/s,c.cor1);for(const [a,b,x,cor] of c.txt||[])if(t>a&&t<b)this.legenda(x,cl((t-a)/.25)*cl((b-t)/.25),cor);P.mostra();}
  legenda(x,a,cor=[252,242,218]){const l=[];let c='';for(const p of x.split(' ')){if(this.P.larg((c+' '+p).trim(),'p')>W-8){l.push(c);c=p;}else c=(c+' '+p).trim();}l.push(c);l.forEach((q,i)=>this.P.texto(q,W/2,H-17-(l.length-1-i)*10,cor,{meio:1,a,f:'p'}));}
  gente(P,n,x,y,vx,vy,d,o={}){const [k,esp]=Arte.lado(vx,vy),q=o.q!=null?o.q:k*(o.por||8)+(Math.floor(d/2.3)&7);P.sombra(n,q,x,y,{esp});P.boneco(n,q,x,y,{esp,...o});}
  poe(P,rampa){P.ilumina(this.f,.5,rampa);P.pinta(this.f,.5,rampa);}
  monta(){const TARDE=P=>{P.clima([1.62,1.20,.72],[.36,.32,.52],[-.5,.62,.6]);P.brilho=[1.05,.72,.26];},C=[];
  // ---------------- a vila
  C.push({n:'A vila',d:6,txt:[[.7,5.5,'Naquele tempo, magia dava fogueira.']],
    ini(P,s,A){TARDE(P);A.f=new N.Fluido(82,164);A.f.it=6;s.ch=[[23,73],[57,59],[55,83],[106,49],[151,51],[118,83],[149,83],[27,122],[120,123],[149,123],[28,185],[118,207],[28,207]];s.g=[...Array(14)].map((_,i)=>({x:77+R()*9,y:R()*328,v:(i%2?1:-1)*(4+R()*3),c:[[.85,.25,.18],[.28,.48,.80],[.96,.90,.76],[.42,.62,.32]][i%4]}));for(let i=0;i<50;i++){this.fumo(A,s);A.f.passo();}},
    fumo(A,s){for(const [x,y] of s.ch)if(R()<.7)A.f.sopra(x/2,y/2-1,1.5,.10+R()*.10,-.30,N.VAPOR,.22,.5);},
    anda(P,t,s,A){this.fumo(A,s);for(const g of s.g){g.y+=g.v/30;if(g.y<100)g.y=326;if(g.y>327)g.y=102;}},
    des(P,t,s,A){P.fundo('vila',22,Math.round(L(140,34,sv(0,6.4,t))));P.pulso=.9+.1*Math.sin(t*7);A.poe(P);for(const g of s.g){const a=(g.y*.8|0)%2;P.ponto(g.x+1,g.y+1,[.1,.06,.1],.5);P.ponto(g.x+2,g.y+1,[.1,.06,.1],.4);for(let j=0;j<3;j++)for(let i=0;i<2;i++)if(!(j===2&&i===a))P.ponto(g.x+i,g.y-2+j,j?g.c:[.92,.70,.50]);}
      for(let i=0;i<6;i++){const x=10+t*24+((i*31)%40),y=226-t*34+((i*23)%34),w=Math.sin(t*11+i*2)>0?1:0;for(const k of [-2,-1,0,1,2]){P.ponto(x+k+11,y+16+(Math.abs(k)>1?w:0),[.05,.04,.1],.30);P.ponto(x+k,y-(Math.abs(k)===2?w*2:Math.abs(k)===1?1:0),[.16,.10,.16]);}}P.raios(t,1.15);}});
  // ---------------- o mercado
  C.push({n:'A feira',d:17.6,txt:[[.8,4.2,'Dia de feira. E dia de caçada.'],[7.7,10.8,'Os guardas levavam mais um.'],[12.6,15.6,'Só o garoto viu a faísca fugir.']],
    ini(P,s,A){TARDE(P);A.f=new N.Fluido(91,199);A.f.it=6;s.x=93;s.y=392;s.d=0;s.vx=0;s.vy=-1;s.gx=217;s.gd=0;
      s.v=[['vende1',29,354],['vende2',153,346],['vende3',29,294],['vende1',153,286],['vende2',29,234],['vende3',153,226]];s.l=[[60,358],[122,352],[60,293],[122,287],[60,233],[122,227],[60,121],[122,119]];
      s.g=[['homem1',72,268,0,-12],['mulher1',112,268,0,13],['homem2',108,398,0,-16],['mulher2',74,318,0,11],['velho',128,318,-6,-7],['mulher2',120,214,-9,0],['mulher3',60,216,8,0],['homem2',70,222,0,14],['crianca',140,250,-28,-12],['crianca',148,257,-28,-12]].map(([n,x,y,vx,vy],i)=>({n:n==='mulher3'?'mulher1':n,x,y,vx,vy,d:R()*40,para:n==='mulher3'||i===5}));},
    anda(P,t,s,A){const pare=t>7.4&&t<13.6;if(!pare){const al=t<7.5?[92,212]:[91,96],dx=al[0]-s.x+Math.sin(t*.9)*6,dy=al[1]-s.y,m=Math.hypot(dx,dy);if(m>1){const v=(t<7.5?24.5:28)/30;s.vx=L(s.vx,dx/m,.2);s.vy=L(s.vy,dy/m,.2);s.x+=dx/m*v;s.y+=dy/m*v;s.d+=v;}}s.par=pare;
      for(const g of s.g){if(g.para&&t>1.4)continue;g.x+=g.vx/30;g.y+=g.vy/30;g.d+=Math.hypot(g.vx,g.vy)/30;}s.cx=-70+(t-.8)*54;
      if(s.cx>-60&&s.cx<250){if(R()<.7)A.f.sopra((s.cx-34)/2,93,2,-.32,-.10,N.TERRA,.22,.4);if(R()<.4)A.f.sopra((s.cx+34)/2,93,1.4,-.28,-.1,N.TERRA,.14,.4);}
      s.ps=t>11.3&&t<13.4;if(t>5.5&&!s.ps){s.gx-=21/30;s.gd+=21/30;}
      if(t>12.15&&t<14){const u=sv(12.15,13.7,t);s.fa=[L(95,91,u)+Math.sin(u*9)*9*(1-u),L(166,112,u)];for(let i=0;i<2;i++)P.solta({x:s.fa[0],y:s.fa[1],vx:(R()-.5)*12,vy:(R()-.5)*12,v:.4+R()*.5,r:.80,gg:.56,b:1,f:3,s:R()<.3?2:1});}else s.fa=null;
      if(t>8)for(const [x,y] of [[43,29],[179,29]])A.f.sopra(x/2,y/2,1.6,.10,-.32,N.VAPOR,.24,.5);},
    des(P,t,s,A){const cy=cl(s.y-104-sv(7,9,t)*14,0,218),cx=cl(s.x-W/2+Math.sin(t*.5)*2,0,62);P.fundo('mercado',cx,cy);P.escuro=y=>y<118?.74:1;for(const [x,y] of s.l)P.luz(x,y+6,1.2,.72,.24,1.1+.15*Math.sin(t*9+x));
      const b=[];for(const [n,x,y] of s.v)b.push([y,()=>P.boneco(n,((t*5+x)|0)%6,x,y-1)]);for(const g of s.g)b.push([g.y,()=>{const olha=g.para&&t>6;A.gente(P,g.n,g.x,g.y,g.para&&t>1.4?0:g.vx,g.para&&t>1.4?-1:g.vy,g.para&&t>1.4?0:g.d,{});}]);
      if(s.cx>-70&&s.cx<260)b.push([181,()=>{const q=((s.cx/4.4)|0)&7;P.sombra('carroca',(q+8)&7,s.cx,181);P.boneco('carroca',(q+8)&7,s.cx,181);}]);
      if(s.gx<240&&s.gx>-40)for(const [dx,n,yy] of [[-34,'soldado',177],[-19,'soldado',183],[0,'mago2',180],[19,'soldado',178]]){const X=s.gx+dx;b.push([yy,()=>{if(n==='mago2'){const pa=s.ps;const q=pa?((t*3|0)&3):40+4+(Math.floor(s.gd/2.4)&7);P.sombra('mago2',q,X,yy,{esp:!pa});P.boneco('mago2',q,X,yy,{esp:!pa,cor:4});if(pa&&t>11.7){P.luz(X,yy-16,.9,.5,1.6,2.6*sv(11.7,12.1,t));}}else{const q=s.ps?12:12+((Math.floor(s.gd/2.6)+(dx&1))%6);P.sombra('soldado',q,X,yy,{esp:true});P.boneco('soldado',q,X,yy,{esp:true});}}]);}
      b.push([s.y,()=>{if(s.par){P.sombra('garoto',48,s.x,s.y);P.boneco('garoto',48+((t*1.4|0)&1),s.x,s.y);}else A.gente(P,'garoto',s.x,s.y,s.vx,s.vy,s.d,{por:10});}]);
      b.sort((a,c)=>a[0]-c[0]);for(const [,f] of b)f();if(s.fa)P.luz(s.fa[0],s.fa[1],.8,.45,1.5,3.4);A.poe(P);P.particulas(1/30);if(s.fa)for(const [i,j] of [[0,0],[1,0],[0,1],[1,1],[-1,0],[0,-1]])P.ponto(s.fa[0]+i,s.fa[1]+j,i+j===0||i*j?[1,.96,1]:[.82,.6,1]);P.raios(t,.9);}});
  // ---------------- o beco
  const beco=P=>{P.clima([1.10,.92,.72],[.27,.25,.44],[-.4,.62,.62]);P.brilho=[.9,.62,1.25];P.escuro=y=>.50+.62*sv(115,216,y);};
  C.push({n:'O beco',d:9.2,txt:[[1.2,4.4,'Ela entrou no beco e parou.']],
    ini(P,s,A){beco(P);A.f=new N.Fluido(60,123);A.f.it=8;s.y=238;s.x=59;s.d=0;},
    anda(P,t,s,A){s.par=t>3.5&&t<4.4||s.y<=64;if(!s.par){const v=(t<3.5?26:29)/30;s.y-=v;s.d+=v;}if(s.y<=65&&!s.t0)s.t0=t;if(R()<.5)A.f.sopra(33+R()*2,27,1.4,(R()-.5)*.3,-.28,N.FOGO,.18+.10*Math.sin(t*3),.4);const u=cl(t/3.4);if(u<1)P.solta({x:L(60,68,u)+Math.sin(t*4)*5,y:L(190,58,u),vx:(R()-.5)*8,vy:(R()-.5)*8,v:.5+R()*.5,r:.80,gg:.56,b:1,f:3});},
    des(P,t,s,A){P.fundo('beco',0,cl(s.y-124,0,66));const k=.62+.38*Math.sin(t*3.1),a=sv(3,3.6,t);P.pulso=a*(.6+.8*k);P.luz(68,53,.8,.46,1.55,a*(9+k*9));const u=cl(t/3.4);if(u<1)P.luz(L(60,68,u)+Math.sin(t*4)*5,L(190,58,u),.8,.46,1.5,3.4);P.boneco('runa_p',0,68,58);
      if(s.t0){const u=cl((t-s.t0)/1.1);P.sombra('garoto_runa',Math.min(3,u*4|0),s.x,s.y);P.boneco('garoto_runa',Math.min(3,u*4|0),s.x,s.y);}else if(s.par){P.sombra('garoto',48,s.x,s.y);P.boneco('garoto',48,s.x,s.y);}else A.gente(P,'garoto',s.x,s.y,0,-1,s.d,{por:10});A.poe(P,'roxo');P.particulas(1/30);}});
  // ---------------- a runa
  C.push({n:'A runa',d:5,cor1:LUZ,sai:.5,txt:[[.5,3.1,'A pedra estava quente. Parecia respirar.']],
    ini(P,s,A){P.clima([.66,.58,.70],[.25,.22,.38],[-.4,.62,.62]);P.brilho=[.85,.62,1.2];A.f=new N.Fluido(60,90);A.f.it=8;},
    anda(P,t,s,A){for(let i=0;i<2;i++){const a=R()*6.28;A.f.sopra(30+Math.cos(a)*10,45+Math.sin(a)*8,1.9,Math.cos(a+1.4)*.6,Math.sin(a+1.4)*.5-.15,N.FOGO,.10+.10*sv(0,4,t),.5);}if(t>3.75)for(let i=0;i<64;i+=4)A.f.sopra(30+N.DX[i]*7,44+N.DY[i]*6,3.4,N.DX[i]*3.6,N.DY[i]*3.6,N.FOGO,.6,.9);},
    des(P,t,s,A){const k=.5+.5*Math.sin(t*3.4),q=sv(0,3.7,t);P.pulso=.55+.6*k+q*.6+(t>3.7?2:0);P.fundo('chao_perto',0,0);P.luz(60,88,.7,.42,1.3,4+k*4+q*7);P.boneco('runa_g',0,60,117,{frente:99,claro:1.05});const u=sv(1.7,3.65,t);if(t>1.6)P.boneco('mao',u<.7?0:u<.95?1:2,L(-38,17,u),L(168,122,u),{frente:200,claro:1.25});A.poe(P,'roxo');}});
  // ---------------- o sonho: vultos e cores chapadas
  const PRETO=[18,7,16],CREME=[246,226,184],BRASA=[[.08,112,20,38],[.24,176,40,42],[.52,236,104,56],[.95,252,206,120]],ROXA=[[.08,58,26,104],[.24,104,48,176],[.52,164,104,240],[.95,232,212,255]];
  const rei=(P,x,y,h,c)=>{for(let i=0;i<9;i++)for(let j=0;j<h;j++)P.ponto(x+i,y-j,c);for(const [i,j] of [[2,0],[3,0],[4,0],[5,0],[6,0],[2,1],[3,1],[4,1],[5,1],[6,1],[2,2],[3,2],[4,2],[5,2],[6,2],[2,4],[4,4],[6,4],[2,3],[3,3],[4,3],[5,3],[6,3]])P.ponto(x+i,y-h-j,c);};
  C.push({n:'O sonho',d:3.6,cor0:LUZ,entra:.6,sai:.25,txt:[[.5,3.5,'“Eu fiz reis se ajoelharem.”']],
    ini(P,s,A){A.f=new N.Fluido(60,90);A.f.it=8;A.f.sobe=.05;A.f.reage=false;for(let i=0;i<50;i++){this.sopro(A);A.f.passo();}},
    sopro(A){for(let i=0;i<7;i++)A.f.sopra(R()*60,86,3,(R()-.5)*.6,-1.3,N.FOGO,.5,.5);},
    anda(P,t,s,A){this.sopro(A);},
    des(P,t,s,A){P.chapado([52,12,30]);P.tinta(A.f,0,BRASA);const y=L(214,158,sv(0,1.5,t));P.vulto('arquimago',(t*5|0)%6,60,y,4,PRETO,{olho:[255,236,150]});const h=t<1.7?10:Math.max(5,10-(t-1.7)*14|0);for(let i=0;i<5;i++)rei(P,10+i*23,140-(t>1.7?0:0),h+(i%2),CREME);}});
  C.push({n:'O sonho',d:3.4,parte:1,entra:.25,sai:.25,txt:[[.2,3.3,'“Então vieram com fogo.”']],
    ini(P,s,A){A.f=new N.Fluido(60,90);A.f.it=8;A.f.sobe=.03;A.f.reage=false;s.p=[...Array(84)].map((_,i)=>({a:i*2.399,r:74+(i%7)*9+R()*8,q:18+(i%5)*6}));},
    anda(P,t,s,A){for(const p of s.p){p.r=Math.max(p.q,p.r-34/30);p.a+=.35/30;if(R()<.10)A.f.sopra((60+Math.cos(p.a)*p.r)/2,(74+Math.sin(p.a)*p.r*1.1)/2,1.4,0,-.3,N.FOGO,.42,.3);}},
    des(P,t,s,A){P.chapado([14,8,22]);P.tinta(A.f,0,BRASA);P.vulto('mago2',(t*3|0)&3,60,90,2,[150,96,232],{olho:[255,255,255]});for(const p of s.p){const x=60+Math.cos(p.a)*p.r,y=74+Math.sin(p.a)*p.r*1.1,o=R()<.8;for(let j=1;j<5;j++)P.ponto(x,y+j,[.36,.12,.14]);P.ponto(x,y,o?[1,.86,.44]:[1,.55,.2]);P.ponto(x+1,y,[1,.6,.2]);P.ponto(x,y-1,[1,.42,.14]);}}});
  C.push({n:'O sonho',d:4.4,parte:1,entra:.2,sai:.2,txt:[[.2,2.1,'“E foi meu irmão…”'],[2.3,4.3,'“…quem me partiu ao meio.”']],
    ini(P,s,A){A.f=new N.Fluido(60,90);A.f.it=8;A.f.reage=false;},
    anda(P,t,s,A){if(t>2.1&&t<3.4)for(let i=0;i<5;i++){const u=R();A.f.sopra(L(4,56,u),L(58,26,u),2.6,(R()-.5)*3,(R()-.5)*3,N.FOGO,.6,.6);}},
    des(P,t,s,A){const q=P.px,cor=t>2.1,tr=cor?0:Math.sin(t*22)*.8;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const cima=y<84-(x-60)*.55+tr,c=cor?(cima?[150,28,44]:[120,18,38]):cima?CREME:PRETO,p=(y*W+x)*4;q[p]=c[0];q[p+1]=c[1];q[p+2]=c[2];q[p+3]=255;}P.cam=[0,0];
      if(!cor){P.vulto('arquimago',6+((t*6|0)%6),50,L(66,78,cl(t/2)),2,PRETO,{olho:[226,60,40]});P.vulto('irmao',8+((t*6|0)%6),70,L(180,156,cl(t/2)),2,CREME,{olho:[150,190,255]});}
      else{const u=t-2.1,g=sv(0,1.6,u)*26,sh=u<.5?(R()-.5)*3:0;P.tinta(A.f,0,[[.10,236,104,56],[.45,252,206,120],[.9,255,250,232]]);P.vulto('arquimago',13,60+g*.8+sh,126+g*.5,3,PRETO,{olho:[255,236,150],lado:[.55,1,1]});P.vulto('arquimago',13,60-g*.8+sh,126-g*.5,3,PRETO,{olho:[255,236,150],lado:[.55,1,-1]});const w=u<.18?7:u<.35?4:u<.9?2:1,k=cl(1.6-u);if(k>0)for(let x=-4;x<W+4;x++)for(let j=-w;j<=w;j++)P.ponto(x,84-(x-60)*.55+j,[1,.98,.92],k);}}});
  C.push({n:'O sonho',d:6.2,parte:1,entra:.3,sai:.7,cor1:LUZ,txt:[[.3,3,'“Mas metade de mim ficou.”'],[4,5.9,'“Termine.”',[226,196,255]]],
    ini(P,s,A){A.f=new N.Fluido(60,90);A.f.it=8;A.f.reage=false;P.clima([.9,.8,1],[.4,.34,.5],[-.4,.6,.6]);},
    anda(P,t,s,A){const v=sv(.8,2,t);for(let i=0;i<7;i++){const a=i/7*6.283+t*1.5,r=L(6,40,v)+(t>2.6?(t-2.6)*(t-2.6)*90:0);if(r<120&&i<6)A.f.sopra((60+Math.cos(a)*r)/2,(76+Math.sin(a)*r*.9)/2,2,-Math.sin(a)*1.4,Math.cos(a)*1.4,N.FOGO,.34*v,.4);}if(t>3.4)for(let i=0;i<64;i+=8)A.f.sopra(30+N.DX[(i+(t*30|0))&63]*8,38+N.DY[(i+(t*30|0))&63]*8,2,-N.DY[(i+(t*30|0))&63]*2,N.DX[(i+(t*30|0))&63]*2,N.FOGO,.22+.1*Math.sin(t*6),.4);},
    des(P,t,s,A){P.chapado([14,8,24]);P.tinta(A.f,0,ROXA);const v=sv(.8,2,t);if(t<2)P.vulto('arquimago',13,60,122,3,[96,46,168],{olho:[255,255,255],lado:[1,0,-1],corte:sv(.3,1.9,t)});for(let i=0;i<7;i++){const a=i/7*6.283+t*1.5,r=L(6,40,v)+(t>2.6?(t-2.6)*(t-2.6)*90:0);if(i===6){const q=sv(2.2,3.2,t);P.carimbo('pedras',6,60+Math.cos(a)*40*v*(1-q),76+Math.sin(a)*36*v*(1-q)+Math.sin(t*2)*1.5,{cor:[.9,.7,1.2],e:1+.4*Math.sin(t*6),m:1.3,a:v});}else if(v>.02&&r<130)P.carimbo('pedras',4+i+(i>1?1:0),60+Math.cos(a)*r,76+Math.sin(a)*r*.9,{cor:[.9,.7,1.2],e:1.1,m:1.3,a:v});}}});
  // ---------------- sumiu
  C.push({n:'O sumiço',d:7,cor0:LUZ,entra:.7,sai:.7,txt:[[4.3,6.6,'No beco, só ficaram as roupas.']],
    ini(P,s,A){beco(P);A.f=new N.Fluido(60,123);A.f.it=9;s.k=0;},
    anda(P,t,s,A){if(t<3.4){A.f.gira(31,29,14,3.2*sv(0,1.2,t),1.0);for(let i=0;i<3;i++){const a=((t*200+i*21)|0)&63;A.f.sopra(31+N.DX[a]*8,29+N.DY[a]*7,2.1,0,0,N.FOGO,.32*sv(0,1,t),0);}}
      const d=sv(1.2,3.2,t);if(d>s.k){A.P.esfarela('garoto_runa',6+((t*6|0)%4),59,64,s.k,d,(x,y,r,g,b)=>A.P.solta({x,y,vx:(R()-.5)*44,vy:(R()-.5)*44-10,v:1.3,r:r*.6+.35,gg:g*.6+.25,b:b*.6+.5,puxa:[68,54],fo:460,gi:150,f:6}),{z:8+3*Math.sin(t*3)});s.k=d;}},
    des(P,t,s,A){P.fundo('beco',0,0);const l=t<3.3?1:Math.max(0,1-(t-3.3)/1.1),k=.7+.3*Math.sin(t*9);P.pulso=l*(1.2+k);P.luz(68,53,.8,.46,1.55,l*(9+k*7+sv(2.6,3.3,t)*14));P.boneco('runa_p',0,68,58,{corte:t>4.3?cl((t-4.3)/.5):0});const c=sv(1.9,2.7,t);if(c>0){P.mancha(59,66,11,5,.6);P.boneco('roupas',0,59,67,{z:(1-c)*13,corte:c<1?.35:0,claro:1.6});}if(s.k<.98){P.mancha(59,64,7,4,.6);P.boneco('garoto_runa',6+((t*6|0)%4),59,64,{z:8+3*Math.sin(t*3),corte:s.k});}A.poe(P,'roxo');P.particulas(1/30);}});
  // ---------------- a sala
  C.push({n:'A sala',d:18,entra:1.1,sai:.6,txt:[[1.5,4.3,'Aqui o tempo não passa.'],[4.6,7.4,'E só sai quem for o melhor.'],[9.6,12,'A runa deu a ele o fogo.'],[12.3,14.6,'Os outros três, vai ter que tomar.']],
    ini(P,s,A){Sala.climaSala(P);P.vivo=1.3;s.l=[0,0,0,0,0,0];A.f=new N.Fluido(144,208);A.f.it=9;s.k=.12;},
    anda(P,t,s,A){[4,5,2,3,0,1].forEach((q,i)=>{if(t>2+i*.42)s.l[q]=Math.min(1,s.l[q]+.08);});s.k=L(.35,1,sv(2,5,t));
      if(t>9.1&&t<10.1)for(let i=0;i<64;i+=4)A.f.sopra(72+N.DX[i]*6,107+N.DY[i]*5,3.4,N.DX[i]*3.6-N.DY[i]*2.2,N.DY[i]*3.4+N.DX[i]*2.2,N.FOGO,.60,.8);
      if(t>9.1&&!s.an){s.an=1;A.fx.anel(117,176,46,[1,.7,.3],.7);}
      if(t>14.8){const T=Arte.a.t,q=(m,x,y)=>{for(let i=0;i<34;i++){const a=(R()*m.w)|0,b=(R()*m.h)|0;if(m.m[b*m.w+a])A.f.sopra((P.cam[0]+x+a)/E,(P.cam[1]+y+b)/E,1.5,(R()-.5)*.5,-.6-R()*.6,N.FOGO,.20,.35);}};q(T.ultimate_p,24,84);q(T.wizard_p,31,103);}},
    des(P,t,s,A){const vy=t<11.2?88:L(88,8,sv(11.2,13.4,t));P.fundo('arena',57,vy);P.escuro=()=>s.k;P.pulso=.35+.65*sv(3.4,6,t)+(t>9&&t<10?1.2:0);Sala.braseiros(P,A.f,t,1,s.l);
      const x=117,y=181,cor=t>9.3?0:4;let q=59;if(t>5.2)q=58;if(t>5.8)q=17;if(t>6.3)q=(t*4|0)&3;if(t>9.05&&t<10)q=12;if(t>=10)q=(t*4|0)&3;if(t>11.4)q=80+((t*4|0)&3);P.mancha(x,y,8,4,.5);P.boneco('mago0',q,x,y,{cor});
      const orb=[];if(t>6.6&&t<9.4){const v=sv(6.6,7.2,t),g=t<8.3?(t-6.6)*(t-6.6)*2.6:(1.7*1.7*2.6)+(1-Math.pow(1-cl((t-8.3)/.7),2))*2.4;for(let i=0;i<4;i++){const a=g+i*Math.PI/2+.36,r=t>9?L(1,0,cl((t-9)/.35)):1;if(t>8.95&&i)continue;const X=x+Math.cos(a)*26*v*r,Y=y-8+Math.sin(a)*17*v*r;orb.push([X,Y,i]);const c=Sala.COR[i];P.luz(X,Y,c[0],c[1],c[2],1.4);if(R()<.8)P.solta({x:X,y:Y,vx:0,vy:-4,v:.4,r:c[0],gg:c[1],b:c[2],f:2});}}
      if(t>12.2){const yy=L(56,82,sv(12.2,14,t));P.mancha(x,yy,8,4,.5);P.boneco('mago2',t<14?4+((t*9|0)&7):(t*4|0)&3,x,yy,{cor:7,claro:t<12.8?L(.3,1.3,cl((t-12.2)/.6)):1.3});}
      P.ilumina(A.f,1/E);P.pinta(A.f,1/E);Sala.FOGOS.forEach(([a,b],i)=>{if(s.l[i]>.1)Sala.fogueira(P,a,b,t+i*3,s.l[i]);});A.fx.passo(P,A.f,[35,P.cam[1]/E|0,110,(P.cam[1]+H)/E|0],120,E);A.fx.cima(P);P.particulas(1/30);for(const [X,Y,i] of orb)P.carimbo('pedras',i,X-P.cam[0],Y-P.cam[1],{cor:Sala.COR[i],e:1.2,m:1.1});
      if(t>14.6){const a=cl((t-14.6)/.6);P.titulo('ultimate_p',24,84,a);P.titulo('wizard_p',31,103,a);}}});
  return C;}
}
window.Abertura=Abertura;
})();
