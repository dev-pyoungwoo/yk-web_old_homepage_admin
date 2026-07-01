#!/usr/bin/env bash
set -Eeuo pipefail

########################################
# Config
########################################
REPO_DIR="/data/homepage"
APPS_DIR="$REPO_DIR/apps"
JSON_DIR="$REPO_DIR/packages/json/src"
SRC_UPLOAD_DIR="/data/upload_file"
LOCK_FILE="/tmp/sync-data.lock"

# mktemp 작업 디렉터리: 루트(/) 가득 차면 /tmp에서 jq/curl이 ENOSPC로 실패할 수 있음.
# 다른 경로 쓸 때: export SYNC_DATA_TMPDIR=/원하는/경로
# 최소 여유: SYNC_DATA_MIN_FREE_MB (기본 256MiB 미만이면 시작 전 종료)
# 기본값 /data/tmp: 이 VM은 /data에 여유 디스크가 있음(환경변수로 덮어쓰기 가능)
SYNC_DATA_TMPDIR="${SYNC_DATA_TMPDIR:-/data/tmp}"
SYNC_DATA_MIN_FREE_MB="${SYNC_DATA_MIN_FREE_MB:-256}"

BRANCHES=("dev" "live")
APPS=("brand" "crime" "divorce" "civil" "assault" "inherit" "drug" "traffic" "school" "estate" "regeneration" "military" "medical")

BLOG_API_URL="https://api.yklawfirm.co.kr/v1/board/json?commonGroupType=BLOG"
BROADCAST_API_URL="https://api.yklawfirm.co.kr/v1/board/json?commonGroupType=MEDIA_NEWS"
YOUTUBE_API_URL="https://api.yklawfirm.co.kr/v1/youtube"

SLACK_WEBHOOK_URL="${SLACK_WEBHOOK_URL:-}"

########################################
# Globals
########################################
TMP_DIR=""
START_TS="$(date +%s)"
HOSTNAME_NOW="$(hostname)"
DIFF_SUMMARY=""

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

# 큰 JSON 다운로드용: 조기 끊김(curl 18 CURLE_PARTIAL_FILE)·일시 네트워크 오류에 재시도
curl_fetch_json() {
  local label="$1"
  local url="$2"
  local out="$3"
  local max="${CURL_FETCH_MAX_ATTEMPTS:-5}"
  local i err errfile
  errfile="${TMP_DIR}/.curl-${label}.err"
  for ((i = 1; i <= max; i++)); do
    # --http1.1: 일부 프록시/HTTP2에서 조기 끊김(curl 18)이 나는 경우 완화
    # if/fi 바깥에서 err=$? 하면 $?가 0으로 바뀌는 경우가 있음 → else 안에서만 캡처
    if curl -fsSL \
      --http1.1 \
      --connect-timeout "${CURL_CONNECT_TIMEOUT:-30}" \
      --max-time "${CURL_MAX_TIME_SECONDS:-900}" \
      --compressed \
      "$url" -o "$out" 2>"$errfile"; then
      rm -f "$errfile"
      return 0
    else
      err=$?
    fi
    log "WARNING: ${label} 다운로드 실패 (exit=${err}, 시도 ${i}/${max})"
    [[ -s "$errfile" ]] && log "curl: $(head -c 400 "$errfile" | tr '\n' ' ')"
    rm -f "$out"
    ((i < max)) && sleep $((i * 3))
  done
  rm -f "$errfile"
  log "ERROR: ${label} 다운로드 ${max}회 시도 후 실패 (마지막 exit=${err}) url=${url}"
  return "$err"
}

