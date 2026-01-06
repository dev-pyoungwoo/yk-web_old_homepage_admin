#!/bin/bash
set -e

# ===============================
# env 체크
# ===============================

if [ -z "$HOMEPAGE_HOME" ]; then
    echo "env is not loaded."
    exit 1
fi

# ===============================
# Build start
# ===============================

cd "$HOMEPAGE_HOME"

echo "=============================="
echo " Backend build"
echo "=============================="

cd apps/brand_back
./gradlew clean build -x test

echo "=============================="
echo " Frontend build"
echo "=============================="

cd "$HOMEPAGE_HOME/apps/brand_admin"
npm install
npm run build

echo "Build completed"
