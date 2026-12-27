#!/usr/bin/env bash
# Puxa a versão nova do repositório e reinicia o servidor. Feito para rodar de tempos em tempos (cron ou timer).
# Se tiver gente jogando, espera a próxima vez; depois de uma hora atualiza assim mesmo, porque os celulares novos já não entram no antigo.
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")/.."
git fetch -q origin main
[[ $(git rev-parse HEAD) == $(git rev-parse origin/main) ]] && exit 0
if ! git diff --quiet HEAD origin/main -- jogo servidor; then
  salas=$(curl -fsS -m 5 "http://127.0.0.1:${PORT:-4970}/health" 2>/dev/null | sed -nE 's/.*"salas":([0-9]+).*/\1/p' || true)
  idade=$(($(date +%s) - $(git log -1 --format=%ct origin/main)))
  if [[ ${salas:-0} != 0 && $idade -lt 3600 ]]; then echo "tem gente jogando, fica para depois"; exit 0; fi
  git merge -q --ff-only origin/main
  (cd servidor && npm ci --omit=dev --silent)
  ${REINICIA:-sudo systemctl restart ultimate-wizard}
else
  git merge -q --ff-only origin/main
fi
echo "atualizado para $(git rev-parse --short HEAD)"
