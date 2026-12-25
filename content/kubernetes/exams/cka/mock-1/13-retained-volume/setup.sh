kubectl create namespace plover

node worker2 mkdir -p /var/local/plover-orders
node worker2 sh -c 'printf "id,customer,state\n1041,Mai,paid\n1042,Jonas,open\n1043,Linh,paid\n" >/var/local/plover-orders/orders.csv'

kubectl apply -f - <<YAML
apiVersion: v1
kind: PersistentVolume
metadata:
  name: plover-orders
spec:
  capacity:
    storage: 500Mi
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Retain
  storageClassName: plover-archive
  local:
    path: /var/local/plover-orders
  nodeAffinity:
    required:
      nodeSelectorTerms:
        - matchExpressions:
            - key: kubernetes.io/hostname
              operator: In
              values:
                - $CLUSTER-worker2
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: orders-old
  namespace: plover
spec:
  storageClassName: plover-archive
  volumeName: plover-orders
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 500Mi
YAML

eventually 60 is Bound '{.status.phase}' -n plover persistentvolumeclaim orders-old
kubectl -n plover delete persistentvolumeclaim orders-old
eventually 60 is Released '{.status.phase}' persistentvolume plover-orders
