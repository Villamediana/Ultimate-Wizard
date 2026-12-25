// impressão digital de um duelo de 40 s: rode aqui e no navegador, tem de dar igual
const N=require('../piloto/nucleo.js');const r=[];for(const s of [7,42,99]){const d=new N.Duelo({semente:s,a:{els:[0,1,2,3]},b:{els:[0,1,2,3]},botA:true,nivel:2});for(let i=0;i<1200;i++)d.passo();r.push(d.soma());}console.log(r.join(' '));
