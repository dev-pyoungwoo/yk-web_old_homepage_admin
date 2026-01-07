#!/bin/bash
set -e

# ===============================
# env 체크
# ===============================

if [ -z "$HOMEPAGE_HOME" ]; then
    echo "[ERROR] env is not loaded."
    exit 1
fi

cd "$HOMEPAGE_HOME"

echo "=============================="
echo " Backend build (VM)"
echo "=============================="

cd apps/brand_back
./gradlew clean build -x test

echo "=============================="
echo " Frontend build"
echo "=============================="
echo " SKIPPED (VM test mode uses npm run dev)"
echo

echo "Build completed (VM)"
