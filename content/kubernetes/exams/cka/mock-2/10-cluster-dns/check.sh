answers() {
  grep -qE "Address.* ${2//./\\.}( |\$)" <<<"$(kubectl -n tapir exec client -- nslookup "$1" 2>/dev/null)"
}

zone_works() {
  answers wiki.corp.internal 10.77.0.12 && answers db.corp.internal 10.77.0.10
}

cluster_names_work() {
  zone_works &&
    answers kubernetes.default.svc.cluster.local "$KUBERNETES" &&
    is "$(value '{.spec.replicas}' -n kube-system deployment coredns)" '{.status.readyReplicas}' -n kube-system deployment coredns
}

KUBERNETES="$(value '{.spec.clusterIP}' service kubernetes)"

check 3 "Pods resolve the names of corp.internal with the cluster DNS" eventually 15 zone_works
check 2 "names of Services still work and all CoreDNS Pods are ready" cluster_names_work
check 1 "db.txt has the lookup of db.corp.internal" grep -q '10\.77\.0\.10' "$WORK/db.txt"
check 1 "kubernetes.txt has the lookup of the Service kubernetes" grep -qwF "$KUBERNETES" "$WORK/kubernetes.txt"
