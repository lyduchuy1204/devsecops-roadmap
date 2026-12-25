container_is() {
  is "$1" "{.spec.template.spec.containers[0].$2}" -n como daemonset log-size
}

runs_on_every_node() {
  exists -n como daemonset log-size &&
    eventually 45 is 3 '{.status.numberReady}' -n como daemonset log-size &&
    [[ "$(value '{.items[*].spec.nodeName}' -n como pods)" == *cka-control-plane* ]] &&
    [[ "$(value '{.spec.taints[*].key}' node cka-control-plane)" == *node-role.kubernetes.io/control-plane* ]]
}

control_plane_pod() {
  value '{.items[0].metadata.name}' -n como pods --field-selector spec.nodeName=cka-control-plane
}

reads_node_logs() {
  kubectl -n como exec "$(control_plane_pod)" -- sh -c '
    test -d /host/log/pods || exit 1
    if touch /host/log/.write-test; then
      rm /host/log/.write-test
      exit 1
    fi
  '
}

has_resources() {
  container_is 10m resources.requests.cpu &&
    container_is 16Mi resources.requests.memory &&
    container_is 32Mi resources.limits.memory
}

updates_2_nodes_at_once() {
  is RollingUpdate '{.spec.updateStrategy.type}' -n como daemonset log-size &&
    is 2 '{.spec.updateStrategy.rollingUpdate.maxUnavailable}' -n como daemonset log-size
}

check 2 "log-size has a ready Pod on all 3 nodes" runs_on_every_node
check 1 "the Pods can read /var/log of the node, but not write" reads_node_logs
check 1 "the container has the requests and the memory limit" has_resources
check 1 "an update replaces the Pods of 2 nodes at the same time" updates_2_nodes_at_once
