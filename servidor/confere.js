// refaz uma luta pela fita gravada e diz o que aconteceu de verdade. roda num processo separado, uma de cada vez, para não atrasar as salas
'use strict';
const {N,Mago,Infinitos,Duelos}=require('./regras.js');
const le=(b,i)=>N.le([b[i],b[i+1],b[i+2]]);
// duelo. fitas: uma por rodada, com 3 bytes por jogador por quadro
function refaz(ini,fitas){let q=0;for(const b64 of fitas){const b=Buffer.from(b64,'base64'),S=new Duelos.Duelo(ini);for(let i=0;i+6<=b.length&&S.fase!=='pronto'&&S.fase!=='fim';i+=6){S.passo([le(b,i),le(b,i+3)]);q++;}if(S.fase==='fim')return{ok:true,venc:S.vencedor,placar:S.placar,q};if(S.fase!=='pronto')return{ok:false,motivo:'fita curta',placar:S.placar,q};ini=S.proxima();}return{ok:false,meio:1,ini,motivo:'faltou rodada',q};}
// a folha de uma horda só vale se a ficha fecha com o nível e se não há mais bênçãos do que seções vencidas
const cabe=v=>typeof v==='number'?Number.isFinite(v)&&Math.abs(v)<1e9/* escudo que dura enquanto houver mana */:v==null||typeof v!=='object'||Object.values(v).every(cabe);
function folhaBoa(ini){const h=ini&&ini.horda;if(!Number.isInteger(h)||h<1||h>1000||!Array.isArray(ini.jog)||!ini.jog.length||ini.jog.length>4||ini.feito!=null&&!(Array.isArray(ini.feito)&&ini.feito.length<=80&&ini.feito.every(k=>typeof k==='string')))return false;return ini.jog.every(j=>{if(!j||!Mago.confere(j.ficha)||!j.bon||typeof j.bon!=='object')return false;let n=0;for(const k of Object.keys(j.bon)){const v=j.bon[k];if(!Object.hasOwn(Mago.BENCAO,k)||!Number.isInteger(v)||v<1)return false;n+=v;}return n<=Infinitos.secaoDe(h)-1&&(j.est==null||JSON.stringify(j.est).length<4000&&cabe(j.est)&&j.est.hp<=1&&j.est.fol<=1&&(j.est.reserva|0)<=(j.bon.chama|0)&&(j.est.poc|0)<=(j.ficha.poc|0)&&(j.est.cha|0)<=(j.ficha.cha|0));});}
// horda do Infinito: diz se o grupo venceu
function refazHorda(ini,b64){if(!folhaBoa(ini))return{ok:false,motivo:'folha'};const b=Buffer.from(b64,'base64'),p=ini.jog.length*3,S=new Infinitos.Infinito(ini);let q=0;for(let i=0;i+p<=b.length&&S.fase!=='pronto'&&S.fase!=='fim';i+=p){const l=[];for(let j=0;j<p;j+=3)l.push(le(b,i+j));S.passo(l);q++;}return{ok:S.fase==='pronto'||!!ini.modo&&S.fase==='fim',horda:ini.horda,q,motivo:S.fase,poc:S.jog.map(m=>m.poc|0),cha:S.jog.map(m=>m.cha|0),dano:S.dano|0,salvou:S.salvou|0,chefe:S.chefe_?1:0};}
if(process.send)process.on('message',m=>{let r;try{r=m.horda?refazHorda(m.ini,m.fita):refaz(m.ini,m.fitas);}catch(e){r={ok:false,motivo:String(e&&e.message)};}process.send({...r,n:m.n});});
module.exports={refaz,refazHorda,folhaBoa};
