#!/bin/sh
# Bump the version on every module import, so phones never mix cached old files with new ones: tools/release.sh 5
set -e; cd "$(dirname "$0")/.."; V="$1"; [ -n "$V" ]
sed -i -E "s#(from '\./[a-z]+\.js)(\?v=[0-9]+)?'#\1?v=$V'#" src/*.js
sed -i -E "s#(src=\"\./src/main\.js)(\?v=[0-9]+)?\"#\1?v=$V\"#" index.html
