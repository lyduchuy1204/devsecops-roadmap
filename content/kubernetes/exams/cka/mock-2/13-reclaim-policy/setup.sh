kubectl apply -f - <<'YAML'
apiVersion: v1
kind: Namespace
metadata:
  name: otter
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: ledger-data
  namespace: otter
spec:
  accessModes: ["ReadWriteOnce"]
  storageClassName: standard
  resources:
    requests:
      storage: 1Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ledger
  namespace: otter
spec:
  replicas: 1
  strategy:
    type: Recreate
  selector:
    matchLabels:
      app: ledger
  template:
    metadata:
      labels:
        app: ledger
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: ledger
          image: busybox:1.36
          command: ["sh", "-c", "while true; do wc -l /data/ledger.csv; sleep 60; done"]
          resources:
            requests:
              cpu: 5m
              memory: 8Mi
          volumeMounts:
            - name: data
              mountPath: /data
      volumes:
        - name: data
          persistentVolumeClaim:
            claimName: ledger-data
YAML
kubectl -n otter rollout status deployment ledger --timeout 180s
kubectl -n otter exec deployment/ledger -- \
  sh -c 'mkdir -p /data/archive && seq 1 400 >/data/ledger.csv && seq 401 500 >/data/archive/2025.csv && sync'
