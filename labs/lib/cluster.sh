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
  kubectl --context "kind-$name" wait --for=condition=Ready nodes --all --timeout=180s
  add_editors "$name"
  if [[ -f "$addons" ]]; then
    CLUSTER="$name" bash -c 'set -euo pipefail; source "$1"; source "$2"' addons "$ROOT/labs/lib/task.sh" "$addons"
  fi
}

add_editors() {
  local name
  for name in $(kind get nodes --name "$1"); do
    docker exec "$name" sh -c 'apt-get update -qq && apt-get install -y -qq vim nano' >/dev/null 2>&1 ||
      printf 'warning: vim and nano are not installed on %s\n' "$name" >&2
  done
}
