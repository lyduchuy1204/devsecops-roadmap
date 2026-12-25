parcel_revision_is() {
  is "$1" '{.metadata.annotations.deployment\.kubernetes\.io/revision}' -n merlin deployment parcel
}

release_parcel() {
  kubectl -n merlin set env deployment parcel RELEASE="$1" CACHE_TTL="$2" &&
    eventually 60 parcel_revision_is "$3" &&
    kubectl -n merlin rollout status deployment parcel --timeout 120s
}

kubectl create namespace merlin
kubectl apply -f - <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: tracker
  namespace: merlin
  labels:
    app: tracker
  annotations:
    kubernetes.io/change-cause: first release
spec:
  replicas: 4
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 0
      maxUnavailable: 2
  selector:
    matchLabels:
      app: tracker
  template:
    metadata:
      labels:
        app: tracker
    spec:
      containers:
        - name: web
          image: nginx:1.29-alpine
          ports:
            - containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: 80
          resources:
            requests:
              cpu: 10m
              memory: 16Mi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: parcel
  namespace: merlin
  labels:
    app: parcel
spec:
  replicas: 2
  selector:
    matchLabels:
      app: parcel
  template:
    metadata:
      labels:
        app: parcel
    spec:
      containers:
        - name: web
          image: nginx:1.29-alpine
          env:
            - name: RELEASE
              value: "2.1"
            - name: CACHE_TTL
              value: "30"
          ports:
            - containerPort: 80
          resources:
            requests:
              cpu: 10m
              memory: 16Mi
YAML
kubectl -n merlin rollout status deployment tracker --timeout 180s
kubectl -n merlin rollout status deployment parcel --timeout 180s
release_parcel 2.2 60 2 && release_parcel 2.3 600 3 && release_parcel 2.4 3600 4
