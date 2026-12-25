kubectl create namespace wagtail

machine() {
  local name=$1 role=$2 cpu=$3
  kubectl apply -f - <<YAML
apiVersion: v1
kind: Pod
metadata:
  name: $name
  namespace: wagtail
  labels:
    role: $role
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: machine
      image: busybox:1.36
      command:
        - sh
        - -c
        - |
          for sheet in \$(seq 60); do
            case \$sheet in
              9 | 34 | 57) echo "ERROR \$HOSTNAME sheet \$sheet is jammed" ;;
              *) echo "INFO \$HOSTNAME sheet \$sheet is printed" ;;
            esac
          done
          while :; do :; done
      resources:
        requests:
          cpu: 10m
          memory: 16Mi
        limits:
          cpu: $cpu
YAML
}

machine press-1 press 20m
machine press-2 press 80m
machine press-3 press 30m
machine packer pack 120m

kubectl apply -f - <<'YAML'
apiVersion: v1
kind: Pod
metadata:
  name: intake
  namespace: wagtail
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: intake
      image: busybox:1.36
      command:
        - sh
        - -c
        - |
          if [ ! -e /state/restarted ]; then
            touch /state/restarted
            echo "INFO batch 7731 is open"
            echo "ERROR batch 7731 has no signature"
            exit 1
          fi
          echo "INFO batch 7732 is open"
          exec sleep 1d
      resources:
        requests:
          cpu: 10m
          memory: 16Mi
      volumeMounts:
        - name: state
          mountPath: /state
  volumes:
    - name: state
      emptyDir: {}
---
apiVersion: v1
kind: Pod
metadata:
  name: feeder
  namespace: wagtail
spec:
  containers:
    - name: feeder
      image: busybox:1.36
      command: ["sleep", "1d"]
      volumeMounts:
        - name: rules
          mountPath: /rules
  volumes:
    - name: rules
      configMap:
        name: feeder-rules
YAML

intake_runs_again() {
  is '1 true' '{.status.containerStatuses[0].restartCount} {.status.containerStatuses[0].ready}' -n wagtail pod intake
}

feeder_has_warning() {
  kubectl -n wagtail get events --field-selector type=Warning,reason=FailedMount -o name | grep -q .
}

metrics_are_ready() {
  local usage
  usage="$(kubectl -n wagtail top pods -l role=press --sort-by=cpu --no-headers 2>/dev/null | awk '{print $1}' | tr '\n' ' ')"
  [[ "$usage" == press-2\ press-*\ press-*\  ]]
}

eventually 180 feeder_has_warning && eventually 60 intake_runs_again && eventually 180 metrics_are_ready
