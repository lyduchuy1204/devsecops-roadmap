#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$ROOT/labs/lib/common.sh"
source "$ROOT/labs/lib/cluster.sh"
source "$ROOT/labs/lib/score.sh"

usage() {
  cat <<'TEXT'
Usage: labs/exam.sh <command> <exam> <mock> [task ...]

  start   create the clusters and the starting state of the tasks
  check   score your work
  stop    delete the clusters and the working folder

Examples:
  labs/exam.sh start cka mock-1
  labs/exam.sh start cka mock-1 3 5
  labs/exam.sh check cka mock-1
  labs/exam.sh check cka mock-1 5
  labs/exam.sh stop cka mock-1
TEXT
}

start() {
  need docker kind kubectl helm
  docker info >/dev/null 2>&1 || fail "Docker is not running"
  [[ ! -e "$HOME_DIR" ]] || fail "$HOME_DIR exists. Run \"labs/exam.sh stop $EXAM $MOCK\" first"

  local tasks clusters cluster number
  tasks="$(select_tasks "$@")"
  clusters="$(clusters_of $tasks)"
  for cluster in $clusters; do
    cluster_exists "$cluster" && fail "a kind cluster with the name \"$cluster\" exists. Delete or rename it first"
  done

  mkdir -p "$HOME_DIR"
  : >"$STATE_FILE"
  for cluster in $clusters; do
    create_cluster "$cluster"
  done
  for number in $tasks; do
    printf 'Task %s: prepare the starting state\n' "$number"
    mkdir -p "$HOME_DIR/$number"
    run_task_script "$number" setup.sh || fail "the starting state of task $number is not complete. Run stop, then start"
    printf 'task %s\n' "$number" >>"$STATE_FILE"
  done
  printf '\nThe lab is ready. Start your timer and open the first task.\n'
}

check() {
  need docker kubectl helm
  [[ -f "$STATE_FILE" ]] || fail "the lab is not running. Run \"labs/exam.sh start $EXAM $MOCK\" first"
  if [[ $# -eq 0 ]]; then
    set -- $(sed -n 's/^task //p' "$STATE_FILE")
  fi
  score_tasks "$@"
}

stop() {
  need kind
  [[ -f "$STATE_FILE" ]] || fail "the lab is not running"
  local cluster
  for cluster in $(sed -n 's/^cluster //p' "$STATE_FILE"); do
    kind delete cluster --name "$cluster"
  done
  rm -rf "$HOME_DIR"
  printf 'The clusters and %s are deleted.\n' "$HOME_DIR"
}

[[ $# -ge 3 ]] || { usage; exit 1; }
COMMAND=$1
EXAM=$2
MOCK=$3
shift 3

MOCK_DIR="$(find_mock "$EXAM" "$MOCK")"
HOME_DIR="$HOME/$EXAM-$MOCK"
STATE_FILE="$HOME_DIR/.lab"

case "$COMMAND" in
  start | check | stop) "$COMMAND" "$@" ;;
  *) usage; exit 1 ;;
esac
