#!/bin/bash
cd "$(dirname "$0")" || exit 1
export PORT=8203 YEOUL_HOST=127.0.0.1 YEOUL_DB="$PWD/play03.sqlite"
url="http://localhost:$PORT/"
echo "짭람의나라    $url    종료하려면 Ctrl+C"
if curl -fsS "${url}client.js" 2>/dev/null | grep -q "solo.play"; then
 open "$url#look-C"
 exit
fi
(sleep 1; open "$url#look-C") &
exec python3 server.py
