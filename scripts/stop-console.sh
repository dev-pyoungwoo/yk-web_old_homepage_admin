#!/bin/bash
set -e

if [ -z "$HOMEPAGE_HOME" ]; then
    echo "env is not loaded."
    exit 1
fi

PORT=${HOMEPAGE_CONSOLE_PORT:-3000}

echo "Stopping frontend on port $PORT"

PIDS=$(ss -lptn | grep ":$PORT " | grep -oP 'pid=\K[0-9]+')

if [ -z "$PIDS" ]; then
    echo "No process listening on port $PORT"
    exit 0
fi

for PID in $PIDS; do
    echo "Killing PID $PID"
    kill -9 "$PID" 2>/dev/null || true
done

echo "Frontend stopped"
