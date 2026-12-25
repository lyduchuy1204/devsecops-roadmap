kubectl create namespace badger
kubectl apply -f - <<'YAML'
apiVersion: v1
kind: PersistentVolume
metadata:
  name: badger-scratch
spec:
  capacity:
    storage: 1Gi
  accessModes: ["ReadWriteOnce"]
  persistentVolumeReclaimPolicy: Retain
  storageClassName: badger-disk
  hostPath:
    path: /srv/badger-scratch
    type: DirectoryOrCreate
YAML
node worker sh -c 'mkdir -p /srv/badger-archive && echo "badger archive, shelf 12" >/srv/badger-archive/index.txt'
