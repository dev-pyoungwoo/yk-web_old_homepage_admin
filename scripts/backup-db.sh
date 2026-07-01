#!/bin/bash
set -e

# ===============================
# MariaDB 백업 스크립트 (내부망에서 실행)
# ===============================
#
# 이 스크립트는 내부망 Ubuntu(192.168.0.237)의 data 계정에서 실행됩니다.
# Azure VM(20.214.16.250)에 접속하여 데이터베이스를 백업합니다.
#
# 데이터베이스: 20.214.16.250의 YK
# 백업 저장: 내부망의 ~/backups/homepage/data
# ===============================

# Azure VM 정보
AZURE_SERVER="20.214.16.250"
AZURE_USER="azure"
AZURE_KEY="${AZURE_KEY:-~/backups/key/azure_key.pem}"  # SSH 키 파일 경로

# 데이터베이스 설정 (Azure VM의 데이터베이스)
DB_HOST="127.0.0.1"  # Azure VM 내부에서 접속하므로 localhost
DB_PORT="3306"
DB_NAME="YK"
DB_USER="yklawfirm"
DB_PASSWORD="yklawfirm~!25@#"

# 로컬 백업 설정 (내부망)
BACKUP_LOCAL_DIR="$HOME/backups/homepage/data"
BACKUP_RETENTION_DAYS=30  # 백업 파일 보관 기간 (일)

# Slack 웹훅 설정
SLACK_WEBHOOK_URL="${SLACK_WEBHOOK_URL:-}"

# 로그 설정 (내부망)
LOG_DIR="$HOME/logs/backup"
LOG_FILE="${LOG_DIR}/backup-db.log"
mkdir -p "$LOG_DIR"
mkdir -p "$BACKUP_LOCAL_DIR"

# 로그 함수
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# 에러 처리
error_exit() {
    log "ERROR: $1"
    send_slack_notification "error" "백업 실패" "$1"
    exit 1
}

# JSON 이스케이프 함수
json_escape() {
    echo "$1" | sed 's/\\/\\\\/g' | sed 's/"/\\"/g' | sed 's/\n/\\n/g' | sed 's/\r/\\r/g' | sed 's/\t/\\t/g'
}

# Slack 알림 전송 함수
send_slack_notification() {
    [[ -n "$SLACK_WEBHOOK_URL" ]] || return 0
    local status="$1"  # success, error, info
    local title="$2"
    local message="$3"
    local color=""
    local emoji=""
    
    case "$status" in
        "success")
            color="good"
            emoji="✅"
            ;;
        "error")
            color="danger"
            emoji="❌"
            ;;
        "info")
            color="#36a64f"
            emoji="ℹ️"
            ;;
        *)
            color="#36a64f"
            emoji="ℹ️"
            ;;
    esac
    
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    local hostname_val=$(hostname 2>/dev/null || echo "unknown")
    local db_info="${DB_NAME}@${AZURE_SERVER}"
    local escaped_message=$(json_escape "$message")
    
    local payload=$(cat <<EOF
{
    "attachments": [
        {
            "color": "${color}",
            "title": "${emoji} ${title}",
            "fields": [
                {
                    "title": "백업 서버",
                    "value": "${hostname_val}",
                    "short": true
                },
                {
                    "title": "데이터베이스",
                    "value": "${db_info}",
                    "short": true
                },
                {
                    "title": "시간",
                    "value": "${timestamp}",
                    "short": true
                },
                {
                    "title": "상태",
                    "value": "${status}",
                    "short": true
                },
                {
                    "title": "상세 정보",
                    "value": "${escaped_message}",
                    "short": false
                }
            ],
            "footer": "MariaDB Backup System",
            "ts": $(date +%s)
        }
    ]
}
EOF
)
    
    # curl로 Slack에 전송 (실패해도 스크립트는 계속 진행)
    if command -v curl >/dev/null 2>&1; then
        curl -s -X POST \
            -H 'Content-type: application/json' \
            --data "$payload" \
            "$SLACK_WEBHOOK_URL" >/dev/null 2>&1 || log "WARNING: Slack 알림 전송 실패"
    else
        log "WARNING: curl이 설치되어 있지 않아 Slack 알림을 전송할 수 없습니다."
    fi
}

