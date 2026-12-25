// ARENA — desenha a sala, os magos em movimento e o duelo.
(function(){
'use strict';
const N=window.Nucleo,E=1.625,R=Math.random,{COR,COR8}=window.Tema,MW=234,MH=338;
const FOGOS=[[50,45],[184,45],[23,165],[211,165],[46,287],[188,287]];
const climaSala=P=>{P.clima([.50,.43,.48],[.22,.20,.32],[-.4,.62,.62]);P.brilho=[.58,.30,.13];P.vazio=[9,6,15];P.estrelas=true;P.vivo=1.3;P.escuro=null;P.pulso=1;};
function braseiros(P,t,l){FOGOS.forEach(([x,y],i)=>{const k=l?l[i]:1;if(!k)return;P.luz(x,y-6,2.6,1.3,.45,k);if(R()<.5*k)P.solta({x:x-4+R()*8,y:y-3,vx:(R()-.5)*7,vy:-16-R()*20,v:.35+R()*.55,r:1,gg:.55+R()*.35,b:.18,l:.10,f:3});});}
function fogueira(P,x,y,t,k=1){for(let j=0;j<14;j++)for(let i=-7;i<=7;i++){const h=j/13,n=Arte.ruido((i+30)*.30,(j*.34+t*7.5)),w=(1-h)*6+1,d=Math.abs(i+Math.sin(t*5+j*.5)*h*2.2)/w,v=(1-d*d)*(1.25-h*1.05)-(1-n)*.75*(.35+h);if(v*k<.12)continue;P.ponto(x+i,y-j,v>.80?[1,.95,.76]:v>.55?[1,.80,.36]:v>.32?[.96,.50,.14]:[.70,.20,.07],v<.2?.6:1);}}
const PASSO=[.52,.34,.26,.36];                 // ritmo do passo de cada elemento
// escolhe quadro, lado e altura a partir do que o mago está fazendo
function pose(m,t){const el=m.el,dx=N.DX[m.mira],dy=N.DY[m.mira];let q,k,esp,z=0;const vira=(x,y)=>[k,esp]=Arte.lado(x,y);
  if(m.hp<=0){q=17+Math.min(2,m.cai>>3);vira(dx,dy);if(m.cai>16)k=2;}
  else if(m.esq>0){const u=1-m.esq/m.edur;q=20+Math.min(2,(m.eel===2?(m.esq>>1)%3:u*3)|0);vira(m.ex,m.ey);z=m.z*1.8;}
  else if(m.golpe>2){q=16;vira(dx,dy);}
  else if(m.girou>9||m.lanc>5){q=12;vira(dx,dy);}
  else if(m.conj>2||m.lanc>0||m.girou>0){q=13+((t>>(el===0?1:2))%3);vira(dx,dy);}
  else if(m.anda){const r=m.vx*m.vx+m.vy*m.vy;q=4+((t*PASSO[el]*(r<.12?.6:1)|0)&7);vira(m.vx*2+dx*.25,m.vy*2+dy*.25);}
  else{q=(t>>3)&3;vira(dx,dy);}
  return{n:'mago'+m.modelo+'_'+(m.hp<=0?0:m.esq>0?m.eel:el),q:k*23+q,esp,z};}
function mago(P,m,t,o={}){const x=m.x*E,y=m.y*E,p=pose(m,t);const a=p.z>0?.35:1;P.mancha(x,y,8*(p.z?.7:1),4*(p.z?.7:1),.5+.3*(1-a));if(!p.z)P.sombra(p.n,p.q,x,y,{esp:p.esp,sx:.45,sy:.32});P.boneco(p.n,p.q,x,y,{esp:p.esp,cor:o.cor??m.fixa??(m.esq>0?m.eel:m.el),z:p.z,claro:m.golpe>3?2.4:o.claro,frente:p.z?12:7});}
// marcas que o corpo deixa no chão
function rastro(P,fx,m,t){if(m.hp<=0||!m.anda&&m.esq<=0)return;const x=m.x*E,y=m.y*E,c=COR[m.el],f=(t*PASSO[m.el]|0);if(m.esq>0){if(m.eel===2)for(let i=0;i<2;i++)P.solta({x:x+(R()-.5)*8,y:y-m.z*1.8-R()*12,vx:-m.ex*40,vy:-m.ey*40,v:.35,r:.9,gg:1,b:.97,f:4,risco:.08});return;}
  if(m.el===0&&R()<.30)P.solta({x:x+(R()-.5)*6,y:y-1,vx:-m.vx*10,vy:-8-R()*12,v:.3+R()*.3,r:1,gg:.55+R()*.3,b:.18,f:4});
  if(m.el===1&&f!==m.pf&&f%2===0)fx.anel(x,y+1,7,[.55,.80,1],.4);
  if(m.el===2&&R()<.35)P.solta({x:x+(R()-.5)*8,y:y-2-R()*4,vx:-m.vx*26,vy:-m.vy*26,v:.3+R()*.2,r:.86,gg:1,b:.95,f:4,risco:.06});
  if(m.el===3&&f!==m.pf&&f%4===0){for(let i=0;i<5;i++)P.solta({x:x+(R()-.5)*8,y,vx:(R()-.5)*34,vy:-8-R()*14,g:70,v:.3+R()*.25,r:.70,gg:.58,b:.46,f:4,s:R()<.3?2:1});m.pisou=1;}
  m.pf=f;}
class Arena{
  constructor(P,U){this.P=P;this.U=U;this.fx=new Efeitos();this.t=0;this.cx=57;this.cy=90;this.treme=0;this.almas=[];this.C=new Controle();}
  novo(D){this.D=D;this.fx.limpa();this.P.part=[];this.almas=[];this.falas=[];this.freia=0;this.salto=1;climaSala(this.P);}
  camera(alt,forca=.10){const {W,H}=this.P,V=H-alt,[a,b]=this.D.m,lim=(v,m)=>Math.max(-m,Math.min(m,v)),x=a.x*E+lim((b.x-a.x)*E*.5,W/2-22)-W/2,y=a.y*E-8+lim((b.y-a.y)*E*.5,V/2-24)-V/2,k=this.salto?1:forca;this.salto=0;this.cx+=(Math.max(-3,Math.min(MW+3-W,x))-this.cx)*k;this.cy+=(Math.max(-2,Math.min(MH-V,y))-this.cy)*k;}
  // o que aconteceu no núcleo vira faísca, tremor e anel
  conta(ev){const {P,fx}=this,D=this.D;for(const v of ev){const X=v.x*E,Y=v.y*E;
    if(v.t==='estoura'){fx.anel(X,Y,[26,24,34,22][v.el],COR[v.el]);if(v.el===3||v.el===0)fx.racha(X,Y+4);this.treme=Math.max(this.treme,v.el===3?4:3);for(let i=0;i<16;i++){const a=R()*6.28,s=30+R()*90,c=COR[v.el];P.solta({x:X,y:Y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,v:.25+R()*.5,r:c[0],gg:c[1],b:c[2],l:v.el===0?.12:0,arr:.05,s:R()<.3?2:1});}this.vibra?.(12);}
    if(v.t==='desaba')for(let i=0;i<9;i++)P.solta({x:X-6+R()*12,y:Y-R()*9,vx:(R()-.5)*60,vy:-20-R()*40,g:160,v:.5+R()*.3,r:.5,gg:.42,b:.4,s:2});
    if(v.t==='esquiva'){fx.anel(X,Y,[14,16,20,12][v.el],COR[v.el],.3);if(v.i===0)this.vibra?.(8);}
    if(v.t==='trombada'){fx.anel(X,Y,20,[1,.9,.7],.35);fx.racha(X,Y);this.treme=6;this.vibra?.(35);}
    if(v.t==='tremor'){fx.anel(X,Y,34,COR[3],.5);fx.racha(X,Y);fx.racha(X+3,Y+2);this.treme=5;}
    if(v.t==='golpe'){this.treme=Math.max(this.treme,3);if(v.i===0)this.vibra?.(22);}
    if(v.t==='gira'&&v.el!==3)fx.anel(D.m[v.i].x*E,D.m[v.i].y*E,20,COR[v.el],.35);
    if(v.t==='fim'){this.freia=46;this.treme=6;this.vibra?.(60);}}}
  desenha(alt,o={}){const P=this.P,D=this.D,f=D.f,{W,H}=P,t=D.t+(this.ext|0);P.t=this.t;P.Hy=H-alt+1;const s=this.treme;if(s>0)this.treme-=.6;P.fundo('arena',this.cx+(s>0?(R()-.5)*s:0),this.cy+(s>0?(R()-.5)*s:0));braseiros(P,this.t);
    this.fx.chao(P);for(const b of D.blocos)P.bloco(b,b.x*E,b.y*E);for(const p of D.proj)if(p.el===3)P.bola(p.x*E,p.y*E+7,5,8);
    o.antes?.(P);const l=[...D.m].sort((a,b)=>a.y-b.y);for(const m of l){if(m.oculto)continue;rastro(P,this.fx,m,t);mago(P,m,t);}
    const [cx,cy]=P.cam;this.fx.passo(P,f,[cx/E|0,cy/E|0,(cx+W)/E|0,(cy+P.Hy)/E|0],260,E);
    P.ilumina(f,1/E);P.pinta(f,1/E);FOGOS.forEach(([x,y],i)=>fogueira(P,x,y,this.t+i*3));
    if(o.aros&&D.fim<0)for(const m of D.m){const v=Math.max(0,m.hp)/m.max,c=m===D.m[1]?[.96,.36,.28]:v>.5?[.98,.92,.76]:v>.25?[1,.66,.24]:[1,.28,.18];P.aro(m.x*E,m.y*E,13,8.2,v,c,m.dano>0?1:.86);P.aro(m.x*E,m.y*E,10.4,6.2,m.fol/m.mfol,COR[m.el],.8);m.dano=0;}
    for(const p of D.proj)if(p.el===2){const a=Math.atan2(p.vy,p.vx);for(const [r,k] of [[9,1],[12,.7],[6,.5]])for(let i=-10;i<=10;i++){const q=a+i*.11;P.ponto(p.x*E+Math.cos(q)*r-Math.cos(a)*4,p.y*E+Math.sin(q)*r-Math.sin(a)*4,[.94,1,.98],k*(1-Math.abs(i)/14));}}
    this.fx.cima(P);P.particulas(1/30,f,1/E);
    if(alt>0)this.U.ret(0,H-alt,W,alt,[9,6,15]);
    // pedaços de alma voando de quem perdeu para quem ganhou
    this.almas=this.almas.filter(a=>{a.t+=1/30;if(a.t<0)return true;const d=D.m[a.para],u=Math.min(1,a.t/a.d),k=u*u*(3-2*u),x=a.x+(d.x*E-a.x)*k+Math.sin(u*3.14)*a.c,y=a.y+(d.y*E-10-a.y)*k-Math.sin(u*3.14)*16;for(const [i,j,c] of [[0,-2,1],[-1,-1,.8],[0,-1,1.2],[1,-1,.8],[-2,0,.7],[-1,0,1.1],[0,0,1.4],[1,0,1],[2,0,.6],[-1,1,.8],[0,1,1],[1,1,.6],[0,2,.6]])P.ponto(x+i,y+j,[.78*c,.58*c,1*c]);if(R()<.7)P.solta({x,y,vx:(R()-.5)*10,vy:(R()-.5)*10,v:.3,r:.7,gg:.5,b:1,f:3});if(u>=1){this.fx.anel(d.x*E,d.y*E-8,9,[.8,.6,1],.25);this.chegou?.();return false;}return true;});}
  soltaAlmas(n,de){const m=this.D.m[de];for(let i=0;i<n;i++)this.almas.push({x:m.x*E+(R()-.5)*10,y:m.y*E-8,para:1-de,t:-.18*i,d:.8,c:(R()-.5)*40});}
  // seta na borda quando o rival sai da tela
  seta(alt){const P=this.P,{W,H}=P,b=this.D.m[1],x=b.x*E-P.cam[0],y=b.y*E-12-P.cam[1],V=H-alt;if(x>4&&x<W-4&&y>4&&y<V-4)return;const X=Math.max(7,Math.min(W-8,x)),Y=Math.max(18,Math.min(V-8,y)),a=Math.atan2(y-Y,x-X),c=COR[b.el];for(let i=0;i<6;i++)for(let j=-i;j<=i;j++){const u=3-i,v=j*.8;P.ponto(P.cam[0]+X+Math.cos(a)*u-Math.sin(a)*v,P.cam[1]+Y+Math.sin(a)*u+Math.cos(a)*v,c,1);}}
}
window.Arena=Arena;window.Sala={FOGOS,climaSala,braseiros,fogueira,mago,pose,COR,E,MW,MH};
})();
