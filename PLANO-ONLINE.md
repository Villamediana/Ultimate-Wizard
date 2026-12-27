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
- [ ] A conta em % e raridade, com a tela mostrando
- [ ] Motor igual nos dois lados (duelo) e em qualquer aparelho
- [ ] Infinito (regras puras, testável sem tela)
- [ ] Duelo e robôs
- [ ] Telas: criar personagem, Infinito, grupo, Duelo, ranking
- [ ] Rede e servidor
- [ ] Rodada de bugs, 0.11.0, texto para o outro assistente
