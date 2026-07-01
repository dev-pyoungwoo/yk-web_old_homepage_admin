# MariaDB 백업 설정 가이드

## 개요

- **백업 실행 위치**: 내부망 Ubuntu (192.168.0.237)
- **사용자 계정**: `data` (superuser 권한 불필요)
- **데이터베이스 서버**: Azure VM Ubuntu (20.214.16.250)
- **데이터베이스**: YK
- **백업 저장 위치**: 내부망 Ubuntu의 `~/backups/homepage/data`
- **SSH 키**: `~/backups/key/azure_key.pem`

**이 스크립트는 내부망 Ubuntu에서 실행되며, Azure VM에 접속하여 데이터베이스를 백업합니다.**

---

## 1단계: SSH 키 파일 준비

**내부망 Ubuntu(192.168.0.237)의 `data` 계정에서:**

```bash
# 1. SSH 키 파일 위치 확인
ls -la ~/backups/key/azure_key.pem

# 2. SSH 키 파일 권한 설정 (중요!)
chmod 600 ~/backups/key/azure_key.pem

# 3. 권한 확인
ls -la ~/backups/key/azure_key.pem
# 출력: -rw------- (600 권한이어야 함)
```

---

## 2단계: Azure VM 연결 테스트

**내부망 Ubuntu에서:**

```bash
# SSH 키를 사용하여 Azure VM에 접속 테스트
ssh -i ~/backups/key/azure_key.pem azure@20.214.16.250 'echo "연결 성공!"'
```

**성공하면:**

```
연결 성공!
```

**실패하면:**

- SSH 키 파일 경로 확인
- SSH 키 파일 권한 확인 (600)
- Azure VM의 IP 주소 확인
- 네트워크 연결 확인: `ping 20.214.16.250`

---

## 3단계: 필수 패키지 확인

**내부망 Ubuntu에서:**

일반적으로 다음 패키지들이 이미 설치되어 있습니다:

- `openssh-client` (SSH 클라이언트)
- `gzip` (압축 도구)
- `curl` (Slack 알림용, 선택사항)

**설치가 필요한 경우 (superuser 권한 필요):**

```bash
# 관리자에게 요청하거나, 이미 설치되어 있는지 확인
which ssh gzip curl
```

---

## 4단계: 백업 스크립트 설정

**내부망 Ubuntu에서:**

```bash
# 1. old-homepage-admin 프로젝트 디렉토리로 이동
cd /path/to/old-homepage-admin

# 2. 백업 스크립트 실행 권한 확인
chmod +x scripts/backup-db.sh

# 3. SSH 키 파일 경로 확인
# backup-db.sh에서 AZURE_KEY 변수 확인 (기본값: ~/backups/key/azure_key.pem)
```

**backup-db.sh 스크립트의 설정 (이미 설정됨):**

- `AZURE_SERVER="20.214.16.250"` ✅
- `AZURE_USER="azure"` ✅
- `AZURE_KEY="~/backups/key/azure_key.pem"` ✅ (환경 변수로 변경 가능)
- `DB_HOST="127.0.0.1"` ✅ (Azure VM 내부에서 접속)
- `DB_NAME="YK"` ✅
- `DB_USER="yklawfirm"` ✅
- `BACKUP_LOCAL_DIR="$HOME/backups/homepage/data"` ✅

---

## 5단계: 수동 백업 테스트

**내부망 Ubuntu에서:**

```bash
# 1. SSH 키 파일 경로를 환경 변수로 설정 (선택사항, 기본값 사용 가능)
export AZURE_KEY="~/backups/key/azure_key.pem"
# 또는 절대 경로: export AZURE_KEY="/home/data/backups/key/azure_key.pem"

# 2. 백업 실행
bash scripts/backup-db.sh
```

**예상 출력:**

```
[2026-02-09 14:00:00] 백업 스크립트 시작
[2026-02-09 14:00:00] Azure VM 연결 테스트 중...
[2026-02-09 14:00:01] ✅ Azure VM 연결 성공
[2026-02-09 14:00:01] ==========================================
[2026-02-09 14:00:01] 데이터베이스 백업 시작: YK@20.214.16.250
[2026-02-09 14:00:01] ==========================================
[2026-02-09 14:00:02] Azure VM에서 데이터베이스 덤프 생성 중...
[2026-02-09 14:00:06] 덤프 생성 및 다운로드 완료: /home/data/backups/homepage/data/YK_backup_20260209_140000.sql
[2026-02-09 14:00:06] 덤프 파일 크기: 50M
[2026-02-09 14:00:07] 백업 파일 압축 중...
[2026-02-09 14:00:08] 압축 완료: /home/data/backups/homepage/data/YK_backup_20260209_140000.sql.gz
[2026-02-09 14:00:08] 압축 후 파일 크기: 10M
[2026-02-09 14:00:08] ==========================================
[2026-02-09 14:00:08] 백업 완료
```

**백업 파일 확인:**

```bash
ls -lh ~/backups/homepage/data/
```

---

## 6단계: 자동 백업 설정 (매일 새벽 3시)

**내부망 Ubuntu에서:**

```bash
cd /path/to/old-homepage-admin
bash scripts/setup-backup-cron.sh
```

**확인:**

