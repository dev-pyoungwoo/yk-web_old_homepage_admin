#!/bin/bash
set -e

# ===============================
# env 체크
# ===============================

if [ -z "$HOMEPAGE_HOME" ]; then
    echo "env is not loaded."
    exit 1
fi

PID_FILE="$HOMEPAGE_LOG_DIR/backend.pid"

[ ! -f "$PID_FILE" ] && echo "Backend not running" && exit 0

PID=$(cat "$PID_FILE")
echo "Stopping backend (pid=$PID)"

kill "$PID"
sleep 2
kill -9 "$PID" 2>/dev/null || true

rm -f "$PID_FILE"
