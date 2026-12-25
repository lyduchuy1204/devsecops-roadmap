BOT=system:serviceaccount:atlas:deploy-bot

manages_deployments() {
  local verb
  for verb in create get list update patch; do
    can_i "$BOT" -n atlas "$verb" deployments.apps || return 1
  done
}

reads_pods() {
  can_i "$BOT" -n atlas get pods && can_i "$BOT" -n atlas list pods
}

has_no_extra_rights() {
  exists -n atlas serviceaccount deploy-bot &&
    cannot_i "$BOT" -n atlas delete deployments.apps &&
    cannot_i "$BOT" -n atlas get secrets &&
    cannot_i "$BOT" -n default list pods
}

answer_is_no() {
  grep -qix 'no' "$WORK/can-delete.txt"
}

check 1 "ServiceAccount deploy-bot exists in the namespace atlas" exists -n atlas serviceaccount deploy-bot
check 2 "deploy-bot can create, get, list, update, and patch Deployments" manages_deployments
check 1 "deploy-bot can get and list Pods" reads_pods
check 1 "deploy-bot has no other rights" has_no_extra_rights
check 1 "can-delete.txt has the answer" answer_is_no
