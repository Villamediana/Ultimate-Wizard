'use strict';
/* O cofre: uma cópia do jogo de cada um, para não perder nada ao trocar de celular. O celular manda sozinho quando tem rede; o código é a chave.
   Guarda as últimas versões, para dar para voltar atrás, e leva consertos para dentro do jogo sem precisar de versão nova (ver ajuste.js). */
const crypto=require('crypto');
module.exports=({db,agora,log,PO})=>{
db.exec(`CREATE TABLE IF NOT EXISTS cofres(id INTEGER PRIMARY KEY AUTOINCREMENT, h TEXT NOT NULL UNIQUE, n INTEGER NOT NULL, ap TEXT, dados TEXT NOT NULL, resumo TEXT, quando INTEGER, criado INTEGER);
CREATE TABLE IF NOT EXISTS cofres_antes(id INTEGER NOT NULL, n INTEGER NOT NULL, dados TEXT NOT NULL, resumo TEXT, quando INTEGER, PRIMARY KEY(id,n));
CREATE TABLE IF NOT EXISTS ajustes(id INTEGER PRIMARY KEY AUTOINCREMENT, cofre INTEGER NOT NULL, dados TEXT NOT NULL, criado INTEGER, feito INTEGER);
CREATE TABLE IF NOT EXISTS conf(k TEXT PRIMARY KEY, v TEXT NOT NULL);`);
const q={g:db.prepare('SELECT * FROM cofres WHERE h=?'),i:db.prepare('INSERT INTO cofres(h,n,ap,dados,resumo,quando,criado) VALUES(?,?,?,?,?,?,?)'),u:db.prepare('UPDATE cofres SET n=?,ap=?,dados=?,resumo=?,quando=? WHERE id=?'),
 a:db.prepare('INSERT OR REPLACE INTO cofres_antes(id,n,dados,resumo,quando) VALUES(?,?,?,?,?)'),au:db.prepare('SELECT MAX(quando) t FROM cofres_antes WHERE id=?'),al:db.prepare('DELETE FROM cofres_antes WHERE id=? AND n NOT IN (SELECT n FROM cofres_antes WHERE id=? ORDER BY quando DESC LIMIT 8)'),
 j:db.prepare('SELECT id,dados FROM ajustes WHERE cofre=? AND feito IS NULL ORDER BY id LIMIT 10'),jf:db.prepare('UPDATE ajustes SET feito=? WHERE id=? AND cofre=?'),c:db.prepare('SELECT k,v FROM conf')};
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',novo=()=>Array.from({length:12},()=>ABC[crypto.randomInt(ABC.length)]).join(''),hash=c=>crypto.createHash('sha256').update('cofre:'+c).digest('hex'),bom=c=>typeof c==='string'&&/^[A-HJ-KM-NP-Z2-9]{12}$/.test(c);
const confs=()=>{const o={};for(const r of q.c.all())try{o[r.k]=JSON.parse(r.v);}catch{}return o;};
const inteiro=v=>Number.isInteger(v)&&v>=0?v:0;
return(ws,m)=>{const diz=o=>{try{ws.send(JSON.stringify({t:'cofre',...o}));}catch{}};
  if(m.op==='pega'){/* são 31 letras em 12 lugares: adivinhar não dá. o limite é por endereço, para um só não trancar os outros */if((ws.cofreE|0)>6||PO.usou(ws.ip,'codigo')>40)return diz({erro:'espera'});const c=bom(m.codigo)?q.g.get(hash(m.codigo)):null;if(!c){PO.pode(ws.ip,'codigo',40);ws.cofreE=(ws.cofreE|0)+1;return diz({erro:'codigo'});}log('cofre aberto',c.id);return diz({ok:1,n:c.n,dados:c.dados,resumo:JSON.parse(c.resumo||'null'),quando:c.quando});}
  if(m.op!=='guarda')return diz({erro:'op'});const d=m.dados;if(typeof d!=='string'||d.length<20||d.length>480000)return diz({erro:'tamanho'});try{const k=JSON.parse(d);if(!k||typeof k!=='object'||Array.isArray(k)||!Object.keys(k).every(x=>/^uw_[a-z0-9_]+$/.test(x)&&typeof k[x]==='string'))return diz({erro:'dados'});}catch{return diz({erro:'dados'});}
  const res=JSON.stringify(m.resumo||null).slice(0,1200),ap=String(m.ap||'').slice(0,40),t=agora();let c=bom(m.codigo)?q.g.get(hash(m.codigo)):null,cod;
  if(!c){if((ws.cofreN=(ws.cofreN|0)+1)>3||!PO.pode(ws.ip,'cofre',40))return diz({erro:'espera'});cod=novo();q.i.run(hash(cod),1,ap,d,res,t,t);c=q.g.get(hash(cod));log('cofre novo',c.id,res);return diz({ok:1,codigo:cod,n:1,conf:confs()});}
  // outro celular já guardou por cima: não apaga sem a pessoa mandar
  if(c.ap!==ap&&inteiro(m.n)<c.n&&!m.forca)return diz({velho:1,quando:c.quando});
  for(const f of Array.isArray(m.feitos)?m.feitos.slice(0,20):[])q.jf.run(t,inteiro(f),c.id);
  // uma versão antiga por hora, no máximo oito; quem força passa por cima, mas a que estava lá fica guardada
  if(m.forca||t-(q.au.get(c.id).t||0)>3600e3){q.a.run(c.id,c.n,c.dados,c.resumo,c.quando);q.al.run(c.id,c.id);}q.u.run(c.n+1,ap,d,res,t,c.id);
  diz({ok:1,n:c.n+1,conf:confs(),ajustes:q.j.all(c.id).map(a=>({...JSON.parse(a.dados),id:a.id}))});};
};
