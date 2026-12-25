// mede a duração dos duelos entre dois rivais do jogo: node testes/medir.js <semente> <nivel>
const N=require('../piloto/nucleo.js');const s=+process.argv[2],n=+process.argv[3]||2;const d=new N.Duelo({semente:s*31,a:{els:s%3?[s%4]:[0,1,2,3]},b:{els:s%3?[(s+1)%4]:[0,1,2,3]},botA:true,nivel:n});let i=0,dist=0,t=Date.now();while(d.fim<0&&i<3600){d.passo();dist+=Math.hypot(d.m[0].x-d.m[1].x,d.m[0].y-d.m[1].y);i++;}
console.log(JSON.stringify({s,seg:+(i/30).toFixed(0),fim:d.fim,hp:d.m.map(m=>+m.hp.toFixed(0)),dist:+(dist/i).toFixed(0),ms:+((Date.now()-t)/i).toFixed(2)}));
