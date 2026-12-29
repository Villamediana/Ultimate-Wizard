// PALCO — desenha tudo em pixels: cor, relevo, luz do fogo, sombras, fluidos e letras.
(function(){
'use strict';
const N=window.Nucleo;let ART=null;
async function carrega(P){
  if(ART)return ART;const b=atob(P.z),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);P.z='';
  const buf=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  const s={};for(const k in P.meta){const m=P.meta[k];s[k]={w:m.w,h:m.h,pe:m.pe||m.h,b:m.p?PAL2+(m.p-1)*256:0,p:m.p|0,f:m.f.map(([x,y,w,h,o])=>({x,y,w,h,a:buf.subarray(o,o+w*h),n:buf.subarray(o+w*h,o+2*w*h),k:buf.subarray(o+2*w*h,o+3*w*h),z:m.alt?buf.subarray(o+3*w*h,o+4*w*h):null}))};}
  const t={};for(const k in P.titulos){const q=P.titulos[k];t[k]={w:q.w,h:q.h,m:buf.subarray(q.o,q.o+q.w*q.h)};}
  return ART={s,t,f:P.fontes,pal:P.pal,pals:P.pals||[],salas:P.salas||{}};}
// tabela de cores: 0 vazio, 1..223 comum, depois 32 por variação de manto
// e, no fim, uma tabela inteira para cada cidade do Cooperativo
const NV=48,EXTRA=700,PAL2=256+NV*32+EXTRA,NC=PAL2+4*256,CR=new Float32Array(NC),CG=new Float32Array(NC),CB=new Float32Array(NC);
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
// cada manto: 5 tons do tecido e 5 tons da barra, do contorno ao brilho
function manto(v,tec,bar){for(let i=0;i<16;i++){const n=i<4?0:i<6?1:i<9?2:i<12?3:4;[[tec,0],[bar,16]].forEach(([r,o])=>{const c=hex(parseInt(r.split(' ')[n],16)),k=256+v*32+o+i;CR[k]=c[0];CG[k]=c[1];CB[k]=c[2];});}}
const OURO='2e140d 733d1a bd7329 f2ba4a ffeb9e',PRATA='1c1c2c 4c5470 8c98b4 c8d2e4 f8fcff';
const MANTOS=[['1a0814 4d141a 8f261a d9521f fa8f3d',OURO],['0c0c26 1a2454 28489a 4484d4 86c4f4',PRATA],['101c24 2a4c54 4c8484 88c4b4 d4f4e0',PRATA],['14160e 34381a 60662a 98984a ccc878',OURO],['16121a 3c343e 6c6068 a4948f d4c8b8',PRATA],['12082a 301a5c 57309c 8c56d4 c094f8',OURO],['0c0610 28101c 501a28 84303a b85854','200c10 5c1820 9c2c30 d45048 fc9068'],['080510 181024 2c1c40 48306a 6c4c98','180830 4a1c80 8038c8 b46cf4 e4b4ff'],['3a2c34 8c7c74 d0c4b0 f0e8d4 fffdf2',OURO]];
function paleta(){const p=ART.pal;{const al=[[.30,.25,.26],[.36,.30,.30],[.42,.35,.34],[.48,.40,.38],[.54,.46,.43],[.60,.52,.48],[.68,.60,.55],[.76,.68,.62]];Palco.prototype.pedraCor=al.map(c=>{let b=1,m=9;for(let i=0;i<223;i++){const d=(p[i*3]/255-c[0])**2+(p[i*3+1]/255-c[1])**2+(p[i*3+2]/255-c[2])**2;if(d<m){m=d;b=i+1;}}return b;});}for(let i=0;i<223;i++){CR[i+1]=p[i*3]/255;CG[i+1]=p[i*3+1]/255;CB[i+1]=p[i*3+2]/255;}MANTOS.forEach((m,i)=>manto(i,...m));(window.Bolsa?.ROUPAS||[]).forEach(r=>manto(r.manto,r.tec,r.bar));ART.pals.forEach((q,k)=>{for(let i=0;i<255;i++){const z=PAL2+k*256+i+1;CR[z]=q[i*3]/255;CG[z]=q[i*3+1]/255;CB[z]=q[i*3+2]/255;}});}
const NX=new Float32Array(256),NY=new Float32Array(256),NZ=new Float32Array(256);for(let i=0;i<256;i++){NX[i]=(i>>4)/7.5-1;NY[i]=(i&15)/7.5-1;NZ[i]=Math.sqrt(Math.max(0,1-NX[i]*NX[i]-NY[i]*NY[i]));}
const RU=new Float32Array(4096);{const r=N.sorteio(9);for(let i=0;i<4096;i++)RU[i]=r();}
const ruido=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v),h=(i,j)=>RU[((i*73+j*151)&4095)];return(h(X,Y)*(1-a)+h(X+1,Y)*a)*(1-b)+(h(X,Y+1)*(1-a)+h(X+1,Y+1)*a)*b;};
// rampas de chama
const RAMPAS={fogo:[[.05,.24,.05,.07],[.13,.50,.10,.07],[.24,.74,.20,.08],[.38,.92,.40,.12],[.56,.98,.64,.22],[.76,1,.85,.45],[.98,1,.96,.80],[1.10,.80,.95,1],[1.30,.50,.80,1]],
  roxo:[[.05,.12,.05,.26],[.13,.26,.10,.48],[.24,.42,.18,.72],[.38,.60,.32,.92],[.56,.76,.52,1],[.76,.88,.74,1],[.98,.97,.92,1],[1.2,1,1,1]],
  azul:[[.05,.05,.12,.28],[.13,.10,.25,.50],[.24,.16,.42,.74],[.38,.30,.62,.92],[.56,.52,.80,1],[.76,.76,.92,1],[.98,.94,.98,1],[1.2,1,1,1]]};
const CORLUZ={fogo:[1.15,.56,.20],roxo:[.62,.36,1.15],azul:[.36,.68,1.15]};
const BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);

