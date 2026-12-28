// na primeira vez que uma cena passa ninguém pula; da segunda em diante, sim
const test=require('node:test'),A=require('node:assert'),fs=require('fs');
const src=fs.readFileSync(__dirname+'/../jogo/app.js','utf8'),pega=n=>{const i=src.indexOf('  '+n+'(');return src.slice(i+2,src.indexOf('\n',i));};
const app=(guarda={},partidas=[])=>{const f=['viuCenas_','viuCena_','assiste','volta','des_historia'].map(pega).join(',');return new Function('localStorage','Historia','T',`return{${f}}`)(guarda,function(P,U,a,q){this.qual=q;this.n=0;this.toques=0;this.pula=()=>{this.n++;this.fim();};this.toque=()=>{this.toques++;};this.desenha=()=>{};},{});};
const nova=(g,partidas=[])=>{const bot=[],a=app(g);return Object.assign(a,{le_:n=>partidas[n]||null,vai(t){this.tela=t;},U:{novo(){bot.length=0;},botao(id){bot.push(id);}},P:{},W:120,H:260,topo:8,bot});};
test('primeira vez: sem botão, e o gesto de voltar só passa a fala',()=>{const g={},a=nova(g);a.assiste('abertura');a.des_historia();A.deepEqual(a.bot,[]);a.volta();A.equal(a.H_.n,0);A.equal(a.H_.toques,1);
  // fechou no meio: continua sem poder pular
  const b=nova(g);b.assiste('abertura');b.des_historia();A.deepEqual(b.bot,[]);b.H_.fim();b.assiste('abertura');b.des_historia();A.deepEqual(b.bot,['pula']);b.volta();A.equal(b.H_.n,1);b.assiste('rua');b.des_historia();A.deepEqual(b.bot,[],'cada cena tem a sua primeira vez');});
test('quem já jogava antes conta como quem já viu a abertura, e as duas descidas são cenas diferentes',()=>{const a=nova({},[{hist:1,f:{}}]);a.assiste('abertura');a.des_historia();A.deepEqual(a.bot,['pula']);const d=nova({});d.foto={pri:0};d.assiste('subida');d.H_.fim();d.foto={pri:1};d.assiste('subida');d.des_historia();A.deepEqual(d.bot,[]);});
