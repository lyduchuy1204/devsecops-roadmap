fetch_ledger() {
  kubectl -n onega-web exec checkout -- wget -qO- -T 2 http://ledger.onega >/dev/null 2>&1
}

is_ready() {
  is True '{.status.conditions[?(@.type=="Ready")].status}' -n "$1" pod "$2"
}

ledger_is_blocked() {
  ! fetch_ledger
}

client() {
  cat <<YAML
---
apiVersion: v1
kind: Pod
metadata:
  name: $2
  namespace: $1
  labels:
    role: $3
spec:
  containers:
    - name: client
      image: busybox:1.36
      command: ["sleep", "1d"]
      resources:
        requests:
          cpu: 10m
          memory: 16Mi
YAML
}

policy() {
  cat >"$WORK/$1" <<YAML
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: ledger-access
  namespace: onega
spec:
  podSelector:
    matchLabels:
      app: ledger
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: onega-web
        $2 podSelector:
            matchLabels:
              role: checkout
      ports:
        - protocol: TCP
          port: $3
YAML
}

policy policy-1.yaml ' ' 80
policy policy-2.yaml '-' 8080
policy policy-3.yaml ' ' 8080

kubectl create namespace onega
kubectl create namespace onega-web
kubectl apply -f - <<'YAML'
apiVersion: v1
kind: Pod
metadata:
  name: ledger
  namespace: onega
  labels:
    app: ledger
spec:
  containers:
    - name: ledger
      image: busybox:1.36
      command: ["sh", "-c"]
      args:
        - |
          mkdir -p /www
          echo "ledger is open" >/www/index.html
          httpd -p 9090 -h /www
          exec httpd -f -p 8080 -h /www
      ports:
        - name: http
          containerPort: 8080
        - name: metrics
          containerPort: 9090
      resources:
        requests:
          cpu: 10m
          memory: 16Mi
---
apiVersion: v1
kind: Service
metadata:
  name: ledger
  namespace: onega
spec:
  selector:
    app: ledger
  ports:
    - name: http
      port: 80
      targetPort: 8080
    - name: metrics
      port: 9090
      targetPort: 9090
YAML
{
  client onega-web checkout checkout
  client onega-web report report
  client onega audit checkout
} | kubectl apply -f -
eventually 120 fetch_ledger
eventually 60 is_ready onega audit
eventually 60 is_ready onega-web report
kubectl apply -f - <<'YAML'
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
  namespace: onega
spec:
  podSelector: {}
  policyTypes:
    - Ingress
YAML
eventually 60 ledger_is_blocked
