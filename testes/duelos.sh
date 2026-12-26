#!/bin/bash
cd "$(dirname "$0")/.." && for s in f1 f2 f3 v4 f4 f5; do node testes/duelos.js ${1:-2.6} ${2:-16} $s > /tmp/duelo_$s.txt 2>&1 & done; wait; cat /tmp/duelo_f1.txt /tmp/duelo_f2.txt /tmp/duelo_f3.txt /tmp/duelo_v4.txt /tmp/duelo_f4.txt /tmp/duelo_f5.txt
