kubelet_is() {
  equals "$(node worker systemctl "$1" kubelet)" "$2"
}

reason_is_named() {
  grep -q '/usr/local/bin/kubelet' "$WORK/reason.txt"
}

check 3 "the kubelet runs on ops-worker" kubelet_is is-active active
check 1 "the kubelet starts after a reboot" kubelet_is is-enabled enabled
check 3 "ops-worker is Ready" eventually 60 node_ready worker
check 1 "reason.txt has the log line with the wrong path" reason_is_named
