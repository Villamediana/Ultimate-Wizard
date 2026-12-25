// FER e FRAG podem ser testados pela linha de comando
// equilíbrio entre elementos: node testes/medir.js <elA> <elB> <sementes> <nivelA> <nivelB>
const N=require('../jogo/nucleo.js');const [a,b,k,na,nb]=process.argv.slice(2).map(Number);let v=0,t=0,n=0;const est=Object.keys(N.ESTILOS);
for(let s=1;s<=k;s++){const L=x=>x>3?[0,1,2,3]:[x];const d=new N.Duelo({semente:s*31+a*7+b,a:{els:L(a),estilo:est[s%5]},b:{els:L(b),estilo:est[(s*3+1)%5]},botA:true,nivel:nb||2.4,nivelA:na||2.4});let i=0;while(d.fim<0&&i<3600){d.passo();i++;}if(d.fim===0||(d.fim<0&&d.m[0].hp>d.m[1].hp))v++;t+=i/30;n++;}
console.log(JSON.stringify({a,b,vitoriasA:v+'/'+n,seg:+(t/n).toFixed(0)}));
