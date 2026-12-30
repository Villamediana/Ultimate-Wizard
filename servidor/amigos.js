'use strict';
/* Amigos, mensagens e pedido de ajuda. Amizade precisa do sim dos dois. Mensagem só entre amigos ou dentro do grupo, e fica guardada para quem está fora.
   Pedir ajuda só existe dentro de uma horda: quem aceita entra na horda de quem pediu, ela recomeça com os dois, e valem as regras de quem ajuda. */
module.exports=ctx=>{
const {db,J,S,manda,erro,agora,log,Mago,limpaT,socorre,todos}=ctx,LIMA=60,GUARDA=80;
db.exec(`CREATE TABLE IF NOT EXISTS amigos(a TEXT NOT NULL, b TEXT NOT NULL, quando INTEGER, PRIMARY KEY(a,b)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS pedidos(de TEXT NOT NULL, para TEXT NOT NULL, quando INTEGER, PRIMARY KEY(para,de)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS cartas(n INTEGER PRIMARY KEY AUTOINCREMENT, par TEXT NOT NULL, de TEXT NOT NULL, x TEXT NOT NULL, quando INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS cartapar ON cartas(par,n);
CREATE TABLE IF NOT EXISTS lidas(id TEXT NOT NULL, com TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY(id,com)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS pornome ON jogadores(nome COLLATE NOCASE);
DELETE FROM cartas WHERE quando<${Date.now()-90*864e5};DELETE FROM pedidos WHERE quando<${Date.now()-60*864e5};`);
const q={l:db.prepare('SELECT j.id,j.nome,j.nivel,j.viva,j.horda,j.ficha,j.visto FROM amigos a JOIN jogadores j ON j.id=a.b WHERE a.a=? LIMIT 80'),n:db.prepare('SELECT COUNT(*) n FROM amigos WHERE a=?'),tem:db.prepare('SELECT 1 FROM amigos WHERE a=? AND b=?'),poe:db.prepare('INSERT OR IGNORE INTO amigos(a,b,quando) VALUES(?,?,?)'),tira:db.prepare('DELETE FROM amigos WHERE a=? AND b=?'),
 pl:db.prepare('SELECT j.id,j.nome,j.nivel,j.ficha FROM pedidos p JOIN jogadores j ON j.id=p.de WHERE p.para=? ORDER BY p.quando DESC LIMIT 30'),pp:db.prepare('INSERT OR REPLACE INTO pedidos(de,para,quando) VALUES(?,?,?)'),pt:db.prepare('SELECT 1 FROM pedidos WHERE de=? AND para=?'),px:db.prepare('DELETE FROM pedidos WHERE de=? AND para=?'),pn:db.prepare('SELECT COUNT(*) n FROM pedidos WHERE de=?'),
 ci:db.prepare('INSERT INTO cartas(par,de,x,quando) VALUES(?,?,?,?)'),cl:db.prepare('SELECT n,de,x,quando FROM cartas WHERE par=? ORDER BY n DESC LIMIT 50'),cd:db.prepare('DELETE FROM cartas WHERE par=? AND n<=(SELECT n FROM cartas WHERE par=? ORDER BY n DESC LIMIT 1 OFFSET ?)'),cn:db.prepare('SELECT COUNT(*) n FROM cartas WHERE par=? AND de<>? AND n>?'),cu:db.prepare('SELECT x,de,quando FROM cartas WHERE par=? ORDER BY n DESC LIMIT 1'),
 lg:db.prepare('SELECT n FROM lidas WHERE id=? AND com=?'),lp:db.prepare('INSERT INTO lidas(id,com,n) VALUES(?,?,?) ON CONFLICT(id,com) DO UPDATE SET n=MAX(n,excluded.n)'),
 busca:db.prepare("SELECT id,nome,nivel,ficha FROM jogadores WHERE nome LIKE ? ESCAPE '\\' AND id<>? AND ficha IS NOT NULL ORDER BY visto DESC LIMIT 8"),um:db.prepare('SELECT id,nome FROM jogadores WHERE id=?')};
const par=(a,b)=>a<b?a+'|'+b:b+'|'+a,cara=f=>{try{const g=JSON.parse(f||'null')||{};return{casa:g.casa|0,cara:g.cara|0,cor:g.cor|0};}catch{return{casa:0,cara:0,cor:0};}};
// onde a pessoa está agora: '' fora, cidade, horda
const onde=o=>!o?.ws?'':o.sala&&o.sala.st==='joga'||o.solo_?'horda':'cidade';
const ficha=r=>{const o=J.get(r.id);return{id:r.id,nome:r.nome,nivel:o?.ficha?.nivel||r.nivel,h:o?.viva||r.viva||1,on:o?.ws?1:0,onde:onde(o),q:r.visto,...cara(r.ficha)};};
function lista(j){const l=q.l.all(j.id).map(r=>{const p=par(j.id,r.id),u=q.cu.get(p);return{...ficha(r),nl:q.cn.get(p,j.id,q.lg.get(j.id,r.id)?.n||0).n,...(u?{u:u.x.slice(0,40),uq:u.quando}:{})};});j.am=new Set(l.map(a=>a.id));manda(j,{t:'amigos',l,ped:q.pl.all(j.id).map(r=>({id:r.id,nome:r.nome,nivel:r.nivel,...cara(r.ficha)}))});}
// avisa os amigos que estão por aqui que algo mudou
function conta(j){if(!j.am)return;for(const id of j.am){const o=J.get(id);if(o?.ws&&o.am?.has(j.id))manda(o,{t:'amigoE',id:j.id,on:j.ws?1:0,onde:onde(j),h:j.viva||1,nivel:j.ficha?.nivel||1});}}
const calma=(j,k,n,ms)=>{const t=agora(),c=(j.calma_=j.calma_||{});c[k]=(c[k]||[]).filter(x=>t-x<ms);if(c[k].length>=n){erro(j,'Calma, espera um pouco');return false;}c[k].push(t);return true;};
const amigo=(j,id)=>!!q.tem.get(j.id,id);
function junta(j,id){const t=agora();q.poe.run(j.id,id,t);q.poe.run(id,j.id,t);q.px.run(id,j.id);q.px.run(j.id,id);lista(j);const o=J.get(id);if(o?.ws){lista(o);manda(o,{t:'amigoSim',nome:j.nome});}}
const FAZ={
 amigos:lista,
 amigoPede(j,m){const id=String(m.id||'').slice(0,40),r=id!==j.id&&q.um.get(id);if(!r||amigo(j,id)||!calma(j,'ped',8,60e3))return;if(q.n.get(j.id).n>=LIMA)return erro(j,'Sua lista está cheia');/* os dois pediram: já é amizade */if(q.pt.get(id,j.id))return junta(j,id);if(q.pn.get(j.id).n>=40)return erro(j,'Muitos pedidos esperando');q.pp.run(j.id,id,agora());manda(j,{t:'amigoFoi',nome:r.nome});const o=J.get(id);if(o?.ws){manda(o,{t:'amigoPed',nome:j.nome});lista(o);}},
 amigoSim(j,m){const id=String(m.id||'');if(!q.pt.get(id,j.id))return lista(j);if(q.n.get(j.id).n>=LIMA||q.n.get(id).n>=LIMA)return erro(j,'Lista cheia');junta(j,id);},
 amigoNao(j,m){q.px.run(String(m.id||''),j.id);lista(j);},
 amigoTira(j,m){const id=String(m.id||'');q.tira.run(j.id,id);q.tira.run(id,j.id);lista(j);const o=J.get(id);if(o?.ws)lista(o);},
 amigoAcha(j,m){const n=Mago.limpa(m.nome);if(n.length<2||!calma(j,'acha',10,60e3))return;manda(j,{t:'amigoAcha',l:q.busca.all(n.replace(/[%_\\]/g,'\\$&')+'%',j.id).map(r=>({id:r.id,nome:r.nome,nivel:r.nivel,am:amigo(j,r.id)?1:0,on:J.get(r.id)?.ws?1:0,...cara(r.ficha)}))});},
 // com: o amigo. abre a conversa e marca como lida
 cartas(j,m){const id=String(m.com||'');if(!amigo(j,id))return;const l=q.cl.all(par(j.id,id));if(l.length)q.lp.run(j.id,id,l[0].n);manda(j,{t:'cartas',com:id,l:l.reverse().map(c=>({eu:c.de===j.id?1:0,x:c.x,q:c.quando}))});},
 carta(j,m){const x=limpaT(m.x);if(!x||!calma(j,'carta',8,10e3))return;if(m.para==='grupo'){const s=j.sala;if(!s)return;for(const g of s.jog)manda(g,{t:'carta',de:'grupo',id:j.id,nome:j.nome,x,q:agora(),eu:g===j?1:0});return;}
   const id=String(m.para||'');if(!amigo(j,id))return erro(j,'Vocês ainda não são amigos');const p=par(j.id,id),t=agora(),n=Number(q.ci.run(p,j.id,x,t).lastInsertRowid);q.cd.run(p,p,GUARDA);q.lp.run(j.id,id,n);manda(j,{t:'carta',de:id,nome:j.nome,x,q:t,eu:1});const o=J.get(id);if(o?.ws)manda(o,{t:'carta',de:j.id,nome:j.nome,x,q:t,eu:0});},
 lida(j,m){const id=String(m.com||''),l=q.cl.all(par(j.id,id));if(l.length)q.lp.run(j.id,id,l[0].n);},
 // para: ids, ou vazio para todos os amigos que estão por aqui. ini: a folha da horda, quando a pessoa está sozinha
 socorro(j,m){if(!calma(j,'soc',4,60e3))return;const s=j.sala;if(s&&(s.st!=='joga'||s.modo!=='infinito'||s.ini.modo))return erro(j,'Só dá para pedir ajuda dentro da horda');if(s&&s.jog.filter((o,i)=>!s.fora[i]).length>=4)return erro(j,'O grupo está cheio');
   const ini=s?null:ctx.folhaSoc(j,m.ini);if(!s&&!ini)return erro(j,'Tente de novo na próxima horda');const h=s?s.ini.horda:ini.horda,am=new Set(q.l.all(j.id).map(r=>r.id)),quer=Array.isArray(m.para)&&m.para.length?m.para.slice(0,30).map(String).filter(id=>am.has(id)):[...am];let n=0;j.soc={t:agora(),ini,h,para:new Set(quer),sala:s||null};
   for(const id of quer){const o=J.get(id);if(o?.ws&&o!==j){n++;manda(o,{t:'socorro',de:j.id,nome:j.nome,h,nivel:j.ficha.nivel,casa:j.ficha.casa});}}manda(j,{t:'socorroFoi',n});},
 // passou de horda enquanto espera: a folha é outra
 socorroIni(j,m){const c=j.soc;if(!c||c.sala||agora()-c.t>75e3)return;const ini=ctx.folhaSoc(j,m.ini);if(ini){c.ini=ini;c.h=ini.horda;}},
 socorroSim(j,m){const o=J.get(String(m.de||'')),c=o?.soc;if(!c||!o.ws||agora()-c.t>75e3||!c.para.has(j.id))return erro(j,'O pedido já acabou');if(j.sala&&j.sala.st==='joga'||j.solo_)return erro(j,'Termine a sua horda antes');const r=socorre(o,j,c);if(r)return erro(j,r);log('socorro',j.nome,'→',o.nome,'horda',c.h);},
 socorroNao(j,m){const o=J.get(String(m.de||''));if(o?.soc?.para.has(j.id)){o.soc.para.delete(j.id);manda(o,{t:'socorroNao',nome:j.nome});}},
 // o celular diz que está numa horda sozinho: é o que aparece para os amigos
 onde(j,m){const v=m.h?1:0;if(v!==(j.solo_|0)){j.solo_=v;if(!v)j.soc=null;conta(j);}},
};
return{FAZ,chegou(j){j.solo_=0;j.soc=null;lista(j);conta(j);},saiu(j){j.soc=null;conta(j);},conta};
};
