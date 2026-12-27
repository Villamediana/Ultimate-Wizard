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
| `MAXC` | `400` | máximo de aparelhos ligados ao mesmo tempo |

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
    proxy_read_timeout 1h;
}
```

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

Apelido, aparência, nível e pontos do personagem, e o resultado dos duelos. Não pede e-mail, senha nem telefone. O banco é um arquivo só, `wizard.db`; para copiar com ele ligado: `sqlite3 wizard.db ".backup copia.db"`.
