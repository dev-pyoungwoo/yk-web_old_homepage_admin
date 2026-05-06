#!/bin/bash
set -e

# $0 은 source(.) 로 실행 시 -bash 가 되어 dirname 이 깨짐 → BASH_SOURCE 사용
_SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# ===============================
# env 체크
# ===============================

if [ -z "$HOMEPAGE_HOME" ]; then
    echo "env is not loaded."
    exit 1
fi

bash "$_SCRIPT_DIR/start-backend.sh"
sleep 3
bash "$_SCRIPT_DIR/start-console.sh"
