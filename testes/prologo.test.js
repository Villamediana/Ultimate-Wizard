const test=require('node:test'),A=require('node:assert'),fs=require('fs'),vm=require('vm'),N=require('../jogo/nucleo.js');
test('no prólogo o Nico não atravessa a fila dos guardas, e ainda chega ao beco antes do corte',()=>{const w={Nucleo:N},nada=()=>{},P=new Proxy({H:240,W:120,part:[],L:[],cam:[0,0],px:[]},{get:(o,k)=>k in o?o[k]:nada});class Efeitos{limpa(){}passo(){}}class Conversa{constructor(f,fim){this.fim=fim;this.n=0;}passo(){if(++this.n>20)this.fim();}}
  const c={window:w,Efeitos,Conversa,Arte:{ruido:()=>.5,lado:()=>[0,false],a:{s:{}}},Math,Object,performance,console};c.globalThis=c;for(const f of ['descida','historia'])vm.runInNewContext(fs.readFileSync(__dirname+'/../jogo/'+f+'.js','utf8'),c);const h=new w.Historia(P,{},{s:{els:[]},som:null,vibra:nada},'abertura');h.vai(1);let perto=1e9,y=0,quadros=0;
  while(h.i===1&&quadros++<2000){const s=h.s;for(const [dx,dy] of [[-30,179],[0,180],[24,181],[44,176]])if(s.gx<250)perto=Math.min(perto,Math.hypot((s.gx+dx-s.x),(dy-s.y)*1.6));y=s.y;h.passo();}
  A.ok(perto>22,'chegou a '+perto.toFixed(1)+' de alguém da fila');A.ok(y<96,'parou em '+y);
  // depois dos guardas ele cai pelo mesmo poço da Câmara do Tempo, e só então vem a cela
  const u=h.cenas[h.cenas.length-1];A.equal(u.d,7);A.ok(u.falas.length===1&&u.anda&&u.des);});
