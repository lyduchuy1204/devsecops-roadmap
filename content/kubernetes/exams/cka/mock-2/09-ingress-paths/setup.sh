kubectl apply -f - <<'YAML'
apiVersion: v1
kind: Namespace
metadata:
  name: lynx
---
apiVersion: networking.k8s.io/v1
kind: IngressClass
metadata:
  name: amber
spec:
  controller: proxy.example.com/internal
---
apiVersion: networking.k8s.io/v1
kind: IngressClass
metadata:
  name: cobalt
spec:
  controller: proxy.example.com/public
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders
  namespace: lynx
spec:
  replicas: 1
  selector:
    matchLabels:
      app: orders
  template:
    metadata:
      labels:
        app: orders
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: orders
          image: busybox:1.36
          command: ["sh", "-c", "mkdir -p /www/orders && echo orders >/www/orders/index.html && exec httpd -f -p 8080 -h /www"]
          resources:
            requests:
              cpu: 5m
              memory: 8Mi
---
apiVersion: v1
kind: Service
metadata:
  name: orders
  namespace: lynx
spec:
  selector:
    app: orders
  ports:
    - name: http
      port: 8080
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: status
  namespace: lynx
spec:
  replicas: 1
  selector:
    matchLabels:
      app: status
  template:
    metadata:
      labels:
        app: status
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: status
          image: busybox:1.36
          command: ["sh", "-c", "mkdir -p /www && echo ok >/www/status && exec httpd -f -p 9090 -h /www"]
          resources:
            requests:
              cpu: 5m
              memory: 8Mi
---
apiVersion: v1
kind: Service
metadata:
  name: status
  namespace: lynx
spec:
  selector:
    app: status
  ports:
    - name: http
      port: 9090
YAML
node control-plane openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj /CN=shop.lynx.example \
  -addext subjectAltName=DNS:shop.lynx.example -keyout /tmp/lynx.key -out /tmp/lynx.crt 2>/dev/null
node control-plane cat /tmp/lynx.crt >"$WORK/tls.crt"
node control-plane cat /tmp/lynx.key >"$WORK/tls.key"
node control-plane rm /tmp/lynx.crt /tmp/lynx.key
grep -q 'BEGIN CERTIFICATE' "$WORK/tls.crt" && kubectl -n lynx rollout status deployment orders --timeout 120s
