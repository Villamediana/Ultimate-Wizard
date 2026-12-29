// ARRASTA — pegar uma coisa na tela e soltar em outro lugar. Quem desenha diz o que dá para pegar (arr) e onde dá para soltar (alvo, solta) ao marcar a zona de toque.
// Numa lista que rola, puxar para o lado ou segurar um instante pega; puxar para cima ou para baixo rola, e se o dedo sai por cima dela a coisa vem junto. Tocar continua funcionando para tudo.
(function(){
'use strict';
const A=window.App.prototype,{T}=window.Tema,baixa0=A.baixa,solta0=A.solta,passo0=A.passo,vai0=A.vai;
window.UI.prototype.zona=function(x,y,f){for(let i=this.z.length-1;i>=0;i--){const z=this.z[i];if(x>=z.x&&x<z.x+z.w&&y>=z.y&&y<z.y+z.h&&(!f||f(z)))return z;}return null;};
Object.assign(A,{
  baixa(id,x,y,e){const z=this.U.zona(x,y);if(!this.dd)this.dd=z&&z.arr?{id,x0:x,y0:y,x,y,t:0,on:0,o:z.arr,r0:this.rolaA||0}:null;return baixa0.call(this,id,x,y,e);},
  solta(id,x,y){const d=this.dd;if(d&&d.id===id){this.dd=null;if(d.on){this.C.solta(id);this.U.aperta=null;this.arr=null;this.larga_(d,x,y);return;}}return solta0.call(this,id,x,y);},
  vai(t,d){this.dd=null;return vai0.call(this,t,d);},
  // o dedo andou: já pegou, ou está rolando a lista?
  moveD_(x,y){const d=this.dd,X=Math.abs(x-d.x0),Y=Math.abs(y-d.y0);d.x=x;d.y=y;if(d.on)return true;const rola=(this.rolaAM||0)>0&&d.o.rola;if(d.rol){if(y<(this.gradeT||0)-1){this.rolaA=d.r0;this.pegaD_();}return d.on===1;}if(rola?X>5&&X>Y*1.2:X+Y>6)this.pegaD_();else if(rola&&Y>5)d.rol=1;return d.on===1;},
  pegaD_(){this.dd.on=1;this.arr=null;this.U.aperta=null;this.vibra(14);this.som?.toca('clique');},
  larga_(d,x,y){const vale=z=>z.alvo&&z.alvo(d.o),z=this.U.zona(x,y,vale)||this.U.zona(x,y-13,vale);if(z){this.vibra(20);z.solta(d.o);return;}this.dv={o:d.o,x,y:y-13,x0:d.x0,y0:d.y0,t:0};},
  passo(){const d=this.dd;if(d&&!d.on&&!d.rol&&++d.t>9&&Math.abs(d.x-d.x0)+Math.abs(d.y-d.y0)<5)this.pegaD_();return passo0.call(this);},
  // por cima de tudo: onde dá para soltar brilha, e a coisa vai junto com o dedo
  desD_(){const U=this.U,v=this.dv;if(v){const k=++v.t/7;if(k>=1)this.dv=null;else v.o.des(U,v.x+(v.x0-v.x)*k,v.y+(v.y0-v.y)*k,1-k*.6);}const d=this.dd;if(!d||!d.on)return;const t=this.t,em=this.U.zona(d.x,d.y,z=>z.alvo&&z.alvo(d.o))||this.U.zona(d.x,d.y-13,z=>z.alvo&&z.alvo(d.o));
    for(const z of U.z){if(!z.alvo||!z.alvo(d.o))continue;const [x,y,w,h]=z.r||[z.x,z.y,z.w,z.h],on=z===em,p=2*(w+h)-4;for(let i=0;i<p;i++){if(!on&&((i+(t>>1))>>1)%3===0)continue;const [a,b]=i<w?[i,0]:i<w+h-1?[w-1,i-w+1]:i<2*w+h-2?[w-1-(i-w-h+2),h-1]:[0,h-1-(i-2*w-h+3)];U.ret(x+a,y+b,1,1,on?[255,252,236]:T.ouro,on?1:.85);}if(on)U.ret(x+1,y+1,w-2,h-2,T.ouro,.16);}
    for(let j=-3;j<=3;j++)for(let i=-8;i<=8;i++)if(i*i/64+j*j/9<1)U.ret(d.x+i,d.y+j-2,1,1,[6,3,10],.45);d.o.des(U,Math.round(d.x),Math.round(d.y-13+Math.sin(t*.2)),1);},
});
})();
