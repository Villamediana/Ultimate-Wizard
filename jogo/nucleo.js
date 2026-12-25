// NÚCLEO — física dos feitiços e regras do duelo.
// Não toca em tela, relógio nem sorteio do navegador: mesma entrada, mesmo resultado em qualquer aparelho.
(function(raiz){
'use strict';
const FOGO=0,AGUA=1,AR=2,TERRA=3,VAPOR=4,FUMACA=5,NQ=6;
const NOMES=['fogo','agua','ar','terra'];
const COMBOS=['vapor','fornalha','lava','gelo','lama','areia'];

class Fluido{
  constructor(W,H,aberto=true){
    this.W=W;this.H=H;const n=this.n=W*H,F=()=>new Float32Array(n);
    this.u=F();this.v=F();this.u0=F();this.v0=F();this.p=F();this.div=F();this.rot=F();this.exp=F();
    this.q=[];this.q0=[];for(let i=0;i<NQ;i++){this.q.push(F());this.q0.push(F());}
    this.sol=new Uint8Array(n);this.tem=new Uint8Array(n);this.tem0=new Uint8Array(n);this.aberto=aberto;this.it=14;this.giro=.22;
    this.lava=F();this.lama=F();this.gelo=F();this.poca=F();this.cinza=F();
    this.perda=[.019,.013,.040,.019,.009,.020];this.atrito=.992;this.sobe=0;this.reage=true;
    this.conta=new Float64Array(6);
    this.x0=W;this.y0=H;this.x1=0;this.y1=0;
  }
  zera(){for(const k of ['u','v','p','lava','lama','gelo','poca','cinza'])this[k].fill(0);for(const q of this.q)q.fill(0);this.tem.fill(0);this.conta.fill(0);this.x0=this.W;this.y0=this.H;this.x1=0;this.y1=0;}
  acorda(x,y,r){this.x0=Math.max(1,Math.min(this.x0,(x-r)|0));this.y0=Math.max(1,Math.min(this.y0,(y-r)|0));this.x1=Math.max(this.x1,Math.min(this.W-1,(x+r+2)|0));this.y1=Math.max(this.y1,Math.min(this.H-1,(y+r+2)|0));}
  // despeja substância e/ou velocidade num ponto
  sopra(x,y,r,vx,vy,k=-1,qt=0,mix=1){
    const W=this.W,H=this.H,ir=1/(r*r);this.acorda(x,y,r+2);
    const X0=Math.max(1,Math.ceil(x-r)),X1=Math.min(W-2,Math.floor(x+r)),Y0=Math.max(1,Math.ceil(y-r)),Y1=Math.min(H-2,Math.floor(y+r));
    for(let j=Y0;j<=Y1;j++)for(let i=X0;i<=X1;i++){const d=((i-x)*(i-x)+(j-y)*(j-y))*ir;if(d>1)continue;const c=j*W+i;if(this.sol[c])continue;const w=(1-d)*(1-d)*mix;if(k>=0)this.tem[c]=1;
      this.u[c]+=(vx-this.u[c])*w;this.v[c]+=(vy-this.v[c])*w;if(k>=0){const q=this.q[k];q[c]=Math.min(k===0?Math.max(q[c],1.02):1.5,q[c]+qt*(1-d));}}
  }
  empurra(x,y,r,f){const W=this.W,H=this.H;this.acorda(x,y,r+2);for(let j=Math.max(1,Math.ceil(y-r));j<=Math.min(H-2,y+r);j++)for(let i=Math.max(1,Math.ceil(x-r));i<=Math.min(W-2,x+r);i++){const dx=i-x,dy=j-y,d=Math.sqrt(dx*dx+dy*dy);if(d>r||d<.5)continue;const c=j*W+i;if(this.sol[c])continue;const w=(1-d/r)*f/d;this.u[c]+=dx*w;this.v[c]+=dy*w;}}
  gira(x,y,r,f,puxa=0){const W=this.W,H=this.H;this.acorda(x,y,r+2);for(let j=Math.max(1,Math.ceil(y-r));j<=Math.min(H-2,y+r);j++)for(let i=Math.max(1,Math.ceil(x-r));i<=Math.min(W-2,x+r);i++){const dx=i-x,dy=j-y,d=Math.sqrt(dx*dx+dy*dy);if(d>r||d<.5)continue;const c=j*W+i;if(this.sol[c])continue;const w=(d<r*.5?d/(r*.5):2-2*d/r);const tx=-dy/d*f*w-dx/d*puxa*w,ty=dx/d*f*w-dy/d*puxa*w;this.u[c]+=(tx-this.u[c])*.35*w;this.v[c]+=(ty-this.v[c])*.35*w;}}
  passo(){
    const W=this.W,H=this.H,{u,v,u0,v0,p,div,rot,sol,q,q0,tem,tem0}=this;
    // só a região viva é calculada
    let X0=Math.max(1,this.x0-4),Y0=Math.max(1,this.y0-4),X1=Math.min(W-1,this.x1+4),Y1=Math.min(H-1,this.y1+4);if(X1<=X0||Y1<=Y0)return;
    // 1. mover: cada quadrado pergunta de onde veio o seu ar e copia o que havia lá
    for(let j=Y0-1;j<=Y1&&j<H;j++){const a=j*W+X0-1,b=j*W+Math.min(W,X1+1);u0.set(u.subarray(a,b),a);v0.set(v.subarray(a,b),a);for(let k=0;k<NQ;k++)q0[k].set(q[k].subarray(a,b),a);tem0.set(tem.subarray(a,b),a);}
    const ld=this.perda,at=this.atrito,Mx=W-1.001,My=H-1.001;let nx0=W,ny0=H,nx1=0,ny1=0;
    const [a0,a1,a2,a3,a4,a5]=q0,[b0,b1,b2,b3,b4,b5]=q;const k0=1-ld[0],k1=1-ld[1],k2=1-ld[2],k3=1-ld[3],k4=1-ld[4],k5=1-ld[5];
    for(let j=Y0;j<Y1;j++)for(let i=X0,c=j*W+X0;i<X1;i++,c++){
      if(sol[c]){u[c]=v[c]=0;b0[c]=b1[c]=b2[c]=b3[c]=b4[c]=b5[c]=0;tem[c]=0;continue;}
      let x=i-u0[c],y=j-v0[c];x=x<0?0:x>Mx?Mx:x;y=y<0?0:y>My?My:y;const xi=x|0,yi=y|0,fx=x-xi,fy=y-yi,d=yi*W+xi;
      const w00=(1-fx)*(1-fy),w10=fx*(1-fy),w01=(1-fx)*fy,w11=fx*fy,d1=d+1,d2=d+W,d3=d2+1;
      const nu=(u0[d]*w00+u0[d1]*w10+u0[d2]*w01+u0[d3]*w11)*at,nv=(v0[d]*w00+v0[d1]*w10+v0[d2]*w01+v0[d3]*w11)*at;
      u[c]=nu;v[c]=nv;
      if(!(tem0[d]|tem0[d1]|tem0[d2]|tem0[d3])){if(tem0[c]){b0[c]=b1[c]=b2[c]=b3[c]=b4[c]=b5[c]=0;}tem[c]=0;if(nu>.03||nu<-.03||nv>.03||nv<-.03){if(i<nx0)nx0=i;if(i>nx1)nx1=i;if(j<ny0)ny0=j;if(j>ny1)ny1=j;}continue;}
      const f=(a0[d]*w00+a0[d1]*w10+a0[d2]*w01+a0[d3]*w11)*k0-.004,g=(a1[d]*w00+a1[d1]*w10+a1[d2]*w01+a1[d3]*w11)*k1-.003,h=(a2[d]*w00+a2[d1]*w10+a2[d2]*w01+a2[d3]*w11)*k2-.003,t=(a3[d]*w00+a3[d1]*w10+a3[d2]*w01+a3[d3]*w11)*k3-.003,s=(a4[d]*w00+a4[d1]*w10+a4[d2]*w01+a4[d3]*w11)*k4-.002,m=(a5[d]*w00+a5[d1]*w10+a5[d2]*w01+a5[d3]*w11)*k5-.002;
      b0[c]=f>0?f:0;b1[c]=g>0?g:0;b2[c]=h>0?h:0;b3[c]=t>0?t:0;b4[c]=s>0?s:0;b5[c]=m>0?m:0;
      const vv=f>0||g>0||h>0||t>0||s>0||m>0;tem[c]=vv?1:0;if(vv||nu>.03||nu<-.03||nv>.03||nv<-.03){if(i<nx0)nx0=i;if(i>nx1)nx1=i;if(j<ny0)ny0=j;if(j>ny1)ny1=j;}
    }
    this.x0=nx0;this.y0=ny0;this.x1=nx1+1;this.y1=ny1+1;if(nx1<nx0)return;
    if(this.reage)this.reacoes(X0,Y0,X1,Y1);
    if(this.sobe)for(let j=Y0;j<Y1;j++)for(let i=X0,c=j*W+X0;i<X1;i++,c++)if(!sol[c])v[c]-=(b0[c]+b4[c]*.6+b5[c]*.35)*this.sobe;
    // redemoinhos: devolve o giro que a grade apaga
    const g=this.giro;if(g>0){for(let j=Y0;j<Y1;j++)for(let i=X0,c=j*W+X0;i<X1;i++,c++)rot[c]=(v[c+1]-v[c-1]-u[c+W]+u[c-W])*.5;
      for(let j=Y0+1;j<Y1-1;j++)for(let i=X0+1,c=j*W+X0+1;i<X1-1;i++,c++){if(sol[c])continue;const r=rot[c];if(r<.01&&r>-.01)continue;const A=rot[c-1],B=rot[c+1],C=rot[c-W],D=rot[c+W];const gx=((B<0?-B:B)-(A<0?-A:A)),gy=((D<0?-D:D)-(C<0?-C:C)),l=Math.sqrt(gx*gx+gy*gy)+1e-4;u[c]+=gy/l*r*g;v[c]-=gx/l*r*g;}}
    // 2. equilibrar: onde entra mais do que sai, o quadrado empurra de volta
    const ex=this.exp;for(let j=Y0;j<Y1;j++)for(let i=X0,c=j*W+X0;i<X1;i++,c++){div[c]=sol[c]?0:(u[c+1]-u[c-1]+v[c+W]-v[c-W])*.5-ex[c];ex[c]=0;p[c]*=.7;}
    if(!this.aberto){}
    const om=1.6;for(let it=this.it;it--;)for(let j=Y0;j<Y1;j++)for(let i=X0,c=j*W+X0;i<X1;i++,c++){if(sol[c])continue;const pc=p[c];const s=(sol[c-1]?pc:p[c-1])+(sol[c+1]?pc:p[c+1])+(sol[c-W]?pc:p[c-W])+(sol[c+W]?pc:p[c+W]);p[c]=pc+om*((s-div[c])*.25-pc);}
    for(let j=Y0;j<Y1;j++)for(let i=X0,c=j*W+X0;i<X1;i++,c++){if(sol[c])continue;const pc=p[c];u[c]-=((sol[c+1]?pc:p[c+1])-(sol[c-1]?pc:p[c-1]))*.5;v[c]-=((sol[c+W]?pc:p[c+W])-(sol[c-W]?pc:p[c-W]))*.5;}
  }
  reacoes(X0,Y0,X1,Y1){
    const W=this.W,[f,a,r,t,s]=this.q,tem=this.tem,{exp,lava,lama,gelo,poca,cinza,u,v,sol,conta}=this;
    for(let j=Y0;j<Y1;j++)for(let i=X0,c=j*W+X0;i<X1;i++,c++){if(sol[c]||!(tem[c]||lava[c]>0))continue;
      let F=f[c],A=a[c],R=r[c],T=t[c];
      if(F>.03&&A>.03){const m=(F<A?F:A)*.55;F-=m;A-=m*.55;s[c]=Math.min(1.8,s[c]+m*2.4);exp[c]+=m*.62;conta[0]+=m;}
      if(F>.05&&R>.05){const m=(F<R?F:R)*.5;F=Math.min(1.75,F+m*1.35);R-=m*.30;exp[c]+=m*.20;conta[1]+=m;}
      if(F>.08&&T>.08){const m=(F<T?F:T)*.5;F-=m*.35;T-=m;lava[c]=Math.min(1,lava[c]+m*.9);conta[2]+=m;}
      if(A>.05&&R>.05){const m=(A<R?A:R)*.5;A-=m*.9;R-=m*.5;gelo[c]=Math.min(1,gelo[c]+m*1.9);conta[3]+=m;}
      if(A>.05&&T>.05){const m=(A<T?A:T)*.5;A-=m;T-=m;lama[c]=Math.min(1,lama[c]+m*1.8);conta[4]+=m;}
      if(R>.05&&T>.05){const m=(R<T?R:T)*.5;T=Math.min(1.5,T+m*1.2);R-=m*.25;u[c]*=1+m*.16;v[c]*=1+m*.16;conta[5]+=m;}
      if(F>.25&&cinza[c]<1)cinza[c]=Math.min(1,cinza[c]+F*.05);
      if(A>.2){poca[c]=Math.min(1,poca[c]+A*.06);}
      if(lava[c]>0){if(A>.05){const m=Math.min(lava[c],A*.4);lava[c]-=m;A-=m*.6;s[c]=Math.min(1.6,s[c]+m);exp[c]+=m*.3;}else if(lava[c]>.25&&F<.16)F=.16;}
      if(gelo[c]>0&&F>.06){const m=Math.min(gelo[c],F*.25);gelo[c]-=m;F-=m*.4;poca[c]=Math.min(1,poca[c]+m);}
      f[c]=F>0?F:0;a[c]=A>0?A:0;r[c]=R>0?R:0;t[c]=T>0?T:0;if(F>0||s[c]>0)tem[c]=1;}
  }
  chao(){const n=this.n,{lava,lama,gelo,poca,cinza}=this;for(let c=0;c<n;c++){if(lava[c]>0){lava[c]-=.0042;if(lava[c]<=0){lava[c]=0;cinza[c]=1;}else if(lava[c]>.1)this.acorda(c%W0(this),(c/this.W)|0,1);}if(lama[c]>0)lama[c]=Math.max(0,lama[c]-.0026);if(gelo[c]>0)gelo[c]=Math.max(0,gelo[c]-.0030);if(poca[c]>0)poca[c]=Math.max(0,poca[c]-.0035);if(cinza[c]>0)cinza[c]=Math.max(0,cinza[c]-.0012);}}
}
const W0=f=>f.W;

// 64 direções guardadas em tabela, para não depender do seno de cada aparelho
const DX=[],DY=[];for(let i=0;i<64;i++){DX.push(Math.round(Math.cos(i*Math.PI/32)*1e6)/1e6);DY.push(Math.round(Math.sin(i*Math.PI/32)*1e6)/1e6);}
function angulo(x,y){let b=0,m=-1e9;for(let i=0;i<64;i++){const d=DX[i]*x+DY[i]*y;if(d>m){m=d;b=i;}}return b;}
function sorteio(s){return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}

/* Entrada de um jogador num instante: 3 bytes.
   mov 0 = parado, 1..16 = direção | mira 0..63 | el 0..3 | seg = segurando | lan = lançou | gir = girou | esq = esquivou | dev = andando devagar */
const nada=()=>({mov:0,dev:0,mira:0,el:0,seg:0,lan:0,gir:0,esq:0});
function grava(e){return[e.mov|(e.dev?32:0),e.mira,e.el|(e.seg?4:0)|(e.lan?8:0)|(e.gir?16:0)|(e.esq?32:0)];}
function le(b){return{mov:b[0]&31,dev:b[0]>>5&1,mira:b[1],el:b[2]&3,seg:b[2]>>2&1,lan:b[2]>>3&1,gir:b[2]>>4&1,esq:b[2]>>5&1};}

const AW=144,AH=208;
// colunas, colunas caídas e braseiros da sala: x, y, largura, altura
const OBST=[[35.5,68,5,3],[108.5,68,5,3],[35.5,155,5,3],[108.5,155,5,3],[8,59,5.5,3.4],[136,65,5.5,3.4],[8,86,5.5,3.4],[136,90,5.5,3.4],[8,137,5.5,3.4],[136,142,5.5,3.4],[8,166,5.5,3.4],[136,163,5.5,3.4],[19.5,113,6,3],[124.5,136,6,3],[31,34,4,2.6],[113,34,4,2.6],[14,108,4,2.6],[130,108,4,2.6],[28,183,4,2.6],[116,183,4,2.6]];
// Cada elemento tem um corpo: v velocidade, i embalo (0 para na hora, 1 desliza), p quanto o vento empurra,
// en/ef/ec esquiva: duração, força e custo | rv/rn/rl rajada: velocidade, quantas e alcance
// quanto cada elemento machuca passando pelo corpo e quanto cada corpo aguenta
const FER=[.92,.84,.82,1.05],FRAG=[1,.92,1.32,.84],BATE=[7,7.5,5.5,15];
const CORPO=[{v:1.02,i:.46,p:1,en:8,ef:4.5,ec:20,rv:3.3,rn:1,rl:46},{v:.92,i:.74,p:.8,en:12,ef:3.5,ec:18,rv:3.0,rn:2,rl:44},{v:1.12,i:.80,p:1.4,en:11,ef:4.1,ec:18,rv:4.9,rn:1,rl:28},{v:.85,i:.36,p:.4,en:10,ef:3.5,ec:24,rv:2.8,rn:1,rl:50}];
const TAL={vida:0,fol:0,regen:1,vel:1,dano:1,res:1,empurra:1,custo:1,esq:1,queima:1,bloco:1,raj:1};
class Duelo{
  constructor(op={}){
    this.f=new Fluido(AW,AH);this.f.it=8;this.t=0;this.semente=op.semente|0||7;this.rnd=sorteio(this.semente);
    this.blocos=[];this.parede=new Uint8Array(AW*AH);this.eventos=[];this.proj=[];this.vort=[];this.fim=-1;this.tfim=0;this.visto=new Uint8Array(6);
    const A=this.area={x0:8,x1:136,y0:33,y1:190};
    for(let j=0;j<AH;j++)for(let i=0;i<AW;i++){let s=j<A.y0-4?1:0;for(const [x,y,a,b] of OBST)if((i-x)*(i-x)/(a*a)+(j-y)*(j-y)/(b*b)<1)s=1;this.parede[j*AW+i]=s;this.f.sol[j*AW+i]=s;}
    const mk=(x,y,o)=>{if(o.T)o={...o,t:o.T[0]};const m={x,y,vx:0,vy:0,hp:100+(o.t?.vida||0),max:100+(o.t?.vida||0),fol:100+(o.t?.fol||0),mfol:100+(o.t?.fol||0),T:o.T?o.T.map(t=>({...TAL,...t})):[0,1,2,3].map(()=>({...TAL,...(o.t||{})})),t:null,esq:0,erec:0,ex:0,ey:0,z:0,girou:0,el:o.els[0],els:o.els.slice(),forca:o.forca||1,mira:0,dir:0,anda:0,conj:0,golpe:0,queima:0,frio:0,seco:0,rec:0,raj:0,dano:0,modelo:o.modelo|0,cor:o.cor|0,cai:0};m.t=m.T[m.el];return m;};
    this.m=[mk(72,146,op.a||{els:[0]}),mk(72,76,op.b||{els:[1],modelo:1,cor:1})];this.m[0].mira=48;this.m[1].mira=16;
    this.bot=[null,op.semBot?null:novoBot(this.semente^99,op.nivel||1,op.b&&op.b.estilo)];if(op.botA)this.bot[0]=novoBot(this.semente^55,op.nivelA||op.nivel||1,op.a&&op.a.estilo);
  }
  ev(t,d){this.eventos.push({t,...d});}
  passo(e0,e1){
    const f=this.f,A=this.area;this.eventos.length=0;this.t++;
    const e=[this.bot[0]?pensa(this.bot[0],this,0):e0||nada(),this.bot[1]?pensa(this.bot[1],this,1):e1||nada()];
    for(let i=0;i<2;i++){const m=this.m[i],o=e[i];
      if(m.hp<=0||this.fim>=0){m.conj=0;m.cai++;m.vx*=.8;m.vy*=.8;continue;}
      if(m.els.includes(o.el)&&m.esq<=0&&m.el!==o.el){m.el=o.el;m.t=m.T[o.el];}m.mira=o.mira&63;
      const c=((m.y|0)*AW+(m.x|0)),lama=f.lama[c],gelo=f.gelo[c],lav=f.lava[c];
      const C=CORPO[m.el],T_=m.t;
      // esquiva: cada elemento foge do seu jeito
      if(m.erec>0)m.erec--;
      if(o.esq&&m.esq<=0&&m.erec<=0&&m.fol>=C.ec*T_.custo){m.fol-=C.ec*T_.custo;m.esq=C.en;m.edur=C.en;m.erec=30;const k=o.mov?((o.mov-1)*4)&63:m.el===TERRA?m.mira:(m.mira+32)&63;m.ex=DX[k];m.ey=DY[k];m.eel=m.el;m.bateu=0;this.ev('esquiva',{el:m.el,i,x:m.x,y:m.y});}
      let ax=0,ay=0;if(o.mov){const k=((o.mov-1)*4)&63;ax=DX[k];ay=DY[k];m.anda+=o.dev?.55:1;}else m.anda=0;
      m.z=0;
      if(m.esq>0){m.esq--;const u=m.esq/m.edur,F0=CORPO[m.eel].ef*T_.esq,e=m.eel;
        if(e===FOGO){const k=F0*(.35+.95*u);m.vx=m.ex*k;m.vy=m.ey*k;f.sopra(m.x-m.ex*5,m.y-3-m.ey*4,4.2,-m.ex*2.4,-m.ey*2.4,FOGO,.62,.6);}
        else if(e===AGUA){const k=F0*(.55+.55*u);m.vx=m.ex*k;m.vy=m.ey*k;for(const h of [-1,1])f.sopra(m.x-m.ex*3-m.ey*h*4,m.y-2-m.ey*3+m.ex*h*4,3.2,m.ex*2.2-m.ey*h*2,m.ey*2.2+m.ex*h*2,AGUA,.60,.7);}
        else if(e===AR){const k=F0*(.8+.2*u);m.vx=m.ex*k;m.vy=m.ey*k;m.z=4*u*(1-u)*8+1;if(m.esq===m.edur-1||m.esq===0)f.empurra(m.x,m.y,15,3.4);f.sopra(m.x,m.y,4,-m.ex*2,-m.ey*2,AR,.24,.5);}
        else{const k=F0*(u>.78?.35:1.12);m.vx=m.ex*k;m.vy=m.ey*k;if(this.t%2===0)f.sopra(m.x-m.ex*4,m.y-m.ey*3,3.6,-m.ex,-m.ey,TERRA,.34,.5);
          for(const b of this.blocos)if((b.x-m.x)*(b.x-m.x)+(b.y-m.y)*(b.y-m.y)<110)b.hp=0;
          const q=this.m[1-i];if(!m.bateu&&q.z<2&&(q.x-m.x)*(q.x-m.x)+(q.y-m.y)*(q.y-m.y)<120){m.bateu=1;this.fere(1-i,9*T_.dano);q.vx+=m.ex*6;q.vy+=m.ey*6;m.esq=0;f.empurra(q.x,q.y,16,4);this.ev('trombada',{x:q.x,y:q.y});}}
        if(m.esq===0&&e===AR)for(const b of this.blocos)if((b.x-m.x)*(b.x-m.x)+(b.y-m.y)*(b.y-m.y)<50)b.hp=0;}
      else{const vel=C.v*T_.vel*(o.dev?.52:1)*(o.seg?.62:1)*(1-.55*(lama>.15&&m.el!==TERRA&&m.el!==AR?1:0))*(m.frio>0?.55:1),des=gelo>.15&&m.el!==AR?.93:C.i;
        m.vx=m.vx*des+ax*vel*(1-des);m.vy=m.vy*des+ay*vel*(1-des);}
      // o que está passando pelo corpo
      let F=0,AG=0,V=0,T=0,AR_=0,U=0,Vv=0,n=0;for(let j=-7;j<=1;j+=2)for(let k=-3;k<=3;k+=2){const d=((m.y+j)|0)*AW+((m.x+k)|0);if(f.sol[d])continue;n++;F+=f.q[0][d];AG+=f.q[1][d];V+=f.q[4][d];T+=f.q[3][d];AR_+=f.q[2][d];U+=f.u[d];Vv+=f.v[d];}
      if(n){F/=n;AG/=n;V/=n;T/=n;AR_/=n;U/=n;Vv/=n;}
      const pes=.10+.10*Math.min(1,AG*2+T);{const g=pes*.55*C.p*(m.z>1?0:1)*(m.esq>0?.2:1)*(this.m[1-i].t.empurra);m.vx+=U*g;m.vy+=Vv*g;}
      let nx=m.x+m.vx,ny=m.y+m.vy;const bate=(x,y)=>{for(let k=-3;k<=3;k+=3){const d=(y|0)*AW+((x+k)|0);if(m.z>1?this.parede[d]:f.sol[d])return true;}return x<A.x0||x>A.x1||y<A.y0||y>A.y1;};
      if(bate(nx,m.y)){nx=m.x;m.vx*=-.2;}if(bate(nx,ny)){ny=m.y;m.vy*=-.2;}m.x=nx;m.y=ny;
      const ar=m.z>1;let d=0;if(F>.10)d+=F*FER[0]*(m.el===FOGO?.6:1)*(ar?.4:1);if(lav>.2&&!ar)d+=.55*(m.el===AGUA&&m.esq>0?0:1);if(V>.22)d+=V*.42*(m.el===AGUA?.7:1);if(T>.22)d+=T*FER[3]*(m.el===TERRA?.4:1);if(AG>.22)d+=AG*FER[1]*(m.el===AGUA?.45:1);if(AR_>.16)d+=AR_*FER[2]*(m.el===AR?.4:1);d*=FRAG[m.el];
      if(F>.35)m.queima=Math.min(70,m.queima+5);if(AG>.12)m.queima=0;if(m.queima>0){m.queima--;d+=.10*this.m[1-i].t.queima;if(this.t%3==0)f.sopra(m.x,m.y-6,3,m.vx,-.5,FOGO,.16,.1);}
      if((gelo>.35||f.gelo[c]>.35)&&!ar)m.frio=12;if(m.frio>0)m.frio--;
      if(d>0)this.fere(i,d);
      // fôlego e conjuração
      if(!o.seg&&m.rec<=0)m.fol=Math.min(m.mfol,m.fol+.85*T_.regen);if(m.rec>0)m.rec--;if(m.raj>0)m.raj--;if(m.golpe>0)m.golpe--;
      const dx=DX[m.mira],dy=DY[m.mira],px=m.x+dx*8,py=m.y-6+dy*7;
      if(o.seg&&m.fol>1.2&&!m.seco&&m.esq<=0){m.conj=Math.min(12,m.conj+1);m.fol-=[1.15,1.05,.95,1.25][m.el]*T_.custo;this.jato(m,px,py,dx,dy,i);}else m.conj=Math.max(0,m.conj-1);
      if(m.fol<=1.2)m.seco=24;if(m.seco>0)m.seco--;
      if(o.lan&&m.raj<=0&&m.fol>=20*T_.custo){m.fol-=20*T_.custo;m.raj=16;m.conj=12;m.lanc=8;for(let k=0;k<C.rn;k++){const q=(m.mira+(C.rn>1?(k?4:-4):0))&63;this.proj.push({x:px,y:py,vx:DX[q]*C.rv*T_.raj,vy:DY[q]*C.rv*T_.raj,el:m.el,dono:i,vida:C.rl,forca:m.forca*T_.dano*(C.rn>1?.7:1)});}this.ev('lanca',{el:m.el,i});}
      if(m.lanc>0)m.lanc--;
      if(o.gir&&m.raj<=0&&m.fol>=32*T_.custo){m.fol-=32*T_.custo;m.raj=26;m.conj=12;m.girou=18;
        if(m.el===TERRA){const X=m.x+dx*30,Y=m.y+dy*28;for(let k=0;k<8;k++)this.pedra(X+DX[k*8]*17,Y+DY[k*8]*14,i);f.empurra(X,Y,20,3);f.sopra(X,Y,9,0,0,TERRA,.8,.1);const q=this.m[1-i];if(q.z<2&&(q.x-X)*(q.x-X)+(q.y-Y)*(q.y-Y)<230)this.fere(1-i,8*T_.dano);this.ev('tremor',{x:X,y:Y});}
        else this.vort.push({x:m.x+dx*20,y:m.y-6+dy*20,vx:dx*[.95,.25,1.5][m.el],vy:dy*[.95,.25,1.5][m.el],el:m.el,dono:i,vida:[70,96,60][m.el],s:(m.mira&1)?1:-1});this.ev('gira',{el:m.el,i});}
      if(m.girou>0)m.girou--;
    }
    // corpos se empurram
    const [a,b]=this.m;{const dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy);if(d<10&&d>.1){const k=(10-d)*.1/d;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k;}}
    for(const p of this.proj)this.voa(p);this.proj=this.proj.filter(p=>p.vida>0);
    for(const w of this.vort){w.vida--;w.x+=w.vx;w.y+=w.vy;if(w.x<A.x0+6||w.x>A.x1-6)w.vx*=-1;if(w.y<A.y0+8||w.y>A.y1-8)w.vy*=-1;const k=Math.min(1,w.vida/18);f.gira(w.x,w.y,w.el===AR?26:22,(w.el===AR?4.6:3.6)*w.s*k,(w.el===AGUA?1.5:.75)*k);if(w.vida>14)for(const h of [0,32])f.sopra(w.x+DX[(this.t*7+h)&63]*9,w.y+DY[(this.t*7+h)&63]*9,4.2,0,0,w.el,.34,0);}this.vort=this.vort.filter(w=>w.vida>0);
    // pedra racha com o tempo e derrete no fogo
    if(this.blocos.length){const fo=f.q[0];let caiu=false;for(const b of this.blocos){b.t++;const c=(b.y|0)*AW+(b.x|0);let q=0;for(const [i,j] of [[-5,0],[5,0],[0,-5],[0,5],[4,4],[-4,4],[4,-4],[-4,-4]])q+=fo[c+j*AW+i]||0;b.hp-=.0050+(q>.8?.010*q:0);b.quente=Math.min(1,b.quente*.96+q*.02);if(b.hp<=0){caiu=true;f.sopra(b.x,b.y,5,0,0,TERRA,.7,.1);if(b.quente>.12){f.conta[2]+=6;for(let j=-4;j<=4;j++)for(let i=-5;i<=5;i++){const d=i*i/25+j*j/16;if(d<.5+this.rnd()*.9)f.lava[c+j*AW+i]=1.1-d*.5;}f.acorda(b.x,b.y,6);}this.ev('desaba',{x:b.x,y:b.y,q:b.quente});}}
      if(caiu){this.blocos=this.blocos.filter(b=>b.hp>0);this.marca();}}
    f.passo();if(this.t%2==0)f.chao();
    for(let k=0;k<6;k++){if(!this.visto[k]&&f.conta[k]>14){this.visto[k]=1;this.ev('combo',{k});}f.conta[k]*=.985;}
    if(this.fim<0){if(a.hp<=0||b.hp<=0){this.fim=a.hp>0?0:1;this.tfim=this.t;this.ev('fim',{v:this.fim});}}
    return this.eventos;
  }
  fere(i,d){const m=this.m[i];d*=(this.m[1-i].forca||1)*(1.2+this.t/2700)*m.t.res*(m.esq>0&&m.eel===TERRA?.35:1);m.hp-=d;m.dano+=d;if(d>.5&&m.golpe<=0)m.golpe=6;if(d>=6)this.ev('golpe',{i,d});}
  jato(m,x,y,dx,dy,i){const f=this.f,k=m.forca*(.9+.1*m.t.dano),b=(this.rnd()-.5)*(m.el===FOGO?.30:.08),vx=dx-dy*b,vy=dy+dx*b;
    if(m.el===FOGO)f.sopra(x,y,5.0,vx*5.5,vy*5.5,FOGO,.80*k,.95);
    else if(m.el===AGUA)f.sopra(x,y,4.4,vx*5.6,vy*5.6,AGUA,.80*k,1);
    else if(m.el===AR){const g=this.t%8;if(g<4)f.sopra(x+dx*g*1.5,y+dy*g*1.5,7.4,vx*7.4,vy*7.4,AR,.52*k,1);}
    else{f.sopra(x,y,4.4,vx*3.4,vy*3.4,TERRA,.62*k,.9);if(this.t%6==0){const l=[0,1,-1,2,-2][(m.muro=(m.muro|0)+1)%5]*6.6;this.pedra(m.x+dx*20-dy*l,m.y-2+dy*18+dx*l,i);}}
  }
  pedra(x,y,dono){const A=this.area;if(x<A.x0+2||x>A.x1-2||y<A.y0+3||y>A.y1)return;for(const b of this.blocos)if((b.x-x)*(b.x-x)+(b.y-y)*(b.y-y)<30)return;for(const m of this.m)if((m.x-x)*(m.x-x)+(m.y-y)*(m.y-y)<90)return;if(this.parede[(y|0)*AW+(x|0)])return;
    this.blocos.push({x,y,hp:this.m[dono].t.bloco,t:0,quente:0,v:(this.rnd()*4)|0,dono});if(this.blocos.length>26)this.blocos.shift();this.marca();}
  marca(){const s=this.f.sol;s.set(this.parede);for(const b of this.blocos)for(let j=-3;j<=3;j++)for(let i=-4;i<=4;i++)if(i*i/17+j*j/10<1)s[((b.y|0)+j)*AW+(b.x|0)+i]=1;}
  voa(p){const f=this.f,A=this.area;p.vida--;
    for(let s=0;s<2;s++){p.x+=p.vx*.5;p.y+=p.vy*.5;const c=(p.y|0)*AW+(p.x|0);
      if(p.x<4||p.x>AW-5||p.y<A.y0-4||p.y>AH-6||f.sol[c]||p.vida<=0)return this.estoura(p);
      const o=this.m[1-p.dono];if((o.x-p.x)*(o.x-p.x)+(o.y-6-p.y)*(o.y-6-p.y)<46&&o.hp>0&&o.z<4)return this.estoura(p,1-p.dono);
      for(const q of this.proj)if(q!==p&&q.dono!==p.dono&&q.vida>0&&(q.x-p.x)*(q.x-p.x)+(q.y-p.y)*(q.y-p.y)<50){this.estoura(q);return this.estoura(p);}}
    // o vento desvia o que voa
    const c=(p.y|0)*AW+(p.x|0);p.vx+=(f.u[c]-p.vx)*(p.el===TERRA?.012:.03);p.vy+=(f.v[c]-p.vy)*(p.el===TERRA?.012:.03);
    f.sopra(p.x,p.y,[4.6,4.4,6.5,3.6][p.el],p.vx*.9,p.vy*.9,p.el,[.80,.75,.34,.26][p.el]*p.forca,.7);
  }
  estoura(p,alvo){const f=this.f;p.vida=0;const x=p.x-p.vx*.4,y=p.y-p.vy*.4;f.empurra(x,y,17,[3.0,2.6,5.2,2.4][p.el]);f.sopra(x,y,p.el===AR?11:9.5,p.vx*.4,p.vy*.4,p.el,[1.3,1.3,.6,1.0][p.el]*p.forca,.25);this.ev('estoura',{el:p.el,x,y});
    if(alvo!=null){const m=this.m[alvo];this.fere(alvo,BATE[p.el]*FRAG[this.m[alvo].el]*p.forca);const k=[.5,1.1,1.7,1.2][p.el];const g=CORPO[m.el].p*.5+.5;m.vx+=p.vx*k*g;m.vy+=p.vy*k*g;if(p.el===FOGO)m.queima=50;}
    else if(p.el===TERRA){for(let i=-1;i<=1;i++)this.pedra(x-p.vy*i*2.2,y+p.vx*i*2.2,p.dono);}
    for(const b of this.blocos)if((b.x-x)*(b.x-x)+(b.y-y)*(b.y-y)<120)b.hp-=[.45,.25,.35,.6][p.el];
  }
  soma(){ // impressão digital do estado: serve para conferir que dois aparelhos estão iguais
    let h=2166136261;const m=a=>{const b=new Int32Array(a.buffer);for(let i=0;i<b.length;i+=1){h^=b[i];h=Math.imul(h,16777619);}};m(this.f.u);m(this.f.v);for(const q of this.f.q)m(q);m(new Float32Array(this.blocos.flatMap(b=>[b.x,b.y,b.hp])));m(new Float32Array(this.m.flatMap(a=>[a.x,a.y,a.hp,a.fol,a.esq,a.z])));return(h>>>0).toString(16).padStart(8,'0');}
}
// Rival controlado pelo jogo: só devolve a mesma entrada de 3 bytes que um jogador enviaria.
// estilo: d distância preferida, j gosto por jato, r por rajada, g por redemoinho, e por esquiva
const ESTILOS={equilibrado:{d:58,j:.6,r:.6,g:.5,e:.5},feroz:{d:40,j:.85,r:.55,g:.3,e:.7},atirador:{d:84,j:.15,r:1,g:.3,e:.5},cauteloso:{d:74,j:.45,r:.6,g:.8,e:.9},muralha:{d:64,j:.7,r:.7,g:.9,e:.2}};
function novoBot(s,nivel,estilo){return{r:sorteio(s),n:nivel,s:ESTILOS[estilo]||ESTILOS.equilibrado,t:0,mov:0,seg:0,lado:1,el:0,mira:0};}
function pensa(b,D,i){
  const m=D.m[i],o=D.m[1-i],r=b.r,e=nada(),n=b.n,S=b.s,f=D.f,k0=Math.min(1,n/4);b.t--;const dx=o.x-m.x,dy=o.y-m.y,d=Math.sqrt(dx*dx+dy*dy)+.01;
  if(b.t<=0){b.t=(8+r()*(28-n*6))|0;if(b.t<3)b.t=3;
    const longe=d>S.d+12?1:d<S.d-14?-1:0;if(r()<.3)b.lado*=-1;let vx=dx/d*longe-dy/d*b.lado*.9,vy=dy/d*longe+dx/d*b.lado*.9;
    let bx=0,by=0;for(let k=0;k<16;k++){const X=m.x+DX[k*4]*11,Y=m.y+DY[k*4]*11,c=(Y|0)*AW+(X|0),R=(f.q[0][c]||0)+(f.lava[c]||0)*1.4+(f.q[4][c]||0)*.6+(D.parede[c]?1.4:0)+(X<D.area.x0+4||X>D.area.x1-4||Y<D.area.y0+5||Y>D.area.y1-5?1.2:0);bx-=DX[k*4]*R;by-=DY[k*4]*R;}
    vx+=bx*(.4+n*.35);vy+=by*(.4+n*.35);b.mov=r()<.14-.03*n?0:((angulo(vx,vy)+2)>>2)%16+1;
    const cont={0:1,1:2,2:3,3:0}[o.el];b.el=m.els.includes(cont)&&r()<.2+k0*.7?cont:m.els[(r()*m.els.length)|0];
    // combina de propósito: usa o que falta para reagir com o que já está no ar
    if(m.els.length>1&&r()<k0*.5){const c=((o.y-6)|0)*AW+(o.x|0),q=f.q;let x=-1,v=.12;for(let k=0;k<4;k++)if(q[k][c]>v){v=q[k][c];x=k;}const p={0:[2,3],1:[2,3],2:[0,1],3:[0,2]}[x];if(p)for(const k of p)if(m.els.includes(k)){b.el=k;break;}}
    b.seg=m.fol>30&&d<82&&r()<S.j*(.7+k0*.4)?1:0;const q=r();b.lan=!b.seg&&m.fol>26&&q<S.r*(.6+k0*.35)?1:0;b.gir=!b.seg&&!b.lan&&m.fol>46&&r()<S.g*(.3+k0*.5)?1:0;}
  // esquiva quando algo vem na direção dele
  if(m.erec<=0&&m.esq<=0&&m.fol>24){let p=0;for(const w of D.proj)if(w.dono!==i){const X=m.x-w.x,Y=m.y-6-w.y,l=Math.sqrt(X*X+Y*Y)+.1;if(l<30&&(X*w.vx+Y*w.vy)/l>2)p=1;}const c=((m.y-5)|0)*AW+(m.x|0);if(f.q[0][c]>.4||f.lava[c]>.3)p=1;if(m.el===TERRA&&d<34&&r()<.02*S.j)p=2;
    if(p&&r()<(p===2?1:.05+k0*.30*S.e)){e.esq=1;const s=r()<.5?16:48,a=p===2?angulo(dx,dy):(angulo(dx,dy)+s)&63;b.mov=(a>>2)+1;b.t=8;}}
  const t=d/3.8*(.15+k0*.85),er=(1-k0)*9+.6;b.mira=angulo(dx+o.vx*t+(r()-.5)*er*2,dy+o.vy*t+(r()-.5)*er*2);
  e.mov=b.mov;e.mira=b.mira;e.el=b.el;e.seg=b.seg&&m.fol>4?1:0;e.lan=b.lan;e.gir=b.gir;b.lan=b.gir=0;return e;}
const api={pensa,novoBot,OBST,CORPO,TAL,ESTILOS,Fluido,Duelo,FOGO,AGUA,AR,TERRA,VAPOR,FUMACA,NOMES,COMBOS,DX,DY,angulo,sorteio,nada,grava,le,AW,AH};
if(typeof module!=='undefined')module.exports=api;raiz.Nucleo=api;
})(typeof globalThis!=='undefined'?globalThis:this);
