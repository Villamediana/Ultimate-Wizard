#!/usr/bin/env bash
# Lança uma versão do Ultimate Wizard: os celulares com a 0.9.4 ou mais nova acham sozinhos e se atualizam pelo jogo.
#
#   android/lanca.sh $'- Novidade um\n- Novidade dois'
#
# Antes: subir versionCode e versionName em app/build.gradle.kts e commitar.
# O que faz: confere git e versão → testes → compila assinado → confere pacote, versão e chave → envia o código →
# publica o APK e o versao.json na release → confere o que os celulares vão ler. O repositório é público.
set -euo pipefail
cd "$(dirname "$0")"
REPO=Villamediana/Ultimate-Wizard PACOTE=com.miguel.wizard
CERT=3f305423e45f6745aee954c7352544db6614c6392ca64f75628b9008cda0d410
morre() { echo "lanca: $*" >&2; exit 1; }
[[ -n ${1:-} ]] || morre "faltam as notas"
export JAVA_HOME=${JAVA_HOME:-$HOME/jdk-21} ANDROID_HOME=${ANDROID_HOME:-$HOME/android-sdk}
GH=$(command -v gh || echo "$HOME/.local/bin/gh"); FERR=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
nome=$(sed -nE 's/^ *versionName = "([^"]+)".*/\1/p' app/build.gradle.kts); cod=$(sed -nE 's/^ *versionCode = ([0-9]+).*/\1/p' app/build.gradle.kts)
[[ $nome =~ ^[0-9]+(\.[0-9]+)+$ && -n $cod ]] || morre "versão não lida de app/build.gradle.kts"
apk="$(cd .. && pwd)/dist/UltimateWizard-$nome.apk"

[[ -z $(git status --porcelain) ]] || morre "há mudanças sem commit"
ultima=$("$GH" release list -R "$REPO" --exclude-drafts -L 1 --json tagName -q '.[0].tagName // "v0"') || morre "repositório $REPO não respondeu"
[[ $(printf '%s\n' "${ultima#v}" "$nome" | sort -V | tail -1) == "$nome" && ${ultima#v} != "$nome" ]] || morre "$nome não é maior que a última ($ultima)"

node --test ../testes/*.test.js >/dev/null || morre "teste do jogo falhou"
./gradlew testReleaseUnitTest assembleRelease -q --offline
mkdir -p ../dist; cp app/build/outputs/apk/release/app-release.apk "$apk"
cara=$("$FERR/aapt2" dump badging "$apk" | awk 'NR == 1')
[[ $cara == *"name='$PACOTE'"* && $cara == *"versionCode='$cod'"* && $cara == *"versionName='$nome'"* ]] || morre "APK não bate: $cara"
cert=$("$FERR/apksigner" verify --print-certs "$apk" | awk '/certificate SHA-256 digest:/ && !v { print $NF; v = 1 }')
[[ $cert == "$CERT" ]] || morre "APK com outra chave: o Android recusaria a troca"

tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
cp "$apk" "$tmp/UltimateWizard.apk"      # nome fixo: o botão de baixar do README aponta sempre para a última
python3 - "$tmp/UltimateWizard.apk" "$nome" "$REPO" "$1" >"$tmp/versao.json" <<'PY'
import hashlib, json, os, sys
apk, nome, repo, notas = sys.argv[1:]
arq = os.path.basename(apk)
json.dump({"tag_name": "v" + nome, "body": notas, "assets": [{"name": arq, "size": os.path.getsize(apk), "digest": "sha256:" + hashlib.sha256(open(apk, "rb").read()).hexdigest(), "browser_download_url": f"https://github.com/{repo}/releases/download/v{nome}/{arq}"}]}, sys.stdout, ensure_ascii=False)
PY
git -c credential.helper= -c credential.helper="!$GH auth git-credential" push -q origin HEAD:main || morre "o código não subiu"
# rascunho primeiro: a versão só aparece para os celulares com os dois arquivos já no lugar
"$GH" release create "v$nome" "$tmp/UltimateWizard.apk" "$tmp/versao.json" -R "$REPO" --target "$(git rev-parse HEAD)" --draft --title "Ultimate Wizard $nome" --notes "$1" >/dev/null
"$GH" release edit "v$nome" -R "$REPO" --draft=false --latest >/dev/null
# o GitHub guarda a resposta de "latest" por uns minutos, uma para cada Accept: vale a que o jogo recebe
for _ in $(seq 60); do
  curl -fsSL -H 'Accept: application/vnd.github+json' "https://github.com/$REPO/releases/latest/download/versao.json" -o "$tmp/lido.json" 2>/dev/null && cmp -s "$tmp/versao.json" "$tmp/lido.json" \
    && curl -fsSL "https://github.com/$REPO/releases/latest/download/UltimateWizard.apk" -o "$tmp/lido.apk" && cmp -s "$apk" "$tmp/lido.apk" && { echo "lanca: publicada v$nome"; exit 0; }
  sleep 5
done
morre "subiu, mas o que os celulares leem ainda não é a v$nome"
