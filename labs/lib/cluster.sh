clusters_of() {
  local number
  for number in "$@"; do
    task_cluster "$number"
  done | sort -u
}

cluster_exists() {
  kind get clusters 2>/dev/null | grep -qx "$1"
}

create_cluster() {
  local name=$1 addons="$ROOT/labs/clusters/$1.sh"
  printf 'cluster %s\n' "$name" >>"$STATE_FILE"
  kind create cluster --config "$ROOT/labs/clusters/$name.yaml" --wait 180s
  if [[ -f "$addons" ]]; then
    CLUSTER="$name" bash -c 'set -euo pipefail; source "$1"; source "$2"' addons "$ROOT/labs/lib/task.sh" "$addons"
  fi
}
