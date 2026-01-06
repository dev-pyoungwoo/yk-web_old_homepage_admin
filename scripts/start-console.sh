#!/bin/bash
set -e

# ===============================
# env 체크
# ===============================

if [ -z "$HOMEPAGE_HOME" ]; then
    echo "env is not loaded."
    exit 1
fi

cd "$HOMEPAGE_HOME/apps/brand_admin"

echo "Starting frontend (Next.js)"
echo " PORT=$HOMEPAGE_CONSOLE_PORT"

nohup npm run start \
  -- -p $HOMEPAGE_CONSOLE_PORT \
  > "$HOMEPAGE_LOG_DIR/console.log" 2>&1 &

echo $! > "$HOMEPAGE_LOG_DIR/console.pid"
echo