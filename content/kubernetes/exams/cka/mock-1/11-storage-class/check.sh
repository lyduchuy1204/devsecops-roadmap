CLASS=osprey-retain
IS_DEFAULT='@.metadata.annotations.storageclass\.kubernetes\.io/is-default-class=="true"'

class_has_properties() {
  is 'rancher.io/local-path Retain WaitForFirstConsumer' \
    '{.provisioner} {.reclaimPolicy} {.volumeBindingMode}' storageclass "$CLASS"
}

default_is_unchanged() {
  exists storageclass "$CLASS" && is standard "{.items[?($IS_DEFAULT)].metadata.name}" storageclass
}

claim_is_bound() {
  is "Bound $CLASS 200Mi ReadWriteOnce" \
    '{.status.phase} {.spec.storageClassName} {.spec.resources.requests.storage} {.spec.accessModes[*]}' \
    -n osprey persistentvolumeclaim ledger
}

writer_uses_claim() {
  value '{.spec.volumes[*].persistentVolumeClaim.claimName}' -n osprey pod writer | grep -qw ledger &&
    kubectl -n osprey exec writer -- cat /data/status.txt | grep -qx 'ledger ready'
}

check 2 "StorageClass osprey-retain has the three properties" class_has_properties
check 1 "standard is still the only default StorageClass" default_is_unchanged
check 1 "PersistentVolumeClaim ledger is Bound with the new class" claim_is_bound
check 1 "Pod writer has the data in the volume" writer_uses_claim
