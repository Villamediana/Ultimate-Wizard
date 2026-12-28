// ABRE — o que aparece enquanto o jogo carrega: a pedra enchendo de luz, a mesma da tela de atualizar.
// quando enche, as gemas entram nela, ela cai no morro, vira a fogueira, e a luz do fogo mostra a tela inicial (capa.js).
// não usa nenhum desenho do arquivo de arte: ele ainda está chegando.
(function(){
'use strict';
const TAU=Math.PI*2,R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),COR=[[255,150,64],[100,176,255],[168,244,214],[222,170,96]],NG=12,ROXA=[186,128,255],NOITE=[9,6,15];
// gema facetada: claro à esquerda, escuro à direita, contorno fechado. nivel = até onde a luz subiu (0 a 1)
function gema(P,cx,cy,w,h,c,nivel=1){const o=-h*.38,larga=j=>j<o?w*(j+h)/(o+h):w*(1-Math.pow((j-o)/(h-o),1.25)),apagada=[62,46,84];
  for(let j=-h;j<=h;j++){const l=Math.round(larga(j)),acesa=nivel>0&&(h-j)/(2*h)<=nivel;for(let i=-l-1;i<=l+1;i++){if(Math.abs(i)>l){P.ponto(cx+i,cy+j,[.04,.02,.06]);continue;}const u=l?i/l:0,f=j<o?(u<-.2?1.12:u<.35?1.34:.86):u<-.38?1:u<.3?(j<o+h*.55?1.22:1.04):.62,b=acesa?c:apagada;P.ponto(cx+i,cy+j,b.map(v=>Math.min(255,v*f)/255));}}
  for(const s of [-1,1])P.ponto(cx,cy+s*(h+1),[.04,.02,.06]);if(nivel>.55)for(let j=0;j<Math.max(1,h>>2);j++)P.ponto(cx-Math.round(w*.42),cy+Math.round(o)+1+j,[1,.97,1],.85);}
// a pedra no meio dos dois anéis. k = quanto encheu, acesas = gemas já acesas, some = quanto os anéis já fecharam (0 a 1)
function pedra(P,cx,cy,t,k,acesas,some=0){const pu=.5+.5*Math.sin(t*2.4),gl=(.25+k*.9+pu*.12)*(1-some*.35),ab=1-some;for(let y=0;y<P.h;y++)for(let x=0;x<P.w;x++){const d=Math.hypot(x*4-cx,y*4-cy)/(30+k*34-some*22),g=Math.exp(-d*d*2.2)*gl,i=y*P.w+x;P.L[0][i]+=g*1.5;P.L[1][i]+=g*.8;P.L[2][i]+=g*2.2;}
  // dois anéis: o de fora marca o caminho, o de dentro gira
  if(ab>.04){for(let i=0;i<220;i++){const a=i/220*TAU,r=48*ab;P.ponto(cx+Math.sin(a)*r,cy-Math.cos(a)*r,i/220<k?[.84,.62,1]:[.24,.17,.33],cl(ab*1.6));}for(let i=0;i<96;i++)if(i%8<5){const a=i/96*TAU+t*.25+some*2.4;P.ponto(cx+Math.cos(a)*30*ab,cy+Math.sin(a)*30*ab,[.42,.30,.58],(.5+k*.5)*cl(ab*1.6));}
    for(let i=0;i<NG;i++){const a=i/NG*TAU-Math.PI/2+some*2.6,r=40*ab;gema(P,Math.round(cx+Math.cos(a)*r),Math.round(cy+Math.sin(a)*r),2,4,COR[i&3],i<acesas?1:0);}}
  P.particulas(1/30);}
const estrelas=(P,l,t,a=1)=>{for(const [x,y,f] of l)P.ponto(x,y,[.72,.66,.95],(.25+.3*Math.sin(t*1.3+f)**2)*a);};
// cada gema que acende solta faíscas para a pedra
const acende=(P,cx,cy,k)=>{const a=k/NG*TAU-Math.PI/2,c=COR[k&3];for(let i=0;i<9;i++)P.solta({x:cx+Math.cos(a)*40,y:cy+Math.sin(a)*40,vx:(R()-.5)*50,vy:(R()-.5)*50,v:1.1,r:c[0]/255,gg:c[1]/255,b:c[2]/255,puxa:[cx,cy],fo:260,gi:60,risco:.05});};
const medida=cv=>{const w=cv.parentElement.clientWidth,h=cv.parentElement.clientHeight;return[120,Math.max(200,Math.min(276,Math.round(120*h/Math.min(w,h*.60))))];};
const semente=(W,H)=>[...Array(46)].map(()=>[R()*W|0,R()*H|0,R()*TAU]);
// ---------- enquanto carrega ----------
const E={P:null,k:0,alvo:0,t:0,ac:0,fim:null,vivo:0};
const quadro=()=>{const {P}=E,{W,H}=P,cx=W/2|0,cy=E.cy;P.Hy=H;P.alt=0;P.cam=[0,0];P.chapado(NOITE);estrelas(P,E.estr,E.t,cl(E.t*2));pedra(P,cx,cy,E.t,E.k,E.ac);gema(P,cx,Math.round(cy+Math.sin(E.t*1.6)*1.5),10,18,ROXA,E.k);if(E.t<.3)P.apaga(1-E.t/.3,NOITE);P.mostra();};
function comeca(cv){const [W,H]=medida(cv);cv.style.aspectRatio=W+'/'+H;E.P=new window.Palco(cv,W,H);E.cy=H*.40|0;E.estr=semente(W,H);E.vivo=1;let ant=0;const f=t=>{if(!E.vivo)return;requestAnimationFrame(f);if(t-ant<31)return;E.t+=Math.min(3,Math.max(1,Math.round((t-ant)/33.3)))/30;ant=t;E.k=Math.min(E.alvo,E.k+.034);const q=Math.floor(E.k*NG+1e-6);for(;E.ac<q;E.ac++)acende(E.P,E.P.W/2|0,E.cy,E.ac);quadro();if(E.k>=1&&E.fim&&(E.cheia=(E.cheia||0)+1)>4){E.vivo=0;const g=E.fim;E.fim=null;g();}};requestAnimationFrame(f);}
window.Abre={gema,pedra,estrelas,semente,acende,comeca,E,COR,NG,ROXA,NOITE,vai(k){E.alvo=Math.max(E.alvo,k);},folga:()=>new Promise(r=>setTimeout(r,34)),cheia:()=>new Promise(r=>{E.alvo=1;E.fim=r;})};
})();
