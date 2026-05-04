#!/usr/bin/env bash
set -euo pipefail

JOB_SCRIPT="/data/old-homepage-admin/scripts/sync-data.sh"
LOG_FILE="/data/old-homepage-admin/logs/sync-data.log"
CRON_TAG="# SYNC_ASSETS_AND_JSON_JOB"

mkdir -p /data/old-homepage-admin/logs

# sync-data 임시(JSON·jq)는 루트 디스크(/tmp) 대신 /data 사용 — 루트 100% 시 ENOSPC 방지
SYNC_DATA_TMPDIR="${SYNC_DATA_TMPDIR:-/data/tmp}"
if ! mkdir -p "$SYNC_DATA_TMPDIR" 2>/dev/null; then
  echo "[WARN] mkdir 실패: $SYNC_DATA_TMPDIR (sudo mkdir -p && sudo chown $(whoami) 시도)"
else
  echo "[OK] sync-data 임시 디렉터리: $SYNC_DATA_TMPDIR"
fi

if [[ ! -x "$JOB_SCRIPT" ]]; then
  echo "[ERROR] 실행 스크립트가 없거나 실행 권한이 없습니다: $JOB_SCRIPT"
  echo "        chmod +x $JOB_SCRIPT 를 먼저 실행하세요."
  exit 1
fi

TMP_CRON="$(mktemp)"
trap 'rm -f "$TMP_CRON"' EXIT

# 기존 crontab 읽기 (없으면 빈 파일)
crontab -l 2>/dev/null > "$TMP_CRON" || true

# 기존 동일 작업 제거(중복 방지)
sed -i '/SYNC_ASSETS_AND_JSON_JOB/d' "$TMP_CRON"
sed -i '\|/data/old-homepage-admin/scripts/sync-data.sh|d' "$TMP_CRON"
sed -i '/CRON_TZ=Asia\/Seoul/d' "$TMP_CRON"

# 새 항목 추가
{
  echo "CRON_TZ=Asia/Seoul"
  # 매일 새벽 3시(KST). 임시 파일은 /data 디스크(여유 파티션) 사용
  echo "0 3 * * * env SYNC_DATA_TMPDIR=$SYNC_DATA_TMPDIR /bin/bash $JOB_SCRIPT >> $LOG_FILE 2>&1 $CRON_TAG"
} >> "$TMP_CRON"

crontab "$TMP_CRON"

echo "[OK] cron 등록 완료"
echo "----- 현재 cron -----"
crontab -l