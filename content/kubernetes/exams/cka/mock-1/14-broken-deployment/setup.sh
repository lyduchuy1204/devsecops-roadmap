kubectl create namespace lapwing

kubectl apply -f - <<'YAML'
apiVersion: v1
kind: ConfigMap
metadata:
  name: invoices-settings
  namespace: lapwing
data:
  default-currency: EUR
  region: eu-west
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: invoices
  namespace: lapwing
spec:
  replicas: 2
  selector:
    matchLabels:
      app: invoices
  template:
    metadata:
      labels:
        app: invoices
    spec:
      containers:
        - name: web
          image: nginx:1.92-alpine
          env:
            - name: CURRENCY
              valueFrom:
                configMapKeyRef:
                  name: invoices-settings
                  key: currency
          ports:
            - containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: 8080
            periodSeconds: 5
          resources:
            requests:
              cpu: 10m
              memory: 16Mi
YAML

value '{.metadata.uid}' -n lapwing deployment invoices >"$WORK/.uid"

cat >"$WORK/release.txt" <<'TEXT'
invoices, release 2.4

image       nginx:1.29-alpine
replicas    2
traffic     HTTP on port 80, the path / answers with the status 200
settings    CURRENCY=EUR, the value comes from the ConfigMap invoices-settings
readiness   HTTP request to the path /
TEXT

pods_wait_for_image() {
  value '{.items[*].status.containerStatuses[*].state.waiting.reason}' -n lapwing pods | grep -q ImagePullBackOff
}

eventually 120 pods_wait_for_image
