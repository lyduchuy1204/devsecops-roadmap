from() {
  local app=$1
  shift
  kubectl -n walrus exec "deployment/$app" -- timeout 5 "$@" 2>/dev/null
}

name_resolves() {
  local address
  address="$(value '{.spec.clusterIP}' -n walrus service stock)"
  [[ -n "$address" ]] && grep -qwF "$address" <<<"$(from shop nslookup stock.walrus.svc.cluster.local)"
}

stock_answers() {
  equals "$(from shop wget -qO- http://stock)" 'stock ok'
}

vault_is_blocked() {
  local address
  address="$(value '{.items[0].status.podIP}' -n walrus pods -l app=vault)"
  name_resolves &&
    equals "$(from vault wget -qO- "http://$address:8080")" 'vault ok' &&
    ! from shop wget -qO- "http://$address:8080"
}

check 2 "the Pods of shop resolve the name stock" eventually 10 name_resolves
check 3 "the Pods of shop get an answer from http://stock" eventually 10 stock_answers
check 2 "other applications are still out of reach for shop" vault_is_blocked
