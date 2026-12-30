// FALAS — o que os moradores da cidade comentam sobre a pessoa: onde ela caiu, até onde já foi, o cajado, o dinheiro, quem ela ajudou.
// As conversas de sempre estão em cidades.js. Só texto, sem tela.
// c: {caiu: horda da última queda, só enquanto este morador não comentou, aj: caiu ajudando, h: recorde, viva, nivel, mais, ouro, poc, rou, gente, nome, noite, cid}
(raiz=>{
const mil=n=>n>=1000?Math.floor(n/1000)+' mil':''+n;
// [quando, conversa]. sem quando, serve sempre
const DIZ={
 nico:[
  [c=>c.aj,()=>[['nico','Eu vi que você desceu pra ajudar.'],['eu','A gente caiu junto.'],['nico','Cair junto dói menos. É a regra mais velha daqui.']]],
  [c=>c.caiu>24,c=>[['nico','Caiu na '+c.caiu+'? Eu cairia na '+(c.caiu-20)+'. E chorando!']]],
  [c=>c.caiu>5,c=>[['nico','Voltou com a roupa toda queimada!'],['eu','Foi na horda '+c.caiu+'.'],['nico','Então tá explicado. Quer pão?']]],
  [c=>c.caiu&&c.caiu<4,c=>[['nico','Ué, já voltou?'],['eu','Escorreguei.'],['nico','Na horda '+c.caiu+'? Eu também já escorreguei muito ali.']]],
  [c=>c.caiu&&c.caiu%10===0,()=>[['nico','Foi o chefe, né?'],['eu','Foi.'],['nico','Eu também tenho medo dele. Só que eu finjo melhor.']]],
  [c=>c.caiu%10===9,c=>[['nico','Caiu na '+c.caiu+'? Uma antes do chefe?!'],['eu','Não fala nada.'],['nico','Não falei. Mas pensei bem alto.']]],
  [c=>c.h>59,()=>[['nico','Nesse passo você vai achar o fundo.'],['eu','E tem fundo?'],['nico','Ninguém voltou pra contar. Capricha na história!']]],
  [c=>c.h>39,c=>[['nico','Horda '+c.h+'. Eu tive que sentar.'],['eu','Você já tava sentado.'],['nico','Então eu sentei mais.']]],
  [c=>c.h>29,c=>[['nico','Contei pra Lia que você chegou na '+c.h+'.'],['eu','E ela?'],['nico','Disse que era mentira. Depois pediu pra você assinar o caderno dela.']]],
  [c=>c.viva>14,c=>[['nico','Você tá na '+c.viva+' sem cair?'],['eu','Tô!'],['nico','Então nem chega perto de mim. Vai que eu dou azar.']]],
  [c=>c.mais>6,c=>[['nico','Esse cajado tá no +'+c.mais+'?'],['eu','Tá!'],['nico','O meu eu uso pra mexer a sopa.']]],
  [c=>c.nivel>49,c=>[['nico','Nível '+c.nivel+'! Você já me passou faz tempo.'],['eu','Quer que eu te ensine?'],['nico','Quero. Mas sem rir.']]],
  [c=>c.ouro>4999,c=>[['nico','Você tá com '+mil(c.ouro)+' moedas no bolso?'],['eu','Como você sabe?'],['nico','Você anda fazendo barulho.']]],
  [c=>c.ouro<20,()=>[['nico','Ficou sem moeda?'],['eu','Comprei uma coisa.'],['nico','Acontece. O pão aqui continua de graça.']]],
  [c=>c.gente>2,()=>[['nico','Olha quanta gente hoje!'],['eu','É bom, né?'],['nico','É. Teve um tempo que eu conversava com a fogueira. Ela discordava.']]],
  [c=>c.rou,()=>[['nico','Roupa nova?'],['eu','Gostou?'],['nico','Gostei! A minha tá comigo faz doze anos. Já anda sozinha.']]],
  [0,()=>[['nico','Eu já fiz trezentos e doze pães.'],['eu','E quantos ficaram bons?'],['nico','Olha só a hora! Preciso ver o fogo.']]],
  [0,()=>[['nico','Se você se perder lá embaixo, grita o meu nome.'],['eu','E você me escuta?'],['nico','Não. Mas gritar ajuda.']]],
  [0,()=>[['nico','A Lia desenhou você!'],['eu','Ficou parecido?'],['nico','Tem seis dedos. Ela disse que é pra lançar mais rápido.']]],
  [0,()=>[['nico','Sabe qual é o segredo das sombras?'],['eu','Qual?'],['nico','Elas também têm medo da gente. Só disfarçam melhor.']]]],
 anselmo:[
  [c=>c.caiu,c=>[['anselmo','Eu ouvi você cair daqui.'],['eu','Da horda '+c.caiu+'?!'],['anselmo','Assustou o peixe. Tava quase!']]],
  [c=>c.h>29,c=>[['anselmo','Lá na horda '+c.h+' tem água?'],['eu','Tem um pouco.'],['anselmo','E peixe?! Por que ninguém me conta essas coisas?']]],
  [0,()=>[['anselmo','Hoje eu troquei a isca.'],['eu','Pelo quê?'],['anselmo','Pelo pão do Nico. O anzol entortou.']]],
  [0,()=>[['anselmo','Um peixe olhou pra mim hoje.'],['eu','E aí?'],['anselmo','Fiquei com vergonha e olhei pro outro lado.']]]],
 ines:[
  [c=>c.caiu,c=>[['ines','Você foi até a horda '+c.caiu+'? Viu alguma pegada?'],['eu','Vi um monte.'],['ines','Se for bem certinha, com o salto reto, é dele.']]],
  [0,()=>[['ines','Fiz um sapato pra ele não chegar descalço.'],['eu','E se não servir?'],['ines','Serve. Eu sei o pé dele de cor.']]]],
 pedro:[
  [c=>c.caiu,c=>[['pedro','Você caiu na horda '+c.caiu+'? Eu caí daquele muro!'],['eu','Doeu?'],['pedro','Muito! Acho que deu empate.']]],
  [c=>c.h>19,c=>[['pedro','É verdade que você foi na horda '+c.h+'?'],['eu','É!'],['pedro','Eu falei pro Gil que foi na mil. Agora você tem que ir.']]],
  [c=>c.gente>2,()=>[['pedro','Eu contei as pessoas da praça!'],['eu','E deu quantas?'],['pedro','Elas ficam andando. Assim não vale.']]],
  [0,()=>[['pedro','Se eu ficar bem parado, eu viro estátua?'],['eu','Fica dez segundos pra ver.'],['pedro','…'],['pedro','Dez é muito.']]]],
 gil:[
  [c=>c.caiu,c=>[['gil','Eu marco os seus tombos num papel.'],['eu','Você tá marcando?!'],['gil','Só os bonitos. O da horda '+c.caiu+' foi bonito.']]],
  [c=>c.mais>5,()=>[['gil','Posso encostar no seu cajado?'],['eu','Só um pouquinho.'],['gil','Tá quente! Tá frio! Tá quente!']]],
  [0,()=>[['gil','Eu e o Pedro fizemos uma horda de mentira.'],['eu','E quem ganhou?'],['gil','A galinha.']]]],
};
// quem tem loja fala uma frase só, por cima do balcão
const BALCAO={
 bras:[[c=>c.caiu,c=>'Caiu na '+c.caiu+'? A culpa não foi do cajado.'],[c=>c.mais>8,c=>'Esse +'+c.mais+' eu conto pra todo mundo que fui eu.'],[c=>c.h>29,c=>'Horda '+c.h+'. Hum. Passa aqui mais vezes.'],[c=>c.ouro<40,()=>'Sem moeda eu só bato papo. E eu não gosto de papo.'],[0,()=>'O Nico pediu pra eu consertar o pão dele. Com o martelo.'],[0,()=>'Não elogia a brasa. Ela fica metida.']],
 osvaldo:[[c=>c.caiu,c=>'Fui na horda '+c.caiu+' e não achei nada seu. Que bom!'],[c=>c.h>29,c=>'Se cair na '+(c.h+1)+', deixa o cajado num lugar fácil de achar!'],[0,()=>'Esse aqui era de um rei. Ou de um pastor. A etiqueta molhou.'],[0,()=>'Tem um que só funciona de terça. Difícil é saber quando é terça.']],
 rute:[[c=>c.caiu,c=>'O branco avisou que você ia cair na '+c.caiu+'. Eu não quis te contar.'],[c=>c.h>29,()=>'Eles ficam quietinhos quando você chega. É respeito.'],[0,()=>'O amarelo me acordou às três. Queria conversar.'],[0,()=>'Um cristal me chamou de tia. Vendi no mesmo dia.']],
 zuri:[[c=>c.caiu,c=>'Caiu na '+c.caiu+'? Bebe isso. E não pergunta o que é.'],[c=>!c.poc,()=>'Você tá sem nenhuma poção?! Senta aqui agora.'],[0,()=>'Essa nova não tem gosto de meia. Tem gosto de bota.'],[0,()=>'Provei a poção do Nico. Era sopa.']],
 firmina:[[c=>c.caiu,c=>'Caiu na '+c.caiu+' e trouxe alguma coisa? Pelo menos isso, né?'],[c=>c.ouro>2999,()=>'Esse seu bolso tá pesado. Quer que eu alivie?'],[0,()=>'Ontem me venderam uma pedra. Era um pão do Nico.']],
 amalia:[[c=>c.caiu,c=>'Olha esse rasgo! Foi na '+c.caiu+', né? Dá aqui.'],[0,()=>'A nuvem voltou! Choveu dentro de casa.'],[0,()=>'Pedi pro Brás segurar a linha. Ele amassou a linha.']],
 dora:[[c=>c.caiu,c=>'De novo essa barra queimada? Horda '+c.caiu+', aposto.'],[c=>c.rou,()=>'Ficou melhor em você do que no boneco. E ele treina!'],[0,()=>'Achei o gato! Ele tava usando o novelo de chapéu.']],
};
// escolhe uma conversa que caiba agora e que não foi dita há pouco. o tombo recente vem na frente. devolve {k, l} ou nada
function escolhe(l,id,c,ditas,r){const cabe=(l||[]).map((q,i)=>({k:id+i,q})).filter(({k,q})=>(!q[0]||q[0](c))&&!ditas.includes(k));if(!cabe.length)return null;const tombo=(c.caiu||c.aj)?cabe.filter(({q})=>q[0]&&!q[0]({...c,caiu:0,aj:0})):[],de=tombo.length?tombo:cabe;return de[Math.min(de.length-1,Math.floor(r*de.length))];}
const diz=(id,c,ditas=[],r=0)=>{const e=escolhe(DIZ[id],id,c,ditas,r);return e?{k:e.k,l:e.q[1](c)}:null;},balcao=(id,c,ditas=[],r=0)=>{const e=escolhe(BALCAO[id],'b'+id,c,ditas,r);return e?{k:e.k,x:e.q[1](c)}:null;};
const api={DIZ,BALCAO,diz,balcao};if(typeof module!=='undefined')module.exports=api;raiz.Falas=api;
})(typeof globalThis!=='undefined'?globalThis:this);
