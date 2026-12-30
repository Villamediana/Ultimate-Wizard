// AMIGOS — a lista de amigos, as conversas e o pedido de ajuda. O verdinho é quem está jogando agora.
// Pedir ajuda só existe dentro de uma horda: quem aceita entra nela, e a horda recomeça com os dois.
(function(){
'use strict';
const {T,COR8}=window.Tema,A=window.App.prototype,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,VERDE=[110,235,130],CINZA=[96,84,104];
const ha=t=>{const m=Math.max(1,Math.round((Date.now()-t)/60000));return m<60?'há '+m+' min':m<1440?'há '+(m/60|0)+' h':'há '+(m/1440|0)+(m<2880?' dia':' dias');};
Object.assign(A,{
  // ---------- o que chega ----------
  daAmigos_(m){
    if(m.t==='amigos'){this.amigos=m.l.sort((a,b)=>b.nl-a.nl||b.on-a.on||(b.uq||0)-(a.uq||0)||a.nome.localeCompare(b.nome));this.pedidosA=m.ped;return true;}
    if(m.t==='amigoE'){const a=(this.amigos||[]).find(q=>q.id===m.id);if(a){if(m.on&&!a.on)this.avisaA_(a.nome+' entrou no jogo',null,VERDE);Object.assign(a,{on:m.on,onde:m.onde,h:m.h,nivel:m.nivel});}return true;}
    if(m.t==='amigoPed'){this.avisaA_(m.nome+' quer ser seu amigo','amigosP',T.ouro);return true;}if(m.t==='amigoSim'){this.avisaA_('Você e '+m.nome+' são amigos',null,VERDE);return true;}
    if(m.t==='amigoFoi'){this.avisaA_('Pedido enviado para '+m.nome,null,T.ouro);return true;}if(m.t==='amigoAcha'){this.achaA=m.l;return true;}
    if(m.t==='cartas'){this.carta_=this.carta_||{};this.carta_[m.com]=m.l;this.noFimA_=true;return true;}
    if(m.t==='carta'){const c=this.carta_=this.carta_||{},l=c[m.de]=c[m.de]||[],aqui=this.tela==='conversa'&&this.com===m.de;l.push({eu:m.eu,x:m.x,q:m.q,n:m.nome});if(l.length>80)l.shift();const a=(this.amigos||[]).find(q=>q.id===m.de);if(a){a.u=m.x;a.uq=m.q;if(!m.eu&&!aqui)a.nl=(a.nl||0)+1;}if(aqui){this.noFimA_=this.noFimA_!==false;if(!m.eu&&m.de!=='grupo')this.rede.manda({t:'lida',com:m.de});}else if(!m.eu){if(m.de==='grupo')this.nlG=(this.nlG||0)+1;this.avisaA_(m.nome+': '+m.x,'conversa:'+m.de,[150,200,255]);}return true;}
    if(m.t==='socorro'){const Q=this.Jn;this.som?.toca('segredo');this.vibra(60);if(Q&&!Q.cidade){this.avisaA_(m.nome+' pediu ajuda na horda '+m.h,null,T.mal);return true;}this.pedeS={...m,t:30*70};return true;}
    if(m.t==='socorroFoi'){this.socAte=m.n?Date.now()+75e3:0;this.avisaA_(m.n?'Pedido enviado. Quem aceitar entra aqui':'Nenhum amigo está por aqui agora',null,m.n?VERDE:T.fraco);if(this.Jn&&!this.Jn.cidade&&m.n)this.vai('jogo');return true;}
    if(m.t==='socorroNao'){this.avisaA_(m.nome+' não pode agora',null,T.fraco);return true;}if(m.t==='socorroVeio'){this.socAte=0;this.avisaA_(m.nome+' veio ajudar!',null,VERDE);this.som?.toca('nivel');this.vibra(60);return true;}
    return false;},
  // um recado por cima de qualquer tela. tocar leva até ele
  avisaA_(x,vai,c){this.avisosA=[...(this.avisosA||[]).slice(-2),{x,vai,c,t:0}];if(vai)this.som?.toca('ponto');},
  naoLidas_(){return(this.amigos||[]).reduce((a,q)=>a+(q.nl||0),0)+(this.nlG||0)+(this.pedidosA||[]).length;},
  desAvisosA_(){const l=this.avisosA,U=this.U,{W}=this;if(this.pedeS){const s=this.pedeS,y=this.topo+22;if(--s.t<=0||this.Jn&&!this.Jn.cidade){this.pedeS=null;}else{U.painel(5,y,W-10,50,{b:T.mal});U.txt(s.nome+' pediu ajuda',W/2,y+7,T.claro,{meio:1});U.txt('Horda '+s.h,W/2,y+17,[196,160,255],{meio:1});U.botao('socorroS:1',11,y+29,(W-26)/2,16,'Ajudar',{pri:1});U.botao('socorroS:0',15+(W-26)/2,y+29,(W-26)/2,16,'Agora não');}return;}
    if(!l?.length)return;const o=l[0];if(++o.t>(o.vai?130:90)){l.shift();return;}const a=Math.min(1,o.t/6,((o.vai?130:90)-o.t)/10),q=U.quebra(o.x,W-26).slice(0,2),h=q.length*9+7,y=this.topo+21;U.painel(6,y,W-12,h,{b:o.c,a:.95*a});q.forEach((t,i)=>U.txt(t,W/2,y+4+i*9,T.claro,{meio:1,a}));if(o.vai)U.toca('avisoA',6,y,W-12,h);},
  // ---------- a lista ----------
  ini_amigos(){this.abaA_=this.d.aba||0;this.achaA=null;this.certA=null;this.rede?.manda({t:'amigos'});},
  passa_amigos(){if(this.tt%240===239)this.rede?.manda({t:'amigos'});},
  linhaA_(q,y,id,dir){const U=this.U,{W}=this,ap=U.aperta===id?1:0,am=(this.amigos||[]).some(a=>a.id===q.id);U.painel(4,y+ap,W-9,24,{b:q.on?[74,130,84]:[66,52,74],f:ap?[70,44,40]:[22,15,30]});if(am||q.on!=null){for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<6)U.ret(11+i,y+12+j+ap,1,1,q.on?(i<1&&j<0?[210,255,215]:VERDE):CINZA);}U.ret(17,y+5+ap,2,14,COR8[q.casa|0]);U.txt(q.nome,23,y+4+ap,T.claro);U.txt('Nível '+q.nivel+(q.on&&q.onde?' · '+(q.onde==='horda'?'Horda '+q.h:'Cidade'):q.on===0&&q.q?' · '+ha(q.q):''),23,y+14+ap,q.on?VERDE:T.fraco);if(dir)dir(y+ap);if(id)U.toca(id,4,y,W-9,25);},
  bolha_(n,x,y){const U=this.U,t=n>9?'9+':''+n,w=U.larg(t)+6;U.ret(x-w,y,w,10,T.mal);U.txt(t,x-w+3,y+2,[255,246,230]);},
  des_amigos(){const U=this.U,{W,H}=this,y0=this.topo+4,Q=this.Jn,horda=Q&&!Q.cidade&&Q.modo==='infinito'&&!Q.S.modo&&!Q.acabou,am=this.amigos,pe=this.pedidosA||[],on=(am||[]).filter(a=>a.on).length;this.fundoO();let y=y0+19;
    if(horda){U.botao('socorro',5,y,W-10,20,on?'Pedir ajuda ('+on+')':'Ninguém para ajudar agora',{pri:on,des:!on});y+=25;}
    [['Amigos',0],['Pedidos',1],['Procurar',2]].forEach(([n,k])=>{const x=2+k*39,s=this.abaA_===k;U.txt(n,x+19,y+2,s?T.ouro:T.fraco,{meio:1});if(s)U.ret(x+3,y+12,33,1,T.ouro);if(k===1&&pe.length)U.ret(x+36,y,3,3,T.mal);U.toca('abaA_:'+k,x,y-3,39,17);});y+=17;const top=y;
    this.pagina_(top,H,ro=>{let y=top+2-ro;const vazio=x=>{U.bloco(x,10,y+24,W-20,T.fraco,{meio:1});y+=60;};
      if(this.abaA_===0){if(this.grupo||Q?.rede&&!Q.cidade){const ap=U.aperta==='conversa:grupo'?1:0;U.painel(4,y+ap,W-9,18,{b:T.ouro,f:ap?[70,44,40]:[40,28,36]});U.icone('balao',9,y+4+ap,T.ouro);U.txt('Conversa do grupo',24,y+6+ap,T.claro);if(this.nlG)this.bolha_(this.nlG,W-8,y+4+ap);U.toca('conversa:grupo',4,y,W-9,19);y+=21;}
        if(!am)vazio(this.rede?.on?'...':this.rede?.falta||'Conectando');else if(!am.length)vazio('Procure alguém pelo nome, ou toque numa pessoa na cidade');else for(const a of am){if(y>-30&&y<H)this.linhaA_(a,y,'conversa:'+a.id,Y=>{if(a.nl)this.bolha_(a.nl,W-8,Y+7);});y+=27;}}
      else if(this.abaA_===1){if(!pe.length)vazio('Nenhum pedido');for(const a of pe){this.linhaA_(a,y,null);U.botao('amigoS:'+a.id,W-54,y+4,24,16,'Sim',{pri:1});U.botao('amigoN:'+a.id,W-29,y+4,22,16,'Não');y+=27;}}
      else{U.botao('achaA',5,y,W-10,18,this.nomeA?this.nomeA:'Escrever o nome',{pri:!this.nomeA});y+=23;if(this.achaA&&!this.achaA.length)vazio('Ninguém com esse nome');for(const a of this.achaA||[]){this.linhaA_(a,y,null);if(!a.am&&!(am||[]).some(q=>q.id===a.id))U.botao('amigoP:'+a.id,W-40,y+4,33,16,'Pedir',{pri:1});y+=27;}}
      return y+3;});this.volta_(y0);U.txt('Amigos',W/2,y0+2,T.claro,{meio:1});this.sinal_(y0);},
  // ---------- uma conversa ----------
  ini_conversa(){this.noFimA_=true;this.certA=null;const id=this.com=this.d.com;if(id==='grupo'){this.nlG=0;return;}const a=(this.amigos||[]).find(q=>q.id===id);if(a)a.nl=0;this.rede?.manda({t:'cartas',com:id});},
  passa_conversa(){},
  des_conversa(){const U=this.U,{W,H}=this,y0=this.topo+4,id=this.com,g=id==='grupo',a=(this.amigos||[]).find(q=>q.id===id),l=this.carta_?.[id]||[],Q=this.Jn,chama=a&&a.on&&Q?.cidade&&a.onde==='cidade';this.fundoO();const y=y0+(g?19:32),fim=H-24;if(this.arr)this.noFimA_=(this.rolaA||0)>=(this.rolaAM||0)-2;else if(this.noFimA_!==false)this.rolaA=this.rolaAM;
    let dia='';const bl=l.map(c=>{const t=U.quebra(c.x,84),d=new Date(c.q),k=d.toDateString(),h=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),novo=k!==dia;dia=k;return{c,t,h,novo:novo?(k===new Date().toDateString()?'Hoje':String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')):'',a:t.length*9+(g&&!c.eu?25:16)};}),tot=bl.reduce((s,b)=>s+b.a+2+(b.novo?12:0),0);
    this.pagina_(y,fim,ro=>{let Y=Math.max(y+2,fim-3-tot)-ro;for(const b of bl){if(b.novo){U.txt(b.novo,W/2,Y+2,T.fraco,{meio:1});Y+=12;}const eu=b.c.eu,w=Math.max(...b.t.map(t=>U.larg(t)),U.larg(b.h),g&&!eu?U.larg(b.c.n||''):0)+10,x=eu?W-w-5:3;if(Y+b.a>y-4&&Y<fim){U.painel(x,Y,w,b.a-1,{b:eu?[120,90,70]:[70,54,84],f:eu?[58,38,36]:[30,21,40]});let q=Y+4;if(g&&!eu){U.txt(b.c.n||'',x+5,q,[150,200,255]);q+=9;}b.t.forEach((t,j)=>U.txt(t,x+5,q+j*9,T.claro));U.txt(b.h,x+w-4-U.larg(b.h),Y+b.a-11,[126,106,130]);}Y+=b.a+2;}return Y+1;});
    if(!l.length)U.txt('Diga oi!',W/2,y+40,T.fraco,{meio:1});U.botao('escreveA',4,H-21,W-8,17,'Escrever',{pri:1});this.volta_(y0);U.txt(g?'Grupo':a?.nome||'',W/2,y0+2,T.claro,{meio:1});
    if(a){const s=a.on?(a.onde==='horda'?'Na horda '+a.h:'Na cidade'):a.q?'Saiu '+ha(a.q):'';for(let j=0;j<3;j++)for(let i=0;i<3;i++)U.ret(20+i,y0+19+j,1,1,a.on?VERDE:CINZA);U.txt(s,26,y0+17,a.on?VERDE:T.fraco);if(chama)U.botao('chamaA:'+a.id,W-41,y0+14,37,15,'Chamar',{pri:1});else U.botao('tiraA:'+a.id,W-41,y0+14,37,15,this.certA===a.id?'Certeza?':'Remover',{c:this.certA===a.id?T.mal:T.fraco});}},
  // ---------- toques ----------
  clicaAmigos_(a,b){const r=this.rede;if(a==='amigosM'){this.vai('amigos',{de:'jogo'});return true;}if(a==='amigosP'){this.vai('amigos',{de:'jogo',aba:1});return true;}if(a==='abaA_'){this.abaA_=+b;this.rolaA=0;this.som?.toca('clique');return true;}
    if(a==='avisoA'){const o=this.avisosA?.shift();if(!o?.vai)return true;const [t,c]=o.vai.split(':');if(t==='conversa')this.vai('conversa',{de:'jogo',com:c});else this.vai('amigos',{de:'jogo',aba:1});return true;}
    if(a==='conversa'){this.vai('conversa',{de:'amigos',com:b});return true;}if(a==='escreveA'){this.escreve_(t=>{if(!r?.manda({t:'carta',para:this.com,x:t}))this.avisaA_(r?.falta||'Sem conexão',null,T.mal);});return true;}
    if(a==='achaA'){this.escreve_(t=>{this.nomeA=t;this.achaA=null;r?.manda({t:'amigoAcha',nome:t});},12);return true;}if(a==='amigoP'){r?.manda({t:'amigoPede',id:b});return true;}if(a==='amigoS'){r?.manda({t:'amigoSim',id:b});this.som?.toca('nivel');return true;}if(a==='amigoN'){r?.manda({t:'amigoNao',id:b});return true;}
    if(a==='tiraA'){if(this.certA!==b){this.certA=b;return true;}this.certA=null;r?.manda({t:'amigoTira',id:b});this.vai('amigos',{de:'jogo'});return true;}if(a==='chamaA'){this.mandaFicha_();r?.manda({t:'convida',id:b});this.vai('jogo');return true;}
    if(a==='socorro'){const Q=this.Jn;if(!Q||Q.cidade)return true;if(!r?.on){this.avisaA_(r?.falta||'Sem conexão',null,T.mal);return true;}const{leva,...ini}=Q.ini;if(!Q.rede){this.mandaFicha_();r.manda({t:'onde',h:1});}r.manda({t:'socorro',...(Q.rede?{}:{ini})});return true;}
    if(a==='socorroS'){const s=this.pedeS;this.pedeS=null;if(!s)return true;if(b==='1'){this.mandaFicha_();r?.manda({t:'socorroSim',de:s.de});}else r?.manda({t:'socorroNao',de:s.de});return true;}return false;},
  // o botão das mensagens, com o verdinho e quantas faltam ler
  botaoA_(x,y){const U=this.U,n=this.naoLidas_(),on=(this.amigos||[]).some(a=>a.on);U.botao('amigosM',x,y,15,15,'',{f:T.fundo,ic:'balao',icc:n&&(this.t>>3)%3?T.ouro:T.fraco});if(on)for(let j=0;j<4;j++)for(let i=0;i<4;i++)if(!((i===0||i===3)&&(j===0||j===3)))U.ret(x-1+i,y+12+j,1,1,VERDE);if(n){U.ret(x+10,y-2,6,6,T.mal);}},
});
})();
