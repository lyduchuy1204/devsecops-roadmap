SNAPSHOT=/var/backups/etcd/ops.db
RESTORED=/var/lib/etcd-drill

status_field() {
  node control-plane timeout 10 etcdutl snapshot status "$1" --write-out json |
    sed -n "s/.*\"$2\": *\([0-9]*\).*/\1/p"
}

snapshot_is_valid() {
  [[ "$(status_field "$SNAPSHOT" revision)" -gt 0 ]]
}

facts_are_right() {
  local facts
  snapshot_is_valid || return 1
  facts="$(tr -d ' \r' <"$WORK/snapshot.txt")"
  grep -qx "revision=$(status_field "$SNAPSHOT" revision)" <<<"$facts" &&
    grep -qx "keys=$(status_field "$SNAPSHOT" totalKey)" <<<"$facts"
}

snapshot_is_restored() {
  snapshot_is_valid &&
    node control-plane test -d "$RESTORED/member/wal" &&
    [[ "$(status_field "$RESTORED/member/snap/db" revision)" -ge "$(status_field "$SNAPSHOT" revision)" ]]
}

etcd_is_not_switched() {
  snapshot_is_restored &&
    is /var/lib/etcd '{.spec.volumes[?(@.name=="etcd-data")].hostPath.path}' -n kube-system pod etcd-ops-control-plane &&
    equals "$(kubectl get --raw /readyz)" ok
}

check 2 "$SNAPSHOT is a valid snapshot" snapshot_is_valid
check 2 "snapshot.txt has the revision and the number of keys" facts_are_right
check 2 "$RESTORED has the data of the snapshot" snapshot_is_restored
check 1 "the running etcd still uses /var/lib/etcd" etcd_is_not_switched
