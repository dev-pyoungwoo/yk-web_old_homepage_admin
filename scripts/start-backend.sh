#!/bin/bash
set -e

# ===============================
# env 체크
# ===============================


if [ -z "$HOMEPAGE_HOME" ]; then
    echo "env is not loaded."
    exit 1
fi


JAR_FILE=$(ls "$HOMEPAGE_HOME/apps/brand_back/build/libs/"*-SNAPSHOT.jar | head -n 1)

if [ -z "$JAR_FILE" ]; then
  echo "Backend jar not found. Run build-project first."
  exit 1
fi

echo "Starting backend:"
echo " $JAR_FILE"

nohup java $HOMEPAGE_JAVA_OPTS \
  -jar "$JAR_FILE" \
  --server.port=$HOMEPAGE_BACKEND_PORT \
  > "$HOMEPAGE_LOG_DIR/backend.log" 2>&1 &

echo $! > "$HOMEPAGE_LOG_DIR/backend.pid"
