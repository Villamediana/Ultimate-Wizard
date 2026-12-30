# Servidor do Ultimate Wizard

Junta as pessoas nas salas do Cooperativo e guarda o ranking. O jogo funciona sem ele: a história e o Cooperativo sozinho não precisam de internet.

Ele também já sabe fazer duelos, que ainda não aparecem no jogo.

Ele usa os arquivos da pasta `jogo/` para conferir as lutas. Por isso precisa do repositório inteiro, e não só desta pasta.

## O que precisa

- Node 22.5 ou mais novo (usa o SQLite que já vem no Node)
- uma porta livre, por padrão a 4970
- um endereço com `https`, porque o app só aceita `wss://`

## Instalar

```bash
git clone https://github.com/Villamediana/Ultimate-Wizard.git
cd Ultimate-Wizard/servidor
npm ci --omit=dev
npm test          # uns dois minutos, só nesta máquina
node server.js
```

Em outro terminal: `curl http://127.0.0.1:4970/health` responde `{"ok":true,...}`.

## Configurar

Tudo por variável de ambiente, e nada é obrigatório.

| Variável | Padrão | Para quê |
|---|---|---|
| `PORT` | `4970` | porta |
| `HOST` | `127.0.0.1` | só esta máquina; use `0.0.0.0` se o proxy ficar em outra |
| `DB` | `servidor/data/wizard.db` | onde guarda jogadores e ranking |
| `ESPERA_ROBO` | `12` | segundos na fila do duelo antes de vir um robô |
| `VOLTA` | `90` | segundos para quem caiu voltar à sala |
| `MAXC` | `6000` | máximo de aparelhos ligados ao mesmo tempo |
| `MAXS` | `3000` | máximo de grupos ao mesmo tempo |
| `PORIP` | `120` | máximo de aparelhos no mesmo endereço de internet |
| `CONFERE` | núcleos menos 1 | quantos processos refazem lutas ao mesmo tempo |
| `CONFIA` | `25` | até que nível uma conta nova entra sem precisar provar |
| `AUSENTE` | `20000` | milésimos sem notícia de um celular até o servidor escolher a bênção por ele, para não segurar o grupo |
| `MUNDO` | `12:30,20:00,22:00` | horas de Brasília em que o gigante acorda para todo mundo |
| `EVVIDA` | `45000` | vida do chefe de temporada para cada pessoa ativa. Se ele cair cedo demais, aumente; se ninguém chegar perto, diminua |
| `EVENTO` | nada | só para teste: força eventos abertos, por exemplo `natal2026,r12` |

## O que ele guarda

- **Cidades** (`cidade.js`): quem está em cada praça (até 28 por praça; passou disso, abre outra igual), a conversa, a bolsa de cada um, o ferreiro, a costura, as roupas, os objetos, a feira, os clãs (com a conversa e a meta da semana), a obra de todo mundo e o que acontece por lá. Dinheiro, cajado, roupa e objeto só existem aqui: o celular pede, o servidor sorteia e guarda. O que cai dos inimigos sai da folha da horda (`objetos.js`), então o celular mostra caindo o mesmo que o servidor vai pagar.
- **Horda viva**: a horda em que cada pessoa está sem ter caído. Caiu, volta a 1. É o que manda no ranking de Horda; o recorde fica do lado.
- **Amigos** (`amigos.js`): quem é amigo de quem (os dois precisam aceitar), as mensagens dos últimos 90 dias, no máximo 80 por conversa, e os pedidos de ajuda. Quem aceita ajudar entra na horda de quem pediu, e ela recomeça com todos. Quem só ajuda não ganha nem perde horda.
- **Eventos** (`eventos.js`): tabelas `eventos` (a vida do chefe de temporada, que é uma só para todo mundo, e quem deu o golpe final) e `ajudou` (quanto cada pessoa tirou). O calendário é fixo e está em `jogo/eventos.js`, igual no celular e aqui: o portal vermelho abre do dia 1 ao 7 de cada mês, e os de temporada têm data própria. Ninguém precisa ligar nada. A vida do chefe cresce com o número de pessoas que jogaram nos últimos 7 dias. Cada evento fica numa cidade (`cid`), e só cria ou entra na sala dele quem está nela: a cidade só abre para quem tem o recorde que a estrada pede.
- **Crianças** (`criancas.js`): tabela `criancas`, até 12 por pessoa, com os favores e o quanto cresceram.
- **Cofre** (`cofre.js`): uma cópia de tudo que o celular tem salvo, da história e do Cooperativo. Com o código de recuperação a pessoa traz tudo de volta em outro celular.

## Consertar o jogo de alguém sem lançar versão

`ajuste.js` mexe no cofre. A mudança chega no celular na próxima vez que ele falar com o servidor.

