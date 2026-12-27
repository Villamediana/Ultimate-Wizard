// MARCAS — o que se vê no corpo de cada um: cipó enrolado, blindagem, bomba, gêmeo, sanguessuga. E o clarão de quando a magia de dois amigos se encontra.
(function(){
'use strict';
const {COR,COR8}=window.Tema,E=1.625,R=Math.random,TAU=6.2832,VERDE=[[.12,.24,.10],[.26,.48,.16],[.50,.74,.28]],NOME=['Vapor','Fornalha','Lava','Gelo','Lama','Areia'];
const Marcas={
  corpo(V,m,x,y,h){const P=V.P,t=V.t;
    // cipó: duas voltas subindo pelo corpo, com folha e espinho, e as raízes presas no chão
    if(m.cipo>0){const u=Math.min(1,(m.cipo0-m.cipo)/9),w=m.enorme_?22:7+(m.r||6)*.45,H=Math.min(h+3,m.enorme_?34:22)*u,ap=.92+.08*Math.sin(t*9);for(const f of [0,Math.PI])for(let i=0;i<H*2.2;i++){const k=i/(H*2.2),a=k*9+f,z=Math.sin(a),X=x+Math.cos(a)*w*ap*(1-.25*k),Y=y-1-k*H+z*2.2;if(z<-.25)continue;P.ponto(X,Y+1,VERDE[0],.9);P.ponto(X,Y,VERDE[z>.5?2:1]);if(i%9===4){P.ponto(X+(Math.cos(a)>0?1:-1),Y-1,VERDE[2]);P.ponto(X+(Math.cos(a)>0?2:-2),Y-1,[.62,.86,.34]);}if(i%13===7)P.ponto(X,Y-1,[.92,.86,.60]);}
      for(let q=0;q<6;q++){const a=q/6*TAU+m.x,l=(w+5)*u;for(let i=2;i<l;i++)P.pontoD(x+Math.cos(a+i*.06)*i,y+Math.sin(a+i*.06)*i*.6,VERDE[i>l*.6?0:1],1,y);}}else m.cipo0=0;if(m.cipo>(m.cipo0||0))m.cipo0=m.cipo;
    // blindado: seis placas da cor do elemento rodando em volta. quebra com o oposto
    if(m.blinda>=0){const c=COR[m.blinda],r=(m.r||6)+7;P.luz(x,y-8,c[0]*.8,c[1]*.8,c[2]*.8,.7);for(let i=0;i<6;i++){const a=i/6*TAU+t*1.5,X=x+Math.cos(a)*r,Y=y-9+Math.sin(a)*r*.5,f=Math.sin(a)>-.3?1:.45;for(let b=-2;b<=2;b++)for(let e=-1;e<=1;e++)P.ponto(X+e,Y+b,Math.abs(b)===2||e===1?c.map(v=>v*.45):e<0?[Math.min(1,c[0]*1.3+.2),Math.min(1,c[1]*1.3+.2),Math.min(1,c[2]*1.3+.2)]:c,f);}}
    if(m.bomba&&m.hp>0){const k=.5+.5*Math.sin(t*(6+10*(1-m.hp/m.max)));P.luz(x,y-9,1.3*k,.5*k,.1*k,1.2);for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<6)P.ponto(x+i,y-h-6+j,i*i+j*j>3?[.16,.08,.08]:[1,.35+.5*k,.12]);P.ponto(x+1,y-h-9,[1,.9,.5]);}
    if(m.suga&&R()<.25)P.solta({x:x+(R()-.5)*10,y:y-4-R()*h,vx:0,vy:8+R()*8,v:.5,r:.86,gg:.10,b:.20,f:2});
    // gêmeos: um fio liga os dois
    const g=m.gemeo;if(g&&m.x<=g.x){const X=g.x*E,Y=g.y*E-8,on=m.hp>0&&g.hp>0;for(let i=0;i<26;i++){const k=i/25,o=Math.sin(k*3.14)*-6;if((i+(t*14|0))%3===0&&!on)continue;P.ponto(x+(X-x)*k,y-8+(Y-y+8)*k+o,on?[.80,.66,1]:[.5,.36,.62],on?.75:.45);}}},
  evento(V,v,L){const P=V.P,X=v.x*E,Y=v.y*E;
    if(v.t==='dupla'){const a=COR[v.a],b=COR[v.b],F=V.fx;F.anel(X,Y-6,26,[(a[0]+b[0])/2+.15,(a[1]+b[1])/2+.15,(a[2]+b[2])/2+.15],.55);P.luz(X,Y-8,1.6,1.4,1.2,4);for(let i=0;i<20;i++){const q=i/20*TAU,c=i&1?a:b;P.solta({x:X,y:Y-7,vx:Math.cos(q)*(40+R()*40),vy:Math.sin(q)*(30+R()*30),v:.35+R()*.3,r:c[0],gg:c[1],b:c[2],f:5,risco:.04});}V.diz({x:v.x,y:v.y-3,tipo:'mago',hp:1,z:0,r:6},v.k<0?'Juntos!':NOME[v.k]+'!',[255,236,170]);}
    else if(v.t==='junta'){const c=COR[v.el];for(let i=0;i<8;i++)P.solta({x:X,y:Y-7,vx:(R()-.5)*90,vy:(R()-.5)*70,v:.25+R()*.2,r:c[0],gg:c[1],b:c[2],f:5});}
    else if(v.t==='cipo'){const x0=v.x0*E,y0=v.y0*E,n=Math.max(6,Math.hypot(X-x0,Y-y0)/2|0);for(let i=0;i<n;i++){const k=i/n,o=Math.sin(k*9+v.x)*3;P.solta({x:x0+(X-x0)*k+o,y:y0+(Y-y0)*k+o*.4,vx:0,vy:-3-R()*4,v:.45+k*.35,r:.34,gg:.60,b:.22,f:2,s:i%3?1:2});}for(let i=0;i<10;i++){const q=R()*TAU;P.solta({x:X+Math.cos(q)*9,y:Y+Math.sin(q)*5,vx:Math.cos(q)*14,vy:-26-R()*30,g:120,v:.5,r:.46,gg:.34,b:.22,f:3});}}
    else if(v.t==='quebrou'){V.treme=Math.max(V.treme,2.5);V.fx.anel(X,Y-9,22,[1,.95,.8],.6);for(let i=0;i<16;i++){const q=R()*TAU,s=50+R()*60;P.solta({x:X,y:Y-9,vx:Math.cos(q)*s,vy:Math.sin(q)*s*.7-20,g:160,v:.5,r:.86,gg:.86,b:.95,f:4,s:2});}}
    else if(v.t==='trio'){const l=[v.a,v.b,v.c].map(s=>COR[s&3]);for(let q=0;q<3;q++)V.fx.anel(X,Y-8,v.esp?46-q*9:24-q*5,l[q],.5+q*.12);if(v.esp)V.treme=Math.max(V.treme,6);for(let i=0;i<(v.esp?36:15);i++){const q=i/(v.esp?36:15)*TAU,c=l[i%3];P.solta({x:X+Math.cos(q)*10,y:Y-8+Math.sin(q)*8,vx:Math.cos(q)*70,vy:Math.sin(q)*52,v:.35+R()*.3,r:c[0],gg:c[1],b:c[2],f:5,risco:.04});}}}
};
window.Marcas=Marcas;
})();
