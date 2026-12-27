// NÚCLEO — física dos feitiços e regras do duelo.
// Não toca em tela, relógio nem sorteio do navegador: mesma entrada, mesmo resultado em qualquer aparelho.
(function(raiz){
'use strict';
let N_=null;const {MAG,CUSTO}=typeof require!=='undefined'&&typeof module!=='undefined'?require('./magias.js'):raiz.Magias,C_=typeof require!=='undefined'&&typeof module!=='undefined'?require('./conta.js'):raiz.Conta;
// contas próprias: o seno do navegador pode mudar na última casa de um aparelho para outro, e no online todos têm de chegar ao mesmo número
const q2=x=>x*x,PI=3.141592653589793,sen=x=>{x-=Math.round(x/(2*PI))*2*PI;if(x>PI/2)x=PI-x;else if(x<-PI/2)x=-PI-x;const z=x*x;return x*(1+z*(-.16666666666666666+z*(.008333333333333333+z*(-.0001984126984126984+z*(2.7557319223985893e-6-z*2.505210838544172e-8)))));},cosn=x=>sen(x+PI/2);
const atg=(y,x)=>{const a=Math.abs(x),b=Math.abs(y);if(!(a+b>0))return 0;const t=a>b?b/a:a/b,z=t*t,r=t*(.9998660+z*(-.3302995+z*(.1801410+z*(-.0851330+z*.0208351)))),q=a>b?r:PI/2-r,w=x<0?PI-q:q;return y<0?-w:w;};
const FOGO=0,AGUA=1,AR=2,TERRA=3,VAPOR=4,FUMACA=5,NQ=6;
const NOMES=['fogo','agua','ar','terra'];

class Fluido{
  constructor(W,H,aberto=true){
    this.W=W;this.H=H;const n=this.n=W*H,F=()=>new Float32Array(n);
    this.u=F();this.v=F();this.u0=F();this.v0=F();this.p=F();this.div=F();this.rot=F();this.exp=F();
    this.q=[];this.q0=[];for(let i=0;i<NQ;i++){this.q.push(F());this.q0.push(F());}
    this.sol=new Uint8Array(n);this.agua=null;this.tem=new Uint8Array(n);this.tem0=new Uint8Array(n);this.aberto=aberto;this.it=14;this.giro=.22;
    this.quei=F();this.umi=F();this.trin=F();this.lava=F();this.lama=F();this.gelo=F();this.poca=F();this.cinza=F();
    this.perda=[.019,.055,.040,.019,.009,.020];this.atrito=.992;this.sobe=0;this.reage=true;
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
  // o chão guarda o que aconteceu: queimado, molhado, trincado. o vento varre as marcas soltas
  marca_(q,x,y,r,k,max=1){const W=this.W,H=this.H;for(let j=Math.max(1,Math.ceil(y-r));j<=Math.min(H-2,y+r);j++)for(let i=Math.max(1,Math.ceil(x-r));i<=Math.min(W-2,x+r);i++){const d=((i-x)*(i-x)+(j-y)*(j-y)*1.4)/(r*r);if(d>1)continue;const c=j*W+i;if(!this.sol[c])q[c]=Math.min(max,q[c]+k*(1-d*.7));}}
  queima_(x,y,r,k){this.marca_(this.quei,x,y,r,k,.9);}
  molha(x,y,r,k){this.marca_(this.umi,x,y,r,k,1);}
  trinca(x,y,r,k){this.marca_(this.trin,x,y,r,k,1);}
  varre(x,y,r){const W=this.W,H=this.H;for(let j=Math.max(1,Math.ceil(y-r));j<=Math.min(H-2,y+r);j++)for(let i=Math.max(1,Math.ceil(x-r));i<=Math.min(W-2,x+r);i++){if((i-x)*(i-x)+(j-y)*(j-y)>r*r)continue;const c=j*W+i;this.quei[c]*=.90;this.umi[c]*=.86;this.cinza[c]*=.8;this.poca[c]*=.8;}}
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
      if(g>.02){const w=1-.20*(g>1?1:g);u[c]=nu*w;v[c]=nv*w;}
      b0[c]=f>0?f:0;b1[c]=g>0?g:0;b2[c]=h>0?h:0;b3[c]=t>0?t:0;b4[c]=s>0?s:0;b5[c]=m>0?m:0;
      const vv=f>0||g>0||h>0||t>0||s>0||m>0;tem[c]=vv?1:0;if(vv||nu>.03||nu<-.03||nv>.03||nv<-.03){if(i<nx0)nx0=i;if(i>nx1)nx1=i;if(j<ny0)ny0=j;if(j>ny1)ny1=j;}
    }
    this.x0=nx0;this.y0=ny0;this.x1=nx1+1;this.y1=ny1+1;if(nx1<nx0)return;
    if(this.reage)this.reacoes(X0,Y0,X1,Y1);
    if(this.sobe)for(let j=Y0;j<Y1;j++)for(let i=X0,c=j*W+X0;i<X1;i++,c++)if(!sol[c])v[c]-=(b0[c]+b4[c]*.6+b5[c]*.35)*this.sobe;
    // redemoinhos: devolve o giro que a grade apaga
    const g=this.giro;if(g>0){for(let j=Y0;j<Y1;j++)for(let i=X0,c=j*W+X0;i<X1;i++,c++)rot[c]=(v[c+1]-v[c-1]-u[c+W]+u[c-W])*.5;
      for(let j=Y0+1;j<Y1-1;j++)for(let i=X0+1,c=j*W+X0+1;i<X1-1;i++,c++){if(sol[c])continue;const r=rot[c]*(b1[c]>.04?0:1);if(r<.01&&r>-.01)continue;const A=rot[c-1],B=rot[c+1],C=rot[c-W],D=rot[c+W];const gx=((B<0?-B:B)-(A<0?-A:A)),gy=((D<0?-D:D)-(C<0?-C:C)),l=Math.sqrt(gx*gx+gy*gy)+1e-4;u[c]+=gy/l*r*g;v[c]-=gx/l*r*g;}}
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
      if(F>.25){if(cinza[c]<1)cinza[c]=Math.min(1,cinza[c]+F*.05);this.umi[c]*=.9;if(this.quei[c]<.7)this.quei[c]+=F*.012;if(lama[c]>0)lama[c]=Math.max(0,lama[c]-F*.02);}
      if(A>.12){poca[c]=Math.min(1,poca[c]+A*.06);if(this.umi[c]<1)this.umi[c]+=A*.09;if(this.quei[c]>0)this.quei[c]*=.985;}
      if(this.agua&&this.agua[c]&&R>.06)gelo[c]=Math.min(1,gelo[c]+R*.12); // vento sobre água parada vira gelo
      if(lava[c]>0){if(A>.05){const m=Math.min(lava[c],A*.4);lava[c]-=m;A-=m*.6;s[c]=Math.min(1.6,s[c]+m);exp[c]+=m*.3;}else if(lava[c]>.25&&F<.16)F=.16;}
      if(gelo[c]>0&&F>.06){const m=Math.min(gelo[c],F*.25);gelo[c]-=m;F-=m*.4;poca[c]=Math.min(1,poca[c]+m);}
      f[c]=F>0?F:0;a[c]=A>0?A:0;r[c]=R>0?R:0;t[c]=T>0?T:0;if(F>0||s[c]>0)tem[c]=1;}
  }
  chao(){const n=this.n,{lava,lama,gelo,poca,cinza,umi}=this;for(let c=0;c<n;c++){if(lava[c]>0){lava[c]-=.0042;if(lava[c]<=0){lava[c]=0;cinza[c]=1;this.quei[c]=.85;}else if(lava[c]>.1)this.acorda(c%W0(this),(c/this.W)|0,1);}if(lama[c]>0)lama[c]=Math.max(0,lama[c]-.0026);if(gelo[c]>0)gelo[c]=Math.max(0,gelo[c]-(this.agua&&this.agua[c]?.0016:.0030));if(poca[c]>0)poca[c]=Math.max(0,poca[c]-.0035);if(cinza[c]>0)cinza[c]=Math.max(0,cinza[c]-.0012);if(umi[c]>0)umi[c]=Math.max(0,umi[c]-.00055);}}
}
const W0=f=>f.W;