send_slack() {
  [[ -n "$SLACK_WEBHOOK_URL" ]] || return 0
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
  send_slack "❌ [sync-data] 실패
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

mkdir -p "$SYNC_DATA_TMPDIR" || {
  log "ERROR: 임시 디렉터리를 만들 수 없음: $SYNC_DATA_TMPDIR"
  exit 1
}

# 큰 JSON 다운로드·jq 처리에 필요한 최소 여유 (같은 파일시스템 기준)
_min_kb=$((SYNC_DATA_MIN_FREE_MB * 1024))
_avail_kb="$(df -Pk "$SYNC_DATA_TMPDIR" 2>/dev/null | awk 'END{print $4}')"
if [[ -n "$_avail_kb" ]] && [[ "$_avail_kb" =~ ^[0-9]+$ ]] && ((_avail_kb < _min_kb)); then
  log "ERROR: 디스크 여유 부족 (경로: $SYNC_DATA_TMPDIR, 가용 약 $((_avail_kb / 1024))MiB, 필요 ≥ ${SYNC_DATA_MIN_FREE_MB}MiB). 로그의 jq/curl ENOSPC와 동일 원인일 수 있음. 공간 확보 또는 SYNC_DATA_TMPDIR을 여유 파티션으로 설정하세요."
  exit 1
fi

TMP_DIR="$(mktemp -d -p "$SYNC_DATA_TMPDIR" sync-data.XXXXXX)" || {
  log "ERROR: mktemp 실패 (dir=$SYNC_DATA_TMPDIR)"
  exit 1
}
if [[ -n "$_avail_kb" ]] && [[ "$_avail_kb" =~ ^[0-9]+$ ]]; then
  log "임시 작업 경로: $TMP_DIR (풀=$SYNC_DATA_TMPDIR, df 가용≈$((_avail_kb / 1024))MiB)"
else
  log "임시 작업 경로: $TMP_DIR (풀=$SYNC_DATA_TMPDIR, df 스킵)"
fi

send_slack "🚀 [sync-data] 시작
- 서버: ${HOSTNAME_NOW}
- 경로: ${REPO_DIR}
- 브랜치: ${BRANCHES[*]}
- 시각: $(date '+%Y-%m-%d %H:%M:%S')"

########################################
# API snapshot (once)
########################################
fetch_snapshot() {
  log "Fetching blog.json ..."
  curl_fetch_json "blog" "$BLOG_API_URL" "$TMP_DIR/blog.raw.json"
  jq '
    if type=="array" then .
    elif type=="object" and (.data|type=="array") then .data
    else []
    end
  ' "$TMP_DIR/blog.raw.json" > "$TMP_DIR/blog.json"
  jq -e 'type=="array"' "$TMP_DIR/blog.json" >/dev/null

  log "Fetching broadcast.json ..."
  curl_fetch_json "broadcast" "$BROADCAST_API_URL" "$TMP_DIR/broadcast.raw.json"
  jq '
    if type=="array" then .
    elif type=="object" and (.data|type=="array") then .data
    else []
    end
  ' "$TMP_DIR/broadcast.raw.json" > "$TMP_DIR/broadcast.json"
  jq -e 'type=="array"' "$TMP_DIR/broadcast.json" >/dev/null

  log "Fetching youtube.json (raw response as-is) ..."
  curl_fetch_json "youtube" "$YOUTUBE_API_URL" "$TMP_DIR/youtube.raw.json"
  # youtube는 응답 구조 그대로 저장
  jq '.' "$TMP_DIR/youtube.raw.json" > "$TMP_DIR/youtube.json"

}

########################################
# JSON diff (added / deleted / modified counts)
# Usage: json_array_diff <old_file> <new_file> <key_field>
#   key_field: e.g. boardSeq, id (optional; if empty, only length diff)
# Output: "added deleted modified" (space-separated)
########################################
json_array_diff() {
  local old_file="$1"
  local new_file="$2"
  local key_field="${3:-}"

  if [[ ! -f "$old_file" ]]; then
    # 처음 배포 시 등 이전 파일 없음 → 전부 추가
    local new_len
    new_len="$(jq 'length' "$new_file")"
    echo "${new_len} 0 0"
    return
  fi

  if [[ -z "$key_field" ]]; then
    # 키 없으면 길이만 비교 (추가/삭제만, 수정은 0)
    local old_len new_len
    old_len="$(jq 'length' "$old_file")"
    new_len="$(jq 'length' "$new_file")"
    local added=0 deleted=0
    if (( new_len > old_len )); then
      added=$(( new_len - old_len ))
    else
      deleted=$(( old_len - new_len ))
    fi
    echo "${added} ${deleted} 0"
    return
  fi

  jq -rnc \
    --slurpfile old "$old_file" \
    --slurpfile new "$new_file" \
    --arg key "$key_field" '
    ($old[0] | length) as $old_len |
    ($new[0] | length) as $new_len |
    (($old[0] | map(.[$key]?) | map(select(. != null)) | unique) // []) as $old_ids |
    (($new[0] | map(.[$key]?) | map(select(. != null)) | unique) // []) as $new_ids |
    ($old[0] | map(select(.[$key] != null)) | map({key: (.[$key] | tostring), value: .}) | from_entries // {}) as $old_by |
    ($new[0] | map(select(.[$key] != null)) | map({key: (.[$key] | tostring), value: .}) | from_entries // {}) as $new_by |
    ($old_ids - $new_ids | length) as $deleted |
    ($new_ids - $old_ids | length) as $added |
    (($old_ids | map(select(. as $id | $new_ids | index($id) != null))) | map(select(($old_by[(. | tostring)] | tostring) != ($new_by[(. | tostring)] | tostring))) | length) as $modified |
    (if ($added == 0 and $deleted == 0 and $modified == 0) and ($old_len != $new_len) then
       (if $new_len > $old_len then [$new_len - $old_len, 0, 0] else [0, $old_len - $new_len, 0] end)
     elif ($added == 0 and $deleted == 0 and $modified == 0) and (($old[0] | tostring) != ($new[0] | tostring)) then
       [0, 0, 1]
     else [$added, $deleted, $modified] end) | @tsv
  '
}

# youtube.json은 구조가 객체일 수 있음 → .data 배열만 비교
json_youtube_diff() {
  local old_file="$1"
  local new_file="$2"
  local key_field="${3:-id}"

  local old_arr="$TMP_DIR/yt_old.json"
  local new_arr="$TMP_DIR/yt_new.json"
  if [[ -f "$old_file" ]]; then
    jq 'if type=="array" then . elif .data|type=="array" then .data else [] end' "$old_file" 2>/dev/null > "$old_arr" || echo "[]" > "$old_arr"
  else
    echo "[]" > "$old_arr"
  fi
  jq 'if type=="array" then . elif .data|type=="array" then .data else [] end' "$new_file" 2>/dev/null > "$new_arr" || echo "[]" > "$new_arr"
  json_array_diff "$old_arr" "$new_arr" "$key_field"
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

# API 스냅샷·upload_file을 작업 트리에 반영 (커밋 전 git add 포함)
apply_sync_to_worktree() {
  cp -f "$TMP_DIR/blog.json" "$JSON_DIR/blog.json"
  cp -f "$TMP_DIR/broadcast.json" "$JSON_DIR/broadcast.json"
  cp -f "$TMP_DIR/youtube.json" "$JSON_DIR/youtube.json"
  sync_upload_file_to_apps
  git add \
    packages/json/src/blog.json \
    packages/json/src/broadcast.json \
    packages/json/src/youtube.json \
    apps/*/public/upload_file
}

commit_sync_if_changed() {
  if git diff --cached --quiet; then
    return 1
  fi
  git commit -m "chore: sync upload_file and api json ($(date '+%Y-%m-%d %H:%M:%S'))"
  return 0
}

# push 거절 시 로컬 커밋을 버리고 origin을 기준으로 동기화 내용만 다시 올림 (원격 최우선)
push_with_remote_priority() {
  local branch="$1"
  local max="${GIT_PUSH_MAX_ATTEMPTS:-3}"
  local attempt push_out

  GIT_TERMINAL_PROMPT=0
  for ((attempt = 1; attempt <= max; attempt++)); do
    if push_out="$(git push origin "$branch" 2>&1)"; then
      [[ -n "$push_out" ]] && log "git push: $push_out"
      log "Pushed '$branch' successfully"
      return 0
    fi

    if [[ "$push_out" == *"rejected"* ]] || [[ "$push_out" == *"fetch first"* ]] || [[ "$push_out" == *"non-fast-forward"* ]]; then
      log "WARNING: push rejected — 원격 우선으로 origin/$branch에 맞춘 뒤 재적용 (${attempt}/${max})"
      git fetch origin "$branch"
      git reset --hard "origin/$branch"
      git clean -fd
      apply_sync_to_worktree
      if git diff --cached --quiet; then
        log "원격 기준으로 반영할 변경 없음 ('$branch')"
        return 0
      fi
      git commit -m "chore: sync upload_file and api json ($(date '+%Y-%m-%d %H:%M:%S'))"
      continue
    fi

    log "ERROR: git push failed for '$branch': $push_out"
    send_slack "❌ [sync-data] git push 실패
- 서버: ${HOSTNAME_NOW}
- 브랜치: ${branch}
- 경로: ${REPO_DIR}
- 원인(아래 Git 메시지 참고): ${push_out}
- 시각: $(date '+%Y-%m-%d %H:%M:%S')"
    return 1
  done

  log "ERROR: push failed after ${max} remote-first retries on '$branch'"
  send_slack "❌ [sync-data] git push 실패 (원격 우선 ${max}회 재시도 후)
- 서버: ${HOSTNAME_NOW}
- 브랜치: ${branch}
- 경로: ${REPO_DIR}
- 시각: $(date '+%Y-%m-%d %H:%M:%S')"
  return 1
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

  # 첫 브랜치에서만 이전 JSON과 새 스냅샷 비교 → Slack용 요약
  if [[ -z "${DIFF_SUMMARY:-}" ]]; then
    log "Computing JSON diff for Slack summary ..."
    local added deleted modified
    DIFF_SUMMARY="JSON 변경 요약:\n"

    local any_change=0
    # blog / broadcast: boardSeq, youtube: .data 배열 기준
    for name in blog broadcast; do
      local key="boardSeq"
      local old_f="$JSON_DIR/$name.json"
      local new_f="$TMP_DIR/$name.json"

      read -r added deleted modified <<< "$(json_array_diff "$old_f" "$new_f" "$key")"
      if (( added != 0 || deleted != 0 || modified != 0 )); then
        any_change=1
        DIFF_SUMMARY="${DIFF_SUMMARY}- ${name}.json\n  - 추가: ${added}\n  - 삭제: ${deleted}\n  - 수정: ${modified}\n"
      fi
    done

    # youtube: 구조가 다를 수 있음
    read -r added deleted modified <<< "$(json_youtube_diff "$JSON_DIR/youtube.json" "$TMP_DIR/youtube.json" "id")"
    if (( added != 0 || deleted != 0 || modified != 0 )); then
      any_change=1
      DIFF_SUMMARY="${DIFF_SUMMARY}- youtube.json\n  - 추가: ${added}\n  - 삭제: ${deleted}\n  - 수정: ${modified}\n"
    fi

    if (( any_change == 0 )); then
      DIFF_SUMMARY="${DIFF_SUMMARY}- 모든 JSON에서 추가/삭제/수정된 항목이 없습니다.\n"
    fi
  fi

  apply_sync_to_worktree

  if ! commit_sync_if_changed; then
    log "No changes to commit on '$branch'"
    return 0
  fi

  push_with_remote_priority "$branch" || exit 1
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

send_slack "✅ [sync-data] 완료
- 서버: ${HOSTNAME_NOW}
- 경로: ${REPO_DIR}
- 브랜치: ${BRANCHES[*]}
- 소요시간: ${ELAPSED_SEC}s
- 시각: $(date '+%Y-%m-%d %H:%M:%S')
$(echo -e "${DIFF_SUMMARY:-}")"
