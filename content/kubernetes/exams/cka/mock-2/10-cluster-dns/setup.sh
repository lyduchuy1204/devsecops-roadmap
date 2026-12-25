company_dns_answers() {
  grep -q '10.77.0.10' <<<"$(kubectl -n tapir exec client -- nslookup db.corp.internal "$ADDRESS" 2>/dev/null)"
}

IMAGE="$(value '{.spec.template.spec.containers[0].image}' -n kube-system deployment coredns)"
kubectl apply -f - <<YAML
apiVersion: v1
kind: Namespace
metadata:
  name: tapir
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: corp-dns
  namespace: tapir
data:
  Corefile: |
    corp.internal:1053 {
        errors
        hosts {
            10.77.0.10 db.corp.internal
            10.77.0.11 git.corp.internal
            10.77.0.12 wiki.corp.internal
        }
    }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: corp-dns
  namespace: tapir
spec:
  replicas: 1
  selector:
    matchLabels:
      app: corp-dns
  template:
    metadata:
      labels:
        app: corp-dns
    spec:
      containers:
        - name: dns
          image: $IMAGE
          args: ["-conf", "/etc/coredns/Corefile"]
          resources:
            requests:
              cpu: 10m
              memory: 24Mi
          volumeMounts:
            - name: config
              mountPath: /etc/coredns
      volumes:
        - name: config
          configMap:
            name: corp-dns
---
apiVersion: v1
kind: Service
metadata:
  name: corp-dns
  namespace: tapir
spec:
  selector:
    app: corp-dns
  ports:
    - name: dns
      port: 53
      protocol: UDP
      targetPort: 1053
    - name: dns-tcp
      port: 53
      protocol: TCP
      targetPort: 1053
---
apiVersion: v1
kind: Pod
metadata:
  name: client
  namespace: tapir
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: client
      image: busybox:1.28
      command: ["sleep", "604800"]
      resources:
        requests:
          cpu: 5m
          memory: 8Mi
YAML
kubectl -n tapir rollout status deployment corp-dns --timeout 120s
kubectl -n tapir wait --for=condition=Ready pod/client --timeout 120s
ADDRESS="$(value '{.spec.clusterIP}' -n tapir service corp-dns)"
eventually 60 company_dns_answers