# Slack 알림 전송 함수 (추가 필드 포함)
send_slack_notification_with_fields() {
    [[ -n "$SLACK_WEBHOOK_URL" ]] || return 0
    local status="$1"  # success, error, info
    local title="$2"
    shift 2  # status와 title 제거
    
    local color=""
    local emoji=""
    
    case "$status" in
        "success")
            color="good"
            emoji="✅"
            ;;
        "error")
            color="danger"
            emoji="❌"
            ;;
        "info")
            color="#36a64f"
            emoji="ℹ️"
            ;;
        *)
            color="#36a64f"
            emoji="ℹ️"
            ;;
    esac
    
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    local hostname_val=$(hostname 2>/dev/null || echo "unknown")
    local db_info="${DB_NAME}@${AZURE_SERVER}"
    
    # 기본 필드들
    local fields_json="[
        {
            \"title\": \"백업 서버\",
            \"value\": \"${hostname_val}\",
            \"short\": true
        },
        {
            \"title\": \"데이터베이스\",
            \"value\": \"${db_info}\",
            \"short\": true
        },
        {
            \"title\": \"시간\",
            \"value\": \"${timestamp}\",
            \"short\": true
        },
        {
            \"title\": \"상태\",
            \"value\": \"${status}\",
            \"short\": true
        }"
    
    # 추가 필드들 추가 (title, value 쌍으로 전달됨)
    while [ $# -ge 2 ]; do
        local field_title="$1"
        local field_value="$2"
        shift 2
        
        local escaped_value=$(json_escape "$field_value")
        fields_json+=",
        {
            \"title\": \"${field_title}\",
            \"value\": \"${escaped_value}\",
            \"short\": false
        }"
    done
    
    fields_json+="]"
    
    local payload=$(cat <<EOF
{
    "attachments": [
        {
            "color": "${color}",
            "title": "${emoji} ${title}",
            "fields": ${fields_json},
            "footer": "MariaDB Backup System",
            "ts": $(date +%s)
        }
    ]
}
EOF
)
    
    # curl로 Slack에 전송 (실패해도 스크립트는 계속 진행)
    if command -v curl >/dev/null 2>&1; then
        curl -s -X POST \
            -H 'Content-type: application/json' \
            --data "$payload" \
            "$SLACK_WEBHOOK_URL" >/dev/null 2>&1 || log "WARNING: Slack 알림 전송 실패"
    else
        log "WARNING: curl이 설치되어 있지 않아 Slack 알림을 전송할 수 없습니다."
    fi
}

# Azure VM 연결 테스트
test_azure_connection() {
    log "Azure VM 연결 테스트 중..."
    
    # SSH 키 파일 경로 확장 (~ -> $HOME)
    local key_file="${AZURE_KEY/#\~/$HOME}"
    
    if [ ! -f "$key_file" ]; then
        log "ERROR: SSH 키 파일을 찾을 수 없습니다: ${key_file}"
        return 1
    fi
    
    # SSH 키 권한 확인 (600 또는 400이어야 함)
    local key_perms=$(stat -c "%a" "$key_file" 2>/dev/null || stat -f "%OLp" "$key_file" 2>/dev/null || echo "000")
    if [ "$key_perms" != "600" ] && [ "$key_perms" != "400" ]; then
        log "WARNING: SSH 키 파일 권한이 안전하지 않습니다 (현재: ${key_perms}, 권장: 600)"
        log "권한 변경: chmod 600 ${key_file}"
    fi
    
    # Azure VM 연결 테스트 (BatchMode: 비밀번호 프롬프트 없이 즉시 실패)
    local ssh_out
    ssh_out=$(ssh -i "$key_file" -o BatchMode=yes -o StrictHostKeyChecking=no -o ConnectTimeout=10 \
        "${AZURE_USER}@${AZURE_SERVER}" "echo '연결 성공'" 2>&1) || {
        log "ERROR: Azure VM 연결 실패"
        log "SSH 진단 메시지: ${ssh_out}"
        return 1
    }
    log "✅ Azure VM 연결 성공"
    return 0
}

