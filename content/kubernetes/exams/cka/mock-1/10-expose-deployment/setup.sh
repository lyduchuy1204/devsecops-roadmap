kubectl create namespace kestrel

kubectl apply -f - <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: tracker
  namespace: kestrel
spec:
  replicas: 2
  selector:
    matchLabels:
      app: tracker
      tier: backend
  template:
    metadata:
      labels:
        app: tracker
        tier: backend
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: tracker
          image: busybox:1.36
          command: ["sh", "-c", "mkdir -p /www && echo 'tracker is online' > /www/index.html && exec httpd -f -p 8090 -h /www"]
          resources:
            requests:
              cpu: 10m
              memory: 16Mi
YAML

eventually 180 is 2 '{.status.availableReplicas}' -n kestrel deployment tracker
