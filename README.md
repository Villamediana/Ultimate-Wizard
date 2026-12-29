<p align="center">
  <img src="vitrine/capa.webp" width="100%" alt="Ultimate Wizard: um menino solta um dragão de fogo contra sombras numa floresta azul">
</p>

<h3 align="center">Jogo de aventura em pixel art para Android, onde as magias são desenhadas na tela.</h3>

<p align="center">
  <a href="https://github.com/Villamediana/Ultimate-Wizard/releases/latest/download/UltimateWizard.apk"><img src="vitrine/baixar.png" width="330" alt="Baixar para Android"></a>
  <br>
  <sub>Grátis, sem anúncio, e a história funciona sem internet. Android 8 ou mais novo.</sub>
</p>

<br>

## Como se joga

Um dedo anda e o outro desenha. Cada símbolo é uma magia: Λ é fogo, uma onda é água, um círculo é vento e um V é pedra.

- Desenhe o símbolo para preparar a magia.
- Deslize o dedo para lançar.
- Deslize e segure para soltar um jato.
- Desenhe dois símbolos seguidos para fazer uma mistura.

O cenário também conta: o trigo pega fogo, a água apaga o fogo e dá para congelar o lago e andar por cima.

<p align="center">
  <img src="vitrine/dedo.webp" width="320" alt="O dedo risca o símbolo da chama e o trigal pega fogo">
</p>

## Magias

São 16, quatro de cada elemento. Cada uma tem cinco níveis e muda de forma quando você evolui.

<img src="vitrine/formas.webp" width="100%" alt="Faísca, serpentes e dragão azul; pingo, onda cortante e mar aberto; corte, tornado e tempestade; pedra, fenda e touro de lava">

## Misturas

Cada par de símbolos dá uma magia diferente. São 120, e você vai descobrindo enquanto joga. Cada uma tem três formas, que você libera com os pontos que ganha.

<img src="vitrine/misturas.webp" width="100%" alt="Fênix, Era do gelo, Fim do mundo, Tormenta, Inferno e Aurora">

## Fogueiras

Servem para descansar e salvar. Dentro da chama fica a Câmara do Tempo, onde tudo lá fora para: você enfrenta algumas hordas e sai mais forte. Vencidas todas, aquela fogueira se fecha e fica azul.

## Chefes

Alguns têm duas fases, e o elemento faz diferença: o mesmo do chefe dá vida para ele, o contrário machuca mais.

<img src="vitrine/chefe.webp" width="100%" alt="Luta contra o Colosso da Forja">

## História

Nico tem doze anos e mora com a Dona Berta, a padeira da vila. Fugindo dos guardas, ele pega uma pedra que brilha e vai parar em outro lugar, onde o tempo não passa e as pessoas esquecem quem são. Ele precisa aprender magia para achar o caminho de casa.

No caminho tem gente para conhecer, bibliotecas escondidas e algumas escolhas que mudam o final.

<img src="vitrine/lugares.webp" width="100%" alt="Campos de outono, bosque azul, lago gelado, cisterna, biblioteca e ilhas no céu">

## Cooperativo

Abre para quem termina a história. É outra criança, em outro lugar e outro ano, que acha uma pedra dessas na praia.

- Você joga sozinho ou com até três amigos, contra hordas que não acabam.
- A cada dez hordas vem um chefe. Quem vence escolhe um poder, que vale até o fim da partida.
- Em grupo, uma horda ou outra esconde um impostor com a cara de um dos seus amigos. Repare nas sombras.
- O personagem é seu e sobe de nível. A dificuldade acompanha a média do grupo.
- Os inimigos largam objetos. Na cidade eles viram cajado mais forte, roupa com feitiço, ou dinheiro no balcão da Firmina.
- São 48 cajados até o nível 160, com até quatro cristais cada um. Todo reforço tem o seu risco.
- As magias dos amigos se encontram: dois jatos no mesmo rumo vão mais longe, fogo com água vira vapor, e a cura chega em quem está perto.

Para jogar com amigos precisa de internet.

<br>

<p align="center">
  <a href="https://github.com/Villamediana/Ultimate-Wizard/releases/latest/download/UltimateWizard.apk"><img src="vitrine/baixar.png" width="330" alt="Baixar para Android"></a>
  <br>
  <sub>O jogo não está na Play Store, então o Android pede permissão para instalar.<br>As próximas versões são baixadas pelo próprio jogo.</sub>
</p>

<br>

<details>
<summary>Para quem quer mexer no código</summary>

<br>

O jogo é JavaScript puro, sem biblioteca nenhuma. Para abrir no navegador: `npx http-server jogo`.

| Pasta | O que tem |
|---|---|
| `jogo/` | o jogo inteiro |
| `servidor/` | as salas e o ranking do cooperativo. Como instalar está em `servidor/LEIAME.md` |
| `android/` | o app, que leva o `jogo/` dentro |
| `arte/` | os programas em C++ e Python que desenham personagens, bichos e cenários |
| `testes/` | `node --test testes/*.test.js` |
| `vitrine/` | as imagens desta página, gravadas do próprio jogo por `grava.js` |
| `guia/` | a história completa. **Tem spoiler, inclusive do final.** |

Fontes Jacquard 24 e Tiny5, com licença SIL Open Font License (em `arte/fontes/`).

</details>