class Palco{
  constructor(cv,W,H,op={}){
    this.cv=cv;this.W=W;this.H=H;this.Hy=H;this.op=op;const n=W*H;this.A=new Uint16Array(n);this.Nn=new Uint8Array(n);this.K=new Uint8Array(n);this.D=new Int16Array(n);this.S=new Uint8Array(n);this.Id=new Uint8Array(n);this.beira=0;this.fimY=1e9;/* na história a câmera passa do fim do chão para caber a caixa de fala: quem anda até lá some na beira */
    this.px=new Uint8ClampedArray(n*4).fill(255);
    const w=this.w=Math.ceil(W/4)+1,h=this.h=Math.ceil(H/4)+1;this.L=[0,1,2].map(()=>new Float32Array(w*h));this.T=new Float32Array(w*h);this.gx=new Float32Array(w*h);this.gy=new Float32Array(w*h);this.I=[0,1,2].map(()=>new Float32Array(w*h));
        this.at=new Uint8Array(w*h);this.part=[];this.luzes=[];this.t=0;this.cam=[0,0];this.brilho=[1,.78,.36];this.pulso=1;this.bg=null;
    this.alt=0;this.fant=[];this.clima([1.2,1.05,.82],[.30,.32,.44],[-.5,.62,.6]);this.vazio=[8,6,14];this.escuro=null;this.veu=null;this.k=0;
  }
  // luz do ambiente: cor do sol, cor da sombra e direção
  clima(sol,sombra,dir){const m=Math.hypot(...dir);this.sol=sol;this.som=sombra;this.dir=dir.map(v=>v/m);this.bl=[0,1,2].map(c=>{const a=new Float32Array(32);for(let i=0;i<32;i++){const b=i/31;a[i]=sombra[c]*(.35+.9*Math.min(1,b*1.6))+sol[c]*Math.max(0,b-.12);}return a;});
    this.kt=new Float32Array(256);this.ktm=new Float32Array(256);for(let i=0;i<256;i++){const d=(x)=>.22+.80*Math.max(0,x*this.dir[0]+NY[i]*this.dir[1]+NZ[i]*this.dir[2]);this.kt[i]=d(NX[i]);this.ktm[i]=d(-NX[i]);}}
  fundo(nome,cx,cy){const s=ART.s[nome],f=s.f[0],{W,H,A,Nn:M,K,D}=this;this.cam=[cx=Math.round(cx),cy=Math.round(cy)];/* cenário mais curto que a tela: as últimas fiadas do chão se repetem viradas até cobrir */const mais=this.beira&&f.y+f.h<H?H-f.y-f.h:0;if(this.beira)this.fimY=f.y+f.h+mais;if(!f.a16){f.a16=Uint16Array.from(f.a);f.d=new Int16Array(f.w*f.h);for(let j=0,c=0;j<f.h;j++)for(let i=0;i<f.w;i++,c++)f.d[c]=j+f.y+(f.z?f.z[c]:0);}
    for(let y=0;y<H;y++){const r=y*W,j0=y+cy-f.y,j=j0>=f.h&&j0<f.h+mais?2*f.h-1-j0:j0;if(j<0||j>=f.h){A.fill(0,r,r+W);D.fill(-999,r,r+W);continue;}const x0=Math.max(0,f.x-cx),x1=Math.min(W,f.x+f.w-cx);if(x0>0)A.fill(0,r,r+x0);if(x1<W)A.fill(0,r+Math.max(0,x1),r+W);if(x1<=x0)continue;const o=j*f.w+cx-f.x;A.set(f.a16.subarray(o+x0,o+x1),r+x0);M.set(f.n.subarray(o+x0,o+x1),r+x0);K.set(f.k.subarray(o+x0,o+x1),r+x0);if(j===j0)D.set(f.d.subarray(o+x0,o+x1),r+x0);else D.fill(y+cy,r+x0,r+x1);}
    this.S.fill(0);this.Id.fill(0);this.fant.length=0;}
  sombra(s,q,x,y,o={}){const S=ART.s[s],f=S.f[q],{W,H,S:B,K,D,A}=this,[cx,cy]=this.cam,sx=o.sx??.55,sy=o.sy??.38,X=Math.round(x-cx),Y=Math.round(y-cy),zz=o.z||0;if(!f||!f.w)return;
    for(let j=0;j<f.h;j++){const al=S.pe-(f.y+j);if(al<-2)continue;const yy=Math.round(Y-(al+zz)*sy);if(yy<0||yy>=H)continue;for(let i=0;i<f.w;i++){if(!f.a[j*f.w+i])continue;const lx=o.esp?S.w-1-(f.x+i):f.x+i,xx=Math.round(X+lx-S.w/2+(al+zz)*sx);if(xx<0||xx>=W)continue;const p=yy*W+xx;if(B[p]||!A[p])continue;if(D[p]-yy-cy>3)continue;B[p]=1;K[p]=(Math.max(0,((K[p]>>3)*(o.f??.42))|0)<<3)|(K[p]&7);}}}
  mancha(x,y,rx,ry,f=.5){const {W,H,K,A,D}=this,[cx,cy]=this.cam;x-=cx;y-=cy;for(let j=Math.max(0,Math.ceil(y-ry));j<=Math.min(H-1,y+ry);j++)for(let i=Math.max(0,Math.ceil(x-rx));i<=Math.min(W-1,x+rx);i++){const d=(i-x)**2/(rx*rx)+(j-y)**2/(ry*ry);if(d>1)continue;const p=j*W+i;if(!A[p]||D[p]-j-cy>3)continue;K[p]=(((K[p]>>3)*(f+(1-f)*d*d))|0)<<3|(K[p]&7);}}
  boneco(s,q,x,y,o={}){const S=ART.s[s],f=S.f[q];if(!f||!f.w)return;const {W,H,A,Nn:M,K,D}=this,[cx,cy]=this.cam,esp=o.esp,X=Math.round(x-cx-(S.w>>1)),pe=Math.round(y),Y=Math.round(y-cy)-S.pe-Math.round(o.z||0),V=256+(o.cor||0)*32-224,cd=o.corte||0,df=o.frente??7,de=o.de??-99,ate=o.ate??999,/* só parte do desenho: da linha `de` até a linha `ate` */cl=o.claro||this.vivo||1.3;
    for(let j=0;j<f.h;j++){const yy=Y+f.y+j;if(yy<0||yy>=H||yy+cy>=this.fimY||f.y+j<de||f.y+j>=ate)continue;const r=yy*W;for(let i=0;i<f.w;i++){const c=j*f.w+i,a=f.a[c];if(!a)continue;const xx=X+(esp?S.w-1-f.x-i:f.x+i);if(xx<0||xx>=W)continue;const p=r+xx,dp=D[p];if(dp>pe+1&&dp-yy-cy>2&&!o.solto){if(o.vulto&&(xx+yy)&1&&!cd)this.fant.push(p);continue;}if(dp>pe+df)continue;if(cd&&RU[(c*7+q*13)&4095]<cd)continue;
      let n=f.n[c];const kk=f.k[c],b=(kk>>3)*cl;if(esp)n=(15-(n>>4))<<4|(n&15);A[p]=S.b?a+S.b:a>=224?a+V:a;M[p]=n;K[p]=(b>31?31:b|0)<<3|(kk&7);D[p]=pe;this.Id[p]=o.id||0;}}}
  // pedra erguida pela terra: sobe do chão, esquenta e racha
  bloco(b,x,y){const S=ART.s.blocos,f=S.f[b.v],sobe=Math.min(1,b.t/7),{W,H,A,Nn:M,K,D}=this,[cx,cy]=this.cam,X=Math.round(x-cx-S.w/2),pe=Math.round(y)+2,Y=pe-cy-S.pe+Math.round((1-sobe)*18);this.mancha(x+3,y+1,10,5,.45);const ra=b.hp<.55?(.55-b.hp)*.5:0;for(let j=0;j<f.h;j++){const yy=Y+f.y+j;if(yy<0||yy>=H||yy+cy>pe+4)continue;for(let i=0;i<f.w;i++){const c=j*f.w+i,a=f.a[c];if(!a)continue;const xx=X+f.x+i;if(xx<0||xx>=W)continue;const p=yy*W+xx;if(D[p]>pe)continue;const r=RU[(c*7+b.v*99)&4095];A[p]=a;M[p]=f.n[c];const e=b.quente>.1&&r<b.quente*1.6?Math.min(6,(b.quente*9)|0):0;K[p]=Math.min(31,(f.k[c]>>3)*this.kt[f.n[c]]*(ra&&r<ra?.4:1.1))<<3|e;D[p]=pe;}}}
  bola(x,y,r,z=0,gi=0,lava=0,luz=0){const {W,H,A,Nn:M,K,D}=this,[cx,cy]=this.cam;const pe=Math.round(y);this.mancha(x,y,r*1.2,r*.7,.4);x-=cx;y-=cy+z;for(let j=Math.ceil(y-r);j<=y+r;j++)for(let i=Math.ceil(x-r);i<=x+r;i++){if(i<0||j<0||i>=W||j>=H)continue;const dx=(i-x)/r,dy=(j-y)/r,d=dx*dx+dy*dy;if(d>1)continue;const p=j*W+i;if(D[p]>pe+4&&D[p]-j-cy>2)continue;const u=dx*Math.cos(gi)-dy*Math.sin(gi),w=dx*Math.sin(gi)+dy*Math.cos(gi),rx=ruido(u*2.6+9,w*2.6+5);A[p]=this.pedraCor[(RU[((u*5+9|0)*7+(w*5+9|0)*31)&4095]*6)|0];M[p]=((dx*7.5+7.5)|0)<<4|((-dy*7.5+7.5)|0);K[p]=lava&&Math.abs(rx-.5)<.09?31<<3|7:Math.min(31,(d>.78?6+(luz>>1):12+luz+(-dy-dx)*8)|0)<<3;D[p]=pe+4;}}
  cor(a){return[CR[a],CG[a],CB[a]];}
  extra(i,r,g,b){const k=256+NV*32+i;CR[k]=r;CG[k]=g;CB[k]=b;return k;}
  // figura pequena desenhada à mão; h = quanto já saiu do chão
  figura(g,x,y,h=1,id=0,base){const {W,H,A,Nn:M,K,D}=this,X=Math.round(x-this.cam[0]-g.w/2),pe=Math.round(y),Y=pe-this.cam[1]-Math.round(g.h*h);for(let j=0;j<Math.round(g.h*h);j++){const yy=Y+j;if(yy<0||yy>=H)continue;for(let i=0;i<g.w;i++){const c=g.d[j*g.w+i],xx=X+i;if(!c||xx<0||xx>=W)continue;const p=yy*W+xx,db=base??pe;if(D[p]>db+2&&D[p]-yy-this.cam[1]>2)continue;A[p]=c;M[p]=136;K[p]=(id?26<<3:31<<3|(j<3?1:0));D[p]=Math.round(db);this.Id[p]=id;}}}
  risca(x,y,k=1){x=Math.round(x-this.cam[0]);y=Math.round(y-this.cam[1]);if(x<0||y<0||x>=this.W||y>=this.H)return;const p=y*this.W+x;if(!this.A[p]||this.D[p]-y-this.cam[1]>3)return;this.K[p]=((this.K[p]>>3)*(1-.75*k)|0)<<3;}
  // raios de sol atravessando a cena
  raios(t,f=1){const {W,H,px}=this,[cx,cy]=this.cam;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x+cx)*.052-(y+cy)*.030,n=ruido(u+t*.05,3.3)*.65+ruido(u*2.7-t*.04,8.1)*.35;if(n<.52)continue;const by=BY[(y&3)<<2|(x&3)],k=(n>.66+by*.05?.17:n>.57+by*.05?.10:.045)*f*(1-y/H*.45),o=(y*W+x)*4;px[o]+=(255-px[o])*k;px[o+1]+=(222-px[o+1])*k*.9;px[o+2]+=(150-px[o+2])*k*.6;}}
  // vulto chapado e ampliado, para o sonho
  vulto(n,q,x,y,e,c,o={}){const S=ART.s[n],f=S.f[q],X=Math.round(x-S.w*e/2),Y=Math.round(y-S.pe*e),px=this.px,{W,H}=this;for(let j=0;j<f.h;j++)for(let i=0;i<f.w;i++){const k=j*f.w+i;if(!f.a[k])continue;if(o.corte&&RU[(k*7+q*13)&4095]<o.corte)continue;const em=(f.k[k]&7)>3,cc=em&&o.olho?o.olho:c;if(o.lado&&((i+f.x-S.w/2)*o.lado[0]+(j+f.y-S.pe*.55)*o.lado[1])*o.lado[2]<0)continue;const I=o.esp?S.w-1-(f.x+i):f.x+i;for(let b=0;b<e;b++)for(let a=0;a<e;a++){const xx=X+I*e+a,yy=Y+(f.y+j)*e+b;if(xx<0||yy<0||xx>=W||yy>=H)continue;const p=(yy*W+xx)*4;px[p]=cc[0];px[p+1]=cc[1];px[p+2]=cc[2];}}}
  chapado(c){const p=this.px;for(let i=0;i<p.length;i+=4){p[i]=c[0];p[i+1]=c[1];p[i+2]=c[2];p[i+3]=255;}for(const a of this.L)a.fill(0);this.cam=[0,0];}
  // fluido em tons chapados
  tinta(f,k,tons,fs=.5){const {W,H,px}=this,q=f.q[k],GW=f.W;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const gx=(x+.5)*fs-.5,gy=(y+.5)*fs-.5,a=gx|0,b=gy|0,u=gx-a,v=gy-b;if(a<0||b<0||a>=GW-1||b>=f.H-1)continue;const d=b*GW+a,z=(q[d]*(1-u)+q[d+1]*u)*(1-v)+(q[d+GW]*(1-u)+q[d+GW+1]*u)*v;if(z<tons[0][0])continue;let i=0;while(i<tons.length-1&&z>=tons[i+1][0])i++;const c=tons[i],p=(y*W+x)*4;px[p]=c[1];px[p+1]=c[2];px[p+2]=c[3];}}
  // tinge cada corpo conforme o estado dele: molhado, congelado, atingido…
  tingir(T){const {Id,px,W}=this,n=W*this.Hy;for(let p=0;p<n;p++){const t=T[Id[p]];if(!t||!Id[p])continue;const o=p*4,k=t[3];px[o]+=(t[0]-px[o])*k;px[o+1]+=(t[1]-px[o+1])*k;px[o+2]+=(t[2]-px[o+2])*k;}}
  // bloco de gelo em volta de um corpo (coordenadas do mundo)
  gelo(x,y,w,h){const x0=Math.round(x-this.cam[0]-w/2),y0=Math.round(y-this.cam[1]-h),q=this.px;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=Math.min(i,w-1-i)+Math.min(j,h-1-j);if(c<2)continue;const X=x0+i,Y=y0+j;if(X<0||Y<0||X>=this.W||Y>=this.Hy)continue;const b=c===2||i===0||j===0||i===w-1||j===h-1,br=(i+j*2)%11===3||(i===3&&j>3&&j<h*.6),k=b?.95:br?.75:.42,cor=b?[70,128,196]:br?[240,250,255]:[150,208,248],p=(Y*this.W+X)*4;q[p]+=(cor[0]-q[p])*k;q[p+1]+=(cor[1]-q[p+1])*k;q[p+2]+=(cor[2]-q[p+2])*k;}}
  // sombra de nuvem passando pelo chão
  nuvem(t){const {W,H,K}=this,[cx,cy]=this.cam;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const n=ruido((x+cx)*.013+t*.10,(y+cy)*.020+t*.03)*.7+ruido((x+cx)*.05+t*.2,(y+cy)*.06)*.3;if(n<.62)continue;const f=n>.66?.66:.82;for(let j=0;j<2;j++)for(let i=0;i<2;i++){const p=(y+j)*W+x+i;K[p]=((K[p]>>3)*f|0)<<3|(K[p]&7);}}}
  // título gravado em letras de brasa
  titulo(n,x,y,a=1){const m=ART.t[n],q=this.px,W=this.W;for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++){const on=m.m[j*m.w+i];const X=x+i,Y=y+j;if(X<0||Y<1||X>=W-1||Y>=this.H-1)continue;if(on){const p=(Y*W+X)*4,u=j/m.h,c=u<.30?[255,246,214]:u<.62?[255,214,120]:u<.86?[246,160,60]:[206,92,34];q[p]+=(c[0]-q[p])*a;q[p+1]+=(c[1]-q[p+1])*a;q[p+2]+=(c[2]-q[p+2])*a;}else{let v=0;for(const [b,c] of [[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,-1]]){const I=i+b,J=j+c;if(I>=0&&J>=0&&I<m.w&&J<m.h&&m.m[J*m.w+I])v=1;}if(v){const p=(Y*W+X)*4;q[p]+=(34-q[p])*a*.9;q[p+1]+=(10-q[p+1])*a*.9;q[p+2]+=(16-q[p+2])*a*.9;}}}}
  // peça de interface: por cima de tudo, com brilho próprio
  carimbo(s,q,x,y,o={}){const S=ART.s[s],f=S.f[q],{W,H,px,kt}=this,c=o.cor||[1,.8,.4],e=o.e??1,m=o.m??1,al=o.a??1;x=Math.round(x-S.w/2);y=Math.round(y-S.h/2);for(let j=0;j<f.h;j++)for(let i=0;i<f.w;i++){const k=j*f.w+i,a=f.a[k];if(!a)continue;const X=x+f.x+i,Y=y+f.y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const n=f.n[k],b=((f.k[k]>>3)/31*kt[n]*1.15+.12)*m,g=(f.k[k]&7)/7,p=(Y*W+X)*4,z=a>=224?a+256-224+(o.manto||0)*32:a;const r_=CR[z]*b*(1-g)+c[0]*g*e,g_=CG[z]*b*(1-g)+c[1]*g*e,b_=CB[z]*b*(1-g)+c[2]*g*e;px[p]+=(r_*255-px[p])*al;px[p+1]+=(g_*255-px[p+1])*al;px[p+2]+=(b_*255-px[p+2])*al;}}
  ponto(x,y,c,k=1){x=Math.round(x-this.cam[0]);y=Math.round(y-this.cam[1]);if(x<0||y<0||x>=this.W||y>=this.H)return;const p=(y*this.W+x)*4,q=this.px;q[p]+=(c[0]*255-q[p])*k;q[p+1]+=(c[1]*255-q[p+1])*k;q[p+2]+=(c[2]*255-q[p+2])*k;}
  pontoD(x,y,c,k,base){const X=Math.round(x-this.cam[0]),Y=Math.round(y-this.cam[1]);if(X<0||Y<0||X>=this.W||Y>=this.Hy)return;const p=Y*this.W+X;if(this.D[p]>base+1&&this.D[p]-Y-this.cam[1]>2)return;this.ponto(x,y,c,k);}
  pontoC(x,y,c,k){const X=Math.round(x-this.cam[0]),Y=Math.round(y-this.cam[1]);if(X<0||Y<0||X>=this.W||Y>=this.Hy)return;const p=Y*this.W+X;if(!this.A[p]||this.D[p]-Y-this.cam[1]>2)return;this.ponto(x,y,c,k);}
  mancharParede(x,y,r,el,k,base){const {W,H,K,A,D}=this,[cx,cy]=this.cam;x=Math.round(x-cx);y=Math.round(y-cy);const rr=Math.ceil(r);for(let j=-rr;j<=rr;j++)for(let i=-rr;i<=rr;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const p=Y*W+X;if(!A[p]||D[p]-Y-cy<3)continue;const d=(i*i+j*j)/(r*r)+(RU[((X+cx)*31+(Y+cy)*57)&4095]-.5)*.7;if(d>1)continue;const q=K[p]>>3;K[p]=(el===3?(d<.35?q*.25|0:Math.min(31,q*1.35)|0):el===2?Math.min(31,q*1.18)|0:q*(1-(el===1?.34:.62)*k*(1-d*.5))|0)<<3|(K[p]&7);}}
  // quem está escondido atrás de algo aparece como sombra pontilhada
  vultos(c){const q=this.px;for(const p of this.fant){const o=p*4;q[o]+=(c[0]-q[o])*.6;q[o+1]+=(c[1]-q[o+1])*.6;q[o+2]+=(c[2]-q[o+2])*.6;}}
  livre(x,y){x=Math.round(x-this.cam[0]);y=Math.round(y-this.cam[1]);if(x<0||y<0||x>=this.W||y>=this.H)return false;const p=y*this.W+x;return this.A[p]&&this.D[p]-y-this.cam[1]<2;}
  // aro no chão: vida por fora, fôlego por dentro
  aro(x,y,rx,ry,v,c,k=1){const n=Math.round(rx*4.6);for(let i=0;i<n;i++){const a=-Math.PI/2+i/n*6.2832,X=x+Math.cos(a)*rx,Y=y+Math.sin(a)*ry;if(!this.livre(X,Y))continue;this.ponto(X,Y,i/n<=v?c:[.10,.07,.12],i/n<=v?k:.55*k);}}
  // desfaz um boneco em pontos de luz
  esfarela(s,q,x,y,a,b,fn,o={}){const S=ART.s[s],f=S.f[q],X=x-(S.w>>1),Y=y-S.pe-(o.z||0);for(let c=0;c<f.a.length;c++){const g=f.a[c];if(!g)continue;const h=RU[(c*7+q*13)&4095];if(h>=a&&h<b){const i=c%f.w,j=(c/f.w)|0,k=g>=224?g+256+(o.cor||0)*32-224:g;fn(X+f.x+i,Y+f.y+j,CR[k],CG[k],CB[k]);}}}
  solta(p){if(this.part.length<(this.leve?420:1100))this.part.push(p);}
  luz(x,y,r,g,b,i=1){this.luzes.push([x,y,r*i,g*i,b*i]);}
  ilumina(fl,fs=.5,rampa){const {W,H,w,h,A,K,I,L,T}=this,[cx,cy]=this.cam,cl=CORLUZ[rampa||'fogo'],eb=this.brilho,pu=this.pulso;for(const a of I)a.fill(0);
    for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){let e=0;const p=(y*4+1)*W+x*4+1;if(p+W+2<A.length)e=(K[p]&7)+(K[p+2]&7)+(K[p+W+1]&7);const c=y*w+x;if(e&&A[p]){e*=.040*pu;I[0][c]+=e*eb[0];I[1][c]+=e*eb[1];I[2][c]+=e*eb[2];}
      if(fl){const gx=((x*4+2+cx)*fs)|0,gy=((y*4+2+cy)*fs)|0,gA=((y*4+2+cy+this.alt)*fs)|0;if(gx>0&&gy>0&&gx<fl.W&&gy<fl.H){const d=gy*fl.W+gx,F=gA<fl.H?Math.min(1.1,fl.q[0][gA*fl.W+gx]):0,l=fl.lava[d];if(F>.08){I[0][c]+=F*cl[0];I[1][c]+=F*cl[1];I[2][c]+=F*cl[2];}if(l>.1){I[0][c]+=l*.7;I[1][c]+=l*.22;I[2][c]+=l*.05;}const g=fl.gelo[d];if(g>.2){I[1][c]+=g*.03;I[2][c]+=g*.05;}}}}
    for(const [lx,ly,r,g,b] of this.luzes){const x=((lx-cx)/4)|0,y=((ly-cy)/4)|0;if(x<0||y<0||x>=w||y>=h)continue;const c=y*w+x;I[0][c]+=r;I[1][c]+=g;I[2][c]+=b;}this.luzes.length=0;
    const cx_=(s,d,r)=>{const k=1/(2*r+1);for(let y=0;y<h;y++){let a=0;const o=y*w;for(let i=-r;i<=r;i++)a+=s[o+Math.min(w-1,Math.max(0,i))];for(let x=0;x<w;x++){d[o+x]=a*k;a+=s[o+Math.min(w-1,x+r+1)]-s[o+Math.max(0,x-r)];}}},cy_=(s,d,r)=>{const k=1/(2*r+1);for(let x=0;x<w;x++){let a=0;for(let i=-r;i<=r;i++)a+=s[Math.min(h-1,Math.max(0,i))*w+x];for(let y=0;y<h;y++){d[y*w+x]=a*k;a+=s[Math.min(h-1,y+r+1)*w+x]-s[Math.max(0,y-r)*w+x];}}};
    for(let c=0;c<3;c++){const a=L[c];cx_(I[c],T,1);cy_(T,a,1);cx_(a,T,3);cy_(T,I[c],3);cx_(I[c],T,7);cy_(T,I[c],7);cx_(I[c],T,6);cy_(T,I[c],6);for(let i=0;i<a.length;i++)a[i]=a[i]*1.15+I[c][i]*5.2;}
    const g0=I[0],g1=I[1],g2=I[2];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=y*w+x,l=x?c-1:c,r=x<w-1?c+1:c,u=y?c-w:c,d=y<h-1?c+w:c,s=i=>g0[i]+g1[i]+g2[i];const a=s(r)-s(l),b=s(d)-s(u),m=Math.sqrt(a*a+b*b)+s(c)*.045+1e-5;this.gx[c]=a/m;this.gy[c]=b/m;}}
  // compõe a imagem final: luz + chão molhado/lava/gelo + fluidos
  ativa(fl,fs){const {at,w,h}=this,[cx,cy]=this.cam,ha=this.alt/4;at.fill(0);if(!fl)return;const q=fl.q,[a,b,c,d,e,f]=q,{lava,lama,gelo,poca,cinza,quei,umi,trin,tem,mar}=fl,W=fl.W,k=1/(fs*4),ox=cx/4,oy=cy/4,/* só as colunas e as linhas que caem na tela: num mapa grande quase tudo está fora */i0=Math.max(0,Math.floor((ox-1)/k-1.5)),i1=Math.min(W,Math.ceil((w+ox)/k+.5)+1),j0=Math.max(0,Math.floor((oy-1)/k-1.5)),j1=Math.min(fl.H,Math.ceil((h+oy+ha+1)/k+.5)+1);
    for(let j=j0;j<j1;j++){const y0=((j-.5)*k-oy)|0,y1=((j+1.5)*k-oy)|0;if(y1<0||y0-ha-1>=h)continue;const z0=Math.max(0,((j-.5)*k-oy-ha)|0),z1=Math.min(h-1,((j+1.5)*k-oy-ha)|0);for(let i=i0,p=j*W+i0;i<i1;i++,p++){if(mar&&!mar[p]&&!tem[p])continue;let m=0;if(a[p]>.03||b[p]>.04||c[p]>.03||d[p]>.03||e[p]>.04||f[p]>.04)m=1;if(mar?mar[p]:lava[p]>.05||lama[p]>.08||gelo[p]>.08||poca[p]>.10||cinza[p]>.04||quei[p]>.07||umi[p]>.08||trin[p]>.12)m|=2;if(!m)continue;const x0=Math.max(0,((i-.5)*k-ox)|0),x1=Math.min(w-1,((i+1.5)*k-ox)|0);if(m&1)for(let y=z0;y<=z1;y++)for(let x=x0;x<=x1;x++)at[y*w+x]|=1;if(m&2)for(let y=Math.max(0,y0);y<=Math.min(h-1,y1);y++)for(let x=x0;x<=x1;x++)at[y*w+x]|=2;}}}
  pinta(fl,fs=1,rampa='fogo'){
    this.ativa(fl,fs);const at=this.at;
    const {W,H,w,A,Nn:M,K,D,px,L,gx,gy,bl}=this,[cx,cy]=this.cam,t=this.t,R=RAMPAS[rampa],eb=this.brilho,pu=this.pulso,vz=this.vazio,es=this.escuro,[L0,L1,L2]=L,B0=bl[0],B1=bl[1],B2=bl[2];
    const q=fl&&fl.q,GW=fl?fl.W:0,GH=fl?fl.H:0,ALT=this.alt;
    for(let y=0;y<this.Hy;y++){const ly=(y+.5)/4,y0=ly|0,fy=ly-y0,o0=y0*w,sm=es?es(y+cy):1;const gyy=(y+cy+.5)*fs-.5,Y0=Math.floor(gyy),v=gyy-Y0,okY=fl&&Y0>=0&&Y0<GH-1,gya=(y+cy+ALT+.5)*fs-.5,YA=Math.floor(gya),va=gya-YA,okA=fl&&YA>=0&&YA<GH-1,ya=y+cy+ALT;
      const gy0=1-fy;let lr=0,lg=0,lb=0,dx=0,dy=0,sr=0,sg=0,sb=0,sx=0,sy=0,ac=0;
      for(let x=0;x<W;x++){const p=y*W+x,a=A[p];let r,g,b;
        if((x&3)===0){const c=o0+(x>>2),d=c+w;ac=at[c];const r0=L0[c]*gy0+L0[d]*fy,r1=L0[c+1]*gy0+L0[d+1]*fy,g0=L1[c]*gy0+L1[d]*fy,g1=L1[c+1]*gy0+L1[d+1]*fy,b0=L2[c]*gy0+L2[d]*fy,b1=L2[c+1]*gy0+L2[d+1]*fy,x0=gx[c]*gy0+gx[d]*fy,x1=gx[c+1]*gy0+gx[d+1]*fy,z0=gy[c]*gy0+gy[d]*fy,z1=gy[c+1]*gy0+gy[d+1]*fy;sr=(r1-r0)*.25;sg=(g1-g0)*.25;sb=(b1-b0)*.25;sx=(x1-x0)*.25;sy=(z1-z0)*.25;lr=r0+sr*.5;lg=g0+sg*.5;lb=b0+sb*.5;dx=x0+sx*.5;dy=z0+sy*.5;}else{lr+=sr;lg+=sg;lb+=sb;dx+=sx;dy+=sy;}
        let F=0,Q=0,V=0,P=0,AR=0,S=0,ch=-1,cv=-1;
        if(ac&&(okY||okA)){const gxx=(x+cx+.5)*fs-.5,X0=Math.floor(gxx);if(X0>=0&&X0<GW-1){const u=gxx-X0;if(okY){const e=Y0*GW+X0,e2=e+GW;ch=v>.5?(u>.5?e2+1:e2):(u>.5?e+1:e);}
          if(ac&1&&okA&&!(ALT&&a&&D[p]>ya+1&&D[p]-y-cy>2)){const e=YA*GW+X0,e2=e+GW,a0=(1-u)*(1-va),a1=u*(1-va),a2=(1-u)*va,a3=u*va;cv=va>.5?(u>.5?e2+1:e2):(u>.5?e+1:e);F=q[0][e]*a0+q[0][e+1]*a1+q[0][e2]*a2+q[0][e2+1]*a3,Q=q[1][e]*a0+q[1][e+1]*a1+q[1][e2]*a2+q[1][e2+1]*a3,V=q[4][e]*a0+q[4][e+1]*a1+q[4][e2]*a2+q[4][e2+1]*a3,P=q[3][e]*a0+q[3][e+1]*a1+q[3][e2]*a2+q[3][e2+1]*a3,AR=q[2][e]*a0+q[2][e+1]*a1+q[2][e2]*a2+q[2][e2+1]*a3,S=q[5][e]*a0+q[5][e+1]*a1+q[5][e2]*a2+q[5][e2+1]*a3;}}}
        const by=BY[(y&3)<<2|(x&3)];
        if(!a){r=vz[0]/255+lr*.02;g=vz[1]/255+lg*.02;b=vz[2]/255+lb*.03;const st=RU[((x+cx)*31+(y+cy)*197)&4095];if(this.estrelas&&st>.9965){const k=.3+.3*Math.sin(t*1.3+st*9e3);r+=k*.7;g+=k*.6;b+=k;}}
        else{const n=M[p],kk=K[p],i=kk>>3,e=kk&7;let ar=CR[a],ag=CG[a],ab=CB[a];
          const nd=NX[n]*dx-NY[n]*dy,dl=.42+.30*NZ[n]+(nd>0?nd*1.15:nd*.36);
          let br=B0[i]*sm,bg=B1[i]*sm,bb=B2[i]*sm;let er=0,eg=0,ebx=0;
          if(ac&2&&ch>=0&&D[p]-y-cy<2){ // chão marcado pelos feitiços
            const cz=fl.cinza[ch],po=fl.poca[ch],la=fl.lava[ch],lm=fl.lama[ch],ge=fl.gelo[ch],X=x+cx,Y=y+cy;
            const qu=fl.quei[ch],uv=fl.umv,um=uv&&uv[ch]>fl.umi[ch]?uv[ch]:fl.umi[ch],tn=fl.trin[ch];if(tn>.12){const z=ruido(X*.17+3,Y*.21+8),z2=ruido(X*.30+40,Y*.36+1);if(Math.abs(z-.5)<.030*tn+.012||tn>.5&&Math.abs(z2-.5)<.022*tn){ar*=.30;ag*=.28;ab*=.32;}else if(tn>.3&&Math.abs(z-.5)<.030*tn+.034){ar*=1.16;ag*=1.14;ab*=1.12;}}
            if(qu>.07){const k=Math.min(.74,qu*1.05)*(.60+.55*ruido(X*.35,Y*.42))+by*.10;ar*=1-k*.92;ag*=1-k;ab*=1-k*.96;if(qu>.6&&RU[(X*13+Y*71)&4095]>.985){er+=.4;eg+=.14;}}
            if(um>.08){const k=Math.min(.5,um*.62);ar*=1-k*.66;ag*=1-k*.52;ab*=1-k*.24;const sp=ruido(X*.19+t*.25,Y*.33);if(um>.35&&sp>.72){er+=.05+lr*.2;eg+=.07+lg*.2;ebx+=.11+lb*.22;}}
            if(cz>.05){const k=1-Math.min(.55,cz*.6)*(.7+.3*ruido(X*.4,Y*.4));ar*=k;ag*=k;ab*=k*.98;}
            if(po>.12){const k=Math.min(.6,po*.8);ar*=1-k*.62;ag*=1-k*.42;ab*=1-k*.18;const sp=ruido(X*.23+t*.6,Y*.30-t*.4);if(sp>.70&&po>.3){er+=.10+lr*.25;eg+=.14+lg*.25;ebx+=.20+lb*.25;}}
            if(lm>.10){const k=Math.min(1,lm*1.8+by*.4),z=.75+.5*ruido(X*.35,Y*.5);ar+=(.27*z-ar)*k;ag+=(.18*z-ag)*k;ab+=(.11*z-ab)*k;if(ruido(X*.5+9,Y*.6)>.78){er+=.05;eg+=.045;ebx+=.04;}}
            if(ge>.10){const z=ruido(X*.32,Y*.42),h=ruido(X*.11+4,Y*.13),k=Math.min(.92,ge*1.7+by*.3);const cr=Math.abs(z-.5)<.05?1.3:.86+.25*h;ar+=(.62*cr-ar)*k;ag+=(.82*cr-ag)*k;ab+=(.98*cr-ab)*k;}
            if(la>.10){const z=ruido(X*.16+t*.12,Y*.20-t*.10)*.65+ruido(X*.42-t*.2,Y*.46)*.35,m=la*1.25+by*.12-(z*.75);if(m>.0){const h=m+.10*Math.sin(t*2+z*9);const c2=h>.62?[1.1,.82,.36]:h>.42?[1.05,.52,.14]:h>.22?[.82,.26,.07]:[.38,.10,.06];r=c2[0];g=c2[1];b=c2[2];const o=p*4;px[o]=r*255;px[o+1]=g*255;px[o+2]=b*255;px[o+3]=255;if(F<.12&&V<.05&&Q<.1)continue;er=r;eg=g;ebx=b;ar=ag=ab=0;}else{ar*=.35;ag*=.28;ab*=.28;}}
          }
          r=ar*(br+lr*dl)+er;g=ag*(bg+lg*dl)+eg;b=ab*(bb+lb*dl)+ebx;
          if(e){const k=e/7*pu*(.82+.18*Math.sin(t*2.1+(x+y+cy)*.05));r+=eb[0]*k;g+=eb[1]*k;b+=eb[2]*k;}}
        if(AR>.05){const h=AR*2.3+by*.05,k=h<.14?0:h<.30?.13:h<.55?.20:.28;r+=(.80+lr*.2-r)*k;g+=(.94+lg*.2-g)*k;b+=(.94+lb*.2-b)*k;}
        if(P>.04){const X=x+cx,Y=y+cy,z=ruido(X*.20+Y*.04-t*2.2,Y*.34-t*1.1),h=P*(.74+.5*z)+by*.06;if(h>.09){const k=h>.70?.94:h>.40?.84:h>.20?.62:.32,s=h>.70?(z>.55?1:.84):h>.40?(z>.5?.80:.64):.54;r+=(.90*s+lr*.14-r)*k;g+=(.67*s+lg*.12-g)*k;b+=(.37*s+lb*.08-b)*k;}}
        if(Q>.05){const h=Q+by*.08;if(h>.08){const z=ruido((x+cx)*.33+t*2,(y+cy)*.33-t*3);let c0,c1,c2,k;if(h>.62&&z>.55){c0=.90;c1=.98;c2=1;k=.95;}else if(h>.42){c0=.42;c1=.74;c2=.98;k=.90;}else if(h>.22){c0=.22;c1=.50;c2=.86;k=.84;}else{c0=.12;c1=.30;c2=.62;k=.62;}const s=.72+Math.min(.5,lr*.25);r+=(c0*s-r)*k;g+=(c1*(.72+lg*.25)-g)*k;b+=(c2*(.78+lb*.2)-b)*k;}}
        if(S>.05){const h=Math.min(.72,S*.8+by*.1);if(h>0){const s=.16+lr*.16;r+=(s-r)*h;g+=(s*.92-g)*h;b+=(s*1.02-b)*h;}}
        if(V>.05){const X=x+cx,Y=y+cy,z=ruido(X*.10,Y*.10-t*.8)*.6+ruido(X*.27+t*.5,Y*.27)*.4,h=V*(.62+.76*z)+by*.05;if(h>.10){const cl=ruido(X*.10-.5,Y*.10-t*.8-.6)*.6+ruido(X*.27+t*.5,Y*.27-.5)*.4,lz=z-cl;const k=h>.62?.96:h>.36?.86:h>.20?.62:.34,s=h>.36?(lz>.03?1:lz>-.05?.86:.70):.74;r+=(s*.96+lr*.10-r)*k;g+=(s*.97+lg*.08-g)*k;b+=(s*1.04+lb*.08-b)*k;}}
        if(F>.04){const h=F+by*.05;if(h>=.05){let i=0;while(i<R.length-1&&h>=R[i+1][0])i++;const e=R[i],k=i==0?.42:i==1?.78:1;r+=(e[1]-r)*k;g+=(e[2]-g)*k;b+=(e[3]-b)*k;}}
        const o=p*4;px[o]=r*255;px[o+1]=g*255;px[o+2]=b*255;px[o+3]=255;}}
  }
  particulas(dt,fl,fs){const [cx,cy]=this.cam,{W,H,px}=this;let n=0;for(const p of this.part){p.v-=dt;if(p.v<=0)continue;this.part[n++]=p;if(p.puxa){const dx=p.puxa[0]-p.x,dy=p.puxa[1]-p.y,d=Math.hypot(dx,dy)+.1;p.vx+=(dx/d*p.fo-dy/d*p.gi)*dt;p.vy+=(dy/d*p.fo+dx/d*p.gi)*dt;p.vx*=.90;p.vy*=.90;if(d<5)p.v=0;}
      if(fl&&p.arr){const c=(((p.y+this.alt)*fs)|0)*fl.W+((p.x*fs)|0);if(c>0&&c<fl.n){p.vx+=(fl.u[c]*30/fs-p.vx)*p.arr;p.vy+=(fl.v[c]*30/fs-p.vy)*p.arr;}}
      p.vy+=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const x=Math.round(p.x-cx),y=Math.round(p.y-cy),s=p.s||1;if(p.risco){const n=Math.min(9,Math.hypot(p.vx,p.vy)*p.risco|0);for(let i=1;i<=n;i++)this.ponto(p.x-p.vx*p.risco*i/n,p.y-p.vy*p.risco*i/n,[p.r,p.gg,p.b],Math.min(1,p.v*(p.f||4))*(1-i/(n+1))*.8);}if(p.l)this.luz(p.x,p.y,p.r,p.gg,p.b,p.l*Math.min(1,p.v*2));for(let j=0;j<s;j++)for(let i=0;i<s;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const o=(Y*W+X)*4,k=Math.min(1,p.v*(p.f||4));px[o]+=(p.r*255-px[o])*k;px[o+1]+=(p.gg*255-px[o+1])*k;px[o+2]+=(p.b*255-px[o+2])*k;}}this.part.length=n;}
  larg(t,f='m'){let w=0;for(const c of t)w+=(ART.f[f].g[c]||ART.f[f].g['?'])[0];return w;}
  texto(t,x,y,cor=[245,236,214],o={}){const F=ART.f[o.f||'m'],{W,H,px}=this,al=o.a??1;if(o.meio)x-=this.larg(t,o.f)/2;x=Math.round(x);y=Math.round(y);const P=(X,Y,c,k)=>{if(X<0||Y<0||X>=W||Y>=H)return;const p=(Y*W+X)*4;px[p]+=(c[0]-px[p])*k;px[p+1]+=(c[1]-px[p+1])*k;px[p+2]+=(c[2]-px[p+2])*k;};const so=[10,7,14];
    for(let ps=0;ps<2;ps++){let X=x;for(const c of t){const g=F.g[c]||F.g['?'];g[1].forEach((r,j)=>{for(let i=0;r>>i;i++)if(r>>i&1){if(ps)P(X+i-1,y+j,cor,al);else if(!o.liso)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])P(X+i-1+a,y+j+b,so,al);}});X+=g[0];}}}
  // some e aparece em pontilhado, não em degradê
  apaga(k,cor=[8,6,14]){if(k<=0)return;const {px,W,H}=this;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(BY[(y&3)<<2|(x&3)]+.48<k*1.02){const p=(y*W+x)*4;px[p]=cor[0];px[p+1]=cor[1];px[p+2]=cor[2];}}
  // a tela tem o tamanho do desenho, e quem amplia é o próprio aparelho. as linhas finas ficam numa folha parada por cima, pintada uma vez só
  mostra(){const {cv,W,H,w,h,L,px}=this;if(cv.width!==W||cv.height!==H||!this.ctx){cv.width=W;cv.height=H;this.ctx=cv.getContext('2d',{alpha:false});this.sai=this.ctx.createImageData(W,H);this.s32=new Uint32Array(this.sai.data.buffer);this.p32=new Uint32Array(px.buffer);this.lin=[0,1,2].map(()=>new Float32Array(w));this.folha();}if((this.nm=(this.nm||0)+1)%45===0)this.folha();
    const [a,b,c]=L,[ra,rb,rc]=this.lin,{s32,p32}=this,lw=W/4;let p=0;for(let y=0;y<H;y++){const gy=Math.max(0,(y+.5)/4-.5),y0=gy|0,f=gy-y0,o0=y0*w,o1=Math.min(h-1,y0+1)*w;let mx=0;for(let i=0;i<w;i++){const A=a[o0+i]+(a[o1+i]-a[o0+i])*f,B=b[o0+i]+(b[o1+i]-b[o0+i])*f,C=c[o0+i]+(c[o1+i]-c[o0+i])*f;ra[i]=A>3.64?86.7:A*23.8;rb[i]=B>3.86?86.7:B*22.44;rc[i]=C>3.64?86.7:C*23.8;const m=ra[i]+rb[i]+rc[i];if(m>mx)mx=m;}
      if(mx<1.2){s32.set(p32.subarray(p,p+W),p);p+=W;continue;}
      for(let x=0;x<W;x++,p++){const gx=x<2?0:(x+.5)/4-.5,i=gx|0,t=gx-i,q=p*4;let r=px[q]+ra[i]+(ra[i+1]-ra[i])*t,g=px[q+1]+rb[i]+(rb[i+1]-rb[i])*t,v=px[q+2]+rc[i]+(rc[i+1]-rc[i])*t;s32[p]=0xff000000|(v>255?255:v)<<16|(g>255?255:g)<<8|(r>255?255:r);}}
    void lw;this.ctx.putImageData(this.sai,0,0);}
  // a folha das linhas: do tamanho da tela na mão, refeita só quando ela muda
  folha(){const {cv,W,H}=this,cw=cv.clientWidth,ch=cv.clientHeight;if(!cw||cw===this.fw&&ch===this.fh)return;this.fw=cw;this.fh=ch;let l=document.getElementById('linhas');if(!l){l=document.createElement('canvas');l.id='linhas';l.style.position='absolute';/* fora da fila, senão empurra a tela */cv.parentNode?.appendChild(l);}const d=Math.min(4,devicePixelRatio||1),pw=l.width=Math.round(cw*d),ph=l.height=Math.round(ch*d),e=pw/W,g=Math.max(1,Math.round(e/6));l.style.cssText=`position:absolute;left:${cv.offsetLeft}px;top:${cv.offsetTop}px;width:${cw}px;height:${ch}px;max-width:none;pointer-events:none`;if(e<2)return;const x=l.getContext('2d');x.fillStyle='rgba(6,3,10,.20)';for(let y=1;y<=H;y++)x.fillRect(0,Math.round(y*e)-g,pw,g);if(e>3){x.fillStyle='rgba(6,3,10,.07)';for(let i=1;i<=W;i++)x.fillRect(Math.round(i*e)-g,0,g,ph);}}
}
// direção (vetor) -> [coluna 0..4, espelhado]
function lado(dx,dy){let k=Math.round(Math.atan2(dx,dy)/(Math.PI/4));return[Math.abs(k),k<0];}
window.Palco=Palco;window.Arte={carrega:async p=>{await carrega(p);paleta();return ART;},get a(){return ART;},manto,MANTOS,lado,ruido,RU};
})();
