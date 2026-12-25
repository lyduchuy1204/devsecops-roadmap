create_app() {
  kubectl -n "$1" apply -f - <<YAML
apiVersion: apps/v1
kind: Deployment
metadata:
  name: $2
  labels:
    app: $2
spec:
  replicas: 1
  selector:
    matchLabels:
      app: $2
  template:
    metadata:
      labels:
        app: $2
    spec:
      terminationGracePeriodSeconds: 1
      containers:
        - name: $2
          image: busybox:1.37
          command:
            - sh
            - -c
            - |
              mkdir -p /www
              echo "$2 in $1" > /www/index.html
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
  name: $2
spec:
  selector:
    app: $2
  ports:
    - name: http
      port: 80
      targetPort: 8080
    - name: metrics
      port: 9090
      targetPort: 9090
YAML
}

kubectl create namespace stork
kubectl create namespace egret
create_app stork ledger
create_app stork web
create_app stork batch
create_app egret scraper
create_app egret web
for app in stork/ledger stork/web stork/batch egret/scraper egret/web; do
  kubectl -n "${app%/*}" rollout status deployment "${app#*/}" --timeout 180s || exit 1
done
eventually 60 kubectl -n egret exec deployment/web -- wget -T 3 -qO- http://ledger.stork:9090
