'use strict';
/* A conferência: refaz as lutas em processos separados, um por núcleo da máquina, para não atrasar as salas nem a praça.
   Três filas: 0 decide uma luta que está parada esperando, 1 paga uma horda, 2 só conta experiência. */
const {fork}=require('child_process'),path=require('path'),os=require('os');
module.exports=({log,agora,n=+process.env.CONFERE||Math.max(1,Math.min(16,os.cpus().length-1))})=>{
const filas=[[],[],[]],gente=new Set();let nc=0,fechou=0;
const espera=()=>filas[0].length+filas[1].length+filas[2].length;
function nasce(){const f=fork(path.join(__dirname,'confere.js')),g={f,job:null};gente.add(g);/* a praça e as salas passam na frente no processador */try{os.setPriority(f.pid,10);}catch{}f.on('error',()=>{});f.on('message',r=>fim(g,r));f.on('exit',()=>{gente.delete(g);if(g.job)fim(g,{n:g.job.d.n,ok:false,motivo:'conferência caiu'});});return g;}
function fim(g,r){const p=g.job;if(!p||r.n!==p.d.n)return;g.job=null;try{p.ok(r);}catch(e){log('conferência com erro',e&&e.stack||e);}anda();}
function anda(){if(fechou)return;for(;;){const f=filas.find(l=>l.length);if(!f)return;let g=[...gente].find(g=>!g.job&&g.f.connected);if(!g){if(gente.size>=n)return;g=nasce();}const p=g.job=f.shift();p.t=agora();g.f.send(p.d,e=>{if(e&&g.job===p)g.f.kill('SIGKILL');});}}
setInterval(()=>{for(const g of gente)if(g.job&&agora()-g.job.t>(g.job.d.longa?400e3:60e3))g.f.kill('SIGKILL');},5000).unref();
return{n,espera,confere(d,ok,pri=1){d.n=++nc;filas[pri].push({d,ok});anda();},
  // 0 folgada, 1 cheia: com ela cheia, parte das hordas comuns passa sem refazer
  carga:()=>espera()/(n*8),fecha(){fechou=1;for(const g of gente)g.f.kill();}};
};
