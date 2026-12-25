billing_is() {
  is "$1" "$2" -n puffin deployment billing
}

in_sidecar() {
  kubectl -n puffin exec deployment/billing -c log-stream -- sh -c "$1"
}

volume_is_shared() {
  [[ -n "$(value '{.spec.template.spec.volumes[?(@.name=="logs")].emptyDir}' -n puffin deployment billing)" ]] &&
    billing_is /var/log/billing \
      '{.spec.template.spec.containers[?(@.name=="billing")].volumeMounts[?(@.name=="logs")].mountPath}'
}

sidecar_is_native() {
  billing_is 'busybox:1.37 Always' \
    '{.spec.template.spec.initContainers[?(@.name=="log-stream")].image} {.spec.template.spec.initContainers[?(@.name=="log-stream")].restartPolicy}' &&
    kubectl -n puffin rollout status deployment billing --timeout 30s
}

sidecar_only_reads() {
  in_sidecar 'cat /var/log/billing/billing.log' && ! in_sidecar 'touch /var/log/billing/test'
}

sidecar_exists() {
  value '{.spec.template.spec}' -n puffin deployment billing | grep -q '"log-stream"'
}

log_is_streamed() {
  kubectl -n puffin logs deployment/billing -c log-stream --tail 5 | grep -q 'invoice [0-9]* sent'
}

stream_works() {
  sidecar_exists && eventually 30 log_is_streamed
}

check 1 "billing writes its log to the emptyDir volume logs" volume_is_shared
check 2 "log-stream is a sidecar that starts before billing" sidecar_is_native
check 1 "log-stream can read the volume but cannot write to it" sidecar_only_reads
check 1 "the log of log-stream shows the invoices" stream_works
