request_fails() {
  ! kubectl -n walrus exec deployment/shop -- timeout 5 wget -qO- http://stock >/dev/null 2>&1
}

server() {
  cat <<YAML
apiVersion: apps/v1
kind: Deployment
metadata:
  name: $1
  namespace: walrus
spec:
  replicas: 1
  selector:
    matchLabels:
      app: $1
  template:
    metadata:
      labels:
        app: $1
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: $1
          image: busybox:1.36
          command: ["sh", "-c", "mkdir -p /www && echo $1 ok >/www/index.html && exec httpd -f -p 8080 -h /www"]
          ports:
            - name: http
              containerPort: 8080
          resources:
            requests:
              cpu: 5m
              memory: 8Mi
---
apiVersion: v1
kind: Service
metadata:
  name: $1
  namespace: walrus
spec:
  selector:
    app: $1
  ports:
    - port: 80
      targetPort: http
---
YAML
}

kubectl create namespace walrus
{
  server stock
  server vault
  cat <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop
  namespace: walrus
spec:
  replicas: 1
  selector:
    matchLabels:
      app: shop
  template:
    metadata:
      labels:
        app: shop
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: shop
          image: busybox:1.36
          command:
            - sh
            - -c
            - |
              while true; do
                wget -T 5 -qO- http://stock || echo "no answer from http://stock"
                sleep 10
              done
          resources:
            requests:
              cpu: 5m
              memory: 8Mi
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: shop-egress
  namespace: walrus
spec:
  podSelector:
    matchLabels:
      app: shop
  policyTypes: ["Egress"]
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: stock
      ports:
        - protocol: TCP
          port: 80
YAML
} | kubectl apply -f -
for name in stock vault shop; do
  kubectl -n walrus rollout status deployment "$name" --timeout 120s
done
eventually 60 request_fails