```bash
cd servidor                              # com a mesma variável DB do serviço
node ajuste.js                           # os cofres: número, de quem é, o que tem dentro
node ajuste.js ver 12                    # as partidas do cofre 12
node ajuste.js tempo 12 0 4h07           # a partida 0 passa a constar com 4 h 07 min
node ajuste.js completa 12 0 4h07        # a partida 0 fica terminada, em dourado, com esse tempo
node ajuste.js poe 12 mago '{"nivel":30}' # muda campos do personagem do Cooperativo
node ajuste.js volta 12 340              # volta o cofre para a versão 340 (o ver mostra quais há)
node ajuste.js conf lia 15               # muda um número do jogo para todos: em que horda a Lia aparece
```

## Contra trapaça

O celular mostra a luta, mas quem decide é o servidor.

- **Toda horda é refeita** pela fita dos toques antes de pagar, sozinho ou em grupo (`confere.js`, em um processo por núcleo: `fila.js`). Mexer na vida, no dano ou na memória do celular não muda nada aqui. Com a máquina cheia, as hordas comuns de quem tem ficha limpa passam por sorteio; recorde, chefe, conta nova e quem já falhou são sempre refeitos.
- **O fiador** (`fiador.js`): o nível só vale até onde a experiência das lutas refeitas alcança, cada horda paga uma vez só e ninguém pula para uma horda alta. Quem passa disso sai dos rankings, não abre grupo nem barraca, e volta sozinho quando a conta fecha. Cinco resultados falsos também tiram do ranking. No registro aparece como `fora do ranking`, `falta` e `horda recusada`.
- **O porteiro** (`porteiro.js`): limites por pessoa e por endereço, contra enxurrada de pedidos, de contas e de tentativas de código. Só funciona por endereço se o proxy disser quem é quem (`X-Real-IP`, `X-Forwarded-For` ou `CF-Connecting-IP`).

Devolver alguém que foi tirado por engano, com o servidor parado: `sqlite3 wizard.db "UPDATE fiador SET faltas=0, xp=1e9 WHERE id='ID'"`.

## Deixar ligado (systemd)

`/etc/systemd/system/ultimate-wizard.service`

```ini
[Unit]
Description=Ultimate Wizard online
After=network-online.target

[Service]
User=USUARIO
WorkingDirectory=/CAMINHO/Ultimate-Wizard/servidor
Environment=PORT=4970
Environment=DB=/CAMINHO/dados-wizard/wizard.db
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=2
LimitNOFILE=65536

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now ultimate-wizard
```

Rode só uma cópia: as salas ficam na memória.

## Endereço público

Os caminhos são `/ws` (WebSocket) e `/health`.

Caddy:

```
wizard.SEU-DOMINIO {
    reverse_proxy 127.0.0.1:4970
}
```

Nginx, dentro do `server` com o certificado:

```nginx
location / {
    proxy_pass http://127.0.0.1:4970;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header X-Real-IP $remote_addr;
    proxy_read_timeout 1h;
}
```

Para milhares de aparelhos, no topo do `nginx.conf`: `worker_rlimit_nofile 65536;` e, em `events`, `worker_connections 20000;`.

Cloudflare Tunnel: aponte o nome para `http://127.0.0.1:4970`. Não coloque o Access na frente, senão o jogo não entra.

## Avisar o jogo

O jogo lê o endereço em `online.json`, na raiz do repositório, no ramo `main`:

```json
{ "url": "wss://wizard.SEU-DOMINIO/ws" }
```

Assim que o arquivo sobe, os celulares acham o servidor em alguns minutos. Não precisa de versão nova do app.

## Atualizar

```bash
cd Ultimate-Wizard && git pull && cd servidor && npm ci --omit=dev && sudo systemctl restart ultimate-wizard
```

Quem estiver em grupo perde a partida quando ele reinicia. O ranking fica.

Celular e servidor só jogam juntos com o mesmo motor de luta (o número em `jogo/motor.js`). Por isso, a cada versão nova do jogo o servidor precisa ser atualizado. O `servidor/atualiza.sh` faz isso sozinho e espera as salas esvaziarem. Para rodar a cada quinze minutos, no `crontab -e` do mesmo usuário:

```
*/15 * * * * /CAMINHO/Ultimate-Wizard/servidor/atualiza.sh >> /CAMINHO/dados-wizard/atualiza.log 2>&1
```

Esse usuário precisa poder reiniciar o serviço sem senha. Em `/etc/sudoers.d/ultimate-wizard`:

```
USUARIO ALL=(root) NOPASSWD: /usr/bin/systemctl restart ultimate-wizard
```

## O que ele guarda

Apelido, aparência, nível e pontos do personagem, e o resultado dos duelos. Não pede e-mail, senha nem telefone. O banco é um arquivo só, `wizard.db`, que só o usuário do servidor lê. Toda madrugada ele guarda uma cópia na pasta `copias`, ao lado do banco, e mantém as sete últimas (`copia.js`).
