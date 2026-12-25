// HISTÓRIA — contada em conversa. A cena espera o jogador ler; o mundo em volta continua vivo.
(function(){
'use strict';
const N=window.Nucleo,E=Sala.E,W=120,L=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},R=Math.random,LUZ=[232,214,255];
const GAR=el=>({n:'Garoto',s:'rosto_mago',q:el,cor:el==null?4:el}),CINZA={n:'Garoto',s:'rosto_mago',q:0,cor:4},CORVO={n:'Corvo',s:'rosto_mago',q:8,cor:7,dir:1};
const ELE=['Fogo. Combina com quem morde o pão dos outros.','Água. Pede paciência. Você tem cara de que não tem.','Ar. Leve, rápido e meio sem juízo.','Terra. Cabeça-dura. Faz sentido.'];
class Historia{
  constructor(P,U,app){this.P=P;this.U=U;this.app=app;this.H=P.H;this.O=(P.H-180)>>1;this.fx=new Efeitos();this.el=(R()*4)|0;this.v=0;this.cenas=this.monta();this.vai(0);}
  vai(i){this.i=i;this.t=0;this.k=0;this.conv=null;const P=this.P;P.part=[];this.fx.limpa();P.estrelas=false;P.escuro=null;P.pulso=1;P.vivo=1.2;P.cam=[0,0];P.vazio=[8,6,14];P.brilho=[1,.78,.36];this.f=null;this.s={};this.cenas[i].ini?.(P,this.s,this);}
  proxima(){if(this.i<this.cenas.length-1)this.vai(this.i+1);else this.fim?.();}
  pula(){this.fim?.();}
  toque(){if(this.conv)this.conv.toque();}
  passo(){const c=this.cenas[this.i],par=!!this.conv;this.v+=1/30;this.P.t+=1/30;if(par)this.conv.passo();else{this.t+=1/30;const f=(c.falas||[])[this.k];if(f&&this.t>=f[0]){this.k++;this.conv=new Conversa(f[1],()=>{this.conv=null;});}}
    if(this.t>=c.d){this.proxima();return;}c.anda?.(this.P,this.t,this.s,this,par);if(this.f){this.f.passo();if((this.v*30|0)%2)this.f.chao();}}
  desenha(){const c=this.cenas[this.i],P=this.P,t=this.t;c.des(P,t,this.s,this,!!this.conv);const e=c.entra??.5,s=c.sai??.5;if(t<e)P.apaga(1-t/e,c.cor0);if(t>c.d-s)P.apaga(1-(c.d-t)/s,c.cor1);if(c.lugar&&t>.6&&t<c.d-.6){const w=this.U.larg(c.lugar)+12;this.U.painel((W-w)/2,this.H-34,w,15);this.U.txt(c.lugar,W/2,this.H-30,[236,218,184],{meio:1});}if(this.conv)this.conv.desenha(this.U);}
  gente(P,n,x,y,vx,vy,d,o={}){const [k,esp]=Arte.lado(vx,vy),q=o.q!=null?o.q:k*(o.por||8)+(Math.floor(d/2.3)&7);P.sombra(n,q,x,y,{esp});P.boneco(n,q,x,y,{esp,...o});}
  garoto(P,s,vx,vy,par){const [k,esp]=Arte.lado(vx,vy),q=k*10+(par?8+((this.v*1.4|0)&1):Math.floor(s.d/2.3)&7);P.sombra('garoto',q,s.x,s.y,{esp});P.boneco('garoto',q,s.x,s.y,{esp});}
  poe(P,rampa){P.ilumina(this.f,.5,rampa);P.pinta(this.f,.5,rampa);}
  segue(s,al,v){const dx=al[0]-s.x,dy=al[1]-s.y,m=Math.hypot(dx,dy);if(m<1)return true;s.vx=L(s.vx,dx/m,.25);s.vy=L(s.vy,dy/m,.25);const p=Math.min(m,v/30);s.x+=dx/m*p;s.y+=dy/m*p;s.d+=p;return false;}
  monta(){const T=this,H=this.H,O=this.O,TARDE=P=>{P.clima([1.62,1.20,.72],[.36,.32,.52],[-.5,.62,.6]);P.brilho=[1.05,.72,.26];},C=[];
  // ---------- a vila
  C.push({d:4.6,lugar:'Vila do Moinho, 1284',
    ini(P,s,A){TARDE(P);A.f=new N.Fluido(82,164);A.f.it=6;s.ch=[[23,73],[57,59],[55,83],[106,49],[151,51],[118,83],[149,83],[27,122],[120,123],[149,123],[28,185],[118,207],[28,207]];s.g=[...Array(14)].map((_,i)=>({x:77+R()*9,y:R()*328,v:(i%2?1:-1)*(4+R()*3),c:[[.85,.25,.18],[.28,.48,.80],[.96,.90,.76],[.42,.62,.32]][i%4]}));for(let i=0;i<40;i++){this.fumo(A,s);A.f.passo();}},
    fumo(A,s){for(const [x,y] of s.ch)if(R()<.7)A.f.sopra(x/2,y/2-1,1.5,.10+R()*.10,-.30,N.VAPOR,.22,.5);},
    anda(P,t,s,A){this.fumo(A,s);for(const g of s.g){g.y+=g.v/30;if(g.y<100)g.y=326;if(g.y>327)g.y=102;}},
    des(P,t,s,A){P.fundo('vila',22,Math.round(L(Math.max(40,328-H),0,sv(0,5,t))));P.pulso=.9+.1*Math.sin(A.v*7);A.poe(P);for(const g of s.g){const a=(g.y*.8|0)%2;P.ponto(g.x+1,g.y+1,[.1,.06,.1],.5);for(let j=0;j<3;j++)for(let i=0;i<2;i++)if(!(j===2&&i===a))P.ponto(g.x+i,g.y-2+j,j?g.c:[.92,.70,.50]);}P.raios(A.v,1.15);}});
  // ---------- a feira
  C.push({d:19,falas:[
    [.8,[['berta','Esse pão é do seu Anselmo. Entrega inteiro, ouviu?'],['garoto','Inteiro.'],['berta','Tá faltando um pedaço.'],['garoto','…Rato.'],['berta','Rato de franja, né? Vai, vai logo.']]],
    [8.6,[['guarda','Abre caminho! Abre caminho!'],['garoto','O que ele fez?'],['moca','Acendeu uma vela.'],['garoto','Ué. E daí?'],['moca','Sem fogo, menino. Agora abaixa a cabeça.']]],
    [12.1,[['preso','Ei. Você, do pão.'],['garoto','Eu?'],['preso','No beco, atrás das caixas. Chega lá antes deles.'],['guarda','Cala a boca e anda!']]],
    [14.2,[['garoto','…Atrás das caixas.']]]],
    ini(P,s,A){TARDE(P);A.f=new N.Fluido(91,199);A.f.it=6;Object.assign(s,{x:133,y:368,d:0,vx:.5,vy:-1,gx:217,gd:0,e:0});
      s.v=[['vende1',29,354],['vende2',153,346],['vende3',29,294],['vende1',153,286],['vende2',29,234],['vende3',153,226]];s.l=[[60,358],[122,352],[60,293],[122,287],[60,233],[122,227],[60,121],[122,119]];
      s.g=[['homem1',72,268,0,-12],['mulher1',112,268,0,13],['homem2',98,398,0,-16],['mulher2',74,318,0,11],['velho',118,318,-6,-7],['mulher2',107,216,0,-1,1],['mulher1',60,216,0,-1,1],['homem2',70,232,0,14],['crianca',140,250,-28,-12],['crianca',148,257,-28,-12]].map(([n,x,y,vx,vy,para])=>({n,x,y,vx,vy,d:R()*40,para}));s.cx=-70;},
    anda(P,t,s,A,par){for(const g of s.g){if(g.para)continue;g.x+=g.vx/30;g.y+=g.vy/30;g.d+=Math.hypot(g.vx,g.vy)/30;}
      if(t>1){s.cx+=54/30;if(s.cx>-60&&s.cx<250&&R()<.7)A.f.sopra((s.cx-34)/2,93,2,-.32,-.10,N.TERRA,.22,.4);}
      if(!par){s.par=true;if(t>.8&&t<8.6){const al=s.e===0?[96,344]:[90,214];s.par=false;if(A.segue(s,al,25)){if(s.e===0)s.e=1;else{s.par=true;s.vx=0;s.vy=-1;}}}if(t>14.2){s.par=A.segue(s,[91,92],31);}
        s.ps=t>=12&&t<12.9;if(t>6.2&&!s.ps){s.gx-=21/30;s.gd+=21/30;}}
      if(t>9)for(const [x,y] of [[43,29],[179,29]])A.f.sopra(x/2,y/2,1.6,.10,-.32,N.VAPOR,.24,.5);},
    des(P,t,s,A,par){const cy=cl(s.y-H*.50-sv(7,9,t)*10,0,398-H+58),cx=cl(s.x-W/2,0,62);P.fundo('mercado',cx,cy);P.escuro=y=>y<118?.74:1;for(const [x,y] of s.l)P.luz(x,y+6,1.2,.72,.24,1.1+.15*Math.sin(A.v*9+x));
      const b=[];for(const [n,x,y] of s.v)b.push([y,()=>P.boneco(n,((A.v*5+x)|0)%6,x,y-1)]);for(const g of s.g)b.push([g.y,()=>A.gente(P,g.n,g.x,g.y,g.vx,g.vy,g.para?0:g.d)]);
      if(s.cx>-70&&s.cx<260)b.push([181,()=>{const q=(((s.cx/4.4)|0)%8+8)%8;P.sombra('carroca',q,s.cx,181);P.boneco('carroca',q,s.cx,181);}]);
      const parou=par||s.ps;if(s.gx<240&&s.gx>-40)for(const [dx,n,yy] of [[-34,'soldado',177],[-19,'soldado',183],[0,'preso',180],[19,'soldado',178]]){const X=s.gx+dx;b.push([yy,()=>{if(n==='preso'){const vira=t>=12&&t<13,q=vira?(A.v*3|0)&3:46+(parou?0:4+(Math.floor(s.gd/2.4)&7));P.sombra('mago2_1',q,X,yy,{esp:!vira});P.boneco('mago2_1',q,X,yy,{esp:!vira,cor:4});if(vira)P.luz(X,yy-16,.9,.5,1.6,2.6);}else{const q=parou?12:12+((Math.floor(s.gd/2.6)+(dx&1))%6);P.sombra('soldado',q,X,yy,{esp:true});P.boneco('soldado',q,X,yy,{esp:true});}}]);}
      b.push([s.y,()=>A.garoto(P,s,s.vx,s.vy,par||s.par)]);b.sort((a,c)=>a[0]-c[0]);for(const [,f] of b)f();A.poe(P);P.particulas(1/30);P.raios(A.v,.9);}});
  // ---------- o beco
  const beco=P=>{P.clima([1.10,.92,.72],[.30,.28,.48],[-.4,.62,.62]);P.brilho=[.9,.62,1.25];P.escuro=y=>.55+.58*sv(115,216,y);},guardas=(P,A,l,parou)=>{for(const [x,y,o] of l){const q=24+(parou?0:(((A.v*9+o)|0)%6));P.sombra('soldado',q,x,y);P.boneco('soldado',q,x,y);P.luz(x+5,y-20,1.2,.66,.24,5+R());if(R()<.4)P.solta({x:x+5+R()*3,y:y-24,vx:(R()-.5)*8,vy:-10-R()*18,v:.3+R()*.3,r:1,gg:.66,b:.2,f:3});}};
  C.push({d:11.2,falas:[[6.6,[['garoto','Tá. Caixas. Atrás das caixas…'],['garoto','Uma pedra? Levaram ele por causa de uma pedra?']]],[7.6,[['guarda2','Ele falou com o menino do pão! Eu vi!'],['guarda','Olha no beco!'],['garoto','Droga. Droga, droga, droga.']]]],
    ini(P,s,A){beco(P);A.f=new N.Fluido(60,123);A.f.it=8;Object.assign(s,{x:59,y:238,d:0,vx:0,vy:-1,g:270});},
    anda(P,t,s,A,par){s.par=par||s.y<=64;if(!s.par){s.y-=27/30;s.d+=27/30;}if(t>7.3&&!par&&s.g>222)s.g-=30/30;if(t>8.4&&!par)s.g-=26/30;if(R()<.5)A.f.sopra(33+R()*2,27,1.4,(R()-.5)*.3,-.28,N.FOGO,.18+.10*Math.sin(A.v*3),.4);},
    des(P,t,s,A,par){const mx=246-H+62;let cy=cl(s.y-H*.52,0,mx);const w=sv(7.2,7.5,t)*(1-sv(7.7,8.4,t));cy=Math.round(L(cy,mx,w));P.fundo('beco',0,cy);const k=.62+.38*Math.sin(A.v*3.1);P.pulso=.6+.8*k;P.luz(68,53,.8,.46,1.55,10+k*9);P.boneco('runa_p',0,68,58);
      if(t>7.3)guardas(P,A,[[50,s.g,0],[70,s.g+12,3]],par);if(t>8.8){const u=cl((t-8.8)/.9);P.sombra('garoto_runa',Math.min(4,u*5|0),s.x,s.y);P.boneco('garoto_runa',Math.min(4,u*5|0),s.x,s.y);}else A.garoto(P,s,t>7.3&&s.y<=64?0:.4,t>7.3&&s.y<=64&&t<8.6?1:-1,s.par);A.poe(P,'roxo');P.particulas(1/30);}});
  // ---------- a mão na pedra
  C.push({d:4.2,cor1:LUZ,sai:.5,falas:[[2.9,[['voz','Enfim. Uma mão quente.']]]],
    ini(P,s,A){P.clima([.66,.58,.70],[.25,.22,.38],[-.4,.62,.62]);P.brilho=[.85,.62,1.2];A.f=new N.Fluido(60,140);A.f.it=8;},
    anda(P,t,s,A){for(let i=0;i<2;i++){const a=R()*6.28;A.f.sopra(30+Math.cos(a)*10,70+Math.sin(a)*8,1.9,Math.cos(a+1.4)*.6,Math.sin(a+1.4)*.5-.15,N.FOGO,.10+.10*sv(0,3,t),.5);}if(t>3)for(let i=0;i<64;i+=4)A.f.sopra(30+N.DX[i]*7,69+N.DY[i]*6,3.4,N.DX[i]*3.6,N.DY[i]*3.6,N.FOGO,.6,.9);},
    des(P,t,s,A){const cy=(280-H)>>1,k=.5+.5*Math.sin(A.v*3.4),q=sv(0,2.9,t);P.pulso=.55+.6*k+q*.6+(t>3?2:0);P.fundo('chao_perto',0,cy);P.luz(60,138,.7,.42,1.3,4+k*4+q*7);P.boneco('runa_g',0,60,167,{frente:99,claro:1.05});const u=sv(.7,2.7,t);if(t>.6)P.boneco('mao',u<.7?0:u<.95?1:2,L(-38,17,u),L(218,172,u),{frente:200,claro:1.25});A.poe(P,'roxo');}});
  // ---------- o sonho: vultos e cores chapadas, com a conversa por cima
  const PRETO=[18,7,16],CREME=[246,226,184],BRASA=[[.08,112,20,38],[.24,176,40,42],[.52,236,104,56],[.95,252,206,120]],ROXA=[[.08,58,26,104],[.24,104,48,176],[.52,164,104,240],[.95,232,212,255]],FH=(H>>1)+1;
  const rei=(P,x,y,h,c)=>{for(let i=0;i<9;i++)for(let j=0;j<h;j++)P.ponto(x+i,y-j,c);for(const [i,j] of [[2,0],[3,0],[4,0],[5,0],[6,0],[2,1],[3,1],[4,1],[5,1],[6,1],[2,2],[3,2],[4,2],[5,2],[6,2],[2,4],[4,4],[6,4],[2,3],[3,3],[4,3],[5,3],[6,3]])P.ponto(x+i,y-h-j,c);};
  C.push({d:3,cor0:LUZ,entra:.6,sai:.25,falas:[[1,[['garoto','Quem tá falando?'],['voz','Eu já fui dono de sete reinos.'],['voz','Os reis se ajoelhavam antes de eu pedir.']]]],
    ini(P,s,A){A.f=new N.Fluido(60,FH);A.f.it=8;A.f.sobe=.05;A.f.reage=false;s.h=10;for(let i=0;i<50;i++){this.sopro(A);A.f.passo();}},sopro(A){for(let i=0;i<7;i++)A.f.sopra(R()*60,FH-4,3,(R()-.5)*.6,-1.4,N.FOGO,.5,.5);},
    anda(P,t,s,A){this.sopro(A);if(t>1.2||A.conv?.i>=2)s.h=Math.max(5,s.h-.5);},
    des(P,t,s,A){P.chapado([52,12,30]);P.tinta(A.f,0,BRASA);P.vulto('arquimago',(A.v*5|0)%6,60,O+L(214,150,sv(0,1.2,t)),4,PRETO,{olho:[255,236,150]});for(let i=0;i<5;i++)rei(P,10+i*23,O+118,(s.h|0)+(i%2),[1,.95,.84]);}});
  C.push({d:2.6,entra:.25,sai:.25,falas:[[1.4,[['garoto','E o que aconteceu?'],['voz','Gente com tocha. Sempre tem.']]]],
    ini(P,s,A){A.f=new N.Fluido(60,FH);A.f.it=8;A.f.sobe=.03;A.f.reage=false;s.p=[...Array(84)].map((_,i)=>({a:i*2.399,r:74+(i%7)*9+R()*8,q:20+(i%5)*6}));},
    anda(P,t,s,A){for(const p of s.p){p.r=Math.max(p.q,p.r-40/30);p.a+=.35/30;if(R()<.10)A.f.sopra((60+Math.cos(p.a)*p.r)/2,(O+66+Math.sin(p.a)*p.r*1.1)/2,1.4,0,-.3,N.FOGO,.42,.3);}},
    des(P,t,s,A){P.chapado([14,8,22]);P.tinta(A.f,0,BRASA);P.vulto('mago2_1',(A.v*3|0)&3,60,O+84,2,[150,96,232],{olho:[255,255,255]});for(const p of s.p){const x=60+Math.cos(p.a)*p.r,y=O+66+Math.sin(p.a)*p.r*1.1,o=R()<.8;for(let j=1;j<5;j++)P.ponto(x,y+j,[.36,.12,.14]);P.ponto(x,y,o?[1,.86,.44]:[1,.55,.2]);P.ponto(x+1,y,[1,.6,.2]);P.ponto(x,y-1,[1,.42,.14]);}}});
  C.push({d:4.2,entra:.2,sai:.2,falas:[[1.2,[['voz','Mas quem me pegou foi o meu irmão.']]],[2.9,[['garoto','Ele te matou?'],['voz','Metade.']]]],
    ini(P,s,A){A.f=new N.Fluido(60,FH);A.f.it=8;A.f.reage=false;},
    anda(P,t,s,A){if(t>1.5&&t<2.8)for(let i=0;i<5;i++){const u=R();A.f.sopra(L(4,56,u),O/2+L(50,18,u),2.6,(R()-.5)*3,(R()-.5)*3,N.FOGO,.6,.6);}},
    des(P,t,s,A){const q=P.px,cor=t>1.5,tr=cor?0:Math.sin(A.v*22)*.8,Y=O+68;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const cima=y<Y-(x-60)*.55+tr,c=cor?(cima?[150,28,44]:[120,18,38]):cima?CREME:PRETO,p=(y*W+x)*4;q[p]=c[0];q[p+1]=c[1];q[p+2]=c[2];q[p+3]=255;}P.cam=[0,0];
      if(!cor){P.vulto('arquimago',6+((A.v*6|0)%6),50,O+L(50,62,cl(t/1.2)),2,PRETO,{olho:[226,60,40]});P.vulto('irmao',8+((A.v*6|0)%6),70,O+L(164,140,cl(t/1.2)),2,CREME,{olho:[150,190,255]});}
      else{const u=t-1.5,g=sv(0,1.6,u)*26,sh=u<.5?(R()-.5)*3:0;P.tinta(A.f,0,[[.10,236,104,56],[.45,252,206,120],[.9,255,250,232]]);P.vulto('arquimago',13,60+g*.8+sh,O+110+g*.5,3,PRETO,{olho:[255,236,150],lado:[.55,1,1]});P.vulto('arquimago',13,60-g*.8+sh,O+110-g*.5,3,PRETO,{olho:[255,236,150],lado:[.55,1,-1]});const w=u<.18?7:u<.35?4:u<.9?2:1,k=cl(1.6-u);if(k>0)for(let x=-4;x<W+4;x++)for(let j=-w;j<=w;j++)P.ponto(x,Y-(x-60)*.55+j,[1,.98,.92],k);}}});
  C.push({d:4.6,entra:.3,sai:.7,cor1:LUZ,falas:[[1.7,[['voz','A outra metade eu guardei em pedras. Você está segurando uma.'],['garoto','Eu só tinha que entregar um pão.'],['voz','Depois. Primeiro você vai ficar forte.']]]],
    ini(P,s,A){A.f=new N.Fluido(60,FH);A.f.it=8;A.f.reage=false;P.clima([.9,.8,1],[.4,.34,.5],[-.4,.6,.6]);},
    anda(P,t,s,A){const v=sv(.4,1.5,t),x=t>2.2?(t-2.2)*(t-2.2)*90:0;for(let i=0;i<7;i++){const a=i/7*6.283+A.v*1.5,r=L(6,40,v)+x;if(r<120&&i<6)A.f.sopra((60+Math.cos(a)*r)/2,(O+66+Math.sin(a)*r*.9)/2,2,-Math.sin(a)*1.4,Math.cos(a)*1.4,N.FOGO,.34*v,.4);}},
    des(P,t,s,A){P.chapado([14,8,24]);P.tinta(A.f,0,ROXA);const v=sv(.4,1.5,t),x=t>2.2?(t-2.2)*(t-2.2)*90:0;if(t<1.6)P.vulto('arquimago',13,60,O+112,3,[96,46,168],{olho:[255,255,255],lado:[1,0,-1],corte:sv(.2,1.5,t)});for(let i=0;i<7;i++){const a=i/7*6.283+A.v*1.5,r=L(6,40,v)+x;if(i===6){const q=sv(1.9,2.8,t);P.carimbo('pedras',6,60+Math.cos(a)*40*v*(1-q),O+66+Math.sin(a)*36*v*(1-q)+Math.sin(A.v*2)*1.5,{cor:[.9,.7,1.2],e:1+.4*Math.sin(A.v*6),m:1.3,a:v});}else if(v>.02&&r<130)P.carimbo('pedras',4+i+(i>1?1:0),60+Math.cos(a)*r,O+66+Math.sin(a)*r*.9,{cor:[.9,.7,1.2],e:1.1,m:1.3,a:v});}}});
  // ---------- sumiu
  C.push({d:7.4,cor0:LUZ,entra:.7,sai:.8,falas:[[5.6,[['guarda','Cadê o garoto?'],['guarda2','Só tem a roupa.'],['guarda','E o pão?'],['guarda2','…Mordido.']]]],
    ini(P,s,A){beco(P);A.f=new N.Fluido(60,123);A.f.it=9;s.k=0;s.g=236;const c={k:P.extra(8,.16,.08,.08),a:P.extra(9,.93,.68,.34),b:P.extra(10,.72,.42,.18),m:P.extra(11,.98,.90,.72)};s.pao=(g=>({w:9,h:5,d:Uint16Array.from([...g.join('')].map(q=>c[q]||0))}))(['..kkkkk..','.kaaaakk.','kaabaakmk','kbbbbbbkk','.kkkkkkk.']);},
    anda(P,t,s,A,par){if(t<3.4){A.f.gira(31,29,14,3.2*sv(0,1.2,t),1.0);for(let i=0;i<3;i++){const a=((t*200+i*21)|0)&63;A.f.sopra(31+N.DX[a]*8,29+N.DY[a]*7,2.1,0,0,N.FOGO,.32*sv(0,1,t),0);}}const d=sv(1.2,3.2,t);if(d>s.k){P.esfarela('garoto_runa',6+((t*6|0)%4),59,64,s.k,d,(x,y,r,g,b)=>P.solta({x,y,vx:(R()-.5)*44,vy:(R()-.5)*44-10,v:1.3,r:r*.6+.35,gg:g*.6+.25,b:b*.6+.5,puxa:[68,54],fo:460,gi:150,f:6}),{z:8+3*Math.sin(t*3)});s.k=d;}if(t>1.6&&s.g>94&&!par)s.g-=38/30;},
    des(P,t,s,A,par){P.fundo('beco',0,0);const l=t<3.3?1:Math.max(0,1-(t-3.3)/1.1),k=.7+.3*Math.sin(A.v*9);P.pulso=l*(1.2+k);P.luz(68,53,.8,.46,1.55,l*(9+k*7+sv(2.6,3.3,t)*14));P.boneco('runa_p',0,68,58,{corte:t>4.3?cl((t-4.3)/.5):0});const c=sv(1.9,2.7,t);if(c>0){P.mancha(59,66,11,5,.6);P.boneco('roupas',0,59,67,{z:(1-c)*13,corte:c<1?.35:0,claro:1.6});if(c>=1){P.mancha(76,70,5,2,.6);P.figura(s.pao,76,72);}}if(s.k<.98){P.mancha(59,64,7,4,.6);P.boneco('garoto_runa',6+((t*6|0)%4),59,64,{z:8+3*Math.sin(t*3),corte:s.k});}if(t>1.6)guardas(P,A,[[48,s.g,0],[70,s.g+10,3]],s.g<=94);A.poe(P,'roxo');P.particulas(1/30);}});
  // ---------- a sala
  C.push({d:14.4,entra:1.1,sai:.4,falas:[[3.6,[[CINZA,'Oi?… Tem alguém aí?'],['voz','Tem. Faz trezentos anos que tem.']]],[5.6,[[CINZA,'Que lugar é esse?'],['voz','Um lugar sem relógio. A saída abre para um só.'],[CINZA,'Para quem?'],['voz','Para o melhor. Fica parado, vou te dar uma chance.']]],[9.3,[['voz',ELE[this.el]]]],[13,[[CORVO,'Outro? Esse ainda tem cara de sono.'],[GAR(this.el),'Eu não quero brigar.'],[CORVO,'Ninguém queria, garoto. Vem, eu pego leve no primeiro.']]]],
    ini(P,s,A){Sala.climaSala(P);s.l=[0,0,0,0,0,0];A.f=new N.Fluido(144,208);A.f.it=9;s.k=.12;},
    anda(P,t,s,A){[4,5,2,3,0,1].forEach((q,i)=>{if(t>1.6+i*.36)s.l[q]=Math.min(1,s.l[q]+.08);});s.k=L(.35,1,sv(1.6,4,t));const e=A.el;if(t>8.5&&t<9.3&&!A.conv)for(let i=0;i<64;i+=4)A.f.sopra(72+N.DX[i]*6,107+N.DY[i]*5,3.4,N.DX[i]*3.6-N.DY[i]*2.2,N.DY[i]*3.4+N.DX[i]*2.2,e,.60,.8);if(t>8.5&&!s.an){s.an=1;A.fx.anel(117,176,46,Tema.COR[e],.7);}},
    des(P,t,s,A){const vy=Math.min(338-H,t<10?181-H*.5:L(181-H*.5,Math.max(0,150-H*.5),sv(10,12,t)));P.fundo('arena',57,vy);P.escuro=()=>s.k;P.pulso=.35+.65*sv(3,5,t)+(t>8.4&&t<9.3?1.2:0);Sala.braseiros(P,A.v,s.l);
      const x=117,y=181,e=A.el,tem=t>8.7;let n='cinza',q=2*15+14;if(t>4)q=2*15+13;if(t>4.4)q=12;if(t>4.9)q=(A.v*4|0)&3;if(tem){n='mago0_'+e;q=t<9.2?12:t>10.4?4*23+((A.v*4|0)&3):(A.v*4|0)&3;}P.mancha(x,y,8,4,.5);P.boneco(n,q,x,y,{cor:tem?e:4});
      const orb=[];if(t>6&&t<8.9){const v=sv(6,6.6,t),g=t<7.8?(t-6)*(t-6)*2.6:(1.8*1.8*2.6)+(1-Math.pow(1-cl((t-7.8)/.7),2))*2.4;for(let i=0;i<4;i++){const a=g+i*Math.PI/2+.36,r=t>8.5?L(1,0,cl((t-8.5)/.35)):1;if(t>8.45&&i!==e)continue;const X=x+Math.cos(a)*26*v*r,Y=y-8+Math.sin(a)*17*v*r;orb.push([X,Y,i]);const c=Tema.COR[i];P.luz(X,Y,c[0],c[1],c[2],1.4);if(R()<.8)P.solta({x:X,y:Y,vx:0,vy:-4,v:.4,r:c[0],gg:c[1],b:c[2],f:2});}}
      if(t>10.8){const yy=L(92,126,sv(10.8,12.6,t));P.mancha(x,yy,8,4,.5);P.boneco('mago2_0',t<12.6?4+((A.v*9|0)&7):(A.v*4|0)&3,x,yy,{cor:7,claro:t<11.4?L(.3,1.3,cl((t-10.8)/.6)):1.3});}
      P.ilumina(A.f,1/E);P.pinta(A.f,1/E);Sala.FOGOS.forEach(([a,b],i)=>{if(s.l[i]>.1)Sala.fogueira(P,a,b,A.v+i*3,s.l[i]);});A.fx.passo(P,A.f,[35,P.cam[1]/E|0,110,(P.cam[1]+H)/E|0],120,E);A.fx.cima(P);P.particulas(1/30);for(const [X,Y,i] of orb)P.carimbo('pedras',i,X-P.cam[0],Y-P.cam[1],{cor:Tema.COR[i],e:1.2,m:1.1});}});
  return C;}
}
window.Historia=Historia;
})();
