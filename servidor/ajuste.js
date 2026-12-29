'use strict';
/* Conserta a partida de alguém sem versão nova do jogo. O conserto fica esperando e entra na próxima vez que o celular da pessoa falar com o servidor.
     node ajuste.js                                  lista os cofres: número, quem é, partidas
     node ajuste.js ver 12                           mostra um cofre e os consertos dele
     node ajuste.js tempo 12 0 4h07                  a partida 0 do cofre 12 passa a constar com 4 h 07 min
     node ajuste.js completa 12 0 4h07               a partida 0 fica terminada, com esse tempo
     node ajuste.js poe 12 0 '{"nivel":20}'          muda campos da partida (use "mago" no lugar do 0 para o personagem do Cooperativo)
     node ajuste.js volta 12 340                     o cofre 12 volta a ser a versão 340 (as guardadas aparecem no ver)
     node ajuste.js conf lia 15                      um ajuste geral que todo jogo lê ao sincronizar */
const path=require('path'),{DatabaseSync}=require('node:sqlite'),db=new DatabaseSync(process.env.DB||path.join(__dirname,'data','wizard.db')),[,,op='lista',id,vaga,...r]=process.argv;
const h=t=>{const m=Math.round((t||0)/1800);return(m/60|0)+'h'+String(m%60).padStart(2,'0');},quem=s=>{try{const x=JSON.parse(s||'null');return x?(x.m?x.m.n+' (nível '+x.m.nv+', horda '+x.m.h+')  ':'')+(x.v||[]).map(v=>'['+v.v+'] nível '+v.nv+' '+h(v.t)+(v.f?' TERMINADA':'')+' '+v.s).join('  '):'';}catch{return'';}},data=t=>new Date(t-3*3600e3).toISOString().slice(0,16).replace('T',' ');
const poe=d=>{db.prepare('INSERT INTO ajustes(cofre,dados,criado) VALUES(?,?,?)').run(+id,JSON.stringify(d),Date.now());console.log('Vai entrar quando o celular falar com o servidor:',JSON.stringify(d));},alvo=vaga==='mago'?{mago:1}:{vaga:+vaga},frames=t=>{const m=/^(\d+)h(\d*)$/.exec(t||'');if(!m)throw Error('tempo assim: 4h07');return(+m[1]*60+(+m[2]||0))*1800;};
if(op==='lista')for(const c of db.prepare('SELECT id,n,resumo,quando FROM cofres ORDER BY quando DESC LIMIT 100').all())console.log(String(c.id).padStart(4),data(c.quando),'v'+c.n,quem(c.resumo));
else if(op==='ver'){const c=db.prepare('SELECT * FROM cofres WHERE id=?').get(+id);console.log(data(c.quando),'v'+c.n,quem(c.resumo));for(const a of db.prepare('SELECT n,quando,resumo FROM cofres_antes WHERE id=? ORDER BY n').all(+id))console.log('  guardada v'+a.n,data(a.quando),quem(a.resumo));for(const a of db.prepare('SELECT * FROM ajustes WHERE cofre=?').all(+id))console.log('  conserto',a.id,a.dados,a.feito?'feito '+data(a.feito):'esperando');}
else if(op==='tempo')poe({...alvo,poe:{tempo:frames(r[0])}});else if(op==='completa')poe({...alvo,poe:{fim:'luz',tempo:frames(r[0])}});else if(op==='poe')poe({...alvo,poe:JSON.parse(r[0])});
else if(op==='volta'){const a=db.prepare('SELECT * FROM cofres_antes WHERE id=? AND n=?').get(+id,+vaga);if(!a)throw Error('versão não guardada');const c=db.prepare('SELECT n FROM cofres WHERE id=?').get(+id);db.prepare("UPDATE cofres SET dados=?,resumo=?,n=?,ap='servidor',quando=? WHERE id=?").run(a.dados,a.resumo,c.n+1,Date.now(),+id);console.log('Pronto. No celular: Ajustes, Código de recuperação, Trazer o de lá.');}
else if(op==='conf'){db.prepare('INSERT INTO conf(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').run(id,JSON.stringify(isNaN(+vaga)?vaga:+vaga));console.log('ok');}
else console.log('não conheço',op);
