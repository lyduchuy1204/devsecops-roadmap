api_answers() {
  equals "$(kubectl get --raw /readyz)" ok
}

keeps_admission_plugin() {
  api_answers &&
    value '{.items[*].spec.containers[0].command}' -n kube-system pods -l component=kube-apiserver |
    grep -qE 'enable-admission-plugins=[A-Za-z,]*NodeRestriction[,"]'
}

reason_is_named() {
  grep -qE 'NodeRestrictions|/pki/etcd/apiserver-etcd-client\.crt' "$WORK/error.txt"
}

check 4 "the API server answers requests" eventually 30 api_answers
check 2 "edge-control-plane is Ready" node_ready control-plane
check 1 "the API server still uses the plugin NodeRestriction" keeps_admission_plugin
check 2 "error.txt has a log line that shows the reason" reason_is_named
