// PRAIA — a chegada de quem vai jogar no cooperativo. Uma praia, uma pedra que a onda deixou, e o Nico do outro lado.
// Tudo é desenhado ponto a ponto: o mar tem fundo, crista, espuma e refluxo, e a areia fica molhada por um tempo depois que a onda volta.
(function(){
'use strict';
const N=window.Nucleo,MG=window.Mago,{T,COR8}=window.Tema,W=120,A=window.App.prototype,R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,L=(a,b,t)=>a+(b-a)*t,sv=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);};
const LUGAR='Ubatuba, 1996',MUNDO=372,ORLA=150,ALC=25,BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
// ---------- ruído que se repete, pronto de antemão ----------
const Q=128,RU=(()=>{const g=N.sorteio(77),n=new Float32Array(Q*Q);for(const [c,a] of [[8,.55],[16,.28],[32,.17]]){const m=[...Array(c*c)].map(()=>g());for(let y=0;y<Q;y++)for(let x=0;x<Q;x++){const X=x*c/Q,Y=y*c/Q,i=X|0,j=Y|0,u=X-i,v=Y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),q=(a,b)=>m[(b%c)*c+a%c];n[y*Q+x]+=a*((q(i,j)*(1-s)+q(i+1,j)*s)*(1-t)+(q(i,j+1)*(1-s)+q(i+1,j+1)*s)*t);}}return n;})(),ru=(x,y)=>RU[((y|0)&127)<<7|(x|0)&127];
const FUNDO=[[20,66,112],[24,84,132],[30,104,150],[40,128,166],[58,154,180],[86,182,192],[124,206,202],[166,226,212]],AREIA=[[206,164,108],[222,182,124],[236,200,142],[244,214,160],[250,226,178]],MOLHO=[[148,112,80],[164,126,90],[180,140,100]],ESP=[250,254,250];
const orla=x=>ORLA+5*Math.sin(x*.043+.6)+3*Math.sin(x*.101+2);
// a onda sobe depressa e volta devagar. devolve [quanto subiu, se está voltando]
const PER=6.6,onda=t=>{const u=((t%PER)+PER)%PER;return u<1.7?[1-Math.pow(1-u/1.7,2.2),0]:u<5.6?[1-sv(1.7,5.6,u),1]:[0,1];};
function mar(P,t,cy,o={}){const {H,px}=P,[s,volta]=onda(t),pas=o.pegadas||[];for(let y=0;y<H;y++){const wy=y+cy;for(let x=0;x<W;x++){const sh=orla(x),e=sh+ALC*s*(.80+.40*ru(x*1.6+31,t*3+7)),d=e-wy,by=BY[(y&3)<<2|x&3];let c;
    if(d>0){const D=sh-wy;// água
      if(D<6){// lâmina fina em cima da areia: quanto mais perto da beira, mais se vê o chão
        const k=cl(d/16),n=ru(x*2.2+t*9,wy*2.2-t*(volta?-14:10));c=MOLHO[1].map((v,i)=>v+(FUNDO[6][i]-v)*(.30+.45*k));if(n>.60-.06*k)c=c.map((v,i)=>v+(255-v)*.42);if(d<2.2||d<5.5&&n>.47||volta&&d<13&&n>.60)c=ESP;}
      else{const ond=(D+t*9.5+ru(x*.8,wy*.5+t*3)*17)/37,f=ond-Math.floor(ond),ra=cl(D/150);let v=(1-Math.pow(ra,.72))*7.2+by*.95;v+=f<.10?1.3:f<.24?.55:f>.80?-.75:0;const m=ru(x*1.25+t*7,wy*1.9-t*5),m2=ru(x*1.7-t*6+50,wy*1.5+t*4);if(D<92&&Math.abs(m-m2)<.020)v+=1.1;c=FUNDO[Math.max(0,Math.min(7,Math.round(v)))];
        const br=ru(x*2.1+Math.floor(ond)*37,wy*2.1+t*2);if(f<.085&&D<108&&br>.40+.16*ra)c=ESP;else if(f<.19&&D<54&&br>.55)c=[206,240,232];
        const h=((x*73856093)^(wy*19349663)^((t*5|0)*83492791))>>>0;if(h%1700===0)c=[255,255,246];}}
    else{const mx=sh+ALC*1.13+3*ru(x*2,9)-wy,n=ru(x*2.6,wy*2.6),g=ru(x*.55+9,wy*.42);// areia
      if(mx>0){const rec=cl((10+d)/10)*(volta?1:.4);c=MOLHO[Math.max(0,Math.min(2,Math.round(cl(1-mx/34)*2+by)))];const br=.12+.42*rec+(n>.56?.10:0);c=c.map((v,i)=>v+([196,226,232][i]-v)*br*(.55+.45*g));if(mx<2.4&&n>.50)c=[236,224,200];if(volta&&d>-7&&n>.62)c=[232,240,234];}
      else{let v=1.1+g*2.6+by*.9+(n-.5)*1.2-cl((wy-300)/140)*.6;c=AREIA[Math.max(0,Math.min(4,Math.round(v)))];if(ru(x*7.3+3,wy*7.1)>.80)c=AREIA[Math.max(0,Math.round(v)-1)];}}
    const p=(y*W+x)*4;px[p]=c[0];px[p+1]=c[1];px[p+2]=c[2];px[p+3]=255;}}
  for(const [x,y] of pas)escurece(P,x,y-cy,1.4,1,.80);}
