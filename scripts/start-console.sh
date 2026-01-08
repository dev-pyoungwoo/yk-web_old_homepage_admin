#!/bin/bash
set -e

if [ -z "$HOMEPAGE_HOME" ]; then
    echo "env is not loaded."
    exit 1
fi

cd "$HOMEPAGE_HOME/apps/brand_admin"

PORT=${HOMEPAGE_CONSOLE_PORT:-3000}

echo "Starting frontend (Next.js)"
echo " PORT=$PORT"

nohup npm run start -- -p "$PORT" \
  > "$HOMEPAGE_LOG_DIR/console.log" 2>&1 &

echo "Frontend started (check port $PORT)"
