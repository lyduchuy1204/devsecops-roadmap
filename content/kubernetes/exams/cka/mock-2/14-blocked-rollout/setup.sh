manifest() {
  cat <<YAML
apiVersion: apps/v1
kind: Deployment
metadata:
  name: catalog
  namespace: bison
spec:
  replicas: 3
  selector:
    matchLabels:
      app: catalog
  template:
    metadata:
      labels:
        app: catalog
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: catalog
          image: busybox:$1
          command: ["sh", "-c", "mkdir -p /www && echo catalog >/www/index.html && exec httpd -f -p 8080 -h /www"]
          resources:
            requests:
              cpu: 10m
              memory: $2
            limits:
              memory: $3
          readinessProbe:
            tcpSocket:
              port: 8080
            periodSeconds: 2
YAML
}

pods_are_refused() {
  value '{.status.conditions[?(@.type=="ReplicaFailure")].message}' -n bison deployment catalog | grep -q 'maximum memory'
}

kubectl apply -f - <<'YAML'
apiVersion: v1
kind: Namespace
metadata:
  name: bison
---
apiVersion: v1
kind: LimitRange
metadata:
  name: container-size
  namespace: bison
spec:
  limits:
    - type: Container
      default:
        memory: 64Mi
      defaultRequest:
        cpu: 10m
        memory: 32Mi
      max:
        memory: 192Mi
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: team-budget
  namespace: bison
spec:
  hard:
    limits.memory: 512Mi
    requests.memory: 256Mi
    pods: "6"
YAML
manifest 1.36 32Mi 128Mi | kubectl apply -f -
kubectl -n bison rollout status deployment catalog --timeout 120s
manifest 1.37 64Mi 256Mi | kubectl apply -f -
eventually 60 pods_are_refused
