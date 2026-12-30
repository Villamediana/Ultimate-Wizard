'use strict';
/* Os eventos: o portal vermelho de todo mês e os chefes de temporada. O calendário é o mesmo do celular (jogo/eventos.js); aqui ficam a vida do chefe,
   quem ajudou e o pagamento. Toda luta passa pela sala do servidor, mesmo a de quem está sozinho, e é refeita antes de contar.
   De temporada: a vida é uma só para o mundo. Quem dá o golpe que zera leva o poder; o resto se divide em partes iguais entre quem ajudou de verdade. */
module.exports=ctx=>{
const {db,J,S,manda,erro,agora,log,B,Mago,Eventos,Infinitos,CD,FI,barra}=ctx,FORCA=(process.env.EVENTO||'').split(',').filter(Boolean),MINIMO=+process.env.EVMIN||400,PORPESSOA=+process.env.EVVIDA||45000;
db.exec(`CREATE TABLE IF NOT EXISTS eventos(id TEXT PRIMARY KEY, vida REAL NOT NULL, max REAL NOT NULL, morto INTEGER, golpe TEXT, nome TEXT, pago INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS ajudou(ev TEXT NOT NULL, id TEXT NOT NULL, dano REAL NOT NULL DEFAULT 0, vezes INTEGER NOT NULL DEFAULT 0, venceu INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(ev,id)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS ajudapor ON ajudou(ev,dano DESC);`);
const q={g:db.prepare('SELECT * FROM eventos WHERE id=?'),n:db.prepare('INSERT OR IGNORE INTO eventos(id,vida,max) VALUES(?,?,?)'),v:db.prepare('UPDATE eventos SET vida=? WHERE id=?'),mx:db.prepare('UPDATE eventos SET vida=?, max=? WHERE id=? AND morto IS NULL'),m:db.prepare('UPDATE eventos SET vida=0,morto=?,golpe=?,nome=? WHERE id=? AND morto IS NULL'),p:db.prepare('UPDATE eventos SET pago=1 WHERE id=? AND pago=0'),
 a:db.prepare('INSERT INTO ajudou(ev,id,dano,vezes,venceu) VALUES(?,?,?,1,?) ON CONFLICT(ev,id) DO UPDATE SET dano=dano+excluded.dano,vezes=vezes+1,venceu=venceu+excluded.venceu'),eu:db.prepare('SELECT dano,vezes,venceu FROM ajudou WHERE ev=? AND id=?'),top:db.prepare('SELECT a.id,a.dano,j.nome,j.ficha FROM ajudou a JOIN jogadores j ON j.id=a.id WHERE a.ev=? ORDER BY a.dano DESC LIMIT 10'),
 l:db.prepare('SELECT a.id,a.dano,j.nome,j.nivel FROM ajudou a JOIN jogadores j ON j.id=a.id WHERE a.ev=? AND a.dano>=?'),c:db.prepare('SELECT COUNT(*) n FROM ajudou WHERE ev=? AND dano>=?'),ativos:db.prepare('SELECT COUNT(*) n FROM jogadores WHERE visto>? AND (horda>0 OR nivel>1)')};
const ONDE={vila:'na Vila da Fogueira',porto:'no Porto Raso',forja:'em Brasa Alta',livros:'na Cidade dos Livros'};
let cache=[],ct=0;const ativos=()=>{const t=agora();if(t-ct>3000){ct=t;cache=[...Eventos.agora(t),...FORCA.map(id=>Eventos.pega(id)).filter(Boolean).map(e=>({...e,de:t-1000,ate:t+36e5}))].filter((e,i,l)=>l.findIndex(z=>z.id===e.id)===i);for(const e of cache)if(e.tipo==='saz')abre(e);}return cache;};
// a vida cresce com quem joga: umas vinte lutas para cada um. só cresce, e em proporção ao que já tiraram
function abre(e){const n=Math.max(2,q.ativos.get(agora()-7*864e5).n),mx=PORPESSOA*n,r=q.g.get(e.id);if(!r){q.n.run(e.id,mx,mx);log('evento aberto',e.id,'vida',mx);aviso(e.nome+' chegou '+ONDE[e.cid]+'.');return;}if(!r.morto&&mx>r.max*1.15)q.mx.run(r.vida+mx-r.max,mx,e.id);}
const aviso=x=>{ctx.noticia(x,1);};
const cara=f=>{try{const g=JSON.parse(f||'null')||{};return{casa:g.casa|0,cara:g.cara|0};}catch{return{casa:0,cara:0};}};
const TOPO=new Map();function topo(id){const t=agora(),o=TOPO.get(id);if(o&&t-o.t<4000)return o;const n={t,l:q.top.all(id).map(r=>({n:r.nome,d:Math.round(r.dano),...cara(r.ficha)})),n:q.c.get(id,MINIMO).n};TOPO.set(id,n);return n;}
const grupos=ev=>[...S.values()].filter(s=>s.ev===ev&&s.st==='espera'&&s.jog.length<s.max&&s.jog.some(j=>j.ws)).slice(0,10).map(s=>({codigo:s.codigo,nomes:s.jog.map(j=>j.nome).slice(0,3),q:s.jog.length}));
function estado(j){return{t:'evs',hora:agora(),l:ativos().map(e=>{const r=e.tipo==='saz'?q.g.get(e.id):null,eu=q.eu.get(e.id,j.id),t=topo(e.id);return{id:e.id,ate:e.ate,...(r?{vida:Math.max(0,Math.round(r.vida)),max:Math.round(r.max),morto:r.morto?{nome:r.nome,q:r.morto}:null}:{}),eu:eu?{d:Math.round(eu.dano),v:eu.vezes,ok:eu.venceu}:null,top:t.l,n:t.n,min:MINIMO,g:grupos(e.id)};})};}
const todosVeem=()=>{for(const j of J.values())if(j.ws&&j.praca)manda(j,estado(j));};
// ---------- pagamento ----------
const nivelXp=(nv,k)=>{let t=0;for(let i=0;i<k;i++)t+=Mago.precisa(nv+i);return Math.round(t);};
// dá para quem está e para quem não está. a experiência espera na bolsa até o celular buscar
function da(id,o,por){const j=J.get(id),b=j?.bolsa||CD.bolsaDe(id),r={por,...(o.ouro?{ouro:o.ouro}:{})};b.ouro+=o.ouro||0;if(o.xp){/* o celular soma a diferença entre esta conta e a dele */b.xpt=(b.xpt||0)+o.xp;r.xp=o.xp;FI.credita(id,j,o.xp);}if(o.cacos){b.cacos=(b.cacos|0)+o.cacos;r.cacos=o.cacos;}if(o.mat){CD.poeMat(b,o.mat);r.saque=o.mat;}if(o.caj){CD.ganhaC(b,{b:o.caj,m:0,c:[],s:2});r.caj=o.caj;}if(o.cri){b.cri[o.cri]=(b.cri[o.cri]|0)+1;r.cri=o.cri;}
  if(o.traje){for(const k of ['rou','cab'])if(!b[k].includes(o.traje))b[k].push(o.traje);r.peca={rou:o.traje};}if(o.poder){b.pod=[...new Set([...(b.pod||[]),o.poder])];b.podU=o.poder;r.poder=o.poder;}if(o.ev){r.ev=o.ev;b.prem=[...(b.prem||[]),r].slice(-5);if(j?.bolsa)CD.salva(j);else CD.grava(id,b);return;}if(j?.bolsa)CD.salva(j,r);else CD.grava(id,b);}
const raro=()=>{const l=B.CRIS.filter(c=>c.r>1);return l[Math.floor(Math.random()*l.length)].id;};
function fimRaide(e,gente,r){for(const [i,j] of gente.entries()){const fez=r.fez?.[r.quem?.[i]??i]|0,antes=q.eu.get(e.id,j.id)?.venceu|0,nv=j.ficha.nivel|0,ok=r.salvou&&fez>=Math.min(MINIMO,200);q.a.run(e.id,j.id,fez,ok?1:0);
   if(ok&&!antes){da(j.id,{ouro:9000,xp:nivelXp(nv,6),cacos:12,mat:{olho:4,selo:4,pagina:3},caj:e.caj,cri:raro(),ev:e.id},'raide');aviso(j.nome+' venceu '+e.nome+'.');}else if(ok)da(j.id,{ouro:1200,xp:nivelXp(nv,1),cacos:3,mat:{selo:1}},'raide');else da(j.id,{ouro:Math.min(700,60+Math.round(fez*.12)),xp:Math.round(Mago.precisa(nv)*Math.min(.5,fez/6000))},'raideNao');}}
function fimSaz(e,gente,r){const a=q.g.get(e.id);if(!a)return;let resta=a.vida;const tot=(r.fez||[]).reduce((s,v)=>s+v,0)||0,dano=Math.min(3e5,Math.max(0,r.dano|0));for(const [i,j] of gente.entries()){const k=r.quem?.[i]??i,fez=Math.round(tot?dano*(r.fez[k]||0)/tot:dano/gente.length);if(!a.morto)q.a.run(e.id,j.id,fez,0);da(j.id,{ouro:Math.min(900,80+Math.round(fez*.10)),xp:Math.round(Mago.precisa(j.ficha.nivel|0)*Math.min(.6,fez/5000))},'saz');manda(j,{t:'evDano',ev:e.id,d:fez,vida:Math.max(0,Math.round(resta-dano)),max:a.max});}
  if(a.morto){return;}resta-=dano;if(resta>0&&!r.salvou){q.v.run(resta,e.id);TOPO.delete(e.id);todosVeem();return;}
  /* o golpe que zerou a conta: quem bateu naquele instante da luta refeita */const k=r.golpe??0,dono=gente[(r.quem||gente.map((_,i)=>i)).indexOf(k)]||gente[0];if(!q.m.run(agora(),dono.id,dono.nome,e.id).changes)return;log('evento vencido',e.id,'por',dono.nome);TOPO.delete(e.id);
  const l=q.l.all(e.id,MINIMO);if(!l.some(x=>x.id===dono.id))l.push({id:dono.id,nome:dono.nome,nivel:dono.ficha.nivel});if(q.p.run(e.id).changes){const parte=Math.max(6000,Math.round(60000/Math.sqrt(l.length))+Math.round(20000/l.length));for(const x of l)da(x.id,{ouro:parte,xp:nivelXp(x.nivel|0,10),cacos:20,mat:{olho:5,selo:5,pagina:5,mascara:2},cri:raro(),traje:e.chapeu,ev:e.id,...(x.id===dono.id?{poder:e.poder}:{})},x.id===dono.id?'golpe':'sazFim');}
  aviso(dono.nome+' deu o golpe final em '+e.nome+' e levou o poder dele. '+l.length+(l.length>1?' pessoas dividiram':' pessoa levou')+' o resto.');todosVeem();}
// evento tem lugar: só entra quem foi até a cidade dele. e só chega lá quem já tem a estrada aberta
const longe=(j,e)=>e&&j.praca?.cid!==e.cid?'Isso fica '+ONDE[e.cid]+'. É preciso ir até lá':'';
// a folha de um evento, na sala. so: começa na hora, sem esperar ninguém
function sala(j,m){if(barra(j))return;const e=ativos().find(x=>x.id===m.ev);if(!e)return erro(j,'Esse evento já acabou');{const n=longe(j,e);if(n)return erro(j,n);}if(e.tipo==='saz'&&q.g.get(e.id)?.morto)return erro(j,'Ele já foi vencido');ctx.salaCria(j,{},{id:e.id,max:Infinitos.MAXR});if(j.sala?.ev===e.id&&m.so)ctx.comeca(j,{});}
const folha=s=>{const e=ativos().find(x=>x.id===s.ev);if(!e)return null;const v=e.tipo==='saz'?q.g.get(e.id):null;return{modo:e.tipo,ev:e.id,...(v&&!v.morto?{resta:Math.max(1,Math.ceil(v.vida))}:{})};};
setInterval(ativos,20000).unref();
return{FAZ:{evs:j=>manda(j,estado(j)),evSala:sala,premOk(j){const b=j.bolsa;if(b?.prem?.length){b.prem.shift();CD.salva(j);}}},folha,ativos,longe:(j,id)=>longe(j,ativos().find(x=>x.id===id)),resta:id=>q.g.get(id)?.vida,
  fim(gente,ini,r){const e=Eventos.pega(ini.ev);if(!e)return;(ini.modo==='raide'?fimRaide:fimSaz)(e,gente,r);},chegou:j=>manda(j,estado(j)),da,nivelXp};
};
