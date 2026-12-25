hpa_is() {
  is "$1" "$2" -n condor horizontalpodautoscalers.v2.autoscaling thumbnails
}

cpu_is_measured() {
  [[ -n "$(value '{.status.currentMetrics[?(@.resource.name=="cpu")].resource.current.averageUtilization}' -n condor hpa thumbnails)" ]]
}

two_pods_are_ready() {
  [[ "$(value '{.status.readyReplicas}' -n condor deployment thumbnails)" -ge 2 ]]
}

hpa_works() {
  exists -n condor hpa thumbnails && eventually 30 cpu_is_measured && eventually 15 two_pods_are_ready
}

check 1 "the container web requests 100m CPU" \
  is 100m '{.spec.template.spec.containers[?(@.name=="web")].resources.requests.cpu}' -n condor deployment thumbnails
check 1 "the HPA scales the Deployment between 2 and 6 replicas" \
  hpa_is 'Deployment thumbnails 2 6' '{.spec.scaleTargetRef.kind} {.spec.scaleTargetRef.name} {.spec.minReplicas} {.spec.maxReplicas}'
check 1 "the target is 70% average CPU utilization" \
  hpa_is 'Utilization 70' '{.spec.metrics[?(@.resource.name=="cpu")].resource.target.type} {.spec.metrics[?(@.resource.name=="cpu")].resource.target.averageUtilization}'
check 1 "scale down waits 120 seconds and removes 1 Pod per minute" \
  hpa_is '120 Pods 1 60' '{.spec.behavior.scaleDown.stabilizationWindowSeconds} {.spec.behavior.scaleDown.policies[*].type} {.spec.behavior.scaleDown.policies[*].value} {.spec.behavior.scaleDown.policies[*].periodSeconds}'
check 1 "the HPA reads the CPU usage and keeps 2 Pods" hpa_works
