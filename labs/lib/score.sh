PASSING_SCORE=66

score_task() {
  local number=$1
  CLUSTER="$(task_cluster "$number")" WORK="$HOME_DIR/$number" bash -c '
    set -uo pipefail
    cd "$WORK"
    source "$1"
    source "$2"
    printf "%s %s\n" "$EARNED" "$TOTAL"
  ' task "$ROOT/labs/lib/task.sh" "$(task_dir "$number")/check.sh"
}

score_tasks() {
  local number earned total sum=0 max=0 code="" log
  log="$(mktemp)"
  for number in "$@"; do
    read -r earned total <<<"$(score_task "$number" 2>"$log")"
    printf 'Task %s  %s/%s  %s\n' "$number" "${earned:-0}" "${total:-0}" "$(task_title "$number")"
    cat "$log"
    sum=$((sum + ${earned:-0}))
    max=$((max + ${total:-0}))
    code="$code,$number=${earned:-0}"
  done
  rm -f "$log"
  printf '\nScore: %s of %s points. The passing score of a full exam is %s%%.\n' "$sum" "$max" "$PASSING_SCORE"
  printf 'Result code: %s-%s:%s\n' "$EXAM" "$MOCK" "${code#,}"
}
