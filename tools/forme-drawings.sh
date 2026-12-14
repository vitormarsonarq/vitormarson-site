#!/bin/zsh
# Gera os PNGs dos desenhos do FORME (2x) a partir de tools/forme-drawings.mjs
set -e; cd "$(dirname $0)/.."; T=$(mktemp -d); cp -R public/fonts $T/
node tools/forme-drawings.mjs $T > $T/list
python3 -m http.server 8124 --bind 127.0.0.1 -d $T >/dev/null 2>&1 & P=$!; trap "kill $P" EXIT; sleep 1
while read n w h; do "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --user-data-dir=$T/prof --hide-scrollbars --force-device-scale-factor=2 --window-size=$w,$h --virtual-time-budget=3000 --screenshot=$PWD/public/img/forme/$n.png http://localhost:8124/$n.html 2>/dev/null </dev/null; done < $T/list
