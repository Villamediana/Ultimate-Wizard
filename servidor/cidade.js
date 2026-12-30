'use strict';
/* A cidade do Cooperativo: quem está em cada praça, a conversa, a bolsa de cada um (dinheiro, cajados, cristais), o ferreiro, as barracas,
   os clãs, a obra de todo mundo e o que acontece por lá. Dinheiro e arma só existem aqui: o celular mostra, quem sorteia e guarda é o servidor. */
const crypto=require('crypto');
module.exports=ctx=>{
const {db,J,S,manda,erro,agora,log,Mago,B,CI,Infinitos,Objetos,topoH,barra}=ctx,OBJ=Objetos.OBJ,rnd=()=>crypto.randomInt(0,1e9)/1e9,dado=(a,b)=>a+Math.floor(rnd()*(b-a+1)),um=l=>l[Math.floor(rnd()*l.length)];
db.exec(`CREATE TABLE IF NOT EXISTS bolsas(id TEXT PRIMARY KEY, dados TEXT NOT NULL, visto INTEGER);
CREATE TABLE IF NOT EXISTS mundo(k TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS barracas(id INTEGER PRIMARY KEY AUTOINCREMENT, dono TEXT NOT NULL, nome TEXT NOT NULL, item TEXT NOT NULL, preco INTEGER NOT NULL, quando INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS clas(id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL UNIQUE, sigla TEXT NOT NULL UNIQUE, dono TEXT NOT NULL, criado INTEGER);
CREATE TABLE IF NOT EXISTS membros(id TEXT PRIMARY KEY, cla INTEGER NOT NULL, quando INTEGER);
CREATE INDEX IF NOT EXISTS porcla ON membros(cla);CREATE INDEX IF NOT EXISTS barradono ON barracas(dono);
CREATE TABLE IF NOT EXISTS clafala(n INTEGER PRIMARY KEY AUTOINCREMENT, cla INTEGER NOT NULL, nome TEXT NOT NULL, x TEXT NOT NULL, quando INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS falapor ON clafala(cla,n);
CREATE TABLE IF NOT EXISTS clameta(cla INTEGER NOT NULL, semana TEXT NOT NULL, meta INTEGER NOT NULL, pago INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(cla,semana));
CREATE TABLE IF NOT EXISTS clachefe(cla INTEGER NOT NULL, semana TEXT NOT NULL, id TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(cla,semana,id));
DELETE FROM membros WHERE id NOT IN (SELECT id FROM jogadores);
DELETE FROM clas WHERE id NOT IN (SELECT cla FROM membros);
UPDATE clas SET dono=(SELECT id FROM membros WHERE cla=clas.id ORDER BY quando LIMIT 1) WHERE dono NOT IN (SELECT id FROM membros WHERE cla=clas.id);`);
const q={bp:db.prepare('SELECT dados FROM bolsas WHERE id=?'),bs:db.prepare('INSERT INTO bolsas(id,dados,visto) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET dados=excluded.dados, visto=excluded.visto'),
 mp:db.prepare('SELECT v FROM mundo WHERE k=?'),ms:db.prepare('INSERT INTO mundo(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v'),
 /* as minhas aparecem sempre, mesmo que a feira encha */bl:db.prepare('SELECT * FROM (SELECT id,dono,nome,item,preco FROM barracas WHERE dono<>? ORDER BY id DESC LIMIT 80) UNION ALL SELECT id,dono,nome,item,preco FROM barracas WHERE dono=?'),bn:db.prepare('SELECT COUNT(*) n FROM barracas WHERE dono=?'),bi:db.prepare('INSERT INTO barracas(dono,nome,item,preco,quando) VALUES(?,?,?,?,?)'),bg:db.prepare('SELECT * FROM barracas WHERE id=?'),bd:db.prepare('DELETE FROM barracas WHERE id=?'),
 cl:db.prepare('SELECT c.id,c.nome,c.sigla,c.dono,COUNT(m.id) n,COALESCE(SUM(j.horda),0) h FROM clas c LEFT JOIN membros m ON m.cla=c.id LEFT JOIN jogadores j ON j.id=m.id GROUP BY c.id ORDER BY h DESC, n DESC LIMIT 40'),cg:db.prepare('SELECT * FROM clas WHERE id=?'),ci:db.prepare('INSERT INTO clas(nome,sigla,dono,criado) VALUES(?,?,?,?)'),cd:db.prepare('DELETE FROM clas WHERE id=?'),cu:db.prepare('UPDATE clas SET dono=? WHERE id=?'),
 mg:db.prepare('SELECT cla FROM membros WHERE id=?'),mi:db.prepare('INSERT OR REPLACE INTO membros(id,cla,quando) VALUES(?,?,?)'),md:db.prepare('DELETE FROM membros WHERE id=?'),ml:db.prepare('SELECT m.id,j.nome,j.horda FROM membros m JOIN jogadores j ON j.id=m.id WHERE m.cla=? ORDER BY m.quando'),mv:db.prepare('SELECT id FROM membros WHERE cla=? ORDER BY quando LIMIT 1'),
 fi:db.prepare('INSERT INTO clafala(cla,nome,x,quando) VALUES(?,?,?,?)'),fl:db.prepare('SELECT nome,x,quando FROM clafala WHERE cla=? ORDER BY n DESC LIMIT 40'),fd:db.prepare('DELETE FROM clafala WHERE cla=? AND n<=(SELECT n FROM clafala WHERE cla=? ORDER BY n DESC LIMIT 1 OFFSET 60)'),fz:db.prepare('DELETE FROM clafala WHERE cla=?'),
 tg:db.prepare('SELECT meta,pago FROM clameta WHERE cla=? AND semana=?'),ts:db.prepare('INSERT INTO clameta(cla,semana,meta) VALUES(?,?,?) ON CONFLICT(cla,semana) DO UPDATE SET meta=MAX(meta,excluded.meta)'),tp:db.prepare('UPDATE clameta SET pago=1 WHERE cla=? AND semana=? AND pago=0'),tc:db.prepare('INSERT INTO clachefe(cla,semana,id,n) VALUES(?,?,?,1) ON CONFLICT(cla,semana,id) DO UPDATE SET n=n+1'),tq:db.prepare('SELECT c.id,c.n,j.nome FROM clachefe c LEFT JOIN jogadores j ON j.id=c.id WHERE c.cla=? AND c.semana=? ORDER BY c.n DESC'),
 rec:db.prepare('SELECT id,nome,ficha FROM jogadores WHERE ficha IS NOT NULL ORDER BY visto DESC LIMIT 30')};
const mundo=(k,d)=>{try{const r=q.mp.get(k);return r?JSON.parse(r.v):d;}catch{return d;}},guarda=(k,v)=>q.ms.run(k,JSON.stringify(v));

// ---------- bolsa ----------
function bolsaDe(id){try{const r=q.bp.get(id);if(r)return{...B.nova(),...B.parte(JSON.parse(r.dados))};}catch(e){log('bolsa estragada',id,e&&e.message);}return B.nova();}
const grava=(id,b)=>q.bs.run(id,JSON.stringify(b),agora());
// r: o que acabou de acontecer, para a tela mostrar
function salva(j,r){grava(j.id,j.bolsa);if(j.ficha)Object.assign(j.ficha,Mago.mochila(j.bolsa));manda(j,{t:'bolsa',b:j.bolsa,r:r||null});}
const mudou=j=>{const p=j.praca;if(p)todos(p,{t:'cidMuda',c:cartao(j)});};
const achaC=(j,u)=>j.bolsa.armas.find(a=>a.u===u),nega=(j,x)=>manda(j,{t:'bolsa',b:j.bolsa,r:{nao:x}});
const gasta=(j,n)=>{if(j.bolsa.ouro<n)return false;j.bolsa.ouro-=n;return true;};
function ganhaC(b,c){if(b.armas.length>=B.LIMITE.armas){b.ouro+=B.vende(c);return null;}const a={u:b.u++,b:c.b,m:c.m|0,c:(c.c||[]).slice(),s:c.s??B.nasceC(c.b,rnd)};b.armas.push(a);if(!b.usa)b.usa=a.u;return a;}
// material e objeto: some junto, até 999 de cada
const poeMat=(b,o)=>{b.mat=b.mat||{};for(const k in o)b.mat[k]=Math.min(B.LIMITE.mat,(b.mat[k]|0)+o[k]);},tiraMat=(b,o)=>{for(const k in o)if(!(b.mat[k]=(b.mat[k]|0)-o[k]))delete b.mat[k];};
const quantos=v=>Math.max(1,Math.min(999,Math.floor(+v)||1));
// tira da bolsa o que a pessoa quer vender: cajado, cristal, material, peça de roupa. devolve {it} ou {nao}
function separa(j,m){const b=j.bolsa,n=quantos(m.n);if(m.u!=null){const a=achaC(j,m.u);if(!a)return null;if(a.u===b.usa)return{nao:'Está na sua mão'};b.armas=b.armas.filter(x=>x!==a);return{it:{caj:{b:a.b,m:a.m,c:a.c,s:B.lugares(a)}}};}
 if(m.c!=null){const c=String(m.c);if(!Object.hasOwn(B.CRI,c)||(b.cri[c]|0)<n)return null;b.cri[c]-=n;return{it:{cri:c,n}};}
 if(m.mat!=null){const k=String(m.mat);if(!Object.hasOwn(OBJ,k)||(b.mat?.[k]|0)<n)return null;tiraMat(b,{[k]:n});return{it:{mat:k,n}};}
 for(const [k,tem,usa,ref] of [['rou','rou','ves','rf'],['cab','cab','vca','cf']])if(m[k]!=null){const id=String(m[k]);if(!b[tem].includes(id))return null;if(b[usa]===id)return{nao:'Está no seu corpo'};b[tem]=b[tem].filter(x=>x!==id);const q=b[ref]?.[id]|0;if(q)delete b[ref][id];return{it:{[k]:id,m:q}};}return null;}
const LOJA={
 // o presente da Lia: uma vez por pessoa
 boasVindas(j){const b=j.bolsa;if(b.bv)return;b.bv=1;b.ouro+=160;b.poc=Math.min(B.LIMITE.poc,(b.poc|0)+2);const a=ganhaC(b,{b:'galho',s:1});salva(j,{ouro:160,caj:a?'galho':undefined,por:'lia'});mudou(j);},
 compra(j,m){const b=j.bolsa,cid=j.praca?.cid;if(!cid)return nega(j,'Só na cidade');if(m.o==='caj'){const c=B.VENDE[cid].includes(m.b)&&B.CAJ[m.b];if(!c||!c.o)return;if((j.ficha?.nivel|0)<c.nv)return nega(j,'Nível '+c.nv);if(b.armas.length>=B.LIMITE.armas)return nega(j,'Bolsa cheia');if(!gasta(j,c.o))return nega(j,'Falta ouro');const a=ganhaC(b,{b:c.id,s:B.nasceC(c.id,rnd,.28)});salva(j,{comprou:a.u});return mudou(j);}
   if(m.o==='rou'){const r=Object.hasOwn(B.ROU,m.b)&&B.ROU[m.b];if(!r||!r.o||b.rou.includes(r.id))return;if(!B.podeR(r.id,j.ficha.els,j.ficha.nivel))return nega(j,'Nível '+r.nv);if(!gasta(j,r.o))return nega(j,'Falta ouro');b.rou.push(r.id);b.ves=r.id;salva(j,{vestiu:r.id});return mudou(j);}
   if(m.o==='cab'){const r=Object.hasOwn(B.CAB,m.b)&&B.CAB[m.b];if(!r||!r.o||b.cab.includes(r.id))return;if(!B.podeR(r.id,j.ficha.els,j.ficha.nivel))return nega(j,'Nível '+r.nv);if(!gasta(j,r.o))return nega(j,'Falta ouro');b.cab.push(r.id);b.vca=r.id;salva(j,{vestiu:r.id});return mudou(j);}
   if(m.o==='cri'){const c=B.VENDEC[cid].includes(m.b)&&B.CRI[m.b];if(!c||!c.o)return;if(!gasta(j,c.o))return nega(j,'Falta ouro');b.cri[c.id]=(b.cri[c.id]|0)+1;return salva(j,{cri:c.id});}
   if(['poc','chama','ambar'].includes(m.o)){if((b[m.o]|0)>=B.LIMITE[m.o])return nega(j,'Não cabe mais');if(!gasta(j,B.PRECO[m.o]))return nega(j,'Falta ouro');b[m.o]=(b[m.o]|0)+1;return salva(j,{mais:m.o});}},
 empunha(j,m){const a=achaC(j,m.u);if(!a)return;if((j.ficha?.nivel|0)<B.CAJ[a.b].nv)return nega(j,'Nível '+B.CAJ[a.b].nv);j.bolsa.usa=a.u;salva(j,{usa:a.u});mudou(j);},
 vesteR(j,m){const id=String(m.r||'');if(id&&!j.bolsa.rou.includes(id))return;if(id&&!B.podeR(id,j.ficha.els,j.ficha.nivel))return nega(j,j.ficha.nivel<B.ROU[id].nv?'Nível '+B.ROU[id].nv:'É de outro elemento');j.bolsa.ves=id;salva(j,{vestiu:id});mudou(j);},
 vesteC(j,m){const id=String(m.r||'');if(id&&!j.bolsa.cab.includes(id))return;if(id&&!B.podeR(id,j.ficha.els,j.ficha.nivel))return nega(j,j.ficha.nivel<B.CAB[id].nv?'Nível '+B.CAB[id].nv:'É de outro elemento');j.bolsa.vca=id;salva(j,{vestiu:id});mudou(j);},
 // a Firmina compra qualquer coisa na hora
 vende(j,m){const q=separa(j,m);if(!q)return;if(q.nao)return nega(j,q.nao);const v=B.valor(q.it);j.bolsa.ouro+=v;salva(j,{vendeu:v});},
 melhora(j,m){const b=j.bolsa,a=achaC(j,m.u);if(!a||a.m>=B.MAXM)return;const cacos=Math.max(0,Math.min(B.MAXC,b.cacos|0,m.cacos|0)),am=m.ambar&&a.m>5&&(b.ambar|0)>0?1:0,nv=B.CAJ[a.b].nv,rec=B.receita(0,nv,a.m);if(!B.temMat(b,rec))return nega(j,'Falta material');if(!gasta(j,B.custo(nv,a.m)))return nega(j,'Falta ouro');tiraMat(b,rec);b.cacos=(b.cacos|0)-cacos;if(am)b.ambar--;const de=a.m,r={forja:a.u,de};
   if(rnd()<B.chance(a.m,cacos)){a.m++;r.deu=1;r.m=a.m;if(a.m>6)noticia(j.nome+' levou '+artigo(a)+' ao +'+a.m+'.',a.m>7);}else{const n=B.falha(a.m,am,rnd());if(n<0){r.quebrou=1;r.cacos=B.sobra(a.m);b.cacos+=r.cacos;b.armas=b.armas.filter(x=>x!==a);if(b.usa===a.u)b.usa=b.armas[0]?.u||0;for(const c of a.c)b.cri[c]=(b.cri[c]|0)+1;if(de>7)noticia('Quebrou. '+artigo(a)+' de '+j.nome+', no +'+de+'.');}else{a.m=n;r.m=n;}}
   salva(j,r);mudou(j);},
 // tenta abrir mais um encaixe. se não der, o material foi embora
 fura(j,m){const b=j.bolsa,a=achaC(j,m.u),f=a&&B.fura(a);if(!f)return;if(!B.temMat(b,f.mat))return nega(j,'Falta material');if(!gasta(j,f.o))return nega(j,'Falta ouro');tiraMat(b,f.mat);const deu=rnd()<f.ch?1:0;if(deu)a.s=B.lugares(a)+1;salva(j,{forja:a.u,furo:1,deu,s:a.s});},
 // a Amália reforça uma peça de roupa com linha e feitiço. as regras são as mesmas da bigorna
 reforca(j,m){const b=j.bolsa,cab=m.p==='cab',id=String(m.id),R=cab?b.cf=b.cf||{}:b.rf=b.rf||{},l=cab?'cab':'rou',de=R[id]|0;if(!b[l].includes(id)||de>=B.MAXM)return;const q=(cab?B.CAB:B.ROU)[id],cacos=Math.max(0,Math.min(B.MAXC,b.cacos|0,m.cacos|0)),am=m.ambar&&de>5&&(b.ambar|0)>0?1:0,rec=B.receita(1,q.nv,de);if(!B.temMat(b,rec))return nega(j,'Falta material');if(!gasta(j,B.custo(q.nv,de)))return nega(j,'Falta ouro');tiraMat(b,rec);b.cacos=(b.cacos|0)-cacos;if(am)b.ambar--;const r={forja:id,pano:l,de};
   if(rnd()<B.chance(de,cacos)){R[id]=de+1;r.deu=1;r.m=de+1;if(de>5)noticia(j.nome+' levou '+q.n+' ao +'+(de+1)+'.',de>6);}else{const n=B.falha(de,am,rnd());if(n<0){r.quebrou=1;r.cacos=B.sobra(de);b.cacos+=r.cacos;delete R[id];b[l]=b[l].filter(x=>x!==id);if(b[cab?'vca':'ves']===id)b[cab?'vca':'ves']='';if(de>7)noticia('Rasgou. '+q.n+' de '+j.nome+', no +'+de+'.');}else{r.m=n;if(n)R[id]=n;else delete R[id];}}
   salva(j,r);mudou(j);},
 encaixa(j,m){const b=j.bolsa,a=achaC(j,m.u),c=String(m.c);if(!a||!Object.hasOwn(B.CRI,c)||!((b.cri[c]|0)>0))return;if(a.c.length>=B.lugares(a))return nega(j,'Não tem lugar');b.cri[c]--;/* pode não pegar: aí o cristal vira caco */if(rnd()<B.encaixe(c,a.c.length)){a.c.push(c);salva(j,{encaixou:c,u:a.u});}else{b.cacos=(b.cacos|0)+1;salva(j,{trincou:c,u:a.u});}},
 // o poder que fica no botão da horda
 podUsa(j,m){const b=j.bolsa,id=String(m.id||'');if(id&&!(b.pod||[]).includes(id))return;b.podU=id;salva(j,{pod:id});},
 racha(j,m){const a=achaC(j,m.u);if(!a||!a.c[m.i|0])return;a.c.splice(m.i|0,1);salva(j,{rachou:1,u:a.u});},
};
const artigo=a=>B.CAJ[a.b].n;

// ---------- barracas: o que um vende para o outro ----------
const itemOk=x=>x&&(x.caj?B.boa(x.caj):x.cri?Object.hasOwn(B.CRI,x.cri):x.mat?Object.hasOwn(OBJ,x.mat):x.rou?Object.hasOwn(B.ROU,x.rou):x.cab?Object.hasOwn(B.CAB,x.cab):false);
// cabe na bolsa de quem vai receber? devolve o motivo se não
const naoCabe=(b,it)=>it.caj&&b.armas.length>=B.LIMITE.armas?'Bolsa cheia':it.rou&&b.rou.includes(it.rou)||it.cab&&b.cab.includes(it.cab)?'Você já tem':it.mat&&(b.mat?.[it.mat]|0)+(it.n||1)>B.LIMITE.mat?'Não cabe mais':'';
const listaB=j=>manda(j,{t:'barracas',l:q.bl.all(j.id,j.id).map(r=>({id:r.id,n:r.nome,meu:r.dono===j.id?1:0,i:JSON.parse(r.item),p:r.preco}))});
const FEIRA={barracas:listaB,
 poeB(j,m){if(barra(j))return;const p=Math.floor(+m.preco);if(!(p>=1&&p<=999999))return nega(j,'Preço?');if(q.bn.get(j.id).n>=8)return nega(j,'Só oito por vez');const z=separa(j,m);if(!z)return;if(z.nao)return nega(j,z.nao);q.bi.run(j.id,j.nome,JSON.stringify(z.it),p,agora());salva(j,{pos:1});listaB(j);},
 compraB(j,m){const r=q.bg.get(m.id|0);if(!r){nega(j,'Já levaram');return listaB(j);}if(r.dono===j.id)return;const it=JSON.parse(r.item);if(!itemOk(it))return;const nc=naoCabe(j.bolsa,it);if(nc)return nega(j,nc);if(!gasta(j,r.preco))return nega(j,'Falta ouro');q.bd.run(r.id);entrega(j.bolsa,it);salva(j,{comprou:1});const v=Math.max(1,Math.round(r.preco*(1-B.TAXA))),d=J.get(r.dono);if(d&&d.bolsa){d.bolsa.ouro+=v;salva(d,{venda:v,quem:j.nome});}else{const b=bolsaDe(r.dono);b.ouro+=v;grava(r.dono,b);}listaB(j);},
 tiraB(j,m){const r=q.bg.get(m.id|0);if(!r||r.dono!==j.id)return listaB(j);const it=JSON.parse(r.item),nc=naoCabe(j.bolsa,it);if(nc)return nega(j,nc);q.bd.run(r.id);entrega(j.bolsa,it);salva(j,{voltou:1});listaB(j);}};
const entrega=(b,it)=>{if(it.caj)ganhaC(b,{...it.caj,s:B.lugares(it.caj)});else if(it.cri)b.cri[it.cri]=(b.cri[it.cri]|0)+(it.n||1);else if(it.mat)poeMat(b,{[it.mat]:it.n||1});else for(const [k,ref] of [['rou','rf'],['cab','cf']])if(it[k]){if(!b[k].includes(it[k]))b[k].push(it[k]);if(it.m)(b[ref]=b[ref]||{})[it[k]]=it.m;}};

// ---------- clãs ----------
const claDe=id=>{const r=q.mg.get(id);return r?q.cg.get(r.cla)||null:null;};
// a meta da semana: o clã inteiro soma chefes vencidos, de segunda a domingo. cresce com o tamanho dele e nunca encolhe no meio
const semana=(t=agora())=>{const d=BRT(t);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10);},fimSemana=()=>Date.parse(semana()+'T03:00:00Z')+7*864e5,metaDe=n=>8+4*n,premio=m=>({ouro:300+12*Math.min(m,128),cacos:3,mat:{selo:1,olho:1}});
function metaC(c){const s=semana();q.ts.run(c.id,s,metaDe(q.ml.all(c.id).length));const r=q.tg.get(c.id,s),l=q.tq.all(c.id,s);return{n:l.reduce((a,x)=>a+x.n,0),meta:r.meta,pago:r.pago,fim:fimSemana(),quem:l.slice(0,30).map(x=>({n:x.nome||'?',q:x.n})),premio:premio(r.meta)};}
const doCla=(id,o)=>{for(const g of J.values())if(g.cla&&g.cla.id===id)manda(g,o);};
function falaCla(id,nome,x){q.fi.run(id,nome,x,agora());q.fd.run(id,id);doCla(id,{t:'claMsg',nome,x,q:agora()});}
// mais um chefe para a conta do clã. bateu a meta: todo mundo que ajudou recebe, mesmo quem não está jogando agora
function chefeCla(j){const c=j.cla;if(!c)return;const s=semana();metaC(c);q.tc.run(c.id,s,j.id);const m=metaC(c);doCla(c.id,{t:'claMeta',n:m.n,meta:m.meta});if(m.pago||m.n<m.meta||!q.tp.run(c.id,s).changes)return;for(const x of q.tq.all(c.id,s)){const o=J.get(x.id),b=o?.bolsa||bolsaDe(x.id),p=premio(m.meta),k=B.CRIS[Math.floor(rnd()*B.CRIS.length)].id;b.ouro+=p.ouro;b.cacos=(b.cacos|0)+p.cacos;poeMat(b,p.mat);b.cri[k]=(b.cri[k]|0)+1;if(o?.bolsa)salva(o,{ouro:p.ouro,cacos:p.cacos,cri:k,saque:p.mat,por:'cla'});else grava(x.id,b);}falaCla(c.id,'','A meta da semana foi batida! Quem ajudou já recebeu.');noticia('O clã '+c.nome+' bateu a meta da semana.');}
let CL=null,clT=0;const listaCl=()=>{if(!CL||agora()-clT>5000){clT=agora();CL=q.cl.all().map(c=>({id:c.id,nome:c.nome,sigla:c.sigla,n:c.n,h:c.h}));}return CL;};
const listaC=j=>{const c=j.cla;manda(j,{t:'clas',meu:c?{sem:metaC(c),falas:q.fl.all(c.id).reverse().map(f=>({nome:f.nome,x:f.x,q:f.quando})),id:c.id,nome:c.nome,sigla:c.sigla,dono:c.dono===j.id?1:0,m:q.ml.all(c.id).map(x=>({n:x.nome,h:x.horda,d:x.id===c.dono?1:0,on:J.get(x.id)?.ws?1:0}))}:null,l:listaCl()});};
const CLA={clas:listaC,
 // a conversa do clã chega em quem estiver em qualquer cidade, ou no meio de uma horda
 falaC(j,m){if(!j.cla)return;const x=limpaT(m.x);if(!x)return;const t=agora();j.falasC=(j.falasC||[]).filter(q=>t-q<12000);if(j.falasC.length>=6)return erro(j,'Calma, espera um pouco');j.falasC.push(t);falaCla(j.cla.id,j.nome,x);},
 claCria(j,m){if(j.cla)return nega(j,'Você já tem clã');const nome=Mago.limpa(m.nome).slice(0,12),sigla=String(m.sigla||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);if(nome.length<3||sigla.length<2)return nega(j,'Nome muito curto');if(j.bolsa.ouro<B.PRECO.cla)return nega(j,'Falta ouro');let id;try{id=Number(q.ci.run(nome,sigla,j.id,agora()).lastInsertRowid);}catch{return nega(j,'Já existe um assim');}gasta(j,B.PRECO.cla);q.mi.run(j.id,id,agora());j.cla=q.cg.get(id);CL=null;noticia('Nasceu um clã: '+nome+'.');salva(j,{cla:1});mudou(j);listaC(j);},
 claEntra(j,m){if(j.cla)return;const c=q.cg.get(m.id|0);if(!c)return listaC(j);if(q.ml.all(c.id).length>=30)return nega(j,'Clã cheio');q.mi.run(j.id,c.id,agora());j.cla=c;mudou(j);listaC(j);},
 claSai(j){const c=j.cla;if(!c)return;q.md.run(j.id);j.cla=null;if(c.dono===j.id){const n=q.mv.get(c.id);if(n)q.cu.run(n.id,c.id);else{q.cd.run(c.id);q.fz.run(c.id);}}for(const o of J.values())if(o.cla&&o.cla.id===c.id)o.cla=claDe(o.id);mudou(j);listaC(j);}};

