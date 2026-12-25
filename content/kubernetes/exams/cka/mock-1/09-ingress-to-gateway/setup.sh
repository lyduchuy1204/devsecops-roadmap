HOST=shop.heron.example

kubectl create namespace heron

kubectl apply -f - <<YAML
apiVersion: gateway.networking.k8s.io/v1
kind: GatewayClass
metadata:
  name: heron
spec:
  controllerName: heron.example/gateway-controller
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: storefront
  namespace: heron
spec:
  selector:
    matchLabels:
      app: storefront
  template:
    metadata:
      labels:
        app: storefront
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: storefront
          image: busybox:1.36
          command: ["sh", "-c", "mkdir -p /www && echo storefront > /www/index.html && exec httpd -f -p 8080 -h /www"]
          ports:
            - name: http
              containerPort: 8080
          resources:
            requests:
              cpu: 10m
              memory: 16Mi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: payment
  namespace: heron
spec:
  selector:
    matchLabels:
      app: payment
  template:
    metadata:
      labels:
        app: payment
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: payment
          image: busybox:1.36
          command: ["sh", "-c", "mkdir -p /www && echo payment > /www/pay && exec httpd -f -p 8080 -h /www"]
          ports:
            - name: http
              containerPort: 8080
          resources:
            requests:
              cpu: 10m
              memory: 16Mi
---
apiVersion: v1
kind: Service
metadata:
  name: storefront
  namespace: heron
spec:
  selector:
    app: storefront
  ports:
    - name: http
      port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: payment
  namespace: heron
spec:
  selector:
    app: payment
  ports:
    - name: api
      port: 9000
      targetPort: http
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
  namespace: heron
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - $HOST
      secretName: shop-tls
  rules:
    - host: $HOST
      http:
        paths:
          - path: /pay
            pathType: Exact
            backend:
              service:
                name: payment
                port:
                  name: api
          - path: /
            pathType: Prefix
            backend:
              service:
                name: storefront
                port:
                  number: 80
YAML

CERT_DIR="$(mktemp -d)"
node control-plane openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=$HOST" \
  -addext "subjectAltName=DNS:$HOST" -keyout /tmp/heron.key -out /tmp/heron.crt
node control-plane cat /tmp/heron.crt >"$CERT_DIR/tls.crt"
node control-plane cat /tmp/heron.key >"$CERT_DIR/tls.key"
node control-plane rm /tmp/heron.crt /tmp/heron.key
kubectl -n heron create secret tls shop-tls --cert="$CERT_DIR/tls.crt" --key="$CERT_DIR/tls.key"
rm -r "$CERT_DIR"

eventually 180 is 1 '{.status.availableReplicas}' -n heron deployment storefront &&
  eventually 60 is 1 '{.status.availableReplicas}' -n heron deployment payment &&
  exists -n heron secret shop-tls
