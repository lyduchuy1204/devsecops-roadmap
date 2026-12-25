restarted_twice() {
  local count
  count="$(value '{.items[0].status.containerStatuses[0].restartCount}' -n salmon pods -l "app=$1")"
  ((${count:-0} >= 2))
}

kubectl apply -f - <<'YAML'
apiVersion: v1
kind: Namespace
metadata:
  name: salmon
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: tracker
  namespace: salmon
spec:
  replicas: 1
  selector:
    matchLabels:
      app: tracker
  template:
    metadata:
      labels:
        app: tracker
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: tracker
          image: busybox:1.36
          command:
            - sh
            - -c
            - |
              echo "loading the route table"
              sleep 25
              mkdir -p /www && echo ok >/www/healthz
              echo "ready on port 8080"
              exec httpd -f -p 8080 -h /www
          resources:
            requests:
              cpu: 5m
              memory: 8Mi
            limits:
              memory: 32Mi
          readinessProbe:
            httpGet:
              path: /healthz
              port: 8080
            periodSeconds: 2
          livenessProbe:
            httpGet:
              path: /healthz
              port: 8080
            initialDelaySeconds: 5
            periodSeconds: 3
            failureThreshold: 2
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: indexer
  namespace: salmon
spec:
  replicas: 1
  selector:
    matchLabels:
      app: indexer
  template:
    metadata:
      labels:
        app: indexer
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: indexer
          image: busybox:1.36
          command:
            - sh
            - -c
            - |
              echo "building the index"
              dd if=/dev/zero bs=90M count=1 | sleep 604800
          resources:
            requests:
              cpu: 5m
              memory: 32Mi
            limits:
              memory: 64Mi
YAML
eventually 180 restarted_twice tracker && eventually 180 restarted_twice indexer
