// PORTAL — a passagem curta entre as hordas e a cidade. Um redemoinho roxo no chão, igual ao do portão, e em cima dele a faixa de luz da história.
(function(){
'use strict';
const R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,E=1.625;
const Portal={
  // k: quanto o redemoinho já abriu · f: força da faixa de luz
  desenha(P,X,Y,t,k,f){const {W}=P,q=k<1?k*(2.2-1.2*k):1,rx=17*q,ry=10*q;Y+=1;P.luz(X,Y-4,1.1,.6,2,1.4+f*1.6);
    for(let j=-Math.ceil(ry);j<=ry;j++)for(let i=-Math.ceil(rx);i<=rx;i++){const dx=i/rx,dy=j/ry,d=Math.sqrt(dx*dx+dy*dy);if(d>1)continue;const s=Math.sin(Math.atan2(dy,dx)*3+Math.log(d+.08)*5-t*11),c=d>.88?[.80,.62,1]:s>.45?[.62,.40,.96]:s>-.2?[.36,.20,.66]:[.18,.09,.38],b=f*cl(1.1-d);P.pontoC(X+i,Y+j,[c[0]+(1-c[0])*b,c[1]+(.96-c[1])*b,c[2]+(1-c[2])*b],.96);}
    if(f>0){const [cx,cy]=P.cam,H=P.Hy,px=P.px,w=3+8*f,pe=Math.round(Y-cy),x0=Math.round(X-cx);
      // a faixa: miolo claro, beira roxa, e riscos que sobem depressa. embaixo ela acompanha a curva do portal
      for(let i=-Math.ceil(w)-3;i<=Math.ceil(w)+3;i++){const x=x0+i;if(x<0||x>=W)continue;const u=Math.abs(i)/w,fim=Math.min(H-1,pe+Math.round(Math.sqrt(Math.max(0,1-u*u))*4));if(u>1.35)continue;for(let y=0;y<=fim;y++){const ris=Math.sin(y*.16+t*24+i*1.7)+Math.sin(y*.07+t*15-i*.9),al=f*(u>1?.16:u>.78?.50:.34+.10*(1-u))*(ris>1.1?1.7:1)*(.72+.28*cl((pe-y)/60)),g=al>.86?.86:al,p=(y*W+x)*4,c=u>.78?[190,140,255]:[250,238,255];px[p]+=(c[0]-px[p])*g;px[p+1]+=(c[1]-px[p+1])*g;px[p+2]+=(c[2]-px[p+2])*g;}}}
    if(k>.3&&R()<.8){const a=R()*6.283;P.solta({x:X+Math.cos(a)*rx*1.5,y:Y+Math.sin(a)*ry*1.5,vx:-Math.sin(a)*40,vy:Math.cos(a)*24,v:.4,r:.78,gg:.6,b:1,f:4,puxa:[X,Y],fo:260,gi:200});}},
  // os pontinhos do corpo que somem entre a e b viram pó de luz. s -1: sobem com a faixa · 1: caem dela e param no lugar
  solta(P,m,a,b,z,s){const q=window.Arte.lado(0,1)[0]*31+23,n='mago'+m.modelo+'_'+m.el;if(!window.Arte.a.s[n])return;const X=m.x*E,Y=m.y*E;P.esfarela(n,q,X,Y,a,b,(x,y,r,g,c)=>{if(s<0)P.solta({x,y,vx:(X-x)*1.6+(R()-.5)*10,vy:-70-R()*110,g:-60,v:.45+R()*.35,r:r*.6+.4,gg:g*.6+.36,b:c*.5+.5,f:3});else P.solta({x:x+(R()-.5)*5,y:y-34-R()*50,vx:0,vy:150+R()*70,v:.26,r:r*.6+.4,gg:g*.6+.36,b:c*.5+.5,f:4});},{cor:m.fixa??m.el,z});},
  // a arena nova se abre a partir do portal que levou todo mundo. o chão antigo é uma foto, e vira em quadradinhos: cada um pisca de luz e já é o lugar novo.
  // devolve verdade quando não sobrou nada do antigo
  vira(P,foto,cx,cy,t){const {W,px}=P,H=foto.length/(W*4)|0,u=cl(t/32),r=-4+Math.pow(u,1.45)*(Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy)*1.12)+34),es=1-.45*cl(t/10);
    for(let by=0;by<H;by+=4)for(let bx=0;bx<W;bx+=4){let h=(bx*374761+by*668265)|0;h=Math.imul(h^(h>>>13),1274126177);const q=r-Math.hypot(bx+2-cx,(by+2-cy)*1.12)-((h>>>8)&255)/255*20;if(q>=15)continue;
      const nova=q>=0,luz=nova?q<3?.92:.55*(1-(q-3)/12):q>-9?.42*(1+q/9):0,c=nova&&q<3?[252,242,255]:[178,128,255];
      for(let y=by;y<by+4&&y<H;y++)for(let x=bx;x<bx+4&&x<W;x++){const p=(y*W+x)*4;if(!nova){px[p]=foto[p]*es;px[p+1]=foto[p+1]*es*.96;px[p+2]=Math.min(255,foto[p+2]*es*1.1);}if(luz){px[p]+=(c[0]-px[p])*luz;px[p+1]+=(c[1]-px[p+1])*luz;px[p+2]+=(c[2]-px[p+2])*luz;}}}
    return u>=1;},
};
window.Portal=Portal;
})();
