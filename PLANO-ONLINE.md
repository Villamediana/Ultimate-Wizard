# 0.11.0 — a conta do dano, o Infinito, o Duelo e o servidor (pedido do Miguel em 27/12/2026)

## O que ele pediu
1. Dano de tudo em **porcentagem**, somando elemento, nível, **raridade** e pontos do corpo; cada habilidade com a sua conta; a pessoa tem que VER a diferença para escolher; inimigos e chefes proporcionais pela mesma conta. Ele não confia nos números de hoje: revisar. Na história pode aplicar, sem estragar a dificuldade.
2. **Infinito**: cooperativo e sozinho, procedural, hordas; a cada seção vencida o chefe dá um bônus permanente à escolha (roguelike). Uns segundos entre hordas, com pausa. Sozinho: pode sair e volta na horda em que ficou. Grupo: acabou, acabou; quem cai da rede pode voltar enquanto a partida existe. Mais gente = mais inimigos e mais difícil.
3. **Personagem próprio** para Infinito e Duelo (o Nico é só da história, forte demais). Cria, ganha experiência, põe pontos. Corpo SEM limite, custo exponencial; magias e misturas finitas (mudam o visual) mas com dano em % que também cresce com o corpo.
4. **Duelo**: mesmo personagem, par justo, ranking global: ganhou +1, perdeu −1; sem ninguém na fila, luta com robô que fica mais difícil conforme sobe.
5. **Servidor** (relay) no molde do Mar Aberto, SÓ no repositório: vai rodar em outro servidor pessoal dele. Nunca hospedar aqui nem no túnel da Vértis.
6. No fim: rodada de correção de bugs e o **texto pronto para o outro assistente** puxar e configurar.

## Decisões
- Uma conta só: `jogo/conta.js`. Dano = Poder × % da magia × elemento × estado × defesa. Poder 100 no começo; nível e Mão firme aumentam. Nada de dano fixo: reação, faísca, queimadura e gelo quebrado também seguem o Poder.
- Inimigo tem nível: vida V(n)=0,77·e^(0,0885n), golpe D(n)=0,545·e^(0,0705n). História = níveis 2, 6, 10, 15, 18, 21 por parte. Infinito = nível pela horda.
- Raridade: Comum, Rara, Épica, Lendária; define o orçamento de dano. Medido por robô (`testes/robos/pesos.js`), não digitado.
- Rede: passo travado. O servidor só junta os comandos (3 bytes por mago por quadro) e devolve a mesma fita para todos; cada celular simula tudo. Conta exata igual entre aparelhos (nada de Math.sin/cos/pow/hypot no motor).
- Cada horda começa do zero a partir de uma ficha pequena: quem volta entra na horda seguinte.
- Sem conta, e-mail ou senha: o aparelho cria uma chave; o servidor guarda só apelido, ficha e pontos.
- Endereço do servidor em `online.json` na raiz do repositório: muda sem APK novo.
- Servidor confere duelo refazendo a luta pela fita (mesmo motor).

## Passos
- [x] A conta em % e raridade, com a tela mostrando (história reequilibrada: CHEFEV/CHEFED em progresso.js)
- [x] Motor igual nos dois lados (duelo) e em qualquer aparelho (sen, cosn, atg, q2 em nucleo.js)
- [x] Infinito: jogo/infinito.js + jogo/mago.js (personagem, bênçãos) + jogo/campo.js. Mede com testes/robos/infinito.js
- [x] Duelo e robôs: jogo/duelo.js. Mede com testes/robos/duelo.js
- [x] Telas: criar personagem, Infinito, grupo, Duelo, ranking (jogo/online.js)
- [x] Rede e servidor (jogo/rede.js, servidor/, testes em servidor/teste.js)
- [ ] Rodada de bugs, 0.11.0, texto para o outro assistente

## Como a rede vai funcionar (servidor/)
- WebSocket em `/ws`, `GET /health`. Node 22+, só `ws` e o SQLite do Node, como no Mar Aberto. Porta 4970.
- JSON para conversa; binário para a fita. Celular → servidor: [1, 3 bytes]. Servidor → todos: [2, trecho u16, quadro u32, nº quadros, nº jogadores, 3 bytes por jogador por quadro]. Trecho = uma horda ou uma rodada.
- O servidor anda a 30 quadros por segundo e manda a cada 2 quadros. Comando que não chegou a tempo vira o último movimento sem disparo.
- Infinito: no fim de cada horda cada celular manda a soma e a folha da horda seguinte; vale a da maioria (empate: a do mais antigo na sala). O servidor junta as fichas novas e manda `partida` com a folha. Se só um celular conta que venceu, o servidor refaz a horda antes de valer recorde.
- Recorde sozinho: o celular guarda a folha e a fita da horda e manda `solo`; o servidor refaz e confere.
- O personagem mora no aparelho. O servidor só confere se os pontos gastos cabem no nível, então um nível inventado passaria.
- Duelo: cada um manda o resultado com a soma. Iguais = vale. Diferentes, ou luta contra robô = o servidor refaz pela fita, em fila, num processo separado.
- `online.json` na raiz do repositório: `{"url":"wss://…/ws"}`.

