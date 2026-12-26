#!/bin/bash
# mede os andares em paralelo: testes/salas.sh [n] [perícia]
cd "$(dirname "$0")/.." && for a in 1 2 3 5; do node testes/salas.js ${1:-16} ${2:-2.6} $a > /tmp/sala_$a.txt & done; wait; echo "andar papel          fogo      água      ar        terra     (vitórias % / vida perdida % / segundos)"; cat /tmp/sala_[1235].txt
