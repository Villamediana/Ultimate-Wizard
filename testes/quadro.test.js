// magia ensinada antes da hora entra na pedra quando o elemento chega, mesmo com o quadro já arrumado pela pessoa
const test=require('node:test'),A=require('node:assert'),vm=require('node:vm'),fs=require('node:fs'),J=__dirname+'/../jogo/';
const N=require('../jogo/nucleo.js'),G=require('../jogo/progresso.js');
const monta=(els,sim,qd)=>{class App{salva(){}vibra(){}}const cor=[[1,1,1],[1,1,1],[1,1,1],[1,1,1],[1,1,1]];const w={Nucleo:N,Progresso:G,Roteiro:{SALAS:{},GENTE:{}},Sala:{E:1.625},Tema:{T:{},COR:cor,COR8:cor},Textos:{},App};
 for(const f of ['quadro','jornada'])vm.runInNewContext(fs.readFileSync(J+f+'.js','utf8'),{window:w,Math,Object,Array,console});
 const app=new App();app.s={...G.novo(),els,sim:Object.fromEntries(sim.map(i=>[i,1])),mag:{},qd};const j=Object.create(w.Jornada.prototype);const m={x:0,y:0,T:[{},{},{},{}]};Object.assign(j,{app,and:2,eu:m,V:{fx:{anel(){}}}});return{app,j,s:app.s};};
const tem=(s,i)=>Object.values(s.qd).filter(r=>r.length===1&&r[0]===i).length;
test('o raio da Bianca e a casca do Tomé entram no quadro arrumado quando o elemento chega',()=>{for(const [i,el] of [[10,2],[11,3]]){const {j,s}=monta([0],[0,12],{0:[0],7:[12]});j.ensina(i)();A.equal(tem(s,i),0,'antes do elemento não aparece');j.recebe(el);A.equal(tem(s,i),1);A.equal(tem(s,el),1);A.ok(tem(s,0)&&tem(s,12)&&s.qd[0][0]===0&&s.qd[7][0]===12,'o que ela arrumou fica no lugar');}});
test('sem quadro arrumado a pedra se enche sozinha, e o que foi tirado de propósito não volta',()=>{const a=monta([0],[0,12]);a.j.ensina(10)();a.j.recebe(2);A.equal(a.s.qd,null);A.ok(Object.values(a.app.pedraQ()).some(r=>r[0]===10));
 const b=monta([0],[0,4,12],{0:[0]});b.j.recebe(1);A.equal(tem(b.s,1),1);A.equal(tem(b.s,4)+tem(b.s,12),0);});
