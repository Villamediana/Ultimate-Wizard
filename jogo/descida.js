// CÂMARA DO TEMPO — entrar e sair pela chama. o poço é o mesmo em que ele cai quando pega a pedra pela primeira vez (window.Poco, no fim).
// na ida o tempo congela numa onda, a chama puxa ele e ele cai por um poço que vai perdendo as pedras.
// na volta um facho puxa ele para cima, em pedacinhos; o poço passa ao contrário, os pedacinhos saem da chama e armam ele de novo, e outra onda põe tudo para andar.
// a primeira vez de cada uma é inteira; as outras são as mesmas cenas, correndo e sem fala.
(function(){
'use strict';
const W=120,TAU=Math.PI*2,R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,L=(a,b,t)=>a+(b-a)*t,sv=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},ac=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);};
const PARA=1.1,vazia=H=>({px:new Uint8ClampedArray(W*H*4),sem:new Uint8ClampedArray(W*H*4),x:60,y:H*.4,nx:60,ny:H*.4+20,h:H*.7});
// o boneco virado e no tamanho que for, com a luz de cima quente e a de baixo azul
function gira(P,nm,q,cor,cx,cy,Z,ang,quente,falta=0){const S=Arte.a.s[nm],f=S&&(S.f[q]||S.f[23]);if(!f||!f.w)return;const V=256+cor*32-224,c=Math.cos(-ang),n=Math.sin(-ang),r=Math.ceil(Math.hypot(f.w,f.h)*Z/2)+1,px=P.px,H=P.H;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const u=Math.floor((i*c-j*n)/Z+f.w/2),v=Math.floor((i*n+j*c)/Z+f.h/2);if(u<0||v<0||u>=f.w||v>=f.h)continue;const k=v*f.w+u;let a=f.a[k];if(!a||falta&&ac(cx+i|0,j+71)<falta)continue;if(a>=224)a+=V;const x=Math.round(cx+i),y=Math.round(cy+j);if(x<0||y<0||x>=W||y>=H)continue;const g=P.cor(a),b=.40+1.05*Math.min(1,(f.k[k]>>3)/24)*P.kt[f.n[k]],w=quente*cl(.5-j/r),p=(y*W+x)*4;px[p]=Math.min(255,g[0]*255*b*(.84+w*.7));px[p+1]=Math.min(255,g[1]*255*b*(.95+w*.2));px[p+2]=Math.min(255,g[2]*255*b*(1.14-w*.3)+8*(1-w));}}
// só o Nico recortado das duas fotos: com ele e sem ele. a sombra fica no chão
function recorta(F){const l=[],{px:a,sem:b}=F;for(let y=Math.max(0,Math.round(F.ny-32));y<=F.ny+5&&y<F.h;y++)for(let x=Math.max(0,Math.round(F.nx-15));x<=F.nx+15&&x<W;x++){const p=(y*W+x)*4,d=Math.abs(a[p]-b[p])+Math.abs(a[p+1]-b[p+1])+Math.abs(a[p+2]-b[p+2]);if(d<20)continue;const r=[0,1,2].map(i=>(a[p+i]+2)/(b[p+i]+2)),mx=Math.max(...r),mn=Math.min(...r);if(mx<.97&&mx-mn<.12&&y>F.ny-5)continue;l.push([x,y,a[p],a[p+1],a[p+2]]);}return l;}
// a mesma cena correndo. cada ponto diz em que segundo da cena inteira se está: [segundo de agora, segundo da inteira]
const corre=(c,pts,o={})=>{const q=t=>{let i=1;while(i<pts.length-1&&t>pts[i][0])i++;const [a,x]=pts[i-1],[b,y]=pts[i];return x+(y-x)*(t-a)/(b-a);};return{...c,d:pts[pts.length-1][0],falas:null,anda:c.anda&&((P,t,s,A,par)=>c.anda(P,q(t),s,A,par)),des:(P,t,s,A)=>c.des(P,q(t),s,A),...o};};
window.Descida=(app,H,nm,cor,EU,volta)=>{const F=app.foto||vazia(H),gente=recorta(F),dentro=new Uint8Array(W*H),base=F.y+5,fim=P=>{P.cam=[0,0];for(const a of P.L)a.fill(0);};for(const g of gente)dentro[g[1]*W+g[0]]=1;
  const faisca=[...Array(40)].map((_,i)=>({x:F.x+Math.sin(i*7.1)*(3+i%9*2),v:13+(i*31%17),o:(i*.137)%1,b:Math.sin(i*2.3)*5}));
  const alturaF=(f,t)=>((f.o+t*f.v/52)%1)*52,frio=(q,p,r,g,b,k)=>{const l=r*.34+g*.44+b*.22;q[p]=r+(l*.60-r)*k;q[p+1]=g+(l*.80-g)*k;q[p+2]=b+(Math.min(255,l*1.2+16)-b)*k;};
  const chama=(P,t,k,az)=>{for(let j=0;j<20*k;j++)for(let i=-10;i<=10;i++){const h=j/(18*k),n=Arte.ruido((i+30)*.30,j*.34+t*7.5),w=(1-h)*6*k+1,d=Math.abs(i+Math.sin(t*5+j*.5)*h*2.2)/w,v=(1-d*d)*(1.25-h*1.05)-(1-n)*.75*(.35+h),x=Math.round(F.x+i),y=Math.round(base-j);if(v<.12||y>=F.h||k<1.3&&dentro[y*W+x])continue;const c=v>.80?[1,.95,.76]:v>.55?[1,.80,.36]:v>.32?[.96,.50,.14]:[.70,.20,.07],b=v>.80?[.94,.98,1]:v>.55?[.55,.86,1]:v>.32?[.22,.52,1]:[.10,.22,.66];P.ponto(x,y,[0,1,2].map(q=>L(c[q],b[q],az)),v<.2?.6:1);}};
  // o poço visto de dentro: na boca, a sala da fogueira parada; em volta, fiadas de pedra que somem conforme `some`
  const [LZ,BR,BZ]=F.luz||[[165,92,44],[255,200,130],k=>[1,.62+.3*k,.26]],poco=(P,A,z,cx,cy,rr,some,es=25/rr,k=0)=>{const q=P.px,K=rr*3.1;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x-cx,Y=y-cy,d=Math.sqrt(X*X+Y*Y)+.01,p=(y*W+x)*4,n=Arte.ruido(x*.035+A.v*.12,y*.035+z*.35);let r=8+9*n,g=12+15*n,b=30+38*n;
        if(d<=rr){r*=1-k;g*=1-k;b*=1-k;const sx=Math.round(F.x+X*es),sy=Math.round(F.y+Y*es);if(sx>=0&&sy>=0&&sx<W&&sy<F.h){const i=(sy*W+sx)*4,l=1.05;r=F.sem[i]*l;g=F.sem[i+1]*l;b=F.sem[i+2]*l;if(k){const c=r*.34+g*.44+b*.22,m=k*cl((Math.hypot(sx-F.x,sy-F.y)-7)/7);r+=(c*.60-r)*m;g+=(c*.80-g)*m;b+=(Math.min(255,c*1.2+16)-b)*m;}}}
        else{const prof=K/d*2.2-z,row=Math.floor(prof*2.1),fr=prof*2.1-row,A_=(Math.atan2(Y,X)/TAU+.5)*14+(row&1)*.5,se=Math.floor(A_),fs=A_-se,h=ac(((se%14)+14)%14,row);
          if(h>some*1.08){const junta=fr<.13||fs<.05+.35/Math.max(6,d*.45),c=junta?.34:(.66+.5*ac(h*91,row))*(fr<.30?1.22:fr>.86?.76:1),lz=cl(1.45-d/(rr*3.4)),fd=cl(.34+d/170);r=c*(70*fd+LZ[0]*lz);g=c*(84*fd+LZ[1]*lz);b=c*(126*fd+LZ[2]*lz);}
          const br=cl(1-Math.abs(d-rr)/4)*(d>rr?1:0);if(br>0){r+=(BR[0]-r)*br*.8;g+=(BR[1]-g)*br*.8;b+=(BR[2]-b)*br*.8;}}
        q[p]=r;q[p+1]=g;q[p+2]=b;q[p+3]=255;}fim(P);};
  const ida=[
  // 1. o fogo ainda mexe; de repente uma onda sai dele e tudo que ela toca para
  {d:4.8,mus:'sonho',entra:0,sai:0,falas:[[2.9,[[EU,'Ué. O fogo parou.'],[EU,'Parou tudo.']]]],anda(P,t,s){if(t>PARA&&!s.a){s.a=1;app.som?.toca('apaga');app.vibra(60);}},
    des(P,t){const q=P.px,o=F.px,r=(t-PARA)*115,ap=sv(0,.8,t);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=(y*W+x)*4;if(y>=F.h){for(let i=0;i<3;i++)q[p+i]=o[p+i]*(1-ap);q[p+3]=255;continue;}const X=x-F.x,Y=y-F.y,d=Math.sqrt(X*X+Y*Y)+.01,e=r-d,on=r>0&&Math.abs(e)<7?1-Math.abs(e)/7:0,z=on*3,sx=cl(Math.round(x-X/d*z),0,W-1),sy=cl(Math.round(y-Y/d*z),0,F.h-1),i=(sy*W+sx)*4,k=dentro[i>>2]?0:cl(e/9)*cl((d-7)/7);/* só ele não para */frio(q,p,o[i],o[i+1],o[i+2],k);if(on>0){const g=on*on*150*cl(1.25-r/260);q[p]+=g*.55;q[p+1]+=g*.85;q[p+2]+=g;}q[p+3]=255;}fim(P);
      const T=Math.min(t,PARA);chama(P,T,1.1,0);for(const f of faisca){const h=alturaF(f,T),y=base-8-h,x=f.x*.35+F.x*.65+f.b*h/40;P.ponto(x,y,h<20?[1,.90,.58]:[1,.66,.28],(1-h/56)*sv(0,.3,t));}}},
  // 2. a chama cresce, fica azul e engole: ele estica em fio, girando, e a sala vai atrás
  {d:3.4,mus:'sonho',entra:0,sai:.3,cor1:[214,234,255],ini(P,s){s.r=[...Array(70)].map(()=>[R()*TAU,40+R()*130,.6+R()]);app.som?.toca('tremor');app.vibra(160);},
    des(P,t,s){const u=cl((t-1)/2.1),z=u*u,q=P.px,o=F.sem,tr=t<2.6?Math.sin(t*61)*sv(0,1.6,t)*1.6:0,cx=F.x,cy=F.y;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x-cx+tr,Y=y-cy,d=Math.sqrt(X*X+Y*Y)+.01,g=z*7*Math.exp(-d/70),e=1+z*2.6*(d/60),c=Math.cos(g),n=Math.sin(g),sx=Math.round(cx+(X*c-Y*n)*e),sy=Math.round(cy+(X*n+Y*c)*e),p=(y*W+x)*4;if(sx>=0&&sy>=0&&sx<W&&sy<F.h){const i=(sy*W+sx)*4,m=1-z*.5;frio(q,p,o[i]*m,o[i+1]*m,o[i+2]*m,cl((d-7)/7));}else{q[p]=4;q[p+1]=6;q[p+2]=20;}const gl=cl(1-d/(16+t*22))*sv(0,1.2,t)*.55;q[p]+=(90-q[p])*gl*.5;q[p+1]+=(170-q[p+1])*gl*.8;q[p+2]+=(255-q[p+2])*gl;q[p+3]=255;}fim(P);
      // riscos de luz correndo para o centro
      for(const [a,r0,v] of s.r){const r=r0-(t*v*(30+t*46))%r0,l=3+t*4*v;for(let i=0;i<l;i++)P.ponto(cx+Math.cos(a+r*.006)*(r+i),cy+Math.sin(a+r*.006)*(r+i)*.95,[.62,.84,1],cl(t/.8)*.75*(1-i/l)*cl(r/16));}
      chama(P,t*1.6,1.1+sv(.1,1.4,t)*.7,sv(.1,1,t));
      for(const [x0,y0,r,g,b] of gente){const X=x0-cx,Y=y0-cy,d0=Math.sqrt(X*X+Y*Y),a0=Math.atan2(Y,X),ini=.35+d0*.030;for(let k=0;k<5;k++){const v=cl((t-ini-k*.035)/.95),w=v*v*v;if(k&&v<=0||v>=1)continue;const d=d0*(1-w),a=a0+w*4.2,f=1-k*.17;P.ponto(cx+Math.cos(a)*d+(v<=0?tr*.5:0),cy+Math.sin(a)*d-(v>0?Math.sin(v*Math.PI)*5:0),[L(r/255,.80,w*.8),L(g/255,.93,w*.8),L(b/255,1,w*.8)],f);}}
      // o clarão abre em degraus, como tudo que é aceso aqui
      const B=sv(2.1,3.2,t)*170;if(B>1)for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot(x-cx,y-cy)+((x^y)&1)*2.5,k=cl(Math.ceil((B-d)/9)/3);if(k<=0)continue;const p=(y*W+x)*4;q[p]+=(214-q[p])*k;q[p+1]+=(234-q[p+1])*k;q[p+2]+=(255-q[p+2])*k;}}},
  // 3. caindo de costas num poço de pedra, com a fogueira parada lá na boca. as pedras vão rareando até sobrar só o escuro
  {d:7,mus:'sonho',cor0:[214,234,255],entra:.6,sai:.5,cor1:[8,10,28],falas:[[3.6,[[EU,'A fogueira ficou lá em cima.'],[EU,'Igual quando eu peguei a pedra.']]]],ini(P,s){P.clima([.95,1,1.15],[.36,.42,.62],[-.4,.6,.6]);s.z=0;s.v=5;s.p=[...Array(26)].map((_,i)=>[R()*TAU,R(),.5+R(),i]);s.f=[...Array(24)].map(()=>[R()*W,R()*H,.4+R()]);app.vibra(50);},
    anda(P,t,s,A,par){const v=par?.35:t<2.4?5:t<3.6?L(5,.35,sv(2.4,3.6,t)):L(.35,7,sv(4.6,6.6,t));s.v+=(v-s.v)*.2;s.z+=s.v/30;for(const f of s.f){f[1]-=f[2]*(.4+s.v*.9);if(f[1]<-10){f[1]=H+6;f[0]=R()*W;}}},
    des(P,t,s,A){const cx=60+Math.sin(A.v*.9)*2,cy=L(H*.36,H*.20,sv(0,3.4,t)),rr=Math.max(4,L(30,13,sv(0,3.4,t))-sv(4.6,7,t)*8),some=sv(1.9,3.7,t);
      poco(P,A,s.z,cx,cy,rr,some);
      // riscos de vento e brasas que vieram junto
      for(const f of s.f){const l=2+s.v*3.2*f[2];for(let i=0;i<l;i++)P.ponto(f[0],f[1]+i,[.66,.82,1],(.12+.30*f[2]*Math.min(1,s.v/4))*(1-i/l));}
      for(const [a,o,v,i] of s.p){const k=(o+s.z*.055*v)%1,d=(1-k)*105+rr*.6,x=cx+Math.cos(a+k*1.4)*d*.62,y=cy+Math.sin(a+k*1.4)*d;if(i<16)P.ponto(x,y,BZ(k),.9*(1-some*.6));else{const e=Math.max(1,Math.round((1-k)*3.4)),gi=ac(i,3);for(let m=0;m<=e;m++)for(let n=0;n<=e;n++)P.ponto(x+m,y+n,m+n<e?[.44,.52,.76]:[.20,.24,.42],some>.15&&gi<some*1.6?.95:0);}}
      // vem rodando do clarão, acha o eixo e fica olhando para cima
      const g=-8.2*(1-sv(0,2.9,t))+Math.sin(A.v*1.3)*.10,qd=F.pose?F.pose(A,s):(2+((A.v*.6|0)&1))*31+20+((A.v*(4+s.v)|0)%3),mz=L(L(.7,2,sv(0,2.6,t)),3,sv(5,7,t)),y=L(L(H*.40,H*.56,sv(0,2.8,t)),H*1.22,sv(5.2,7,t)**2)+Math.sin(A.v*1.8)*2.5;gira(P,nm,qd,cor,60+Math.sin(A.v*.8)*3,y,mz,g,.55*(1-some*.5));}}
  ];
  // a queda correndo: as pedras passam inteiras, o meio parado some e ele já despenca no escuro
  if(!volta)return F.pri?ida:[corre(ida[0],[[0,1],[.405,2.7]],{mus:'ceu'}),corre(ida[1],[[0,.45],[1.055,3.3]],{mus:'ceu',sai:.1}),corre(ida[2],[[0,0],[1,2.4],[1.3,4.8],[1.9,7.02]],{mus:'ceu',entra:.12,sai:.2})];
  // ---------- a volta ----------
  const S=F.arena,quem=S?recorta(S):[],ABRE=1.5,azul=F.azul?1:0;
  const erguer={d:2.3,mus:'sonho',entra:0,sai:.3,cor1:[8,10,28],ini(){app.som?.toca('segredo');app.vibra(50);},
    // o facho desce, desfaz ele em pedacinhos a partir da cabeça e se recolhe para o alto com eles
    des(P,t){const q=P.px,o=S.sem,cx=S.nx,cy=S.ny,la=1+sv(.05,.7,t)*11,ate=(cy+3)*sv(0,.45,t)*1.02*(1-sv(1.7,2.25,t)**1.5),halo=1-sv(1.55,1.9,t),es=sv(0,.8,t)*.5,ap=sv(0,.6,t);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=(y*W+x)*4,X=x-cx,Y=y-cy,b=y>=S.h?1-ap:1-es*cl((Math.hypot(X,Y*1.3)-12*halo)/46);q[p]=o[p]*b;q[p+1]=o[p+1]*b;q[p+2]=o[p+2]*(b+(y<S.h?es*.12:0));q[p+3]=255;
        const u=Math.abs(X)/la;let k=0;if(u<1&&y<ate)k=((u>.72?.42:.60)+(((y*3+x*5+(t*150|0))%23)<2?.25:0))*(t>1.7?Math.ceil(cl((ate-y)/20)*4)/4:1);const cha=(X/(la*1.5))**2+(Y/(la*.62))**2;if(t>.44&&halo>0&&cha<1&&y<S.h)k=Math.max(k,(cha>.8?.75:.40)*halo);if(k>0){k=Math.min(1,k);q[p]+=(204-q[p])*k;q[p+1]+=(230-q[p+1])*k;q[p+2]+=(255-q[p+2])*k;}}fim(P);
      for(let i=0;i<22;i++){const u=(i*.377+t*(.5+i%4*.16))%1,y=cy-u*(cy+6);if(y<ate)P.ponto(cx+Math.sin(i*5.3)*la*.8,y,[1,1,1],sv(.3,.8,t)*(1-u)*.9);}
      const so=sv(.3,.95,t)*4;for(const [x,y0,r,g,b] of quem){const a=ac(x,y0),v=cl((t-.85-(y0-(cy-30))*.014-a*.28)/.7),w=v*v;if(v>=1)continue;for(let k=v>0?2:0;k>=0;k--)P.ponto(cx+(x-cx)*(1-w*.35)+(a-.5)*w*9,y0-so+Math.sin(t*5)*.8-w*(cy+44)+k*(1+w*3),[L(r/255,.86,v),L(g/255,.95,v),L(b/255,1,v)],1-k*.3);}}};
  const subir={d:4.2,mus:'sonho',cor0:[8,10,28],entra:.3,sai:0,falas:[[1.6,[[EU,'Olha a fogueira lá!']]]],ini(P,s){P.clima([.95,1,1.15],[.36,.42,.62],[-.4,.6,.6]);s.z=60;s.v=6;s.f=[...Array(26)].map(()=>[R()*W,R()*H,.4+R()]);},
    anda(P,t,s,A,par){const v=par?1.1:t<1.1?6:t<1.7?L(6,1.4,sv(1.1,1.7,t)):L(1.4,9,sv(1.9,3.4,t));s.v+=(v-s.v)*.2;s.z-=s.v/30;for(const f of s.f){f[1]+=f[2]*(.4+s.v*.8);if(f[1]>H+10){f[1]=-6;f[0]=R()*W;}}},
    des(P,t,s,A){const g=sv(2.5,4.5,t),cx=L(60+Math.sin(A.v*.9)*2,F.x,sv(2.3,3.6,t)),cy=L(H*.22,F.y,sv(2.3,3.9,t)),rr=L(5,13,sv(0,1.5,t))+g*g*g*250,es=L(25/rr,1,sv(2.4,3.7,t));poco(P,A,s.z,cx,cy,rr,1-sv(.1,1.3,t),es,sv(2.6,3.9,t));
      for(const f of s.f){const l=2+s.v*2.6*f[2];for(let i=0;i<l;i++)P.ponto(f[0],f[1]-i,[.70,.86,1],(.12+.30*f[2]*Math.min(1,s.v/4))*(1-i/l)*(1-g));}
      // de costas, braços abertos, menor conforme chega na boca. antes de a sala aparecer inteira ele já virou pedacinhos, que correm para a chama
      const u=sv(2.5,4.2,t),mz=L(L(3,2,sv(0,1.2,t)),.25,u),y=L(L(H*1.12,H*.62,sv(0,1.3,t)),cy,u*u)+Math.sin(A.v*2)*2*(1-u),qd=4*31+20+((A.v*(3+s.v)|0)%3);const X=L(60+Math.sin(A.v*1.1)*3,cx,u),falta=sv(2.75,3.3,t);if(falta<1)gira(P,nm,qd,cor,X,y,mz,Math.sin(A.v*1.7)*.12,.4,falta);
      for(let i=0;i<120;i++){const a=ac(i,7),v=cl((t-2.75-a*.5)/.55);if(v<=0||v>=1)continue;const w=v*v,x0=X+(ac(i,3)-.5)*18*mz*.6,y0=y+(ac(i,5)-.5)*30*mz*.7;for(let k=0;k<3;k++)P.ponto(L(x0,cx,w),L(y0,cy,w)+k*(1+w*2),i%3?[L(.86,.86,w),L(.42,.95,w),L(.24,1,w)]:[1,L(.78,.97,w),L(.40,1,w)],1-k*.3);}}};
  const voltar={d:3.5,mus:'sonho',entra:0,cor0:[8,10,28],sai:0,falas:[[2.9,[[EU,'Voltou tudo a andar.'],[EU,azul?'E o fogo ficou azul!':'Parece que nem saí daqui.']]]],
    anda(P,t,s){if(t>.2&&!s.a){s.a=1;app.som?.toca('tremor');app.vibra(60);}if(t>ABRE&&!s.b){s.b=1;app.som?.toca(azul?'nivel':'ponto');app.vibra(40);}},
    des(P,t){const q=P.px,o=F.sem,r=(t-ABRE)*118,ap=F.painel?sv(2.5,3.2,t):0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=(y*W+x)*4;if(y>=F.h){for(let i=0;i<3;i++)q[p+i]=F.px[p+i]*ap;q[p+3]=255;continue;}const X=x-F.x,Y=y-F.y,d=Math.sqrt(X*X+Y*Y)+.01,e=r-d,on=r>0&&Math.abs(e)<7?1-Math.abs(e)/7:0,z=on*3,sx=cl(Math.round(x-X/d*z),0,W-1),sy=cl(Math.round(y-Y/d*z),0,F.h-1),i=(sy*W+sx)*4;frio(q,p,o[i],o[i+1],o[i+2],(1-cl(e/9))*cl((d-7)/7));
        const br=cl(1-d/(14+sv(.1,.6,t)*26))*(sv(.05,.5,t)-sv(.9,1.6,t))*.6;if(br>0){q[p]+=(120-q[p])*br;q[p+1]+=(196-q[p+1])*br;q[p+2]+=(255-q[p+2])*br;}if(on>0){const g=on*on*150*cl(1.25-r/260),c=azul?[.5,.85,1]:[1,.80,.42];q[p]+=g*c[0];q[p+1]+=g*c[1];q[p+2]+=g*c[2];}q[p+3]=255;}fim(P);
      const cospe=sv(.05,.4,t)-sv(.9,1.4,t),an=t>ABRE?t-ABRE:0;chama(P,cospe>0?t*1.6:PARA+an,1.1+cospe*.8,azul?1:1-sv(ABRE,ABRE+.35,t));
      for(const f of faisca){const h=alturaF(f,PARA+an),y=base-8-h,x=f.x*.35+F.x*.65+f.b*h/40;P.ponto(x,y,azul?[.55,.82,1]:h<20?[1,.90,.58]:[1,.66,.28],(1-h/56)*(t<ABRE?.8:1));}
      // os pedacinhos sobem da chama e armam ele em pé, dos pés para a cabeça, cada um direto para o seu lugar
      for(const [x0,y0,r_,g,b] of gente){const s=ac(x0,y0),v=cl((t-.2-(F.ny+5-y0)*.010-s*.22)/.62);if(v<=0)continue;for(let k=v<1?2:0;k>=0;k--){const z=cl(v-k*.05),w=(1-z)**2,X=F.x+(s-.5)*8,Y=base-7;P.ponto(L(x0,X,w),L(y0,Y,w)-Math.sin(z*Math.PI)*(9+s*20),[L(r_/255,.80,w),L(g/255,.93,w),L(b/255,1,w)],1-k*.3);}}
      const po=t-1.15;if(po>0&&po<.6)for(let i=0;i<26;i++){const a=i/26*TAU,d=4+po*46*(.6+(i*7%5)*.12);P.ponto(F.nx+Math.cos(a)*d,F.ny+Math.sin(a)*d*.45,[.72,.80,.92],(1-po/.6)*.85);}}};
  if(F.pri&&S)return[erguer,subir,voltar];const v=corre(voltar,[[0,.1],[.75,1.5],[1.35,3.4]],{mus:null,entra:.12});return S?[corre(erguer,[[0,.12],[.95,2.3]],{mus:null,sai:.14}),v]:[v];};
// a primeira queda: a pedra puxa ele, e lá na boca do poço fica o beco. a foto do beco chega depois, então quem chama guarda F e vai enchendo
window.Poco=(app,F,H,nm,cor,EU,o)=>({...window.Descida(Object.assign(Object.create(app),{foto:Object.assign(F,{pri:1})}),H,nm,cor,EU)[2],...o});
})();
