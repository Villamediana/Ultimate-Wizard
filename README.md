<p align="center">
  <img src="vitrine/capa.webp" width="100%" alt="Ultimate Wizard: um menino solta um dragão de fogo contra sombras numa floresta azul">
</p>

<h3 align="center">O jogo de magia em que você desenha cada feitiço com o dedo.</h3>

<p align="center">
  <a href="https://github.com/Villamediana/Ultimate-Wizard/releases/latest/download/UltimateWizard.apk"><img src="vitrine/baixar.png" width="330" alt="Baixar para Android"></a>
  <br>
  <sub>De graça, sem anúncio e funciona sem internet. Android 8 ou mais novo.</sub>
</p>

<br>

<img src="vitrine/dedo.webp" width="290" align="right" alt="O dedo risca o símbolo da chama e o trigal pega fogo">

## Riscou, pegou fogo

Aqui não tem botão de ataque. Você risca um símbolo na tela e a magia aparece na sua mão.

**Solte** o dedo e ela voa.

**Segure** e ela vira um jato que gira para onde você apontar.

**Risque dois símbolos** seguidos e eles viram outra coisa.

E o mundo reage. O trigo queima, a água apaga o fogo, e o lago congelado vira chão.

<br clear="right">

## A faísca de hoje é o dragão de amanhã

São 16 magias de fogo, água, ar e terra, com cinco formas cada. O pingo vira mar aberto. O ventinho vira tempestade.

<img src="vitrine/formas.webp" width="100%" alt="Faísca, serpentes e dragão azul; pingo, onda cortante e mar aberto; corte, tornado e tempestade; pedra, fenda e touro de lava">

## 120 misturas para descobrir

Todo par de símbolos dá um feitiço diferente. O jogo não entrega a lista: risque dois e veja o que sai.

<img src="vitrine/misturas.webp" width="100%" alt="Fênix, Era do gelo, Fim do mundo, Tormenta, Inferno e Aurora">

## Chefes que mal cabem na tela

Eles se protegem, batem forte, e alguns mudam no meio da luta. Você vai perder. Depois vai voltar com uma magia melhor.

<img src="vitrine/chefe.webp" width="100%" alt="Luta contra o Colosso da Forja">

## Vila do Moinho, 1284

Nico tem doze anos e só ia entregar uma encomenda. Os guardas cismam com ele, a rua acaba num beco, e no fundo do beco tem uma pedra brilhando.

Ele segura a pedra.

Acorda num lugar onde o tempo não passa e as pessoas vão esquecendo quem são. Quem você ajuda, quem você enfrenta e o que decide no caminho mudam como isso termina.

<img src="vitrine/lugares.webp" width="100%" alt="Campos de outono, bosque azul, lago gelado, cisterna, biblioteca e ilhas no céu">

<br>

<p align="center">
  <a href="https://github.com/Villamediana/Ultimate-Wizard/releases/latest/download/UltimateWizard.apk"><img src="vitrine/baixar.png" width="330" alt="Baixar para Android"></a>
  <br>
  <sub>O jogo não está na Play Store, então o Android vai pedir para você permitir a instalação.<br>Depois é só jogar: as versões novas chegam por dentro dele.</sub>
</p>

<br>

<details>
<summary>Para quem quer mexer no código</summary>

<br>

O jogo é JavaScript puro, sem biblioteca nenhuma. Para abrir no navegador: `npx http-server jogo`.

| Pasta | O que tem |
|---|---|
| `jogo/` | o jogo inteiro |
| `android/` | o app, que leva o `jogo/` dentro |
| `arte/` | os programas em C++ e Python que desenham personagens, bichos e cenários |
| `testes/` | `node --test testes/*.test.js` |
| `vitrine/` | as imagens desta página, gravadas do próprio jogo por `grava.js` |
| `guia/` | a história completa. **Tem spoiler, inclusive do final.** |

Fontes Jacquard 24 e Tiny5, com licença SIL Open Font License (em `arte/fontes/`).

</details>
