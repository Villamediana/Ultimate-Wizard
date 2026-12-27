# Ultimate Wizard

Aventura de mago em pixel art, vista de cima, para Android. Os feitiços são desenhados com o dedo: cada símbolo solta fogo, água, ar ou terra, e dois símbolos juntos viram uma mistura.

<p>
  <img src="guia/img/alma.webp" width="200" alt="Luta contra um mago tomado">
  <img src="guia/img/arvore.webp" width="200" alt="Tela de magias">
  <img src="guia/img/guardiao.webp" width="200" alt="Um dos guardiões">
</p>

## Instalar

Baixe o APK da [última versão](https://github.com/Villamediana/Ultimate-Wizard/releases/latest) e abra no celular (Android 8 ou mais novo). Depois disso o jogo se atualiza por dentro: quando sai versão nova, aparece o botão **Atualizar** na tela inicial.

## Pastas

- `jogo/`: o jogo, em JavaScript puro. Abre em qualquer navegador: `npx http-server jogo`
- `android/`: o app, que leva o `jogo/` dentro
- `arte/`: os programas em C++ e Python que desenham personagens, bichos e cenários
- `testes/`: `node --test testes/*.test.js`
- `guia/`: a história completa, com o final

## Fontes

Jacquard 24 e Tiny5, com licença SIL Open Font License (em `arte/fontes/`).
