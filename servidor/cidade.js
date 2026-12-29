'use strict';
/* A cidade do Cooperativo: quem está em cada praça, a conversa, a bolsa de cada um (dinheiro, cajados, cristais), o ferreiro, as barracas,
   os clãs, a obra de todo mundo e o que acontece por lá. Dinheiro e arma só existem aqui: o celular mostra, quem sorteia e guarda é o servidor. */
const crypto=require('crypto');
module.exports=ctx=>{
const {db,J,S,manda,erro,agora,log,Mago,B,CI,Infinitos,topoH}=ctx,rnd=()=>crypto.randomInt(0,1e9)/1e9,dado=(a,b)=>a+Math.floor(rnd()*(b-a+1)),um=l=>l[Math.floor(rnd()*l.length)];
db.exec(`CREATE TABLE IF NOT EXISTS bolsas(id TEXT PRIMARY KEY, dados TEXT NOT NULL, visto INTEGER);
CREATE TABLE IF NOT EXISTS mundo(k TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS barracas(id INTEGER PRIMARY KEY AUTOINCREMENT, dono TEXT NOT NULL, nome TEXT NOT NULL, item TEXT NOT NULL, preco INTEGER NOT NULL, quando INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS clas(id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL UNIQUE, sigla TEXT NOT NULL UNIQUE, dono TEXT NOT NULL, criado INTEGER);
CREATE TABLE IF NOT EXISTS membros(id TEXT PRIMARY KEY, cla INTEGER NOT NULL, quando INTEGER);
CREATE INDEX IF NOT EXISTS porcla ON membros(cla);
DELETE FROM membros WHERE id NOT IN (SELECT id FROM jogadores);
DELETE FROM clas WHERE id NOT IN (SELECT cla FROM membros);
UPDATE clas SET dono=(SELECT id FROM membros WHERE cla=clas.id ORDER BY quando LIMIT 1) WHERE dono NOT IN (SELECT id FROM membros WHERE cla=clas.id);`);
const q={bp:db.prepare('SELECT dados FROM bolsas WHERE id=?'),bs:db.prepare('INSERT INTO bolsas(id,dados,visto) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET dados=excluded.dados, visto=excluded.visto'),
 mp:db.prepare('SELECT v FROM mundo WHERE k=?'),ms:db.prepare('INSERT INTO mundo(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v'),
 /* as minhas aparecem sempre, mesmo que a feira encha */bl:db.prepare('SELECT * FROM (SELECT id,dono,nome,item,preco FROM barracas WHERE dono<>? ORDER BY id DESC LIMIT 80) UNION ALL SELECT id,dono,nome,item,preco FROM barracas WHERE dono=?'),bn:db.prepare('SELECT COUNT(*) n FROM barracas WHERE dono=?'),bi:db.prepare('INSERT INTO barracas(dono,nome,item,preco,quando) VALUES(?,?,?,?,?)'),bg:db.prepare('SELECT * FROM barracas WHERE id=?'),bd:db.prepare('DELETE FROM barracas WHERE id=?'),
 cl:db.prepare('SELECT c.id,c.nome,c.sigla,c.dono,COUNT(m.id) n,COALESCE(SUM(j.horda),0) h FROM clas c LEFT JOIN membros m ON m.cla=c.id LEFT JOIN jogadores j ON j.id=m.id GROUP BY c.id ORDER BY h DESC, n DESC LIMIT 40'),cg:db.prepare('SELECT * FROM clas WHERE id=?'),ci:db.prepare('INSERT INTO clas(nome,sigla,dono,criado) VALUES(?,?,?,?)'),cd:db.prepare('DELETE FROM clas WHERE id=?'),cu:db.prepare('UPDATE clas SET dono=? WHERE id=?'),
 mg:db.prepare('SELECT cla FROM membros WHERE id=?'),mi:db.prepare('INSERT OR REPLACE INTO membros(id,cla,quando) VALUES(?,?,?)'),md:db.prepare('DELETE FROM membros WHERE id=?'),ml:db.prepare('SELECT m.id,j.nome,j.horda FROM membros m JOIN jogadores j ON j.id=m.id WHERE m.cla=? ORDER BY m.quando'),mv:db.prepare('SELECT id FROM membros WHERE cla=? ORDER BY quando LIMIT 1'),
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
function ganhaC(b,c){if(b.armas.length>=B.LIMITE.armas){b.ouro+=B.vende(c);return null;}const a={u:b.u++,b:c.b,m:c.m|0,c:(c.c||[]).slice()};b.armas.push(a);if(!b.usa)b.usa=a.u;return a;}
const LOJA={
 // o presente da Lia: uma vez por pessoa
 boasVindas(j){const b=j.bolsa;if(b.bv)return;b.bv=1;b.ouro+=160;b.poc=Math.min(B.LIMITE.poc,(b.poc|0)+2);const a=ganhaC(b,{b:'galho'});salva(j,{ouro:160,caj:a?'galho':undefined,por:'lia'});mudou(j);},
 compra(j,m){const b=j.bolsa,cid=j.praca?.cid;if(!cid)return nega(j,'Só na cidade');if(m.o==='caj'){const c=B.VENDE[cid].includes(m.b)&&B.CAJ[m.b];if(!c||!c.o)return;if((j.ficha?.nivel|0)<c.nv)return nega(j,'Nível '+c.nv);if(b.armas.length>=B.LIMITE.armas)return nega(j,'Bolsa cheia');if(!gasta(j,c.o))return nega(j,'Falta ouro');const a=ganhaC(b,{b:c.id});salva(j,{comprou:a.u});return mudou(j);}
   if(m.o==='rou'){const r=Object.hasOwn(B.ROU,m.b)&&B.ROU[m.b];if(!r||b.rou.includes(r.id))return;if(!B.podeR(r.id,j.ficha.els,j.ficha.nivel))return nega(j,'Nível '+r.nv);if(!gasta(j,r.o))return nega(j,'Falta ouro');b.rou.push(r.id);b.ves=r.id;salva(j,{vestiu:r.id});return mudou(j);}
   if(m.o==='cab'){const r=Object.hasOwn(B.CAB,m.b)&&B.CAB[m.b];if(!r||b.cab.includes(r.id))return;if(!B.podeR(r.id,j.ficha.els,j.ficha.nivel))return nega(j,'Nível '+r.nv);if(!gasta(j,r.o))return nega(j,'Falta ouro');b.cab.push(r.id);b.vca=r.id;salva(j,{vestiu:r.id});return mudou(j);}
   if(m.o==='cri'){const c=B.VENDEC[cid].includes(m.b)&&B.CRI[m.b];if(!c||!c.o)return;if(!gasta(j,c.o))return nega(j,'Falta ouro');b.cri[c.id]=(b.cri[c.id]|0)+1;return salva(j,{cri:c.id});}
   if(['poc','chama','ambar'].includes(m.o)){if((b[m.o]|0)>=B.LIMITE[m.o])return nega(j,'Não cabe mais');if(!gasta(j,B.PRECO[m.o]))return nega(j,'Falta ouro');b[m.o]=(b[m.o]|0)+1;return salva(j,{mais:m.o});}},
 empunha(j,m){const a=achaC(j,m.u);if(!a)return;j.bolsa.usa=a.u;salva(j,{usa:a.u});mudou(j);},
 vesteR(j,m){const id=String(m.r||'');if(id&&!j.bolsa.rou.includes(id))return;j.bolsa.ves=id;salva(j,{vestiu:id});mudou(j);},
 vesteC(j,m){const id=String(m.r||'');if(id&&!j.bolsa.cab.includes(id))return;j.bolsa.vca=id;salva(j,{vestiu:id});mudou(j);},
 vende(j,m){const b=j.bolsa;if(m.u!=null){const a=achaC(j,m.u);if(!a||a.u===b.usa)return nega(j,'Está na sua mão');b.armas=b.armas.filter(x=>x!==a);const v=B.vende(a);b.ouro+=v;return salva(j,{vendeu:v});}const c=Object.hasOwn(B.CRI,m.c)&&B.CRI[m.c];if(!c||!((b.cri[c.id]|0)>0))return;b.cri[c.id]--;const v=Math.round((c.o||500)*.35);b.ouro+=v;salva(j,{vendeu:v});},
 melhora(j,m){const b=j.bolsa,a=achaC(j,m.u);if(!a||a.m>=B.MAXM)return;const cacos=Math.max(0,Math.min(B.MAXC,b.cacos|0,m.cacos|0)),am=m.ambar&&a.m>5&&(b.ambar|0)>0?1:0;if(!gasta(j,B.CUSTO[a.m]))return nega(j,'Falta ouro');b.cacos=(b.cacos|0)-cacos;if(am)b.ambar--;const de=a.m,r={forja:a.u,de};
   if(rnd()<B.chance(a.m,cacos)){a.m++;r.deu=1;r.m=a.m;if(a.m>6)noticia(j.nome+' levou '+artigo(a)+' ao +'+a.m+'.',a.m>7);}else{const n=B.falha(a.m,am,rnd());if(n<0){r.quebrou=1;r.cacos=B.sobra(a.m);b.cacos+=r.cacos;b.armas=b.armas.filter(x=>x!==a);if(b.usa===a.u)b.usa=b.armas[0]?.u||0;for(const c of a.c)b.cri[c]=(b.cri[c]|0)+1;if(de>7)noticia('Quebrou. '+artigo(a)+' de '+j.nome+', no +'+de+'.');}else{a.m=n;r.m=n;while(a.c.length>B.lugares(a.m)){const c=a.c.pop();b.cri[c]=(b.cri[c]|0)+1;}}}
   salva(j,r);mudou(j);},
 encaixa(j,m){const b=j.bolsa,a=achaC(j,m.u),c=String(m.c);if(!a||!Object.hasOwn(B.CRI,c)||!((b.cri[c]|0)>0))return;if(a.c.length>=B.lugares(a.m))return nega(j,'Não tem lugar');b.cri[c]--;a.c.push(c);salva(j,{encaixou:c,u:a.u});},
 racha(j,m){const a=achaC(j,m.u);if(!a||!a.c[m.i|0])return;a.c.splice(m.i|0,1);salva(j,{rachou:1,u:a.u});},
};
const artigo=a=>B.CAJ[a.b].n;

// ---------- barracas: o que um vende para o outro ----------
const itemOk=x=>x&&(x.caj?B.boa(x.caj):x.cri?Object.hasOwn(B.CRI,x.cri):false);
const listaB=j=>manda(j,{t:'barracas',l:q.bl.all(j.id,j.id).map(r=>({id:r.id,n:r.nome,meu:r.dono===j.id?1:0,i:JSON.parse(r.item),p:r.preco}))});
const FEIRA={barracas:listaB,
 poeB(j,m){const b=j.bolsa,p=Math.floor(+m.preco);if(!(p>=1&&p<=999999))return nega(j,'Preço?');if(q.bn.get(j.id).n>=6)return nega(j,'Só seis por vez');let it;if(m.u!=null){const a=achaC(j,m.u);if(!a)return;if(a.u===b.usa)return nega(j,'Está na sua mão');b.armas=b.armas.filter(x=>x!==a);it={caj:{b:a.b,m:a.m,c:a.c}};}else{const c=String(m.c);if(!Object.hasOwn(B.CRI,c)||!((b.cri[c]|0)>0))return;b.cri[c]--;it={cri:c};}q.bi.run(j.id,j.nome,JSON.stringify(it),p,agora());salva(j,{pos:1});listaB(j);},
 compraB(j,m){const r=q.bg.get(m.id|0);if(!r){nega(j,'Já levaram');return listaB(j);}if(r.dono===j.id)return;const it=JSON.parse(r.item);if(!itemOk(it))return;if(it.caj&&j.bolsa.armas.length>=B.LIMITE.armas)return nega(j,'Bolsa cheia');if(!gasta(j,r.preco))return nega(j,'Falta ouro');q.bd.run(r.id);entrega(j.bolsa,it);salva(j,{comprou:1});const v=Math.max(1,Math.round(r.preco*(1-B.TAXA))),d=J.get(r.dono);if(d&&d.bolsa){d.bolsa.ouro+=v;salva(d,{venda:v,quem:j.nome});}else{const b=bolsaDe(r.dono);b.ouro+=v;grava(r.dono,b);}listaB(j);},
 tiraB(j,m){const r=q.bg.get(m.id|0);if(!r||r.dono!==j.id)return listaB(j);const it=JSON.parse(r.item);if(it.caj&&j.bolsa.armas.length>=B.LIMITE.armas)return nega(j,'Bolsa cheia');q.bd.run(r.id);entrega(j.bolsa,it);salva(j,{voltou:1});listaB(j);}};
const entrega=(b,it)=>{if(it.caj)ganhaC(b,it.caj);else if(it.cri)b.cri[it.cri]=(b.cri[it.cri]|0)+1;};

// ---------- clãs ----------
const claDe=id=>{const r=q.mg.get(id);return r?q.cg.get(r.cla)||null:null;};
const listaC=j=>{const c=j.cla;manda(j,{t:'clas',meu:c?{id:c.id,nome:c.nome,sigla:c.sigla,dono:c.dono===j.id?1:0,m:q.ml.all(c.id).map(x=>({n:x.nome,h:x.horda,d:x.id===c.dono?1:0,on:J.get(x.id)?.ws?1:0}))}:null,l:q.cl.all().map(c=>({id:c.id,nome:c.nome,sigla:c.sigla,n:c.n,h:c.h}))});};
const CLA={clas:listaC,
 claCria(j,m){if(j.cla)return nega(j,'Você já tem clã');const nome=Mago.limpa(m.nome).slice(0,12),sigla=String(m.sigla||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);if(nome.length<3||sigla.length<2)return nega(j,'Nome muito curto');if(j.bolsa.ouro<B.PRECO.cla)return nega(j,'Falta ouro');let id;try{id=Number(q.ci.run(nome,sigla,j.id,agora()).lastInsertRowid);}catch{return nega(j,'Já existe um assim');}gasta(j,B.PRECO.cla);q.mi.run(j.id,id,agora());j.cla=q.cg.get(id);noticia('Nasceu um clã: '+nome+'.');salva(j,{cla:1});mudou(j);listaC(j);},
 claEntra(j,m){if(j.cla)return;const c=q.cg.get(m.id|0);if(!c)return listaC(j);if(q.ml.all(c.id).length>=30)return nega(j,'Clã cheio');q.mi.run(j.id,c.id,agora());j.cla=c;mudou(j);listaC(j);},
 claSai(j){const c=j.cla;if(!c)return;q.md.run(j.id);j.cla=null;if(c.dono===j.id){const n=q.mv.get(c.id);if(n)q.cu.run(n.id,c.id);else q.cd.run(c.id);}for(const o of J.values())if(o.cla&&o.cla.id===c.id)o.cla=claDe(o.id);mudou(j);listaC(j);}};

// ---------- praças ----------
const MAXG=28,PR=new Map();let nv=0;
const cartao=j=>({id:j.id,num:j.num,nome:j.nome,nivel:j.ficha.nivel,casa:j.ficha.casa,cara:j.ficha.cara,cor:j.ficha.cor|0,arma:j.ficha.arma?{b:j.ficha.arma.b,m:j.ficha.arma.m}:null,rou:j.ficha.rou||'',cab:j.ficha.cab||'',cla:j.cla?.sigla||'',...(j.praca?{x:j.px,y:j.py,m:j.pm,g:j.pg}:{})});
const todos=(p,o,menos)=>{const t=JSON.stringify(o);for(const g of p.gente)if(g!==menos&&g.ws&&g.ws.readyState===1)g.ws.send(t);};
const tudo=o=>{for(const p of PR.values())todos(p,o);};
const coord=(v,mx)=>Math.max(0,Math.min(mx,+v||0));
const gruposDe=cid=>[...S.values()].filter(s=>s.modo==='infinito'&&s.st==='espera'&&s.cid===cid&&s.jog.length<4&&s.jog.some(j=>j.ws)).slice(0,12).map(s=>({codigo:s.codigo,nomes:s.jog.map(j=>j.nome),horda:Math.max(1,Math.min(...s.jog.map(j=>j.viva||1))),nivel:Math.round(s.jog.reduce((a,j)=>a+j.ficha.nivel,0)/s.jog.length)}));
const avisaGrupos=cid=>{const l=gruposDe(cid),o={t:'grupos',l};for(const p of PR.values())if(p.cid===cid)todos(p,o);};
const estado=()=>({obra:obra,novos,top:topoH(),hora:agora()});
// a cidade que ainda não abriu para ele vira a vila: era diz ao celular o que ele tinha pedido
function entra(j,m){if(j.sala&&j.sala.st==='joga')return;let cid=Object.hasOwn(CI.CID,m.cid)?m.cid:'vila';const era=cid;if((j.horda|0)<CI.CID[cid].abre){erro(j,'O Tonho ainda não te leva até lá');cid='vila';}sai(j);let p=null;for(const o of PR.values())if(o.cid===cid&&o.gente.size<MAXG&&(!p||o.gente.size>p.gente.size))p=o;if(!p){p={cid,k:++nv,gente:new Set(),num:0,imp:null,prox:agora()+dado(8,18)*60e3};PR.set(p.k,p);}
  j.praca=p;j.num=++p.num;j.px=coord(m.x,900);j.py=coord(m.y,900);j.pm=16;j.pg='';j.mexeu=0;p.gente.add(j);todos(p,{t:'cidChega',c:cartao(j)},j);manda(j,{t:'cid',cid,era,eu:j.id,gente:[...p.gente].map(cartao),grupos:gruposDe(cid),ev:soEv(),...estado()});if(p.imp)manda(j,{t:'cidImp',i:p.imp.v});}
function sai(j){const p=j.praca;if(!p)return;j.praca=null;p.gente.delete(j);todos(p,{t:'cidSai',id:j.id});if(!p.gente.size)PR.delete(p.k);}
// tira o que não se vê: controle, espaço de largura zero e quem vira o texto ao contrário
const visivel=c=>{const k=c.codePointAt(0);return k>31&&!(k>126&&k<160)&&!(k>0x200a&&k<0x2010)&&!(k>0x2027&&k<0x202f)&&!(k>0x2065&&k<0x2070)&&k!==0xfeff;};
const FALA={
 cidEntra:entra,cidSai:sai,
 cidAnda(j,m){if(!j.praca)return;j.px=coord(m.x,900);j.py=coord(m.y,900);j.pm=(m.m|0)&63;j.pg=['aceno','senta','danca','festa'].includes(m.g)?m.g:'';j.mexeu=1;},
 // conversa: na praça quem está nela ouve; na masmorra, só o grupo
 fala(j,m){const x=[...String(m.x||'').slice(0,200)].filter(visivel).join('').replace(/\s+/g,' ').trim().slice(0,80);if(!x)return;const t=agora();j.falas=(j.falas||[]).filter(q=>t-q<9000);if(j.falas.length>=5)return erro(j,'Calma, espera um pouco');j.falas.push(t);const o={t:'fala',id:j.id,x};if(j.praca)todos(j.praca,o);else if(j.sala)for(const g of j.sala.jog)manda(g,o);},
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
function paga(j,h,chefe,n){const b=j.bolsa;if(!b)return;const o=Math.round(B.ouro(h,chefe,n,rnd())*faro(j)),r={ouro:o,h};b.ouro+=o;if(chefe){const t=B.tesouro(Infinitos.secaoDe(h),rnd);if(t.caj){r.caj=t.caj.b;ganhaC(b,t.caj);if(B.CAJ[t.caj.b].r>2)noticia(j.nome+' achou '+B.CAJ[t.caj.b].n+' na horda '+h+'.',1);}if(t.cri){r.cri=t.cri;b.cri[t.cri]=(b.cri[t.cri]|0)+1;}if(t.cacos){r.cacos=t.cacos;b.cacos=(b.cacos|0)+t.cacos;}}salva(j,r);}
const levou=(ini,i)=>{const g=ini.jog[i],e=g.est;return{poc:e?e.poc|0:g.ficha.poc|0,cha:e?e.cha|0:g.ficha.cha|0};};
// uma horda de grupo que o servidor aceitou. sobra: poções e chamas de cada um no fim dela
function venceu(s,sobra){const h=s.ini.horda,ch=Infinitos.ehChefe(h),n=s.jog.length;s.jog.forEach((j,i)=>{if(s.fora[i])return;if(sobra)desconta(j,levou(s.ini,i),sobra.poc[i],sobra.cha[i]);paga(j,h,ch,n);});if(ch)maisObra();}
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
function fimModo(gente,ini,r){const nomes=gente.map(j=>j.nome).join(' e ');if(ini.modo==='resgate'){if(!r.salvou){for(const j of gente)salva(j);return;}for(const j of gente){const g=140+Math.round(5*Math.min(60,j.horda|0));j.bolsa.ouro+=g;j.bolsa.cacos=(j.bolsa.cacos|0)+1;salva(j,{ouro:g,cacos:1,por:'resgate',kid:ini.kid.nome});}if(ev&&ev.id===ini.evt&&!ev.salvo){ev.salvo=1;novos.push({...ini.kid,por:nomes,quando:agora()});novos=novos.slice(-12);guarda('novos',novos);noticia(ini.kid.nome+', de '+ini.kid.ano+', caiu aqui hoje. '+nomes+(gente.length>1?' chegaram':' chegou')+' a tempo.',1);ev.ate=Math.min(ev.ate,agora()+4000);tudo({t:'novos',l:novos});}return;}
  if(ini.modo==='mundo'){const d=Math.max(0,Math.min(4000,r.dano|0));for(const j of gente){const g=40+Math.round(Math.min(260,d*.18));j.bolsa.ouro+=g;salva(j,{ouro:g,por:'mundo',dano:d});}if(ev&&ev.id===ini.evt&&ev.vida>0){ev.vida=Math.max(0,ev.vida-d);for(const j of gente)ev.quem[j.id]=(ev.quem[j.id]||0)+d/gente.length;if(ev.vida<=0){const l=Object.keys(ev.quem);for(const id of l){const j=J.get(id),b=j?.bolsa||bolsaDe(id),r={por:'mundoFim',ouro:450};b.ouro+=450;const c=um(B.CRIS).id;b.cri[c]=(b.cri[c]|0)+1;r.cri=c;b.cacos=(b.cacos|0)+3;r.cacos=3;if(rnd()<.16){const k=um(B.CAJS.filter(x=>x.r===(rnd()<.15?3:2)));r.caj=k.id;ganhaC(b,{b:k.id});}if(j?.bolsa)salva(j,r);else grava(id,b);}noticia('O gigante caiu. '+l.length+(l.length>1?' pessoas bateram':' pessoa bateu')+' nele até o fim.',1);fimEv();}else avisaEv();}}}
const soEv=()=>ev?{...ev,quem:undefined}:null;
return{FAZ:{...FALA,...LOJA,...FEIRA,...CLA},cartao,salva,entra,sai,venceu,paga,desconta,levou,maisObra,avisaGrupos,modoDe,modoVale,daCidade,fimModo,soEv,
  chegou(j){j.bolsa=bolsaDe(j.id);j.cla=claDe(j.id);if(j.ficha)Object.assign(j.ficha,Mago.mochila(j.bolsa));manda(j,{t:'bolsa',b:j.bolsa,r:null});},
  // só para o teste
  _:{comecaPedra,comecaMundo,poeImp,PR,get ev(){return ev;}}};
};
