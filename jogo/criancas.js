// CRIANÇAS — o que diz quem foi achado nas pedras. Cada uma vem de um ano e conta coisas de lá. A conversa anda: na primeira vez diz quem a achou e de onde veio,
// na segunda conta outra coisa da vida dela, e daí em diante fala de como é viver aqui. Só texto, sem tela.
(raiz=>{
const ANOS={
 987:[['Eu tava contando as cabras do meu avô. Faltava uma.','E você achou?','Achei uma pedra que brilhava. A cabra deve tá lá até hoje.'],['Lá em casa a gente dorme todo mundo junto, com as ovelhas.','Com as ovelhas?!','É quentinho! Aqui a cama é grande demais.']],
 1040:[['O meu pai faz barco. Ele deixou eu bater um prego!','E ficou bom?','Ficou torto. Fui procurar outro na areia e vi a pedra.'],['Eu sei assobiar igual a sete passarinhos.','Faz um!','Aqui não sai. Acho que eles não iam me achar.']],
 1108:[['Eu tava brincando de esconder no moinho.','De quem?','Do meu irmão. Acho que dessa vez eu ganhei.'],['No castelo tem um sino que só toca quando chega rei.','E tocou pra você?','Não. Mas aqui o Nico bateu numa panela.']],
 1163:[['Tavam fazendo uma igreja bem alta. Eu levava água pros pedreiros.','E ficou pronta?','O meu avô disse que nem o meu neto ia ver.'],['Eu tinha um ganso chamado Bispo.','Bispo?!','Ele andava igualzinho. Não conta pra ninguém.']],
 1240:[['Passou um homem na feira com um urso que dançava.','De verdade?','Eu fui atrás pra ver de novo. Aí tropecei na pedra.'],['Eu tava aprendendo a fazer pão com a minha tia.','Então ensina o Nico!','Já tentei. Ele diz que duro dura mais.']],
 1301:[['Chegou um livro na vila. Um só! Todo mundo foi ver.','E o que tava escrito?','Ninguém sabia ler. Mas tinha um leão desenhado.'],['Você sabe jogar pedrinha? Eu nunca perdi.','Nunca?','Perdi uma. Foi a que me trouxe pra cá.']],
 1355:[['Na minha rua tinha ficado pouca gente. Tava muito quieto.','Por quê?','Uma doença. A gente dava comida pras galinhas de todo mundo.'],['Aqui todo mundo fala alto. Eu gosto.','Lá não falavam?','Lá era baixinho, pra não acordar quem tava doente.']],
 1430:[['Passou um exército na frente de casa. Levou o dia todo!','Deu medo?','Um soldado me deu um botão. Ainda tá no meu bolso, olha.'],['Eu vou andar a cavalo com armadura e tudo. Só falta o cavalo.','E a armadura?','A armadura também. Mas o nome do cavalo eu já tenho!']],
 1499:[['Os barcos voltaram cheios de pimenta. A rua inteira espirrou!','A rua inteira?','Até o padre! Eu corri pra praia pra respirar.'],['Dizem que tem terra do outro lado do mar.','Tem sim.','Eu sabia! O meu tio apostou uma galinha que não tinha.']],
 1571:[['O meu pai foi num navio grande. Eu ia todo dia ver se ele vinha.','E ele veio?','Eu vi uma vela bem longe. Aí pisei na pedra.'],['Eu sei dar onze nós de marinheiro.','Pra que serve o último?','Pra ninguém conseguir desfazer. Nem eu.']],
 1620:[['A minha avó sabia o nome de todas as estrelas.','E você lembra?','De nove. Toda noite eu repito, pra não esquecer.'],['Eu provei uma coisa chamada batata. É uma raiz!','E era boa?','Crua, não.']],
 1666:[['Pegou fogo na padaria, e depois na rua inteira.','E você?','Corri pro rio com o gato no colo. Ele escapou. Eu vim parar aqui.'],['Eu ainda fico longe da fogueira.','Essa não machuca ninguém.','O Nico me mostrou. Ontem eu cheguei bem pertinho!']],
 1703:[['Teve um vento tão forte que levou o telhado.','O telhado inteiro?','E a cerca! Eu me segurei numa pedra. Justo naquela.'],['Eu ajudava no farol. A luz não podia apagar nunca.','E quem cuida agora?','Se lá não passou nem um minuto, ela ainda tá acesa.']],
 1744:[['Eu tocava tambor na praça. Me davam moeda pra parar.','Pra parar?!','Dava mais dinheiro do que tocar bem.'],['Na escola a gente escrevia com pena de ganso.','E a sua letra era bonita?','Eu fazia mais cócega do que letra.']],
 1788:[['Eu vi um balão subir com uma ovelha dentro!','E ela voltou?','Voltou metida. Não falava mais com as outras.'],['O pão tava caro. A gente fazia fila de madrugada.','E aqui?','Aqui é de graça! Duro, mas de graça.']],
};
const OI={eu:['Foi você que me achou, né? Eu conheci pela roupa.','Você! Eu escutei os seus passos antes de ver a luz.','Eu achei que não vinha ninguém. Aí você veio.','Ainda bem que era você. Eu tava ouvindo as sombras.'],
 outro:['Quem me achou foi ',"Tava escuro, e aí apareceu ",'Eu devo uma pra ']},PERGUNTA=['E de onde você veio?','Já passou. De onde você é?','Que bom que deu tempo. De onde você veio?'];
// depois que já se conhecem. a: o amigo que mora naquela cidade
const DIA=[
 a=>['O '+a+' me ensinou a pular corda!','E você já pula bem?','Caí quatro vezes. O '+a+' caiu cinco.'],
 ()=>['O Nico contou que também chegou aqui com medo.','O Nico?!','Ele disse que passou quando acendeu a fogueira.'],
 ()=>['O meu nome já tá riscado na pedra!','Ficou bonito?','Ficou torto. Fui eu que risquei.'],
 ()=>['Tem hora que eu acho que escuto o mar.','Eu também escuto.','Então não é coisa da minha cabeça. Que bom.'],
 ()=>['A Helga riscou o meu nome da folha!','E isso é bom?','É ótimo! Quer dizer que eu voltei.'],
 ()=>['Qual é o nome do seu cajado?','Ele não tem nome.','Então é Afonso. Pronto.'],
 ()=>['Eu ensinei uma palavra do meu tempo pro Nico.','Qual?','Não posso falar. A Helga já deu bronca na gente.'],
 ()=>['Aqui tem uma coisa que lá não tinha.','O quê?','Vizinho de quinhentos anos.'],
 ()=>['Fiz amizade com alguém que nasceu trezentos anos depois de mim.','E como é?','Acha que eu falo engraçado. Eu acho o contrário.'],
 ()=>['Será que a minha mãe já deu pela minha falta?','Lá não passou nem um minuto.','Então dá tempo de voltar antes da bronca!'],
 (a,h)=>h>19?['É verdade que você foi na horda '+h+'?','É!','Eu tô contando pra todo mundo que te conheço.']:['Como é lá embaixo nas hordas?','Escuro. Mas a gente acostuma.','Eu não quero acostumar. Quero uma lanterna.'],
 ()=>['A Firmina quis comprar a minha pedrinha da sorte.','E você vendeu?','Vendi. Depois comprei de volta. Perdi duas moedas.'],
 ()=>['O seu cajado é pesado?','Um pouco.','Eu quero um maior do que eu.'],
 ()=>['Eu fiz uma lista do que vou contar quando voltar.','Já tem muita coisa?','Trinta! Você é a coisa número quatro.'],
 ()=>['Espera. Deixa eu ver a sua sombra.','Pra quê?','Tá aí. Pode passar.'],
 ()=>['Caiu um dente meu ontem!','E você guardou?','O Osvaldo quer pôr num cajado.'],
 ()=>['Eu falei pro Nico que o pão tava gostoso.','E tava?','Não. E agora ele me dá dois.'],
 ()=>['Quando você desce, eu fico contando até você voltar.','E até quanto você já foi?','Até quatro mil. Aí eu dormi.'],
 ()=>['A Dora fez uma blusa pra mim.','Que bonita!','Tem três mangas. Ela disse que é pra quando eu crescer.']],
NOITE=[()=>['De noite eu fico perto da fogueira.','Pra não ter medo?','Pra guardar lugar pra quem chegar.'],()=>['Não consigo dormir.','Quer que eu fique aqui?','Só até eu fechar o olho. Pode ir descendo depois.']];
const nota=t=>{let h=7;for(const c of String(t))h=(h*31+c.codePointAt(0))>>>0;return h;};
// k: {n, ano, por}, eu: o nome de quem conversa, vezes: quantas conversas já tiveram, r: um sorteio de 0 a 1. devolve [quem, fala], com '' para a criança
function conversa(k,{eu='',vezes=0,cid='vila',noite=false,h:rec=0,r=0}={}){const h=nota(k.n+k.ano),v=ANOS[k.ano]||Object.values(ANOS)[h%15],troca=l=>l.map((x,i)=>[i&1?'eu':'',x]);
  if(!vezes){const meu=!k.por||k.por.split(' e ').includes(eu),oi=meu?OI.eu[h%4]:OI.outro[h%3]+k.por+'.',c=v[0];return[['',oi],['eu',PERGUNTA[(h>>>5)%3]],['','De '+k.ano+'. '+c[0]],['eu',c[1]],['',c[2]]];}
  if(vezes===1)return troca(v[1]);const l=noite&&r<.45?NOITE:DIA;/* em ordem, começando num lugar diferente para cada uma: não repete até contar tudo */return troca(l[(h+vezes)%l.length](cid==='forja'?'Gil':'Pedro',rec));}
// ---------- as que a própria pessoa resgatou: lembram dela, pedem favores, crescem ----------
const LEMBRA=[
 ['Você voltou! Eu guardei lugar na fogueira.','Eu contei pra todo mundo como você apareceu no escuro.','Eu ainda lembro do barulho que a sua magia fez.','Hoje eu sonhei com aquele dia. No sonho eu não tinha medo.','Eu sabia que era você. Ninguém mais pisa assim.','A pedra que me trouxe já não brilha. Eu guardo mesmo assim.'],
 ['Olha! Eu já alcanço a prateleira do Osvaldo.','A Dora teve que soltar a barra da minha roupa.','Eu tô aprendendo os símbolos. O círculo sai torto.','Ontem uma sombra apareceu, e eu não corri. Quase não corri.','Agora sou eu quem espera na praia quando alguém chega.','O Nico me deixou acender a fogueira. Sem ajuda!'],
 ['Foi você quem me ensinou que dá pra voltar do escuro.','Hoje fui eu que levei alguém no colo até a vila.','Eu ainda tenho a pedra. Ela virou a ponta do meu cajado.','Se você descer, me chama. Agora eu sei o caminho.','Tem criança aqui que pergunta de você. Eu conto tudo.','Um dia eu vou ser pra alguém o que você foi pra mim.']],
PEDE={mat:['Eu tô fazendo uma coisa. Você acha isto pra mim?','Você me traz isto lá de baixo? É segredo pra quê.','Falta só isto pra eu terminar o presente.'],horda:['Vence umas lá embaixo por mim? Eu fico contando daqui.','Quando você vence, a vila dorme melhor. Vai de novo?','Eu apostei com o Pedro que você consegue.'],chefe:['Tem um grandão lá embaixo que não me deixa dormir.','Eu ouvi um dos grandes ontem. Você dá um jeito nele?']},
PRONTO=['Você conseguiu! Eu sabia.','É isso mesmo! Deixa eu ver!','Já? Eu nem terminei de contar!'],PASSA={3:'Você reparou? Eu cresci!',6:'Eu consegui! A magia saiu inteira, sem tremer!'};
function minha(k,{eu=''}={}){const h=nota(k.nome+k.ano)+(k.laco|0)*7,f=Math.min(2,k.fase|0);void eu;if(k.pronto)return PRONTO[h%3];if(PASSA[k.laco]&&!k.ped)return PASSA[k.laco];if(k.ped){const l=PEDE[k.ped.t]||PEDE.horda;return l[h%l.length];}const l=LEMBRA[f];return l[h%l.length];}
const api={ANOS,DIA,NOITE,conversa,minha,LEMBRA,PEDE,PRONTO,PASSA};if(typeof module!=='undefined')module.exports=api;raiz.Criancas=api;
})(typeof globalThis!=='undefined'?globalThis:this);
