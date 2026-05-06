#!/bin/bash
set -e

_SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# ===============================
# env 체크
# ===============================

if [ -z "$HOMEPAGE_HOME" ]; then
    echo "env is not loaded."
    exit 1
fi

bash "$_SCRIPT_DIR/stop-console.sh"
bash "$_SCRIPT_DIR/stop-backend.sh"
