node_not_ready() {
  ! node_ready worker
}

DROP_IN="$(node worker sh -c 'grep -rl "ExecStart=/usr/bin/kubelet" /etc/systemd/system/kubelet.service.d | head -n 1')"
node worker sed -i 's#ExecStart=/usr/bin/kubelet#ExecStart=/usr/local/bin/kubelet#' "$DROP_IN"
node worker systemctl daemon-reload
node worker systemctl disable kubelet
node worker systemctl stop kubelet
eventually 120 node_not_ready
