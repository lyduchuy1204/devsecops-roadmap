kubectl create namespace condor
kubectl apply -f - <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: thumbnails
  namespace: condor
  labels:
    app: thumbnails
spec:
  replicas: 1
  selector:
    matchLabels:
      app: thumbnails
  template:
    metadata:
      labels:
        app: thumbnails
    spec:
      containers:
        - name: web
          image: nginx:1.29-alpine
          ports:
            - containerPort: 80
          resources:
            requests:
              memory: 16Mi
            limits:
              memory: 64Mi
YAML
kubectl -n condor rollout status deployment thumbnails --timeout 180s
