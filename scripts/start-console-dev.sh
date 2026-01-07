#!/bin/bash
set -e

if [ -z "$HOMEPAGE_HOME" ]; then
    echo "[ERROR] env is not loaded."
    exit 1
fi

cd "$HOMEPAGE_HOME/apps/brand_admin"

export NODE_OPTIONS="--max-old-space-size=1024"

echo "Starting frontend (Next.js - DEV / TEST MODE)"
echo " PORT=$HOMEPAGE_CONSOLE_PORT"

nohup npx next dev --turbopack \
  -H 0.0.0.0 \
  -p "$HOMEPAGE_CONSOLE_PORT" \
  > "$HOMEPAGE_LOG_DIR/console.log" 2>&1 &

echo $! > "$HOMEPAGE_LOG_DIR/console.pid"

echo "Frontend DEV server started"