// 64 direções guardadas em tabela, para não depender do seno de cada aparelho
const DX=[],DY=[];for(let i=0;i<64;i++){DX.push(Math.round(Math.cos(i*Math.PI/32)*1e6)/1e6);DY.push(Math.round(Math.sin(i*Math.PI/32)*1e6)/1e6);}
function angulo(x,y){let b=0,m=-1e9;for(let i=0;i<64;i++){const d=DX[i]*x+DY[i]*y;if(d>m){m=d;b=i;}}return b;}
function sorteio(s){return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
/* Comando de um corpo num instante: 3 bytes.
   mov 0 = parado, 1..16 = direção | dev = devagar | mira 0..63 | el 0..3 | seg = segurando | lan = toque | gir = redemoinho | esq = esquiva
   des = símbolo desenhado, 1..12 (0 = nenhum) */
const nada=()=>({mov:0,dev:0,mira:0,el:0,seg:0,lan:0,gir:0,esq:0,des:0});
function grava(e){const d=e.des|0;return[e.mov|(e.dev?32:0)|(d&3)<<6,e.mira|(d>>2&3)<<6,e.el|(e.seg?4:0)|(e.lan?8:0)|(e.gir?16:0)|(e.esq?32:0)|(d>>4&3)<<6];}
function le(b){return{des:b[0]>>6|(b[1]>>6)<<2|(b[2]>>6)<<4,mov:b[0]&31,dev:b[0]>>5&1,mira:b[1]&63,el:b[2]&3,seg:b[2]>>2&1,lan:b[2]>>3&1,gir:b[2]>>4&1,esq:b[2]>>5&1};}

// Cada elemento tem um corpo: v velocidade, i embalo, p quanto é empurrado, en/ef/ec esquiva (duração, força, custo)
const CORPO=[{v:1.02,i:.46,p:1,en:8,ef:4.5,ec:18},{v:.94,i:.72,p:.85,en:12,ef:3.5,ec:16},{v:1.12,i:.78,p:1.3,en:11,ef:4.1,ec:16},{v:.86,i:.36,p:.55,en:10,ef:3.5,ec:22}];
// toque: velocidade, alcance, dano, empurrão | segurar: alcance, largura, dano e empurrão a cada 3 quadros
const RAJ=[{v:3.7,l:40,d:8,k:1.3},{v:3.6,l:42,d:11,k:3},{v:5.3,l:33,d:15,k:4.4},{v:3.7,l:46,d:25,k:2.4},{v:2.9,l:46,d:9,k:1.2}]; // 4 = seta de sombra, sem elemento
const JATO=[{l:32,w:6,d:2.15,k:.12,m:.16},{l:42,w:5.5,d:2.2,k:.42,m:.14},{l:38,w:9,d:2.75,k:.85,m:.14},{l:0,w:0,d:0,k:0,m:0}];
const TAL={vida:0,fol:0,regen:1,vel:1,dano:1,res:1,empurra:1,custo:1,esq:1,queima:1,bloco:1,raj:1};
// Inimigos: fr = quanto cada elemento machuca | afe = elemento de que é feito (o mesmo cura, o oposto fere mais)
// arma = aviso antes do golpe | bote = investida | tiro = atira de longe | pancada = bate no chão em volta
const OPOSTO=[1,0,3,2];
const TIPOS={
  mago:{r:6,fr:[1,1,1,1]},
  sombra:{r:6,hp:20,v:.74,i:.6,p:1.15,fr:[1.25,1,1,1],al:15,arma:12,bote:8,bv:2.8,d:9,rec:22,ag:.18},
  armadura:{r:7,hp:42,v:.52,i:.4,p:.6,fr:[.7,1,1,1.35],al:28,arma:15,bote:10,bv:3.6,d:16,rec:26,escudo:1,combo:2,ag:.06},
  lodo:{r:7,hp:32,v:.44,i:.5,p:.5,fr:[1,1,1,1],afe:1,al:15,arma:15,bote:9,bv:2.0,d:10,rec:32,rastro:1,nada:1},
  brasa:{r:5,hp:16,v:.90,i:.86,p:1.4,fr:[1,1,1,1],afe:0,al:12,arma:9,bote:8,bv:2.7,d:8,rec:20,voa:1},
  morcego:{r:4,hp:9,v:1.15,i:.90,p:2.0,fr:[1,1,1,1],al:14,arma:7,bote:9,bv:2.9,d:5,rec:18,voa:1},
  arqueira:{r:6,hp:22,v:.62,i:.6,p:1.1,fr:[1.2,1,1,1],al:70,arma:24,bote:0,bv:0,d:9,rec:42,tiro:1,longe:56,ag:.30},
  golem:{r:9,hp:95,v:.36,i:.3,p:.22,fr:[1,1,1,1],afe:3,al:20,arma:28,bote:0,bv:0,d:20,rec:46,pancada:24},
  // de perto e espertos: o cavaleiro levanta a guarda e bate em sequência, o lobo cerca pelas costas, o bruto atropela, o assassino some
  cavaleiro:{r:7,hp:46,v:.84,i:.62,p:.7,fr:[.85,1,1,1.2],al:28,arma:11,bote:9,bv:3.6,d:15,rec:18,combo:3,ag:.34,guarda:1},
  lobo:{r:6,hp:22,v:1.24,i:.84,p:1.2,fr:[1.3,1,1,1],al:32,arma:9,bote:11,bv:4.1,d:10,rec:26,ag:.40,flanco:1},
  bruto:{r:9,hp:125,v:.52,i:.4,p:.25,fr:[1.1,1,1,1],al:24,arma:22,bote:0,bv:4.4,d:23,rec:36,pancada:30,carga:1},
  assassino:{r:6,hp:30,v:1.0,i:.75,p:1.1,fr:[1,1,1,1.2],al:20,arma:10,bote:9,bv:3.8,d:15,rec:30,ag:.50,sumir:1},
  xama:{r:6,hp:38,v:.50,i:.6,p:1,fr:[1,1,1,1],al:120,arma:34,bote:0,bv:0,d:0,rec:120,longe:78,benze:1,ag:.15},
  gigante:{r:21,hp:900,v:0,i:.5,p:0,fr:[1,1,1,1],al:20,arma:0,bote:0,bv:0,d:0,rec:0,enorme:1},
  mao:{r:11,hp:110,v:0,i:.5,p:0,fr:[1,1,1,1],al:0,arma:0,bote:0,bv:0,d:0,rec:0,enorme:1},
  invocador:{r:6,hp:30,v:.46,i:.6,p:1.1,fr:[1.2,1,1,1],al:90,arma:58,bote:0,bv:0,d:0,rec:120,longe:66,chama:1}};
const PAR=[[-1,0,1,2],[0,-1,3,4],[1,3,-1,5],[2,4,5,-1]],COMBOS=['vapor','fornalha','lava','gelo','lama','areia'];

const JUNTA=60;
class Luta{
  // op: {W,H,parede,agua,semente,coisas}
  constructor(op){const W=this.W=op.W,H=this.H=op.H,n=W*H;this.f=new Fluido(W,H);this.f.it=8;this.t=0;this.gesto=op.gesto|0;this.duelo=op.duelo||0;this.amb=op.amb||[1,1];this.quedas=[];this.avisos=[];this.zonas=[];this.agenda=[];this.orb=[];this.auras=[];this.feixes=[];this.quieto=0;this.abrigos=op.abrigos||[];this.rnd=sorteio(this.semente=(op.semente|0)||7);
    this.parede=op.parede||new Uint8Array(n);this.agua=op.agua||null;this.f.agua=this.agua;this.m=[];this.blocos=[];this.proj=[];this.vort=[];this.coisas=(op.coisas||[]).map(c=>({vale:1,treme:0,...c}));this.eventos=[];this.marca();}
  ev(t,d){this.eventos.push({t,...d});}
  entra(o){const T=TIPOS[o.tipo||'mago'],els=(o.els||[0]).slice(),ts=o.T?o.T.map(t=>({...TAL,...t})):[0,1,2,3].map(()=>({...TAL,...(o.t||{})}));const hp=(o.hp||T.hp||100)+(ts[0].vida||0);
    const m={tipo:'mago',time:1,modelo:0,forca:1,...o,els,T:ts,t:ts[els[0]],el:els[0],r:T.r,hp,max:hp,fol:100+ts[0].fol,mfol:100+ts[0].fol,vx:0,vy:0,kx:0,ky:0,mira:o.mira|0,anda:0,conj:0,segt:0,jl:0,golpe:0,raj:0,lanc:0,girou:0,seco:0,
      queima:0,molhado:0,poeira:0,ac:[0,0,0,0],reac:0,gelo:0,preso:0,tonto:0,cego:0,lento:0,esq:0,edur:1,erec:0,ex:0,ey:0,eel:0,z:0,arma:0,bote:0,rec:0,gx:0,gy:0,bateu:0,cai:0,sx:o.x,sy:o.y,muro:0,mao:null,traco:null,casca:0,cascat:0,cdc:0,quis:0,afe:o.afe??T.afe??-1,aura:o.aura??-1,sel:[0,0,0,0],selt:0,don:o.don||{},inv:null,forte:0,cesp:0,cfim:0,cel:-1,veloz:0,bolha:0,espelho:0,colosso:0,tita:0,salto:null,fios:null,mag:o.mag};this.m.push(m);return m;}
  vivo(m){return m.hp>0&&!m.fora;}
  // herói usa as regras do jogador. no duelo, os dois lados são heróis
  her(m){return m.time===0||!!this.duelo&&m.tipo==='mago';}
  // a força de quem fez, para o que não passa por acerta: reação, faísca, queimadura. pt é a das criaturas
  pot(de){return de?de.pt||(de.forca||1)*de.t.dano:1;}
  alvo(i){const a=this.m[i];let b=null,d=1e9;for(const m of this.m)if(m.time!==a.time&&this.vivo(m)&&!m.calmo){const q=(m.x-a.x)*(m.x-a.x)+(m.y-a.y)*(m.y-a.y);if(q<d){d=q;b=m;}}return b;}
  passo(es){const f=this.f;this.eventos.length=0;this.t++;if(this.quieto){this.proj=[];this.avisos=[];this.quedas=[];}const par=this.parou>0?(this.parou--,1):0;this.par=par;const e=this.m.map((m,i)=>m.fora||m.hp<=0||par&&m.time!==0?null:(es&&es[i])||(m.ia&&!this.quieto?m.ia(this,i):nada()));
    for(let i=0;i<this.m.length;i++)if(!this.m[i].fora&&!(par&&this.m[i].time!==0&&this.m[i].hp>0))this.corpo(this.m[i],i<e.length?e[i]:nada(),i);
    for(let i=0;i<this.m.length;i++)for(let j=i+1;j<this.m.length;j++){const a=this.m[i],b=this.m[j];if(!this.vivo(a)||!this.vivo(b))continue;const ga=TIPOS[a.tipo].enorme,gb=TIPOS[b.tipo].enorme;if(ga||gb){if(ga&&gb)continue;const g=ga?a:b,q=ga?b:a;if(g.oculto_||q.salto||g.tipo==='mao'&&(g.calmo||g.alto_>12))continue;const R=g.tipo==='mao'?10:19,X=(q.x-g.x)/R,Y=(q.y-g.y)/(R*.6),l=Math.sqrt(X*X+Y*Y);if(l<1){const k=Math.min(2.4,(1-l)*R*.5)/(l||1);this.anda(q,(l?X:0)*k,(l?Y:1)*k);}continue;}const dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy);if(d<10&&d>.1){const k=(10-d)*.1/d;this.anda(a,-dx*k,-dy*k);this.anda(b,dx*k,dy*k);}}
    for(const p of this.proj)if(!(par&&p.de.time!==0))this.voa(p);this.proj=this.proj.filter(p=>p.vida>0);this.giros();this.caem();this.volteia();this.escudos();N_.efeitos(this);this.pedras();this.objetos();
    f.passo();if(this.t%2===0)f.chao();return this.eventos;}
  livre(x,y,m){if(x<3||y<2||x>=this.W-3||y>=this.H-2)return false;for(let k=-3;k<=3;k+=3){const c=(y|0)*this.W+((x+k)|0);if(m.z>1?this.duro[c]:this.f.sol[c])return false;if(this.agua&&this.agua[c]&&m.z<=1&&!m.voa&&!TIPOS[m.tipo].nada&&this.f.gelo[c]<.12)return false;}return true;}
  // sobram três linhas seguidas sem pedra: em vão mais fino que isso o corpo entra correndo e quase nada o tira
  tapado(x,y,m){if(x<3||y<2||x>=this.W-3||y>=this.H-2)return true;const s=m.z>1?this.duro:this.f.sol,c=(y|0)*this.W+(x|0);return!!(s[c-3]||s[c]||s[c+3]);}
  folga(x,y,m){let n=1;for(let k=1;k<3&&!this.tapado(x,y-k,m);k++)n++;for(let k=1;k<3&&!this.tapado(x,y+k,m);k++)n++;return n>2;}
  // a esquiva de quem joga não entra em vão apertado; andando, passa por onde quiser
  cabe(x,y,m){return this.livre(x,y,m)&&(!m.eu_||!(m.esq>0||m.erec>10)||(y|0)===(m.y|0)&&(x|0)===(m.x|0)||this.folga(x,y,m)||!this.folga(m.x,m.y,m));}
  // empurrando uma quina, escorrega para o lado que abre caminho
  contorna(m,ax,ay,x0,y0){if((m.x-x0)*ax+(m.y-y0)*ay>.3)return;const h=Math.abs(ax)>=Math.abs(ay),fx=h?Math.sign(ax)*2:0,fy=h?0:Math.sign(ay)*2,pr=(h?ay:ax)<0?-1:1,vai=[1,1];for(let d=1;d<8;d++)for(let q=0;q<2;q++){if(!vai[q])continue;const s=q?-pr:pr,x=m.x+(h?0:s*d),y=m.y+(h?s*d:0);if(!this.livre(x,y,m)){vai[q]=0;continue;}if(this.livre(x+fx,y+fy,m)&&this.livre(x+fx/2,y+fy/2,m)&&this.folga(x+fx,y+fy,m)){this.anda(m,h?0:s*.8,h?s*.8:0);return;}}}
  // os pontos ligados a este andando, até um limite. serve para saber se alguém ficou ilhado
  ilha(x,y,m,lim){const W=this.W,v=new Set([(y|0)*W+(x|0)]),l=[[x|0,y|0]];for(const [a,b] of l){if(l.length>=lim)break;for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const c=(b+j)*W+a+i;if(!v.has(c)&&this.livre(a+i+.5,b+j+.5,m)){v.add(c);l.push([a+i,b+j]);}}}return l;}
  // chão firme e grande: gelo em cima da água não conta, porque derrete
  firme(x,y,m){return this.livre(x,y,m)&&this.folga(x,y,m)&&!(this.agua&&this.agua[(y|0)*this.W+(x|0)]);}
  // empurra e não sai do lugar: se o pedacinho de chão não leva a lugar nenhum (gelo que derreteu na beira, sobra entre pedras), volta para o chão de onde veio
  solta_(m,x0,y0){if(Math.abs(m.x-x0)+Math.abs(m.y-y0)>.2){m.para_=0;if(this.t%6===0&&this.firme(m.x,m.y,m)&&this.ilha(m.x,m.y,m,60).length>=60)m.bom=[m.x,m.y];return;}if((m.para_=(m.para_||0)+1)<5)return;m.para_=0;if(this.ilha(m.x,m.y,m,40).length>=40)return;let b=1e9,p=null;const ve=(x,y)=>{const d=(x-m.x)*(x-m.x)+(y-m.y)*(y-m.y);if(d<b&&this.firme(x,y,m)){b=d;p=[x,y];}};if(m.bom&&this.firme(m.bom[0],m.bom[1],m))for(const [x,y] of this.ilha(m.bom[0],m.bom[1],m,4000))ve(x+.5,y+.5);if(!p)for(let r=2;r<30&&!p;r++)for(let k=0;k<64;k+=4){const x=m.x+DX[k]*r,y=m.y+DY[k]*r;if(this.firme(x,y,m)&&this.ilha(x,y,m,60).length>=60)ve(x,y);}if(p){m.x=m.sx=p[0];m.y=m.sy=p[1];m.vx=m.vy=m.kx=m.ky=0;this.soltou=(this.soltou||0)+1;}}
  // quem acabou dentro de pedra ou de porta fechada volta para o chão livre mais perto
  desprende(m){if(m.z>1||m.esq>0||this.livre(m.x,m.y,m))return;const a=this.agua&&this.agua[(m.y|0)*this.W+(m.x|0)];if(a&&!m.voa&&!TIPOS[m.tipo].nada)return;for(let r=1;r<40;r++){let b=1e9,X=0,Y=0;for(let k=0;k<64;k+=r<4?8:2){const x=m.x+DX[k]*r,y=m.y+DY[k]*r;if(this.livre(x,y,m)){const p=(x-this.W/2)*(x-this.W/2)+(y-this.H/2)*(y-this.H/2);if(p<b){b=p;X=x;Y=y;}}}if(b<1e9){m.x=m.sx=X;m.y=m.sy=Y;m.vx=m.vy=m.kx=m.ky=0;return;}}}
  anda(m,dx,dy){const l=Math.max(Math.abs(dx),Math.abs(dy));if(l>2){const n=Math.ceil(l/2);let b=false;for(let k=0;k<n&&!b;k++)b=this.anda(m,dx/n,dy/n);return b;}let b=false;if(this.cabe(m.x+dx,m.y,m))m.x+=dx;else b=true;if(this.cabe(m.x,m.y+dy,m))m.y+=dy;else b=true;return b;}
  corpo(m,o,i){const f=this.f,W=this.W;
    if(m.hp<=0){m.cai++;m.conj=0;m.kx*=.8;m.ky*=.8;this.anda(m,m.kx,m.ky);return;}
    const T=TIPOS[m.tipo],mago=m.tipo==='mago',C=mago?CORPO[m.el]:T,c=(m.y|0)*W+(m.x|0);
    for(const k of ['reac','golpe','raj','lanc','girou','seco','erec','rec','cego','lento','preso','tonto','cdc','cascat','selt','forte','veloz','bolha','espelho','colosso','tita','voo','barato','quebrada','vela','salto_','guarda','oculto','cdp','mexido','junta','cdcouro','cdfonte','cddisp','cdto','cansa','cdab','cdamp','cdref'])if(m[k]>0)m[k]--;if(m.selt<=0&&(m.sel[0]|m.sel[1]|m.sel[2]|m.sel[3]))m.sel=[0,0,0,0];if(m.casca>0&&m.cascat<=0)this.soltaCasca(m);
    // congelado: não faz nada até o gelo quebrar; esquivar ajuda a sair
    if(m.gelo>0){m.gelo-=o.esq&&this.her(m)?7:1;if(m.gelo<=0){m.gelo=0;this.ev('solta',{i,x:m.x,y:m.y});}}
    const para=m.gelo>0||m.tonto>0;
    if(mago&&!(this.gesto&&!m.livre)&&m.els.includes(o.el)&&m.esq<=0&&m.el!==o.el&&!para){m.el=o.el;m.t=m.T[o.el];}
    if(!para)m.mira=o.mira&63;const t=m.t;
    this.contato(m,i,c);if(m.hp<=0)return;
    // ---------- mover ----------
    let ax=0,ay=0;if(o.mov&&!para){const k=((o.mov-1)*4)&63;ax=DX[k];ay=DY[k];m.anda+=o.dev?.55:1;}else m.anda=0;m.z=0;
    if(m.almas&&!this.quieto)this.almas_(m,i);const cp=m.cp;if(cp){m.parado=o.mov||m.esq>0?0:(m.parado||0)+1;
      // disparada: um segundo e meio correndo sem parar e ele atropela
      if(cp.passo){m.corre=o.mov&&!o.dev&&!o.seg&&!para&&m.esq<=0&&!m.salto?(m.corre||0)+1:0;if(m.corre>44&&!(m.cddisp>0)){if(!m.disp){m.disp=1;this.ev('dispara',{i,x:m.x,y:m.y});}for(const q of this.m)if(q.time!==m.time&&this.vivo(q)&&!q.calmo&&(q.x-m.x)*(q.x-m.x)+(q.y-m.y)*(q.y-m.y)<200){this.acerta(q,4+4*cp.passo,-1,{de:m,kx:ax*6,ky:ay*6});if(!q.chefe)q.tonto=Math.max(q.tonto,16);this.ev('trombada',{x:q.x,y:q.y});m.disp=0;m.corre=0;m.cddisp=40;break;}}else m.disp=0;}}
    // passo fantasma: a segunda esquiva sai antes de descansar da primeira
    const dup=cp&&cp.salto&&m.erec>0&&m.dupla>0?1:0,ce=C.ec*t.custo*(dup?Math.max(0,4-cp.salto)/3:1);
    if(mago&&o.esq&&!para&&m.preso<=0&&m.esq<=0&&(m.erec<=0||dup)&&m.fol>=ce){m.fol-=ce;m.dupla=dup?0:1;if(dup){this.ev('fantasma',{i,x:m.x,y:m.y});if(cp.salto>4)for(const q of this.m)if(q.time!==m.time&&this.vivo(q)&&!q.calmo&&(q.x-m.x)*(q.x-m.x)+(q.y-m.y)*(q.y-m.y)<620)q.tonto=Math.max(q.tonto,q.chefe?6:26);}m.esq=m.edur=C.en;m.erec=28;const k=o.mov?((o.mov-1)*4)&63:m.el===TERRA?m.mira:(m.mira+32)&63;m.ex=DX[k];m.ey=DY[k];m.eel=m.el;m.bateu=0;this.ev('esquiva',{el:m.el,i,x:m.x,y:m.y});}
    const gelado=f.gelo[c]>.15&&!(this.agua&&this.agua[c]);
    if(m.salto){const q=m.salto;q.t--;const u=1-q.t/q.t0;m.x=q.x0+(q.x-q.x0)*u;m.y=q.y0+(q.y-q.y0)*u;m.z=sen(u*3.141592653589793)*16+1;m.vx=m.vy=0;if(q.t<=0){m.salto=null;m.z=0;}if(mago)this.conjura(m,{...o,seg:0,lan:0,des:0},i,true);return;}
    if(m.colosso>0&&m.anda&&this.t%16===0){this.ev('golpe',{x:m.x,y:m.y,r:12,el:3});for(const q of this.m)if(q.time!==m.time&&this.vivo(q)&&!q.calmo&&(q.x-m.x)*(q.x-m.x)+(q.y-m.y)*(q.y-m.y)<380)this.acerta(q,9*(m.cok||1),TERRA,{de:m,kx:(q.x-m.x)*.12,ky:(q.y-m.y)*.12});}
    if(m.inv&&(m.gelo>0||m.preso>0))m.inv=null;
    if(m.inv){const v=m.inv;v.t--;m.vx=v.dx*v.v;m.vy=v.dy*v.v;for(const q of this.m)if(q.time!==m.time&&this.vivo(q)&&!q.calmo&&!v.ja.includes(q)&&(q.x-m.x)*(q.x-m.x)+(q.y-m.y)*(q.y-m.y)<210){v.ja.push(q);if(q.esq>0&&q.eel!==TERRA){this.escapa(q,m);continue;}this.acerta(q,v.d,-1,{de:m,kx:v.dx*6,ky:v.dy*6});}if(this.f.sol[((m.y+v.dy*9)|0)*W+((m.x+v.dx*10)|0)]){m.inv=null;m.vx=m.vy=0;m.tonto=62;this.ev('parede',{i,x:m.x+v.dx*8,y:m.y+v.dy*8});this.ev('tremor',{x:m.x,y:m.y,i});for(const k of this.coisas)if(k.vale>0&&k.quebra&&(k.x-m.x)*(k.x-m.x)+(k.y-m.y)*(k.y-m.y)<500)this.mexe(k,TERRA,2,m);}else if(v.t<=0){m.inv=null;if(m.guardado&&!m.mais_)this.cansa_(m,40);}}
    else if(para){m.vx*=.6;m.vy*=.6;m.esq=0;m.arma=0;m.bote=0;}
    else if(m.esq>0){this.esquiva(m,i);if(m.esq===0&&m.don.manto)m.forte=48;}
    else if(m.bote>0){m.bote--;m.vx=m.gx*T.bv;m.vy=m.gy*T.bv;if(T.carga&&this.t%4===0)this.f.trinca(m.x,m.y,5,.4);if(!m.bateu)for(const q of this.m)if(q.time!==m.time&&this.vivo(q)&&(q.x-m.x)*(q.x-m.x)+(q.y-m.y)*(q.y-m.y)<130){if(q.esq>0){m.bateu=1;this.ev('escapou',{i:this.m.indexOf(q),x:q.x,y:q.y});continue;}m.bateu=1;this.acerta(q,(m.dano||T.d),m.afe,{kx:m.gx*2.6,ky:m.gy*2.6,de:m,corpo:1});if(m.tipo==='lodo')this.marcar(q,AGUA,.5,m);}if(m.bote<=0)m.rec=T.rec;}
    else if(m.arma>0){m.arma--;m.vx*=.5;m.vy*=.5;if(m.arma<=0){m.bateu=0;if(T.bote){m.bote=T.bote;this.ev('bote',{i,x:m.x,y:m.y});}else{m.rec=T.rec;if(T.tiro){const e=m.afe>=0?m.afe:4,r=RAJ[e],k=m.mira;this.proj.push({x:m.x+DX[k]*7,y:m.y+DY[k]*6,vx:DX[k]*r.v*.92,vy:DY[k]*r.v*.92,el:e,b:-1,de:m,vida:r.l,dano:(m.dano||T.d)/r.d});this.ev('lanca',{el:e,b:-1,i,x:m.x,y:m.y});}if(T.pancada){this.ev('tremor',{i,x:m.x,y:m.y});for(const q of this.m)if(q.time!==m.time&&this.vivo(q)&&!q.calmo&&q.z<3){const X=q.x-m.x,Y=(q.y-m.y)*1.2,l=Math.sqrt(X*X+Y*Y)+.1;if(l<T.pancada&&this.ve(m,q)){if(q.esq>0&&q.eel!==TERRA){this.ev('escapou',{i:this.m.indexOf(q),x:q.x,y:q.y});continue;}this.acerta(q,m.dano||T.d,m.afe,{de:m,kx:X/l*5,ky:Y/l*5});}}this.f.sopra(m.x,m.y,12,0,0,m.afe>=0?m.afe:TERRA,.8,.1);}if(T.chama)this.ev('invoca',{i,x:m.x,y:m.y});if(T.benze)this.benze(m,i);}}}
    else{const vel=C.v*t.vel*(m.vel||1)*(o.dev?.52:1)*(o.seg&&!m.don.leve?.62:1)*(m.lento>0?.5:1)*(m.veloz>0?1.42:1)*(m.disp?1.28:1)*(m.colosso>0?.72:1)*(1-.22*m.molhado)*(m.preso>0?0:1)*(f.lama[c]>.2&&m.el!==TERRA&&!T.voa?.6:1),des=gelado&&!T.voa?.93:C.i;m.vx=m.vx*des+ax*vel*(1-des);m.vy=m.vy*des+ay*vel*(1-des);}
    if(!mago&&!para&&o.lan&&m.arma<=0&&m.bote<=0&&m.rec<=0&&m.preso<=0){m.arma=T.arma;m.gx=DX[m.mira];m.gy=DY[m.mira];this.ev('arma',{i,x:m.x,y:m.y});if(T.pancada)this.avisa({tipo:'circulo',x:m.x,y:m.y,r:T.pancada,t:T.arma,de:m,so:1});}
    // gigante não sai do lugar com empurrão; o resto tem empurrão com vida própria: se for forte e houver parede, machuca
    if(T.enorme)m.kx=m.ky=0;
    const forte=m.kx*m.kx+m.ky*m.ky;if(m.gelo<=0){const x=m.x,y=m.y;this.anda(m,m.vx,m.vy);if(m.eu_&&(ax||ay)&&m.esq<=0&&!(m.preso>0)&&!m.inv){this.contorna(m,ax,ay,x,y);this.solta_(m,x,y);if(m.x===x)m.vx*=.4;if(m.y===y)m.vy*=.4;}}if(forte>.01&&this.anda(m,m.kx,m.ky)&&forte>5.5&&m.reac<=0){m.kx=m.ky=0;m.reac=10;m.tonto=Math.max(m.tonto,this.her(m)?8:20);this.fere(m,8*this.amb[this.her(m)?0:1],-1);this.ev('parede',{i,x:m.x,y:m.y});}m.kx*=.84;m.ky*=.84;this.desprende(m);
    if(this.agua){const q=(m.y|0)*W+(m.x|0);if(this.agua[q]&&!T.voa&&!T.nada&&!T.enorme){if(f.gelo[q]<.10&&m.z<=1){m.x=m.sx;m.y=m.sy;m.vx=m.vy=m.kx=m.ky=0;m.molhado=1;this.fere(m,Math.max(8,m.max*.04)/(this.duelo||1),AGUA);this.ev('afunda',{i,x:m.x,y:m.y});}}else if(m.esq<=0){m.sx=m.x;m.sy=m.y;}}
    if(T.rastro&&this.t%5===0&&m.anda)for(let y=-2;y<=2;y++)for(let x=-3;x<=3;x++){const q=c+y*W+x;if(!f.sol[q])f.lama[q]=Math.max(f.lama[q],.6);}
    if(m.tipo==='brasa')f.sopra(m.x,m.y,3.4,m.vx*.4,m.vy*.4,FOGO,.26,.3);
    if(mago)this.conjura(m,o,i,para);}
  // as almas que ele tomou continuam lutando: a Bianca solta um raio sozinha. o Tomé está em acerta, o Corvo na jornada
  escapa(m,de){this.ev('escapou',{i:this.m.indexOf(m),x:m.x,y:m.y});if(de&&this.her(m)&&!this.her(de)&&(de.guardado||de.quem)&&!TIPOS[de.tipo].enorme&&this.vivo(de)&&!(de.cdab>0))this.cansa_(de,58);}
  // guarda aberta: por um instante o chefe sente tudo. fora disso ele segura metade
  cansa_(m,t){if(!(m.cansa>0))this.ev('abre_',{i:this.m.indexOf(m),x:m.x,y:m.y});m.cansa=Math.max(m.cansa||0,t);m.cdab=m.cansa+36;}
  almas_(m,i){if(!m.almas.bianca)return;m.cdbi=(m.cdbi??50)-1;if(m.cdbi>0)return;let c=null,b=7600;for(const q of this.m)if(q.time!==m.time&&this.vivo(q)&&!q.calmo&&!q.oculto_&&(q.viu||q.modelo!=null)){const d=(q.x-m.x)*(q.x-m.x)+(q.y-m.y)*(q.y-m.y);if(d<b&&this.ve(m,q)){b=d;c=q;}}if(!c){m.cdbi=10;return;}m.cdbi=100;const dx=c.x-m.x,x0=m.x-(dx<0?-8:8),y0=m.y-3;this.acerta(c,m.almas.bianca,-1,{de:m,marca:0});if(!c.chefe)c.tonto=Math.max(c.tonto,10);this.ev('raio',{i,p:[[x0,y0],[(x0+c.x)/2+(this.rnd()-.5)*10,(y0+c.y)/2+(this.rnd()-.5)*8],[c.x,c.y]],x:c.x,y:c.y,nv:2,leve:0});}
  esquiva(m,i){const f=this.f,F0=CORPO[m.eel].ef*m.t.esq,e=m.eel,u=(--m.esq)/m.edur;
    if(e===FOGO){const k=F0*(.35+.95*u);m.vx=m.ex*k;m.vy=m.ey*k;f.sopra(m.x-m.ex*5,m.y-3-m.ey*4,4.2,-m.ex*2.4,-m.ey*2.4,FOGO,.62,.6);}
    else if(e===AGUA){const k=F0*(.55+.55*u);m.vx=m.ex*k;m.vy=m.ey*k;for(const h of [-1,1])f.sopra(m.x-m.ex*3-m.ey*h*4,m.y-2-m.ey*3+m.ex*h*4,3.2,m.ex*2.2-m.ey*h*2,m.ey*2.2+m.ex*h*2,AGUA,.60,.7);}
    else if(e===AR){const k=F0*(.8+.2*u);m.vx=m.ex*k;m.vy=m.ey*k;m.z=4*u*(1-u)*8+1;if(m.esq===m.edur-1||m.esq===0)f.empurra(m.x,m.y,15,3.4);f.sopra(m.x,m.y,4,-m.ex*2,-m.ey*2,AR,.24,.5);if(m.esq===0)for(const b of this.blocos)if((b.x-m.x)*(b.x-m.x)+(b.y-m.y)*(b.y-m.y)<50)b.hp=0;}
    else{const k=F0*(u>.78?.35:1.12);m.vx=m.ex*k;m.vy=m.ey*k;if(this.t%2===0)f.sopra(m.x-m.ex*4,m.y-m.ey*3,3.6,-m.ex,-m.ey,TERRA,.34,.5);for(const b of this.blocos)if((b.x-m.x)*(b.x-m.x)+(b.y-m.y)*(b.y-m.y)<110)b.hp=0;
      if(!m.bateu)for(const q of this.m)if(q.time!==m.time&&this.vivo(q)&&q.z<2&&(q.x-m.x)*(q.x-m.x)+(q.y-m.y)*(q.y-m.y)<120){m.bateu=1;m.esq=0;this.acerta(q,10,TERRA,{kx:m.ex*4,ky:m.ey*4,de:m});this.ev('trombada',{x:q.x,y:q.y});break;}}}
  // o que está solto no ar e no chão encostando no corpo
  contato(m,i,c){const f=this.f,W=this.W,q=f.q;let F=0,A=0,R=0,T=0,V=0,U=0,Y=0,n=0;for(let j=-3;j<=2;j++)for(let k=-3;k<=3;k+=2){const d=((m.y+j)|0)*W+((m.x+k)|0);if(d<0||d>=f.n||f.sol[d])continue;n++;F+=q[0][d];A+=q[1][d];R+=q[2][d];T+=q[3][d];V+=q[4][d];U+=f.u[d];Y+=f.v[d];}
    if(n){F/=n;A/=n;R/=n;T/=n;V/=n;U/=n;Y/=n;}const ar=m.z>1,fr=TIPOS[m.tipo].fr,meu=k=>m.tipo==='mago'&&m.el===k?.12:1;
    if(!ar&&m.gelo<=0){const g=.055*(m.tipo==='mago'?CORPO[m.el].p:TIPOS[m.tipo].p)*(m.esq>0?.2:1);m.vx+=U*g;m.vy+=Y*g;}
    let d=0;const lava=f.lava[c]>.2&&!ar&&!(m.voo>0)&&!TIPOS[m.tipo].voa&&!(m.tipo==='mago'&&m.el===FOGO);
    if(this.quieto)return;const so=this.so(m),pega=(v,lim,k,dano,mk)=>{if(v<=lim||so)return;const a=this.afim(m,k)*(m.afe>=0?1:fr[k]);if(a<0){this.bebe(m,v*dano*-a,k,1);return;}d+=v*dano*a*meu(k);this.marcar(m,k,v*mk*meu(k));};
    const es=m.esc;if(!es||es.el>1&&es.b!==0&&es.b!==1)pega(F,.20,FOGO,this.her(m)?.14:.32,.05);pega(A,.20,AGUA,.12,.05);pega(R,.22,AR,.10,.05);pega(T,.26,TERRA,.22,.04);
    if(V>.25&&!so){d+=V*.10;if(m.cego<12)m.cego=12;}if(lava&&!so){const a=this.afim(m,FOGO);if(a<0)this.bebe(m,.3,FOGO,1);else{d+=.55*a;m.queima=Math.max(m.queima,24);}}
    if(m.queima>0){m.queima--;if(this.afim(m,FOGO)<0)m.queima=0;else d+=(this.her(m)?.065:.10)*this.afim(m,FOGO);if(this.t%3===0)f.sopra(m.x,m.y,3,m.vx,-.2,FOGO,.16,.1);}
    m.molhado=Math.max(0,m.molhado-.0035);m.poeira=Math.max(0,m.poeira-.0045);for(let k=0;k<4;k++)m.ac[k]*=.96;
    d*=this.amb[this.her(m)?0:1];if(d>0)this.fere(m,d*(m.gelo>0?.4:1),F>.1||lava||m.queima>0?FOGO:A>.1?AGUA:T>.18?TERRA:AR,1);}
  // marca do elemento no corpo; quando já existe outra marca, as duas reagem
  marcar(m,el,q,de){if(q<=.002||m.hp<=0||this.quieto||(m.tipo!=='mago'&&m.afe===el))return;m.ac[el]+=q;let a=-1;if(el!==AGUA&&m.molhado>.38)a=AGUA;else if(el!==FOGO&&m.queima>8)a=FOGO;else if(el!==TERRA&&m.poeira>.38)a=TERRA;
    if(a>=0){if(m.reac<=0&&m.ac[el]>.22)this.reage(m,PAR[a][el],de);return;}
    if(el===FOGO)m.queima=Math.min(75,m.queima+q*150);else if(el===AGUA){m.molhado=Math.min(1,m.molhado+q);m.queima=0;}else if(el===TERRA)m.poeira=Math.min(1,m.poeira+q);}
  reage(m,k,de){const Q=de?this.pot(de):this.amb[this.her(m)?0:1],f=this.f,i=this.m.indexOf(m),x=m.x,y=m.y-4,cu=this.her(m)?.55:m.chefe?.5:1;m.reac=50;m.molhado=0;m.queima=0;m.poeira=0;m.ac=[0,0,0,0];this.ev('reacao',{k,i,x,y,de:de?this.m.indexOf(de):-1});
    if(k===0){this.fere(m,11*cu*Q,FOGO);m.cego=70*cu;f.sopra(x,y,11,0,-.6,VAPOR,1.4,.3);f.empurra(x,y,16,2.4);}
    else if(k===1){this.fere(m,15*cu*Q,FOGO);f.sopra(x,y,11,0,0,FOGO,1.4,.2);f.empurra(x,y,20,5);for(const q of this.m)if(q!==m&&q.time===m.time&&this.vivo(q)&&(q.x-x)*(q.x-x)+(q.y-m.y)*(q.y-m.y)<420){this.fere(q,9*Q,FOGO);q.queima=50;}m.queima=45*cu;}
    else if(k===2){this.fere(m,7*cu*Q,FOGO);m.lento=80*cu;for(let j=-5;j<=5;j++)for(let h=-7;h<=7;h++)if(h*h/49+j*j/25<=1){const c=((m.y+j)|0)*this.W+((m.x+h)|0);if(!f.sol[c])f.lava[c]=1;}f.acorda(x,y,9);}
    else if(k===3){m.gelo=Math.round(54*cu);m.vx=m.vy=0;f.sopra(x,y,8,0,0,AR,.3,.3);for(let j=-4;j<=4;j++)for(let h=-6;h<=6;h++){const c=((m.y+j)|0)*this.W+((m.x+h)|0);if(!f.sol[c]&&h*h/36+j*j/16<=1)f.gelo[c]=Math.max(f.gelo[c],.7);}}
    else if(k===4){m.preso=Math.round(75*cu);for(let j=-5;j<=5;j++)for(let h=-7;h<=7;h++)if(h*h/49+j*j/25<=1){const c=((m.y+j)|0)*this.W+((m.x+h)|0);if(!f.sol[c])f.lama[c]=1;}}
    else{this.fere(m,5*cu*Q,TERRA);m.cego=110*cu;m.tonto=Math.max(m.tonto,10);f.sopra(x,y,10,0,0,TERRA,.8,.2);f.gira(x,y,16,4);}}
  fere(m,d,el,leve){if(this.duelo)d*=this.duelo;if(m.hp<=0||m.salvo||m.oculto_||this.quieto||m.bolha>0||m.salto)return;if(m.casca>0){d*=leve?.5:.25;if(!leve&&d>.5*(this.duelo||1)){m.casca--;this.ev('casca',{i:this.m.indexOf(m),x:m.x,y:m.y});if(m.casca<=0)this.soltaCasca(m);}}d*=m.t.res*(m.esq>0&&m.eel===TERRA?.35:1);if(d<=0)return;if(m.vela>0&&m.hp-d<=0){m.vela=0;m.hp=Math.max(1,m.max*.35);this.ev('folego',{i:this.m.indexOf(m),x:m.x,y:m.y});if(m.velax){m.velax=0;this.avisa({tipo:'onda',x:m.x,y:m.y,r:8,v:3,max:66,t:1,d:26,k:9,el:FOGO,de:m});}return;}if(m.don&&m.don.folego&&!m.usouf&&m.hp-d<=0){m.usouf=1;m.hp=Math.max(1,m.max*.25);this.ev('folego',{i:this.m.indexOf(m),x:m.x,y:m.y});return;}m.hp-=d;if(m.cp&&m.cp.casca&&m.hp>0&&m.hp<m.max*.35&&m.casca<=0&&!(m.cdcouro>0)){m.cdcouro=780;m.cmk=0;m.casca=m.cp.casca;m.cascat=330;m.cesp=m.cfim=0;m.cel=-1;this.ev('couro',{i:this.m.indexOf(m),x:m.x,y:m.y});}if(!leve)m.golpe=6;const i=this.m.indexOf(m);this.ev('dano',{i,d,el,x:m.x,y:m.y,leve:leve?1:0});if(m.hp<=0){m.hp=0;m.gelo=0;this.ev('cai',{i,x:m.x,y:m.y});}}
  soltaCasca(m){m.casca=0;if(!m.cfim)return;m.cfim=0;for(let k=0;k<8;k++)this.proj.push({x:m.x+DX[k*8]*8,y:m.y+DY[k*8]*7,vx:DX[k*8]*3,vy:DY[k*8]*3,el:TERRA,b:-1,de:m,vida:22,l0:22,t:.8,dano:.6,ja:[],nv:2});this.ev('tremor',{x:m.x,y:m.y,i:this.m.indexOf(m)});}
  // do que é feito: o mesmo elemento alimenta, o oposto fere mais. mago só resiste ao que está usando
  afim(m,el){if(el<0||el>3)return 1;const a=m.tipo==='mago'?(m.aura>=0?m.aura:m.el):m.afe;if(a<0)return 1;if(a===el)return m.tipo==='mago'?(m.aura>=0?-.25:.35):-.6;return OPOSTO[a]===el?(m.tipo==='mago'?(this.her(m)?1.2:1.35):1.75):1;}
  bebe(m,d,el,mudo){if(m.hp<=0)return;m.hp=Math.min(m.max,m.hp+d);if(mudo)return;if((m.bb=(m.bb||0)+d)>=3||m.hp>=m.max&&this.t%20===0){this.ev('bebe',{i:this.m.indexOf(m),el,d:m.bb,x:m.x,y:m.y});m.bb=0;}}
  // três disparos no mesmo alvo fecham o selo do elemento
  sela(m,el,de){if(m.hp<=0||el>3||this.afim(m,el)<0)return;m.selt=130;const lim=de.don.selo2?2:3;if(++m.sel[el]<lim){this.ev('marca',{i:this.m.indexOf(m),el,n:m.sel[el],x:m.x,y:m.y});return;}m.sel=[0,0,0,0];const cu=this.her(m)?.55:m.chefe?.6:1,i=this.m.indexOf(m);this.ev('selo',{i,el,x:m.x,y:m.y});m.escudo_=0;if(TIPOS[m.tipo].escudo)m.tonto=Math.max(m.tonto,34);
    if(el===FOGO){this.f.sopra(m.x,m.y,10,0,0,FOGO,1.4,.2);this.f.empurra(m.x,m.y,18,4);for(const q of this.m)if(q.time===m.time&&this.vivo(q)&&(q.x-m.x)*(q.x-m.x)+(q.y-m.y)*(q.y-m.y)<380&&(q===m||this.ve(m,q))){this.acerta(q,(q===m?18:10)*cu,FOGO,{de,marca:0,selo:1});q.queima=60;}}
    else if(el===AGUA){m.molhado=1;m.lento=Math.round(110*cu);this.acerta(m,10*cu,AGUA,{de,marca:0,selo:1,kx:(m.x-de.x)*.05,ky:(m.y-de.y)*.05});this.f.sopra(m.x,m.y,11,0,0,AGUA,1.2,.2);}
    else if(el===AR){const X=m.x-de.x,Y=m.y-de.y,l=Math.sqrt(X*X+Y*Y)+.1;this.acerta(m,9*cu,AR,{de,marca:0,selo:1,kx:X/l*9*cu,ky:Y/l*9*cu});m.tonto=Math.max(m.tonto,m.chefe?0:14);this.f.empurra(m.x,m.y,22,6);}
    else{m.preso=Math.max(m.preso,Math.round(70*cu));this.acerta(m,14*cu,TERRA,{de,marca:0,selo:1});for(let k=0;k<6;k++)this.pedra(m.x+Math.round(DX[k*11&63]*11),m.y+Math.round(DY[k*11&63]*9),de);}}
  // água conduz: quem está encharcado, pisa em poça ou é feito de água leva metade a mais de qualquer raio
  conduz(m){return m.molhado>.2||(m.tipo==='mago'?m.aura===AGUA:m.afe===AGUA)||this.f.umi[(m.y|0)*this.W+(m.x|0)]>.35;}
  choca(m){if(!this.conduz(m))return 1;if(!(m.chq>this.t)){m.chq=this.t+70;this.ev('conduz',{i:this.m.indexOf(m),x:m.x,y:m.y});}return 1.5;}
  // golpe direto: rajada, jato, pedra ou corpo
  so(m){return !this.her(m)&&m.tipo!=='mago'&&!TIPOS[m.tipo].enorme&&!(m.mexido>0);} // criatura em que ninguém mexeu: o cenário não a machuca, para ela não morrer sozinha
  acerta(m,d,el,o={}){const i=this.m.indexOf(m),T=TIPOS[m.tipo],de=o.de;if(o.raio)d*=this.choca(m);if(de&&de.time!==m.time)m.mexido=90;if(m.almas&&m.almas.tome&&d>4&&!o.jato&&m.esq<=0&&!(m.cdto>0)&&!this.quieto&&m.hp>0){m.cdto=270;this.ev('tomou',{i,x:m.x,y:m.y});return 2;}if(m.guardado||m.cansa>0){const ab=m.cansa>0||m.tonto>0||m.gelo>0||this.par>0;d*=ab?1.45:.5;if(!ab&&!(o.jato&&this.t%9))this.ev('firme',{i,x:m.x,y:m.y});}if(m.fechado){d*=.10;o={...o,marca:0};if(!(o.jato&&this.t%10))this.ev('resiste',{i,x:m.x,y:m.y});}if(m.esc&&!o.selo&&m.hp>0&&!this.quieto){const q=this.segura(m,el,o);if(!q)return 2;d*=q;}if(de)d*=(de.forca||1)*de.t.dano;if(de&&m.casca>0&&m.cesp&&!o.jato&&o.corpo){this.fere(de,9*this.pot(m),TERRA);if(m.cel===FOGO){de.queima=70;}if(m.cel===AGUA&&de.reac<=0)this.reage(de,3,m);}if(m.tita>0&&m.casca>0&&!o.jato&&!o.selo){this.avisa({tipo:'onda',x:m.x,y:m.y,r:6,v:3,max:34,t:1,d:14,k:6,el:FOGO,de:m});}
    if(m.esq>0&&m.eel!==TERRA&&!o.jato){this.escapa(m,de);return false;}
    if((T.escudo||m.guarda>0)&&!(m.quebrada>0)&&m.gelo<=0&&m.tonto<=0&&m.preso<=0&&el!==TERRA&&de&&m.bote<=0){const X=de.x-m.x,Y=de.y-m.y,l=Math.sqrt(X*X+Y*Y)+.1;if((X*DX[m.mira]+Y*DY[m.mira])/l>.35){if(!o.selo)d*=.2;if(!(o.jato&&this.t%9))this.ev('bloqueia',{i,x:m.x,y:m.y});}}
    if(el>=0&&el<4){const a=this.afim(m,el);if(a<0){this.bebe(m,-a*d,el);return true;}if(a>1.3&&!o.jato&&!o.selo)this.ev('fraco',{i,x:m.x,y:m.y});d*=(m.afe>=0?1:T.fr[el])*a;}if(m.gelo>0&&d>=3){m.gelo=0;d+=16*(de?this.pot(de):1);this.ev('estilhaca',{i,x:m.x,y:m.y});}
    const p=(m.tipo==='mago'?CORPO[m.el].p:T.p)*(m.preso>0?.15:1)*(m.chefe?.35:1)*(de?de.t.empurra:1);m.kx+=(o.kx||0)*p;m.ky+=(o.ky||0)*p;
    if(d>0)this.fere(m,d,el,o.jato&&d<4?1:0);if(m.cp&&m.cp.calo&&d>0&&de&&de!==m&&!o.jato&&!o.voa&&this.vivo(de)&&(de.x-m.x)*(de.x-m.x)+(de.y-m.y)*(de.y-m.y)<900){this.fere(de,Math.max(3*this.pot(m),d*(.1+.1*m.cp.calo)),-1);this.ev('espinho',{i,x:de.x,y:de.y});}if(el>=0&&el<4)this.marcar(m,el,o.marca??.5,de);if(el===TERRA&&!o.jato&&!m.chefe)m.tonto=Math.max(m.tonto,this.her(m)?8:18);return true;}
  // em que nível está o feitiço s de quem conjura, e como ele é nesse nível
  nv(m,s){const v=m.mag==null?(this.gesto?1:2):typeof m.mag==='number'?m.mag:m.mag[s]||1;return v<1?1:v>5?5:v|0;}
  // cada ponto dentro da mesma forma dá um pouco mais de força, cura ou duração
  lv(m,s){const n=this.nv(m,s),V=N_.magia(s,n),q=m.mp&&m.mp[s];if(!q)return V;const c=m.mpc||(m.mpc={}),h=s+'_'+n+'_'+q;if(c[h])return c[h];const k=1+.08*q,r={...V,k};if(V.d)r.d=V.d*k;if(V.dj)r.dj=V.dj*k;if(s===9)r.v=V.v*k;if(s>11&&s<15)r.t=Math.round(V.t*k);return c[h]=r;}
  // em que forma está a mistura de quem conjura: 1, 2 ou 3
  forma(m,k){const v=m.mf&&m.mf[k];return v>2?3:v>1?2:1;}
  // desenhar custa mana e acende cargas na mão. um elemento desenhado por cima de outro funde os dois
  // as duas artes dos livros escondidos. 16 para o tempo dos outros, 17 chama um reflexo (quem o põe na sala é a jornada)
  arte_(m,s,i){const k=s===16?'cdamp':'cdref';if(m[k]>0){this.ev('falha',{i,s,x:m.x,y:m.y});return;}const cu=40*m.t.custo;if(m.fol<cu)this.fonte_(m,i);if(m.fol<cu){this.ev('semmana',{i,s,x:m.x,y:m.y});return;}m.fol-=cu;m.mao=null;m.eco=null;m.junta=0;m.conj=12;m.girou=16;m.raj=Math.max(m.raj,12);m[k]=s===16?1200:1350;if(s===16){this.parou=100;this.ev('parou',{i,x:m.x,y:m.y});}else this.ev('reflexo',{i,x:m.x,y:m.y});}
  // o segundo desenho tem de vir logo depois do primeiro (JUNTA quadros); passado o tempo, ele só troca o que estava na mão
  acende(m,s,i){if(s>15){if(this.her(m))this.arte_(m,s,i);return;}const el=s&3,tipo=s>11?4:s>>2;if(!m.els.includes(el))return;const h=!this.her(m)||m.junta>0?m.mao||m.eco:null,V=this.lv(m,s),fus=h&&h.s2==null&&h.s!==s&&!m.semfus,cu=(fus?16:CUSTO[Math.min(3,tipo)])*m.t.custo*(m.barato>0?.45:1);if(m.fol<cu)this.fonte_(m,i);if(m.fol<cu){this.ev('semmana',{i,s,x:m.x,y:m.y});return;}
    if(fus){m.fol-=cu;m.eco=null;m.junta=0;const L=Math.min(this.nv(m,h.s),this.nv(m,s)),c=this.her(m)?N_.FUSOES[N_.chaveFusao(h.s,s)].c||1:1,kx=this.nv(m,h.s)+this.nv(m,s)-2,K=N_.chaveFusao(h.s,s),fn=this.her(m)?this.forma(m,K):1,k=this.her(m)?C_.CRESCEF[kx]*N_.peso(K,fn):1+.11*kx,base=h.tipo===0&&tipo===0;m.mao={s:h.s,s2:s,el:h.el,tipo:base?0:3,b:el,c,cm:c,j:0,t:700,fk:k,fn};m.conj=10;this.ev('acende',{i,s,el:h.el,b:el,x:m.x,y:m.y,nv:L,fus:K,fn});
      // mistura de defesa ou cura, que não precisa de mira, também sai na hora
      if(N_.FUSOES[N_.chaveFusao(h.s,s)].si)this.lanca_(m,i);return;}
    if((tipo===2&&(el===AGUA||el===TERRA)||tipo===4&&el!==TERRA)&&!m.guarda_){if(s===9&&m.cdc>0){this.ev('falha',{i,s,x:m.x,y:m.y});m.eco={s,el,tipo,b:-1};m.junta=JUNTA;return;}m.fol-=cu;m.mao=null;m.conj=12;m.raj=Math.max(m.raj,10);this.ev('acende',{i,s,el,b:-1,x:m.x,y:m.y,nv:this.nv(m,s)});this.ev('gasta',{i,el});this.emsi(m,i,el,s);m.eco={s,el,tipo,b:-1};m.junta=JUNTA;return;}
    m.fol-=cu;const c=V.c+(m.don.quarta?1:0);m.mao={s,el,tipo,b:-1,c,cm:c,j:0,t:700};m.eco=null;m.junta=JUNTA;m.conj=10;this.ev('acende',{i,s,el,b:-1,x:m.x,y:m.y,nv:this.nv(m,s)});}
  // fonte viva: acabou a mana, parte dela volta. depois precisa de um tempo para encher de novo
  fonte_(m,i){const n=m.cp&&m.cp.pulmao;if(!n||m.cdfonte>0)return;m.cdfonte=960-60*n;m.fol=Math.min(m.mfol,m.fol+m.mfol*(.2+.1*n));this.ev('fonte',{i,x:m.x,y:m.y});}
  // solta a mistura que está na mão
  lanca_(m,i){const h=m.mao;m.mao=null;this.ev('gasta',{i,el:m.el});m.quis=0;m.raj=Math.max(m.raj,14);m.conj=12;m.girou=14;this.funde(m,i,DX[m.mira],DY[m.mira],h);}
  // cura e casca agem em quem conjura
  emsi(m,i,el,s=8+el){const V=this.lv(m,s);if(s>11){this.escuda(m,el,{t:V.t*(this.her(m)?1:.7),n:V.n,nv:this.nv(m,s),rev:V.rev??-1,ref:V.ref,cg:V.cg,nova:V.nova,vel:V.vel,raio:V.raio,azul:V.azul});return;}if(el===AGUA){if(m.cdc>0){this.ev('falha',{i,s,x:m.x,y:m.y});return;}m.cdc=this.her(m)?300:360;if(V.limpa){m.queima=m.preso=m.lento=m.cego=0;m.poeira=0;}m.queima=0;m.hp=Math.min(m.max,m.hp+m.max*(this.her(m)?V.v:V.v*.25));if(V.poca)this.zonas.push({x:m.x,y:m.y,r:15,el:AGUA,t:210,cura:this.her(m)?.11:.03,de:m});if(V.bolha){m.casca=1;m.cascat=300;m.cfim=0;m.cesp=0;}for(let k=0;k<8;k++)this.f.sopra(m.x+DX[k*8]*7,m.y+DY[k*8]*6,3,-DY[k*8]*1.6,DX[k*8]*1.4,AGUA,.4,.5);this.ev('cura',{i,x:m.x,y:m.y,nv:this.nv(m,s)});}
    else{m.casca=V.h;m.cmk=0;m.cascat=420*(V.k||1)|0;m.cesp=V.esp||0;m.cfim=V.fim||0;m.cel=-1;this.f.sopra(m.x,m.y,8,0,0,TERRA,.6,.1);this.ev('veste',{i,x:m.x,y:m.y,nv:this.nv(m,s)});}}
  // ---------- escudos: cada um segura o seu elemento e mais uma coisa. fogo queima quem encosta, água apaga fogo, vento desvia o que voa
  escuda(m,el,o={}){const e={el,b:-1,t:260,n:3,nv:2,rev:-1,k:1,...o};e.t=Math.round(e.t);e.t0=e.t;e.n0=e.n;m.esc=e;this.ev('escudo',{i:this.m.indexOf(m),el,b:e.b,x:m.x,y:m.y,nv:e.nv});}
  // devolve quanto do golpe passa: 0 segurou inteiro
  segura(m,el,o){const e=m.esc,t=k=>e.el===k||e.b===k,de=o.de;let q=e.tot||t(TERRA)?0:el===FOGO?(t(FOGO)||t(AGUA)?0:1):el===AGUA?(t(AGUA)?0:1):el===AR?(t(AR)?0:1):1;if(o.voa&&t(AR))q=0;if(q&&(el<0||el===TERRA||el===4))q=.6;const i=this.m.indexOf(m);
    if(o.corpo&&de&&this.vivo(de)){const X=de.x-m.x,Y=de.y-m.y,l=Math.sqrt(X*X+Y*Y)+.1;if(t(FOGO)){de.queima=Math.max(de.queima,70);this.fere(de,6*e.k*this.pot(m),FOGO,1);}if(t(AGUA)){de.molhado=1;de.lento=Math.max(de.lento,60);}if(t(AR)){de.kx+=X/l*7;de.ky+=Y/l*7;}if(e.gela&&de.reac<=0)this.reage(de,3,m);if(e.gruda)de.preso=Math.max(de.preso,de.chefe?20:70);}
    if(q)return q;e.n-=o.jato?.14:1;if(!(o.jato&&this.t%8))this.ev('segura',{i,el:e.el,x:m.x,y:m.y,de:de?this.m.indexOf(de):-1});if(e.ativo){e.n=99;m.fol-=o.jato?.8:6;}else m.fol=Math.min(m.mfol,m.fol+(o.jato?1:7));if(e.cg)m.hp=Math.min(m.max,m.hp+m.max*e.cg*(this.her(m)?1:.3)*(o.jato?.15:1));
    if(de&&!o.jato&&(e.cdr||0)<=this.t&&this.vivo(de)){e.cdr=this.t+12;const a0=angulo(de.x-m.x,de.y-m.y),rn=e.rn||1;for(let q=0;q<rn;q++){const a=(a0+Math.round((q-(rn-1)/2)*6)+128)&63;if(e.ref&&o.voa)this.proj.push({x:m.x+DX[a]*9,y:m.y+DY[a]*8,vx:DX[a]*4.4,vy:DY[a]*4.4,el:el<0?4:el,b:-1,de:m,vida:46,l0:46,t:1,dano:.9*e.k,ja:[],nv:2,k:0});
      else if(e.rev>=0&&e.rev<4)this.proj.push({x:m.x+DX[a]*9,y:m.y+DY[a]*8,vx:DX[a]*RAJ[e.rev].v,vy:DY[a]*RAJ[e.rev].v,el:e.rev,b:-1,de:m,vida:40,l0:40,t:.9,dano:.7*e.k,segue:1,ja:[],nv:e.rnv||3,volta:e.rvolta|0,fura:e.rvolta?3:0,k:0,azul:e.azul|0});
      else if(e.rev==='pedra')this.quedas.push({x:Math.max(8,Math.min(this.W-9,de.x+(q?DX[q*21&63]*15:0))),y:Math.max(14,Math.min(this.H-9,de.y+(q?DY[q*21&63]*13:0))),t:18+q*5,t0:18,de:m,r:.7,d:.55*e.k,azul:e.azul|0});else if(e.rev==='geiser'){const v=q?this.m.filter(z=>z!==de&&z.time!==m.time&&this.vivo(z)&&!z.calmo&&(z.x-de.x)*(z.x-de.x)+(z.y-de.y)*(z.y-de.y)<2500)[q-1]:de;if(!v)break;this.ev('geiser',{x:v.x,y:v.y,r:.8});this.acerta(v,9*e.k,AGUA,{de:m,marca:0});if(v.reac<=0)this.reage(v,0,m);}else if(e.rev==='punho')this.punho(m,de.x+(q?DX[a]*9:0),de.y+(q?DY[a]*8:0),{r:.8,d:12*e.k,t:7+q*9,...(e.rmag?{magma:1,lan:1,r:1.1}:{})});}}
    if(e.n<=0)this.rompe(m);return 0;}
  rompe(m){const e=m.esc;if(!e)return;m.esc=null;this.ev('rompe',{i:this.m.indexOf(m),el:e.el,x:m.x,y:m.y});if(e.nova&&this.vivo(m)){this.avisa({tipo:'onda',x:m.x,y:m.y,r:8,v:2.8,max:58,t:1,d:16*e.k,k:7,el:e.el,de:m});this.f.sopra(m.x,m.y,12,0,0,e.el,1.2,.2);}}
  escudos(){for(const m of this.m){if(m.bracos>0&&this.vivo(m)&&--m.bracos%26===0){const q=this.m.filter(o=>o.time!==m.time&&this.vivo(o)&&!o.calmo&&(o.x-m.x)*(o.x-m.x)+(o.y-m.y)*(o.y-m.y)<900)[0];if(q)this.punho(m,q.x,q.y,{r:.7,d:11*(m.brk||1)});}if(m.rastro>0&&this.vivo(m)){m.rastro--;if(this.t%5===0)this.zonas.push({x:m.x-m.vx*4,y:m.y-m.vy*4,r:7,el:FOGO,t:70,d:3,de:m});}
      const e=m.esc;if(!e)continue;if(!this.vivo(m)){m.esc=null;continue;}e.a=(e.a||0)+.1;if(e.ativo?(m.fol-=.24*m.t.custo)<=0:--e.t<=0){m.fol=Math.max(0,m.fol);this.rompe(m);continue;}if(e.cura)m.hp=Math.min(m.max,m.hp+e.cura);if(e.vel)m.veloz=Math.max(m.veloz||0,2);if(e.pulso&&(e.ativo?this.t:e.t)%e.pulso===0)this.avisa({tipo:'onda',x:m.x,y:m.y,r:8,v:2.4,max:e.pr||54,t:1,d:8*e.k,k:5,el:e.pe??e.el,de:m});if(e.raio&&(e.ativo?this.t:e.t)%30===0){const l=this.m.filter(o=>o.time!==m.time&&this.vivo(o)&&!o.calmo&&(o.x-m.x)*(o.x-m.x)+(o.y-m.y)*(o.y-m.y)<1700&&this.ve(m,o)).sort((a,b)=>q2(a.x-m.x)+q2(a.y-m.y)-q2(b.x-m.x)-q2(b.y-m.y)).slice(0,e.raio>1?e.raio:1);for(const q of l){this.ev('raio',{i:this.m.indexOf(m),p:[[m.x,m.y-6],[q.x,q.y]],x:q.x,y:q.y,nv:2,leve:1});this.acerta(q,7*e.k,AR,{de:m,marca:.2,raio:1});q.tonto=Math.max(q.tonto,q.chefe?0:8);}}}}
  // ---------- punho de pedra: sobe do chão debaixo do alvo, joga para cima e quebra guarda
  punho(m,x,y,o={}){const r=o.r||1;this.f.trinca(x,y,8*r,.6);this.ev('punho',{x,y,r,el:o.el??TERRA,magma:o.magma|0,ceu:o.ceu|0});this.agenda.push({t:o.t??7,f:()=>{this.toco(x,y,r>1.3?1:0,18,m);this.f.trinca(x,y,13*r,1);this.f.sopra(x,y,7*r,0,0,TERRA,.30,.1);if(o.el!=null&&o.el!==TERRA)this.f.sopra(x,y,9*r,0,0,o.el,.8,.2);this.f.empurra(x,y,14*r,3);if(o.magma)for(let j=-3;j<=3;j++)for(let h=-6;h<=6;h++){const c=((y+j)|0)*this.W+((x+h)|0);if(h*h/36+j*j/9<=1&&!this.f.sol[c]&&!(this.agua&&this.agua[c]))this.f.lava[c]=.95;}
      for(const q of this.m)if(q.time!==m.time&&this.vivo(q)&&!q.calmo){const X=q.x-x,Y=(q.y-y)*1.15,l=Math.sqrt(X*X+Y*Y)+.1;if(l>15*r+q.r*.5)continue;if(TIPOS[q.tipo].escudo||q.guarda){q.quebrada=90;q.tonto=Math.max(q.tonto,30);}if(q.esc){q.esc.n-=2;if(q.esc.n<=0)this.rompe(q);}this.acerta(q,o.d||20,TERRA,{de:m,kx:X/l*(o.lan?9:3),ky:Y/l*(o.lan?9:3)});if(o.el!=null&&o.el!==TERRA){this.acerta(q,(o.d||20)*.4,o.el,{de:m,marca:.8});}if(!q.chefe){q.tonto=Math.max(q.tonto,o.lan?36:22);q.salto_=14;}if(o.prende)q.preso=Math.max(q.preso,q.chefe?24:o.prende);if(o.puxa){q.kx-=X/l*4;q.ky-=Y/l*4;}}
      for(const k of this.coisas)if(k.vale>0&&!k.porta&&(k.x-x)*(k.x-x)+(k.y-y)*(k.y-y)<(k.r+13*r)*(k.r+13*r))this.mexe(k,TERRA,1,m);this.ev('tremor',{x,y,i:this.m.indexOf(m),r:r*.8});}});}
  soco(m,i,dx,dy){const V=this.lv(m,15),q=this.perto_(m,dx,dy,86,11),l=q?0:this.raio_(m.x,m.y,dx,dy,40)-3,x=q?q.x+q.vx*7:m.x+dx*l,y=q?q.y+q.vy*7:m.y+dy*l*.94;for(let k=0;k<V.n;k++)this.agenda.push({t:1+k*11,f:()=>{const a=k&&q&&this.vivo(q);this.punho(m,a?q.x:x+dx*k*16,a?q.y:y+dy*k*15,{r:V.r,d:21*V.d,lan:V.lan,magma:V.magma});}});this.ev('gira',{el:TERRA,i,x:m.x,y:m.y,nv:this.nv(m,15),soco:1});}
  // ---------- truques dos inimigos ----------
  pula(m,x,y){const l=Math.sqrt(x*x+y*y)+.01;m.kx+=x/l*4.6;m.ky+=y/l*4.6;m.cdp=46;this.ev('pulo',{i:this.m.indexOf(m),x:m.x,y:m.y});}
  // o xamã põe um escudo do elemento em quem está sem
  benze(m,i){const l=this.m.filter(q=>q!==m&&q.time===m.time&&this.vivo(q)&&!q.esc&&!q.chefe&&(q.x-m.x)*(q.x-m.x)+(q.y-m.y)*(q.y-m.y)<14000).slice(0,1);for(const q of l){this.escuda(q,q.afe>=0&&q.afe<3?q.afe:(this.rnd()*3)|0,{n:2,t:360,nv:2});this.ev('fio',{x:m.x,y:m.y,X:q.x,Y:q.y,el:q.esc.el});}if(!l.length)this.escuda(m,(this.rnd()*3)|0,{n:3,t:360,nv:2});}
  // some e aparece nas costas; a fumaça avisa onde
  surge(m,o){let X=o.x-DX[o.mira]*20,Y=o.y-DY[o.mira]*18;for(let k=0;k<64;k+=8){if(this.livre(X,Y,m)&&this.linha(X,Y,o.x,o.y))break;X=o.x+DX[k]*22;Y=o.y+DY[k]*20;}if(!this.livre(X,Y,m))return;this.ev('some',{x:m.x,y:m.y});m.oculto=26;m.calmo=1;this.ev('fumaca',{x:X,y:Y});this.agenda.push({t:24,f:()=>{m.calmo=0;if(!this.vivo(m))return;m.x=m.sx=X;m.y=m.sy=Y;m.vx=m.vy=0;this.ev('some',{x:X,y:Y});}});}
  // ferramentas das misturas
  funde(m,i,dx,dy,h){const F=N_.FUSOES[N_.chaveFusao(h.s,h.s2)];if(!F||!F.f)return;const q=this.perto_(m,dx,dy,100,10),l=q?0:this.raio_(m.x,m.y,dx,dy,46)-4,o=q?{x:q.x+q.vx*8,y:q.y+q.vy*8}:{x:m.x+dx*l,y:m.y+dy*l};const K=N_.chaveFusao(h.s,h.s2);this.ev('mistura',{i,k:K,a:h.el,b:h.b,x:m.x,y:m.y,fn:h.fn||1});if(h.fn>1)N_.evolui(this,m,i,dx,dy,h.fk||1,o,h.fn,K);else F.f(this,m,i,dx,dy,h.fk||1,o);}
  orbita(m,o){if(!o.junto)this.orb=this.orb.filter(q=>q.de!==m);this.orb.push({de:m,a:0,ja:{},t0:o.t,...o});}
  aura(m,o){this.auras=this.auras.filter(q=>q.de!==m);this.auras.push({de:m,t0:o.t,...o});}
  feixe(m,dx,dy,o){const l=this.raio_(m.x,m.y,dx,dy,o.l);this.feixes.push({x:m.x,y:m.y,dx,dy,l,w:o.w,el:o.el,t:o.t,t0:o.fio?6:o.t,fio:o.fio|0,azul:o.azul|0});if(!o.d)return;for(const q of this.m)if(q.time!==m.time&&this.vivo(q)&&!q.calmo){const X=q.x-m.x,Y=q.y-m.y,a=X*dx+Y*dy;if(a>0&&a<l+4&&Math.abs(X*dy-Y*dx)<o.w+q.r)this.acerta(q,o.d,o.el,{de:m,kx:dx*(o.fio?.5:2),ky:dy*(o.fio?.5:2),...(o.fio?{jato:1,marca:.2}:{})});}for(let a=8;a<l;a+=6)this.f.queima_(m.x+dx*a,m.y+dy*a,4,o.fio?.06:.3);for(const k of this.coisas)if(k.vale>0&&!k.porta&&Math.abs((k.x-m.x)*dy-(k.y-m.y)*dx)<o.w+k.r&&(k.x-m.x)*dx+(k.y-m.y)*dy>0&&(k.x-m.x)*dx+(k.y-m.y)*dy<l+8)this.mexe(k,o.el,o.fio?.2:1.5,m);}
  volteia(){for(const o of this.orb){o.t--;if(!this.vivo(o.de)){o.t=0;continue;}if(o.esc&&!(o.de.esc&&o.de.esc.mk===o.esc))o.t=0;o.a+=o.vel||.13;const p=q=>{const a=o.a+q*6.283/o.n;return[o.de.x+cosn(a)*o.r,o.de.y+sen(a)*o.r*.85];};for(const m of this.m)if(m.time!==o.de.time&&this.vivo(m)&&!m.calmo){const id=this.m.indexOf(m);if((o.ja[id]||0)>this.t)continue;for(let q=0;q<o.n;q++){const [x,y]=p(q);if((x-m.x)*(x-m.x)+(y-m.y)*(y-m.y)<70+m.r*4){o.ja[id]=this.t+14;const X=m.x-o.de.x,Y=m.y-o.de.y,l=Math.sqrt(X*X+Y*Y)+.1;this.acerta(m,o.d,o.brasa?FOGO:o.el,{de:o.de,kx:X/l*2.4,ky:Y/l*2.4,marca:.3});if(o.choque&&(o.fa=(o.fa|0)+1)&1)this.faisca(o.de,m);if(o.gela&&m.reac<=0)this.reage(m,3,o.de);break;}}}
      this.proj=this.proj.filter(w=>{if(w.de.time===o.de.time)return true;for(let q=0;q<o.n;q++){const [x,y]=p(q);if((x-w.x)*(x-w.x)+(y-w.y)*(y-w.y)<45){this.ev('bate',{el:w.el,x,y});return false;}}return true;});
      if(o.t<=0&&o.solta)for(let q=0;q<o.n;q++){const [x,y]=p(q),a=angulo(x-o.de.x,y-o.de.y);this.proj.push({x,y,vx:DX[a]*3.4,vy:DY[a]*3.4,el:o.solta>1?o.el:TERRA,b:-1,de:o.de,vida:28,l0:28,t:o.st||1.2,dano:.7*(o.sd||1),magma:o.brasa||o.magma?1:0,choque:o.choque&&o.solta?1:0,ja:[],nv:o.snv||3,k:0});}}this.orb=this.orb.filter(o=>o.t>0);
    for(const a of this.auras){a.t--;const d=a.de;if(!this.vivo(d)){a.t=0;continue;}if(a.cura)d.hp=Math.min(d.max,d.hp+a.cura);if(this.t%9===0)for(const m of this.m)if(m.time!==d.time&&this.vivo(m)&&!m.calmo&&(m.x-d.x)*(m.x-d.x)+(m.y-d.y)*(m.y-d.y)*1.3<a.r*a.r)this.acerta(m,a.d,a.el,{de:d,jato:1,marca:.15,kx:a.sol?(m.x-d.x)*.06:0,ky:a.sol?(m.y-d.y)*.06:0});if(a.el===FOGO&&this.t%4===0){const k=(this.rnd()*64)|0;this.f.queima_(d.x+DX[k]*a.r*.8,d.y+DY[k]*a.r*.6,3,.08);}}this.auras=this.auras.filter(a=>a.t>0);for(const f of this.feixes)f.t--;this.feixes=this.feixes.filter(f=>f.t>0);}
  perto_(m,dx,dy,al,ab){let c=null,b=1e9;for(const q of this.m)if(q.time!==m.time&&this.vivo(q)&&!q.calmo){const X=q.x-m.x,Y=q.y-m.y,a=X*dx+Y*dy,s=Math.abs(X*dy-Y*dx);if(a>0&&a<al&&s<ab+a*.2&&a<b){b=a;c=q;}}return c;}
  especial(m,i,dx,dy){const V=this.lv(m,8+m.el),n=this.nv(m,8+m.el);
    if(m.el===FOGO){const q=this.perto_(m,dx,dy,96,9),x=q?q.x+q.vx*12:m.x+dx*42,y=q?q.y+q.vy*12:m.y+dy*40;const l=this.m.filter(o=>o.time!==m.time&&this.vivo(o)&&!o.calmo&&(o.x-x)*(o.x-x)+(o.y-y)*(o.y-y)<3600);for(let k=0;k<V.n;k++){const o=k&&l.length?l[k%l.length]:null,X=(o?o.x+(o.vx||0)*14:x)+(k?(this.rnd()-.5)*(o?16:44):0),Y=(o?o.y+(o.vy||0)*14:y)+(k?(this.rnd()-.5)*(o?13:36):0);this.quedas.push({x:Math.max(8,Math.min(this.W-9,X)),y:Math.max(14,Math.min(this.H-9,Y)),t:22+k*6,t0:22,de:m,r:V.r,d:V.d,azul:V.azul|0,nv:n,fica:1});}this.ev('chama_meteoro',{i,x,y});return;}
    const cai=(d)=>{let c=null,b=1e9;for(const q of this.m)if(q.time!==m.time&&this.vivo(q)&&!q.calmo){const X=q.x-m.x,Y=q.y-m.y,a=X*dx+Y*dy,s=Math.abs(X*dy-Y*dx);if(a>0&&a<88&&s<8+a*.2&&a<b&&this.ve(m,q)){b=a;c=q;}}
      const p=[[m.x+dx*8,m.y+dy*7]],ja=[];if(!c){const l=this.raio_(m.x,m.y,dx,dy,78);p.push([m.x+dx*l,m.y+dy*l]);}
      while(c&&ja.length<V.s){const mol=this.conduz(c);ja.push(c);p.push([c.x,c.y]);const tn=c.chefe?6:26;this.acerta(c,(ja.length>1?18:30)*V.d*d,AR,{de:m,kx:dx*1.4,ky:dy*1.4,marca:0,raio:1});c.tonto=Math.max(c.tonto,tn);let n=null,g=mol?2900:1700;for(const q of this.m)if(q.time!==m.time&&this.vivo(q)&&!q.calmo&&!ja.includes(q)&&this.ve(c,q)){const e=(q.x-c.x)*(q.x-c.x)+(q.y-c.y)*(q.y-c.y);if(e<g){g=e;n=q;}}c=n;}
      const u=p[p.length-1];for(const k of this.coisas)if(k.vale>0&&!k.porta&&(k.x-u[0])*(k.x-u[0])+(k.y-u[1])*(k.y-u[1])<(k.r+14)*(k.r+14))this.mexe(k,AR,.7,m);this.ev('raio',{i,p,x:u[0],y:u[1],nv:n});};
    cai(1);if(V.dup)this.agenda.push({t:10,f:()=>{if(this.vivo(m))cai(.7);}});}
  caem(){for(const a of this.agenda)a.t--;const ja=this.agenda.filter(a=>a.t<=0);this.agenda=this.agenda.filter(a=>a.t>0);for(const a of ja)a.f();
    for(const a of this.avisos){if(a.de&&!this.vivo(a.de)){a.t=-1;continue;}if(this.par&&a.de&&a.de.time!==0)continue;a.t--;if(a.tipo==='onda'){if(a.t<=0){a.r+=a.v;if(a.r>a.max)a.fim=1;else for(const m of this.m)if(this.vivo(m)&&!m.calmo&&m.time!==a.de.time&&!(a.ja||(a.ja=[])).includes(m)){const X=m.x-a.x,Y=(m.y-a.y)*1.25,d=Math.sqrt(X*X+Y*Y);if(Math.abs(d-a.r)<4&&this.linha(a.x,a.y,m.x,m.y)){a.ja.push(m);if(m.esq>0||m.z>1){this.escapa(m,a.de);continue;}this.acerta(m,a.d,a.el,{de:a.de,kx:X/(d+.1)*4,ky:Y/(d+.1)*4,marca:a.el>=0?.6:0});}}if(a.el>=0&&this.t%2===0)for(let k=0;k<64;k+=5){const x=a.x+DX[k]*a.r,y=a.y+DY[k]*a.r*.8;if(x>2&&y>2&&x<this.W-2&&y<this.H-2&&this.linha(a.x,a.y,x,y))this.f.sopra(x,y,2.6,DX[k]*2,DY[k]*2,a.el,.35,.4);}}}else if(a.t===0)this.cobra(a);}this.avisos=this.avisos.filter(a=>a.tipo==='onda'?!a.fim&&a.t>-400&&!(a.de&&!this.vivo(a.de)):a.t>0);
    // poças e fogo que ficam no chão
    for(const z of this.zonas){z.t--;if(z.nuvem&&this.t%6===0)this.f.molha(z.x+(this.rnd()-.5)*z.r*1.4,z.y+(this.rnd()-.5)*z.r,5,.2);if(z.el===FOGO&&this.t%3===0){const k=(this.rnd()*64)|0,r=this.rnd()*z.r*.8;this.f.sopra(z.x+DX[k]*r,z.y+DY[k]*r*.8,3.2,0,-.1,FOGO,.30,.3);}if(z.cura)this.f.poca[(z.y|0)*this.W+(z.x|0)]=1;for(const m of this.m){if(!this.vivo(m)||m.calmo)continue;const X=m.x-z.x,Y=(m.y-z.y)*1.2;if(X*X+Y*Y>z.r*z.r)continue;if(z.cura&&m.time===z.de.time)m.hp=Math.min(m.max,m.hp+z.cura*(1+m.max*.002));else if(m.time!==z.de.time&&z.d&&this.t%9===0&&m.z<=1)this.acerta(m,z.d,z.el,{de:z.de,jato:1,marca:.12});}}this.zonas=this.zonas.filter(z=>z.t>0);
    for(const q of this.quedas)if(!(this.par&&q.de.time!==0)&&--q.t===0){const {x,y,de}=q,f=this.f,R=q.r||1,D=q.d||1;for(const o of this.m)if(o.time!==de.time&&this.vivo(o)&&!o.calmo){const X=o.x-x,Y=(o.y-y)*1.2,d=Math.sqrt(X*X+Y*Y)+.1;if(d<22*R){if(o.esq>0&&o.eel!==TERRA)continue;this.acerta(o,(d<11*R?40:26)*D,FOGO,{kx:X/d*4,ky:Y/d*4,de,marca:.6});}}for(let j=-5;j<=5;j++)for(let h=-7;h<=7;h++)if(h*h/49+j*j/25<=R*R){const c=((y+j)|0)*this.W+((x+h)|0);if(!f.sol[c]&&!(this.agua&&this.agua[c]))f.lava[c]=1;}f.acorda(x,y,12);f.sopra(x,y,13*R,0,0,FOGO,1.6,.2);f.empurra(x,y,24*R,5);f.trinca(x,y,9*R,.8);if(q.fica)this.zonas.push({x,y,r:13*R,el:FOGO,t:84,d:3.2*D,de});for(const k of this.coisas)if(k.vale>0&&!k.porta&&(k.x-x)*(k.x-x)+(k.y-y)*(k.y-y)<(k.r+15*R)*(k.r+15*R))k.tipo==='rachada'?this.mexe(k,k.quer,2,de):this.mexe(k,k.tipo==='pilar'?TERRA:FOGO,.9,de);this.ev('meteoro',{x,y,r:R,azul:q.azul});}this.quedas=this.quedas.filter(q=>q.t>0);}
  conjura(m,o,i,para){const G=this.gesto&&!m.livre,t=m.t;if(G){if(o.des&&!para)this.acende(m,o.des-1,i);if(m.mao&&--m.mao.t<=0)m.mao=null;const h=m.mao,FS=h&&h.tipo===3&&N_.FUSOES[N_.chaveFusao(h.s,h.s2)];if(!h||(h.tipo||h.b>=0)&&!(FS&&FS.seg))o.seg=0;if(!h){o.lan=0;m.quis=0;}else if(m.el!==h.el){if(m.esq>0){o.seg=0;if(o.lan)m.quis=9;o.lan=0;}else{m.el=h.el;m.t=m.T[h.el];}}}
    const dx=DX[m.mira],dy=DY[m.mira],px=m.x+dx*8,py=m.y+dy*7,V=this.lv(m,m.el),tc=m.t.custo;
    // mana volta devagar; quem está soltando jato quase não recupera
    if(m.cp&&m.fol<4)this.fonte_(m,i);if(m.esc&&m.esc.ativo){/* o escudo ativo está bebendo a mana: ela não volta */}else if(G)m.fol=Math.min(m.mfol,m.fol+(o.seg?.12:.46)*t.regen*(m.cp&&m.cp.calma&&m.parado>24?1.3+.3*m.cp.calma:1));else if(!o.seg&&m.raj<=8)m.fol=Math.min(m.mfol,m.fol+.95*t.regen);
    const seg=o.seg&&!para&&m.esq<=0&&(G?m.mao&&!m.mao.tipo:m.fol>1.2&&!m.seco);
    if(seg){m.conj=Math.min(12,m.conj+1);m.segt++;if(m.el===TERRA)this.muralha(m,i,dx,dy,V);else this.jato(m,i,dx,dy,V);if(!G){m.fol-=[1.05,.95,.85,1.0][m.el]*tc;if(m.fol<=1.2)m.seco=24;}else if(++m.mao.j>=V.jf*(m.don.longo?1.3:1)){m.mao.j=0;this.ev('gasta',{i,el:m.el});if(--m.mao.c<=0){m.mao=null;if(m.el===TERRA)this.solta(m,i,dx,dy);}}}
    else{if(m.segt>8&&m.el===TERRA&&!para)this.solta(m,i,dx,dy);if(G&&m.segt>5&&m.mao&&!m.mao.tipo&&m.mao.j>V.jf*.35){m.mao.j=0;this.ev('gasta',{i,el:m.el});if(--m.mao.c<=0)m.mao=null;}m.segt=0;m.jl=0;m.fios=null;m.conj=Math.max(0,m.conj-1);}
    // mistura de segurar: enquanto o dedo fica, ela continua saindo e acompanha a mira
    const FC=G&&m.mao&&m.mao.tipo===3?N_.FUSOES[N_.chaveFusao(m.mao.s,m.mao.s2)]:null;
    if(FC&&FC.seg&&o.seg&&!para&&m.esq<=0){m.canal=(m.canal||0)+1;m.conj=12;m.lanc=3;if(m.canal===1){this.ev('mistura',{i,k:N_.chaveFusao(m.mao.s,m.mao.s2),a:m.mao.el,b:m.mao.b,x:m.x,y:m.y,fn:m.mao.fn||1});this.ev('feixe',{i,x:m.x,y:m.y});}else if(m.canal%30===0)this.ev('feixe',{i,x:m.x,y:m.y});FC.seg(this,m,i,dx,dy,m.mao.fk||1,m.canal,m.mao.fn||1);if(++m.mao.j>=FC.qs){m.mao.j=0;this.ev('gasta',{i,el:m.el});if(--m.mao.c<=0){m.mao=null;m.canal=0;}}o.lan=0;m.quis=0;return;}
    if(m.canal>0){if(FC&&m.canal>5&&m.mao.j>FC.qs*.4){m.mao.j=0;this.ev('gasta',{i,el:m.el});if(--m.mao.c<=0)m.mao=null;}m.canal=0;}
    if(para)return;
    if(o.lan)m.quis=9;else if(m.quis>0)m.quis--; // toque dado um instante antes da hora não se perde
    if(G&&m.mao&&m.el!==m.mao.el)return;
    const gasta=()=>{this.ev('gasta',{i,el:m.el});m.mao.j=0;if(--m.mao.c<=0)m.mao=null;};
    if(G&&m.quis>0&&m.raj<=0&&m.mao&&m.mao.tipo){m.quis=0;const hh=m.mao,tp=hh.tipo;gasta();if(tp===3){m.raj=20;m.conj=12;m.lanc=10;m.girou=14;this.funde(m,i,dx,dy,hh);}else if(hh.si){m.raj=14;m.conj=12;this.emsi(m,i,hh.el,hh.s);}else if(tp===4){m.raj=22;m.conj=12;m.lanc=10;this.soco(m,i,dx,dy);}else if(tp===1)this.girar(m,i,dx,dy);else{m.raj=20;m.conj=12;m.lanc=10;this.especial(m,i,dx,dy);}return;}
    if(m.quis>0&&m.raj<=0&&(G?m.mao:m.fol>=14*tc)){m.quis=0;const r=RAJ[m.el],bb=G?m.mao.b:-1,fk=G&&m.mao.fk||1,fn=G&&m.mao.fn||1;if(bb>=0)this.ev('mistura',{i,k:N_.chaveFusao(m.mao.s,m.mao.s2),a:m.mao.el,b:bb,x:m.x,y:m.y,fn});if(G)gasta();else m.fol-=14*tc;m.raj=11;m.conj=10;m.lanc=8;const tapa=this.raio_(m.x,m.y,dx,dy,9)<8.5,nn=bb>=0?1:V.n,L=bb>=0?{}:V;
      for(let k=0;k<nn;k++){const a=m.mira&63,fz=nn===1?0:nn===2?(k?1:-1):k-1,P={tr:fz*(V.tr||0),x:tapa?m.x:m.x+DX[a]*8,y:tapa?m.y:m.y+DY[a]*7,vx:DX[a]*r.v*t.raj*(L.volta?1.05:1),vy:DY[a]*r.v*t.raj*(L.volta?1.05:1),el:m.el,b:bb,de:m,vida:r.l,l0:r.l,bola:1,t:bb>=0?1.25:V.t,dano:bb>=0?1.2:V.d,ric:(L.ric||0)+(m.don.ricochete?1:0),forte:m.forte>0?1:0,fura:L.fura||0,volta:L.volta||0,segue:L.segue||0,chao:L.chao||0,lasca:L.lasca||0,magma:L.magma||0,choque:L.choque||0,azul:L.azul||0,nv:this.nv(m,m.el),k,fk,fn,ja:[]};if(tapa){P.vx*=.4;P.vy*=.4;this.estoura(P);}else this.proj.push(P);}
      m.forte=0;this.ev('lanca',{el:m.el,b:bb,i,x:px,y:py,nv:this.nv(m,m.el)});}
    if(o.gir&&!G&&m.raj<=0&&m.fol>=30*tc){m.fol-=30*tc;this.girar(m,i,dx,dy);}}
  girar(m,i,dx,dy){const V=this.lv(m,4+m.el),nv=this.nv(m,4+m.el);m.raj=24;m.conj=12;m.girou=18;
      if(m.el===TERRA){for(let q=0;q<V.fila;q++){const l=24+q*24;if(q&&this.raio_(m.x,m.y,dx,dy,l)<l-2)break;const X=m.x+dx*l,Y=m.y+dy*l*.94;this.agenda.push({t:1+q*8,f:()=>{this.f.sopra(X,Y,9*V.r,0,0,TERRA,.8,.1);this.f.trinca(X,Y,12*V.r,1);if(V.magma)for(let j=-3;j<=3;j++)for(let h=-6;h<=6;h++){const c=((Y+j)|0)*this.W+((X+h)|0);if(h*h/36+j*j/9<=1&&!this.f.sol[c])this.f.lava[c]=.95;}for(const q of this.m)if(q.time!==m.time&&this.vivo(q)&&(q.x-X)*(q.x-X)+(q.y-Y)*(q.y-Y)<300*V.r*V.r&&(this.ve(m,q)||this.linha(X,Y,q.x,q.y))){this.acerta(q,31*V.d,TERRA,{de:m});q.tonto=Math.max(q.tonto,q.chefe?0:40);if(TIPOS[q.tipo].escudo)q.preso=50;}for(const k of this.coisas)if(k.vale>0&&!k.porta&&(k.x-X)*(k.x-X)+(k.y-Y)*(k.y-Y)<(k.r+13)*(k.r+13))this.mexe(k,TERRA,.6,m);for(let k=0;k<8;k+=q<V.fila-1?2:1)this.pedra(X+DX[k*8]*15*V.r,Y+DY[k*8]*12*V.r,m);this.ev('tremor',{x:X,y:Y,i,r:V.r});}});}}
      else for(let q=0;q<V.n;q++){const a=m.mira&63,ld=V.n>1?(q?8:-8):0,al=m.el===AGUA?this.perto_(m,dx,dy,54,14):null;this.vort.push({x:al?al.x:m.x+DX[a]*16-DY[a]*ld,y:al?al.y:m.y+DY[a]*16+DX[a]*ld,vx:DX[a]*[.95,.25,1.5][m.el],vy:DY[a]*[.95,.25,1.5][m.el],el:m.el,de:m,vida:[70,96,60][m.el]*V.v|0,s:q?-1:(m.mira&1)?1:-1,r:V.r,d:V.d,p:V.p||1,fim:V.fim||0,segue:V.segue||0,choque:V.choque||0,chao:V.chao||0,azul:V.azul||0,nv});}
      this.ev('gira',{el:m.el,i,x:m.x,y:m.y,nv});}
  // quanto dá para andar em linha reta até bater em algo sólido
  raio_(x,y,dx,dy,max){let l=0;const s=this.f.sol,W=this.W;while(l<max){const X=x+dx*l,Y=y+dy*l;if(X<1||Y<1||X>=W-1||Y>=this.H-1||s[(Y|0)*W+(X|0)])break;l+=1.4;}return Math.min(l,max);}
  // segurar: o jato cresce até o alcance; cada fio para na primeira coisa sólida, e coluna protege de verdade
  jato(m,i,dx0,dy0,V){const f=this.f,J=JATO[m.el],al=J.l*V.jl*(m.don.longo?1.35:1),jw=J.w*(.55+.45*V.jw),nj=V.jn||1,ab=nj===1?[0]:nj===2?[-2,2]:[-7,0,7],Q=[[.8,.55],[.13,.05],[.5,.34]][m.el];m.jl=Math.min(al+8,m.jl+5.5);m.fios=[];const feito=new Set();
    for(const o of ab){const g=(m.mira+o+64)&63,dx=DX[g],dy=DY[g],px=m.x+dx*8,py=m.y+dy*7,w=jw*.62,L=[-w,0,w].map(o=>this.raio_(m.x-dy*o*.5,m.y+dx*o*.5,dx,dy,m.jl)),l=L[1]-8;m.fios.push({dx,dy,l:L[1],bate:L[1]<m.jl-1});
      const b=(this.rnd()-.5)*(m.el===FOGO?.26:.05),vx=dx-dy*b,vy=dy+dx*b,E=[5.2,6.2,7.0][m.el],k=(.6+.4*V.jw)*(nj>1?.85:1);if(l>0)f.sopra(px,py,[4.6,3.0,6.4][m.el]*k,vx*E,vy*E,m.el,Q[0],.95);for(let q=10+(this.t%3)*4;q<l-1;q+=11)f.sopra(px+vx*q,py+vy*q,[4.2,2.8,5.8][m.el]*k,vx*E*.9,vy*E*.9,m.el,Q[1],.6);
      if(m.el===AGUA)for(let q=6;q<l+8;q+=5){const c=((m.y+dy*q)|0)*this.W+((m.x+dx*q)|0);if(!f.sol[c])f.molha(m.x+dx*q,m.y+dy*q,3+jw*.4,.10);}
      if(L[1]<m.jl-1&&this.t%2===0){const X=m.x+dx*L[1],Y=m.y+dy*L[1];f.sopra(X-dx*2,Y-dy*2,m.el===AGUA?2.6:4.4,-dx*1.2,-dy*1.2,m.el,m.el===AGUA?.12:.5,.5);this.ev('bate',{el:m.el,x:X,y:Y,j:1});}
      if(m.el===AR&&this.agua)for(let k=-9;k<l;k+=4)this.congela(px+dx*k,py+dy*k,7);
      if(this.t%3)continue;for(const q of this.m){if(q.time===m.time||!this.vivo(q)||feito.has(q))continue;const X=q.x-m.x,Y=q.y-m.y,a=X*dx+Y*dy,s=X*-dy+Y*dx,r=jw+q.r*.6+a*.05;if(a<-4||Math.abs(s)>r)continue;const fio=s<-r*.34?0:s>r*.34?2:1;if(a>Math.max(L[fio],L[1])+q.r||!this.ve(m,q))continue;feito.add(q);const k=1.6-.95*Math.min(1,Math.max(0,a)/al),e=(V.emp||1);this.acerta(q,J.d*k*(V.dj||V.d)*(1+(nj-1)*.18),m.el,{kx:dx*J.k*e,ky:dy*J.k*e,de:m,jato:1,marca:J.m});}
      for(const k of this.coisas)if(k.vale>0&&!k.porta){const X=k.x-m.x,Y=k.y-m.y,a=X*dx+Y*dy,s=Math.abs(X*dy-Y*dx);if(a>-4&&a<L[1]+k.r+4&&s<jw+k.r)this.mexe(k,m.el,.075,m);}}}
  congelaChao(x,y,r){const f=this.f,W=this.W;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=(x+i)|0,Y=(y+j)|0;if(i*i+j*j>r*r||X<2||Y<2||X>=W-2||Y>=this.H-2)continue;const c=Y*W+X;if(!f.sol[c])f.gelo[c]=Math.max(f.gelo[c],.8);}}
  congela(x,y,r){const W=this.W;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(i*i+j*j>r*r)continue;const c=((y+j)|0)*W+((x+i)|0);if(this.agua[c])this.f.gelo[c]=Math.min(1,this.f.gelo[c]+.09);}}
  // terra segurada: a muralha acompanha a mira; ao soltar, as pedras voam
  muralha(m,i,dx,dy,V){if(m.segt%5!==1)return;const n=V.muro||4,l=[0,1,-1,2,-2,3,-3][(m.muro++)%n]*7;this.pedra(m.x+dx*18-dy*l,m.y-1+dy*16+dx*l,m,V.dur);if(m.segt%10===1)this.f.sopra(m.x+dx*16,m.y+dy*14,4,dx,dy,TERRA,.4,.4);}
  solta(m,i,dx,dy){let n=0;for(const b of this.blocos)if(b.de===m&&!b.oco&&!b.vx&&!b.vy&&(b.x-m.x)*(b.x-m.x)+(b.y-m.y)*(b.y-m.y)<1000&&(b.x-m.x)*dx+(b.y-m.y)*dy>4){b.vx=dx*3.7;b.vy=dy*3.7;b.hp=Math.max(b.hp,.8);b.voo=0;n++;}if(n){m.lanc=8;this.marca();this.ev('solta_pedra',{i,x:m.x,y:m.y,n});}}
  pedra(x,y,m,dur=1){x=Math.max(8,Math.min(this.W-9,x));y=Math.max(8,Math.min(this.H-7,y));if(this.f.sol[(y|0)*this.W+(x|0)]||this.agua&&this.agua[(y|0)*this.W+(x|0)])return;for(const b of this.blocos)if((b.x-x)*(b.x-x)+(b.y-y)*(b.y-y)<30)return;for(const q of this.m)if(this.vivo(q)&&(q.x-x)*(q.x-x)+(q.y-y)*(q.y-y)<80)return;this.blocos.push({x,y,hp:m.t.bloco*dur,t:0,quente:0,v:(this.rnd()*4)|0,de:m,vx:0,vy:0});if(this.blocos.length>26)this.blocos.shift();this.marca();}
  marca(){const s=this.f.sol,W=this.W,D=this.duro=this.duro||new Uint8Array(s.length);D.set(this.parede);s.set(this.parede);for(const b of this.blocos)if(!b.vx&&!b.vy)for(let j=-3;j<=3;j++)for(let i=-4;i<=4;i++)if(i*i/17+j*j/10<1)s[((b.y|0)+j)*W+(b.x|0)+i]=1;for(const k of this.coisas)if(k.solida&&(k.vale>0||k.fica))for(let j=-k.h;j<=k.h;j++)for(let i=-k.w;i<=k.w;i++){const c=((k.y|0)+j)*W+(k.x|0)+i;s[c]=D[c]=1;}}
  toco(x,y,l,t,m){for(let k=-l;k<=l;k++){const X=x+k*6;if(X>8&&y>8&&X<this.W-9&&y<this.H-7&&!this.f.sol[(y|0)*this.W+(X|0)])this.blocos.push({x:X,y,hp:9,t:0,quente:0,v:0,de:m,vx:0,vy:0,oco:t});}this.marca();}
  pedras(){const f=this.f,fo=f.q[0],W=this.W;let caiu=false;for(const b of this.blocos){b.t++;
      if(b.oco){if(--b.oco<=0||b.hp<=0){b.hp=0;caiu=true;}continue;}
      if(b.vx||b.vy){b.voo++;for(let s=0;s<2&&b.hp>0;s++){b.x+=b.vx*.5;b.y+=b.vy*.5;if(f.sol[(b.y|0)*W+(b.x|0)]||b.voo>26){b.hp=0;break;}for(const q of this.m)if(q.time!==b.de.time&&this.vivo(q)&&(q.x-b.x)*(q.x-b.x)+(q.y-3-b.y)*(q.y-3-b.y)<72){if(this.acerta(q,10,TERRA,{kx:b.vx*.5,ky:b.vy*.5,de:b.de,marca:.3}))b.hp=0;break;}}if(b.hp<=0){for(const k of this.coisas)if(k.vale>0&&(k.x-b.x)*(k.x-b.x)+(k.y-b.y)*(k.y-b.y)<(k.r+9)*(k.r+9))this.mexe(k,TERRA,.3);this.ev('estoura',{el:3,x:b.x,y:b.y,leve:1});f.sopra(b.x,b.y,5,0,0,TERRA,.6,.2);caiu=true;}continue;}
      const c=(b.y|0)*W+(b.x|0);let q=0;for(const [i,j] of [[-5,0],[5,0],[0,-5],[0,5],[4,4],[-4,4],[4,-4],[-4,-4]])q+=fo[c+j*W+i]||0;b.hp-=.0050+(q>.8?.010*q:0);b.quente=Math.min(1,b.quente*.96+q*.02);if(b.hp<=0){caiu=true;f.sopra(b.x,b.y,5,0,0,TERRA,.7,.1);if(b.quente>.12){for(let j=-4;j<=4;j++)for(let i=-5;i<=5;i++){const d=i*i/25+j*j/16;if(d<.5+this.rnd()*.9)f.lava[c+j*W+i]=1.1-d*.5;}f.acorda(b.x,b.y,6);}this.ev('desaba',{x:b.x,y:b.y,q:b.quente});}}
    if(caiu){this.blocos=this.blocos.filter(b=>b.hp>0);this.marca();}}
  // acerto direto de um disparo que ainda continua: atravessa, volta, solta faísca
  toca_(p,o){const r=RAJ[p.el],l=Math.sqrt(p.vx*p.vx+p.vy*p.vy)+.01,X=p.vx/l,Y=p.vy/l;p.ja.push(o);if(this.acerta(o,r.d*(p.dano||1)*(p.forte?2:1),p.el,{kx:X*r.k,ky:Y*r.k,de:p.de,voa:1})===2)return;{const q=p.de,n=q.cp&&q.cp.punho;if(n&&p.bola&&!p.forte&&(q.certos=(q.certos||0)+1)>=9-n){q.certos=0;q.forte=260;this.ev('certeiro',{i:this.m.indexOf(q),x:q.x,y:q.y});}}if(p.bola&&!(p.k>0&&p.nv>2&&o.selt>126))this.sela(o,p.el,p.de);if(p.choque)this.faisca(p.de,o);if(o.arma>0&&!o.chefe&&(TIPOS[o.tipo].tiro||TIPOS[o.tipo].chama)){o.arma=0;o.rec=30;this.ev('corta',{i:this.m.indexOf(o),x:o.x,y:o.y});}}
  // faísca curta: pula do alvo para o mais perto
  faisca(de,o){let n=null,g=1500;for(const q of this.m)if(q!==o&&q.time===o.time&&this.vivo(q)&&!q.calmo){const d=(q.x-o.x)*(q.x-o.x)+(q.y-o.y)*(q.y-o.y);if(d<g&&this.ve(o,q)){g=d;n=q;}}const Q=this.pot(de);this.fere(o,3*Q*this.choca(o),-1,1);if(n){this.fere(n,6*Q*this.choca(n),-1);this.ev('raio',{i:this.m.indexOf(de),p:[[o.x,o.y],[n.x,n.y]],x:n.x,y:n.y,nv:1,leve:1});}}
  voa(p){const f=this.f,W=this.W;p.vida--;p.ja=p.ja||[];for(const z of this.zonas)if(z.cupula&&z.de.time!==p.de.time&&(p.x-z.x)*(p.x-z.x)+(p.y-z.y)*(p.y-z.y)*1.4<z.r*z.r){p.vida=0;this.ev('bate',{el:p.el,x:p.x,y:p.y});return;}
    for(const o of this.m)if((o.espelho>0||o.bolha>0)&&o.time!==p.de.time&&this.vivo(o)&&(o.x-p.x)*(o.x-p.x)+(o.y-p.y)*(o.y-p.y)<150){if(o.espelho>0){const d=p.de;p.vx*=-1.1;p.vy*=-1.1;p.de=o;p.ja=[];p.vida+=16;p.segue=0;p.ret=0;p.volta=0;this.ev('escapou',{i:this.m.indexOf(o),x:o.x,y:o.y});void d;}else{p.vida=0;this.ev('bate',{el:p.el,x:p.x,y:p.y});}return;}
    if(p.segue&&p.vida<p.l0-5){let b=null,g=4200;for(const o of this.m)if(o.time!==p.de.time&&this.vivo(o)&&!o.calmo&&!p.ja.includes(o)){const X=o.x-p.x,Y=o.y-p.y,d=X*X+Y*Y;if(d<g&&X*p.vx+Y*p.vy>-20&&this.linha(p.x,p.y,o.x,o.y)){g=d;b=o;}}if(b){const v=Math.sqrt(p.vx*p.vx+p.vy*p.vy),X=b.x-p.x,Y=b.y-p.y,l=Math.sqrt(X*X+Y*Y)+.1;p.vx+=X/l*.55;p.vy+=Y/l*.55;const w=Math.sqrt(p.vx*p.vx+p.vy*p.vy)+.01;p.vx*=v/w;p.vy*=v/w;}}
    if(p.volta&&!p.ret&&p.vida<p.l0*.52){p.ret=1;p.ja=[];p.vida=60;}
    if(p.ret){const X=p.de.x-p.x,Y=p.de.y-p.y,l=Math.sqrt(X*X+Y*Y)+.1;if(l<9||!this.vivo(p.de)){p.vida=0;return;}p.vx=p.vx*.86+X/l*.9;p.vy=p.vy*.86+Y/l*.9;}
    // vários do mesmo lance se trançam em volta da linha de mira e se encontram no alvo
    let lx=0,ly=0;if(p.tr&&!p.ret&&!p.segue){const u=p.l0-p.vida,l=Math.sqrt(p.vx*p.vx+p.vy*p.vy)+.01,k=p.tr*.42*cosn(u*.42);lx=-p.vy/l*k;ly=p.vx/l*k;}
    for(let s=0;s<3;s++){const ox=p.x,oy=p.y;p.x+=(p.vx+lx)/3;p.y+=(p.vy+ly)/3;const c=(p.y|0)*W+(p.x|0),bat=p.x<3||p.x>W-4||p.y<3||p.y>this.H-4||f.sol[c]||f.sol[c-2]||f.sol[c+2];
      if(bat&&p.ret){p.vida=0;this.ev('bate',{el:p.el,x:ox,y:oy});return;}
      const alv=bat?this.coisas.filter(k=>(k.quebra||k.tipo==='pilar'||k.quer===p.el||k.quer===p.b)&&!k.porta&&k.vale>0&&Math.abs(k.x-p.x)<k.w+6&&Math.abs(k.y-p.y)<k.h+6):[];if(bat&&p.ric>0&&!alv.some(k=>k.tipo!=='pilar')){for(const k of alv)this.mexe(k,p.el,.5*(p.dano||1),p.de);p.ric--;p.x=ox;p.y=oy;const h=f.sol[(oy|0)*W+((ox+p.vx)|0)]||f.sol[(oy|0)*W+((ox+Math.sign(p.vx)*4)|0)],v=f.sol[((oy+p.vy)|0)*W+(ox|0)]||f.sol[((oy+Math.sign(p.vy)*3)|0)*W+(ox|0)];if(h||!v)p.vx*=-1;if(v||!h)p.vy*=-1;p.ja=[];this.ev('bate',{el:p.el,x:ox,y:oy});p.vida+=12;continue;}
      if(bat||p.vida<=0){p.x=ox;p.y=oy;if(bat){this.ev('bate',{el:p.el,x:ox+p.vx*.6,y:oy+p.vy*.6});for(const k of alv)this.mexe(k,k.quer===p.b?p.b:p.el,.7*(p.dano||1),p.de);}return this.estoura(p);}
      const R=(p.el===AR?4:2)+2.4*((p.t||1)-1);for(const o of this.m)if(o.time!==p.de.time&&this.vivo(o)&&!o.calmo&&o!==p.pula&&!p.ja.includes(o)&&o.z<4&&(o.x-p.x)*(o.x-p.x)+(o.y-p.y)*(o.y-p.y)<(o.r+R)*(o.r+R)){if(o.esq>0&&o.eel!==TERRA){if(p.viu!==o){p.viu=o;this.escapa(o,p.de);}continue;}if(p.fura>0||p.volta){if(p.fura>0)p.fura--;this.toca_(p,o);this.ev('estoura',{el:p.el,x:p.x,y:p.y,certo:1,leve:1,nv:p.nv});if(p.lasca&&!p.lascou){p.lascou=1;this.lasca_(p,o);}continue;}return this.estoura(p,o);}
      for(const q of this.proj)if(q!==p&&q.de.time!==p.de.time&&q.vida>0&&(q.x-p.x)*(q.x-p.x)+(q.y-p.y)*(q.y-p.y)<50){if(p.el===q.el)continue;const g=(q.dano||1)*(q.t||1)>(p.dano||1)*(p.t||1)*1.4;this.estoura(q);if(!g)return this.estoura(p);}}
    if(p.el===AR&&this.agua)for(let k=0;k<3;k++)this.congela(p.x,p.y,7);const c=(p.y|0)*W+(p.x|0);if(!p.ret&&!p.segue){p.vx+=(f.u[c]-p.vx)*(p.el===TERRA?.012:.025);p.vy+=(f.v[c]-p.vy)*(p.el===TERRA?.012:.025);}if(p.el>3)return;if(p.el===AGUA&&this.t%2===0)f.molha(p.x,p.y,3.4*(p.t||1),.16);const e=p.b>=0&&this.t&1?p.b:p.el,T=p.t||1;const bi=p.nv>2&&!(p.b>=0)&&!p.ave?1:0;f.sopra(p.x-(bi?p.vx*3.4:0),p.y-(bi?p.vy*3.4:0),[4.2,3.2,5.8,3.2][e]*(p.b>=0?1.2:bi?.62:T),p.vx*(bi?.3:.9),p.vy*(bi?.3:.9),e,[.80,.12,.30,.24][e]*(bi?.6:1),.7);if(p.magma&&this.t%3===0){const q=(p.y|0)*W+(p.x|0);f.lava[q]=f.lava[q+1]=f.lava[q-1]=.9;f.acorda(p.x,p.y,3);}}
  lasca_(p,alvo){const n=p.lasca,l=Math.sqrt(p.vx*p.vx+p.vy*p.vy)+.01,a0=angulo(p.vx/l,p.vy/l);for(let k=0;k<n;k++){const a=(a0+Math.round((k-(n-1)/2)*12)+(n%2?0:0)+64)&63;this.proj.push({x:p.x,y:p.y,vx:DX[a]*3.4,vy:DY[a]*3.4,el:p.el,b:-1,de:p.de,vida:11,l0:11,t:.6,dano:.4*(p.dano||1),pula:alvo,ja:[],nv:1,k:9});}}
  estoura(p,alvo){const f=this.f,r=RAJ[p.el],neu=p.el>3;p.vida=0;const x=p.x-p.vx*.4,y=p.y-p.vy*.4,l=Math.sqrt(p.vx*p.vx+p.vy*p.vy)+.01,X=p.vx/l,Y=p.vy/l,fo=p.forte?2:1;if(!neu){f.empurra(x,y,17,[3.0,2.6,5.2,2.4][p.el]);f.sopra(x,y,(p.el===AR?11:9.5)*(.7+.3*(p.t||1)),p.vx*.4,p.vy*.4,p.el,[1.3,.07,.6,1.0][p.el],.25);}this.ev('estoura',{el:p.el,x,y,certo:alvo?1:0,nv:p.nv||2,tm:p.t||1,azul:p.azul|0});const perto=(o,q)=>o.time!==p.de.time&&this.vivo(o)&&!o.calmo&&(o.x-x)*(o.x-x)+(o.y-y)*(o.y-y)<q&&this.linha(x,y,o.x,o.y),T=p.t||1,D=p.dano||1;if(p.el<4){if(p.el===FOGO)f.queima_(x,y,5*T,.35*T);if(p.el===TERRA)f.trinca(x,y,5*T,.4*T);if(p.el===AGUA)f.molha(x,y,11*T,.8);if(p.el===AR)f.varre(x,y,11*T);if(p.chao)this.zonas.push({x,y,r:8*T,el:FOGO,t:75,d:3*D,de:p.de,azul:p.azul});}if(p.lasca&&!p.lascou){p.lascou=1;this.lasca_(p,alvo);}
    if(p.b>=0){const k=PAR[p.el][p.b];this.ev('fusao',{k,a:p.el,b:p.b,x,y});f.sopra(x,y,10,p.vx*.3,p.vy*.3,p.b,p.b===AGUA?.2:1,.25);if(k===3){this.congelaChao(x,y,12);}for(const o of this.m)if(o===alvo||perto(o,p.de.don.mare?620:300)){const z=this.acerta(o,r.d*(this.her(p.de)?1.9:1.3)*(p.fk||1),p.el,{kx:X*r.k,ky:Y*r.k,de:p.de,marca:0,voa:1});if(z!==2&&this.vivo(o)&&o.reac<=0)this.reage(o,k,p.de);}if(p.fn>1)N_.bate(this,p,x,y,alvo);for(const k of this.coisas)if(k.vale>0&&!k.porta&&(k.x-x)*(k.x-x)+(k.y-y)*(k.y-y)<(k.r+12)*(k.r+12))this.mexe(k,k.quer===p.b?p.b:p.el,.7,p.de);return;}
    if(alvo){if(neu){this.acerta(alvo,r.d*D,p.el,{kx:X*r.k,ky:Y*r.k,de:p.de,voa:1});}else this.toca_(p,alvo);}
    if(p.bola&&p.de.don.lasca&&!p.lascou){p.lascou=1;const g=p.lasca;p.lasca=2;this.lasca_(p,alvo);p.lasca=g;}
    if(!neu)for(const o of this.m)if(o!==alvo&&!(p.ja||[]).includes(o)&&perto(o,130*T*T))this.acerta(o,r.d*.5*fo*D,p.el,{kx:X*r.k*.5,ky:Y*r.k*.5,de:p.de,marca:.25,voa:1});
    for(const b of this.blocos)if((b.x-x)*(b.x-x)+(b.y-y)*(b.y-y)<120)b.hp-=[.45,.25,.35,.6,.2][p.el];for(const k of this.coisas)if(k.vale>0&&!k.porta&&(k.x-x)*(k.x-x)+(k.y-y)*(k.y-y)<(k.r+9)*(k.r+9))this.mexe(k,p.el,.4*D,p.de);}
  giros(){const f=this.f,W=this.W;for(const w of this.vort){w.vida--;const R=w.r||1,D=w.d||1,bat=(x,y)=>f.sol[((w.y+y)|0)*W+((w.x+x)|0)];
      if(w.segue){let b=null,g=7000;for(const q of this.m)if(q.time!==w.de.time&&this.vivo(q)&&!q.calmo){const d=(q.x-w.x)*(q.x-w.x)+(q.y-w.y)*(q.y-w.y);if(d<g&&this.linha(w.x,w.y,q.x,q.y)){g=d;b=q;}}if(b){const X=b.x-w.x,Y=b.y-w.y,l=Math.sqrt(X*X+Y*Y)+.1;w.vx=w.vx*.93+X/l*.085;w.vy=w.vy*.93+Y/l*.085;}}
      if(w.vx||w.vy){if(bat(w.vx*2+Math.sign(w.vx)*7,0))w.vx*=-1;if(bat(0,w.vy*2+Math.sign(w.vy)*6))w.vy*=-1;}w.x+=w.vx;w.y+=w.vy;const k=Math.min(1,w.vida/18);f.gira(w.x,w.y,(w.el===AR?26:22)*R,(w.el===AR?4.6:3.6)*w.s*k,(w.el===AGUA?1.5*(w.p||1):.75)*k);if(w.vida>14)for(let h=0;h<64;h+=R>1.1?22:32){const a=(this.t*7+h)&63;f.sopra(w.x+DX[a]*9*R,w.y+DY[a]*9*R,4.2,0,0,w.fogo&&this.t&1?FOGO:w.areia?TERRA:w.el,w.el===AGUA?.22:.34,0);if(w.fogo)f.queima_(w.x,w.y,5*R,.08);if(w.neve&&this.t%4===0)this.congelaChao(w.x+DX[a]*12*R,w.y+DY[a]*10*R,6);if(w.el===FOGO)f.queima_(w.x+DX[a]*9*R,w.y+DY[a]*9*R,3,.05);if(w.el===AGUA)f.molha(w.x+DX[a]*9*R,w.y+DY[a]*9*R,4,.06);if(w.el===AR)f.varre(w.x+DX[a]*9*R,w.y+DY[a]*9*R,6);}
      for(const q of this.m)if(q.time!==w.de.time&&this.vivo(q)&&!q.calmo){const X=w.x-q.x,Y=w.y-q.y,d=Math.sqrt(X*X+Y*Y)+.1;if(d>30*R||!this.linha(w.x,w.y,q.x,q.y))continue;const g=(w.el===AGUA?.50*(w.p||1):.22)*(q.chefe?.2:1);q.kx+=X/d*g;q.ky+=Y/d*g;if(this.t%6===0&&d<18*R)this.acerta(q,[4.4,3.4,3.0][w.el]*D,w.fogo&&this.t%12===0?FOGO:w.areia?TERRA:w.el,{de:w.de,jato:1,marca:.2,kx:w.el===AR?-Y/d*1.1*w.s:0,ky:w.el===AR?X/d*1.1*w.s:0});}
      if(w.choque&&this.t%22===0){let b=null,g=1200*R;for(const q of this.m)if(q.time!==w.de.time&&this.vivo(q)&&!q.calmo){const d=(q.x-w.x)*(q.x-w.x)+(q.y-w.y)*(q.y-w.y);if(d<g){g=d;b=q;}}if(b){this.fere(b,7*D*this.pot(w.de)*this.choca(b),-1);b.tonto=Math.max(b.tonto,b.chefe?0:8);this.ev('raio',{i:-1,p:[[w.x,w.y],[b.x,b.y]],x:b.x,y:b.y,nv:1,leve:1});}}
      if(w.chao&&w.vida%14===0)this.zonas.push({x:w.x,y:w.y,r:8,el:FOGO,t:60,d:3,de:w.de,azul:w.azul});
      if(w.fim&&w.vida===0){this.ev('geiser',{x:w.x,y:w.y,r:R});f.sopra(w.x,w.y,13,0,0,AGUA,1.4,.2);f.empurra(w.x,w.y,28,6);for(const q of this.m)if(q.time!==w.de.time&&this.vivo(q)&&!q.calmo){const X=q.x-w.x,Y=q.y-w.y,d=Math.sqrt(X*X+Y*Y)+.1;if(d<24*R)this.acerta(q,16*D,AGUA,{de:w.de,kx:X/d*5,ky:Y/d*5});}}
      for(const k of this.coisas)if(k.vale>0&&!k.porta&&(k.x-w.x)*(k.x-w.x)+(k.y-w.y)*(k.y-w.y)<(k.r+16*R)*(k.r+16*R))this.mexe(k,w.el,.03,w.de);}this.vort=this.vort.filter(w=>w.vida>0);}
  // coisas da sala que só cedem ao elemento certo
  mexe(k,el,q,de){if(k.tipo==='tocha'){const X=de?k.x-de.x:0,Y=de?k.y-de.y:0,l=Math.sqrt(X*X+Y*Y)+.1;if(k.acesa&&el===AGUA&&(k.umid=(k.umid||0)+q)>.35){k.acesa=0;k.umid=0;this.ev('apagou',{id:k.id,x:k.x,y:k.y});}else if(!k.acesa&&el===FOGO){k.acesa=1;this.ev('acendeu',{id:k.id,x:k.x,y:k.y});}else if(k.acesa&&el===AR&&de){for(let a=6;a<34;a+=7)this.f.sopra(k.x+X/l*a,k.y+Y/l*a,4+a*.08,X/l*6,Y/l*6,FOGO,.9,.8);}return;}
    if(k.tipo==='trigo'){if(k.vale>0&&el===FOGO&&!k.arde)k.arde=80;if(el===AGUA)k.arde=0;return;}
    if(k.vale<=0||k.porta)return;if(k.tipo==='pilar'){const a=k.vale;let d=q*[.10,.03,.015,.32,.05][el<0?4:el];if(el===FOGO)k.quente=Math.min(1,(k.quente||0)+q*.55);if(el===AGUA&&(k.quente||0)>.35){d+=.42;k.quente=0;this.ev('choque',{x:k.x,y:k.y});}k.vale-=d;k.treme=5;if(a>=.55&&k.vale<.55&&k.vale>0)this.ev('racha',{id:k.id,x:k.x,y:k.y});if(k.vale<=0){k.vale=0;this.marca();this.abrigos=this.abrigos.filter(b=>Math.abs(b.x-k.x)>3||Math.abs(b.y-k.y)>3);this.f.trinca(k.x,k.y,12,.8);this.ev('quebra',{id:k.id,tipo:k.tipo,x:k.x,y:k.y,k});for(const o of this.m)if(this.vivo(o)&&!o.calmo&&!(de&&o===de)){const X=o.x-k.x,Y=o.y-k.y,l=Math.sqrt(X*X+Y*Y)+.1;if(l<19)this.acerta(o,this.her(o)?9:18*this.amb[1],-1,{kx:X/l*4,ky:Y/l*4,marca:0});}}return;}
    if(k.quebra){k.vale-=q*(k.quebra===2&&el===FOGO?3:k.fraco===el?2:1);k.treme=6;if(k.vale<=0)this.parte(k,el,de);return;}
    if(k.quer===el||k.quer===9){k.vale-=q;k.treme=6;if(k.vale<=0){k.vale=0;if(k.prazo)k.volta=k.prazo;if(k.solida&&!k.fica)this.marca();this.ev('abre',{id:k.id,tipo:k.tipo,x:k.x,y:k.y});}}else if(k.treme<=0){k.treme=20;this.ev('resiste',{id:k.id,tipo:k.tipo,el,x:k.x,y:k.y});}}
  parte(k,el,de){k.vale=0;this.marca();this.ev('quebra',{id:k.id,tipo:k.tipo,x:k.x,y:k.y,k});if(k.quebra===2)this.explode(k.x,k.y,de);}
  // pólvora: fere todo mundo por perto, inclusive quem acendeu, e abre parede rachada
  explode(x,y,de){const f=this.f;f.sopra(x,y,14,0,0,FOGO,1.7,.2);f.empurra(x,y,26,6);this.ev('explode',{x,y});for(const o of this.m)if(this.vivo(o)&&!o.calmo){const X=o.x-x,Y=o.y-y,d=Math.sqrt(X*X+Y*Y)+.1;if(d<27&&this.linha(x,y,o.x,o.y)&&!(o.esq>0&&o.eel!==TERRA))this.acerta(o,(this.her(o)?20:34*this.amb[1])*(1.2-d/40),FOGO,{kx:X/d*6,ky:Y/d*6,marca:.5});}for(const k of this.coisas)if(k.vale>0&&!k.porta&&(k.x-x)*(k.x-x)+(k.y-y)*(k.y-y)<(k.r+20)*(k.r+20)){if(k.quebra)k.pavio=k.quebra===2?6:1;else if(k.tipo==='rachada')this.mexe(k,k.quer,2,de);}}
  objetos(){for(const k of this.coisas){if(k.treme>0)k.treme--;if(k.quente>0)k.quente=Math.max(0,k.quente-.0025);
      if(k.tipo==='tocha'){if(k.acesa&&(this.t+k.f0)%9===0)this.f.sopra(k.x,k.y,2.2,0,-.2,FOGO,.12,.2);continue;}
      if(k.tipo==='trigo'){if(k.vale<=0)continue;if(k.arde>0){k.arde--;if(this.t%3===0)this.f.sopra(k.x+(this.rnd()-.5)*8,k.y+(this.rnd()-.5)*6,3.6,0,-.1,FOGO,.5,.3);if(k.arde<=0){k.vale=0;this.f.queima_(k.x,k.y,7,.8);this.ev('queimou',{id:k.id,x:k.x,y:k.y});}}else if((this.t+k.f0)%8===0){const c=(k.y|0)*this.W+(k.x|0);if(this.f.q[0][c]>.22||this.f.q[0][c+4]>.3||this.f.q[0][c-4]>.3||this.f.lava[c]>.3)k.arde=80;}continue;}if(k.pavio>0&&--k.pavio===0&&k.vale>0)this.parte(k,FOGO,null);if(k.volta>0&&--k.volta===0&&!k.fica_){k.vale=1;this.ev('apaga',{id:k.id,x:k.x,y:k.y});}
      if(k.tipo==='fogo'&&k.vale>0)for(let x=-k.w;x<=k.w;x+=6)this.f.sopra(k.x+x,k.y-k.h,3.4,0,-.5,FOGO,.24*k.vale+.08,.4);if(k.tipo==='nevoa'&&k.vale>0&&this.t%2===0)this.f.sopra(k.x+(this.rnd()-.5)*k.w*2,k.y+2,4.5,0,0,FUMACA,.3*k.vale+.1,.2);
      if(k.tipo==='placa'){const on=this.m.some(m=>this.vivo(m)&&m.z<=1&&Math.abs(m.x-k.x)<8&&Math.abs(m.y-k.y)<7)||this.blocos.some(b=>Math.abs(b.x-k.x)<8&&Math.abs(b.y-k.y)<7),v=on?0:1;if(v!==k.vale){k.vale=v;this.ev('placa',{id:k.id,x:k.x,y:k.y,on});}}
      if(this.quieto)continue;
      if(k.tipo==='espeto'){const u=(this.t+k.fase)%k.ciclo;k.sobe=u<k.ciclo-46?0:u<k.ciclo-30?1:2;if(u===k.ciclo-30){this.ev('espeto',{x:k.x,y:k.y});}if(k.sobe===2)for(const m of this.m)if(this.vivo(m)&&!this.so(m)&&m.z<=1&&!TIPOS[m.tipo].voa&&!(m.voo>0)&&m.esq<=0&&Math.abs(m.x-k.x)<k.w&&Math.abs(m.y-k.y)<k.h&&(m.esp||0)<this.t){m.esp=this.t+32;this.fere(m,this.her(m)?11:16,-1);m.kx+=(this.rnd()-.5)*2;}}
      if(k.tipo==='gargula'){const u=(this.t+k.fase)%k.ciclo,on=u>k.ciclo-46;k.sopra=on?1:u>k.ciclo-70?.5:0;if(on){const l=this.raio_(k.x+k.dx*5,k.y+k.dy*6,k.dx,k.dy,k.l),V=5;this.f.sopra(k.x+k.dx*6,k.y+k.dy*6,4,k.dx*V,k.dy*V,k.el,.8,.9);for(let q=8+(this.t%3)*4;q<l;q+=10)this.f.sopra(k.x+k.dx*q,k.y+k.dy*q,3.8,k.dx*V,k.dy*V,k.el,.5,.6);if(this.t%4===0)for(const m of this.m)if(this.vivo(m)&&!m.calmo&&!this.so(m)&&m.esq<=0){const X=m.x-k.x,Y=m.y-k.y,a=X*k.dx+Y*k.dy;if(a>-8&&a<l+4&&Math.abs(X*k.dy-Y*k.dx)<8)this.acerta(m,3.2,k.el,{jato:1,marca:.2,kx:k.dx*.4,ky:k.dy*.4});}}}}}
  // golpe anunciado no chão: dá tempo de sair, vale para qualquer um que esteja embaixo
  avisa(o){const a={t0:o.t,de:null,el:-1,d:12,k:3,...o};this.avisos.push(a);this.ev('avisa',{x:a.x,y:a.y});return a;}
  cobra(a){if(a.so)return;const f=this.f,pega=m=>{if(m.esq>0&&m.eel!==TERRA)this.escapa(m,a.de);else{const X=m.x-a.x,Y=m.y-a.y,l=Math.sqrt(X*X+Y*Y)+.1;this.acerta(m,a.d,a.el,{de:a.de,kx:X/l*a.k,ky:Y/l*a.k,marca:a.el>=0?.6:0});if(a.tonto)m.tonto=Math.max(m.tonto,a.tonto);}};
    if(a.tipo==='circulo'){for(const m of this.m)if(this.vivo(m)&&!m.calmo&&(!a.de||m.time!==a.de.time)&&m.z<4){const X=m.x-a.x,Y=(m.y-a.y)*1.25;if(X*X+Y*Y<a.r*a.r&&(a.ceu||this.linha(a.x,a.y,m.x,m.y)))pega(m);}if(a.el>=0){f.sopra(a.x,a.y,Math.min(13,a.r*.7),0,0,a.el,1.3,.2);f.empurra(a.x,a.y,a.r+6,4);if(a.el===FOGO&&a.ceu)for(let j=-3;j<=3;j++)for(let h=-5;h<=5;h++){const c=((a.y+j)|0)*this.W+((a.x+h)|0);if(h*h/25+j*j/9<=1&&!f.sol[c]&&!(this.agua&&this.agua[c]))f.lava[c]=.9;}}this.ev('golpe',{x:a.x,y:a.y,r:a.r,el:a.el});}
    if(a.tipo==='linha'){for(const m of this.m)if(this.vivo(m)&&!m.calmo&&(!a.de||m.time!==a.de.time)&&m.z<4){const X=m.x-a.x,Y=m.y-a.y,q=X*a.dx+Y*a.dy;if(q>-3&&q<a.l&&Math.abs(X*a.dy-Y*a.dx)<a.w+3&&this.linha(a.x,a.y,m.x,m.y))pega(m);}if(a.el>=0)for(let q=4;q<a.l;q+=7)f.sopra(a.x+a.dx*q,a.y+a.dy*q,5,a.dx*4,a.dy*4,a.el,1.1,.6);this.ev('golpe',{x:a.x+a.dx*a.l*.5,y:a.y+a.dy*a.l*.5,r:14,el:a.el});}}
  // caminho até um ponto, em blocos de 4 células, só por onde o corpo cabe
  rota(x,y,nada){const Q=4,w=Math.ceil(this.W/Q),h=Math.ceil(this.H/Q),d=new Int16Array(w*h).fill(-1),W=this.W,H=this.H,sol=this.f.sol,ag=this.agua,ge=this.f.gelo;
    // primeiro só por onde há folga. o que sobrar é completado pelas passagens baixas, em que basta uma das três linhas livre; of guarda qual
    const of=new Int8Array(w*h),fr=new Uint8Array(w*h);let justo=0;const pode=c=>{const X=(c%w)*Q+2,Y=(c/w|0)*Q+2;if(Y>=H-1||X<4||X>=W-4)return false;let n=0,u=0;for(const j of [0,-1,1]){let ok=1;for(let k=-3;k<=3;k+=3){const i=(Y+j)*W+X+k;if(i<0||sol[i]||!nada&&ag&&ag[i]&&ge[i]<.12){ok=0;break;}}if(ok&&!n++)u=j;}if(!n||!justo&&n<3)return false;of[c]=n===3?0:u;return true;};
    let o=(y/Q|0)*w+(x/Q|0);if(!pode(o)){let b=99;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const c=((y/Q|0)+j)*w+(x/Q|0)+i;if(c>=0&&c<w*h&&i*i+j*j<b&&pode(c)){b=i*i+j*j;o=c;}}}let q=[o];d[o]=0;const enche=()=>{for(let i=0;i<q.length;i++){const c=q[i],X=c%w;for(const [n,ok] of [[c-1,X>0],[c+1,X<w-1],[c-w,c>=w],[c+w,c<w*(h-1)]])if(ok&&d[n]<0&&pode(n)){d[n]=d[c]+1;fr[n]=justo;q.push(n);}}};enche();justo=1;enche();return{d,w,h,of,fr};}
  // dá para ir em linha reta? com folga f, sobra espaço para o desvio das 16 direções
  reto(m,dx,dy,f=0){const n=Math.max(1,Math.ceil(Math.sqrt(dx*dx+dy*dy)/1.5));for(let k=1;k<=n;k++){const x=m.x+dx*k/n,y=m.y+dy*k/n;if(!this.livre(x,y,m)||f&&k<n&&!(this.livre(x-f,y,m)&&this.livre(x+f,y,m)&&this.livre(x,y-f,m)&&this.livre(x,y+f,m)))return false;}return true;}
  // colados um no outro sempre se veem, mesmo com a quina de um cristal no meio
  ve(a,b){const x=a.x-b.x,y=a.y-b.y;return x*x+y*y<64||this.linha(a.x,a.y,b.x,b.y);}
  linha(x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0,l=Math.sqrt(dx*dx+dy*dy),n=Math.max(1,Math.ceil(l/1.4)),s=this.f.sol,W=this.W;for(let k=1;k<n;k++){const c=((y0+dy*k/n)|0)*W+((x0+dx*k/n)|0);if(s[c])return false;}return true;}
  // para onde ir agora: o ponto mais adiante do caminho que dá para alcançar em linha reta
  rumo(m,x,y){const Q=4,C=2.5;if(this.reto(m,x-m.x,y-m.y,1.2))return[x-m.x,y-m.y];const cx=x/Q|0,cy=y/Q|0,na=m.voa||TIPOS[m.tipo].nada?1:0,rs=this.rt||(this.rt=[null,null]);if(!rs[na]||rs[na].t+12<this.t||rs[na].x!==cx||rs[na].y!==cy)rs[na]={...this.rota(x,y,na),t:this.t,x:cx,y:cy};
    const {d,w,h,of,fr}=rs[na],py=c=>(c/w|0)*Q+C+of[c],X=m.x/Q|0,Y=m.y/Q|0;let c=Y*w+X;
    // fora do caminho folgado: se der para voltar a ele em linha reta, volta. senão segue pela passagem baixa
    if(!(d[c]>=0)||fr[c]){let b=1e9;const c0=c;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const A=X+i,B=Y+j;if(A<0||B<0||A>=w||B>=h||d[B*w+A]<0||fr[B*w+A])continue;const X2=A*Q+C-m.x,Y2=py(B*w+A)-m.y,p=Math.sqrt(X2*X2+Y2*Y2)*1.1+d[B*w+A]*Q+(this.reto(m,X2,Y2)?0:1e4);if(p<b){b=p;c=B*w+A;}}if(b>=1e4&&d[c0]>=0)c=c0;else return b===1e9?[x-m.x,y-m.y]:[(c%w)*Q+C-m.x,py(c)-m.y];}
    if(d[c]===0)return[x-m.x,y-m.y];
    const l=[];for(let k=0,n=c;k<16&&d[n]>0;k++){let z=-1;for(const v of [n-1,n+1,n-w,n+w])if(v>=0&&v<w*h&&d[v]===d[n]-1&&(z<0||fr[z]&&!fr[v]))z=v;if(z<0)break;n=z;l.push(n);}
    for(let k=l.length-1;k>0;k--){const X2=(l[k]%w)*Q+C-m.x,Y2=py(l[k])-m.y;if(this.reto(m,X2,Y2,1.2))return[X2,Y2];}
    // passagem justa: primeiro centraliza no quadrado, depois anda para o vizinho
    const n=l[0],ox=X*Q+C-m.x,oy=py(c)-m.y,vert=Math.abs(n-c)===w,X2=(n%w)*Q+C-m.x,Y2=py(n)-m.y;if(vert&&Math.abs(ox)>.6)return this.livre(m.x,m.y+Math.sign(Y2)*1.1,m)?[0,Y2]:[ox,0];if(!vert&&of[n]!==of[c]&&Math.abs(Y2)>.25&&this.livre(m.x,m.y+Math.sign(Y2)*.5,m))return[0,Y2];if(!vert&&Math.abs(oy)>.6)return this.livre(m.x+Math.sign(X2)*1.1,m.y,m)?[X2,0]:[0,oy];return[(n%w)*Q+C-m.x,py(n)-m.y];}
  soma(){let h=2166136261;const m=a=>{const b=new Int32Array(a.buffer);for(let i=0;i<b.length;i++){h^=b[i];h=Math.imul(h,16777619);}};m(this.f.u);m(this.f.v);for(const q of this.f.q)m(q);m(new Float32Array(this.blocos.flatMap(b=>[b.x,b.y,b.hp])));m(new Float32Array(this.m.flatMap(a=>[a.x,a.y,a.hp,a.fol,a.queima,a.molhado,a.gelo])));return(h>>>0).toString(16).padStart(8,'0');}
}
// ---------- cabeças: devolvem o mesmo comando de 3 bytes que um jogador ----------
// a magia s na forma n, já com o peso medido. PESOM.s = [toque, jato] por forma
let MP_={};const magia=(s,n)=>{const h=s*8+n,g=MP_[h];if(g)return g;const V=MAG[s][n-1],w=N_.PESOM&&N_.PESOM[s];return MP_[h]=w&&V.d?{...V,d:V.d*w[n-1][0],dj:V.d*(w[n-1][1]||w[n-1][0])}:V;};
const api={q2,sen,cosn,atg,magia,zeraMagias:()=>{MP_={};},JUNTA,Fluido,Luta,FOGO,AGUA,AR,TERRA,VAPOR,FUMACA,COMBOS,PAR,CORPO,RAJ,JATO,TIPOS,TAL,OPOSTO,DX,DY,angulo,sorteio,nada,grava,le};
raiz.Nucleo=N_=api;if(typeof module!=='undefined'){module.exports=api;require('./mentes.js');require('./fusoes.js');require('./pesos.js');require('./evolui.js');}
})(typeof globalThis!=='undefined'?globalThis:this);
