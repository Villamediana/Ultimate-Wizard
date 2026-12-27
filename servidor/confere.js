// refaz um duelo pela fita gravada e diz quem ganhou de verdade. roda num processo separado, um de cada vez, para não atrasar as salas
'use strict';
const {N,Duelos}=require('./regras.js');
// fita: uma por rodada, com 3 bytes por jogador por quadro
function refaz(ini,fitas){let q=0;for(const b64 of fitas){const b=Buffer.from(b64,'base64'),S=new Duelos.Duelo(ini);for(let i=0;i+6<=b.length&&S.fase!=='pronto'&&S.fase!=='fim';i+=6){S.passo([N.le([b[i],b[i+1],b[i+2]]),N.le([b[i+3],b[i+4],b[i+5]])]);q++;}if(S.fase==='fim')return{ok:true,venc:S.vencedor,placar:S.placar,q};if(S.fase!=='pronto')return{ok:false,motivo:'fita curta',placar:S.placar,q};ini=S.proxima();}return{ok:false,meio:1,ini,motivo:'faltou rodada',q};}
if(process.send)process.on('message',m=>{let r;try{r=refaz(m.ini,m.fitas);}catch(e){r={ok:false,motivo:String(e&&e.message)};}process.send({n:m.n,...r});});
module.exports={refaz};
