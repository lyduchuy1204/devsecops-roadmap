fail() {
  printf 'error: %s\n' "$1" >&2
  exit 1
}

need() {
  local tool
  for tool in "$@"; do
    command -v "$tool" >/dev/null 2>&1 || fail "$tool is not installed. See labs/README.md"
  done
}

find_mock() {
  local dir
  for dir in "$ROOT"/content/*/exams/"$1/$2"; do
    [[ -f "$dir/mock.json" ]] && printf '%s\n' "$dir" && return
  done
  fail "mock exam \"$1 $2\" does not exist"
}

task_dir() {
  local dir
  dir="$(printf '%s/%02d-' "$MOCK_DIR" "$1")"
  set -- "$dir"*/
  [[ -d "$1" ]] || fail "task ${dir##*/} does not exist"
  printf '%s\n' "${1%/}"
}

task_title() {
  sed -n 's/^title: *//p' "$(task_dir "$1")/en.mdx" | head -n 1
}

task_cluster() {
  sed -n 's/.*"cluster": *"\([^"]*\)".*/\1/p' "$(task_dir "$1")/task.json"
}

select_tasks() {
  if [[ $# -gt 0 ]]; then
    local number
    for number in "$@"; do
      [[ "$number" =~ ^[1-9][0-9]*$ ]] || fail "\"$number\" is not a task number"
      task_dir "$number" >/dev/null
      printf '%s\n' "$number"
    done
    return
  fi
  local dir name
  for dir in "$MOCK_DIR"/[0-9]*/; do
    name="$(basename "$dir")"
    printf '%s\n' "$((10#${name%%-*}))"
  done
}

run_task_script() {
  local number=$1 script=$2 cluster
  cluster="$(task_cluster "$number")"
  (
    cd "$HOME_DIR/$number"
    CLUSTER="$cluster" WORK="$HOME_DIR/$number" bash -c '
      set -uo pipefail
      source "$1"
      source "$2"
    ' task "$ROOT/labs/lib/task.sh" "$(task_dir "$number")/$script"
  )
}
