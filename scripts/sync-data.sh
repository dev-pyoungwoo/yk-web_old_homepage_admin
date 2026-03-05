#!/usr/bin/env bash
set -Eeuo pipefail

########################################
# Config
########################################
REPO_DIR="/data/homepage"
APPS_DIR="$REPO_DIR/apps"
JSON_DIR="$REPO_DIR/packages/json/src"
SRC_UPLOAD_DIR="/data/upload_file"
LOCK_FILE="/tmp/sync-assets-and-json.lock"

BRANCHES=("dev" "live")
APPS=("brand" "crime" "divorce" "civil" "assault" "inherit" "drug" "traffic" "school")

BLOG_API_URL="https://api.yklawfirm.co.kr/v1/board/json?commonGroupType=BLOG"
BROADCAST_API_URL="https://api.yklawfirm.co.kr/v1/board/json?commonGroupType=MEDIA_NEWS"
YOUTUBE_API_URL="https://api.yklawfirm.co.kr/v1/youtube"
LAWYER_API_URL="https://api.yklawfirm.co.kr/v1/lawyer"

SLACK_WEBHOOK_URL=""

########################################
# Globals
########################################
TMP_DIR=""
START_TS="$(date +%s)"
HOSTNAME_NOW="$(hostname)"

########################################
# Utils
########################################
log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*"
}

need_cmd() {
  command -v "$1" >/dev/null 2>&1 || {
    echo "[ERROR] '$1' not found"
    exit 1
  }
}

send_slack() {
  local message="$1"
  local payload
  payload="$(jq -nc --arg text "$message" '{text: $text}')"
  curl -fsSL -X POST \
    -H "Content-Type: application/json" \
    --data "$payload" \
    "$SLACK_WEBHOOK_URL" >/dev/null || true
}

cleanup() {
  if [[ -n "${TMP_DIR:-}" && -d "${TMP_DIR:-}" ]]; then
    rm -rf "$TMP_DIR"
  fi
}

on_error() {
  local exit_code=$?
  local line_no="${1:-unknown}"
  local cmd="${2:-unknown}"

  log "ERROR at line $line_no: $cmd (exit=$exit_code)"
  send_slack "❌ [sync-assets-and-json] 실패
- 서버: ${HOSTNAME_NOW}
- 경로: ${REPO_DIR}
- 라인: ${line_no}
- 명령: ${cmd}
- exit code: ${exit_code}
- 시각: $(date '+%Y-%m-%d %H:%M:%S')"
  exit "$exit_code"
}

trap 'on_error "$LINENO" "$BASH_COMMAND"' ERR
trap cleanup EXIT

########################################
# Pre-check
########################################
need_cmd git
need_cmd rsync
need_cmd curl
need_cmd jq
need_cmd flock

[[ -d "$REPO_DIR/.git" ]] || { echo "[ERROR] Not a git repo: $REPO_DIR"; exit 1; }
[[ -d "$APPS_DIR" ]] || { echo "[ERROR] Missing apps dir: $APPS_DIR"; exit 1; }
[[ -d "$JSON_DIR" ]] || { echo "[ERROR] Missing json dir: $JSON_DIR"; exit 1; }
[[ -d "$SRC_UPLOAD_DIR" ]] || { echo "[ERROR] Missing upload source: $SRC_UPLOAD_DIR"; exit 1; }

exec 9>"$LOCK_FILE"
if ! flock -n 9; then
  log "Another process is already running. Exit."
  exit 0
fi

TMP_DIR="$(mktemp -d)"

send_slack "🚀 [sync-assets-and-json] 시작
- 서버: ${HOSTNAME_NOW}
- 경로: ${REPO_DIR}
- 브랜치: ${BRANCHES[*]}
- 시각: $(date '+%Y-%m-%d %H:%M:%S')"

