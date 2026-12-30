'use strict';
/* Ultimate Wizard — servidor online.
   Junta gente em salas do Infinito e em duelos, e guarda o ranking. Não simula a luta das salas: recebe o comando de cada um (3 bytes por
   quadro), junta tudo numa fita só e devolve a mesma fita para todos. Cada celular roda o mesmo motor e chega ao mesmo resultado.
   Mensagens em JSON por WebSocket em /ws; a fita vai em binário. */
const http=require('http'),crypto=require('crypto'),path=require('path'),fs=require('fs'),{fork}=require('child_process');
const {WebSocketServer}=require('ws');
process.removeAllListeners('warning');
const {DatabaseSync}=require('node:sqlite');
const {Motor,N,Mago,Infinitos,Duelos,Bolsa,Cidades,Leva,Objetos}=require('./regras.js');

const PORT=+process.env.PORT||4970,HOST=process.env.HOST||'127.0.0.1',VERSAO=Motor.n,JOGO=require('../jogo/notas.js')[0].v; // celular e servidor têm de estar com o mesmo motor de luta
const ESPERA_ROBO=(+process.env.ESPERA_ROBO||12)*1000; // quanto espera por gente antes de oferecer um robô
const VOLTA=(+process.env.VOLTA||90)*1000;             // quanto tempo quem caiu da rede tem para voltar à sala
const DBF=process.env.DB||path.join(__dirname,'data','wizard.db');
fs.mkdirSync(path.dirname(DBF),{recursive:true});
const db=new DatabaseSync(DBF);
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS jogadores(id TEXT PRIMARY KEY, chave TEXT NOT NULL, nome TEXT NOT NULL, pontos INTEGER NOT NULL DEFAULT 0, melhor INTEGER NOT NULL DEFAULT 0, vitorias INTEGER NOT NULL DEFAULT 0, derrotas INTEGER NOT NULL DEFAULT 0, horda INTEGER NOT NULL DEFAULT 0, ficha TEXT, criado INTEGER, visto INTEGER);
CREATE TABLE IF NOT EXISTS duelos(id TEXT PRIMARY KEY, a TEXT, b TEXT, venc INTEGER, placar TEXT, robo INTEGER, quando INTEGER);
CREATE INDEX IF NOT EXISTS porpontos ON jogadores(pontos DESC, vitorias DESC);`);
// viva: a horda em que a pessoa está sem ter caído (nulo em quem é de antes). nivel e ped: para o ranking por nível
for(const c of ['viva INTEGER','nivel INTEGER NOT NULL DEFAULT 1','ped INTEGER NOT NULL DEFAULT 0'])try{db.exec('ALTER TABLE jogadores ADD COLUMN '+c);}catch{}
const q={pega:db.prepare('SELECT * FROM jogadores WHERE id=?'),cria:db.prepare('INSERT INTO jogadores(id,chave,nome,criado,visto) VALUES(?,?,?,?,?)'),
 nome:db.prepare('UPDATE jogadores SET nome=?, ficha=?, nivel=?, visto=? WHERE id=?'),viva:db.prepare('UPDATE jogadores SET viva=? WHERE id=?'),
 topoN:db.prepare('SELECT id,nome,nivel,ficha FROM jogadores WHERE horda>0 OR nivel>1 ORDER BY nivel DESC, horda DESC, visto DESC LIMIT 50'),pontos:db.prepare('UPDATE jogadores SET pontos=?, melhor=MAX(melhor,?), vitorias=vitorias+?, derrotas=derrotas+?, visto=? WHERE id=?'),
 horda:db.prepare('UPDATE jogadores SET horda=MAX(horda,?), visto=? WHERE id=?'),duelo:db.prepare('INSERT OR REPLACE INTO duelos(id,a,b,venc,placar,robo,quando) VALUES(?,?,?,?,?,?,?)'),
 topo:db.prepare('SELECT id,nome,pontos,vitorias,derrotas,ficha FROM jogadores WHERE vitorias+derrotas>0 ORDER BY pontos DESC, vitorias DESC, visto DESC LIMIT 50'),
 topoH:db.prepare('SELECT id,nome,COALESCE(viva,1) viva,horda,ficha FROM jogadores WHERE horda>0 ORDER BY COALESCE(viva,1) DESC, horda DESC, visto DESC LIMIT 50'),
 pos:db.prepare('SELECT COUNT(*) n FROM jogadores WHERE vitorias+derrotas>0 AND pontos>?')};

// quem entrou uma vez e nunca terminou nada sai do banco depois de dois meses
db.prepare('DELETE FROM jogadores WHERE vitorias+derrotas=0 AND horda=0 AND visto<?').run(Date.now()-60*864e5);
const agora=()=>Date.now(),rid=(n=9)=>crypto.randomBytes(n).toString('base64url'),hash=s=>crypto.createHash('sha256').update(String(s)).digest('hex'),seme=()=>crypto.randomInt(1,2147483647);
const log=(...a)=>console.log(new Date().toISOString().slice(0,19),...a);
const J=new Map();            // jogadores ligados ou em partida: id -> {id,nome,ficha,pontos,ws,sala,fila,bilhete}
const S=new Map();            // salas: código -> sala
const manda=(j,o)=>{if(j&&j.ws&&j.ws.readyState===1)j.ws.send(JSON.stringify(o));},bin=(j,b)=>{if(j&&j.ws&&j.ws.readyState===1&&j.ws.bufferedAmount<256*1024)j.ws.send(b);};
const erro=(j,m)=>manda(j,{t:'erro',m});
const cartao=j=>({id:j.id,nome:j.nome,nivel:j.ficha.nivel,casa:j.ficha.casa,cara:j.ficha.cara,cor:j.ficha.cor|0,rou:j.ficha.rou||'',cab:j.ficha.cab||'',horda:j.viva||1,on:!!j.ws});

// ---------- salas do Infinito ----------
const LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ',MAXP=4,MAXC=+process.env.MAXC||400;
const codigo=()=>{for(;;){let c='';for(let i=0;i<4;i++)c+=LETRAS[crypto.randomInt(LETRAS.length)];if(!S.has(c))return c;}};
const vista=s=>({t:'sala',codigo:s.codigo,dono:s.dono,st:s.st,jog:s.jog.map(cartao)});
const todos=(s,o)=>{const t=JSON.stringify(o);for(const j of s.jog)if(j.ws&&j.ws.readyState===1)j.ws.send(t);};
function salaCria(j,m={}){if(j.sala)salaSai(j);tiraFila(j);const s={codigo:codigo(),modo:'infinito',cid:Object.hasOwn(Cidades.CID,m.cid)?m.cid:j.praca?.cid||'vila',st:'espera',dono:j.id,jog:[j],nasceu:agora()};S.set(s.codigo,s);j.sala=s;todos(s,vista(s));CD.avisaGrupos(s.cid);}
function salaEntra(j,m){const s=S.get(String(m.codigo||'').toUpperCase().trim());if(!s||s.modo!=='infinito')return erro(j,'Sala não encontrada');if(s.jog.includes(j))return todos(s,vista(s));if(s.st!=='espera')return erro(j,'Essa partida já começou');if(s.jog.length>=MAXP)return erro(j,'Sala cheia');if(j.sala)salaSai(j);tiraFila(j);s.jog.push(j);j.sala=s;todos(s,vista(s));CD.avisaGrupos(s.cid);}
// sair de propósito não tem volta; cair da rede tem
// m.larga: saiu no meio da luta, e isso conta como cair
function salaSai(j,m){const s=j.sala;if(!s)return;/* ou já tinha caído, e saiu antes de a sala fechar a conta */if(s.st==='joga'&&s.modo==='infinito'&&!s.ini?.modo&&(m?.larga||s.folhas?.[s.jog.indexOf(j)]?.fim))tomba(j,s.ini.horda);j.sala=null;j.caiu=0;if(s.st==='espera'){s.jog=s.jog.filter(o=>o!==j);if(!s.jog.length){S.delete(s.codigo);return CD.avisaGrupos(s.cid);}if(s.dono===j.id)s.dono=s.jog[0].id;todos(s,vista(s));return CD.avisaGrupos(s.cid);}
  const k=s.jog.indexOf(j);if(k>=0)s.fora[k]=1;if(s.modo==='duelo')return dueloAbandona(s,k);todos(s,{t:'saiu',i:k,nome:j.nome});if(s.fora.every((f,i)=>f||!s.jog[i].ws&&agora()-s.jog[i].caiu>VOLTA))fecha(s);else confereFolhas(s);}
function fecha(s){if(s.st==='fim')return;s.st='fim';clearTimeout(s.prazo);for(const j of s.jog)if(j.sala===s){j.sala=null;manda(j,{t:'fechou'});}S.delete(s.codigo);}
function comeca(j,m){const s=j.sala;if(!s||s.dono!==j.id||s.st!=='espera')return;const h=Math.max(1,Math.min(...s.jog.map(o=>o.viva||1)));s.fora=s.jog.map(()=>0);for(const o of s.jog)CD.sai(o);const mo=CD.modoDe(m.modo);partida(s,Infinitos.comeca(mo?.kid?mo.evt|0||seme():seme(),s.jog.map(o=>({id:o.id,ficha:o.ficha,bon:o.bon||{}})),mo?.modo==='mundo'?1:mo?Math.max(3,Math.min(18,Math.round(s.jog.reduce((a,o)=>a+(o.horda|0),0)/s.jog.length*.5)+2)):h,{...CD.daCidade(s.cid),...(mo||{})}));CD.avisaGrupos(s.cid);log('infinito',s.codigo,s.jog.length,'magos, horda',h);}

// ---------- a fita: cada trecho é uma horda ou uma rodada ----------
function partida(s,ini,emenda){s.st='joga';s.trecho=(s.trecho||0)+1;s.ini=ini;s.q=0;s.fita=[];s.cheia=0;s.pronto=s.jog.map(()=>0);s.folhas={};s.pausa=null;s.anda=0;s.desde=agora();s.jog.forEach((j,i)=>{j.cmd=[];/* de uma horda para a outra o dedo continua onde estava: até chegar o próximo comando, vale o último */if(!emenda||!j.ult)j.ult=[0,48,0];manda(j,{t:'partida',modo:s.modo,trecho:s.trecho,eu:i,ini,sozinho:s.jog.length<2});});}
function pronto(j,m){const s=j.sala;if(!s||s.st!=='joga'||m.trecho!==s.trecho)return;s.pronto[s.jog.indexOf(j)]=1;}
function comando(j,b){const s=j.sala;if(!s||s.st!=='joga'||b.length<4)return;j.ultC=agora();for(let i=1;i+3<=b.length&&i<13;i+=3)j.cmd.push([b[i],b[i+1],b[i+2]]);
  // atrasou e juntou: joga fora o excesso sem perder desenho, disparo nem esquiva
  while(j.cmd.length>5){const a=N.le(j.cmd.shift()),c=N.le(j.cmd[0]);if(a.des&&!c.des){c.des=a.des;c.gir=a.gir;}c.lan=c.lan||a.lan;c.esq=c.esq||a.esq;j.cmd[0]=N.grava(c);}}
const QPS=30*(+process.env.PRESSA||1),LOTE=2,MAXQ=30*60*40; // PRESSA só para o teste.js
// quem saiu, ou está há vinte segundos sem mandar nada, não segura os outros na hora das bênçãos: fica com a primeira
const AUSENTE=+process.env.AUSENTE||20000;
function quadro(s,t){const l=[];for(const [i,j] of s.jog.entries()){let c=null;if(!s.fora[i]&&j.ws)c=j.cmd.shift();if(!c){const u=N.le(j.ult);c=N.grava({...N.nada(),mov:j.ws&&!s.fora[i]?u.mov:0,dev:u.dev,mira:u.mira,el:u.el,seg:j.ws&&!s.fora[i]?u.seg:0,des:s.modo==='infinito'&&(s.fora[i]||t-Math.max(j.ultC||0,s.desde)>AUSENTE)?Infinitos.DES_ESC:0});}else j.ult=c;l.push(c[0],c[1],c[2]);}s.fita.push(...l);s.q++;}
const pacote=(s,q0,n)=>{const p=s.jog.length*3,b=Buffer.alloc(9+n*p);b[0]=2;b.writeUInt16LE(s.trecho&65535,1);b.writeUInt32LE(q0,3);b[7]=n;b[8]=s.jog.length;for(let i=0;i<n*p;i++)b[9+i]=s.fita[q0*p+i];return b;};
function relogio(){const t=agora();for(const s of S.values()){if(s.st!=='joga'||s.pausa||s.cheia)continue;
    if(!s.anda){if(s.jog.every((j,i)=>s.pronto[i]||s.fora[i]||!j.ws)||t-s.desde>4000){s.anda=1;s.t0=t;s.q0=s.q;}else continue;}
    let devo=Math.floor((t-s.t0)*QPS/1000)-(s.q-s.q0);if(devo>QPS){s.t0=t;s.q0=s.q;devo=LOTE;}while(devo>=LOTE){const a=s.q;for(let i=0;i<LOTE;i++)quadro(s,t);devo-=LOTE;const b=pacote(s,a,LOTE);for(const [i,j] of s.jog.entries())if(!s.fora[i])bin(j,b);}if(s.q>=MAXQ){s.cheia=1;log('trecho longo demais',s.codigo);fecha(s);}}}
setInterval(relogio,8);
const cofre=require('./cofre.js')({db,agora,log});
// ---------- a cidade: praças, bolsa, ferreiro, feira, clãs e acontecimentos ----------
const CD=require('./cidade.js')({db,J,S,manda,erro,agora,log,Mago,B:Bolsa,CI:Cidades,Infinitos,Objetos,salaCria:(j,m)=>salaCria(j,m),topoH:()=>q.topoH.all().slice(0,3).map(r=>({nome:r.nome,horda:r.viva,...miudo(r.ficha)}))});
function pausa(j,m){const s=j.sala;if(!s||s.st!=='joga'||s.modo!=='infinito')return;if(m.on&&!s.pausa){if((s.pausas=s.pausas||{})[j.id]>=5)return erro(j,'Sem mais pausas');s.pausas[j.id]=(s.pausas[j.id]||0)+1;s.pausa={id:j.id,ate:agora()+60000};todos(s,{t:'pausa',on:1,nome:j.nome});}else if(!m.on&&s.pausa){s.pausa=null;s.t0=agora();s.q0=s.q;todos(s,{t:'pausa',on:0});}}
// quem caiu recebe a folha e a fita inteira do trecho, e o celular corre até alcançar os outros
function volta(j){const s=j.sala;if(!s)return;j.caiu=0;if(s.st==='espera')return todos(s,vista(s));if(s.st!=='joga')return;const i=s.jog.indexOf(j);manda(j,{t:'partida',modo:s.modo,trecho:s.trecho,eu:i,ini:s.ini,volta:1,sozinho:s.jog.length<2});/* aqui não se pula pacote: faltou um, a fita inteira perde o sentido */for(let a=0;a<s.q;a+=200)j.ws.send(pacote(s,a,Math.min(200,s.q-a)));j.ultC=agora();s.pronto[i]=1;for(const o of s.jog)if(o!==j)manda(o,{t:'voltou',i,nome:j.nome});if(s.pausa)manda(j,{t:'pausa',on:1,nome:''});}
// fim da horda: vale a folha em que a maioria concorda; as fichas novas de quem subiu de nível entram nela
function folha(j,m){const s=j.sala;if(!s||s.st!=='joga'||s.modo!=='infinito'||m.trecho!==s.trecho)return;const i=s.jog.indexOf(j);if(typeof m.soma!=='string'||m.soma.length>60)return;if(!Array.isArray(m.folha?.jog)||m.folha.jog.length!==s.jog.length||!m.folha.jog.every(g=>g&&typeof g==='object'))m.folha=null;if(m.folha&&!Leva.vale(m.folha.leva))delete m.folha.leva;s.folhas[i]={soma:m.soma,folha:m.folha,fim:m.fim?1:0,poc:m.poc,cha:m.cha,dano:m.dano|0,salvou:m.salvou?1:0,sai:m.sai?1:0};if(!s.prazo)s.prazo=setTimeout(()=>{s.prazo=null;s.vence=1;confereFolhas(s);},7000);confereFolhas(s);}
const l4=v=>Array.isArray(v)?v.slice(0,4).map(x=>x|0):[];
function confereFolhas(s){if(s.st!=='joga'||s.modo!=='infinito')return;const k=Object.keys(s.folhas);if(!k.length)return;const falta=s.jog.some((j,i)=>!s.folhas[i]&&!s.fora[i]&&j.ws);if(falta&&!s.vence)return;clearTimeout(s.prazo);s.prazo=null;s.vence=0;
  const v=Object.create(null);for(const i of k)(v[s.folhas[i].soma]=v[s.folhas[i].soma]||[]).push(+i);const l=Object.values(v).sort((a,b)=>b.length-a.length||a[0]-b[0])[0],f=s.folhas[l[0]];if(Object.keys(v).length>1)log('DIFERENÇA na sala',s.codigo,'trecho',s.trecho,JSON.stringify(Object.keys(v)));
  const h=s.ini.horda;/* caíram todos: volta à primeira quem estava na sua horda. passou: quem estava lá segue vivo */if(!s.ini.modo)for(const [i,j] of s.jog.entries())if(!s.fora[i]){if(f.fim)tomba(j,h);else poeViva(j,Math.max(j.viva||1,h+1));}for(const [i,j] of s.jog.entries())if(!s.fora[i]){const n=f.fim?h-1:h;if(s.ini.modo||n<=(j.horda|0))continue;if(l.length>1||f.fim)recorde(j,n);else/* só um celular contando: o servidor refaz a horda antes de valer */if(fila.length<60)confere({horda:1,ini:s.ini,fita:Buffer.from(s.fita).toString('base64')},r=>{if(r.ok)recorde(j,n);else log('horda recusada',j.nome,n,r.motivo);});}
  // dinheiro e o que saiu do cinto. com um celular só contando, o servidor refaz antes de pagar
  {const ini=s.ini,fora=s.fora.slice(),jog=s.jog.slice(),sv={ini,jog,fora},quem=jog.filter((j,i)=>!fora[i]),sobra=()=>f.fim?{poc:l4(f.poc),cha:l4(f.cha)}:{poc:(f.folha?.jog||[]).map(g=>g?.est?.poc|0),cha:(f.folha?.jog||[]).map(g=>g?.est?.cha|0)},
    faz=r=>{const so=r?{poc:r.poc,cha:r.cha}:sobra();if(ini.modo){jog.forEach((j,i)=>{if(!fora[i])CD.desconta(j,CD.levou(ini,i),so.poc[i],so.cha[i]);});CD.fimModo(quem,ini,r||{dano:f.dano,salvou:f.salvou});}else if(!f.fim)CD.venceu(sv,so);else jog.forEach((j,i)=>{if(!fora[i]&&(so.poc[i]!=null)){CD.desconta(j,CD.levou(ini,i),so.poc[i],so.cha[i]);CD.salva(j);}});};
    if(l.length>1)faz();else if(!f.fim||ini.modo){if(fila.length<60)confere({horda:1,ini,fita:Buffer.from(s.fita).toString('base64')},r=>{if(r.ok)faz(r);else log('horda sem pagamento',jog.map(j=>j.nome).join(),r.motivo);});}else faz();}
  // acabou para todos: a partida não volta, mas a sala continua aberta para começarem outra
  if(f.fim){todos(s,{t:'fimSala',horda:h});for(const [i,j] of s.jog.entries())if(j.sala===s&&(s.fora[i]||!j.ws))j.sala=null;s.jog=s.jog.filter(j=>j.sala===s);if(!s.jog.length){s.st='fim';S.delete(s.codigo);return;}s.st='espera';s.fita=[];s.pausas=null;CD.avisaGrupos(s.cid);if(!s.jog.some(j=>j.id===s.dono))s.dono=s.jog[0].id;return todos(s,vista(s));}
  const nova=f.folha;if(!nova||nova.horda!==h+1||!Array.isArray(nova.jog)||nova.jog.length!==s.jog.length)return fecha(s);nova.semente=s.ini.semente;nova.jog.forEach((g,i)=>{g.id=s.jog[i].id;g.ficha=s.jog[i].ficha;});
  // quem pediu para descansar sai agora, já pago. e quem saiu antes não desce mais com o grupo: a horda fica do tamanho de quem está lá
  for(const [i,j] of s.jog.entries())if(!s.fora[i]&&s.folhas[i]?.sai){s.fora[i]=1;j.sala=null;todos(s,{t:'saiu',i,nome:j.nome});manda(j,{t:'fechou'});}
  if(s.fora.some(Boolean)){const fica=(_,i)=>!s.fora[i];nova.jog=nova.jog.filter(fica);s.jog=s.jog.filter(fica);s.fora=s.jog.map(()=>0);if(!s.jog.length){s.st='fim';S.delete(s.codigo);return;}if(!s.jog.some(j=>j.id===s.dono))s.dono=s.jog[0].id;}
  partida(s,nova,1);}

// ---------- duelo ----------
const FILA=[];
const tiraFila=j=>{const i=FILA.indexOf(j);if(i>=0)FILA.splice(i,1);j.fila=0;};
function duelo(j,m){if(!m.on)return tiraFila(j);if(j.sala)salaSai(j);if(j.bilhete)perdeBilhete(j);if(!j.fila){j.fila=agora();FILA.push(j);}manda(j,{t:'fila',on:1});}
// primeiro quem tem pontos parecidos; quanto mais espera, mais longe aceita. a diferença de força o próprio duelo acerta (duelo.js)
function casa(){const t=agora();for(let i=0;i<FILA.length;i++){const a=FILA[i];if(!a.ws){tiraFila(a);i--;continue;}let b=null,m=1e9;for(let k=i+1;k<FILA.length;k++){const o=FILA[k];if(!o.ws||a.ultimo===o.id&&t-Math.min(a.fila,o.fila)<6000)continue;const d=Math.abs(a.pontos-o.pontos)+Math.abs(Mago.forca(a.ficha)-Mago.forca(o.ficha))/60;if(d<m&&d<4+(t-Math.min(a.fila,o.fila))/1000*3){m=d;b=o;}}
    if(b){tiraFila(a);tiraFila(b);i=-1;a.ultimo=b.id;b.ultimo=a.id;const s={codigo:'d'+rid(6),modo:'duelo',st:'joga',jog:[a,b],fora:[0,0],fitas:[],res:{}};S.set(s.codigo,s);a.sala=b.sala=s;log('duelo',a.nome,'x',b.nome);partida(s,Duelos.comeca(seme(),[{id:a.id,ficha:a.ficha},{id:b.id,ficha:b.ficha}]));continue;}
    if(t-a.fila>ESPERA_ROBO){tiraFila(a);i--;const sem=seme(),r=Duelos.roboDe(sem,a.ficha.nivel,a.pontos),ini=Duelos.comeca(sem,[{id:a.id,ficha:a.ficha},r]);a.bilhete={ini,t};manda(a,{t:'robo',ini});log('duelo',a.nome,'x robô',r.bot.n);}}}
setInterval(casa,500);
function soma1(j,d){const antes=j.pontos;j.pontos=Math.max(0,j.pontos+d);q.pontos.run(j.pontos,j.pontos,d>0?1:0,d<0?1:0,agora(),j.id);return j.pontos-antes;}
function pontua(j,d,extra={},delta=soma1(j,d)){manda(j,{t:'dueloFim',delta,ganhou:d>0?1:0,pontos:j.pontos,pos:posicao(j),...extra});}
const posicao=j=>q.pos.get(j.pontos).n+1;
// fim de rodada ou de duelo entre duas pessoas
function rodada(j,m){const s=j.sala;if(!s||s.modo!=='duelo'||m.trecho!==s.trecho||typeof m.soma!=='string')return;s.res[s.jog.indexOf(j)]={soma:m.soma.slice(0,80),fim:m.fim?1:0,ini:m.ini,venc:m.venc};if(!s.prazo)s.prazo=setTimeout(()=>{s.prazo=null;s.vence=1;fechaRodada(s);},7000);fechaRodada(s);}
function fechaRodada(s){if(s.st!=='joga'||s.confere)return;const a=s.res[0],b=s.res[1];if(!(a&&b)&&!s.vence)return;clearTimeout(s.prazo);s.prazo=null;s.vence=0;s.fitas.push(Buffer.from(s.fita).toString('base64'));const u=a||b;if(!u)return;
  if(a&&b&&a.soma!==b.soma||!(a&&b)){log('duelo',s.codigo,'vai para conferência');s.confere=1;return confere({ini:s.ini0||s.ini,fitas:s.fitas},r=>{if(r.ok&&r.venc>=0)dueloFecha(s,r.venc,r.placar);else if(r.meio)segue(s,r.ini);else dueloFecha(s,-1,[0,0]);});}
  if(u.fim)dueloFecha(s,u.venc===0||u.venc===1?u.venc:-1,u.ini&&u.ini.placar);else segue(s,u.ini);}
function segue(s,ini){s.confere=0;if(!s.ini0)s.ini0=s.ini;const p=ini&&Array.isArray(ini.placar)?ini.placar.map(x=>Math.max(0,Math.min(2,x|0))):[0,0];s.res={};partida(s,{semente:s.ini0.semente,rodada:s.ini.rodada+1,placar:p,jog:s.ini0.jog});}
function dueloFecha(s,venc,placar){if(s.st==='fim')return;s.st='fim';clearTimeout(s.prazo);S.delete(s.codigo);const df=s.jog.map((j,i)=>{if(j.sala===s)j.sala=null;return venc<0?0:soma1(j,i===venc?1:-1);});s.jog.forEach((j,i)=>{if(venc<0)manda(j,{t:'dueloFim',delta:0,ganhou:0,empate:1,pontos:j.pontos,pos:posicao(j)});else pontua(j,i===venc?1:-1,{},df[i]);});q.duelo.run(s.codigo,s.jog[0].id,s.jog[1].id,venc,JSON.stringify(placar||[]),0,agora());}
function dueloAbandona(s,k){if(s.st==='joga'&&k>=0)dueloFecha(s,1-k,['W.O.']);}
// duelo com robô: o celular joga sozinho e manda a fita; o servidor refaz e confere
function roboFim(j,m){const b=j.bilhete;if(!b)return manda(j,{t:'dueloFim',nulo:1,delta:0,pontos:j.pontos,pos:posicao(j)}); // o servidor reiniciou no meio: não conta para ninguém
  const f=Array.isArray(m.fitas)?m.fitas.slice(0,7).map(x=>String(x).slice(0,60000)):[];j.bilhete=null;confere({ini:b.ini,fitas:f},r=>{if(!r.ok)log('fita de robô recusada',j.nome,r.motivo);const g=r.ok&&r.venc===0;if(r.ok&&r.venc<0)return manda(j,{t:'dueloFim',delta:0,empate:1,pontos:j.pontos,pos:posicao(j)});pontua(j,g?1:-1,{robo:1});q.duelo.run('r'+rid(8),j.id,'robo',g?0:1,JSON.stringify(r.placar||[]),1,agora());});}
const perdeBilhete=j=>{j.bilhete=null;pontua(j,-1,{robo:1,saiu:1});};
// recorde sozinho no Infinito: o celular manda a folha e a fita da horda vencida, e o servidor refaz antes de contar
// a mesma fita não paga duas vezes, e ninguém vence duas hordas no tempo de uma
function solo(j,m){const h=m.ini&&m.ini.horda,mo=m.ini&&m.ini.modo;if(!Number.isInteger(h)||!Array.isArray(m.ini.jog)||m.ini.jog.length!==1||!m.ini.jog[0]||typeof m.fita!=='string'||m.fita.length>200000||mo&&!CD.modoVale(m.ini))return manda(j,{t:'solo',h,horda:j.horda|0});if((j.provas=j.provas||[]).length>3||fila.length>60)return;
  // o que vale é como a pessoa estava quando a horda chegou aqui: a conferência demora, e nesse meio ela pode ter caído ou trocado de cajado
  const f=m.ini.jog[0].ficha||{},veste=!f.arma||JSON.stringify(f.arma)===JSON.stringify(j.ficha.arma||null),tem=(!f.rou||!!j.bolsa?.rou.includes(f.rou)&&(f.rm|0)<=(j.bolsa.rf?.[f.rou]|0))&&(!f.cab||!!j.bolsa?.cab.includes(f.cab)&&(f.cm|0)<=(j.bolsa.cf?.[f.cab]|0));j.provas.push({ini:m.ini,fita:m.fita,t:agora(),qd:j.quedas|0,caiu:m.caiu?1:0,igual:veste&&tem});if(!j.prova)provaSolo(j);}
function provaSolo(j){const m=j.provas.shift();if(!m)return;const h=m.ini.horda,k=hash(m.fita).slice(0,16),igual=m.igual;j.prova=1;
  confere({horda:1,ini:m.ini,fita:m.fita},r=>{j.prova=0;const jogou=r.q/30*1000;if(!r.ok)log('horda recusada',j.nome,h,r.motivo);else if(!igual)log('cajado ou roupa que não é dele',j.nome);else{if(!m.ini.modo){recorde(j,h);if(!m.caiu&&m.qd===(j.quedas|0))poeViva(j,Math.max(j.viva||1,h+1));}j.fitas_=j.fitas_||[];if(j.bolsa&&!j.fitas_.includes(k)&&m.t-(j.pago||0)>jogou*.6/(QPS/30)){j.pago=m.t;j.fitas_=[k,...j.fitas_].slice(0,40);CD.desconta(j,CD.levou(m.ini,0),r.poc[0],r.cha[0]);j.cinto={poc:r.poc[0],cha:r.cha[0]};if(m.ini.modo)CD.fimModo([j],m.ini,r);else{CD.paga(j,h,!!r.chefe,1,CD.saqueDe(m.ini)[0]);if(r.chefe)CD.maisObra();}}}manda(j,{t:'solo',h,horda:j.horda|0});provaSolo(j);});}
// a horda de cada um mora aqui, e o celular acompanha: toda mudança é avisada. caiu:1 confirma ao celular que a queda foi anotada
const poeViva=(j,v)=>{if(j.viva===v)return;j.viva=v;q.viva.run(v,j.id);manda(j,{t:'viva',viva:v});},anotou=j=>manda(j,{t:'viva',viva:j.viva||1,caiu:1}),caiu=j=>{j.quedas=(j.quedas|0)+1;poeViva(j,1);anotou(j);};
// venceu hordas sem rede: o celular diz onde está, e vale até uma depois do recorde
const alcanca=(j,v,rec)=>{v=Math.min((rec|0)+1,Math.floor(+v)||1);if(v>(j.viva||1))poeViva(j,v);};
// o grupo caiu na horda h. quem está vivo mais adiante só estava ajudando e não perde nada
const tomba=(j,h)=>{if(h>=(j.viva||1)){caiu(j);j.bon={};}else anotou(j);};
const recorde=(j,h)=>{if(h>(j.horda|0)){j.horda=h;q.horda.run(h,agora(),j.id);}};
// a conferência roda em outro processo, uma por vez; duelo passa na frente
let proc=null,atual=null,nc=0;const fila=[];
function confere(d,ok){d.n=++nc;const p={d,ok};if(d.horda)fila.push(p);else{const i=fila.findIndex(o=>o.d.horda);fila.splice(i<0?fila.length:i,0,p);}anda();}
function anda(){if(atual||!fila.length)return;atual=fila.shift();atual.t=agora();if(!proc){const f=proc=fork(path.join(__dirname,'confere.js'));f.on('message',feito);f.on('error',()=>{});f.on('exit',()=>{if(proc===f)proc=null;if(atual)feito({n:atual.d.n,ok:false,motivo:'conferência caiu'});});}proc.send(atual.d,()=>{});}
function feito(r){const p=atual;if(!p||r.n!==p.d.n)return;atual=null;try{p.ok(r);}catch(e){log('conferência com erro',e&&e.message);}anda();}
setInterval(()=>{if(atual&&agora()-atual.t>90000)proc?.kill('SIGKILL');},5000).unref();

// ---------- ranking ----------
const miudo=f=>{try{const g=JSON.parse(f||'null');return g?{nivel:g.nivel,casa:g.casa,cara:g.cara,cor:g.cor|0}:{nivel:1,casa:0,cara:0,cor:0};}catch{return{nivel:1,casa:0,cara:0,cor:0};}};
const ranking=j=>manda(j,{t:'ranking',duelo:q.topo.all().map(r=>({nome:r.nome,pontos:r.pontos,eu:r.id===j.id?1:0,...miudo(r.ficha)})),nivel:q.topoN.all().map(r=>({nome:r.nome,eu:r.id===j.id?1:0,...miudo(r.ficha),nivel:r.nivel})),horda:q.topoH.all().map(r=>({nome:r.nome,horda:r.viva,rec:r.horda,eu:r.id===j.id?1:0,...miudo(r.ficha)})),pontos:j.pontos,pos:posicao(j)});

// ---------- entrada ----------
function ficha(j,f){if(!Mago.confere(f))return false;f={nome:Mago.limpa(f.nome)||'Mago',casa:f.casa,cara:f.cara,cor:f.cor,nivel:f.nivel,hab:f.hab,els:f.els,sim:f.sim,mag:f.mag,mp:f.mp||{},fm:f.fm||{},arma:null,rou:'',cab:'',rm:0,cm:0,poc:0,cha:0,ra:f.ra||{},at:f.at||[],leg:f.leg||[0,0]};j.ficha=f;j.nome=f.nome;const t=JSON.stringify(f);if(j.bolsa)Object.assign(j.ficha,Mago.mochila(j.bolsa));if(t.length>12000)return false;q.nome.run(j.nome,t,f.nivel,agora(),j.id);return true;}
function oi(ws,m){if(m.v!==VERSAO)return ws.send(JSON.stringify({t:'velho',v:VERSAO}));if(!Mago.confere(m.ficha))return ws.send(JSON.stringify({t:'erro',m:'Personagem inválido'}));let r=m.id&&q.pega.get(String(m.id).slice(0,40)),chave=String(m.chave||'');if(!r||r.chave!==hash(chave)){const id=rid(8);chave=rid(24);q.cria.run(id,hash(chave),'Mago',agora(),agora());r=q.pega.get(id);}
  let j=J.get(r.id);/* só veio sincronizar e a mesma pessoa está jogando em outro celular: não toma o lugar dela */if(m.sinc&&j?.ws&&j.ws!==ws&&j.ws.readyState===1)return ws.send(JSON.stringify({t:'erro',m:'Aberto em outro celular'}));if(!j){j={id:r.id,sala:null,fila:0,cmd:[],ult:[0,48,0]};J.set(r.id,j);}if(j.ws&&j.ws!==ws){j.ws.j=null;try{j.ws.close(4001,'outro aparelho');}catch{}}j.ws=ws;ws.j=j;j.pontos=r.pontos;j.horda=r.horda;ficha(j,m.ficha);/* na primeira vez vale a horda que o celular diz, até uma depois do recorde */if(r.viva==null)poeViva(j,Math.max(1,Math.min((r.horda|0)+1,Math.floor(+m.viva)||1)));else j.viva=r.viva;/* caiu sem rede, e pode já ter começado e vencido outras depois */if(m.caiu)caiu(j);if(!j.sala)alcanca(j,m.viva,r.horda);bencaos(j,m.bon);manda(j,{t:'oi',id:j.id,chave,pontos:j.pontos,pos:posicao(j),horda:j.horda,viva:j.viva,naSala:j.sala?j.sala.st:null,cid:1});CD.chegou(j);if(j.sala)volta(j);}
// caiu sozinho: desconta o que bebeu na última horda, que não chegou a ser conferida
const bencaos=(j,b)=>{const o={};if(b&&typeof b==='object')for(const k of Object.keys(b).slice(0,40))if(Object.hasOwn(Mago.BENCAO,k)&&Number.isInteger(b[k])&&b[k]>0&&b[k]<200)o[k]=b[k];j.bon=o;};
const soloFim=(j,m)=>{caiu(j);j.bon={};if(!j.bolsa)return;const cabe={poc:Math.min(Bolsa.LEVA,j.bolsa.poc|0),cha:j.bolsa.chama>0?1:0},a=m.de&&typeof m.de==='object'?{poc:Math.min(cabe.poc,m.de.poc|0),cha:Math.min(cabe.cha,m.de.cha|0)}:j.cinto||cabe;j.cinto=null;CD.desconta(j,a,m.poc|0,m.cha|0);CD.salva(j);};
const FAZ={...CD.FAZ,solo,soloFim,ficha:(j,m)=>{if(m.bon)bencaos(j,m.bon);if(m.viva&&(!j.sala||j.sala.st==='espera'))alcanca(j,m.viva,j.horda);if(!ficha(j,m.ficha))erro(j,'Personagem inválido');else if(j.sala&&j.sala.st==='espera')todos(j.sala,vista(j.sala));},salaCria,salaEntra,salaSai,comeca,pronto,pausa,folha,duelo,rodada,roboFim,desiste:j=>{if(j.bilhete)perdeBilhete(j);else if(j.sala)salaSai(j);},ranking,ping:(j,m)=>manda(j,{t:'pong',c:m.c})};
const web=http.createServer((rq,rs)=>{if(rq.url==='/health'||rq.url==='/ws/health'){rs.writeHead(200,{'content-type':'application/json','access-control-allow-origin':'*'});return rs.end(JSON.stringify({ok:true,versao:VERSAO,jogo:JOGO,ligados:[...J.values()].filter(j=>j.ws).length,salas:S.size,fila:FILA.length,desde:Math.round(process.uptime())}));}rs.writeHead(404);rs.end();});
const wss=new WebSocketServer({server:web,path:'/ws',maxPayload:512*1024});
wss.on('connection',ws=>{if(wss.clients.size>MAXC)return ws.close(1013,'cheio');ws.vivo=1;ws.n=ws.c=0;ws.on('pong',()=>ws.vivo=1);ws.on('error',()=>{});
  ws.on('message',(d,ehBin)=>{ws.vivo=1;const j=ws.j;/* comandos e conversa têm limites separados: comando demais não pode engolir o resultado de uma luta */if(ehBin?++ws.n>60*(QPS/30):++ws.c>40){if(ws.n>1500||ws.c>200)ws.terminate();return;}try{if(ehBin){if(j&&d[0]===1)comando(j,d);return;}const m=JSON.parse(d);if(!m||typeof m.t!=='string')return;if(m.t==='cofre')return cofre(ws,m);if(m.t==='oi')return j?0:oi(ws,m);if(j&&Object.hasOwn(FAZ,m.t))FAZ[m.t](j,m);}catch(e){log('mensagem com erro',e&&e.message);}});
  ws.on('close',()=>{const j=ws.j;if(!j||j.ws!==ws)return;j.ws=null;j.caiu=agora();tiraFila(j);CD.sai(j);const s=j.sala;if(!s)return;if(s.st==='espera')todos(s,vista(s));else{const i=s.jog.indexOf(j);todos(s,{t:'caiu',i,nome:j.nome});if(s.modo==='infinito')confereFolhas(s);else fechaRodada(s);}});});
setInterval(()=>{for(const ws of wss.clients)ws.n=ws.c=0;},1000);
setInterval(()=>{for(const ws of wss.clients){if(!ws.vivo){ws.terminate();continue;}ws.vivo=0;ws.ping();}},20000);
// quem caiu e não voltou a tempo sai de vez; jogador sem nada em andamento sai da memória
setInterval(()=>{const t=agora();for(const s of S.values()){if(s.pausa&&t>s.pausa.ate){s.pausa=null;s.t0=t;s.q0=s.q;todos(s,{t:'pausa',on:0});}if(s.st==='espera'&&!s.jog.some(j=>j.ws)&&t-Math.max(...s.jog.map(j=>j.caiu||0))>VOLTA)for(const j of [...s.jog])salaSai(j);}
  for(const j of J.values()){if(j.ws)continue;if(j.sala&&t-j.caiu>(j.sala.modo==='duelo'?25000:VOLTA))salaSai(j);if(j.bilhete&&t-j.bilhete.t>15*60000)perdeBilhete(j);if(!j.sala&&!j.bilhete&&t-j.caiu>60000)J.delete(j.id);}},2000);
web.listen(PORT,HOST,()=>log('Ultimate Wizard online em',HOST+':'+web.address().port,'| dados em',DBF));
// um erro solto num relógio não pode derrubar as salas de todo mundo
process.on('uncaughtException',e=>{log('erro solto',e&&e.stack||e);if(e&&e.code==='EADDRINUSE')process.exit(1);});
for(const s of ['SIGTERM','SIGINT'])process.on(s,()=>{log('fechando');for(const ws of wss.clients)ws.close(1012,'reinicio');proc?.kill();db.close();process.exit(0);});
module.exports={web};
