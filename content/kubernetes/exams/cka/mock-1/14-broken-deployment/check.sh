CONTAINER='{.spec.template.spec.containers[0]'

deployment() {
  value "$1" -n lapwing deployment invoices
}

image_is_right() {
  [[ "$(deployment "$CONTAINER.image}")" =~ ^(docker\.io/)?(library/)?nginx:1\.29-alpine$ ]]
}

setting_reaches_container() {
  deployment "$CONTAINER.env[*].valueFrom.configMapKeyRef.name} $CONTAINER.envFrom[*].configMapRef.name}" |
    grep -qw invoices-settings &&
    equals "$(kubectl -n lapwing exec deployment/invoices -- printenv CURRENCY)" EUR
}

is_available() {
  is '2 2 2 2' '{.spec.replicas} {.status.replicas} {.status.updatedReplicas} {.status.availableReplicas}' \
    -n lapwing deployment invoices
}

is_ready_by_probe() {
  equals "$(deployment "$CONTAINER.readinessProbe.httpGet.path}")" / && eventually 10 is_available
}

is_not_replaced() {
  is_available && equals "$(deployment '{.metadata.uid}')" "$(cat "$WORK/.uid")"
}

check 2 "the Deployment uses the image of the release" image_is_right
check 2 "the container has CURRENCY=EUR from the ConfigMap" setting_reaches_container
check 3 "2 Pods are available and have the readiness probe" is_ready_by_probe
check 1 "the available Deployment is the original one" is_not_replaced