########################################
# API snapshot (once)
########################################
fetch_snapshot() {
  log "Fetching blog.json ..."
  curl -fsSL "$BLOG_API_URL" -o "$TMP_DIR/blog.raw.json"
  jq '
    if type=="array" then .
    elif type=="object" and (.data|type=="array") then .data
    else []
    end
  ' "$TMP_DIR/blog.raw.json" > "$TMP_DIR/blog.json"
  jq -e 'type=="array"' "$TMP_DIR/blog.json" >/dev/null

  log "Fetching broadcast.json ..."
  curl -fsSL "$BROADCAST_API_URL" -o "$TMP_DIR/broadcast.raw.json"
  jq '
    if type=="array" then .
    elif type=="object" and (.data|type=="array") then .data
    else []
    end
  ' "$TMP_DIR/broadcast.raw.json" > "$TMP_DIR/broadcast.json"
  jq -e 'type=="array"' "$TMP_DIR/broadcast.json" >/dev/null

  log "Fetching youtube.json (raw response as-is) ..."
  curl -fsSL "$YOUTUBE_API_URL" -o "$TMP_DIR/youtube.raw.json"
  # youtube는 응답 구조 그대로 저장
  jq '.' "$TMP_DIR/youtube.raw.json" > "$TMP_DIR/youtube.json"

  log "Fetching lawyers.json (.data array only) ..."
  curl -fsSL "$LAWYER_API_URL" -o "$TMP_DIR/lawyers.raw.json"
  jq '
    if type=="object" and (.data|type=="array") then .data
    else []
    end
  ' "$TMP_DIR/lawyers.raw.json" > "$TMP_DIR/lawyers.json"
  jq -e 'type=="array"' "$TMP_DIR/lawyers.json" >/dev/null
}

########################################
# upload_file sync (changed/new only)
########################################
sync_upload_file_to_apps() {
  for app in "${APPS[@]}"; do
    local public_dir="$APPS_DIR/$app/public"
    local target_dir="$public_dir/upload_file"

    [[ -d "$public_dir" ]] || { log "Skip $app (no public dir)"; continue; }
    mkdir -p "$target_dir"

    # 변경/추가만 반영, 삭제 안 함
    rsync -a --checksum --itemize-changes "$SRC_UPLOAD_DIR"/ "$target_dir"/

    log "Synced upload_file -> $target_dir"
  done
}

########################################
# Branch process
########################################
process_branch() {
  local branch="$1"
  log "=== Processing branch: $branch ==="

  cd "$REPO_DIR"
  git fetch origin "$branch"

  if git show-ref --verify --quiet "refs/heads/$branch"; then
    git checkout "$branch"
  else
    git checkout -b "$branch" "origin/$branch"
  fi

  git reset --hard "origin/$branch"
  git clean -fd

  # JSON apply
  cp -f "$TMP_DIR/blog.json" "$JSON_DIR/blog.json"
  cp -f "$TMP_DIR/broadcast.json" "$JSON_DIR/broadcast.json"
  cp -f "$TMP_DIR/youtube.json" "$JSON_DIR/youtube.json"
  cp -f "$TMP_DIR/lawyers.json" "$JSON_DIR/lawyers.json"

  # upload_file apply
  sync_upload_file_to_apps

  # stage
  git add \
    packages/json/src/blog.json \
    packages/json/src/broadcast.json \
    packages/json/src/youtube.json \
    packages/json/src/lawyers.json \
    apps/*/public/upload_file

  if git diff --cached --quiet; then
    log "No changes to commit on '$branch'"
    return 0
  fi

  git commit -m "chore: sync upload_file and api json ($(date '+%Y-%m-%d %H:%M:%S'))"
  git push origin "$branch"

  log "Pushed '$branch' successfully"
}

########################################
# Main
########################################
log "Job started"
fetch_snapshot

for b in "${BRANCHES[@]}"; do
  process_branch "$b"
done

ELAPSED_SEC="$(( $(date +%s) - START_TS ))"
log "Job finished (${ELAPSED_SEC}s)"

send_slack "✅ [sync-assets-and-json] 완료
- 서버: ${HOSTNAME_NOW}
- 경로: ${REPO_DIR}
- 브랜치: ${BRANCHES[*]}
- 소요시간: ${ELAPSED_SEC}s
- 시각: $(date '+%Y-%m-%d %H:%M:%S')"