reason_is_named() {
  grep -qE 'maximum memory usage per Container|exceeded quota' "$WORK/reason.txt"
}

new_version_runs() {
  is 'busybox:1.37 3 3 3 3' \
    '{.spec.template.spec.containers[0].image} {.spec.replicas} {.status.replicas} {.status.updatedReplicas} {.status.availableReplicas}' \
    -n bison deployment catalog
}

memory_limit_is_enough() {
  local limit
  new_version_runs || return 1
  for limit in $(value '{.items[*].spec.containers[0].resources.limits.memory}' -n bison pods -l app=catalog); do
    (($(bytes "$limit") >= 100 * 1024 * 1024)) || return 1
  done
}

bytes() {
  case "$1" in
    *Mi) echo $((${1%Mi} * 1024 * 1024)) ;;
    *M) echo $((${1%M} * 1000 * 1000)) ;;
    *Ki) echo $((${1%Ki} * 1024)) ;;
    *[!0-9]*) echo 0 ;;
    *) echo "$1" ;;
  esac
}

rules_are_unchanged() {
  new_version_runs &&
    is '192Mi' '{.spec.limits[*].max.memory}' -n bison limitrange container-size &&
    is '512Mi 256Mi 6' '{.spec.hard.limits\.memory} {.spec.hard.requests\.memory} {.spec.hard.pods}' \
      -n bison resourcequota team-budget
}

check 2 "reason.txt has the message with the reason" reason_is_named
check 3 "three Pods of the new version are available" eventually 20 new_version_runs
check 1 "each new Pod has a memory limit of 100Mi or more" memory_limit_is_enough
check 1 "the rollout is complete with the original rules of the namespace" rules_are_unchanged
