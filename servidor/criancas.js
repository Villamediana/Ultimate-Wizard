'use strict';
/* As crianças que cada pessoa resgatou. Elas lembram quem as achou, pedem favores, crescem com o tempo e a amizade, e um dia descem para ajudar.
   laço: quantos favores já fez. 0 a 2 criança, 3 a 5 crescida, 6 em diante aprende magia e pode ajudar em três hordas por dia. */
module.exports=ctx=>{
const {db,manda,erro,agora,log,B,Objetos,CD}=ctx,OBJ=Objetos.OBJ,CALMA=(process.env.CRIANCA_JA?0:7)*3600e3,FOLGA=(process.env.CRIANCA_JA?0:20)*3600e3,MAX=12;
db.exec(`CREATE TABLE IF NOT EXISTS criancas(n INTEGER PRIMARY KEY AUTOINCREMENT, dono TEXT NOT NULL, nome TEXT NOT NULL, ano INTEGER NOT NULL, cara INTEGER NOT NULL, casa INTEGER NOT NULL, quando INTEGER NOT NULL, laco INTEGER NOT NULL DEFAULT 0, pede TEXT, depois INTEGER NOT NULL DEFAULT 0, ajudou INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS criancade ON criancas(dono,n);`);
const q={l:db.prepare('SELECT * FROM criancas WHERE dono=? ORDER BY n'),i:db.prepare('INSERT INTO criancas(dono,nome,ano,cara,casa,quando,depois) VALUES(?,?,?,?,?,?,?)'),um:db.prepare('SELECT * FROM criancas WHERE n=? AND dono=?'),p:db.prepare('UPDATE criancas SET pede=? WHERE n=?'),f:db.prepare('UPDATE criancas SET laco=laco+1,pede=NULL,depois=? WHERE n=?'),a:db.prepare('UPDATE criancas SET ajudou=? WHERE n=?'),x:db.prepare('DELETE FROM criancas WHERE n=?')};
const R=Math.random,um=l=>l[Math.floor(R()*l.length)],fase=k=>k.laco<3?0:k.laco<6?1:2,NIVEL=j=>Math.max(1,Math.round((j.ficha?.nivel||1)*.85));
// o favor cresce com o laço. material que cai de inimigo comum, vencer hordas, ou vencer um chefe
const COMUNS=Object.values(OBJ).filter(o=>'fpl'.includes(o.t)&&o.id!=='coco').map(o=>o.id);
function favor(k,j){const r=R(),l=k.laco;if(r<.5&&COMUNS.length)return{t:'mat',id:um(COMUNS),n:2+Math.min(6,l)};if(r<.85||(j.horda|0)<10)return{t:'horda',n:2+Math.min(6,l),f:0};return{t:'chefe',n:1,f:0};}
function lista(j){const t=agora(),l=q.l.all(j.id);manda(j,{t:'criancas',l:l.map(k=>{let p=null;try{p=JSON.parse(k.pede||'null');}catch{}if(!p&&t>=k.depois){p=favor(k,j);q.p.run(JSON.stringify(p),k.n);}return{id:k.n,nome:k.nome,ano:k.ano,cara:k.cara,casa:k.casa,laco:k.laco,fase:fase(k),q:k.quando,ped:p,pronto:p?p.t==='mat'?(j.bolsa?.mat?.[p.id]|0)>=p.n?1:0:p.f>=p.n?1:0:0,depois:k.depois,pode:fase(k)===2&&t-k.ajudou>FOLGA?1:0};})});}
return{FAZ:{criancas:lista,
  criDa(j,m){const k=q.um.get(m.id|0,j.id);if(!k||!j.bolsa)return;let p=null;try{p=JSON.parse(k.pede||'null');}catch{}if(!p)return lista(j);const b=j.bolsa;if(p.t==='mat'){if((b.mat?.[p.id]|0)<p.n)return CD.nega(j,'Falta '+OBJ[p.id].n);CD.tiraMat(b,{[p.id]:p.n});}else if((p.f|0)<p.n)return CD.nega(j,'Ainda falta');q.f.run(agora()+CALMA,k.n);const l=k.laco+1,g={ouro:120+l*70},r={ouro:g.ouro,por:'crianca',kid:k.nome,laco:l,...(l===3||l===6?{cresceu:l===3?1:2}:{})};b.ouro+=g.ouro;if(l%3===0){const c=um(B.CRIS.filter(c=>c.r<2+(l>5?1:0))).id;b.cri[c]=(b.cri[c]|0)+1;r.cri=c;}else if(R()<.5){b.cacos=(b.cacos|0)+1;r.cacos=1;}CD.salva(j,r);if(l===6)ctx.noticia(k.nome+', de '+k.ano+', cresceu e aprendeu magia. '+j.nome+' cuidou disso.');lista(j);},
  // chamar para descer junto. vale três hordas, sozinho
  criVai(j,m){const k=q.um.get(m.id|0,j.id);if(!k||fase(k)<2||!j.bolsa)return;if(agora()-k.ajudou<FOLGA)return CD.nega(j,'Só amanhã');q.a.run(agora(),k.n);j.bolsa.aj={k:{nome:k.nome,cara:k.cara,casa:k.casa,cor:0,nivel:NIVEL(j),sem:(k.n*7919+17)|0},n:3};CD.salva(j,{vem:k.nome});lista(j);}},
  // resgatou: passa a ser dela também
  achou(j,kid){const l=q.l.all(j.id);if(l.length>=MAX)q.x.run(l.find(k=>k.laco<1)?.n??l[0].n);q.i.run(j.id,String(kid.nome).slice(0,12),kid.ano|0,kid.cara|0,Math.floor(R()*4),agora(),agora()+(CALMA?600e3:0));lista(j);},
  // venceu uma horda: conta para os favores
  venceu(j,chefe){for(const k of q.l.all(j.id)){let p=null;try{p=JSON.parse(k.pede||'null');}catch{}if(!p||p.t==='mat'||p.f>=p.n||p.t==='chefe'&&!chefe)continue;p.f=(p.f|0)+1;q.p.run(JSON.stringify(p),k.n);if(p.f>=p.n)manda(j,{t:'criPronto',nome:k.nome});}},
  // a ajudante que veio na folha é mesmo a que ela chamou?
  valeAj(j,aj){const a=j.bolsa?.aj;return!!a&&(a.n>0||agora()<(a.ate||0))&&JSON.stringify(a.k)===JSON.stringify(aj);},/* a última já pode ter começado outra antes de este recado chegar lá: ela ainda vale por um tempinho */gastou(j){const a=j.bolsa?.aj;if(!a)return;if(a.n>0&&--a.n===0)a.ate=agora()+15*60e3;else if(a.n<=0&&agora()>(a.ate||0))delete j.bolsa.aj;},chegou:lista};
};
