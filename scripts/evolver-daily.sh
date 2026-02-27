#!/bin/zsh
set -euo pipefail
WORKDIR="/Users/stella/.openclaw/workspace/skills/evolver"
LOGFILE="/Users/stella/.openclaw/workspace/logs/evolver-daily.log"
NODE_BIN="/Users/stella/.nvm/versions/node/v22.22.0/bin/node"
TMP_RUN_LOG="/tmp/evolver-daily-run.$$.$RANDOM.log"
mkdir -p /Users/stella/.openclaw/workspace/logs
{
  echo "===== $(date '+%Y-%m-%d %H:%M:%S %Z') | evolver daily run start ====="
  cd "$WORKDIR"
  EVOLVE_STRATEGY=balanced EVOLVE_ALLOW_SELF_MODIFY=false EVOLVE_LOAD_MAX=4.0 EVOLVE_BRIDGE=false "$NODE_BIN" index.js run > "$TMP_RUN_LOG" 2>&1 || true
  cat "$TMP_RUN_LOG"
  echo "===== $(date '+%Y-%m-%d %H:%M:%S %Z') | evolver daily run end ====="
} >> "$LOGFILE" 2>&1
node /Users/stella/.openclaw/workspace/scripts/evolver-export-latest.js >> "$LOGFILE" 2>&1 || true
node /Users/stella/.openclaw/workspace/scripts/exec-hygiene-check.js >> "$LOGFILE" 2>&1 || true
rm -f "$TMP_RUN_LOG"
