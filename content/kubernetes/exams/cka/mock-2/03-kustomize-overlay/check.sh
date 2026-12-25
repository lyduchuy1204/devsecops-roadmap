base_is_unchanged() {
  equals "$(cat "$WORK"/base/*.yaml | cksum)" "$(cat "$WORK/.base")"
}

overlay_builds() {
  local manifests line
  manifests="$(kubectl kustomize "$WORK/overlays/prod")" || return 1
  for line in 'kind: Deployment' 'kind: Service' 'kind: ConfigMap' 'image: nginx:1.29'; do
    grep -q "$line" <<<"$manifests" || return 1
  done
  base_is_unchanged
}

has_2_ready_pods() {
  is 2 '{.spec.replicas}' -n tahoe deployment catalog &&
    eventually 45 is 2 '{.status.readyReplicas}' -n tahoe deployment catalog
}

has_the_label() {
  is prod '{.metadata.labels.env}' -n tahoe deployment catalog &&
    is prod '{.metadata.labels.env}' -n tahoe service catalog &&
    is prod '{.spec.template.metadata.labels.env}' -n tahoe deployment catalog
}

variable_is() {
  equals "$(kubectl -n tahoe exec deployment/catalog -- printenv "$1")" "$2"
}

reads_the_config() {
  variable_is LOG_LEVEL warn && variable_is CACHE_TTL 120
}

check 1 "the overlay builds, and the base is not changed" overlay_builds
check 1 "the Deployment has 2 ready Pods" has_2_ready_pods
check 1 "the Deployment uses the image nginx:1.29" is nginx:1.29 '{.spec.template.spec.containers[0].image}' -n tahoe deployment catalog
check 1 "the Deployment, its Pods, and the Service have the label env=prod" has_the_label
check 2 "the container has LOG_LEVEL and CACHE_TTL from the ConfigMap" reads_the_config