// ---------- colar um desenho direto na imagem ----------
const escurece=(P,x,y,rx,ry,k)=>{for(let j=Math.ceil(y-ry);j<=y+ry;j++)for(let i=Math.ceil(x-rx);i<=x+rx;i++){if(i<0||j<0||i>=W||j>=P.H||((i-x)/rx)**2+((j-y)/ry)**2>1)continue;const p=(j*W+i)*4;P.px[p]*=k;P.px[p+1]*=k;P.px[p+2]*=k+.05;}};
let selo=null,ns=0;
const sombra=(P,n,q,x,y,{esp=0,k=.66,dx=.52,dy=-.20,z=0}={})=>{const S=window.Arte.a.s[n],f=S&&S.f[q];if(!f||!f.w)return;if(!selo||selo.length!==W*P.H)selo=new Uint16Array(W*P.H);ns=ns+1&65535;for(let j=0;j<f.h;j++)for(let i=0;i<f.w;i++){if(!f.a[j*f.w+i])continue;const h=S.pe-f.y-j+z,X=Math.round(x+(esp?S.w-1-f.x-i:f.x+i)-S.w/2+h*dx),Y=Math.round(y+h*dy);if(X<0||Y<0||X>=W||Y>=P.H)continue;const p=Y*W+X;if(selo[p]===ns)continue;selo[p]=ns;const o=p*4;P.px[o]*=k;P.px[o+1]*=k;P.px[o+2]*=k+.07;}};
const cola=(P,n,q,x,y,o={})=>{const S=window.Arte.a.s[n],f=S&&S.f[q];if(!f||!f.w)return;const V=256+(o.cor||0)*32-224,e=o.e||1,am=o.amb||[1.06,1.02,.95],X=Math.round(x-S.w*e/2),Y=Math.round(y-S.pe*e-(o.z||0));for(let j=0;j<f.h*e;j++)for(let i=0;i<f.w*e;i++){const u=i/e|0,v=j/e|0,c=v*f.w+u;let a=f.a[c];if(!a||o.corte&&window.Arte.RU[(c*7+q*13)&4095]<o.corte)continue;if(a>=224)a+=V;const xx=X+(o.esp?Math.round((S.w-f.x)*e)-1-i:Math.round(f.x*e)+i),yy=Y+Math.round(f.y*e)+j;if(xx<0||yy<0||xx>=W||yy>=P.H||o.ate!=null&&yy>o.ate)continue;const g=P.cor(a),em=(f.k[c]&7)/7,b=.40+.78*Math.min(1,(f.k[c]>>3)/23)*P.kt[f.n[c]]*1.25+(o.luz||0),p=(yy*W+xx)*4,al=o.a??1;for(let z=0;z<3;z++){const w=Math.min(255,g[z]*255*(b*am[z]*(1-em)+em*1.15));P.px[p+z]+=(w-P.px[p+z])*al;}}};
const gente=(P,n,x,y,vx,vy,d,o={})=>{const [k,esp]=window.Arte.lado(vx,vy),q=o.q!=null?o.q:k*10+(o.par?8+((o.v*1.4+x|0)&1):Math.floor(d/2.3)&7);if(!o.semsombra)sombra(P,n,q,x,y,{esp,z:o.z});cola(P,n,q,x,y,{esp,...o});};
const tomDe=c=>[0,2,1,2,1,0][c]; // tom de pele de cada criança
// ---------- a cena ----------
class Chegada{
  constructor(app){this.app=app;this.P=app.P;this.U=app.U;this.H=app.H;this.v=0;this.c=-1;this.nome='';this.cor=0;this.el=-1;this.pas=[];this.areia=[];this.poeira=[];this.g=[{x:-20,y:40,v:26,a:.05,f:0},{x:-64,y:66,v:23,a:.02,f:2},{x:150,y:20,v:-20,a:.03,f:4}];this.P.clima([1.16,1.06,.86],[.36,.38,.46],[-.5,.62,.6]);
    this.kids=[[17,226],[37,236],[57,228],[104,226],[84,237],[66,246]].map(([x,y],i)=>({i,x,y,vx:0,vy:1,d:0}));this.cy=0;this.vai('abre');}
  vai(f){this.fase=f;this.t=0;this.conv=null;this.k=0;this['ini_'+f]?.();}
  get mus(){return{abre:'praia',quem:'praia',pais:'praia',corre:'praia',maos:'cinzas',cai:'sonho'}[this.fase]||'sonho';}
  eu(manto){return{n:this.nome||(this.c>2?'Menina':'Menino'),s:'rosto_praia',q:manto?6+this.c*4+Math.max(0,this.el):this.c,cor:manto?(this.cor?3+this.cor:Math.max(0,this.el)):0};}
  fala(l,fim){this.conv=new window.Conversa(l,()=>{this.conv=null;fim?.();});}
  toque(){if(this.conv)this.conv.toque();}
  passo(){this.v+=1/30;this.P.t+=1/30;if(this.conv)this.conv.passo();else this.t+=1/30;for(const g of this.g){g.x+=g.v/30;g.y+=Math.sin(this.v*.7+g.f)*.10;if(g.x>170||g.x<-50){g.v*=-1;g.y=this.cy+20+R()*110;}}if(['abre','quem','pais','corre'].includes(this.fase)){this.app.som?.mar(onda(this.v)[0],1);if(R()<.0045)this.app.som?.gaivota();}else if(this.fase==='maos')this.app.som?.mar(.25,.6);else this.app.som?.mar(0,0);this['faz_'+this.fase]?.();}
  desenha(){this.U.novo();this['des_'+this.fase]();if(this.conv)this.conv.desenha(this.U);}
  // o mundo da praia, com tudo no lugar
  mundo(cy,op={}){const P=this.P,v=this.v,t=v;mar(P,t,cy,{pegadas:this.pas});const D=[],p=(y,f)=>D.push([y,f]),obj=(n,q,x,y,o={})=>p(o.base??y,()=>{sombra(P,n,q,x,y-cy,o);cola(P,n,q,x,y-cy,o);});
    const b=Math.sin(v*1.1)*1.4;escurece(P,84,46-cy+b,20,4,.72);cola(P,'barco',0,84,44-cy+b,{luz:.42});for(let i=-16;i<17;i++)if(ru(i*3+v*9,4)>.42)P.ponto(84+i+P.cam[0],47-cy+b+P.cam[1],[.96,1,.98],.8);
    obj('coqueiro',[0,1,2,1][(v*1.6|0)&3],4,352,{base:352});obj('coqueiro',[1,2,1,0][(v*1.4|0)&3],112,366,{base:366});obj('prancha',0,110,262,{luz:.40});obj('castelo',0,61,212);obj('balde',0,76,216);obj('guardasol',1,98,306);obj('toalha',0,92,314,{k:.8});obj('cadeira',0,73,322);
    p(268,()=>{cola(P,'toalha',0,30,284-cy);});obj('guardasol',0,16,276);obj('isopor',0,50,281);const tm=Math.max(0,tomDe(this.c)),fl=this.conv&&this.conv.atual[0],q=fl&&fl.mae?2+((v*5|0)&1):fl&&fl.pai?4+((v*4|0)&1):(v*.8|0)&1;if(this.c>=0)obj('pais'+tm,q,36,282);
    const cx=8+((v*3.2)%46),cq=Math.floor(v*9)&3;obj('caranguejo',cq,cx<31?cx:62-cx,197+Math.sin(v)*2,{esp:cx<31?0:1});
    for(const k of this.kids){if(op.sem===k.i)continue;p(k.y,()=>{const z=k.pula>0?Math.abs(Math.sin(k.pula*6))*7:0;gente(P,'praia'+k.i,k.x,k.y-cy,k.vx,k.vy,k.d,{par:!k.anda,v,z,q:k.pose});});}
    if(this.bola)p(this.bola.y,()=>{const o=this.bola;escurece(P,o.x+o.z*.4,o.y-cy-o.z*.15,4,2.4,.68);cola(P,'bola',0,o.x,o.y-cy,{z:o.z});});
    if(this.pedra)p(this.pedra[1],()=>{const [x,y]=this.pedra,k=.6+.4*Math.sin(v*4);for(let j=-9;j<=9;j++)for(let i=-13;i<=13;i++){const d=(i/13)**2+(j/9)**2;if(d<1)P.ponto(x+i+P.cam[0],y-cy+j+P.cam[1],[.78,.56,1],(1-d)*(.30+.25*k));}cola(P,'runa_p',0,x,y-cy+3,{luz:.3*k});for(let a=0;a<4;a++){const l=4+3*k;for(let r=2;r<l+(a&1?0:3);r++)P.ponto(x+Math.cos(a*1.571+v*.3)*r+P.cam[0],y-2-cy+Math.sin(a*1.571+v*.3)*r+P.cam[1],[1,.94,1],.75*(1-r/11));}});
    D.sort((a,c)=>a[0]-c[0]);for(const [,f] of D)f();
    for(const g of this.g){const q=(Math.floor(v*7+g.f)%6+6)%6,pl=Math.sin(v*.5+g.f)>.2?0:q,e=g.v<0;sombra(P,'gaivota',pl,g.x+16,g.y+30-cy,{esp:e,dx:0,dy:0,k:.76});cola(P,'gaivota',pl,g.x,g.y-cy,{esp:e});}
    // a luz do sol escorre de lado
    const px=P.px;for(let y=0;y<this.H;y++)for(let x=0;x<W;x++){const u=ru((x*.6-y*.35)+v*2.2+200,40);if(u<.60)continue;const o=(y*W+x)*4,k=(u-.60)*.42;px[o]+=(255-px[o])*k;px[o+1]+=(238-px[o+1])*k;px[o+2]+=(190-px[o+2])*k*.7;}}
  placa(){const t=this.t,U=this.U;if(t>.7&&t<4.4){const w=U.larg(LUGAR)+12,a=cl((t-.7)/.4)*cl((4.4-t)/.5);U.painel((W-w)/2,this.H-34,w,15,{a});U.txt(LUGAR,W/2,this.H-30,[236,218,184],{meio:1,a});}}
  // ---------- 1: do mar até as crianças ----------
  faz_abre(){this.cy=L(0,this.alvo(),sv(1.2,5,this.t));if(this.t>5.1)this.vai('quem');}
  alvo(){return cl(252-this.H*.56,0,MUNDO-this.H);}
  des_abre(){this.mundo(Math.round(this.cy));this.placa();if(this.t<1)this.P.apaga(1-this.t);}
  // ---------- 2: quem é você ----------
  faz_quem(){this.cy=this.alvo();for(const k of this.kids)if(k.pula>0)k.pula-=1/30;}
  des_quem(){const U=this.U,cy=Math.round(this.cy),s=this.sel;this.mundo(cy);this.P.texto('Quem é você?',W/2,this.app.topo+14,[255,250,232],{meio:1});for(const k of this.kids){U.toca('kid:'+k.i,k.x-9,k.y-cy-27,18,32);if(s===k.i){const y=k.y-cy-33+Math.round(Math.sin(this.v*6));for(let j=0;j<4;j++)U.ret(k.x-3+j,y+j,7-j*2,1,T.ouro);}}if(s!=null)U.botao('souEu',18,this.H-30,W-36,21,'Sou eu',{pri:1});}
  // ---------- 3: os pais ----------
  ini_pais(){const e=this.kids[this.c];this.bola={x:88,y:250,z:0,t:0};this.eu_=e;}
  brinca(){const l=this.kids.filter(k=>k.i!==this.c),b=this.bola;b.t+=1/30;const u=(b.t%1.6)/1.6,n=Math.floor(b.t/1.6),P0=[[92,232],[108,246],[88,262],[70,246]],p=P0[n&3],q=P0[(n+1)&3];b.x=L(p[0],q[0],u);b.y=L(p[1],q[1],u);b.z=Math.sin(u*3.14)*16+2;l.forEach((k,i)=>{const a=i<4?P0[i]:[40,232],dx=a[0]+(i<4?6:0)-k.x,dy=a[1]+4-k.y,m=Math.hypot(dx,dy);if(m>1.5){k.x+=dx/m*.9;k.y+=dy/m*.9;k.vx=dx;k.vy=dy;k.d+=.9;k.anda=1;}else{k.anda=0;k.vx=b.x-k.x;k.vy=b.y-k.y;k.pula=i<4&&((n&3)===i)&&u<.5?.5-u:0;}});}
  anda(k,x,y,v){const dx=x-k.x,dy=y-k.y,m=Math.hypot(dx,dy);if(m<1){k.anda=0;return true;}const p=Math.min(m,v/30);k.vx=dx;k.vy=dy;k.x+=dx/m*p;k.y+=dy/m*p;k.d+=p;k.anda=1;if((k.pg=(k.pg||0)+p)>5){k.pg=0;k.pe=!k.pe;this.pas.push([k.x+(k.pe?1.6:-1.6),k.y]);if(this.pas.length>60)this.pas.shift();}return false;}
  faz_pais(){this.brinca();const k=this.eu_,chegou=this.anda(k,54,291,44);if(chegou){k.vx=-1;k.vy=-.2;}this.cy=L(this.cy,cl(286-this.H*.52,0,MUNDO-this.H),.06);if(chegou&&this.t>1&&!this.k){this.k=1;const n=this.c,mae={n:'Mãe',s:'rosto_praia',q:30+tomDe(n)*2,dir:1,mae:1},pai={n:'Pai',s:'rosto_praia',q:31+tomDe(n)*2,dir:1,pai:1},e=this.eu();this.fala([[mae,'Passou o protetor?'],[e,'Passei!'],[mae,'Nas orelhas também?'],[e,'…Passei.'],[pai,'Fica onde eu consiga te ver, tá?'],[e,'Tá!']],()=>this.vai('corre'));}}
  des_pais(){this.mundo(Math.round(this.cy));}
  // ---------- 4: a onda deixa uma pedra ----------
  ini_corre(){this.k=0;}
  faz_corre(){this.brinca();const k=this.eu_,t=this.t;this.cy=L(this.cy,cl(k.y-this.H*.50,0,MUNDO-this.H),.10);if(this.k===0){if(this.anda(k,46,226,46))this.k=1;}else if(this.k===1){if(this.anda(k,34,192,40)){this.k=2;this.t2=0;}}else if(this.k===2){// espera a onda subir e voltar
      const [s,vo]=onda(this.v);k.vx=.2;k.vy=-1;if(!vo&&s>.6&&!this.pedra)this.sobe=1;if(this.sobe&&vo&&s<.72&&!this.pedra){this.pedra=[52,166];this.app.som?.toca('segredo');}if(this.pedra&&s<.28&&!this.conv&&!this.disse){this.disse=1;k.vx=1;k.vy=-.9;this.fala([[this.eu(),'Ué. Que pedra é essa?'],[this.eu(),'Ela tá brilhando.']],()=>{this.k=3;});}}
    else if(this.k===3){if(this.anda(k,46,173,26)){this.k=4;k.vx=.7;k.vy=-.7;this.t4=0;}}else{this.t4+=1/30;k.pose=50+Math.min(3,this.t4*6|0);if(this.t4>1)this.vai('maos');}void t;}
  des_corre(){this.mundo(Math.round(this.cy));if(this.k===4&&this.t4>.6)this.P.apaga(cl((this.t4-.6)/.4));}
  // ---------- 5: as duas mãos em volta da pedra ----------
  faz_maos(){const t=this.t,cy=this.H-34;/* cava, levanta e a areia escorre entre os dedos */if(t>3.9&&t<4.9&&R()<.85)for(const l of [-1,1])this.areia.push({x:60+l*(L(25,14,cl(t-3.9))+R()*7),y:cy+4+R()*12,vx:l*(6+R()*20),vy:-16-R()*26,c:cy+18+R()*8});if(t>4.9&&t<7.4&&R()<(t<5.8?1.6:.45))this.areia.push({x:60+(R()-.5)*34,y:cy+8-R()*6,vx:(R()-.5)*3,vy:4+R()*8,c:cy+20+R()*7});this.areia=this.areia.filter(p=>{p.vy+=5.2;p.x+=p.vx/30;p.y+=p.vy/30;return p.y<p.c;});if(t>6&&!this.pux){this.pux=1;this.app.som?.toca('tremor');this.app.vibra(120);}if(t>7.9)this.vai('cai');if(R()<.35)this.poeira.push({x:60+(R()-.5)*30,y:R()*20,v:.5+R(),z:0,l:1});this.poeira=this.poeira.filter(p=>(p.l-=.02)>0);}
  des_maos(){const P=this.P,{H,px}=P,t=this.t,v=this.v,cy=H-34/* perto da beira: braço de criança é curto */,cx=60;P.cam=[0,0];
    // areia molhada de perto; a última onda passa por cima da pedra e volta
    const fundo_=cy-74+5*Math.sin(v*1.3),lam=t<1.1?L(-10,cy+50,1-Math.pow(1-t/1.1,2)):L(cy+50,Math.max(-30,fundo_),sv(1.1,3.1,t)),vo=t>1.1,L0=.55+.18*Math.sin(v*3.6)+.30*sv(2.2,3.2,t),fe=sv(4.1,5.5,t),puxa=sv(5.9,7.8,t),cava=sv(3.9,4.9,t),sobe=sv(4.9,5.6,t);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const g=ru(x*.8+20,y*.8),n=ru(x*3.1,y*3.1),r=ru(x*.35+90,y*1.5),by=BY[(y&3)<<2|x&3];let c=[[116,86,68],[138,104,80],[160,122,92],[180,140,104]][Math.max(0,Math.min(3,Math.round(.6+g*2.6+(n-.5)*1.5+by*.9)))];const br=.10+(r>.52?.13:0)+(vo?.18*cl(1-(y-lam)/70)*(y>lam?1:0):0);c=[c[0]+(190-c[0])*br,c[1]+(222-c[1])*br,c[2]+(232-c[2])*br];const e=lam+7*Math.sin(x*.07+1)+10*(ru(x*1.3,v*4)-.5),d=e-y;if(d>0){const f=ru(x*1.7+v*8,y*1.7-(vo?-v*22:v*22)),k=.42+.20*cl(d/60);c=[c[0]+(110-c[0])*k,c[1]+(196-c[1])*k,c[2]+(200-c[2])*k];if(f>.57)c=c.map(q=>q+(255-q)*.45);if(d<4||d<12&&f>.45||vo&&d<30&&f>.60)c=ESP;}const o=(y*W+x)*4;px[o]=c[0];px[o+1]=c[1];px[o+2]=c[2];px[o+3]=255;}
    for(const [x,y,c] of [[15,cy-44,[240,214,190]],[103,cy-8,[232,170,150]],[103,cy-52,[250,240,224]]])for(let j=-3;j<=3;j++)for(let i=-4;i<=4;i++){const d=(i/4)**2+(j/3)**2;if(d>1)continue;const o=((y+j)*W+x+i)*4,k=(i&1?.86:1)*(1-.2*(j+3)/6);if(y+j>=0&&y+j<H){px[o]=c[0]*k;px[o+1]=c[1]*k;px[o+2]=c[2]*k;}}
    const bri=L0*(1+1.1*puxa),tm=tomDe(this.c),f=t<2.7?-1:t<3.4?Math.min(7,(t-2.7)/.7*8|0):t<3.9?8+((t*11|0)&3):t<4.9?Math.min(19,12+((t-3.9)*8|0)):t<5.6?Math.min(25,20+((t-4.9)/.7*6|0)):26+((t*(puxa?18:9)|0)&3),tr=puxa*1.4,jx=(R()-.5)*tr,jy=(R()-.5)*tr;
    // o dia escurece em volta enquanto a luz cresce
    const es=1-.56*fe-.10*puxa;if(es<1)for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*W+x)*4,d=Math.min(1,Math.hypot(x-cx,y-cy)/120),k=es-(1-es)*.35*d;px[o]*=k;px[o+1]*=k*.97;px[o+2]=Math.min(255,px[o+2]*(k+.06));}
    // o sulco: dois rasgos onde as mãos entram, que se juntam num buraco quando ela sai. a areia empurrada fica amontoada na beira
    if(cava>0)for(let y=cy-26;y<Math.min(H,cy+60);y++)for(let x=6;x<114;x++){const X=x-cx,Y=y-cy-9,l=X<0?-1:1,gr=(ru(x*1.7+9,y*1.7)-.5)*.42,ab=L(31,17,cava)+Math.max(0,Y)*.10,lg=L(4,14,cava),d1=((X-l*ab)/lg)**2+(Y/(Y>0?14+22*cava:9+7*cava))**2,d2=(X/(37*sobe+.01))**2+(Y/(22*sobe+.01))**2,d=Math.min(d1,sobe>.02?d2:9)+gr;if(d>2.1)continue;const o=(y*W+x)*4;let k;if(d<1){k=d<.40?.40:d<.72?.52:.68;if(ru(x*2.6,y*2.6)>.66)k+=.09;k=1-(1-k)*cl(cava*1.6);}else{/* o monte de areia na beira: claro em cima, sombra do lado de cá */const m=(2.1-d)/1.1;k=1+(Y>-4||X<-8?.52:.28)*m*cl(cava*1.6)*(ru(x*2.2+40,y*2.2)>.42?1:.45);}px[o]=Math.min(255,px[o]*k);px[o+1]=Math.min(255,px[o+1]*k*(d<1?.97:1));px[o+2]=Math.min(255,px[o+2]*k);}
    // a pedra, meio enterrada até as mãos levantarem
    const mais=Math.round(5*sobe),so=Math.round(11.4*sobe)+mais,pg=window.Arte.a.s.runa_m;if(sobe<1)escurece(P,cx+2,cy+11,17,6,.66+.34*sobe);cola(P,'runa_m',0,cx+jx,cy+1-19-so+pg.pe+jy,{luz:.25*bri,...(sobe>0?{}:{ate:cy+9+Math.round(cava*4)})});
    window.Maos.segura(P,'maos_praia'+tm,Math.max(0,f),f<0?-999:cx-60+jx,cy-75+jy-mais,{cx:cx+jx,cy:cy+jy-so,L:Math.min(1.5,bri*(1+.35*fe)),cor:[.74,.50,1.25],rx:16,ry:13,t:v,fenda:cava>.5?1.6:0,concha:sv(4.3,5.1,t),amb:[1.04,1,.94].map(q=>q*(1-.42*fe))});
    for(const p of this.areia)P.ponto(p.x,p.y,(p.x*7|0)%3?[.80,.64,.46]:[.62,.47,.34],1);
    for(const p of this.poeira){const x=p.x+Math.sin(v*2+p.y)*2,y=cy-6-(1-p.l)*46*p.v-p.y;if(bri>.4)P.ponto(x,y,[.92,.80,1],p.l*.7);}
    if(t<.3)P.apaga(1-t/.3);if(t>7.1)P.apaga(sv(7.1,7.8,t),[236,220,255]);}
  // ---------- 6: cai no escuro, e alguém fala ----------
  ini_cai(){this.f=new N.Fluido(62,(this.H>>1)+2);this.f.it=7;this.f.reage=false;this.est=[...Array(46)].map(()=>[R()*W,R()*this.H,.3+R()*1.2]);this.y=-30;}
  vazio(q){const P=this.P,{H,px}=P,v=this.v;P.cam=[0,0];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const n=ru(x*.5+v*3,y*.5-v*2)*.6+ru(x*1.3-v*4,y*1.3)*.4,k=.75+n*.7,b=BY[(y&3)<<2|x&3]*.12,d=1-Math.min(1,Math.hypot(x-60,(y-H*.5)*.62)/92),o=(y*W+x)*4,a=Math.round((k+b)*6)/6;px[o]=(16+26*d*q+6*d)*a;px[o+1]=(9+17*d*q+3*d)*a;px[o+2]=(30+4*d*q+22*d)*a;px[o+3]=255;}for(const s of this.est){s[1]-=s[2]*(this.fase==='cai'?2.6:.35);if(s[1]<0)s[1]=H;for(let i=0;i<(this.fase==='cai'?s[2]*5:1);i++)P.ponto(s[0],s[1]+i,[.82,.72,1],.28+.4*s[2]/1.5*(1-i/7));}}
  faz_cai(){this.y=L(this.y,this.H*.46,.035);if(this.t>2.2&&!this.k){this.k=1;this.fala([[{n:'?',c:[255,214,140],voz:1},'Calma. Respira.'],[this.eu(),'Quem tá falando?'],[this.eu(),'Cadê a minha mãe?']],()=>this.vai('nico'));}}
  des_cai(){const P=this.P,t=this.t,x=60+Math.sin(this.v*1.1)*3;this.vazio(0);const q=[50,51,50,54][(this.v*2|0)&3];for(let j=-38;j<=38;j++)for(let i=-38;i<=38;i++){const d=(i*i+j*j)/1444;if(d<1)P.ponto(x+i,this.y-10+j,[.74,.54,1],(1-d)*.24);}cola(P,'praia'+this.c,54+((this.v*2|0)&1),x,this.y+18+Math.sin(this.v*1.7)*3,{e:2});if(t<.8)P.apaga(1-t/.8,[236,220,255]);void q;}
  // ---------- 7: o Nico ----------
  chao(y,q=1){const P=this.P;for(let j=-15;j<=19;j++)for(let i=-57;i<=57;i++){const d=(i/57)**2+((j>4?j-4:j)/14)**2;if(d>1)continue;const lado=j>4&&(i/57)**2+(j/14)**2>1,n=ru(i*2+60,j*3+40),k=(lado?.42:.80+.35*n)*q;P.ponto(60+i,y+j,lado?[.20*k,.15*k,.26*k]:[.42*k,.34*k,.48*k],1);}}
  cena2(op={}){const P=this.P,v=this.v,y=this.H*.44|0,ap=op.nico??1,q=this.sala??1,[kd,ke]=window.Arte.lado(-1,.55),[jd,je]=window.Arte.lado(1,.55);this.vazio(q);this.chao(y,.7+.3*q);if(ap>0){const X=86;for(let j=-54;j<=12;j++)for(let i=-34;i<=34;i++){const d=(i/34)**2+((j+20)/34)**2;if(d<1)P.ponto(X+i,y-2+j,[1,.80,.44],(1-d)*.26*ap*(.9+.1*Math.sin(v*4)));}cola(P,'mago7_0',kd*31+23+((v*2|0)&3),X,y+3,{esp:ke,corte:1-ap,e:2,luz:.14});}
    const kx=34,mo='mago'+(8+this.c)+'_'+Math.max(0,this.el),pu=this.troca>0?-Math.sin(this.troca*3.14)*5:0;if(this.manto)cola(P,mo,op.kq??(jd*31+23+((v*2+1|0)&3)),kx,y+3+pu,{esp:je,cor:this.cor?3+this.cor:Math.max(0,this.el),e:2,luz:.10});else cola(P,'praia'+this.c,jd*10+8+((v*1.4|0)&1),kx,y+3,{esp:je,e:2,luz:.10});
    if(this.troca>0){this.troca-=1/18;for(let i=0;i<22;i++){const a=R()*6.28,r=14+R()*18;P.ponto(kx+Math.cos(a)*r,y-20+Math.sin(a)*r*1.2,[1,.92,.7],.8);}}return y;}
  nic(){return{n:'Nico',s:'rosto_mago',q:28,cor:0,pula:8,dir:1};}
  ini_nico(){this.sala=0;}
  faz_nico(){this.sala=sv(.2,1.8,this.t);if(this.t>2&&!this.k){this.k=1;const e=this.eu(),n=this.nic();this.fala([[n,'Ela tá na praia. Lá não passou nem um minuto.'],[e,'E eu tô onde?'],[n,'Do lado de dentro da pedra. Já fiquei preso aqui, muito tempo.'],[e,'E saiu?'],[n,'Saí. E você também vai sair.'],[n,'Eu sou o Nico. E você, como se chama?']],()=>this.vai('nome'));}}
  des_nico(){this.cena2({nico:sv(.3,1.6,this.t)});}
  ini_nome(){this.campo_=0;this.sala=1;}
  des_nome(){const y=this.cena2(),U=this.U,H=this.H,yy=Math.max(y+28,H*.60|0);if(!this.campo_&&this.t>.1){this.campo_=1;this.app.poeCampo_(14,yy,W-28,19,this.nome,12,'Seu nome',v=>{this.nome=v;});}const ok=MG.limpa(this.nome).length>1;U.botao('okNome',30,yy+27,W-60,19,'Pronto',{pri:ok,des:!ok});}
  ini_oi(){const e=this.eu(),n=this.nic();this.fala([[n,this.nome+'. Tá bom.'],[n,this.nome+', escuta. Pra achar a saída, você vai ter que andar por aí. E não é vazio.'],[e,'Tem monstro?'],[n,'Tem sombra. Já foi gente, um dia.'],[n,'Pega um manto. De roupa de praia você não aguenta.']],()=>this.vai('manto'));}
  des_oi(){this.cena2();}
  ini_manto(){this.manto=1;this.troca=1;this.app.som?.toca('nivel');}
  des_manto(){const y=this.cena2(),U=this.U,H=this.H,yy=Math.max(y+36,H*.64|0);const CO=[[217,82,31],[150,150,166],[150,96,190],[150,40,52],[70,70,86],[236,226,200]];U.txt('Escolhe a cor',W/2,yy-12,T.claro,{meio:1});for(let c=0;c<6;c++){const x=9+c*17.4|0,on=this.cor===c,k=CO[c];U.ret(x,yy,15,15,on?[255,250,232]:T.esc);U.ret(x+1,yy+1,13,13,T.esc);U.ret(x+2,yy+2,11,11,k);U.ret(x+2,yy+2,11,3,k.map(v=>Math.min(255,v*1.3)));U.toca('mantoC:'+c,x-1,yy-3,17,21);}U.botao('okManto',30,yy+24,W-60,19,'Esse',{pri:1});}
  ini_mao(){const n=this.nic();this.fala([[n,'Ficou bom.'],[n,'Agora fecha a mão e pensa numa coisa só.']],()=>this.vai('poder'));}
  des_mao(){this.cena2();}
  des_poder(){const y=this.cena2(),U=this.U,H=this.H,yy=Math.max(y+26,H*.64|0),NM=['Fogo','Água','Vento','Pedra'];for(let e=0;e<4;e++){const x=7+(e&1)*54,Y=yy+(e>>1)*27,ap=U.aperta==='poder:'+e?1:0;U.painel(x,Y+ap,52,24,{b:COR8[e],f:COR8[e].map(v=>v*.18+12)});U.icone(['fogo','agua','ar','terra'][e],x+5,Y+7+ap,COR8[e]);U.txt(NM[e],x+20,Y+8+ap,T.claro);U.toca('poder:'+e,x,Y,52,26);}}
  ini_brilha(){this.f=new N.Fluido(62,(this.H>>1)+2);this.f.it=7;this.app.som?.toca('nivel');this.app.vibra(60);const n=this.nic(),S=window.Simbolos.S[this.el].n;this.k=0;this.S_=S;void n;}
  faz_brilha(){const y=(this.H*.44|0)-24,e=this.el;if(this.t<3||this.conv)for(let i=0;i<2;i++){const a=this.v*5+i*3.14;this.f.sopra((58+Math.cos(a)*5)/2,(y+Math.sin(a)*4)/2,1.7,-Math.sin(a)*.8,Math.cos(a)*.6-.5,e,e===1?.22:.40,.5);}this.f.passo();if(this.t>1.4&&!this.k){this.k=1;const n=this.nic(),m=this.eu(1);this.fala([[m,'Minha mão!'],[n,'É sua. Desenha esse sinal que ela sai.'],[n,'As sombras vêm em bando. Não fica parado.'],[n,'E se você achar mais alguém perdido, fica junto. Uma magia ajuda a outra.'],[m,'E a saída?'],[n,'Cada bando que você vence chega mais perto. Vai. Eu tô te ouvindo.']],()=>this.vai('fim'));}}
  des_brilha(){const y=this.cena2({kq:window.Arte.lado(1,.55)[0]*31+13+((this.v*5|0)%3)}),P=this.P,c=COR8[this.el],R_=['fogo','azul','azul','fogo'][this.el];void R_;P.tinta(this.f,0,this.el===0?[[.08,112,20,38],[.24,176,40,42],[.52,236,104,56],[.95,252,206,120]]:[[.08,...c.map(v=>v*.35)],[.24,...c.map(v=>v*.6)],[.5,...c],[.9,...c.map(v=>Math.min(255,v*1.25+30))]]);const a=sv(.3,1,this.t);if(a>0)this.app.Z().marca(this.el,W/2-13,Math.max(6,y-88),26,c.map(v=>v*a));}
  faz_fim(){if(this.t>1.1)this.app.acabaChegada();}
  des_fim(){this.cena2({nico:1-sv(0,.8,this.t)});this.P.apaga(sv(.3,1,this.t),[255,244,214]);}
}
Object.assign(A,{
  ini_chegada(){this.ch=new Chegada(this);},
  passa_chegada(){this.ch.passo();},
  des_chegada(){this.P.Hy=this.H;this.P.cam=[0,0];this.ch.desenha();},
  clicaChegada(a,b){const c=this.ch;if(!c||c.conv)return;const na=f=>c.fase===f;if(a==='kid'&&na('quem')){c.sel=+b;c.kids[+b].pula=.52;this.som?.toca('ponto');this.vibra(15);}else if(a==='souEu'&&na('quem')&&c.sel!=null){c.c=c.sel;c.vai('pais');}else if(a==='okNome'&&na('nome')){const n=MG.limpa(c.nome);if(n.length<2)return;c.nome=n;this.tiraCampo_();c.vai('oi');}else if(a==='mantoC'&&na('manto')){if(c.cor!==+b){c.cor=+b;c.troca=.6;this.som?.toca('ponto');}}else if(a==='okManto'&&na('manto'))c.vai('mao');else if(a==='poder'&&na('poder')){c.el=+b;c.vai('brilha');}},
  // a criança vira o personagem que joga
  acabaChegada(){const c=this.ch;this.ch=null;const cfg=this.s.cfg;this.s=this.mago=MG.novo({nome:c.nome,el:c.el,cara:c.c,cor:c.cor});this.s.cfg=cfg;this.s.qua=[];for(const i of Object.keys(this.s.sim).map(Number))this.noQuadro(i);this.salva();this.rede.liga(()=>MG.ficha(this.s));this.vai('online');}
});
window.Chegada=Chegada;
})();
