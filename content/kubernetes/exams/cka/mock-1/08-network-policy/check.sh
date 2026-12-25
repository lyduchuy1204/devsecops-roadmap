request() {
  kubectl -n "${1%/*}" exec "deployment/${1#*/}" -- sh -c "wget -T 2 -qO- http://$2 >/dev/null 2>&1 && echo open || echo closed"
}

opens() {
  equals "$(request "$1" "$2")" open
}

is_blocked() {
  equals "$(request "$1" "$2")" closed
}

has_policy() {
  [[ -n "$(value '{.items[*].metadata.name}' -n stork networkpolicy)" ]]
}

web_uses_http_only() {
  opens stork/web ledger.stork:80 && is_blocked stork/web ledger.stork:9090
}

scraper_uses_metrics_only() {
  opens egret/scraper ledger.stork:9090 && is_blocked egret/scraper ledger.stork:80
}

others_are_blocked() {
  is_blocked stork/batch ledger.stork:80 &&
    is_blocked stork/batch ledger.stork:9090 &&
    is_blocked egret/web ledger.stork:80 &&
    is_blocked egret/web ledger.stork:9090
}

ledger_sends_dns_only() {
  kubectl -n stork exec deployment/ledger -- nslookup web.stork.svc.cluster.local &&
    kubectl -n stork exec deployment/ledger -- nc -z -w 2 kube-dns.kube-system.svc.cluster.local 53 &&
    is_blocked stork/ledger web.stork:80 &&
    is_blocked stork/ledger scraper.egret:9090
}

others_are_open() {
  opens stork/batch web.stork:80 && opens stork/web batch.stork:9090 && opens egret/web web.stork:80
}

with_policy() {
  has_policy && eventually 10 "$@"
}

check 2 "web in stork can use the port http only" with_policy web_uses_http_only
check 2 "scraper in egret can use the port metrics only" with_policy scraper_uses_metrics_only
check 1 "other Pods cannot reach ledger" with_policy others_are_blocked
check 1 "ledger can send DNS queries only" with_policy ledger_sends_dns_only
check 1 "the traffic of the other Pods is not limited" with_policy others_are_open
