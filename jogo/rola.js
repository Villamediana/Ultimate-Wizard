// ROLA — a página que não cabe na tela rola com o dedo. O cabeçalho fica parado, os botões vão junto e continuam funcionando, e uma barrinha do lado mostra que tem mais.
// Tablet e celular pequeno têm a tela do jogo bem mais baixa: toda tela que pode crescer passa por aqui.
(function(){
'use strict';
const A=window.App.prototype,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
Object.assign(A,{
  // desenha de topo a fim. fn recebe quanto a página já subiu e devolve onde ela acabou. depois de desenhar, o que passou da beira some
  pagina_(topo,fim,fn){const U=this.U,P=this.P,{W}=this,ro=Math.round(this.rolaA=cl(this.rolaA||0,0,this.rolaAM||0)),cima=P.px.slice(0,topo*W*4),baixo=P.px.slice(fim*W*4),n=U.z.length,y=fn(ro);
    this.rolaAM=Math.max(0,Math.ceil(y+ro-fim));P.px.set(cima,0);P.px.set(baixo,fim*W*4);const l=U.z.splice(n);for(const z of l){const a=Math.max(topo,z.y),b=Math.min(fim,z.y+z.h);if(b-a>3)U.z.push({...z,y:a,h:b-a});}this.barraR_(topo,fim);},
  barraR_(topo,fim){const m=this.rolaAM||0;if(m<2)return;const U=this.U,h=fim-topo-4,q=Math.max(9,h*h/(h+m));U.ret(this.W-2,topo+2,1,h,[40,28,46]);U.ret(this.W-2,topo+2+(h-q)*cl(this.rolaA/m),1,q,[186,140,92]);},
});
// tela baixa: tablet, ou celular curto. fora do assign, que copiaria só o valor
Object.defineProperty(A,'baixo_',{get(){return this.H-this.topo<214;}});
// a roda do rato também rola
addEventListener('wheel',e=>{const J=window.J;if(J&&(J.rolaAM||0)>0&&J.tela!=='jogo')J.rolaA=cl((J.rolaA||0)+Math.sign(e.deltaY)*14,0,J.rolaAM);},{passive:true});
})();
