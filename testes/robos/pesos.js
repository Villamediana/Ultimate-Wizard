// node pesos.js [nomes,separados por vírgula] : acerta a força das misturas de ataque nas três formas e grava em jogo/pesos.js
// mira: render mais que um desenho só, sem que uma valha por oito. quem está fraca sobe até a mira, quem está forte desce só um pouco.
// a forma 2 rende 1,35 da primeira, e a 3 rende 1,8
const {fork}=require('child_process'),fs=require('fs'),path=require('path');
const M=require('./misturas.js'),N=globalThis.Nucleo,FU=N.FUSOES,FORA=[9,11,12,13,14],SAI=path.join(__dirname,'../../jogo/pesos.js');
const SO=process.argv[2]&&!['mede','so'].includes(process.argv[2])?process.argv[2].split(','):null,VELHO={...N.PESOS};
const KS=Object.keys(FU).filter(k=>(!SO||SO.includes(FU[k].n))&&!FU[k].si&&!FORA.includes(FU[k].a)&&!FORA.includes(FU[k].b)),NVS=[2,3,5],SEG=k=>FU[k].seg?1:0;
// as que prendem, congelam ou cegam já ganham de outro jeito
const CONTROLE=/^(Lama|Vapor|Areia|Gelo|Era do gelo|Nevasca|Mão do fundo|Tempestade de areia|Punho de lodo|Areia movediça|Lamaçal|Pântano)$/;
if(process.argv[2]==='mede'){process.on('message',({k,fn,nv,w})=>{N.PESOS[k]=[w,w,w];M.ajusta(nv,fn);const F=FU[k],r=M.jun(F.a,F.b,SEG(k));process.send({k,fn,nv,r});});process.on('disconnect',()=>process.exit());return;}
if(process.argv[2]==='so'){const o={};for(const nv of NVS){M.ajusta(nv,1);o[nv]={};for(let s=0;s<16;s++)if(!FORA.includes(s))o[nv][s]=M.so(s);}process.send(o);return;}
(async()=>{const base=await new Promise(ok=>fork(__filename,['so']).on('message',ok)),P=12,fs_=[...Array(P)].map(()=>fork(__filename,['mede']));
 const lote=l=>new Promise(ok=>{const out=[];let i=0;const da=f=>{if(i<l.length)f.send(l[i++]);};fs_.forEach(f=>{f.removeAllListeners('message');f.on('message',r=>{out.push(r);if(out.length===l.length)ok(out);else da(f);});da(f);});});
 const med=[0,1,2,3,4,5,6,7,8,10,15].map(s=>base[3][s][0]),geral=Math.exp(med.reduce((a,b)=>a+Math.log(b),0)/med.length),W={},rel={},g=l=>Math.exp(l.reduce((a,b)=>a+Math.log(Math.max(.02,b)),0)/l.length);for(const k of KS)W[k]=[1,1,1];
 const mede=async()=>{const l=[];for(const k of KS)for(const fn of [1,2,3])for(const nv of NVS)l.push({k,fn,nv,w:W[k][fn-1]});const r=await lote(l),o={};for(const {k,fn,nv,r:x} of r){const F=FU[k],b=base[nv];((o[k]=o[k]||{})[fn]=o[k][fn]||[]).push([x[0]/Math.max(b[F.a][0],b[F.b][0]),x[1]/Math.max(b[F.a][1],b[F.b][1])]);}for(const k in o)for(const fn in o[k])o[k][fn]=g(o[k][fn].map(([t,u])=>Math.pow(Math.max(.02,t),.62)*Math.pow(Math.max(.02,u),.38)));return o;};
 const alvo={};let r=await mede();for(const k of KS){const F=FU[k],bb=Math.max(base[3][F.a][0],base[3][F.b][0]);let a=2.3*Math.pow(geral/bb,.22);if(CONTROLE.test(F.n))a*=.88;const v=r[k][1]/a;if(v>1)a*=Math.min(1.3,Math.pow(v,.45));alvo[k]=[a,a*1.35,a*1.8];}
 const ini=JSON.parse(JSON.stringify(r));for(let v=0;v<3;v++){for(const k of KS)for(const f of [0,1,2])W[k][f]=Math.max(.25,Math.min(4,W[k][f]*Math.pow(alvo[k][f]/r[k][f+1],v<1?.95:1.1)));r=await mede();}
 for(const f of fs_)f.disconnect();const o=SO?VELHO:{};for(const k of KS)o[k]=W[k].map(x=>Math.round(x*100)/100);
 fs.writeFileSync(SAI,'// PESOS — a força de cada mistura de ataque em cada forma. gerado por testes/robos/pesos.js, não editar à mão.\n(function(raiz){raiz.Nucleo.PESOS='+JSON.stringify(o)+";})(typeof globalThis!=='undefined'?globalThis:this);\n");
 for(const k of KS.sort((a,b)=>ini[a][1]-ini[b][1]))console.log(FU[k].n.padEnd(22),'sem ajuste',[1,2,3].map(n=>ini[k][n].toFixed(2)).join(' '),'| alvo',alvo[k].map(x=>x.toFixed(2)).join(' '),'| ficou',[1,2,3].map(n=>r[k][n].toFixed(2)).join(' '),'| peso',o[k].join(' '));process.exit();})();
