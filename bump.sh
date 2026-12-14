#!/bin/sh
# Neue Version setzen: ./bump.sh 2026-12-15.1  (ersetzt die Versionsnummer in app.js, sw.js und index.html)
set -e; V="$1"; [ -n "$V" ] || { echo "Version angeben"; exit 1; }
sed -i.bak -E "s/(const VERSION ?= ?')[^']*'/\1$V'/" app.js sw.js
sed -i.bak -E "s/\?v=[^\"]*\"/?v=$V\"/g" index.html
rm -f *.bak; echo "Version $V"
