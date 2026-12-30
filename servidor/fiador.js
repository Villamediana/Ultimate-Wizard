'use strict';
/* O fiador: o que o servidor sabe de verdade sobre cada pessoa, para ninguém levar vantagem mexendo no celular.
   - o nível só vale até onde a experiência das lutas refeitas aqui alcança (com folga para o que foi jogado sem rede)
   - cada horda de cada descida paga uma vez só, e em ordem: não dá para mandar a mesma luta de novo nem pular para uma horda alta
   - quem manda resultado que não fecha com a luta perde a confiança: sai do ranking e passa a ter tudo conferido */
module.exports=({db,agora,log,Mago,CONFIA=+process.env.CONFIA||25})=>{
db.exec(`CREATE TABLE IF NOT EXISTS fiador(id TEXT PRIMARY KEY, xp REAL NOT NULL, faltas REAL NOT NULL DEFAULT 0, oks INTEGER NOT NULL DEFAULT 0, media REAL NOT NULL DEFAULT 0, corridas TEXT NOT NULL DEFAULT '{}', quando INTEGER);`);
for(const c of ['fora INTEGER NOT NULL DEFAULT 0'])try{db.exec('ALTER TABLE jogadores ADD COLUMN '+c);}catch{}
const q={g:db.prepare('SELECT * FROM fiador WHERE id=?'),s:db.prepare('INSERT INTO fiador(id,xp,faltas,oks,media,corridas,quando) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET xp=excluded.xp,faltas=excluded.faltas,oks=excluded.oks,media=excluded.media,corridas=excluded.corridas,quando=excluded.quando'),f:db.prepare('UPDATE jogadores SET fora=? WHERE id=?')};
// a experiência que cada nível pede, somada desde o primeiro
const soma=[0,0],ate=n=>{for(let i=soma.length;i<=n;i++)soma[i]=soma[i-1]+Mago.precisa(i-1);return soma[n];},nivelDe=x=>{let a=1,b=4000;ate(b);while(a<b){const m=(a+b+1)>>1;if(soma[m]<=x)a=m;else b=m-1;}return a;};
const FOLGA=6,GUARDA=200,sujos=new Set();
const grava=j=>{const f=j.fi;if(!f)return;const k=Object.keys(f.co);if(k.length>GUARDA)for(const x of k.slice(0,k.length-GUARDA))delete f.co[x];q.s.run(j.id,f.xp,f.faltas,f.oks,f.media,JSON.stringify(f.co),f.t);sujos.delete(j);};
const suja=j=>sujos.add(j),despeja=()=>{if(!sujos.size)return;db.exec('BEGIN');try{for(const j of [...sujos])grava(j);db.exec('COMMIT');}catch(e){try{db.exec('ROLLBACK');}catch{}log('fiador não gravou',e&&e.message);}};
setInterval(despeja,4000).unref();
// r: a linha do jogador no banco, antes desta entrada. quem já jogava antes de o fiador existir começa valendo o nível que tinha
function chegou(j,r,nivel){if(j.fi)return;const t=agora(),l=q.g.get(j.id);let co={};if(l)try{co=JSON.parse(l.corridas)||{};}catch{}j.fi=l?{xp:l.xp,faltas:l.faltas,oks:l.oks,media:l.media,co,t:l.quando||t}:{xp:ate(Math.min(4000,nivel,r.ficha?(r.nivel|0)+CONFIA:CONFIA)),faltas:0,oks:0,media:0,co,t};
  /* quantas hordas cabem no tempo em que esteve longe: é o que pode ter vencido sem rede */j.longe=Math.max(0,Math.min(300,Math.floor((t-(r.visto||t))/12000)));suja(j);ve(j,nivel);}
// uma hora de relógio cobre um nível que ninguém viu subir
function teto(j,nivel){const f=j.fi,t=agora(),h=Math.min(24,Math.max(0,(t-f.t)/3600e3));if(h>.02){f.t=t;const alvo=ate(Math.min(4000,nivel));if(f.xp<alvo)f.xp=Math.min(alvo,f.xp+h*Mago.precisa(nivelDe(f.xp)));suja(j);}return nivelDe(f.xp*1.05)+FOLGA;}
function ve(j,nivel=j.ficha?.nivel||1){if(!j.fi)return 0;const alto=nivel>teto(j,nivel)?1:0,susp=j.fi.faltas>=5||j.susp&&j.fi.faltas>=2?1:0,fora=alto||susp?1:0;if(fora!==j.fora){if(fora)log('fora do ranking',j.id,j.nome||'',alto?'nível '+nivel+', comprovado '+nivelDe(j.fi.xp):'faltas '+j.fi.faltas.toFixed(1));else if(j.fora)log('de volta ao ranking',j.id,j.nome||'');q.f.run(fora,j.id);}j.alto=alto;j.susp=susp;j.fora=fora;return fora;}
const chave=ini=>(ini.modo?'e'+ini.evt:'s'+ini.semente).slice(0,24);
// esta horda pode valer? devolve o motivo se não. em grupo a semente é do servidor e ninguém pula, só não se repete
function pode(j,ini){const f=j.fi;if(!f)return'';const h=ini.horda,c=f.co[chave(ini)];if(ini.modo)return(c|0)>=20?'muitas vezes no mesmo acontecimento':'';if((c|0)>=h)return'repetida';/* três de sobra: um recado pode se perder na rede */const de=Math.max(c!=null?c+1:1,j.viva||1);if(h>de){if(h-de>(j.longe|0)+3)return'pulou da '+de+' para a '+h;}return'';}
// a luta foi refeita e valeu
function valeu(j,ini,alma,refeita=1){const f=j.fi;if(!f)return;const k=chave(ini);if(ini.modo)f.co[k]=(f.co[k]|0)+1;else{const de=Math.max(f.co[k]!=null?f.co[k]+1:1,j.viva||1);if(ini.horda>de+3)j.longe=Math.max(0,(j.longe|0)-(ini.horda-de));delete f.co[k];/* a mais nova vai para o fim da lista */f.co[k]=ini.horda;}
  if(refeita){f.oks++;f.faltas=Math.max(0,f.faltas-.1);f.media=f.media?f.media*.8+alma*.2:alma;}f.xp+=Math.max(0,Math.min(1e6,alma));suja(j);if(j.fora)ve(j);}
function falta(j,motivo){if(!j.fi)return;j.fi.faltas=Math.min(20,j.fi.faltas+1);suja(j);log('falta',j.id,j.nome||'',motivo,j.fi.faltas.toFixed(1));ve(j);}
// com a máquina folgada, tudo é refeito. cheia, as hordas comuns de quem tem ficha limpa passam por sorteio, que ninguém sabe quando cai
function precisa(j,h,carga,sorte){const f=j.fi;return!f||j.fora||f.faltas>0||f.oks<8||h>(j.horda|0)||h%10===0||sorte<Math.max(.15,1-carga);}
// o nível com que ela lutou cabe no que já se viu?
const cabe=(j,n)=>!j.fi||(n|0)<=teto(j,n|0);
const mais=db.prepare('UPDATE fiador SET xp=xp+? WHERE id=?');return{/* experiência dada pelo próprio servidor, para quem está e para quem não está */credita(id,j,x){if(j?.fi){j.fi.xp+=Math.max(0,x);suja(j);if(j.fora)ve(j);}else mais.run(Math.max(0,x),id);},chegou,ve,pode,cabe,valeu,falta,precisa,nivelDe,ate,despeja,saiu(j){if(j.fi)grava(j);}};
};
