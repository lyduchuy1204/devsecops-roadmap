EARNED=0
TOTAL=0

kubectl() {
  command kubectl --context "kind-$CLUSTER" --request-timeout=15s "$@"
}

node() {
  local name=$1
  shift
  docker exec -i "$CLUSTER-$name" "$@"
}

value() {
  local path=$1
  shift
  kubectl get "$@" -o "jsonpath=$path" 2>/dev/null
}

equals() {
  [[ "$1" == "$2" ]]
}

is() {
  local expected=$1 path=$2
  shift 2
  equals "$(value "$path" "$@")" "$expected"
}

exists() {
  kubectl get "$@" -o name >/dev/null 2>&1
}

node_ready() {
  is True '{.status.conditions[?(@.type=="Ready")].status}' node "$CLUSTER-$1"
}

eventually() {
  local deadline=$((SECONDS + $1))
  shift
  until "$@"; do
    ((SECONDS < deadline)) || return 1
    sleep 2
  done
}

can_i() {
  local subject=$1
  shift
  equals "$(kubectl auth can-i --as "$subject" "$@" 2>/dev/null)" yes
}

cannot_i() {
  local subject=$1
  shift
  equals "$(kubectl auth can-i --as "$subject" "$@" 2>/dev/null)" no
}

check() {
  local points=$1 title=$2 mark=miss
  shift 2
  if "$@" >/dev/null 2>&1; then
    mark=ok
    EARNED=$((EARNED + points))
  fi
  TOTAL=$((TOTAL + points))
  printf '  %-4s  %s  %s\n' "$mark" "$points" "$title" >&2
}
