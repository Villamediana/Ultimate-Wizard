// a lista de magias aparece e responde ao toque, venha de onde vier
const test=require('node:test'),assert=require('node:assert'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const J=path.join(__dirname,'..','jogo'),N=require('../jogo/nucleo.js'),G=require('../jogo/progresso.js');
function tela(){class App{}const w={Nucleo:N,Progresso:G,Magias:require('../jogo/magias.js'),Tema:{T:{},COR8:[]},Arvore:{FORMA:[],muda:()=>[]},Simbolos:{S:[]},Fichas:{s:{},f:{}},App,Cena:class{passo(){this.t=1;}poe(){}}};vm.runInNewContext(fs.readFileSync(path.join(J,'arvore.js'),'utf8'),{window:w,Math,Object,console});
 const a=new App();a.s={...G.novo(),els:[0,1],sim:{0:1,4:1,8:1,12:1,1:1},mag:{0:2}};a.H=267;a.W=120;a.topo=11;a.sabeA=i=>!!a.s.sim[i];return a;}
test('abrir as magias depois de rolar outra tela começa do alto',()=>{const a=tela();a.ini_arvore();a.passa_arvore();a.rolaA=114;a.ini_arvore();a.passa_arvore();assert.ok(a.rolaA<=a.rolaAM);assert.ok(a.rolaA<25);});
test('a lista nunca some, mesmo com a rolagem fora do lugar',()=>{const a=tela();a.ini_arvore();a.passa_arvore();a.rolaA=500;a.passa_arvore();assert.equal(a.rolaA,a.rolaAM);});
