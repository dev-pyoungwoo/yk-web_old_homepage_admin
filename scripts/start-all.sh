#!/bin/bash
set -e

# ===============================
# env 체크
# ===============================

if [ -z "$HOMEPAGE_HOME" ]; then
    echo "env is not loaded."
    exit 1
fi

bash "$(dirname "$0")/start-backend.sh"
sleep 3
bash "$(dirname "$0")/start-console.sh"
