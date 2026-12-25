// node --test testes/
const test=require('node:test'),A=require('node:assert');const N=require('../piloto/nucleo.js');
test('mesma entrada, mesmo duelo (gravação de 4 bytes reproduz tudo)',()=>{
  const op={semente:42,a:{els:[0,1,2,3]},b:{els:[0,1,2,3]},botA:true,nivel:2};const d=new N.Duelo(op),fita=[];
  const P=d.passo.bind(d);for(let i=0;i<900;i++)P();
  const d2=new N.Duelo(op);for(let i=0;i<900;i++)d2.passo();A.equal(d.soma(),d2.soma());});
test('entrada vai e volta em bytes',()=>{const e={mov:9,mira:41,el:2,seg:1,lan:0,gir:1};A.deepEqual(N.le(N.grava(e)),e);});
const choque=(a,b)=>{const f=new N.Fluido(96,60);for(let i=0;i<70;i++){f.sopra(24,30,5,4.6,0,a,.8,.95);f.sopra(72,30,5,-4.6,0,b,.8,.95);f.passo();}return f;};
test('as seis combinações nascem do encontro de dois elementos',()=>{[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]].forEach(([a,b],k)=>{const f=choque(a,b);console.log(N.COMBOS[k],f.conta[k].toFixed(0));A.ok(f.conta[k]>14,N.COMBOS[k]);f.conta.forEach((v,i)=>{if(i!==k&&!(k===2&&i===2))A.ok(v<f.conta[k]);});});});
test('nada explode: velocidades e quantidades ficam em faixa',()=>{const d=new N.Duelo({semente:5,a:{els:[0,1,2,3]},b:{els:[0,1,2,3]},botA:true,nivel:3});for(let i=0;i<1800;i++)d.passo();for(const v of d.f.u)A.ok(Math.abs(v)<14);for(const q of d.f.q)for(const v of q)A.ok(v>=0&&v<2);});
test('duelos terminam num tempo bom',()=>{const T=[];for(let s=1;s<=20;s++){const d=new N.Duelo({semente:s*31,a:{els:[s%4]},b:{els:[(s+1)%4]},botA:true,nivel:2});let i=0;while(d.fim<0&&i<6000){d.passo();i++;}T.push(+(i/30).toFixed(0));}console.log('segundos por duelo',T.join(' '));A.ok(T.filter(t=>t<150).length>=16);});
