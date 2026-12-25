PORT="{.spec.ports[0]"

port_is_named() {
  is 8090 '{.spec.template.spec.containers[0].ports[?(@.name=="http")].containerPort}' -n kestrel deployment tracker &&
    eventually 20 is 2 '{.status.availableReplicas}' -n kestrel deployment tracker
}

answers() {
  equals "$(node worker curl -s -m 3 "http://$1")" 'tracker is online'
}

cluster_service_answers() {
  is 'ClusterIP 80 http' "{.spec.type} $PORT.port} $PORT.targetPort}" -n kestrel service tracker &&
    eventually 15 answers "$(value '{.spec.clusterIP}' -n kestrel service tracker)"
}

node_service_answers() {
  is 'NodePort 80 http 31390' "{.spec.type} $PORT.port} $PORT.targetPort} $PORT.nodePort}" \
    -n kestrel service tracker-public &&
    eventually 15 answers "$(value '{.status.addresses[?(@.type=="InternalIP")].address}' node "$CLUSTER-worker2"):31390"
}

response_is_saved() {
  grep -q 'tracker is online' "$WORK/response.txt"
}

check 1 "the container port 8090 has the name http" port_is_named
check 2 "the ClusterIP Service tracker answers on port 80" cluster_service_answers
check 2 "the NodePort Service tracker-public answers on port 31390" node_service_answers
check 1 "response.txt has the answer of the application" response_is_saved
