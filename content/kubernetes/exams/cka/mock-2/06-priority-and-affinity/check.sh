pod_spec() {
  value "{.spec.template.spec.$1}" -n volta deployment mailer
}

class_is_right() {
  is 50000 '{.value}' priorityclass volta-high &&
    is Never '{.preemptionPolicy}' priorityclass volta-high &&
    ! is true '{.globalDefault}' priorityclass volta-high
}

pods_have_the_class() {
  equals "$(pod_spec priorityClassName)" volta-high &&
    eventually 45 is 4 '{.status.readyReplicas}' -n volta deployment mailer
}

pods_need_a_fast_disk() {
  local terms
  terms="$(pod_spec affinity.nodeAffinity.requiredDuringSchedulingIgnoredDuringExecution.nodeSelectorTerms)"
  [[ "$terms" == *volta/disk* && "$terms" == *nvme* && "$terms" == *ssd* && "$terms" != *hdd* && "$terms" != *NotIn* ]]
}

pods_are_spread() {
  local rule='topologySpreadConstraints[?(@.whenUnsatisfiable=="DoNotSchedule")]'
  equals "$(pod_spec "$rule.maxSkew")" 1 &&
    [[ "$(pod_spec "$rule.topologyKey")" =~ ^(kubernetes.io/hostname|volta/disk)$ ]] &&
    [[ "$(pod_spec "$rule.labelSelector")" == *match* ]] &&
    is 4 '{.status.readyReplicas}' -n volta deployment mailer
}

check 1 "the PriorityClass volta-high is right" class_is_right
check 1 "4 Pods of mailer are ready and use volta-high" pods_have_the_class
check 1 "the Pods need a node with nvme or ssd" pods_need_a_fast_disk
check 2 "the Pods are spread over the nodes, and all are ready" pods_are_spread
