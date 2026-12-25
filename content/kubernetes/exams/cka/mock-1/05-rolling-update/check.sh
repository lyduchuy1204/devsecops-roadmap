REPLICAS=4

pods_of() {
  case "$1" in
    *%) printf '%s\n' "$(((${1%\%} * REPLICAS + $2) / 100))" ;;
    *) printf '%s\n' "$1" ;;
  esac
}

strategy_field() {
  value "{.spec.strategy.rollingUpdate.$1}" -n merlin deployment tracker
}

strategy_is_safe() {
  is "$REPLICAS" '{.spec.replicas}' -n merlin deployment tracker &&
    equals "$(pods_of "$(strategy_field maxSurge)" 99)" 1 &&
    equals "$(pods_of "$(strategy_field maxUnavailable)" 0)" 0
}

tracker_is_updated() {
  is nginx:1.30-alpine '{.spec.template.spec.containers[?(@.name=="web")].image}' -n merlin deployment tracker &&
    kubectl -n merlin rollout status deployment tracker --timeout 30s
}

change_is_recorded() {
  tracker_is_updated &&
    kubectl -n merlin rollout history deployment tracker | sed '/^$/d' | tail -n 1 | grep -q 'nginx 1.30'
}

parcel_is_back() {
  is '2.2 60' '{.spec.template.spec.containers[0].env[?(@.name=="RELEASE")].value} {.spec.template.spec.containers[0].env[?(@.name=="CACHE_TTL")].value}' \
    -n merlin deployment parcel &&
    kubectl -n merlin rollout status deployment parcel --timeout 30s
}

check 1 "tracker keeps 4 available Pods and adds at most 1" strategy_is_safe
check 1 "all Pods of tracker run nginx:1.30-alpine" tracker_is_updated
check 1 "the rollout history has the change cause" change_is_recorded
check 2 "parcel runs release 2.2 with its settings" parcel_is_back