// ---------- praças ----------
const MAXG=28,PR=new Map();let nv=0;
const cartao=j=>({id:j.id,num:j.num,nome:j.nome,nivel:j.ficha.nivel,casa:j.ficha.casa,cara:j.ficha.cara,cor:j.ficha.cor|0,arma:j.ficha.arma?{b:j.ficha.arma.b,m:j.ficha.arma.m,c:j.ficha.arma.c}:null,rou:j.ficha.rou||'',cab:j.ficha.cab||'',cla:j.cla?.sigla||'',...(j.praca?{x:j.px,y:j.py,m:j.pm,g:j.pg}:{})});
const todos=(p,o,menos)=>{const t=JSON.stringify(o);for(const g of p.gente)if(g!==menos&&g.ws&&g.ws.readyState===1&&g.ws.bufferedAmount<5e5)g.ws.send(t);};
const tudo=o=>{for(const p of PR.values())todos(p,o);};
const coord=(v,mx)=>Math.max(0,Math.min(mx,+v||0));
const gruposDe=cid=>[...S.values()].filter(s=>s.modo==='infinito'&&!s.ev&&s.st==='espera'&&s.cid===cid&&s.jog.length<4&&s.jog.some(j=>j.ws)).slice(0,12).map(s=>({codigo:s.codigo,nomes:s.jog.map(j=>j.nome),horda:Math.max(1,Math.min(...s.jog.map(j=>j.viva||1))),nivel:Math.round(s.jog.reduce((a,j)=>a+j.ficha.nivel,0)/s.jog.length)}));
const AV=new Set(),avisaGrupos=cid=>{/* muita sala abrindo e fechando vira um aviso só */if(AV.has(cid))return;AV.add(cid);setTimeout(()=>{AV.delete(cid);const o={t:'grupos',l:gruposDe(cid)};for(const p of PR.values())if(p.cid===cid)todos(p,o);},PR.size>20?1000:60).unref();};
const estado=()=>({obra:obra,novos,top:topoH(),hora:agora()});
// a cidade que ainda não abriu para ele vira a vila: era diz ao celular o que ele tinha pedido
function entra(j,m){if(j.sala&&j.sala.st==='joga')return;let cid=Object.hasOwn(CI.CID,m.cid)?m.cid:'vila';const era=cid;if((j.horda|0)<CI.CID[cid].abre){erro(j,'O Tonho ainda não te leva até lá');cid='vila';}sai(j);let p=null;for(const o of PR.values())if(o.cid===cid&&o.gente.size<MAXG&&(!p||o.gente.size>p.gente.size))p=o;if(!p){p={cid,k:++nv,gente:new Set(),num:0,imp:null,prox:agora()+dado(8,18)*60e3};PR.set(p.k,p);}
  j.praca=p;j.num=++p.num;j.px=coord(m.x,900);j.py=coord(m.y,900);j.pm=16;j.pg='';j.mexeu=0;p.gente.add(j);todos(p,{t:'cidChega',c:cartao(j)},j);manda(j,{t:'cid',cid,era,eu:j.id,gente:[...p.gente].map(cartao),grupos:gruposDe(cid),ev:soEv(),...estado()});if(p.imp)manda(j,{t:'cidImp',i:p.imp.v});}
