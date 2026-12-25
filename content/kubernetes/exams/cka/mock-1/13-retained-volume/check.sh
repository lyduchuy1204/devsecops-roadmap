claim_is_bound() {
  is 'Bound plover-orders' '{.status.phase} {.spec.volumeName}' -n plover persistentvolumeclaim orders
}

volume_is_retained() {
  is 'Bound Retain plover/orders' \
    '{.status.phase} {.spec.persistentVolumeReclaimPolicy} {.spec.claimRef.namespace}/{.spec.claimRef.name}' \
    persistentvolume plover-orders
}

reader_has_old_data() {
  value '{.spec.volumes[*].persistentVolumeClaim.claimName}' -n plover pod orders-reader | grep -qw orders &&
    kubectl -n plover exec orders-reader -- cat /orders/orders.csv | grep -qx '1042,Jonas,open'
}

check 2 "the claim orders is bound to the volume plover-orders" claim_is_bound
check 1 "the volume plover-orders keeps the policy Retain" volume_is_retained
check 2 "Pod orders-reader has the old data in /orders" reader_has_old_data
