// TEXTOS — o que está escrito, guardado e esquecido no Avesso.
(function(){
'use strict';
// ---------- cacos de memória: dois irmãos ----------
const MEMORIAS=[
 [['men2','Tô com frio.'],['men1','Pega o meu casaco.'],['men2','E você?'],['men1','Olha o que eu sei fazer. Se eu risco assim, sai fogo.'],['men2','…Uau.']],
 [['men2','Por que levaram a mamãe?'],['men1','Porque ela acendeu a vela sem encostar.'],['men2','Mas você também faz isso.'],['men1','Então não conta pra ninguém, Elias. Jura?']],
 [['men1','Quando eu crescer, ninguém mais vai fazer isso com a gente.'],['men2','Ninguém?'],['men1','Ninguém. Prometo.']],
 [['men2','A gente só tem isso pra comer?'],['men1','Só. Toma, pode ficar.'],['men2','E você?'],['men1','Eu já comi.']],
 [['elias','Você não dorme mais.'],['mal','Quando eu fecho o olho, eu vejo a praça.'],['elias','Já faz vinte anos.'],['mal','Pra mim não faz.']],
 [['mal','Tem uma vila que não quis me obedecer.'],['elias','E daí? Deixa eles.'],['mal','Não posso.']],
 [['elias','Eu te prendi aqui. Desculpa.'],['mal','Você vai ficar aí na porta pra sempre?'],['elias','Vou.']],
 [['mal','Oi. Meu nome é Corvo.'],['mal','Não. Oi! Pode me chamar de Corvo.'],['mal','…Assim tá bom.']],
 [['elias','Ele aprendeu a falar com as pessoas lá de dentro.'],['elias','Fica amigo delas. Espera elas ficarem fortes.'],['elias','Eu não sei mais o que fazer.']]];
// ---------- bilhetes ----------
const BILHETES=[
 ['“Fiquei contando os dias na parede. Os riscos somem sozinhos.” Hugo.','“Aqui ninguém morre. A gente só esquece.”','“A voz já sabia o meu nome. Eu não tinha falado.”','“Dei a minha comida pra uma sombra. Ela chorou.”','“Tem duas sombras de mãos dadas no corredor. Não machuca elas. Elas não fazem nada.”','“O de capuz vermelho é gente boa. Mas ele some sempre que a voz aparece.”'],
 ['“Não adianta beber a água. Aqui ninguém tem sede.”','“Me vi na água. Continuo com vinte anos. Cheguei aqui com vinte anos. Faz quanto tempo?”','“A Ysolda costurou o meu ombro. Quem encontrar com ela, agradece por mim.” Raul.','“Não joga fogo em brasa. Só piora. Aprendi do pior jeito.”','“Chegou uma moça que disse que nasceu em 1770. Eu ri. Ela não.”','“O de capuz sentou na fogueira comigo. Eu tinha sombra. Ele não.”'],
 ['“Pedi uma perna nova pra ele. Ficou boa. Só que agora ela anda sozinha.”','“Encomenda de hoje: quarenta soldados.”','“O pedreiro tem razão. Não desçam.”','“Trabalho aqui faz oitenta anos e nunca vi esse fogo apagar.”','“Se a parede tiver rachada, quebra. Sempre tem coisa atrás.”','“Achei a porta. Vi a minha filha do outro lado. Não tive coragem.”'],
 ['“Hoje a vila faz cinco anos. Ou cinquenta. Ninguém anotou.”','“Fiz a casa igual à da minha mãe. Só não lembro o nome dela.”','“Se eu esquecer, meu nome é Hugo. Eu faço sapatos.”','“Se eu esquecer, meu nome é Hugo.”','“Se eu esquecer”'],
 ['“Livro 212. O Elias veio pedir de novo pra eu parar. Falei que não.”','“Livro 340. A vila não quis ajoelhar. Não tem mais vila.”','“Livro 341. Sonhei com a mamãe. Ela não me reconheceu.”','“Livro 355. O Elias me trancou aqui. Ele acha que eu não saio.”','“Livro 356. Dá pra sair. Só preciso de outro corpo.”','“Livro 402. Chegou um menino novo. Esse é forte. Esse serve.”'],
 ['“Aqui em cima nunca fica de noite. Que saudade de dormir.”','“Faz cem anos que eu não uso a espada.” E.','“Trezentos anos sentado aqui. Minhas costas doem.” E.','“Se chegar alguém que ainda sabe o próprio nome, deixa passar.” E.']];
// ---------- olhar ----------
const OLHAR={
 k:{0:['É um livro só com a mesma frase: “amanhã eu saio”.','Um caderno de contas. Alguém contou quantas vezes a porta rangeu.','Um caderno de criança. O desenho é de uma casa com fumaça na chaminé.'],1:['Receitas da Ysolda. “Para febre: água fria e pano limpo.”','Um mapa da cisterna. Alguém riscou por cima: “mudou de novo”.','O livro molhou. Só dá pra ler “ela prometeu voltar”.'],2:['Desenhos de armadura. No lugar do coração tá escrito “vazio”.','“Como fazer um soldado.” Primeiro passo: tirar o nome dele.','Uma lista de encomendas. Tá tudo riscado.'],3:['Um álbum. Parece gente presa no papel. Que esquisito.','Um livro de histórias pra dormir.'],4:['Tem uma lista de todo mundo que passou por aqui. Nome, ano e do que tinha medo.','“Berta, padeira.” O que o nome dela tá fazendo aqui?','“Corvo, 990. Medroso. Durou dois dias.” O resto tá borrado.','Só tem a primeira página: “Eu e o Elias no telhado”.','Tem um livro com o meu nome. A tinta ainda tá molhada.'],5:['Só um livro. Dentro tem uma flor seca.'],x:['Livros velhos.']},
 t:{0:['Uma mesa pra dois. Só tem uma cadeira.','Farelo. Alguém comeu aqui agora há pouco.','Uma vela pela metade e uma carta que ninguém mandou.'],1:['Potes de ervas, linha e agulha. Tudo limpo e no lugar.','Uma caneca de água. Tá quente.'],2:['Pregos, martelo e uma bota pequena, de criança.','Um prato de comida. Tá aqui faz tempo.'],3:['Farinha espalhada. Alguém desenhou um coração.','Um bule, duas xícaras e um baralho faltando o rei.'],4:['Tinteiro cheio, pena no lugar. Ele saiu faz pouco tempo.','É a planta da cela onde eu acordei.','Um casaco de criança, dobrado.'],5:['Uma mesa. No meio do céu.'],x:['Uma mesa.']},
 l:{4:['O nome tá apagado.','Não tem nome, só uma data. Ainda nem chegou.','Deixaram flores. Tão frescas.','“Mãe de dois meninos.” Só isso.','Tem alguém cantando lá embaixo.'],x:['Uma pedra fria com um nome apagado.']},
 u:{0:['Palha e um cobertor furado. Tem um boneco de pano debaixo.','Alguém riscou a parede. Três mil, quatrocentos e onze risquinhos.'],1:['Uma cama de enfermaria. O lençol tá limpo.'],2:['Uma cama de ferro. Quem dormia aqui era muito alto.'],4:['A cama tá arrumada. Tem um bilhete: “boa noite, Elias”.'],x:['Que vontade de deitar.']},
 Q:{0:['Uma estátua de mulher. Os dedos tão gastos.'],2:['Uma armadura de pedra. Penduraram flor nela.'],4:['A mesma mulher. Aqui ela tá sorrindo.','A mulher de pedra segura uma vela apagada.'],x:['Uma mulher de pedra com duas crianças escondidas atrás da saia.']},
 M:{4:['O reflexo tá atrasado.','No espelho estou mais novo.','No espelho tem alguém atrás de mim. Aqui não tem.','No espelho eu tô com farinha no nariz.'],x:['Que cara de cansado.']},
 G:{4:['A areia cai para cima.','Virei a ampulheta. A areia continuou subindo.','A areia parou bem na metade.'],x:['Uma ampulheta parada.']},
 i:{2:['Ainda tá quente. Acabaram de sair daqui.','Marcas de martelo. Entre elas, uma pegada pequena.'],x:['Uma bigorna.']},
 H:{2:['Esse fogo faz barulho de gente conversando.','Por um segundo, cheirou a pão.'],x:['Um forno enorme.']},
 x:{0:['Tem uma voz aí dentro. Tá contando até dez.'],4:['Dá pra ver uma janela com chuva. Do outro lado não tem nada.'],x:['Um cristal roxo. Tá morno.']},
 w:{x:['Joguei uma pedra no poço. Não ouvi cair.']},
 D:{x:['Uma lápide pequena, com um par de sapatos do lado.']},
 T:{x:['O trono é pequeno. Parece de criança.']}};
// ---------- portas que ainda não abrem ----------
const porta=a=>['Não abre. Acho que eu ainda tô fraco.','Nada. Melhor dar uma volta antes.','Empurrei, e ela empurrou de volta.','Ainda não.','Tá escrito “volte mais forte”. Engraçadinho.','Quase!'][a]||'Ainda não.';
// ---------- para onde ir ----------
const META=s=>{const f=s.f;if(s.mestre)return'Voltar pra casa';
  if(!f.g1)return f.corvo?(s.nivel<3?'Ficar mais forte nos porões, a leste da fogueira':'Passar pelo guardião das celas'):'Achar uma saída';
  if(!f.g2)return f.ysolda?(!f.bianca?'Encontrar a moça da ruína, a oeste':s.nivel<7?'Ficar mais forte nos alagados':'Passar pelo guardião das águas'):'Atravessar a cisterna';
  if(!f.c_f3_ceu)return'Ver o que tem depois do portão';if(!f.g3)return f.tome?(s.nivel<11?'Ficar mais forte na escória da forja':'Passar pelo guardião da forja'):'Atravessar o bosque e a forja';if(!f.ficou)return'A porta de casa';
  if(!f.lia)return'Ver o que está assustando as pessoas nos campos';if(!f.baile)return'Voltar para a vila';if(!f.lago)return'Ir com Lia até o lago, a leste';if(!f.hugo)return'Voltar para casa';if(!f.bento)return'Achar a biblioteca, para lá das cinzas';
  if(!f.corvo2)return s.nivel<16?'Ficar mais forte nas catacumbas':'Encontrar Corvo';if(!f.eco)return'Atravessar os espelhos';if(!f.elias)return'Subir até a porta do irmão';return'Terminar isso';};
window.Textos={MEMORIAS,BILHETES,OLHAR,porta,META};
})();
