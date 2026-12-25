has_join_token() {
  [[ -n "$(kubectl -n kube-system get secret --field-selector type=bootstrap.kubernetes.io/token -o name)" ]]
}

worker_is_ready() {
  exists node ops-worker && eventually 45 node_ready worker
}

pulse_runs_on_the_worker() {
  exists node ops-worker &&
    eventually 45 is 1 '{.status.readyReplicas}' -n kivu deployment pulse &&
    is ops-worker '{.items[0].spec.nodeName}' -n kivu pods -l app=pulse
}

check 1 "the cluster has a token for new nodes" has_join_token
check 2 "ops-worker is a node of the cluster" exists node ops-worker
check 2 "ops-worker is Ready" worker_is_ready
check 1 "the Pod of pulse runs on ops-worker" pulse_runs_on_the_worker
