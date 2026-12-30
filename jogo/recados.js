// RECADOS — tudo o que aparece por um instante passa por aqui, em fila: um só entra quando o outro saiu, e sempre por cima da tela.
// É uma folha que desce do alto, de lado a lado. Quem chama só diz o que é: avisa_({x: texto, c: cor, vai: para onde leva o toque, p: pressa, luta: aparece no meio da luta, aqui: aparece em qualquer tela}).
// o que não tem pressa espera a pessoa estar na rua, com a tela livre.
//  l: lista do que a pessoa ganhou · bt: pergunta com dois botões, que espera a resposta
(function(){
'use strict';
const {T}=window.Tema,CJ=window.Cajado,B=window.Bolsa,CT=window.Conta,A=window.App.prototype,FORA=new Set(['premio','historia','titulo','partidas','novidade','notas','chegada','quadro','fim','duelo']),PAUSA=7,MAX=8,VELHO=90e3;
const dura=o=>o.bt?o.bt.t:o.l?70+o.l.length*16:Math.max(66,Math.min(150,54+(o.x||'').length*1.5))|0;
Object.assign(A,{
  avisa_(o){const f=this.fila_=this.fila_||[];o={p:0,...o,q:Date.now()};if(o.x&&[this.recV_,...f].some(q=>q&&q.x===o.x&&q.n===o.n))return;let i=f.length;while(i>0&&f[i-1].p<o.p)i--;f.splice(i,0,o);if(f.length>MAX)f.pop();},
  // recado curto. mora aqui porque quase todo mundo chama assim
  avisaA_(x,vai,c,mais){this.avisa_({x,vai,c,...mais});},
  // o que chegou para a bolsa. na luta sobe do lado, pequeno; fora dela entra na fila
  ganha_(l){const Q=this.Jn;if(this.tela==='jogo'&&Q&&!Q.cidade){this.ganhos=(this.ganhos||[]).concat(l.map((q,i)=>({q,t:-i*16})));return;}for(let i=0;i<l.length;i+=6)this.avisa_({l:l.slice(i,i+6),c:T.ouro});},
  emLuta_(){const Q=this.Jn;return!!(Q&&!Q.cidade&&this.tela==='jogo'&&(!Q.S||Q.S.fase==='luta'));},
  desRecados_(){const f=this.fila_,Q=this.Jn;if(this.nega_&&this.tela==='jogo'){this.avisa_({x:this.nega_.x,c:this.nega_.bom?T.bom:T.mal,p:1});this.nega_=null;}
    let o=this.recV_;/* cena, prêmio e troca de lugar: a fila espera */const espera=FORA.has(this.tela)||this.tt<14||this.iris||this.tela==='jogo'&&(Q?.conv||Q?.trava_||Q?.chega_||Q?.casa_||Q?.oferta);
    if(!o){if(this.recP_>0){this.recP_--;return;}if(!f?.length||espera)return;const lu=this.emLuta_(),t=Date.now();this.fila_=f.filter(q=>q.vai||q.bt||t-q.q<VELHO);const i=this.fila_.findIndex(q=>lu?q.luta:this.tela==='jogo'||q.aqui||q.bt||q.vai);if(i<0)return;o=this.recV_=this.fila_.splice(i,1)[0];o.t=0;o.f=dura(o);if(o.vai||o.bt)this.som?.toca('ponto');}
    /* pergunta só vale na cidade */if(o.bt&&Q&&!Q.cidade)o.f=0;if(espera&&!o.bt){this.recV_=null;this.fila_.unshift(o);return;}if(++o.t>o.f){if(o.bt)o.bt.nao?.();this.recV_=null;this.recP_=PAUSA;return;}
    const U=this.U,{W}=this,c=o.c||T.borda;/* os ganhos vão lado a lado, enquanto couber */if(o.l&&!o.fil){o.fil=[];let w=1e9;for(const q of o.l){const g=U.larg(q[0])+22;if(w+g>W-6){o.fil.push([]);w=0;}o.fil[o.fil.length-1].push([q,g]);w+=g;}}const l=o.l?[]:U.quebra(o.x||'',W-16).slice(0,o.bt?2:3),alt=(o.n?10:0)+(o.l?o.fil.length*14+1:l.length*9)+(o.bt?21:0)+9,u=Math.min(1,o.t/7,(o.f-o.t)/7),e=u*u*(3-2*u),y1=Math.round((this.topo+alt+3)*e),y0=y1-alt;
    U.ret(0,0,W,y1,[17,11,25]);for(let j=0;j<Math.min(y1,10);j++)U.ret(0,y1-10+j,W,1,c,.018*j);U.ret(0,y1,W,2,c);U.ret(0,y1+2,W,1,T.esc);U.ret(0,y1+3,W,1,T.esc,.45);let y=y0+4;
    if(o.n){U.txt(o.n,W/2,y,c,{meio:1});y+=10;}for(const q of l){U.txt(q,W/2,y,T.claro,{meio:1});y+=9;}
    if(o.l){let i=0;for(const f of o.fil){let x=W/2-f.reduce((a,q)=>a+q[1],0)/2;for(const [q,g] of f){if(o.t>5+i++*7)this.ganho_(q,x+g/2,y+2);x+=g;}y+=14;}}
    U.toca('recado',0,0,W,y1+3);if(o.bt){const m=(W-20)/2;U.botao('recS:1',8,y+3,m,16,o.bt.sim,{pri:1});U.botao('recS:0',12+m,y+3,m,16,'Agora não');U.ret(0,y1,Math.round(W*(1-o.t/o.f)),2,[255,244,214]);}},
  // uma coisa ganha: o desenho e o nome
  ganho_([t,k,id],mx,y,a=1){const U=this.U,w=U.larg(t)+16,x=mx-w/2;if(k==='o')this.moeda_(x+1,y,null);else if(k==='k')window.Miudos.gema(U,id,x+4,y+4);else if(k==='q')window.Miudos.poe(U,'caco',x+4,y+4);else if(k==='m')window.Miudos.poe(U,id,x+4,y+4);else if(k==='r'){const [t,q]=id.split(':');this.desP_({t,id:q},x+4,y+4);}else CJ.cabeca(U,id,x+5,y-2,0,0);U.txt(t,x+13,y,k==='c'?CT.CORR[B.CAJ[id].r]:T.ouro,{a});},
  // no meio da luta, o que chegou sobe pela direita, embaixo dos botões
  des_ganhos(){const l=this.ganhos;if(!l?.length)return;const U=this.U,{W}=this;l.forEach(g=>{g.t++;if(g.t<0)return;const y=this.topo+34-g.t*.12,a=Math.min(1,g.t/6,(74-g.t)/14),[t,k,id]=g.q,w=U.larg(t)+16,mx=W-w/2-8;if(a<=0)return;U.painel(mx-w/2-3,y-3,w+6,15,{a:.9*a,b:k==='c'?CT.CORR[B.CAJ[id].r]:k==='r'?CT.CORR[B.ROU[id.split(':')[1]].r]:T.borda});this.ganho_(g.q,mx,y,a);});this.ganhos=l.filter(g=>g.t<74);},
  sobre_(){this.des_ganhos();this.desRecados_();},
  // tocar leva aonde o recado fala, ou só manda ele embora
  clicaRecado_(a,b){const o=this.recV_;if(a!=='recado'&&a!=='recS')return false;if(!o)return true;if(o.bt){if(a==='recado')return true;const q=o.bt;o.bt=null;o.f=Math.min(o.f,o.t+7);if(b==='1')q.ok();else q.nao?.();return true;}o.f=Math.min(o.f,o.t+7);if(!o.vai)return true;const [t,c]=o.vai.split(':');this.som?.toca('clique');if(t==='conversa')this.vai('conversa',{de:'jogo',com:c});else if(t==='eventos')this.vai('eventos',{de:'jogo'});else this.vai('amigos',{de:'jogo',aba:1});return true;},
});
window.Recados={FORA,dura};
})();