function sai(j){const p=j.praca;if(!p)return;j.praca=null;p.gente.delete(j);todos(p,{t:'cidSai',id:j.id});if(!p.gente.size)PR.delete(p.k);}
// tira o que não se vê: controle, espaço de largura zero e quem vira o texto ao contrário
const visivel=c=>{const k=c.codePointAt(0);return k>31&&!(k>126&&k<160)&&!(k>0x200a&&k<0x2010)&&!(k>0x2027&&k<0x202f)&&!(k>0x2065&&k<0x2070)&&k!==0xfeff;};
const limpaT=x=>[...String(x||'').slice(0,200)].filter(visivel).join('').replace(/\s+/g,' ').trim().slice(0,80);
const FALA={
 cidEntra:entra,cidSai:sai,
 cidAnda(j,m){if(!j.praca)return;j.px=coord(m.x,900);j.py=coord(m.y,900);j.pm=(m.m|0)&63;j.pg=['aceno','senta','danca','festa'].includes(m.g)?m.g:'';j.mexeu=1;},
 // conversa: na praça quem está nela ouve; na masmorra, só o grupo
 fala(j,m){const x=limpaT(m.x);if(!x)return;const t=agora();j.falas=(j.falas||[]).filter(q=>t-q<9000);if(j.falas.length>=5)return erro(j,'Calma, espera um pouco');j.falas.push(t);const o={t:'fala',id:j.id,x};if(j.praca)todos(j.praca,o);else if(j.sala)for(const g of j.sala.jog)manda(g,o);},
 convida(j,m){const o=J.get(String(m.id));if(!o||!o.ws||!j.praca||o.praca!==j.praca)return;const t=agora();if(t-(j.chamou||0)<2500)return;j.chamou=t;if(!j.sala){ctx.salaCria(j,{cid:j.praca.cid});}const s=j.sala;if(!s||s.st!=='espera')return;manda(o,{t:'convite',de:j.nome,codigo:s.codigo});},
 jornal:j=>manda(j,{t:'jornal',l:jornal.slice(0,12)}),
 // pegou a pessoa sem sombra: só o primeiro leva
 pega(j){const p=j.praca;if(!p||!p.imp)return;const v=p.imp.v;p.imp=null;p.prox=agora()+dado(18,35)*60e3;const g=90+Math.round(4*Math.min(60,j.horda|0));j.bolsa.ouro+=g;if(rnd()<.4)j.bolsa.cacos=(j.bolsa.cacos|0)+1;salva(j,{ouro:g,por:'impostor'});todos(p,{t:'cidPegou',por:j.nome,n:v.nome});noticia(j.nome+' viu que '+v.nome+' estava sem sombra. Não era '+v.nome+'.');},
};
setInterval(()=>{for(const p of PR.values()){const l=[];for(const j of p.gente)if(j.mexeu){j.mexeu=0;l.push([j.num,j.px,j.py,j.pm,j.pg]);}if(l.length)todos(p,{t:'cidG',l});}},120).unref();