# 백업 실행 함수
backup_database() {
    local timestamp=$(date '+%Y%m%d_%H%M%S')
    local backup_filename="${DB_NAME}_backup_${timestamp}.sql"
    local backup_file_local="${BACKUP_LOCAL_DIR}/${backup_filename}"
    local compressed_file_local="${backup_file_local}.gz"
    
    # SSH 키 파일 경로 확장
    local key_file="${AZURE_KEY/#\~/$HOME}"
    
    log "=========================================="
    log "데이터베이스 백업 시작: ${DB_NAME}@${AZURE_SERVER}"
    log "=========================================="
    
    # Slack 알림: 백업 시작
    send_slack_notification "info" "백업 시작" "데이터베이스 백업 프로세스가 시작되었습니다."
    
    # 1. Azure VM에서 데이터베이스 덤프 생성 및 다운로드
    log "Azure VM에서 데이터베이스 덤프 생성 중..."
    
    # SSH를 통해 Azure VM에서 mysqldump 실행하고 결과를 로컬로 받아옴
    if ssh -i "$key_file" -o BatchMode=yes -o StrictHostKeyChecking=no -o ConnectTimeout=10 \
        "${AZURE_USER}@${AZURE_SERVER}" \
        "export MYSQL_PWD='${DB_PASSWORD}' && mysqldump -h ${DB_HOST} -P ${DB_PORT} -u ${DB_USER} \
        --single-transaction \
        --routines \
        --triggers \
        --events \
        --quick \
        --lock-tables=false \
        ${DB_NAME}" > "${backup_file_local}" 2>>"${LOG_FILE}"; then
        log "덤프 생성 및 다운로드 완료: ${backup_file_local}"
    else
        error_exit "덤프 생성 실패"
    fi
    
    # 2. 백업 파일 크기 확인
    if [ ! -s "${backup_file_local}" ]; then
        error_exit "백업 파일이 비어있습니다"
    fi
    
    local file_size=$(du -h "${backup_file_local}" | cut -f1)
    log "덤프 파일 크기: ${file_size}"
    
    # 3. 파일 압축
    log "백업 파일 압축 중..."
    if gzip -f "${backup_file_local}"; then
        log "압축 완료: ${compressed_file_local}"
    else
        error_exit "압축 실패"
    fi
    
    # 4. 압축 후 파일 크기 확인
    local compressed_size=$(du -h "${compressed_file_local}" | cut -f1)
    log "압축 후 파일 크기: ${compressed_size}"
    
    # 5. 오래된 백업 파일 삭제
    log "오래된 백업 파일 정리 중..."
    local deleted_count=$(find "${BACKUP_LOCAL_DIR}" -name "${DB_NAME}_backup_*.sql.gz" \
        -type f -mtime +${BACKUP_RETENTION_DAYS} -delete -print 2>/dev/null | wc -l)
    if [ "${deleted_count}" -gt 0 ]; then
        log "${deleted_count}개의 오래된 백업 파일 삭제됨 (${BACKUP_RETENTION_DAYS}일 이상)"
    fi
    
    log "=========================================="
    log "백업 완료: ${compressed_file_local}"
    log "=========================================="
    
    # Slack 알림: 백업 완료 (각 정보를 별도 필드로 전송)
    send_slack_notification_with_fields "success" "백업 완료" \
        "파일" "${backup_filename}.gz" \
        "원본 크기" "${file_size}" \
        "압축 크기" "${compressed_size}" \
        "저장 위치" "${compressed_file_local}"
    
    return 0
}

# 메인 실행
main() {
    log "백업 스크립트 시작"
    
    # 필수 명령어 확인
    if ! command -v ssh >/dev/null 2>&1; then
        error_exit "ssh가 설치되어 있지 않습니다. 설치가 필요합니다."
    fi
    
    if ! command -v gzip >/dev/null 2>&1; then
        error_exit "gzip이 설치되어 있지 않습니다."
    fi
    
    if ! command -v curl >/dev/null 2>&1; then
        log "WARNING: curl이 설치되어 있지 않습니다. Slack 알림이 작동하지 않습니다."
    fi
    
    # Azure VM 연결 테스트
    if ! test_azure_connection; then
        error_exit "Azure VM 연결 실패. SSH 키 파일과 연결 정보를 확인하세요."
    fi
    
    # 백업 실행
    if backup_database; then
        log "백업 프로세스 성공적으로 완료"
        exit 0
    else
        error_exit "백업 프로세스 실패"
    fi
}

# 스크립트 실행
main "$@"
