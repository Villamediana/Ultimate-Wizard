// EFEITOS — o que nasce em volta dos elementos: cristais, bolhas, faíscas, riscos de vento, anéis.
(function(){
'use strict';
const N=window.Nucleo,R=Math.random;let FIG=null;
const G=t=>t.trim().split('\n').map(l=>l.trim());
const CRI=[G(`
...k....
..kWk...
..kWLk..
.kWLLk..
.kWLMk..
.kLLMkk.
kkLLMWLk
kWkLMLMk
kLMLMLMk
.kkkkkk.`),G(`
..k..
.kWk.
.kLk.
kWLMk
kLLMk
.kkk.`),G(`
....k.....
...kWk.k..
...kWLkWk.
.k.kLLkLk.
kWkkLMkLk.
kLkWLMLMLk
kLMLLMLMMk
.kkkkkkkk.`),G(`
.....k..
....kWk.
...kWLk.
.k.kLLMk
kWkkLLMk
kLMkLMMk
.kkkkkk.`)];
function figs(P){const c={k:P.extra(0,.10,.20,.42),W:P.extra(1,1,1,1),L:P.extra(2,.66,.88,1),M:P.extra(3,.34,.62,.94)};return CRI.map(g=>{const h=g.length,w=Math.max(...g.map(l=>l.length)),d=new Uint16Array(w*h);g.forEach((l,y)=>[...l].forEach((q,x)=>{if(q!=='.')d[y*w+x]=c[q];}));return{w,h,d};});}
class Efeitos{
  constructor(){this.cr=[];this.bo=[];this.an=[];this.ra=[];}
  limpa(){this.cr=[];this.bo=[];this.an=[];this.ra=[];}
  anel(x,y,r,c,v=.45){this.an.push({x,y,r,c,v,t:0});}
  racha(x,y){const l=[];for(let i=0;i<7;i++){let a=i/7*6.283+R()*.6,X=0,Y=0;const p=[];for(let k=0;k<4+R()*5;k++){X+=Math.cos(a)*1.6;Y+=Math.sin(a)*1.1;a+=(R()-.5)*1.1;p.push([X,Y]);}l.push(p);}this.ra.push({x,y,l,v:6});if(this.ra.length>8)this.ra.shift();}
  // área em células da física; E = pixels por célula
  passo(P,f,[x0,y0,x1,y1],n=260,E=2){FIG=FIG||figs(P);const W=f.W,[F,A,V,T,S]=f.q;x0=Math.max(1,x0);y0=Math.max(1,y0);x1=Math.min(f.W-2,x1);y1=Math.min(f.H-2,y1);
    for(let i=0;i<n;i++){const x=(x0+R()*(x1-x0))|0,y=(y0+R()*(y1-y0))|0,c=y*W+x,u=f.u[c]*30*E,v=f.v[c]*30*E,X=x*E+R()*E,Yc=y*E+R()*E,Y=Yc-(P.alt||0);
      if(F[c]>.28){const az=F[c]>1.12;if(R()<.42)P.solta({x:X,y:Y,vx:u*.8,vy:v*.8-10,v:.3+R()*.7,r:az?.75:1,gg:az?.92:.62+R()*.34,b:az?1:.22,arr:.05,g:-26,f:3,l:.05,s:R()<.2?2:1});}
      else if(F[c]>.07&&R()<.16)P.solta({x:X,y:Y,vx:u*.3,vy:v*.3-12,v:.5+R()*.6,r:.20,gg:.14,b:.18,f:1.6,s:2,arr:.03});
      if(V[c]>.12&&R()<.62)P.solta({x:X,y:Y,vx:u,vy:v,v:.16+R()*.26,r:.92,gg:1,b:.98,arr:.4,f:5,risco:.05});
      if(A[c]>.40&&(u*u+v*v)>1800&&R()<.32)P.solta({x:X,y:Y,vx:u*.75+(R()-.5)*46,vy:v*.75+(R()-.5)*46,v:.2+R()*.3,r:.78,gg:.94,b:1,f:5,g:60});
      if(T[c]>.22&&R()<.5)P.solta({x:X,y:Y,vx:u*1.1+(R()-.5)*20,vy:v*1.1+(R()-.5)*20,v:.25+R()*.45,r:.92,gg:.74,b:.42,arr:.25,f:4,risco:V[c]>.05?.035:0,s:R()<.12?2:1});
      if(S[c]>.30&&R()<.05)P.solta({x:X,y:Y,vx:u*.4,vy:-14-R()*10,v:.7+R()*.6,r:.95,gg:.97,b:1,f:1.4,s:2,arr:.02});
      if(f.gelo[c]>.42&&!f.liso&&this.cr.length<46&&!f.sol[c]&&!this.cr.some(k=>(k.x-X)**2+(k.y-Yc)**2*2<78)){this.cr.push({x:X,y:Yc,c,q:(R()*4)|0,t:0});P.solta({x:X,y:Yc-4,vx:0,vy:-12,v:.4,r:1,gg:1,b:1,f:4,s:2});}
      if(f.lava[c]>.42&&this.bo.length<40&&R()<.22)this.bo.push({x:X,y:Yc,t:0,d:.45+R()*.5,q:0});
      if(f.lama[c]>.30&&this.bo.length<40&&R()<.10)this.bo.push({x:X,y:Yc,t:0,d:.6+R()*.6,q:1});}
    this.cr=this.cr.filter(k=>{k.t++;if(f.gelo[k.c]>.14)return true;for(let i=0;i<7;i++)P.solta({x:k.x+(R()-.5)*6,y:k.y-R()*8,vx:(R()-.5)*60,vy:-20-R()*40,g:170,v:.35+R()*.3,r:.8,gg:.94,b:1,f:4,s:R()<.3?2:1});return false;});
    this.bo=this.bo.filter(b=>{b.t+=1/30;if(b.t<b.d)return true;const l=b.q===0;for(let i=0;i<(l?6:4);i++)P.solta({x:b.x,y:b.y,vx:(R()-.5)*(l?56:34),vy:-22-R()*(l?46:20),g:120,v:.35+R()*.35,r:l?1:.42,gg:l?.62:.29,b:l?.18:.16,f:3,l:l?.08:0});return false;});
    this.an=this.an.filter(a=>(a.t+=1/30)<a.v);this.ra=this.ra.filter(a=>(a.v-=1/30)>0);}
  chao(P){for(const r of this.ra)for(const l of r.l)for(const [x,y] of l)P.risca(r.x+x,r.y+y,Math.min(1,r.v));for(const k of this.cr){const g=FIG[k.q],h=Math.min(1,k.t/4);P.mancha(k.x+1,k.y,4,2,.55);P.figura(g,k.x,k.y+1,h);}}
  cima(P){for(const b of this.bo){const k=b.t/b.d,r=k<.5?1:k<.85?2:3,c=b.q?[[.20,.12,.08],[.40,.27,.15],[.58,.42,.26]]:[[.62,.14,.05],[1,.55,.14],[1,.92,.56]];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=i*i+j*j;if(d>r*r+1)continue;P.ponto(b.x+i,b.y+j,d>=r*r-r+1&&r>1?c[0]:i<=0&&j<0?c[2]:c[1]);}}
    for(const a of this.an){const k=a.t/a.v,r=a.r*(1-(1-k)*(1-k)),n=Math.ceil(r*6);for(let i=0;i<n;i++){const t=i/n*6.283,x=a.x+Math.cos(t)*r,y=a.y+Math.sin(t)*r*.72;if(k>.45&&(Math.round(x)+Math.round(y))%2)continue;P.ponto(x,y,a.c,1-k*.5);if(k<.4)P.ponto(x,y+1,a.c,.6);}}}
}
window.Efeitos=Efeitos;
})();
