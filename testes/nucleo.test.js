// node --test testes/
const test=require('node:test'),A=require('node:assert');const N=require('../jogo/nucleo.js');
test('mesma entrada, mesmo duelo: a fita de 3 bytes por instante reproduz tudo',()=>{
  const els=[0,1,2,3],op={semente:42,a:{els},b:{els,estilo:'feroz'},botA:true,nivel:2.5};const d=new N.Duelo(op),fita=[];
  // grava o que os dois rivais decidem e repete só com a fita
  const vivo=N.Duelo.prototype.passo;const e=[];for(let i=0;i<700;i++){const a=N.pensa(d.bot[0],d,0),b=N.pensa(d.bot[1],d,1);fita.push([N.grava(a),N.grava(b)]);const g=d.bot;d.bot=[null,null];vivo.call(d,a,b);d.bot=g;}
  const r=new N.Duelo({...op,semBot:true,botA:false});r.bot=[null,null];for(const [a,b] of fita)r.passo(N.le(a),N.le(b));A.equal(d.soma(),r.soma());});
test('entrada vai e volta em bytes',()=>{const e={mov:9,dev:1,mira:41,el:2,seg:1,lan:0,gir:1,esq:1};A.deepEqual(N.le(N.grava(e)),e);});
const choque=(a,b)=>{const f=new N.Fluido(96,60);for(let i=0;i<70;i++){f.sopra(24,30,5,4.6,0,a,.8,.95);f.sopra(72,30,5,-4.6,0,b,.8,.95);f.passo();}return f;};
test('as seis combinações nascem do encontro de dois elementos',()=>{[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]].forEach(([a,b],k)=>{const f=choque(a,b);console.log(N.COMBOS[k],f.conta[k].toFixed(0));A.ok(f.conta[k]>14,N.COMBOS[k]);f.conta.forEach((v,i)=>{if(i!==k&&!(k===2&&i===2))A.ok(v<f.conta[k]);});});});
test('nada explode: velocidades e quantidades ficam em faixa',()=>{const d=new N.Duelo({semente:5,a:{els:[0,1,2,3]},b:{els:[0,1,2,3]},botA:true,nivel:3});for(let i=0;i<900;i++)d.passo();for(const v of d.f.u)A.ok(Math.abs(v)<14);for(const q of d.f.q)for(const v of q)A.ok(v>=0&&v<2);});
test('cada elemento esquiva do seu jeito',()=>{const anda=el=>{const d=new N.Duelo({semente:3,semBot:true,a:{els:[el]},b:{els:[0]}});let z=0;const x0=d.m[0].x;for(let i=0;i<14;i++){d.passo({...N.nada(),el,esq:i===0?1:0,mov:1});z=Math.max(z,d.m[0].z);}return{dx:d.m[0].x-x0,z,q:d.f.q[el].reduce((a,b)=>a+b,0)};};const r=[0,1,2,3].map(anda);r.forEach(v=>A.ok(v.dx>14));A.ok(r[2].z>5&&r[0].z===0);A.ok(r[0].q>5&&r[1].q>5);});
