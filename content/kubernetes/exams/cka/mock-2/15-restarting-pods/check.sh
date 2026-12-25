runs_without_restart() {
  is 'true 0' '{.items[*].status.containerStatuses[0].ready} {.items[*].status.containerStatuses[0].restartCount}' \
    -n salmon pods -l "app=$1"
}

is_stable() {
  eventually 15 runs_without_restart "$1" && sleep 5 && runs_without_restart "$1"
}

container() {
  value "{.spec.template.spec.containers[0]$2}" -n salmon deployment "$1"
}

keeps_probe_and_command() {
  runs_without_restart tracker &&
    equals "$(container tracker .livenessProbe.httpGet.path)" /healthz &&
    [[ "$(container tracker .command)" == *'sleep 25'* ]]
}

indexer_is_fixed() {
  [[ "$(container indexer .command)" == *'bs=90M'* ]] &&
    [[ "$(container indexer .resources.limits.memory)" =~ ^([0-9]+)(Mi|M)$ ]] &&
    ((BASH_REMATCH[1] <= 128)) &&
    is_stable indexer
}

check 1 "tracker.txt names the reason" grep -qi 'liveness' "$WORK/tracker.txt"
check 1 "indexer.txt names the reason" grep -qiE 'oom|out of memory|memory limit' "$WORK/indexer.txt"
check 2 "tracker runs without restarts" is_stable tracker
check 1 "tracker still has its command and its liveness probe" keeps_probe_and_command
check 2 "indexer runs without restarts with a limit of 128Mi or less" indexer_is_fixed
