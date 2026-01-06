#!/bin/bash
set -e

# ===============================
# env 체크
# ===============================

if [ -z "$HOMEPAGE_HOME" ]; then
    echo "env is not loaded."
    exit 1
fi

bash "$(dirname "$0")/stop-console.sh"
bash "$(dirname "$0")/stop-backend.sh"