// ---------- a obra de todo mundo, o jornal e quem chegou ----------
let obra=mundo('obra',0),novos=mundo('novos',[]),jornal=mundo('jornal',[]);
function noticia(x,alto){jornal.unshift(x);jornal=jornal.slice(0,20);guarda('jornal',jornal);if(alto)tudo({t:'cidAviso',x});}
function maisObra(){const a=CI.OBRAS.filter(o=>obra>=o[0]).length;obra++;guarda('obra',obra);const d=CI.OBRAS.filter(o=>obra>=o[0]).length;if(d>a){noticia(CI.OBRAS[d-1][2]+' ficou pronta. Foi todo mundo.');tudo({t:'obra',n:obra});}else if(obra%5===0)tudo({t:'obra',n:obra});}

// ---------- o pagamento de uma horda ----------
// gasto: quantas poções e chamas sobraram em cima do que ele levou
function desconta(j,antes,poc,cha){const b=j.bolsa;if(!b)return;const p=Math.max(0,Math.min(B.LEVA,(antes.poc|0)-(poc|0))),c=Math.max(0,(antes.cha|0)-(cha|0));if(p)b.poc=Math.max(0,(b.poc|0)-p);if(c)b.chama=Math.max(0,(b.chama|0)-c);}
// o Faro do corpo e o Traje de festa acham mais ouro
const faro=j=>(1+(Mago.ramosDe(j.ficha?.ra,j.ficha?.at).faro||0))*(1+(j.bolsa.ves==='festa'?.07:0)+(j.bolsa.vca==='festa'?.04:0));
// saque: o que caiu dos inimigos para ela, tirado da folha da horda (infinito.js). o que é raro quem sorteia é daqui
function paga(j,h,chefe,n,saque){const b=j.bolsa;if(!b)return;const o=Math.round(B.ouro(h,chefe,n,rnd())*faro(j)),r={ouro:o,h},nv=j.ficha?.nivel|0,s=B.sorte(j.ficha);b.ouro+=o;const m=Objetos.junta([...(saque?.cai||[]),...(saque?.mais||[])]);if(Object.keys(m).length){poeMat(b,m);r.saque=m;}
  const t=B.tesouro(h,nv,rnd,chefe?1:0,saque?.elites|0,s);if(t.caj){r.caj=t.caj.b;ganhaC(b,t.caj);if(B.CAJ[t.caj.b].r>2)noticia(j.nome+' achou '+B.CAJ[t.caj.b].n+' na horda '+h+'.',1);}if(t.cri){r.cri=t.cri;b.cri[t.cri]=(b.cri[t.cri]|0)+1;}if(t.cacos){r.cacos=t.cacos;b.cacos=(b.cacos|0)+t.cacos;}if(t.peca){const p=B.achaR(b,j.ficha.els,nv,rnd);if(p){entrega(b,p);r.peca=p;}}
  if(chefe)chefeCla(j);ctx.venceuK?.(j,chefe);salva(j,r);}
