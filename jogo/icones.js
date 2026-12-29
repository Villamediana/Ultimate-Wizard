// ÍCONES — um desenho pequeno para cada forma de cada magia: a árvore mostra o que já se tem e o que vem depois.
(function(){
'use strict';
const F=window.Formas,EN=window.Encanto,{AG,VE}=EN,TAU=Math.PI*2,C=F.COR,VERDE=[.46,1,.66],BR=[1,1,1];
const bola=(pt,x,y,r,c)=>{for(let j=-Math.ceil(r);j<=r;j++)for(let i=-Math.ceil(r);i<=r;i++){const d=Math.hypot(i,j)/r;if(d>1.02)continue;pt(x+i,y+j,d>.82?c.b:i+j<-r*.55?c.e:i+j<r*.3?c.d:c.c);}};
const cauda=(pt,x,y,ux,uy,r,l,c)=>{for(let i=1;i<=l;i++){const w=r*(1-i/(l+1));for(let j=-Math.ceil(w);j<=w;j++)if(Math.abs(j)<=w)pt(x-ux*(r*.6+i)-uy*j,y-uy*(r*.6+i)+ux*j,i<l*.4?c.d:i<l*.7?c.c:c.b);}};
const mais=(pt,x,y,r,c,e)=>{for(let i=-r;i<=r;i++)for(let w=-(r>3?1:0);w<=(r>3?1:0);w++){pt(x+i,y+w,w<0||i<0?e:c);pt(x+w,y+i,w<0||i<0?e:c);}};
const traco=(pt,p,c,g=0)=>{for(let k=1;k<p.length;k++){const [a,b]=p[k-1],[u,v]=p[k],n=Math.ceil(Math.max(Math.abs(u-a),Math.abs(v-b)));for(let i=0;i<=n;i++){const x=a+(u-a)*i/n,y=b+(v-b)*i/n;pt(x,y,c);if(g)pt(x+1,y,c);}}};
const roda=(pt,x,y,r,n,c,s=1)=>{for(let q=0;q<n;q++)for(let i=0;i<14;i++){const u=i/14,a=q*TAU/n+u*2.1*s,w=r*(.35+.65*u);for(let z=0;z<2;z++)pt(x+Math.cos(a)*(w-z),y+Math.sin(a)*(w-z),u>.7?c.b:u>.35?c.c:z?c.e:c.d);}pt(x,y,c.e);};
const poco=(pt,x,y,r,n)=>{const ry=r*.72;for(let j=-Math.ceil(ry);j<=ry;j++)for(let i=-Math.ceil(r);i<=r;i++){const d=Math.hypot(i/r,j/ry);if(d>1)continue;const s=Math.sin(n*Math.atan2(j/ry,i/r)+Math.log(d+.12)*4.6);pt(x+i,y+j,d<.2?AG.a:d>.88?AG.d:s>.55?AG.e:s>.05?AG.c:AG.b);}};
const funil=(pt,x,y,h,l)=>{for(let j=0;j<h;j++){const w=.8+Math.pow(j/h,1.2)*l,o=Math.sin(j*.7)*.8;for(let i=-Math.ceil(w);i<=w;i++)if(Math.abs(i)<=w)pt(x+i+o,y-j,(i+j*2+20)%5<2?VE.e:Math.abs(i)>w-1?VE.b:VE.c);}};
const espigao=(pt,x,y,h,c)=>{for(let j=0;j<h;j++){const w=(1-j/h)*h*.32;for(let i=-Math.ceil(w);i<=w;i++)if(Math.abs(i)<=w)pt(x+i,y-j,i<-w*.2?c.e:i<w*.4?c.c:c.b);}};
const raio=(pt,x,y,e,c=[.62,.95,1])=>{traco(pt,[[x+2*e,y-6*e],[x-2*e,y-.5*e],[x+1.6*e,y-.5*e],[x-2*e,y+6*e]],c,e>.8?1:0);traco(pt,[[x+2*e,y-6*e],[x-2*e,y-.5*e]],BR);};
const escudo=(pt,x,y,n,c)=>{const r=5.6;for(let a=0;a<44;a++){const g=a/44*TAU;if(n<2&&Math.cos(g)<.1)continue;pt(x+Math.cos(g)*r,y+Math.sin(g)*r,c.d);if(n>1)pt(x+Math.cos(g)*(r-1),y+Math.sin(g)*(r-1),c.b);}for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++)pt(x+i,y+j,j<0?c.e:c.c);if(n>2)for(const s of [-1,1])for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(!(i&&j))pt(x+s*6+i,y+s*2+j,c.e);if(n>3)for(const s of [-1,1])traco(pt,[[x+s*3,y-3],[x+s*4,y-4]],BR);if(n>4)for(let a=0;a<8;a++){const g=a/8*TAU+.4;pt(x+Math.cos(g)*7.6,y+Math.sin(g)*7.6,c.e);}};
const fig=(pt,g,c,x,y,ux,uy,e)=>F.figura(pt,g,c,x,y,ux,uy,{e});
const T=[
 (p,x,y,n)=>n<3?(cauda(p,x+2,y,1,0,n<2?2.2:3.6,n<2?5:6,C.fogo),bola(p,x+2,y,n<2?2.4:4,C.fogo)):n<4?(fig(p,'serpente','fogo',x,y-3,1,0,.72),fig(p,'serpente','fogo',x,y+4,1,0,.72)):fig(p,'dragao',n>4?'azul':'fogo',x,y,1,0,.60),
 (p,x,y,n)=>n<3?(cauda(p,x+1,y,1,0,n<2?2:3,n<2?4:4,AG),bola(p,x+2,y,n<2?2.6:4.8,AG)):n<4?EN.lamina(p,x+4,y,1,0,7,4,1.15,AG):n<5?(EN.lamina(p,x,y,1,0,6,2.6,1.05,AG),EN.lamina(p,x+6,y,1,0,8,4,1.05,AG)):(()=>{for(let i=-7;i<=3;i++){const o=Math.sin(i*.8)*1.8;for(let w=-2;w<=2;w++)p(x+i,y+o+w,Math.abs(w)>1?AG.b:(i+w+20)%3?AG.c:AG.e);}EN.lamina(p,x+7,y+.5,1,0,6.5,3.4,1.25,AG);})(),
 (p,x,y,n)=>n<3?EN.lamina(p,x+3,y,1,0,n<2?5:7.4,n<2?1.8:2.8,1.15,VE):n<4?(EN.lamina(p,x+1,y-2,1,0,6,2.4,1,VE),EN.lamina(p,x+5,y+2,1,0,6,2.4,1,VE)):(EN.disco(p,x,y,n>4?6.8:5.6,n>4?5:3,.13,VE),n>4&&(traco(p,[[x-7,y-5],[x-4,y-6],[x-3,y-3]],[1,1,.7]),traco(p,[[x+3,y+3],[x+5,y+6],[x+7,y+5]],[1,1,.7]))),
 (p,x,y,n)=>n<2?bola(p,x,y,3.6,C.terra):n<3?fig(p,'punho','terra',x,y,1,0,.95):n<4?fig(p,'cristal','cristal',x,y,1,0,.95):n<5?fig(p,'carneiro','terra',x,y,1,0,.70):fig(p,'touro','magma',x,y,1,0,.70),
 (p,x,y,n)=>n<4?roda(p,x,y,[0,4,6,6.6][n],[0,2,2,3][n],C.fogo):(roda(p,x-3.4,y-2,4,3,n>4?C.azul:C.fogo),roda(p,x+3.4,y+2,4,3,n>4?C.azul:C.fogo,-1)),
 (p,x,y,n)=>{poco(p,x,y+(n>3?2:0),[0,4.2,6,6.6,7,7.4][n],n<3?2:3);if(n===3)EN.lamina(p,x+5,y-4,.5,-.8,5,2.2,1.1,AG);if(n>3)for(const [d,h] of n>4?[[-4,8],[4,7],[0,10]]:[[-3,7],[4,7]])for(let j=0;j<h;j++){p(x+d,y+1-j,j>h-3?AG.e:AG.d);p(x+d+1,y+1-j,j>h-3?AG.e:AG.b);}},
 (p,x,y,n)=>n===4?(funil(p,x-3,y+5,10,3),funil(p,x+4,y+6,11,3)):(funil(p,x,y+6,[0,8,11,13,0,13][n],[0,3,4.4,5.4,0,6][n]),n>4&&raio(p,x+3,y+1,.8,[1,1,.6])),
 (p,x,y,n)=>{const c=n>4?C.magma:C.terra;for(const [d,h] of [[],[[0,8]],[[0,12]],[[-3,9],[3,12]],[[-5,8],[0,12],[5,9]],[[-5,9],[0,13],[5,10]]][n])espigao(p,x+d,y+5,h,c);for(let i=-7;i<=7;i++)p(x+i,y+6,n>4?(i&1?[1,.72,.2]:[.94,.36,.08]):C.terra.b);},
 (p,x,y,n)=>{const l=[[],[[1,2,2.6]],[[1,2,4]],[[-3,3,2.4],[4,4,2.4],[1,-2,2.4]],[[-4,3,2.6],[4,4,2.6],[1,-2,3]],[[-4,4,2.4],[1,5,2.4],[5,1,2.4],[-1,-2,2.4],[4,-4,2]]][n];for(const [a,b,r] of l){const c=n>4?C.azul:C.fogo;cauda(p,x+a,y+b,-.55,.83,r,4,c);bola(p,x+a,y+b,r,c);}},
 (p,x,y,n)=>{if(n===4)for(let a=0;a<40;a++){const g=a/40*TAU;for(const k of [1,.75])p(x+Math.cos(g)*7*k,y+5+Math.sin(g)*2.4*k,k<1?AG.c:AG.d);}if(n===5)for(let a=0;a<46;a++){const g=a/46*TAU;p(x+Math.cos(g)*7,y+Math.sin(g)*7,a%5?AG.d:BR);}mais(p,x,y-(n===4?1:0),n<2?3:n>4?4:5,VERDE,BR);if(n===3)for(const [a,b] of [[-6,-5],[6,-4],[5,6],[-6,5]])mais(p,x+a,y+b,1,VERDE,BR);},
 (p,x,y,n)=>{for(const [d,e] of [[],[[0,.8]],[[0,1.1]],[[0,1.1]],[[-3,1],[4,1]],[[-5,.9],[0,1.15],[5,.9]]][n])raio(p,x+d,y,e);if(n===3){traco(p,[[x-1,y],[x-5,y+3],[x-6,y+6]],[.62,.95,1]);traco(p,[[x+1,y],[x+5,y-1],[x+6,y+3]],[.62,.95,1]);}},
 (p,x,y,n)=>{const q=[0,2,3,4,4,5][n];if(n>4)for(let a=0;a<30;a++){const g=a/30*TAU;p(x+Math.cos(g)*4,y+Math.sin(g)*4,[1,.66,.22]);}for(let j=-3;j<=3;j++)for(let i=-1;i<=1;i++)p(x+i,y+j,C.terra.b);for(let a=0;a<q;a++){const g=a/q*TAU-1.57;bola(p,x+Math.cos(g)*5,y+Math.sin(g)*5,2.2,C.terra);if(n>3)for(let i=3;i<5;i++)p(x+Math.cos(g)*(4.4+i),y+Math.sin(g)*(4.4+i),C.terra.e);}},
 (p,x,y,n)=>escudo(p,x,y,n,n>4?C.azul:C.fogo),(p,x,y,n)=>escudo(p,x,y,n,AG),(p,x,y,n)=>escudo(p,x,y,n,VE),
 (p,x,y,n)=>n===3?(fig(p,'punho','terra',x-3,y+1,0,-1,.68),fig(p,'punho','terra',x+4,y-1,0,-1,.68)):fig(p,'punho',n>4?'magma':'terra',x,y,0,-1,[0,.70,.92,0,1.12,1.12][n])];
// as magias que só existem no Cooperativo
const ponta=(pt,x,y,l,c)=>{for(let i=-l;i<=5;i++){const w=i>0?(5-i)*.7:.4;for(let j=-Math.ceil(w);j<=w;j++)if(Math.abs(j)<=w+.2)pt(x+i,y+j,i>2?BR:i>0?c.e:i>-l*.5?c.d:c.b);}};
const cora=(pt,x,y,r,c)=>{for(let j=-Math.ceil(r);j<=Math.ceil(r*1.2);j++)for(let i=-Math.ceil(r*1.2);i<=r*1.2;i++){const X=i/r,Y=-j/r+.2,d=Math.pow(X*X+Y*Y-.62,3)-X*X*Y*Y*Y;if(d<=0)pt(x+i,y+j,i<-r*.2&&j<-r*.1?c.e:Math.pow(X*X+Y*Y-.42,3)-X*X*Y*Y*Y>0?c.b:c.d);}};
const vaga=(pt,x,y,w,h,c)=>{for(let i=-w;i<=w;i++){const u=(i+w)/(2*w),H=h*Math.pow(Math.sin(u*2.7),1.2);for(let j=0;j<=H;j++)pt(x+i,y-j,j>H-1.6?BR:j>H-3?c.e:(i+j)%4?c.c:c.d);}for(let a=0;a<9;a++){const g=-1.2+a*.42;pt(x+w*.45+Math.cos(g)*h*.36,y-h*.72+Math.sin(g)*h*.36,BR);}};
const floco=(pt,x,y,r,c)=>{for(let a=0;a<6;a++){const g=a*1.0472;for(let i=0;i<=r;i++)pt(x+Math.cos(g)*i,y+Math.sin(g)*i,i<r*.4?BR:c.e);for(const s of [-.7,.7])for(let i=0;i<r*.36;i++)pt(x+Math.cos(g)*r*.6+Math.cos(g+s)*i,y+Math.sin(g)*r*.6+Math.sin(g+s)*i,c.d);}};
const homem=(pt,x,y,e,c)=>{const r=(a,b,w,h,k)=>{for(let j=0;j<h*e;j++)for(let i=0;i<w*e;i++)pt(x+a*e+i,y+b*e+j,j<1||i<1?c.e:k);};r(-3,-2,6,5,c.c);r(-2,-6,4,4,c.d);r(-5.4,-1.6,2.2,5,c.b);r(3.2,-1.6,2.2,5,c.b);r(-2.6,3,2,3,c.b);r(.8,3,2,3,c.b);for(const s of [-1,.6])pt(x+s*e,y-4*e,[1,.86,.4]);};
Object.assign(T,{
 20:(p,x,y,n)=>{const c=n>4?C.azul:C.fogo;for(const d of n>3?[-4.5,0,4.5]:[0])ponta(p,x+(n>3?2:1),y+d,[0,5,8,9,7,8][n],c);},
 21:(p,x,y,n)=>{if(n===4)vaga(p,x-4,y+1,4,6,AG);vaga(p,x+(n===4?3:0),y+5,[0,4,5.4,6.6,5,7.4][n],[0,5,7,9,8,12][n],AG);},
 22:(p,x,y,n)=>{for(let q=0;q<Math.min(4,n+1);q++){const X=x+5-q*3.6,k=[VE.e,VE.d,VE.c,VE.b][q];traco(p,[[X-3,y-5],[X+1,y],[X-3,y+5]],k,q<1?1:0);}if(n>4)raio(p,x-1,y,.8,[1,1,.6]);},
 23:(p,x,y,n)=>{for(const [d,h,v] of [[],[[0,7,1]],[[-2,8,-1],[2,9,1]],[[-4,8,-1],[0,11,1],[4,8,1]],[[-5,9,-1],[-1,12,1],[3,10,-1],[6,7,1]],[[-6,9,-1],[-3,12,1],[0,14,-1],[3,12,1],[6,9,1]]][n])for(let j=0;j<h;j++){const o=Math.sin(j*.7*v)*1.6;p(x+d+o,y+6-j,j>h-3?[.52,.86,.40]:C.terra.d);p(x+d+o+1,y+6-j,j>h-3?[.30,.62,.28]:C.terra.b);if(n>3&&j%4===2)p(x+d+o+2*v,y+6-j,[1,.9,.7]);}},
 24:(p,x,y,n)=>{const c=n>4?C.azul:C.fogo;if(n>2)for(let a=0;a<30;a++){const g=a/30*TAU;p(x+Math.cos(g)*7.4,y+Math.sin(g)*7.4,a%3?c.b:c.e);}cora(p,x,y,[0,3,4,4,4.6,5.2][n],c);},
 25:(p,x,y,n)=>{floco(p,x,y,[0,4,5,6.4,6.4,7.4][n],AG);if(n>3)for(let a=0;a<6;a++){const g=a*1.0472+.52;p(x+Math.cos(g)*6.6,y+Math.sin(g)*6.6,BR);if(n>4)p(x+Math.cos(g)*5,y+Math.sin(g)*5,AG.d);}},
 26:(p,x,y,n)=>{const r=[0,4,5,6,6.8,7.6][n];roda(p,x,y,r,2+(n>2?1:0),VE,-1);for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<(n>2?6:3))p(x+i,y+j,[.05,.04,.10]);if(n>4)raio(p,x,y,.6,[1,1,.6]);},
 27:(p,x,y,n)=>homem(p,x,y,[0,.75,.95,1.1,1.25,1.4][n],n>4?C.magma:C.terra)});
// g: quanto da cor aparece (1 inteiro, 0 só a silhueta)
window.Icone=(P,i,n,x,y,g=1,cor=[.30,.25,.36])=>{T[i]((a,b,c,k=1)=>P.ponto(a+P.cam[0],b+P.cam[1],g>=1?c:c.map((v,z)=>v*g+cor[z]*(1-g)*(.55+.6*(c[0]+c[1]+c[2])/3)),k),x,y,n);};
})();
