#!/usr/bin/env bash
set -euo pipefail
q="${1:-}"
if [ -z "$q" ]; then
  echo "usage: search.sh \"query\"" >&2
  exit 1
fi
enc=$(python3 -c 'import urllib.parse,sys; print(urllib.parse.quote(sys.argv[1]))' "$q")
url="http://127.0.0.1:8088/search?q=${enc}&format=json"
curl -s "$url" | python3 -c '
import json,sys
raw=sys.stdin.read().strip()
if not raw:
    print("no response")
    raise SystemExit(1)
obj=json.loads(raw)
for i,r in enumerate(obj.get("results",[])[:10],1):
    print(f"{i}. {r.get('"'"'title'"'"','"'"''"'"').strip()}")
    print(f"   {r.get('"'"'url'"'"','"'"''"'"')}")
    c=(r.get("content") or "").replace("\n"," ").strip()
    if c:
        print(f"   {c[:220]}")
'