old_volume() {
  value "{.items[?(@.spec.claimRef.name==\"ledger-data\")]$1}" pv
}

old_volume_is_kept() {
  equals "$(old_volume .spec.persistentVolumeReclaimPolicy)" Retain
}

new_claim_is_bound() {
  is 'Bound standard 2Gi' '{.status.phase} {.spec.storageClassName} {.spec.resources.requests.storage}' \
    -n otter pvc ledger-data-v2
}

ledger_has_the_data() {
  is ledger-data-v2 '{.spec.template.spec.volumes[*].persistentVolumeClaim.claimName}' -n otter deployment ledger &&
    kubectl -n otter exec deployment/ledger -- \
      sh -c 'test "$(cat /data/ledger.csv /data/archive/2025.csv)" = "$(seq 1 500)"'
}

old_claim_is_gone() {
  equals "$(old_volume .status.phase)" Released && ! exists -n otter pvc ledger-data
}

check 1 "the volume of ledger-data has the policy Retain" old_volume_is_kept
check 1 "the claim ledger-data-v2 is bound, 2Gi, class standard" new_claim_is_bound
check 2 "the Deployment ledger runs with all files on the new claim" eventually 15 ledger_has_the_data
check 1 "ledger-data is deleted and its volume still exists" old_claim_is_gone
