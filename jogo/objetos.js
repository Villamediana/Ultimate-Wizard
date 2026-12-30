// OBJETOS — o que cai dos inimigos: material para o ferreiro e para a costura, coisa de valor e coisa que não vale nada. Cada inimigo larga a sua.
// Quem sorteia é a semente da horda: o celular mostra caindo, e o servidor chega na mesma lista sem perguntar nada a ele.
(raiz=>{'use strict';
const no=typeof require!=='undefined'&&typeof module!=='undefined',N=raiz.Nucleo||(no?require('./nucleo.js'):null);
// t: f ferro (cajados) · p pano (roupas) · c de chefe · t tesouro · l lixo | v: quanto a Firmina paga | de: quem larga | h: a partir de que horda
const L=[
 ['carvao','Carvão vivo','f',5,'brasa'],['ponta','Ponta de flecha','f',7,'arqueira'],['presa','Presa de lobo','f',9,'lobo'],['placa','Placa de ferro','f',12,'armadura'],['aco','Aço antigo','f',18,'cavaleiro'],['lamina','Lâmina fina','f',24,'assassino'],['nucleo','Coração de pedra','f',30,'golem'],
 ['fio','Fio de sombra','p',5,'sombra'],['asa','Asa de morcego','p',6,'morcego'],['gosma','Gosma','p',8,'lodo'],['cinza','Cinza de ritual','p',16,'invocador'],['osso','Osso riscado','p',20,'xama'],['couro','Couro grosso','p',26,'bruto'],
 ['selo','Selo do guardião','c',120,'guardiao'],['olho','Olho de gigante','c',180,'gigante'],['pagina','Página arrancada','c',160,'rival'],['mascara','Máscara rachada','c',140,'impostor'],
 ['colher','Colher de prata','t',60,1],['anel','Anel sem dono','t',110,5],['relogio','Relógio parado','t',180,10],['boneca','Boneca de porcelana','t',240,12],['taca','Taça de ouro','t',300,15],['moeda','Moeda de 1033','t',420,20],['colar','Colar de pérolas','t',600,26],['caixinha','Caixinha de música','t',800,32],['estatueta','Estatueta de jade','t',1100,40],['coroa','Coroa rachada','t',1800,50],
 ['meia','Meia furada','l',1],['bota','Bota sem par','l',2],['pote','Pote vazio','l',2],['graveto','Graveto','l',1],['botao','Botão','l',3],['coco','Cocô de morcego','l',1,'morcego']];
const OBJ={},OBJS=L.map(([id,n,t,v,de])=>OBJ[id]={id,n,t,v,de:typeof de==='string'?de:'',h:typeof de==='number'?de:0});
const DE={};for(const o of OBJS)if(o.de&&o.t!=='l')DE[o.de]=o.id;
const LIXO=OBJS.filter(o=>o.t==='l'&&!o.de).map(o=>o.id),TES=OBJS.filter(o=>o.t==='t'),CHEFES=['selo','olho','pagina'];
// bicho forte larga mais vezes
const CH={sombra:.16,brasa:.18,morcego:.14,lodo:.20,arqueira:.20,lobo:.22,armadura:.24,invocador:.28,cavaleiro:.28,xama:.28,golem:.34,assassino:.30,bruto:.36};
const deChefe={guardiao:'selo',gigante:'olho',rival:'pagina',coveiro:'selo',sineiro:'selo',devorador:'olho',tecela:'olho',relojoeiro:'pagina',sollua:'pagina'};
// fila: quem veio na horda [{tipo,elite,chefe}] · devolve uma lista do mesmo tamanho: o que cada um larga para esta pessoa. sorte 1 é o normal
function larga(fila,h,sem,k,gente=1,sorte=1){const r=N.sorteio((sem^(h*50021)^((k+1)*7368787))|0),d=sorte/(1+.35*(gente-1));return fila.map(q=>{const a=r(),b=r(),c=r();if(q.chefe)return deChefe[q.chefe.t]||null;const e=q.elite?2.4:1;
  if(a<.008*d*(q.elite?5:1)){const l=TES.filter(o=>o.h<=h);return l[Math.min(l.length-1,(Math.sqrt(b)*l.length)|0)]?.id||null;}
  if(b<CH[q.tipo]*d*e)return DE[q.tipo]||null;if(c<.07*d)return q.tipo==='morcego'?'coco':LIXO[(a*7919*LIXO.length|0)%LIXO.length];return null;});}
// e o que mais o chefe deixa: material de quem mora naquela altura, e às vezes a marca de outro chefe
function extra(h,sem,k,sorte=1){const r=N.sorteio((sem^(h*91813)^((k+1)*1299709))|0),t=[['brasa',1],['sombra',1],['morcego',2],['lodo',2],['arqueira',3],['lobo',4],['armadura',6],['invocador',8],['cavaleiro',9],['xama',11],['golem',12],['assassino',14],['bruto',16]].filter(q=>q[1]<=h).slice(-7),l=[];for(let i=0,n=3+(r()*3*sorte|0);i<n;i++)l.push(DE[t[(r()*t.length)|0][0]]);if(r()<.22*sorte)l.push(CHEFES[(r()*3)|0]);return l;}
const junta=l=>{const o={};for(const id of l)if(id)o[id]=(o[id]|0)+1;return o;};
const api={OBJ,OBJS,larga,extra,junta,DE};if(typeof module!=='undefined')module.exports=api;raiz.Objetos=api;
})(typeof globalThis!=='undefined'?globalThis:this);
