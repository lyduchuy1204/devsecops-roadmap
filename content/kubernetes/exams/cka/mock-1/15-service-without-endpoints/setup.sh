kubectl create namespace curlew
kubectl create namespace curlew-ui

kubectl apply -f - <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: prices
  namespace: curlew
spec:
  replicas: 2
  selector:
    matchLabels:
      app: prices
  template:
    metadata:
      labels:
        app: prices
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: prices
          image: busybox:1.36
          command: ["sh", "-c", "mkdir -p /www && echo 'gold 2391, silver 28' > /www/index.html && exec httpd -f -p 8081 -h /www"]
          ports:
            - name: http
              containerPort: 8081
          resources:
            requests:
              cpu: 10m
              memory: 16Mi
---
apiVersion: v1
kind: Service
metadata:
  name: prices
  namespace: curlew
spec:
  selector:
    app: price
  ports:
    - port: 80
      targetPort: web
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: board-config
  namespace: curlew-ui
data:
  PRICES_URL: http://prices
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: board
  namespace: curlew-ui
spec:
  selector:
    matchLabels:
      app: board
  template:
    metadata:
      labels:
        app: board
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: board
          image: busybox:1.36
          command:
            - sh
            - -c
            - |
              while true; do
                if answer="$(wget -qO- -T 3 "$PRICES_URL" 2>&1)"; then
                  echo "prices: $answer"
                else
                  echo "error: $answer"
                fi
                sleep 5
              done
          envFrom:
            - configMapRef:
                name: board-config
          resources:
            requests:
              cpu: 10m
              memory: 16Mi
YAML

board_has_errors() {
  kubectl -n curlew-ui logs deployment/board --tail=1 | grep -q '^error'
}

eventually 180 is 2 '{.status.availableReplicas}' -n curlew deployment prices &&
  eventually 120 board_has_errors
