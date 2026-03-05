#!/usr/bin/env bash
set -euo pipefail

TMP_CRON="$(mktemp)"
trap 'rm -f "$TMP_CRON"' EXIT

crontab -l 2>/dev/null > "$TMP_CRON" || true

# 해당 작업 제거
sed -i '/SYNC_ASSETS_AND_JSON_JOB/d' "$TMP_CRON"
sed -i '\|/data/homepage/scripts/sync-assets-and-json.sh|d' "$TMP_CRON"
sed -i '/CRON_TZ=Asia\/Seoul/d' "$TMP_CRON"

# 내용이 비어있으면 crontab 제거
if [[ ! -s "$TMP_CRON" ]]; then
  crontab -r || true
  echo "[OK] cron 항목이 없어 crontab 제거됨"
else
  crontab "$TMP_CRON"
  echo "[OK] 대상 cron 항목 제거 완료"
fi

echo "----- 현재 cron -----"
crontab -l 2>/dev/null || echo "(empty)"