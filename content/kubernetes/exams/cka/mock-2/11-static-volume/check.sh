volume_is_right() {
  is '2Gi ReadWriteOnce' '{.spec.capacity.storage} {.spec.accessModes[*]}' pv badger-archive &&
    [[ "$(value '{.spec.hostPath.path}' pv badger-archive)" =~ ^/srv/badger-archive/?$ ]]
}

class_and_policy_are_right() {
  is 'badger-disk Retain' '{.spec.storageClassName} {.spec.persistentVolumeReclaimPolicy}' pv badger-archive
}

claim_is_bound() {
  is 'Bound badger-archive' '{.status.phase} {.spec.volumeName}' -n badger pvc archive
}

pod_reads_the_file() {
  is archive '{.spec.volumes[*].persistentVolumeClaim.claimName}' -n badger pod reader &&
    equals "$(kubectl -n badger exec reader -- cat /archive/index.txt)" 'badger archive, shelf 12'
}

check 1 "badger-archive has the right size, access mode, and path" volume_is_right
check 1 "badger-archive has the right class and reclaim policy" class_and_policy_are_right
check 1 "the claim archive is bound to badger-archive" claim_is_bound
check 2 "the Pod reader reads index.txt from the claim" pod_reads_the_file
