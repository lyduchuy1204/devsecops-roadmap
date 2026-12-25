release() {
  helm --kube-context "kind-$CLUSTER" --namespace ibis "$@"
}

rollout_is_complete() {
  kubectl -n ibis rollout status deployment "$1" --timeout 30s
}

tickets_is_back() {
  local wanted
  wanted="$(release get manifest tickets --revision 2)" &&
    equals "$(release get manifest tickets)" "$wanted" &&
    rollout_is_complete tickets
}

timetable_is_upgraded() {
  release get manifest timetable | grep -q 'replicas: 2' &&
    rollout_is_complete timetable &&
    is 2 '{.status.availableReplicas}' -n ibis deployment timetable
}

timetable_keeps_its_values() {
  timetable_is_upgraded &&
    equals "$(kubectl -n ibis exec deployment/timetable -- wget -T 3 -qO- http://timetable:8080)" \
      'Ferries leave every 20 minutes'
}

lounge_has_its_values() {
  grep -q 'replicas: 3' lounge.yaml &&
    grep -q 'busybox:1.36' lounge.yaml &&
    grep -q 'The lounge opens at 07:00' lounge.yaml
}

lounge_is_ready_to_apply() {
  equals "$(kubectl -n ibis create --dry-run=server -f lounge.yaml -o name | sort | tr '\n' ' ')" \
    'configmap/lounge deployment.apps/lounge service/lounge '
}

check 2 "tickets is back at its last working revision" tickets_is_back
check 1 "timetable runs 2 replicas from a new revision" timetable_is_upgraded
check 1 "timetable keeps its message and its port" timetable_keeps_its_values
check 1 "lounge.yaml has the values of lounge-values.yaml" lounge_has_its_values
check 1 "lounge.yaml is valid for ibis and not installed" lounge_is_ready_to_apply