# Mudança de rumo: o Cooperativo (pedido do Miguel em 27/12/2026, à noite)

1. O modo só aparece para quem **terminou a história**. No título, "Começar" vira "História" quando os dois existem.
2. **Duelo escondido por enquanto.** O código fica; volta depois com o mesmo personagem. (Pendência dele: no nível 1 a água ganha 92% dos duelos, e as rodadas acabam quase sempre na lava.)
3. O nome do modo é **Cooperativo**: sozinho (sem internet, mas conta experiência) ou com amigos.
4. Primeira vez: **cena de abertura**, parente do prólogo. Escolhe menino ou menina. Uma cidade, um ano, uma praia; a criança está com os pais e acha na beira uma pedra brilhando (ainda há pedras soltas por aí). Ondas, pássaros, som, tudo caprichado. Pega a pedra e entra. Quem fala agora é o **Nico**, não o Malaquias: voz calma, quer ajudar quem entra. Ele pergunta o nome (a pessoa escreve, pode repetir, o personagem tem ID próprio), a criação do personagem faz parte da cena e é rápida, ele dá o primeiro poder e diz que dá para sair. Aí começa.
5. Dificuldade em grupo: **média dos níveis, puxada para cima**.
6. **Trabalho junto:** jatos de dois magos têm física entre si. De frente um para o outro, se anulam; no mesmo sentido, vão mais longe e mais fortes; elementos diferentes se misturam (vapor, gelo…), como as misturas de um mago só.
7. **Poderes:** escudos misturados estão repetitivos. O de raízes não se entende: tem que enrolar e prender o inimigo, como as vinhas do Clash Royale. Cura com rochas (S + W) cura também quem está perto. Rever todos com esse olhar, inclusive o que serve para os amigos.
8. **Chefes e inimigos difíceis**, na história também: o golem gigante com bem mais vida, o Malaquias está fácil. No cooperativo tem que precisar de estratégia, não só de força.
9. Rodada de bugs **e de desempenho**. Depois disso, publicar.
10. **Chefe dura no mínimo 3 minutos** (nos dois modos). Hoje duram segundos: muito mais vida, golpe acertado para a luta longa.
11. **Quadro de feitiços editável no Cooperativo:** espaço limitado, a pessoa põe o que quer lembrar (símbolo, mistura de dois ou de três). Continua podendo fazer qualquer uma; o quadro é só lembrete.
12. **Mistura de três símbolos.** As duas primeiras fazem a mistura; a terceira muda o que ela faz. Alguns trios têm magia própria.

## Como ficou
- `jogo/praia.js` a chegada (praia, mãos, Nico, nome, manto, poder) · `jogo/maos.js` a luz presa nas mãos, usada também no prólogo do Nico · `jogo/juntos.js` magia entre amigos · `jogo/trios.js` terceiro desenho e os doze trios · `jogo/marcas.js` cipó, blindagem, gêmeos na tela.
- `CHEFE` em progresso.js: vida e golpe de cada chefe da história, acertados por `testes/robos/chefes.js <sala> 8 3.4 4 acerta 4` para passar de 3 minutos. No cooperativo, `VIDAC` e `FORCAC` em infinito.js, medidos por `testes/robos/infinito.js chefes <nível> <grupo> <lutas>`.
- Dificuldade do grupo: `nivelG` (média puxada para o maior) e `parte` em infinito.js. Quem está abaixo ganha vida e dano até a metade do caminho.
- Toda partida nova sai da horda 1. Sozinho, sair guarda a horda; cair no chão acaba a partida.
- Mexeu em regra de luta: `node testes/robos/marca.js`, senão celular e servidor não se entendem.
- O Duelo está desligado por `DUELO=0` em online.js.
- A mistura de três símbolos está guardada (`TRES:0` em trios.js), a pedido dele: "temos que trabalhar melhor".
