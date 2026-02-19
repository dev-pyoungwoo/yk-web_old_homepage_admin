#!/bin/bash

# ===============================
# 백업 cron 작업 설정 스크립트
# ===============================
# 
# 실행 위치: 내부망 Ubuntu (192.168.0.237)
# 사용자: data 계정 (superuser 권한 불필요)
# 매일 새벽 3시에 자동 백업 실행
# ===============================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKUP_SCRIPT="${SCRIPT_DIR}/backup-db.sh"
CRON_SCHEDULE="0 3 * * *"  # 매일 새벽 3시

echo "=========================================="
echo "MariaDB 백업 Cron 작업 설정"
echo "=========================================="
echo ""

# 스크립트 실행 권한 확인
if [ ! -x "${BACKUP_SCRIPT}" ]; then
    echo "백업 스크립트에 실행 권한 부여 중..."
    chmod +x "${BACKUP_SCRIPT}"
fi

# 현재 사용자의 cron 작업 확인
LOG_DIR="$HOME/logs/backup"
mkdir -p "$LOG_DIR"
CRON_CMD="${CRON_SCHEDULE} ${BACKUP_SCRIPT} >> ${LOG_DIR}/backup-cron.log 2>&1"

# 기존 cron 작업 제거 (중복 방지)
(crontab -l 2>/dev/null | grep -v "${BACKUP_SCRIPT}") | crontab -

# 새 cron 작업 추가
(crontab -l 2>/dev/null; echo "${CRON_CMD}") | crontab -

echo "✅ Cron 작업이 설정되었습니다:"
echo "  스케줄: ${CRON_SCHEDULE} (매일 새벽 3시)"
echo "  스크립트: ${BACKUP_SCRIPT}"
echo "  로그: ${LOG_DIR}/backup-cron.log"
echo ""
echo "현재 cron 작업 목록:"
crontab -l | grep -E "(backup-db|MariaDB)" || echo "  (표시할 항목 없음)"
echo ""
echo "Cron 작업을 확인하려면: crontab -l"
echo "Cron 작업을 제거하려면: crontab -e"