const saqueDe=ini=>{try{return Infinitos.Infinito.saque(ini);}catch(e){log('saque com erro',e&&e.message);return[];}};
const levou=(ini,i)=>{const g=ini.jog[i],e=g.est;return{poc:e?e.poc|0:g.ficha.poc|0,cha:e?e.cha|0:g.ficha.cha|0};};
// uma horda de grupo que o servidor aceitou. sobra: poções e chamas de cada um no fim dela
function venceu(s,sobra){const h=s.ini.horda,ch=Infinitos.ehChefe(h),n=s.jog.length,sq=saqueDe(s.ini);s.jog.forEach((j,i)=>{if(s.fora[i])return;if(sobra)desconta(j,levou(s.ini,i),sobra.poc[i],sobra.cha[i]);paga(j,h,ch,n,sq[i]);});if(ch)maisObra();}
// ---------- acontecimentos ----------
const NOMES=['Nina','Caco','Lila','Beto','Tuca','Iara','Zeca','Mimi','Joca','Duda','Lelê','Nando','Bia','Kiko','Rosa','Téo','Cacá','Lulu','Davi','Malu','Juca','Pilar','Enzo','Aninha'];
let ev=null,passou=null,proxP=agora()+dado(12,25)*60e3;
const BRT=t=>new Date(t-3*3600e3),HORAS=(process.env.MUNDO||'12:30,20:00,22:00').split(',').map(x=>x.split(':').map(Number)),DURAM=20*60e3;
const avisaEv=()=>tudo({t:'cidEv',ev:soEv()});
function comecaPedra(){const kid={nome:um(NOMES),ano:um([987,1040,1108,1163,1240,1301,1355,1430,1499,1571,1620,1666,1703,1744,1788]),cara:dado(0,5)};ev={t:'pedra',id:agora(),ate:agora()+7*60e3,kid};avisaEv();log('pedra',kid.nome,kid.ano);}
function comecaMundo(){const n=Math.max(1,[...J.values()].filter(j=>j.ws).length),max=Math.round(9000*(1+.7*(n-1)));ev={t:'mundo',id:agora(),ate:agora()+DURAM,gig:dado(0,2),vida:max,max,quem:{}};avisaEv();noticia('O chão tremeu. Alguma coisa grande acordou embaixo do portão.',1);log('chefe do mundo',max);}
function fimEv(){const e=ev;ev=null;passou={...e,fim:agora()};proxP=agora()+dado(25,50)*60e3;if(e.t==='pedra'&&!e.salvo)noticia('Uma pedra caiu longe. O Nico foi buscar '+e.kid.nome+' sozinho e voltou de manhã.');if(e.t==='mundo'&&e.vida>0)noticia('O gigante voltou a dormir. Ainda dá para ouvir ele respirar.');avisaEv();}
setInterval(()=>{const t=agora(),alguem=PR.size>0;if(ev&&t>ev.ate)fimEv();if(!ev&&alguem){const d=BRT(t),m=d.getUTCHours()*60+d.getUTCMinutes();const k=d.toISOString().slice(0,10);for(const [h,mi] of HORAS){const a=h*60+mi;if(m>=a&&m<a+15&&mundo('ultimoM','')!==k+a){guarda('ultimoM',k+a);comecaMundo();break;}}if(!ev&&t>proxP)comecaPedra();}
  for(const p of PR.values()){if(p.imp&&t>p.imp.ate){p.imp=null;p.prox=t+dado(18,35)*60e3;todos(p,{t:'cidImp',i:null});}if(!p.imp&&t>p.prox)poeImp(p);}},+process.env.PASSO_EV||4000).unref();