```bash
crontab -l
```

**예상 출력:**

```
0 3 * * * /path/to/scripts/backup-db.sh >> /home/data/logs/backup/backup-cron.log 2>&1
```

**Cron 작업에 환경 변수 추가 (필요한 경우):**

```bash
crontab -e
# 다음 내용 추가 (필요한 경우):
AZURE_KEY=~/backups/key/azure_key.pem
0 3 * * * /path/to/scripts/backup-db.sh >> /home/data/logs/backup/backup-cron.log 2>&1
```

---

## 백업 파일 위치

- **내부망 Ubuntu**: `~/backups/homepage/data/YK_backup_YYYYMMDD_HHMMSS.sql.gz`
- **로그**: `~/logs/backup/backup-db.log`
- **Cron 로그**: `~/logs/backup/backup-cron.log`

---

## 수동 백업 실행

언제든지 수동으로 백업을 실행할 수 있습니다:

```bash
# SSH 키 경로 설정 (선택사항, 기본값 사용 가능)
export AZURE_KEY="~/backups/key/azure_key.pem"

# 백업 실행
bash /path/to/old-homepage-admin/scripts/backup-db.sh
```

---

## 환경 변수 설정

**영구적으로 설정하려면:**

```bash
# ~/.bashrc 또는 ~/.profile에 추가
export AZURE_KEY="~/backups/key/azure_key.pem"
export SLACK_WEBHOOK_URL="https://hooks.slack.com/services/..."

# 적용
source ~/.bashrc
```

---

## 문제 해결

### SSH 키 인증 실패

```bash
# SSH 키 파일 권한 확인
ls -la ~/backups/key/azure_key.pem
# 600 권한이어야 함

# 권한 수정
chmod 600 ~/backups/key/azure_key.pem

# 연결 테스트
ssh -i ~/backups/key/azure_key.pem azure@20.214.16.250 'echo "테스트"'
```

### Azure VM 연결 실패

```bash
# 상세 로그로 확인
ssh -i ~/backups/key/azure_key.pem -v azure@20.214.16.250

# 네트워크 연결 확인
ping 20.214.16.250
```

### 백업 실패

```bash
# 로그 확인
tail -f ~/logs/backup/backup-db.log

# Azure VM에서 데이터베이스 연결 테스트
ssh -i ~/backups/key/azure_key.pem azure@20.214.16.250 \
  "export MYSQL_PWD='yklawfirm~!25@#' && mysql -h 127.0.0.1 -u yklawfirm -e 'SELECT 1;'"
```

### Slack 알림이 오지 않음

```bash
# curl 설치 확인
which curl

# 수동 테스트
curl -X POST -H 'Content-type: application/json' \
  --data '{"text":"테스트"}' \
  "$SLACK_WEBHOOK_URL"
```

### 백업 파일이 비어있음

```bash
# Azure VM에서 mysqldump가 정상 작동하는지 확인
ssh -i ~/backups/key/azure_key.pem azure@20.214.16.250 \
  "export MYSQL_PWD='yklawfirm~!25@#' && mysqldump -h 127.0.0.1 -u yklawfirm YK > /tmp/test.sql && ls -lh /tmp/test.sql"
```

---

## Cron 작업 관리

```bash
# Cron 작업 확인
crontab -l

# Cron 작업 수정
crontab -e

# Cron 작업 삭제
crontab -r

# Cron 로그 확인
tail -f ~/logs/backup/backup-cron.log
```

---

## 완료 체크리스트

- [ ] SSH 키 파일(~/backups/key/azure_key.pem) 준비 완료
- [ ] SSH 키 파일 권한 설정 완료 (600)
- [ ] Azure VM 연결 테스트 성공
- [ ] 수동 백업 테스트 성공
- [ ] 자동 백업 설정 완료
- [ ] Slack 알림 확인 완료

---

## 중요 사항

1. **이 스크립트는 내부망 Ubuntu(192.168.0.237)의 `data` 계정에서 실행됩니다**
2. **superuser 권한이 필요하지 않습니다**
3. **SSH 키 파일(~/backups/key/azure_key.pem)이 필요합니다**
4. **백업 파일은 내부망 Ubuntu의 ~/backups/homepage/data에 저장됩니다**
5. **Azure VM에 SSH 접속하여 데이터베이스를 백업합니다**
6. **데이터베이스 접속은 Azure VM 내부에서 localhost로 접속합니다**

---

## 백업 프로세스 설명

1. **내부망 Ubuntu**에서 `backup-db.sh` 실행
2. SSH를 통해 **Azure VM**에 접속
3. Azure VM에서 `mysqldump` 실행하여 데이터베이스 덤프 생성
4. 덤프 결과를 SSH를 통해 **내부망 Ubuntu**로 다운로드
5. 내부망 Ubuntu에서 덤프 파일 압축 (gzip)
6. 압축된 파일을 `~/backups/homepage/data`에 저장
7. Slack 알림 전송

---

## 보안 고려사항

- SSH 키 파일 권한은 반드시 600으로 설정하세요
- 백업 파일에는 민감한 데이터가 포함될 수 있으므로 적절한 권한으로 보관하세요
- 오래된 백업 파일은 자동으로 삭제됩니다 (기본 30일)