// copia alguém que não está na praça (ou, se houver mais gente, alguém que está) e solta no meio dos outros
function poeImp(p){let f=null;const l=[...p.gente];if(l.length>2&&rnd()<.5)f=um(l).ficha;else{const r=q.rec.all().filter(x=>!l.some(j=>j.id===x.id));if(r.length)try{f=JSON.parse(um(r).ficha);}catch{}}if(!f)f=Mago.ficha(Mago.robo(dado(1,1e6),dado(3,20)));p.imp={ate:agora()+4*60e3,v:{nome:f.nome,nivel:f.nivel,casa:f.casa,cara:f.cara,cor:f.cor|0,sem:dado(1,1e9),t0:agora()}};todos(p,{t:'cidImp',i:p.imp.v});}
// o modo que um grupo pode começar agora, e como a folha nasce
function modoDe(m){if(m==='resgate'&&ev?.t==='pedra')return{modo:'resgate',kid:ev.kid,evt:ev.id};if(m==='mundo'&&ev?.t==='mundo')return{modo:'mundo',gig:ev.gig,evt:ev.id};return null;}
// luta de um acontecimento que acabou enquanto ela corria ainda vale por uns minutos. o nome da criança é sempre o daqui
function modoVale(ini){const e=[ev,passou].find(e=>e&&e.id===ini.evt&&(e.t==='pedra'?'resgate':'mundo')===ini.modo);if(!e||e.fim&&agora()-e.fim>5*60e3)return false;if(e.kid)ini.kid=e.kid;return true;}
const daCidade=cid=>{const c=CI.CID[cid]||CI.CID.vila;return{cid:c.id,tema0:c.tema0,el:c.el};};
// fim de um resgate ou de uma luta com o chefe do mundo
function fimModo(gente,ini,r){const nomes=gente.map(j=>j.nome).join(' e ');if(ini.modo==='resgate'){if(!r.salvou){for(const j of gente)salva(j);return;}for(const j of gente){const g=140+Math.round(5*Math.min(60,j.horda|0));j.bolsa.ouro+=g;j.bolsa.cacos=(j.bolsa.cacos|0)+1;salva(j,{ouro:g,cacos:1,por:'resgate',kid:ini.kid.nome});ctx.achou?.(j,ini.kid);}if(ev&&ev.id===ini.evt&&!ev.salvo){ev.salvo=1;novos.push({...ini.kid,por:nomes,quando:agora()});novos=novos.slice(-12);guarda('novos',novos);noticia(ini.kid.nome+', de '+ini.kid.ano+', caiu aqui hoje. '+nomes+(gente.length>1?' chegaram':' chegou')+' a tempo.',1);ev.ate=Math.min(ev.ate,agora()+4000);tudo({t:'novos',l:novos});}return;}
  if(ini.modo==='mundo'){const d=Math.max(0,Math.min(4000,r.dano|0));for(const j of gente){const g=40+Math.round(Math.min(260,d*.18));j.bolsa.ouro+=g;salva(j,{ouro:g,por:'mundo',dano:d});}if(ev&&ev.id===ini.evt&&ev.vida>0){ev.vida=Math.max(0,ev.vida-d);for(const j of gente)ev.quem[j.id]=(ev.quem[j.id]||0)+d/gente.length;if(ev.vida<=0){const l=Object.keys(ev.quem);for(const id of l){const j=J.get(id),b=j?.bolsa||bolsaDe(id),r={por:'mundoFim',ouro:450};b.ouro+=450;const c=um(B.CRIS).id;b.cri[c]=(b.cri[c]|0)+1;r.cri=c;b.cacos=(b.cacos|0)+3;r.cacos=3;poeMat(b,{olho:2});r.saque={olho:2};if(rnd()<.16){const k=B.achaC(60,j?.ficha?.nivel||60,rnd);r.caj=k.b;ganhaC(b,k);}if(j?.bolsa)salva(j,r);else grava(id,b);}noticia('O gigante caiu. '+l.length+(l.length>1?' pessoas bateram':' pessoa bateu')+' nele até o fim.',1);fimEv();}else avisaEv();}}}
const soEv=()=>ev?{...ev,quem:undefined}:null;
return{limpaT,bolsaDe,grava,poeMat,tiraMat,ganhaC,nega,noticia:(x,a)=>noticia(x,a),FAZ:{...FALA,...LOJA,...FEIRA,...CLA},cartao,salva,entra,sai,venceu,paga,saqueDe,desconta,levou,maisObra,avisaGrupos,modoDe,modoVale,daCidade,fimModo,soEv,
  chegou(j){j.bolsa=bolsaDe(j.id);j.cla=claDe(j.id);if(j.ficha)Object.assign(j.ficha,Mago.mochila(j.bolsa));manda(j,{t:'bolsa',b:j.bolsa,r:null});if(j.cla)manda(j,{t:'claTem',sigla:j.cla.sigla});},
  // só para o teste
  _:{comecaPedra,comecaMundo,poeImp,PR,get ev(){return ev;}}};
};
